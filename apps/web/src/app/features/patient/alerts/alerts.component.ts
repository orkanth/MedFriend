import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { HealthDataService } from '../../../core/services/health-data.service';
import { BadgeComponent } from '../../../shared/components/badge/badge.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { Gap, Severity } from '../../../shared/models/health.models';
import { TonePipe } from '../../../shared/pipes/tone.pipe';

type Filter = 'ALL' | Severity;

@Component({
  selector: 'app-alerts',
  imports: [DatePipe, RouterLink, BadgeComponent, EmptyStateComponent, IconComponent, PageHeaderComponent, TonePipe],
  templateUrl: './alerts.component.html',
  styleUrl: './alerts.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AlertsComponent {
  private readonly health = inject(HealthDataService);
  private readonly router = inject(Router);

  protected readonly gaps = this.health.gaps;
  protected readonly openCount = this.health.openAlertCount;
  protected readonly filter = signal<Filter>('ALL');
  protected readonly filters: Filter[] = ['ALL', 'URGENT', 'WATCH', 'INFO'];

  protected readonly visible = computed(() =>
    this.health.alerts().filter((a) => this.filter() === 'ALL' || a.severity === this.filter()),
  );

  protected dismiss(id: string): void {
    this.health.markAlertSeen(id);
  }

  protected act(g: Gap): void {
    void this.router.navigateByUrl(g.action === 'UPLOAD' ? '/patient/upload' : '/patient/care-team');
  }

  protected skip(g: Gap): void {
    this.health.removeGap(g.id);
  }
}
