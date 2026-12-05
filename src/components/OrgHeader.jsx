import { NavLink } from 'react-router-dom'
import { useAuth } from '../store/authStore'
import Logo from './Logo'
import LogoutButton from './LogoutButton'

const TABS = {
  pharmacy: [
    { to: '/app', label: 'Stock', end: true },
    { to: '/app/holds', label: 'Hold requests' },
  ],
  hospital: [
    { to: '/app', label: 'Find medicine', end: true },
    { to: '/app/holds', label: 'My holds' },
  ],
}

export default function OrgHeader({ org }) {
  const user = useAuth((s) => s.user)

  const tab = ({ isActive }) =>
    `shrink-0 whitespace-nowrap px-3 py-1.5 rounded-md text-sm ${isActive ? 'bg-gray-100 font-medium' : 'text-gray-500 hover:text-gray-800'
    }`

  const links = (
    <>
      {TABS[org.type].map((t) => (
        <NavLink key={t.to} to={t.to} end={t.end} className={tab}>
          {t.label}
        </NavLink>
      ))}
      {user.role === 'org_admin' && (
        <NavLink to="/app/staff" className={tab}>Staff</NavLink>
      )}
      <NavLink to="/app/profile" className={tab}>Profile</NavLink>
    </>
  )

  return (
    <header className="bg-white border-b sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-6 min-w-0">
          <Logo className="shrink-0 whitespace-nowrap" />
          {/* Tabs inline on medium screens and up */}
          <nav className="hidden md:flex gap-1">{links}</nav>
        </div>

        <div className="flex items-center gap-3 text-sm min-w-0">
          <span className="hidden sm:inline shrink-0 text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded">
            Verified
          </span>
          <span className="font-medium truncate max-w-32 sm:max-w-56">{org.name}</span>
          <LogoutButton
            title={user.email}
            className="shrink-0 whitespace-nowrap text-gray-500 hover:text-gray-800"
          />
        </div>
      </div>

      {/* Tabs on their own scrollable row on phones */}
      <nav className="md:hidden border-t flex gap-1 overflow-x-auto px-4 py-2">{links}</nav>
    </header>
  )
}