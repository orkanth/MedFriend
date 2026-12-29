import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TrendPoint } from '../../models/health.models';

/** Dependency-free SVG line chart with an optional shaded "normal range" band. */
@Component({
  selector: 'app-line-chart',
  templateUrl: './line-chart.component.html',
  styleUrl: './line-chart.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LineChartComponent {
  readonly points = input.required<TrendPoint[]>();
  readonly refLow = input<number | null>(null);
  readonly refHigh = input<number | null>(null);
  readonly unit = input('');
  readonly name = input('Trend');
  readonly color = input('#1d4ed8');

  protected readonly W = 480;
  protected readonly H = 220;
  private readonly L = 46;
  private readonly R = 16;
  private readonly T = 26;
  private readonly B = 30;

  protected readonly model = computed(() => {
    const pts = this.points();
    const lo = this.refLow();
    const hi = this.refHigh();
    const vals = pts.map((p) => p.value);
    let min = Math.min(...vals, lo ?? Infinity);
    let max = Math.max(...vals, hi ?? -Infinity);
    const pad = (max - min || 1) * 0.15;
    min -= pad;
    max += pad;

    const { W, H, L, R, T, B } = { W: this.W, H: this.H, L: this.L, R: this.R, T: this.T, B: this.B };
    const x = (i: number) => L + 24 + (W - L - R - 48) * (pts.length === 1 ? 0.5 : i / (pts.length - 1));
    const y = (v: number) => T + (H - T - B) * (1 - (v - min) / (max - min));
    const decimals = max - min < 10 ? 1 : 0;

    const ticks = [0, 1, 2, 3, 4].map((k) => {
      const v = min + ((max - min) * k) / 4;
      return { y: y(v), label: v.toFixed(decimals) };
    });
    const dots = pts.map((p, i) => ({
      x: x(i),
      y: y(p.value),
      value: p.value,
      label: new Date(p.date + 'T00:00:00Z').toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' }),
      full: new Date(p.date + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }),
      out: (hi !== null && p.value > hi) || (lo !== null && p.value < lo),
      last: i === pts.length - 1,
      showLabel: pts.length <= 8 || i % Math.ceil(pts.length / 8) === 0,
    }));
    const line = dots.map((d, i) => `${i ? 'L' : 'M'}${d.x.toFixed(1)},${d.y.toFixed(1)}`).join(' ');
    const base = H - B;
    const area = `${line} L${dots[dots.length - 1].x.toFixed(1)},${base} L${dots[0].x.toFixed(1)},${base} Z`;
    const bandTop = hi !== null ? y(hi) : T;
    const bandBottom = lo !== null ? y(lo) : base;

    return { ticks, dots, line, area, band: lo !== null || hi !== null ? { top: bandTop, height: Math.max(0, bandBottom - bandTop) } : null, W, H, L, R, base };
  });

  protected readonly summary = computed(() => {
    const p = this.points();
    return `${this.name()}: ${p.length} results, latest ${p[p.length - 1]?.value} ${this.unit()}`;
  });
}
