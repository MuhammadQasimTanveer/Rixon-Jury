interface ScoreInputProps {
  value?: number
  onChange: (score: number) => void
  disabled?: boolean
}

const SCORES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

export default function ScoreInput({ value, onChange, disabled }: ScoreInputProps) {
  return (
    <div className="grid grid-cols-5 gap-2 sm:grid-cols-10" role="group">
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
