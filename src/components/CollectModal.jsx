import { useState } from 'react'
import { useHolds } from '../store/holdStore'
import Modal from './Modal'
import Field from './Field'
import PasswordField from './PasswordField'

export default function CollectModal({ hold, onClose }) {
  const collect = useHolds((s) => s.collect)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setError('')
    const form = e.currentTarget
    const d = Object.fromEntries(new FormData(form))
    setBusy(true)
    try {
      await collect(hold._id, { code: d.code, pin: d.pin, idChecked: form.idChecked.checked })
      onClose()
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <Modal
      title="Hand over to patient"
      subtitle={`${hold.medicine.genericName} ${hold.medicine.strength} × ${hold.quantity} · ${hold.patientName}`}
      onClose={onClose}
    >
      <form onSubmit={submit}>
        {error && <p className="mb-4 rounded-md bg-red-50 border border-red-200 text-red-700 text-sm p-3">{error}</p>}
        <div className="grid gap-4">
          <Field label="Pickup code" name="code" placeholder="MV-XXXXXX" />
          <PasswordField label="Patient's PIN" name="pin" placeholder="The PIN the patient chose" />
        </div>
        <label className="flex items-center gap-2 text-sm mt-4">
          <input type="checkbox" name="idChecked" required /> I have checked the patient's photo ID
        </label>
        <p className="text-xs text-gray-500 mt-3">After 5 wrong attempts the hold locks and the hospital must re-issue it.</p>
        <div className="flex justify-end gap-3 mt-5">
          <button type="button" onClick={onClose} className="border px-4 py-2 rounded-md cursor-pointer text-sm">Cancel</button>
          <button disabled={busy} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 cursor-pointer rounded-md text-sm font-medium disabled:opacity-50">
            {busy ? 'Checking...' : 'Confirm handover'}
          </button>
        </div>
      </form>
    </Modal>
  )
}