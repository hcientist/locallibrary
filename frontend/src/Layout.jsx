// src/Layout.jsx
import { Link, Outlet } from 'react-router'

export default function Layout() {
    return (
        <>
            <nav>
                <Link to="/">Rooms</Link>
                <span className="spacer" />
            </nav>
            <main>
                <Outlet />
            </main>
        </>
    )
}
