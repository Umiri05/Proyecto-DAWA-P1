import { Routes } from '@angular/router';

/** Ruteo principal: todas las rutas de la aplicación agrupadas en un solo archivo (carga diferida). */
export const routes: Routes = [
  // Sección pública: exploración y presupuesto
  {
    path: 'catalogo',
    title: 'Catálogo de servicios',
    loadComponent: () => import('./components/servicio-catalogo/servicio-catalogo').then((m) => m.ServicioCatalogo),
  },
  {
    path: 'presupuesto',
    title: 'Mi presupuesto',
    loadComponent: () => import('./components/presupuesto/presupuesto').then((m) => m.Presupuesto),
  },
  {
    path: 'resenas/servicio/:id',
    title: 'Reseñas del servicio',
    loadComponent: () => import('./components/resena-lista/resena-lista').then((m) => m.ResenaLista),
  },

  // Sección de gestión: un CRUD por integrante
  {
    path: 'empresas',
    title: 'Gestión de empresas',
    loadComponent: () => import('./components/empresa-crud/empresa-crud').then((m) => m.EmpresaCrud),
  },
  {
    path: 'servicios',
    title: 'Gestión de servicios',
    loadComponent: () => import('./components/servicio-crud/servicio-crud').then((m) => m.ServicioCrud),
  },
  {
    path: 'reservas',
    title: 'Gestión de reservas',
    loadComponent: () => import('./components/reserva-crud/reserva-crud').then((m) => m.ReservaCrud),
  },
  {
    path: 'resenas',
    title: 'Gestión de reseñas',
    loadComponent: () => import('./components/resena-crud/resena-crud').then((m) => m.ResenaCrud),
  },

  // Ruta por defecto y ruta comodín (cualquier URL inexistente)
  { path: '', redirectTo: 'catalogo', pathMatch: 'full' },
  { path: '**', redirectTo: 'catalogo' },
];
