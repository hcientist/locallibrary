// src/Layout.jsx
import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router'

import { useAuth } from './auth'

export default function Layout() {
    const { user, pending, logout } = useAuth()
    const location = useLocation()
    const navigate = useNavigate()

    // Back from Canvas with a sign-up to finish? Go and finish it.
    if (pending === 'provider_signup' && location.pathname !== '/signup/provider') {
        return <Navigate to="/signup/provider" replace />
    }

    async function handleLogout() {
        await logout()
        navigate('/')
    }

    return (
        <>
            <nav>
                <Link to="/">Rooms</Link>
                <span className="spacer" />
                {user ? (
                    <>
                        <Link to="/profile">{user.display}</Link>
                        <button onClick={handleLogout}>Log out</button>
                    </>
                ) : (
                    <>
                        <Link to="/login">Log in</Link>
                        <Link to="/signup">Sign up</Link>
                    </>
                )}
            </nav>
            <main>
                <Outlet />
            </main>
        </>
    )
}
