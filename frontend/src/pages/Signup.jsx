// src/pages/Signup.jsx
import { useState } from 'react'
import { Link, Navigate } from 'react-router'

import { errorMessages, useAuth } from '../auth'

export default function Signup() {
    const { user, signup } = useAuth()
    const [fields, setFields] = useState({ email: '', username: '', password: '', display_name: '' })
    const [errors, setErrors] = useState([])
    const [sent, setSent] = useState(false)

    if (user) {
        return <Navigate to="/" replace />
    }
    if (sent) {
        return <CheckYourEmail email={fields.email} />
    }

    function change(event) {
        setFields({ ...fields, [event.target.name]: event.target.value })
    }

    async function handleSubmit(event) {
        event.preventDefault()
        const response = await signup(fields)
        if (response.status === 401) {
            // The account exists, and allauth is waiting for its email address to be verified
            setSent(true)
        } else {
            setErrors(errorMessages(response))
        }
    }

    return (
        <>
            <h1>Sign up</h1>
            <form className="stacked" onSubmit={handleSubmit}>
                <input name="email" type="email" placeholder="email" required value={fields.email} onChange={change} />
                <input name="username" placeholder="username" required value={fields.username} onChange={change} />
                <input
                    name="password"
                    type="password"
                    placeholder="password"
                    autoComplete="new-password"
                    required
                    value={fields.password}
                    onChange={change}
                />
                <input name="display_name" placeholder="display name (optional)" value={fields.display_name} onChange={change} />
                <button>Sign up</button>
                {errors.map((error) => (
                    <p key={error} className="error">{error}</p>
                ))}
            </form>
            <p>Already have an account, or want to use Google or Canvas? <Link to="/login">Log in</Link></p>
        </>
    )
}

export function CheckYourEmail({ email }) {
    return (
        <>
            <h1>Check your email</h1>
            <p>
                We sent a link to {email}. Open it to verify your address, then <Link to="/login">log in</Link>.
            </p>
        </>
    )
}
