import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { HealthDataService } from '../../../core/services/health-data.service';
import { BadgeComponent } from '../../../shared/components/badge/badge.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { LineChartComponent } from '../../../shared/components/line-chart/line-chart.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StatCardComponent } from '../../../shared/components/stat-card/stat-card.component';
import { DocTypePipe } from '../../../shared/pipes/doc-type.pipe';
import { TonePipe } from '../../../shared/pipes/tone.pipe';
import { targetText, trendLabel } from '../../../shared/utils/trend.util';

@Component({
  selector: 'app-dashboard',
  imports: [DatePipe, RouterLink, BadgeComponent, IconComponent, LineChartComponent, PageHeaderComponent, StatCardComponent, DocTypePipe, TonePipe],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardComponent {
  protected readonly data = inject(HealthDataService).dashboard;
  protected readonly user = inject(AuthService).user;
  protected readonly label = trendLabel;
  protected readonly target = targetText;

  protected readonly firstName = () => this.user()?.fullName.split(' ')[0] ?? '';
  protected readonly today = new Date();
}
