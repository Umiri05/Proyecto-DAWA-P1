import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';

export interface DatosDialogo {
  titulo: string;
  mensaje: string;
  textoConfirmar?: string;
  textoCancelar?: string;
  icono?: string;
  peligro?: boolean;
}

/** Ventana de confirmación reutilizable (eliminar, cancelar, etc.). */
@Component({
  selector: 'app-ventana-dialogo',
  imports: [MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <h2 mat-dialog-title class="titulo">
      <mat-icon [class.peligro]="datos.peligro">{{ datos.icono ?? 'help' }}</mat-icon>
      {{ datos.titulo }}
    </h2>
    <mat-dialog-content>{{ datos.mensaje }}</mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button [mat-dialog-close]="false">{{ datos.textoCancelar ?? 'Cancelar' }}</button>
      <button mat-flat-button [mat-dialog-close]="true" cdkFocusInitial>
        {{ datos.textoConfirmar ?? 'Aceptar' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: `
    .titulo { display: flex; align-items: center; gap: 8px; }
    .peligro { color: var(--mat-sys-error); }
  `,
})
export class VentanaDialogo {
  protected readonly datos = inject<DatosDialogo>(MAT_DIALOG_DATA);
}
