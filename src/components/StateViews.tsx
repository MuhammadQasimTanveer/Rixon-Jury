import { AlertCircle, Inbox, Loader2 } from 'lucide-react'

export function Loading({ text = 'Loading...' }: { text?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-12 text-(--text-color)">
      <Loader2 size={18} className="animate-spin" />
      <span className="text-sm">{text}</span>
    </div>
  )
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 py-12 text-center">
      <AlertCircle size={22} className="text-(--danger-color)" />
      <p className="text-sm text-(--dark-color)">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="rounded-md border border-(--border-color) bg-(--white-color) px-3 py-1.5 text-sm font-medium text-(--dark-color) hover:bg-(--bg-color)"
        >
          Try again
        </button>
      )}
    </div>
  )
}

export function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center gap-3 py-12 text-center">
      <Inbox size={22} className="text-(--text-color)" />
      <p className="text-sm">{message}</p>
    </div>
  )
}
