import { Link, NavLink, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { useAuth } from './AuthContext'
import Landing from './pages/Landing'
import Auth from './pages/Auth'
import Dashboard from './pages/Dashboard'
import NewHuddle from './pages/NewHuddle'
import Huddle from './pages/Huddle'
import Profile from './pages/Profile'
import { Plus, Compass, User } from 'lucide-react'

function Shell() {
  const { user, loading } = useAuth()
  if (loading) {
    return (
      <p
        className="center"
        style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-secondary)' }}
      >
        Loading...
      </p>
    )
  }
  if (!user) return <Navigate to="/login" replace />
  return (
    <>
      <header className="bar">
        <div className="bar-inner">
          <Link to="/app" className="logo">
            huddle
          </Link>
          <nav className="nav-links">
            <NavLink to="/app" end className="nav-item">
              <Compass size={16} /> Browse
            </NavLink>
            <NavLink to="/app/new" className="nav-item">
              <Plus size={16} /> Host
            </NavLink>
            <NavLink to="/app/profile" className="nav-item">
              <User size={16} /> Profile
            </NavLink>
          </nav>
        </div>
      </header>
      <main className="page">
        <Outlet />
      </main>
    </>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Auth mode="login" />} />
      <Route path="/signup" element={<Auth mode="signup" />} />
      <Route path="/app" element={<Shell />}>
        <Route index element={<Dashboard />} />
        <Route path="new" element={<NewHuddle />} />
        <Route path="huddle/:id" element={<Huddle />} />
        <Route path="profile" element={<Profile />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}