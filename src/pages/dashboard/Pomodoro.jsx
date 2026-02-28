import { useState, useEffect, useRef } from 'react'
import { useApp, today } from '../../context/AppContext'
import { PTitle, Stat, Card, Btn, Toggle, Select, Tag } from '../../components/UI'

const playBell = () => {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.frequency.value = 800
    osc.type = 'sine'
    gain.gain.setValueAtTime(0.3, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.5)
    osc.start(ctx.currentTime)
    osc.stop(ctx.currentTime + 1.5)
  } catch (e) {
    // AudioContext not available
  }
}

export default function Pomodoro() {
  const { data, set } = useApp()
  const subjects = data.profile?.subjects || []
  const pomo = data.pomodoro || { sessions: 0, totalFocusMins: 0, history: [] }

  const [mode, setMode] = useState('focus') // focus | short | long
  const [focusMins, setFocusMins] = useState(25)
  const [shortMins, setShortMins] = useState(5)
  const [longMins, setLongMins] = useState(20)
  const [secs, setSecs] = useState(25 * 60)
  const [running, setRunning] = useState(false)
  const [cycle, setCycle] = useState(0) // 0-3
  const [autoBreak, setAutoBreak] = useState(false)
  const [subject, setSubject] = useState(subjects[0] || '')
  const [showSettings, setShowSettings] = useState(false)
  const intervalRef = useRef(null)

  const getMins = (m) => m === 'focus' ? focusMins : m === 'short' ? shortMins : longMins

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setSecs(prev => {
          if (prev <= 1) {
            clearInterval(intervalRef.current)
            setRunning(false)
            playBell()
            handleComplete()
            return 0
          }
          return prev - 1
        })
      }, 1000)
    } else {
      clearInterval(intervalRef.current)
    }
    return () => clearInterval(intervalRef.current)
  }, [running])

  const handleComplete = () => {
    if (mode === 'focus') {
      const newCycle = cycle + 1
      const todayStr = today()

      // Save to pomodoro data
      const newPomo = {
        ...pomo,
        sessions: (pomo.sessions || 0) + 1,
        totalFocusMins: (pomo.totalFocusMins || 0) + focusMins,
        history: [...(pomo.history || []), { date: todayStr, mins: focusMins, subject, completedAt: new Date().toISOString() }]
      }
      set('pomodoro', newPomo)

      // Update heatmap
      const d = new Date()
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
      const hm = { ...(data.heatmap || {}) }
      hm[key] = (hm[key] || 0) + focusMins
      set('heatmap', hm)

      // Also add as session
      set('sessions', [...(data.sessions || []), { subject, secs: focusMins * 60, startedAt: new Date(Date.now() - focusMins * 60000).toISOString(), endedAt: new Date().toISOString(), type: 'pomodoro' }])

      if (newCycle >= 4) {
        setCycle(0)
        switchMode('long')
      } else {
        setCycle(newCycle)
        switchMode('short')
      }
    } else {
      switchMode('focus')
    }
  }

  const switchMode = (newMode) => {
    setMode(newMode)
    const mins = newMode === 'focus' ? focusMins : newMode === 'short' ? shortMins : longMins
    setSecs(mins * 60)
    if (autoBreak) {
      setTimeout(() => setRunning(true), 500)
    }
  }

  const startPause = () => setRunning(!running)
  const reset = () => { setRunning(false); setSecs(getMins(mode) * 60) }
  const skip = () => { setRunning(false); handleComplete() }

  const mm = String(Math.floor(secs / 60)).padStart(2, '0')
  const ss = String(secs % 60).padStart(2, '0')
  const total = getMins(mode) * 60
  const pct = ((total - secs) / total) * 100

  const modeColor = mode === 'focus' ? 'var(--orange)' : mode === 'short' ? 'var(--green)' : 'var(--blue)'
  const modeLabel = mode === 'focus' ? 'FOCUS' : mode === 'short' ? 'SHORT BREAK' : 'LONG BREAK'

  // SVG circle params
  const r = 110
  const c = 2 * Math.PI * r
  const offset = c - (pct / 100) * c

  // Today's stats
  const todayHistory = (pomo.history || []).filter(h => h.date === today())
  const todayPoms = todayHistory.length
  const todayFocusMins = todayHistory.reduce((a, h) => a + (h.mins || 0), 0)

  return (
    <div className="fade-in">
      <PTitle sub="Pomodoro focus timer with auto-cycling">POMODORO</PTitle>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:24 }}>
        {/* Timer */}
        <Card hot style={{ display:'flex', flexDirection:'column', alignItems:'center', padding:40 }}>
          {/* SVG Circle */}
          <div style={{ position:'relative', width:250, height:250, marginBottom:20 }}>
            <svg width="250" height="250" style={{ transform:'rotate(-90deg)' }}>
              <circle cx="125" cy="125" r={r} fill="none" stroke="var(--dim)" strokeWidth="6" />
              <circle cx="125" cy="125" r={r} fill="none" stroke={modeColor} strokeWidth="6" strokeDasharray={c} strokeDashoffset={offset} strokeLinecap="butt" style={{ transition:'stroke-dashoffset 0.5s' }} />
            </svg>
            <div style={{ position:'absolute', inset:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center' }}>
              <div style={{ fontFamily:'Bebas Neue', fontSize:'3.5rem', letterSpacing:4, color:modeColor }}>{mm}:{ss}</div>
              <div style={{ fontSize:'0.7rem', color:'var(--muted)', fontFamily:'Space Mono', letterSpacing:2 }}>{modeLabel}</div>
            </div>
          </div>

          {/* Cycle dots */}
          <div style={{ display:'flex', gap:8, marginBottom:20 }}>
            {[0, 1, 2, 3].map(i => (
              <div key={i} style={{ width:12, height:12, borderRadius:'50%', background: i < cycle ? 'var(--orange)' : 'var(--dim)', transition:'background 0.3s' }} />
            ))}
          </div>

          {/* Subject selector */}
          {subjects.length > 0 && (
            <div style={{ marginBottom:16, width:'100%', maxWidth:200 }}>
              <Select options={[{ value:'', label:'General' }, ...subjects.map(s => ({ value:s, label:s }))]} value={subject} onChange={e => setSubject(e.target.value)} />
            </div>
          )}

          {/* Controls */}
          <div style={{ display:'flex', gap:8 }}>
            <Btn onClick={startPause}>{running ? 'PAUSE' : 'START'}</Btn>
            <Btn ghost onClick={reset}>RESET</Btn>
            <Btn ghost onClick={skip}>SKIP →</Btn>
          </div>
        </Card>

        {/* Right panel */}
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          {/* Today stats */}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
            <Stat label="Pomodoros Today" value={todayPoms} />
            <Stat label="Focus Mins Today" value={todayFocusMins} color="var(--green)" />
            <Stat label="All-Time Sessions" value={pomo.sessions || 0} color="var(--blue)" />
            <Stat label="Total Focus Hrs" value={((pomo.totalFocusMins || 0) / 60).toFixed(1)} color="var(--purple)" />
          </div>

          {/* Settings */}
          <Card>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom: showSettings ? 12 : 0 }}>
              <Btn ghost small onClick={() => setShowSettings(!showSettings)}>⚙️ {showSettings ? 'Hide Settings' : 'Settings'}</Btn>
              <span style={{ fontSize:'0.7rem', color:'var(--muted)', fontFamily:'Space Mono' }}>{focusMins} / {shortMins} / {longMins}</span>
            </div>
            {showSettings && (
              <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
                <div>
                  <div style={{ fontSize:'0.65rem', color:'var(--muted)', fontFamily:'Space Mono', marginBottom:4 }}>FOCUS ({focusMins} min)</div>
                  <input type="range" min={10} max={60} value={focusMins} onChange={e => { setFocusMins(+e.target.value); if (mode === 'focus' && !running) setSecs(+e.target.value * 60) }} style={{ width:'100%', accentColor:'var(--orange)' }} />
                </div>
                <div>
                  <div style={{ fontSize:'0.65rem', color:'var(--muted)', fontFamily:'Space Mono', marginBottom:4 }}>SHORT BREAK ({shortMins} min)</div>
                  <input type="range" min={3} max={15} value={shortMins} onChange={e => { setShortMins(+e.target.value); if (mode === 'short' && !running) setSecs(+e.target.value * 60) }} style={{ width:'100%', accentColor:'var(--green)' }} />
                </div>
                <div>
                  <div style={{ fontSize:'0.65rem', color:'var(--muted)', fontFamily:'Space Mono', marginBottom:4 }}>LONG BREAK ({longMins} min)</div>
                  <input type="range" min={10} max={30} value={longMins} onChange={e => { setLongMins(+e.target.value); if (mode === 'long' && !running) setSecs(+e.target.value * 60) }} style={{ width:'100%', accentColor:'var(--blue)' }} />
                </div>
                <Toggle checked={autoBreak} onChange={setAutoBreak} label="Auto-start breaks" />
              </div>
            )}
          </Card>

          {/* Recent history */}
          <Card>
            <div style={{ fontSize:'0.7rem', color:'var(--muted)', fontFamily:'Space Mono', marginBottom:8, letterSpacing:1 }}>RECENT POMODOROS</div>
            {(pomo.history || []).length === 0 ? (
              <div style={{ fontSize:'0.8rem', color:'var(--muted)', padding:'20px 0', textAlign:'center' }}>No pomodoros yet. Start one!</div>
            ) : (
              (pomo.history || []).slice(-10).reverse().map((h, i) => (
                <div key={i} style={{ display:'flex', justifyContent:'space-between', padding:'6px 0', borderBottom:'1px solid var(--border)', fontSize:'0.75rem' }}>
                  <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                    <span>🍅</span>
                    <Tag>{h.subject || 'General'}</Tag>
                    <span style={{ fontFamily:'Space Mono' }}>{h.mins}m</span>
                  </div>
                  <span style={{ color:'var(--muted)', fontSize:'0.65rem' }}>{h.completedAt ? new Date(h.completedAt).toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit' }) : h.date}</span>
                </div>
              ))
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}
