import { Component, computed, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MAT_SNACK_BAR_DATA, MatSnackBarRef } from '@angular/material/snack-bar';

export type TipoNotificacion = 'exito' | 'error' | 'advertencia' | 'info';

export interface DatosNotificacion {
  tipo: TipoNotificacion;
  mensaje: string;
}

const ICONOS: Record<TipoNotificacion, string> = {
  exito: 'check_circle',
  error: 'error',
  advertencia: 'warning',
  info: 'info',
};

/** Contenido de las notificaciones (snackbar). Se abre desde NotificacionesService. */
@Component({
  selector: 'app-notificacion',
  imports: [MatIconModule, MatButtonModule],
  template: `
    <div class="contenido" role="alert">
      <mat-icon>{{ icono() }}</mat-icon>
      <span class="mensaje">{{ datos.mensaje }}</span>
      <button mat-icon-button type="button" aria-label="Cerrar notificación" (click)="ref.dismiss()">
        <mat-icon>close</mat-icon>
      </button>
    </div>
  `,
  styleUrl: './notificacion.css',
})
export class Notificacion {
  protected readonly datos = inject<DatosNotificacion>(MAT_SNACK_BAR_DATA);
  protected readonly ref = inject(MatSnackBarRef);
  protected readonly icono = computed(() => ICONOS[this.datos.tipo]);
}
