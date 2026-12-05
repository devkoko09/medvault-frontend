import { useEffect, useState } from 'react'
import { useAuth } from '../store/authStore'
import { useStaff } from '../store/staffStore'
import AddStaffModal from '../components/AddStaffModal'

const ROLE = {
  org_admin: { label: 'Admin', cls: 'bg-blue-100 text-blue-800' },
  org_staff: { label: 'Staff', cls: 'bg-gray-100 text-gray-700' },
}

export default function Staff() {
  const me = useAuth((s) => s.user)
  const { staff, loading, error, load, remove, unlock } = useStaff()
  const [adding, setAdding] = useState(false)
  const [actionError, setActionError] = useState('')

  useEffect(() => {
    load()
  }, [load])

  async function del(s) {
    if (!window.confirm(`Remove ${s.name}? They will no longer be able to log in.`)) return
    setActionError('')
    try {
      await remove(s._id)
    } catch (err) {
      setActionError(err.message)
    }
  }

  async function doUnlock(s) {
    setActionError('')
    try {
      await unlock(s._id)
    } catch (err) {
      setActionError(err.message)
    }
  }

  return (
    <main className="max-w-5xl mx-auto p-4 sm:p-6">
      <div className="flex justify-between items-start flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold">Staff</h1>
          <p className="text-sm text-gray-500">People who can sign in for your organisation.</p>
        </div>
        <button onClick={() => setAdding(true)} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium cursor-pointer">
          Add staff member
        </button>
      </div>

      {(error || actionError) && <p className="mt-4 text-sm text-red-600">{error || actionError}</p>}

      <div className="bg-white rounded-xl shadow-sm mt-6 overflow-x-auto">
        <table className="w-full text-left">
          <thead className="text-xs text-gray-500 bg-gray-50">
            <tr>
              <th className="p-3">Name</th>
              <th className="p-3">Email</th>
              <th className="p-3">Job title</th>
              <th className="p-3">Role</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="5" className="p-6 text-center text-sm text-gray-500">Loading...</td></tr>
            ) : (
              staff.map((s) => (
                <tr key={s._id} className="border-t text-sm">
                  <td className="p-3 font-medium">
                    {s.name}
                    {s._id === me.id && <span className="text-gray-400 font-normal"> (you)</span>}
                  </td>
                  <td className="p-3 text-gray-600">{s.email}</td>
                  <td className="p-3 text-gray-600">{s.jobTitle || '-'}</td>
                  <td className="p-3">
                    <span className={`text-xs px-2 py-0.5 rounded ${ROLE[s.role].cls}`}>{ROLE[s.role].label}</span>
                  </td>
                  <td className="p-3 text-right whitespace-nowrap">
                    {s.role === 'org_staff' && s.locked && (
                      <button onClick={() => doUnlock(s)} className="text-blue-600 font-medium mr-4 cursor-pointer">Unlock</button>
                    )}
                    {s.role === 'org_staff' && (
                      <button onClick={() => del(s)} className="text-red-600 cursor-pointer">Remove</button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {adding && <AddStaffModal onClose={() => setAdding(false)} />}
    </main>
  )
}