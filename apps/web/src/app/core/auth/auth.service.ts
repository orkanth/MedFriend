import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, delay, map, of } from 'rxjs';
import { Role, User } from '../../shared/models/user.models';
import { MOCK_ACCOUNTS, MockAccount } from '../mock/users.mock';

const KEY = 'mv.session';

export class MockHttpError extends Error {
  constructor(public readonly status: number) {
    super(`HTTP ${status}`);
  }
}

export const HOME_BY_ROLE: Record<Role, string> = {
  PATIENT: '/patient/dashboard',
  DOCTOR: '/doctor/patients',
  ADMIN: '/admin/doctors',
};

/**
 * Front-end-only authentication against DUMMY accounts (core/mock/users.mock.ts).
 * When the NestJS API exists, replace the two Observable methods with HttpClient calls
 * (POST /api/auth/login, /api/auth/register) - nothing else in the app changes.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly router = inject(Router);
  private readonly accounts: MockAccount[] = [...MOCK_ACCOUNTS];
  private readonly session = signal<User | null>(this.restore());

  readonly user = this.session.asReadonly();
  readonly isLoggedIn = computed(() => this.session() !== null);
  readonly role = computed(() => this.session()?.role ?? null);

  login(email: string, password: string, remember: boolean): Observable<User> {
    return of(null).pipe(
      delay(600),
      map(() => {
        const acc = this.accounts.find((a) => a.email.toLowerCase() === email.toLowerCase() && a.password === password);
        if (!acc) throw new MockHttpError(401);
        return this.start(acc, remember);
      }),
    );
  }

  register(body: { fullName: string; email: string; password: string; role: 'PATIENT' | 'DOCTOR' }): Observable<User> {
    return of(null).pipe(
      delay(600),
      map(() => {
        if (this.accounts.some((a) => a.email.toLowerCase() === body.email.toLowerCase())) throw new MockHttpError(409);
        const acc: MockAccount = { id: `u-${Date.now()}`, ...body };
        this.accounts.push(acc);
        return this.start(acc, false);
      }),
    );
  }

  logout(): void {
    this.session.set(null);
    this.write(null, false);
    void this.router.navigate(['/login']);
  }

  homePath(): string {
    const role = this.role();
    return role ? HOME_BY_ROLE[role] : '/login';
  }

  private start(acc: MockAccount, remember: boolean): User {
    const { password: _pw, ...user } = acc;
    this.session.set(user);
    this.write(user, remember);
    return user;
  }

  private write(user: User | null, remember: boolean) {
    try {
      sessionStorage.removeItem(KEY);
      localStorage.removeItem(KEY);
      if (user) (remember ? localStorage : sessionStorage).setItem(KEY, JSON.stringify(user));
    } catch {
      /* storage unavailable: session lives in memory only */
    }
  }

  private restore(): User | null {
    try {
      const raw = sessionStorage.getItem(KEY) ?? localStorage.getItem(KEY);
      return raw ? (JSON.parse(raw) as User) : null;
    } catch {
      return null;
    }
  }
}
