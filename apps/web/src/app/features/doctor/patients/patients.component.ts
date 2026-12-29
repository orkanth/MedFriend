import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { DoctorService } from '../../../core/services/doctor.service';
import { BadgeComponent } from '../../../shared/components/badge/badge.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StatCardComponent } from '../../../shared/components/stat-card/stat-card.component';
import { PatientRow } from '../../../shared/models/health.models';

@Component({
  selector: 'app-patients',
  imports: [DatePipe, FormsModule, BadgeComponent, EmptyStateComponent, IconComponent, PageHeaderComponent, StatCardComponent],
  templateUrl: './patients.component.html',
  styleUrl: './patients.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PatientsComponent {
  private readonly doctor = inject(DoctorService);
  private readonly router = inject(Router);

  protected readonly query = signal('');
  protected readonly onlyAlerts = signal(false);
  protected readonly email = signal('');
  protected readonly message = signal<string | null>(null);

  protected readonly all = this.doctor.patients;
  protected readonly stats = computed(() => {
    const p = this.all();
    return {
      linked: p.filter((x) => x.status === 'ACTIVE').length,
      withAlerts: p.filter((x) => x.status === 'ACTIVE' && x.openAlerts > 0).length,
      pending: p.filter((x) => x.status === 'PENDING').length,
    };
  });
  protected readonly rows = computed(() => {
    const q = this.query().trim().toLowerCase();
    return this.all().filter((p) => (!q || p.name.toLowerCase().includes(q)) && (!this.onlyAlerts() || p.openAlerts > 0));
  });

  protected open(p: PatientRow): void {
    if (p.status === 'ACTIVE') void this.router.navigate(['/doctor/patients', p.id]);
  }

  protected request(): void {
    const e = this.email().trim();
    if (!e.includes('@')) {
      this.message.set('Enter a valid patient email.');
      return;
    }
    this.message.set(this.doctor.requestLink(e));
    this.email.set('');
  }
}
