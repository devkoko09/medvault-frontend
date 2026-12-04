import { useAuth } from '../store/authStore'

export default function LogoutOverlay() {
  const loggingOut = useAuth((s) => s.loggingOut)
  if (!loggingOut) return null

  return (
    <div className="fixed inset-0 z-[100] bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center gap-3">
      <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
      <p className="text-sm text-gray-600">Logging you out...</p>
    </div>
  )
}