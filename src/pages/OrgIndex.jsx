import { useOutletContext } from 'react-router-dom'
import Stock from './Stock'
import HospitalSearch from './HospitalSearch'

export default function OrgIndex() {
  const org = useOutletContext()
  return org.type === 'pharmacy' ? <Stock org={org} /> : <HospitalSearch />
}