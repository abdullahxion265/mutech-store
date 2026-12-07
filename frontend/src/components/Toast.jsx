import { useEffect } from 'react'
import { CircleCheck, X } from 'lucide-react'
import { useCart } from '../context/CartContext'

export default function Toast() {
  const { toast, dismissToast } = useCart()

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(dismissToast, 2600)
    return () => clearTimeout(timer)
  }, [toast, dismissToast])

  if (!toast) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-1/2 z-[60] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 animate-toast-in sm:bottom-6 sm:left-auto sm:right-6 sm:translate-x-0"
    >
      <div className="flex items-center gap-3 rounded-xl border border-cobalt-800 bg-cobalt-950 px-4 py-3 text-white shadow-lg shadow-ink/20">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-cobalt-800">
          <CircleCheck className="h-4.5 w-4.5 text-cobalt-200" />
        </span>
        <p className="flex-1 text-sm leading-snug">
          <span className="font-semibold">{toast.name}</span> added to cart
        </p>
        <button
          type="button"
          onClick={dismissToast}
          aria-label="Dismiss notification"
          className="shrink-0 rounded-md p-1 text-cobalt-300 transition hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
