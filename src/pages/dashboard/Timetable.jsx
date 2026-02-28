import { useState, useEffect, useMemo } from 'react'
import { useApp } from '../../context/AppContext'
import { PTitle, Card, Btn, Input, Modal, Badge, Empty, Stat } from '../../components/UI'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const HOURS = Array.from({ length: 16 }, (_, i) => i + 6) // 6 AM to 9 PM
const COLORS = ['#E85D04', '#3B82F6', '#10B981', '#8B5CF6', '#F59E0B', '#EF4444', '#06B6D4', '#EC4899']

function formatHour(h) {
  if (h === 0) return '12 AM'
  if (h < 12) return `${h} AM`
  if (h === 12) return '12 PM'
  return `${h - 12} PM`
}

export default function Timetable() {
  const { data, set } = useApp()
  const timetable = data.timetable || []

  const [showAdd, setShowAdd] = useState(false)
  const [editId, setEditId] = useState(null)
  const [selectedDay, setSelectedDay] = useState(DAYS[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1])

  // Form
  const [subject, setSubject] = useState('')
  const [day, setDay] = useState(selectedDay)
  const [startHour, setStartHour] = useState(9)
  const [endHour, setEndHour] = useState(10)
  const [location, setLocation] = useState('')
  const [color, setColor] = useState(COLORS[0])
  const [notify, setNotify] = useState(true)

  // Request notification permission
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission()
    }
  }, [])

  // Notification checker — runs every minute
  useEffect(() => {
    const interval = setInterval(() => {
      if (!('Notification' in window) || Notification.permission !== 'granted') return
      const now = new Date()
      const currentDay = DAYS[now.getDay() === 0 ? 6 : now.getDay() - 1]
      const currentHour = now.getHours()
      const currentMin = now.getMinutes()

      timetable.forEach(slot => {
        if (slot.day === currentDay && slot.startHour === currentHour && currentMin === 0 && slot.notify !== false) {
          new Notification('RAGE OS — Timetable', {
            body: `${slot.subject} starts now! ${slot.location ? `📍 ${slot.location}` : ''}`,
            icon: '🔔',
          })
        }
        // 10 min warning
        if (slot.day === currentDay && slot.notify !== false) {
          const warnMin = slot.startHour * 60 - 10
          const nowMin = currentHour * 60 + currentMin
          if (warnMin === nowMin) {
            new Notification('RAGE OS — Coming Up', {
              body: `${slot.subject} in 10 minutes! ${slot.location ? `📍 ${slot.location}` : ''}`,
            })
          }
        }
      })
    }, 60000)
    return () => clearInterval(interval)
  }, [timetable])

  const save = () => {
    if (!subject.trim() || startHour >= endHour) return
    if (editId) {
      set('timetable', timetable.map(s => s.id === editId ? { ...s, subject, day, startHour, endHour, location, color, notify } : s))
    } else {
      const slot = { id: Date.now(), subject, day, startHour, endHour, location, color, notify }
      set('timetable', [...timetable, slot])
    }
    resetForm()
  }

  const resetForm = () => {
    setSubject(''); setDay(selectedDay); setStartHour(9); setEndHour(10); setLocation(''); setColor(COLORS[0]); setNotify(true); setEditId(null); setShowAdd(false)
  }

  const edit = (slot) => {
    setSubject(slot.subject); setDay(slot.day); setStartHour(slot.startHour); setEndHour(slot.endHour)
    setLocation(slot.location || ''); setColor(slot.color || COLORS[0]); setNotify(slot.notify !== false)
    setEditId(slot.id); setShowAdd(true)
  }

  const remove = (id) => set('timetable', timetable.filter(s => s.id !== id))

  // Current active slot
  const now = new Date()
  const currentDayName = DAYS[now.getDay() === 0 ? 6 : now.getDay() - 1]
  const currentHour = now.getHours()
  const activeSlot = timetable.find(s => s.day === currentDayName && s.startHour <= currentHour && s.endHour > currentHour)

  // Day slots
  const daySlots = timetable.filter(s => s.day === selectedDay).sort((a, b) => a.startHour - b.startHour)

  // Weekly total hours
  const weeklyHours = useMemo(() => {
    return timetable.reduce((a, s) => a + (s.endHour - s.startHour), 0)
  }, [timetable])

  // Per-day totals for overview chart
  const dayTotals = DAYS.map(d => ({
    day: d.slice(0, 3),
    hours: timetable.filter(s => s.day === d).reduce((a, s) => a + (s.endHour - s.startHour), 0)
  }))

  return (
    <div className="fade-in">
      <PTitle sub="Weekly class scheduler with browser notifications">TIMETABLE</PTitle>

      {/* Active now banner */}
      {activeSlot && (
        <Card hot style={{ marginBottom:16, display:'flex', alignItems:'center', gap:12 }}>
          <div style={{ width:10, height:10, borderRadius:'50%', background:'var(--green)', animation:'pulse 1.5s infinite' }} />
          <div>
            <div style={{ fontWeight:700 }}>NOW: {activeSlot.subject}</div>
            <div style={{ fontSize:'0.7rem', color:'var(--muted)', fontFamily:'Space Mono' }}>{formatHour(activeSlot.startHour)} — {formatHour(activeSlot.endHour)} {activeSlot.location && `· 📍 ${activeSlot.location}`}</div>
          </div>
        </Card>
      )}

      {/* Stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12, marginBottom:20 }}>
        <Stat label="Total Slots" value={timetable.length} color="var(--orange)" />
        <Stat label="Weekly Hours" value={weeklyHours} color="var(--blue)" />
        <Stat label="Today" value={timetable.filter(s => s.day === currentDayName).length + ' slots'} color="var(--green)" />
        <Stat label="Notifications" value={'Notification' in window && Notification.permission === 'granted' ? 'ON' : 'OFF'} color="var(--purple)" />
      </div>

      {/* Day selector */}
      <div style={{ display:'flex', gap:4, marginBottom:16, overflowX:'auto' }}>
        {DAYS.map(d => {
          const count = timetable.filter(s => s.day === d).length
          const isToday = d === currentDayName
          return (
            <button key={d} onClick={() => setSelectedDay(d)} style={{
              padding:'8px 14px', fontSize:'0.75rem', cursor:'pointer', fontFamily:'Syne', fontWeight: selectedDay === d ? 700 : 400,
              background: selectedDay === d ? 'rgba(232,93,4,0.1)' : 'transparent',
              border: selectedDay === d ? '1px solid var(--orange)' : isToday ? '1px solid var(--green)' : '1px solid var(--border)',
              color: selectedDay === d ? 'var(--orange)' : isToday ? 'var(--green)' : 'var(--muted)',
              transition: 'all 0.15s', position:'relative', whiteSpace:'nowrap',
            }}>
              {d.slice(0, 3)} {count > 0 && <span style={{ fontSize:'0.6rem', opacity:0.7 }}>({count})</span>}
            </button>
          )
        })}
        <div style={{ flex:1 }} />
        <Btn onClick={() => { setDay(selectedDay); setShowAdd(true) }}>+ Slot</Btn>
      </div>

      {/* Day Schedule - Timeline */}
      <div style={{ display:'grid', gridTemplateColumns:'60px 1fr', gap:0 }}>
        {HOURS.map(h => {
          const slotsAtHour = daySlots.filter(s => s.startHour <= h && s.endHour > h)
          const slotStart = daySlots.find(s => s.startHour === h)
          const isNow = selectedDay === currentDayName && h === currentHour

          return (
            <div key={h} style={{ display:'contents' }}>
              {/* Hour label */}
              <div style={{
                fontSize:'0.65rem', fontFamily:'Space Mono', color: isNow ? 'var(--green)' : 'var(--muted)',
                padding:'8px 8px 8px 0', borderBottom:'1px solid var(--border)', textAlign:'right',
                fontWeight: isNow ? 700 : 400,
              }}>
                {formatHour(h)}
              </div>
              {/* Slot area */}
              <div style={{
                padding:'4px 8px', borderBottom:'1px solid var(--border)', minHeight:40,
                borderLeft: isNow ? '2px solid var(--green)' : '1px solid var(--border)',
                background: isNow ? 'rgba(16,185,129,0.03)' : 'transparent',
              }}>
                {slotStart && (
                  <div onClick={() => edit(slotStart)} style={{
                    padding:'6px 10px', borderRadius:4, cursor:'pointer',
                    background: `${slotStart.color}15`, borderLeft:`3px solid ${slotStart.color}`,
                    minHeight: (slotStart.endHour - slotStart.startHour) * 28,
                  }}>
                    <div style={{ fontWeight:700, fontSize:'0.8rem', color: slotStart.color }}>{slotStart.subject}</div>
                    <div style={{ fontSize:'0.6rem', color:'var(--muted)', fontFamily:'Space Mono' }}>
                      {formatHour(slotStart.startHour)} — {formatHour(slotStart.endHour)} {slotStart.location && `· ${slotStart.location}`}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Weekly Overview */}
      <div style={{ marginTop:24 }}>
        <div style={{ fontSize:'0.65rem', fontFamily:'Space Mono', color:'var(--muted)', marginBottom:8, letterSpacing:1 }}>WEEKLY OVERVIEW</div>
        <div style={{ display:'flex', gap:4, alignItems:'flex-end', height:80 }}>
          {dayTotals.map(d => (
            <div key={d.day} style={{ flex:1, textAlign:'center' }}>
              <div style={{
                height: d.hours > 0 ? Math.max(d.hours * 10, 8) : 4,
                background: d.hours > 0 ? 'var(--orange)' : 'var(--card2)',
                borderRadius:'2px 2px 0 0', transition:'height 0.3s', margin:'0 auto', width:'70%',
              }} />
              <div style={{ fontSize:'0.55rem', fontFamily:'Space Mono', color:'var(--muted)', marginTop:4 }}>{d.day}</div>
              <div style={{ fontSize:'0.55rem', fontFamily:'Space Mono', color:'var(--text)' }}>{d.hours}h</div>
            </div>
          ))}
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showAdd && (
        <Modal title={editId ? 'Edit Slot' : 'Add Slot'} onClose={resetForm}>
          <Input placeholder="Subject / Class name" value={subject} onChange={e => setSubject(e.target.value)} />
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:8, marginTop:8 }}>
            <div>
              <label style={{ fontSize:'0.6rem', fontFamily:'Space Mono', color:'var(--muted)' }}>DAY</label>
              <select value={day} onChange={e => setDay(e.target.value)} style={{ width:'100%', padding:'8px 12px', background:'var(--card2)', border:'1px solid var(--border)', color:'var(--text)', fontFamily:'Syne' }}>
                {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize:'0.6rem', fontFamily:'Space Mono', color:'var(--muted)' }}>START</label>
              <select value={startHour} onChange={e => setStartHour(+e.target.value)} style={{ width:'100%', padding:'8px 12px', background:'var(--card2)', border:'1px solid var(--border)', color:'var(--text)', fontFamily:'Syne' }}>
                {HOURS.map(h => <option key={h} value={h}>{formatHour(h)}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize:'0.6rem', fontFamily:'Space Mono', color:'var(--muted)' }}>END</label>
              <select value={endHour} onChange={e => setEndHour(+e.target.value)} style={{ width:'100%', padding:'8px 12px', background:'var(--card2)', border:'1px solid var(--border)', color:'var(--text)', fontFamily:'Syne' }}>
                {HOURS.map(h => <option key={h + 1} value={h + 1}>{formatHour(h + 1)}</option>)}
              </select>
            </div>
          </div>
          <Input placeholder="Location (optional)" value={location} onChange={e => setLocation(e.target.value)} style={{ marginTop:8 }} />

          {/* Color picker */}
          <div style={{ marginTop:8 }}>
            <label style={{ fontSize:'0.6rem', fontFamily:'Space Mono', color:'var(--muted)' }}>COLOR</label>
            <div style={{ display:'flex', gap:6, marginTop:4 }}>
              {COLORS.map(c => (
                <div key={c} onClick={() => setColor(c)} style={{
                  width:24, height:24, borderRadius:'50%', background:c, cursor:'pointer',
                  border: color === c ? '2px solid var(--text)' : '2px solid transparent',
                  transition:'border 0.15s',
                }} />
              ))}
            </div>
          </div>

          <label style={{ display:'flex', alignItems:'center', gap:6, marginTop:12, fontSize:'0.8rem', cursor:'pointer' }}>
            <input type="checkbox" checked={notify} onChange={e => setNotify(e.target.checked)} /> Enable notifications
          </label>

          <div style={{ marginTop:16, display:'flex', gap:8, justifyContent:'flex-end' }}>
            {editId && <Btn ghost onClick={() => { remove(editId); resetForm() }} style={{ color:'var(--red)' }}>Delete</Btn>}
            <div style={{ flex:1 }} />
            <Btn ghost onClick={resetForm}>Cancel</Btn>
            <Btn onClick={save}>{editId ? 'Update' : 'Add'}</Btn>
          </div>
        </Modal>
      )}
    </div>
  )
}
