"use client"
import { useEffect, useRef, useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { CalendarDays } from "@/components/ui/original-icons"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { getEventColor, useNotes } from "@/contexts/notes-context"
import { formatLocalDate, getWeekStart } from "@/lib/dates"
import { getEventStatus } from "@/lib/events"
import { cn } from "@/lib/utils"

interface WeekViewProps {
  selectedDate: string | null
  onSelectedDateChange: (date: string) => void
}

export function WeekView({ selectedDate, onSelectedDateChange }: WeekViewProps) {
  const { now, getEventsForDate } = useNotes()
  const currentWeek = formatLocalDate(getWeekStart(now))
  const previousWeek = useRef(currentWeek)
  const [weekStart, setWeekStart] = useState(() => getWeekStart(now))

  useEffect(() => {
    const previous = previousWeek.current
    setWeekStart((week) => formatLocalDate(week) === previous ? new Date(`${currentWeek}T00:00:00`) : week)
    previousWeek.current = currentWeek
  }, [currentWeek])

  useEffect(() => {
    if (!selectedDate) return
    const selected = new Date(`${selectedDate}T00:00:00`)
    if (!Number.isNaN(selected.getTime())) setWeekStart(getWeekStart(selected))
  }, [selectedDate])

  const moveWeek = (offset: number) => {
    setWeekStart((current) => {
      const next = new Date(current)
      next.setDate(next.getDate() + offset * 7)
      return next
    })
  }
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart)
    date.setDate(date.getDate() + index)
    return date
  })
  const range = `${days[0].toLocaleDateString("es-AR", { day: "numeric", month: "short" })} – ${days[6].toLocaleDateString("es-AR", { day: "numeric", month: "short", year: "numeric" })}`

  return (
    <Card className="border-border/50 shadow-lg shadow-primary/5">
      <CardHeader className="gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-foreground"><CalendarDays className="h-5 w-5 text-primary" /> Vista semanal</CardTitle>
          <div className="flex items-center gap-1">
            <Button type="button" variant="ghost" size="icon-sm" onClick={() => moveWeek(-1)} aria-label="Semana anterior"><ChevronLeft className="h-4 w-4" /></Button>
            <Button type="button" variant="outline" size="sm" onClick={() => setWeekStart(getWeekStart(now))}>Esta semana</Button>
            <Button type="button" variant="ghost" size="icon-sm" onClick={() => moveWeek(1)} aria-label="Semana siguiente"><ChevronRight className="h-4 w-4" /></Button>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">{range}</p>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-7">
          {days.map((date) => {
            const value = formatLocalDate(date)
            const events = getEventsForDate(value).sort((a, b) => (a.time || "23:59").localeCompare(b.time || "23:59"))
            const label = date.toLocaleDateString("es-AR", { weekday: "short", day: "numeric", month: "short" })
            return (
              <div key={value} className={cn("min-w-0 rounded-lg border border-border/60 bg-muted/30 p-2", selectedDate === value && "border-primary/60 bg-primary/5")}>
                <button type="button" onClick={() => onSelectedDateChange(value)} aria-pressed={selectedDate === value} className="w-full rounded-md px-1 py-1 text-left text-sm font-semibold capitalize text-foreground hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  {label}{value === formatLocalDate(now) && <span className="ml-1 text-xs font-normal text-primary">Hoy</span>}
                </button>
                {events.length === 0 ? <p className="px-1 py-2 text-xs text-muted-foreground">Sin actividades</p> : (
                  <ul className="mt-1 space-y-1.5">
                    {events.map((note) => {
                      const status = getEventStatus(note, value, now)
                      return (
                        <li key={note.id} className="rounded-md bg-background p-2 text-xs" style={{ borderLeft: `3px solid ${getEventColor(note.category)}` }}>
                          <p className="font-medium text-foreground">{note.time || "Sin hora"}</p>
                          <p className={cn("mt-1 break-words text-foreground", status === "completed" && "line-through opacity-70")}>{note.eventText || note.content}</p>
                          <p className={cn("mt-1 text-muted-foreground", status === "overdue" && "text-destructive", status === "completed" && "text-emerald-600 dark:text-emerald-400")}>
                            {status === "completed" ? "Completada" : status === "overdue" ? "Vencida" : "Pendiente"}
                          </p>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}