import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { CIUDADES, TIPOS_SERVICIO, TipoServicio } from '../../models/Catalogos';
import { ColumnaTabla } from '../../models/ColumnaTabla';
import { Empresa } from '../../models/Empresa';
import { Servicio } from '../../models/Servicio';
import { DialogosService } from '../../services/dialogos';
import { EmpresasJson } from '../../services/empresas-json';
import { NotificacionesService } from '../../services/notificaciones';
import { ReservasJson } from '../../services/reservas-json';
import { ServiciosJson } from '../../services/servicios-json';
import { entero, mensajeError, urlOpcional } from '../../services/validaciones';
import { TablaDatos } from '../shared/tabla-datos/tabla-datos';

@Component({
  selector: 'app-servicio-crud',
  imports: [
    ReactiveFormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatSlideToggleModule, MatButtonModule, MatIconModule, MatProgressBarModule, TablaDatos,
  ],
  templateUrl: './servicio-crud.html',
})
export class ServicioCrud implements OnInit {
  private readonly serviciosApi = inject(ServiciosJson);
  private readonly empresasApi = inject(EmpresasJson);
  private readonly reservasApi = inject(ReservasJson);
  private readonly notificaciones = inject(NotificacionesService);
  private readonly dialogos = inject(DialogosService);
  private readonly fb = inject(FormBuilder);

  protected readonly servicios = signal<Servicio[]>([]);
  protected readonly empresas = signal<Empresa[]>([]);
  protected readonly cargando = signal(false);
  protected readonly errorCarga = signal('');
  protected readonly mostrarFormulario = signal(false);
  protected readonly editandoId = signal<number | null>(null);

  protected readonly tipos = TIPOS_SERVICIO;
  protected readonly ciudades = CIUDADES;

  /** Filas de la tabla: servicio + nombre de empresa (para mostrar y buscar). */
  protected readonly filas = computed(() =>
    this.servicios().map((s) => ({
      ...s,
      empresaNombre: this.empresas().find((e) => e.id === s.empresaId)?.nombre ?? 'Sin empresa',
    })),
  );

  protected readonly columnas: ColumnaTabla[] = [
    { campo: 'nombre', titulo: 'Servicio' },
    { campo: 'tipo', titulo: 'Tipo' },
    { campo: 'empresaNombre', titulo: 'Empresa' },
    { campo: 'ciudad', titulo: 'Ciudad' },
    { campo: 'precio', titulo: 'Precio', tipo: 'moneda' },
    { campo: 'capacidad', titulo: 'Capacidad' },
    { campo: 'disponible', titulo: 'Disponible', tipo: 'booleano' },
  ];

  protected readonly form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(80)]],
    tipo: new FormControl<TipoServicio | null>(null, Validators.required),
    empresaId: new FormControl<number | null>(null, Validators.required),
    ciudad: ['', Validators.required],
    precio: new FormControl<number | null>(null, [Validators.required, Validators.min(1), Validators.max(5000)]),
    capacidad: new FormControl<number | null>(null, [Validators.required, Validators.min(1), Validators.max(500), entero]),
    duracion: ['', [Validators.required, Validators.maxLength(30)]],
    descripcion: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(300)]],
    imagen: ['', urlOpcional],
    disponible: [true],
  });

  ngOnInit(): void {
    this.empresasApi.listar().subscribe({
      next: (lista) => this.empresas.set(lista),
      error: (e: Error) => this.notificaciones.error(e.message),
    });
    this.cargar();
  }

  protected error(campo: string): string {
    return mensajeError(this.form.get(campo));
  }

  protected cargar(): void {
    this.cargando.set(true);
    this.errorCarga.set('');
    this.serviciosApi.listar().subscribe({
      next: (lista) => {
        this.servicios.set(lista);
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

  protected editar(servicio: Servicio): void {
    this.editandoId.set(servicio.id ?? null);
    this.form.reset();
    this.form.patchValue(servicio);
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
    const datos: Servicio = {
      nombre: v.nombre.trim(),
      tipo: v.tipo!,
      empresaId: Number(v.empresaId),
      ciudad: v.ciudad,
      precio: Number(v.precio),
      capacidad: Number(v.capacidad),
      duracion: v.duracion.trim(),
      descripcion: v.descripcion.trim(),
      imagen: v.imagen.trim(),
      disponible: v.disponible,
    };
    const id = this.editandoId();
    const operacion = id === null ? this.serviciosApi.crear(datos) : this.serviciosApi.actualizar({ ...datos, id });
    operacion.subscribe({
      next: () => {
        this.notificaciones.exito(id === null ? 'Servicio creado correctamente.' : 'Servicio actualizado correctamente.');
        this.cancelar();
        this.cargar();
      },
      error: (e: Error) => this.notificaciones.error(e.message),
    });
  }

  protected eliminar(servicio: Servicio): void {
    this.reservasApi.listar().subscribe({
      next: (reservas) => {
        const activas = reservas.filter((r) => r.servicioId === servicio.id && r.estado !== 'Cancelada').length;
        if (activas > 0) {
          this.notificaciones.error(
            `No se puede eliminar "${servicio.nombre}": tiene ${activas} reserva(s) vigente(s). Márcalo como no disponible.`,
          );
          return;
        }
        this.dialogos
          .confirmar({
            titulo: 'Eliminar servicio',
            mensaje: `¿Seguro que deseas eliminar "${servicio.nombre}"? Esta acción no se puede deshacer.`,
            textoConfirmar: 'Eliminar',
            icono: 'delete',
            peligro: true,
          })
          .subscribe((confirmado) => {
            if (!confirmado) return;
            this.serviciosApi.eliminar(servicio.id!).subscribe({
              next: () => {
                this.notificaciones.exito('Servicio eliminado correctamente.');
                this.cargar();
              },
              error: (e: Error) => this.notificaciones.error(e.message),
            });
          });
      },
      error: (e: Error) => this.notificaciones.error(e.message),
    });
  }
}
