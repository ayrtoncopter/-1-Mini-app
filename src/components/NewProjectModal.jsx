import { useState } from 'react';
import { FolderPlus, X } from 'lucide-react';
import { getOffsetIsoDate } from '../utils/formatters';

export default function NewProjectModal({ currency, onClose, onCreate }) {
  const [form, setForm] = useState({
    title: '',
    clientName: '',
    clientPhone: '',
    materialMode: 'Melamina',
    totalPrice: '',
    initialAdvance: '',
    deliveryDate: getOffsetIsoDate(10),
    notes: '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.clientName.trim()) return;
    onCreate(form);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="animate-modal-in w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-amber-400">
              <FolderPlus className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-[#0F172A]">
                Nuevo Pedido en Taller
              </h3>
              <p className="text-xs text-slate-500">
                Se agregará a la columna Aprobado
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Nombre del mueble / proyecto *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Ej. Closet empotrado dormitorio principal"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Cliente *
              </label>
              <input
                type="text"
                required
                value={form.clientName}
                onChange={(e) => setForm({ ...form, clientName: e.target.value })}
                placeholder="Ej. Andrea Castillo"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Teléfono / WhatsApp
              </label>
              <input
                type="text"
                value={form.clientPhone}
                onChange={(e) => setForm({ ...form, clientPhone: e.target.value })}
                placeholder="+51 999 000 111"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Material
              </label>
              <select
                value={form.materialMode}
                onChange={(e) => setForm({ ...form, materialMode: e.target.value })}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-[#0F172A] focus:border-amber-500 focus:outline-none"
              >
                <option value="Melamina">Melamina</option>
                <option value="Madera">Madera</option>
                <option value="Mixto">Mixto</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Precio total ({currency}) *
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                required
                value={form.totalPrice}
                onChange={(e) => setForm({ ...form, totalPrice: e.target.value })}
                placeholder="1500"
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-semibold text-[#0F172A] focus:border-amber-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Adelanto ({currency})
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.initialAdvance}
                onChange={(e) =>
                  setForm({ ...form, initialAdvance: e.target.value })
                }
                placeholder="750"
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-[#0F172A] focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Fecha estimada de entrega
            </label>
            <input
              type="date"
              value={form.deliveryDate}
              onChange={(e) => setForm({ ...form, deliveryDate: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Notas de producción
            </label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Color de melamina, herrajes especiales, horario de entrega..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-[#0F172A] focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-xl bg-amber-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-amber-700"
            >
              Crear pedido
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
