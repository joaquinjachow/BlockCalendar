"use client"
import { usePathname } from "next/navigation"
import { Header } from "@/components/header"
import { useAuth } from "@/contexts/auth-context"
import { useNotes } from "@/contexts/notes-context"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

const pagesWithHeader = new Set(["/", "/hoy", "/estadisticas", "/configuracion"])
const pagesWithNotes = new Set(["/", "/hoy", "/estadisticas"])

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, isLoading, authError, retryAuth } = useAuth()
  const { loadStatus, loadError, retryLoad } = useNotes()
  const pathname = usePathname()
  const needsNotes = Boolean(user && !isLoading && pagesWithNotes.has(pathname))

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {user && !isLoading && pagesWithHeader.has(pathname) && <Header />}
      {authError && !user && !isLoading ? (
        <main className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center" role="alert">
          <p>{authError}</p>
          <Button type="button" onClick={retryAuth}>Reintentar</Button>
        </main>
      ) : needsNotes && loadStatus === "loading" ? (
        <main className="flex flex-1 items-center justify-center gap-3 p-6 text-muted-foreground" role="status">
          <Spinner className="h-5 w-5" /> Cargando actividades...
        </main>
      ) : needsNotes && loadStatus === "error" ? (
        <main className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center" role="alert">
          <p>{loadError}</p>
          <Button type="button" onClick={retryLoad}>Reintentar</Button>
        </main>
      ) : children}
    </div>
  )
}