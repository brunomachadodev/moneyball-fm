export const desktop=location.origin==='https://moneyball.invalid'
export type Availability = 'Checking offline access' | 'Ready offline' | 'Offline access unavailable'

export function monitorShell(report: (status: Availability) => void) {
  if(desktop){report('Ready offline');return}
  const unavailable = 'Offline access unavailable'
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) {
    report(unavailable)
    return
  }
  const workers = navigator.serviceWorker
  let port: MessagePort | undefined
  let timer: number
  let disposed = false

  function verify() {
    if (disposed) return
    port?.close()
    clearTimeout(timer)
    report('Checking offline access')
    timer = window.setTimeout(() => report(unavailable), 8000)
    const controller = workers.controller
    if (!controller) return
    const { port1, port2 } = new MessageChannel()
    port = port1
    port1.onmessage = ({ data }) => {
      clearTimeout(timer)
      port1.close()
      report(data === true ? 'Ready offline' : unavailable)
    }
    controller.postMessage('verify-shell', [port2])
  }

  workers.addEventListener('controllerchange', verify)
  window.addEventListener('pageshow', verify)
  window.addEventListener('focus', verify)
  window.addEventListener('online', verify)
  window.addEventListener('offline', verify)
  verify()
  workers.register('/sw.js').catch(() => {
    if (!disposed) report(unavailable)
  })
  return () => {
    disposed = true
    clearTimeout(timer)
    port?.close()
    workers.removeEventListener('controllerchange', verify)
    window.removeEventListener('pageshow', verify)
    window.removeEventListener('focus', verify)
    window.removeEventListener('online', verify)
    window.removeEventListener('offline', verify)
  }
}
