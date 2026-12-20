/** A ring showing how many lessons are complete. */
export function Ring({ value, total }: { value: number; total: number }) {
  const r = 46,
    c = 2 * Math.PI * r
  return (
    <svg className="ring" width="120" height="120" viewBox="0 0 120 120" role="img" aria-label={`${value} of ${total} lessons complete`}>
      <circle cx="60" cy="60" r={r} fill="none" stroke="var(--line-2)" strokeWidth="10" />
      {value > 0 && (
        <circle cx="60" cy="60" r={r} fill="none" stroke="var(--primary)" strokeWidth="10" strokeLinecap="round" strokeDasharray={`${(c * value) / total} ${c}`} transform="rotate(-90 60 60)" />
      )}
      <text x="60" y="58" textAnchor="middle" fontFamily="var(--display)" fontSize="26" fontWeight="600" fill="var(--ink)">
        {value}
      </text>
      <text x="60" y="78" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--muted)">
        of {total} lessons
      </text>
    </svg>
  )
}
