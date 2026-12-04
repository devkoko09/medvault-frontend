import { Link, useNavigate } from 'react-router-dom'
import { useRegister } from '../store/registerStore'

const OPTIONS = [
  {
    type: 'hospital',
    title: 'Hospital or clinic',
    text: 'Search verified pharmacies, hold rare medicines for patients and issue pickup codes.',
    needs: ['Facility registration certificate', "Medical director's MDCN details", 'CAC registration number'],
  },
  {
    type: 'pharmacy',
    title: 'Pharmacy',
    text: 'List the medicines you stock, respond to hold requests and get a verified badge.',
    needs: ['PCN premises licence', "Superintendent pharmacist's PCN licence", 'CAC registration number'],
  },
]

export default function Register() {
  const { type, setType } = useRegister()
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-white border-b px-6 py-4 flex justify-between text-sm">
        <span className="font-semibold">MedVault</span>
        <span className="text-gray-500">
          Already registered? <Link to="/login" className="text-blue-600 font-medium">Log in</Link>
        </span>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-12 text-center">
        <h1 className="text-3xl font-bold">Join MedVault</h1>
        <p className="text-gray-500 mt-2">
          Tell us what kind of organisation you are. Every account is checked against official licence records before it goes live.
        </p>

        <div className="grid sm:grid-cols-2 gap-5 mt-8 text-left">
          {OPTIONS.map((o) => (
            <button
              key={o.type}
              type="button"
              onClick={() => setType(o.type)}
              className={`rounded-xl border-2 p-5 bg-white ${type === o.type ? 'border-blue-600 bg-blue-50' : 'border-gray-200'}`}
            >
              <h3 className="font-semibold text-lg">{o.title}</h3>
              <p className="text-sm text-gray-500 mt-1">{o.text}</p>
              <p className="text-xs text-gray-400 mt-4 mb-1">You will need</p>
              <ul className="text-sm space-y-1">
                {o.needs.map((n) => <li key={n}>✓ {n}</li>)}
              </ul>
            </button>
          ))}
        </div>

        <button
          onClick={() => navigate('/register/details')}
          className="mt-8 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-md text-sm font-medium cursor-pointer"
        >
          Continue as a {type === 'pharmacy' ? 'pharmacy' : 'hospital'}
        </button>
      </div>
    </div>
  )
}