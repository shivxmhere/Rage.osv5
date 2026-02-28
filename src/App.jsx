import { Routes, Route, Navigate } from 'react-router-dom'
import { useApp } from './context/AppContext'
import Landing from './pages/Landing'
import Auth from './pages/Auth'
import Onboarding from './pages/Onboarding'
import Dashboard from './pages/Dashboard'

export default function App() {
  const { user, ready } = useApp()
  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to={ready ? '/app' : '/onboarding'} /> : <Landing />} />
      <Route path="/auth" element={user ? <Navigate to={ready ? '/app' : '/onboarding'} /> : <Auth />} />
      <Route path="/onboarding" element={!user ? <Navigate to="/" /> : ready ? <Navigate to="/app" /> : <Onboarding />} />
      <Route path="/app/*" element={!user ? <Navigate to="/" /> : !ready ? <Navigate to="/onboarding" /> : <Dashboard />} />
    </Routes>
  )
}
