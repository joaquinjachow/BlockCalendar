"use client"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/auth-context"

export default function VersionPage() {
  const router = useRouter()
  const { logout } = useAuth()

  const handleBackToLogin = async () => {
    await logout()
    router.replace("/")
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-4">
      <section className="flex aspect-square w-full max-w-xs flex-col items-center justify-center gap-8 rounded-2xl border border-border/50 bg-card p-6 text-center shadow-lg shadow-primary/5">
        <span className="text-5xl font-bold tracking-tight text-foreground">0.0.1</span>
        <Button type="button" onClick={handleBackToLogin}>
          Volver
        </Button>
      </section>
    </main>
  )
}