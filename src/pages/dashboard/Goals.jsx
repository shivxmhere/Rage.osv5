import { useState, useEffect } from 'react'
import { useApp, today } from '../../context/AppContext'
import { PTitle, Card, Btn, Input, Textarea, Stat, Tag, Empty, Modal, Badge, Tabs } from '../../components/UI'

const PRIORITY_COLORS = { high:'var(--red)', medium:'var(--orange)', low:'var(--green)' }
const STATUS_COLORS = { active:'var(--orange)', completed:'var(--green)', paused:'var(--muted)' }

export default function Goals() {
  const { data, set, user } = useApp()
  const goals = data.goals || []
  const profile = data.profile || {}

  const [view, setView] = useState('cards') // cards | timeline
  const [showAdd, setShowAdd] = useState(false)
  const [showCheckin, setShowCheckin] = useState(false)
  const [editId, setEditId] = useState(null)

  // Form
  const [title, setTitle] = useState('')
  const [desc, setDesc] = useState('')
  const [priority, setPriority] = useState('medium')
  const [deadline, setDeadline] = useState('')
  const [category, setCategory] = useState('Academic')
  const [milestones, setMilestones] = useState([])

  // Check-in
  const [checkinNotes, setCheckinNotes] = useState('')
  const [checkinMood, setCheckinMood] = useState(7)

  // Daily check-in: show if not checked in today
  useEffect(() => {
    if (profile.lastCheckinDate !== today() && goals.length > 0) {
      const timer = setTimeout(() => setShowCheckin(true), 1500)
      return () => clearTimeout(timer)
    }
  }, [profile.lastCheckinDate, goals.length])

  const save = () => {
    if (!title.trim()) return
    if (editId) {
      set('goals', goals.map(g => g.id === editId ? { ...g, title, description: desc, priority, deadline, category, milestones } : g))
    } else {
      const goal = {
        id: Date.now(), title, description: desc, priority, deadline, category,
        milestones, progress: 0, status: 'active', createdDate: today(), completedDate: null,
        checkins: [],
      }
      set('goals', [goal, ...goals])
    }
    resetForm()
  }

  const resetForm = () => {
    setTitle(''); setDesc(''); setPriority('medium'); setDeadline(''); setCategory('Academic')
    setMilestones([]); setEditId(null); setShowAdd(false)
  }

  const edit = (g) => {
    setTitle(g.title); setDesc(g.description || ''); setPriority(g.priority || 'medium')
    setDeadline(g.deadline || ''); setCategory(g.category || 'Academic')
    setMilestones(g.milestones || []); setEditId(g.id); setShowAdd(true)
  }

  const toggleMilestone = (goalId, msIdx) => {
    set('goals', goals.map(g => {
      if (g.id !== goalId) return g
      const ms = (g.milestones || []).map((m, i) => i === msIdx ? { ...m, done: !m.done } : m)
      const doneCount = ms.filter(m => m.done).length
      const progress = ms.length > 0 ? Math.round((doneCount / ms.length) * 100) : g.progress
      return { ...g, milestones: ms, progress }
    }))
  }

  const incrementProgress = (id, amount) => {
    set('goals', goals.map(g => {
      if (g.id !== id) return g
      const newProg = Math.min(Math.max(g.progress + amount, 0), 100)
      return { ...g, progress: newProg, status: newProg >= 100 ? 'completed' : g.status, completedDate: newProg >= 100 ? today() : g.completedDate }
    }))
  }

  const toggleStatus = (id) => {
    set('goals', goals.map(g => {
      if (g.id !== id) return g
      const s = g.status === 'active' ? 'paused' : g.status === 'paused' ? 'active' : g.status
      return { ...g, status: s }
    }))
  }

  const remove = (id) => set('goals', goals.filter(g => g.id !== id))

  const submitCheckin = () => {
    const checkin = { date: today(), notes: checkinNotes, mood: checkinMood }
    // Add check-in to all active goals
    set('goals', goals.map(g => g.status === 'active' ? { ...g, checkins: [...(g.checkins || []), checkin] } : g))
    set('profile', { ...profile, lastCheckinDate: today() })
    setCheckinNotes(''); setCheckinMood(7); setShowCheckin(false)
  }

  // Stats
  const active = goals.filter(g => g.status === 'active')
  const completed = goals.filter(g => g.status === 'completed')
  const avgProgress = active.length > 0 ? Math.round(active.reduce((a, g) => a + g.progress, 0) / active.length) : 0

  // Timeline sorted by deadline
  const timelineSorted = [...goals].filter(g => g.deadline).sort((a, b) => new Date(a.deadline) - new Date(b.deadline))

  const VIEWS = [
    { id: 'cards', label: 'Cards' },
    { id: 'timeline', label: 'Timeline' },
  ]

  return (
    <div className="fade-in">
      <PTitle sub="OKR goals with milestones, timeline, and daily check-ins">GOALS</PTitle>

      {/* Stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12, marginBottom:20 }}>
        <Stat label="Active" value={active.length} color="var(--orange)" />
        <Stat label="Completed" value={completed.length} color="var(--green)" />
        <Stat label="Avg Progress" value={`${avgProgress}%`} color="var(--blue)" />
        <Stat label="Total" value={goals.length} color="var(--purple)" />
      </div>

      {/* Toolbar */}
      <div style={{ display:'flex', gap:8, marginBottom:16, alignItems:'center' }}>
        <Tabs tabs={VIEWS} active={view} onChange={setView} />
        <div style={{ flex:1 }} />
        <Btn onClick={() => { if (profile.lastCheckinDate !== today()) setShowCheckin(true) }} ghost small disabled={profile.lastCheckinDate === today()}>
          {profile.lastCheckinDate === today() ? '✅ Checked in' : '📋 Check-in'}
        </Btn>
        <Btn onClick={() => setShowAdd(true)}>+ Goal</Btn>
      </div>

      {/* Cards View */}
      {view === 'cards' && (
        goals.length === 0 ? <Empty icon="🎯" title="No goals yet" sub="Set your first goal!" /> : (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(340px,1fr))', gap:12 }}>
            {goals.map(g => (
              <Card key={g.id} style={{
                borderLeft: `3px solid ${STATUS_COLORS[g.status] || 'var(--border)'}`,
                opacity: g.status === 'paused' ? 0.6 : 1,
              }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:4 }}>
                  <div style={{ fontWeight:700, fontSize:'0.95rem' }}>{g.title}</div>
                  <div style={{ display:'flex', gap:4 }}>
                    <Badge color={PRIORITY_COLORS[g.priority]}>{g.priority}</Badge>
                    <Badge color={STATUS_COLORS[g.status]}>{g.status}</Badge>
                  </div>
                </div>
                {g.description && <div style={{ fontSize:'0.75rem', color:'var(--muted)', marginBottom:8 }}>{g.description}</div>}
                <Tag style={{ marginBottom:8 }}>{g.category}</Tag>
                {g.deadline && (
                  <div style={{ fontSize:'0.65rem', fontFamily:'Space Mono', color:'var(--muted)', marginBottom:8 }}>
                    Deadline: {g.deadline}
                    {new Date(g.deadline) < new Date() && g.status !== 'completed' && <span style={{ color:'var(--red)', marginLeft:6 }}>⚠ OVERDUE</span>}
                  </div>
                )}

                {/* Progress bar */}
                <div style={{ marginBottom:8 }}>
                  <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.7rem', fontFamily:'Space Mono', color:'var(--muted)', marginBottom:4 }}>
                    <span>Progress</span>
                    <span>{g.progress}%</span>
                  </div>
                  <div style={{ height:6, background:'var(--card2)', borderRadius:3, overflow:'hidden' }}>
                    <div style={{ height:'100%', width:`${g.progress}%`, background: g.progress >= 100 ? 'var(--green)' : 'var(--orange)', transition:'width 0.3s', borderRadius:3 }} />
                  </div>
                </div>

                {/* Milestones */}
                {(g.milestones || []).length > 0 && (
                  <div style={{ marginBottom:8 }}>
                    <div style={{ fontSize:'0.6rem', fontFamily:'Space Mono', color:'var(--muted)', marginBottom:4, letterSpacing:1 }}>MILESTONES</div>
                    {g.milestones.map((m, i) => (
                      <div key={i} onClick={() => toggleMilestone(g.id, i)} style={{
                        display:'flex', gap:8, alignItems:'center', padding:'3px 0', cursor:'pointer', fontSize:'0.8rem',
                        color: m.done ? 'var(--green)' : 'var(--text)', textDecoration: m.done ? 'line-through' : 'none', opacity: m.done ? 0.7 : 1,
                      }}>
                        <span>{m.done ? '☑' : '☐'}</span>
                        <span>{m.text}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Actions */}
                <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
                  {g.status !== 'completed' && (
                    <>
                      <Btn small onClick={() => incrementProgress(g.id, 10)}>+10%</Btn>
                      <Btn small ghost onClick={() => incrementProgress(g.id, -10)}>-10%</Btn>
                    </>
                  )}
                  <Btn small ghost onClick={() => toggleStatus(g.id)}>{g.status === 'active' ? '⏸' : '▶'}</Btn>
                  <Btn small ghost onClick={() => edit(g)}>✏️</Btn>
                  <Btn small ghost onClick={() => remove(g.id)}>🗑️</Btn>
                </div>
              </Card>
            ))}
          </div>
        )
      )}

      {/* Timeline View */}
      {view === 'timeline' && (
        <div style={{ position:'relative', paddingLeft:40 }}>
          {/* Vertical line */}
          <div style={{ position:'absolute', left:18, top:0, bottom:0, width:2, background:'var(--border)' }} />

          {timelineSorted.length === 0 ? (
            <div style={{ padding:20, color:'var(--muted)', fontSize:'0.85rem' }}>No goals with deadlines set. Add deadlines to see them on the timeline.</div>
          ) : (
            timelineSorted.map(g => {
              const isPast = new Date(g.deadline) < new Date()
              const dotColor = g.status === 'completed' ? 'var(--green)' : isPast ? 'var(--red)' : 'var(--orange)'
              return (
                <div key={g.id} style={{ position:'relative', marginBottom:24 }}>
                  {/* Dot */}
                  <div style={{
                    position:'absolute', left:-30, top:8, width:14, height:14, borderRadius:'50%', background: dotColor,
                    border:'2px solid var(--bg)', zIndex:1,
                  }} />
                  <Card style={{ marginLeft:8 }}>
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                      <div>
                        <div style={{ fontWeight:700, fontSize:'0.9rem' }}>{g.title}</div>
                        <div style={{ fontSize:'0.65rem', fontFamily:'Space Mono', color:'var(--muted)', marginTop:2 }}>
                          {g.deadline} · {g.progress}% done
                          {isPast && g.status !== 'completed' && <span style={{ color:'var(--red)', marginLeft:6 }}>OVERDUE</span>}
                        </div>
                      </div>
                      <div style={{ display:'flex', gap:4 }}>
                        <Badge color={PRIORITY_COLORS[g.priority]}>{g.priority}</Badge>
                        <Badge color={STATUS_COLORS[g.status]}>{g.status}</Badge>
                      </div>
                    </div>
                    <div style={{ height:4, background:'var(--card2)', borderRadius:2, marginTop:8, overflow:'hidden' }}>
                      <div style={{ height:'100%', width:`${g.progress}%`, background: dotColor, borderRadius:2 }} />
                    </div>
                  </Card>
                </div>
              )
            })
          )}
        </div>
      )}

      {/* Add/Edit Modal */}
      {showAdd && (
        <Modal title={editId ? 'Edit Goal' : 'New Goal'} onClose={resetForm}>
          <Input placeholder="Goal title" value={title} onChange={e => setTitle(e.target.value)} />
          <Textarea placeholder="Description" value={desc} onChange={e => setDesc(e.target.value)} style={{ marginTop:8 }} />
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:8, marginTop:8 }}>
            <div>
              <label style={{ fontSize:'0.6rem', fontFamily:'Space Mono', color:'var(--muted)' }}>PRIORITY</label>
              <select value={priority} onChange={e => setPriority(e.target.value)} style={{ width:'100%', padding:'8px 12px', background:'var(--card2)', border:'1px solid var(--border)', color:'var(--text)', fontFamily:'Syne' }}>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize:'0.6rem', fontFamily:'Space Mono', color:'var(--muted)' }}>CATEGORY</label>
              <select value={category} onChange={e => setCategory(e.target.value)} style={{ width:'100%', padding:'8px 12px', background:'var(--card2)', border:'1px solid var(--border)', color:'var(--text)', fontFamily:'Syne' }}>
                {['Academic', 'Career', 'Health', 'Personal', 'Skills'].map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize:'0.6rem', fontFamily:'Space Mono', color:'var(--muted)' }}>DEADLINE</label>
              <Input type="date" value={deadline} onChange={e => setDeadline(e.target.value)} />
            </div>
          </div>

          {/* Milestones */}
          <div style={{ marginTop:12 }}>
            <div style={{ fontSize:'0.6rem', fontFamily:'Space Mono', color:'var(--muted)', marginBottom:6, letterSpacing:1 }}>MILESTONES</div>
            {milestones.map((m, i) => (
              <div key={i} style={{ display:'flex', gap:6, marginBottom:4 }}>
                <Input placeholder={`Milestone ${i + 1}`} value={m.text} onChange={e => { const n = [...milestones]; n[i] = { ...n[i], text: e.target.value }; setMilestones(n) }} style={{ flex:1, fontSize:'0.8rem', padding:'6px 10px' }} />
                <span style={{ cursor:'pointer', color:'var(--red)', padding:'6px' }} onClick={() => setMilestones(milestones.filter((_, j) => j !== i))}>×</span>
              </div>
            ))}
            <Btn ghost small onClick={() => setMilestones([...milestones, { text: '', done: false }])}>+ Milestone</Btn>
          </div>

          <div style={{ marginTop:16, display:'flex', gap:8, justifyContent:'flex-end' }}>
            <Btn ghost onClick={resetForm}>Cancel</Btn>
            <Btn onClick={save}>{editId ? 'Update' : 'Create'}</Btn>
          </div>
        </Modal>
      )}

      {/* Daily Check-in Modal */}
      {showCheckin && (
        <Modal title="📋 Daily Goal Check-in" onClose={() => setShowCheckin(false)}>
          <div style={{ fontSize:'0.85rem', marginBottom:12, color:'var(--muted)' }}>How's your progress today?</div>

          <div style={{ marginBottom:12 }}>
            <label style={{ fontSize:'0.65rem', fontFamily:'Space Mono', color:'var(--muted)' }}>ACTIVE GOALS</label>
            {active.map(g => (
              <div key={g.id} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'6px 0', borderBottom:'1px solid var(--border)' }}>
                <span style={{ fontSize:'0.85rem', fontWeight:600 }}>{g.title}</span>
                <span style={{ fontSize:'0.75rem', fontFamily:'Space Mono', color:'var(--orange)' }}>{g.progress}%</span>
              </div>
            ))}
          </div>

          <div style={{ marginBottom:12 }}>
            <label style={{ fontSize:'0.65rem', fontFamily:'Space Mono', color:'var(--muted)' }}>TODAY'S MOOD (1-10)</label>
            <input type="range" min={1} max={10} value={checkinMood} onChange={e => setCheckinMood(+e.target.value)} style={{ width:'100%', accentColor:'var(--orange)' }} />
            <div style={{ textAlign:'center', fontFamily:'Space Mono', fontSize:'0.85rem' }}>{checkinMood}/10</div>
          </div>

          <Textarea placeholder="Notes on today's progress..." value={checkinNotes} onChange={e => setCheckinNotes(e.target.value)} />

          <div style={{ marginTop:16, display:'flex', gap:8, justifyContent:'flex-end' }}>
            <Btn ghost onClick={() => setShowCheckin(false)}>Skip</Btn>
            <Btn onClick={submitCheckin}>Submit</Btn>
          </div>
        </Modal>
      )}
    </div>
  )
}
