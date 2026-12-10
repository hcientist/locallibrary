// src/pages/Rooms.jsx
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router' //useNav from p3

import { api } from '../api'
import { useAuth } from '../auth' //p3

export default function Rooms() {
    const { user } = useAuth() //p3
    const [search, setSearch] = useState('')
    const [rooms, setRooms] = useState(null)

    useEffect(() => {
        let ignore = false
        const query = new URLSearchParams({ search })
        api(`/api/rooms/?${query}`).then(({ data }) => {
            if (!ignore) {
                setRooms(data.items)
            }
        })
        // React calls this before running the effect again, when `search` changes
        return () => {
            ignore = true
        }
    }, [search])

    return (
        <>
            <h1>Chat rooms</h1>
            <input
                type="search"
                placeholder="Search rooms"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
            />
            {rooms === null ? (
                <p>Loading…</p>
            ) : rooms.length === 0 ? (
                <p>No rooms found.</p>
            ) : (
                <ul>
                    {rooms.map((room) => (
                        <li key={room.id}>
                            <Link to={`/rooms/${room.id}`}>{room.name}</Link>
                            {room.topic && ` (${room.topic})`}
                        </li>
                    ))}
                </ul>
            )}
            {/* p3 */}
            {user && <NewRoom />}
        </>
    )
}


// p3
function NewRoom() {
    const navigate = useNavigate()
    const [name, setName] = useState('')
    const [topic, setTopic] = useState('')
    const [error, setError] = useState(null)

    async function handleSubmit(event) {
        event.preventDefault()
        const { status, data } = await api('/api/rooms/', { method: 'POST', body: { name, topic } })
        if (status === 201) {
            navigate(`/rooms/${data.id}`)
        } else if (status === 409) {
            setError(
                <>
                    {data.message}: <Link to={`/rooms/${data.existing_id}`}>go there</Link>
                </>,
            )
        } else if (typeof data?.detail === 'string') {
            setError(data.detail)
        } else {
            setError(`Couldn't create the room (error ${status}).`)
        }
    }

    return (
        <form className="stacked" onSubmit={handleSubmit}>
            <h2>New room</h2>
            <input
                placeholder="name"
                required
                maxLength={50}
                pattern="\w+"
                value={name}
                onChange={(event) => setName(event.target.value)}
            />
            <input placeholder="topic" value={topic} onChange={(event) => setTopic(event.target.value)} />
            <button>Create</button>
            {error && <p className="error">{error}</p>}
        </form>
    )
}