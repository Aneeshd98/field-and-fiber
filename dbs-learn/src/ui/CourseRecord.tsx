/**
 * The learning-record pieces every course shares: the progress ring, the assessment link and moving
 * progress between browsers as a file. Each lab passes in its own data, so all three behave alike.
 */
import { useRef, useState } from 'react'
import { ChevronRight, ClipboardCheck, Download, Upload } from 'lucide-react'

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

/** The record card's link to a course's final assessment, with where the learner stands. */
export function AssessmentLink({ title, status, href = '#/assess' }: { title: string; status: string; href?: string }) {
  return (
    <a className="assess-status" href={href}>
      <ClipboardCheck size={16} />
      <span>
        <b>{title}</b>
        <small>{status}</small>
      </span>
      <ChevronRight size={15} />
    </a>
  )
}

/** Move progress between browsers as a file: the site has no server to keep it. */
export function ProgressTransfer({
  fileName,
  exportFile,
  check,
}: {
  /** Download name without the date, e.g. 'vagus-lab-progress'. */
  fileName: string
  exportFile: () => { exported: string }
  /** Validates a parsed file: the number of lessons it holds, or what is wrong with it. */
  check: (parsed: unknown) => { lessons: number; apply: () => void } | { error: string }
}) {
  const input = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState('')
  const save = () => {
    const file = exportFile()
    const url = URL.createObjectURL(new Blob([JSON.stringify(file, null, 2)], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `${fileName}-${file.exported.slice(0, 10)}.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  const open = async (f: File) => {
    let parsed: unknown
    try {
      parsed = JSON.parse(await f.text())
    } catch {
      return setMessage('That file is not valid JSON.')
    }
    const r = check(parsed)
    if ('error' in r) return setMessage(r.error)
    if (!window.confirm(`Replace this browser’s progress with the file’s (${r.lessons} lessons complete)?`)) return
    r.apply()
    window.location.reload()
  }
  return (
    <div className="transfer">
      <div className="row">
        <button className="btn" onClick={save}>
          <Download size={15} /> Export progress
        </button>
        <button className="btn" onClick={() => input.current?.click()}>
          <Upload size={15} /> Import
        </button>
        <input
          ref={input}
          type="file"
          accept="application/json,.json"
          hidden
          aria-label="Progress file to import"
          onChange={(e) => {
            const f = e.target.files?.[0]
            e.target.value = ''
            if (f) void open(f)
          }}
        />
      </div>
      <small>Progress is saved in this browser only. Export it to continue on another device.</small>
      {message && (
        <p role="alert" className="status">
          {message}
        </p>
      )}
    </div>
  )
}
