import { Routes } from '@angular/router';

export const DOCTOR_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'patients' },
  { path: 'patients', title: 'My Patients', loadComponent: () => import('./patients/patients.component').then((m) => m.PatientsComponent) },
  { path: 'patients/:id', title: 'Patient', loadComponent: () => import('./patient-detail/patient-detail.component').then((m) => m.PatientDetailComponent) },
];
