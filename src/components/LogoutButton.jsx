import { useNavigate } from 'react-router-dom'
import { useAuth } from '../store/authStore'

export default function LogoutButton({ className = 'text-gray-500 hover:text-gray-800', title }) {
  const { logout, loggingOut } = useAuth()
  const navigate = useNavigate()

  async function click() {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <button onClick={click} disabled={loggingOut} title={title} className={`${className} disabled:opacity-60 cursor-pointer`}>
      {loggingOut ? 'Logging out...' : 'Log out'}
    </button>
  )
}