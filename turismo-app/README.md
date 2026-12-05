# Ruta Ecuador – Catálogo de Servicios Turísticos

Proyecto 1er Parcial · Desarrollo de Aplicaciones Web con Angular · Universidad de Guayaquil · **Grupo 4**

Aplicación Angular (standalone, signals, Angular Material) donde pequeñas empresas turísticas registran sus servicios
(excursiones, guías, transporte, alojamiento y actividades) y los viajeros exploran el catálogo, arman un
**presupuesto referencial**, hacen una **reserva** y dejan **reseñas y calificaciones**.

## Integrantes y componentes

| Integrante | Componente CRUD | Componente solo de visualización | Componentes reutilizables que utiliza |
|---|---|---|---|
| Avashley Nicole Villacis Marcillo | `empresa-crud` | – | `tabla-datos`, `ventana-dialogo`, `notificacion` |
| Anthony Steven Urrutia Bonilla | `servicio-crud` | `servicio-catalogo` | `tabla-datos`, `ventana-dialogo`, `notificacion`, `card-servicio`, `estrellas` |
| Francisco Enrique Marchan Leon | `reserva-crud` | `presupuesto` | `tabla-datos`, `ventana-dialogo`, `notificacion` |
| Xavier Andres Hidalgo Asencio | `resena-crud` | `resena-lista` | `tabla-datos`, `ventana-dialogo`, `notificacion`, `card-servicio`, `estrellas` |

## Componentes reutilizables (`src/app/components/shared`)

| Componente | Qué hace | Dónde se usa |
|---|---|---|
| `app-tabla-datos` | Tabla Material con búsqueda, ordenamiento, paginación y acciones ver/editar/eliminar, configurable por columnas | 4 CRUD |
| `notificacion` + `NotificacionesService` | Mensajes de éxito / error / advertencia / info (snackbar) | todos los CRUD, catálogo, presupuesto, reseñas |
| `ventana-dialogo` + `DialogosService` | Diálogo de confirmación (eliminar, vaciar) | 4 CRUD y presupuesto |
| `app-card-servicio` | Tarjeta de un servicio | catálogo y detalle de reseñas |
| `app-estrellas` | Calificación con estrellas | tarjetas, tabla y reseñas |

## Estructura

```
src/app/
├── models/        Empresa, Servicio, Reserva, Resena, catálogos
├── services/      CrudJsonBase + un servicio por entidad, presupuesto, validaciones, notificaciones, diálogos
├── components/
│   ├── shared/    tabla-datos, notificacion, ventana-dialogo, card-servicio, estrellas
│   ├── empresa-crud/  servicio-crud/  reserva-crud/  resena-crud/
│   └── servicio-catalogo/  presupuesto/  resena-lista/
├── app.routes.ts  (ruteo principal agrupado, carga diferida)
└── app.ts
public/json/       empresas.json, servicios.json, reservas.json, resenas.json
```

**Datos (JSON local):** cada servicio extiende `CrudJsonBase`, que lee `public/json/<entidad>.json` con `HttpClient` y
simula crear/actualizar/eliminar en memoria, guardando los cambios en `localStorage` (para restablecer los datos de
ejemplo, borra el almacenamiento del sitio en el navegador).

## Ejecución

```bash
npm install
npm start        # http://localhost:4200
npm test
```

## Publicación (puntaje adicional)

Como los datos viven en la carpeta `public/json`, basta con publicar el sitio estático (GitHub Pages o Netlify):

```bash
ng build --base-href /NOMBRE-DEL-REPOSITORIO/
# GitHub Pages: copiar dist/turismo-app/browser/index.html a 404.html para que funcionen las rutas al recargar
```

## Enlaces para el documento PDF

- Repositorio GitHub: _(pegar aquí)_
- Carpeta del proyecto (descarga): _(pegar aquí)_
- Video explicativo (máx. 8 min): _(pegar aquí)_
- URL pública: _(pegar aquí)_
