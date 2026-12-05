/** Configuración de una columna de la tabla reutilizable (app-tabla-datos). */
export interface ColumnaTabla {
  campo: string;
  titulo: string;
  tipo?: 'texto' | 'moneda' | 'fecha' | 'booleano' | 'estrellas' | 'estado';
}
