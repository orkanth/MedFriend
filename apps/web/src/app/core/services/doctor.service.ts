import { Injectable, signal } from '@angular/core';
import { PatientRecord, PatientRow, Trend } from '../../shared/models/health.models';
import { buildTrend } from '../../shared/utils/trend.util';
import { MOCK_ALERTS, MOCK_DOCUMENTS, MOCK_TRENDS } from '../mock/health.mock';
import { MOCK_PATIENT_ROWS } from '../mock/people.mock';

/** Doctor view of linked patients (DUMMY). The real API returns only patients with an ACTIVE consent link. */
@Injectable({ providedIn: 'root' })
export class DoctorService {
  readonly patients = signal<PatientRow[]>(structuredClone(MOCK_PATIENT_ROWS));

  requestLink(email: string): string {
    return `If a patient with ${email} exists, they have been asked to approve your access.`;
  }

  record(id: string): PatientRecord | undefined {
    const row = this.patients().find((p) => p.id === id);
    if (!row || row.status !== 'ACTIVE') return undefined;
    const factor = id === 'pt-1' ? 1 : 0.85 + (Number(id.slice(-1)) % 4) * 0.07; // other patients: scaled variations
    const trends: Trend[] = MOCK_TRENDS.map((t) =>
      id === 'pt-1' ? t : buildTrend(t.name, t.unit, t.refLow, t.refHigh, t.points.map((p) => ({ ...p, value: Math.round(p.value * factor * 10) / 10 }))),
    );
    return {
      row,
      bloodGroup: id === 'pt-1' ? 'B+' : 'O+',
      conditions: id === 'pt-1' ? ['Type 2 diabetes (patient reported)'] : ['Hypertension'],
      medications: id === 'pt-1' ? [{ drug: 'Metformin', dose: '500mg', frequency: 'Twice daily' }] : [{ drug: 'Amlodipine', dose: '5mg', frequency: 'Once daily' }],
      trends,
      documents: MOCK_DOCUMENTS.slice(0, id === 'pt-1' ? 5 : 3),
      alerts: MOCK_ALERTS.filter((a) => !a.seen).slice(0, row.openAlerts),
    };
  }
}
