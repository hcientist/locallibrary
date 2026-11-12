// src/api.js

// Read one cookie, such as Django's csrftoken, from document.cookie
export function getCookie(name) {
    const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))
    return match ? decodeURIComponent(match[1]) : null
}

// Call one of Django's JSON endpoints, and return { ok, status, data }
export async function api(url, { method = 'GET', body } = {}) {
    const headers = { Accept: 'application/json' }
    if (body !== undefined) {
        headers['Content-Type'] = 'application/json'
    }
    if (method !== 'GET') {
        // Django refuses a POST, PUT or DELETE that doesn't send its CSRF token back
        headers['X-CSRFToken'] = getCookie('csrftoken') ?? ''
    }
    const response = await fetch(url, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
    })
    const data = response.status === 204 ? null : await response.json().catch(() => null)
    return { ok: response.ok, status: response.status, data }
}
