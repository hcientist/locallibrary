// src/App.jsx
import { BrowserRouter, Route, Routes } from 'react-router'

import AuthProvider from './AuthProvider'
import Layout from './Layout'
import Login from './pages/Login'
import Profile from './pages/Profile'
import ProviderSignup from './pages/ProviderSignup'
import Rooms from './pages/Rooms'
import Signup from './pages/Signup'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Rooms />} />
            <Route path="login" element={<Login />} />
            <Route path="signup" element={<Signup />} />
            <Route path="signup/provider" element={<ProviderSignup />} />
            <Route path="profile" element={<Profile />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
