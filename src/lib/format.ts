export const pad = (n: number) => String(n).padStart(2, '0')

/** Day number (1-based) → Date, from an ISO yyyy-mm-dd start. */
export function dateForDay(startISO: string, day: number): Date {
  const [y, m, d] = startISO.split('-').map(Number)
  return new Date(Date.UTC(y, (m ?? 1) - 1, (d ?? 1) + day - 1))
}

export const isoForDay = (startISO: string, day: number) => dateForDay(startISO, day).toISOString().slice(0, 10)

const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function fmtDay(startISO: string, day: number) {
  const d = dateForDay(startISO, day)
  return { wd: WD[d.getUTCDay()], dd: pad(d.getUTCDate()), mo: MO[d.getUTCMonth()], yr: d.getUTCFullYear() }
}

export function fmtDayLong(startISO: string, day: number) {
  const { wd, dd, mo } = fmtDay(startISO, day)
  return `${wd} ${dd} ${mo}`
}

export function todayISO() {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** Which trip day is today, or null if we are outside the window. */
export function currentDay(startISO: string, totalDays: number): number | null {
  const t = new Date(todayISO() + 'T00:00:00Z').getTime()
  const s = new Date(startISO + 'T00:00:00Z').getTime()
  const diff = Math.round((t - s) / 86_400_000) + 1
  return diff >= 1 && diff <= totalDays ? diff : null
}

export function daysUntil(startISO: string) {
  const t = new Date(todayISO() + 'T00:00:00Z').getTime()
  const s = new Date(startISO + 'T00:00:00Z').getTime()
  return Math.round((s - t) / 86_400_000)
}

export const usd = (n: number, opts: { cents?: boolean } = {}) =>
  '$' + n.toLocaleString('en-US', { minimumFractionDigits: opts.cents ? 2 : 0, maximumFractionDigits: opts.cents ? 2 : 0 })

export const compactUsd = (n: number) =>
  n >= 1000 ? '$' + (n / 1000).toFixed(n >= 100_000 ? 0 : 1).replace(/\.0$/, '') + 'k' : '$' + Math.round(n)

/** minutes since midnight, for sorting */
export function toMinutes(hhmm?: string) {
  if (!hhmm) return 24 * 60 + 1
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + (m || 0)
}

export const fmtTime = (t?: string) => t ?? '—'

export const km = (n?: number) => (n == null ? '—' : `${n} km`)
export const metres = (n?: number) => (n == null ? '—' : `${n.toLocaleString('en-US')} m`)
export const hrs = (n?: number) => {
  if (n == null) return '—'
  if (n < 1) return `${Math.round(n * 60)} min`
  const h = Math.floor(n)
  const m = Math.round((n - h) * 60)
  return m ? `${h} h ${m}` : `${h} h`
}

export const slug = () => Math.random().toString(36).slice(2, 9)
