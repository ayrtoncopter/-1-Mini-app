import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { BLUEPRINTS_CATALOG } from '../data/blueprintsCatalog';
import {
  DEFAULT_WORKSHOP_PROFILE,
  INITIAL_PROJECTS,
  INITIAL_QUOTES,
  createEmptyQuoteDraft,
} from '../data/initialSeed';
import { generateQuoteCode, getOffsetIsoDate } from '../utils/formatters';
import {
  applyPayment,
  computeKpis,
  convertQuoteOnce,
  createManualProjectOnce,
  generateId,
  isReopenable,
  upsertQuote,
} from '../utils/ledger';
import { storageService } from '../utils/storageService';

const AppContext = createContext(null);

const STORAGE_ERROR_MESSAGE =
  'No se pudo guardar en este dispositivo (almacenamiento lleno o bloqueado). Tus datos siguen en pantalla: no recargues la página y usa "Reintentar guardado".';

/** Recupera el borrador guardado si es válido; si no, crea uno nuevo con identidad estable. */
function loadInitialDraft(workshop) {
  const saved = storageService.draft.get(null);
  const base = createEmptyQuoteDraft(workshop);
  if (saved && typeof saved === 'object' && saved.quoteId && saved.melamine && saved.wood) {
    return { ...base, ...saved };
  }
  return { ...base, code: generateQuoteCode() };
}

export function AppProvider({ children }) {
  const [activePage, setActivePage] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [workshop, setWorkshop] = useState(() =>
    storageService.workshop.get(DEFAULT_WORKSHOP_PROFILE)
  );
  const [quotes, setQuotes] = useState(() =>
    storageService.quotes.getAll(INITIAL_QUOTES)
  );
  const [projects, setProjects] = useState(() =>
    storageService.projects.getAll(INITIAL_PROJECTS)
  );

  const [quoteDraft, setQuoteDraft] = useState(() =>
    loadInitialDraft(storageService.workshop.get(DEFAULT_WORKSHOP_PROFILE))
  );

  const [selectedBlueprint, setSelectedBlueprint] = useState(null);
  const [toasts, setToasts] = useState([]);
  /** Mensaje persistente cuando una escritura en LocalStorage falló (null = todo guardado). */
  const [storageIssue, setStorageIssue] = useState(null);

  // Referencias síncronas: un doble clic / reintento dentro del mismo ciclo
  // ve el resultado de la primera operación y no la duplica.
  const quotesRef = useRef(quotes);
  const projectsRef = useRef(projects);

  const addToast = useCallback((message, type = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  /** Aplica en memoria SIEMPRE (no se pierde trabajo) y devuelve si se persistió. */
  const commitQuotes = useCallback((next) => {
    quotesRef.current = next;
    setQuotes(next);
    const ok = storageService.quotes.saveAll(next);
    if (!ok) setStorageIssue(STORAGE_ERROR_MESSAGE);
    return ok;
  }, []);

  const commitProjects = useCallback((next) => {
    projectsRef.current = next;
    setProjects(next);
    const ok = storageService.projects.saveAll(next);
    if (!ok) setStorageIssue(STORAGE_ERROR_MESSAGE);
    return ok;
  }, []);

  // Autoguardado del borrador del cotizador (sobrevive a la recarga).
  const draftSaveFailed = useRef(false);
  useEffect(() => {
    const ok = storageService.draft.save(quoteDraft);
    if (!ok && !draftSaveFailed.current) {
      draftSaveFailed.current = true;
      setStorageIssue(STORAGE_ERROR_MESSAGE);
    } else if (ok) {
      draftSaveFailed.current = false;
    }
  }, [quoteDraft]);

  const retryPersistence = useCallback(() => {
    const ok =
      storageService.workshop.save(workshop) &&
      storageService.quotes.saveAll(quotesRef.current) &&
      storageService.projects.saveAll(projectsRef.current) &&
      storageService.draft.save(quoteDraft);
    if (ok) {
      draftSaveFailed.current = false;
      setStorageIssue(null);
      addToast('Datos guardados correctamente en este dispositivo.');
    } else {
      setStorageIssue(STORAGE_ERROR_MESSAGE);
      addToast('Sigue sin poder guardarse. Libera espacio del navegador o desactiva el modo privado.', 'error');
    }
    return ok;
  }, [workshop, quoteDraft, addToast]);

  const navigate = useCallback((page) => {
    setActivePage(page);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const saveWorkshopProfile = useCallback(
    (updatedProfile) => {
      setWorkshop(updatedProfile);
      // Sync default prices into the current draft if the user hasn't customized a blueprint
      setQuoteDraft((prev) => ({
        ...prev,
        currency: updatedProfile.currency,
        melamine: {
          ...prev.melamine,
          pricePerSheet:
            prev.melamine.thickness === '15mm'
              ? Number(updatedProfile.basePrices.melamineSheet15)
              : Number(updatedProfile.basePrices.melamineSheet18),
          edgebandingPrice: Number(updatedProfile.basePrices.edgebandingPerMeter),
          cutServicePrice: Number(updatedProfile.basePrices.cutServicePerSheet),
        },
        wood: {
          ...prev.wood,
          pricePerBoardFoot: Number(updatedProfile.basePrices.boardFootWood),
        },
      }));
      const ok = storageService.workshop.save(updatedProfile);
      if (ok) {
        addToast('Configuración del taller y precios base guardados correctamente.');
      } else {
        setStorageIssue(STORAGE_ERROR_MESSAGE);
        addToast('No se pudo guardar la configuración del taller en este dispositivo.', 'error');
      }
      return ok;
    },
    [addToast]
  );

  const resetQuoteDraft = useCallback(
    (showNotification = false) => {
      setQuoteDraft({
        ...createEmptyQuoteDraft(workshop),
        code: generateQuoteCode(),
      });
      if (showNotification) {
        addToast('Cotizador listo para un nuevo presupuesto.', 'info');
      }
    },
    [workshop, addToast]
  );

  const loadBlueprintIntoQuoter = useCallback(
    (blueprint) => {
      const preset = blueprint.quotePreset;
      const prices = workshop.basePrices;
      const sheetPrice =
        preset.melamine.thickness === '15mm'
          ? prices.melamineSheet15
          : prices.melamineSheet18;

      const finishingTotal = Number(preset.wood.finishingCost) || 0;
      const woodRows =
        preset.wood.rows && preset.wood.rows.length > 0
          ? preset.wood.rows.map((r, i) => ({
              ...r,
              id: `bp-wood-${Date.now()}-${i}`,
            }))
          : [
              {
                id: `bp-wood-${Date.now()}`,
                description: 'Madera estructural complementaria',
                thicknessIn: 1.5,
                widthIn: 4,
                lengthFt: 6,
                qty: 2,
              },
            ];

      setQuoteDraft({
        quoteId: generateId('quote'),
        code: generateQuoteCode(),
        clientName: '',
        clientPhone: '',
        projectName: blueprint.name,
        dimensions: `${blueprint.dimensions.widthCm} × ${blueprint.dimensions.heightCm} × ${blueprint.dimensions.depthCm} cm`,
        deliveryDate: getOffsetIsoDate(12),
        notes: blueprint.summary,
        currency: workshop.currency,
        mode: preset.mode,
        melamine: {
          thickness: preset.melamine.thickness || '18mm',
          sheets: preset.melamine.sheets,
          pricePerSheet: sheetPrice,
          edgebandingMeters: preset.melamine.edgebandingMeters,
          edgebandingPrice: prices.edgebandingPerMeter,
          cutServiceCount: preset.melamine.cutServiceCount,
          cutServicePrice: prices.cutServicePerSheet,
          wastePercent: preset.melamine.wastePercent ?? 10,
        },
        wood: {
          pricePerBoardFoot: prices.boardFootWood,
          rows: woodRows,
          finishing: {
            lacquer: Math.round(finishingTotal * 0.45),
            sealer: Math.round(finishingTotal * 0.25),
            sandpaper: Math.round(finishingTotal * 0.12),
            glue: Math.round(finishingTotal * 0.18),
          },
        },
        hardwareItems: preset.hardwareItems.map((h, idx) => ({
          id: `bp-hw-${Date.now()}-${idx}`,
          name: h.name,
          qty: h.qty,
          unitPrice: h.unitPrice,
        })),
        laborCost: preset.laborCost,
        deliveryCost: preset.deliveryCost,
        marginPercent: preset.marginPercent,
      });

      setSelectedBlueprint(null);
      navigate('quoter');
      addToast(`Plano "${blueprint.name}" cargado en el Cotizador.`);
    },
    [workshop, navigate, addToast]
  );

  /** Guarda (o actualiza) la cotización completa por quoteId. Devuelve { ok, record, created }. */
  const saveQuoteRecord = useCallback(
    (quoteData, totals) => {
      const { quotes: next, record, created } = upsertQuote(
        quotesRef.current,
        quoteData,
        totals,
        { today: getOffsetIsoDate(0) }
      );
      const ok = commitQuotes(next);
      if (!ok) {
        addToast(`No se pudo guardar la cotización ${record.code}. Sigue en pantalla; reintenta.`, 'error');
      } else if (created) {
        addToast(`Cotización ${record.code} guardada en el historial.`);
      } else {
        addToast(`Cotización ${record.code} actualizada (sin duplicar el registro).`, 'info');
      }
      return { ok, record, created };
    },
    [commitQuotes, addToast]
  );

  const convertQuoteToProject = useCallback(
    (quoteData, totals) => {
      const { quotes: nextQuotes, record } = upsertQuote(
        quotesRef.current,
        quoteData,
        totals,
        { today: getOffsetIsoDate(0) }
      );
      const okQuotes = commitQuotes(nextQuotes);
      const { projects: nextProjects, project, created } = convertQuoteOnce(
        projectsRef.current,
        record,
        { defaultDelivery: getOffsetIsoDate(12) }
      );

      if (!created) {
        addToast(
          `La cotización ${record.code} ya tiene un pedido en el tablero ("${project.title}"). No se creó un duplicado.`,
          'info'
        );
        navigate('kanban');
        return { ok: okQuotes, project, created: false };
      }

      const okProjects = commitProjects(nextProjects);
      if (!okQuotes || !okProjects) {
        // Se conserva el borrador para no perder el trabajo; el pedido queda en memoria.
        addToast('El pedido se creó en pantalla pero NO se pudo guardar en este dispositivo. Reintenta el guardado.', 'error');
        return { ok: false, project, created: true };
      }
      setQuoteDraft({
        ...createEmptyQuoteDraft(workshop),
        code: generateQuoteCode(),
      });
      navigate('kanban');
      addToast(`"${project.title}" enviado al tablero Kanban (Aprobado).`);
      return { ok: true, project, created: true };
    },
    [workshop, navigate, addToast, commitQuotes, commitProjects]
  );

  /** Reabre una cotización guardada completa en el cotizador. */
  const reopenQuote = useCallback(
    (record) => {
      if (!isReopenable(record)) {
        addToast(
          `La cotización ${record.code} es un registro antiguo con solo el resumen: no tiene líneas para reabrirla.`,
          'error'
        );
        return false;
      }
      setQuoteDraft(JSON.parse(JSON.stringify(record.draft)));
      navigate('quoter');
      addToast(`Cotización ${record.code} reabierta con sus cantidades y precios guardados.`, 'info');
      return true;
    },
    [navigate, addToast]
  );

  /**
   * Crea un pedido manual una sola vez por opId.
   * @returns {{status:'ok'|'duplicate'|'error', errors?:object}}
   */
  const createManualProject = useCallback(
    (payload, opId) => {
      const result = createManualProjectOnce(
        projectsRef.current,
        { ...payload, currency: payload.currency || workshop.currency },
        {
          opId,
          quoteCode: generateQuoteCode(),
          today: getOffsetIsoDate(0),
          defaultDelivery: getOffsetIsoDate(10),
        }
      );
      if (result.status !== 'ok') return result;
      const ok = commitProjects(result.projects);
      if (ok) {
        addToast(`Pedido "${result.project.title}" agregado al tablero Kanban.`);
      } else {
        addToast('El pedido se creó en pantalla pero NO se pudo guardar en este dispositivo.', 'error');
      }
      return { ...result, persisted: ok };
    },
    [workshop.currency, addToast, commitProjects]
  );

  const moveProjectStatus = useCallback(
    (projectId, newStatus) => {
      const ok = commitProjects(
        projectsRef.current.map((p) => (p.id === projectId ? { ...p, status: newStatus } : p))
      );
      if (ok) addToast(`Pedido movido a "${newStatus}".`, 'info');
      else addToast('El cambio de columna no se pudo guardar en este dispositivo.', 'error');
    },
    [addToast, commitProjects]
  );

  /**
   * Registra un abono una sola vez por opId (identidad de la operación, no del monto).
   * @returns {{status:'ok'|'duplicate'|'error', error?:string, persisted?:boolean}}
   */
  const addProjectPayment = useCallback(
    (projectId, amount, note, opId) => {
      const result = applyPayment(projectsRef.current, projectId, {
        opId,
        amount,
        note,
        date: getOffsetIsoDate(0),
      });
      if (result.status === 'error') return result;
      if (result.status === 'duplicate') {
        addToast('Este abono ya estaba registrado; el reintento se ignoró.', 'info');
        return result;
      }
      const ok = commitProjects(result.projects);
      if (ok) addToast('Adelanto registrado y saldo por cobrar actualizado.');
      else addToast('El abono se ve en pantalla pero NO se pudo guardar en este dispositivo.', 'error');
      return { ...result, persisted: ok };
    },
    [addToast, commitProjects]
  );

  const deleteProject = useCallback(
    (projectId) => {
      const ok = commitProjects(projectsRef.current.filter((p) => p.id !== projectId));
      if (ok) addToast('Pedido eliminado del tablero.', 'info');
      else addToast('La eliminación no se pudo guardar en este dispositivo.', 'error');
    },
    [addToast, commitProjects]
  );

  // Real-time Dashboard KPIs
  const [{ currentYear, currentMonth }] = useState(() => {
    const now = new Date();
    return { currentYear: now.getFullYear(), currentMonth: now.getMonth() };
  });

  const kpis = useMemo(() => {
    const newBlueprints = BLUEPRINTS_CATALOG.filter((b) => b.isNewThisMonth);
    return {
      // Importes agrupados por moneda: nunca se suman S/ con $.
      ...computeKpis(quotes, projects, { year: currentYear, month: currentMonth }),
      newBlueprintsCount: newBlueprints.length,
      newBlueprints,
    };
  }, [quotes, projects, currentYear, currentMonth]);

  const value = {
    activePage,
    navigate,
    mobileMenuOpen,
    setMobileMenuOpen,
    workshop,
    saveWorkshopProfile,
    blueprints: BLUEPRINTS_CATALOG,
    selectedBlueprint,
    setSelectedBlueprint,
    quotes,
    quoteDraft,
    setQuoteDraft,
    resetQuoteDraft,
    loadBlueprintIntoQuoter,
    saveQuoteRecord,
    convertQuoteToProject,
    reopenQuote,
    projects,
    createManualProject,
    moveProjectStatus,
    addProjectPayment,
    deleteProject,
    kpis,
    toasts,
    addToast,
    dismissToast,
    storageIssue,
    retryPersistence,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp debe usarse dentro de AppProvider');
  return ctx;
}
