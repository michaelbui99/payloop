import { Component } from '@angular/core';
import { HealthScreen } from './features/health/health';

@Component({
  imports: [HealthScreen],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {}
