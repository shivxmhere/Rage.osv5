import { useState, useEffect, useMemo } from 'react'
import { useApp } from '../../context/AppContext'
import { PTitle, Stat, Card, Btn, Input, Modal, Empty, Tag, Badge, AddRow, Bar } from '../../components/UI'

export default function Exams() {
  const { data, set } = useApp()
  const exams = data.exams || []
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState({ name:'', subject:'', date:'', time:'09:00', venue:'', priority:'high', syllabus:[] })
  const [now, setNow] = useState(new Date())

  useEffect(() => { const i = setInterval(() => setNow(new Date()), 60000); return () => clearInterval(i) }, [])

  const f = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const addExam = () => {
    if (!form.name.trim() || !form.date) return
    const exam = { ...form, id: Date.now(), done: false }
    set('exams', [...exams, exam])
    setForm({ name:'', subject:'', date:'', time:'09:00', venue:'', priority:'high', syllabus:[] })
    setShowAdd(false)
  }

  const toggleDone = (id) => {
    set('exams', exams.map(e => e.id === id ? { ...e, done: !e.done } : e))
  }

  const toggleSyllabus = (examId, idx) => {
    set('exams', exams.map(e => {
      if (e.id !== examId) return e
      const syl = [...(e.syllabus || [])]
      if (typeof syl[idx] === 'string') syl[idx] = { text: syl[idx], done: true }
      else syl[idx] = { ...syl[idx], done: !syl[idx].done }
      return { ...e, syllabus: syl }
    }))
  }

  const deleteExam = (id) => set('exams', exams.filter(e => e.id !== id))

  const getCountdown = (exam) => {
    const target = new Date(`${exam.date}T${exam.time || '09:00'}`)
    const diff = target - now
    if (diff <= 0) return { days:0, hours:0, mins:0, past:true }
    const days = Math.floor(diff / 86400000)
    const hours = Math.floor((diff % 86400000) / 3600000)
    const mins = Math.floor((diff % 3600000) / 60000)
    return { days, hours, mins, past:false }
  }

  const upcoming = exams.filter(e => !e.done).sort((a, b) => new Date(a.date) - new Date(b.date))
  const done = exams.filter(e => e.done)
  const panicCount = upcoming.filter(e => { const c = getCountdown(e); return c.days <= 3 && !c.past }).length
  const soonest = upcoming.length > 0 ? getCountdown(upcoming[0]) : null

  const priColor = { high:'var(--red)', medium:'var(--orange)', low:'var(--green)' }

  return (
    <div className="fade-in">
      <PTitle sub="Exam countdowns with panic mode" right={<Btn small onClick={() => setShowAdd(true)}>+ ADD EXAM</Btn>}>EXAMS</PTitle>

      {/* Summary bar */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(140px, 1fr))', gap:12, marginBottom:24 }}>
        <Stat label="Upcoming" value={upcoming.length} />
        <Stat label="Soonest In" value={soonest ? `${soonest.days}d` : '—'} color="var(--orange)" />
        <Stat label="Panic Mode" value={panicCount} color="var(--red)" />
        <Stat label="Completed" value={done.length} color="var(--green)" />
      </div>

      {/* Upcoming */}
      {upcoming.length === 0 && done.length === 0 && <Empty icon="📝" title="No exams" sub="Add your exams to start countdown timers" />}
      {upcoming.length > 0 && (
        <div style={{ marginBottom:24 }}>
          <div style={{ fontSize:'0.7rem', color:'var(--muted)', fontFamily:'Space Mono', letterSpacing:1, marginBottom:12 }}>UPCOMING</div>
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            {upcoming.map(exam => {
              const cd = getCountdown(exam)
              const isPanic = cd.days <= 3 && !cd.past
              return (
                <Card key={exam.id} hot={isPanic} style={{
                  borderColor: isPanic ? 'var(--red)' : undefined,
                  background: isPanic ? 'rgba(239,68,68,0.03)' : undefined,
                  animation: isPanic ? 'pulse 3s infinite' : undefined
                }}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:8 }}>
                    <div style={{ flex:1 }}>
                      <div style={{ display:'flex', gap:8, alignItems:'center', marginBottom:4 }}>
                        <span style={{ fontFamily:'Bebas Neue', fontSize:'1.4rem', letterSpacing:2 }}>{exam.name}</span>
                        {exam.subject && <Tag>{exam.subject}</Tag>}
                        <Badge color={priColor[exam.priority]}>{exam.priority?.toUpperCase()}</Badge>
                        {isPanic && <Badge color="var(--red)">⚠️ PANIC MODE</Badge>}
                      </div>
                      {exam.venue && <div style={{ fontSize:'0.75rem', color:'var(--muted)', marginBottom:8 }}>📍 {exam.venue}</div>}
                    </div>
                    <div style={{ textAlign:'right' }}>
                      <div style={{ fontFamily:'Bebas Neue', fontSize:'2rem', color: isPanic ? 'var(--red)' : 'var(--orange)', letterSpacing:2 }}>
                        {cd.past ? 'PAST' : `${cd.days}d ${cd.hours}h ${cd.mins}m`}
                      </div>
                      <div style={{ fontSize:'0.6rem', color:'var(--muted)', fontFamily:'Space Mono' }}>
                        {exam.date} at {exam.time || '09:00'}
                      </div>
                    </div>
                  </div>

                  {/* Syllabus */}
                  {(exam.syllabus || []).length > 0 && (
                    <div style={{ marginTop:12 }}>
                      <div style={{ fontSize:'0.65rem', color:'var(--muted)', fontFamily:'Space Mono', marginBottom:6 }}>SYLLABUS</div>
                      <div style={{ display:'flex', flexDirection:'column', gap:4 }}>
                        {exam.syllabus.map((s, i) => {
                          const text = typeof s === 'string' ? s : s.text
                          const isDone = typeof s === 'object' && s.done
                          return (
                            <div key={i} style={{ display:'flex', gap:8, alignItems:'center', fontSize:'0.8rem', cursor:'pointer' }} onClick={() => toggleSyllabus(exam.id, i)}>
                              <span>{isDone ? '✅' : '⬜'}</span>
                              <span style={{ textDecoration: isDone ? 'line-through' : 'none', color: isDone ? 'var(--muted)' : 'var(--text)' }}>{text}</span>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  <div style={{ display:'flex', gap:8, marginTop:12 }}>
                    <Btn small ghost onClick={() => toggleDone(exam.id)}>✓ MARK DONE</Btn>
                    <Btn small danger onClick={() => deleteExam(exam.id)}>DELETE</Btn>
                  </div>
                </Card>
              )
            })}
          </div>
        </div>
      )}

      {/* Done */}
      {done.length > 0 && (
        <div>
          <div style={{ fontSize:'0.7rem', color:'var(--muted)', fontFamily:'Space Mono', letterSpacing:1, marginBottom:12 }}>COMPLETED</div>
          {done.map(exam => (
            <Card key={exam.id} style={{ marginBottom:8, opacity:0.5 }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                  <span style={{ color:'var(--green)' }}>✅</span>
                  <span style={{ fontFamily:'Bebas Neue', fontSize:'1.1rem', letterSpacing:2 }}>{exam.name}</span>
                  {exam.subject && <Tag>{exam.subject}</Tag>}
                </div>
                <div style={{ display:'flex', gap:8 }}>
                  <Btn small ghost onClick={() => toggleDone(exam.id)}>UNDO</Btn>
                  <Btn small danger onClick={() => deleteExam(exam.id)}>×</Btn>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Add Modal */}
      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Add Exam" width={500}>
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          <Input label="Exam Name" value={form.name} onChange={e => f('name', e.target.value)} placeholder="e.g. Data Structures Final" />
          <Input label="Subject" value={form.subject} onChange={e => f('subject', e.target.value)} placeholder="e.g. Computer Science" />
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
            <Input label="Date" type="date" value={form.date} onChange={e => f('date', e.target.value)} />
            <Input label="Time" type="time" value={form.time} onChange={e => f('time', e.target.value)} />
          </div>
          <Input label="Venue (optional)" value={form.venue} onChange={e => f('venue', e.target.value)} placeholder="e.g. Room 204" />
          <div>
            <div style={{ fontSize:'0.7rem', color:'var(--muted)', fontFamily:'Space Mono', marginBottom:6 }}>PRIORITY</div>
            <div style={{ display:'flex', gap:8 }}>
              {['high','medium','low'].map(p => (
                <Btn key={p} small ghost={form.priority !== p} style={{ color: form.priority === p ? priColor[p] : undefined, borderColor: form.priority === p ? priColor[p] : undefined }} onClick={() => f('priority', p)}>{p.toUpperCase()}</Btn>
              ))}
            </div>
          </div>
          <div>
            <div style={{ fontSize:'0.7rem', color:'var(--muted)', fontFamily:'Space Mono', marginBottom:6 }}>SYLLABUS TOPICS</div>
            <AddRow placeholder="Add topic..." onAdd={t => f('syllabus', [...form.syllabus, t])} />
            {form.syllabus.length > 0 && (
              <div style={{ display:'flex', gap:4, flexWrap:'wrap', marginTop:8 }}>
                {form.syllabus.map((s, i) => (
                  <Tag key={i}>{s} <span style={{ cursor:'pointer', color:'var(--red)' }} onClick={() => f('syllabus', form.syllabus.filter((_, j) => j !== i))}>×</span></Tag>
                ))}
              </div>
            )}
          </div>
          <Btn onClick={addExam}>ADD EXAM</Btn>
        </div>
      </Modal>
    </div>
  )
}
