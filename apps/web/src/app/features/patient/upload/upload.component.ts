import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CareService } from '../../../core/services/care.service';
import { UPLOAD_STAGES, UploadService } from '../../../core/services/upload.service';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { DocType } from '../../../shared/models/health.models';

const MAX_MB = 25;
const ALLOWED = ['application/pdf', 'image/jpeg', 'image/png'];

@Component({
  selector: 'app-upload',
  imports: [ReactiveFormsModule, RouterLink, IconComponent, PageHeaderComponent],
  templateUrl: './upload.component.html',
  styleUrl: './upload.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UploadComponent {
  private readonly fb = inject(FormBuilder);
  private readonly uploads = inject(UploadService);
  protected readonly care = inject(CareService);

  protected readonly stages = UPLOAD_STAGES;
  protected readonly queue = this.uploads.queue;
  protected readonly types: { key: DocType; label: string }[] = [
    { key: 'LAB_REPORT', label: 'Lab report' },
    { key: 'PRESCRIPTION', label: 'Prescription' },
    { key: 'DISCHARGE_SUMMARY', label: 'Discharge summary' },
    { key: 'IMAGING', label: 'Imaging' },
    { key: 'OTHER', label: 'Other' },
  ];

  protected readonly type = signal<DocType>('LAB_REPORT');
  protected readonly files = signal<File[]>([]);
  protected readonly errors = signal<string[]>([]);
  protected readonly dragging = signal(false);
  protected readonly hasFinished = computed(() => this.queue().some((i) => i.stage === this.stages.length - 1));

  protected readonly form = this.fb.nonNullable.group({
    reportDate: [new Date().toISOString().slice(0, 10)],
    doctor: [''], // optional
    hospital: [''], // optional
    notes: [''],
  });

  protected onPick(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.addFiles(Array.from(input.files ?? []));
    input.value = '';
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);
    this.addFiles(Array.from(event.dataTransfer?.files ?? []));
  }

  protected onDrag(event: DragEvent, over: boolean): void {
    event.preventDefault();
    this.dragging.set(over);
  }

  protected removeFile(index: number): void {
    this.files.update((f) => f.filter((_, i) => i !== index));
  }

  protected submit(): void {
    if (!this.files().length) return;
    const v = this.form.getRawValue();
    this.uploads.add(this.files(), {
      type: this.type(),
      reportDate: v.reportDate || new Date().toISOString().slice(0, 10),
      doctorName: v.doctor || undefined,
      hospitalName: v.hospital || undefined,
    });
    this.files.set([]);
  }

  protected clearFinished(): void {
    this.uploads.clearFinished();
  }

  private addFiles(list: File[]): void {
    const errors: string[] = [];
    const ok: File[] = [];
    for (const f of list) {
      if (!ALLOWED.includes(f.type)) errors.push(`${f.name}: only PDF, JPG or PNG files are allowed.`);
      else if (f.size > MAX_MB * 1024 * 1024) errors.push(`${f.name}: larger than ${MAX_MB} MB.`);
      else ok.push(f);
    }
    this.errors.set(errors);
    this.files.update((f) => [...f, ...ok]);
  }
}
