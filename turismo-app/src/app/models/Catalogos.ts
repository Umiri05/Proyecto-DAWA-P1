// Listas de valores compartidas por formularios, filtros y tablas.
export const CIUDADES = [
  'Guayaquil', 'Quito', 'Cuenca', 'Baños', 'Galápagos',
  'Montañita', 'Mindo', 'Salinas', 'Riobamba', 'Manta',
];

export const TIPOS_EMPRESA = [
  'Agencia de viajes', 'Hotel / Hostal', 'Operador de transporte',
  'Guía independiente', 'Operador de actividades',
];

export const TIPOS_SERVICIO = [
  'Excursión', 'Guía turístico', 'Transporte', 'Alojamiento', 'Actividad recreativa',
] as const;
export type TipoServicio = (typeof TIPOS_SERVICIO)[number];

export const ICONO_TIPO: Record<string, string> = {
  'Excursión': 'hiking',
  'Guía turístico': 'tour',
  'Transporte': 'directions_bus',
  'Alojamiento': 'hotel',
  'Actividad recreativa': 'kayaking',
};

export const ESTADOS_RESERVA = ['Pendiente', 'Confirmada', 'Cancelada'] as const;
export type EstadoReserva = (typeof ESTADOS_RESERVA)[number];

export const CALIFICACIONES = [
  { valor: 5, texto: '5 - Excelente' },
  { valor: 4, texto: '4 - Muy bueno' },
  { valor: 3, texto: '3 - Aceptable' },
  { valor: 2, texto: '2 - Regular' },
  { valor: 1, texto: '1 - Malo' },
];

export const IVA = 0.15;
