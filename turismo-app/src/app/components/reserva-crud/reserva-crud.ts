import { CurrencyPipe } from '@angular/common';
import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { ActivatedRoute } from '@angular/router';
import { ESTADOS_RESERVA, EstadoReserva } from '../../models/Catalogos';
import { ColumnaTabla } from '../../models/ColumnaTabla';
import { Reserva } from '../../models/Reserva';
import { Servicio } from '../../models/Servicio';
import { DialogosService } from '../../services/dialogos';
import { NotificacionesService } from '../../services/notificaciones';
import { ReservasJson } from '../../services/reservas-json';
import { ServiciosJson } from '../../services/servicios-json';
import {
  entero, fechaNoPasada, hoyIso, mensajeError, soloLetras, telefonoEcuador,
} from '../../services/validaciones';
import { TablaDatos } from '../shared/tabla-datos/tabla-datos';

@Component({
  selector: 'app-reserva-crud',
  imports: [
    ReactiveFormsModule, CurrencyPipe, MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatCheckboxModule, MatButtonModule, MatIconModule, MatProgressBarModule, TablaDatos,
  ],
  templateUrl: './reserva-crud.html',
  styleUrl: './reserva-crud.css',
})
export class ReservaCrud implements OnInit {
  private readonly reservasApi = inject(ReservasJson);
  private readonly serviciosApi = inject(ServiciosJson);
  private readonly notificaciones = inject(NotificacionesService);
  private readonly dialogos = inject(DialogosService);
  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly reservas = signal<Reserva[]>([]);
  protected readonly servicios = signal<Servicio[]>([]);
  protected readonly cargando = signal(false);
  protected readonly errorCarga = signal('');
  protected readonly mostrarFormulario = signal(false);
  protected readonly editandoId = signal<number | null>(null);
  protected readonly total = signal(0);

  protected readonly estados = ESTADOS_RESERVA;
  protected readonly hoy = hoyIso();

  protected readonly filas = computed(() =>
    this.reservas().map((r) => ({
      ...r,
      servicioNombre: this.servicios().find((s) => s.id === r.servicioId)?.nombre ?? 'Servicio eliminado',
    })),
  );

  protected readonly columnas: ColumnaTabla[] = [
    { campo: 'id', titulo: 'N°' },
    { campo: 'cliente', titulo: 'Cliente' },
    { campo: 'servicioNombre', titulo: 'Servicio' },
    { campo: 'fecha', titulo: 'Fecha', tipo: 'fecha' },
    { campo: 'personas', titulo: 'Personas' },
    { campo: 'total', titulo: 'Total', tipo: 'moneda' },
    { campo: 'estado', titulo: 'Estado', tipo: 'estado' },
  ];

  protected readonly form = this.fb.nonNullable.group({
    servicioId: new FormControl<number | null>(null, Validators.required),
    cliente: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(60), soloLetras]],
    email: ['', [Validators.required, Validators.email]],
    telefono: ['', [Validators.required, telefonoEcuador]],
    fecha: ['', [Validators.required, fechaNoPasada]],
    personas: new FormControl<number | null>(1, [Validators.required, Validators.min(1), entero]),
    estado: new FormControl<EstadoReserva>('Pendiente', { nonNullable: true, validators: Validators.required }),
    notas: ['', Validators.maxLength(200)],
    aceptaCondiciones: [false, Validators.requiredTrue],
  });

  constructor() {
    // Al elegir servicio se limita el número de personas a su capacidad.
    this.form.controls.servicioId.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.ajustarLimite());
    // El total estimado se recalcula con cualquier cambio.
    this.form.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.recalcular());
  }

  ngOnInit(): void {
    this.cargar();
    this.serviciosApi.listar().subscribe({
      next: (lista) => {
        this.servicios.set(lista);
        this.prellenarDesdePresupuesto();
      },
      error: (e: Error) => this.notificaciones.error(e.message),
    });
  }

  protected error(campo: string): string {
    return mensajeError(this.form.get(campo));
  }

  protected serviciosDisponibles(): Servicio[] {
    const actual = this.form.controls.servicioId.value;
    return this.servicios().filter((s) => s.disponible || s.id === actual);
  }

  protected cargar(): void {
    this.cargando.set(true);
    this.errorCarga.set('');
    this.reservasApi.listar().subscribe({
      next: (lista) => {
        this.reservas.set(lista);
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
    this.form.controls.fecha.setValidators([Validators.required, fechaNoPasada]);
    this.form.controls.fecha.updateValueAndValidity();
    this.mostrarFormulario.set(true);
  }

  protected editar(reserva: Reserva): void {
    this.editandoId.set(reserva.id ?? null);
    this.form.reset();
    // Al editar una reserva existente se permite que su fecha ya haya pasado.
    this.form.controls.fecha.setValidators([Validators.required]);
    this.form.patchValue(reserva);
    this.form.controls.fecha.updateValueAndValidity();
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
    const servicio = this.servicios().find((s) => s.id === Number(v.servicioId));
    if (!servicio) {
      this.notificaciones.error('El servicio seleccionado ya no existe.');
      return;
    }
    if (!servicio.disponible && this.editandoId() === null) {
      this.notificaciones.error('El servicio seleccionado no está disponible para nuevas reservas.');
      return;
    }
    const personas = Number(v.personas);
    const datos: Reserva = {
      servicioId: servicio.id!,
      cliente: v.cliente.trim(),
      email: v.email,
      telefono: v.telefono,
      fecha: v.fecha,
      personas,
      total: servicio.precio * personas,
      estado: v.estado,
      notas: v.notas.trim(),
      aceptaCondiciones: v.aceptaCondiciones,
    };
    const id = this.editandoId();
    const operacion = id === null ? this.reservasApi.crear(datos) : this.reservasApi.actualizar({ ...datos, id });
    operacion.subscribe({
      next: () => {
        this.notificaciones.exito(id === null ? 'Reserva registrada correctamente.' : 'Reserva actualizada correctamente.');
        this.cancelar();
        this.cargar();
      },
      error: (e: Error) => this.notificaciones.error(e.message),
    });
  }

  protected eliminar(reserva: Reserva): void {
    this.dialogos
      .confirmar({
        titulo: 'Eliminar reserva',
        mensaje: `¿Seguro que deseas eliminar la reserva N° ${reserva.id} de ${reserva.cliente}? Esta acción no se puede deshacer.`,
        textoConfirmar: 'Eliminar',
        icono: 'delete',
        peligro: true,
      })
      .subscribe((confirmado) => {
        if (!confirmado) return;
        this.reservasApi.eliminar(reserva.id!).subscribe({
          next: () => {
            this.notificaciones.exito('Reserva eliminada correctamente.');
            this.cargar();
          },
          error: (e: Error) => this.notificaciones.error(e.message),
        });
      });
  }

  private ajustarLimite(): void {
    const servicio = this.servicios().find((s) => s.id === Number(this.form.controls.servicioId.value));
    const validadores = [Validators.required, Validators.min(1), entero];
    if (servicio) {
      validadores.push(Validators.max(servicio.capacidad));
    }
    this.form.controls.personas.setValidators(validadores);
    this.form.controls.personas.updateValueAndValidity();
  }

  private recalcular(): void {
    const servicio = this.servicios().find((s) => s.id === Number(this.form.controls.servicioId.value));
    const personas = Number(this.form.controls.personas.value) || 0;
    this.total.set(servicio ? servicio.precio * personas : 0);
  }

  /** Si se llega desde el presupuesto (?servicioId=..&personas=..) se abre el formulario ya completado. */
  private prellenarDesdePresupuesto(): void {
    const params = this.route.snapshot.queryParamMap;
    const servicioId = Number(params.get('servicioId'));
    if (!servicioId) return;
    const servicio = this.servicios().find((s) => s.id === servicioId);
    if (!servicio) {
      this.notificaciones.error('El servicio que intentas reservar ya no existe.');
      return;
    }
    this.nuevo();
    this.form.patchValue({ servicioId, personas: Number(params.get('personas')) || 1 });
  }
}
