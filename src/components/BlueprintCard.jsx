import { useState } from 'react';
import { ArrowUpRight, ImageOff, Ruler, Sparkles } from 'lucide-react';

const MATERIAL_BADGE = {
  Melamina: 'bg-slate-900 text-white',
  Madera: 'bg-amber-600 text-white',
  Mixto: 'bg-sky-700 text-white',
};

const DIFFICULTY_STYLE = {
  Básico: 'text-emerald-700 bg-emerald-50 border-emerald-200',
  Intermedio: 'text-amber-700 bg-amber-50 border-amber-200',
  Avanzado: 'text-slate-700 bg-slate-100 border-slate-200',
};

export default function BlueprintCard({ blueprint, onSelect }) {
  const [imgError, setImgError] = useState(false);

  return (
    <article
      onClick={() => onSelect(blueprint)}
      className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-300/80 hover:shadow-md hover:shadow-slate-900/5"
    >
      {/* Isolated photorealistic final render ONLY */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F4F3F0]">
        {!imgError ? (
          <img
            src={blueprint.image}
            alt={blueprint.name}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-slate-100 text-slate-400">
            <ImageOff className="h-8 w-8" />
            <span className="text-xs font-medium">Render no disponible</span>
          </div>
        )}

        {/* Material pill */}
        <span
          className={`absolute top-3 left-3 rounded-lg px-2.5 py-1 text-[11px] font-semibold tracking-wide shadow-xs ${
            MATERIAL_BADGE[blueprint.material] || 'bg-slate-800 text-white'
          }`}
        >
          {blueprint.material}
        </span>

        {/* New of the month badge */}
        {blueprint.isNewThisMonth && (
          <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-lg bg-amber-500 px-2.5 py-1 text-[11px] font-bold text-white shadow-xs">
            <Sparkles className="h-3 w-3" />
            Nuevo
          </span>
        )}
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-amber-700">
            {blueprint.category}
          </span>
          <span
            className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${
              DIFFICULTY_STYLE[blueprint.difficulty] || DIFFICULTY_STYLE.Intermedio
            }`}
          >
            {blueprint.difficulty}
          </span>
        </div>

        <h3 className="font-display text-base font-bold text-[#0F172A] transition-colors group-hover:text-amber-700">
          {blueprint.name}
        </h3>

        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
          {blueprint.summary}
        </p>

        <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3.5 mt-4">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
            <Ruler className="h-3.5 w-3.5 text-slate-400" />
            <span>
              {blueprint.dimensions.widthCm} × {blueprint.dimensions.heightCm} ×{' '}
              {blueprint.dimensions.depthCm} cm
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F172A] transition-colors group-hover:text-amber-600">
            Ver plano
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </article>
  );
}
