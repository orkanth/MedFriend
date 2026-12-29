import { Alert, Gap, HealthDocument, Observation, Trend } from '../../shared/models/health.models';
import { buildTrend, flagFor } from '../../shared/utils/trend.util';

/** DUMMY health data for the patient "Rahul Verma". */
const D = ['2026-03-12', '2026-06-10', '2026-09-18', '2026-12-16'];
const series = (vals: number[]) => vals.map((value, i) => ({ date: D[i], value }));

export const MOCK_TRENDS: Trend[] = [
  buildTrend('HbA1c', '%', 4.0, 5.6, series([6.1, 6.3, 6.5, 6.9])),
  buildTrend('LDL cholesterol', 'mg/dL', null, 100, series([118, 125, 132, 148])),
  buildTrend('Fasting glucose', 'mg/dL', 70, 99, series([98, 104, 108, 121])),
  buildTrend('Total cholesterol', 'mg/dL', null, 200, series([195, 205, 212, 224])),
  buildTrend('Triglycerides', 'mg/dL', null, 150, series([140, 150, 155, 162])),
  buildTrend('HDL cholesterol', 'mg/dL', 40, null, series([45, 44, 44, 44])),
  buildTrend('Haemoglobin', 'g/dL', 13.0, 17.0, series([13.4, 13.5, 13.5, 13.6])),
];

const trend = (name: string) => MOCK_TRENDS.find((t) => t.name === name)!;

/** Builds the extracted-value rows for one report date from the trend series. */
function observationsFor(date: string, names: string[], lowConfidence: string[] = []): Observation[] {
  return names.map((name, i) => {
    const t = trend(name);
    const idx = t.points.findIndex((p) => p.date === date);
    const value = t.points[idx].value;
    return {
      id: `${date}-${i}`,
      name,
      value,
      unit: t.unit,
      refLow: t.refLow,
      refHigh: t.refHigh,
      flag: flagFor(value, t.refLow, t.refHigh),
      previousValue: idx > 0 ? t.points[idx - 1].value : null,
      confidence: lowConfidence.includes(name) ? 0.62 : 0.94 + (i % 4) / 100,
      confirmed: !lowConfidence.includes(name),
    };
  });
}

const GLUCOSE = ['HbA1c', 'Fasting glucose', 'Haemoglobin'];
const LIPIDS = ['Total cholesterol', 'LDL cholesterol', 'HDL cholesterol', 'Triglycerides'];

export const MOCK_DOCUMENTS: HealthDocument[] = [
  { id: 'doc-1', title: 'HbA1c & Glucose Report', type: 'LAB_REPORT', reportDate: '2026-12-16', status: 'READY', ocrConfidence: 0.98, hospitalName: 'City General Hospital', doctorName: 'Dr. A. Mehta', observations: observationsFor('2026-12-16', GLUCOSE), medications: [] },
  { id: 'doc-2', title: 'Lipid Profile', type: 'LAB_REPORT', reportDate: '2026-12-16', status: 'READY', ocrConfidence: 0.95, hospitalName: 'City General Hospital', observations: observationsFor('2026-12-16', LIPIDS, ['Triglycerides']), medications: [] },
  { id: 'doc-3', title: 'Prescription - Metformin', type: 'PRESCRIPTION', reportDate: '2026-12-02', status: 'READY', ocrConfidence: 0.91, observations: [], medications: [{ drug: 'Metformin', dose: '500mg', frequency: 'Twice daily' }] },
  { id: 'doc-4', title: 'Chest X-ray Report', type: 'IMAGING', reportDate: '2026-11-21', status: 'READY', ocrConfidence: 0.62, hospitalName: 'Greenview Clinic', observations: [], medications: [] },
  { id: 'doc-5', title: 'HbA1c & Lipid Report - Sep', type: 'LAB_REPORT', reportDate: '2026-09-18', status: 'READY', ocrConfidence: 0.97, observations: observationsFor('2026-09-18', [...GLUCOSE, ...LIPIDS]), medications: [] },
  { id: 'doc-6', title: 'HbA1c & Lipid Report - Jun', type: 'LAB_REPORT', reportDate: '2026-06-10', status: 'READY', ocrConfidence: 0.97, observations: observationsFor('2026-06-10', [...GLUCOSE, ...LIPIDS]), medications: [] },
  { id: 'doc-7', title: 'HbA1c & Lipid Report - Mar', type: 'LAB_REPORT', reportDate: '2026-03-12', status: 'READY', ocrConfidence: 0.98, observations: observationsFor('2026-03-12', [...GLUCOSE, ...LIPIDS]), medications: [] },
];

export const MOCK_ALERTS: Alert[] = [
  { id: 'al-1', severity: 'URGENT', type: 'RANGE', message: 'HbA1c is 6.9 %, above the reference limit of 5.6. Previous: 6.5 % on 18 Sep 2026. It is now above the usual diagnostic threshold of 6.5 %, so please book a review with your doctor.', createdAt: '2026-12-16', seen: false },
  { id: 'al-2', severity: 'WATCH', type: 'TREND', message: 'LDL cholesterol has risen for 4 results in a row (118 → 125 → 132 → 148 mg/dL). The target for most adults is below 100 mg/dL.', createdAt: '2026-12-16', seen: false },
  { id: 'al-3', severity: 'INFO', type: 'CHANGE', message: 'New prescription added: Metformin 500 mg, twice daily. Your fasting glucose was 108 mg/dL before this prescription, so we will track the change.', createdAt: '2026-12-02', seen: false },
  { id: 'al-4', severity: 'INFO', type: 'CHANGE', message: 'Haemoglobin is stable at 13.6 g/dL, within the normal range.', createdAt: '2026-09-18', seen: true },
];

export const MOCK_GAPS: Gap[] = [
  { id: 'gap-kidney', title: 'Kidney function test', reason: 'You take Metformin and there is no creatinine / eGFR result in the last 12 months.', action: 'UPLOAD' },
  { id: 'gap-eye', title: 'Eye check-up report', reason: 'A yearly eye screening is usually advised when blood sugar is raised.', action: 'UPLOAD' },
  { id: 'gap-rx', title: "Doctor's name on prescription", reason: 'The 02 Dec prescription has no doctor linked.', action: 'ADD_DOCTOR' },
  { id: 'gap-book', title: 'Review your HbA1c with a doctor', reason: 'Your HbA1c has risen at every test this year.', action: 'BOOK' },
];
