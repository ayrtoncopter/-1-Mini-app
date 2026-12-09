import {
  Calculator,
  Hammer,
  KanbanSquare,
  LayoutDashboard,
  Layers,
  Settings,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useDialogA11y } from './useDialogA11y';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Inicio', subtitle: 'KPIs y entregas', icon: LayoutDashboard },
  { id: 'blueprints', label: 'Planos', subtitle: 'Catálogo y PDFs', icon: Layers },
  { id: 'quoter', label: 'Cotizador', subtitle: 'Melamina y madera', icon: Calculator },
  { id: 'kanban', label: 'Pedidos', subtitle: 'Tablero Kanban', icon: KanbanSquare },
  { id: 'workshop', label: 'Mi Taller', subtitle: 'Logo y precios base', icon: Settings },
];

export default function Sidebar() {
  const {
    activePage,
    navigate,
    mobileMenuOpen,
    setMobileMenuOpen,
    workshop,
    kpis,
  } = useApp();

  const logoSrc = workshop.logoDataUrl || workshop.logoUrl;

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0F172A] text-slate-200">
      {/* Brand Header */}
      <div className="flex items-center justify-between border-b border-slate-800/80 px-5 py-5">
        <button
          type="button"
          onClick={() => navigate('dashboard')}
          className="flex items-center gap-3 text-left group"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-600 text-white shadow-md shadow-amber-900/30 transition-transform group-hover:scale-105">
            <Hammer className="h-5 w-5" />
          </div>
          <div>
            <span className="block font-display text-lg font-extrabold tracking-tight text-white">
              Taller<span className="text-amber-500">Pro</span>
            </span>
            <span className="block text-[11px] font-medium text-slate-400">
              Gestión de Carpintería
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Cerrar menú"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-5" aria-label="Navegación principal">
        <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          Módulos del taller
        </p>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              id={`nav-${item.id}`}
              type="button"
              onClick={() => navigate(item.id)}
              className={`group flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left transition-all ${
                isActive
                  ? 'bg-amber-600 text-white shadow-sm shadow-amber-900/30'
                  : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
              }`}
            >
              <Icon
                className={`h-5 w-5 shrink-0 ${
                  isActive ? 'text-white' : 'text-slate-400 group-hover:text-amber-400'
                }`}
              />
              <div className="min-w-0 flex-1">
                <span className="block text-sm font-semibold leading-tight">
                  {item.label}
                </span>
                <span
                  className={`block truncate text-[11px] ${
                    isActive ? 'text-amber-100' : 'text-slate-400'
                  }`}
                >
                  {item.subtitle}
                </span>
              </div>
              {item.id === 'kanban' && kpis.activeProjectsCount > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-800 text-amber-400'
                  }`}
                >
                  {kpis.activeProjectsCount}
                </span>
              )}
              {item.id === 'blueprints' && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-amber-500/15 text-amber-400'
                  }`}
                >
                  +{kpis.newBlueprintsCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Active Workshop Footer Badge */}
      <div className="border-t border-slate-800/80 p-4">
        <button
          type="button"
          onClick={() => navigate('workshop')}
          className="flex w-full items-center gap-3 rounded-xl bg-slate-800/70 p-3 text-left transition-colors hover:bg-slate-800"
        >
          {logoSrc ? (
            <img
              src={logoSrc}
              alt={workshop.name}
              className="h-9 w-9 shrink-0 rounded-lg bg-white object-contain p-0.5"
            />
          ) : (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-700 text-xs font-bold text-amber-400">
              {(workshop.name || 'TP').slice(0, 2).toUpperCase()}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-white">
              {workshop.name}
            </p>
            <p className="truncate text-[11px] text-slate-400">
              Moneda base: {workshop.currency}
            </p>
          </div>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <MobileDrawer onClose={() => setMobileMenuOpen(false)}>
          {sidebarContent}
        </MobileDrawer>
      )}
    </>
  );
}

function MobileDrawer({ onClose, children }) {
  const dialogRef = useDialogA11y(onClose);
  return (
    <div className="fixed inset-0 z-50 flex lg:hidden">
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
        onClick={onClose}
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Menú de navegación"
        tabIndex={-1}
        className="relative z-10 w-72 max-w-[85vw] shadow-2xl"
      >
        {children}
      </div>
    </div>
  );
}
