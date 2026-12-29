import { User } from '../../shared/models/user.models';

/** DUMMY accounts for the front-end-only build. Replace with the real API later. */
export interface MockAccount extends User {
  password: string;
}

export const MOCK_ACCOUNTS: MockAccount[] = [
  { id: 'u-patient', email: 'demo.patient@medfriend.app', password: 'Demo@1234', fullName: 'Rahul Verma', role: 'PATIENT' },
  { id: 'u-doctor', email: 'demo.doctor@medfriend.app', password: 'Demo@1234', fullName: 'Dr. A. Mehta', role: 'DOCTOR', speciality: 'Cardiology' },
  { id: 'u-admin', email: 'admin@medfriend.app', password: 'Demo@1234', fullName: 'Site Admin', role: 'ADMIN' },
];
