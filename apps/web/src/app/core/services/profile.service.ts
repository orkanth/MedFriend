import { Injectable, signal } from '@angular/core';

export interface Profile {
  phone: string;
  dob: string;
  sex: string;
  bloodGroup: string;
  allergies: string;
  conditions: string;
  registrationNo: string;
}

/** Profile fields beyond the account name/email (DUMMY, in memory). */
@Injectable({ providedIn: 'root' })
export class ProfileService {
  readonly profile = signal<Profile>({
    phone: '+27 82 555 0142',
    dob: '1984-03-14',
    sex: 'Male',
    bloodGroup: 'B+',
    allergies: 'Penicillin',
    conditions: 'Type 2 diabetes',
    registrationNo: 'REG-10022',
  });

  save(next: Profile): void {
    this.profile.set(next);
  }
}
