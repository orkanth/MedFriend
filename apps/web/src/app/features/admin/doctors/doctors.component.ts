import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { AdminService } from '../../../core/services/admin.service';
import { BadgeComponent } from '../../../shared/components/badge/badge.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StatCardComponent } from '../../../shared/components/stat-card/stat-card.component';
import { AdminDoctor } from '../../../shared/models/health.models';

@Component({
  selector: 'app-doctors',
  imports: [DatePipe, BadgeComponent, EmptyStateComponent, PageHeaderComponent, StatCardComponent],
  templateUrl: './doctors.component.html',
  styleUrl: './doctors.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DoctorsComponent {
  private readonly admin = inject(AdminService);

  protected readonly pending = computed(() => this.admin.doctors().filter((d) => !d.verified));
  protected readonly verified = computed(() => this.admin.doctors().filter((d) => d.verified));

  protected set(d: AdminDoctor, verified: boolean): void {
    this.admin.setVerified(d.id, verified);
  }
}
