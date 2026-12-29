import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HealthDataService } from '../../../core/services/health-data.service';
import { BadgeComponent } from '../../../shared/components/badge/badge.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { DocType } from '../../../shared/models/health.models';
import { DocTypePipe } from '../../../shared/pipes/doc-type.pipe';
import { TonePipe } from '../../../shared/pipes/tone.pipe';

type Filter = 'ALL' | DocType;

@Component({
  selector: 'app-records',
  imports: [DatePipe, FormsModule, RouterLink, BadgeComponent, EmptyStateComponent, IconComponent, PageHeaderComponent, DocTypePipe, TonePipe],
  templateUrl: './records.component.html',
  styleUrl: './records.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecordsComponent {
  private readonly health = inject(HealthDataService);

  protected readonly filters: { key: Filter; label: string }[] = [
    { key: 'ALL', label: 'All' },
    { key: 'LAB_REPORT', label: 'Lab reports' },
    { key: 'PRESCRIPTION', label: 'Prescriptions' },
    { key: 'IMAGING', label: 'Imaging' },
    { key: 'OTHER', label: 'Other' },
  ];
  protected readonly filter = signal<Filter>('ALL');
  protected readonly query = signal('');

  protected readonly rows = computed(() => {
    const q = this.query().trim().toLowerCase();
    return this.health
      .documents()
      .filter((d) => (this.filter() === 'ALL' || d.type === this.filter()) && (!q || d.title.toLowerCase().includes(q)))
      .map((d) => ({ doc: d, abnormal: d.observations.filter((o) => o.flag !== 'NORMAL').length, needsReview: d.ocrConfidence < 0.7 || d.observations.some((o) => !o.confirmed) }));
  });
}
