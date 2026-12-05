import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HealthScreen } from './features/health/health';

@Component({
  imports: [HealthScreen],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {}
