import { computed, Injectable, signal } from '@angular/core';
import { IVA } from '../models/Catalogos';
import { ItemPresupuesto } from '../models/ItemPresupuesto';
import { ServicioDetalle } from '../models/Servicio';

/** Estado compartido del presupuesto referencial que arma el viajero. */
@Injectable({ providedIn: 'root' })
export class PresupuestoService {
  readonly items = signal<ItemPresupuesto[]>([]);
  readonly cantidad = computed(() => this.items().length);
  readonly subtotal = computed(() => this.items().reduce((t, i) => t + i.precio * i.personas, 0));
  readonly iva = computed(() => this.subtotal() * IVA);
  readonly total = computed(() => this.subtotal() + this.iva());

  /** Devuelve false si el servicio ya estaba en el presupuesto. */
  agregar(servicio: ServicioDetalle, personas = 1): boolean {
    if (this.items().some((i) => i.servicioId === servicio.id)) {
      return false;
    }
    this.items.update((lista) => [
      ...lista,
      {
        servicioId: servicio.id!,
        nombre: servicio.nombre,
        tipo: servicio.tipo,
        empresaNombre: servicio.empresaNombre,
        precio: servicio.precio,
        capacidad: servicio.capacidad,
        personas: Math.min(Math.max(personas, 1), servicio.capacidad),
      },
    ]);
    return true;
  }

  cambiarPersonas(servicioId: number, personas: number): void {
    this.items.update((lista) =>
      lista.map((i) =>
        i.servicioId === servicioId
          ? { ...i, personas: Math.min(Math.max(Math.floor(personas) || 1, 1), i.capacidad) }
          : i,
      ),
    );
  }

  quitar(servicioId: number): void {
    this.items.update((lista) => lista.filter((i) => i.servicioId !== servicioId));
  }

  vaciar(): void {
    this.items.set([]);
  }
}
