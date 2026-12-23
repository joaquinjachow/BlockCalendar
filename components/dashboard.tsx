"use client"
import { useEffect, useState } from "react"
import { Notepad } from "@/components/notepad"
import { CalendarView } from "@/components/calendar-view"
import { UpcomingActivities } from "@/components/upcoming-activities"
import { WeeklySummary } from "@/components/weekly-summary"
import { WeekView } from "@/components/week-view"
import { parseActivityDate } from "@/lib/dates"

export function Dashboard() {
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [focusedNoteId, setFocusedNoteId] = useState<string | null>(null)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const date = params.get("date")
    const noteId = params.get("note")
    const match = date?.match(/^(\d{4})-(\d{2})-(\d{2})$/)
    if (match && parseActivityDate(`${match[3]}/${match[2]}/${match[1]}`) === date && noteId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(noteId)) {
      setSelectedDate(date)
      setFocusedNoteId(noteId)
    }
  }, [])

  const selectDate = (date: string) => {
    setFocusedNoteId(null)
    setSelectedDate(date)
  }

  return (
    <main className="container mx-auto w-full min-w-0 flex-1 px-4 py-6">
      <WeeklySummary />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start lg:min-h-192 lg:h-[calc(100vh-7rem)] lg:grid-rows-[minmax(0,1fr)]">
        <Notepad selectedDate={selectedDate} focusedNoteId={focusedNoteId} onClearSelectedDate={() => { setSelectedDate(null); setFocusedNoteId(null) }} />
        <CalendarView selectedDate={selectedDate} onSelectedDateChange={selectDate} />
      </div>
      <div className="mt-6">
        <WeekView selectedDate={selectedDate} onSelectedDateChange={selectDate} />
      </div>
      <div className="mt-6">
        <UpcomingActivities />
      </div>
    </main>
  )
}