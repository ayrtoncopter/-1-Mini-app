import { useRef, useState } from 'react';
import { AlertTriangle, Banknote, CheckCircle2, History, X } from 'lucide-react';
import { formatMoney, formatShortDate } from '../utils/formatters';
import { generateId, projectBalance, validateAmount } from '../utils/ledger';
import { useDialogA11y } from './useDialogA11y';

export default function PaymentModal({ project, onClose, onSavePayment }) {
  const { paid: paidTotal, remaining, overpaid } = projectBalance(project);

  const [amount, setAmount] = useState(
    remaining > 0 ? String(Math.round(remaining * 100) / 100) : ''
  );
  const [note, setNote] = useState('Transferencia / Yape');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  // Identidad de ESTA operación de abono: reenviar el mismo formulario no duplica;
  // abrir el modal otra vez genera una operación nueva (dos abonos legítimos de igual monto).
  const [opId] = useState(() => generateId('op'));
  const amountRef = useRef(null);
  const dialogRef = useDialogA11y(onClose, amountRef);

  if (!project) return null;

  const handleQuickFill = (ratio) => {
    const base =
      ratio === 1 ? remaining : Math.min(remaining, project.totalPrice * ratio);
    setAmount(String(Math.round(base * 100) / 100));
    setNote(ratio === 1 ? 'Saldo final (liquidación)' : 'Adelanto 50%');
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (submitting) return;
    const check = validateAmount(amount, { max: remaining, currency: project.currency });
    if (!check.ok) {
      setError(check.error);
      return;
    }
    setSubmitting(true);
    const result = onSavePayment(project.id, check.value, note, opId);
    if (result?.status === 'error') {
      setError(result.error);
      setSubmitting(false);
      return;
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="payment-modal-title"
        aria-describedby="payment-modal-subtitle"
        tabIndex={-1}
        className="animate-modal-in max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <Banknote className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h3 id="payment-modal-title" className="font-display text-base font-bold text-[#0F172A]">
                Registrar Adelanto / Abono
              </h3>
              <p id="payment-modal-subtitle" className="text-xs text-slate-600">
                {project.title} · {project.clientName}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal de pagos"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/70 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-5">
          {/* Financial Snapshot */}
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-[11px] font-medium text-slate-600">Precio total</p>
              <p className="mt-0.5 text-sm font-bold text-[#0F172A]">
                {formatMoney(project.totalPrice, project.currency)}
              </p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
              <p className="text-[11px] font-medium text-emerald-800">Cobrado</p>
              <p className="mt-0.5 text-sm font-bold text-emerald-800">
                {formatMoney(paidTotal, project.currency)}
              </p>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-3">
              <p className="text-[11px] font-medium text-amber-800">Saldo pendiente</p>
              <p className="mt-0.5 text-sm font-bold text-amber-900">
                {formatMoney(remaining, project.currency)}
              </p>
            </div>
          </div>

          {overpaid > 0 && (
            <p className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-800" role="status">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              Este pedido tiene un excedente cobrado de {formatMoney(overpaid, project.currency)} (registro anterior). Revísalo con el cliente.
            </p>
          )}

          {remaining > 0 ? (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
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
                <label htmlFor="payment-amount" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Monto recibido ({project.currency})
                </label>
                <input
                  id="payment-amount"
                  ref={amountRef}
                  type="number"
                  inputMode="decimal"
                  step="0.01"
                  min="0.01"
                  max={remaining}
                  required
                  value={amount}
                  aria-invalid={error ? 'true' : 'false'}
                  aria-describedby={error ? 'payment-amount-error' : 'payment-amount-hint'}
                  onChange={(e) => {
                    setAmount(e.target.value);
                    setError('');
                  }}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm font-semibold text-[#0F172A] focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20 ${error ? 'border-red-400' : 'border-slate-300'}`}
                />
                {error ? (
                  <p id="payment-amount-error" role="alert" className="mt-1.5 text-xs font-semibold text-red-700">
                    {error}
                  </p>
                ) : (
                  <p id="payment-amount-hint" className="mt-1.5 text-[11px] text-slate-600">
                    Máximo: {formatMoney(remaining, project.currency)} (saldo pendiente).
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="payment-note" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Concepto / Medio de pago
                </label>
                <input
                  id="payment-note"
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
                  disabled={submitting}
                  className="rounded-xl bg-amber-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-60"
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
