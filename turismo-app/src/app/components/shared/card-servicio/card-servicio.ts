import { CurrencyPipe } from '@angular/common';
import { Component, computed, input, output, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { ICONO_TIPO } from '../../../models/Catalogos';
import { ServicioDetalle } from '../../../models/Servicio';
import { Estrellas } from '../estrellas/estrellas';

/** Tarjeta reutilizable para mostrar un servicio turístico. */
@Component({
  selector: 'app-card-servicio',
  imports: [MatCardModule, MatButtonModule, MatIconModule, CurrencyPipe, Estrellas],
  templateUrl: './card-servicio.html',
  styleUrl: './card-servicio.css',
})
export class CardServicio {
  servicio = input.required<ServicioDetalle>();
  /** Versión resumida sin acciones (útil como encabezado en otras vistas). */
  compacto = input(false);

  agregar = output<ServicioDetalle>();
  verResenas = output<ServicioDetalle>();

  protected readonly imagenFallida = signal(false);
  protected readonly icono = computed(() => ICONO_TIPO[this.servicio().tipo] ?? 'place');
}
