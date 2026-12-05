import { TestBed } from '@angular/core/testing';
import { ServicioDetalle } from '../models/Servicio';
import { PresupuestoService } from './presupuesto';

const servicio: ServicioDetalle = {
  id: 1, nombre: 'Tour', tipo: 'Excursión', empresaId: 1, ciudad: 'Quito', precio: 100, capacidad: 4,
  duracion: '2 horas', descripcion: 'Descripción de prueba', imagen: '', disponible: true,
  empresaNombre: 'Empresa', promedio: 0, totalResenas: 0,
};

describe('PresupuestoService', () => {
  let service: PresupuestoService;
  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PresupuestoService);
  });

  it('calcula subtotal, IVA y total', () => {
    service.agregar(servicio, 2);
    expect(service.subtotal()).toBe(200);
    expect(service.iva()).toBeCloseTo(30);
    expect(service.total()).toBeCloseTo(230);
  });

  it('no duplica servicios y respeta la capacidad', () => {
    expect(service.agregar(servicio)).toBe(true);
    expect(service.agregar(servicio)).toBe(false);
    service.cambiarPersonas(1, 50);
    expect(service.items()[0].personas).toBe(4);
  });
});
