import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService, MockHttpError } from '../../../core/auth/auth.service';
import { AuthLayoutComponent } from '../../../shared/components/auth-layout/auth-layout.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink, AuthLayoutComponent, IconComponent],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
    remember: [false],
  });

  protected readonly showPassword = signal(false);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);

  /** Dummy accounts, so every role can be tried. Remove when the real API is connected. */
  protected readonly demoAccounts = [
    { label: 'Patient', email: 'demo.patient@medfriend.app' },
    { label: 'Doctor', email: 'demo.doctor@medfriend.app' },
    { label: 'Admin', email: 'admin@medfriend.app' },
  ];

  protected submit(): void {
    this.error.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { email, password, remember } = this.form.getRawValue();
    this.loading.set(true);
    this.auth.login(email.trim(), password, remember).subscribe({
      next: () => {
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
        void this.router.navigateByUrl(returnUrl?.startsWith('/') ? returnUrl : this.auth.homePath());
      },
      error: (err: unknown) => {
        this.loading.set(false);
        this.error.set(err instanceof MockHttpError && err.status === 401 ? 'Incorrect email or password.' : 'Something went wrong. Please try again.');
        this.form.controls.password.reset('');
      },
    });
  }

  protected fillDemo(email: string): void {
    this.form.patchValue({ email, password: 'Demo@1234' });
    this.error.set(null);
  }
}
