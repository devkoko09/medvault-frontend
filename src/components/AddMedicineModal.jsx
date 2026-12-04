import { useState } from 'react'
import { useStock } from '../store/stockStore'
import Modal from './Modal'
import Field from './Field'

export default function AddMedicineModal({ onClose }) {
  const add = useStock((s) => s.add)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setError('')
    const form = e.currentTarget
    const d = Object.fromEntries(new FormData(form))
    const addAnother = form.addAnother.checked

    setBusy(true)
    try {
      await add({
        genericName: d.genericName,
        brandName: d.brandName,
        strength: d.strength,
        form: d.form,
        nafdacNumber: d.nafdacNumber,
        batchExpiry: d.batchExpiry,
        quantity: Number(d.quantity), // the API needs real numbers, not text
        priceNaira: Number(d.priceNaira),
      })
      if (addAnother) form.reset()
      else onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal title="Add a medicine" subtitle="Hospitals find it by brand or generic name." onClose={onClose}>
      <form onSubmit={submit}>
        {error && <p className="mb-4 rounded-md bg-red-50 border border-red-200 text-red-700 text-sm p-3">{error}</p>}
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Generic name" name="genericName" placeholder="e.g. Riluzole" />
          <Field label="Brand name" name="brandName" placeholder="e.g. Rilutek" required={false} />
          <Field label="Strength" name="strength" placeholder="e.g. 50 mg" />
          <Field label="Form" name="form" placeholder="Tablet" />
          <Field label="NAFDAC registration number" name="nafdacNumber" placeholder="e.g. A4-1234" />
          <Field label="Expiry date of this batch" name="batchExpiry" type="date" />
          <Field label="Quantity in stock" name="quantity" type="number" placeholder="0" />
          <Field label="Price per unit (in naira)" name="priceNaira" type="number" placeholder="0" />
        </div>

        <p className="mt-4 rounded-md bg-blue-50 text-blue-800 text-xs p-3">
          Stock past its expiry date is hidden from hospitals automatically. Quantity and price can be edited later in the table.
        </p>

        <label className="flex items-center gap-2 text-sm mt-4">
          <input type="checkbox" name="addAnother" /> Add another medicine after saving
        </label>

        <div className="flex justify-end gap-3 mt-6">
          <button type="button" onClick={onClose} className="border px-4 py-2 rounded-md text-sm cursor-pointer">Cancel</button>
          <button disabled={busy} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium disabled:opacity-50 cursor-pointer">
            {busy ? 'Saving...' : 'Save and list'}
          </button>
        </div>
      </form>
    </Modal>
  )
}