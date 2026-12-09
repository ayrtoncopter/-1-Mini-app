import assert from 'node:assert/strict';
import test from 'node:test';
import { BLUEPRINTS_CATALOG } from '../src/data/blueprintsCatalog.js';
import {
  DEFAULT_WORKSHOP_PROFILE,
  INITIAL_PROJECTS,
  INITIAL_QUOTES,
  createEmptyQuoteDraft,
} from '../src/data/initialSeed.js';
import {
  buildWhatsAppQuoteUrl,
  calculateBoardFeet,
  formatMoney,
} from '../src/utils/formatters.js';
import {
  applyPayment,
  computeKpis,
  convertQuoteOnce,
  createManualProjectOnce,
  generateId,
  isReopenable,
  projectBalance,
  upsertQuote,
  validateAmount,
  validateManualProject,
} from '../src/utils/ledger.js';
import { computeQuoteTotals, roundMoney } from '../src/utils/quoteMath.js';
import { __setStorageForTests, storageService } from '../src/utils/storageService.js';

function buildVeladorDraft(workshop = DEFAULT_WORKSHOP_PROFILE) {
  const bp = BLUEPRINTS_CATALOG.find((b) => b.id === 'bp-velador-flotante');
  assert.ok(bp, 'Debe existir bp-velador-flotante en el catálogo');
  const p = bp.quotePreset;
  const prices = workshop.basePrices;
  return {
    quoteId: 'quote-velador-qa',
    code: 'COT-QA-001',
    clientName: 'Cliente QA Ficticio',
    clientPhone: '+51 900 111 222',
    projectName: bp.name,
    dimensions: `${bp.dimensions.widthCm} × ${bp.dimensions.heightCm} × ${bp.dimensions.depthCm} cm`,
    deliveryDate: '2026-12-20',
    notes: bp.summary,
    currency: workshop.currency,
    mode: p.mode,
    melamine: {
      thickness: p.melamine.thickness,
      sheets: p.melamine.sheets,
      pricePerSheet: prices.melamineSheet18,
      edgebandingMeters: p.melamine.edgebandingMeters,
      edgebandingPrice: prices.edgebandingPerMeter,
      cutServiceCount: p.melamine.cutServiceCount,
      cutServicePrice: prices.cutServicePerSheet,
      wastePercent: p.melamine.wastePercent,
    },
    wood: { pricePerBoardFoot: prices.boardFootWood, rows: [], finishing: {} },
    hardwareItems: p.hardwareItems.map((h, i) => ({ id: `hw-${i}`, ...h })),
    laborCost: p.laborCost,
    deliveryCost: p.deliveryCost,
    marginPercent: p.marginPercent,
  };
}

test('H1: monedas PEN y USD se mantienen separadas en KPIs, sin suma implícita', () => {
  const today = '2026-12-08';
  const quotes = [
    { id: 'q1', currency: 'S/', finalPrice: 100, createdAt: today },
    { id: 'q2', currency: '$', finalPrice: 100, createdAt: today },
  ];
  const projects = [
    { id: 'p1', status: 'Aprobado', currency: 'S/', totalPrice: 100, payments: [] },
    { id: 'p2', status: 'Aprobado', currency: '$', totalPrice: 100, payments: [] },
  ];
  const kpis = computeKpis(quotes, projects, { year: 2026, month: 11 });
  assert.deepEqual(kpis.totalQuotedThisMonthByCurrency, { 'S/': 100, '$': 100 });
  assert.deepEqual(kpis.pendingBalanceByCurrency, { 'S/': 100, '$': 100 });
});

test('H1: pedido de 120 rechaza abono de 130 (sin ocultar excedente) y valida adelanto al crear', () => {
  const projects = [{ id: 'p1', currency: 'S/', totalPrice: 120, payments: [] }];
  const res = applyPayment(projects, 'p1', {
    opId: 'op-overpay',
    amount: 130,
    note: 'Sobrepago',
    date: '2026-12-08',
  });
  assert.equal(res.status, 'error');
  assert.match(res.error, /supera el saldo pendiente/i);
  assert.equal(res.projects[0].payments.length, 0);

  const manual = validateManualProject({
    title: 'Mueble QA',
    clientName: 'Cliente QA',
    currency: 'S/',
    totalPrice: '120',
    initialAdvance: '130',
  });
  assert.equal(manual.ok, false);
  assert.match(manual.errors.initialAdvance, /supera el precio total/i);

  // Cantidades inválidas
  assert.equal(validateAmount(0).ok, false);
  assert.equal(validateAmount(-10).ok, false);
  assert.equal(validateAmount('10.123').ok, false);
  assert.equal(validateAmount('abc').ok, false);
});

test('H1: semilla inicial alineada exactamente a centavos entre cotizaciones y pedidos del mismo quoteCode', () => {
  const expected = {
    'COT-2612-104': 3098.25,
    'COT-2612-118': 2732.4,
    'COT-2612-125': 1669.8,
  };
  for (const [code, price] of Object.entries(expected)) {
    const q = INITIAL_QUOTES.find((x) => x.code === code);
    const p = INITIAL_PROJECTS.find((x) => x.quoteCode === code);
    assert.ok(q && p, `Deben existir cotización y pedido para ${code}`);
    assert.equal(q.finalPrice, price);
    assert.equal(p.totalPrice, price);
  }
});

test('H2: guardar, convertir y abonar son idempotentes; dos pagos legítimos de igual monto sí se registran', () => {
  const draft = buildVeladorDraft();
  const totals = computeQuoteTotals(draft);

  // Doble guardado con el mismo quoteId -> 1 registro
  const s1 = upsertQuote([], draft, totals, { today: '2026-12-08' });
  const s2 = upsertQuote(s1.quotes, draft, totals, { today: '2026-12-08' });
  assert.equal(s1.created, true);
  assert.equal(s2.created, false);
  assert.equal(s2.quotes.length, 1);

  // Doble conversión -> 1 pedido
  const c1 = convertQuoteOnce([], s2.record, { defaultDelivery: '2026-12-20' });
  const c2 = convertQuoteOnce(c1.projects, s2.record, { defaultDelivery: '2026-12-20' });
  assert.equal(c1.created, true);
  assert.equal(c2.created, false);
  assert.equal(c2.projects.length, 1);
  assert.equal(c2.project.totalPrice, 818.22);

  // Reintento del mismo pago (mismo opId) -> 1 abono
  const p1 = applyPayment(c2.projects, c2.project.id, {
    opId: 'op-1',
    amount: 409.11,
    note: 'Adelanto 50%',
    date: '2026-12-08',
  });
  const p1Retry = applyPayment(p1.projects, c2.project.id, {
    opId: 'op-1',
    amount: 409.11,
    note: 'Adelanto 50%',
    date: '2026-12-08',
  });
  assert.equal(p1.status, 'ok');
  assert.equal(p1Retry.status, 'duplicate');
  assert.equal(p1Retry.projects[0].payments.length, 1);
  assert.deepEqual(projectBalance(p1Retry.projects[0]), {
    total: 818.22,
    paid: 409.11,
    remaining: 409.11,
    overpaid: 0,
  });

  // Segundo pago legítimo con el MISMO monto pero distinto opId -> ambos se registran y saldan exacto
  const p2 = applyPayment(p1Retry.projects, c2.project.id, {
    opId: 'op-2',
    amount: 409.11,
    note: 'Saldo final',
    date: '2026-12-08',
  });
  assert.equal(p2.status, 'ok');
  assert.equal(p2.projects[0].payments.length, 2);
  assert.deepEqual(projectBalance(p2.projects[0]), {
    total: 818.22,
    paid: 818.22,
    remaining: 0,
    overpaid: 0,
  });

  // Pedido manual idempotente por opId
  const m1 = createManualProjectOnce(
    [],
    { title: 'Mesa', clientName: 'Ana', currency: 'S/', totalPrice: '500', initialAdvance: '200' },
    { opId: 'op-m1', quoteCode: 'COT-M1', today: '2026-12-08', defaultDelivery: '2026-12-18' }
  );
  const m2 = createManualProjectOnce(
    m1.projects,
    { title: 'Mesa', clientName: 'Ana', currency: 'S/', totalPrice: '500', initialAdvance: '200' },
    { opId: 'op-m1', quoteCode: 'COT-M1', today: '2026-12-08', defaultDelivery: '2026-12-18' }
  );
  assert.equal(m1.status, 'ok');
  assert.equal(m2.status, 'duplicate');
  assert.equal(m2.projects.length, 1);
});

test('H3: registro guardado completo recuperable, compatibilidad con resúmenes antiguos y fallo de almacenamiento honesto', () => {
  const legacy = { ...INITIAL_QUOTES[0] }; // Sin draft ni schemaVersion
  assert.equal(isReopenable(legacy), false);

  const draft = buildVeladorDraft();
  draft.melamine.sheets = 3;
  draft.laborCost = 200;
  const totals = computeQuoteTotals(draft);
  const { quotes, record } = upsertQuote([legacy], draft, totals, { today: '2026-12-08' });

  // El registro antiguo se preserva intacto y el nuevo es recuperable con sus líneas
  assert.equal(quotes.length, 2);
  assert.equal(isReopenable(record), true);
  assert.equal(record.draft.melamine.sheets, 3);
  assert.equal(record.draft.laborCost, 200);
  assert.deepEqual(quotes[1], legacy);

  // Simular cuota agotada / escritura denegada
  const brokenStorage = {
    getItem: () => null,
    setItem: () => {
      const err = new Error('QuotaExceededError');
      err.name = 'QuotaExceededError';
      throw err;
    },
    removeItem: () => {},
  };
  __setStorageForTests(brokenStorage);
  try {
    assert.equal(storageService.quotes.saveAll(quotes), false);
    assert.equal(storageService.draft.save(draft), false);
    assert.equal(storageService.projects.saveAll([]), false);
    assert.equal(storageService.workshop.save(DEFAULT_WORKSHOP_PROFILE), false);
  } finally {
    __setStorageForTests(null);
  }
});

test('H4 y flujo velador: referencia bp-velador-flotante (584.44 -> 818.22), recargo 0%/20% y merma sobre corte', () => {
  const draft = buildVeladorDraft();
  const totals = computeQuoteTotals(draft);
  assert.equal(roundMoney(totals.totalCost), 584.44);
  assert.equal(Number(totals.finalPrice.toFixed(3)), 818.216);
  assert.equal(totals.finalPriceRounded, 818.22);

  // Regla actual documentada: recargo sobre costo (0% y 20%)
  const base100 = {
    mode: 'Melamina',
    melamine: { sheets: 0, pricePerSheet: 0, edgebandingMeters: 0, edgebandingPrice: 0, cutServiceCount: 0, cutServicePrice: 0, wastePercent: 0 },
    wood: { pricePerBoardFoot: 0, rows: [], finishing: {} },
    hardwareItems: [],
    laborCost: 100,
    deliveryCost: 0,
    marginPercent: 0,
  };
  assert.equal(computeQuoteTotals(base100).finalPriceRounded, 100);
  assert.equal(computeQuoteTotals({ ...base100, marginPercent: 20 }).finalPriceRounded, 120);

  // Regla actual documentada: merma 10% aplicada también a corte 100 -> 110
  const onlyCut = {
    ...base100,
    laborCost: 0,
    melamine: { ...base100.melamine, cutServiceCount: 1, cutServicePrice: 100, wastePercent: 10 },
  };
  assert.equal(roundMoney(computeQuoteTotals(onlyCut).melamineSubtotal), 110);

  // Pies tablares
  assert.equal(calculateBoardFeet(1.5, 6, 8, 4), 24);
});

test('WhatsApp preview (sin envío) y catálogo de piezas del velador', () => {
  const draft = buildVeladorDraft();
  const totals = computeQuoteTotals(draft);
  const url = buildWhatsAppQuoteUrl({
    phone: draft.clientPhone,
    workshopName: 'Taller QA Carpintería',
    quoteCode: draft.code,
    clientName: draft.clientName,
    projectName: draft.projectName,
    materialMode: draft.mode,
    dimensions: draft.dimensions,
    finalPriceFormatted: formatMoney(totals.finalPriceRounded, draft.currency),
    deliveryDate: draft.deliveryDate,
    notes: draft.notes,
  });
  const text = decodeURIComponent(url.split('?text=')[1]);
  assert.match(text, /S\/ 818\.22/);
  assert.doesNotMatch(text, /584\.44|233\.78|40%/);

  // Imágenes únicas en catálogo y 6 piezas A-F en bp-velador-flotante
  assert.equal(new Set(BLUEPRINTS_CATALOG.map((b) => b.image)).size, BLUEPRINTS_CATALOG.length);
  const velador = BLUEPRINTS_CATALOG.find((b) => b.id === 'bp-velador-flotante');
  assert.equal(velador.cutList.length, 6);
  const pieceA = velador.cutList.find((p) => p.code === 'A');
  const pieceF = velador.cutList.find((p) => p.code === 'F');
  assert.equal(pieceA.qty, 2);
  assert.equal(pieceA.lengthMm, 500);
  assert.equal(pieceA.widthMm, 380);
  assert.equal(pieceA.thicknessMm, 18);
  assert.equal(pieceF.qty, 1);
  assert.equal(pieceF.lengthMm, 476);
  assert.equal(pieceF.widthMm, 336);
  assert.equal(pieceF.thicknessMm, 3);

  // Borrador vacío siempre incluye quoteId estable
  const empty = createEmptyQuoteDraft(DEFAULT_WORKSHOP_PROFILE);
  assert.ok(empty.quoteId && empty.quoteId.startsWith('quote-'));
  assert.notEqual(generateId('x'), generateId('x'));
});
