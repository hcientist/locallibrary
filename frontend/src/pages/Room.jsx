// src/pages/Room.jsx
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'

import { api } from '../api'
import { useAuth } from '../auth'

const PAGE_SIZE = 50

// The room's newest PAGE_SIZE messages, oldest first
async function fetchMessages(roomId) {
    const url = `/api/rooms/${roomId}/messages?limit=${PAGE_SIZE}`
    const first = await api(url)
    if (first.data.count <= PAGE_SIZE) {
        return first.data.items
    }
    const last = await api(`${url}&offset=${first.data.count - PAGE_SIZE}`)
    return last.data.items
}

export default function Room() {
    const { roomId } = useParams()
    const { user } = useAuth()
    const [room, setRoom] = useState(null)
    const [messages, setMessages] = useState([])

    useEffect(() => {
        api(`/api/rooms/${roomId}`).then(({ ok, data }) => setRoom(ok ? data : false))
        fetchMessages(roomId).then(setMessages)
    }, [roomId])

    // Listen to the room's WebSocket, like the chat page does, and reload
    // the messages whenever anyone says something
    const roomName = room ? room.name : null
    useEffect(() => {
        if (!roomName) {
            return
        }
        const scheme = window.location.protocol === 'https:' ? 'wss' : 'ws'
        const socket = new WebSocket(`${scheme}://${window.location.host}/ws/chat/${roomName}/`)
        socket.onmessage = () => fetchMessages(roomId).then(setMessages)
        return () => socket.close()
    }, [roomId, roomName])

    if (room === false) {
        return <p>There's no such room. <Link to="/">Back to the rooms</Link></p>
    }
    if (room === null) {
        return <p>Loading…</p>
    }
    return (
        <>
            <h1>{room.name}</h1>
            {room.topic && <p>{room.topic}</p>}
            <ol className="messages">
                {messages.map((message) => (
                    <li key={message.id} className={user && message.author === user.id ? 'mine' : undefined}>
                        {message.content}
                    </li>
                ))}
            </ol>
            {user ? <SendMessage roomId={roomId} /> : <p><Link to="/login">Log in</Link> to say something.</p>}
        </>
    )
}

function SendMessage({ roomId }) {
    const [content, setContent] = useState('')
    const [error, setError] = useState(null)

    async function handleSubmit(event) {
        event.preventDefault()
        const { ok, data } = await api(`/api/rooms/${roomId}/messages`, {
            method: 'POST',
            body: { content },
        })
        if (ok) {
            // No need to add it to the list: the WebSocket tells us about it
            setContent('')
            setError(null)
        } else {
            setError(data?.detail ?? 'Your message was not sent.')
        }
    }

    return (
        <form onSubmit={handleSubmit}>
            <input value={content} onChange={(event) => setContent(event.target.value)} />
            <button>Send</button>
            {error && <p className="error">{error}</p>}
        </form>
    )
}
