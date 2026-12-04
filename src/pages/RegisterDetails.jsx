import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import { useAuth } from '../store/authStore'
import { useRegister } from '../store/registerStore'
import Field from '../components/Field'
import FileField from '../components/FileField'
import PasswordField from '../components/PasswordField'
import Logo from '../components/Logo'

const Section = ({ title, hint, children }) => (
    <section className="py-5 border-t first:border-t-0">
        <h2 className="font-semibold">{title}</h2>
        {hint && <p className="text-sm text-gray-500 mb-4">{hint}</p>}
        <div className="grid sm:grid-cols-2 gap-4">{children}</div>
    </section>
)

export default function RegisterDetails() {
    const { type } = useRegister()
    const restore = useAuth((s) => s.restore)
    const navigate = useNavigate()
    const [error, setError] = useState('')
    const [busy, setBusy] = useState(false)
    const isPharmacy = type === 'pharmacy'

    async function submit(e) {
        e.preventDefault()
        if (!e.currentTarget.checkValidity()) {
            e.currentTarget.reportValidity()
            return
        }
        setError('')
        const form = e.currentTarget
        const data = new FormData(form)

        if (data.get('password') !== data.get('confirmPassword')) return setError('Passwords do not match')
        data.delete('confirmPassword')
        data.set('consent', form.consent.checked ? 'true' : 'false')

        setBusy(true)
        try {
            await api(`/register/${type}`, { method: 'POST', body: data })
            await restore() // the backend already logged them in
            navigate('/status')
        } catch (err) {
            setError(err.message)
            window.scrollTo({ top: 0, behavior: 'smooth' })
        } finally {
            setBusy(false)
        }
    }

    return (
        <div className="min-h-screen bg-slate-100 pb-12">
            <header className="bg-white border-b px-6 py-4 text-sm font-semibold"><Logo /></header>

            <form onSubmit={submit} className="max-w-3xl mx-auto mt-8 bg-white rounded-xl shadow-sm p-8">
                <h1 className="text-2xl font-bold">Register your {isPharmacy ? 'pharmacy' : 'hospital'}</h1>
                <p className="text-sm text-gray-500 mb-4">
                    Takes about five minutes. Have your {isPharmacy ? 'PCN licences' : 'facility registration certificate'} ready to upload.
                </p>

                {error && <p className="mb-4 rounded-md bg-red-50 border border-red-200 text-red-700 text-sm p-3">{error}</p>}

                <Section title={isPharmacy ? 'Pharmacy details' : 'Hospital details'}>
                    <Field label={isPharmacy ? 'Pharmacy name' : 'Hospital or clinic name'} name="name" />
                    {!isPharmacy && <Field label="Facility type" name="facilityType" placeholder="Private hospital" />}
                    <Field label="CAC registration number" name="cacNumber" placeholder="RC 1234567" />
                    <Field label="Phone number" name="phone" placeholder="0803 000 0000" />
                    <Field label="Email address" name="email" type="email" />
                    {!isPharmacy && <Field label="Website" name="website" required={false} />}
                    <Field label="Street address" name="street" />
                    <div className="grid grid-cols-2 gap-4">
                        <Field label="State" name="state" />
                        <Field label="LGA" name="lga" />
                    </div>
                </Section>

                {isPharmacy ? (
                    <Section title="Licences" hint="We check these against the Pharmacy Council of Nigeria register. Expired licences cannot be approved.">
                        <Field label="PCN premises licence number" name="pcnPremisesLicenceNumber" placeholder="PCN/PL/012345" />
                        <Field label="Licence expiry date" name="licenceExpiry" type="date" />
                        <Field label="Superintendent pharmacist" name="superintendentName" />
                        <Field label="PCN registration number" name="superintendentPcnNumber" placeholder="PCN/045678" />
                        <FileField label="Premises licence" name="premisesLicence" />
                        <FileField label="Pharmacist's annual licence" name="pharmacistLicence" />
                    </Section>
                ) : (
                    <Section title="Licences" hint="Checked against your State Ministry of Health facility register.">
                        <Field label="Facility registration number" name="facilityRegistrationNumber" placeholder="RSMOH/HF/0789" />
                        <Field label="Registration expiry date" name="registrationExpiry" type="date" />
                        <Field label="Medical director" name="medicalDirectorName" />
                        <Field label="MDCN folio number" name="mdcnFolioNumber" placeholder="MDCN/R/34567" />
                        <FileField label="Facility registration certificate" name="facilityCertificate" />
                        <FileField label="Medical director's MDCN licence" name="mdcnLicence" />
                    </Section>
                )}

                <Section title="Admin account" hint="This person manages staff accounts and is the main contact for verification.">
                    <Field label="Full name" name="adminName" />
                    <Field label="Work email" name="adminEmail" type="email" />
                    <Field label="Phone number" name="adminPhone" />
                    <Field label="Job title" name="adminJobTitle" placeholder="Operations manager" />
                    <PasswordField label="Password" name="password" placeholder="At least 8 characters" />
                    <PasswordField label="Confirm password" name="confirmPassword" placeholder="Re-enter password" />
                </Section>

                <label className="flex gap-2 items-start text-xs text-gray-500 border-t pt-5">
                    <input type="checkbox" name="consent" required className="mt-0.5" />
                    I confirm these details are correct and agree that MedVault may check them against official registers and store them under the Nigeria Data Protection Act 2023.
                </label>

                <div className="flex justify-between mt-6">
                    <button type="button" onClick={() => navigate('/register')} className="border px-4 py-2 rounded-md text-sm cursor-pointer">
                        Back
                    </button>
                    <button disabled={busy} className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-md text-sm font-medium disabled:opacity-50 cursor-pointer">
                        {busy ? 'Submitting...' : 'Submit for verification'}
                    </button>
                </div>
            </form>
        </div>
    )
}