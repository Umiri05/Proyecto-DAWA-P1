import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { Router } from '@angular/router';
import { CIUDADES, TIPOS_SERVICIO } from '../../models/Catalogos';
import { ServicioDetalle } from '../../models/Servicio';
import { NotificacionesService } from '../../services/notificaciones';
import { PresupuestoService } from '../../services/presupuesto';
import { ServiciosJson } from '../../services/servicios-json';
import { CardServicio } from '../shared/card-servicio/card-servicio';

type Orden = 'valoracion' | 'precio-asc' | 'precio-desc';

/** Vista de solo lectura: catálogo de servicios con filtros y botón para armar el presupuesto. */
@Component({
  selector: 'app-servicio-catalogo',
  imports: [
    MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, MatIconModule,
    MatProgressBarModule, CardServicio,
  ],
  templateUrl: './servicio-catalogo.html',
  styleUrl: './servicio-catalogo.css',
})
export class ServicioCatalogo implements OnInit {
  private readonly serviciosApi = inject(ServiciosJson);
  private readonly presupuesto = inject(PresupuestoService);
  private readonly notificaciones = inject(NotificacionesService);
  private readonly router = inject(Router);

  protected readonly servicios = signal<ServicioDetalle[]>([]);
  protected readonly cargando = signal(true);
  protected readonly errorCarga = signal('');

  protected readonly texto = signal('');
  protected readonly tipo = signal('');
  protected readonly ciudad = signal('');
  protected readonly orden = signal<Orden>('valoracion');

  protected readonly tipos = TIPOS_SERVICIO;
  protected readonly ciudades = CIUDADES;

  protected readonly filtrados = computed(() => {
    const q = this.texto().trim().toLowerCase();
    const lista = this.servicios().filter(
      (s) =>
        (!q || `${s.nombre} ${s.descripcion} ${s.empresaNombre}`.toLowerCase().includes(q)) &&
        (!this.tipo() || s.tipo === this.tipo()) &&
        (!this.ciudad() || s.ciudad === this.ciudad()),
    );
    switch (this.orden()) {
      case 'precio-asc':
        return [...lista].sort((a, b) => a.precio - b.precio);
      case 'precio-desc':
        return [...lista].sort((a, b) => b.precio - a.precio);
      default:
        return [...lista].sort((a, b) => b.promedio - a.promedio || b.totalResenas - a.totalResenas);
    }
  });

  ngOnInit(): void {
    this.cargar();
  }

  protected cargar(): void {
    this.cargando.set(true);
    this.errorCarga.set('');
    this.serviciosApi.listarConDetalle().subscribe({
      next: (lista) => {
        this.servicios.set(lista.filter((s) => s.disponible));
        this.cargando.set(false);
      },
      error: (e: Error) => {
        this.errorCarga.set(e.message);
        this.cargando.set(false);
        this.notificaciones.error(e.message);
      },
    });
  }

  protected limpiar(): void {
    this.texto.set('');
    this.tipo.set('');
    this.ciudad.set('');
    this.orden.set('valoracion');
  }

  protected agregar(servicio: ServicioDetalle): void {
    if (this.presupuesto.agregar(servicio)) {
      this.notificaciones.exito(`"${servicio.nombre}" se agregó a tu presupuesto.`);
    } else {
      this.notificaciones.info('Ese servicio ya está en tu presupuesto.');
    }
  }

  protected verResenas(servicio: ServicioDetalle): void {
    this.router.navigate(['/resenas/servicio', servicio.id]);
  }
}
