import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HealthDataService } from '../../../core/services/health-data.service';
import { BadgeComponent } from '../../../shared/components/badge/badge.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { DocTypePipe } from '../../../shared/pipes/doc-type.pipe';
import { TonePipe } from '../../../shared/pipes/tone.pipe';

@Component({
  selector: 'app-record-detail',
  imports: [DatePipe, DecimalPipe, FormsModule, RouterLink, BadgeComponent, EmptyStateComponent, IconComponent, PageHeaderComponent, DocTypePipe, TonePipe],
  templateUrl: './record-detail.component.html',
  styleUrl: './record-detail.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecordDetailComponent {
  private readonly health = inject(HealthDataService);

  /** Bound from the route (:id) by withComponentInputBinding(). */
  readonly id = input.required<string>();

  protected readonly doc = computed(() => this.health.document(this.id()));
  protected readonly changed = computed(() => this.doc()?.observations.filter((o) => o.previousValue !== null) ?? []);
  protected readonly lowConfidence = computed(() => this.doc()?.observations.filter((o) => o.confidence < 0.7 && !o.confirmed) ?? []);
  protected readonly allConfirmed = computed(() => (this.doc()?.observations ?? []).every((o) => o.confirmed));

  protected readonly editing = signal<string | null>(null);
  protected draft = 0;

  protected edit(id: string, value: number): void {
    this.editing.set(id);
    this.draft = value;
  }

  protected save(obsId: string): void {
    if (Number.isFinite(this.draft)) this.health.updateObservation(this.id(), obsId, Number(this.draft));
    this.editing.set(null);
  }

  protected confirmAll(): void {
    this.health.confirmDocument(this.id());
  }

  protected delta(value: number, prev: number): string {
    const d = Math.round((value - prev) * 100) / 100;
    return (d > 0 ? '+' : '') + d;
  }
}
