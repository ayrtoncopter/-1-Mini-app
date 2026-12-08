import { useMemo, useState } from 'react';
import { Filter, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import BlueprintCard from '../components/BlueprintCard';
import { useApp } from '../context/AppContext';
import {
  BLUEPRINT_CATEGORIES,
  BLUEPRINT_MATERIALS,
} from '../data/blueprintsCatalog';

export default function BlueprintsPage() {
  const { blueprints, setSelectedBlueprint } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Todas');
  const [selectedMaterial, setSelectedMaterial] = useState('Todos');

  const filteredBlueprints = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return blueprints.filter((bp) => {
      const matchesCategory =
        selectedCategory === 'Todas' || bp.category === selectedCategory;
      const matchesMaterial =
        selectedMaterial === 'Todos' || bp.material === selectedMaterial;
      const matchesQuery =
        !q ||
        bp.name.toLowerCase().includes(q) ||
        bp.category.toLowerCase().includes(q) ||
        bp.material.toLowerCase().includes(q) ||
        bp.summary.toLowerCase().includes(q);
      return matchesCategory && matchesMaterial && matchesQuery;
    });
  }, [blueprints, searchTerm, selectedCategory, selectedMaterial]);

  const hasActiveFilters =
    searchTerm.trim() !== '' ||
    selectedCategory !== 'Todas' ||
    selectedMaterial !== 'Todos';

  const handleClearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('Todas');
    setSelectedMaterial('Todos');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-amber-600">
            Catálogo técnico de carpintería
          </p>
          <h1 className="mt-0.5 font-display text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
            Biblioteca de Planos
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Renders de presentación listos para mostrar al cliente, despiece
            técnico en mm y guía de armado multipágina en PDF.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs">
          <SlidersHorizontal className="h-4 w-4 text-amber-600" />
          <span>
            Mostrando <strong className="text-[#0F172A]">{filteredBlueprints.length}</strong> de{' '}
            {blueprints.length} planos
          </span>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          {/* Real-time search */}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="blueprint-search-input"
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por mueble, categoría o material (ej. Montessori, ropero, roble...)"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pr-4 pl-10 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            />
          </div>

          {/* Material filter */}
          <div className="flex flex-wrap items-center gap-1.5">
            {['Todos', ...BLUEPRINT_MATERIALS].map((mat) => {
              const active = selectedMaterial === mat;
              return (
                <button
                  key={mat}
                  type="button"
                  onClick={() => setSelectedMaterial(mat)}
                  className={`rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#0F172A] text-white shadow-xs'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-[#0F172A]'
                  }`}
                >
                  {mat}
                </button>
              );
            })}
          </div>

          {hasActiveFilters && (
            <button
              id="btn-clear-blueprint-filters"
              type="button"
              onClick={handleClearFilters}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-800 transition-colors hover:bg-amber-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Limpiar filtros
            </button>
          )}
        </div>

        {/* Exact 6-category pills */}
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3.5">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400 mr-1">
            <Filter className="h-3.5 w-3.5" />
            Categorías:
          </span>
          {['Todas', ...BLUEPRINT_CATEGORIES].map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Grid or Elegant Empty State */}
      {filteredBlueprints.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <Search className="h-6 w-6" />
          </div>
          <h3 className="mt-4 font-display text-lg font-bold text-[#0F172A]">
            No encontramos planos con esos filtros
          </h3>
          <p className="mt-1 max-w-md text-sm text-slate-500">
            Prueba cambiando la categoría, el tipo de material o borrando el
            término de búsqueda para ver todo el catálogo disponible.
          </p>
          <button
            type="button"
            onClick={handleClearFilters}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-amber-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-amber-700"
          >
            <RotateCcw className="h-4 w-4" />
            Limpiar filtros
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filteredBlueprints.map((bp) => (
            <BlueprintCard
              key={bp.id}
              blueprint={bp}
              onSelect={setSelectedBlueprint}
            />
          ))}
        </div>
      )}
    </div>
  );
}
