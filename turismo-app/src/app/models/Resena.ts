export interface Resena {
  id?: number;
  servicioId: number;
  autor: string;
  calificacion: number; // 1 a 5
  comentario: string;
  fecha: string; // YYYY-MM-DD
  recomienda: boolean;
}
