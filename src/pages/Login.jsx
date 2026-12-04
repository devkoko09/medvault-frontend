import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../store/authStore'
import { roleHome } from '../api/roles'
import Logo from '../components/Logo'

export default function Login() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [locked, setLocked] = useState(false)
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to={roleHome(user)} replace />

  async function submit(e) {
    e.preventDefault()
    setError('')
    setLocked(false)
    setBusy(true)
    try {
      const u = await login(email, password)
      navigate(roleHome(u))
    } catch (err) {
      setError(err.message)
      setLocked(err.status === 429)
    } finally {
      setBusy(false)
    }
  }

  const input = (bad) =>
    `w-full border rounded-md px-3 py-2 text-sm outline-none focus:border-blue-600 ${bad ? 'border-red-400' : 'border-gray-300'
    }`

  return (
    <div className="min-h-screen grid lg:grid-cols-[1.1fr_1.5fr]">
      {/* Left navy panel */}
      <aside className="hidden lg:flex flex-col justify-between bg-[#0f2236] text-white p-12">
        <Logo className="text-white" />
        <div>
          <h2 className="text-4xl font-bold leading-tight">
            Find the rare medicine your patient needs, in stock today.
          </h2>
          <ul className="mt-8 space-y-3 text-sm text-gray-300">
            <li>✓ Every hospital and pharmacy is licence-checked</li>
            <li>✓ See when each pharmacy last confirmed its stock</li>
            <li>✓ Pickup needs a code, a private PIN and photo ID</li>
          </ul>
        </div>
        <p className="text-xs text-gray-400">© MedVault · Connecting hospitals to verified pharmacies</p>
      </aside>

      {/* Form */}
      <main className="flex items-center justify-center bg-slate-100 p-6">
        <form onSubmit={submit} className="bg-white w-full max-w-sm rounded-xl shadow-sm p-8">
          <h1 className="text-2xl font-bold">Log in</h1>
          <p className="text-sm text-gray-500 mt-1 mb-5">
            Hospitals, pharmacies and MedVault admins all sign in here.
          </p>

          {error && (
            <div className="mb-4 rounded-md bg-red-50 border border-red-200 text-red-700 text-sm p-3">
              <p className="font-medium">{locked ? 'Account locked' : 'Incorrect email or password'}</p>
              <p className="mt-0.5">
                {locked ? error : 'Check your details and try again. After 5 failed attempts the account is locked for 15 minutes.'}
              </p>
            </div>
          )}

          <label className="block text-sm font-medium mb-1">Email address</label>
          <input
            type="email"
            required
            placeholder="ada@yourorg.ng"
            className={input(error)}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label className="block text-sm font-medium mt-4 mb-1">Password</label>
          <div className="relative">
            <input
              type={show ? 'text' : 'password'}
              required
              placeholder="Enter your password"
              className={input(error)}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              onClick={() => setShow(!show)}
              className="absolute right-3 top-2 text-xs font-medium text-blue-600 cursor-pointer"
            >
              {show ? 'Hide' : 'Show'}
            </button>
          </div>

          <button
            disabled={busy}
            className="w-full mt-6 bg-blue-600 hover:bg-blue-700 cursor-pointer text-white py-2.5 rounded-md text-sm font-medium disabled:opacity-50"
          >
            {busy ? 'Logging in...' : 'Log in'}
          </button>

          <p className="text-sm text-center text-gray-500 mt-6 pt-5 border-t">
            New to MedVault?{' '}
            <Link to="/register" className="text-blue-600 font-medium">
              Register your organisation
            </Link>
          </p>
        </form>
      </main>
    </div>
  )
}