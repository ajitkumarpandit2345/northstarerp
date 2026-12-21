export function loadStoredState<T>(key: string, fallback: () => T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? { ...fallback(), ...(JSON.parse(raw) as Partial<T>) } : fallback();
  } catch {
    return fallback();
  }
}

export function saveStoredState<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in prototype mode
  }
}

export function downloadCsv(filename: string, headers: string[], rows: string[][]): void {
  const csv = [headers, ...rows]
    .map(row => row.map(v => `"${String(v ?? '').replaceAll('"', '""')}"`).join(','))
    .join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function buildConicDonut(
  slices: Array<{ label: string; value: number; color: string; dotClass: string }>
): { total: number; items: Array<{ label: string; value: number; pct: number; color: string; dotClass: string }>; gradient: string } {
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  let cursor = 0;
  const segments: string[] = [];
  const items = slices.map(s => {
    const pct = total ? Math.round((s.value / total) * 100) : 0;
    const start = cursor;
    cursor += pct;
    segments.push(`${s.color} ${start}% ${cursor}%`);
    return { ...s, pct };
  });
  const gradient = total ? `conic-gradient(${segments.join(', ')})` : 'conic-gradient(#e9edf3 0 100%)';
  return { total, items, gradient };
}
