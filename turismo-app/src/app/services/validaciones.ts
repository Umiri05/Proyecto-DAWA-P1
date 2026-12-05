import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/** Fecha local de hoy en formato YYYY-MM-DD (compatible con <input type="date">). */
export function hoyIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const vacio = (c: AbstractControl) => c.value === null || c.value === undefined || c.value === '';

export const rucEcuatoriano: ValidatorFn = (c): ValidationErrors | null =>
  vacio(c) || /^\d{10}001$/.test(String(c.value))
    ? null
    : { mensaje: 'El RUC debe tener 13 dígitos y terminar en 001' };

export const telefonoEcuador: ValidatorFn = (c): ValidationErrors | null =>
  vacio(c) || /^(09\d{8}|0[2-7]\d{7})$/.test(String(c.value))
    ? null
    : { mensaje: 'Celular de 10 dígitos (09XXXXXXXX) o convencional de 9 dígitos' };

export const urlOpcional: ValidatorFn = (c): ValidationErrors | null =>
  vacio(c) || /^https?:\/\/[^\s]+\.[^\s]+$/i.test(String(c.value))
    ? null
    : { mensaje: 'Ingrese una URL válida que empiece con http:// o https://' };

export const entero: ValidatorFn = (c): ValidationErrors | null =>
  vacio(c) || Number.isInteger(Number(c.value)) ? null : { mensaje: 'Debe ser un número entero' };

export const soloLetras: ValidatorFn = (c): ValidationErrors | null =>
  vacio(c) || /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s.'-]+$/.test(String(c.value))
    ? null
    : { mensaje: 'Solo se permiten letras y espacios' };

export const fechaNoPasada: ValidatorFn = (c): ValidationErrors | null =>
  vacio(c) || String(c.value) >= hoyIso() ? null : { mensaje: 'La fecha no puede ser anterior a hoy' };

export const fechaNoFutura: ValidatorFn = (c): ValidationErrors | null =>
  vacio(c) || String(c.value) <= hoyIso() ? null : { mensaje: 'La fecha no puede ser posterior a hoy' };

/** Traduce los errores de un control a un mensaje claro para el usuario. */
export function mensajeError(control: AbstractControl | null): string {
  const e = control?.errors;
  if (!e) return '';
  if (e['required'] || e['requiredTrue']) return 'Este campo es obligatorio';
  if (e['mensaje']) return e['mensaje'];
  if (e['email']) return 'Ingrese un correo electrónico válido';
  if (e['minlength']) return `Debe tener al menos ${e['minlength'].requiredLength} caracteres`;
  if (e['maxlength']) return `No puede superar ${e['maxlength'].requiredLength} caracteres`;
  if (e['min']) return `El valor mínimo permitido es ${e['min'].min}`;
  if (e['max']) return `El valor máximo permitido es ${e['max'].max}`;
  return 'Valor no válido';
}
