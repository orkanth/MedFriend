import { Flag, Trend, TrendPoint } from '../models/health.models';

export function flagFor(value: number, low: number | null, high: number | null): Flag {
  if (high !== null && value > high) return 'HIGH';
  if (low !== null && value < low) return 'LOW';
  return 'NORMAL';
}

/** Builds a Trend (latest, previous, % change, flag) from raw points. */
export function buildTrend(name: string, unit: string, refLow: number | null, refHigh: number | null, points: TrendPoint[]): Trend {
  const last = points[points.length - 1];
  const prev = points.length > 1 ? points[points.length - 2] : null;
  const changePct = prev && prev.value !== 0 ? Math.round(((last.value - prev.value) / prev.value) * 1000) / 10 : null;
  return {
    name,
    unit,
    refLow,
    refHigh,
    points,
    latest: last.value,
    previous: prev?.value ?? null,
    changePct,
    direction: !prev || last.value === prev.value ? 'FLAT' : last.value > prev.value ? 'UP' : 'DOWN',
    flag: flagFor(last.value, refLow, refHigh),
  };
}

/** Abnormal tests first, then alphabetical. */
export function sortTrends(trends: Trend[]): Trend[] {
  return [...trends].sort((a, b) => Number(b.flag !== 'NORMAL') - Number(a.flag !== 'NORMAL') || a.name.localeCompare(b.name));
}

export function trendLabel(t: Trend): string {
  if (t.flag === 'HIGH') return t.direction === 'UP' ? 'Rising' : 'High';
  if (t.flag === 'LOW') return t.direction === 'DOWN' ? 'Falling' : 'Low';
  return 'In range';
}

export function targetText(t: Trend): string {
  if (t.refLow !== null && t.refHigh !== null) return `Target ${t.refLow} - ${t.refHigh}`;
  if (t.refHigh !== null) return `Target below ${t.refHigh}`;
  if (t.refLow !== null) return `Target above ${t.refLow}`;
  return '';
}
