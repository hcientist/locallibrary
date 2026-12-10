// src/pages/Login.jsx
import { useState } from 'react'
import { Link, Navigate } from 'react-router'

import { getCookie } from '../api'
import { ALLAUTH, errorMessages, useAuth } from '../auth'

export default function Login() {
    const { user, login } = useAuth()
    const [identifier, setIdentifier] = useState('')
    const [password, setPassword] = useState('')
    const [errors, setErrors] = useState([])

    if (user) {
        return <Navigate to="/" replace />
    }

    async function handleSubmit(event) {
        event.preventDefault()
        // allauth accepts a username or an email address, in fields of those names
        const field = identifier.includes('@') ? 'email' : 'username'
        const response = await login({ [field]: identifier, password })
        if (response.status === 401) {
            setErrors(['Please verify your email address first: we just sent you a link.'])
        } else if (response.status !== 200) {
            setErrors(errorMessages(response))
        }
        // On a 200, the user is logged in, and the <Navigate> above takes them home
    }

    return (
        <>
            <h1>Log in</h1>
            <form className="stacked" onSubmit={handleSubmit}>
                <input
                    placeholder="username or email"
                    autoComplete="username"
                    required
                    value={identifier}
                    onChange={(event) => setIdentifier(event.target.value)}
                />
                <input
                    type="password"
                    placeholder="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                />
                <button type='submit'>Log in</button>
                {errors.map((error) => (
                    <p key={error} className="error">{error}</p>
                ))}
            </form>
            <ProviderButtons />
            <p>No account yet? <Link to="/signup">Sign up</Link></p>
        </>
    )
}

// One button for each social login provider that allauth has an app for
function ProviderButtons() {
    const { providers } = useAuth()

    // An ordinary form POST, not fetch(): the browser has to leave the page,
    // go to Google or Canvas, and come back to callback_url
    return providers.map((provider) => (
        <form
            key={provider.id}
            method="post"
            action={`${ALLAUTH}/auth/provider/redirect`}
            onSubmit={(event) => {
                event.currentTarget.elements.csrfmiddlewaretoken.value = getCookie('csrftoken')
            }}
        >
            <input type="hidden" name="provider" value={provider.id} />
            <input type="hidden" name="process" value="login" />
            <input type="hidden" name="callback_url" value="/" />
            <input type="hidden" name="csrfmiddlewaretoken" />
            <button type="submit">Log in with {provider.name}</button>
        </form>
    ))
}
