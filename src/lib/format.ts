const CURRENCY_LOCALES: Record<string, string> = {
  NGN: "en-NG",
  USD: "en-US",
  GBP: "en-GB",
  EUR: "en-IE",
}

function localeFor(currency: string) {
  return CURRENCY_LOCALES[currency] ?? "en"
}

export function formatCurrency(amount: number, currency: string) {
  return new Intl.NumberFormat(localeFor(currency), {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatCurrencyCompact(amount: number, currency: string) {
  return new Intl.NumberFormat(localeFor(currency), {
    style: "currency",
    currency,
    notation: "compact",
    maximumFractionDigits: amount >= 1_000_000 ? 2 : 1,
  }).format(amount)
}

export function formatPercent(value: number, fractionDigits = 1) {
  return `${value.toFixed(fractionDigits)}%`
}

export function padCount(value: number) {
  return value < 10 ? `0${value}` : String(value)
}

export function todayInTimeZone(timeZone: string, from = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(from)
}

export function addDays(isoDate: string, days: number) {
  const d = new Date(`${isoDate}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

export function startOfMonth(isoDate: string) {
  return `${isoDate.slice(0, 7)}-01`
}

export function addMonths(isoDate: string, months: number) {
  const d = new Date(`${isoDate.slice(0, 7)}-01T00:00:00Z`)
  d.setUTCMonth(d.getUTCMonth() + months)
  return d.toISOString().slice(0, 10)
}

function timeZoneOffsetMs(at: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour12: false,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(at)

  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((p) => p.type === type)?.value)

  const asUTC = Date.UTC(
    get("year"),
    get("month") - 1,
    get("day"),
    get("hour") % 24,
    get("minute"),
    get("second")
  )

  return asUTC - at.getTime()
}

/** Midnight of a local calendar date, as the UTC instant to compare timestamptz against. */
export function zonedDayStartUTC(isoDate: string, timeZone: string) {
  const naive = new Date(`${isoDate}T00:00:00Z`)
  return new Date(naive.getTime() - timeZoneOffsetMs(naive, timeZone)).toISOString()
}

export function hourInTimeZone(timeZone: string, from = new Date()) {
  return Number(
    new Intl.DateTimeFormat("en-US", {
      timeZone,
      hour12: false,
      hour: "2-digit",
    }).format(from)
  ) % 24
}

export function greetingFor(timeZone: string) {
  const hour = hourInTimeZone(timeZone)
  if (hour < 12) return "Good morning"
  if (hour < 17) return "Good afternoon"
  return "Good evening"
}

export function formatDateLong(isoDate: string) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${isoDate}T00:00:00Z`))
}

export function formatDateShort(isoDate: string) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
  }).format(new Date(`${isoDate}T00:00:00Z`))
}

export function formatWeekdayShort(isoDate: string) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    weekday: "short",
  }).format(new Date(`${isoDate}T00:00:00Z`))
}

/** '14:00:00' -> '2:00 PM' */
export function formatClockTime(time: string | null) {
  if (!time) return "—"
  const [h, m] = time.split(":")
  const date = new Date(Date.UTC(2000, 0, 1, Number(h), Number(m)))
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    hour: "numeric",
    minute: "2-digit",
  }).format(date)
}

export function bookingReference(id: string) {
  return `BK-${id.slice(0, 8).toUpperCase()}`
}

export function nightsBetween(checkIn: string, checkOut: string) {
  const ms =
    Date.parse(`${checkOut}T00:00:00Z`) - Date.parse(`${checkIn}T00:00:00Z`)
  return Math.round(ms / 86_400_000)
}
