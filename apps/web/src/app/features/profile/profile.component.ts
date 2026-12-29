import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../core/auth/auth.service';
import { ProfileService } from '../../core/services/profile.service';
import { BadgeComponent } from '../../shared/components/badge/badge.component';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';

@Component({
  selector: 'app-profile',
  imports: [ReactiveFormsModule, BadgeComponent, PageHeaderComponent],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileComponent {
  private readonly fb = inject(FormBuilder);
  private readonly profiles = inject(ProfileService);
  protected readonly user = inject(AuthService).user;

  protected readonly saved = signal(false);
  protected readonly form = this.fb.nonNullable.group({ ...this.profiles.profile() });

  protected save(): void {
    this.profiles.save(this.form.getRawValue());
    this.saved.set(true);
    setTimeout(() => this.saved.set(false), 3000);
  }
}
