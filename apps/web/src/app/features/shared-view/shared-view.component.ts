import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { OpenResult, ShareService } from '../../core/services/share.service';
import { BadgeComponent } from '../../shared/components/badge/badge.component';
import { IconComponent } from '../../shared/components/icon/icon.component';
import { LineChartComponent } from '../../shared/components/line-chart/line-chart.component';
import { SharedSnapshot } from '../../shared/models/health.models';
import { TonePipe } from '../../shared/pipes/tone.pipe';
import { targetText, trendLabel } from '../../shared/utils/trend.util';

type View = 'loading' | 'pin' | 'invalid' | 'ok';

/** Public, read-only page (no login, no sidebar). Shows graphs and variations only. */
@Component({
  selector: 'app-shared-view',
  imports: [DatePipe, FormsModule, RouterLink, BadgeComponent, IconComponent, LineChartComponent, TonePipe],
  templateUrl: './shared-view.component.html',
  styleUrl: './shared-view.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SharedViewComponent {
  private readonly shares = inject(ShareService);

  /** Route param :token (component input binding). */
  readonly token = input.required<string>();

  protected readonly view = signal<View>('loading');
  protected readonly snapshot = signal<SharedSnapshot | null>(null);
  protected readonly pinError = signal(false);
  protected pin = '';
  protected readonly label = trendLabel;
  protected readonly target = targetText;

  constructor() {
    queueMicrotask(() => this.load());
  }

  protected load(pin?: string): void {
    this.shares.open(this.token(), pin).subscribe((r: OpenResult) => {
      this.pinError.set(r.status === 'wrong-pin');
      if (r.status === 'ok') {
        this.snapshot.set(r.snapshot);
        this.view.set('ok');
      } else {
        this.view.set(r.status === 'invalid' ? 'invalid' : 'pin');
      }
    });
  }
}
