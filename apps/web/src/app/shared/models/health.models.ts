export type Flag = 'LOW' | 'NORMAL' | 'HIGH';
export type Severity = 'URGENT' | 'WATCH' | 'INFO';
export type DocType = 'LAB_REPORT' | 'PRESCRIPTION' | 'DISCHARGE_SUMMARY' | 'IMAGING' | 'OTHER';
export type DocStatus = 'UPLOADED' | 'PROCESSING' | 'READY' | 'FAILED';

export interface TrendPoint {
  date: string; // YYYY-MM-DD
  value: number;
}

export interface Trend {
  name: string;
  unit: string;
  refLow: number | null;
  refHigh: number | null;
  points: TrendPoint[];
  latest: number;
  previous: number | null;
  changePct: number | null;
  direction: 'UP' | 'DOWN' | 'FLAT';
  flag: Flag;
}

export interface Observation {
  id: string;
  name: string;
  value: number;
  unit: string;
  refLow: number | null;
  refHigh: number | null;
  flag: Flag;
  previousValue: number | null;
  confidence: number; // 0..1 (OCR / extraction)
  confirmed: boolean;
}

export interface Medication {
  drug: string;
  dose: string;
  frequency: string;
}

export interface HealthDocument {
  id: string;
  title: string;
  type: DocType;
  reportDate: string;
  status: DocStatus;
  ocrConfidence: number;
  doctorName?: string;
  hospitalName?: string;
  observations: Observation[];
  medications: Medication[];
}

export interface Alert {
  id: string;
  severity: Severity;
  type: 'RANGE' | 'TREND' | 'CHANGE';
  message: string;
  createdAt: string;
  seen: boolean;
}

export interface Gap {
  id: string;
  title: string;
  reason: string;
  action: 'UPLOAD' | 'ADD_DOCTOR' | 'BOOK';
}

export interface DoctorProfile {
  id: string;
  name: string;
  speciality: string;
  hospitals: string;
}

export interface CareLink {
  id: string;
  doctor: DoctorProfile;
  status: 'ACTIVE' | 'PENDING';
}

export interface PatientRow {
  id: string;
  name: string;
  age: number;
  sex: string;
  hospital: string;
  lastUpload: string | null;
  openAlerts: number;
  status: 'ACTIVE' | 'PENDING';
}

export interface PatientRecord {
  row: PatientRow;
  bloodGroup: string;
  conditions: string[];
  medications: Medication[];
  trends: Trend[];
  documents: HealthDocument[];
  alerts: Alert[];
}

export interface DashboardData {
  counts: { documents: number; openAlerts: number; testsTracked: number; daysSinceUpload: number };
  trends: Trend[];
  alerts: Alert[];
  nextSteps: Gap[];
  recentDocuments: HealthDocument[];
}

export interface Citation {
  title: string;
  date: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
  citations?: Citation[];
  steps?: string[];
}

export interface ShareLink {
  id: string;
  token: string;
  tests: string[];
  createdAt: string;
  expiresAt: string;
  hasPin: boolean;
  views: number;
  revoked: boolean;
}

export interface SharedSnapshot {
  generatedAt: string;
  expiresAt: string;
  patientName: string | null;
  trends: Trend[];
}

export interface AdminDoctor {
  id: string;
  name: string;
  email: string;
  speciality: string;
  registrationNo: string;
  registeredAt: string;
  verified: boolean;
}
