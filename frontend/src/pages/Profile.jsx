// src/pages/Profile.jsx
import { useEffect, useState } from 'react'
import { Navigate } from 'react-router'

import { api } from '../api'
import { useAuth } from '../auth'

export default function Profile() {
    const { user } = useAuth()
    const [me, setMe] = useState(null)
    const [profile, setProfile] = useState(null)
    const [status, setStatus] = useState(null)

    useEffect(() => {
        if (user) {
            api('/api/me/').then(({ data }) => {
                setMe(data)
                setProfile(data.profile)
            })
        }
    }, [user])

    if (!user) {
        return <Navigate to="/login" replace />
    }
    if (!profile) {
        return <p>Loading…</p>
    }

    function change(event) {
        setProfile({ ...profile, [event.target.name]: event.target.value })
        setStatus(null)
    }

    async function handleSubmit(event) {
        event.preventDefault()
        const { ok } = await api('/api/me/profile', { method: 'PUT', body: profile })
        setStatus(ok ? 'Saved.' : 'Not saved. Please try again.')
    }

    return (
        <>
            <h1>{me.username}</h1>
            <p>{me.email}</p>
            <form className="stacked" onSubmit={handleSubmit}>
                <input name="display_name" placeholder="display name" maxLength={50} value={profile.display_name} onChange={change} />
                <textarea name="bio" placeholder="bio" rows={4} value={profile.bio} onChange={change} />
                <button>Save</button>
                {status && <p>{status}</p>}
            </form>
        </>
    )
}
