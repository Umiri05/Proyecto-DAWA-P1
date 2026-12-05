import { CurrencyPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { Router, RouterLink } from '@angular/router';
import { IVA } from '../../models/Catalogos';
import { ItemPresupuesto } from '../../models/ItemPresupuesto';
import { DialogosService } from '../../services/dialogos';
import { NotificacionesService } from '../../services/notificaciones';
import { PresupuestoService } from '../../services/presupuesto';

/** Vista de presupuesto referencial: valores calculados a partir de los servicios elegidos. */
@Component({
  selector: 'app-presupuesto',
  imports: [CurrencyPipe, RouterLink, MatCardModule, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule],
  templateUrl: './presupuesto.html',
  styleUrl: './presupuesto.css',
})
export class Presupuesto {
  protected readonly presupuesto = inject(PresupuestoService);
  private readonly notificaciones = inject(NotificacionesService);
  private readonly dialogos = inject(DialogosService);
  private readonly router = inject(Router);

  protected readonly porcentajeIva = IVA * 100;

  protected cambiarPersonas(item: ItemPresupuesto, valor: string, input: HTMLInputElement): void {
    this.presupuesto.cambiarPersonas(item.servicioId, Number(valor));
    // Si el valor digitado superó la capacidad, se muestra el valor corregido y se avisa.
    const corregido = this.presupuesto.items().find((i) => i.servicioId === item.servicioId)?.personas ?? 1;
    input.value = String(corregido);
    if (Number(valor) > item.capacidad) {
      this.notificaciones.advertencia(`La capacidad máxima de este servicio es de ${item.capacidad} personas.`);
    }
  }

  protected quitar(item: ItemPresupuesto): void {
    this.presupuesto.quitar(item.servicioId);
    this.notificaciones.info(`"${item.nombre}" se quitó del presupuesto.`);
  }

  protected vaciar(): void {
    this.dialogos
      .confirmar({
        titulo: 'Vaciar presupuesto',
        mensaje: '¿Deseas quitar todos los servicios de tu presupuesto?',
        textoConfirmar: 'Vaciar',
        icono: 'remove_shopping_cart',
        peligro: true,
      })
      .subscribe((ok) => {
        if (ok) {
          this.presupuesto.vaciar();
          this.notificaciones.info('Tu presupuesto quedó vacío.');
        }
      });
  }

  protected reservar(item: ItemPresupuesto): void {
    this.router.navigate(['/reservas'], { queryParams: { servicioId: item.servicioId, personas: item.personas } });
  }
}
