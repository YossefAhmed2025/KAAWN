import { CheckCircle2, Info, X } from 'lucide-react'
import { useToasts } from '../../store'
export default function Toaster() {
  const toasts = useToasts((s) => s.toasts)
  const dismiss = useToasts((s) => s.dismiss)
  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-4 z-[80] flex flex-col items-center gap-2 px-4"
      aria-live="polite"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          className="animate-toast glass glow-border pointer-events-auto flex max-w-md items-center gap-3 rounded-2xl px-4 py-3 text-sm"
        >
          {t.tone === 'success' ? (
            <CheckCircle2 size={18} className="shrink-0 text-neon" />
          ) : (
            <Info size={18} className="shrink-0 text-electric" />
          )}
          <span>{t.message}</span>
          <button
            type="button"
            onClick={() => dismiss(t.id)}
            aria-label="Dismiss notification"
            className="ml-1 text-muted hover:text-white"
          >
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  )
}
