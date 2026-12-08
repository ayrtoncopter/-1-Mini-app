/**
 * Generador de diagramas técnicos 3D isométricos acotados con letras (A, B, C...)
 * y diagramas esquemáticos paso a paso para las páginas 2 y 3 del PDF técnico.
 */

function isoProject(x, y, z, originX, originY, scale) {
  const cos30 = 0.8660254;
  const sin30 = 0.5;
  return {
    x: originX + (x - z) * cos30 * scale,
    y: originY + (x + z) * sin30 * scale - y * scale,
  };
}

function drawIsoBox(ctx, originX, originY, scale, x, y, z, w, h, d, fills = {}) {
  const p000 = isoProject(x, y, z, originX, originY, scale);
  const p100 = isoProject(x + w, y, z, originX, originY, scale);
  const p101 = isoProject(x + w, y, z + d, originX, originY, scale);
  const p001 = isoProject(x, y, z + d, originX, originY, scale);
  const p010 = isoProject(x, y + h, z, originX, originY, scale);
  const p110 = isoProject(x + w, y + h, z, originX, originY, scale);
  const p111 = isoProject(x + w, y + h, z + d, originX, originY, scale);
  const p011 = isoProject(x, y + h, z + d, originX, originY, scale);

  const topFill = fills.top || '#F8FAFC';
  const leftFill = fills.left || '#E2E8F0';
  const rightFill = fills.right || '#CBD5E1';
  const stroke = fills.stroke || '#0F172A';

  ctx.lineWidth = fills.lineWidth || 1.6;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = stroke;

  // Left visible face (+Z front-left)
  ctx.beginPath();
  ctx.moveTo(p001.x, p001.y);
  ctx.lineTo(p101.x, p101.y);
  ctx.lineTo(p111.x, p111.y);
  ctx.lineTo(p011.x, p011.y);
  ctx.closePath();
  ctx.fillStyle = leftFill;
  ctx.fill();
  ctx.stroke();

  // Right visible face (+X front-right)
  ctx.beginPath();
  ctx.moveTo(p100.x, p100.y);
  ctx.lineTo(p101.x, p101.y);
  ctx.lineTo(p111.x, p111.y);
  ctx.lineTo(p110.x, p110.y);
  ctx.closePath();
  ctx.fillStyle = rightFill;
  ctx.fill();
  ctx.stroke();

  // Top face (+Y)
  ctx.beginPath();
  ctx.moveTo(p010.x, p010.y);
  ctx.lineTo(p110.x, p110.y);
  ctx.lineTo(p111.x, p111.y);
  ctx.lineTo(p011.x, p011.y);
  ctx.closePath();
  ctx.fillStyle = topFill;
  ctx.fill();
  ctx.stroke();

  return { p000, p100, p101, p001, p010, p110, p111, p011 };
}

function drawCallout(ctx, fromX, fromY, badgeX, badgeY, letter) {
  ctx.save();
  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(fromX, fromY);
  ctx.lineTo(badgeX, badgeY);
  ctx.stroke();

  // Target dot
  ctx.fillStyle = '#D97706';
  ctx.beginPath();
  ctx.arc(fromX, fromY, 3.5, 0, Math.PI * 2);
  ctx.fill();

  // Badge circle
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.arc(badgeX, badgeY, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 13px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter, badgeX, badgeY + 0.5);
  ctx.restore();
}

function drawDimensionLine(ctx, x1, y1, x2, y2, label) {
  ctx.save();
  ctx.strokeStyle = '#475569';
  ctx.fillStyle = '#0F172A';
  ctx.lineWidth = 1.3;
  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.setLineDash([]);

  // End ticks
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const drawTick = (tx, ty) => {
    ctx.beginPath();
    ctx.moveTo(tx + Math.cos(angle + Math.PI / 2) * 5, ty + Math.sin(angle + Math.PI / 2) * 5);
    ctx.lineTo(tx - Math.cos(angle + Math.PI / 2) * 5, ty - Math.sin(angle + Math.PI / 2) * 5);
    ctx.stroke();
  };
  drawTick(x1, y1);
  drawTick(x2, y2);

  // Label pill
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  ctx.font = 'bold 12px Inter, sans-serif';
  const tw = ctx.measureText(label).width + 14;
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(mx - tw / 2, my - 10, tw, 20, 4);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#0F172A';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, mx, my);
  ctx.restore();
}

/**
 * Renderiza un plano técnico isométrico acotado con letras A, B, C...
 * Devuelve un DataURL PNG listo para insertar en jsPDF.
 */
export function renderIsometricTechnicalDiagram(blueprint) {
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 460;
  const ctx = canvas.getContext('2d');

  // Blueprint grid background
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 0.8;
  for (let gx = 0; gx < canvas.width; gx += 24) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, canvas.height);
    ctx.stroke();
  }
  for (let gy = 0; gy < canvas.height; gy += 24) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(canvas.width, gy);
    ctx.stroke();
  }

  // Border frame
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

  // Title block inside diagram
  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 14px Inter, sans-serif';
  ctx.fillText(`VISTA ISOMÉTRICA ACOTADA — ${blueprint.name.toUpperCase()}`, 26, 36);
  ctx.fillStyle = '#64748B';
  ctx.font = '12px Inter, sans-serif';
  ctx.fillText(
    `Escala esquemática | Cotas generales: ${blueprint.dimensions.widthCm} × ${blueprint.dimensions.heightCm} × ${blueprint.dimensions.depthCm} cm`,
    26,
    55
  );

  const woodFills = { top: '#FEF3C7', left: '#FDE68A', right: '#F59E0B', stroke: '#0F172A' };
  const panelFills = { top: '#FFFFFF', left: '#F1F5F9', right: '#CBD5E1', stroke: '#0F172A' };
  const accentFills = { top: '#FDE68A', left: '#FCD34D', right: '#D97706', stroke: '#0F172A' };

  const ox = 460;
  const oy = 315;
  const s = 1.15;
  const t = blueprint.diagramType;

  let callouts = [];
  let dimW, dimH, dimD;

  if (t === 'dining_table' || t === 'bench') {
    const isBench = t === 'bench';
    const W = isBench ? 175 : 210;
    const D = isBench ? 58 : 105;
    const H = isBench ? 68 : 100;
    // Legs
    drawIsoBox(ctx, ox, oy, s, 8, 0, 8, 12, H - 10, 12, woodFills);
    drawIsoBox(ctx, ox, oy, s, W - 20, 0, 8, 12, H - 10, 12, woodFills);
    drawIsoBox(ctx, ox, oy, s, 8, 0, D - 20, 12, H - 10, 12, woodFills);
    drawIsoBox(ctx, ox, oy, s, W - 20, 0, D - 20, 12, H - 10, 12, woodFills);
    // Aprons / stretcher
    drawIsoBox(ctx, ox, oy, s, 20, H - 22, 10, W - 40, 12, 8, accentFills);
    drawIsoBox(ctx, ox, oy, s, 20, H - 22, D - 18, W - 40, 12, 8, accentFills);
    if (isBench) {
      drawIsoBox(ctx, ox, oy, s, 14, 22, D / 2 - 4, W - 28, 8, 8, accentFills);
    }
    // Top
    drawIsoBox(ctx, ox, oy, s, 0, H - 10, 0, W, 12, D, woodFills);

    callouts = [
      { pt: isoProject(W * 0.55, H + 2, D * 0.45, ox, oy, s), bx: 530, by: 95, l: 'A' },
      { pt: isoProject(W * 0.45, H - 16, D - 14, ox, oy, s), bx: 310, by: 165, l: 'B' },
      { pt: isoProject(W - 14, H * 0.45, D - 14, ox, oy, s), bx: 690, by: 295, l: isBench ? 'B' : 'D' },
      { pt: isoProject(14, 26, D * 0.5, ox, oy, s), bx: 235, by: 315, l: isBench ? 'D' : 'C' },
    ];
    dimW = [isoProject(0, 0, D + 18, ox, oy, s), isoProject(W, 0, D + 18, ox, oy, s)];
    dimD = [isoProject(W + 18, 0, 0, ox, oy, s), isoProject(W + 18, 0, D, ox, oy, s)];
    dimH = [isoProject(-18, 0, D, ox, oy, s), isoProject(-18, H + 2, D, ox, oy, s)];
  } else if (t === 'montessori_bed') {
    const W = 190, D = 105, H = 138;
    // Floor frame
    drawIsoBox(ctx, ox, oy, s, 0, 0, 0, W, 14, 10, woodFills);
    drawIsoBox(ctx, ox, oy, s, 0, 0, D - 10, W, 14, 10, woodFills);
    drawIsoBox(ctx, ox, oy, s, 0, 0, 10, 10, 14, D - 20, woodFills);
    drawIsoBox(ctx, ox, oy, s, W - 10, 0, 10, 10, 14, D - 20, woodFills);
    // Slats
    for (let sx = 18; sx < W - 18; sx += 22) {
      drawIsoBox(ctx, ox, oy, s, sx, 4, 10, 10, 4, D - 20, panelFills);
    }
    // 4 Corner vertical posts
    drawIsoBox(ctx, ox, oy, s, 0, 0, 0, 10, 95, 10, accentFills);
    drawIsoBox(ctx, ox, oy, s, W - 10, 0, 0, 10, 95, 10, accentFills);
    drawIsoBox(ctx, ox, oy, s, 0, 0, D - 10, 10, 95, 10, accentFills);
    drawIsoBox(ctx, ox, oy, s, W - 10, 0, D - 10, 10, 95, 10, accentFills);
    // Side guard rails
    drawIsoBox(ctx, ox, oy, s, 10, 32, 0, W - 20, 8, 6, woodFills);
    drawIsoBox(ctx, ox, oy, s, 10, 32, D - 6, W * 0.55, 8, 6, woodFills);
    // Roof ridge & pitched rafters
    const rL1 = isoProject(5, 95, 5, ox, oy, s);
    const rL2 = isoProject(5, 95, D - 5, ox, oy, s);
    const rPeak1 = isoProject(5, H, D / 2, ox, oy, s);
    const rR1 = isoProject(W - 5, 95, 5, ox, oy, s);
    const rR2 = isoProject(W - 5, 95, D - 5, ox, oy, s);
    const rPeak2 = isoProject(W - 5, H, D / 2, ox, oy, s);
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(rL1.x, rL1.y); ctx.lineTo(rPeak1.x, rPeak1.y); ctx.lineTo(rL2.x, rL2.y);
    ctx.moveTo(rR1.x, rR1.y); ctx.lineTo(rPeak2.x, rPeak2.y); ctx.lineTo(rR2.x, rR2.y);
    ctx.moveTo(rPeak1.x, rPeak1.y); ctx.lineTo(rPeak2.x, rPeak2.y);
    ctx.stroke();

    callouts = [
      { pt: isoProject(W - 5, 65, D - 5, ox, oy, s), bx: 700, by: 230, l: 'A' },
      { pt: isoProject(W * 0.5, 7, D - 5, ox, oy, s), bx: 480, by: 395, l: 'B' },
      { pt: { x: (rPeak1.x + rPeak2.x) / 2, y: (rPeak1.y + rPeak2.y) / 2 }, bx: 530, by: 82, l: 'C' },
      { pt: { x: (rR2.x + rPeak2.x) / 2, y: (rR2.y + rPeak2.y) / 2 }, bx: 690, by: 135, l: 'D' },
      { pt: isoProject(W * 0.3, 36, D - 4, ox, oy, s), bx: 250, by: 295, l: 'E' },
      { pt: isoProject(W * 0.55, 8, D * 0.5, ox, oy, s), bx: 260, by: 215, l: 'F' },
    ];
    dimW = [isoProject(0, 0, D + 20, ox, oy, s), isoProject(W, 0, D + 20, ox, oy, s)];
    dimD = [isoProject(W + 20, 0, 0, ox, oy, s), isoProject(W + 20, 0, D, ox, oy, s)];
    dimH = [isoProject(-22, 0, D / 2, ox, oy, s), isoProject(-22, H, D / 2, ox, oy, s)];
  } else if (t === 'bed_platform') {
    const W = 195, D = 135, H = 92;
    // Legs
    drawIsoBox(ctx, ox, oy, s, 8, 0, 8, 10, 22, 10, woodFills);
    drawIsoBox(ctx, ox, oy, s, W - 18, 0, 8, 10, 22, 10, woodFills);
    drawIsoBox(ctx, ox, oy, s, 8, 0, D - 18, 10, 22, 10, woodFills);
    drawIsoBox(ctx, ox, oy, s, W - 18, 0, D - 18, 10, 22, 10, woodFills);
    // Headboard (at x=0)
    drawIsoBox(ctx, ox, oy, s, 0, 22, 0, 12, H - 22, D, accentFills);
    // Perimeter rails
    drawIsoBox(ctx, ox, oy, s, 12, 22, 0, W - 12, 22, 8, woodFills);
    drawIsoBox(ctx, ox, oy, s, 12, 22, D - 8, W - 12, 22, 8, woodFills);
    drawIsoBox(ctx, ox, oy, s, W - 10, 22, 8, 10, 22, D - 16, woodFills);
    // Slats
    for (let sx = 24; sx < W - 18; sx += 22) {
      drawIsoBox(ctx, ox, oy, s, sx, 30, 10, 10, 4, D - 20, panelFills);
    }
    callouts = [
      { pt: isoProject(6, 70, D * 0.4, ox, oy, s), bx: 280, by: 110, l: 'A' },
      { pt: isoProject(W * 0.5, 33, D - 4, ox, oy, s), bx: 470, by: 395, l: 'B' },
      { pt: isoProject(W - 5, 33, D * 0.5, ox, oy, s), bx: 700, by: 285, l: 'C' },
      { pt: isoProject(W * 0.45, 34, D * 0.5, ox, oy, s), bx: 615, by: 135, l: 'E' },
      { pt: isoProject(W - 13, 10, D - 13, ox, oy, s), bx: 670, by: 355, l: 'F' },
    ];
    dimW = [isoProject(0, 0, D + 22, ox, oy, s), isoProject(W, 0, D + 22, ox, oy, s)];
    dimD = [isoProject(W + 20, 0, 0, ox, oy, s), isoProject(W + 20, 0, D, ox, oy, s)];
    dimH = [isoProject(-22, 0, D, ox, oy, s), isoProject(-22, H, D, ox, oy, s)];
  } else if (t === 'l_desk') {
    const W = 185, D = 125, H = 88;
    // Pedestal on front-left
    drawIsoBox(ctx, ox, oy, s, 0, 0, 52, 56, H - 8, 73, panelFills);
    // Right frame leg
    drawIsoBox(ctx, ox, oy, s, W - 10, 0, 0, 10, H - 8, 62, woodFills);
    // Main top
    drawIsoBox(ctx, ox, oy, s, 0, H - 8, 0, W, 8, 64, accentFills);
    // Return wing top
    drawIsoBox(ctx, ox, oy, s, 0, H - 8, 64, 58, 8, 61, accentFills);

    callouts = [
      { pt: isoProject(W * 0.65, H, 32, ox, oy, s), bx: 620, by: 105, l: 'A' },
      { pt: isoProject(28, H, 96, ox, oy, s), bx: 250, by: 185, l: 'B' },
      { pt: isoProject(56, 45, 92, ox, oy, s), bx: 310, by: 370, l: 'C' },
      { pt: isoProject(W - 5, 42, 32, ox, oy, s), bx: 705, by: 255, l: 'E' },
    ];
    dimW = [isoProject(0, 0, D + 18, ox, oy, s), isoProject(W, 0, D + 18, ox, oy, s)];
    dimD = [isoProject(W + 18, 0, 0, ox, oy, s), isoProject(W + 18, 0, D, ox, oy, s)];
    dimH = [isoProject(-20, 0, D, ox, oy, s), isoProject(-20, H, D, ox, oy, s)];
  } else {
    // Cabinetry family: wardrobe, dresser, nightstand, kitchen_base, vanity
    const dimsMap = {
      wardrobe: { W: 155, D: 62, H: 185, cols: 4, rows: 1, plinth: 12 },
      dresser: { W: 165, D: 60, H: 105, cols: 2, rows: 3, plinth: 10 },
      nightstand: { W: 115, D: 68, H: 85, cols: 1, rows: 2, plinth: 0 },
      kitchen_base: { W: 185, D: 72, H: 105, cols: 3, rows: 1, plinth: 14 },
      vanity: { W: 145, D: 66, H: 85, cols: 1, rows: 2, plinth: 0 },
    };
    const cfg = dimsMap[t] || dimsMap.dresser;
    const { W, D, H, cols, rows, plinth } = cfg;

    if (plinth > 0) {
      drawIsoBox(ctx, ox, oy, s, 6, 0, 6, W - 12, plinth, D - 10, woodFills);
    }
    // Main cabinet carcass
    drawIsoBox(ctx, ox, oy, s, 0, plinth, 0, W, H - plinth, D, panelFills);
    // Accent top panel
    drawIsoBox(ctx, ox, oy, s, 0, H - 6, 0, W, 6, D, accentFills);

    // Front division lines on +Z face (front-left visible face)
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.4;
    for (let c = 1; c < cols; c++) {
      const fx = (W / cols) * c;
      const bPt = isoProject(fx, plinth + 4, D, ox, oy, s);
      const tPt = isoProject(fx, H - 6, D, ox, oy, s);
      ctx.beginPath();
      ctx.moveTo(bPt.x, bPt.y);
      ctx.lineTo(tPt.x, tPt.y);
      ctx.stroke();
    }
    for (let r = 1; r < rows; r++) {
      const fy = plinth + ((H - plinth - 6) / rows) * r;
      const lPt = isoProject(4, fy, D, ox, oy, s);
      const rPt = isoProject(W - 4, fy, D, ox, oy, s);
      ctx.beginPath();
      ctx.moveTo(lPt.x, lPt.y);
      ctx.lineTo(rPt.x, rPt.y);
      ctx.stroke();
    }

    callouts = [
      { pt: isoProject(W * 0.45, H, D * 0.45, ox, oy, s), bx: 470, by: 82, l: 'A' },
      { pt: isoProject(W, H * 0.55, D * 0.45, ox, oy, s), bx: 690, by: 205, l: 'B' },
      { pt: isoProject(W * 0.35, plinth + (H - plinth) * 0.55, D, ox, oy, s), bx: 280, by: 235, l: 'C' },
      { pt: isoProject(W * 0.65, plinth + (H - plinth) * 0.25, D, ox, oy, s), bx: 685, by: 310, l: 'D' },
    ];
    if (plinth > 0) {
      callouts.push({ pt: isoProject(W * 0.3, plinth * 0.5, D - 4, ox, oy, s), bx: 315, by: 390, l: 'F' });
    }
    dimW = [isoProject(0, 0, D + 20, ox, oy, s), isoProject(W, 0, D + 20, ox, oy, s)];
    dimD = [isoProject(W + 20, 0, 0, ox, oy, s), isoProject(W + 20, 0, D, ox, oy, s)];
    dimH = [isoProject(-22, 0, D, ox, oy, s), isoProject(-22, H, D, ox, oy, s)];
  }

  // Draw dimension lines
  if (dimW) {
    drawDimensionLine(ctx, dimW[0].x, dimW[0].y, dimW[1].x, dimW[1].y, `Ancho: ${blueprint.dimensions.widthCm} cm`);
  }
  if (dimD) {
    drawDimensionLine(ctx, dimD[0].x, dimD[0].y, dimD[1].x, dimD[1].y, `Prof.: ${blueprint.dimensions.depthCm} cm`);
  }
  if (dimH) {
    drawDimensionLine(ctx, dimH[0].x, dimH[0].y, dimH[1].x, dimH[1].y, `Alto: ${blueprint.dimensions.heightCm} cm`);
  }

  // Draw callout badges
  callouts.forEach((c) => drawCallout(ctx, c.pt.x, c.pt.y, c.bx, c.by, c.l));

  return canvas.toDataURL('image/png');
}

/**
 * Renderiza una tira visual esquemática de 4 pasos de armado para la Página 3 del PDF.
 */
export function renderAssemblyStepsDiagram(blueprint) {
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 220;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const steps = blueprint.assemblySteps || [];
  const boxW = 220;
  const gap = 16;
  const startX = 16;

  steps.slice(0, 4).forEach((st, idx) => {
    const bx = startX + idx * (boxW + gap);
    const by = 14;
    const bh = 192;

    // Card background
    ctx.fillStyle = '#F8FAFC';
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(bx, by, boxW, bh, 10);
    ctx.fill();
    ctx.stroke();

    // Step pill
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.roundRect(bx + 12, by + 12, 66, 22, 6);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 11px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`PASO ${st.step}`, bx + 45, by + 23);

    // Schematic joinery icon progressive by step
    const cx = bx + boxW / 2;
    const cy = by + 98;
    ctx.save();
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2;

    if (idx === 0) {
      // Base frame assembly (A + B)
      ctx.fillStyle = '#FEF3C7';
      ctx.fillRect(cx - 58, cy - 26, 46, 52);
      ctx.strokeRect(cx - 58, cy - 26, 46, 52);
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(cx + 12, cy - 26, 46, 52);
      ctx.strokeRect(cx + 12, cy - 26, 46, 52);
      // Join arrow
      ctx.strokeStyle = '#D97706';
      ctx.beginPath();
      ctx.moveTo(cx - 10, cy); ctx.lineTo(cx + 10, cy);
      ctx.stroke();
      ctx.fillStyle = '#0F172A';
      ctx.font = 'bold 13px Inter, sans-serif';
      ctx.fillText('A', cx - 35, cy);
      ctx.fillText('B', cx + 35, cy);
    } else if (idx === 1) {
      // Joined structure + fastener markers
      ctx.fillStyle = '#FEF3C7';
      ctx.fillRect(cx - 52, cy - 30, 104, 58);
      ctx.strokeRect(cx - 52, cy - 30, 104, 58);
      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = 2.5;
      [[-46, -24], [46, -24], [-46, 22], [46, 22]].forEach(([dx, dy]) => {
        ctx.beginPath();
        ctx.arc(cx + dx, cy + dy, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#D97706';
        ctx.fill();
      });
      ctx.fillStyle = '#0F172A';
      ctx.font = 'bold 11px Inter, sans-serif';
      ctx.fillText('90° Escuadra', cx, cy);
    } else if (idx === 2) {
      // Internal rails / hardware installation
      ctx.fillStyle = '#F1F5F9';
      ctx.fillRect(cx - 54, cy - 30, 108, 60);
      ctx.strokeRect(cx - 54, cy - 30, 108, 60);
      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx - 46, cy - 8); ctx.lineTo(cx + 46, cy - 8);
      ctx.moveTo(cx - 46, cy + 12); ctx.lineTo(cx + 46, cy + 12);
      ctx.stroke();
      ctx.fillStyle = '#0F172A';
      ctx.font = 'bold 10px Inter, sans-serif';
      ctx.fillText('Herrajes / Guías', cx, cy - 18);
    } else {
      // Final fronts & finish verification
      ctx.fillStyle = '#ECFDF5';
      ctx.strokeStyle = '#059669';
      ctx.fillRect(cx - 52, cy - 30, 104, 60);
      ctx.strokeRect(cx - 52, cy - 30, 104, 60);
      ctx.beginPath();
      ctx.moveTo(cx - 16, cy + 2);
      ctx.lineTo(cx - 4, cy + 14);
      ctx.lineTo(cx + 18, cy - 12);
      ctx.lineWidth = 3.5;
      ctx.stroke();
    }
    ctx.restore();

    // Short step title at bottom of card
    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 11px Inter, sans-serif';
    ctx.textAlign = 'center';
    const shortTitle = st.title.length > 26 ? `${st.title.slice(0, 25)}…` : st.title;
    ctx.fillText(shortTitle, cx, by + bh - 22);
  });

  return canvas.toDataURL('image/png');
}
