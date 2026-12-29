import { Injectable, computed, signal } from '@angular/core';
import { Alert, DashboardData, Gap, HealthDocument, Trend } from '../../shared/models/health.models';
import { flagFor, sortTrends } from '../../shared/utils/trend.util';
import { MOCK_ALERTS, MOCK_DOCUMENTS, MOCK_GAPS, MOCK_TRENDS } from '../mock/health.mock';

/**
 * The patient's own health data (DUMMY, in memory). Components read these signals and call
 * the methods; when the API exists, back them with HttpClient + toSignal.
 */
@Injectable({ providedIn: 'root' })
export class HealthDataService {
  private readonly _documents = signal<HealthDocument[]>(structuredClone(MOCK_DOCUMENTS));
  private readonly _alerts = signal<Alert[]>(structuredClone(MOCK_ALERTS));
  private readonly _gaps = signal<Gap[]>(structuredClone(MOCK_GAPS));
  private readonly _trends = signal<Trend[]>(structuredClone(MOCK_TRENDS));

  readonly documents = this._documents.asReadonly();
  readonly alerts = this._alerts.asReadonly();
  readonly gaps = this._gaps.asReadonly();
  readonly trends = computed(() => sortTrends(this._trends()));
  readonly openAlertCount = computed(() => this._alerts().filter((a) => !a.seen).length);

  readonly dashboard = computed<DashboardData>(() => {
    const docs = this._documents();
    const latest = docs.map((d) => d.reportDate).sort().at(-1);
    const days = latest ? Math.max(0, Math.round((Date.now() - new Date(latest).getTime()) / 86_400_000)) : 0;
    return {
      counts: { documents: docs.length, openAlerts: this.openAlertCount(), testsTracked: this._trends().length, daysSinceUpload: days },
      trends: this.trends().slice(0, 4),
      alerts: this._alerts().filter((a) => !a.seen).slice(0, 3),
      nextSteps: this._gaps().slice(0, 3),
      recentDocuments: docs.slice(0, 5),
    };
  });

  document(id: string): HealthDocument | undefined {
    return this._documents().find((d) => d.id === id);
  }

  markAlertSeen(id: string): void {
    this._alerts.update((list) => list.map((a) => (a.id === id ? { ...a, seen: true } : a)));
  }

  confirmDocument(id: string): void {
    this._documents.update((list) =>
      list.map((d) => (d.id === id ? { ...d, observations: d.observations.map((o) => ({ ...o, confirmed: true })) } : d)),
    );
  }

  updateObservation(docId: string, obsId: string, value: number): void {
    this._documents.update((list) =>
      list.map((d) =>
        d.id !== docId
          ? d
          : { ...d, observations: d.observations.map((o) => (o.id === obsId ? { ...o, value, flag: flagFor(value, o.refLow, o.refHigh), confirmed: true } : o)) },
      ),
    );
  }

  addDocument(doc: HealthDocument): void {
    this._documents.update((list) => [doc, ...list]);
    // a kidney test closes the matching "missing" suggestion
    if (doc.observations.some((o) => /creatinine|egfr/i.test(o.name))) {
      this._gaps.update((g) => g.filter((x) => x.id !== 'gap-kidney'));
    }
  }

  removeGap(id: string): void {
    this._gaps.update((g) => g.filter((x) => x.id !== id));
  }
}
