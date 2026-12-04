export default function Field({ label, name, type = 'text', placeholder, required = true, defaultValue }) {
  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium mb-1">
        {label}
        {!required && <span className="text-gray-400 font-normal"> (optional)</span>}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        defaultValue={defaultValue}
        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm outline-none focus:border-blue-600"
      />
    </div>
  )
}