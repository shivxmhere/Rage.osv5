import { useState, useMemo } from 'react'
import { useApp } from '../../context/AppContext'
import { PTitle, Card, Btn, Input, Textarea, Modal, Empty, Tag, Bar, Badge } from '../../components/UI'

const COLORS = ['#E85D04','#22c55e','#38bdf8','#a78bfa','#fbbf24','#ef4444']

export default function Flashcards() {
  const { data, set } = useApp()
  const decks = data.flashcards || []
  const subjects = data.profile?.subjects || []

  const [view, setView] = useState('list') // list | manage | quiz
  const [selectedDeck, setSelectedDeck] = useState(null)
  const [showNewDeck, setShowNewDeck] = useState(false)
  const [showNewCard, setShowNewCard] = useState(false)
  const [deckForm, setDeckForm] = useState({ name:'', subject:'', color:COLORS[0] })
  const [cardForm, setCardForm] = useState({ front:'', back:'' })

  // Quiz state
  const [quizCards, setQuizCards] = useState([])
  const [quizIdx, setQuizIdx] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [quizDone, setQuizDone] = useState(false)
  const [quizResults, setQuizResults] = useState({ easy:0, medium:0, hard:0 })

  const deck = decks.find(d => d.id === selectedDeck)

  const saveDeck = (updated) => {
    set('flashcards', decks.map(d => d.id === updated.id ? updated : d))
  }

  const createDeck = () => {
    if (!deckForm.name.trim()) return
    const newDeck = { id: Date.now(), name: deckForm.name, subject: deckForm.subject, color: deckForm.color, cards: [], createdAt: new Date().toISOString() }
    set('flashcards', [...decks, newDeck])
    setDeckForm({ name:'', subject:'', color:COLORS[0] })
    setShowNewDeck(false)
  }

  const addCard = () => {
    if (!cardForm.front.trim() || !cardForm.back.trim() || !deck) return
    const card = { id: Date.now(), front: cardForm.front, back: cardForm.back, difficulty: 0, lastReviewed: null, nextReview: null, streak: 0 }
    const updated = { ...deck, cards: [...deck.cards, card] }
    saveDeck(updated)
    setCardForm({ front:'', back:'' })
    setShowNewCard(false)
  }

  const deleteCard = (cardId) => {
    if (!deck) return
    const updated = { ...deck, cards: deck.cards.filter(c => c.id !== cardId) }
    saveDeck(updated)
  }

  const deleteDeck = (deckId) => {
    set('flashcards', decks.filter(d => d.id !== deckId))
    setView('list')
    setSelectedDeck(null)
  }

  const startQuiz = () => {
    if (!deck || deck.cards.length === 0) return
    const shuffled = [...deck.cards].sort(() => Math.random() - 0.5)
    setQuizCards(shuffled)
    setQuizIdx(0)
    setFlipped(false)
    setQuizDone(false)
    setQuizResults({ easy:0, medium:0, hard:0 })
    setView('quiz')
  }

  const rateCard = (rating) => {
    const card = quizCards[quizIdx]
    const now = new Date()
    let nextReview, newDiff
    if (rating === 'hard') {
      nextReview = new Date(now.getTime() + 24 * 3600 * 1000).toISOString()
      newDiff = Math.max(1, (card.difficulty || 0) - 1)
      setQuizResults(p => ({ ...p, hard: p.hard + 1 }))
    } else if (rating === 'medium') {
      nextReview = new Date(now.getTime() + 3 * 24 * 3600 * 1000).toISOString()
      newDiff = card.difficulty || 1
      setQuizResults(p => ({ ...p, medium: p.medium + 1 }))
    } else {
      nextReview = new Date(now.getTime() + 7 * 24 * 3600 * 1000).toISOString()
      newDiff = Math.min(3, (card.difficulty || 0) + 1)
      setQuizResults(p => ({ ...p, easy: p.easy + 1 }))
    }

    const updatedCards = deck.cards.map(c =>
      c.id === card.id ? { ...c, difficulty: newDiff, lastReviewed: now.toISOString(), nextReview, streak: rating === 'easy' ? (c.streak || 0) + 1 : 0 } : c
    )
    saveDeck({ ...deck, cards: updatedCards })

    if (quizIdx + 1 >= quizCards.length) {
      setQuizDone(true)
    } else {
      setQuizIdx(quizIdx + 1)
      setFlipped(false)
    }
  }

  // DECK LIST VIEW
  if (view === 'list') {
    return (
      <div className="fade-in">
        <PTitle sub="Create decks, study with spaced repetition" right={<Btn small onClick={() => setShowNewDeck(true)}>+ NEW DECK</Btn>}>FLASHCARDS</PTitle>
        {decks.length === 0 ? <Empty icon="🃏" title="No decks yet" sub="Create your first flashcard deck" /> : (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(250px, 1fr))', gap:16 }}>
            {decks.map(d => {
              const mastery = d.cards.length > 0 ? Math.round(d.cards.filter(c => c.difficulty >= 2).length / d.cards.length * 100) : 0
              return (
                <div key={d.id} onClick={() => { setSelectedDeck(d.id); setView('manage') }} style={{
                  background:'var(--card)', border:'1px solid var(--border)', borderLeft:`4px solid ${d.color}`,
                  padding:20, cursor:'pointer', transition:'border 0.2s'
                }} onMouseEnter={e => e.currentTarget.style.borderColor=d.color} onMouseLeave={e => e.currentTarget.style.borderColor='var(--border)'}>
                  <div style={{ fontFamily:'Bebas Neue', fontSize:'1.3rem', letterSpacing:2, marginBottom:4 }}>{d.name}</div>
                  {d.subject && <Tag color={d.color}>{d.subject}</Tag>}
                  <div style={{ display:'flex', justifyContent:'space-between', marginTop:12, fontSize:'0.75rem', color:'var(--muted)' }}>
                    <span>{d.cards.length} cards</span>
                    <span>{mastery}% mastered</span>
                  </div>
                  <Bar pct={mastery} color={d.color} height={3} />
                </div>
              )
            })}
          </div>
        )}
        <Modal open={showNewDeck} onClose={() => setShowNewDeck(false)} title="New Deck">
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            <Input label="Deck Name" value={deckForm.name} onChange={e => setDeckForm({ ...deckForm, name:e.target.value })} placeholder="e.g. Organic Chemistry" />
            <Input label="Subject (optional)" value={deckForm.subject} onChange={e => setDeckForm({ ...deckForm, subject:e.target.value })} placeholder="e.g. Chemistry" />
            <div>
              <div style={{ fontSize:'0.7rem', color:'var(--muted)', fontFamily:'Space Mono', marginBottom:6 }}>COLOR</div>
              <div style={{ display:'flex', gap:8 }}>
                {COLORS.map(c => (
                  <div key={c} onClick={() => setDeckForm({ ...deckForm, color:c })} style={{
                    width:28, height:28, background:c, cursor:'pointer',
                    outline: deckForm.color === c ? '2px solid var(--text)' : 'none', outlineOffset:2
                  }} />
                ))}
              </div>
            </div>
            <Btn onClick={createDeck}>CREATE DECK</Btn>
          </div>
        </Modal>
      </div>
    )
  }

  // CARD MANAGER VIEW
  if (view === 'manage' && deck) {
    const dueCards = deck.cards.filter(c => !c.nextReview || new Date(c.nextReview) <= new Date()).length
    const mastered = deck.cards.filter(c => c.difficulty >= 2).length
    return (
      <div className="fade-in">
        <PTitle sub={`${deck.cards.length} cards · ${mastered} mastered · ${dueCards} due`} right={
          <div style={{ display:'flex', gap:8 }}>
            <Btn ghost small onClick={() => { setView('list'); setSelectedDeck(null) }}>← BACK</Btn>
            <Btn small onClick={() => setShowNewCard(true)}>+ ADD CARD</Btn>
            <Btn small onClick={startQuiz} disabled={deck.cards.length === 0}>START QUIZ →</Btn>
            <Btn small danger onClick={() => deleteDeck(deck.id)}>DELETE</Btn>
          </div>
        }>
          <span style={{ color:deck.color }}>🃏</span> {deck.name}
        </PTitle>

        {deck.cards.length === 0 ? <Empty icon="🃏" title="No cards" sub="Add cards to start studying" /> : (
          <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
            {deck.cards.map(c => (
              <Card key={c.id}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
                  <div style={{ flex:1 }}>
                    <div style={{ fontWeight:700, fontSize:'0.9rem', marginBottom:4 }}>{c.front}</div>
                    <div style={{ fontSize:'0.8rem', color:'var(--muted)' }}>{c.back}</div>
                  </div>
                  <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                    <Badge color={c.difficulty >= 2 ? 'var(--green)' : c.difficulty === 1 ? 'var(--orange)' : 'var(--muted)'}>
                      {c.difficulty >= 2 ? 'Mastered' : c.difficulty === 1 ? 'Learning' : 'New'}
                    </Badge>
                    <span style={{ cursor:'pointer', color:'var(--red)', fontSize:'0.8rem' }} onClick={() => deleteCard(c.id)}>×</span>
                  </div>
                </div>
                {c.lastReviewed && <div style={{ fontSize:'0.6rem', color:'var(--dim)', marginTop:4, fontFamily:'Space Mono' }}>Last reviewed: {new Date(c.lastReviewed).toLocaleDateString()}</div>}
              </Card>
            ))}
          </div>
        )}

        <Modal open={showNewCard} onClose={() => setShowNewCard(false)} title="Add Card">
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            <Textarea label="Front (Question/Term)" value={cardForm.front} onChange={e => setCardForm({ ...cardForm, front:e.target.value })} placeholder="What is the question?" />
            <Textarea label="Back (Answer/Definition)" value={cardForm.back} onChange={e => setCardForm({ ...cardForm, back:e.target.value })} placeholder="What is the answer?" />
            <Btn onClick={addCard}>ADD CARD</Btn>
          </div>
        </Modal>
      </div>
    )
  }

  // QUIZ VIEW
  if (view === 'quiz' && quizCards.length > 0) {
    if (quizDone) {
      const total = quizResults.easy + quizResults.medium + quizResults.hard
      return (
        <div className="fade-in" style={{ maxWidth:500, margin:'0 auto', textAlign:'center', padding:'40px 0' }}>
          <div style={{ fontSize:'3rem', marginBottom:16 }}>🎉</div>
          <h2 style={{ fontFamily:'Bebas Neue', fontSize:'2rem', letterSpacing:3 }}>QUIZ <span style={{ color:'var(--orange)' }}>COMPLETE</span></h2>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:12, margin:'24px 0' }}>
            <div style={{ background:'var(--card)', padding:16, border:'1px solid var(--border)' }}>
              <div style={{ fontSize:'0.65rem', color:'var(--green)', fontFamily:'Space Mono' }}>EASY</div>
              <div style={{ fontFamily:'Bebas Neue', fontSize:'1.8rem', color:'var(--green)' }}>{quizResults.easy}</div>
            </div>
            <div style={{ background:'var(--card)', padding:16, border:'1px solid var(--border)' }}>
              <div style={{ fontSize:'0.65rem', color:'var(--orange)', fontFamily:'Space Mono' }}>MEDIUM</div>
              <div style={{ fontFamily:'Bebas Neue', fontSize:'1.8rem', color:'var(--orange)' }}>{quizResults.medium}</div>
            </div>
            <div style={{ background:'var(--card)', padding:16, border:'1px solid var(--border)' }}>
              <div style={{ fontSize:'0.65rem', color:'var(--red)', fontFamily:'Space Mono' }}>HARD</div>
              <div style={{ fontFamily:'Bebas Neue', fontSize:'1.8rem', color:'var(--red)' }}>{quizResults.hard}</div>
            </div>
          </div>
          <div style={{ fontSize:'0.85rem', color:'var(--muted)', marginBottom:24 }}>Reviewed {total} cards</div>
          <div style={{ display:'flex', gap:8, justifyContent:'center' }}>
            <Btn onClick={() => { setView('manage') }}>BACK TO DECK</Btn>
            <Btn ghost onClick={startQuiz}>QUIZ AGAIN</Btn>
          </div>
        </div>
      )
    }

    const card = quizCards[quizIdx]
    const progress = ((quizIdx) / quizCards.length) * 100

    return (
      <div className="fade-in" style={{ maxWidth:500, margin:'0 auto' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
          <Btn ghost small onClick={() => setView('manage')}>← EXIT</Btn>
          <span style={{ fontSize:'0.75rem', color:'var(--muted)', fontFamily:'Space Mono' }}>{quizIdx + 1} / {quizCards.length}</span>
        </div>
        <Bar pct={progress} height={4} />

        {/* Flip card */}
        <div style={{ perspective:1000, marginTop:24, marginBottom:24 }}>
          <div style={{
            width:'100%', minHeight:280, position:'relative',
            transformStyle:'preserve-3d', transition:'transform 0.5s',
            transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)', cursor:'pointer'
          }} onClick={() => !flipped && setFlipped(true)}>
            {/* Front */}
            <div style={{
              position:'absolute', inset:0, backfaceVisibility:'hidden',
              background:'var(--card)', border:'1px solid var(--border-hot)', padding:40,
              display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center'
            }}>
              <div style={{ fontSize:'0.65rem', color:'var(--muted)', fontFamily:'Space Mono', marginBottom:16, letterSpacing:2 }}>QUESTION</div>
              <div style={{ fontSize:'1.2rem', fontWeight:700, textAlign:'center', lineHeight:1.6 }}>{card.front}</div>
              {!flipped && <div style={{ fontSize:'0.7rem', color:'var(--dim)', marginTop:20 }}>Tap to reveal answer</div>}
            </div>
            {/* Back */}
            <div style={{
              position:'absolute', inset:0, backfaceVisibility:'hidden',
              transform:'rotateY(180deg)',
              background:'var(--card)', border:'1px solid var(--green)', padding:40,
              display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center'
            }}>
              <div style={{ fontSize:'0.65rem', color:'var(--green)', fontFamily:'Space Mono', marginBottom:16, letterSpacing:2 }}>ANSWER</div>
              <div style={{ fontSize:'1.1rem', textAlign:'center', lineHeight:1.6 }}>{card.back}</div>
            </div>
          </div>
        </div>

        {/* Rating buttons */}
        {flipped && (
          <div style={{ display:'flex', gap:8 }} className="fade-in">
            <Btn style={{ flex:1, background:'var(--red)' }} onClick={() => rateCard('hard')}>😤 Hard</Btn>
            <Btn style={{ flex:1, background:'var(--orange)' }} onClick={() => rateCard('medium')}>🤔 Medium</Btn>
            <Btn style={{ flex:1, background:'var(--green)' }} onClick={() => rateCard('easy')}>😊 Easy</Btn>
          </div>
        )}
      </div>
    )
  }

  return <Empty icon="🃏" title="No deck selected" sub="Go back to deck list" />
}
