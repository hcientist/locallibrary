// src/auth.js
import { createContext, useContext } from 'react'

// Where allauth's headless API for browsers lives
export const ALLAUTH = '/_allauth/browser/v1'

export const AuthContext = createContext(null)

// Any component can ask who's logged in, with const { user } = useAuth()
export function useAuth() {
    return useContext(AuthContext)
}

// The messages to show for one of allauth's responses
export function errorMessages(response) {
    if (response.errors) {
        return response.errors.map((error) => error.message)
    }
    return ['Something went wrong. Please try again.']
}
