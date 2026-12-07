"use client"
import { useEffect, useRef, useState } from "react"
import { Bell, BellOff, BellRing } from "lucide-react"
import { Button } from "@/components/ui/button"
import { activatePush, canUsePush, getPushUnavailableReason, isInstalledApp, isPushRegistered, removePushSubscription } from "@/utils/push-notifications"

type Status = "checking" | "unavailable" | "inactive" | "blocked" | "active" | "error"

export function PushNotificationButton({ userId }: { userId: string }) {
  const [installed, setInstalled] = useState(false)
  const [status, setStatus] = useState<Status>("checking")
  const [isSaving, setIsSaving] = useState(false)
  const [checkVersion, setCheckVersion] = useState(0)
  const [errorMessage, setErrorMessage] = useState("")
  const errorDialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (!isInstalledApp()) return
    setInstalled(true)
    if (!canUsePush()) {
      setStatus("unavailable")
      return
    }
    if (Notification.permission === "denied") {
      setStatus("blocked")
      return
    }
    if (Notification.permission !== "granted") {
      setStatus("inactive")
      return
    }
    let active = true
    void isPushRegistered(userId).then((registered) => {
      if (active) setStatus(registered ? "active" : "inactive")
    }).catch(() => {
      if (active) setStatus("error")
    })
    return () => { active = false }
  }, [userId, checkVersion])

  useEffect(() => {
    if (errorMessage && !errorDialog.current?.open) errorDialog.current?.showModal()
  }, [errorMessage])
  const toggle = async () => {
    if (status === "blocked") {
      setErrorMessage("Los avisos están bloqueados. Habilitalos en los ajustes de notificaciones del dispositivo o navegador y volvé a intentarlo.")
      return
    }
    if (status === "unavailable") {
      setErrorMessage(getPushUnavailableReason() || "Los avisos no están disponibles en este dispositivo.")
      return
    }
    if (status === "error") {
      setErrorMessage(navigator.onLine ? "No se pudo comprobar el estado de los avisos. Intentá nuevamente." : "No hay conexión a internet. Conectate e intentá nuevamente.")
      return
    }
    setIsSaving(true)
    try {
      if (status === "active") {
        await removePushSubscription(userId, true)
        setStatus("inactive")
      } else {
        const permission = await activatePush(userId)
        setStatus(permission === "granted" ? "active" : permission === "denied" ? "blocked" : "inactive")
      }
    } catch {
      const action = status === "active" ? "desactivar" : "activar"
      setErrorMessage(navigator.onLine ? `No se pudieron ${action} los avisos. Revisá la conexión e intentá nuevamente.` : `No se pudieron ${action} los avisos porque no hay conexión a internet.`)
    } finally {
      setIsSaving(false)
    }
  }

  if (!installed) return null
  const label = isSaving ? "Guardando..." : status === "active" ? "Desactivar avisos" : status === "blocked" ? "Avisos bloqueados" : status === "unavailable" ? "Avisos no disponibles" : status === "error" ? "Revisar avisos" : status === "checking" ? "Revisando avisos..." : "Activar avisos"
  return (
    <>
      <Button variant="outline" size="sm" onClick={toggle} disabled={isSaving || status === "checking"} title={label} className="h-9 px-2 sm:px-3">
        {status === "active" ? <BellRing className="h-4 w-4 text-primary" /> : status === "blocked" || status === "unavailable" ? <BellOff className="h-4 w-4" /> : <Bell className="h-4 w-4" />}
        <span className="hidden sm:inline">{label}</span>
        <span className="sr-only">{label}</span>
      </Button>
      <dialog ref={errorDialog} onClose={() => setErrorMessage("")} aria-labelledby="push-error-title" className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl border border-border bg-card p-6 text-card-foreground shadow-lg backdrop:bg-black/50">
        <h2 id="push-error-title" className="text-lg font-semibold">Avisos</h2>
        <p className="mt-2 text-sm text-muted-foreground">{errorMessage}</p>
        <div className="mt-5 flex justify-end gap-2">
          {(status === "error" || status === "blocked") && <Button type="button" variant="outline" onClick={() => { errorDialog.current?.close(); setCheckVersion((version) => version + 1) }}>Reintentar</Button>}
          <Button type="button" onClick={() => errorDialog.current?.close()}>Cerrar</Button>
        </div>
      </dialog>
    </>
  )
}