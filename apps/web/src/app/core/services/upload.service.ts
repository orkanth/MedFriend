import { Injectable, inject, signal } from '@angular/core';
import { DocType, HealthDocument } from '../../shared/models/health.models';
import { HealthDataService } from './health-data.service';

export const UPLOAD_STAGES = ['Uploading', 'Reading text (OCR)', 'Extracting values', 'AI comparison', 'Ready'] as const;

export interface UploadItem {
  id: string;
  fileName: string;
  sizeKb: number;
  type: DocType;
  stage: number; // index into UPLOAD_STAGES
  progress: number; // 0..100
}

export interface UploadMeta {
  type: DocType;
  reportDate: string;
  doctorName?: string;
  hospitalName?: string;
}

/**
 * Simulates the upload -> OCR -> extraction -> AI pipeline with timers (DUMMY).
 * The real version posts to the API and polls document status.
 */
@Injectable({ providedIn: 'root' })
export class UploadService {
  private readonly health = inject(HealthDataService);
  readonly queue = signal<UploadItem[]>([]);

  add(files: File[], meta: UploadMeta): void {
    for (const file of files) {
      const item: UploadItem = {
        id: crypto.randomUUID(),
        fileName: file.name,
        sizeKb: Math.max(1, Math.round(file.size / 1024)),
        type: meta.type,
        stage: 0,
        progress: 0,
      };
      this.queue.update((q) => [item, ...q]);
      this.simulate(item.id, file.name, meta);
    }
  }

  clearFinished(): void {
    this.queue.update((q) => q.filter((i) => i.stage < UPLOAD_STAGES.length - 1));
  }

  private simulate(id: string, fileName: string, meta: UploadMeta): void {
    const timer = setInterval(() => {
      let finished = false;
      this.queue.update((q) =>
        q.map((i) => {
          if (i.id !== id) return i;
          const progress = Math.min(100, i.progress + 25);
          const stage = Math.min(UPLOAD_STAGES.length - 1, Math.floor(progress / 25));
          finished = stage === UPLOAD_STAGES.length - 1;
          return { ...i, progress, stage };
        }),
      );
      if (finished) {
        clearInterval(timer);
        this.health.addDocument(this.dummyDocument(id, fileName, meta));
      }
    }, 900);
  }

  private dummyDocument(id: string, fileName: string, meta: UploadMeta): HealthDocument {
    const lab = meta.type === 'LAB_REPORT';
    return {
      id: `doc-${id.slice(0, 8)}`,
      title: fileName.replace(/\.[^.]+$/, ''),
      type: meta.type,
      reportDate: meta.reportDate,
      status: 'READY',
      ocrConfidence: 0.93,
      doctorName: meta.doctorName,
      hospitalName: meta.hospitalName,
      medications: [],
      observations: lab
        ? [
            { id: `${id}-1`, name: 'Creatinine', value: 0.9, unit: 'mg/dL', refLow: 0.7, refHigh: 1.3, flag: 'NORMAL', previousValue: null, confidence: 0.96, confirmed: false },
            { id: `${id}-2`, name: 'eGFR', value: 98, unit: 'mL/min/1.73m2', refLow: 90, refHigh: null, flag: 'NORMAL', previousValue: null, confidence: 0.95, confirmed: false },
            { id: `${id}-3`, name: 'Vitamin D', value: 24, unit: 'ng/mL', refLow: 30, refHigh: 100, flag: 'LOW', previousValue: null, confidence: 0.9, confirmed: false },
          ]
        : [],
    };
  }
}
