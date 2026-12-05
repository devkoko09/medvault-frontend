import { useEffect, useState } from 'react'
import { useAuth } from '../store/authStore'
import { useAdmin } from '../store/adminStore'
import LogoutButton from '../components/LogoutButton'
import Logo from '../components/Logo'



const TABS = [
  { key: 'under_review', label: 'Pending' },
  { key: 'needs_info', label: 'Needs info' },
  { key: 'approved', label: 'Approved' },
  { key: 'rejected', label: 'Rejected' },
]

const PILL = {
  under_review: { label: 'Under review', cls: 'bg-amber-100 text-amber-800' },
  needs_info: { label: 'Needs info', cls: 'bg-blue-100 text-blue-800' },
  approved: { label: 'Approved', cls: 'bg-green-100 text-green-800' },
  rejected: { label: 'Rejected', cls: 'bg-red-100 text-red-800' },
}

const UNKNOWN = { label: 'Unknown', cls: 'bg-gray-100 text-gray-700' }

const DOC_LABEL = {
  premises_licence: 'Premises licence',
  pharmacist_annual_licence: "Pharmacist's annual licence",
  facility_registration_certificate: 'Facility registration certificate',
  mdcn_licence: "Medical director's MDCN licence",
}

const date = (d) => new Date(d).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' })
const dateTime = (d) =>
  new Date(d).toLocaleString('en-NG', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })

function ago(d) {
  const mins = Math.floor((Date.now() - new Date(d)) / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins} min ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs} h ago`
  return `${Math.floor(hrs / 24)} d ago`
}

const Row = ({ label, value }) => (
  <div>
    <p className="text-xs text-gray-500">{label}</p>
    <p className="text-sm font-medium">{value || '-'}</p>
  </div>
)

function Detail({ org }) {
  const review = useAdmin((s) => s.review)
  const unlockAdmin = useAdmin((s) => s.unlockAdmin)
  const checklist = org.reviewChecklist || []
  const [checked, setChecked] = useState(checklist.map((i) => i.checked))
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const isPharmacy = org.type === 'pharmacy'
  const expiry = org.licenceExpiry || org.registrationExpiry
  const reviewable = ['under_review', 'needs_info'].includes(org.status)
  const allTicked = checked.length > 0 && checked.every(Boolean)

  async function act(action) {
    setError('')
    if (action !== 'approve' && !note.trim()) return setError('Write a note to the applicant first')
    if (action === 'approve' && !allTicked) return setError('Tick every checklist item before approving')
    setBusy(true)
    try {
      await review(action, { note, checklist: checked })
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-xl font-bold">{org.name}</h2>
          <p className="text-sm text-gray-500 capitalize">
            {org.type} · Submitted {dateTime(org.submittedAt)}
          </p>
        </div>
        <span className={`text-xs px-2 py-0.5 rounded ${(PILL[org.status] || UNKNOWN).cls}`}>{(PILL[org.status] || UNKNOWN).label}</span>
      </div>

      <h3 className="font-semibold mt-6 mb-3 text-sm">Organisation</h3>
      <div className="grid grid-cols-2 gap-4">
        <Row label="CAC registration" value={org.cacNumber} />
        <Row label="Phone" value={org.phone} />
        <Row label="Email" value={org.email} />
        <Row label="Address" value={`${org.address.street}, ${org.address.lga}, ${org.address.state}`} />
      </div>

      <h3 className="font-semibold mt-6 mb-3 text-sm">Admin account</h3>
      {org.admin ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border rounded-md px-4 py-3">
          <div className="text-sm">
            <p className="font-medium">{org.admin.name}</p>
            <p className="text-xs text-gray-500">{org.admin.email} · {org.admin.phone || 'no phone'}</p>
            {org.admin.locked && (
              <p className="text-xs text-red-600 mt-1">
                Locked until {new Date(org.admin.lockUntil).toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit' })}
              </p>
            )}
          </div>
          {org.admin.locked && (
            <button
              onClick={() => unlockAdmin(org.admin.id).catch((e) => setError(e.message))}
              className="border border-blue-600 text-blue-600 px-3 py-1.5 rounded-md text-sm cursor-pointer"
            >
              Unlock account
            </button>
          )}
        </div>
      ) : (
        <p className="text-sm text-gray-500">No admin account found.</p>
      )}

      <h3 className="font-semibold mt-6 mb-3 text-sm">Licences</h3>
      <div className="grid grid-cols-2 gap-4">
        {isPharmacy ? (
          <>
            <Row label="PCN premises licence" value={`${org.pcnPremisesLicenceNumber} · expires ${date(expiry)}`} />
            <Row
              label="Superintendent pharmacist"
              value={`${org.superintendentPharmacist?.name} · ${org.superintendentPharmacist?.pcnNumber}`}
            />
          </>
        ) : (
          <>
            <Row label="Facility registration" value={`${org.facilityRegistrationNumber} · expires ${date(expiry)}`} />
            <Row
              label="Medical director"
              value={`${org.medicalDirector?.name} · ${org.medicalDirector?.mdcnFolioNumber}`}
            />
          </>
        )}
      </div>

      <ul className="mt-4 space-y-2">
        {(org.documents || []).map((d) => (
          <li key={d._id} className="flex justify-between items-center border rounded-md px-4 py-3 text-sm">
            <div>
              <p className="font-medium">{DOC_LABEL[d.kind] || d.kind}</p>
              <p className="text-xs text-gray-500">
                {d.originalName} · {(d.size / 1024).toFixed(0)} KB
              </p>
            </div>
            <a
              href={`/api/admin/organisations/${org._id}/documents/${d._id}`}
              target="_blank"
              rel="noreferrer"
              className="text-blue-600 font-medium"
            >
              View
            </a>
          </li>
        ))}
      </ul>

      {org.reviewNote && !reviewable && (
        <div className="mt-6 rounded-md bg-slate-50 border p-4 text-sm">
          <p className="font-medium">Note sent to applicant</p>
          <p className="mt-1 text-gray-700 whitespace-pre-line">{org.reviewNote}</p>
        </div>
      )}

      {reviewable && (
        <>
          <h3 className="font-semibold mt-6 mb-3 text-sm">Reviewer checklist</h3>
          <ul className="space-y-2">
            {checklist.map((item, i) => (
              <li key={item.label}>
                <label className="flex gap-2 items-center text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checked[i]}
                    onChange={() => setChecked(checked.map((c, j) => (j === i ? !c : c)))}
                  />
                  {item.label}
                </label>
              </li>
            ))}
          </ul>

          <label className="block text-sm font-medium mt-6 mb-1">Note to applicant</label>
          <textarea
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Required when requesting more info or rejecting"
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm outline-none focus:border-blue-600"
          />

          {error && <p className="mt-3 rounded-md bg-red-50 border border-red-200 text-red-700 text-sm p-3">{error}</p>}

          <div className="flex justify-end gap-3 mt-5">
            <button
              disabled={busy}
              onClick={() => act('reject')}
              className="border cursor-pointer border-red-400 text-red-600 px-4 py-2 rounded-md text-sm disabled:opacity-50"
            >
              Reject
            </button>
            <button
              disabled={busy}
              onClick={() => act('request-info')}
              className="border px-4 py-2 cursor-pointer rounded-md text-sm disabled:opacity-50"
            >
              Request more info
            </button>
            <button
              disabled={busy}
              onClick={() => act('approve')}
              className="bg-blue-600 cursor-pointer hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium disabled:opacity-50"
            >
              Approve
            </button>
          </div>
        </>
      )}
    </div>
  )
}

export default function AdminQueue() {
  const { user, logout } = useAuth()
  const { tab, counts, list, listLoading, selectedId, detail, detailLoading, error, loadList, select } = useAdmin()

  useEffect(() => {
    loadList('under_review')
  }, [loadList])

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-white border-b px-4 sm:px-6 py-4 flex justify-between items-center gap-3 text-sm sticky top-0 z-40">
        <span className="flex items-center gap-2 font-semibold whitespace-nowrap">
          <Logo /> <span className="text-xs bg-gray-900 text-white px-1.5 py-0.5 rounded">Admin</span>
        </span>
        <span className="text-gray-500 flex items-center gap-2 min-w-0">
          <span className="hidden sm:inline truncate">{user.name}</span>
          <LogoutButton className="text-blue-600 whitespace-nowrap" />
        </span>
      </header>

      <div className="max-w-6xl mx-auto p-6 grid lg:grid-cols-[320px_1fr] gap-6 items-start">
        {/* Left: tabs and list */}
        <aside className="bg-white rounded-xl shadow-sm p-4">
          <h1 className="font-semibold mb-3">Verification queue</h1>
          <div className="flex flex-wrap gap-2 mb-4">
            {TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => {
                  useAdmin.setState({ selectedId: null, detail: null })
                  loadList(t.key)
                }}
                className={`text-xs px-2.5 py-1 rounded-full ${tab === t.key ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600'
                  }`}
              >
                {t.label} · {counts[t.key]}
              </button>
            ))}
          </div>

          {error && <p className="text-sm text-red-600 mb-2">{error}</p>}
          {listLoading ? (
            <p className="text-sm text-gray-500">Loading...</p>
          ) : list.length === 0 ? (
            <p className="text-sm text-gray-500">Nothing here.</p>
          ) : (
            <ul>
              {list.map((o) => (
                <li key={o._id}>
                  <button
                    onClick={() => select(o._id)}
                    className={`w-full text-left px-3 py-3 border-l-4 flex justify-between items-center gap-2 ${selectedId === o._id ? 'border-blue-600 bg-blue-50' : 'border-transparent hover:bg-gray-50'
                      }`}
                  >
                    <div>
                      <p className="text-sm font-medium">{o.name}</p>
                      <p className="text-xs text-gray-500 capitalize">
                        {o.type} · {o.address?.state} · {ago(o.submittedAt)}
                      </p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded shrink-0 ${(PILL[o.status] || UNKNOWN).cls}`}>
                      {(PILL[o.status] || UNKNOWN).label}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </aside>

        {/* Right: detail */}
        <section>
          {detailLoading && <p className="text-sm text-gray-500">Loading...</p>}
          {!selectedId && !detailLoading && (
            <div className="bg-white rounded-xl shadow-sm p-10 text-center text-sm text-gray-500">
              Select an organisation to review it.
            </div>
          )}
          {detail && <Detail key={detail._id} org={detail} />}
        </section>
      </div>
    </div>
  )
}