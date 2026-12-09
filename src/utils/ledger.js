/**
 * Reglas puras de dinero, cotizaciones y pedidos (sin React ni LocalStorage).
 * El contexto las usa para toda mutación; las pruebas las ejercitan directamente.
 *
 * Principios:
 *  - Nunca se suman importes de monedas distintas: los totales se agrupan por moneda.
 *  - Un abono no puede superar el saldo pendiente (política de excedentes pendiente de decisión).
 *  - Guardar / convertir / abonar son idempotentes por identidad estable (quoteId / opId).
 */
import { roundMoney } from './quoteMath.js';

export const QUOTE_SCHEMA_VERSION = 2;
/** Tolerancia de medio céntimo para comparar importes ya redondeados. */
const HALF_CENT = 0.005;

export function generateId(prefix = 'id') {
  const uuid =
    typeof globalThis.crypto?.randomUUID === 'function'
      ? globalThis.crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}-${uuid}`;
}

/* ----------------------------- Saldos ----------------------------- */

export function sumPayments(project) {
  return roundMoney(
    (project?.payments || []).reduce((s, p) => s + (Number(p.amount) || 0), 0)
  );
}

/** remaining puede ser negativo en datos antiguos con sobrepago: se expone como `overpaid`, nunca se oculta. */
export function projectBalance(project) {
  const total = roundMoney(project?.totalPrice);
  const paid = sumPayments(project);
  const diff = roundMoney(total - paid);
  return {
    total,
    paid,
    remaining: diff > 0 ? diff : 0,
    overpaid: diff < 0 ? roundMoney(-diff) : 0,
  };
}

/** Agrupa importes por moneda: { 'S/': 120.5, '$': 100 }. Sin conversión implícita. */
export function groupByCurrency(items, getAmount, getCurrency = (i) => i.currency) {
  const acc = {};
  for (const item of items) {
    const amount = Number(getAmount(item)) || 0;
    if (!amount) continue;
    const cur = getCurrency(item) || '¿?';
    acc[cur] = roundMoney((acc[cur] || 0) + amount);
  }
  return acc;
}

export function computeKpis(quotes, projects, { year, month }) {
  const quotesThisMonth = quotes.filter((q) => {
    if (!q.createdAt) return true;
    const [y, m] = q.createdAt.split('-').map(Number);
    return y === year && m - 1 === month;
  });
  const balances = projects.map((p) => ({ p, b: projectBalance(p) }));
  return {
    totalQuotedThisMonthByCurrency: groupByCurrency(quotesThisMonth, (q) => q.finalPrice),
    activeProjectsCount: projects.filter((p) => p.status !== 'Entregado').length,
    pendingBalanceByCurrency: groupByCurrency(balances, (x) => x.b.remaining, (x) => x.p.currency),
    overpaidByCurrency: groupByCurrency(balances, (x) => x.b.overpaid, (x) => x.p.currency),
  };
}

/* ----------------------------- Validación ----------------------------- */

function decimalsOf(raw) {
  const s = String(raw).trim();
  const i = s.indexOf('.');
  return i === -1 ? 0 : s.length - i - 1;
}

/**
 * Valida un importe ingresado por el usuario.
 * @returns {{ok:true, value:number} | {ok:false, error:string}}
 */
export function validateAmount(raw, { allowZero = false, max = Infinity, currency = '', maxLabel = 'saldo pendiente' } = {}) {
  if (raw === '' || raw === null || raw === undefined) {
    return allowZero ? { ok: true, value: 0 } : { ok: false, error: 'Ingresa un monto.' };
  }
  const value = Number(raw);
  if (!Number.isFinite(value)) return { ok: false, error: 'El monto no es un número válido.' };
  if (value < 0) return { ok: false, error: 'El monto no puede ser negativo.' };
  if (!allowZero && value === 0) return { ok: false, error: 'El monto debe ser mayor a 0.' };
  if (decimalsOf(raw) > 2) return { ok: false, error: 'Usa como máximo 2 decimales (céntimos).' };
  if (value > max + HALF_CENT) {
    const fmt = (n) => `${currency ? currency + ' ' : ''}${roundMoney(n).toFixed(2)}`;
    return {
      ok: false,
      error: `El monto ${fmt(value)} supera el ${maxLabel} de ${fmt(max)}. Los excedentes no están habilitados (política pendiente de definir).`,
    };
  }
  return { ok: true, value: roundMoney(value) };
}

/* ----------------------------- Abonos ----------------------------- */

/**
 * Registra un abono una sola vez por opId.
 * @returns {{status:'ok'|'duplicate'|'error', projects:Array, error?:string}}
 */
export function applyPayment(projects, projectId, { opId, amount, note, date }) {
  const project = projects.find((p) => p.id === projectId);
  if (!project) return { status: 'error', projects, error: 'El pedido ya no existe.' };
  if (!opId) return { status: 'error', projects, error: 'Falta la identidad de la operación.' };
  if ((project.payments || []).some((p) => p.opId === opId)) {
    return { status: 'duplicate', projects };
  }
  const { remaining } = projectBalance(project);
  const check = validateAmount(amount, { max: remaining, currency: project.currency });
  if (!check.ok) return { status: 'error', projects, error: check.error };

  const payment = {
    id: `pay-${opId}`,
    opId,
    amount: check.value,
    date,
    note: note?.trim() || 'Abono registrado',
  };
  return {
    status: 'ok',
    projects: projects.map((p) =>
      p.id === projectId ? { ...p, payments: [...(p.payments || []), payment] } : p
    ),
  };
}

/* ----------------------------- Pedido manual ----------------------------- */

export function validateManualProject(form) {
  const errors = {};
  if (!String(form.title || '').trim()) errors.title = 'Ingresa el nombre del mueble.';
  if (!String(form.clientName || '').trim()) errors.clientName = 'Ingresa el cliente.';
  const total = validateAmount(form.totalPrice, { currency: form.currency });
  if (!total.ok) errors.totalPrice = total.error;
  if (total.ok) {
    const adv = validateAmount(form.initialAdvance, {
      allowZero: true,
      max: total.value,
      currency: form.currency,
      maxLabel: 'precio total',
    });
    if (!adv.ok) errors.initialAdvance = adv.error;
  }
  return { ok: Object.keys(errors).length === 0, errors };
}

/**
 * Crea un pedido manual una sola vez por opId.
 * @returns {{status:'ok'|'duplicate'|'error', projects:Array, project?:object, errors?:object}}
 */
export function createManualProjectOnce(projects, form, { opId, quoteCode, today, defaultDelivery }) {
  const existing = projects.find((p) => p.opId === opId);
  if (existing) return { status: 'duplicate', projects, project: existing };
  const v = validateManualProject(form);
  if (!v.ok) return { status: 'error', projects, errors: v.errors };
  const advance = roundMoney(form.initialAdvance);
  const project = {
    id: `proj-${opId}`,
    opId,
    quoteCode,
    title: form.title.trim(),
    clientName: form.clientName.trim(),
    clientPhone: form.clientPhone || '',
    materialMode: form.materialMode || 'Melamina',
    status: form.status || 'Aprobado',
    currency: form.currency,
    totalPrice: roundMoney(form.totalPrice),
    deliveryDate: form.deliveryDate || defaultDelivery,
    notes: form.notes || '',
    payments:
      advance > 0
        ? [{ id: `pay-${opId}-adv`, opId: `${opId}-adv`, amount: advance, date: today, note: 'Adelanto inicial registrado al crear pedido' }]
        : [],
  };
  return { status: 'ok', projects: [project, ...projects], project };
}

/* ----------------------------- Cotizaciones ----------------------------- */

/** Registro completo y recuperable (schemaVersion 2). Los registros antiguos sin `draft` se conservan tal cual. */
export function buildQuoteRecord(draft, totals, { today, existing } = {}) {
  const snapshot = JSON.parse(JSON.stringify(draft));
  return {
    id: existing?.id || `q-${draft.quoteId}`,
    quoteId: draft.quoteId,
    schemaVersion: QUOTE_SCHEMA_VERSION,
    code: draft.code,
    clientName: draft.clientName || 'Cliente Particular',
    clientPhone: draft.clientPhone || '',
    projectName: draft.projectName || 'Mueble a Medida',
    mode: draft.mode,
    currency: draft.currency,
    totalCost: roundMoney(totals.totalCost),
    netProfit: roundMoney(roundMoney(totals.finalPrice) - roundMoney(totals.totalCost)),
    finalPrice: roundMoney(totals.finalPrice),
    createdAt: existing?.createdAt || today,
    updatedAt: today,
    deliveryDate: draft.deliveryDate,
    draft: snapshot,
  };
}

export function isReopenable(record) {
  return Boolean(record?.draft && record.schemaVersion >= QUOTE_SCHEMA_VERSION);
}

/** Inserta o actualiza por quoteId. Nunca duplica ni borra otros registros. */
export function upsertQuote(quotes, draft, totals, { today }) {
  const idx = quotes.findIndex((q) => q.quoteId && q.quoteId === draft.quoteId);
  const record = buildQuoteRecord(draft, totals, { today, existing: idx >= 0 ? quotes[idx] : null });
  if (idx >= 0) {
    const next = quotes.slice();
    next[idx] = record;
    return { quotes: next, record, created: false };
  }
  return { quotes: [record, ...quotes], record, created: true };
}

/** Convierte a pedido una sola vez por quoteId (o por código para registros antiguos). */
export function convertQuoteOnce(projects, record, { defaultDelivery }) {
  const existing = projects.find(
    (p) => (p.quoteId && p.quoteId === record.quoteId) || (!p.quoteId && p.quoteCode === record.code)
  );
  if (existing) return { projects, project: existing, created: false };
  const project = {
    id: `proj-${record.quoteId}`,
    quoteId: record.quoteId,
    quoteCode: record.code,
    title: record.projectName,
    clientName: record.clientName,
    clientPhone: record.clientPhone,
    materialMode: record.mode,
    status: 'Aprobado',
    currency: record.currency,
    totalPrice: record.finalPrice,
    deliveryDate: record.deliveryDate || defaultDelivery,
    notes: record.draft?.notes || '',
    payments: [],
  };
  return { projects: [project, ...projects], project, created: true };
}
