import { Injectable } from '@angular/core';
import { Reserva } from '../models/Reserva';
import { CrudJsonBase } from './crud-json-base';

@Injectable({ providedIn: 'root' })
export class ReservasJson extends CrudJsonBase<Reserva> {
  protected override readonly archivo = 'reservas';
}
