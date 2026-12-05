import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Resena } from '../../models/Resena';
import { ServicioDetalle } from '../../models/Servicio';
import { NotificacionesService } from '../../services/notificaciones';
import { PresupuestoService } from '../../services/presupuesto';
import { ResenasJson } from '../../services/resenas-json';
import { ServiciosJson } from '../../services/servicios-json';
import { CardServicio } from '../shared/card-servicio/card-servicio';
import { Estrellas } from '../shared/estrellas/estrellas';

/** Vista de solo lectura: reseñas de un servicio, con promedio y distribución de calificaciones. */
@Component({
  selector: 'app-resena-lista',
  imports: [DatePipe, RouterLink, MatCardModule, MatButtonModule, MatIconModule, MatProgressBarModule, CardServicio, Estrellas],
  templateUrl: './resena-lista.html',
  styleUrl: './resena-lista.css',
})
export class ResenaLista {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly serviciosApi = inject(ServiciosJson);
  private readonly resenasApi = inject(ResenasJson);
  private readonly presupuesto = inject(PresupuestoService);
  private readonly notificaciones = inject(NotificacionesService);

  protected readonly servicio = signal<ServicioDetalle | null>(null);
  protected readonly resenas = signal<Resena[]>([]);
  protected readonly cargando = signal(true);
  protected readonly noEncontrado = signal(false);

  /** Cantidad de reseñas por cada nota (5 a 1) para las barras de distribución. */
  protected readonly distribucion = computed(() => {
    const total = this.resenas().length || 1;
    return [5, 4, 3, 2, 1].map((nota) => {
      const cantidad = this.resenas().filter((r) => r.calificacion === nota).length;
      return { nota, cantidad, porcentaje: (cantidad / total) * 100 };
    });
  });

  protected readonly recomendacion = computed(() => {
    const lista = this.resenas();
    return lista.length ? Math.round((lista.filter((r) => r.recomienda).length / lista.length) * 100) : 0;
  });

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe((params) => this.cargar(Number(params.get('id'))));
  }

  private cargar(id: number): void {
    this.cargando.set(true);
    this.noEncontrado.set(false);
    this.serviciosApi.listarConDetalle().subscribe({
      next: (lista) => {
        const encontrado = lista.find((s) => s.id === id) ?? null;
        this.servicio.set(encontrado);
        this.noEncontrado.set(!encontrado);
        if (!encontrado) {
          this.cargando.set(false);
          return;
        }
        this.resenasApi.listarPorServicio(id).subscribe({
          next: (resenas) => {
            this.resenas.set([...resenas].sort((a, b) => b.fecha.localeCompare(a.fecha)));
            this.cargando.set(false);
          },
          error: (e: Error) => {
            this.cargando.set(false);
            this.notificaciones.error(e.message);
          },
        });
      },
      error: (e: Error) => {
        this.cargando.set(false);
        this.notificaciones.error(e.message);
      },
    });
  }

  protected agregar(servicio: ServicioDetalle): void {
    if (this.presupuesto.agregar(servicio)) {
      this.notificaciones.exito(`"${servicio.nombre}" se agregó a tu presupuesto.`);
    } else {
      this.notificaciones.info('Ese servicio ya está en tu presupuesto.');
    }
  }

  protected escribirResena(): void {
    this.router.navigate(['/resenas'], { queryParams: { servicioId: this.servicio()?.id } });
  }

  protected inicial(autor: string): string {
    return autor.trim().charAt(0).toUpperCase();
  }
}
