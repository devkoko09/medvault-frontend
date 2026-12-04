import { useState } from 'react'

export default function FileField({ label, name, required = true }) {
  const [file, setFile] = useState(null)
  return (
    <label className="relative block border-2 border-dashed border-gray-300 rounded-lg p-4 text-center cursor-pointer hover:border-blue-400 bg-slate-50">
      <input
        type="file"
        name={name}
        required={required}
        accept=".pdf,.jpg,.jpeg,.png"
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        onChange={(e) => setFile(e.target.files[0] || null)}
      />
      <span className="block text-blue-600 text-lg">↑</span>
      <span className="block text-sm font-medium">{label}</span>
      <span className="block text-xs text-gray-400 mt-0.5">
        {file ? file.name : 'PDF, JPG or PNG · max 5 MB'}
      </span>
    </label>
  )
}