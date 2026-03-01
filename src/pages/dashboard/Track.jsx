import { useState, useEffect, useRef, useMemo } from 'react'
import { useApp, today } from '../../context/AppContext'
import { PTitle, Stat, Card, Btn, Select, Tag, Empty, AnimatedNumber, HeatCell } from '../../components/UI'

function TimerRing({ secs, targetSecs = 1500, running }) {
  const R = 100, C = 2 * Math.PI * R
  const pct = Math.min(secs / targetSecs, 1)
  const offset = C * (1 - pct)
  const color = pct < 0.5 ? 'var(--green)' : pct < 0.9 ? 'var(--orange)' : 'var(--red)'

  return (
    <div style={{ position: 'relative', width: 240, height: 240, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg width="240" height="240" style={{ position: 'absolute', top: 0, left: 0, transform: 'rotate(-90deg)' }}>
        <circle cx="120" cy="120" r={R} fill="none" stroke="var(--dim)" strokeWidth="6" />
        <circle cx="120" cy="120" r={R} fill="none" stroke={color}
          strokeWidth="6" strokeLinecap="round"
          strokeDasharray={C} strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1s linear, stroke 0.5s ease' }} />
      </svg>
      <div style={{ zIndex: 10, fontFamily: 'Bebas Neue', fontSize: '4.5rem', letterSpacing: 4, color: running ? color : 'var(--text)', transition: 'color 0.5s' }}>
        {Math.floor(secs / 3600) > 0 ? `${Math.floor(secs / 3600)}:${String(Math.floor((secs % 3600) / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}` : `${String(Math.floor((secs % 3600) / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`}
      </div>
    </div>
  )
}

export default function Track() {
  const { data, set, playAlarm } = useApp()
  const sessions = data.sessions || []
  const habits = data.habits || []
  const subjects = data.profile?.subjects || []

  // Timer state
  const [running, setRunning] = useState(false)
  const [secs, setSecs] = useState(0)
  const [subject, setSubject] = useState(subjects[0] || '')
  const [startedAt, setStartedAt] = useState(null)
  const [toast, setToast] = useState(null)
  const intervalRef = useRef(null)

  // Habit click animation state
  const [animatingHabit, setAnimatingHabit] = useState(null)
  const [expandedHabit, setExpandedHabit] = useState(null)

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => setSecs(p => p + 1), 1000)
    } else {
      clearInterval(intervalRef.current)
    }
    return () => clearInterval(intervalRef.current)
  }, [running])

  const start = () => { setRunning(true); setStartedAt(new Date().toISOString()) }
  const pause = () => setRunning(false)
  const end = () => {
    if (secs < 10) { setRunning(false); setSecs(0); return }
    const session = { subject, secs, startedAt: startedAt || new Date().toISOString(), endedAt: new Date().toISOString(), type: 'timer' }
    set('sessions', [...sessions, session])

    const streaks = { ...(data.streaks || {}) }
    const todayStr = today()
    if (streaks.lastStudyDate !== todayStr) {
      const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1)
      if (streaks.lastStudyDate === yesterday.toDateString()) {
        streaks.study = (streaks.study || 0) + 1
      } else if (streaks.lastStudyDate !== todayStr) {
        streaks.study = 1
      }
      streaks.lastStudyDate = todayStr
    }
    set('streaks', streaks)

    const d = new Date()
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    const hm = { ...(data.heatmap || {}) }
    hm[key] = (hm[key] || 0) + secs / 60
    set('heatmap', hm)

    playAlarm()
    setToast(`Session saved! ${(secs / 3600).toFixed(2)}h of ${subject || 'study'}`)
    setTimeout(() => setToast(null), 4000)

    setRunning(false)
    setSecs(0)
    setStartedAt(null)
  }

  const toggleHabit = (id) => {
    setAnimatingHabit(id)
    setTimeout(() => setAnimatingHabit(null), 300)

    const todayStr = today()
    set('habits', habits.map(h => h.id === id ? { ...h, doneDate: h.doneDate === todayStr ? null : todayStr } : h))

    const allDoneObj = habits.map(h => h.id === id ? { ...h, doneDate: h.doneDate === todayStr ? null : todayStr } : h)
    const allDone = allDoneObj.every(h => h.doneDate === todayStr)
    if (allDone) {
      const streaks = { ...(data.streaks || {}) }
      streaks.lastHabitDate = todayStr
      streaks.habit = (streaks.habit || 0) + 1
      set('streaks', streaks)
    }
  }

  const todayHrs = sessions.filter(s => new Date(s.startedAt).toDateString() === today()).reduce((a, s) => a + (s.secs || 0), 0) / 3600
  const todaySessions = sessions.filter(s => new Date(s.startedAt).toDateString() === today()).length
  const habitsToday = habits.filter(h => h.doneDate === today()).length

  const getHabitHistory = (habitId) => {
    const days = []
    for (let i = 29; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i)
      const ds = d.toDateString()
      const habit = habits.find(h => h.id === habitId)
      days.push({ date: ds, done: habit?.doneDate === ds, label: d.getDate() })
    }
    return days
  }

  return (
    <div className="fade-in">
      <PTitle sub="Study timer and habits">FOCUS & TRACK</PTitle>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 12, marginBottom: 24 }}>
        <Card style={{ padding: 16 }} className="card-hover">
          <div style={{ fontSize: '0.65rem', color: 'var(--muted)', textTransform: 'uppercase', fontFamily: 'Space Mono', letterSpacing: 1, marginBottom: 4 }}>Today Mins</div>
          <div style={{ fontFamily: 'Bebas Neue', fontSize: '2rem', color: 'var(--orange)' }}><AnimatedNumber value={Math.floor(todayHrs * 60)} /></div>
        </Card>
        <Card style={{ padding: 16 }} className="card-hover">
          <div style={{ fontSize: '0.65rem', color: 'var(--muted)', textTransform: 'uppercase', fontFamily: 'Space Mono', letterSpacing: 1, marginBottom: 4 }}>Sessions Today</div>
          <div style={{ fontFamily: 'Bebas Neue', fontSize: '2rem', color: 'var(--blue)' }}><AnimatedNumber value={todaySessions} /></div>
        </Card>
        <Card style={{ padding: 16 }} className="card-hover">
          <div style={{ fontSize: '0.65rem', color: 'var(--muted)', textTransform: 'uppercase', fontFamily: 'Space Mono', letterSpacing: 1, marginBottom: 4 }}>Habits Done</div>
          <div style={{ fontFamily: 'Bebas Neue', fontSize: '2rem', color: 'var(--green)' }}>{habitsToday}/{habits.length}</div>
        </Card>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
        {/* Timer */}
        <Card className="card-hover">
          <div style={{ textAlign: 'center' }}>
            <TimerRing secs={secs} running={running} targetSecs={1500} />
            {subjects.length > 0 && (
              <div style={{ marginTop: 24, marginBottom: 16 }}>
                <Select options={[{ value: '', label: 'No subject' }, ...subjects.map(s => ({ value: s, label: s }))]} value={subject} onChange={e => setSubject(e.target.value)} />
              </div>
            )}
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
              {!running ? (
                <Btn className="btn-press" onClick={secs > 0 ? () => setRunning(true) : start}>{secs > 0 ? 'RESUME' : 'START SESSION'}</Btn>
              ) : (
                <Btn className="btn-press" onClick={pause} ghost>PAUSE</Btn>
              )}
              {secs > 0 && <Btn className="btn-press" onClick={end} ghost>END SESSION</Btn>}
            </div>
          </div>
        </Card>

        {/* Habits */}
        <Card className="card-hover">
          <div style={{ fontSize: '0.7rem', color: 'var(--muted)', fontFamily: 'Space Mono', marginBottom: 12, letterSpacing: 1 }}>DAILY HABITS</div>
          {habits.length === 0 ? <Empty icon="📋" title="No habits" sub="Add habits in onboarding" /> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {habits.map((h, i) => {
                const isHovered = false // Simplified inline css approach below
                const checked = h.doneDate === today()
                return (
                  <div key={h.id} className={`slide-up delay-${Math.min(i + 1, 6)}`}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: 'var(--card2)', border: `1px solid ${checked ? 'var(--green)' : 'var(--border)'}`, cursor: 'pointer', transition: 'all 0.2s', borderRadius: 4 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1 }} onClick={() => toggleHabit(h.id)}>
                        <div style={{
                          width: 20, height: 20, borderRadius: 4,
                          border: `2px solid ${checked ? 'var(--green)' : 'var(--muted)'}`,
                          background: checked ? 'var(--green)' : 'transparent',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          transform: animatingHabit === h.id ? 'scale(1.3)' : 'scale(1)',
                          transition: 'all 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
                        }}>
                          {checked && <span style={{ color: '#fff', fontSize: '12px', fontWeight: 'bold' }}>✓</span>}
                        </div>
                        <span style={{ fontSize: '0.9rem', textDecoration: checked ? 'line-through' : 'none', color: checked ? 'var(--muted)' : 'var(--text)', transition: 'color 0.2s' }}>{h.label}</span>
                      </div>
                      <span style={{ fontSize: '0.7rem', color: 'var(--muted)', cursor: 'pointer', padding: 4 }} onClick={() => setExpandedHabit(expandedHabit === h.id ? null : h.id)}>
                        {expandedHabit === h.id ? '▲' : '▼'}
                      </span>
                    </div>
                    {expandedHabit === h.id && (
                      <div className="slide-up" style={{ padding: '12px 16px', background: 'var(--card)', border: '1px solid var(--border)', borderTop: 'none', borderBottomLeftRadius: 4, borderBottomRightRadius: 4, animationDuration: '0.2s' }}>
                        <div style={{ fontSize: '0.6rem', color: 'var(--muted)', marginBottom: 8, fontFamily: 'Space Mono' }}>LAST 30 DAYS</div>
                        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                          {getHabitHistory(h.id).map((d, i2) => (
                            <div key={i2} title={d.date} style={{ width: 12, height: 12, borderRadius: 2, background: d.done ? 'var(--green)' : 'var(--dim)' }} />
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </Card>
      </div>

      {toast && (
        <div className="slide-up" style={{
          position: 'fixed', bottom: '28px', right: '28px',
          background: 'var(--card)', border: '1px solid var(--border-hot)',
          padding: '14px 20px', zIndex: 999, maxWidth: '320px',
          boxShadow: '0 8px 32px rgba(232,93,4,0.15)', borderRadius: 4
        }}>
          <span style={{ color: 'var(--green)' }}>✅ </span>
          <span style={{ fontSize: '0.88rem' }}>{toast}</span>
        </div>
      )}
    </div>
  )
}
