import { useRef, useState } from 'react'
import { api } from '../api/client'
import { useStock } from '../store/stockStore'
import Modal from './Modal'

const RESULT = {
  ready: { label: 'Ready', cls: 'text-green-700 bg-green-100' },
  updates_existing: { label: 'Updates existing', cls: 'text-blue-700 bg-blue-100' },
  error: { label: 'Error', cls: 'text-red-700 bg-red-100' },
}

export default function CsvModal({ onClose }) {
  const load = useStock((s) => s.load)
  const inputRef = useRef()
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const send = (path, f) => {
    const fd = new FormData()
    fd.append('file', f)
    return api(path, { method: 'POST', body: fd })
  }

  async function pick(e) {
    const f = e.target.files[0]
    if (!f) return
    setFile(f)
    setPreview(null)
    setError('')
    setBusy(true)
    try {
      setPreview(await send('/stock/import/preview', f)) // saves nothing
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
      e.target.value = '' // lets the same file be picked again after fixing it
    }
  }

  async function doImport() {
    setBusy(true)
    setError('')
    try {
      await send('/stock/import', file)
      await load({ page: 1 })
      onClose()
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  const s = preview?.summary
  const importable = s ? s.newCount + s.updateCount : 0

  return (
    <Modal
      title="Upload stock CSV"
      subtitle="Check the preview first. Nothing changes until you confirm."
      onClose={onClose}
      wide
    >
      <div className="flex items-center justify-between border rounded-md px-4 py-3 text-sm">
        <div>
          <p className="font-medium">{file ? file.name : 'No file chosen'}</p>
          {file && <p className="text-xs text-gray-500">{(file.size / 1024).toFixed(1)} KB</p>}
        </div>
        <div className="flex gap-4 text-sm font-medium text-blue-600">
          <a href="/api/stock/template">Download template</a>
          <button type="button" onClick={() => inputRef.current.click()}>
            {file ? 'Replace file' : 'Choose file'}
          </button>
        </div>
        <input ref={inputRef} type="file" accept=".csv" className="hidden" onChange={pick} />
      </div>

      {busy && !preview && <p className="text-sm text-gray-500 mt-4">Reading file...</p>}
      {error && <p className="mt-4 rounded-md bg-red-50 border border-red-200 text-red-700 text-sm p-3">{error}</p>}

      {preview && (
        <>
          <div className="grid grid-cols-3 gap-3 mt-4 text-center">
            <div className="rounded-md bg-green-50 text-green-800 p-3">
              <p className="text-2xl font-bold">{s.newCount}</p>
              <p className="text-xs">New medicines</p>
            </div>
            <div className="rounded-md bg-blue-50 text-blue-800 p-3">
              <p className="text-2xl font-bold">{s.updateCount}</p>
              <p className="text-xs">Update existing listings</p>
            </div>
            <div className="rounded-md bg-red-50 text-red-800 p-3">
              <p className="text-2xl font-bold">{s.errorCount}</p>
              <p className="text-xs">Need fixing</p>
            </div>
          </div>

          <div className="mt-4 border rounded-md overflow-x-auto max-h-64 overflow-y-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-xs text-gray-500 text-left sticky top-0">
                <tr>
                  <th className="p-2">Row</th>
                  <th className="p-2">Medicine</th>
                  <th className="p-2">Qty</th>
                  <th className="p-2">Price (₦)</th>
                  <th className="p-2">Result</th>
                </tr>
              </thead>
              <tbody>
                {preview.rows.map((r) => (
                  <tr key={r.row} className={`border-t ${r.result === 'error' ? 'bg-red-50' : ''}`}>
                    <td className="p-2">{r.row}</td>
                    <td className="p-2">
                      {r.medicine ? `${r.medicine.genericName} ${r.medicine.strength}` : '-'}
                    </td>
                    <td className="p-2">{r.medicine?.quantity ?? '-'}</td>
                    <td className="p-2">{r.medicine?.priceNaira?.toLocaleString() ?? '-'}</td>
                    <td className="p-2">
                      {r.error ? (
                        <span className="text-red-700">{r.error}</span>
                      ) : (
                        <span className={`text-xs px-2 py-0.5 rounded ${RESULT[r.result].cls}`}>{RESULT[r.result].label}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <div className="flex items-center justify-between mt-6">
        <p className="text-xs text-gray-500">Rows with errors are skipped. Fix them in your file and upload again.</p>
        <div className="flex gap-3">
          <button onClick={onClose} className="border px-4 py-2 rounded-md text-sm cursor-pointer">Cancel</button>
          <button
            disabled={busy || importable === 0}
            onClick={doImport}
            className="bg-blue-600 hover:bg-blue-700 text-white cursor-pointer px-4 py-2 rounded-md text-sm font-medium disabled:opacity-50"
          >
            {preview ? `Import ${importable} rows` : 'Import'}
          </button>
        </div>
      </div>
    </Modal>
  )
}