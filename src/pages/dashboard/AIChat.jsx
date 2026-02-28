import { useState, useRef, useEffect, useMemo } from 'react'
import { useApp, today } from '../../context/AppContext'
import { PTitle, Card, Btn, Input, Badge, Empty, Modal, Spinner } from '../../components/UI'

const SUGGESTED = [
  'How should I study for my upcoming exam?',
  'Help me create a study plan for this week',
  'I feel burnt out — what should I do?',
  'Explain spaced repetition in simple terms',
  'Give me 5 tips to stay focused while studying',
  'How can I improve my note-taking?',
]

export default function AIChat() {
  const { data, set, rageScore } = useApp()
  const aiChats = data.aiChats || { sessions: [], currentId: null }
  const sessions = aiChats.sessions || []
  const currentId = aiChats.currentId

  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [showRename, setShowRename] = useState(null)
  const [renameText, setRenameText] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const chatEnd = useRef(null)

  const current = sessions.find(s => s.id === currentId)
  const messages = current?.messages || []

  useEffect(() => {
    chatEnd.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const updateSessions = (newSessions, newCurrentId) => {
    set('aiChats', { sessions: newSessions, currentId: newCurrentId !== undefined ? newCurrentId : currentId })
  }

  const newSession = () => {
    const s = { id: Date.now(), name: `Chat ${sessions.length + 1}`, messages: [], date: today() }
    updateSessions([s, ...sessions], s.id)
  }

  const switchSession = (id) => {
    set('aiChats', { ...aiChats, currentId: id })
  }

  const deleteSession = (id) => {
    const newSessions = sessions.filter(s => s.id !== id)
    const newCurrent = currentId === id ? (newSessions[0]?.id || null) : currentId
    updateSessions(newSessions, newCurrent)
  }

  const renameSession = (id) => {
    if (!renameText.trim()) return
    updateSessions(sessions.map(s => s.id === id ? { ...s, name: renameText } : s))
    setShowRename(null); setRenameText('')
  }

  // Build context-aware system prompt
  const buildSystemPrompt = () => {
    const s = data.sessions || []
    const g = data.goals || []
    const recentSessions = s.slice(-5).map(x => `${x.subject}: ${x.duration}min`).join(', ')
    const activeGoals = g.filter(x => x.status === 'active').map(x => `${x.title} (${x.progress}%)`).join(', ')
    const pomodoroCount = data.pomodoro?.sessions || 0
    const streak = data.streaks?.study || 0

    return `You are RAGE AI — a supportive, knowledgeable study assistant inside RAGE OS (a student operating system).
You are encouraging but honest. You give practical, actionable advice.
Keep responses concise (2-4 paragraphs max) unless asked for detail.
Use emoji sparingly for warmth.

STUDENT CONTEXT:
- RAGE Score: ${rageScore}/1000
- Study streak: ${streak} days
- Pomodoro sessions completed: ${pomodoroCount}
- Recent study sessions: ${recentSessions || 'None yet'}
- Active goals: ${activeGoals || 'None set'}
- Today: ${today()}

Use this context to personalize advice. Reference their actual data when relevant.
If they seem stressed or burnt out, be extra supportive.
Always end with a specific, actionable next step.`
  }

  const send = async (text) => {
    const msg = (text || input).trim()
    if (!msg || loading) return

    // Auto-create session if none exists
    let sessionId = currentId
    let updatedSessions = [...sessions]
    if (!sessionId) {
      const s = { id: Date.now(), name: msg.slice(0, 30) + (msg.length > 30 ? '...' : ''), messages: [], date: today() }
      updatedSessions = [s, ...sessions]
      sessionId = s.id
    }

    // Add user message
    const userMsg = { id: Date.now(), role: 'user', content: msg, timestamp: new Date().toISOString() }
    updatedSessions = updatedSessions.map(s => s.id === sessionId ? { ...s, messages: [...s.messages, userMsg] } : s)
    set('aiChats', { sessions: updatedSessions, currentId: sessionId })
    setInput('')
    setLoading(true)

    try {
      const apiKey = localStorage.getItem('ro_claude_key')
      let reply = ''

      if (apiKey) {
        const allMsgs = [...(updatedSessions.find(s => s.id === sessionId)?.messages || [])].map(m => ({
          role: m.role, content: m.content || m.text
        }))

        const res = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': apiKey,
            'anthropic-version': '2023-06-01',
            'anthropic-dangerous-direct-browser-access': 'true'
          },
          body: JSON.stringify({
            model: 'claude-sonnet-4-20250514',
            max_tokens: 1024,
            system: buildSystemPrompt(),
            messages: allMsgs,
          })
        })
        const d = await res.json()
        reply = d.content?.[0]?.text || 'Sorry, I couldn\'t generate a response.'
      } else {
        // Fallback: smart mock responses
        await new Promise(r => setTimeout(r, 1200))
        const lc = msg.toLowerCase()
        if (lc.includes('study plan') || lc.includes('schedule')) {
          reply = `📋 Here's a study plan based on your current goals:\n\n1. **Morning (2hrs)**: Focus on your hardest subject when energy is highest\n2. **Afternoon (1.5hrs)**: Review flashcards and practice problems\n3. **Evening (1hr)**: Light review and journal reflection\n\nYour RAGE Score is ${rageScore} — ${rageScore > 500 ? 'great progress! Keep pushing.' : 'let\'s build that up with consistent sessions.'}\n\n🎯 Next step: Start a Pomodoro session right now for your most important subject.`
        } else if (lc.includes('burnt out') || lc.includes('tired') || lc.includes('stressed')) {
          reply = `💛 It's completely okay to feel this way. Burnout is your body's way of saying you need a reset.\n\n**Try this today:**\n1. Take a full 30-minute break — no screens\n2. Do ONE easy study task (just 15 mins) to maintain momentum\n3. Write in your journal about how you're feeling\n\nYour ${data.streaks?.study || 0}-day streak shows real commitment. One rest day won't break that. Take care of yourself first. 🌱`
        } else if (lc.includes('exam') || lc.includes('test')) {
          reply = `📚 Exam prep strategy:\n\n1. **Review your Exam Countdown** page — prioritize by closest deadline\n2. **Use active recall**: Test yourself with flashcards instead of re-reading\n3. **Spaced repetition**: Review hard topics today, then again in 3 days\n4. **Practice under time pressure** to build exam stamina\n\nCheck your syllabus checklist in the Exams page and tackle unchecked topics first.\n\n⏱️ Next step: Start a 25-min Pomodoro focused on your most difficult exam topic.`
        } else {
          reply = `Great question! Here's my take:\n\nBased on your current study patterns and a RAGE Score of ${rageScore}, I'd suggest focusing on consistency over intensity. Small daily sessions compound into massive results.\n\n**Key tips:**\n1. Use the Pomodoro timer for focused 25-min blocks\n2. Review your flashcards daily using spaced repetition\n3. Track everything in your journal to spot patterns\n\n🎯 Next step: Set one specific goal for today and track it in the Goals page.`
        }
      }

      // Add assistant reply
      const assistantMsg = { id: Date.now() + 1, role: 'assistant', content: reply, timestamp: new Date().toISOString() }
      const final = updatedSessions.map(s => s.id === sessionId ? { ...s, messages: [...s.messages, assistantMsg] } : s)
      set('aiChats', { sessions: final, currentId: sessionId })
    } catch (err) {
      const errMsg = { id: Date.now() + 1, role: 'assistant', content: '⚠️ Something went wrong. Check your API key or try again.', timestamp: new Date().toISOString() }
      const final = updatedSessions.map(s => s.id === sessionId ? { ...s, messages: [...s.messages, errMsg] } : s)
      set('aiChats', { sessions: final, currentId: sessionId })
    }
    setLoading(false)
  }

  const copyMsg = (text) => { try { navigator.clipboard.writeText(text) } catch {} }
  const saveToVault = (text) => {
    const vault = data.vault || []
    set('vault', [{ id: Date.now(), title: `AI Chat — ${today()}`, content: text, category: 'Saved', tags: ['ai'], date: today() }, ...vault])
  }

  return (
    <div className="fade-in" style={{ display:'flex', gap:0, height:'calc(100vh - 140px)' }}>
      {/* Sidebar */}
      {sidebarOpen && (
        <div style={{ width:220, borderRight:'1px solid var(--border)', display:'flex', flexDirection:'column', paddingRight:12 }}>
          <Btn onClick={newSession} style={{ marginBottom:12, width:'100%' }}>+ New Chat</Btn>
          <div style={{ flex:1, overflowY:'auto' }}>
            {sessions.map(s => (
              <div key={s.id} onClick={() => switchSession(s.id)} style={{
                padding:'8px 10px', cursor:'pointer', borderRadius:4, marginBottom:2,
                background: s.id === currentId ? 'rgba(232,93,4,0.1)' : 'transparent',
                border: s.id === currentId ? '1px solid var(--orange)' : '1px solid transparent',
              }}>
                <div style={{ fontSize:'0.8rem', fontWeight: s.id === currentId ? 700 : 400, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{s.name}</div>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                  <span style={{ fontSize:'0.6rem', color:'var(--muted)', fontFamily:'Space Mono' }}>{s.messages.length} msgs</span>
                  <div style={{ display:'flex', gap:4 }}>
                    <span style={{ cursor:'pointer', fontSize:'0.6rem' }} onClick={e => { e.stopPropagation(); setShowRename(s.id); setRenameText(s.name) }}>✏️</span>
                    <span style={{ cursor:'pointer', fontSize:'0.6rem' }} onClick={e => { e.stopPropagation(); deleteSession(s.id) }}>🗑️</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {/* API key */}
          <div style={{ borderTop:'1px solid var(--border)', paddingTop:8, marginTop:8 }}>
            <div style={{ fontSize:'0.55rem', color:'var(--muted)', fontFamily:'Space Mono', marginBottom:4 }}>CLAUDE API KEY</div>
            <input type="password" placeholder="sk-ant-..." value={localStorage.getItem('ro_claude_key') || ''} onChange={e => localStorage.setItem('ro_claude_key', e.target.value)} style={{ width:'100%', padding:'6px 8px', background:'var(--card2)', border:'1px solid var(--border)', color:'var(--text)', fontSize:'0.7rem', outline:'none', fontFamily:'Space Mono' }} />
            <div style={{ fontSize:'0.5rem', color:'var(--muted)', marginTop:2 }}>Optional — enables real AI responses</div>
          </div>
        </div>
      )}

      {/* Chat area */}
      <div style={{ flex:1, display:'flex', flexDirection:'column', paddingLeft: sidebarOpen ? 12 : 0 }}>
        {/* Header */}
        <div style={{ display:'flex', alignItems:'center', gap:8, paddingBottom:8, borderBottom:'1px solid var(--border)', marginBottom:8 }}>
          <span style={{ cursor:'pointer', fontSize:'1rem' }} onClick={() => setSidebarOpen(!sidebarOpen)}>{sidebarOpen ? '◀' : '▶'}</span>
          <div style={{ fontFamily:'Bebas Neue', fontSize:'1.2rem', letterSpacing:2 }}>
            {current ? current.name : 'RAGE AI'}
          </div>
          <div style={{ flex:1 }} />
          <Badge color="var(--orange)">AI Assistant</Badge>
        </div>

        {/* Messages */}
        <div style={{ flex:1, overflowY:'auto', paddingBottom:8 }}>
          {!current || messages.length === 0 ? (
            <div style={{ textAlign:'center', paddingTop:40 }}>
              <div style={{ fontSize:'2rem', marginBottom:8 }}>🤖</div>
              <div style={{ fontFamily:'Bebas Neue', fontSize:'1.6rem', letterSpacing:2, marginBottom:4 }}>RAGE AI</div>
              <div style={{ color:'var(--muted)', fontSize:'0.85rem', marginBottom:24 }}>Your intelligent study assistant. Ask anything.</div>
              <div style={{ display:'flex', gap:8, flexWrap:'wrap', justifyContent:'center', maxWidth:500, margin:'0 auto' }}>
                {SUGGESTED.map(q => (
                  <button key={q} onClick={() => send(q)} style={{
                    padding:'8px 14px', background:'var(--card2)', border:'1px solid var(--border)',
                    color:'var(--text)', fontSize:'0.75rem', cursor:'pointer', fontFamily:'Syne',
                    textAlign:'left', transition:'border-color 0.15s',
                  }} onMouseEnter={e => e.target.style.borderColor = 'var(--orange)'} onMouseLeave={e => e.target.style.borderColor = 'var(--border)'}>
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map(m => (
              <div key={m.id} style={{
                display:'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start',
                marginBottom:12,
              }}>
                <div style={{
                  maxWidth:'75%', padding:'10px 14px', borderRadius:8,
                  background: m.role === 'user' ? 'rgba(232,93,4,0.15)' : 'var(--card2)',
                  border: m.role === 'user' ? '1px solid rgba(232,93,4,0.3)' : '1px solid var(--border)',
                }}>
                  <div style={{ fontSize:'0.85rem', lineHeight:1.7, whiteSpace:'pre-wrap' }}>{m.content}</div>
                  <div style={{ display:'flex', gap:8, marginTop:6, justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
                    <span style={{ fontSize:'0.55rem', color:'var(--muted)', fontFamily:'Space Mono' }}>
                      {new Date(m.timestamp).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' })}
                    </span>
                    {m.role === 'assistant' && (
                      <>
                        <span style={{ cursor:'pointer', fontSize:'0.6rem', color:'var(--muted)' }} onClick={() => copyMsg(m.content)} title="Copy">📋</span>
                        <span style={{ cursor:'pointer', fontSize:'0.6rem', color:'var(--muted)' }} onClick={() => saveToVault(m.content)} title="Save to Vault">💾</span>
                        <span style={{ cursor:'pointer', fontSize:'0.6rem', color:'var(--muted)' }} title="Good">👍</span>
                        <span style={{ cursor:'pointer', fontSize:'0.6rem', color:'var(--muted)' }} title="Bad">👎</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
          {loading && (
            <div style={{ display:'flex', gap:8, alignItems:'center', padding:8 }}>
              <Spinner size={16} /> <span style={{ fontSize:'0.75rem', color:'var(--muted)' }}>RAGE AI is thinking...</span>
            </div>
          )}
          <div ref={chatEnd} />
        </div>

        {/* Input */}
        <div style={{ display:'flex', gap:8, paddingTop:8, borderTop:'1px solid var(--border)' }}>
          <input placeholder="Ask RAGE AI anything..." value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()} style={{
            flex:1, padding:'10px 14px', background:'var(--card2)', border:'1px solid var(--border)',
            color:'var(--text)', fontSize:'0.85rem', outline:'none', fontFamily:'Syne',
          }} />
          <Btn onClick={() => send()} disabled={!input.trim() || loading}>Send</Btn>
        </div>
      </div>

      {/* Rename modal */}
      {showRename && (
        <Modal title="Rename Chat" onClose={() => setShowRename(null)}>
          <Input placeholder="Chat name" value={renameText} onChange={e => setRenameText(e.target.value)} onKeyDown={e => e.key === 'Enter' && renameSession(showRename)} />
          <div style={{ marginTop:12, display:'flex', gap:8, justifyContent:'flex-end' }}>
            <Btn ghost onClick={() => setShowRename(null)}>Cancel</Btn>
            <Btn onClick={() => renameSession(showRename)}>Save</Btn>
          </div>
        </Modal>
      )}
    </div>
  )
}
