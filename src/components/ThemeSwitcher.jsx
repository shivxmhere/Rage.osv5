import { useApp } from '../context/AppContext'

export default function ThemeSwitcher() {
  const { theme, setTheme } = useApp()
  const items = [
    { id:'dark', icon:'🌑', label:'DARK' },
    { id:'light', icon:'☀️', label:'LIGHT' },
    { id:'blood', icon:'🩸', label:'BLOOD' },
  ]
  return (
    <div style={{ display:'flex', gap:4 }}>
      {items.map(t => (
        <button key={t.id} onClick={() => setTheme(t.id)} style={{
          padding:'4px 10px', fontSize:'0.6rem', fontFamily:'Space Mono', letterSpacing:1,
          background:'transparent', cursor:'pointer', transition:'all 0.2s',
          border: theme === t.id ? '1px solid var(--orange)' : '1px solid var(--border)',
          color: theme === t.id ? 'var(--orange)' : 'var(--muted)'
        }}>
          {t.icon} {t.label}
        </button>
      ))}
    </div>
  )
}
