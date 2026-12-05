import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import { Observable, catchError, map, of, tap, throwError } from 'rxjs';

export interface Identificable {
  id?: number;
}

/**
 * Servicio base que simula una API REST sobre un archivo JSON local (public/json/<archivo>.json).
 *
 * - La primera lectura se hace con HttpClient desde el archivo JSON.
 * - Las operaciones crear / actualizar / eliminar modifican la copia en memoria y la guardan en
 *   localStorage, de modo que los cambios sobreviven a recargas del navegador (un archivo estático
 *   no puede ser escrito desde el frontend).
 * - Todos los métodos devuelven Observables y los errores llegan como `Error` con mensaje amigable.
 */
export abstract class CrudJsonBase<T extends Identificable> {
  protected readonly http = inject(HttpClient);
  /** Nombre del archivo JSON sin extensión. Ej: 'empresas' -> json/empresas.json */
  protected abstract readonly archivo: string;

  private datos: T[] | null = null;

  listar(): Observable<T[]> {
    if (this.datos) {
      return of([...this.datos]);
    }
    const guardado = this.leerAlmacenamiento();
    if (guardado) {
      this.datos = guardado;
      return of([...guardado]);
    }
    return this.http.get<T[]>(`json/${this.archivo}.json`).pipe(
      tap((lista) => (this.datos = lista)),
      map((lista) => [...lista]),
      catchError(() =>
        throwError(
          () => new Error(`No se pudieron cargar los datos (json/${this.archivo}.json). Intenta nuevamente.`),
        ),
      ),
    );
  }

  obtener(id: number): Observable<T> {
    return this.listar().pipe(
      map((lista) => {
        const item = lista.find((x) => x.id === id);
        if (!item) {
          throw new Error('El registro solicitado no existe.');
        }
        return item;
      }),
    );
  }

  /** Búsqueda simple: coincide si cualquier valor de texto contiene la cadena. */
  buscar(texto: string): Observable<T[]> {
    const q = texto.trim().toLowerCase();
    return this.listar().pipe(
      map((lista) =>
        lista.filter((item) =>
          Object.values(item as unknown as Record<string, unknown>).some((v) => String(v).toLowerCase().includes(q)),
        ),
      ),
    );
  }

  crear(item: T): Observable<T> {
    return this.listar().pipe(
      map((lista) => {
        const id = lista.reduce((max, x) => Math.max(max, x.id ?? 0), 0) + 1;
        const nuevo = { ...item, id } as T;
        this.datos = [...lista, nuevo];
        this.guardar();
        return nuevo;
      }),
    );
  }

  actualizar(item: T): Observable<T> {
    return this.listar().pipe(
      map((lista) => {
        const indice = lista.findIndex((x) => x.id === item.id);
        if (indice === -1) {
          throw new Error('No se puede actualizar: el registro ya no existe.');
        }
        const copia = [...lista];
        copia[indice] = { ...item };
        this.datos = copia;
        this.guardar();
        return copia[indice];
      }),
    );
  }

  eliminar(id: number): Observable<void> {
    return this.listar().pipe(
      map((lista) => {
        if (!lista.some((x) => x.id === id)) {
          throw new Error('No se puede eliminar: el registro ya no existe.');
        }
        this.datos = lista.filter((x) => x.id !== id);
        this.guardar();
      }),
    );
  }

  private get clave(): string {
    return `turismo-app:${this.archivo}`;
  }

  private leerAlmacenamiento(): T[] | null {
    try {
      const texto = localStorage.getItem(this.clave);
      return texto ? (JSON.parse(texto) as T[]) : null;
    } catch {
      return null;
    }
  }

  private guardar(): void {
    try {
      localStorage.setItem(this.clave, JSON.stringify(this.datos));
    } catch {
      // Si el almacenamiento no está disponible, los datos siguen en memoria durante la sesión.
    }
  }
}
