export interface Empresa {
  id?: number; // opcional: al crear una empresa nueva el id aún no existe
  nombre: string;
  ruc: string;
  tipo: string;
  ciudad: string;
  telefono: string;
  email: string;
  sitioWeb: string;
  fechaRegistro: string; // YYYY-MM-DD
  activa: boolean; // eliminación/desactivación lógica
}
