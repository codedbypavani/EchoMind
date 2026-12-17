const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 })
const full = new Intl.NumberFormat('en-US')

export const fmtCompact = (n: number) => compact.format(n)
export const fmtNumber = (n: number) => full.format(n)
export const fmtPct = (n: number, digits = 1) => `${(n * 100).toFixed(digits)}%`

export function fmtDate(iso: string, opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' }) {
  return new Date(iso + 'T00:00:00Z').toLocaleDateString('en-US', { ...opts, timeZone: 'UTC' })
}

export function fmtDelta(n: number | null) {
  if (n === null || !Number.isFinite(n)) return null
  const sign = n > 0 ? '+' : ''
  return `${sign}${(n * 100).toFixed(1)}%`
}
