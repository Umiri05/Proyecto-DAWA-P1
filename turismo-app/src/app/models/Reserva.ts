import { EstadoReserva } from './Catalogos';

export interface Reserva {
  id?: number;
  servicioId: number;
  cliente: string;
  email: string;
  telefono: string;
  fecha: string; // fecha del servicio YYYY-MM-DD
  personas: number;
  total: number;
  estado: EstadoReserva;
  notas: string;
  aceptaCondiciones: boolean;
}
