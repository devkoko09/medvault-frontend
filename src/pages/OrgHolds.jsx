import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { useHolds } from '../store/holdStore'
import { ago, naira } from '../utils/format'
import DeclineModal from '../components/DeclineModal'
import CollectModal from '../components/CollectModal'
import Spinner from '../components/Spinner'

const STATUS = {
  requested: { label: 'Waiting for pharmacy', cls: 'bg-amber-100 text-amber-800' },
  confirmed: { label: 'Ready for pickup', cls: 'bg-blue-100 text-blue-800' },
  collected: { label: 'Collected', cls: 'bg-green-100 text-green-800' },
  declined: { label: 'Declined', cls: 'bg-red-100 text-red-800' },
  cancelled: { label: 'Cancelled', cls: 'bg-gray-200 text-gray-700' },
  expired: { label: 'Expired', cls: 'bg-gray-200 text-gray-700' },
}

const FILTERS = [
  { key: '', label: 'All' },
  { key: 'requested', label: 'Waiting' },
  { key: 'confirmed', label: 'Ready' },
  { key: 'collected', label: 'Collected' },
  { key: 'declined', label: 'Declined' },
]

function HospitalHolds() {
  const { holds, status, pagination, loading, error, loadHolds, cancel } = useHolds()

  useEffect(() => {
    loadHolds({ status: '', page: 1 })
  }, [loadHolds])

  async function doCancel(h) {
    if (!window.confirm(`Cancel the hold for ${h.patientName}?`)) return
    try {
      await cancel(h._id)
    } catch (err) {
      alert(err.message)
    }
  }

  return (
    <main className="max-w-5xl mx-auto p-6">
      <h1 className="text-2xl font-bold">My holds</h1>
      <p className="text-sm text-gray-500 mb-5">Every hold you've requested, with its pickup code.</p>

      <div className="flex gap-2 mb-4">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => loadHolds({ status: f.key, page: 1 })}
            className={`text-xs px-3 py-1.5 rounded-full ${status === f.key ? 'bg-gray-900 text-white' : 'bg-white text-gray-600'}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {error && <p className="text-sm text-red-600 mb-3">{error}</p>}
      {loading && holds.length === 0 && <Spinner />}
      {!loading && holds.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm p-8 text-center text-sm text-gray-500">No holds here yet.</div>
      )}

      <ul className="space-y-3">
        {holds.map((h) => {
          const st = STATUS[h.status]
          const open = ['requested', 'confirmed'].includes(h.status)
          return (
            <li key={h._id} className="bg-white rounded-xl shadow-sm p-5 flex flex-wrap gap-4 justify-between">
              <div>
                <p className="font-semibold">
                  {h.medicine.genericName} {h.medicine.strength} × {h.quantity}
                </p>
                <p className="text-sm text-gray-500">
                  {h.pharmacy?.name} · {h.pharmacy?.phone} · {naira(h.medicine.priceNaira * h.quantity)}
                </p>
                <p className="text-sm mt-2">Patient: {h.patientName}</p>
                {h.status === 'declined' && h.note && (
                  <p className="text-sm text-red-700 mt-1">Reason: {h.note}</p>
                )}
                {h.status === 'confirmed' && h.expiresAt && (
                  <p className="text-xs text-gray-500 mt-1">
                    Held until {new Date(h.expiresAt).toLocaleString('en-NG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                  </p>
                )}
                <p className="text-xs text-gray-400 mt-1">Requested {ago(h.createdAt)}</p>
              </div>
              <div className="text-right">
                <span className={`text-xs px-2 py-0.5 rounded ${st.cls}`}>{st.label}</span>
                {open && <p className="mt-2 text-lg font-bold tracking-widest text-blue-700">{h.code}</p>}
                {open && (
                  <button onClick={() => doCancel(h)} className="mt-1 text-sm cursor-pointer text-red-600">
                    Cancel hold
                  </button>
                )}
              </div>
            </li>
          )
        })}
      </ul>

      <div className="flex justify-between items-center mt-4 text-sm text-gray-500">
        <span>Page {pagination.page} of {Math.max(pagination.pages, 1)} · {pagination.total} holds</span>
        <div className="flex gap-2">
          <button disabled={pagination.page <= 1} onClick={() => loadHolds({ page: pagination.page - 1 })} className="border bg-white px-3 py-1 cursor-pointer rounded disabled:opacity-40">Previous</button>
          <button disabled={pagination.page >= pagination.pages} onClick={() => loadHolds({ page: pagination.page + 1 })} className="border cursor-pointer bg-white px-3 py-1 rounded disabled:opacity-40">Next</button>
        </div>
      </div>
    </main>
  )
}

const PHARMACY_FILTERS = [
  { key: 'requested', label: 'New' },
  { key: 'confirmed', label: 'Ready for pickup' },
  { key: 'collected', label: 'Collected' },
  { key: '', label: 'All' },
]

function PharmacyHolds() {
  const { holds, status, pendingCount, pagination, loading, error, loadHolds, accept } = useHolds()
  const [declining, setDeclining] = useState(null)
  const [collecting, setCollecting] = useState(null)
  const [actionError, setActionError] = useState('')

  useEffect(() => {
    loadHolds({ status: 'requested', page: 1 })
  }, [loadHolds])

  async function doAccept(h) {
    setActionError('')
    try {
      await accept(h._id)
    } catch (err) {
      setActionError(err.message)
    }
  }

  return (
    <main className="max-w-5xl mx-auto p-4 sm:p-6">
      <h1 className="text-2xl font-bold">Hold requests</h1>
      <p className="text-sm text-gray-500 mb-5">
        Accepting reserves the stock for 24 hours. The patient collects with the code, their PIN and photo ID.
      </p>

      <div className="flex gap-2 mb-4">
        {PHARMACY_FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => loadHolds({ status: f.key, page: 1 })}
            className={`text-xs px-3 py-1.5 rounded-full ${status === f.key ? 'bg-gray-900 text-white' : 'bg-white text-gray-600'}`}
          >
            {f.label}
            {f.key === 'requested' && pendingCount > 0 && ` · ${pendingCount}`}
          </button>
        ))}
      </div>

      {(error || actionError) && <p className="text-sm text-red-600 mb-3">{error || actionError}</p>}
      {loading && holds.length === 0 && <p className="text-sm text-gray-500">Loading...</p>}
      {!loading && holds.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm p-8 text-center text-sm text-gray-500">Nothing here.</div>
      )}

      <ul className="space-y-3">
        {holds.map((h) => {
          const st = STATUS[h.status]
          return (
            <li key={h._id} className="bg-white rounded-xl shadow-sm p-5 flex flex-wrap gap-4 justify-between">
              <div>
                <p className="font-semibold">
                  {h.medicine.genericName} {h.medicine.strength} × {h.quantity}
                </p>
                <p className="text-sm text-gray-500">
                  From {h.hospital?.name} · {h.hospital?.phone} · {naira(h.medicine.priceNaira * h.quantity)}
                </p>
                <p className="text-sm mt-2">Patient: {h.patientName}</p>
                {h.status === 'confirmed' && h.expiresAt && (
                  <p className="text-xs text-gray-500 mt-1">
                    Held until {new Date(h.expiresAt).toLocaleString('en-NG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                  </p>
                )}
                <p className="text-xs text-gray-400 mt-1">Requested {ago(h.createdAt)}</p>
              </div>
              <div className="text-right">
                <span className={`text-xs px-2 py-0.5 rounded ${st.cls}`}>{st.label}</span>
                <div className="mt-3 flex gap-2 justify-end">
                  {h.status === 'requested' && (
                    <>
                      <button onClick={() => setDeclining(h)} className="border border-red-400 cursor-pointer text-red-600 px-3 py-1.5 rounded-md text-sm">Decline</button>
                      <button onClick={() => doAccept(h)} className="bg-blue-600 text-white cursor-pointer px-3 py-1.5 rounded-md text-sm font-medium">Accept</button>
                    </>
                  )}
                  {h.status === 'confirmed' && (
                    <button onClick={() => setCollecting(h)} className="bg-blue-600 text-white px-3 py-1.5 cursor-pointer rounded-md text-sm font-medium">Hand over</button>
                  )}
                </div>
              </div>
            </li>
          )
        })}
      </ul>

      <div className="flex justify-between items-center mt-4 text-sm text-gray-500">
        <span>Page {pagination.page} of {Math.max(pagination.pages, 1)} · {pagination.total} requests</span>
        <div className="flex gap-2">
          <button disabled={pagination.page <= 1} onClick={() => loadHolds({ page: pagination.page - 1 })} className="border bg-white px-3 py-1 cursor-pointer rounded disabled:opacity-40">Previous</button>
          <button disabled={pagination.page >= pagination.pages} onClick={() => loadHolds({ page: pagination.page + 1 })} className="border bg-white px-3 py-1 cursor-pointer rounded disabled:opacity-40">Next</button>
        </div>
      </div>

      {declining && <DeclineModal hold={declining} onClose={() => setDeclining(null)} />}
      {collecting && <CollectModal hold={collecting} onClose={() => setCollecting(null)} />}
    </main>
  )
}

export default function OrgHolds() {
  const org = useOutletContext()
  return org.type === 'hospital' ? <HospitalHolds /> : <PharmacyHolds />
}