import { TipoServicio } from './Catalogos';

export interface Servicio {
  id?: number;
  nombre: string;
  tipo: TipoServicio;
  empresaId: number;
  ciudad: string;
  precio: number; // USD por persona
  capacidad: number;
  duracion: string;
  descripcion: string;
  imagen: string; // URL opcional
  disponible: boolean;
}

/** Servicio enriquecido con datos de otras entidades (empresa y reseñas). */
export interface ServicioDetalle extends Servicio {
  empresaNombre: string;
  promedio: number;
  totalResenas: number;
}
