import { useMemo, useState } from 'react';
import {
  Calculator,
  CheckCircle2,
  FileDown,
  FolderOpen,
  History,
  KanbanSquare,
  Layers,
  Loader2,
  MessageCircle,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Trees,
  Wrench,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  CURRENCIES,
  buildWhatsAppQuoteUrl,
  calculateBoardFeet,
  formatMoney,
  formatShortDate,
} from '../utils/formatters';
import { isReopenable } from '../utils/ledger';
import { generateClientQuotePdf } from '../utils/pdfGenerators';
import { computeQuoteTotals } from '../utils/quoteMath';

export default function QuoterPage() {
  const {
    workshop,
    quotes,
    quoteDraft,
    setQuoteDraft,
    resetQuoteDraft,
    saveQuoteRecord,
    convertQuoteToProject,
    reopenQuote,
    addToast,
  } = useApp();

  const [exportingPdf, setExportingPdf] = useState(false);

  const showMelamine =
    quoteDraft.mode === 'Melamina' || quoteDraft.mode === 'Mixto';
  const showWood = quoteDraft.mode === 'Madera' || quoteDraft.mode === 'Mixto';

  // Cálculo compartido con PDF y pruebas (src/utils/quoteMath.js)
  const totals = useMemo(() => computeQuoteTotals(quoteDraft), [quoteDraft]);

  const updateField = (field, value) => {
    setQuoteDraft((prev) => ({ ...prev, [field]: value }));
  };

  const updateMelamine = (field, value) => {
    setQuoteDraft((prev) => {
      const nextMelamine = { ...prev.melamine, [field]: value };
      if (field === 'thickness') {
        nextMelamine.pricePerSheet =
          value === '15mm'
            ? workshop.basePrices.melamineSheet15
            : workshop.basePrices.melamineSheet18;
      }
      return { ...prev, melamine: nextMelamine };
    });
  };

  const updateWoodRow = (id, field, value) => {
    setQuoteDraft((prev) => ({
      ...prev,
      wood: {
        ...prev.wood,
        rows: prev.wood.rows.map((r) =>
          r.id === id ? { ...r, [field]: value } : r
        ),
      },
    }));
  };

  const addWoodRow = () => {
    setQuoteDraft((prev) => ({
      ...prev,
      wood: {
        ...prev.wood,
        rows: [
          ...prev.wood.rows,
          {
            id: `wood-${Date.now()}`,
            description: 'Pieza de madera sólida',
            thicknessIn: 1,
            widthIn: 4,
            lengthFt: 6,
            qty: 2,
          },
        ],
      },
    }));
  };

  const removeWoodRow = (id) => {
    setQuoteDraft((prev) => ({
      ...prev,
      wood: {
        ...prev.wood,
        rows: prev.wood.rows.filter((r) => r.id !== id),
      },
    }));
  };

  const updateFinishing = (key, value) => {
    setQuoteDraft((prev) => ({
      ...prev,
      wood: {
        ...prev.wood,
        finishing: {
          ...prev.wood.finishing,
          [key]: value,
        },
      },
    }));
  };

  const addHardwarePreset = (name, unitPrice) => {
    setQuoteDraft((prev) => ({
      ...prev,
      hardwareItems: [
        ...prev.hardwareItems,
        {
          id: `hw-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          name,
          qty: 2,
          unitPrice,
        },
      ],
    }));
  };

  const updateHardwareItem = (id, field, value) => {
    setQuoteDraft((prev) => ({
      ...prev,
      hardwareItems: prev.hardwareItems.map((h) =>
        h.id === id ? { ...h, [field]: value } : h
      ),
    }));
  };

  const removeHardwareItem = (id) => {
    setQuoteDraft((prev) => ({
      ...prev,
      hardwareItems: prev.hardwareItems.filter((h) => h.id !== id),
    }));
  };

  const handleDownloadQuotePdf = async () => {
    try {
      setExportingPdf(true);
      await generateClientQuotePdf(quoteDraft, totals, workshop);
      addToast('Cotización PDF para cliente descargada (sin márgenes internos).');
    } catch (err) {
      console.error(err);
      addToast('No se pudo generar el PDF de cotización.', 'error');
    } finally {
      setExportingPdf(false);
    }
  };

  const handleSendWhatsApp = () => {
    const url = buildWhatsAppQuoteUrl({
      phone: quoteDraft.clientPhone,
      workshopName: workshop.name,
      quoteCode: quoteDraft.code,
      clientName: quoteDraft.clientName,
      projectName: quoteDraft.projectName,
      materialMode: quoteDraft.mode,
      dimensions: quoteDraft.dimensions,
      finalPriceFormatted: formatMoney(totals.finalPriceRounded, quoteDraft.currency),
      deliveryDate: quoteDraft.deliveryDate,
      notes: quoteDraft.notes,
    });
    window.open(url, '_blank', 'noopener,noreferrer');
    addToast('Mensaje de cotización preparado para WhatsApp.', 'info');
  };

  const handleConvertProject = () => {
    if (!quoteDraft.projectName.trim()) {
      addToast('Ingresa el nombre del proyecto antes de convertirlo a pedido.', 'error');
      return;
    }
    convertQuoteToProject(quoteDraft, totals);
  };

  return (
    <div className="space-y-6 pb-20 xl:pb-0">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-amber-600">
            Presupuestos profesionales en tiempo real
          </p>
          <h1 className="mt-0.5 font-display text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
            Cotizador Dual (Melamina y Madera)
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Currency Selector */}
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-2xs">
            <label
              htmlFor="quoter-currency"
              className="text-xs font-semibold text-slate-600"
            >
              Moneda:
            </label>
            <select
              id="quoter-currency"
              value={quoteDraft.currency}
              onChange={(e) => updateField('currency', e.target.value)}
              className="bg-transparent text-xs font-bold text-[#0F172A] focus:outline-none"
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.symbol}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <button
            id="btn-save-quote-record"
            type="button"
            onClick={() => saveQuoteRecord(quoteDraft, totals)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <Save className="h-4 w-4 text-amber-600" />
            Guardar registro
          </button>

          <button
            type="button"
            onClick={() => resetQuoteDraft(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Limpiar
          </button>
        </div>
      </div>

      {/* Main Split: Form (Left 8 cols) + Sticky Financial Summary (Right 4 cols) */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-8">
          {/* 1. Client & Project Info + Mode Switch */}
          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-bold text-[#0F172A]">
                  1. Datos del Proyecto y Cliente
                </h2>
                <p className="text-xs text-slate-500">
                  Código: <span className="font-mono font-bold">{quoteDraft.code}</span>
                </p>
              </div>

              {/* Dual / Mixed Mode Switch */}
              <div className="inline-flex rounded-xl bg-slate-100 p-1">
                {['Melamina', 'Madera', 'Mixto'].map((m) => (
                  <button
                    key={m}
                    id={`btn-mode-${m.toLowerCase()}`}
                    type="button"
                    onClick={() => updateField('mode', m)}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all ${
                      quoteDraft.mode === m
                        ? 'bg-[#0F172A] text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Nombre del mueble / proyecto *
                </label>
                <input
                  id="quoter-project-name"
                  type="text"
                  value={quoteDraft.projectName}
                  onChange={(e) => updateField('projectName', e.target.value)}
                  placeholder="Ej. Cómoda Nórdica 6 Cajones"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Medidas referenciales
                </label>
                <input
                  type="text"
                  value={quoteDraft.dimensions}
                  onChange={(e) => updateField('dimensions', e.target.value)}
                  placeholder="Ej. 135 × 82 × 45 cm"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Nombre del cliente
                </label>
                <input
                  id="quoter-client-name"
                  type="text"
                  value={quoteDraft.clientName}
                  onChange={(e) => updateField('clientName', e.target.value)}
                  placeholder="Ej. Luis Fernando Rojas"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    WhatsApp cliente
                  </label>
                  <input
                    type="text"
                    value={quoteDraft.clientPhone}
                    onChange={(e) => updateField('clientPhone', e.target.value)}
                    placeholder="+51 987 654 321"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-[#0F172A] focus:border-amber-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Entrega estimada
                  </label>
                  <input
                    type="date"
                    value={quoteDraft.deliveryDate}
                    onChange={(e) => updateField('deliveryDate', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-[#0F172A] focus:border-amber-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* 2A. MODO MELAMINA */}
          {showMelamine && (
            <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
              <div className="mb-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-amber-400">
                    <Layers className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="font-display text-base font-bold text-[#0F172A]">
                      Cálculo de Melamina
                    </h2>
                    <p className="text-xs text-slate-500">
                      Planchas, tapacanto, servicio de corte/enchapado y merma
                    </p>
                  </div>
                </div>
                <span className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-bold text-[#0F172A]">
                  Subtotal: {formatMoney(totals.melamineSubtotal, quoteDraft.currency)}
                </span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Espesor de plancha
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {['15mm', '18mm'].map((th) => (
                      <button
                        key={th}
                        type="button"
                        onClick={() => updateMelamine('thickness', th)}
                        className={`rounded-xl border py-2 text-xs font-bold transition-colors ${
                          quoteDraft.melamine.thickness === th
                            ? 'border-amber-600 bg-amber-50 text-amber-900'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {th === '15mm' ? '15 mm' : '18 mm'}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Cantidad de planchas
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={quoteDraft.melamine.sheets}
                    onChange={(e) => updateMelamine('sheets', e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-[#0F172A] focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Precio por plancha ({quoteDraft.currency})
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={quoteDraft.melamine.pricePerSheet}
                    onChange={(e) =>
                      updateMelamine('pricePerSheet', e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-[#0F172A] focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Tapacanto (metros lineales)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={quoteDraft.melamine.edgebandingMeters}
                    onChange={(e) =>
                      updateMelamine('edgebandingMeters', e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-[#0F172A] focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Precio tapacanto / m ({quoteDraft.currency})
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={quoteDraft.melamine.edgebandingPrice}
                    onChange={(e) =>
                      updateMelamine('edgebandingPrice', e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-[#0F172A] focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Porcentaje de merma (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="40"
                    value={quoteDraft.melamine.wastePercent}
                    onChange={(e) =>
                      updateMelamine('wastePercent', e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-amber-800 focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Planchas a cortar/enchapar
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={quoteDraft.melamine.cutServiceCount}
                    onChange={(e) =>
                      updateMelamine('cutServiceCount', e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-[#0F172A] focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Tarifa servicio corte + enchapado por plancha ({quoteDraft.currency})
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={quoteDraft.melamine.cutServicePrice}
                    onChange={(e) =>
                      updateMelamine('cutServicePrice', e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-[#0F172A] focus:border-amber-500 focus:outline-none"
                  />
                </div>
              </div>
            </section>
          )}

          {/* 2B. MODO MADERA + CALCULADORA PIES TABLARES */}
          {showWood && (
            <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-600 text-white">
                    <Trees className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="font-display text-base font-bold text-[#0F172A]">
                      Madera Sólida — Calculadora de Pies Tablares
                    </h2>
                    <p className="text-xs text-slate-500">
                      Fórmula en vivo: (espesor&quot; × ancho&quot; × largo&apos;) / 12 × cant.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-amber-50 px-3 py-1 text-xs font-bold text-amber-900 border border-amber-200">
                    {totals.totalBoardFeet.toFixed(2)} PT
                  </span>
                  <span className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-bold text-[#0F172A]">
                    Subtotal: {formatMoney(totals.woodSubtotal, quoteDraft.currency)}
                  </span>
                </div>
              </div>

              <div className="mb-4 flex flex-wrap items-end justify-between gap-3 rounded-xl bg-slate-50 p-3.5 border border-slate-200/80">
                <div className="w-full sm:w-56">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Precio por Pie Tablar ({quoteDraft.currency})
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={quoteDraft.wood.pricePerBoardFoot}
                    onChange={(e) =>
                      setQuoteDraft((prev) => ({
                        ...prev,
                        wood: { ...prev.wood, pricePerBoardFoot: e.target.value },
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-[#0F172A] focus:border-amber-500 focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={addWoodRow}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F172A] px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800"
                >
                  <Plus className="h-3.5 w-3.5 text-amber-400" />
                  Agregar pieza de madera
                </button>
              </div>

              {/* Board Feet Rows */}
              <div
                tabIndex={0}
                role="region"
                aria-label="Tabla de pies tablares"
                className="overflow-x-auto"
              >
                <table className="w-full min-w-[540px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="pb-2 pr-2 font-semibold">Descripción</th>
                      <th className="pb-2 px-1 font-semibold">Esp.&quot;</th>
                      <th className="pb-2 px-1 font-semibold">Ancho&quot;</th>
                      <th className="pb-2 px-1 font-semibold">Largo&apos;</th>
                      <th className="pb-2 px-1 font-semibold">Cant.</th>
                      <th className="pb-2 px-1.5 text-right font-semibold">PT</th>
                      <th className="pb-2 pl-1"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {quoteDraft.wood.rows.map((row) => {
                      const pt = calculateBoardFeet(
                        row.thicknessIn,
                        row.widthIn,
                        row.lengthFt,
                        row.qty
                      );
                      return (
                        <tr key={row.id}>
                          <td className="py-2 pr-2">
                            <input
                              type="text"
                              value={row.description}
                              onChange={(e) =>
                                updateWoodRow(row.id, 'description', e.target.value)
                              }
                              className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-[#0F172A] focus:border-amber-500 focus:outline-none"
                            />
                          </td>
                          <td className="py-2 px-1">
                            <input
                              type="number"
                              min="0"
                              step="0.25"
                              value={row.thicknessIn}
                              onChange={(e) =>
                                updateWoodRow(row.id, 'thicknessIn', e.target.value)
                              }
                              className="w-14 rounded-lg border border-slate-200 px-2 py-1.5 text-xs font-semibold text-[#0F172A]"
                            />
                          </td>
                          <td className="py-2 px-1">
                            <input
                              type="number"
                              min="0"
                              step="0.5"
                              value={row.widthIn}
                              onChange={(e) =>
                                updateWoodRow(row.id, 'widthIn', e.target.value)
                              }
                              className="w-14 rounded-lg border border-slate-200 px-2 py-1.5 text-xs font-semibold text-[#0F172A]"
                            />
                          </td>
                          <td className="py-2 px-1">
                            <input
                              type="number"
                              min="0"
                              step="0.5"
                              value={row.lengthFt}
                              onChange={(e) =>
                                updateWoodRow(row.id, 'lengthFt', e.target.value)
                              }
                              className="w-14 rounded-lg border border-slate-200 px-2 py-1.5 text-xs font-semibold text-[#0F172A]"
                            />
                          </td>
                          <td className="py-2 px-1">
                            <input
                              type="number"
                              min="1"
                              step="1"
                              value={row.qty}
                              onChange={(e) =>
                                updateWoodRow(row.id, 'qty', e.target.value)
                              }
                              className="w-12 rounded-lg border border-slate-200 px-2 py-1.5 text-xs font-semibold text-[#0F172A]"
                            />
                          </td>
                          <td className="py-2 px-1.5 text-right whitespace-nowrap font-mono font-bold text-amber-800">
                            {pt.toFixed(2)}
                          </td>
                          <td className="py-2 pl-1 text-right">
                            <button
                              type="button"
                              onClick={() => removeWoodRow(row.id)}
                              aria-label="Eliminar fila de madera"
                              className="rounded-md p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Finishing Supplies */}
              <div className="mt-5 border-t border-slate-100 pt-4">
                <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Insumos de acabado ({quoteDraft.currency})
                </p>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[
                    { key: 'lacquer', label: 'Laca / Barniz' },
                    { key: 'sealer', label: 'Sellador' },
                    { key: 'sandpaper', label: 'Lijas' },
                    { key: 'glue', label: 'Cola carpintera' },
                  ].map((item) => (
                    <div key={item.key}>
                      <label className="mb-1 block text-xs font-medium text-slate-600">
                        {item.label}
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        value={quoteDraft.wood.finishing?.[item.key] ?? 0}
                        onChange={(e) => updateFinishing(item.key, e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-[#0F172A] focus:border-amber-500 focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* 3. HERRAJES */}
          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
                  <Wrench className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="font-display text-base font-bold text-[#0F172A]">
                    Herrajes y Accesorios
                  </h2>
                  <p className="text-xs text-slate-500">
                    Accesos rápidos vinculados a los precios base de Mi Taller
                  </p>
                </div>
              </div>
              <span className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-bold text-[#0F172A]">
                Subtotal: {formatMoney(totals.hardwareSubtotal, quoteDraft.currency)}
              </span>
            </div>

            <div className="mb-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  addHardwarePreset(
                    'Bisagra cazoleta 35 mm',
                    workshop.basePrices.hingeUnit
                  )
                }
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-300 hover:bg-amber-50 hover:text-amber-900"
              >
                + Bisagras
              </button>
              <button
                type="button"
                onClick={() =>
                  addHardwarePreset(
                    'Corredera telescópica (par)',
                    workshop.basePrices.slidePair
                  )
                }
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-300 hover:bg-amber-50 hover:text-amber-900"
              >
                + Correderas
              </button>
              <button
                type="button"
                onClick={() =>
                  addHardwarePreset(
                    'Tirador / jalador',
                    workshop.basePrices.handleUnit
                  )
                }
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-300 hover:bg-amber-50 hover:text-amber-900"
              >
                + Tiradores
              </button>
              <button
                type="button"
                onClick={() => addHardwarePreset('Herraje / tornillería', 15)}
                className="inline-flex items-center gap-1 rounded-lg bg-[#0F172A] px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
              >
                <Plus className="h-3.5 w-3.5 text-amber-400" />
                Ítem libre
              </button>
            </div>

            <div className="space-y-2.5">
              {quoteDraft.hardwareItems.map((item) => (
                <div
                  key={item.id}
                  className="grid grid-cols-12 items-center gap-2 rounded-xl border border-slate-100 bg-slate-50/70 p-2.5"
                >
                  <input
                    type="text"
                    value={item.name}
                    onChange={(e) =>
                      updateHardwareItem(item.id, 'name', e.target.value)
                    }
                    className="col-span-12 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-[#0F172A] sm:col-span-6"
                  />
                  <input
                    type="number"
                    min="0"
                    value={item.qty}
                    onChange={(e) =>
                      updateHardwareItem(item.id, 'qty', e.target.value)
                    }
                    aria-label="Cantidad"
                    className="col-span-4 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0F172A] sm:col-span-2"
                  />
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={item.unitPrice}
                    onChange={(e) =>
                      updateHardwareItem(item.id, 'unitPrice', e.target.value)
                    }
                    aria-label="Precio unitario"
                    className="col-span-5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-[#0F172A] sm:col-span-3"
                  />
                  <div className="col-span-3 flex justify-end sm:col-span-1">
                    <button
                      type="button"
                      onClick={() => removeHardwareItem(item.id)}
                      aria-label="Quitar herraje"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 4. MANO DE OBRA, FLETE Y RECARGO */}
          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
            <h2 className="mb-4 font-display text-base font-bold text-[#0F172A]">
              Mano de Obra, Flete y Recargo sobre Costo
            </h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="quoter-labor-cost"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Mano de obra ({quoteDraft.currency})
                </label>
                <input
                  id="quoter-labor-cost"
                  type="number"
                  min="0"
                  step="10"
                  value={quoteDraft.laborCost}
                  onChange={(e) => updateField('laborCost', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-[#0F172A] focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="quoter-delivery-cost"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Flete / Instalación ({quoteDraft.currency})
                </label>
                <input
                  id="quoter-delivery-cost"
                  type="number"
                  min="0"
                  step="10"
                  value={quoteDraft.deliveryCost}
                  onChange={(e) => updateField('deliveryCost', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-[#0F172A] focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="quoter-margin-percent"
                  className="mb-1 block text-xs font-semibold text-amber-800"
                >
                  Recargo sobre costo (%)
                </label>
                <input
                  id="quoter-margin-percent"
                  type="number"
                  min="0"
                  max="200"
                  aria-describedby="quoter-margin-hint"
                  value={quoteDraft.marginPercent}
                  onChange={(e) => updateField('marginPercent', e.target.value)}
                  className="w-full rounded-xl border border-amber-300 bg-amber-50/50 px-3.5 py-2.5 text-sm font-extrabold text-amber-900 focus:border-amber-500 focus:outline-none"
                />
                <p id="quoter-margin-hint" className="mt-1 text-[11px] text-slate-600">
                  Precio = costo × (1 + %/100)
                </p>
              </div>
            </div>

            <div className="mt-4">
              <label
                htmlFor="quoter-notes"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Observaciones para el cliente (aparecen en PDF y WhatsApp)
              </label>
              <textarea
                id="quoter-notes"
                rows={2}
                value={quoteDraft.notes}
                onChange={(e) => updateField('notes', e.target.value)}
                placeholder="Ej. Incluye instalación en piso 2, color a confirmar con muestrario."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-[#0F172A] focus:border-amber-500 focus:outline-none"
              />
            </div>
          </section>

          {/* 5. COTIZACIONES GUARDADAS (recuperables + compatibilidad con resúmenes antiguos) */}
          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <History className="h-4 w-4 text-amber-600" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-[#0F172A]">
                  Cotizaciones guardadas ({quotes.length})
                </h2>
              </div>
              <span className="text-[11px] text-slate-600">
                El borrador activo se autoguarda en este navegador
              </span>
            </div>

            {quotes.length === 0 ? (
              <p className="text-xs text-slate-500">
                Aún no hay cotizaciones guardadas. Usa &ldquo;Guardar registro&rdquo; para conservarla.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {quotes.slice(0, 8).map((q) => {
                  const canReopen = isReopenable(q);
                  const isCurrent = Boolean(q.quoteId && q.quoteId === quoteDraft.quoteId);
                  return (
                    <li
                      key={q.id}
                      className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono font-bold text-slate-700">{q.code}</span>
                          <span className="truncate font-semibold text-[#0F172A]">
                            {q.projectName}
                          </span>
                          {isCurrent && (
                            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                              En edición
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-600">
                          {q.clientName} · {q.mode} · {formatShortDate(q.createdAt)}
                        </p>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <span className="whitespace-nowrap font-bold text-[#0F172A]">
                          {formatMoney(q.finalPrice, q.currency)}
                        </span>
                        {canReopen ? (
                          <button
                            type="button"
                            onClick={() => reopenQuote(q)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:border-amber-300 hover:bg-amber-50 hover:text-amber-800"
                          >
                            <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                            Reabrir
                          </button>
                        ) : (
                          <span className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[10px] font-semibold text-slate-500">
                            Solo resumen
                          </span>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        {/* STICKY FINANCIAL SUMMARY PANEL */}
        <aside id="quoter-summary-panel" className="xl:col-span-4">
          <div className="sticky top-6 space-y-4 rounded-2xl border border-slate-800 bg-[#0F172A] p-5 text-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-600 text-white">
                  <Calculator className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-base font-bold text-white">
                    Resumen Financiero
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    Cálculo automático en tiempo real
                  </p>
                </div>
              </div>
              <span className="rounded-md bg-slate-800 px-2 py-1 text-xs font-bold text-amber-400">
                {quoteDraft.mode}
              </span>
            </div>

            {/* Cost Breakdown */}
            <div className="space-y-2.5 text-sm">
              {showMelamine && (
                <div className="flex items-center justify-between gap-3 text-slate-300">
                  <span>Melamina + corte + merma</span>
                  <span className="whitespace-nowrap font-medium text-white">
                    {formatMoney(totals.melamineSubtotal, quoteDraft.currency)}
                  </span>
                </div>
              )}
              {showWood && (
                <div className="flex items-center justify-between gap-3 text-slate-300">
                  <span>
                    Madera ({totals.totalBoardFeet.toFixed(1)} PT) + acabados
                  </span>
                  <span className="whitespace-nowrap font-medium text-white">
                    {formatMoney(totals.woodSubtotal, quoteDraft.currency)}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between gap-3 text-slate-300">
                <span>Herrajes ({quoteDraft.hardwareItems.length} ítems)</span>
                <span className="whitespace-nowrap font-medium text-white">
                  {formatMoney(totals.hardwareSubtotal, quoteDraft.currency)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 text-slate-300">
                <span>Mano de obra</span>
                <span className="whitespace-nowrap font-medium text-white">
                  {formatMoney(totals.laborCost, quoteDraft.currency)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 text-slate-300">
                <span>Flete / Instalación</span>
                <span className="whitespace-nowrap font-medium text-white">
                  {formatMoney(totals.deliveryCost, quoteDraft.currency)}
                </span>
              </div>
            </div>

            {/* Totals Box */}
            <div className="space-y-2.5 rounded-xl bg-slate-800/80 p-4">
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="text-slate-300">Costo total interno</span>
                <span className="whitespace-nowrap font-bold text-white">
                  {formatMoney(totals.totalCost, quoteDraft.currency)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="text-emerald-400">
                  Recargo sobre costo ({quoteDraft.marginPercent}%)
                </span>
                <span className="whitespace-nowrap font-bold text-emerald-400">
                  +{formatMoney(totals.netProfit, quoteDraft.currency)}
                </span>
              </div>
              <div className="border-t border-slate-700 pt-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                  Precio final al cliente
                </p>
                <p
                  id="quoter-final-price"
                  className="mt-1 whitespace-nowrap font-display text-3xl font-extrabold text-white"
                >
                  {formatMoney(totals.finalPriceRounded, quoteDraft.currency)}
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2.5 pt-1">
              <button
                id="btn-download-quote-pdf"
                type="button"
                disabled={exportingPdf}
                onClick={handleDownloadQuotePdf}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold text-[#0F172A] transition-colors hover:bg-slate-100 disabled:opacity-60"
              >
                {exportingPdf ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <FileDown className="h-4 w-4 text-amber-600" />
                )}
                Descargar Cotización PDF
              </button>

              <button
                id="btn-send-whatsapp"
                type="button"
                onClick={handleSendWhatsApp}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-emerald-500"
              >
                <MessageCircle className="h-4 w-4" />
                Enviar por WhatsApp
              </button>

              <button
                id="btn-convert-to-project"
                type="button"
                onClick={handleConvertProject}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-600 px-4 py-3 text-sm font-bold text-white shadow-md shadow-amber-900/30 transition-colors hover:bg-amber-500"
              >
                <KanbanSquare className="h-4 w-4" />
                Convertir a Proyecto
              </button>
            </div>

            <p className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-400">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
              El PDF para el cliente muestra el logo de tu taller y oculta
              automáticamente tu recargo y costos internos.
            </p>
          </div>
        </aside>
      </div>

      {/* Barra móvil compacta: mantiene visibles precio final y acción siguiente sin scroll */}
      <div
        id="quoter-mobile-bar"
        className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-between gap-3 border-t border-slate-800 bg-[#0F172A]/95 px-4 py-2.5 text-white shadow-lg backdrop-blur-xs xl:hidden"
      >
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-amber-400">
            Precio final
          </p>
          <p className="truncate font-display text-lg font-extrabold leading-tight text-white">
            {formatMoney(totals.finalPriceRounded, quoteDraft.currency)}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <a
            href="#quoter-summary-panel"
            className="rounded-xl border border-slate-600 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800"
          >
            Resumen
          </a>
          <button
            type="button"
            onClick={handleConvertProject}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-amber-500"
          >
            <KanbanSquare className="h-3.5 w-3.5" aria-hidden="true" />
            Convertir
          </button>
        </div>
      </div>
    </div>
  );
}
