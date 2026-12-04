import { useNavigate } from 'react-router-dom'
import { useAuth } from '../store/authStore'

export default function Placeholder({ title }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-blue-700">{title}</h1>
      <p className="mt-2 text-gray-600">
        {user.name} · {user.email} · {user.role}
      </p>
      <button
        onClick={async () => {
          await logout()
          navigate('/login')
        }}
        className="mt-4 bg-gray-200 hover:bg-gray-300 px-3 py-1.5 rounded cursor-pointer text-sm"
      >
        Log out
      </button>
    </div>
  )
}