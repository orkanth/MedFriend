import { Routes } from '@angular/router';

export const ADMIN_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'doctors' },
  { path: 'doctors', title: 'Doctors', loadComponent: () => import('./doctors/doctors.component').then((m) => m.DoctorsComponent) },
];
