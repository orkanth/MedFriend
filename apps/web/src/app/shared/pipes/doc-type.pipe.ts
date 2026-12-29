import { Pipe, PipeTransform } from '@angular/core';

const LABELS: Record<string, string> = {
  LAB_REPORT: 'Lab report',
  PRESCRIPTION: 'Prescription',
  DISCHARGE_SUMMARY: 'Discharge summary',
  IMAGING: 'Imaging',
  OTHER: 'Other',
};

@Pipe({ name: 'docType' })
export class DocTypePipe implements PipeTransform {
  transform(type: string): string {
    return LABELS[type] ?? type;
  }
}
