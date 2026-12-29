import { ChangeDetectionStrategy, Component, computed, inject, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { AuthService } from '../../auth/auth.service';
import { HealthDataService } from '../../services/health-data.service';

@Component({
  selector: 'app-topbar',
  imports: [RouterLink, IconComponent],
  templateUrl: './topbar.component.html',
  styleUrl: './topbar.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TopbarComponent {
  protected readonly auth = inject(AuthService);
  private readonly health = inject(HealthDataService);

  readonly menuClick = output<void>();

  protected readonly isPatient = computed(() => this.auth.role() === 'PATIENT');
  protected readonly alertCount = this.health.openAlertCount;
  protected readonly initials = computed(() =>
    (this.auth.user()?.fullName ?? '?')
      .replace(/^Dr\.?\s*/i, '')
      .split(/\s+/)
      .map((p) => p[0])
      .slice(0, 2)
      .join('')
      .toUpperCase(),
  );
  protected readonly roleLabel = computed(() => {
    const u = this.auth.user();
    return u?.role === 'DOCTOR' ? (u.speciality ?? 'Doctor') : u?.role === 'ADMIN' ? 'Administrator' : 'Patient';
  });
}
