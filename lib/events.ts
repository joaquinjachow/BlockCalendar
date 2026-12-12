import { formatLocalDate, getDateTime } from "./dates"

interface EventOccurrence {
  date?: string
  time?: string
  recurrence?: "weekly" | "monthly"
  completedOccurrences?: Record<string, string>
}

export function isEventCompleted(note: EventOccurrence, occurrenceDate: string) {
  return Boolean(note.completedOccurrences?.[occurrenceDate])
}

export function getEventStatus(note: EventOccurrence, occurrenceDate: string, now: Date) {
  if (isEventCompleted(note, occurrenceDate)) return "completed"
  const today = formatLocalDate(now)
  if (occurrenceDate < today || (occurrenceDate === today && note.time && getDateTime(today, note.time) <= now)) return "overdue"
  return "pending"
}

export function eventOccursOnDate(note: EventOccurrence, date: string) {
  if (!note.date || date < note.date) return false
  if (date === note.date) return true
  if (!note.recurrence) return false
  const [year, month, day] = date.split("-").map(Number)
  const [startYear, startMonth, startDay] = note.date.split("-").map(Number)
  if (note.recurrence === "monthly") return day === startDay
  return new Date(year, month - 1, day).getDay() === new Date(startYear, startMonth - 1, startDay).getDay()
}

export function getOverdueDates(note: EventOccurrence, now: Date) {
  if (!note.date || note.date > formatLocalDate(now)) return []
  if (!note.recurrence) return getEventStatus(note, note.date, now) === "overdue" ? [note.date] : []
  const [year, month, day] = note.date.split("-").map(Number)
  const today = formatLocalDate(now)
  const dates: string[] = []
  if (note.recurrence === "weekly") {
    const date = new Date(year, month - 1, day)
    while (formatLocalDate(date) <= today) {
      const value = formatLocalDate(date)
      if (getEventStatus(note, value, now) === "overdue") dates.push(value)
      date.setDate(date.getDate() + 7)
    }
  } else {
    const date = new Date(year, month - 1, 1)
    const endMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    while (date <= endMonth) {
      const candidate = new Date(date.getFullYear(), date.getMonth(), day)
      if (candidate.getMonth() === date.getMonth()) {
        const value = formatLocalDate(candidate)
        if (value >= note.date && value <= today && getEventStatus(note, value, now) === "overdue") dates.push(value)
      }
      date.setMonth(date.getMonth() + 1)
    }
  }
  return dates
}