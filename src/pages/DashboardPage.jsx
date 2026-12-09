import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Layers,
  PlusCircle,
  Sparkles,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import MoneyByCurrency from '../components/MoneyByCurrency';
import { useApp } from '../context/AppContext';
import { projectBalance } from '../utils/ledger';
import {
  formatMoney,
  formatShortDate,
  getDeliveryUrgency,
} from '../utils/formatters';

export default function DashboardPage() {
  const {
    workshop,
    kpis,
    projects,
    navigate,
    resetQuoteDraft,
    setSelectedBlueprint,
  } = useApp();

  const upcomingDeliveries = [...projects]
    .filter((p) => p.status !== 'Entregado')
    .sort((a, b) => (a.deliveryDate || '').localeCompare(b.deliveryDate || ''))
    .slice(0, 5);

  const handleNewQuote = () => {
    resetQuoteDraft(false);
    navigate('quoter');
  };

  const kpiCards = [
    {
      label: 'Total cotizado del mes',
      value: (
        <MoneyByCurrency amounts={kpis.totalQuotedThisMonthByCurrency} fallbackCurrency={workshop.currency} />
      ),
      helper: 'Propuestas emitidas este mes (por moneda)',
      icon: TrendingUp,
      iconBg: 'bg-slate-900 text-amber-400',
    },
    {
      label: 'Proyectos activos',
      value: String(kpis.activeProjectsCount),
      helper: 'En aprobación, taller o entrega',
      icon: ClipboardList,
      iconBg: 'bg-amber-100 text-amber-700',
    },
    {
      label: 'Saldo por cobrar',
      value: (
        <MoneyByCurrency amounts={kpis.pendingBalanceByCurrency} fallbackCurrency={workshop.currency} />
      ),
      helper: 'Pendiente tras adelantos (por moneda)',
      icon: Wallet,
      iconBg: 'bg-emerald-100 text-emerald-700',
    },
    {
      label: 'Planos nuevos del mes',
      value: String(kpis.newBlueprintsCount),
      helper: 'Con despiece y guía PDF',
      icon: Layers,
      iconBg: 'bg-sky-100 text-sky-700',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-amber-600">
            Resumen operativo
          </p>
          <h1 className="mt-0.5 font-display text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
            Panel de Control — {workshop.name}
          </h1>
        </div>

        <button
          id="btn-dashboard-new-quote"
          type="button"
          onClick={handleNewQuote}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-600 px-5 py-3 text-sm font-bold text-white shadow-sm shadow-amber-900/20 transition-all hover:bg-amber-700 active:scale-[0.99]"
        >
          <PlusCircle className="h-4 w-4" />
          Nueva Cotización
        </button>
      </div>

      {/* 4 KPI Cards */}
      <section
        aria-label="Indicadores clave"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-shadow hover:shadow-md hover:shadow-slate-900/5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-500">
                    {card.label}
                  </p>
                  <p className="mt-2 whitespace-nowrap font-display text-xl font-extrabold text-[#0F172A] 2xl:text-2xl">
                    {card.value}
                  </p>
                </div>
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${card.iconBg}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-3 text-xs text-slate-400">{card.helper}</p>
            </div>
          );
        })}
      </section>

      {/* Featured Banner: 2 Planos Nuevos del Mes */}
      <section className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0F172A] text-white shadow-md">
        <div className="flex flex-col gap-5 p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-bold text-amber-300">
                <Sparkles className="h-3.5 w-3.5" />
                Estrenos de biblioteca
              </div>
              <h2 className="mt-2.5 font-display text-xl font-extrabold text-white sm:text-2xl">
                2 Planos Nuevos del Mes listos para fabricar
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-slate-300">
                Incluyen render de presentación para cliente, despiece en
                milímetros con tapacantos, lista de herrajes y guía de armado PDF
                en 3 páginas.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('blueprints')}
              className="inline-flex shrink-0 items-center gap-2 self-start rounded-xl bg-amber-600 px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-amber-500 md:self-auto"
            >
              Explorar toda la biblioteca
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {kpis.newBlueprints.map((bp) => (
              <button
                key={bp.id}
                type="button"
                onClick={() => setSelectedBlueprint(bp)}
                className="group flex items-center gap-4 rounded-xl border border-slate-700/80 bg-slate-800/75 p-3.5 text-left transition-all hover:border-amber-500/70 hover:bg-slate-800"
              >
                <img
                  src={bp.image}
                  alt={bp.name}
                  className="h-22 w-28 shrink-0 rounded-lg bg-[#F4F3F0] object-cover"
                />
                <div className="min-w-0 flex-1">
                  <span className="text-[11px] font-semibold text-amber-400">
                    {bp.category} · {bp.material}
                  </span>
                  <p className="mt-0.5 text-sm font-bold leading-snug text-white group-hover:text-amber-200">
                    {bp.name}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    {bp.dimensions.widthCm} × {bp.dimensions.heightCm} ×{' '}
                    {bp.dimensions.depthCm} cm
                  </p>
                  <span className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-amber-400">
                    Abrir detalle <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Upcoming Deliveries List */}
      <section className="rounded-2xl border border-slate-200/90 bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <CalendarClock className="h-5 w-5 text-amber-600" />
            <div>
              <h2 className="font-display text-base font-bold text-[#0F172A]">
                Próximas entregas en taller
              </h2>
              <p className="text-xs text-slate-500">
                Alertas automáticas de plazo y saldo pendiente por pedido
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('kanban')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-300 hover:bg-amber-50 hover:text-amber-800"
          >
            Ir al tablero Kanban
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {upcomingDeliveries.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
            <CheckCircle2 className="h-10 w-10 text-emerald-500" />
            <p className="mt-3 text-sm font-semibold text-slate-800">
              No hay entregas pendientes en este momento
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Crea una cotización y conviértela a proyecto para hacer seguimiento aquí.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {upcomingDeliveries.map((project) => {
              const urgency = getDeliveryUrgency(
                project.deliveryDate,
                project.status
              );
              const { remaining: balance } = projectBalance(project);

              const badgeStyle =
                urgency.tone === 'red'
                  ? 'border-rose-200 bg-rose-50 text-rose-700'
                  : urgency.tone === 'amber'
                  ? 'border-amber-200 bg-amber-50 text-amber-800'
                  : 'border-slate-200 bg-slate-50 text-slate-600';

              return (
                <li
                  key={project.id}
                  className="flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] font-semibold text-slate-400">
                        {project.quoteCode}
                      </span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                        {project.status}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-bold ${badgeStyle}`}
                      >
                        {(urgency.tone === 'red' || urgency.tone === 'amber') && (
                          <AlertTriangle className="h-3 w-3" />
                        )}
                        {urgency.label}
                      </span>
                    </div>
                    <p className="mt-1 font-semibold text-[#0F172A]">
                      {project.title}
                    </p>
                    <p className="text-xs text-slate-500">
                      Cliente: {project.clientName} · Entrega:{' '}
                      <strong className="text-slate-700">
                        {formatShortDate(project.deliveryDate)}
                      </strong>
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <div className="text-left sm:text-right">
                      <p className="text-[11px] font-medium text-slate-400">
                        Saldo pendiente
                      </p>
                      <p
                        className={`text-sm font-bold ${
                          balance > 0 ? 'text-amber-700' : 'text-emerald-700'
                        }`}
                      >
                        {balance > 0
                          ? formatMoney(balance, project.currency)
                          : 'Pagado 100%'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('kanban')}
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-slate-300 hover:bg-slate-100"
                    >
                      Gestionar
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
