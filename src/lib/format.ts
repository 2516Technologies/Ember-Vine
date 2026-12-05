export function formatUsd(v: number | null | undefined): string {
  if (v === null || v === undefined) return '—';
  return v.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}

export function scovilleRange(min: number | null, max: number | null): string {
  if (min === null && max === null) return '—';
  if (min !== null && max !== null) return `${min.toLocaleString()}–${max.toLocaleString()} SHU`;
  const v = (min ?? max)!;
  return `${v.toLocaleString()} SHU`;
}

export function formatDate(v: string | null | undefined): string {
  if (!v) return '—';
  const d = new Date(v + (v.length === 10 ? 'T00:00:00' : ''));
  if (isNaN(d.getTime())) return v;
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}
