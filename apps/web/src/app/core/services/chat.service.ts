import { Injectable } from '@angular/core';
import { Observable, delay, of } from 'rxjs';
import { ChatMessage } from '../../shared/models/health.models';

const C_A1C = [{ title: 'HbA1c & Glucose Report', date: '16 Dec 2026' }, { title: 'HbA1c & Lipid Report - Sep', date: '18 Sep 2026' }];
const C_LIPID = [{ title: 'Lipid Profile', date: '16 Dec 2026' }, { title: 'HbA1c & Lipid Report - Sep', date: '18 Sep 2026' }];

/**
 * DUMMY assistant: canned answers picked by keyword.
 * The real version calls POST /api/ai/chat (NestJS -> AI service RAG over the patient's records).
 */
@Injectable({ providedIn: 'root' })
export class ChatService {
  ask(question: string, mode: 'PATIENT' | 'DOCTOR'): Observable<ChatMessage> {
    return of(this.answer(question.toLowerCase(), mode)).pipe(delay(1100));
  }

  private answer(q: string, mode: 'PATIENT' | 'DOCTOR'): ChatMessage {
    const doctor = mode === 'DOCTOR';
    if (/a1c|sugar|glucose|diabet/.test(q)) {
      return {
        role: 'assistant',
        text: doctor
          ? 'Glycaemic control is worsening. HbA1c 6.1 → 6.3 → 6.5 → 6.9 % over 9 months (mean 6.45, +0.27 per quarter). Fasting glucose 98 → 121 mg/dL. Metformin 500 mg BD started 02 Dec, so it is too early to judge response. No eGFR or creatinine on file in 12 months.'
          : 'Yes, it has been rising over the last 9 months. Your HbA1c went from 6.1% in March to 6.9% in your report of 16 Dec. A level of 6.5% or higher is in the range doctors usually look into further.',
        steps: doctor
          ? ['Check renal function before any metformin dose change.', 'Consider repeating HbA1c in 3 months.']
          : ['Book a visit with your doctor and bring this report.', 'Ask whether your Metformin dose should be reviewed.', 'Upload a kidney function test - it is missing from your records.'],
        citations: C_A1C,
      };
    }
    if (/ldl|cholesterol|lipid|statin/.test(q)) {
      return {
        role: 'assistant',
        text: doctor
          ? 'LDL 118 → 125 → 132 → 148 mg/dL: four consecutive increases (+25% since March). Total cholesterol 224, triglycerides 162, HDL 44. No lipid-lowering therapy on record.'
          : 'Your LDL ("bad") cholesterol has gone up at each test this year, from 118 to 148 mg/dL. The usual target for most adults is below 100 mg/dL.',
        steps: ['Discuss cardiovascular risk and diet with your doctor.', 'Repeat the lipid profile in about 3 months.'],
        citations: C_LIPID,
      };
    }
    if (/miss|gap|forgot|should i/.test(q)) {
      return {
        role: 'assistant',
        text: 'Looking at your records, these seem to be missing: a kidney function test (you take Metformin), a yearly eye check-up report, and the doctor’s name on your December prescription.',
        steps: ['Upload a creatinine / eGFR result.', 'Add your eye check-up report if you have one.'],
        citations: [{ title: 'Prescription - Metformin', date: '02 Dec 2026' }],
      };
    }
    return {
      role: 'assistant',
      text: doctor
        ? 'Summary: 7 tests tracked. Abnormal on latest: HbA1c 6.9 %, fasting glucose 121, LDL 148, total cholesterol 224, triglycerides 162. Haemoglobin and HDL are within range. Records may be incomplete.'
        : 'Here is a quick summary: 7 tests are tracked. Five of them are above range in your latest reports (HbA1c, fasting glucose, LDL, total cholesterol and triglycerides). Haemoglobin and HDL are fine.',
      steps: ['Ask me about a specific test, for example HbA1c or LDL.'],
      citations: [{ title: 'HbA1c & Glucose Report', date: '16 Dec 2026' }, { title: 'Lipid Profile', date: '16 Dec 2026' }],
    };
  }
}
