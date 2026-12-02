import { MAX_SCORE } from '../types'

interface ScoreInputProps {
  value?: number
  onChange: (score: number) => void
  disabled?: boolean
}

// 0 to MAX_SCORE
const SCORES = Array.from({ length: MAX_SCORE + 1 }, (_, i) => i)

export default function ScoreInput({ value, onChange, disabled }: ScoreInputProps) {
  return (
    <div className="grid max-w-md grid-cols-6 gap-2" role="group">
      {SCORES.map((n) => {
        const selected = value === n
        return (
          <button
            key={n}
            type="button"
            disabled={disabled}
            aria-pressed={selected}
            onClick={() => onChange(n)}
            className={`rounded-md border py-2 text-sm font-medium ${
              selected
                ? 'border-(--primary-color) bg-(--primary-color) text-(--white-color)'
                : 'border-(--border-color) bg-(--white-color) text-(--dark-color) hover:border-(--primary-color) disabled:opacity-60 disabled:hover:border-(--border-color)'
            }`}
          >
            {n}
          </button>
        )
      })}
    </div>
  )
}