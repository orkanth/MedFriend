import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { IconComponent, IconName } from '../../../shared/components/icon/icon.component';
import { Role } from '../../../shared/models/user.models';
import { AuthService } from '../../auth/auth.service';
import { HealthDataService } from '../../services/health-data.service';

interface NavItem {
  label: string;
  icon: IconName;
  path: string;
  badge?: () => number;
}

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive, IconComponent],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarComponent {
  protected readonly auth = inject(AuthService);
  private readonly health = inject(HealthDataService);

  readonly open = input(false);
  readonly navigated = output<void>();

  private readonly nav: Record<Role, NavItem[]> = {
    PATIENT: [
      { label: 'Dashboard', icon: 'home', path: '/patient/dashboard' },
      { label: 'My Records', icon: 'file', path: '/patient/records' },
      { label: 'Upload', icon: 'upload', path: '/patient/upload' },
      { label: 'Alerts', icon: 'bell', path: '/patient/alerts', badge: () => this.health.openAlertCount() },
      { label: 'AI Assistant', icon: 'chat', path: '/patient/assistant' },
      { label: 'Share', icon: 'share', path: '/patient/share' },
      { label: 'Care Team', icon: 'stethoscope', path: '/patient/care-team' },
      { label: 'Profile', icon: 'user', path: '/profile' },
    ],
    DOCTOR: [
      { label: 'My Patients', icon: 'users', path: '/doctor/patients' },
      { label: 'Profile', icon: 'user', path: '/profile' },
    ],
    ADMIN: [
      { label: 'Verify Doctors', icon: 'shield', path: '/admin/doctors' },
      { label: 'Profile', icon: 'user', path: '/profile' },
    ],
  };

  protected readonly items = computed(() => this.nav[this.auth.role() ?? 'PATIENT']);
  protected readonly note = computed(() =>
    this.auth.role() === 'DOCTOR'
      ? { title: 'Access is logged', text: 'You only see patients who linked you. Every view is audited.' }
      : this.auth.role() === 'ADMIN'
        ? { title: 'Admin area', text: 'Doctors cannot see any patient until you verify them.' }
        : { title: 'Your data is private', text: 'Encrypted. Only you and doctors you approve can see it.' },
  );
}
