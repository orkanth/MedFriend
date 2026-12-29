import { Routes } from '@angular/router';

/** Patient feature routes - each screen is lazy loaded. */
export const PATIENT_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  { path: 'dashboard', title: 'Dashboard', loadComponent: () => import('./dashboard/dashboard.component').then((m) => m.DashboardComponent) },
  { path: 'records', title: 'My Records', loadComponent: () => import('./records/records.component').then((m) => m.RecordsComponent) },
  { path: 'records/:id', title: 'Record', loadComponent: () => import('./record-detail/record-detail.component').then((m) => m.RecordDetailComponent) },
  { path: 'upload', title: 'Upload', loadComponent: () => import('./upload/upload.component').then((m) => m.UploadComponent) },
  { path: 'alerts', title: 'Alerts', loadComponent: () => import('./alerts/alerts.component').then((m) => m.AlertsComponent) },
  { path: 'assistant', title: 'AI Assistant', loadComponent: () => import('./assistant/assistant.component').then((m) => m.AssistantComponent) },
  { path: 'share', title: 'Share', loadComponent: () => import('./share/share.component').then((m) => m.ShareComponent) },
  { path: 'care-team', title: 'Care Team', loadComponent: () => import('./care-team/care-team.component').then((m) => m.CareTeamComponent) },
];
