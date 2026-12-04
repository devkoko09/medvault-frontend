import { useState } from 'react'
import { useHolds } from '../store/holdStore'
import Modal from './Modal'

export default function DeclineModal({ hold, onClose }) {
  const decline = useHolds((s) => s.decline)
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    if (!note.trim()) return setError('Give the hospital a reason')
    setBusy(true)
    try {
      await decline(hold._id, note)
      onClose()
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <Modal title="Decline this request" subtitle={`${hold.medicine.genericName} ${hold.medicine.strength} × ${hold.quantity}`} onClose={onClose}>
      <form onSubmit={submit}>
        {error && <p className="mb-4 rounded-md bg-red-50 border border-red-200 text-red-700 text-sm p-3">{error}</p>}
        <label className="block text-sm font-medium mb-1">Reason (sent to the hospital)</label>
        <textarea
          rows={3}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="e.g. Just sold out, stock not yet updated"
          className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm outline-none focus:border-blue-600"
        />
        <div className="flex justify-end gap-3 mt-5">
          <button type="button" onClick={onClose} className="border px-4 py-2 rounded-md text-sm cursor-pointer">Cancel</button>
          <button disabled={busy} className="bg-red-600 text-white px-4 py-2 rounded-md text-sm font-medium disabled:opacity-50 cursor-pointer">
            {busy ? 'Declining...' : 'Decline'}
          </button>
        </div>
      </form>
    </Modal>
  )
}