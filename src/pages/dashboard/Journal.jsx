import { useState, useMemo } from 'react'
import { useApp, today } from '../../context/AppContext'
import { PTitle, Card, Btn, Textarea, AddRow, Empty, Spinner, Bar } from '../../components/UI'

const MOOD_LABELS = {1:'Terrible',2:'Terrible',3:'Bad',4:'Bad',5:'Okay',6:'Okay',7:'Good',8:'Good',9:'Incredible',10:'Incredible'}
const MOOD_EMOJI = {1:'😩',2:'😣',3:'😞',4:'😕',5:'😐',6:'🙂',7:'😊',8:'😄',9:'🤩',10:'🔥'}
const moodColor = (m) => m <= 3 ? 'var(--red)' : m <= 6 ? 'var(--orange)' : 'var(--green)'

export default function Journal() {
  const { data, set } = useApp()
  const journal = data.journal || []
  const profile = data.profile || {}

  const [selectedId, setSelectedId] = useState(null)
  const [mood, setMood] = useState(5)
  const [text, setText] = useState('')
  const [wins, setWins] = useState([])
  const [struggles, setStruggles] = useState([])
  const [gratitude, setGratitude] = useState([])
  const [studyRating, setStudyRating] = useState(5)
  const [aiReflection, setAiReflection] = useState('')
  const [loading, setLoading] = useState(false)

  const todayEntry = journal.find(e => e.date === today())

  const loadEntry = (entry) => {
    setSelectedId(entry.id)
    setMood(entry.mood || 5)
    setText(entry.text || '')
    setWins(entry.wins || [])
    setStruggles(entry.struggles || [])
    setGratitude(entry.gratitude || [])
    setStudyRating(entry.studyRating || 5)
    setAiReflection(entry.aiReflection || '')
  }

  const newEntry = () => {
    if (todayEntry) { loadEntry(todayEntry); return }
    setSelectedId(null)
    setMood(5); setText(''); setWins([]); setStruggles([]); setGratitude([]); setStudyRating(5); setAiReflection('')
  }

  const save = () => {
    const entry = {
      id: selectedId || Date.now(),
      date: selectedId ? (journal.find(e => e.id === selectedId)?.date || today()) : today(),
      mood, moodLabel: MOOD_LABELS[mood], text, wins, struggles, gratitude, studyRating, aiReflection,
      createdAt: selectedId ? (journal.find(e => e.id === selectedId)?.createdAt || new Date().toISOString()) : new Date().toISOString()
    }
    const existing = journal.findIndex(e => e.date === entry.date)
    if (existing >= 0) {
      set('journal', journal.map((e, i) => i === existing ? entry : e))
    } else {
      set('journal', [...journal, entry])
    }
    setSelectedId(entry.id)
  }

  const getAiReflection = async () => {
    setLoading(true)
    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type':'application/json', 'x-api-key':'YOUR_API_KEY_HERE', 'anthropic-version':'2023-06-01', 'anthropic-dangerous-direct-browser-access':'true' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 300,
          system: "You are a supportive academic coach. Read this student's journal entry and give a brief (3-4 sentence), warm, encouraging reflection. Point out something positive, acknowledge the struggle, and give one practical suggestion for tomorrow.",
          messages: [{ role:'user', content:`Student: ${profile.name}, studying ${profile.course}\nMood: ${mood}/10 (${MOOD_LABELS[mood]})\nStudy productivity: ${studyRating}/10\n\nEntry: ${text}\n\nWins: ${wins.join(', ')}\nStruggles: ${struggles.join(', ')}\nGrateful for: ${gratitude.join(', ')}` }]
        })
      })
      const d = await res.json()
      const reflection = d.content?.[0]?.text || 'Could not generate reflection. Check your API key.'
      setAiReflection(reflection)
    } catch {
      setAiReflection('Error connecting to AI. Make sure your API key is set in AIChat.jsx or Journal.jsx.')
    }
    setLoading(false)
  }

  const wordCount = text.trim().split(/\s+/).filter(Boolean).length

  // Mood trend (last 14 days)
  const moodTrend = useMemo(() => {
    const last14 = []
    for (let i = 13; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i)
      const ds = d.toDateString()
      const entry = journal.find(e => e.date === ds)
      last14.push({ date: ds, mood: entry?.mood || 0, label: d.getDate() })
    }
    return last14
  }, [journal])

  return (
    <div className="fade-in">
      <PTitle sub="Private daily journal with mood tracking">JOURNAL</PTitle>

      <div style={{ display:'grid', gridTemplateColumns:'280px 1fr', gap:20, minHeight:'60vh' }}>
        {/* Left: Entry List */}
        <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
          <Btn small onClick={newEntry}>+ NEW ENTRY</Btn>

          {/* Mood trend */}
          <Card style={{ padding:12 }}>
            <div style={{ fontSize:'0.6rem', color:'var(--muted)', fontFamily:'Space Mono', marginBottom:8 }}>MOOD TREND (14 DAYS)</div>
            <div style={{ display:'flex', gap:3, alignItems:'flex-end' }}>
              {moodTrend.map((d, i) => (
                <div key={i} title={`${d.date}: ${d.mood}/10`} style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:2 }}>
                  <div style={{ width:12, height:12, borderRadius:'50%', background: d.mood === 0 ? 'var(--dim)' : moodColor(d.mood), opacity: d.mood === 0 ? 0.3 : 1 }} />
                  <span style={{ fontSize:'0.45rem', color:'var(--dim)' }}>{d.label}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* Entry list */}
          <div style={{ flex:1, overflowY:'auto', display:'flex', flexDirection:'column', gap:4 }}>
            {journal.length === 0 && <div style={{ fontSize:'0.8rem', color:'var(--muted)', padding:12 }}>No entries yet. Start writing!</div>}
            {[...journal].reverse().map(e => (
              <div key={e.id} onClick={() => loadEntry(e)} style={{
                padding:'10px 12px', background: selectedId === e.id ? 'rgba(232,93,4,0.08)' : 'var(--card)',
                border: selectedId === e.id ? '1px solid var(--orange)' : '1px solid var(--border)',
                cursor:'pointer', transition:'all 0.15s'
              }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:2 }}>
                  <span style={{ fontSize:'0.7rem', color:'var(--muted)', fontFamily:'Space Mono' }}>{e.date?.split(' ').slice(1,3).join(' ')}</span>
                  <span style={{ fontSize:'0.85rem' }}>{MOOD_EMOJI[e.mood]} <span style={{ fontSize:'0.65rem', color:moodColor(e.mood) }}>{e.mood}</span></span>
                </div>
                <div style={{ fontSize:'0.75rem', color:'var(--text)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                  {(e.text || '').slice(0, 80) || 'Empty entry'}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Editor */}
        <Card hot>
          <div style={{ fontFamily:'Bebas Neue', fontSize:'1.3rem', letterSpacing:2, marginBottom:16, color:'var(--orange)' }}>
            {selectedId ? (journal.find(e => e.id === selectedId)?.date || today()) : today()}
          </div>

          {/* Mood slider */}
          <div style={{ marginBottom:20 }}>
            <div style={{ fontSize:'0.7rem', color:'var(--muted)', fontFamily:'Space Mono', marginBottom:8 }}>MOOD</div>
            <div style={{ display:'flex', alignItems:'center', gap:12 }}>
              <span style={{ fontSize:'2rem' }}>{MOOD_EMOJI[mood]}</span>
              <div style={{ flex:1 }}>
                <input type="range" min={1} max={10} value={mood} onChange={e => setMood(+e.target.value)} style={{ width:'100%', accentColor:'var(--orange)' }} />
                <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.6rem', color:'var(--muted)' }}>
                  <span>Terrible</span><span>Incredible</span>
                </div>
              </div>
              <span style={{ fontFamily:'Bebas Neue', fontSize:'1.5rem', color:moodColor(mood) }}>{mood}</span>
              <span style={{ fontSize:'0.7rem', color:moodColor(mood) }}>{MOOD_LABELS[mood]}</span>
            </div>
          </div>

          {/* Main text */}
          <Textarea label="Write freely about your day..." value={text} onChange={e => setText(e.target.value)} style={{ minHeight:120 }} />
          <div style={{ fontSize:'0.6rem', color:'var(--dim)', textAlign:'right', marginTop:2, fontFamily:'Space Mono' }}>{wordCount} words</div>

          {/* Wins */}
          <div style={{ marginTop:16 }}>
            <div style={{ fontSize:'0.7rem', color:'var(--muted)', fontFamily:'Space Mono', marginBottom:6 }}>TODAY'S WINS 🏆</div>
            <AddRow placeholder="Add a win..." onAdd={w => setWins([...wins, w])} />
            {wins.map((w, i) => (
              <div key={i} style={{ display:'flex', gap:8, alignItems:'center', padding:'4px 0', fontSize:'0.8rem' }}>
                <span style={{ color:'var(--green)' }}>✓</span> {w}
                <span style={{ cursor:'pointer', color:'var(--red)', fontSize:'0.7rem' }} onClick={() => setWins(wins.filter((_, j) => j !== i))}>×</span>
              </div>
            ))}
          </div>

          {/* Struggles */}
          <div style={{ marginTop:12 }}>
            <div style={{ fontSize:'0.7rem', color:'var(--muted)', fontFamily:'Space Mono', marginBottom:6 }}>TODAY'S STRUGGLES 💪</div>
            <AddRow placeholder="Add a struggle..." onAdd={s => setStruggles([...struggles, s])} />
            {struggles.map((s, i) => (
              <div key={i} style={{ display:'flex', gap:8, alignItems:'center', padding:'4px 0', fontSize:'0.8rem' }}>
                <span style={{ color:'var(--orange)' }}>!</span> {s}
                <span style={{ cursor:'pointer', color:'var(--red)', fontSize:'0.7rem' }} onClick={() => setStruggles(struggles.filter((_, j) => j !== i))}>×</span>
              </div>
            ))}
          </div>

          {/* Gratitude */}
          <div style={{ marginTop:12 }}>
            <div style={{ fontSize:'0.7rem', color:'var(--muted)', fontFamily:'Space Mono', marginBottom:6 }}>GRATEFUL FOR... 🙏</div>
            <AddRow placeholder="Add something..." onAdd={g => setGratitude([...gratitude, g])} />
            {gratitude.map((g, i) => (
              <div key={i} style={{ display:'flex', gap:8, alignItems:'center', padding:'4px 0', fontSize:'0.8rem' }}>
                <span style={{ color:'var(--purple)' }}>♡</span> {g}
                <span style={{ cursor:'pointer', color:'var(--red)', fontSize:'0.7rem' }} onClick={() => setGratitude(gratitude.filter((_, j) => j !== i))}>×</span>
              </div>
            ))}
          </div>

          {/* Study rating */}
          <div style={{ marginTop:16 }}>
            <div style={{ fontSize:'0.7rem', color:'var(--muted)', fontFamily:'Space Mono', marginBottom:6 }}>STUDY PRODUCTIVITY</div>
            <div style={{ display:'flex', alignItems:'center', gap:12 }}>
              <input type="range" min={1} max={10} value={studyRating} onChange={e => setStudyRating(+e.target.value)} style={{ flex:1, accentColor:'var(--blue)' }} />
              <span style={{ fontFamily:'Bebas Neue', fontSize:'1.2rem', color:'var(--blue)' }}>{studyRating}/10</span>
            </div>
          </div>

          {/* AI Reflection */}
          <div style={{ marginTop:16 }}>
            <Btn ghost small onClick={getAiReflection} disabled={loading || !text.trim()}>
              {loading ? '...' : '🤖 Get AI Reflection'}
            </Btn>
            {loading && <div style={{ display:'flex', gap:8, alignItems:'center', marginTop:8 }}><Spinner /> <span style={{ fontSize:'0.8rem', color:'var(--muted)' }}>Reflecting...</span></div>}
            {aiReflection && (
              <div style={{ marginTop:12, padding:16, borderLeft:'3px solid var(--purple)', background:'var(--card2)', fontStyle:'italic', fontSize:'0.85rem', lineHeight:1.7, color:'var(--text)' }}>
                {aiReflection}
              </div>
            )}
          </div>

          {/* Save */}
          <div style={{ marginTop:20, display:'flex', gap:8 }}>
            <Btn onClick={save}>SAVE ENTRY</Btn>
          </div>
        </Card>
      </div>
    </div>
  )
}
