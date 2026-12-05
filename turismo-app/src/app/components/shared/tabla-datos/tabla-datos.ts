import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, effect, input, output, viewChild } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ColumnaTabla } from '../../../models/ColumnaTabla';
import { Estrellas } from '../estrellas/estrellas';

/**
 * Tabla reutilizable con búsqueda, ordenamiento, paginación y acciones (ver / editar / eliminar).
 * Se configura con `columnas` y `datos`; las acciones se notifican con eventos.
 */
@Component({
  selector: 'app-tabla-datos',
  imports: [
    MatTableModule, MatSortModule, MatPaginatorModule, MatFormFieldModule, MatInputModule,
    MatIconModule, MatButtonModule, MatTooltipModule, CurrencyPipe, DatePipe, Estrellas,
  ],
  templateUrl: './tabla-datos.html',
  styleUrl: './tabla-datos.css',
})
export class TablaDatos {
  columnas = input.required<ColumnaTabla[]>();
  datos = input<any[]>([]);
  placeholderBusqueda = input('Buscar en la tabla...');
  permitirVer = input(false);
  permitirEditar = input(true);
  permitirEliminar = input(true);

  ver = output<any>();
  editar = output<any>();
  eliminar = output<any>();

  protected readonly dataSource = new MatTableDataSource<any>([]);
  private readonly sort = viewChild(MatSort);
  private readonly paginator = viewChild(MatPaginator);

  protected readonly columnasMostradas = computed(() => [...this.columnas().map((c) => c.campo), 'acciones']);

  constructor() {
    effect(() => {
      this.dataSource.data = this.datos();
    });
    effect(() => {
      this.dataSource.sort = this.sort() ?? null;
      this.dataSource.paginator = this.paginator() ?? null;
    });
  }

  protected filtrar(valor: string): void {
    this.dataSource.filter = valor.trim().toLowerCase();
    this.dataSource.paginator?.firstPage();
  }
}
