import { useRef, useState } from 'react'
import { Download, Upload } from 'lucide-react'
import { exportLists, readStored, validateLists, type ListSpec } from '../app/progressFile'

/** Export and import progress as a file, for courses that keep lists of ids. Mirrors Subthalamic Lab's. */
export function ListTransfer({ spec }: { spec: ListSpec }) {
  const input = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState('')
  const save = () => {
    const file = exportLists(spec, (k) => readStored(spec.prefix, k))
    const url = URL.createObjectURL(new Blob([JSON.stringify(file, null, 2)], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `${spec.app}-progress-${file.exported.slice(0, 10)}.json`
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
    const r = validateLists(spec, parsed)
    if ('error' in r) return setMessage(r.error)
    if (!window.confirm(`Replace this browser’s progress with the file’s (${(r.progress.done ?? []).length} lessons complete)?`)) return
    try {
      for (const [key, value] of Object.entries(r.progress)) localStorage.setItem(spec.prefix + key, JSON.stringify(value))
    } catch {
      return setMessage('This browser would not save the progress.')
    }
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
