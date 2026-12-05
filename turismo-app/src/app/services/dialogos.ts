import { inject, Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Observable, map } from 'rxjs';
import { DatosDialogo, VentanaDialogo } from '../components/shared/ventana-dialogo/ventana-dialogo';

@Injectable({ providedIn: 'root' })
export class DialogosService {
  private readonly dialog = inject(MatDialog);

  /** Abre la ventana de confirmación y emite true solo si el usuario acepta. */
  confirmar(datos: DatosDialogo): Observable<boolean> {
    return this.dialog
      .open(VentanaDialogo, { data: datos, width: '440px', maxWidth: '92vw' })
      .afterClosed()
      .pipe(map((resultado) => resultado === true));
  }
}
