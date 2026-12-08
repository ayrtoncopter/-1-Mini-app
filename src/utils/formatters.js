export const CURRENCIES = [
  { code: 'PEN', symbol: 'S/', label: 'Soles (S/)', locale: 'es-PE' },
  { code: 'USD', symbol: '$', label: 'Dólares ($)', locale: 'en-US' },
  { code: 'MXN', symbol: 'MXN $', label: 'Pesos Mexicanos (MXN)', locale: 'es-MX' },
  { code: 'COP', symbol: 'COP $', label: 'Pesos Colombianos (COP)', locale: 'es-CO' },
];

export function getCurrencyMeta(symbolOrCode) {
  return (
    CURRENCIES.find(
      (c) => c.symbol === symbolOrCode || c.code === symbolOrCode
    ) || CURRENCIES[0]
  );
}

export function formatMoney(amount, currencySymbol = 'S/') {
  const numeric = Number.isFinite(Number(amount)) ? Number(amount) : 0;
  const meta = getCurrencyMeta(currencySymbol);
  const decimals = meta.code === 'COP' ? 0 : 2;
  const formatted = new Intl.NumberFormat('es-PE', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(numeric);
  return `${meta.symbol} ${formatted}`;
}

/**
 * Fórmula estándar de Pies Tablares:
 * (espesor_pulg * ancho_pulg * largo_pies) / 12
 */
export function calculateBoardFeet(thicknessInches, widthInches, lengthFeet, qty = 1) {
  const t = Math.max(0, Number(thicknessInches) || 0);
  const w = Math.max(0, Number(widthInches) || 0);
  const l = Math.max(0, Number(lengthFeet) || 0);
  const q = Math.max(0, Number(qty) || 0);
  return ((t * w * l) / 12) * q;
}

export function generateQuoteCode() {
  const now = new Date();
  const y = String(now.getFullYear()).slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const rand = String(Math.floor(100 + Math.random() * 900));
  return `COT-${y}${m}-${rand}`;
}

export function getOffsetIsoDate(daysOffset = 0) {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  return date.toISOString().split('T')[0];
}

export function formatShortDate(isoDate) {
  if (!isoDate) return 'Sin fecha';
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) return isoDate;
  const d = new Date(year, month - 1, day);
  return d.toLocaleDateString('es-PE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function getDeliveryUrgency(isoDate, status) {
  if (status === 'Entregado') {
    return { label: 'Entregado', tone: 'emerald', daysLeft: 999 };
  }
  if (!isoDate) {
    return { label: 'Sin fecha', tone: 'slate', daysLeft: 999 };
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [y, m, d] = isoDate.split('-').map(Number);
  const target = new Date(y, m - 1, d);
  const diffDays = Math.round((target - today) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return {
      label: `Atrasado (${Math.abs(diffDays)}d)`,
      tone: 'red',
      daysLeft: diffDays,
    };
  }
  if (diffDays === 0) {
    return { label: 'Entrega hoy', tone: 'amber', daysLeft: 0 };
  }
  if (diffDays === 1) {
    return { label: 'En 1 día', tone: 'amber', daysLeft: 1 };
  }
  if (diffDays <= 4) {
    return { label: `En ${diffDays} días`, tone: 'amber', daysLeft: diffDays };
  }
  return { label: `En ${diffDays} días`, tone: 'slate', daysLeft: diffDays };
}

export function buildWhatsAppQuoteUrl({
  phone,
  workshopName,
  quoteCode,
  clientName,
  projectName,
  materialMode,
  dimensions,
  finalPriceFormatted,
  deliveryDate,
  notes,
}) {
  const cleanPhone = (phone || '').replace(/[^\d]/g, '');
  const lines = [
    `Hola${clientName ? ` ${clientName}` : ''}, te saluda *${workshopName || 'TallerPro'}*.`,
    `Te comparto el resumen de tu cotización *${quoteCode}*:`,
    '',
    `*Proyecto:* ${projectName || 'Mueble a medida'}`,
    `*Modalidad:* ${materialMode}`,
    dimensions ? `*Medidas ref.:* ${dimensions}` : null,
    `*Inversión total:* ${finalPriceFormatted}`,
    deliveryDate ? `*Entrega estimada:* ${formatShortDate(deliveryDate)}` : null,
    notes ? `*Detalles:* ${notes}` : null,
    '',
    'Quedo atento a tu confirmación para iniciar la producción en taller. ¡Gracias!',
  ].filter((l) => l !== null);

  const text = encodeURIComponent(lines.join('\n'));
  return cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${text}`
    : `https://wa.me/?text=${text}`;
}
