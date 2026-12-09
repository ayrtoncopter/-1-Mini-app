import { useRef, useState } from 'react';
import { FolderPlus, X } from 'lucide-react';
import { getOffsetIsoDate } from '../utils/formatters';
import { generateId, validateManualProject } from '../utils/ledger';
import { useDialogA11y } from './useDialogA11y';

const inputBase =
  'w-full rounded-xl border px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20';

function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1 text-xs font-semibold text-red-700">
      {message}
    </p>
  );
}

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
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  // Identidad de esta operación de alta: un doble envío crea un solo pedido.
  const [opId] = useState(() => generateId('op'));
  const titleRef = useRef(null);
  const dialogRef = useDialogA11y(onClose, titleRef);

  const update = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (submitting) return;
    const payload = { ...form, currency };
    const v = validateManualProject(payload);
    if (!v.ok) {
      setErrors(v.errors);
      return;
    }
    setSubmitting(true);
    const result = onCreate(payload, opId);
    if (result?.status === 'error') {
      setErrors(result.errors || {});
      setSubmitting(false);
      return;
    }
    onClose();
  };

  const errProps = (field) => ({
    'aria-invalid': errors[field] ? 'true' : 'false',
    'aria-describedby': errors[field] ? `np-${field}-error` : undefined,
  });
  const borderFor = (field) => (errors[field] ? 'border-red-400' : 'border-slate-300');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-project-modal-title"
        tabIndex={-1}
        className="animate-modal-in max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-amber-400">
              <FolderPlus className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h3 id="new-project-modal-title" className="font-display text-base font-bold text-[#0F172A]">
                Nuevo Pedido en Taller
              </h3>
              <p className="text-xs text-slate-600">
                Se agregará a la columna Aprobado
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/70 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4 p-5">
          <div>
            <label htmlFor="np-title" className="mb-1 block text-xs font-semibold text-slate-700">
              Nombre del mueble / proyecto *
            </label>
            <input
              id="np-title"
              ref={titleRef}
              type="text"
              required
              value={form.title}
              onChange={(e) => update('title', e.target.value)}
              placeholder="Ej. Closet empotrado dormitorio principal"
              className={`${inputBase} ${borderFor('title')}`}
              {...errProps('title')}
            />
            <FieldError id="np-title-error" message={errors.title} />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="np-client" className="mb-1 block text-xs font-semibold text-slate-700">
                Cliente *
              </label>
              <input
                id="np-client"
                type="text"
                required
                value={form.clientName}
                onChange={(e) => update('clientName', e.target.value)}
                placeholder="Ej. Andrea Castillo"
                className={`${inputBase} ${borderFor('clientName')}`}
                {...errProps('clientName')}
              />
              <FieldError id="np-clientName-error" message={errors.clientName} />
            </div>
            <div>
              <label htmlFor="np-phone" className="mb-1 block text-xs font-semibold text-slate-700">
                Teléfono / WhatsApp
              </label>
              <input
                id="np-phone"
                type="tel"
                value={form.clientPhone}
                onChange={(e) => update('clientPhone', e.target.value)}
                placeholder="+51 999 000 111"
                className={`${inputBase} border-slate-300`}
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="np-material" className="mb-1 block text-xs font-semibold text-slate-700">
                Material
              </label>
              <select
                id="np-material"
                value={form.materialMode}
                onChange={(e) => update('materialMode', e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-[#0F172A] focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
              >
                <option value="Melamina">Melamina</option>
                <option value="Madera">Madera</option>
                <option value="Mixto">Mixto</option>
              </select>
            </div>
            <div>
              <label htmlFor="np-total" className="mb-1 block text-xs font-semibold text-slate-700">
                Precio total ({currency}) *
              </label>
              <input
                id="np-total"
                type="number"
                inputMode="decimal"
                min="0.01"
                step="0.01"
                required
                value={form.totalPrice}
                onChange={(e) => update('totalPrice', e.target.value)}
                placeholder="1500"
                className={`${inputBase} px-3 font-semibold ${borderFor('totalPrice')}`}
                {...errProps('totalPrice')}
              />
              <FieldError id="np-totalPrice-error" message={errors.totalPrice} />
            </div>
            <div>
              <label htmlFor="np-advance" className="mb-1 block text-xs font-semibold text-slate-700">
                Adelanto ({currency})
              </label>
              <input
                id="np-advance"
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                value={form.initialAdvance}
                onChange={(e) => update('initialAdvance', e.target.value)}
                placeholder="750"
                className={`${inputBase} px-3 ${borderFor('initialAdvance')}`}
                {...errProps('initialAdvance')}
              />
              <FieldError id="np-initialAdvance-error" message={errors.initialAdvance} />
            </div>
          </div>

          <div>
            <label htmlFor="np-delivery" className="mb-1 block text-xs font-semibold text-slate-700">
              Fecha estimada de entrega
            </label>
            <input
              id="np-delivery"
              type="date"
              value={form.deliveryDate}
              onChange={(e) => update('deliveryDate', e.target.value)}
              className={`${inputBase} border-slate-300`}
            />
          </div>

          <div>
            <label htmlFor="np-notes" className="mb-1 block text-xs font-semibold text-slate-700">
              Notas de producción
            </label>
            <textarea
              id="np-notes"
              rows={2}
              value={form.notes}
              onChange={(e) => update('notes', e.target.value)}
              placeholder="Color de melamina, herrajes especiales, horario de entrega..."
              className={`${inputBase} border-slate-300 py-2`}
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
              disabled={submitting}
              className="rounded-xl bg-amber-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Crear pedido
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
