import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService, MockHttpError } from '../../../core/auth/auth.service';
import { AuthLayoutComponent } from '../../../shared/components/auth-layout/auth-layout.component';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink, AuthLayoutComponent],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly form = this.fb.nonNullable.group({
    role: ['PATIENT' as 'PATIENT' | 'DOCTOR'],
    fullName: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(72)]],
    consent: [false, [Validators.requiredTrue]],
  });

  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);

  protected submit(): void {
    this.error.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { role, fullName, email, password } = this.form.getRawValue();
    this.loading.set(true);
    this.auth.register({ role, fullName: fullName.trim(), email: email.trim(), password }).subscribe({
      next: () => void this.router.navigateByUrl(this.auth.homePath()),
      error: (err: unknown) => {
        this.loading.set(false);
        this.error.set(err instanceof MockHttpError && err.status === 409 ? 'An account with this email already exists.' : 'Could not create your account. Please try again.');
      },
    });
  }
}
