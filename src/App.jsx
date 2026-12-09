import { AlertTriangle, Hammer, Menu } from 'lucide-react';
import BlueprintDetailModal from './components/BlueprintDetailModal';
import Sidebar from './components/Sidebar';
import ToastContainer from './components/ToastContainer';
import { AppProvider, useApp } from './context/AppContext';
import BlueprintsPage from './pages/BlueprintsPage';
import DashboardPage from './pages/DashboardPage';
import KanbanPage from './pages/KanbanPage';
import QuoterPage from './pages/QuoterPage';
import WorkshopPage from './pages/WorkshopPage';

function AppShell() {
  const {
    activePage,
    setMobileMenuOpen,
    selectedBlueprint,
    setSelectedBlueprint,
    workshop,
    storageIssue,
    retryPersistence,
  } = useApp();

  const renderPage = () => {
    switch (activePage) {
      case 'blueprints':
        return <BlueprintsPage />;
      case 'quoter':
        return <QuoterPage />;
      case 'kanban':
        return <KanbanPage />;
      case 'workshop':
        return <WorkshopPage />;
      case 'dashboard':
      default:
        return <DashboardPage />;
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <Sidebar />

      {/* Mobile Top Bar */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur-xs lg:hidden">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-600 text-white">
            <Hammer className="h-4 w-4" />
          </div>
          <span className="font-display text-base font-extrabold text-[#0F172A]">
            Taller<span className="text-amber-600">Pro</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden max-w-[160px] truncate text-xs font-medium text-slate-500 sm:inline">
            {workshop.name}
          </span>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Abrir menú de navegación"
            className="rounded-xl border border-slate-200 bg-white p-2 text-slate-700 hover:bg-slate-50"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="lg:pl-64">
        <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {storageIssue && (
            <div
              role="alert"
              className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-semibold text-red-900 shadow-xs"
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
                <span>{storageIssue}</span>
              </div>
              <button
                type="button"
                onClick={retryPersistence}
                className="rounded-xl bg-red-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-red-800"
              >
                Reintentar guardado
              </button>
            </div>
          )}
          {renderPage()}
        </div>
      </main>

      {/* Global Blueprint Detail Modal (accessible from Dashboard & Blueprints) */}
      {selectedBlueprint && (
        <BlueprintDetailModal
          blueprint={selectedBlueprint}
          onClose={() => setSelectedBlueprint(null)}
        />
      )}

      {/* Visual Toast Notifications */}
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
