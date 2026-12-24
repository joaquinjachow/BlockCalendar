import type { Metadata } from "next"
import Link from "next/link"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export const metadata: Metadata = {
  title: "Página no encontrada - NotaCal",
}

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md border-border/50 shadow-lg shadow-primary/5">
        <CardHeader className="text-center">
          <p className="text-5xl font-bold text-primary">404</p>
          <CardTitle className="text-foreground">
            <h1>Página no encontrada</h1>
          </CardTitle>
          <CardDescription>La página que buscás no existe o cambió de dirección.</CardDescription>
        </CardHeader>
        <CardContent>
          <Link href="/" className={buttonVariants({ className: "w-full" })}>
            Volver al inicio
          </Link>
        </CardContent>
      </Card>
    </main>
  )
}