export default function Spinner({ label = 'Loading...', full = false, className = '' }) {
  const box = full ? 'min-h-screen' : 'py-10'
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-3 ${box} ${className}`}
    >
      <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
      <span className="text-sm text-gray-500">{label}</span>
    </div>
  )
}