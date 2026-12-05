import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { Resena } from '../models/Resena';
import { CrudJsonBase } from './crud-json-base';

@Injectable({ providedIn: 'root' })
export class ResenasJson extends CrudJsonBase<Resena> {
  protected override readonly archivo = 'resenas';

  listarPorServicio(servicioId: number): Observable<Resena[]> {
    return this.listar().pipe(map((lista) => lista.filter((r) => r.servicioId === servicioId)));
  }
}
