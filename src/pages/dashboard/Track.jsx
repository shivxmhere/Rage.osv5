import { useState, useEffect, useRef, useMemo } from 'react'
import { useApp, today } from '../../context/AppContext'
import { PTitle, Stat, Card, Btn, Select, Tag, Empty, Toggle, AddRow, Bar, HeatCell } from '../../components/UI'

export default function Track() {
  const { data, set } = useApp()
  const sessions = data.sessions || []
  const habits = data.habits || []
  const subjects = data.profile?.subjects || []

  // Timer state
  const [running, setRunning] = useState(false)
  const [secs, setSecs] = useState(0)
  const [subject, setSubject] = useState(subjects[0] || '')
  const [startedAt, setStartedAt] = useState(null)
  const intervalRef = useRef(null)

  // Music state
  const [showMusic, setShowMusic] = useState(false)
  const [musicUrl, setMusicUrl] = useState('')
  const [activePreset, setActivePreset] = useState(null)
  const [customUrl, setCustomUrl] = useState('')

  const PRESETS = [
    { label:'Lo-Fi Hip Hop', url:'https://www.youtube-nocookie.com/embed/jfKfPfyJRdk?autoplay=0' },
    { label:'Deep Focus', url:'https://www.youtube-nocookie.com/embed/WPni755-Krg?autoplay=0' },
    { label:'Study Jazz', url:'https://www.youtube-nocookie.com/embed/Dx5qFachd3A?autoplay=0' },
  ]

  // Habit heatmap expand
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
    setRunning(false)
    const session = { subject, secs, startedAt: startedAt || new Date().toISOString(), endedAt: new Date().toISOString(), type:'timer' }
    set('sessions', [...sessions, session])

    // Update streak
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

    // Update heatmap
    const d = new Date()
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    const hm = { ...(data.heatmap || {}) }
    hm[key] = (hm[key] || 0) + secs / 60
    set('heatmap', hm)

    setSecs(0)
    setStartedAt(null)
  }

  const fmtTime = (s) => {
    const h = Math.floor(s / 3600)
    const m = Math.floor((s % 3600) / 60)
    const sec = s % 60
    return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}` : `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
  }

  const toggleHabit = (id) => {
    const todayStr = today()
    set('habits', habits.map(h => h.id === id ? { ...h, doneDate: h.doneDate === todayStr ? null : todayStr } : h))
    // Update habit streak
    const allDone = habits.every(h => h.id === id ? h.doneDate !== todayStr : h.doneDate === todayStr)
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

  // Heatmap data (last 52 weeks)
  const heatmapData = useMemo(() => {
    const weeks = []
    const now = new Date()
    const dayOfWeek = now.getDay()
    const start = new Date(now)
    start.setDate(start.getDate() - (52 * 7) - dayOfWeek)

    for (let w = 0; w < 53; w++) {
      const week = []
      for (let d = 0; d < 7; d++) {
        const date = new Date(start)
        date.setDate(date.getDate() + w * 7 + d)
        const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
        const mins = (data.heatmap || {})[key] || 0
        let level = 0
        if (mins >= 180) level = 4
        else if (mins >= 91) level = 3
        else if (mins >= 31) level = 2
        else if (mins >= 1) level = 1
        week.push({ key, level, mins: Math.round(mins), date: date.toDateString() })
      }
      weeks.push(week)
    }
    return weeks
  }, [data.heatmap])

  // Month labels for heatmap
  const monthLabels = useMemo(() => {
    const labels = []
    const now = new Date()
    const start = new Date(now)
    start.setDate(start.getDate() - 52 * 7 - now.getDay())
    let lastMonth = -1
    for (let w = 0; w < 53; w++) {
      const d = new Date(start)
      d.setDate(d.getDate() + w * 7)
      if (d.getMonth() !== lastMonth) {
        labels.push({ week: w, label: d.toLocaleDateString('en-IN', { month:'short' }) })
        lastMonth = d.getMonth()
      }
    }
    return labels
  }, [])

  const studyDays = Object.keys(data.heatmap || {}).length

  const extractVideoId = (url) => {
    const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\s?]+)/)
    return match ? match[1] : null
  }

  const playCustom = () => {
    const vid = extractVideoId(customUrl)
    if (vid) { setMusicUrl(`https://www.youtube-nocookie.com/embed/${vid}?autoplay=0`); setActivePreset(null) }
  }

  // Habit 30-day mini heatmap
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
      <PTitle sub="Study timer, habits, and activity heatmap">STUDY TRACK</PTitle>

      {/* Stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(130px, 1fr))', gap:12, marginBottom:24 }}>
        <Stat label="Today" value={`${todayHrs.toFixed(1)}h`} />
        <Stat label="Sessions Today" value={todaySessions} color="var(--blue)" />
        <Stat label="Habits Done" value={`${habitsToday}/${habits.length}`} color="var(--green)" />
        <Stat label="Study Streak" value={`${data.streaks?.study || 0}🔥`} color="var(--orange)" />
        <Stat label="Study Days" value={studyDays} color="var(--purple)" />
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:24 }}>
        {/* Timer */}
        <Card hot>
          <div style={{ textAlign:'center' }}>
            <div style={{ fontFamily:'Bebas Neue', fontSize:'4rem', letterSpacing:4, color: running ? 'var(--orange)' : 'var(--text)' }}>{fmtTime(secs)}</div>
            {subjects.length > 0 && (
              <div style={{ marginBottom:16 }}>
                <Select options={[{ value:'', label:'No subject' }, ...subjects.map(s => ({ value:s, label:s }))]} value={subject} onChange={e => setSubject(e.target.value)} />
              </div>
            )}
            <div style={{ display:'flex', gap:8, justifyContent:'center' }}>
              {!running ? (
                <Btn onClick={secs > 0 ? () => setRunning(true) : start}>{secs > 0 ? 'RESUME' : 'START'}</Btn>
              ) : (
                <Btn onClick={pause} ghost>PAUSE</Btn>
              )}
              {secs > 0 && <Btn onClick={end} ghost>END SESSION</Btn>}
            </div>
          </div>
        </Card>

        {/* Habits */}
        <Card>
          <div style={{ fontSize:'0.7rem', color:'var(--muted)', fontFamily:'Space Mono', marginBottom:12, letterSpacing:1 }}>DAILY HABITS</div>
          {habits.length === 0 ? <Empty icon="📋" title="No habits" sub="Add habits in onboarding" /> : (
            <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
              {habits.map(h => (
                <div key={h.id}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'10px 14px', background:'var(--card2)', border:'1px solid var(--border)', cursor:'pointer' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:10 }} onClick={() => toggleHabit(h.id)}>
                      <span style={{ fontSize:'1.1rem' }}>{h.doneDate === today() ? '✅' : '⬜'}</span>
                      <span style={{ fontSize:'0.85rem', textDecoration: h.doneDate === today() ? 'line-through' : 'none', color: h.doneDate === today() ? 'var(--muted)' : 'var(--text)' }}>{h.label}</span>
                    </div>
                    <span style={{ fontSize:'0.7rem', color:'var(--muted)', cursor:'pointer' }} onClick={() => setExpandedHabit(expandedHabit === h.id ? null : h.id)}>
                      {expandedHabit === h.id ? '▲' : '▼'}
                    </span>
                  </div>
                  {expandedHabit === h.id && (
                    <div style={{ padding:'8px 14px', background:'var(--card2)', borderTop:'1px solid var(--border)' }}>
                      <div style={{ fontSize:'0.6rem', color:'var(--muted)', marginBottom:6, fontFamily:'Space Mono' }}>LAST 30 DAYS</div>
                      <div style={{ display:'flex', gap:2, flexWrap:'wrap' }}>
                        {getHabitHistory(h.id).map((d, i) => (
                          <div key={i} title={d.date} style={{ width:14, height:14, background: d.done ? 'var(--green)' : 'var(--dim)' }} />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Music Focus Mode */}
      <Card style={{ marginBottom:24 }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom: showMusic ? 12 : 0 }}>
          <Btn ghost small onClick={() => setShowMusic(!showMusic)}>🎵 {showMusic ? 'Hide' : 'Focus Music'}</Btn>
        </div>
        {showMusic && (
          <div>
            <div style={{ display:'flex', gap:8, marginBottom:12, flexWrap:'wrap' }}>
              {PRESETS.map((p, i) => (
                <Btn key={i} small ghost={activePreset !== i} onClick={() => { setMusicUrl(p.url); setActivePreset(i) }}>{p.label}</Btn>
              ))}
            </div>
            <div style={{ display:'flex', gap:8, marginBottom:12 }}>
              <input
                placeholder="Paste YouTube URL..."
                value={customUrl}
                onChange={e => setCustomUrl(e.target.value)}
                style={{ flex:1, padding:'8px 12px', background:'var(--card2)', border:'1px solid var(--border)', color:'var(--text)', fontSize:'0.8rem', outline:'none', fontFamily:'Syne' }}
                onKeyDown={e => e.key === 'Enter' && playCustom()}
              />
              <Btn small onClick={playCustom}>PLAY</Btn>
            </div>
            {musicUrl && (
              <div>
                <iframe src={musicUrl} style={{ width:'100%', height:120, border:'none' }} allow="autoplay; encrypted-media" allowFullScreen title="Music" />
                <div style={{ fontSize:'0.6rem', color:'var(--muted)', marginTop:4, fontFamily:'Space Mono' }}>Use your device volume to control audio</div>
              </div>
            )}
          </div>
        )}
      </Card>

      {/* Study Heatmap */}
      <Card style={{ marginBottom:24 }}>
        <div style={{ fontSize:'0.7rem', color:'var(--muted)', fontFamily:'Space Mono', marginBottom:12, letterSpacing:1 }}>STUDY HEATMAP — LAST 52 WEEKS</div>
        <div style={{ overflowX:'auto' }}>
          {/* Month labels */}
          <div style={{ display:'flex', gap:2, paddingLeft:30, marginBottom:4 }}>
            {monthLabels.map((m, i) => (
              <div key={i} style={{ position:'relative', left: m.week * 16 - (i > 0 ? monthLabels[i-1].week * 16 + (monthLabels[i-1].label.length * 6) : 0), fontSize:'0.55rem', color:'var(--muted)', fontFamily:'Space Mono', whiteSpace:'nowrap' }}>
                {m.label}
              </div>
            ))}
          </div>
          <div style={{ display:'flex', gap:0 }}>
            {/* Day labels */}
            <div style={{ display:'flex', flexDirection:'column', gap:2, marginRight:4, paddingTop:0 }}>
              {['','Mon','','Wed','','Fri',''].map((d, i) => (
                <div key={i} style={{ height:14, fontSize:'0.5rem', color:'var(--muted)', fontFamily:'Space Mono', display:'flex', alignItems:'center' }}>{d}</div>
              ))}
            </div>
            {/* Grid */}
            <div style={{ display:'flex', gap:2 }}>
              {heatmapData.map((week, wi) => (
                <div key={wi} style={{ display:'flex', flexDirection:'column', gap:2 }}>
                  {week.map((day, di) => (
                    <HeatCell key={di} level={day.level} date={day.key} tooltip={`${day.date}: ${day.mins} mins`} />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
        <div style={{ fontSize:'0.6rem', color:'var(--muted)', marginTop:8, display:'flex', gap:12, alignItems:'center' }}>
          <span>Less</span>
          {[0,1,2,3,4].map(l => <HeatCell key={l} level={l} />)}
          <span>More</span>
        </div>
      </Card>

      {/* Session history */}
      {sessions.length > 0 && (
        <Card>
          <div style={{ fontSize:'0.7rem', color:'var(--muted)', fontFamily:'Space Mono', marginBottom:12, letterSpacing:1 }}>SESSION HISTORY</div>
          {sessions.slice(-15).reverse().map((s, i) => (
            <div key={i} style={{ display:'flex', justifyContent:'space-between', padding:'8px 0', borderBottom:'1px solid var(--border)', fontSize:'0.8rem' }}>
              <div style={{ display:'flex', gap:10, alignItems:'center' }}>
                <Tag>{s.subject || 'General'}</Tag>
                <span style={{ fontFamily:'Space Mono', fontSize:'0.75rem' }}>{Math.floor(s.secs / 60)}m</span>
              </div>
              <span style={{ color:'var(--muted)', fontSize:'0.7rem' }}>{new Date(s.startedAt).toLocaleDateString('en-IN', { day:'numeric', month:'short' })}</span>
            </div>
          ))}
        </Card>
      )}
    </div>
  )
}
