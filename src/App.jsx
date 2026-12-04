import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './store/authStore'
import ProtectedRoute from './routes/ProtectedRoute'
import Login from './pages/Login'
import Register from './pages/Register'
import RegisterDetails from './pages/RegisterDetails'
import Status from './pages/Status'
import AdminQueue from './pages/AdminQueue'
import OrgLayout from './pages/OrgLayout'
import OrgIndex from './pages/OrgIndex'
import OrgHolds from './pages/OrgHolds'
import LogoutOverlay from './components/LogoutOverlay'
import Staff from './pages/Staff'
import Profile from './pages/Profile'

export default function App() {
    const restore = useAuth((s) => s.restore)

    useEffect(() => {
        restore()
    }, [restore])

    return (
        <BrowserRouter>
            <LogoutOverlay />
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/register/details" element={<RegisterDetails />} />
                <Route
                    path="/status"
                    element={
                        <ProtectedRoute roles={['org_admin', 'org_staff']}>
                            <Status />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/admin"
                    element={
                        <ProtectedRoute roles={['platform_admin']}>
                            <AdminQueue />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/app"
                    element={
                        <ProtectedRoute roles={['org_admin', 'org_staff']}>
                            <OrgLayout />
                        </ProtectedRoute>
                    }
                >
                    <Route index element={<OrgIndex />} />
                    <Route path="holds" element={<OrgHolds />} />
                    <Route path="profile" element={<Profile />} />
                    <Route
                        path="staff"
                        element={
                            <ProtectedRoute roles={['org_admin']}>
                                <Staff />
                            </ProtectedRoute>
                        }
                    />
                </Route>

                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
        </BrowserRouter>
    )
}