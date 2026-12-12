export function formatLocalDate(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
}

export function getTodayDate() {
  return formatLocalDate(new Date())
}

export function formatShortDate(value: string) {
  const numbers = value.replace(/\D/g, "").slice(0, 4)
  return numbers.length > 2 ? `${numbers.slice(0, 2)}/${numbers.slice(2)}` : numbers
}

export function formatActivityDate(value: string) {
  const numbers = value.replace(/\D/g, "").slice(0, 8)
  if (numbers.length <= 2) return numbers
  if (numbers.length <= 4) return `${numbers.slice(0, 2)}/${numbers.slice(2)}`
  return `${numbers.slice(0, 2)}/${numbers.slice(2, 4)}/${numbers.slice(4)}`
}

export function parseActivityDate(value: string, defaultYear = new Date().getFullYear()) {
  const match = value.match(/^(\d{2})\/(\d{2})(?:\/(\d{4}))?$/)
  if (!match) return null
  const day = Number(match[1])
  const month = Number(match[2])
  const year = match[3] ? Number(match[3]) : defaultYear
  if (year < 100 || year > 9999) return null
  const date = new Date(year, month - 1, day)
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
    ? formatLocalDate(date)
    : null
}

export function getDateTime(date: string, time?: string) {
  const [year, month, day] = date.split("-").map(Number)
  if (!time) return new Date(year, month - 1, day, 23, 59)
  const [hours, minutes] = time.split(":").map(Number)
  return new Date(year, month - 1, day, hours, minutes)
}

export function getWeekStart(date = new Date()) {
  const start = new Date(date)
  start.setHours(0, 0, 0, 0)
  const mondayOffset = start.getDay() === 0 ? 6 : start.getDay() - 1
  start.setDate(start.getDate() - mondayOffset)
  return start
}