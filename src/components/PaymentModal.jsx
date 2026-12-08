import { useState } from 'react';
import { Banknote, CheckCircle2, History, X } from 'lucide-react';
import { formatMoney, formatShortDate } from '../utils/formatters';

export default function PaymentModal({ project, onClose, onSavePayment }) {
  const paidTotal = (project?.payments || []).reduce(
    (sum, p) => sum + (Number(p.amount) || 0),
    0
  );
  const remaining = Math.max(0, (Number(project?.totalPrice) || 0) - paidTotal);

  const [amount, setAmount] = useState(
    remaining > 0 ? String(Math.round(remaining * 100) / 100) : ''
  );
  const [note, setNote] = useState('Transferencia / Yape');

  if (!project) return null;

  const handleQuickFill = (ratio) => {
    const base =
      ratio === 1 ? remaining : Math.min(remaining, project.totalPrice * ratio);
    setAmount(String(Math.round(base * 100) / 100));
    setNote(ratio === 1 ? 'Saldo final (liquidación)' : 'Adelanto 50%');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const numeric = Number(amount);
    if (!Number.isFinite(numeric) || numeric <= 0) return;
    onSavePayment(project.id, numeric, note);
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
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <Banknote className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-[#0F172A]">
                Registrar Adelanto / Abono
              </h3>
              <p className="text-xs text-slate-500">
                {project.title} · {project.clientName}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal de pagos"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-5">
          {/* Financial Snapshot */}
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-[11px] font-medium text-slate-500">Precio total</p>
              <p className="mt-0.5 text-sm font-bold text-[#0F172A]">
                {formatMoney(project.totalPrice, project.currency)}
              </p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
              <p className="text-[11px] font-medium text-emerald-700">Cobrado</p>
              <p className="mt-0.5 text-sm font-bold text-emerald-800">
                {formatMoney(paidTotal, project.currency)}
              </p>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-3">
              <p className="text-[11px] font-medium text-amber-700">Saldo pendiente</p>
              <p className="mt-0.5 text-sm font-bold text-amber-900">
                {formatMoney(remaining, project.currency)}
              </p>
            </div>
          </div>

          {remaining > 0 ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickFill(0.5)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-300 hover:bg-amber-50 hover:text-amber-800"
                >
                  Cargar 50%
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickFill(1)}
                  className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                >
                  Saldar todo ({formatMoney(remaining, project.currency)})
                </button>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Monto recibido ({project.currency})
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-[#0F172A] focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Concepto / Medio de pago
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Ej. Adelanto 50% transferencia BCP"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-1">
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
                  Guardar abono
                </button>
              </div>
            </form>
          ) : (
            <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-800">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <p className="text-sm font-semibold">
                Este pedido se encuentra 100% cancelado. No tiene saldo pendiente.
              </p>
            </div>
          )}

          {/* Payment History */}
          <div className="border-t border-slate-200 pt-4">
            <h4 className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              <History className="h-3.5 w-3.5" />
              Historial de abonos ({project.payments?.length || 0})
            </h4>
            {project.payments?.length ? (
              <ul className="max-h-40 space-y-2 overflow-y-auto pr-1">
                {project.payments.map((pay) => (
                  <li
                    key={pay.id}
                    className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-slate-800">{pay.note}</p>
                      <p className="text-[11px] text-slate-400">
                        {formatShortDate(pay.date)}
                      </p>
                    </div>
                    <span className="font-bold text-emerald-700">
                      +{formatMoney(pay.amount, project.currency)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-400">
                Aún no se han registrado adelantos para este pedido.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
