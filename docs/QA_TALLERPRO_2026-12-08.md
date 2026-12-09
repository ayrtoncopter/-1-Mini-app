# Control de Calidad y Correcciones Acotadas — TallerPro

- **Fecha:** 2026-12-08
- **Repositorio:** `ayrtoncopter/-1-Mini-app`
- **Base auditada (`main`):** `f2195ef16a4a74a818eb5013e65fc119a3d45541` (`HEAD == origin/main` al iniciar, sin avance posterior)
- **Rama de trabajo:** `fix/tallerpro-qa-f2195ef` (commit local; **sin push, sin merge, sin publicación, sin cobros ni envíos a WhatsApp**)
- **Modelo:** Modelo heredado del entorno del agente (no es posible cambiar el selector de modelo desde el agente).
- **Entorno verificado:** Node `v22.23.5`, npm `12.2.2`, Vite `8.4.1`, oxlint `1.94.0`, Chromium `159.0.8154.6` (Playwright `1.65.2`), `poppler-utils` (`pdftotext`, `pdftoppm`).
- **Nota sobre carpeta de coordinación Windows (`D:\4.Proyectos\2.Aplicaciones\H-Carpinteria-Melamine`):** No es accesible desde esta VM Linux (`auditoria/REVISION_TALLERPRO_2026-12-08.md`, `resultados-logica.json`, `pdf-instrumentado.json`, `whatsapp-preview.txt` y el panel general no están montados aquí). Se reproduce cada caso directamente sobre `f2195ef` y se incluye abajo la fila lista para actualizar **solo** la fila de TallerPro en el panel general.

---

## 1. Casos Antes / Después (con nivel de verificación)

| Caso | Estado | Antes (`f2195ef`) | Después (`fix/tallerpro-qa-f2195ef`) | Evidencia |
|---|---|---|---|---|
| **H1 — Mezcla de monedas (PEN + USD)** | **Probado en navegador + Probado en lógica** | S/ 100 + $ 100 se sumaban como `200` con la moneda del taller en Dashboard y Kanban. | KPIs y saldo pendiente agrupados por moneda (`MoneyByCurrency`): `$ 1,579.37` y `S/ 3,250.45` en líneas separadas, sin conversión implícita. | `tests/tallerpro.regression.test.js` #1 + `flow_report.json` (`penUsdSeparation`) |
| **H1 — Sobrepago silencioso (130 en pedido de 120) y adelanto al crear** | **Probado en navegador + Probado en lógica** | Aceptaba `130` en pedido de `120`, mostraba saldo `0` y ocultaba excedente de `10`. Igual al crear pedido manual. | Rechazado con validación en línea (`aria-invalid` + `role="alert"`): *"El monto S/ 900.00 supera el saldo pendiente de S/ 818.22. Los excedentes no están habilitados (política pendiente de definir)."* Mismo bloqueo al crear pedido manual (`130 > 120`) y ante montos `<= 0` o `> 2` decimales. | `tests/tallerpro.regression.test.js` #2 + `flow_report.json` (`paymentAndReload`, `manualOrderOverpayError`) |
| **H1 — Alineación de semilla inicial** | **Probado en navegador + Probado en lógica** | `COT-2612-104` 3098.25 vs 3100; `COT-2612-118` 2732.40 vs 2730; `COT-2612-125` 1669.80 vs 1670. | Totales de `INITIAL_PROJECTS` alineados a centavos con `INITIAL_QUOTES` (`3098.25`, `2732.40`, `1669.80`), sin imponer redondeo comercial a registros reales. | `src/data/initialSeed.js` + test #3 + captura `d1440-06-pedidos.png` |
| **H2 — Doble guardado / doble conversión** | **Probado en navegador + Probado en lógica** | 2 llamadas a `saveQuoteRecord` creaban 2 registros y duplicaban KPI; 2 `convertQuoteToProject` creaban 2 pedidos. | Identidad estable `quoteId` en el borrador: `upsertQuote` actualiza sin duplicar; `convertQuoteOnce` devuelve el pedido existente. Doble clic en navegador deja `4` registros (3 semilla + 1 velador) y `1` pedido. | `src/utils/ledger.js` + test #4 + `flow_report.json` (`saveAndReload`, `convertToOrder`) |
| **H2 — Reintento de pago vs dos pagos legítimos iguales** | **Probado en navegador + Probado en lógica** | Sin `opId`: un reenvío duplicaba el abono (y con `Date.now()` incluso colisionaba el `id`). | Cada apertura de `PaymentModal` genera un `opId` único; reenviar la misma operación devuelve `duplicate`; abrir otra vez y abonar `409.11` por segunda vez registra ambos abonos y deja saldo `0.00` (`Saldado`). | test #4 + `flow_report.json` (`secondEqualPayment`) |
| **H3 — Borrador, registro completo recuperable y fallo de `localStorage`** | **Probado en navegador + Probado en lógica** | Al recargar se perdía el borrador; registro guardado sin líneas; `safeWrite === false` seguía mostrando toast de éxito. | Borrador autoguardado (`tallerpro_v1_draft`), registros `schemaVersion: 2` con snapshot completo y botón **Reabrir** (registros antiguos conservados como **Solo resumen**). Con `Storage.prototype.setItem` lanzando `QuotaExceededError`, NO aparece éxito falso, aparece toast de error + banner persistente con **Reintentar guardado** y los datos siguen en pantalla. | test #5 + `flow_report.json` (`saveAndReload`, `quotaExceededCheck`) |
| **H4 — Reglas comerciales vigentes** | **Probado en navegador + Probado en lógica** | Etiqueta decía *"Margen de ganancia (%)"* aunque la fórmula es recargo sobre costo (`costo × (1 + %/100)`). | Etiqueta aclarada a **"Recargo sobre costo (%)"** con ayuda `Precio = costo × (1 + %/100)`. Fórmula, merma sobre corte (`100 → 110`) y condiciones PDF (12 meses, 50%/50%, 15 días) preservadas sin cambios unilaterales hasta decisión de Ayrton. | test #6 + `d1440-05-cotizador.png` |
| **H5 — Accesibilidad de diálogos, teclado, móvil y desbordes** | **Probado en navegador** | `PaymentModal` (2 controles) y `NewProjectModal` (8 controles) sin `<label for>` ni `aria-labelledby`; ningún diálogo ni menú móvil cerraba con `Escape`; foco se escapaba fuera del modal; precio en Cotizador móvil quedaba en `top: 2705`. | `useDialogA11y` en `PaymentModal`, `NewProjectModal`, `BlueprintDetailModal` y drawer móvil: foco inicial, trap `Tab`/`Shift+Tab` 100% dentro del modal, `Escape` cierra, foco vuelve al activador (`button "Adelanto"`), `0` controles sin etiqueta, `:focus-visible` global ámbar, tablas desplazables con teclado (`tabIndex={0}`), barra móvil fija inferior en Cotizador con precio y acción visibles, `0` desbordes horizontales globales en `390×844` y `1440×900`. | `qa/antes/probe.json` vs `qa/despues/probe.json` + capturas comparables |

---

## 2. Flujo Obligatorio (`bp-velador-flotante`) e Inspección Real de PDFs

- **Cálculo (`bp-velador-flotante`, precios base por defecto):**
  - Costo interno: `S/ 584.44` → Recargo `40%`: `+S/ 233.78` → Exacto `818.216` → Mostrado y persistido: **`S/ 818.22`** (**Probado en navegador + Probado en lógica**).
- **PDF de Cliente (`COT-2612-573-Cliente.pdf`, 1 página A4 — abierto en texto y render PNG `client-1.png`):**
  - Coincide exactamente con UI y vista previa de WhatsApp (`S/ 818.22`, `Taller QA Carpintería`, `Cliente QA Ficticio`).
  - Confirmado por inspección directa: **no expone** costo (`584.44`), utilidad (`233.78`), porcentaje interno (`40%`) ni precios unitarios (`235`, `3.5`, `48`, `24`, `18`, `130`, `45`).
  - Sin recortes ni solapes visuales.
- **Vista previa de WhatsApp (sin envío):**
  - Verificada decodificando el texto de `buildWhatsAppQuoteUrl` en `tests/tallerpro.regression.test.js` #7: incluye `S/ 818.22` y excluye costo/utilidad/porcentaje. **No se abrió ni envió ningún mensaje.**
- **Guía Técnica (`Guia-Armado-velador-flotante.pdf`, 3 páginas A4 — abiertas en texto y PNG `guide-1.png`, `guide-2.png`, `guide-3.png`):**
  - Página 1: portada con render aislado, `50 × 36 × 38 cm`, `Básico`, `5 horas taller`, `6 tipos / 5 ítems`.
  - Página 2: diagrama isométrico acotado (`Alto: 36 cm`, `Ancho: 50 cm`, `Prof.: 38 cm`), 6 piezas A–F exactas (ej. `A: 2 × 500 × 380 × 18 mm`, `F: 1 × 476 × 336 × 3 mm`), cantos y 5 herrajes coincidentes con catálogo.
  - Página 3: **hallazgo real encontrado al abrir el PDF** — el texto del paso 3 sobresalía ~3 mm por el borde derecho de la tarjeta porque `splitTextToSize` usaba un ancho de `pageW - 46` sin fijar fuente `9.2 normal` antes del corte. **Corregido** en `src/utils/pdfGenerators.js` (`pageW - 53` + fuente fijada antes de `splitTextToSize`) y **re-verificado abriendo el nuevo `guide-3.png`** sin recortes.
- **Pedido y adelanto (`409.11`) + recarga:**
  - Precio `S/ 818.22`, cobrado `S/ 409.11`, saldo `S/ 409.11` tras recargar; segundo pago legítimo `S/ 409.11` salda exacto (`S/ 818.22` / `0.00`).

---

## 3. Verificación Técnica (`npm ci`, `lint`, `build`, `test`)

| Comando | Resultado | Notas |
|---|---|---|
| `npm ci` | **OK** (`0` vulnerabilidades, 65 paquetes en 13s) | Node `v22.23.5`, npm `12.2.2` |
| `npm run lint` (`oxlint`) | **OK** (`0` errores, `1` warning preexistente) | Warning preexistente `react(only-export-components)` en `useApp` de `AppContext.jsx` |
| `npm run build` (`vite build`) | **OK** (`1.74s`) | Warning informativo de chunk > 500 kB (`jspdf` + `html2canvas`) |
| `npm test` (`node --test tests/*.test.js`) | **OK** (`7/7` pruebas en verde, `166 ms`) | Ejecuta lógica de producción directamente |

---

## 4. Decisiones Pendientes de Ayrton (Bloqueantes para cierre de reglas comerciales)

1. **Política de excedentes en abonos (H1):** Hoy el sistema bloquea abonos mayores al saldo pendiente. Confirmar si se mantiene el bloqueo o si se habilitará saldo a favor / propina con flujo explícito.
2. **Fórmula del porcentaje (H4):** Hoy es **recargo sobre costo** (`costo 100 + 20% = 120`). Confirmar si se mantiene así o cambia a **margen sobre venta** (`costo 100 / 0.80 = 125`).
3. **Alcance de la merma en melamina (H4):** Hoy incluye planchas, tapacanto y servicio de corte (`corte 100 + 10% = 110`). Confirmar si la merma debe excluir el servicio de corte.
4. **Garantía y condiciones del PDF de cliente (H4):** Hoy fija `12 meses` de garantía, `50%/50%` de pago y `15 días` de validez. Confirmar si quedan fijas o editables en *Mi Taller*.

---

## 5. Estado para Piloto y Fila para el Panel General

- **¿Listo para piloto controlado?** **Sí, condicionado** a que Ayrton confirme las 4 decisiones comerciales de la sección 4 (o acepte correr el piloto con las reglas actuales ya transparentadas en la interfaz) y a que se haga `merge` de la rama tras su revisión. Todas las correcciones de integridad monetaria, idempotencia, persistencia, PDFs reales y accesibilidad quedaron verificadas con evidencia.
- **Fila sugerida para el panel general** (actualizar únicamente la fila de TallerPro en `D:\4.Proyectos\2.Aplicaciones\H-Carpinteria-Melamine`, inaccesible desde esta VM):

```markdown
| TallerPro | fix/tallerpro-qa-f2195ef (desde f2195ef) | QA + correcciones H1-H5 completas; lint/build/7 pruebas OK; PDFs y UI 390/1440 inspeccionados | Pendiente: 4 decisiones comerciales de Ayrton (excedentes, recargo vs margen, merma en corte, condiciones PDF) | Piloto condicionado |
```
