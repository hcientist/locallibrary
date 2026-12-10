// src/AuthProvider.jsx
import { useCallback, useEffect, useState } from 'react'

import { api } from './api'
import { ALLAUTH, AuthContext } from './auth'

export default function AuthProvider({ children }) {
    // allauth's latest description of the session, and its configuration
    const [session, setSession] = useState(null)
    const [config, setConfig] = useState(null)

    // Call allauth. Every 200 or 401 response describes the session, so keep it.
    const allauth = useCallback(async (method, path, body) => {
        const { data } = await api(ALLAUTH + path, { method, body })
        if (data?.meta) {
            setSession(data)
        }
        return data
    }, [])

    useEffect(() => {
        api(ALLAUTH + '/auth/session').then(({ data }) => setSession(data))
        api(ALLAUTH + '/config').then(({ data }) => setConfig(data.data))
    }, [])

    if (!session || !config) {
        return <p>Loading…</p>
    }

    const value = {
        user: session.meta.is_authenticated ? session.data.user : null,
        // The step of logging in or signing up that allauth is waiting for, if any
        pending: session.data.flows?.find((flow) => flow.is_pending)?.id ?? null,
        providers: config.socialaccount?.providers ?? [],
        login: (credentials) => allauth('POST', '/auth/login', credentials),
        signup: (fields) => allauth('POST', '/auth/signup', fields),
        providerSignup: (fields) => allauth('POST', '/auth/provider/signup', fields),
        logout: () => allauth('DELETE', '/auth/session'),
    }
    return <AuthContext value={value}>{children}</AuthContext>
}
