import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HealthDataService } from '../../../core/services/health-data.service';
import { ShareService } from '../../../core/services/share.service';
import { BadgeComponent } from '../../../shared/components/badge/badge.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { LineChartComponent } from '../../../shared/components/line-chart/line-chart.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { ShareLink } from '../../../shared/models/health.models';

@Component({
  selector: 'app-share',
  imports: [DatePipe, ReactiveFormsModule, BadgeComponent, IconComponent, LineChartComponent, PageHeaderComponent],
  templateUrl: './share.component.html',
  styleUrl: './share.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShareComponent {
  private readonly fb = inject(FormBuilder);
  private readonly health = inject(HealthDataService);
  protected readonly shares = inject(ShareService);

  protected readonly trends = this.health.trends;
  protected readonly selected = signal<string[]>(['HbA1c', 'LDL cholesterol']);
  protected readonly preview = computed(() => this.trends().filter((t) => this.selected().includes(t.name)).slice(0, 2));
  protected readonly created = signal<ShareLink | null>(null);
  protected readonly copied = signal(false);

  protected readonly form = this.fb.nonNullable.group({
    expiresInDays: [7],
    showName: [false],
    pin: ['', [Validators.pattern(/^\d{4}$/)]],
  });

  protected readonly never = ['Doctor names', 'Hospital / lab', 'File names', 'Report text', 'Patient ID', 'Prescriptions'];

  protected toggle(name: string): void {
    this.selected.update((s) => (s.includes(name) ? s.filter((n) => n !== name) : [...s, name]));
  }

  protected create(): void {
    if (this.form.invalid || !this.selected().length) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    this.created.set(this.shares.create({ tests: this.selected(), expiresInDays: Number(v.expiresInDays), showName: v.showName, pin: v.pin || undefined }));
    this.copied.set(false);
  }

  protected url(link: ShareLink): string {
    return `${location.origin}/shared/${link.token}`;
  }

  protected status(l: ShareLink): { tone: 'green' | 'gray' | 'red'; text: string } {
    if (l.revoked) return { tone: 'red', text: 'Revoked' };
    return new Date(l.expiresAt) < new Date() ? { tone: 'gray', text: 'Expired' } : { tone: 'green', text: 'Active' };
  }

  protected async copy(link: ShareLink): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.url(link));
      this.copied.set(true);
    } catch {
      this.copied.set(false);
    }
  }

  protected revoke(link: ShareLink): void {
    this.shares.revoke(link.id);
    if (this.created()?.id === link.id) this.created.set(null);
  }
}
