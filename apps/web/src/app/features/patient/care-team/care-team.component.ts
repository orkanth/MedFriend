import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CareService } from '../../../core/services/care.service';
import { BadgeComponent } from '../../../shared/components/badge/badge.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { DoctorProfile } from '../../../shared/models/health.models';

@Component({
  selector: 'app-care-team',
  imports: [FormsModule, BadgeComponent, EmptyStateComponent, IconComponent, PageHeaderComponent],
  templateUrl: './care-team.component.html',
  styleUrl: './care-team.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CareTeamComponent {
  private readonly care = inject(CareService);

  protected readonly query = signal('');
  protected readonly active = computed(() => this.care.links().filter((l) => l.status === 'ACTIVE'));
  protected readonly pending = computed(() => this.care.links().filter((l) => l.status === 'PENDING'));
  protected readonly results = computed(() => this.care.directory(this.query()));

  protected add(d: DoctorProfile): void {
    this.care.grant(d);
  }

  protected approve(id: string): void {
    this.care.approve(id);
  }

  protected remove(id: string): void {
    this.care.revoke(id);
  }
}
