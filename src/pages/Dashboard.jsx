import { useState, useMemo, useEffect } from 'react'
import { NavLink, Routes, Route, useNavigate } from 'react-router-dom'
import { useApp, today } from '../context/AppContext'
import { Clock, MotivationBar, KbdShortcut, Badge, AnimatedNumber, SkeletonCard, PhotoAvatar } from '../components/UI'
import ThemeSwitcher from '../components/ThemeSwitcher'
import CommandPalette from '../components/CommandPalette'

import Report from './dashboard/Report'
import Track from './dashboard/Track'
import Pomodoro from './dashboard/Pomodoro'
import Flashcards from './dashboard/Flashcards'
import Exams from './dashboard/Exams'
import Journal from './dashboard/Journal'
import Feed from './dashboard/Feed'
import Connect from './dashboard/Connect'
import Vault from './dashboard/Vault'
import Goals from './dashboard/Goals'
import Timetable from './dashboard/Timetable'
import AIChat from './dashboard/AIChat'
import WeeklyReport from './dashboard/WeeklyReport'
import Profile from './dashboard/Profile'
import Settings from './dashboard/Settings'

const NAV = [
  { to: '/app', icon: '📊', label: 'Report', end: true },
  { to: '/app/track', icon: '⚡', label: 'Track' },
  { to: '/app/pomodoro', icon: '🍅', label: 'Pomodoro' },
  { to: '/app/flashcards', icon: '🃏', label: 'Flashcards' },
  { to: '/app/exams', icon: '📝', label: 'Exams' },
  { to: '/app/journal', icon: '📓', label: 'Journal' },
  { to: '/app/feed', icon: '🔥', label: 'Feed' },
  { to: '/app/connect', icon: '🎙️', label: 'Connect' },
  { to: '/app/vault', icon: '📚', label: 'Vault' },
  { to: '/app/goals', icon: '🎯', label: 'Goals' },
  { to: '/app/timetable', icon: '📅', label: 'Timetable' },
  { to: '/app/ai', icon: '🤖', label: 'AI Tutor' },
  { to: '/app/weekly', icon: '📈', label: 'Weekly Report' },
  { to: '/app/profile', icon: '🏆', label: 'Profile' },
  { to: '/app/settings', icon: '⚙️', label: 'Settings' },
]

export default function Dashboard() {
  const { data, quote, rageScore, user, photo } = useApp()
  const [collapsed, setCollapsed] = useState(false)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  const sideW = collapsed ? 60 : 220

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 600)
    return () => clearTimeout(t)
  }, [])

  const burnoutRisk = useMemo(() => {
    const last7 = (data.sessions || []).filter(s => (Date.now() - new Date(s.startedAt).getTime()) < 7 * 24 * 3600 * 1000)
    const avgHrs = last7.reduce((a, s) => a + (s.secs || 0), 0) / 3600 / 7
    return avgHrs > 8 || ((data.streaks?.study || 0) > 14 && avgHrs < 1)
  }, [data.sessions, data.streaks])

  const urgentExams = useMemo(() => {
    const now = Date.now()
    return (data.exams || []).filter(e => !e.done && (new Date(e.date).getTime() - now) < 3 * 24 * 3600 * 1000)
  }, [data.exams])

  const totalFocusHours = useMemo(() => {
    return Math.floor((data.sessions || []).reduce((a, s) => a + (s.secs || 0), 0) / 3600)
  }, [data.sessions])

  return (
    <div className="fade-in" style={{ display: 'flex', minHeight: '100vh', animationDuration: '0.35s' }}>
      <CommandPalette />

      {/* Sidebar */}
      <aside className="slide-right" style={{ width: sideW, background: 'var(--card)', borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', transition: 'width 0.2s', flexShrink: 0, position: 'fixed', top: 0, bottom: 0, zIndex: 100, overflowY: 'auto', overflowX: 'hidden', animationDuration: '0.4s' }}>
        <div style={{ padding: '16px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border)' }}>
          {!collapsed && <span style={{ fontFamily: 'Bebas Neue', fontSize: '1.3rem', letterSpacing: 4, color: 'var(--orange)' }}>RAGE OS</span>}
          <button onClick={() => setCollapsed(!collapsed)} style={{ background: 'transparent', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: '1.1rem', padding: 4 }}>{collapsed ? '→' : '←'}</button>
        </div>
        <nav style={{ flex: 1, padding: '8px 0', position: 'relative' }}>
          {NAV.map((n, i) => (
            <div key={n.to} className={`slide-right delay-${Math.min(i + 1, 6)}`} style={{ animationDuration: '0.3s' }}>
              <NavLink to={n.to} end={n.end}
                style={({ isActive }) => ({
                  display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px', textDecoration: 'none',
                  color: isActive ? 'var(--orange)' : 'var(--muted)', background: isActive ? 'rgba(232,93,4,0.06)' : 'transparent',
                  borderLeft: isActive ? '3px solid var(--orange)' : '3px solid transparent',
                  fontSize: '0.82rem', fontWeight: isActive ? 700 : 400, transition: 'all 0.15s', whiteSpace: 'nowrap'
                })}
              >
                <span style={{ fontSize: '1.1rem', width: 24, textAlign: 'center' }}>{n.icon}</span>
                {!collapsed && <span>{n.label}</span>}
              </NavLink>
            </div>
          ))}
        </nav>
        {!collapsed && (
          <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)', fontSize: '0.6rem', color: 'var(--dim)', fontFamily: 'Space Mono' }}>v5.0</div>
        )}
      </aside>

      {/* Main */}
      <div style={{ flex: 1, marginLeft: sideW, transition: 'margin-left 0.2s', display: 'flex', flexDirection: 'column' }}>
        {/* Topbar */}
        <header className="slide-up" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 24px', borderBottom: '1px solid var(--border)', background: 'var(--card)', flexWrap: 'wrap', gap: 8, animationDuration: '0.3s' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Clock />
            <div style={{ display: 'flex', gap: 12, paddingLeft: 16, borderLeft: '1px solid var(--border)' }}>
              <span style={{ fontSize: '0.7rem', color: 'var(--muted)', fontFamily: 'Space Mono' }}>RAGE <AnimatedNumber value={rageScore} /></span>
              <span style={{ fontSize: '0.7rem', color: 'var(--muted)', fontFamily: 'Space Mono' }}>HOURS <AnimatedNumber value={totalFocusHours} /></span>
              <span style={{ fontSize: '0.7rem', color: 'var(--muted)', fontFamily: 'Space Mono' }}>STREAK <AnimatedNumber value={data.streaks?.study || 0} /></span>
            </div>
            {burnoutRisk && <Badge color="var(--red)">🔥 BURNOUT RISK</Badge>}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ position: 'relative', cursor: 'pointer' }} onClick={() => navigate('/app/exams')}>
              <span style={{ fontSize: '1.2rem' }}>🔔</span>
              {urgentExams.length > 0 && <div className="notif-badge" />}
            </div>
            <KbdShortcut keys={['Ctrl', 'K']} />
            <ThemeSwitcher />
            <div style={{ cursor: 'pointer' }} onClick={() => navigate('/app/profile')} title="Profile">
              <PhotoAvatar photo={photo} letter={user?.name?.[0]} avatarColor={data.profile?.avatarColor} size={32} />
            </div>
          </div>
        </header>

        {/* Guest banner */}
        {user?.isGuest && (
          <div className="slide-up" style={{ padding: '8px 24px', background: 'rgba(232,93,4,0.1)', borderBottom: '1px solid var(--border-hot)', fontSize: '0.75rem', color: 'var(--orange)' }}>
            👤 You're in guest mode. Sign up to save your data permanently.
          </div>
        )}

        <MotivationBar text={quote} />

        {/* Content */}
        <main style={{ flex: 1, padding: 24, overflowY: 'auto', position: 'relative' }}>
          {loading ? (
            <div className="fade-in">
              <SkeletonCard height={80} />
              <div style={{ display: 'flex', gap: 16, marginTop: 16 }}>
                <SkeletonCard height={200} />
                <SkeletonCard height={200} />
                <SkeletonCard height={200} />
              </div>
              <SkeletonCard height={300} />
            </div>
          ) : (
            <Routes>
              <Route index element={<Report />} />
              <Route path="track" element={<Track />} />
              <Route path="pomodoro" element={<Pomodoro />} />
              <Route path="flashcards" element={<Flashcards />} />
              <Route path="exams" element={<Exams />} />
              <Route path="journal" element={<Journal />} />
              <Route path="feed" element={<Feed />} />
              <Route path="connect" element={<Connect />} />
              <Route path="vault" element={<Vault />} />
              <Route path="goals" element={<Goals />} />
              <Route path="timetable" element={<Timetable />} />
              <Route path="ai" element={<AIChat />} />
              <Route path="weekly" element={<WeeklyReport />} />
              <Route path="profile" element={<Profile />} />
              <Route path="settings" element={<Settings />} />
            </Routes>
          )}
        </main>
      </div>
    </div>
  )
}
