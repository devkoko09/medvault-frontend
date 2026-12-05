import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../store/authStore'
import { useOrg } from '../store/orgStore'
import Field from '../components/Field'
import FileField from '../components/FileField'
import LogoutButton from '../components/LogoutButton'
import Logo from '../components/Logo'
import Spinner from '../components/Spinner'

const fmt = (d) =>
  new Date(d).toLocaleString('en-NG', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })

const BANNER = {
  under_review: { label: 'Under review', cls: 'bg-amber-100 text-amber-800', title: "We're checking your licences" },
  needs_info: { label: 'Needs info', cls: 'bg-blue-100 text-blue-800', title: 'We need a little more from you' },
  approved: { label: 'Approved', cls: 'bg-green-100 text-green-800', title: "You're verified" },
  rejected: { label: 'Rejected', cls: 'bg-red-100 text-red-800', title: 'We could not approve this application' },
}

const DOC_LABEL = {
  premises_licence: 'Premises licence',
  pharmacist_annual_licence: "Pharmacist's annual licence",
  facility_registration_certificate: 'Facility registration certificate',
  mdcn_licence: "Medical director's MDCN licence",
}

function Timeline({ status, submittedAt, reviewedAt }) {
  const steps = [
    { title: 'Submitted', sub: fmt(submittedAt), state: 'done' },
    {
      title: status === 'needs_info' ? 'More information needed' : 'Under review',
      sub: status === 'needs_info' ? 'Update your submission below' : 'A MedVault reviewer is checking your licences',
      state: status === 'under_review' || status === 'needs_info' ? 'current' : 'done',
    },
    {
      title: status === 'rejected' ? 'Not approved' : 'Approved',
      sub:
        status === 'approved' ? `Verified ${fmt(reviewedAt)}` :
          status === 'rejected' ? 'See the reviewer note above' :
            'Your verified badge appears and you can list stock',
      state: status === 'approved' || status === 'rejected' ? 'done' : 'todo',
    },
  ]
  const dot = { done: 'bg-green-600', current: 'bg-amber-500', todo: 'bg-gray-300' }

  return (
    <ol className="mt-6 space-y-4">
      {steps.map((s) => (
        <li key={s.title} className="flex gap-3">
          <span className={`mt-1 w-3 h-3 rounded-full shrink-0 ${dot[s.state]}`} />
          <div>
            <p className="text-sm font-medium">{s.title}</p>
            <p className="text-xs text-gray-500">{s.sub}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}

function EditForm({ org, onDone }) {
  const resubmit = useOrg((s) => s.resubmit)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const isPharmacy = org.type === 'pharmacy'

  async function submit(e) {
    e.preventDefault()
    setError('')
    const data = new FormData(e.currentTarget)
    // Drop empty file inputs so only real replacements are sent
    for (const [key, value] of [...data.entries()]) {
      if (value instanceof File && value.size === 0) data.delete(key)
    }
    setBusy(true)
    try {
      await resubmit(data)
      onDone()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="mt-6 border-t pt-6">
      <h2 className="font-semibold">Edit submission</h2>
      <p className="text-sm text-gray-500 mb-4">Change only what the reviewer asked for. Anything you leave alone stays as it is.</p>
      {error && <p className="mb-4 rounded-md bg-red-50 border border-red-200 text-red-700 text-sm p-3">{error}</p>}

      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Phone number" name="phone" required={false} defaultValue={org.phone} />
        <Field label="Email address" name="email" type="email" required={false} defaultValue={org.email} />
        <Field label="Street address" name="street" required={false} defaultValue={org.address?.street} />
        {isPharmacy ? (
          <>
            <Field label="PCN premises licence number" name="pcnPremisesLicenceNumber" required={false} defaultValue={org.pcnPremisesLicenceNumber} />
            <Field label="New licence expiry date" name="licenceExpiry" type="date" required={false} />
            <div />
            <FileField label="Replace premises licence" name="premisesLicence" required={false} />
            <FileField label="Replace pharmacist's licence" name="pharmacistLicence" required={false} />
          </>
        ) : (
          <>
            <Field label="Facility registration number" name="facilityRegistrationNumber" required={false} defaultValue={org.facilityRegistrationNumber} />
            <Field label="New registration expiry date" name="registrationExpiry" type="date" required={false} />
            <div />
            <FileField label="Replace facility certificate" name="facilityCertificate" required={false} />
            <FileField label="Replace MDCN licence" name="mdcnLicence" required={false} />
          </>
        )}
      </div>

      <button disabled={busy} className="mt-6 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-md text-sm font-medium disabled:opacity-50 cursor-pointer">
        {busy ? 'Sending...' : 'Resubmit for review'}
      </button>
    </form>
  )
}

export default function Status() {
  const { user, logout } = useAuth()
  const { org, loading, error, load } = useOrg()
  const [editing, setEditing] = useState(false)

  useEffect(() => {
    load()
  }, [load])

  if (loading) return <Spinner full/>
  if (error || !org) return <p className="p-8 text-red-600">{error || 'Could not load your submission'}</p>

  const b = BANNER[org.status]
  const canEdit = org.status === 'needs_info' && user.role === 'org_admin'

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-white border-b px-6 py-4 flex justify-between items-center text-sm">
        <Logo />
        <LogoutButton className="text-blue-600" />
      </header>

      <main className="max-w-2xl mx-auto mt-8 mb-12 bg-white rounded-xl shadow-sm p-8">
        <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded ${b.cls}`}>{b.label}</span>
        <h1 className="text-2xl font-bold mt-3">{b.title}</h1>
        <p className="text-sm text-gray-500 mt-2">
          {org.name} was submitted on {fmt(org.submittedAt)}.
          {org.status === 'under_review' && ' Most reviews finish within 1–2 working days.'}
        </p>

        {org.reviewNote && ['needs_info', 'rejected'].includes(org.status) && (
          <div className="mt-5 rounded-md bg-slate-50 border p-4 text-sm">
            <p className="font-medium">Note from the reviewer</p>
            <p className="mt-1 text-gray-700 whitespace-pre-line">{org.reviewNote}</p>
          </div>
        )}

        <Timeline status={org.status} submittedAt={org.submittedAt} reviewedAt={org.reviewedAt} />

        <h2 className="font-semibold mt-8 mb-3 text-sm">Submitted documents</h2>
        <ul className="space-y-2">
          {org.documents.map((d) => (
            <li key={d._id} className="flex justify-between items-center border rounded-md px-4 py-3 text-sm">
              <div>
                <p className="font-medium">{DOC_LABEL[d.kind] || d.kind}</p>
                <p className="text-xs text-gray-500">{d.originalName} · {(d.size / 1024).toFixed(0)} KB</p>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded ${BANNER[d.status]?.cls}`}>{BANNER[d.status]?.label}</span>
            </li>
          ))}
        </ul>

        {org.status === 'approved' && (
          <Link to="/app" className="inline-block mt-6 bg-blue-600 text-white px-5 py-2 rounded-md text-sm font-medium">
            Go to your dashboard
          </Link>
        )}

        {canEdit && !editing && (
          <button onClick={() => setEditing(true)} className="mt-6 border px-4 py-2 rounded-md text-sm cursor-pointer">
            Edit submission
          </button>
        )}
        {canEdit && editing && <EditForm org={org} onDone={() => setEditing(false)} />}
      </main>
    </div>
  )
}