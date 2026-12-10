// src/pages/ProviderSignup.jsx
import { useEffect, useState } from 'react'
import { Navigate } from 'react-router'

import { api } from '../api'
import { ALLAUTH, errorMessages, useAuth } from '../auth'
import { CheckYourEmail } from './Signup'

export default function ProviderSignup() {
    const { pending, providerSignup } = useAuth()
    const [account, setAccount] = useState(null)
    const [fields, setFields] = useState({ email: '', username: '', display_name: '' })
    const [errors, setErrors] = useState([])
    const [sent, setSent] = useState(false)

    // Who the provider says this is
    useEffect(() => {
        api(`${ALLAUTH}/auth/provider/signup`).then(({ ok, data }) => {
            if (ok) {
                setAccount(data.data.account)
            }
        })
    }, [])

    if (sent) {
        return <CheckYourEmail email={fields.email} />
    }
    if (pending !== 'provider_signup') {
        return <Navigate to="/" replace />
    }

    function change(event) {
        setFields({ ...fields, [event.target.name]: event.target.value })
    }

    async function handleSubmit(event) {
        event.preventDefault()
        const response = await providerSignup(fields)
        if (response.status === 401) {
            setSent(true)
        } else if (response.status !== 200) {
            setErrors(errorMessages(response))
        }
    }

    return (
        <>
            <h1>Finish signing up</h1>
            {account && (
                <p>
                    {account.provider.name} says you're {account.display}. We need a bit more before you can chat.
                </p>
            )}
            <form className="stacked" onSubmit={handleSubmit}>
                <input name="email" type="email" placeholder="email" required value={fields.email} onChange={change} />
                <input name="username" placeholder="username" required value={fields.username} onChange={change} />
                <input name="display_name" placeholder="display name (optional)" value={fields.display_name} onChange={change} />
                <button>Sign up</button>
                {errors.map((error) => (
                    <p key={error} className="error">{error}</p>
                ))}
            </form>
        </>
    )
}
