import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Tone } from '../../pipes/tone.pipe';
import { IconComponent, IconName } from '../icon/icon.component';

@Component({
  selector: 'app-stat-card',
  imports: [IconComponent],
  templateUrl: './stat-card.component.html',
  styleUrl: './stat-card.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatCardComponent {
  readonly icon = input.required<IconName>();
  readonly value = input.required<string | number>();
  readonly label = input.required<string>();
  readonly tone = input<Tone>('blue');
}
