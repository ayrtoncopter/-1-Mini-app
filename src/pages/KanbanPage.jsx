import { useState } from 'react';
import {
  AlertTriangle,
  Banknote,
  Calendar,
  ChevronLeft,
  ChevronRight,
  GripVertical,
  Plus,
  Trash2,
  User,
} from 'lucide-react';
import NewProjectModal from '../components/NewProjectModal';
import MoneyByCurrency from '../components/MoneyByCurrency';
import PaymentModal from '../components/PaymentModal';
import { useApp } from '../context/AppContext';
import { KANBAN_COLUMNS } from '../data/initialSeed';
import {
  formatMoney,
  formatShortDate,
  getDeliveryUrgency,
} from '../utils/formatters';
import { projectBalance } from '../utils/ledger';

export default function KanbanPage() {
  const {
    projects,
    workshop,
    moveProjectStatus,
    addProjectPayment,
    createManualProject,
    deleteProject,
    kpis,
  } = useApp();

  const [draggedId, setDraggedId] = useState(null);
  const [dragOverCol, setDragOverCol] = useState(null);
  const [paymentProjectId, setPaymentProjectId] = useState(null);
  const [showNewModal, setShowNewModal] = useState(false);

  const paymentProject =
    projects.find((p) => p.id === paymentProjectId) || null;

  // Saldo por cobrar agrupado por moneda (sin sumar S/ con $).
  const pendingByCurrency = kpis.pendingBalanceByCurrency;

  const handleDropOnColumn = (columnId) => {
    if (draggedId) {
      const proj = projects.find((p) => p.id === draggedId);
      if (proj && proj.status !== columnId) {
        moveProjectStatus(draggedId, columnId);
      }
    }
    setDraggedId(null);
    setDragOverCol(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-amber-600">
            Seguimiento de producción y cobros
          </p>
          <h1 className="mt-0.5 font-display text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
            Control de Pedidos (Kanban)
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Arrastra las tarjetas o usa las flechas rápidas para avanzar cada
            mueble y registrar adelantos.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-right">
            <p className="text-[11px] font-semibold text-amber-800">
              Saldo total por cobrar
            </p>
            <MoneyByCurrency
              amounts={pendingByCurrency}
              fallbackCurrency={workshop.currency}
              className="font-display text-base font-extrabold text-amber-950"
            />
          </div>
          <button
            id="btn-new-kanban-project"
            type="button"
            onClick={() => setShowNewModal(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-slate-800"
          >
            <Plus className="h-4 w-4 text-amber-400" />
            Nuevo Pedido
          </button>
        </div>
      </div>

      {/* 4-Column Kanban Board */}
      <div className="grid gap-3.5 md:grid-cols-2 xl:grid-cols-4">
        {KANBAN_COLUMNS.map((col, colIndex) => {
          const colProjects = projects.filter((p) => p.status === col.id);
          const isDropTarget = dragOverCol === col.id;

          return (
            <section
              key={col.id}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverCol(col.id);
              }}
              onDragLeave={() => setDragOverCol(null)}
              onDrop={(e) => {
                e.preventDefault();
                handleDropOnColumn(col.id);
              }}
              className={`flex min-h-[420px] flex-col rounded-2xl border p-3.5 transition-colors ${
                isDropTarget
                  ? 'border-amber-400 bg-amber-50/50'
                  : 'border-slate-200/90 bg-slate-100/70'
              }`}
            >
              {/* Column Header */}
              <div className="mb-3 flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${col.accent}`} />
                  <h2 className="font-display text-sm font-bold text-[#0F172A]">
                    {col.label}
                  </h2>
                </div>
                <span
                  className={`rounded-full border px-2 py-0.5 text-xs font-bold ${col.badge}`}
                >
                  {colProjects.length}
                </span>
              </div>

              {/* Cards Stack */}
              <div className="flex flex-1 flex-col gap-3">
                {colProjects.length === 0 ? (
                  <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-slate-300/90 bg-white/50 p-6 text-center text-xs text-slate-400">
                    Suelta un pedido aquí
                  </div>
                ) : (
                  colProjects.map((project) => {
                    const { paid, remaining, overpaid } = projectBalance(project);
                    const pct =
                      project.totalPrice > 0
                        ? Math.min(100, Math.round((paid / project.totalPrice) * 100))
                        : 100;
                    const urgency = getDeliveryUrgency(
                      project.deliveryDate,
                      project.status
                    );

                    const prevCol = KANBAN_COLUMNS[colIndex - 1];
                    const nextCol = KANBAN_COLUMNS[colIndex + 1];

                    return (
                      <article
                        key={project.id}
                        draggable
                        onDragStart={() => setDraggedId(project.id)}
                        onDragEnd={() => {
                          setDraggedId(null);
                          setDragOverCol(null);
                        }}
                        className="group rounded-xl border border-slate-200 bg-white p-4 shadow-2xs transition-all hover:border-amber-300/90 hover:shadow-md"
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <div className="flex min-w-0 items-center gap-1.5">
                            <GripVertical className="h-3.5 w-3.5 shrink-0 cursor-grab text-slate-300 group-hover:text-slate-500" />
                            <span className="truncate whitespace-nowrap font-mono text-[11px] font-semibold text-slate-400">
                              {project.quoteCode}
                            </span>
                            <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                              {project.materialMode}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => deleteProject(project.id)}
                            title="Eliminar pedido"
                            aria-label="Eliminar pedido"
                            className="shrink-0 rounded-md p-1 text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <h3 className="mt-2 font-display text-sm font-bold leading-snug text-[#0F172A]">
                          {project.title}
                        </h3>

                        <div className="mt-2 space-y-1 text-xs text-slate-500">
                          <p className="flex items-center gap-1.5">
                            <User className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            <span className="truncate font-medium text-slate-700">
                              {project.clientName}
                            </span>
                          </p>
                          <p className="flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            <span className="whitespace-nowrap">
                              {formatShortDate(project.deliveryDate)}
                            </span>
                            {(urgency.tone === 'red' || urgency.tone === 'amber') && (
                              <span
                                className={`ml-auto inline-flex shrink-0 items-center gap-0.5 whitespace-nowrap rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                  urgency.tone === 'red'
                                    ? 'bg-rose-50 text-rose-700'
                                    : 'bg-amber-50 text-amber-800'
                                }`}
                              >
                                <AlertTriangle className="h-2.5 w-2.5" />
                                {urgency.label}
                              </span>
                            )}
                          </p>
                        </div>

                        {project.notes && (
                          <div className="mt-2.5 rounded-lg bg-slate-50 p-2">
                            <p className="line-clamp-2 text-[11px] leading-relaxed text-slate-500">
                              {project.notes}
                            </p>
                          </div>
                        )}

                        {/* Payment Progress */}
                        <div className="mt-3 rounded-xl border border-slate-100 bg-slate-50/90 p-2.5">
                          <div className="flex items-center justify-between gap-2 text-[11px]">
                            <span className="whitespace-nowrap font-medium text-slate-500">
                              Total: {formatMoney(project.totalPrice, project.currency)}
                            </span>
                            <span className="font-bold text-slate-700">{pct}%</span>
                          </div>
                          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                            <div
                              className={`h-full rounded-full transition-all ${
                                remaining === 0 ? 'bg-emerald-500' : 'bg-amber-500'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-1 text-[11px]">
                            <span className="whitespace-nowrap font-semibold text-emerald-700">
                              Abonado: {formatMoney(paid, project.currency)}
                            </span>
                            <span
                              className={`whitespace-nowrap font-bold ${
                                remaining > 0 ? 'text-amber-800' : overpaid > 0 ? 'text-red-700' : 'text-emerald-700'
                              }`}
                            >
                              {remaining > 0
                                ? `Saldo: ${formatMoney(remaining, project.currency)}`
                                : overpaid > 0
                                  ? `Excedente: ${formatMoney(overpaid, project.currency)}`
                                  : 'Saldado'}
                            </span>
                          </div>
                        </div>

                        {/* Card Actions: Payment + Quick Move Arrows */}
                        <div className="mt-3 flex items-center justify-between gap-1.5 pt-1">
                          <button
                            type="button"
                            onClick={() => setPaymentProjectId(project.id)}
                            className="inline-flex flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-lg border border-amber-200 bg-amber-50 px-2 py-1.5 text-[11px] font-bold text-amber-800 transition-colors hover:bg-amber-100"
                          >
                            <Banknote className="h-3.5 w-3.5 shrink-0" />
                            Adelanto
                          </button>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={!prevCol}
                              onClick={() =>
                                prevCol && moveProjectStatus(project.id, prevCol.id)
                              }
                              title={
                                prevCol ? `Mover a ${prevCol.label}` : 'Primera columna'
                              }
                              aria-label="Mover a columna anterior"
                              className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-35"
                            >
                              <ChevronLeft className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={!nextCol}
                              onClick={() =>
                                nextCol && moveProjectStatus(project.id, nextCol.id)
                              }
                              title={
                                nextCol ? `Mover a ${nextCol.label}` : 'Última columna'
                              }
                              aria-label="Mover a columna siguiente"
                              className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-35"
                            >
                              <ChevronRight className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            </section>
          );
        })}
      </div>

      {/* Payment Registration Modal */}
      {paymentProject && (
        <PaymentModal
          project={paymentProject}
          onClose={() => setPaymentProjectId(null)}
          onSavePayment={addProjectPayment}
        />
      )}

      {/* New Project Modal */}
      {showNewModal && (
        <NewProjectModal
          currency={workshop.currency}
          onClose={() => setShowNewModal(false)}
          onCreate={createManualProject}
        />
      )}
    </div>
  );
}
