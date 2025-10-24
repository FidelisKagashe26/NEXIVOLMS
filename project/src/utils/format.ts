export function fmtApy(s?: string) {
  if (!s && s !== '0') return '';
  const n = Number(s) * 100;
  if (Number.isNaN(n)) return s || '';
  return `${n.toFixed(2)}%`;
}
export function fmtDateTime(iso?: string) {
  if (!iso) return '';
  try {
    const d = new Date(iso);
    return d.toLocaleString();
  } catch { return iso; }
}
