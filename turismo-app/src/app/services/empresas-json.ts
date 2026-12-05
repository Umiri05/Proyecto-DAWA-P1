import { Injectable } from '@angular/core';
import { Empresa } from '../models/Empresa';
import { CrudJsonBase } from './crud-json-base';

@Injectable({ providedIn: 'root' })
export class EmpresasJson extends CrudJsonBase<Empresa> {
  protected override readonly archivo = 'empresas';
}
