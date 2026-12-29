import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DoctorService } from '../../../core/services/doctor.service';
import { BadgeComponent } from '../../../shared/components/badge/badge.component';
import { ChatPanelComponent } from '../../../shared/components/chat-panel/chat-panel.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { LineChartComponent } from '../../../shared/components/line-chart/line-chart.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { DocTypePipe } from '../../../shared/pipes/doc-type.pipe';
import { TonePipe } from '../../../shared/pipes/tone.pipe';
import { trendLabel } from '../../../shared/utils/trend.util';

@Component({
  selector: 'app-patient-detail',
  imports: [DatePipe, RouterLink, BadgeComponent, ChatPanelComponent, EmptyStateComponent, IconComponent, LineChartComponent, PageHeaderComponent, DocTypePipe, TonePipe],
  templateUrl: './patient-detail.component.html',
  styleUrl: './patient-detail.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PatientDetailComponent {
  private readonly doctor = inject(DoctorService);

  /** Route param :id (component input binding). */
  readonly id = input.required<string>();

  protected readonly rec = computed(() => this.doctor.record(this.id()));
  protected readonly label = trendLabel;
  protected readonly suggestions = ['Summarise this patient', 'What changed in the last report?', 'Any risk trends?'];
}
