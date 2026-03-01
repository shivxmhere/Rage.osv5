import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { Spinner } from '../components/UI'

export default function Auth() {
  const [loading, setLoading] = useState(false)
  const { setUser, setReady } = useApp()
  const navigate = useNavigate()

  const handleGoogle = async () => {
    setLoading(true)
    // Simulate Google OAuth delay
    await new Promise(r => setTimeout(r, 1200))

    const mockUser = {
      name: 'Google User',
      email: 'user@gmail.com',
      googleId: 'g_' + Date.now(),
      avatar: 'G',
      provider: 'google',
      joinedAt: new Date().toISOString()
    }

    setUser(mockUser)
    const existing = JSON.parse(localStorage.getItem('ro_user') || 'null')
    if (existing && localStorage.getItem('ro_ready') === 'true') {
      navigate('/app')
    } else {
      navigate('/onboarding')
    }
    setLoading(false)
  }

  const handleGuest = () => {
    setUser({ isGuest: true, name: 'Guest Explorer', username: 'guest', joinedAt: new Date().toISOString() })
    setReady(true)
    navigate('/app')
  }

  return (
    <div className="fade-in" style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'radial-gradient(circle at center, rgba(232,93,4,0.1) 0%, var(--bg) 60%)',
      padding: 24
    }}>

      <div className="scale-in" style={{ width: '100%', maxWidth: 460, background: 'var(--card)', border: '1px solid var(--border)', padding: 40, position: 'relative', zIndex: 10, animationDuration: '0.4s' }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <h1 style={{ fontFamily: 'Bebas Neue', fontSize: '4rem', letterSpacing: 6, color: 'var(--orange)', marginBottom: 4 }}>RAGE OS</h1>
          <p style={{ fontFamily: 'Space Mono', fontSize: '0.8rem', color: 'var(--muted)', letterSpacing: 2, textTransform: 'uppercase' }}>Rise. Achieve. Grow. Evolve.</p>
        </div>

        <div style={{ height: 1, background: 'var(--border)', marginBottom: 32 }} />

        <button
          className="btn-press card-hover"
          onClick={handleGoogle}
          disabled={loading}
          style={{
            width: '100%', padding: '14px 28px', background: '#fff', color: '#1f1f1f', border: '1px solid #ddd',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12,
            fontFamily: 'Syne', fontWeight: 700, fontSize: '1rem', cursor: loading ? 'wait' : 'pointer',
            transition: 'all 0.2s', opacity: loading ? 0.7 : 1
          }}
        >
          {loading ? <Spinner /> : (
            <svg width="20" height="20" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
          )}
          {loading ? 'Signing in with Google...' : 'Continue with Google'}
        </button>

        <p style={{ fontSize: '0.65rem', color: 'var(--muted)', textAlign: 'center', marginTop: 16 }}>
          By continuing, you agree to our Terms and Privacy Policy
        </p>

        <div style={{ textAlign: 'center', marginTop: 24 }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--muted)', cursor: 'pointer' }} onClick={handleGuest} className="card-hover">
            Just exploring? <span style={{ color: 'var(--orange)' }}>→ Continue as guest</span>
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 16, marginTop: 40, flexWrap: 'wrap', justifyContent: 'center' }}>
        {[
          { color: 'var(--orange)', icon: '⚡', name: 'Track' },
          { color: 'var(--blue)', icon: '🤖', name: 'AI Tutor' },
          { color: 'var(--purple)', icon: '📈', name: 'RAGE Score' }
        ].map((feat, i) => (
          <div key={i} className={`slide-up bounce delay-${i + 1}`} style={{
            background: 'var(--card2)', border: `1px solid ${feat.color}`, padding: '12px 20px',
            display: 'flex', alignItems: 'center', gap: 12, animationDuration: '2s'
          }}>
            <span style={{ fontSize: '1.2rem' }}>{feat.icon}</span>
            <span style={{ fontFamily: 'Space Mono', fontSize: '0.75rem', color: feat.color, letterSpacing: 1 }}>{feat.name}</span>
          </div>
        ))}
      </div>

    </div>
  )
}
