import { useState, useEffect, useMemo, useRef } from 'react'
import { useApp } from '../../context/AppContext'
import { PTitle, Card, Btn, Input, Modal, Stat, AnimatedNumber } from '../../components/UI'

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
  const { data, set, playAlarm, alarmSettings } = useApp()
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
  const [alarm, setAlarm] = useState(true)
  const [alarmSound, setAlarmSound] = useState('default')

  const playedAlarmsRef = useRef(new Set())

  // Request notification permission
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission()
    }
  }, [])

  // Alarm & Notification scheduler
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date()
      const currentDay = DAYS[now.getDay() === 0 ? 6 : now.getDay() - 1]
      const currentHour = now.getHours()
      const currentMin = now.getMinutes()
      const currentSec = now.getSeconds()

      // Only evaluate roughly at exactly minute boundaries to avoid multiple triggers
      if (currentSec > 5) return

      timetable.forEach(slot => {
        if (slot.day === currentDay && slot.startHour === currentHour && currentMin === 0 && slot.alarm !== false) {
          const alarmKey = `${slot.id}-${now.toDateString()}`
          if (!playedAlarmsRef.current.has(alarmKey)) {
            // Trigger
            playedAlarmsRef.current.add(alarmKey)

            if (slot.alarmSound && slot.alarmSound !== 'default') {
              playAlarm({ ...alarmSettings, sound: slot.alarmSound })
            } else {
              playAlarm()
            }

            if ('Notification' in window && Notification.permission === 'granted') {
              new Notification('📚 RAGE OS', {
                body: `Study time: ${slot.subject} — ${formatHour(slot.startHour)}`,
              })
            }
          }
        }
      })
    }, 5000)
    return () => clearInterval(interval)
  }, [timetable, alarmSettings, playAlarm])

  const save = () => {
    if (!subject.trim() || startHour >= endHour) return
    if (editId) {
      set('timetable', timetable.map(s => s.id === editId ? { ...s, subject, day, startHour, endHour, location, color, alarm, alarmSound } : s))
    } else {
      const slot = { id: Date.now(), subject, day, startHour, endHour, location, color, alarm, alarmSound }
      set('timetable', [...timetable, slot])
    }
    resetForm()
  }

  const resetForm = () => {
    setSubject(''); setDay(selectedDay); setStartHour(9); setEndHour(10); setLocation(''); setColor(COLORS[0]); setAlarm(true); setAlarmSound('default'); setEditId(null); setShowAdd(false)
  }

  const edit = (slot) => {
    setSubject(slot.subject || slot.note || 'Class'); setDay(slot.day); setStartHour(slot.startHour || parseInt(slot.time)); setEndHour(slot.endHour || (parseInt(slot.time) + Math.ceil(slot.duration / 60)))
    setLocation(slot.location || ''); setColor(slot.color || COLORS[0]); setAlarm(slot.alarm !== false); setAlarmSound(slot.alarmSound || 'default')
    setEditId(slot.id); setShowAdd(true)
  }

  const remove = (id) => {
    set('timetable', timetable.filter(s => s.id !== id))
    resetForm()
  }

  // Current active slot
  const now = new Date()
  const currentDayName = DAYS[now.getDay() === 0 ? 6 : now.getDay() - 1]
  const currentHour = now.getHours()
  // Adapt to old demo data schema which might use `time` and `duration` strings
  const normalizedTimetable = useMemo(() => {
    if (Array.isArray(timetable)) return timetable; // new schema
    // Handle old schema (object with day keys) used in demo generator
    return Object.entries(timetable).flatMap(([dayName, slots]) =>
      slots.map(s => ({
        ...s, day: dayName,
        startHour: s.startHour || parseInt((s.time || '09').split(':')[0]),
        endHour: s.endHour || (parseInt((s.time || '09').split(':')[0]) + Math.ceil(s.duration / 60)),
        subject: s.subject || s.note || 'Study'
      }))
    )
  }, [timetable])

  const activeSlot = normalizedTimetable.find(s => s.day === currentDayName && s.startHour <= currentHour && s.endHour > currentHour)
  const daySlots = normalizedTimetable.filter(s => s.day === selectedDay).sort((a, b) => a.startHour - b.startHour)

  const weeklyHours = useMemo(() => {
    return normalizedTimetable.reduce((a, s) => a + (s.endHour - s.startHour), 0)
  }, [normalizedTimetable])

  const dayTotals = DAYS.map(d => ({
    day: d.slice(0, 3),
    hours: normalizedTimetable.filter(s => s.day === d).reduce((a, s) => a + (s.endHour - s.startHour), 0)
  }))

  return (
    <div className="fade-in">
      <PTitle sub="Weekly class scheduler with personalized audio alarms">TIMETABLE</PTitle>

      {/* Active now banner */}
      {activeSlot && (
        <Card hot className="glow slide-up" style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 12, animationDuration: '1s' }}>
          <div style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--green)', animation: 'pulse 1.5s infinite' }} />
          <div>
            <div style={{ fontWeight: 700 }}>NOW: {activeSlot.subject}</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--muted)', fontFamily: 'Space Mono' }}>{formatHour(activeSlot.startHour)} — {formatHour(activeSlot.endHour)} {activeSlot.location && `· 📍 ${activeSlot.location}`}</div>
          </div>
        </Card>
      )}

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 20 }}>
        <Card style={{ padding: 16 }} className="card-hover">
          <div style={{ fontSize: '0.65rem', color: 'var(--muted)', textTransform: 'uppercase', fontFamily: 'Space Mono', letterSpacing: 1, marginBottom: 4 }}>Total Slots</div>
          <div style={{ fontFamily: 'Bebas Neue', fontSize: '2rem', color: 'var(--orange)' }}><AnimatedNumber value={normalizedTimetable.length} /></div>
        </Card>
        <Card style={{ padding: 16 }} className="card-hover">
          <div style={{ fontSize: '0.65rem', color: 'var(--muted)', textTransform: 'uppercase', fontFamily: 'Space Mono', letterSpacing: 1, marginBottom: 4 }}>Weekly Hours</div>
          <div style={{ fontFamily: 'Bebas Neue', fontSize: '2rem', color: 'var(--blue)' }}><AnimatedNumber value={weeklyHours} /></div>
        </Card>
        <Card style={{ padding: 16 }} className="card-hover">
          <div style={{ fontSize: '0.65rem', color: 'var(--muted)', textTransform: 'uppercase', fontFamily: 'Space Mono', letterSpacing: 1, marginBottom: 4 }}>Today</div>
          <div style={{ fontFamily: 'Bebas Neue', fontSize: '2rem', color: 'var(--green)' }}><AnimatedNumber value={normalizedTimetable.filter(s => s.day === currentDayName).length} /></div>
        </Card>
        <Card style={{ padding: 16 }} className="card-hover">
          <div style={{ fontSize: '0.65rem', color: 'var(--muted)', textTransform: 'uppercase', fontFamily: 'Space Mono', letterSpacing: 1, marginBottom: 4 }}>Notifications</div>
          <div style={{ fontFamily: 'Bebas Neue', fontSize: '2rem', color: 'var(--purple)' }}>{'Notification' in window && Notification.permission === 'granted' ? 'ON' : 'OFF'}</div>
        </Card>
      </div>

      {/* Day selector */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 16, overflowX: 'auto' }}>
        {DAYS.map((d, i) => {
          const count = normalizedTimetable.filter(s => s.day === d).length
          const isToday = d === currentDayName
          return (
            <button key={d} className={`slide-up delay-${Math.min((i % 6) + 1, 6)} btn-press`} onClick={() => setSelectedDay(d)} style={{
              padding: '8px 14px', fontSize: '0.75rem', cursor: 'pointer', fontFamily: 'Syne', fontWeight: selectedDay === d ? 700 : 400,
              background: selectedDay === d ? 'rgba(232,93,4,0.1)' : 'transparent',
              border: selectedDay === d ? '1px solid var(--orange)' : isToday ? '1px solid var(--green)' : '1px solid var(--border)',
              color: selectedDay === d ? 'var(--orange)' : isToday ? 'var(--green)' : 'var(--muted)',
              transition: 'all 0.15s', position: 'relative', whiteSpace: 'nowrap', borderRadius: 4
            }}>
              {d.slice(0, 3)} {count > 0 && <span style={{ fontSize: '0.6rem', opacity: 0.7 }}>({count})</span>}
            </button>
          )
        })}
        <div style={{ flex: 1 }} />
        <Btn className="btn-press" onClick={() => { setDay(selectedDay); setShowAdd(true) }}>+ Slot</Btn>
      </div>

      {/* Day Schedule - Timeline */}
      <div className="fade-in" style={{ display: 'grid', gridTemplateColumns: '60px 1fr', gap: 0, animationDuration: '0.3s' }}>
        {HOURS.map(h => {
          const slotStart = daySlots.find(s => s.startHour === h)
          const isNow = selectedDay === currentDayName && h === currentHour

          return (
            <div key={h} style={{ display: 'contents' }}>
              <div style={{
                fontSize: '0.65rem', fontFamily: 'Space Mono', color: isNow ? 'var(--green)' : 'var(--muted)',
                padding: '8px 8px 8px 0', borderBottom: '1px solid var(--border)', textAlign: 'right',
                fontWeight: isNow ? 700 : 400, transition: 'color 0.2s'
              }}>
                {formatHour(h)}
              </div>
              <div style={{
                padding: '4px 8px', borderBottom: '1px solid var(--border)', minHeight: 40,
                borderLeft: isNow ? '2px solid var(--green)' : '1px solid var(--border)',
                background: isNow ? 'rgba(16,185,129,0.03)' : 'transparent', position: 'relative', transition: 'all 0.2s'
              }}>
                {slotStart && (
                  <div className="card-hover scale-in" onClick={() => edit(slotStart)} style={{
                    padding: '6px 10px', borderRadius: 4, cursor: 'pointer',
                    background: `${slotStart.color || COLORS[0]}15`, borderLeft: `3px solid ${slotStart.color || COLORS[0]}`,
                    minHeight: (slotStart.endHour - slotStart.startHour) * 36, zIndex: 10, position: 'relative',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)', animationDuration: '0.2s'
                  }}>
                    <div style={{ fontWeight: 700, fontSize: '0.8rem', color: slotStart.color || COLORS[0] }}>{slotStart.subject}</div>
                    <div style={{ fontSize: '0.6rem', color: 'var(--muted)', fontFamily: 'Space Mono' }}>
                      {formatHour(slotStart.startHour)} — {formatHour(slotStart.endHour)} {slotStart.location && `· ${slotStart.location}`}
                    </div>
                    {slotStart.alarm && <div style={{ position: 'absolute', top: 6, right: 10, fontSize: '0.7rem' }}>🔔</div>}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Weekly Overview */}
      <div className="slide-up" style={{ marginTop: 24 }}>
        <div style={{ fontSize: '0.65rem', fontFamily: 'Space Mono', color: 'var(--muted)', marginBottom: 8, letterSpacing: 1 }}>WEEKLY OVERVIEW</div>
        <div style={{ display: 'flex', gap: 4, alignItems: 'flex-end', height: 80 }}>
          {dayTotals.map((d, i) => (
            <div key={d.day} style={{ flex: 1, textAlign: 'center' }}>
              <div style={{
                height: d.hours > 0 ? `${Math.max((d.hours / Math.max(...dayTotals.map(x => x.hours || 1))) * 100, 10)}%` : '4px',
                background: d.hours > 0 ? 'var(--orange)' : 'var(--card2)',
                borderRadius: '2px 2px 0 0', transition: 'height 0.4s ease', margin: '0 auto', width: '70%',
              }} />
              <div style={{ fontSize: '0.55rem', fontFamily: 'Space Mono', color: 'var(--muted)', marginTop: 4 }}>{d.day}</div>
              <div style={{ fontSize: '0.55rem', fontFamily: 'Space Mono', color: 'var(--text)' }}>{d.hours}h</div>
            </div>
          ))}
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showAdd && (
        <Modal title={editId ? 'Edit Slot' : 'Add Slot'} onClose={resetForm}>
          <div className="scale-in" style={{ animationDuration: '0.2s' }}>
            <Input placeholder="Subject / Class name" value={subject} onChange={e => setSubject(e.target.value)} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginTop: 8 }}>
              <div>
                <label style={{ fontSize: '0.6rem', fontFamily: 'Space Mono', color: 'var(--muted)' }}>DAY</label>
                <select value={day} onChange={e => setDay(e.target.value)} style={{ width: '100%', padding: '10px 12px', background: 'var(--card2)', border: '1px solid var(--border)', color: 'var(--text)', fontFamily: 'Syne', outline: 'none' }}>
                  {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: '0.6rem', fontFamily: 'Space Mono', color: 'var(--muted)' }}>START</label>
                <select value={startHour} onChange={e => setStartHour(+e.target.value)} style={{ width: '100%', padding: '10px 12px', background: 'var(--card2)', border: '1px solid var(--border)', color: 'var(--text)', fontFamily: 'Syne', outline: 'none' }}>
                  {HOURS.map(h => <option key={h} value={h}>{formatHour(h)}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: '0.6rem', fontFamily: 'Space Mono', color: 'var(--muted)' }}>END</label>
                <select value={endHour} onChange={e => setEndHour(+e.target.value)} style={{ width: '100%', padding: '10px 12px', background: 'var(--card2)', border: '1px solid var(--border)', color: 'var(--text)', fontFamily: 'Syne', outline: 'none' }}>
                  {HOURS.map(h => <option key={h + 1} value={h + 1}>{formatHour(h + 1)}</option>)}
                </select>
              </div>
            </div>
            <Input placeholder="Location (optional)" value={location} onChange={e => setLocation(e.target.value)} style={{ marginTop: 8 }} />

            <div style={{ marginTop: 12 }}>
              <label style={{ fontSize: '0.6rem', fontFamily: 'Space Mono', color: 'var(--muted)' }}>COLOR</label>
              <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                {COLORS.map(c => (
                  <div key={c} onClick={() => setColor(c)} className="btn-press" style={{
                    width: 28, height: 28, borderRadius: '50%', background: c, cursor: 'pointer',
                    border: color === c ? '2px solid white' : '2px solid transparent',
                    transition: 'all 0.15s', transform: color === c ? 'scale(1.1)' : 'scale(1)'
                  }} />
                ))}
              </div>
            </div>

            <div style={{ marginTop: 16, padding: 12, background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)', borderRadius: 4 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.85rem', cursor: 'pointer' }}>
                <input type="checkbox" checked={alarm} onChange={e => setAlarm(e.target.checked)} style={{ width: 16, height: 16 }} />
                Play audio alarm when this starts
              </label>

              {alarm && (
                <div className="slide-up" style={{ marginTop: 12, paddingLeft: 24, animationDuration: '0.2s' }}>
                  <label style={{ fontSize: '0.6rem', fontFamily: 'Space Mono', color: 'var(--muted)' }}>ALARM SOUND</label>
                  <select value={alarmSound} onChange={e => setAlarmSound(e.target.value)} style={{ display: 'block', width: '100%', marginTop: 4, padding: '8px 12px', background: 'var(--card2)', border: '1px solid var(--border)', color: 'var(--text)', fontFamily: 'Syne', outline: 'none' }}>
                    <option value="default">Default (from Settings)</option>
                    <option value="bell">🔔 Bell</option>
                    <option value="digital">💻 Digital</option>
                    <option value="gong">🎵 Gong</option>
                    <option value="nature">🌿 Nature</option>
                  </select>
                </div>
              )}
            </div>

            <div style={{ marginTop: 24, display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              {editId && <Btn ghost onClick={remove} style={{ color: 'var(--red)', marginRight: 'auto' }} className="btn-press">Delete</Btn>}
              <Btn ghost onClick={resetForm} className="btn-press">Cancel</Btn>
              <Btn onClick={save} className="btn-press">{editId ? 'Update' : 'Add Slot'}</Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
