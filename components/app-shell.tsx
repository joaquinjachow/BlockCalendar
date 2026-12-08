"use client"
import { usePathname } from "next/navigation"
import { Header } from "@/components/header"
import { useAuth } from "@/contexts/auth-context"
import { Button } from "@/components/ui/button"

const pagesWithHeader = new Set(["/", "/hoy", "/estadisticas", "/configuracion"])

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, isLoading, authError, retryAuth } = useAuth()
  const pathname = usePathname()

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {user && !isLoading && pagesWithHeader.has(pathname) && <Header />}
      {authError && !user && !isLoading ? (
        <main className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center" role="alert">
          <p>{authError}</p>
          <Button type="button" onClick={retryAuth}>Reintentar</Button>
        </main>
      ) : children}
    </div>
  )
}