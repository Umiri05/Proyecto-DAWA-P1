import { Component, computed, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

/** Muestra una calificación de 0 a 5 con estrellas (admite medias estrellas). */
@Component({
  selector: 'app-estrellas',
  imports: [MatIconModule],
  template: `
    <span class="estrellas" [attr.aria-label]="'Calificación ' + valor() + ' de 5'">
      @for (icono of iconos(); track $index) {
        <mat-icon>{{ icono }}</mat-icon>
      }
    </span>
  `,
  styles: `
    :host { display: inline-flex; vertical-align: middle; }
    .estrellas { display: inline-flex; color: #f9a825; }
    mat-icon { font-size: 18px; width: 18px; height: 18px; }
  `,
})
export class Estrellas {
  valor = input<number>(0);
  iconos = computed(() =>
    [1, 2, 3, 4, 5].map((i) => (this.valor() >= i ? 'star' : this.valor() >= i - 0.5 ? 'star_half' : 'star_border')),
  );
}
