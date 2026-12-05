import { Component, inject } from '@angular/core';
import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { PresupuestoService } from './services/presupuesto';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatToolbarModule, MatButtonModule, MatIconModule, MatBadgeModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly presupuesto = inject(PresupuestoService);
  protected readonly integrantes = [
    'Avashley Nicole Villacis Marcillo',
    'Anthony Steven Urrutia Bonilla',
    'Francisco Enrique Marchan Leon',
    'Xavier Andres Hidalgo Asencio',
  ];
}
