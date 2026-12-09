import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatMoney, formatShortDate } from './formatters';
import {
  renderAssemblyStepsDiagram,
  renderIsometricTechnicalDiagram,
} from './technicalDiagram';

function loadImageAsDataUrl(src) {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    if (src.startsWith('data:image/')) {
      resolve(src);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || 800;
        canvas.height = img.naturalHeight || 600;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        resolve(canvas.toDataURL('image/jpeg', 0.92));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawPdfHeader(doc, workshop, subtitleRight, logoData) {
  const pageW = doc.internal.pageSize.getWidth();
  // Dark slate header bar
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageW, 28, 'F');
  // Amber accent line
  doc.setFillColor(217, 119, 6);
  doc.rect(0, 28, pageW, 1.5, 'F');

  let textX = 14;
  if (logoData) {
    try {
      doc.setFillColor(255, 255, 255);
      doc.roundedRect(12, 4, 20, 20, 2, 2, 'F');
      doc.addImage(logoData, 'PNG', 13, 5, 18, 18, undefined, 'FAST');
      textX = 36;
    } catch {
      textX = 14;
    }
  }

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text(workshop.name || 'TallerPro Carpintería', textX, 12);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(203, 213, 225);
  const contactLine = [workshop.phone, workshop.address].filter(Boolean).join('  •  ');
  doc.text(contactLine || 'Taller profesional de carpintería y mueblería', textX, 19);

  if (subtitleRight) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(251, 191, 36);
    doc.text(subtitleRight, pageW - 14, 15, { align: 'right' });
  }
}

function drawPdfFooter(doc, pageNumber, totalPages, workshopName) {
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  doc.setDrawColor(226, 232, 240);
  doc.line(14, pageH - 14, pageW - 14, pageH - 14);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(
    `Generado con TallerPro • ${workshopName || 'Taller de Carpintería'}`,
    14,
    pageH - 8
  );
  doc.text(`Página ${pageNumber} de ${totalPages}`, pageW - 14, pageH - 8, {
    align: 'right',
  });
}

/**
 * PDF Multipágina (3 páginas) — Guía de Armado del Plano:
 * - Página 1 (Portada): Datos del taller, título, dificultad y render final.
 * - Página 2 (Técnica): Diagrama 3D isométrico acotado con letras + despiece + herrajes.
 * - Página 3 (Paso a paso): Guía visual y escrita de ensamblado tipo manual.
 */
export async function generateBlueprintGuidePdf(blueprint, workshop) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();

  const logoSrc = workshop?.logoDataUrl || workshop?.logoUrl || '';
  const [logoData, renderData] = await Promise.all([
    loadImageAsDataUrl(logoSrc),
    loadImageAsDataUrl(blueprint.image),
  ]);

  // ========================== PÁGINA 1: PORTADA ==========================
  drawPdfHeader(doc, workshop, 'GUÍA TÉCNICA DE ARMADO', logoData);

  // Category & Material badge pill
  doc.setFillColor(254, 243, 199);
  doc.roundedRect(14, 38, 62, 7.5, 2, 2, 'F');
  doc.setTextColor(180, 83, 9);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text(
    `${blueprint.category.toUpperCase()}  •  ${blueprint.material.toUpperCase()}`,
    17,
    43
  );

  // Main Title
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text(blueprint.name, 14, 56);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(71, 85, 105);
  const summaryLines = doc.splitTextToSize(blueprint.summary, pageW - 28);
  doc.text(summaryLines, 14, 64);

  // Spec cards row
  const specY = 78;
  const specs = [
    {
      label: 'MEDIDAS GENERALES',
      val: `${blueprint.dimensions.widthCm} × ${blueprint.dimensions.heightCm} × ${blueprint.dimensions.depthCm} cm`,
    },
    { label: 'DIFICULTAD', val: blueprint.difficulty },
    { label: 'TIEMPO ESTIMADO', val: `${blueprint.estimatedHours} horas taller` },
    { label: 'PIEZAS / HERRAJES', val: `${blueprint.cutList.length} tipos / ${blueprint.hardware.length} ítems` },
  ];
  const cardW = (pageW - 28 - 9) / 4;
  specs.forEach((sp, i) => {
    const cx = 14 + i * (cardW + 3);
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(cx, specY, cardW, 18, 2.5, 2.5, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);
    doc.text(sp.label, cx + 3.5, specY + 6.5);
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text(sp.val, cx + 3.5, specY + 13.5);
  });

  // Final studio render showcase
  const imgBoxY = 104;
  const imgBoxH = 132;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, imgBoxY, pageW - 28, imgBoxH, 4, 4, 'FD');
  if (renderData) {
    doc.addImage(renderData, 'JPEG', 18, imgBoxY + 4, pageW - 36, imgBoxH - 8, undefined, 'FAST');
  }

  // Workshop card on cover bottom
  const infoY = 246;
  doc.setFillColor(15, 23, 42);
  doc.roundedRect(14, infoY, pageW - 28, 28, 3, 3, 'F');
  doc.setTextColor(251, 191, 36);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('DOCUMENTO PREPARADO POR EL TALLER', 20, infoY + 8);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(12);
  doc.text(workshop.name || 'TallerPro', 20, infoY + 16);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(203, 213, 225);
  doc.text(
    `${workshop.phone || ''}  |  ${workshop.address || ''}`,
    20,
    infoY + 23
  );

  drawPdfFooter(doc, 1, 3, workshop.name);

  // ========================== PÁGINA 2: TÉCNICA ==========================
  doc.addPage();
  drawPdfHeader(doc, workshop, 'PÁGINA TÉCNICA • DESPIECE Y HERRAJES', logoData);

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('1. Diagrama Isométrico Acotado (Referencia de Piezas)', 14, 39);

  const isoImg = renderIsometricTechnicalDiagram(blueprint);
  doc.addImage(isoImg, 'PNG', 14, 43, pageW - 28, 86, undefined, 'FAST');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text('2. Lista de Despiece y Tapacantos (mm)', 14, 137);

  autoTable(doc, {
    startY: 141,
    margin: { left: 14, right: 14 },
    head: [['Cód.', 'Pieza', 'Cant.', 'Largo × Ancho × Esp.', 'L1', 'L2', 'A1', 'A2']],
    body: blueprint.cutList.map((row) => [
      row.code,
      row.part,
      String(row.qty),
      `${row.lengthMm} × ${row.widthMm} × ${row.thicknessMm} mm`,
      row.edge.L1,
      row.edge.L2,
      row.edge.A1,
      row.edge.A2,
    ]),
    styles: { fontSize: 8.5, cellPadding: 2.3, textColor: [15, 23, 42] },
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255], fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    columnStyles: {
      0: { halign: 'center', fontStyle: 'bold', fillColor: [254, 243, 199] },
      2: { halign: 'center' },
      4: { halign: 'center' },
      5: { halign: 'center' },
      6: { halign: 'center' },
      7: { halign: 'center' },
    },
  });

  const hwStartY = (doc.lastAutoTable?.finalY || 210) + 8;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text('3. Lista de Herrajes e Insumos', 14, hwStartY);

  autoTable(doc, {
    startY: hwStartY + 3,
    margin: { left: 14, right: 14 },
    head: [['Herraje / Insumo', 'Cantidad', 'Unidad']],
    body: blueprint.hardware.map((h) => [h.name, String(h.qty), h.unit]),
    styles: { fontSize: 8.5, cellPadding: 2.2, textColor: [15, 23, 42] },
    headStyles: { fillColor: [217, 119, 6], textColor: [255, 255, 255], fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    columnStyles: {
      1: { halign: 'center', fontStyle: 'bold' },
      2: { halign: 'center' },
    },
  });

  drawPdfFooter(doc, 2, 3, workshop.name);

  // ========================== PÁGINA 3: PASO A PASO ==========================
  doc.addPage();
  drawPdfHeader(doc, workshop, 'MANUAL DE ENSAMBLADO PASO A PASO', logoData);

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('Secuencia Visual de Armado en Taller', 14, 40);

  const stepsDiagram = renderAssemblyStepsDiagram(blueprint);
  doc.addImage(stepsDiagram, 'PNG', 14, 44, pageW - 28, 42, undefined, 'FAST');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Instrucciones Detalladas de Ensamblaje', 14, 96);

  let cursorY = 102;
  blueprint.assemblySteps.forEach((step) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.2);
    const descLines = doc.splitTextToSize(step.detail, pageW - 53);
    const boxH = Math.max(24, 12 + descLines.length * 5);

    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(14, cursorY, pageW - 28, boxH, 3, 3, 'FD');

    // Step number circle
    doc.setFillColor(217, 119, 6);
    doc.circle(23, cursorY + 10, 5.5, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text(String(step.step), 23, cursorY + 11.2, { align: 'center' });

    // Title + detail
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.text(step.title, 33, cursorY + 9);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.2);
    doc.setTextColor(51, 65, 85);
    doc.text(descLines, 33, cursorY + 15.5);

    cursorY += boxH + 5;
  });

  // Workshop QC Box
  const qcY = Math.min(238, cursorY + 6);
  doc.setFillColor(254, 243, 199);
  doc.setDrawColor(245, 158, 11);
  doc.roundedRect(14, qcY, pageW - 28, 30, 3, 3, 'FD');
  doc.setTextColor(146, 64, 14);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text('CONTROL DE CALIDAD ANTES DE ENTREGA:', 20, qcY + 8);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(120, 53, 15);
  doc.text(
    [
      '• Verificar escuadra diagonal (±1.5 mm) y nivelación de patas o colgadores.',
      '• Comprobar apertura suave de correderas/bisagras y limpieza de residuos de pegamento.',
      '• Colocar tapatornillos al tono y proteger cantos con cartón corrugado para transporte.',
    ],
    20,
    qcY + 14.5
  );

  drawPdfFooter(doc, 3, 3, workshop.name);

  const safeSlug = blueprint.id.replace(/^bp-/, '');
  doc.save(`Guia-Armado-${safeSlug}.pdf`);
}

/**
 * PDF de Cotización Limpia para el Cliente:
 * Incluye logo/datos del taller y precio final SIN mostrar margen ni costos internos.
 */
export async function generateClientQuotePdf(quote, totals, workshop) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const logoSrc = workshop?.logoDataUrl || workshop?.logoUrl || '';
  const logoData = await loadImageAsDataUrl(logoSrc);

  drawPdfHeader(doc, workshop, `COTIZACIÓN ${quote.code || 'PROFORMA'}`, logoData);

  // Client & Quote Metadata Box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, 36, pageW - 28, 30, 3, 3, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text('CLIENTE', 20, 44);
  doc.text('FECHA DE EMISIÓN', 115, 44);
  doc.text('ENTREGA ESTIMADA', 156, 44);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text(quote.clientName || 'Cliente Particular', 20, 51);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text(quote.clientPhone || 'Teléfono no especificado', 20, 58);

  doc.setTextColor(15, 23, 42);
  doc.text(formatShortDate(new Date().toISOString().split('T')[0]), 115, 51);
  doc.text(formatShortDate(quote.deliveryDate), 156, 51);

  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text('Validez de la propuesta: 15 días calendario', 115, 58);

  // Scope section
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(15, 23, 42);
  doc.text('Detalle de la Propuesta', 14, 78);

  const specItems = [];
  if (quote.mode === 'Melamina' || quote.mode === 'Mixto') {
    specItems.push([
      'Fabricación en Melamina',
      `Tablero ${quote.melamine.thickness} (${quote.melamine.sheets} plancha(s) ref.), enchapado con tapacanto (${quote.melamine.edgebandingMeters} m) y corte de precisión.`,
      'Incluido',
    ]);
  }
  if (quote.mode === 'Madera' || quote.mode === 'Mixto') {
    specItems.push([
      'Estructura en Madera Sólida',
      `Madera seleccionada (${totals.totalBoardFeet.toFixed(1)} pies tablares) con proceso de cepillado, lijado y acabado profesional (sellador + laca).`,
      'Incluido',
    ]);
  }
  if (quote.hardwareItems?.length > 0) {
    const hwSummary = quote.hardwareItems
      .map((h) => `${h.name} (×${h.qty})`)
      .join(', ');
    specItems.push(['Herrajes y Accesorios', hwSummary, 'Incluido']);
  }
  if (Number(quote.deliveryCost) > 0) {
    specItems.push([
      'Transporte e Instalación',
      'Traslado protegido, nivelación y montaje en el domicilio del cliente.',
      'Incluido',
    ]);
  }

  autoTable(doc, {
    startY: 82,
    margin: { left: 14, right: 14 },
    head: [['Concepto', 'Especificaciones del Trabajo', 'Estado']],
    body: [
      [
        quote.projectName || 'Mueble a Medida',
        `Modalidad: ${quote.mode}${quote.dimensions ? `  •  Medidas ref.: ${quote.dimensions}` : ''}${quote.notes ? `\nNotas: ${quote.notes}` : ''}`,
        '1 proyecto',
      ],
      ...specItems,
    ],
    styles: { fontSize: 9.2, cellPadding: 4, textColor: [15, 23, 42] },
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255], fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 48 },
      2: { halign: 'center', fontStyle: 'bold', cellWidth: 28, textColor: [5, 150, 105] },
    },
  });

  // Grand Total Box (NEVER showing internal margin or raw cost!)
  const totalY = (doc.lastAutoTable?.finalY || 165) + 10;
  doc.setFillColor(15, 23, 42);
  doc.roundedRect(pageW - 96, totalY, 82, 26, 3, 3, 'F');
  doc.setTextColor(251, 191, 36);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('INVERSIÓN TOTAL DEL PROYECTO', pageW - 90, totalY + 8.5);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(17);
  doc.text(
    formatMoney(totals.finalPriceRounded ?? totals.finalPrice, quote.currency),
    pageW - 90,
    totalY + 19.5
  );

  // Payment terms box
  const termsY = totalY + 36;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, termsY, pageW - 28, 34, 3, 3, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text('Condiciones Comerciales y Garantía', 20, termsY + 8);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(71, 85, 105);
  doc.text(
    [
      '• Forma de pago: 50% de adelanto para compra de materiales e inicio en taller; 50% contra entrega instalada.',
      '• Garantía: 12 meses en estructura, ensambles y funcionamiento de herrajes bajo uso normal.',
      '• Cualquier cambio de medidas o color posterior a la aprobación podrá ajustar el plazo de entrega.',
    ],
    20,
    termsY + 15
  );

  // Signature lines
  const sigY = Math.min(265, termsY + 52);
  doc.setDrawColor(148, 163, 184);
  doc.line(24, sigY, 88, sigY);
  doc.line(pageW - 88, sigY, pageW - 24, sigY);
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(workshop.name || 'Firma del Taller', 56, sigY + 5, { align: 'center' });
  doc.text(`Aprobación Cliente (${quote.clientName || 'Firma'})`, pageW - 56, sigY + 5, {
    align: 'center',
  });

  drawPdfFooter(doc, 1, 1, workshop.name);

  const safeCode = (quote.code || 'Cotizacion').replace(/[^\w-]/g, '');
  doc.save(`${safeCode}-Cliente.pdf`);
}
