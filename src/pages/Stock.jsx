import { useEffect, useState } from 'react'
import { useStock } from '../store/stockStore'
import AddMedicineModal from '../components/AddMedicineModal'
import CsvModal from '../components/CsvModal'

const STATUS = {
  in_stock: { label: 'In stock', cls: 'bg-green-100 text-green-800' },
  low_stock: { label: 'Low stock', cls: 'bg-amber-100 text-amber-800' },
  out_of_stock: { label: 'Out of stock', cls: 'bg-gray-200 text-gray-700' },
}

function ago(d) {
  const mins = Math.floor((Date.now() - new Date(d)) / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins} min ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs} h ago`
  return `${Math.floor(hrs / 24)} d ago`
}

function Row({ item }) {
  const { update, remove } = useStock()
  const [qty, setQty] = useState(String(item.quantity))
  const [price, setPrice] = useState(String(item.priceNaira))
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  // If the server data changes (after a save or reload), reset the inputs
  useEffect(() => {
    setQty(String(item.quantity))
    setPrice(String(item.priceNaira))
  }, [item.quantity, item.priceNaira])

  const dirty = qty !== String(item.quantity) || price !== String(item.priceNaira)
  const st = STATUS[item.status]

  async function save() {
    setError('')
    setBusy(true)
    try {
      await update(item.id, { quantity: Number(qty), priceNaira: Number(price) })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function del() {
    if (!window.confirm(`Remove ${item.genericName} ${item.strength} from your stock?`)) return
    try {
      await remove(item.id)
    } catch (err) {
      setError(err.message)
    }
  }

  const input = 'w-20 border rounded px-2 py-1 text-sm'

  return (
    <tr className="border-t align-top">
      <td className="p-3">
        <p className="font-medium text-sm">
          {item.genericName}
          {item.brandName && ` (${item.brandName})`}
        </p>
        <p className="text-xs text-gray-500">
          {item.strength} {item.form.toLowerCase()} · NAFDAC {item.nafdacNumber}
        </p>
        {item.expired && <p className="text-xs text-red-600">Batch expired · hidden from hospitals</p>}
        {error && <p className="text-xs text-red-600">{error}</p>}
      </td>
      <td className="p-3"><input type="number" min="0" className={input} value={qty} onChange={(e) => setQty(e.target.value)} /></td>
      <td className="p-3"><input type="number" min="0" className="w-24 border rounded px-2 py-1 text-sm" value={price} onChange={(e) => setPrice(e.target.value)} /></td>
      <td className="p-3"><span className={`text-xs px-2 py-0.5 rounded ${st.cls}`}>{st.label}</span></td>
      <td className="p-3 text-xs">
        <span className={item.needsConfirming ? 'text-amber-700' : 'text-gray-500'}>
          Verified {ago(item.lastConfirmedAt)}
          {item.needsConfirming && ', call to confirm'}
        </span>
      </td>
      <td className="p-3 text-sm whitespace-nowrap">
        {dirty ? (
          <>
            <button disabled={busy} onClick={save} className="text-blue-600 font-medium mr-3 cursor-pointer">Save</button>
            <button onClick={() => { setQty(String(item.quantity)); setPrice(String(item.priceNaira)) }} className="text-gray-500 cursor-pointer">Cancel</button>
          </>
        ) : (
          <button onClick={del} className="text-red-600 cursor-pointer">Remove</button>
        )}
      </td>
    </tr>
  )
}

export default function Stock({ org }) {
  const { filter, search, stats, counts, items, pagination, loading, error, load, confirmAll } = useStock()
  const [adding, setAdding] = useState(false)
  const [csv, setCsv] = useState(false)
  const [text, setText] = useState('')

  useEffect(() => {
    load()
  }, [load])

  // Wait 300ms after typing stops before searching
  useEffect(() => {
    if (text === search) return
    const t = setTimeout(() => load({ search: text, page: 1 }), 300)
    return () => clearTimeout(t)
  }, [text, search, load])

  const TABS = [
    { key: 'all', label: 'All' },
    { key: 'in_stock', label: 'In stock' },
    { key: 'low_stock', label: 'Low stock' },
    { key: 'out_of_stock', label: 'Out of stock' },
  ]

  return (
    <div className="min-h-screen bg-slate-100">

      <main className="max-w-6xl mx-auto p-4 sm:p-6">
        <div className="flex justify-between items-start flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold">Your stock</h1>
            <p className="text-sm text-gray-500 max-w-md">
              Hospitals search these listings. Anything not confirmed recently shows "call to confirm", so keep quantities current.
            </p>
          </div>
          <div className="flex gap-3">
            <button onClick={() => setCsv(true)} className="border bg-white px-4 py-2 rounded-md text-sm cursor-pointer">Upload CSV</button>
            <button onClick={() => setAdding(true)} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium cursor-pointer">
              Add medicine
            </button>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 mt-6">
          <div className="bg-white rounded-xl shadow-sm p-5">
            <p className="text-xs text-gray-500">Medicines listed</p>
            <p className="text-3xl font-bold">{stats.listed}</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-5 flex justify-between items-start">
            <div>
              <p className="text-xs text-gray-500">Need confirming</p>
              <p className="text-3xl font-bold">{stats.needConfirming}</p>
              <p className="text-xs text-gray-400">Hospitals see "call to confirm"</p>
            </div>
            <button
              onClick={() => confirmAll()}
              disabled={stats.needConfirming === 0}
              className="border px-3 py-1.5 rounded-md text-sm disabled:opacity-40 cursor-pointer"
            >
              Confirm all as current
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm mt-6">
          <div className="p-4 flex flex-wrap gap-3 items-center justify-between">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Search by brand or generic name"
              className="border rounded-md px-3 py-2 text-sm w-72 outline-none focus:border-blue-600"
            />
            <div className="flex gap-2">
              {TABS.map((t) => (
                <button
                  key={t.key}
                  onClick={() => load({ filter: t.key, page: 1 })}
                  className={`text-xs px-3 py-1.5 rounded-full ${filter === t.key ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600'}`}
                >
                  {t.label} · {counts[t.key]}
                </button>
              ))}
            </div>
          </div>

          {error && <p className="px-4 pb-3 text-sm text-red-600">{error}</p>}

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="text-xs text-gray-500 bg-gray-50">
                <tr>
                  <th className="p-3">Medicine</th>
                  <th className="p-3">Qty</th>
                  <th className="p-3">Price (₦)</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Last confirmed</th>
                  <th className="p-3" />
                </tr>
              </thead>
              <tbody>
                {loading && items.length === 0 ? (
                  <tr><td colSpan="6" className="p-6 text-center text-sm text-gray-500">Loading...</td></tr>
                ) : items.length === 0 ? (
                  <tr><td colSpan="6" className="p-6 text-center text-sm text-gray-500">No medicines here yet. Add one or upload a CSV.</td></tr>
                ) : (
                  items.map((i) => <Row key={i.id} item={i} />)
                )}
              </tbody>
            </table>
          </div>

          <div className="p-4 border-t flex justify-between items-center text-sm text-gray-500">
            <span>
              Showing page {pagination.page} of {Math.max(pagination.pages, 1)} · {pagination.total} medicines
            </span>
            <div className="flex gap-2">
              <button disabled={pagination.page <= 1} onClick={() => load({ page: pagination.page - 1 })} className="border px-3 py-1 rounded disabled:opacity-40 cursor-pointer">Previous</button>
              <button disabled={pagination.page >= pagination.pages} onClick={() => load({ page: pagination.page + 1 })} className="border px-3 py-1 rounded disabled:opacity-40 cursor-pointer">Next</button>
            </div>
          </div>
        </div>
      </main>

      {adding && <AddMedicineModal onClose={() => setAdding(false)} />}
      {csv && <CsvModal onClose={() => setCsv(false)} />}
    </div>
  )
}