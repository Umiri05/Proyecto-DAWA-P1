import { inject, Injectable } from '@angular/core';
import { Observable, forkJoin, map } from 'rxjs';
import { Servicio, ServicioDetalle } from '../models/Servicio';
import { CrudJsonBase } from './crud-json-base';
import { EmpresasJson } from './empresas-json';
import { ResenasJson } from './resenas-json';

@Injectable({ providedIn: 'root' })
export class ServiciosJson extends CrudJsonBase<Servicio> {
  protected override readonly archivo = 'servicios';
  private readonly empresas = inject(EmpresasJson);
  private readonly resenas = inject(ResenasJson);

  /** Servicios con el nombre de su empresa y el promedio de calificaciones. */
  listarConDetalle(): Observable<ServicioDetalle[]> {
    return forkJoin([this.listar(), this.empresas.listar(), this.resenas.listar()]).pipe(
      map(([servicios, empresas, resenas]) =>
        servicios.map((s) => {
          const propias = resenas.filter((r) => r.servicioId === s.id);
          const suma = propias.reduce((acc, r) => acc + r.calificacion, 0);
          return {
            ...s,
            empresaNombre: empresas.find((e) => e.id === s.empresaId)?.nombre ?? 'Empresa no disponible',
            promedio: propias.length ? Math.round((suma / propias.length) * 10) / 10 : 0,
            totalResenas: propias.length,
          };
        }),
      ),
    );
  }
}
