import { getOffsetIsoDate } from '../utils/formatters.js';
import { generateId } from '../utils/ledger.js';

export const DEFAULT_WORKSHOP_PROFILE = {
  name: 'Carpintería & Melamina Andina',
  owner: 'Maestro Carpintero',
  phone: '+51 987 654 321',
  address: 'Av. Industrial 480, Parque Mueblero, Lima',
  currency: 'S/',
  logoDataUrl: '',
  logoUrl: '',
  basePrices: {
    melamineSheet18: 235,
    melamineSheet15: 195,
    edgebandingPerMeter: 3.5,
    cutServicePerSheet: 48,
    boardFootWood: 18,
    hingeUnit: 9.5,
    slidePair: 28,
    handleUnit: 14,
    finishingKit: 85,
  },
};

export const INITIAL_QUOTES = [
  {
    id: 'q-seed-1',
    code: 'COT-2612-104',
    clientName: 'Camila Mendoza',
    clientPhone: '+51 945 120 330',
    projectName: 'Ropero Modular 4 Puertas',
    mode: 'Melamina',
    currency: 'S/',
    totalCost: 2295,
    netProfit: 803.25,
    finalPrice: 3098.25,
    createdAt: getOffsetIsoDate(-6),
    deliveryDate: getOffsetIsoDate(5),
  },
  {
    id: 'q-seed-2',
    code: 'COT-2612-118',
    clientName: 'Estudio Arquitectónico Norte',
    clientPhone: '+51 991 340 210',
    projectName: 'Mesa de Comedor Roble Macizo',
    mode: 'Madera',
    currency: 'S/',
    totalCost: 1980,
    netProfit: 752.4,
    finalPrice: 2732.4,
    createdAt: getOffsetIsoDate(-3),
    deliveryDate: getOffsetIsoDate(2),
  },
  {
    id: 'q-seed-3',
    code: 'COT-2612-125',
    clientName: 'Diego Paredes',
    clientPhone: '+51 912 889 450',
    projectName: 'Escritorio Home Office en L',
    mode: 'Mixto',
    currency: 'S/',
    totalCost: 1210,
    netProfit: 459.8,
    finalPrice: 1669.8,
    createdAt: getOffsetIsoDate(-1),
    deliveryDate: getOffsetIsoDate(9),
  },
];

export const KANBAN_COLUMNS = [
  { id: 'Aprobado', label: 'Aprobado', accent: 'bg-sky-500', badge: 'bg-sky-50 text-sky-700 border-sky-200' },
  { id: 'En Producción', label: 'En Producción', accent: 'bg-amber-500', badge: 'bg-amber-50 text-amber-700 border-amber-200' },
  { id: 'Listo para Entrega', label: 'Listo para Entrega', accent: 'bg-indigo-500', badge: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  { id: 'Entregado', label: 'Entregado', accent: 'bg-emerald-500', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
];

export const INITIAL_PROJECTS = [
  {
    id: 'proj-1',
    quoteCode: 'COT-2612-104',
    title: 'Ropero Modular 4 Puertas',
    clientName: 'Camila Mendoza',
    clientPhone: '+51 945 120 330',
    materialMode: 'Melamina',
    status: 'En Producción',
    currency: 'S/',
    totalPrice: 3098.25,
    deliveryDate: getOffsetIsoDate(3),
    notes: 'Melamina Blanco Mate + laterales Roble Natural. Tiradores negros 600 mm.',
    payments: [
      { id: 'pay-1', amount: 1550, date: getOffsetIsoDate(-5), note: 'Adelanto inicial 50% (Transferencia)' },
    ],
  },
  {
    id: 'proj-2',
    quoteCode: 'COT-2612-118',
    title: 'Mesa de Comedor Roble Macizo',
    clientName: 'Estudio Arquitectónico Norte',
    clientPhone: '+51 991 340 210',
    materialMode: 'Madera',
    status: 'Listo para Entrega',
    currency: 'S/',
    totalPrice: 2732.4,
    deliveryDate: getOffsetIsoDate(1),
    notes: 'Acabado poliuretano mate. Verificar ingreso por ascensor de carga.',
    payments: [
      { id: 'pay-2', amount: 1365, date: getOffsetIsoDate(-8), note: 'Adelanto 50% aprobación' },
      { id: 'pay-3', amount: 500, date: getOffsetIsoDate(-2), note: 'Segundo abono antes de lacado' },
    ],
  },
  {
    id: 'proj-3',
    quoteCode: 'COT-2612-125',
    title: 'Escritorio Home Office en L',
    clientName: 'Diego Paredes',
    clientPhone: '+51 912 889 450',
    materialMode: 'Mixto',
    status: 'Aprobado',
    currency: 'S/',
    totalPrice: 1669.8,
    deliveryDate: getOffsetIsoDate(8),
    notes: '2 pasacables negros, cajonera al lado izquierdo.',
    payments: [
      { id: 'pay-4', amount: 835, date: getOffsetIsoDate(-1), note: 'Adelanto 50% Yape/Transferencia' },
    ],
  },
  {
    id: 'proj-4',
    quoteCode: 'COT-2611-092',
    title: 'Cama Montessori Casita',
    clientName: 'Valeria Soto',
    clientPhone: '+51 967 221 890',
    materialMode: 'Madera',
    status: 'Entregado',
    currency: 'S/',
    totalPrice: 1180,
    deliveryDate: getOffsetIsoDate(-4),
    notes: 'Pino cepillado con laca ecológica al agua. Entregada e instalada.',
    payments: [
      { id: 'pay-5', amount: 590, date: getOffsetIsoDate(-14), note: 'Adelanto 50%' },
      { id: 'pay-6', amount: 590, date: getOffsetIsoDate(-4), note: 'Cancelación contra entrega' },
    ],
  },
];

export function createEmptyQuoteDraft(workshop) {
  const prices = workshop?.basePrices || DEFAULT_WORKSHOP_PROFILE.basePrices;
  return {
    // Identidad estable de la cotización: guardar/convertir son idempotentes por este id.
    quoteId: generateId('quote'),
    code: '',
    clientName: '',
    clientPhone: '',
    projectName: '',
    dimensions: '',
    deliveryDate: getOffsetIsoDate(10),
    notes: '',
    currency: workshop?.currency || 'S/',
    mode: 'Melamina', // 'Melamina' | 'Madera' | 'Mixto'
    melamine: {
      thickness: '18mm',
      sheets: 2,
      pricePerSheet: prices.melamineSheet18,
      edgebandingMeters: 18,
      edgebandingPrice: prices.edgebandingPerMeter,
      cutServiceCount: 2,
      cutServicePrice: prices.cutServicePerSheet,
      wastePercent: 10,
    },
    wood: {
      pricePerBoardFoot: prices.boardFootWood,
      rows: [
        {
          id: 'wood-row-1',
          description: 'Tablas estructurales (roble / pino)',
          thicknessIn: 1.5,
          widthIn: 6,
          lengthFt: 8,
          qty: 4,
        },
      ],
      finishing: {
        lacquer: 45,
        sealer: 25,
        sandpaper: 12,
        glue: 18,
      },
    },
    hardwareItems: [
      { id: 'hw-1', name: 'Bisagras cazoleta 35 mm', qty: 6, unitPrice: prices.hingeUnit },
      { id: 'hw-2', name: 'Correderas telescópicas (par)', qty: 2, unitPrice: prices.slidePair },
    ],
    laborCost: 280,
    deliveryCost: 85,
    marginPercent: 35,
  };
}
