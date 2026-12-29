import { Injectable, inject, signal } from '@angular/core';
import { Observable, delay, of } from 'rxjs';
import { ShareLink, SharedSnapshot } from '../../shared/models/health.models';
import { AuthService } from '../auth/auth.service';
import { HealthDataService } from './health-data.service';

export interface CreateShareOptions {
  tests: string[];
  expiresInDays: number;
  showName: boolean;
  pin?: string;
}

export type OpenResult =
  | { status: 'ok'; snapshot: SharedSnapshot }
  | { status: 'pin-required' }
  | { status: 'wrong-pin' }
  | { status: 'invalid' };

interface Stored {
  link: ShareLink;
  snapshot: SharedSnapshot;
  pin?: string;
}

const KEY = 'mv.shares';

/**
 * A share link is a frozen SNAPSHOT of graph data only - no doctor, hospital, file or patient id.
 * DUMMY storage: localStorage, so a link also opens in a second browser tab.
 */
@Injectable({ providedIn: 'root' })
export class ShareService {
  private readonly health = inject(HealthDataService);
  private readonly auth = inject(AuthService);
  private readonly store = signal<Stored[]>(this.load());

  readonly links = () => this.store().map((s) => s.link);

  create(opts: CreateShareOptions): ShareLink {
    const trends = this.health.trends().filter((t) => opts.tests.includes(t.name));
    const now = new Date();
    const expires = new Date(now.getTime() + opts.expiresInDays * 86_400_000);
    const token = crypto.randomUUID().replace(/-/g, '') + crypto.randomUUID().replace(/-/g, '').slice(0, 12);
    const link: ShareLink = {
      id: crypto.randomUUID(),
      token,
      tests: opts.tests,
      createdAt: now.toISOString(),
      expiresAt: expires.toISOString(),
      hasPin: !!opts.pin,
      views: 0,
      revoked: false,
    };
    const snapshot: SharedSnapshot = {
      generatedAt: now.toISOString(),
      expiresAt: expires.toISOString(),
      patientName: opts.showName ? (this.auth.user()?.fullName ?? null) : null,
      trends: structuredClone(trends),
    };
    this.save([{ link, snapshot, pin: opts.pin }, ...this.store()]);
    return link;
  }

  revoke(id: string): void {
    this.save(this.store().map((s) => (s.link.id === id ? { ...s, link: { ...s.link, revoked: true } } : s)));
  }

  /** Public view (no login). Unknown, expired and revoked links look identical. */
  open(token: string, pin?: string): Observable<OpenResult> {
    const found = this.store().find((s) => s.link.token === token);
    let result: OpenResult;
    if (!found || found.link.revoked || new Date(found.link.expiresAt) < new Date()) result = { status: 'invalid' };
    else if (found.pin && !pin) result = { status: 'pin-required' };
    else if (found.pin && found.pin !== pin) result = { status: 'wrong-pin' };
    else {
      this.save(this.store().map((s) => (s === found ? { ...s, link: { ...s.link, views: s.link.views + 1 } } : s)));
      result = { status: 'ok', snapshot: found.snapshot };
    }
    return of(result).pipe(delay(400));
  }

  private save(next: Stored[]): void {
    this.store.set(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  }

  private load(): Stored[] {
    try {
      return JSON.parse(localStorage.getItem(KEY) ?? '[]') as Stored[];
    } catch {
      return [];
    }
  }
}
