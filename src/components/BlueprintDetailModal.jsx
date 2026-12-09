import { useState } from 'react';
import {
  Calculator,
  Clock,
  FileDown,
  ImageOff,
  Loader2,
  Package,
  Ruler,
  Wrench,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { generateBlueprintGuidePdf } from '../utils/pdfGenerators';
import { useDialogA11y } from './useDialogA11y';

export default function BlueprintDetailModal({ blueprint, onClose }) {
  const { workshop, loadBlueprintIntoQuoter, addToast } = useApp();
  const [downloading, setDownloading] = useState(false);
  const [imgError, setImgError] = useState(false);
  const dialogRef = useDialogA11y(onClose);

  if (!blueprint) return null;

  const handleDownloadPdf = async () => {
    try {
      setDownloading(true);
      await generateBlueprintGuidePdf(blueprint, workshop);
      addToast(`Guía de armado PDF (3 páginas) descargada para "${blueprint.name}".`);
    } catch (err) {
      console.error(err);
      addToast('Ocurrió un error al generar la guía PDF.', 'error');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/65 p-3 backdrop-blur-xs sm:p-6"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="blueprint-modal-title"
        tabIndex={-1}
        className="animate-modal-in flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-slate-50/80 px-5 py-4 sm:px-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                {blueprint.category}
              </span>
              <span className="rounded-md bg-slate-900 px-2.5 py-0.5 text-xs font-semibold text-white">
                {blueprint.material}
              </span>
              <span className="rounded-md border border-slate-200 bg-white px-2.5 py-0.5 text-xs font-medium text-slate-600">
                Nivel: {blueprint.difficulty}
              </span>
            </div>
            <h2
              id="blueprint-modal-title"
              className="mt-1.5 font-display text-xl font-extrabold text-[#0F172A] sm:text-2xl"
            >
              {blueprint.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar detalle del plano"
            className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {/* Top Split: Render + General Specs */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-[#F4F3F0]">
                {!imgError ? (
                  <img
                    src={blueprint.image}
                    alt={blueprint.name}
                    onError={() => setImgError(true)}
                    className="aspect-[4/3] w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 text-slate-400">
                    <ImageOff className="h-9 w-9" />
                    <span className="text-xs">Vista previa no disponible</span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col justify-between gap-4 lg:col-span-6">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                  Descripción técnica
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {blueprint.summary}
                </p>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                      <Ruler className="h-3.5 w-3.5 text-amber-600" />
                      Medidas generales
                    </div>
                    <p className="mt-1 text-sm font-bold text-[#0F172A]">
                      {blueprint.dimensions.widthCm} × {blueprint.dimensions.heightCm} ×{' '}
                      {blueprint.dimensions.depthCm} cm
                    </p>
                    <p className="text-[11px] text-slate-400">Ancho × Alto × Prof.</p>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                      <Clock className="h-3.5 w-3.5 text-amber-600" />
                      Fabricación estimada
                    </div>
                    <p className="mt-1 text-sm font-bold text-[#0F172A]">
                      {blueprint.estimatedHours} horas taller
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {blueprint.cutList.length} tipos de pieza
                    </p>
                  </div>
                </div>
              </div>

              {/* Hardware Summary Card */}
              <div className="rounded-xl border border-amber-200/80 bg-amber-50/50 p-4">
                <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-900">
                  <Wrench className="h-4 w-4 text-amber-600" />
                  Lista de Herrajes ({blueprint.hardware.length})
                </div>
                <ul className="space-y-1.5">
                  {blueprint.hardware.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-center justify-between gap-2 text-xs text-slate-700"
                    >
                      <span>• {item.name}</span>
                      <span className="shrink-0 rounded bg-white px-2 py-0.5 font-semibold text-slate-900 border border-amber-200/70">
                        {item.qty} {item.unit}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Cut List Table */}
          <div className="mt-7">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-base font-bold text-[#0F172A]">
                <Package className="h-4 w-4 text-amber-600" />
                Tabla de Despiece y Tapacantos (mm)
              </h3>
              <span className="text-xs text-slate-500">
                L1/L2 = Largos · A1/A2 = Anchos
              </span>
            </div>

            <div
              tabIndex={0}
              role="region"
              aria-label="Tabla de despiece de piezas"
              className="overflow-x-auto rounded-xl border border-slate-200"
            >
              <table className="w-full min-w-[640px] border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="bg-[#0F172A] text-white">
                    <th className="px-3.5 py-2.5 text-center font-semibold">Código</th>
                    <th className="px-3.5 py-2.5 font-semibold">Pieza</th>
                    <th className="px-3.5 py-2.5 text-center font-semibold">Cant.</th>
                    <th className="px-3.5 py-2.5 font-semibold">Medidas (L × A × E)</th>
                    <th className="px-2.5 py-2.5 text-center font-semibold">L1</th>
                    <th className="px-2.5 py-2.5 text-center font-semibold">L2</th>
                    <th className="px-2.5 py-2.5 text-center font-semibold">A1</th>
                    <th className="px-2.5 py-2.5 text-center font-semibold">A2</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {blueprint.cutList.map((row) => (
                    <tr key={row.code} className="hover:bg-slate-50/90">
                      <td className="px-3.5 py-2.5 text-center">
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-amber-100 text-xs font-extrabold text-amber-900">
                          {row.code}
                        </span>
                      </td>
                      <td className="px-3.5 py-2.5 font-medium text-slate-900">
                        {row.part}
                      </td>
                      <td className="px-3.5 py-2.5 text-center font-bold text-slate-900">
                        {row.qty}
                      </td>
                      <td className="px-3.5 py-2.5 font-mono text-xs text-slate-700">
                        {row.lengthMm} × {row.widthMm} × {row.thicknessMm} mm
                      </td>
                      <td className="px-2.5 py-2.5 text-center text-xs text-slate-600">
                        {row.edge.L1}
                      </td>
                      <td className="px-2.5 py-2.5 text-center text-xs text-slate-600">
                        {row.edge.L2}
                      </td>
                      <td className="px-2.5 py-2.5 text-center text-xs text-slate-600">
                        {row.edge.A1}
                      </td>
                      <td className="px-2.5 py-2.5 text-center text-xs text-slate-600">
                        {row.edge.A2}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Assembly Preview Steps */}
          <div className="mt-7">
            <h3 className="mb-3 text-base font-bold text-[#0F172A]">
              Resumen del Armado Paso a Paso (incluido ilustrado en el PDF)
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {blueprint.assemblySteps.map((st) => (
                <div
                  key={st.step}
                  className="flex gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0F172A] text-xs font-bold text-amber-400">
                    {st.step}
                  </span>
                  <div>
                    <p className="text-xs font-bold text-[#0F172A]">{st.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {st.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sticky Modal Footer Actions */}
        <div className="flex flex-col-reverse gap-3 border-t border-slate-200 bg-slate-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100"
          >
            Cerrar
          </button>

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <button
              id="btn-download-blueprint-pdf"
              type="button"
              disabled={downloading}
              onClick={handleDownloadPdf}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-900 bg-white px-4 py-2.5 text-sm font-semibold text-[#0F172A] transition-colors hover:bg-slate-100 disabled:opacity-60"
            >
              {downloading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <FileDown className="h-4 w-4 text-amber-600" />
              )}
              {downloading ? 'Generando PDF...' : 'Descargar Guía de Armado PDF'}
            </button>

            <button
              id="btn-load-to-quoter"
              type="button"
              onClick={() => loadBlueprintIntoQuoter(blueprint)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm shadow-amber-900/20 transition-colors hover:bg-amber-700"
            >
              <Calculator className="h-4 w-4" />
              Cargar al Cotizador
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
