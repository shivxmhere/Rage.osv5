import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { Btn, Input, Card, Bar } from '../components/UI'

const MOCK_USERS = { admin:'admin123', demo:'demo123' }

export default function Auth() {
  const { setUser, setReady } = useApp()
  const nav = useNavigate()
  const [mode, setMode] = useState('login')
  const [step, setStep] = useState(1)
  const [name, setName] = useState('')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [pass, setPass] = useState('')
  const [err, setErr] = useState('')

  const pwStrength = () => {
    if (pass.length < 8) return { label:'WEAK', pct:30, color:'var(--red)' }
    const hasMixed = /[a-z]/.test(pass) && /[A-Z]/.test(pass) && /\d/.test(pass)
    const hasSpecial = /[^a-zA-Z0-9]/.test(pass)
    if (hasMixed && hasSpecial) return { label:'STRONG', pct:100, color:'var(--green)' }
    if (hasMixed || pass.length >= 10) return { label:'MEDIUM', pct:60, color:'var(--orange)' }
    return { label:'WEAK', pct:30, color:'var(--red)' }
  }

  const doLogin = () => {
    setErr('')
    if (!username.trim() || !pass.trim()) { setErr('Fill all fields'); return }
    const names = JSON.parse(localStorage.getItem('ro_names') || '{}')
    if (names[username]) {
      setUser({ name: names[username], username })
      const d = localStorage.getItem('ro_data')
      if (d) setReady(true)
      nav(d ? '/app' : '/onboarding')
    } else if (MOCK_USERS[username] === pass) {
      const n = username.charAt(0).toUpperCase() + username.slice(1)
      setUser({ name: n, username })
      nav('/onboarding')
    } else {
      setErr('User not found or wrong password')
    }
  }

  const doSignup = () => {
    setErr('')
    if (step === 1) {
      if (!name.trim() || !username.trim()) { setErr('Name and username required'); return }
      if (username.length < 3) { setErr('Username must be 3+ chars'); return }
      const names = JSON.parse(localStorage.getItem('ro_names') || '{}')
      if (names[username]) { setErr('Username taken'); return }
      setStep(2)
    } else {
      if (!email.includes('@') || pass.length < 6) { setErr('Valid email and 6+ char password needed'); return }
      const names = JSON.parse(localStorage.getItem('ro_names') || '{}')
      names[username] = name
      localStorage.setItem('ro_names', JSON.stringify(names))
      setUser({ name, username })
      nav('/onboarding')
    }
  }

  const guestLogin = () => {
    setUser({ name:'Guest', username:'guest_' + Date.now(), isGuest:true })
    setReady(true)
    nav('/app')
  }

  const pw = pwStrength()

  const PREVIEW_MODULES = ['📊 Report','⚡ Track','🍅 Pomodoro','🃏 Flashcards','📝 Exams','📓 Journal','🔥 Feed','📚 Vault','🎯 Goals']

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', padding:20 }}>
      <div style={{ width:'100%', maxWidth:440 }} className="fade-in">

        <div style={{ textAlign:'center', marginBottom:30 }}>
          <div style={{ fontFamily:'Bebas Neue', fontSize:'2.5rem', letterSpacing:6, color:'var(--orange)', cursor:'pointer' }} onClick={() => nav('/')}>RAGE OS</div>
          <div style={{ fontFamily:'Space Mono', fontSize:'0.65rem', color:'var(--muted)', letterSpacing:2, marginTop:4 }}>
            {mode === 'login' ? 'WELCOME BACK, WARRIOR' : step === 1 ? 'JOIN THE GRIND' : 'ALMOST THERE'}
          </div>
        </div>

        {/* Onboarding preview for signup */}
        {mode === 'signup' && step === 1 && (
          <div style={{ marginBottom:20, padding:12, background:'var(--card)', border:'1px solid var(--border)', overflow:'hidden' }}>
            <div style={{ fontSize:'0.65rem', color:'var(--muted)', fontFamily:'Space Mono', marginBottom:8, letterSpacing:1 }}>PREVIEW — YOUR DASHBOARD AWAITS</div>
            <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
              {PREVIEW_MODULES.map(m => (
                <div key={m} style={{ padding:'4px 10px', background:'var(--card2)', border:'1px solid var(--border)', fontSize:'0.7rem', color:'var(--muted)', filter:'blur(0.5px)', opacity:0.6 }}>{m}</div>
              ))}
            </div>
          </div>
        )}

        <Card hot style={{ padding:30 }}>
          {/* Tab switch */}
          <div style={{ display:'flex', gap:0, marginBottom:24 }}>
            {['login','signup'].map(m => (
              <button key={m} onClick={() => { setMode(m); setStep(1); setErr('') }} style={{
                flex:1, padding:'10px 0', background:'transparent', border:'none', borderBottom: mode === m ? '2px solid var(--orange)' : '2px solid transparent',
                color: mode === m ? 'var(--orange)' : 'var(--muted)', fontWeight:700, fontSize:'0.85rem', cursor:'pointer', fontFamily:'Syne', textTransform:'uppercase', letterSpacing:2
              }}>
                {m === 'login' ? 'LOG IN' : 'SIGN UP'}
              </button>
            ))}
          </div>

          {mode === 'login' ? (
            <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
              <Input label="Username" value={username} onChange={e => setUsername(e.target.value)} placeholder="e.g. warrior42" />
              <Input label="Password" type="password" value={pass} onChange={e => setPass(e.target.value)} placeholder="Your password" onKeyDown={e => e.key === 'Enter' && doLogin()} />
              {err && <div style={{ fontSize:'0.75rem', color:'var(--red)' }}>{err}</div>}
              <Btn onClick={doLogin} style={{ marginTop:8 }}>LOG IN</Btn>
            </div>
          ) : step === 1 ? (
            <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
              <Input label="Full Name" value={name} onChange={e => setName(e.target.value)} placeholder="Your real name" />
              <Input label="Username" value={username} onChange={e => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g,''))} placeholder="Choose a username" />
              {err && <div style={{ fontSize:'0.75rem', color:'var(--red)' }}>{err}</div>}
              <Btn onClick={doSignup} style={{ marginTop:8 }}>NEXT →</Btn>
            </div>
          ) : (
            <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
              <Input label="Email" value={email} onChange={e => setEmail(e.target.value)} placeholder="your@email.com" type="email" />
              <Input label="Password" type="password" value={pass} onChange={e => setPass(e.target.value)} placeholder="6+ characters" />
              {pass.length > 0 && (
                <div>
                  <Bar pct={pw.pct} color={pw.color} height={4} />
                  <div style={{ fontSize:'0.6rem', color:pw.color, fontFamily:'Space Mono', marginTop:4, letterSpacing:1 }}>{pw.label}</div>
                </div>
              )}
              {err && <div style={{ fontSize:'0.75rem', color:'var(--red)' }}>{err}</div>}
              <div style={{ display:'flex', gap:8 }}>
                <Btn ghost onClick={() => setStep(1)}>← BACK</Btn>
                <Btn onClick={doSignup} style={{ flex:1 }}>CREATE ACCOUNT</Btn>
              </div>
            </div>
          )}

          {/* Divider */}
          <div style={{ display:'flex', alignItems:'center', gap:12, margin:'20px 0' }}>
            <div style={{ flex:1, height:1, background:'var(--border)' }} />
            <span style={{ fontSize:'0.65rem', color:'var(--muted)', fontFamily:'Space Mono' }}>OR</span>
            <div style={{ flex:1, height:1, background:'var(--border)' }} />
          </div>

          {/* Guest mode */}
          <Btn ghost onClick={guestLogin} style={{ width:'100%', marginBottom:8 }}>👤 CONTINUE AS GUEST</Btn>

          {/* OAuth mock */}
          <div style={{ display:'flex', gap:8 }}>
            <Btn ghost small style={{ flex:1, fontSize:'0.7rem' }} onClick={() => alert('OAuth coming soon')}>🔗 Google</Btn>
            <Btn ghost small style={{ flex:1, fontSize:'0.7rem' }} onClick={() => alert('OAuth coming soon')}>🐙 GitHub</Btn>
          </div>
        </Card>

        <div style={{ textAlign:'center', marginTop:16, fontSize:'0.65rem', color:'var(--dim)', fontFamily:'Space Mono' }}>
          If stuck in a loop: localStorage.clear(); location.reload()
        </div>
      </div>
    </div>
  )
}
