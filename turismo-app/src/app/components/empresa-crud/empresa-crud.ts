import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { CIUDADES, TIPOS_EMPRESA } from '../../models/Catalogos';
import { ColumnaTabla } from '../../models/ColumnaTabla';
import { Empresa } from '../../models/Empresa';
import { DialogosService } from '../../services/dialogos';
import { EmpresasJson } from '../../services/empresas-json';
import { NotificacionesService } from '../../services/notificaciones';
import { ServiciosJson } from '../../services/servicios-json';
import { fechaNoFutura, hoyIso, mensajeError, rucEcuatoriano, telefonoEcuador, urlOpcional } from '../../services/validaciones';
import { TablaDatos } from '../shared/tabla-datos/tabla-datos';

@Component({
  selector: 'app-empresa-crud',
  imports: [
    ReactiveFormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatSlideToggleModule, MatButtonModule, MatIconModule, MatProgressBarModule, TablaDatos,
  ],
  templateUrl: './empresa-crud.html',
})
export class EmpresaCrud implements OnInit {
  private readonly empresasApi = inject(EmpresasJson);
  private readonly serviciosApi = inject(ServiciosJson);
  private readonly notificaciones = inject(NotificacionesService);
  private readonly dialogos = inject(DialogosService);
  private readonly fb = inject(FormBuilder);

  protected readonly empresas = signal<Empresa[]>([]);
  protected readonly cargando = signal(false);
  protected readonly errorCarga = signal('');
  protected readonly mostrarFormulario = signal(false);
  protected readonly editandoId = signal<number | null>(null);

  protected readonly tipos = TIPOS_EMPRESA;
  protected readonly ciudades = CIUDADES;
  protected readonly hoy = hoyIso();

  protected readonly columnas: ColumnaTabla[] = [
    { campo: 'nombre', titulo: 'Empresa' },
    { campo: 'ruc', titulo: 'RUC' },
    { campo: 'tipo', titulo: 'Tipo' },
    { campo: 'ciudad', titulo: 'Ciudad' },
    { campo: 'telefono', titulo: 'Teléfono' },
    { campo: 'fechaRegistro', titulo: 'Registro', tipo: 'fecha' },
    { campo: 'activa', titulo: 'Activa', tipo: 'booleano' },
  ];

  protected readonly form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(80)]],
    ruc: ['', [Validators.required, rucEcuatoriano]],
    tipo: ['', Validators.required],
    ciudad: ['', Validators.required],
    telefono: ['', [Validators.required, telefonoEcuador]],
    email: ['', [Validators.required, Validators.email]],
    sitioWeb: ['', urlOpcional],
    fechaRegistro: [hoyIso(), [Validators.required, fechaNoFutura]],
    activa: [true],
  });

  ngOnInit(): void {
    this.cargar();
  }

  protected error(campo: string): string {
    return mensajeError(this.form.get(campo));
  }

  protected cargar(): void {
    this.cargando.set(true);
    this.errorCarga.set('');
    this.empresasApi.listar().subscribe({
      next: (lista) => {
        this.empresas.set(lista);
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

  protected editar(empresa: Empresa): void {
    this.editandoId.set(empresa.id ?? null);
    this.form.reset();
    this.form.patchValue(empresa);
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
    const datos = this.form.getRawValue();
    const id = this.editandoId();

    if (this.empresas().some((e) => e.ruc === datos.ruc && e.id !== id)) {
      this.notificaciones.error('Ya existe una empresa registrada con ese RUC.');
      return;
    }

    const operacion = id === null ? this.empresasApi.crear(datos) : this.empresasApi.actualizar({ ...datos, id });
    operacion.subscribe({
      next: () => {
        this.notificaciones.exito(id === null ? 'Empresa registrada correctamente.' : 'Empresa actualizada correctamente.');
        this.cancelar();
        this.cargar();
      },
      error: (e: Error) => this.notificaciones.error(e.message),
    });
  }

  protected eliminar(empresa: Empresa): void {
    this.serviciosApi.listar().subscribe({
      next: (servicios) => {
        const asociados = servicios.filter((s) => s.empresaId === empresa.id).length;
        if (asociados > 0) {
          this.notificaciones.error(
            `No se puede eliminar "${empresa.nombre}": tiene ${asociados} servicio(s) asociado(s). Elimínalos primero.`,
          );
          return;
        }
        this.dialogos
          .confirmar({
            titulo: 'Eliminar empresa',
            mensaje: `¿Seguro que deseas eliminar "${empresa.nombre}"? Esta acción no se puede deshacer.`,
            textoConfirmar: 'Eliminar',
            icono: 'delete',
            peligro: true,
          })
          .subscribe((confirmado) => {
            if (!confirmado) return;
            this.empresasApi.eliminar(empresa.id!).subscribe({
              next: () => {
                this.notificaciones.exito('Empresa eliminada correctamente.');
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
