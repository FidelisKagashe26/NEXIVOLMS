export const fmt = {
  money(v: number | string): string {
    const n = typeof v === 'string' ? Number(v) : v
    return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(n || 0)
  },
  date(d?: string | Date | null): string {
    if (!d) return ''
    const dt = typeof d === 'string' ? new Date(d) : d
    return new Intl.DateTimeFormat(undefined).format(dt)
  },
}
