import { AdminDoctor, CareLink, DoctorProfile, PatientRow } from '../../shared/models/health.models';

/** DUMMY directory of verified doctors the patient can choose from. */
export const MOCK_DOCTOR_DIRECTORY: DoctorProfile[] = [
  { id: 'dr-mehta', name: 'Dr. A. Mehta', speciality: 'Cardiology', hospitals: 'City General Hospital' },
  { id: 'dr-naidoo', name: 'Dr. L. Naidoo', speciality: 'General practice', hospitals: 'City General Hospital' },
  { id: 'dr-iyer', name: 'Dr. P. Iyer', speciality: 'Nephrology', hospitals: 'Greenview Clinic' },
  { id: 'dr-khan', name: 'Dr. S. Khan', speciality: 'Endocrinology', hospitals: 'Greenview Clinic' },
];

export const MOCK_HOSPITALS = ['City General Hospital', 'Greenview Clinic', 'Riverside Medical Centre'];

export const MOCK_CARE_LINKS: CareLink[] = [
  { id: 'cl-1', doctor: MOCK_DOCTOR_DIRECTORY[0], status: 'ACTIVE' },
  { id: 'cl-2', doctor: MOCK_DOCTOR_DIRECTORY[3], status: 'PENDING' },
];

export const MOCK_PATIENT_ROWS: PatientRow[] = [
  { id: 'pt-1', name: 'Rahul Verma', age: 42, sex: 'Male', hospital: 'City General Hospital', lastUpload: '2026-12-16', openAlerts: 3, status: 'ACTIVE' },
  { id: 'pt-2', name: 'Sunita Rao', age: 58, sex: 'Female', hospital: 'City General Hospital', lastUpload: '2026-12-11', openAlerts: 1, status: 'ACTIVE' },
  { id: 'pt-3', name: 'Thabo Nkosi', age: 35, sex: 'Male', hospital: 'Greenview Clinic', lastUpload: '2026-12-04', openAlerts: 0, status: 'ACTIVE' },
  { id: 'pt-4', name: 'Meera Iyer', age: 67, sex: 'Female', hospital: 'City General Hospital', lastUpload: '2026-11-27', openAlerts: 2, status: 'ACTIVE' },
  { id: 'pt-5', name: 'Daniel Okafor', age: 49, sex: 'Male', hospital: 'Greenview Clinic', lastUpload: '2026-11-18', openAlerts: 0, status: 'ACTIVE' },
  { id: 'pt-6', name: 'Priya Nair', age: 29, sex: 'Female', hospital: 'City General Hospital', lastUpload: null, openAlerts: 0, status: 'PENDING' },
];

export const MOCK_ADMIN_DOCTORS: AdminDoctor[] = [
  { id: 'ad-1', name: 'Dr. S. Khan', email: 'pending.doctor@medfriend.app', speciality: 'Endocrinology', registrationNo: 'REG-20418', registeredAt: '2026-12-20', verified: false },
  { id: 'ad-2', name: 'Dr. T. Dlamini', email: 't.dlamini@example.com', speciality: 'Paediatrics', registrationNo: 'REG-20977', registeredAt: '2026-12-22', verified: false },
  { id: 'ad-3', name: 'Dr. R. Pillay', email: 'r.pillay@example.com', speciality: 'Radiology', registrationNo: 'REG-21310', registeredAt: '2026-12-26', verified: false },
  { id: 'ad-4', name: 'Dr. A. Mehta', email: 'demo.doctor@medfriend.app', speciality: 'Cardiology', registrationNo: 'REG-10022', registeredAt: '2026-06-02', verified: true },
  { id: 'ad-5', name: 'Dr. L. Naidoo', email: 'l.naidoo@example.com', speciality: 'General practice', registrationNo: 'REG-10871', registeredAt: '2026-08-14', verified: true },
];
