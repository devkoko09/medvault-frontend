import { useState } from 'react'
import { useStaff } from '../store/staffStore'
import Modal from './Modal'
import Field from './Field'
import PasswordField from './PasswordField'

export default function AddStaffModal({ onClose }) {
  const add = useStaff((s) => s.add)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setError('')
    const d = Object.fromEntries(new FormData(e.currentTarget))
    setBusy(true)
    try {
      await add({
        name: d.name,
        email: d.email,
        phone: d.phone,
        jobTitle: d.jobTitle,
        password: d.password,
      })
      onClose()
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <Modal title="Add a staff member" subtitle="They can manage stock or holds, but not other staff." onClose={onClose}>
      <form onSubmit={submit}>
        {error && <p className="mb-4 rounded-md bg-red-50 border border-red-200 text-red-700 text-sm p-3">{error}</p>}
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Full name" name="name" />
          <Field label="Work email" name="email" type="email" />
          <Field label="Phone number" name="phone" required={false} />
          <Field label="Job title" name="jobTitle" required={false} />
          <PasswordField label="Temporary password" name="password" placeholder="At least 8 characters" />
        </div>
        <p className="text-xs text-gray-500 mt-3">Share the password with them privately. There is no password reset yet.</p>
        <div className="flex justify-end gap-3 mt-5">
          <button type="button" onClick={onClose} className="border px-4 py-2 rounded-md text-sm cursor-pointer">Cancel</button>
          <button disabled={busy} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 cursor-pointer rounded-md text-sm font-medium disabled:opacity-50">
            {busy ? 'Adding...' : 'Add staff member'}
          </button>
        </div>
      </form>
    </Modal>
  )
}