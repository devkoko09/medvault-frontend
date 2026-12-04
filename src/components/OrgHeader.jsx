import { NavLink } from 'react-router-dom'
import { useAuth } from '../store/authStore'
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
  const { user, logout } = useAuth()

  const tab = ({ isActive }) =>
    `px-3 py-1.5 rounded-md text-sm ${isActive ? 'bg-gray-100 font-medium' : 'text-gray-500 hover:text-gray-800'}`

  return (
    <header className="bg-white border-b px-6 py-3 flex items-center justify-between">
      <div className="flex items-center gap-6">
        <span className="font-semibold">MedVault</span>
        <nav className="flex gap-1">
          {TABS[org.type].map((t) => (
            <NavLink key={t.to} to={t.to} end={t.end} className={tab}>
              {t.label}
            </NavLink>
          ))}
          {user.role === 'org_admin' && (
            <NavLink to="/app/staff" className={tab}>Staff</NavLink>
          )}
          <NavLink to="/app/profile" className={tab}>Profile</NavLink>
        </nav>
      </div>
      <div className="flex items-center gap-3 text-sm">
        <span className="text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded">Verified</span>
        <span className="font-medium">{org.name}</span>
        <LogoutButton title={user.email} />
      </div>
    </header>
  )
}