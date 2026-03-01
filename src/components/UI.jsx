import React, { useState, useEffect, useRef } from 'react'

/* ─── Clock ─── */
export function Clock() {
  const [t, setT] = useState(new Date())
  useEffect(() => { const i = setInterval(() => setT(new Date()), 1000); return () => clearInterval(i) }, [])
  return (
    <span style={{ fontFamily: 'Bebas Neue', fontSize: '1.3rem', letterSpacing: 2, color: 'var(--orange)' }}>
      {t.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })}
    </span>
  )
}

/* ─── MotivationBar ─── */
export function MotivationBar({ text }) {
  return (
    <div style={{ padding: '8px 16px', background: 'var(--card2)', borderBottom: '1px solid var(--border)', textAlign: 'center', fontSize: '0.75rem', color: 'var(--muted)', fontFamily: 'Space Mono', letterSpacing: 1 }}>
      {text}
    </div>
  )
}

/* ─── Btn ─── */
export function Btn({ children, onClick, ghost, danger, small, disabled, style: sx, ...rest }) {
  const base = {
    padding: small ? '6px 14px' : '10px 22px',
    fontSize: small ? '0.75rem' : '0.85rem',
    fontWeight: 700,
    border: ghost ? '1px solid var(--border)' : 'none',
    background: danger ? 'var(--red)' : ghost ? 'transparent' : 'var(--orange)',
    color: ghost ? 'var(--text)' : '#fff',
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.4 : 1,
    fontFamily: 'Syne',
    letterSpacing: 1,
    textTransform: 'uppercase',
    transition: 'all 0.2s',
    ...sx
  }
  return <button style={base} onClick={disabled ? undefined : onClick} {...rest}>{children}</button>
}

/* ─── Input ─── */
export function Input({ label, style: sx, ...rest }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      {label && <label style={{ fontSize: '0.7rem', color: 'var(--muted)', textTransform: 'uppercase', fontFamily: 'Space Mono', letterSpacing: 1 }}>{label}</label>}
      <input style={{ padding: '10px 14px', background: 'var(--card2)', border: '1px solid var(--border)', color: 'var(--text)', fontSize: '0.9rem', outline: 'none', fontFamily: 'Syne', transition: 'border 0.2s', ...sx }} onFocus={e => e.target.style.borderColor = 'var(--orange)'} onBlur={e => e.target.style.borderColor = 'var(--border)'} {...rest} />
    </div>
  )
}

/* ─── Textarea ─── */
export function Textarea({ label, style: sx, ...rest }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      {label && <label style={{ fontSize: '0.7rem', color: 'var(--muted)', textTransform: 'uppercase', fontFamily: 'Space Mono', letterSpacing: 1 }}>{label}</label>}
      <textarea style={{ padding: '10px 14px', background: 'var(--card2)', border: '1px solid var(--border)', color: 'var(--text)', fontSize: '0.9rem', outline: 'none', resize: 'vertical', minHeight: 80, fontFamily: 'Syne', ...sx }} onFocus={e => e.target.style.borderColor = 'var(--orange)'} onBlur={e => e.target.style.borderColor = 'var(--border)'} {...rest} />
    </div>
  )
}

/* ─── Select ─── */
export function Select({ label, options, style: sx, ...rest }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      {label && <label style={{ fontSize: '0.7rem', color: 'var(--muted)', textTransform: 'uppercase', fontFamily: 'Space Mono', letterSpacing: 1 }}>{label}</label>}
      <select style={{ padding: '10px 14px', background: 'var(--card2)', border: '1px solid var(--border)', color: 'var(--text)', fontSize: '0.9rem', outline: 'none', fontFamily: 'Syne', ...sx }} {...rest}>
        {(options || []).map(o => <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>)}
      </select>
    </div>
  )
}

/* ─── Card ─── */
export function Card({ children, hot, style: sx, ...rest }) {
  return (
    <div style={{ background: 'var(--card)', border: `1px solid ${hot ? 'var(--border-hot)' : 'var(--border)'}`, padding: 20, ...sx }} {...rest}>
      {children}
    </div>
  )
}

/* ─── PTitle (Page Title) ─── */
export function PTitle({ children, sub, right }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20, flexWrap: 'wrap', gap: 8 }}>
      <div>
        <h2 style={{ fontFamily: 'Bebas Neue', fontSize: '2rem', letterSpacing: 3, color: 'var(--orange)' }}>{children}</h2>
        {sub && <p style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 2 }}>{sub}</p>}
      </div>
      {right && <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>{right}</div>}
    </div>
  )
}

/* ─── Stat ─── */
export function Stat({ label, value, sub, color }) {
  return (
    <div style={{ background: 'var(--card)', border: '1px solid var(--border)', padding: 16, minWidth: 120 }}>
      <div style={{ fontSize: '0.65rem', color: 'var(--muted)', textTransform: 'uppercase', fontFamily: 'Space Mono', letterSpacing: 1, marginBottom: 4 }}>{label}</div>
      <div style={{ fontFamily: 'Bebas Neue', fontSize: '1.8rem', color: color || 'var(--orange)', letterSpacing: 2 }}>{value}</div>
      {sub && <div style={{ fontSize: '0.65rem', color: 'var(--muted)', marginTop: 2 }}>{sub}</div>}
    </div>
  )
}

/* ─── Bar ─── */
export function Bar({ pct, color, height }) {
  return (
    <div style={{ width: '100%', height: height || 6, background: 'var(--dim)', overflow: 'hidden' }}>
      <div style={{ width: `${Math.min(100, pct || 0)}%`, height: '100%', background: color || 'var(--orange)', transition: 'width 0.4s' }} />
    </div>
  )
}

/* ─── Tag ─── */
export function Tag({ children, color, style: sx }) {
  const c = color || 'var(--orange)'
  return (
    <span style={{ display: 'inline-block', padding: '3px 10px', fontSize: '0.65rem', fontFamily: 'Space Mono', border: `1px solid ${c}`, color: c, letterSpacing: 1, textTransform: 'uppercase', ...sx }}>
      {children}
    </span>
  )
}

/* ─── Ava (Avatar) ─── */
export function Ava({ name, size, style: sx }) {
  const s = size || 36
  const letter = (name || '?')[0].toUpperCase()
  return (
    <div style={{ width: s, height: s, background: 'var(--orange)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Bebas Neue', fontSize: s * 0.45, color: '#fff', flexShrink: 0, ...sx }}>
      {letter}
    </div>
  )
}

/* ─── Empty ─── */
export function Empty({ icon, title, sub }) {
  return (
    <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--muted)' }}>
      <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>{icon || '📭'}</div>
      <div style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: 4 }}>{title || 'Nothing here yet'}</div>
      {sub && <div style={{ fontSize: '0.75rem' }}>{sub}</div>}
    </div>
  )
}

/* ─── AddRow ─── */
export function AddRow({ placeholder, onAdd }) {
  const [v, setV] = useState('')
  const submit = () => { if (v.trim()) { onAdd(v.trim()); setV('') } }
  return (
    <div style={{ display: 'flex', gap: 8 }}>
      <input style={{ flex: 1, padding: '8px 12px', background: 'var(--card2)', border: '1px solid var(--border)', color: 'var(--text)', fontSize: '0.85rem', outline: 'none', fontFamily: 'Syne' }} placeholder={placeholder} value={v} onChange={e => setV(e.target.value)} onKeyDown={e => e.key === 'Enter' && submit()} />
      <Btn small onClick={submit}>+</Btn>
    </div>
  )
}

/* ─── FileBadge ─── */
export function FileBadge({ name, onRemove }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', background: 'var(--card2)', border: '1px solid var(--border)', fontSize: '0.7rem', fontFamily: 'Space Mono' }}>
      📎 {name}
      {onRemove && <span style={{ cursor: 'pointer', color: 'var(--red)' }} onClick={onRemove}>×</span>}
    </span>
  )
}

/* ─── Modal ─── */
export function Modal({ open, onClose, title, children, width }) {
  if (!open) return null
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }} onClick={onClose}>
      <div style={{ width: '100%', maxWidth: width || 500, background: 'var(--card)', border: '1px solid var(--border-hot)', maxHeight: '85vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
          <span style={{ fontFamily: 'Bebas Neue', fontSize: '1.3rem', letterSpacing: 2, color: 'var(--orange)' }}>{title}</span>
          <span style={{ cursor: 'pointer', fontSize: '1.2rem', color: 'var(--muted)' }} onClick={onClose}>×</span>
        </div>
        <div style={{ padding: 20 }}>{children}</div>
      </div>
    </div>
  )
}

/* ─── Tabs ─── */
export function Tabs({ tabs, active, onChange }) {
  return (
    <div style={{ display: 'flex', gap: 0, borderBottom: '1px solid var(--border)', marginBottom: 16 }}>
      {tabs.map(t => (
        <button key={t.id} onClick={() => onChange(t.id)} style={{
          padding: '10px 18px', background: 'transparent', border: 'none', borderBottom: active === t.id ? '2px solid var(--orange)' : '2px solid transparent',
          color: active === t.id ? 'var(--orange)' : 'var(--muted)', fontWeight: active === t.id ? 700 : 400,
          fontSize: '0.8rem', cursor: 'pointer', fontFamily: 'Syne', letterSpacing: 1, textTransform: 'uppercase', transition: 'all 0.2s'
        }}>
          {t.label}
        </button>
      ))}
    </div>
  )
}

/* ─── Badge ─── */
export function Badge({ children, color }) {
  const c = color || 'var(--orange)'
  return (
    <span style={{ display: 'inline-block', padding: '2px 8px', fontSize: '0.6rem', fontFamily: 'Space Mono', background: `color-mix(in srgb, ${c} 12%, transparent)`, border: `1px solid color-mix(in srgb, ${c} 30%, transparent)`, color: c }}>
      {children}
    </span>
  )
}

/* ─── Spinner ─── */
export function Spinner() {
  return (
    <div className="spin" style={{ width: 24, height: 24, border: '2px solid var(--dim)', borderTopColor: 'var(--orange)', borderRadius: '50%' }} />
  )
}

/* ─── Toggle ─── */
export function Toggle({ checked, onChange, label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }} onClick={() => onChange && onChange(!checked)}>
      <div style={{ width: 44, height: 24, background: checked ? 'var(--orange)' : 'var(--dim)', borderRadius: 12, position: 'relative', transition: 'background 0.2s' }}>
        <div style={{ position: 'absolute', top: 2, left: checked ? 22 : 2, width: 20, height: 20, background: '#fff', borderRadius: 10, transition: 'left 0.2s' }} />
      </div>
      {label && <span style={{ fontSize: '0.8rem', color: 'var(--text)' }}>{label}</span>}
    </div>
  )
}

/* ─── KbdShortcut ─── */
export function KbdShortcut({ keys }) {
  return (
    <span style={{ display: 'inline-flex', gap: 3, alignItems: 'center' }}>
      {(keys || []).map((k, i) => (
        <span key={i} style={{ display: 'inline-block', padding: '2px 6px', background: 'var(--card2)', border: '1px solid var(--border)', fontFamily: 'Space Mono', fontSize: '0.65rem', color: 'var(--muted)', lineHeight: '1.4' }}>
          {k}
        </span>
      ))}
    </span>
  )
}

/* ─── HeatCell ─── */
export function HeatCell({ level, date, tooltip }) {
  const colors = ['var(--dim)', '#4a2800', '#7a4200', '#b86200', 'var(--orange)']
  return (
    <div title={tooltip || date || ''} style={{ width: 14, height: 14, background: colors[level] || colors[0], transition: 'transform 0.15s', cursor: 'default' }}
      onMouseEnter={e => e.target.style.transform = 'scale(1.3)'}
      onMouseLeave={e => e.target.style.transform = 'scale(1)'}
    />
  )
}

/* ─── NEW COMPONENTS ─── */

export function AnimatedNumber({ value, duration = 1200, suffix = '', prefix = '' }) {
  const [display, setDisplay] = useState(0)
  const startValRef = useRef(0)

  useEffect(() => {
    const start = performance.now()
    startValRef.current = display
    const target = value
    const startVal = startValRef.current

    const animate = (now) => {
      const elapsed = now - start
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(Math.round(startVal + (target - startVal) * eased))
      if (progress < 1) requestAnimationFrame(animate)
    }
    requestAnimationFrame(animate)
  }, [value, duration])

  return <span>{prefix}{display.toLocaleString()}{suffix}</span>
}

export function SkeletonCard({ height = 120, width = '100%' }) {
  return (
    <div className="skeleton" style={{ width, height, marginBottom: 12, borderRadius: 4 }} />
  )
}

export function SkeletonText({ lines = 3 }) {
  return (
    <div>
      {Array.from({ length: lines }, (_, i) => (
        <div key={i} className="skeleton" style={{
          height: 14, marginBottom: 8, borderRadius: 2,
          width: i === lines - 1 ? '60%' : '100%'
        }} />
      ))}
    </div>
  )
}

export function StaggerList({ children, className = 'slide-up' }) {
  return (
    <>
      {React.Children.map(children, (child, i) => (
        <div key={i} className={`${className} delay-${Math.min(i + 1, 6)}`}>
          {child}
        </div>
      ))}
    </>
  )
}

export function PhotoAvatar({ photo, letter, size = 48, color = 'var(--orange)', avatarColor }) {
  if (photo) {
    return (
      <div style={{
        width: size, height: size, borderRadius: '50%',
        overflow: 'hidden', flexShrink: 0,
        border: '2px solid var(--border-hot)'
      }}>
        <img src={photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </div>
    )
  }
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      background: avatarColor || color,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: "'Bebas Neue'", fontSize: size * 0.44, color: '#fff',
      flexShrink: 0, border: '2px solid var(--border-hot)'
    }}>
      {String(letter || '?')[0].toUpperCase()}
    </div>
  )
}

export function SoundWave({ playing }) {
  const bars = [3, 5, 7, 5, 3, 6, 4, 7, 5, 3]
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '2px', height: '20px' }}>
      {bars.map((h, i) => (
        <div key={i} style={{
          width: '3px', background: 'var(--orange)',
          height: playing ? `${h * 2 + 4}px` : '4px',
          transition: `height ${0.1 + i * 0.03}s ease`,
          animation: playing ? `pulse ${0.4 + i * 0.08}s ease infinite` : 'none',
          borderRadius: 2
        }} />
      ))}
    </div>
  )
}
