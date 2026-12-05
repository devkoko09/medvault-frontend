import { useEffect, useState } from 'react'
import { useHolds } from '../store/holdStore'
import { ago, naira } from '../utils/format'
import Modal from '../components/Modal'
import Field from '../components/Field'
import PasswordField from '../components/PasswordField'
import Spinner from '../components/Spinner'

function HoldModal({ item, onClose }) {
  const place = useHolds((s) => s.place)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(null) // { code }
  const m = item.medicine

  async function submit(e) {
    e.preventDefault()
    setError('')
    const d = Object.fromEntries(new FormData(e.currentTarget))
    setBusy(true)
    try {
      const res = await place({
        stockItemId: item.stockItemId,
        quantity: Number(d.quantity),
        patientName: d.patientName,
        patientPhone: d.patientPhone,
        pin: d.pin,
      })
      setDone(res)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  if (done) {
    return (
      <Modal title="Hold requested" subtitle={`${item.pharmacy.name} will confirm shortly.`} onClose={onClose}>
        <div className="text-center bg-blue-50 rounded-lg py-6">
          <p className="text-xs text-gray-500">Pickup code</p>
          <p className="text-3xl font-bold tracking-widest text-blue-700 mt-1">{done.code}</p>
        </div>
        <ul className="text-sm text-gray-600 mt-4 space-y-1.5 list-disc pl-5">
          <li>Give the patient this code. They also need their private PIN and photo ID at pickup.</li>
          <li>Don't share the PIN with the pharmacy. They check it when the patient arrives.</li>
          <li>You can find this code again under <b>My holds</b>.</li>
        </ul>
        <div className="flex justify-end mt-6">
          <button onClick={onClose} className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm  cursor-pointer font-medium">Done</button>
        </div>
      </Modal>
    )
  }

  return (
    <Modal
      title="Hold this medicine"
      subtitle={`${m.genericName} ${m.strength} ${m.form} · ${item.pharmacy.name}`}
      onClose={onClose}
    >
      <form onSubmit={submit}>
        {error && <p className="mb-4 rounded-md bg-red-50 border border-red-200 text-red-700 text-sm p-3">{error}</p>}
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="quantity" className="block text-sm font-medium mb-1">Quantity (max {item.quantity})</label>
            <input
              id="quantity" name="quantity" type="number" min="1" max={item.quantity} defaultValue="1" required
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm outline-none focus:border-blue-600"
            />
          </div>
          <div className="self-end text-sm text-gray-500">{naira(item.priceNaira)} per unit</div>
          <Field label="Patient name" name="patientName" />
          <Field label="Patient phone" name="patientPhone" required={false} />
          <PasswordField label="Patient's private PIN (4 to 6 digits)" name="pin" placeholder="Chosen by the patient" />
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <button type="button" onClick={onClose} className="border px-4 py-2 rounded-md cursor-pointer text-sm">Cancel</button>
          <button disabled={busy} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium cursor-pointer disabled:opacity-50">
            {busy ? 'Sending...' : 'Send hold request'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default function HospitalSearch() {
  const { results, searching, searched, searchError, search } = useHolds()
  const [text, setText] = useState('')
  const [picked, setPicked] = useState(null)

  // Search 400ms after typing stops, once there are 2+ letters
  useEffect(() => {
    if (text.trim().length < 2) return
    const t = setTimeout(() => search(text.trim()), 400)
    return () => clearTimeout(t)
  }, [text, search])

  return (
    <main className="max-w-5xl mx-auto p-4 sm:p-6">
      <h1 className="text-2xl font-bold">Find a medicine</h1>
      <p className="text-sm text-gray-500 mb-5">
        Search verified pharmacies by brand or generic name. Only in-date stock is shown.
      </p>

      <input
        autoFocus
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="e.g. Riluzole or Rilutek"
        className="w-full bg-white border rounded-md px-4 py-3 text-sm outline-none focus:border-blue-600"
      />

      {searchError && <p className="mt-3 text-sm text-red-600">{searchError}</p>}
      {searching && <Spinner label='Searching'/>}

      {!searching && searched && text.trim().length >= 2 && results.length === 0 && (
        <div className="mt-6 bg-white rounded-xl shadow-sm p-8 text-center text-sm text-gray-500">
          No pharmacy has this in stock right now.
        </div>
      )}

      <ul className="mt-5 space-y-3">
        {results.map((r) => (
          <li key={r.stockItemId} className="bg-white rounded-xl shadow-sm p-5 flex flex-wrap gap-4 justify-between items-center">
            <div>
              <p className="font-semibold">
                {r.medicine.genericName}
                {r.medicine.brandName && ` (${r.medicine.brandName})`}
              </p>
              <p className="text-sm text-gray-500">{r.medicine.strength} {r.medicine.form.toLowerCase()}</p>
              <p className="text-sm mt-2">
                {r.pharmacy.name} · {r.pharmacy.lga}, {r.pharmacy.state} · {r.pharmacy.phone}
              </p>
              <p className={`text-xs mt-1 ${r.callToConfirm ? 'text-amber-700' : 'text-gray-500'}`}>
                Confirmed {ago(r.lastConfirmedAt)}
                {r.callToConfirm && ', call to confirm'}
              </p>
            </div>
            <div className="text-right">
              <p className="font-semibold">{naira(r.priceNaira)}</p>
              <p className={`text-xs ${r.lowStock ? 'text-amber-700' : 'text-gray-500'}`}>
                {r.quantity} {r.lowStock ? 'left (low stock)' : 'in stock'}
              </p>
              <button
                onClick={() => setPicked(r)}
                className="mt-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-md text-sm cursor-pointer font-medium"
              >
                Hold
              </button>
            </div>
          </li>
        ))}
      </ul>

      {picked && <HoldModal item={picked} onClose={() => setPicked(null)} />}
    </main>
  )
}