import { useState } from 'react'

export default function PasswordField({ label, name, placeholder, required = true }) {
  const [show, setShow] = useState(false)

  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium mb-1">
        {label}
      </label>
      <div className="relative">
        <input
          id={name}
          name={name}
          type={show ? 'text' : 'password'}
          required={required}
          placeholder={placeholder}
          autoComplete="new-password"
          className="w-full border border-gray-300 rounded-md px-3 py-2 pr-14 text-sm outline-none focus:border-blue-600"
        />
        <button
          type="button"
          onClick={() => setShow(!show)}
          aria-label={show ? 'Hide password' : 'Show password'}
          className="absolute right-3 top-2 text-xs font-medium text-blue-600 cursor-pointer"
        >
          {show ? 'Hide' : 'Show'}
        </button>
      </div>
    </div>
  )
}