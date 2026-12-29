import { Route } from '@angular/router';
import { authGuard, guestGuard, homeRedirectGuard, roleGuard } from './core/auth/auth.guard';
import { ShellComponent } from './core/layout/shell/shell.component';

export const appRoutes: Route[] = [
  // ---- public ----
  {
    path: 'login',
    canActivate: [guestGuard],
    title: 'Sign in - MedFriend',
    loadComponent: () => import('./features/auth/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'register',
    canActivate: [guestGuard],
    title: 'Create account - MedFriend',
    loadComponent: () => import('./features/auth/register/register.component').then((m) => m.RegisterComponent),
  },
  {
    path: 'shared/:token',
    title: 'Shared health summary - MedFriend',
    loadComponent: () => import('./features/shared-view/shared-view.component').then((m) => m.SharedViewComponent),
  },

  // ---- signed in: everything renders inside the shell (sidebar + topbar) ----
  {
    path: '',
    component: ShellComponent,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', canActivate: [homeRedirectGuard], children: [] },
      {
        path: 'patient',
        canActivate: [roleGuard('PATIENT')],
        loadChildren: () => import('./features/patient/patient.routes').then((m) => m.PATIENT_ROUTES),
      },
      {
        path: 'doctor',
        canActivate: [roleGuard('DOCTOR')],
        loadChildren: () => import('./features/doctor/doctor.routes').then((m) => m.DOCTOR_ROUTES),
      },
      {
        path: 'admin',
        canActivate: [roleGuard('ADMIN')],
        loadChildren: () => import('./features/admin/admin.routes').then((m) => m.ADMIN_ROUTES),
      },
      {
        path: 'profile',
        title: 'Profile - MedFriend',
        loadComponent: () => import('./features/profile/profile.component').then((m) => m.ProfileComponent),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
