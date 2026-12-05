import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { ActivatedRoute, Router } from '@angular/router';
import { CALIFICACIONES } from '../../models/Catalogos';
import { ColumnaTabla } from '../../models/ColumnaTabla';
import { Resena } from '../../models/Resena';
import { Servicio } from '../../models/Servicio';
import { DialogosService } from '../../services/dialogos';
import { NotificacionesService } from '../../services/notificaciones';
import { ResenasJson } from '../../services/resenas-json';
import { ServiciosJson } from '../../services/servicios-json';
import { fechaNoFutura, hoyIso, mensajeError, soloLetras } from '../../services/validaciones';
import { TablaDatos } from '../shared/tabla-datos/tabla-datos';

@Component({
  selector: 'app-resena-crud',
  imports: [
    ReactiveFormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatCheckboxModule, MatButtonModule, MatIconModule, MatProgressBarModule, TablaDatos,
  ],
  templateUrl: './resena-crud.html',
})
export class ResenaCrud implements OnInit {
  private readonly resenasApi = inject(ResenasJson);
  private readonly serviciosApi = inject(ServiciosJson);
  private readonly notificaciones = inject(NotificacionesService);
  private readonly dialogos = inject(DialogosService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  protected readonly resenas = signal<Resena[]>([]);
  protected readonly servicios = signal<Servicio[]>([]);
  protected readonly cargando = signal(false);
  protected readonly errorCarga = signal('');
  protected readonly mostrarFormulario = signal(false);
  protected readonly editandoId = signal<number | null>(null);

  protected readonly calificaciones = CALIFICACIONES;
  protected readonly hoy = hoyIso();

  protected readonly filas = computed(() =>
    this.resenas().map((r) => ({
      ...r,
      servicioNombre: this.servicios().find((s) => s.id === r.servicioId)?.nombre ?? 'Servicio eliminado',
    })),
  );

  protected readonly columnas: ColumnaTabla[] = [
    { campo: 'servicioNombre', titulo: 'Servicio' },
    { campo: 'autor', titulo: 'Autor' },
    { campo: 'calificacion', titulo: 'Calificación', tipo: 'estrellas' },
    { campo: 'comentario', titulo: 'Comentario' },
    { campo: 'fecha', titulo: 'Fecha', tipo: 'fecha' },
    { campo: 'recomienda', titulo: 'Recomienda', tipo: 'booleano' },
  ];

  protected readonly form = this.fb.nonNullable.group({
    servicioId: new FormControl<number | null>(null, Validators.required),
    autor: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(50), soloLetras]],
    calificacion: new FormControl<number | null>(null, [Validators.required, Validators.min(1), Validators.max(5)]),
    comentario: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(300)]],
    fecha: [hoyIso(), [Validators.required, fechaNoFutura]],
    recomienda: [true],
  });

  ngOnInit(): void {
    this.cargar();
    this.serviciosApi.listar().subscribe({
      next: (lista) => {
        this.servicios.set(lista);
        this.prellenarDesdeServicio();
      },
      error: (e: Error) => this.notificaciones.error(e.message),
    });
  }

  protected error(campo: string): string {
    return mensajeError(this.form.get(campo));
  }

  protected cargar(): void {
    this.cargando.set(true);
    this.errorCarga.set('');
    this.resenasApi.listar().subscribe({
      next: (lista) => {
        this.resenas.set(lista);
        this.cargando.set(false);
      },
      error: (e: Error) => {
        this.errorCarga.set(e.message);
        this.cargando.set(false);
        this.notificaciones.error(e.message);
      },
    });
  }

  protected nuevo(): void {
    this.editandoId.set(null);
    this.form.reset();
    this.mostrarFormulario.set(true);
  }

  protected editar(resena: Resena): void {
    this.editandoId.set(resena.id ?? null);
    this.form.reset();
    this.form.patchValue(resena);
    this.mostrarFormulario.set(true);
  }

  protected cancelar(): void {
    this.mostrarFormulario.set(false);
    this.editandoId.set(null);
    this.form.reset();
  }

  protected guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.notificaciones.advertencia('Revisa los campos marcados en el formulario.');
      return;
    }
    const v = this.form.getRawValue();
    const id = this.editandoId();
    const servicioId = Number(v.servicioId);

    const duplicada = this.resenas().some(
      (r) => r.servicioId === servicioId && r.autor.trim().toLowerCase() === v.autor.trim().toLowerCase() && r.id !== id,
    );
    if (duplicada) {
      this.notificaciones.error('Este autor ya dejó una reseña para el servicio. Edita la existente.');
      return;
    }

    const datos: Resena = {
      servicioId,
      autor: v.autor.trim(),
      calificacion: Number(v.calificacion),
      comentario: v.comentario.trim(),
      fecha: v.fecha,
      recomienda: v.recomienda,
    };
    const operacion = id === null ? this.resenasApi.crear(datos) : this.resenasApi.actualizar({ ...datos, id });
    operacion.subscribe({
      next: () => {
        this.notificaciones.exito(id === null ? 'Reseña publicada correctamente.' : 'Reseña actualizada correctamente.');
        this.cancelar();
        this.cargar();
      },
      error: (e: Error) => this.notificaciones.error(e.message),
    });
  }

  protected eliminar(resena: Resena): void {
    this.dialogos
      .confirmar({
        titulo: 'Eliminar reseña',
        mensaje: `¿Seguro que deseas eliminar la reseña de ${resena.autor}? Esta acción no se puede deshacer.`,
        textoConfirmar: 'Eliminar',
        icono: 'delete',
        peligro: true,
      })
      .subscribe((confirmado) => {
        if (!confirmado) return;
        this.resenasApi.eliminar(resena.id!).subscribe({
          next: () => {
            this.notificaciones.exito('Reseña eliminada correctamente.');
            this.cargar();
          },
          error: (e: Error) => this.notificaciones.error(e.message),
        });
      });
  }

  protected verDelServicio(resena: Resena): void {
    this.router.navigate(['/resenas/servicio', resena.servicioId]);
  }

  /** Si se llega desde la vista de reseñas de un servicio (?servicioId=..) se abre el formulario ya con el servicio. */
  private prellenarDesdeServicio(): void {
    const servicioId = Number(this.route.snapshot.queryParamMap.get('servicioId'));
    if (!servicioId || !this.servicios().some((s) => s.id === servicioId)) return;
    this.nuevo();
    this.form.patchValue({ servicioId });
  }
}
