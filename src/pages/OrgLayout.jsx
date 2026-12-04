import { useEffect } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { useOrg } from '../store/orgStore'
import OrgHeader from '../components/OrgHeader'

export default function OrgLayout() {
  const { org, loading, load } = useOrg()

  useEffect(() => {
    load()
  }, [load])

  if (loading) return <p className="p-8 text-gray-500">Loading...</p>
  if (!org || org.status !== 'approved') return <Navigate to="/status" replace />

  return (
    <div className="min-h-screen bg-slate-100">
      <OrgHeader org={org} />
      <Outlet context={org} />
    </div>
  )
}