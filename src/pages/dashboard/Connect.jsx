import { useState, useMemo } from 'react'
import { useApp, today } from '../../context/AppContext'
import { PTitle, Card, Btn, Input, Textarea, Ava, Tag, Empty, Modal, Stat, Badge, Tabs } from '../../components/UI'

const CHALLENGE_PRESETS = [
  { name:'5-Day Study Streak', target:5, unit:'days', icon:'🔥' },
  { name:'20hr Focus Week', target:20, unit:'hours', icon:'⏱️' },
  { name:'Flashcard Master', target:100, unit:'cards', icon:'🃏' },
  { name:'Journal Every Day', target:7, unit:'entries', icon:'📓' },
]

export default function Connect() {
  const { data, set, user, rageScore } = useApp()
  const connections = data.connections || []
  const squad = data.squad || { name:'', members:[], chat:[] }
  const challenges = data.challenges || []

  const [tab, setTab] = useState('challenges')
  const [showCreate, setShowCreate] = useState(false)
  const [showSquad, setShowSquad] = useState(false)
  const [chatMsg, setChatMsg] = useState('')

  // Challenge creation
  const [cName, setCName] = useState('')
  const [cTarget, setCTarget] = useState(10)
  const [cUnit, setCUnit] = useState('hours')
  const [cDays, setCDays] = useState(7)
  const [cDesc, setCDesc] = useState('')

  // Squad
  const [squadName, setSquadName] = useState(squad.name || '')
  const [squadInvite, setSquadInvite] = useState('')

  // Voice rooms (mock)
  const [rooms] = useState([
    { id:1, name:'Late Night Study', host:'studyking', listeners:3, topic:'Mathematics' },
    { id:2, name:'Exam Prep Chill', host:'focusqueen', listeners:7, topic:'Biology' },
    { id:3, name:'Deep Work Session', host:'zenmode', listeners:2, topic:'General' },
  ])
  const [activeRoom, setActiveRoom] = useState(null)

  const createChallenge = () => {
    if (!cName.trim()) return
    const c = {
      id: Date.now(),
      name: cName,
      description: cDesc,
      target: cTarget,
      unit: cUnit,
      durationDays: cDays,
      creator: user?.username,
      creatorName: user?.name,
      startDate: today(),
      progress: 0,
      participants: [{ username: user?.username, name: user?.name, progress: 0 }],
      completed: false,
    }
    set('challenges', [c, ...challenges])
    setCName(''); setCTarget(10); setCUnit('hours'); setCDays(7); setCDesc(''); setShowCreate(false)
  }

  const updateProgress = (id, amount) => {
    set('challenges', challenges.map(c => {
      if (c.id !== id) return c
      const newProgress = Math.min(c.progress + amount, c.target)
      const parts = c.participants.map(p => p.username === user?.username ? { ...p, progress: Math.min(p.progress + amount, c.target) } : p)
      return { ...c, progress: newProgress, participants: parts, completed: newProgress >= c.target }
    }))
  }

  const saveSquad = () => {
    set('squad', { ...squad, name: squadName })
    setShowSquad(false)
  }

  const addSquadMember = () => {
    if (!squadInvite.trim()) return
    const members = [...(squad.members || []), squadInvite.trim()]
    set('squad', { ...squad, members })
    setSquadInvite('')
  }

  const sendChat = () => {
    if (!chatMsg.trim()) return
    const chat = [...(squad.chat || []), { id: Date.now(), author: user?.name, text: chatMsg, date: today() }]
    set('squad', { ...squad, chat })
    setChatMsg('')
  }

  // Leaderboard (mock data + user)
  const leaderboard = useMemo(() => {
    const entries = [
      { name: user?.name || 'You', username: user?.username || 'you', score: rageScore, isUser: true },
      { name:'Alex Chen', username:'alexc', score: Math.floor(Math.random()*200+600) },
      { name:'Sam Rivera', username:'samr', score: Math.floor(Math.random()*200+500) },
      { name:'Jordan Lee', username:'jordanl', score: Math.floor(Math.random()*200+400) },
      { name:'Morgan Kim', username:'morgank', score: Math.floor(Math.random()*200+300) },
    ]
    return entries.sort((a, b) => b.score - a.score)
  }, [rageScore, user])

  const TABS = [
    { id:'challenges', label:'Challenges' },
    { id:'leaderboard', label:'Leaderboard' },
    { id:'squad', label:'Squad' },
    { id:'voice', label:'Voice Rooms' },
  ]

  return (
    <div className="fade-in">
      <PTitle sub="Study challenges, leaderboard, squads, and voice rooms">CONNECT</PTitle>

      <Tabs tabs={TABS} active={tab} onChange={setTab} />

      {/* CHALLENGES TAB */}
      {tab === 'challenges' && (
        <div>
          <div style={{ display:'flex', gap:8, marginBottom:16, flexWrap:'wrap' }}>
            <Btn onClick={() => setShowCreate(true)}>+ Create Challenge</Btn>
            {CHALLENGE_PRESETS.map(p => (
              <Btn key={p.name} ghost small onClick={() => { setCName(p.name); setCTarget(p.target); setCUnit(p.unit); setShowCreate(true) }}>
                {p.icon} {p.name}
              </Btn>
            ))}
          </div>

          {challenges.length === 0 ? <Empty icon="⚔️" title="No challenges yet" sub="Create one or use a preset!" /> : (
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(320px,1fr))', gap:12 }}>
              {challenges.map(c => (
                <Card key={c.id} style={{ borderLeft: c.completed ? '3px solid var(--green)' : '3px solid var(--orange)' }}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8 }}>
                    <div>
                      <div style={{ fontWeight:700, fontSize:'0.95rem' }}>{c.name}</div>
                      <div style={{ fontSize:'0.65rem', color:'var(--muted)', fontFamily:'Space Mono' }}>by {c.creatorName} · {c.durationDays}d</div>
                    </div>
                    {c.completed ? <Badge color="var(--green)">DONE</Badge> : <Badge color="var(--orange)">Active</Badge>}
                  </div>
                  {c.description && <div style={{ fontSize:'0.8rem', color:'var(--muted)', marginBottom:8 }}>{c.description}</div>}
                  {/* Progress bar */}
                  <div style={{ marginBottom:8 }}>
                    <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.7rem', fontFamily:'Space Mono', color:'var(--muted)', marginBottom:4 }}>
                      <span>{c.progress} / {c.target} {c.unit}</span>
                      <span>{Math.round((c.progress / c.target) * 100)}%</span>
                    </div>
                    <div style={{ height:6, background:'var(--card2)', borderRadius:3, overflow:'hidden' }}>
                      <div style={{ height:'100%', width:`${Math.min((c.progress/c.target)*100,100)}%`, background: c.completed ? 'var(--green)' : 'var(--orange)', transition:'width 0.3s', borderRadius:3 }} />
                    </div>
                  </div>
                  {/* Participants */}
                  <div style={{ display:'flex', gap:4, marginBottom:8 }}>
                    {c.participants.map(p => (
                      <div key={p.username} style={{ display:'flex', alignItems:'center', gap:4, fontSize:'0.7rem', padding:'2px 6px', background:'var(--card2)', borderRadius:4 }}>
                        <Ava name={p.name} size={16} /> {p.name}: {p.progress}
                      </div>
                    ))}
                  </div>
                  {!c.completed && (
                    <div style={{ display:'flex', gap:6 }}>
                      <Btn small onClick={() => updateProgress(c.id, 1)}>+1</Btn>
                      <Btn small ghost onClick={() => updateProgress(c.id, 5)}>+5</Btn>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}

          {showCreate && (
            <Modal title="Create Challenge" onClose={() => setShowCreate(false)}>
              <Input placeholder="Challenge name" value={cName} onChange={e => setCName(e.target.value)} />
              <Textarea placeholder="Description (optional)" value={cDesc} onChange={e => setCDesc(e.target.value)} style={{ marginTop:8 }} />
              <div style={{ display:'flex', gap:8, marginTop:8 }}>
                <div style={{ flex:1 }}>
                  <label style={{ fontSize:'0.65rem', color:'var(--muted)', fontFamily:'Space Mono' }}>TARGET</label>
                  <Input type="number" value={cTarget} onChange={e => setCTarget(+e.target.value)} min={1} />
                </div>
                <div style={{ flex:1 }}>
                  <label style={{ fontSize:'0.65rem', color:'var(--muted)', fontFamily:'Space Mono' }}>UNIT</label>
                  <select value={cUnit} onChange={e => setCUnit(e.target.value)} style={{ width:'100%', padding:'8px 12px', background:'var(--card2)', border:'1px solid var(--border)', color:'var(--text)', fontFamily:'Syne', fontSize:'0.85rem' }}>
                    <option value="hours">Hours</option>
                    <option value="sessions">Sessions</option>
                    <option value="cards">Cards</option>
                    <option value="entries">Entries</option>
                    <option value="days">Days</option>
                  </select>
                </div>
                <div style={{ flex:1 }}>
                  <label style={{ fontSize:'0.65rem', color:'var(--muted)', fontFamily:'Space Mono' }}>DAYS</label>
                  <Input type="number" value={cDays} onChange={e => setCDays(+e.target.value)} min={1} max={90} />
                </div>
              </div>
              <div style={{ marginTop:16, display:'flex', gap:8, justifyContent:'flex-end' }}>
                <Btn ghost onClick={() => setShowCreate(false)}>Cancel</Btn>
                <Btn onClick={createChallenge}>Create</Btn>
              </div>
            </Modal>
          )}
        </div>
      )}

      {/* LEADERBOARD TAB */}
      {tab === 'leaderboard' && (
        <div>
          <div style={{ fontSize:'0.65rem', color:'var(--muted)', fontFamily:'Space Mono', marginBottom:8, letterSpacing:1 }}>RAGE SCORE LEADERBOARD — Last known scores</div>
          <Card>
            {leaderboard.map((entry, i) => (
              <div key={entry.username} style={{
                display:'flex', alignItems:'center', gap:12, padding:'12px 0',
                borderBottom: i < leaderboard.length - 1 ? '1px solid var(--border)' : 'none',
                background: entry.isUser ? 'rgba(232,93,4,0.05)' : 'transparent',
                padding:'12px 8px', borderRadius:4,
              }}>
                <div style={{
                  width:32, height:32, display:'flex', alignItems:'center', justifyContent:'center',
                  fontFamily:'Bebas Neue', fontSize:'1.2rem',
                  color: i === 0 ? '#FFD700' : i === 1 ? '#C0C0C0' : i === 2 ? '#CD7F32' : 'var(--muted)'
                }}>
                  {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i+1}`}
                </div>
                <Ava name={entry.name} size={36} />
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight: entry.isUser ? 800 : 600, fontSize:'0.9rem' }}>{entry.name} {entry.isUser && <span style={{ color:'var(--orange)', fontSize:'0.7rem' }}>(YOU)</span>}</div>
                  <div style={{ fontSize:'0.65rem', color:'var(--muted)', fontFamily:'Space Mono' }}>@{entry.username}</div>
                </div>
                <div style={{
                  fontFamily:'Bebas Neue', fontSize:'1.6rem',
                  color: entry.isUser ? 'var(--orange)' : 'var(--text)'
                }}>{entry.score}</div>
              </div>
            ))}
          </Card>
          <div style={{ marginTop:8, fontSize:'0.65rem', color:'var(--muted)', fontFamily:'Space Mono', textAlign:'center' }}>
            Leaderboard shows you + recent connections. Scores updated on each session.
          </div>
        </div>
      )}

      {/* SQUAD TAB */}
      {tab === 'squad' && (
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
          <Card>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:12 }}>
              <div style={{ fontFamily:'Bebas Neue', fontSize:'1.4rem', letterSpacing:2 }}>{squad.name || 'No Squad Yet'}</div>
              <Btn small ghost onClick={() => setShowSquad(true)}>⚙️</Btn>
            </div>
            <div style={{ fontSize:'0.65rem', color:'var(--muted)', fontFamily:'Space Mono', marginBottom:8, letterSpacing:1 }}>MEMBERS ({(squad.members||[]).length + 1})</div>
            <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginBottom:12 }}>
              <div style={{ display:'flex', alignItems:'center', gap:6, padding:'4px 10px', background:'var(--card2)', borderRadius:4, fontSize:'0.8rem' }}>
                <Ava name={user?.name||'You'} size={20} /> {user?.name || 'You'} <Badge color="var(--orange)">Leader</Badge>
              </div>
              {(squad.members||[]).map(m => (
                <div key={m} style={{ display:'flex', alignItems:'center', gap:6, padding:'4px 10px', background:'var(--card2)', borderRadius:4, fontSize:'0.8rem' }}>
                  <Ava name={m} size={20} /> {m}
                  <span style={{ cursor:'pointer', color:'var(--red)', fontSize:'0.7rem' }} onClick={() => set('squad', { ...squad, members: squad.members.filter(x=>x!==m) })}>×</span>
                </div>
              ))}
            </div>
            <div style={{ display:'flex', gap:6 }}>
              <Input placeholder="Add member..." value={squadInvite} onChange={e => setSquadInvite(e.target.value)} style={{ flex:1, fontSize:'0.8rem', padding:'6px 10px' }} />
              <Btn small onClick={addSquadMember}>Add</Btn>
            </div>
          </Card>

          {/* Squad Chat */}
          <Card>
            <div style={{ fontSize:'0.65rem', color:'var(--muted)', fontFamily:'Space Mono', marginBottom:8, letterSpacing:1 }}>SQUAD CHAT</div>
            <div style={{ height:240, overflowY:'auto', marginBottom:8, display:'flex', flexDirection:'column', gap:4 }}>
              {(squad.chat||[]).length === 0 ? (
                <div style={{ color:'var(--muted)', fontSize:'0.8rem', textAlign:'center', paddingTop:40 }}>No messages yet</div>
              ) : (
                (squad.chat||[]).map(m => (
                  <div key={m.id} style={{ fontSize:'0.8rem', padding:'4px 0' }}>
                    <span style={{ fontWeight:600, color:'var(--orange)', marginRight:6 }}>{m.author}</span>
                    <span>{m.text}</span>
                  </div>
                ))
              )}
            </div>
            <div style={{ display:'flex', gap:6 }}>
              <input placeholder="Type a message..." value={chatMsg} onChange={e => setChatMsg(e.target.value)} onKeyDown={e => e.key === 'Enter' && sendChat()} style={{ flex:1, padding:'6px 10px', background:'var(--card2)', border:'1px solid var(--border)', color:'var(--text)', fontSize:'0.8rem', outline:'none', fontFamily:'Syne' }} />
              <Btn small onClick={sendChat}>→</Btn>
            </div>
          </Card>

          {showSquad && (
            <Modal title="Squad Settings" onClose={() => setShowSquad(false)}>
              <Input placeholder="Squad name" value={squadName} onChange={e => setSquadName(e.target.value)} />
              <div style={{ marginTop:12, display:'flex', gap:8, justifyContent:'flex-end' }}>
                <Btn ghost onClick={() => setShowSquad(false)}>Cancel</Btn>
                <Btn onClick={saveSquad}>Save</Btn>
              </div>
            </Modal>
          )}
        </div>
      )}

      {/* VOICE ROOMS TAB */}
      {tab === 'voice' && (
        <div>
          <div style={{ fontSize:'0.65rem', color:'var(--muted)', fontFamily:'Space Mono', marginBottom:12, letterSpacing:1 }}>LIVE STUDY ROOMS</div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))', gap:12 }}>
            {rooms.map(r => (
              <Card key={r.id} hot={activeRoom === r.id} style={{ cursor:'pointer' }} onClick={() => setActiveRoom(activeRoom === r.id ? null : r.id)}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:6 }}>
                  <div style={{ fontWeight:700, fontSize:'0.95rem' }}>{r.name}</div>
                  <Badge color={activeRoom === r.id ? 'var(--green)' : 'var(--muted)'}>{activeRoom === r.id ? '🎙️ Live' : '🔇 Join'}</Badge>
                </div>
                <div style={{ fontSize:'0.7rem', color:'var(--muted)', fontFamily:'Space Mono' }}>Host: @{r.host} · {r.listeners} listening</div>
                <Tag style={{ marginTop:6 }}>{r.topic}</Tag>
                {activeRoom === r.id && (
                  <div style={{ marginTop:12, padding:8, background:'var(--card2)', borderRadius:4 }}>
                    <div style={{ fontSize:'0.7rem', color:'var(--green)', marginBottom:4 }}>🟢 You're in this room</div>
                    <div style={{ fontSize:'0.65rem', color:'var(--muted)' }}>Voice rooms are simulated. In production, this would use WebRTC.</div>
                    <Btn small ghost style={{ marginTop:6 }} onClick={(e) => { e.stopPropagation(); setActiveRoom(null) }}>Leave</Btn>
                  </div>
                )}
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
