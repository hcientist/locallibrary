// src/pages/Rooms.jsx
import { useEffect, useState } from 'react'
import { Link } from 'react-router'

import { api } from '../api'

export default function Rooms() {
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
        </>
    )
}
