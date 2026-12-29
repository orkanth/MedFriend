import { Injectable, signal } from '@angular/core';
import { CareLink, DoctorProfile } from '../../shared/models/health.models';
import { MOCK_CARE_LINKS, MOCK_DOCTOR_DIRECTORY, MOCK_HOSPITALS } from '../mock/people.mock';

/** The patient's care team and the doctor directory (DUMMY). Choosing a doctor IS the consent. */
@Injectable({ providedIn: 'root' })
export class CareService {
  private readonly _links = signal<CareLink[]>(structuredClone(MOCK_CARE_LINKS));
  readonly links = this._links.asReadonly();
  readonly hospitals = MOCK_HOSPITALS;
  readonly doctors: DoctorProfile[] = MOCK_DOCTOR_DIRECTORY;

  directory(query: string): DoctorProfile[] {
    const q = query.trim().toLowerCase();
    const linked = new Set(this._links().map((l) => l.doctor.id));
    return this.doctors.filter((d) => !linked.has(d.id) && (!q || `${d.name} ${d.speciality} ${d.hospitals}`.toLowerCase().includes(q)));
  }

  grant(doctor: DoctorProfile): void {
    this._links.update((l) => [...l, { id: `cl-${Date.now()}`, doctor, status: 'ACTIVE' }]);
  }

  approve(id: string): void {
    this._links.update((l) => l.map((x) => (x.id === id ? { ...x, status: 'ACTIVE' } : x)));
  }

  revoke(id: string): void {
    this._links.update((l) => l.filter((x) => x.id !== id));
  }
}
