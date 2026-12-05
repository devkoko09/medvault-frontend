import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { api } from '../api/client'
import { useAuth } from '../store/authStore'
import { useOrg } from '../store/orgStore'
import Field from '../components/Field'
import PasswordField from '../components/PasswordField'
import Spinner from '../components/Spinner'

function Card({ title, hint, children }) {
  return (
    <section className="bg-white rounded-xl shadow-sm p-6 mt-6">
      <h2 className="font-semibold">{title}</h2>
      {hint && <p className="text-sm text-gray-500 mb-4">{hint}</p>}
      {children}
    </section>
  )
}

function Notice({ msg }) {
  if (!msg.text) return null
  const cls = msg.ok ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-700'
  return <p className={`mb-4 rounded-md border text-sm p-3 ${cls}`}>{msg.text}</p>
}

const Save = ({ busy, children }) => (
  <button disabled={busy} className="mt-5 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium disabled:opacity-50">
    {busy ? 'Saving...' : children}
  </button>
)

function AccountCard({ profile }) {
  const restore = useAuth((s) => s.restore)
  const [msg, setMsg] = useState({})
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setMsg({})
    setBusy(true)
    try {
      await api('/profile/me', { method: 'PATCH', body: Object.fromEntries(new FormData(e.currentTarget)) })
      await restore()
      setMsg({ ok: true, text: 'Saved' })
    } catch (err) {
      setMsg({ text: err.message })
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card title="Your account" hint={`Signed in as ${profile.email}`}>
      <form onSubmit={submit}>
        <Notice msg={msg} />
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Full name" name="name" defaultValue={profile.name} />
          <Field label="Phone number" name="phone" required={false} defaultValue={profile.phone} />
          <Field label="Job title" name="jobTitle" required={false} defaultValue={profile.jobTitle} />
        </div>
        <Save busy={busy}>Save changes</Save>
      </form>
    </Card>
  )
}

function PasswordCard() {
  const [msg, setMsg] = useState({})
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setMsg({})
    const form = e.currentTarget
    const d = Object.fromEntries(new FormData(form))
    if (d.newPassword !== d.confirmPassword) return setMsg({ text: 'New passwords do not match' })

    setBusy(true)
    try {
      await api('/profile/password', {
        method: 'POST',
        body: { currentPassword: d.currentPassword, newPassword: d.newPassword },
      })
      form.reset()
      setMsg({ ok: true, text: 'Password changed' })
    } catch (err) {
      setMsg({ text: err.message })
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card title="Change password" hint="Use at least 8 characters.">
      <form onSubmit={submit}>
        <Notice msg={msg} />
        <div className="grid sm:grid-cols-2 gap-4">
          <PasswordField label="Current password" name="currentPassword" />
          <div />
          <PasswordField label="New password" name="newPassword" placeholder="At least 8 characters" />
          <PasswordField label="Confirm new password" name="confirmPassword" placeholder="Re-enter new password" />
        </div>
        <Save busy={busy}>Change password</Save>
      </form>
    </Card>
  )
}

function OrganisationCard({ org, canEdit }) {
  const load = useOrg((s) => s.load)
  const [msg, setMsg] = useState({})
  const [busy, setBusy] = useState(false)
  const isHospital = org.type === 'hospital'

  async function submit(e) {
    e.preventDefault()
    setMsg({})
    setBusy(true)
    try {
      await api('/profile/organisation', { method: 'PATCH', body: Object.fromEntries(new FormData(e.currentTarget)) })
      await load() // refreshes the name and details shown elsewhere
      setMsg({ ok: true, text: 'Saved' })
    } catch (err) {
      setMsg({ text: err.message })
    } finally {
      setBusy(false)
    }
  }

  if (!canEdit) {
    const rows = [
      ['Name', org.name],
      ['Phone', org.phone],
      ['Email', org.email],
      ['Address', `${org.address.street}, ${org.address.lga}, ${org.address.state}`],
    ]
    return (
      <Card title="Organisation" hint="Only your organisation admin can change these.">
        <dl className="grid sm:grid-cols-2 gap-4">
          {rows.map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs text-gray-500">{k}</dt>
              <dd className="text-sm font-medium">{v}</dd>
            </div>
          ))}
        </dl>
      </Card>
    )
  }

  return (
    <Card title="Organisation" hint={`${org.name}. Licence details can't be edited here, because they were verified.`}>
      <form onSubmit={submit}>
        <Notice msg={msg} />
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Phone number" name="phone" defaultValue={org.phone} />
          <Field label="Email address" name="email" type="email" defaultValue={org.email} />
          <Field label="Street address" name="street" defaultValue={org.address.street} />
          {isHospital && <Field label="Website" name="website" required={false} defaultValue={org.website} />}
          <Field label="State" name="state" defaultValue={org.address.state} />
          <Field label="LGA" name="lga" defaultValue={org.address.lga} />
        </div>
        <Save busy={busy}>Save changes</Save>
      </form>
    </Card>
  )
}

export default function Profile() {
  const org = useOutletContext()
  const user = useAuth((s) => s.user)
  const [profile, setProfile] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api('/profile/me').then(setProfile).catch((e) => setError(e.message))
  }, [])

  if (error) return <p className="p-8 text-red-600">{error}</p>
  if (!profile) return <Spinner /> 

  return (
    <main className="max-w-3xl mx-auto p-4 sm:p-6 pb-12">
      <h1 className="text-2xl font-bold">Profile</h1>
      <AccountCard profile={profile} />
      <PasswordCard />
      <OrganisationCard org={org} canEdit={user.role === 'org_admin'} />
    </main>
  )
}