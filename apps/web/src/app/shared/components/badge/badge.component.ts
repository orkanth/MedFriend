import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Tone } from '../../pipes/tone.pipe';

/** Small coloured pill: <app-badge tone="red">High</app-badge> */
@Component({
  selector: 'app-badge',
  templateUrl: './badge.component.html',
  styleUrl: './badge.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.data-tone]': 'tone()' },
})
export class BadgeComponent {
  readonly tone = input<Tone>('gray');
}
