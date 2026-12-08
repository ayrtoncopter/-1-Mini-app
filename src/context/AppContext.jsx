import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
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
import { storageService } from '../utils/storageService';

const AppContext = createContext(null);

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

  const [quoteDraft, setQuoteDraft] = useState(() => ({
    ...createEmptyQuoteDraft(
      storageService.workshop.get(DEFAULT_WORKSHOP_PROFILE)
    ),
    code: generateQuoteCode(),
  }));

  const [selectedBlueprint, setSelectedBlueprint] = useState(null);
  const [toasts, setToasts] = useState([]);

  // Persist to LocalStorage automatically
  useEffect(() => {
    storageService.workshop.save(workshop);
  }, [workshop]);

  useEffect(() => {
    storageService.quotes.saveAll(quotes);
  }, [quotes]);

  useEffect(() => {
    storageService.projects.saveAll(projects);
  }, [projects]);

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
      addToast('Configuración del taller y precios base guardados correctamente.');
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

  const saveQuoteRecord = useCallback(
    (quoteData, totals) => {
      const record = {
        id: `q-${Date.now()}`,
        code: quoteData.code || generateQuoteCode(),
        clientName: quoteData.clientName || 'Cliente Particular',
        clientPhone: quoteData.clientPhone || '',
        projectName: quoteData.projectName || 'Mueble a Medida',
        mode: quoteData.mode,
        currency: quoteData.currency,
        totalCost: totals.totalCost,
        netProfit: totals.netProfit,
        finalPrice: totals.finalPrice,
        createdAt: getOffsetIsoDate(0),
        deliveryDate: quoteData.deliveryDate,
      };
      setQuotes((prev) => [record, ...prev]);
      addToast(`Cotización ${record.code} guardada en el historial.`);
      return record;
    },
    [addToast]
  );

  const convertQuoteToProject = useCallback(
    (quoteData, totals) => {
      const code = quoteData.code || generateQuoteCode();
      // Also record in quotes if not already saved with this code
      setQuotes((prev) => {
        if (prev.some((q) => q.code === code)) return prev;
        return [
          {
            id: `q-${Date.now()}`,
            code,
            clientName: quoteData.clientName || 'Cliente Particular',
            clientPhone: quoteData.clientPhone || '',
            projectName: quoteData.projectName || 'Mueble a Medida',
            mode: quoteData.mode,
            currency: quoteData.currency,
            totalCost: totals.totalCost,
            netProfit: totals.netProfit,
            finalPrice: totals.finalPrice,
            createdAt: getOffsetIsoDate(0),
            deliveryDate: quoteData.deliveryDate,
          },
          ...prev,
        ];
      });

      const newProject = {
        id: `proj-${Date.now()}`,
        quoteCode: code,
        title: quoteData.projectName || 'Mueble a Medida',
        clientName: quoteData.clientName || 'Cliente Particular',
        clientPhone: quoteData.clientPhone || '',
        materialMode: quoteData.mode,
        status: 'Aprobado',
        currency: quoteData.currency,
        totalPrice: Math.round(totals.finalPrice * 100) / 100,
        deliveryDate: quoteData.deliveryDate || getOffsetIsoDate(12),
        notes: quoteData.notes || '',
        payments: [],
      };

      setProjects((prev) => [newProject, ...prev]);
      setQuoteDraft({
        ...createEmptyQuoteDraft(workshop),
        code: generateQuoteCode(),
      });
      navigate('kanban');
      addToast(`"${newProject.title}" enviado al tablero Kanban (Aprobado).`);
    },
    [workshop, navigate, addToast]
  );

  const createManualProject = useCallback(
    (payload) => {
      const newProject = {
        id: `proj-${Date.now()}`,
        quoteCode: generateQuoteCode(),
        title: payload.title,
        clientName: payload.clientName,
        clientPhone: payload.clientPhone || '',
        materialMode: payload.materialMode || 'Melamina',
        status: payload.status || 'Aprobado',
        currency: workshop.currency,
        totalPrice: Number(payload.totalPrice) || 0,
        deliveryDate: payload.deliveryDate || getOffsetIsoDate(10),
        notes: payload.notes || '',
        payments:
          Number(payload.initialAdvance) > 0
            ? [
                {
                  id: `pay-${Date.now()}`,
                  amount: Number(payload.initialAdvance),
                  date: getOffsetIsoDate(0),
                  note: 'Adelanto inicial registrado al crear pedido',
                },
              ]
            : [],
      };
      setProjects((prev) => [newProject, ...prev]);
      addToast(`Pedido "${newProject.title}" agregado al tablero Kanban.`);
    },
    [workshop.currency, addToast]
  );

  const moveProjectStatus = useCallback(
    (projectId, newStatus) => {
      setProjects((prev) =>
        prev.map((p) => (p.id === projectId ? { ...p, status: newStatus } : p))
      );
      addToast(`Pedido movido a "${newStatus}".`, 'info');
    },
    [addToast]
  );

  const addProjectPayment = useCallback(
    (projectId, amount, note) => {
      const numericAmount = Number(amount);
      if (!Number.isFinite(numericAmount) || numericAmount <= 0) return;

      setProjects((prev) =>
        prev.map((p) => {
          if (p.id !== projectId) return p;
          const payment = {
            id: `pay-${Date.now()}`,
            amount: numericAmount,
            date: getOffsetIsoDate(0),
            note: note?.trim() || 'Abono registrado',
          };
          return { ...p, payments: [...(p.payments || []), payment] };
        })
      );
      addToast('Adelanto registrado y saldo por cobrar actualizado.');
    },
    [addToast]
  );

  const deleteProject = useCallback(
    (projectId) => {
      setProjects((prev) => prev.filter((p) => p.id !== projectId));
      addToast('Pedido eliminado del tablero.', 'info');
    },
    [addToast]
  );

  // Real-time Dashboard KPIs
  const [{ currentYear, currentMonth }] = useState(() => {
    const now = new Date();
    return { currentYear: now.getFullYear(), currentMonth: now.getMonth() };
  });

  const kpis = useMemo(() => {
    const totalQuotedThisMonth = quotes.reduce((acc, q) => {
      if (!q.createdAt) return acc + (Number(q.finalPrice) || 0);
      const [y, m] = q.createdAt.split('-').map(Number);
      if (y === currentYear && m - 1 === currentMonth) {
        return acc + (Number(q.finalPrice) || 0);
      }
      return acc;
    }, 0);

    const activeProjects = projects.filter((p) => p.status !== 'Entregado');

    const pendingBalance = projects.reduce((acc, p) => {
      const paid = (p.payments || []).reduce(
        (sum, pay) => sum + (Number(pay.amount) || 0),
        0
      );
      const remaining = Math.max(0, (Number(p.totalPrice) || 0) - paid);
      return acc + remaining;
    }, 0);

    const newBlueprints = BLUEPRINTS_CATALOG.filter((b) => b.isNewThisMonth);

    return {
      totalQuotedThisMonth,
      activeProjectsCount: activeProjects.length,
      pendingBalance,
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
    projects,
    createManualProject,
    moveProjectStatus,
    addProjectPayment,
    deleteProject,
    kpis,
    toasts,
    addToast,
    dismissToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp debe usarse dentro de AppProvider');
  return ctx;
}
