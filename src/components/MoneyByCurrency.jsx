import { formatMoney } from '../utils/formatters';

/**
 * Muestra importes agrupados por moneda, uno por línea, sin convertir ni sumar
 * monedas distintas. Si no hay importes muestra 0 en la moneda de respaldo.
 */
export default function MoneyByCurrency({ amounts, fallbackCurrency, className = '', lineClassName = '' }) {
  const entries = Object.entries(amounts || {}).filter(([, v]) => v);
  if (entries.length === 0) {
    return <span className={className}>{formatMoney(0, fallbackCurrency)}</span>;
  }
  return (
    <span className={`flex flex-col ${className}`}>
      {entries.map(([currency, amount]) => (
        <span key={currency} className={lineClassName}>
          {formatMoney(amount, currency)}
        </span>
      ))}
    </span>
  );
}
