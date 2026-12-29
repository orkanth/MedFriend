import { Injectable, signal } from '@angular/core';
import { AdminDoctor } from '../../shared/models/health.models';
import { MOCK_ADMIN_DOCTORS } from '../mock/people.mock';

/** Admin: verify doctors before they can see any patient (DUMMY). */
@Injectable({ providedIn: 'root' })
export class AdminService {
  readonly doctors = signal<AdminDoctor[]>(structuredClone(MOCK_ADMIN_DOCTORS));

  setVerified(id: string, verified: boolean): void {
    this.doctors.update((list) => list.map((d) => (d.id === id ? { ...d, verified } : d)));
  }
}
