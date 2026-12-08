/**
 * Catálogo oficial de planos TallerPro.
 * Taxonomía estricta de 6 categorías exactas y 10 muebles únicos con
 * imágenes 100% dedicadas en /public/images/planos/.
 */

export const BLUEPRINT_CATEGORIES = [
  'Dormitorio',
  'Almacenamiento',
  'Mesas y Escritorios',
  'Asientos',
  'Cocina y Baño',
  'Infantil',
];

export const BLUEPRINT_MATERIALS = ['Melamina', 'Madera', 'Mixto'];

export const BLUEPRINTS_CATALOG = [
  {
    id: 'bp-cama-plataforma-nordica',
    name: 'Cama Plataforma Nórdica Queen',
    category: 'Dormitorio',
    material: 'Mixto',
    difficulty: 'Intermedio',
    isNewThisMonth: false,
    image: '/images/planos/cama-plataforma-nordica.webp',
    diagramType: 'bed_platform',
    dimensions: { widthCm: 168, heightCm: 98, depthCm: 208 },
    estimatedHours: 14,
    summary:
      'Estructura perimetral en melamina Nogal 18 mm reforzada con bastidor y patas torneadas cónicas de madera sólida de roble.',
    cutList: [
      { code: 'A', part: 'Cabecera principal', qty: 1, lengthMm: 1680, widthMm: 620, thicknessMm: 18, edge: { L1: '2mm', L2: '0.4mm', A1: '2mm', A2: '2mm' } },
      { code: 'B', part: 'Largueros laterales', qty: 2, lengthMm: 2020, widthMm: 220, thicknessMm: 18, edge: { L1: '2mm', L2: '0.4mm', A1: '0.4mm', A2: '0.4mm' } },
      { code: 'C', part: 'Piecera frontal', qty: 1, lengthMm: 1644, widthMm: 220, thicknessMm: 18, edge: { L1: '2mm', L2: '0.4mm', A1: '2mm', A2: '2mm' } },
      { code: 'D', part: 'Travesaño central de carga', qty: 1, lengthMm: 2000, widthMm: 90, thicknessMm: 38, edge: { L1: '-', L2: '-', A1: '-', A2: '-' } },
      { code: 'E', part: 'Listones de somier', qty: 14, lengthMm: 1610, widthMm: 75, thicknessMm: 20, edge: { L1: '-', L2: '-', A1: '-', A2: '-' } },
      { code: 'F', part: 'Patas cónicas de roble', qty: 4, lengthMm: 240, widthMm: 65, thicknessMm: 65, edge: { L1: '-', L2: '-', A1: '-', A2: '-' } },
    ],
    hardware: [
      { name: 'Escuadras metálicas reforzadas para cama', qty: 4, unit: 'unid.' },
      { name: 'Pernos coche M8 x 70 mm con tuerca inserto', qty: 16, unit: 'unid.' },
      { name: 'Tornillos Spax 4 x 50 mm', qty: 40, unit: 'unid.' },
      { name: 'Tornillos Spax 3.5 x 30 mm (somier)', qty: 32, unit: 'unid.' },
      { name: 'Regatones antideslizantes de fieltro', qty: 4, unit: 'unid.' },
    ],
    assemblySteps: [
      {
        step: 1,
        title: 'Armar bastidor perimetral',
        detail: 'Unir Largueros laterales (Pieza B) con Piecera frontal (Pieza C) y Cabecera principal (Pieza A) utilizando las 4 escuadras reforzadas y pernos coche M8 x 70 mm.',
      },
      {
        step: 2,
        title: 'Instalar patas de madera sólida',
        detail: 'Fijar las 4 Patas cónicas de roble (Pieza F) a los bloques esquineros interiores con pernos M8 y cola blanca para madera, verificando escuadra a 90°.',
      },
      {
        step: 3,
        title: 'Colocar travesaño central y soportes',
        detail: 'Atornillar el Travesaño central de carga (Pieza D) de cabecera a piecera con tornillos Spax 4 x 50 mm, alineado a 35 mm bajo el borde superior del larguero.',
      },
      {
        step: 4,
        title: 'Fijar listones del somier',
        detail: 'Distribuir los 14 Listones de somier (Pieza E) con separación uniforme de 65 mm y fijar con tornillos Spax 3.5 x 30 mm. Colocar regatones en la base de las patas.',
      },
    ],
    quotePreset: {
      mode: 'Mixto',
      melamine: { thickness: '18mm', sheets: 2, edgebandingMeters: 16, cutServiceCount: 2, wastePercent: 10 },
      wood: {
        rows: [
          { id: 'w-cama-1', description: 'Listones somier pino cepillado', thicknessIn: 1, widthIn: 3, lengthFt: 6, qty: 14 },
          { id: 'w-cama-2', description: 'Travesaño y patas en roble', thicknessIn: 2, widthIn: 3, lengthFt: 7, qty: 2 },
        ],
        finishingCost: 95,
      },
      hardwareItems: [
        { name: 'Escuadras metálicas para cama (x4)', qty: 1, unitPrice: 48 },
        { name: 'Pernos coche M8 + tornillería Spax', qty: 1, unitPrice: 36 },
      ],
      laborCost: 340,
      deliveryCost: 110,
      marginPercent: 35,
    },
  },
  {
    id: 'bp-velador-flotante',
    name: 'Velador Flotante 2 Cajones',
    category: 'Dormitorio',
    material: 'Melamina',
    difficulty: 'Básico',
    isNewThisMonth: false,
    image: '/images/planos/velador-flotante.webp',
    diagramType: 'nightstand',
    dimensions: { widthCm: 50, heightCm: 36, depthCm: 38 },
    estimatedHours: 5,
    summary:
      'Mesa de noche suspendida de líneas limpias en melamina Roble Claro y frentes Blanco Mate con apertura tipo uñero 45°.',
    cutList: [
      { code: 'A', part: 'Tapa superior e inferior', qty: 2, lengthMm: 500, widthMm: 380, thicknessMm: 18, edge: { L1: '2mm', L2: '0.4mm', A1: '2mm', A2: '2mm' } },
      { code: 'B', part: 'Costados laterales', qty: 2, lengthMm: 324, widthMm: 380, thicknessMm: 18, edge: { L1: '2mm', L2: '0.4mm', A1: '-', A2: '-' } },
      { code: 'C', part: 'Frentes de cajón', qty: 2, lengthMm: 460, widthMm: 155, thicknessMm: 18, edge: { L1: '2mm', L2: '2mm', A1: '2mm', A2: '2mm' } },
      { code: 'D', part: 'Laterales de cajón', qty: 4, lengthMm: 330, widthMm: 115, thicknessMm: 15, edge: { L1: '0.4mm', L2: '-', A1: '-', A2: '-' } },
      { code: 'E', part: 'Contrafrentes y traseras cajón', qty: 4, lengthMm: 408, widthMm: 115, thicknessMm: 15, edge: { L1: '0.4mm', L2: '-', A1: '-', A2: '-' } },
      { code: 'F', part: 'Fondo ranurado MDF 3 mm', qty: 1, lengthMm: 476, widthMm: 336, thicknessMm: 3, edge: { L1: '-', L2: '-', A1: '-', A2: '-' } },
    ],
    hardware: [
      { name: 'Correderas telescópicas 350 mm', qty: 2, unit: 'pares' },
      { name: 'Colgadores ocultos de pared (listón francés / escuadra)', qty: 2, unit: 'unid.' },
      { name: 'Tornillos Spax 4 x 50 mm', qty: 16, unit: 'unid.' },
      { name: 'Tornillos Spax 3.5 x 16 mm (correderas)', qty: 24, unit: 'unid.' },
      { name: 'Tarugos expansivos nylon 8 mm + tirafondos', qty: 4, unit: 'unid.' },
    ],
    assemblySteps: [
      {
        step: 1,
        title: 'Armar casco exterior',
        detail: 'Unir Tapa superior e inferior (Pieza A) con Costados laterales (Pieza B) usando tornillos Spax 4 x 50 mm con avellanado previo. Insertar Fondo MDF (Pieza F) en la ranura trasera.',
      },
      {
        step: 2,
        title: 'Instalar correderas en el casco',
        detail: 'Marcar ejes a 85 mm y 245 mm desde la base interior de Pieza B y fijar los rieles externos de las correderas telescópicas de 350 mm con tornillos 3.5 x 16 mm.',
      },
      {
        step: 3,
        title: 'Ensamblar los 2 cajones',
        detail: 'Unir Laterales de cajón (Pieza D) con Contrafrentes y traseras (Pieza E), clavar base de MDF y fijar la guía interna de las correderas.',
      },
      {
        step: 4,
        title: 'Alinear frentes y fijar a pared',
        detail: 'Montar los Frentes de cajón (Pieza C) dejando luz uniforme de 3 mm y holgura superior para uñero. Instalar colgadores traseros para anclaje a muro.',
      },
    ],
    quotePreset: {
      mode: 'Melamina',
      melamine: { thickness: '18mm', sheets: 1, edgebandingMeters: 10, cutServiceCount: 1, wastePercent: 8 },
      wood: { rows: [], finishingCost: 0 },
      hardwareItems: [
        { name: 'Correderas telescópicas 350 mm (par)', qty: 2, unitPrice: 24 },
        { name: 'Colgadores de pared + tornillería', qty: 1, unitPrice: 18 },
      ],
      laborCost: 130,
      deliveryCost: 45,
      marginPercent: 40,
    },
  },
  {
    id: 'bp-ropero-4-puertas',
    name: 'Ropero Modular 4 Puertas',
    category: 'Almacenamiento',
    material: 'Melamina',
    difficulty: 'Avanzado',
    isNewThisMonth: false,
    image: '/images/planos/ropero-4-puertas.webp',
    diagramType: 'wardrobe',
    dimensions: { widthCm: 180, heightCm: 215, depthCm: 58 },
    estimatedHours: 22,
    summary:
      'Clóset de gran capacidad en melamina Blanco Mate y laterales Roble Natural, con doble barra de colgado, maletero superior y 4 repisas regulables.',
    cutList: [
      { code: 'A', part: 'Laterales exteriores', qty: 2, lengthMm: 2150, widthMm: 580, thicknessMm: 18, edge: { L1: '2mm', L2: '0.4mm', A1: '0.4mm', A2: '-' } },
      { code: 'B', part: 'Divisor central vertical', qty: 1, lengthMm: 2034, widthMm: 560, thicknessMm: 18, edge: { L1: '0.4mm', L2: '-', A1: '-', A2: '-' } },
      { code: 'C', part: 'Techo y base estructural', qty: 2, lengthMm: 1764, widthMm: 580, thicknessMm: 18, edge: { L1: '2mm', L2: '-', A1: '-', A2: '-' } },
      { code: 'D', part: 'Puertas batientes frontales', qty: 4, lengthMm: 2046, widthMm: 446, thicknessMm: 18, edge: { L1: '2mm', L2: '2mm', A1: '2mm', A2: '2mm' } },
      { code: 'E', part: 'Repisas internas y maletero', qty: 6, lengthMm: 873, widthMm: 520, thicknessMm: 18, edge: { L1: '0.4mm', L2: '-', A1: '-', A2: '-' } },
      { code: 'F', part: 'Zócalo frontal y posterior', qty: 2, lengthMm: 1764, widthMm: 80, thicknessMm: 18, edge: { L1: '0.4mm', L2: '-', A1: '-', A2: '-' } },
    ],
    hardware: [
      { name: 'Bisagras cazoleta 35 mm cierre suave', qty: 16, unit: 'unid.' },
      { name: 'Tiradores metálicos perfil negro 600 mm', qty: 4, unit: 'unid.' },
      { name: 'Tubo colgador ovalado cromado + soportes', qty: 2, unit: 'kits' },
      { name: 'Soportes metálicos para repisa (pines)', qty: 16, unit: 'unid.' },
      { name: 'Tornillos Spax 4 x 50 mm + tapatornillos', qty: 64, unit: 'unid.' },
    ],
    assemblySteps: [
      {
        step: 1,
        title: 'Armar zócalo y base inferior',
        detail: 'Unir los Zócalos (Pieza F) a la cara inferior de la Base estructural (Pieza C) dejando un retranqueo frontal de 30 mm para comodidad de pies.',
      },
      {
        step: 2,
        title: 'Levantar laterales y división central',
        detail: 'Fijar Laterales exteriores (Pieza A) y Divisor central (Pieza B) a la Base y Techo (Pieza C) usando tornillos Spax 4 x 50 mm cada 350 mm. Escuadrar y clavar el fondo MDF trasero.',
      },
      {
        step: 3,
        title: 'Distribuir interior (maletero, repisas y barras)',
        detail: 'Fijar las Repisas del maletero (Pieza E) a 380 mm del techo. Colocar pines para las 4 repisas del cuerpo derecho e instalar las barras colgadoras en el lado izquierdo.',
      },
      {
        step: 4,
        title: 'Montar y regular las 4 puertas',
        detail: 'Perforar cazoletas de 35 mm (4 bisagras por puerta) en Pieza D, montar sobre Laterales y Divisor central, instalar tiradores negros y regular holguras a 2.5 mm.',
      },
    ],
    quotePreset: {
      mode: 'Melamina',
      melamine: { thickness: '18mm', sheets: 5, edgebandingMeters: 48, cutServiceCount: 5, wastePercent: 12 },
      wood: { rows: [], finishingCost: 0 },
      hardwareItems: [
        { name: 'Bisagras cierre suave 35 mm', qty: 16, unitPrice: 9.5 },
        { name: 'Tiradores perfil negro 600 mm', qty: 4, unitPrice: 28 },
        { name: 'Kits tubo colgador ovalado', qty: 2, unitPrice: 22 },
      ],
      laborCost: 620,
      deliveryCost: 160,
      marginPercent: 35,
    },
  },
  {
    id: 'bp-comoda-6-cajones',
    name: 'Cómoda Nórdica 6 Cajones',
    category: 'Almacenamiento',
    material: 'Melamina',
    difficulty: 'Intermedio',
    isNewThisMonth: true,
    image: '/images/planos/comoda-6-cajones.webp',
    diagramType: 'dresser',
    dimensions: { widthCm: 135, heightCm: 82, depthCm: 45 },
    estimatedHours: 13,
    summary:
      'Cómoda amplia de 6 cajones simétricos (2 columnas × 3 filas) en melamina Roble Miel con frentes Blanco Mate y zócalo retranqueado.',
    cutList: [
      { code: 'A', part: 'Tapa superior e inferior', qty: 2, lengthMm: 1350, widthMm: 450, thicknessMm: 18, edge: { L1: '2mm', L2: '0.4mm', A1: '2mm', A2: '2mm' } },
      { code: 'B', part: 'Laterales y divisor central', qty: 3, lengthMm: 714, widthMm: 446, thicknessMm: 18, edge: { L1: '2mm', L2: '-', A1: '-', A2: '-' } },
      { code: 'C', part: 'Frentes de cajón', qty: 6, lengthMm: 650, widthMm: 228, thicknessMm: 18, edge: { L1: '2mm', L2: '2mm', A1: '2mm', A2: '2mm' } },
      { code: 'D', part: 'Laterales de cajón', qty: 12, lengthMm: 400, widthMm: 160, thicknessMm: 15, edge: { L1: '0.4mm', L2: '-', A1: '-', A2: '-' } },
      { code: 'E', part: 'Contrafrentes y traseras cajón', qty: 12, lengthMm: 598, widthMm: 160, thicknessMm: 15, edge: { L1: '0.4mm', L2: '-', A1: '-', A2: '-' } },
      { code: 'F', part: 'Zócalo base perimetral', qty: 4, lengthMm: 1290, widthMm: 70, thicknessMm: 18, edge: { L1: '0.4mm', L2: '-', A1: '-', A2: '-' } },
    ],
    hardware: [
      { name: 'Correderas telescópicas 400 mm heavy-duty', qty: 6, unit: 'pares' },
      { name: 'Tornillos Spax 4 x 50 mm (estructura)', qty: 36, unit: 'unid.' },
      { name: 'Tornillos Spax 3.5 x 30 mm (cajones)', qty: 60, unit: 'unid.' },
      { name: 'Tornillos Spax 3.5 x 16 mm (correderas)', qty: 72, unit: 'unid.' },
      { name: 'Deslizadores de PVC para zócalo', qty: 6, unit: 'unid.' },
    ],
    assemblySteps: [
      {
        step: 1,
        title: 'Armar casco y división central',
        detail: 'Unir Laterales y Divisor central (Pieza B) a la Tapa superior e inferior (Pieza A) usando tornillos Spax 4 x 50 mm, asegurando simetría exacta entre ambas columnas.',
      },
      {
        step: 2,
        title: 'Fijar zócalo y escuadrar trasera',
        detail: 'Ensamblar el Zócalo perimetral (Pieza F) bajo la base con retranqueo de 25 mm. Medir diagonales y fijar el fondo MDF trasero para rigidizar el mueble.',
      },
      {
        step: 3,
        title: 'Instalar los 6 pares de correderas',
        detail: 'Fijar los rieles telescópicos de 400 mm sobre Pieza B en tres niveles exactos (120 mm, 355 mm y 590 mm desde la base interior).',
      },
      {
        step: 4,
        title: 'Armar cajas y alinear los 6 frentes',
        detail: 'Ensamblar los 6 cajones con Piezas D y E, instalarlos en sus rieles y atornillar los Frentes (Pieza C) desde el interior manteniendo separaciones uniformes de 3 mm.',
      },
    ],
    quotePreset: {
      mode: 'Melamina',
      melamine: { thickness: '18mm', sheets: 3, edgebandingMeters: 34, cutServiceCount: 3, wastePercent: 10 },
      wood: { rows: [], finishingCost: 0 },
      hardwareItems: [
        { name: 'Correderas telescópicas 400 mm (par)', qty: 6, unitPrice: 28 },
        { name: 'Tornillería Spax + deslizadores', qty: 1, unitPrice: 32 },
      ],
      laborCost: 390,
      deliveryCost: 100,
      marginPercent: 38,
    },
  },
  {
    id: 'bp-mesa-comedor-madera',
    name: 'Mesa de Comedor Roble Macizo',
    category: 'Mesas y Escritorios',
    material: 'Madera',
    difficulty: 'Intermedio',
    isNewThisMonth: false,
    image: '/images/planos/mesa-comedor-madera.webp',
    diagramType: 'dining_table',
    dimensions: { widthCm: 180, heightCm: 76, depthCm: 95 },
    estimatedHours: 18,
    summary:
      'Mesa de comedor para 6 personas en madera sólida de roble con tablero alistonado de canto biselado a 45° y patas cónicas con ensamble caja y espiga.',
    cutList: [
      { code: 'A', part: 'Tablas para tablero alistonado', qty: 7, lengthMm: 1800, widthMm: 136, thicknessMm: 35, edge: { L1: '-', L2: '-', A1: '-', A2: '-' } },
      { code: 'B', part: 'Faldones largos (travesaños)', qty: 2, lengthMm: 1480, widthMm: 85, thicknessMm: 28, edge: { L1: '-', L2: '-', A1: '-', A2: '-' } },
      { code: 'C', part: 'Faldones cortos (cabezales)', qty: 2, lengthMm: 690, widthMm: 85, thicknessMm: 28, edge: { L1: '-', L2: '-', A1: '-', A2: '-' } },
      { code: 'D', part: 'Patas cónicas inclinadas 8°', qty: 4, lengthMm: 735, widthMm: 75, thicknessMm: 75, edge: { L1: '-', L2: '-', A1: '-', A2: '-' } },
      { code: 'E', part: 'Refuerzos esquineros a 45°', qty: 4, lengthMm: 160, widthMm: 70, thicknessMm: 30, edge: { L1: '-', L2: '-', A1: '-', A2: '-' } },
    ],
    hardware: [
      { name: 'Botones de madera / clips figura 8 (dilatación)', qty: 10, unit: 'unid.' },
      { name: 'Pernos tirafondo M8 x 90 mm + arandelas', qty: 8, unit: 'unid.' },
      { name: 'Cola carpintera PVA D3 resistente a humedad', qty: 1, unit: 'litro' },
      { name: 'Laca poliuretano mate bicomponente + sellador', qty: 1, unit: 'kit' },
    ],
    assemblySteps: [
      {
        step: 1,
        title: 'Encolar y cepillar el tablero',
        detail: 'Alinear las 7 Tablas (Pieza A) alternando vetas, prensar con cola PVA D3 durante 12 h, cepillar a 32 mm finales y fresar el bisel perimetral inferior a 45°.',
      },
      {
        step: 2,
        title: 'Mecanizar caja y espiga en patas y faldones',
        detail: 'Trazar escopleaduras en las 4 Patas (Pieza D) y espigas en Faldones largos (Pieza B) y cortos (Pieza C). Hacer prueba en seco verificando inclinación de 8°.',
      },
      {
        step: 3,
        title: 'Encolar estructura inferior',
        detail: 'Prensar el marco de Piezas B, C y D con cola blanca y reforzar cada esquina con los bloques a 45° (Pieza E) y pernos tirafondo M8 x 90 mm.',
      },
      {
        step: 4,
        title: 'Fijar cubierta y aplicar acabado',
        detail: 'Sujetar el Tablero (Pieza A) al bastidor usando clips figura 8 (permitiendo movimiento natural de la madera). Lijar progresivo #120→#220 y aplicar sellador + 2 manos de laca mate.',
      },
    ],
    quotePreset: {
      mode: 'Madera',
      melamine: { thickness: '18mm', sheets: 0, edgebandingMeters: 0, cutServiceCount: 0, wastePercent: 10 },
      wood: {
        rows: [
          { id: 'w-mesa-1', description: 'Tablero roble 1.5" x 6" x 6\'', thicknessIn: 1.5, widthIn: 6, lengthFt: 6, qty: 7 },
          { id: 'w-mesa-2', description: 'Faldones roble 1.25" x 4" x 6\'', thicknessIn: 1.25, widthIn: 4, lengthFt: 6, qty: 3 },
          { id: 'w-mesa-3', description: 'Patas roble 3" x 3" x 3\'', thicknessIn: 3, widthIn: 3, lengthFt: 3, qty: 4 },
        ],
        finishingCost: 185,
      },
      hardwareItems: [
        { name: 'Clips figura 8 + pernos M8', qty: 1, unitPrice: 38 },
      ],
      laborCost: 580,
      deliveryCost: 140,
      marginPercent: 38,
    },
  },
  {
    id: 'bp-escritorio-en-l',
    name: 'Escritorio Home Office en L',
    category: 'Mesas y Escritorios',
    material: 'Mixto',
    difficulty: 'Intermedio',
    isNewThisMonth: false,
    image: '/images/planos/escritorio-en-l.webp',
    diagramType: 'l_desk',
    dimensions: { widthCm: 160, heightCm: 75, depthCm: 135 },
    estimatedHours: 12,
    summary:
      'Estación de trabajo ergonómica en L con cubierta de melamina Roble 18 mm, cajonera lateral de 3 gavetas y caballete estructural en madera sólida.',
    cutList: [
      { code: 'A', part: 'Cubierta principal escritorio', qty: 1, lengthMm: 1600, widthMm: 650, thicknessMm: 18, edge: { L1: '2mm', L2: '2mm', A1: '2mm', A2: '2mm' } },
      { code: 'B', part: 'Cubierta retorno lateral L', qty: 1, lengthMm: 700, widthMm: 500, thicknessMm: 18, edge: { L1: '2mm', L2: '2mm', A1: '2mm', A2: '2mm' } },
      { code: 'C', part: 'Costados cajonera lateral', qty: 2, lengthMm: 710, widthMm: 480, thicknessMm: 18, edge: { L1: '2mm', L2: '0.4mm', A1: '-', A2: '-' } },
      { code: 'D', part: 'Frentes de 3 cajones', qty: 3, lengthMm: 416, widthMm: 215, thicknessMm: 18, edge: { L1: '2mm', L2: '2mm', A1: '2mm', A2: '2mm' } },
      { code: 'E', part: 'Marco pata derecha madera sólida', qty: 2, lengthMm: 730, widthMm: 60, thicknessMm: 40, edge: { L1: '-', L2: '-', A1: '-', A2: '-' } },
      { code: 'F', part: 'Faldón pasacables posterior', qty: 1, lengthMm: 1120, widthMm: 240, thicknessMm: 18, edge: { L1: '0.4mm', L2: '0.4mm', A1: '-', A2: '-' } },
    ],
    hardware: [
      { name: 'Correderas telescópicas 450 mm', qty: 3, unit: 'pares' },
      { name: 'Pasacables circulares negros Ø 60 mm', qty: 2, unit: 'unid.' },
      { name: 'Platinas de unión para cubiertas en L', qty: 3, unit: 'unid.' },
      { name: 'Niveladores roscados M8 para base', qty: 6, unit: 'unid.' },
      { name: 'Tornillos Spax 4 x 50 mm + 3.5 x 16 mm', qty: 48, unit: 'unid.' },
    ],
    assemblySteps: [
      {
        step: 1,
        title: 'Armar módulo de cajonera',
        detail: 'Unir Costados de cajonera (Pieza C) con base, travesaños superiores e instalar los 3 pares de correderas telescópicas de 450 mm antes de montar los cajones y Frentes (Pieza D).',
      },
      {
        step: 2,
        title: 'Ensamblar pata marco de madera sólida',
        detail: 'Unir los parantes de Marco pata derecha (Pieza E) con sus travesaños superior e inferior usando tarugos de 10 mm y cola carpintera. Colocar niveladores M8.',
      },
      {
        step: 3,
        title: 'Unir cubiertas en L y faldón',
        detail: 'Acoplar Cubierta principal (Pieza A) con Retorno lateral (Pieza B) usando las 3 platinas metálicas de unión por debajo y atornillar el Faldón posterior (Pieza F).',
      },
      {
        step: 4,
        title: 'Fijar cubierta a soportes y pasacables',
        detail: 'Asegurar el conjunto de cubiertas sobre la cajonera y el marco de madera (Pieza E). Perforar con sierra copa de 60 mm para insertar los 2 pasacables.',
      },
    ],
    quotePreset: {
      mode: 'Mixto',
      melamine: { thickness: '18mm', sheets: 2, edgebandingMeters: 22, cutServiceCount: 2, wastePercent: 10 },
      wood: {
        rows: [
          { id: 'w-esc-1', description: 'Estructura pata lateral madera 2" x 3" x 6\'', thicknessIn: 2, widthIn: 3, lengthFt: 6, qty: 2 },
        ],
        finishingCost: 65,
      },
      hardwareItems: [
        { name: 'Correderas telescópicas 450 mm (par)', qty: 3, unitPrice: 30 },
        { name: 'Pasacables + platinas + niveladores', qty: 1, unitPrice: 34 },
      ],
      laborCost: 340,
      deliveryCost: 95,
      marginPercent: 38,
    },
  },
  {
    id: 'bp-banca-comedor-madera',
    name: 'Banca de Comedor Madera Maciza',
    category: 'Asientos',
    material: 'Madera',
    difficulty: 'Básico',
    isNewThisMonth: false,
    image: '/images/planos/banca-comedor-madera.webp',
    diagramType: 'bench',
    dimensions: { widthCm: 150, heightCm: 45, depthCm: 38 },
    estimatedHours: 8,
    summary:
      'Banca robusta de 3 plazas en roble macizo con asiento biselado de 35 mm, patas inclinadas a 10° y chambrana central con espiga pasante.',
    cutList: [
      { code: 'A', part: 'Asiento macizo alistonado', qty: 1, lengthMm: 1500, widthMm: 380, thicknessMm: 35, edge: { L1: '-', L2: '-', A1: '-', A2: '-' } },
      { code: 'B', part: 'Patas cónicas inclinadas', qty: 4, lengthMm: 430, widthMm: 65, thicknessMm: 45, edge: { L1: '-', L2: '-', A1: '-', A2: '-' } },
      { code: 'C', part: 'Travesaños laterales de patas', qty: 2, lengthMm: 300, widthMm: 60, thicknessMm: 30, edge: { L1: '-', L2: '-', A1: '-', A2: '-' } },
      { code: 'D', part: 'Chambrana central longitudinal', qty: 1, lengthMm: 1260, widthMm: 60, thicknessMm: 30, edge: { L1: '-', L2: '-', A1: '-', A2: '-' } },
      { code: 'E', part: 'Faldones superiores bajo asiento', qty: 2, lengthMm: 1220, widthMm: 55, thicknessMm: 25, edge: { L1: '-', L2: '-', A1: '-', A2: '-' } },
    ],
    hardware: [
      { name: 'Tarugos acanalados de madera 10 x 50 mm', qty: 16, unit: 'unid.' },
      { name: 'Clips metálicos de fijación de asiento', qty: 6, unit: 'unid.' },
      { name: 'Cola blanca carpintera PVA D3', qty: 0.5, unit: 'litro' },
      { name: 'Sellador + laca poliuretano satinada', qty: 1, unit: 'kit' },
    ],
    assemblySteps: [
      {
        step: 1,
        title: 'Preparar asiento biselado',
        detail: 'Encolar 3 listones de roble hasta lograr 380 mm de ancho (Pieza A), cepillar a 35 mm y biselar el canto perimetral a 45°.',
      },
      {
        step: 2,
        title: 'Armar ambos caballetes de patas',
        detail: 'Unir pares de Patas cónicas (Pieza B) con su Travesaño lateral (Pieza C) mediante caja y espiga encolada, manteniendo ángulo de 10°.',
      },
      {
        step: 3,
        title: 'Integrar chambrana y faldones',
        detail: 'Conectar ambos caballetes con la Chambrana central (Pieza D) y los Faldones superiores (Pieza E). Prensar con sargentos largos verificando apoyo plano.',
      },
      {
        step: 4,
        title: 'Fijar asiento y laquear',
        detail: 'Atornillar el Asiento (Pieza A) sobre la base con los 6 clips metálicos. Lijar hasta grano #220 y aplicar acabado satinado resistente a rayones.',
      },
    ],
    quotePreset: {
      mode: 'Madera',
      melamine: { thickness: '18mm', sheets: 0, edgebandingMeters: 0, cutServiceCount: 0, wastePercent: 10 },
      wood: {
        rows: [
          { id: 'w-banca-1', description: 'Asiento roble 1.5" x 5" x 5\'', thicknessIn: 1.5, widthIn: 5, lengthFt: 5, qty: 3 },
          { id: 'w-banca-2', description: 'Patas y chambrana roble 2" x 3" x 6\'', thicknessIn: 2, widthIn: 3, lengthFt: 6, qty: 2 },
        ],
        finishingCost: 80,
      },
      hardwareItems: [
        { name: 'Clips metálicos + tarugos madera', qty: 1, unitPrice: 20 },
      ],
      laborCost: 220,
      deliveryCost: 65,
      marginPercent: 40,
    },
  },
  {
    id: 'bp-mueble-bajo-cocina',
    name: 'Mueble Bajo de Cocina 3 Módulos',
    category: 'Cocina y Baño',
    material: 'Melamina',
    difficulty: 'Avanzado',
    isNewThisMonth: false,
    image: '/images/planos/mueble-bajo-cocina.webp',
    diagramType: 'kitchen_base',
    dimensions: { widthCm: 180, heightCm: 88, depthCm: 60 },
    estimatedHours: 18,
    summary:
      'Mueble bajo modular en melamina RH (hidrófuga) 18 mm con 2 puertas laterales, cajonera central de 3 gavetas profundas y zócalo impermeable.',
    cutList: [
      { code: 'A', part: 'Laterales y divisores de módulos', qty: 4, lengthMm: 740, widthMm: 560, thicknessMm: 18, edge: { L1: '2mm', L2: '-', A1: '-', A2: '-' } },
      { code: 'B', part: 'Base inferior completa RH', qty: 1, lengthMm: 1764, widthMm: 560, thicknessMm: 18, edge: { L1: '2mm', L2: '-', A1: '-', A2: '-' } },
      { code: 'C', part: 'Amarras superiores (frontal/trasera)', qty: 6, lengthMm: 576, widthMm: 100, thicknessMm: 18, edge: { L1: '0.4mm', L2: '-', A1: '-', A2: '-' } },
      { code: 'D', part: 'Puertas batientes laterales', qty: 2, lengthMm: 734, widthMm: 594, thicknessMm: 18, edge: { L1: '2mm', L2: '2mm', A1: '2mm', A2: '2mm' } },
      { code: 'E', part: 'Frentes cajonera central (1+2 ollas)', qty: 3, lengthMm: 594, widthMm: 242, thicknessMm: 18, edge: { L1: '2mm', L2: '2mm', A1: '2mm', A2: '2mm' } },
      { code: 'F', part: 'Repisas internas regulables', qty: 2, lengthMm: 574, widthMm: 500, thicknessMm: 18, edge: { L1: '2mm', L2: '-', A1: '-', A2: '-' } },
    ],
    hardware: [
      { name: 'Correderas telescópicas extracción total 500 mm', qty: 3, unit: 'pares' },
      { name: 'Bisagras cazoleta 35 mm cierre suave acero inox', qty: 4, unit: 'unid.' },
      { name: 'Patas niveladoras plásticas de cocina 100 mm', qty: 8, unit: 'unid.' },
      { name: 'Tiradores barra negro mate 224 mm', qty: 5, unit: 'unid.' },
      { name: 'Clips de zócalo + tornillos Spax 4 x 50 mm', qty: 1, unit: 'kit' },
    ],
    assemblySteps: [
      {
        step: 1,
        title: 'Armar casco de los 3 cuerpos',
        detail: 'Fijar Laterales y Divisores (Pieza A) a la Base RH (Pieza B) y cerrar superiormente con las Amarras (Pieza C) usando tornillos Spax 4 x 50 mm.',
      },
      {
        step: 2,
        title: 'Instalar patas niveladoras y zócalo',
        detail: 'Atornillar las 8 Patas niveladoras bajo la Base (Pieza B) a 55 mm del frente para alojar el zócalo desmontable con clips.',
      },
      {
        step: 3,
        title: 'Montar cajonera central de 3 gavetas',
        detail: 'Instalar las 3 correderas de 500 mm en el módulo central, armar las cajas de cajón y alinear los Frentes (Pieza E) con separación de 3 mm.',
      },
      {
        step: 4,
        title: 'Colocar puertas laterales, repisas y tiradores',
        detail: 'Insertar Repisas regulables (Pieza F), montar Puertas (Pieza D) con bisagras cierre suave, instalar los 5 tiradores negros y nivelar listo para recibir tablero de cuarzo/granito.',
      },
    ],
    quotePreset: {
      mode: 'Melamina',
      melamine: { thickness: '18mm', sheets: 3, edgebandingMeters: 36, cutServiceCount: 3, wastePercent: 12 },
      wood: { rows: [], finishingCost: 0 },
      hardwareItems: [
        { name: 'Correderas telescópicas 500 mm (par)', qty: 3, unitPrice: 36 },
        { name: 'Bisagras cierre suave inox', qty: 4, unitPrice: 12 },
        { name: 'Patas niveladoras cocina (x8) + tiradores (x5)', qty: 1, unitPrice: 98 },
      ],
      laborCost: 520,
      deliveryCost: 130,
      marginPercent: 35,
    },
  },
  {
    id: 'bp-vanitorio-bano',
    name: 'Vanitorio de Baño Suspendido',
    category: 'Cocina y Baño',
    material: 'Melamina',
    difficulty: 'Intermedio',
    isNewThisMonth: true,
    image: '/images/planos/vanitorio-bano.webp',
    diagramType: 'vanity',
    dimensions: { widthCm: 90, heightCm: 52, depthCm: 46 },
    estimatedHours: 9,
    summary:
      'Mueble suspendido para baño en melamina RH Roble Miel 18 mm con 2 cajones amplios (cajón superior con calado en U para sifón de desagüe).',
    cutList: [
      { code: 'A', part: 'Costados laterales RH', qty: 2, lengthMm: 520, widthMm: 460, thicknessMm: 18, edge: { L1: '2mm', L2: '2mm', A1: '2mm', A2: '2mm' } },
      { code: 'B', part: 'Base inferior y amarra superior RH', qty: 2, lengthMm: 864, widthMm: 455, thicknessMm: 18, edge: { L1: '2mm', L2: '0.4mm', A1: '-', A2: '-' } },
      { code: 'C', part: 'Frentes de cajón con uñero', qty: 2, lengthMm: 894, widthMm: 254, thicknessMm: 18, edge: { L1: '2mm', L2: '2mm', A1: '2mm', A2: '2mm' } },
      { code: 'D', part: 'Laterales de cajón RH', qty: 4, lengthMm: 400, widthMm: 165, thicknessMm: 15, edge: { L1: '0.4mm', L2: '-', A1: '-', A2: '-' } },
      { code: 'E', part: 'Cajón en U (corte para sifón)', qty: 2, lengthMm: 180, widthMm: 165, thicknessMm: 15, edge: { L1: '0.4mm', L2: '0.4mm', A1: '-', A2: '-' } },
      { code: 'F', part: 'Listón de anclaje mural RH', qty: 1, lengthMm: 864, widthMm: 120, thicknessMm: 18, edge: { L1: '0.4mm', L2: '-', A1: '-', A2: '-' } },
    ],
    hardware: [
      { name: 'Correderas telescópicas cierre suave 400 mm', qty: 2, unit: 'pares' },
      { name: 'Soportes colgadores de alta carga (120 kg/par)', qty: 1, unit: 'par' },
      { name: 'Silicona neutra antihongos (sellado de bordes)', qty: 1, unit: 'tubo' },
      { name: 'Tarugos 10 mm + tirafondos inoxidables', qty: 4, unit: 'unid.' },
    ],
    assemblySteps: [
      {
        step: 1,
        title: 'Ensamblar casco hidrófugo (RH)',
        detail: 'Unir Costados laterales (Pieza A) con Base inferior y Amarra superior (Pieza B) más Listón de anclaje mural (Pieza F). Sellar uniones ocultas con silicona neutra.',
      },
      {
        step: 2,
        title: 'Armar cajón superior con calado para sifón',
        detail: 'Construir el cajón superior integrando el Cajón en U (Pieza E) de 160 × 200 mm centrado atrás para dar paso libre al desagüe del lavatorio.',
      },
      {
        step: 3,
        title: 'Instalar correderas y cajón inferior',
        detail: 'Montar las correderas cierre suave de 400 mm sobre Pieza A, ensamblar el cajón inferior completo y fijar ambos Frentes (Pieza C) con luz de 3 mm.',
      },
      {
        step: 4,
        title: 'Anclar a muro y sellar lavatorio',
        detail: 'Nivelar los colgadores de alta carga a 82 cm del piso acabado, colgar el mueble con tirafondos inoxidables y sellar el perímetro de la poza cerámica con silicona antihongos.',
      },
    ],
    quotePreset: {
      mode: 'Melamina',
      melamine: { thickness: '18mm', sheets: 2, edgebandingMeters: 18, cutServiceCount: 2, wastePercent: 10 },
      wood: { rows: [], finishingCost: 0 },
      hardwareItems: [
        { name: 'Correderas cierre suave 400 mm (par)', qty: 2, unitPrice: 42 },
        { name: 'Colgadores alta carga + silicona antihongos', qty: 1, unitPrice: 46 },
      ],
      laborCost: 290,
      deliveryCost: 85,
      marginPercent: 40,
    },
  },
  {
    id: 'bp-cama-montessori-casita',
    name: 'Cama Montessori Casita',
    category: 'Infantil',
    material: 'Madera',
    difficulty: 'Básico',
    isNewThisMonth: false,
    image: '/images/planos/cama-montessori-casita.webp',
    diagramType: 'montessori_bed',
    dimensions: { widthCm: 100, heightCm: 155, depthCm: 198 },
    estimatedHours: 10,
    summary:
      'Cama infantil al ras del piso en pino radiata cepillado y lijado con cantos redondeados, estructura real de 4 parantes verticales, barandas de seguridad y techo casita.',
    cutList: [
      { code: 'A', part: '4 Parantes verticales esquineros', qty: 4, lengthMm: 1050, widthMm: 50, thicknessMm: 50, edge: { L1: '-', L2: '-', A1: '-', A2: '-' } },
      { code: 'B', part: 'Largueros base de colchón', qty: 2, lengthMm: 1900, widthMm: 90, thicknessMm: 30, edge: { L1: '-', L2: '-', A1: '-', A2: '-' } },
      { code: 'C', part: 'Cabezales base y cumbrera techo', qty: 5, lengthMm: 920, widthMm: 50, thicknessMm: 45, edge: { L1: '-', L2: '-', A1: '-', A2: '-' } },
      { code: 'D', part: 'Viguitas inclinadas de techo (45°)', qty: 4, lengthMm: 710, widthMm: 50, thicknessMm: 45, edge: { L1: '-', L2: '-', A1: '-', A2: '-' } },
      { code: 'E', part: 'Barandas horizontales de seguridad', qty: 8, lengthMm: 1900, widthMm: 65, thicknessMm: 22, edge: { L1: '-', L2: '-', A1: '-', A2: '-' } },
      { code: 'F', part: 'Listones del somier a ras de piso', qty: 12, lengthMm: 920, widthMm: 70, thicknessMm: 20, edge: { L1: '-', L2: '-', A1: '-', A2: '-' } },
    ],
    hardware: [
      { name: 'Pernos Allen cabeza plana M6 x 70 mm + tuerca barril', qty: 24, unit: 'unid.' },
      { name: 'Tornillos Spax 4 x 50 mm (avellanados)', qty: 36, unit: 'unid.' },
      { name: 'Cola blanca atóxica para madera', qty: 0.5, unit: 'litro' },
      { name: 'Laca al agua ecológica certificada infantil', qty: 1, unit: 'litro' },
    ],
    assemblySteps: [
      {
        step: 1,
        title: 'Redondear cantos y armar los 2 pórticos casita',
        detail: 'Fresar radio R4 en todas las piezas para seguridad infantil. Unir pares de Parantes (Pieza A) con Cabezal y Viguitas a 45° (Piezas C y D) usando pernos Allen M6 x 70 mm.',
      },
      {
        step: 2,
        title: 'Conectar ambos pórticos con base y cumbrera',
        detail: 'Unir los pórticos delantero y trasero mediante los Largueros base (Pieza B) y la Cumbrera superior (Pieza C) verificando que los 4 parantes apoyen al ras del piso sin patas extra.',
      },
      {
        step: 3,
        title: 'Instalar barandas de seguridad',
        detail: 'Atornillar las Barandas (Pieza E) en cabecera, respaldo y lateral frontal dejando una abertura de acceso libre de 65 cm para autonomía del niño.',
      },
      {
        step: 4,
        title: 'Colocar somier y acabado atóxico',
        detail: 'Fijar los 12 Listones de somier (Pieza F) sobre el riel interno a 25 mm del piso. Lijar suave con grano #220 y aplicar 2 capas de laca ecológica al agua sin olor.',
      },
    ],
    quotePreset: {
      mode: 'Madera',
      melamine: { thickness: '18mm', sheets: 0, edgebandingMeters: 0, cutServiceCount: 0, wastePercent: 10 },
      wood: {
        rows: [
          { id: 'w-mont-1', description: 'Parantes y techo pino 2" x 2" x 8\'', thicknessIn: 2, widthIn: 2, lengthFt: 8, qty: 6 },
          { id: 'w-mont-2', description: 'Barandas y somier pino 1" x 3" x 8\'', thicknessIn: 1, widthIn: 3, lengthFt: 8, qty: 8 },
        ],
        finishingCost: 90,
      },
      hardwareItems: [
        { name: 'Pernos Allen M6 + tuercas barril (x24)', qty: 1, unitPrice: 34 },
        { name: 'Tornillos Spax avellanados', qty: 1, unitPrice: 16 },
      ],
      laborCost: 260,
      deliveryCost: 80,
      marginPercent: 40,
    },
  },
];

// Verificación en tiempo de carga: cero imágenes duplicadas
if (
  new Set(BLUEPRINTS_CATALOG.map((p) => p.image)).size !==
  BLUEPRINTS_CATALOG.length
) {
  throw new Error('Error de integridad: existen imágenes duplicadas en el catálogo de planos.');
}
