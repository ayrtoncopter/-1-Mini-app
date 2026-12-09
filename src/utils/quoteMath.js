/**
 * Cálculo de cotización (lógica pura, sin React). Usado por QuoterPage,
 * los PDF y las pruebas de regresión, para que todos compartan la misma fórmula.
 *
 * REGLAS COMERCIALES VIGENTES (pendientes de confirmación por Ayrton, ver docs/QA_TALLERPRO_2026-12-08.md):
 *  - El porcentaje es un RECARGO SOBRE COSTO: precio = costo × (1 + % / 100).
 *    (Un margen sobre venta sería precio = costo / (1 − % / 100); NO está adoptado.)
 *  - La merma (%) se aplica a planchas + tapacanto + servicio de corte.
 */
import { calculateBoardFeet } from './formatters.js';

const num = (v) => Number(v) || 0;

/** Redondeo comercial a centavos (half-up, tolerante a errores binarios). */
export function roundMoney(value) {
  const n = Number(value) || 0;
  return Math.round((n + Math.sign(n) * Number.EPSILON) * 100) / 100;
}

export function computeQuoteTotals(draft) {
  const mode = draft?.mode || 'Melamina';
  const showMelamine = mode === 'Melamina' || mode === 'Mixto';
  const showWood = mode === 'Madera' || mode === 'Mixto';

  // 1. Melamina
  let melamineSubtotal = 0;
  if (showMelamine) {
    const m = draft.melamine || {};
    const baseSheets = num(m.sheets) * num(m.pricePerSheet);
    const baseEdge = num(m.edgebandingMeters) * num(m.edgebandingPrice);
    const baseCut = num(m.cutServiceCount) * num(m.cutServicePrice);
    const raw = baseSheets + baseEdge + baseCut;
    const wasteFactor = 1 + Math.max(0, num(m.wastePercent)) / 100;
    melamineSubtotal = raw * wasteFactor;
  }

  // 2. Madera + Acabados
  let totalBoardFeet = 0;
  let woodLumberCost = 0;
  let woodFinishingCost = 0;
  if (showWood) {
    const wood = draft.wood || {};
    totalBoardFeet = (wood.rows || []).reduce(
      (sum, row) => sum + calculateBoardFeet(row.thicknessIn, row.widthIn, row.lengthFt, row.qty),
      0
    );
    woodLumberCost = totalBoardFeet * num(wood.pricePerBoardFoot);
    const fin = wood.finishing || {};
    woodFinishingCost = num(fin.lacquer) + num(fin.sealer) + num(fin.sandpaper) + num(fin.glue);
  }
  const woodSubtotal = woodLumberCost + woodFinishingCost;

  // 3. Herrajes
  const hardwareSubtotal = (draft.hardwareItems || []).reduce(
    (sum, item) => sum + num(item.qty) * num(item.unitPrice),
    0
  );

  // 4. Mano de obra + Flete/Instalación
  const laborCost = Math.max(0, num(draft.laborCost));
  const deliveryCost = Math.max(0, num(draft.deliveryCost));

  const totalCost = melamineSubtotal + woodSubtotal + hardwareSubtotal + laborCost + deliveryCost;

  const marginPct = Math.max(0, num(draft.marginPercent));
  const netProfit = totalCost * (marginPct / 100);
  const finalPrice = totalCost + netProfit;

  return {
    melamineSubtotal,
    totalBoardFeet,
    woodLumberCost,
    woodFinishingCost,
    woodSubtotal,
    hardwareSubtotal,
    laborCost,
    deliveryCost,
    totalCost,
    netProfit,
    finalPrice,
    /** Precio al cliente en centavos exactos: el mismo valor que muestran UI, PDF, WhatsApp y pedido. */
    finalPriceRounded: roundMoney(finalPrice),
  };
}
