import { useMemo, useState, useEffect } from 'react'
import { useApp, today } from '../../context/AppContext'
import { PTitle, Card, Bar, Tag, Empty, AnimatedNumber, SkeletonCard, StaggerList } from '../../components/UI'
import { AreaChart, Area, BarChart, Bar as RBar, RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from 'recharts'

function RageRing({ score }) {
  const [animated, setAnimated] = useState(false)
  useEffect(() => { setTimeout(() => setAnimated(true), 300) }, [])
  const R = 90, C = 2 * Math.PI * R
  const offset = animated ? C * (1 - score / 1000) : C
  let level = 'Spark'
  if (score > 200) level = 'Flame'
  if (score > 500) level = 'Fire'
  if (score > 800) level = 'Inferno'

  return (
    <div style={{ position: 'relative', width: 220, height: 220, margin: '0 auto 24px' }}>
      <svg width="220" height="220" style={{ transform: 'rotate(-90deg)' }}>
        <circle cx="110" cy="110" r={R} fill="none" stroke="var(--dim)" strokeWidth="10" />
        <circle cx="110" cy="110" r={R} fill="none" stroke="var(--orange)"
          strokeWidth="10" strokeLinecap="butt"
          strokeDasharray={C} strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1.4s cubic-bezier(0.16,1,0.3,1)' }} />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontFamily: 'Bebas Neue', fontSize: '3rem', color: 'var(--orange)', letterSpacing: 2, lineHeight: 1, marginTop: 8 }}>
          <AnimatedNumber value={score} duration={1400} />
        </div>
        <div style={{ fontSize: '0.58rem', color: 'var(--muted)', fontFamily: "'Space Mono'", letterSpacing: '2px', marginTop: '4px' }}>RAGE SCORE</div>
        <div style={{ fontSize: '0.65rem', color: 'var(--orange)', fontFamily: "'Bebas Neue'", letterSpacing: '3px', marginTop: '2px', textTransform: 'uppercase' }}>{level}</div>
      </div>
    </div>
  )
}

function StatCard({ label, value, sub, color, decimal = false }) {
  return (
    <Card style={{ padding: 16, minWidth: 120 }} className="card-hover">
      <div style={{ fontSize: '0.65rem', color: 'var(--muted)', textTransform: 'uppercase', fontFamily: 'Space Mono', letterSpacing: 1, marginBottom: 4 }}>{label}</div>
      <div style={{ fontFamily: 'Bebas Neue', fontSize: '2rem', color: color || 'var(--orange)', letterSpacing: 2 }}>
        {decimal ? (
          <AnimatedNumber value={value * 10} duration={1200} /> // we can't easily animate decimals with current component, so let's just render the value if it's decimal or adapt it
        ) : (
          <AnimatedNumber value={value} duration={1200} />
        )}
        {decimal && <span style={{ fontSize: '1rem' }}> (hrs)</span>}
        {sub === '🔥' && '🔥'}
      </div>
      {sub && sub !== '🔥' && <div style={{ fontSize: '0.65rem', color: 'var(--muted)', marginTop: 2 }}>{sub}</div>}
    </Card>
  )
}

export default function Report() {
  const { data, rageScore } = useApp()
  const sessions = data.sessions || []
  const habits = data.habits || []
  const goals = data.goals || []
  const vault = data.vault || []
  const journal = data.journal || []

  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 400)
    return () => clearTimeout(t)
  }, [])

  const totalHrs = sessions.reduce((a, s) => a + (s.secs || 0), 0) / 3600
  const MathTotalHrs = Math.floor(totalHrs)
  const totalSessions = sessions.length
  const completedGoals = goals.filter(g => g.done).length

  // 7-day chart
  const last7 = useMemo(() => {
    const days = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i)
      const ds = d.toDateString()
      const label = d.toLocaleDateString('en-IN', { weekday: 'short' })
      const hrs = sessions.filter(s => new Date(s.startedAt).toDateString() === ds).reduce((a, s) => a + (s.secs || 0), 0) / 3600
      days.push({ day: label, hours: +hrs.toFixed(1) })
    }
    return days
  }, [sessions])

  // Subject bar chart
  const subjectData = useMemo(() => {
    const map = {}
    sessions.forEach(s => { if (s.subject) map[s.subject] = (map[s.subject] || 0) + (s.secs || 0) / 3600 })
    return Object.entries(map).map(([name, hrs]) => ({ name, hours: +hrs.toFixed(1) })).sort((a, b) => b.hours - a.hours).slice(0, 8)
  }, [sessions])

  // Radar chart
  const radarData = useMemo(() => {
    const todayHabits = habits.filter(h => h.doneDate === today()).length
    const pomSessions = data.pomodoro?.sessions || 0
    return [
      { axis: 'Study Hrs', val: Math.min(10, totalHrs / 5) },
      { axis: 'Goals', val: Math.min(10, completedGoals * 2) },
      { axis: 'Habits', val: Math.min(10, todayHabits * 2.5) },
      { axis: 'Vault', val: Math.min(10, vault.length / 3) },
      { axis: 'Pomodoro', val: Math.min(10, pomSessions / 5) },
      { axis: 'Journal', val: Math.min(10, journal.length / 3) },
    ]
  }, [totalHrs, completedGoals, habits, vault, data.pomodoro, journal])

  // Burnout
  const burnout = useMemo(() => {
    const last7Secs = sessions.filter(s => (Date.now() - new Date(s.startedAt).getTime()) < 7 * 24 * 3600 * 1000).reduce((a, s) => a + (s.secs || 0), 0)
    const last14Secs = sessions.filter(s => (Date.now() - new Date(s.startedAt).getTime()) < 14 * 24 * 3600 * 1000).reduce((a, s) => a + (s.secs || 0), 0)
    const avg7 = last7Secs / 3600 / 7
    const avg14 = last14Secs / 3600 / 14
    const trend = avg7 - avg14
    const score = Math.min(100,
      (avg7 > 10 ? 40 : 0) +
      (trend < -2 ? 30 : 0) +
      ((data.streaks?.study || 0) > 21 ? 20 : 0) +
      (habits.filter(h => h.doneDate === today()).length === 0 && habits.length > 0 ? 10 : 0)
    )
    return { score, avg7: avg7.toFixed(1) }
  }, [sessions, data.streaks, habits])

  const burnoutColor = burnout.score <= 30 ? 'var(--green)' : burnout.score <= 60 ? 'var(--orange)' : 'var(--red)'
  const burnoutLabel = burnout.score <= 30 ? 'HEALTHY 🟢' : burnout.score <= 60 ? 'WATCH OUT ⚠️' : 'BURNOUT RISK 🔴'

  // RAGE score breakdown
  const scoreBreakdown = useMemo(() => {
    const items = [
      { label: 'Study', pts: Math.floor(sessions.reduce((a, s) => a + (s.secs || 0), 0) / 300), max: 300 },
      { label: 'Goals', pts: completedGoals * 50, max: 250 },
      { label: 'Vault', pts: vault.length * 5, max: 100 },
      { label: 'Feed', pts: (data.feed || []).length * 3, max: 60 },
      { label: 'Streak', pts: (data.streaks?.study || 0) * 10, max: 100 },
      { label: 'Habits', pts: habits.filter(h => h.doneDate === today()).length * 8, max: 80 },
      { label: 'Pomodoro', pts: (data.pomodoro?.sessions || 0) * 4, max: 60 },
      { label: 'Flashcards', pts: (data.flashcards || []).reduce((a, d) => a + (d.cards || []).length, 0) * 2, max: 40 },
      { label: 'Journal', pts: journal.length * 6, max: 60 },
    ]
    return items
  }, [sessions, completedGoals, vault, data.feed, data.streaks, habits, data.pomodoro, data.flashcards, journal])

  // Weekly comparison
  const weekComp = useMemo(() => {
    const now = Date.now()
    const thisWeek = sessions.filter(s => (now - new Date(s.startedAt).getTime()) < 7 * 24 * 3600 * 1000)
    const lastWeek = sessions.filter(s => { const diff = now - new Date(s.startedAt).getTime(); return diff >= 7 * 24 * 3600 * 1000 && diff < 14 * 24 * 3600 * 1000 })
    return {
      thisHrs: Math.floor(thisWeek.reduce((a, s) => a + (s.secs || 0), 0) / 3600),
      lastHrs: Math.floor(lastWeek.reduce((a, s) => a + (s.secs || 0), 0) / 3600),
      thisSessions: thisWeek.length,
      lastSessions: lastWeek.length,
    }
  }, [sessions])

  // Best study time heatmap
  const studyTimeGrid = useMemo(() => {
    const grid = Array.from({ length: 7 }, () => Array(24).fill(0))
    sessions.forEach(s => {
      const d = new Date(s.startedAt)
      grid[d.getDay()][d.getHours()] += 1
    })
    const max = Math.max(1, ...grid.flat())
    return { grid, max }
  }, [sessions])

  const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  return (
    <div className="fade-in">
      <PTitle sub="Your academic command center">RAGE REPORT</PTitle>

      <RageRing score={rageScore} />

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 12, marginBottom: 24 }}>
        <StaggerList>
          <StatCard label="Study Hours" value={MathTotalHrs} color="var(--blue)" />
          <StatCard label="Sessions" value={totalSessions} color="var(--purple)" />
          <StatCard label="Goals Done" value={completedGoals} color="var(--green)" />
          <StatCard label="Study Streak" value={data.streaks?.study || 0} sub="🔥" color="var(--orange)" />
          <StatCard label="Pomodoros" value={data.pomodoro?.sessions || 0} color="var(--red)" />
        </StaggerList>
      </div>

      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16, marginBottom: 24 }}>
          <SkeletonCard height={280} />
          <SkeletonCard height={280} />
        </div>
      ) : (
        <div className="fade-in">
          {/* Charts row */}
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16, marginBottom: 24 }}>
            <Card>
              <div style={{ fontSize: '0.7rem', color: 'var(--muted)', fontFamily: 'Space Mono', marginBottom: 12, letterSpacing: 1 }}>LAST 7 DAYS — STUDY HOURS</div>
              {sessions.length === 0 ? <Empty icon="📊" title="No data yet" sub="Complete study sessions to see charts" /> : (
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={last7}>
                    <defs><linearGradient id="og" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#E85D04" stopOpacity={0.3} /><stop offset="100%" stopColor="#E85D04" stopOpacity={0} /></linearGradient></defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                    <XAxis dataKey="day" tick={{ fill: '#666', fontSize: 11 }} axisLine={false} />
                    <YAxis tick={{ fill: '#666', fontSize: 11 }} axisLine={false} />
                    <Tooltip contentStyle={{ background: '#0d0d1c', border: '1px solid rgba(232,93,4,0.35)', fontSize: 12, borderRadius: 4 }} />
                    <Area type="monotone" dataKey="hours" stroke="#E85D04" fill="url(#og)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </Card>
            <Card>
              <div style={{ fontSize: '0.7rem', color: 'var(--muted)', fontFamily: 'Space Mono', marginBottom: 12, letterSpacing: 1 }}>LIFE BALANCE</div>
              <ResponsiveContainer width="100%" height={200}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="rgba(255,255,255,0.06)" />
                  <PolarAngleAxis dataKey="axis" tick={{ fill: '#666', fontSize: 10 }} />
                  <Radar dataKey="val" stroke="#E85D04" fill="#E85D04" fillOpacity={0.15} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
            </Card>
          </div>

          {/* Subject bar chart */}
          {subjectData.length > 0 && (
            <Card style={{ marginBottom: 24 }}>
              <div style={{ fontSize: '0.7rem', color: 'var(--muted)', fontFamily: 'Space Mono', marginBottom: 12, letterSpacing: 1 }}>HOURS BY SUBJECT</div>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={subjectData}>
                  <XAxis dataKey="name" tick={{ fill: '#666', fontSize: 10 }} axisLine={false} />
                  <YAxis tick={{ fill: '#666', fontSize: 10 }} axisLine={false} />
                  <Tooltip contentStyle={{ background: '#0d0d1c', border: '1px solid rgba(232,93,4,0.35)', fontSize: 12, borderRadius: 4 }} />
                  <RBar dataKey="hours" fill="#E85D04" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          )}

          {/* Burnout + RAGE breakdown */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
            <Card className="card-hover">
              <div style={{ fontSize: '0.7rem', color: 'var(--muted)', fontFamily: 'Space Mono', marginBottom: 12, letterSpacing: 1 }}>BURNOUT DETECTOR</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: burnoutColor }}>{burnoutLabel}</span>
                <span style={{ fontSize: '0.8rem', fontFamily: 'Space Mono', color: burnoutColor }}>{burnout.score}/100</span>
              </div>
              <Bar pct={burnout.score} color={burnoutColor} height={8} />
              <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginTop: 8 }}>Avg {burnout.avg7} hrs/day (last 7 days)</div>
              {burnout.score > 60 && (
                <div className="slide-up" style={{ marginTop: 12, padding: 12, background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 4 }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--red)', fontWeight: 700, marginBottom: 8 }}>Recommendations:</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--muted)', lineHeight: 1.8 }}>
                    1. Take a full rest day tomorrow — no studying
                    <br />
                    2. Your consistency is hurting you — quality over quantity
                    <br />
                    3. Talk to someone or write in your Journal
                  </div>
                </div>
              )}
            </Card>
            <Card className="card-hover">
              <div style={{ fontSize: '0.7rem', color: 'var(--muted)', fontFamily: 'Space Mono', marginBottom: 12, letterSpacing: 1 }}>RAGE SCORE BREAKDOWN</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {scoreBreakdown.map((item, i) => (
                  <div key={item.label}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', marginBottom: 2 }}>
                      <span style={{ color: 'var(--muted)' }}>{item.label}</span>
                      <span style={{ fontFamily: 'Space Mono', color: 'var(--text)' }}><AnimatedNumber value={Math.min(item.pts, item.max)} duration={800 + i * 100} /></span>
                    </div>
                    <Bar pct={(Math.min(item.pts, item.max) / item.max) * 100} height={4} />
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Weekly comparison */}
          <Card style={{ marginBottom: 24 }} className="card-hover">
            <div style={{ fontSize: '0.7rem', color: 'var(--muted)', fontFamily: 'Space Mono', marginBottom: 12, letterSpacing: 1 }}>THIS WEEK vs LAST WEEK</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <div style={{ fontSize: '0.65rem', color: 'var(--muted)', marginBottom: 4 }}>This Week</div>
                <div style={{ fontFamily: 'Bebas Neue', fontSize: '1.8rem', color: 'var(--orange)' }}>
                  <AnimatedNumber value={weekComp.thisHrs} />
                  <span style={{ fontSize: '1rem' }}> hrs</span>
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--muted)' }}><AnimatedNumber value={weekComp.thisSessions} /> sessions</div>
              </div>
              <div>
                <div style={{ fontSize: '0.65rem', color: 'var(--muted)', marginBottom: 4 }}>Last Week</div>
                <div style={{ fontFamily: 'Bebas Neue', fontSize: '1.8rem' }}>
                  <AnimatedNumber value={weekComp.lastHrs} />
                  <span style={{ fontSize: '1rem' }}> hrs</span>
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--muted)' }}><AnimatedNumber value={weekComp.lastSessions} /> sessions</div>
              </div>
            </div>
          </Card>

          {/* Best study time heatmap */}
          <Card className="card-hover">
            <div style={{ fontSize: '0.7rem', color: 'var(--muted)', fontFamily: 'Space Mono', marginBottom: 12, letterSpacing: 1 }}>BEST STUDY TIMES</div>
            <div style={{ overflowX: 'auto' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 500 }}>
                {/* Hour labels */}
                <div style={{ display: 'flex', gap: 2, paddingLeft: 40 }}>
                  {Array.from({ length: 24 }).map((_, h) => (
                    <div key={h} style={{ width: 16, fontSize: '0.5rem', color: 'var(--muted)', textAlign: 'center', fontFamily: 'Space Mono' }}>{h}</div>
                  ))}
                </div>
                {dayLabels.map((day, di) => (
                  <div key={day} style={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                    <div style={{ width: 36, fontSize: '0.6rem', color: 'var(--muted)', fontFamily: 'Space Mono' }}>{day}</div>
                    {studyTimeGrid.grid[di].map((count, hi) => {
                      const intensity = count / studyTimeGrid.max
                      return (
                        <div key={hi} title={`${day} ${hi}:00 — ${count} sessions`} style={{
                          width: 16, height: 16, borderRadius: 2, cursor: 'pointer',
                          background: count === 0 ? 'var(--card2)' : `rgba(232,93,4,${0.2 + intensity * 0.8})`,
                        }} className="card-hover" />
                      )
                    })}
                  </div>
                ))}
              </div>
            </div>
          </Card>

          {/* Recent sessions */}
          {sessions.length > 0 && (
            <Card style={{ marginTop: 24 }}>
              <div style={{ fontSize: '0.7rem', color: 'var(--muted)', fontFamily: 'Space Mono', marginBottom: 12, letterSpacing: 1 }}>RECENT SESSIONS</div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.75rem' }}>
                <thead>
                  <tr>
                    {['Date', 'Subject', 'Duration', 'Type'].map(h => (
                      <th key={h} style={{ textAlign: 'left', padding: '8px 12px', borderBottom: '1px solid var(--border)', color: 'var(--muted)', fontFamily: 'Space Mono', fontSize: '0.6rem' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sessions.slice(-10).reverse().map((s, i) => (
                    <tr key={i} className={`slide-up delay-${Math.min((i % 6) + 1, 6)} hover-bg`}>
                      <td style={{ padding: '8px 12px', borderBottom: '1px solid var(--border)' }}>{new Date(s.startedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</td>
                      <td style={{ padding: '8px 12px', borderBottom: '1px solid var(--border)' }}><Tag>{s.subject || 'General'}</Tag></td>
                      <td style={{ padding: '8px 12px', borderBottom: '1px solid var(--border)', fontFamily: 'Space Mono' }}>{Math.floor(s.secs / 60)}m</td>
                      <td style={{ padding: '8px 12px', borderBottom: '1px solid var(--border)', color: 'var(--muted)' }}>{s.type || 'timer'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          )}
        </div>
      )}
    </div>
  )
}
