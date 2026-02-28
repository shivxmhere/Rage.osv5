import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { KbdShortcut } from './UI'

const COMMANDS = [
  { id:'report', icon:'📊', label:'Go to Report', desc:'Analytics and RAGE Score', path:'/app' },
  { id:'track', icon:'⚡', label:'Go to Track', desc:'Study timer and habits', path:'/app/track' },
  { id:'pomodoro', icon:'🍅', label:'Go to Pomodoro', desc:'Focus timer', path:'/app/pomodoro' },
  { id:'flashcards', icon:'🃏', label:'Go to Flashcards', desc:'Study decks', path:'/app/flashcards' },
  { id:'exams', icon:'📝', label:'Go to Exams', desc:'Countdown timers', path:'/app/exams' },
  { id:'journal', icon:'📓', label:'Go to Journal', desc:'Daily entries', path:'/app/journal' },
  { id:'feed', icon:'🔥', label:'Go to Feed', desc:'Academic social feed', path:'/app/feed' },
  { id:'vault', icon:'📚', label:'Go to Vault', desc:'Notes and files', path:'/app/vault' },
  { id:'goals', icon:'🎯', label:'Go to Goals', desc:'OKR goal tracking', path:'/app/goals' },
  { id:'timetable', icon:'📅', label:'Go to Timetable', desc:'Weekly schedule', path:'/app/timetable' },
  { id:'ai', icon:'🤖', label:'Ask AI Tutor', desc:'Chat with Claude', path:'/app/ai' },
  { id:'weekly', icon:'📈', label:'Weekly AI Report', desc:'AI summary of your week', path:'/app/weekly' },
  { id:'profile', icon:'🏆', label:'View Profile', desc:'Your academic identity', path:'/app/profile' },
  { id:'connect', icon:'🎙️', label:'Go to Connect', desc:'Rooms and squad', path:'/app/connect' },
  { id:'dark', icon:'🌑', label:'Theme: Dark', desc:'Switch to dark mode', action:'theme-dark' },
  { id:'light', icon:'☀️', label:'Theme: Light', desc:'Switch to light mode', action:'theme-light' },
  { id:'blood', icon:'🩸', label:'Theme: Blood', desc:'Switch to blood mode', action:'theme-blood' },
  { id:'logout', icon:'🚪', label:'Logout', desc:'Sign out of RAGE OS', action:'logout' },
]

export default function CommandPalette() {
  const { cmdOpen, setCmdOpen, setTheme, logout } = useApp()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [sel, setSel] = useState(0)
  const inputRef = useRef(null)

  useEffect(() => {
    const handleKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setCmdOpen(prev => !prev)
      }
      if (e.key === 'Escape') setCmdOpen(false)
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [setCmdOpen])

  useEffect(() => {
    if (cmdOpen) { setQuery(''); setSel(0); setTimeout(() => inputRef.current?.focus(), 50) }
  }, [cmdOpen])

  const filtered = COMMANDS.filter(c =>
    c.label.toLowerCase().includes(query.toLowerCase()) ||
    c.desc.toLowerCase().includes(query.toLowerCase())
  )

  useEffect(() => { setSel(0) }, [query])

  const execute = (cmd) => {
    setCmdOpen(false)
    if (cmd.path) navigate(cmd.path)
    else if (cmd.action === 'theme-dark') setTheme('dark')
    else if (cmd.action === 'theme-light') setTheme('light')
    else if (cmd.action === 'theme-blood') setTheme('blood')
    else if (cmd.action === 'logout') { logout(); navigate('/') }
  }

  const handleKeyNav = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setSel(p => Math.min(p + 1, filtered.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSel(p => Math.max(p - 1, 0)) }
    else if (e.key === 'Enter' && filtered[sel]) { execute(filtered[sel]) }
  }

  if (!cmdOpen) return null

  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.6)', backdropFilter:'blur(8px)', zIndex:9999, display:'flex', alignItems:'flex-start', justifyContent:'center', paddingTop:'15vh' }} onClick={() => setCmdOpen(false)}>
      <div style={{ width:'100%', maxWidth:600, background:'var(--card)', border:'1px solid var(--border-hot)', overflow:'hidden' }} onClick={e => e.stopPropagation()}>
        <div style={{ display:'flex', alignItems:'center', padding:'14px 18px', gap:12, borderBottom:'1px solid var(--border)' }}>
          <span style={{ color:'var(--muted)', fontSize:'1.1rem' }}>{'>'}</span>
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleKeyNav}
            placeholder="Type a command..."
            style={{ flex:1, background:'transparent', border:'none', color:'var(--text)', fontSize:'1rem', outline:'none', fontFamily:'Syne' }}
          />
          <KbdShortcut keys={['Ctrl','K']} />
        </div>
        <div style={{ maxHeight:400, overflowY:'auto' }}>
          {filtered.length === 0 && (
            <div style={{ padding:20, textAlign:'center', color:'var(--muted)', fontSize:'0.85rem' }}>No commands found</div>
          )}
          {filtered.map((cmd, i) => (
            <div
              key={cmd.id}
              onClick={() => execute(cmd)}
              onMouseEnter={() => setSel(i)}
              style={{
                display:'flex', alignItems:'center', gap:14, padding:'12px 18px', cursor:'pointer',
                background: sel === i ? 'rgba(232,93,4,0.08)' : 'transparent',
                borderLeft: sel === i ? '3px solid var(--orange)' : '3px solid transparent',
                transition:'all 0.1s'
              }}
            >
              <span style={{ fontSize:'1.2rem', width:28, textAlign:'center' }}>{cmd.icon}</span>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:'0.9rem', fontWeight:600, color:'var(--text)' }}>{cmd.label}</div>
                <div style={{ fontSize:'0.7rem', color:'var(--muted)' }}>{cmd.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
