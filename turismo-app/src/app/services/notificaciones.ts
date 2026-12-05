import { inject, Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Notificacion, TipoNotificacion } from '../components/shared/notificacion/notificacion';

/** Punto único para mostrar mensajes al usuario (éxito, error, advertencia, información). */
@Injectable({ providedIn: 'root' })
export class NotificacionesService {
  private readonly snackBar = inject(MatSnackBar);

  exito(mensaje: string): void {
    this.mostrar('exito', mensaje);
  }

  error(mensaje: string): void {
    this.mostrar('error', mensaje);
  }

  advertencia(mensaje: string): void {
    this.mostrar('advertencia', mensaje);
  }

  info(mensaje: string): void {
    this.mostrar('info', mensaje);
  }

  private mostrar(tipo: TipoNotificacion, mensaje: string): void {
    this.snackBar.openFromComponent(Notificacion, {
      data: { tipo, mensaje },
      duration: tipo === 'error' ? 6000 : 3500,
      horizontalPosition: 'right',
      verticalPosition: 'top',
      panelClass: ['notificacion-panel', `notificacion-${tipo}`],
    });
  }
}
