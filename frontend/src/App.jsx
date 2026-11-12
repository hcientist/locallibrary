// src/App.jsx
import { BrowserRouter, Route, Routes } from 'react-router'

import Layout from './Layout'
import Rooms from './pages/Rooms'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Rooms />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
