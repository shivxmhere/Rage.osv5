import { useState, useMemo, useEffect, useCallback } from 'react'
import { useApp, today } from '../../context/AppContext'
import { PTitle, Card, Btn, Input, Textarea, Tag, Empty, Modal, Badge, Tabs, FileBadge } from '../../components/UI'

const CATS = ['All', 'Notes', 'Links', 'Files', 'Ideas', 'Saved']

export default function Vault() {
  const { data, set } = useApp()
  const vault = data.vault || []
  const [search, setSearch] = useState('')
  const [cat, setCat] = useState('All')
  const [view, setView] = useState('grid') // grid | editor
  const [editId, setEditId] = useState(null)
  const [showAdd, setShowAdd] = useState(false)
  const [quickCapture, setQuickCapture] = useState(false)

  // Form
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [category, setCategory] = useState('Notes')
  const [tags, setTags] = useState('')

  // Quick capture: press 'N' outside inputs
  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'n' && !e.ctrlKey && !e.metaKey && !['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) {
        setQuickCapture(true)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  const quickSave = () => {
    if (!content.trim()) return
    const note = {
      id: Date.now(),
      title: title.trim() || `Quick Note — ${today()}`,
      content,
      category: 'Notes',
      tags: [],
      date: today(),
      updatedAt: new Date().toISOString(),
    }
    set('vault', [note, ...vault])
    setTitle(''); setContent(''); setQuickCapture(false)
  }

  const save = () => {
    if (!title.trim()) return
    const tagArr = tags.split(',').map(t => t.trim()).filter(Boolean)
    if (editId) {
      set('vault', vault.map(v => v.id === editId ? { ...v, title, content, category, tags: tagArr, updatedAt: new Date().toISOString() } : v))
    } else {
      const note = { id: Date.now(), title, content, category, tags: tagArr, date: today(), updatedAt: new Date().toISOString() }
      set('vault', [note, ...vault])
    }
    resetForm()
  }

  const resetForm = () => {
    setTitle(''); setContent(''); setCategory('Notes'); setTags(''); setEditId(null); setShowAdd(false)
  }

  const edit = (item) => {
    setTitle(item.title); setContent(item.content || ''); setCategory(item.category || 'Notes'); setTags((item.tags || []).join(', ')); setEditId(item.id); setShowAdd(true)
  }

  const remove = (id) => set('vault', vault.filter(v => v.id !== id))

  // Filtering
  const filtered = vault.filter(v => {
    if (cat !== 'All' && v.category !== cat) return false
    if (search && !v.title.toLowerCase().includes(search.toLowerCase()) && !(v.content || '').toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  // Backlinks: find all notes that link to a given note via [[title]]
  const getBacklinks = useCallback((noteTitle) => {
    return vault.filter(v => v.content && v.content.includes(`[[${noteTitle}]]`))
  }, [vault])

  // Render content with [[wiki links]]
  const renderLinked = useCallback((text) => {
    if (!text) return null
    const parts = text.split(/(\[\[.*?\]\])/g)
    return parts.map((part, i) => {
      const match = part.match(/^\[\[(.*?)\]\]$/)
      if (match) {
        const linkTitle = match[1]
        const target = vault.find(v => v.title.toLowerCase() === linkTitle.toLowerCase())
        return (
          <span key={i} onClick={() => target && openNote(target.id)} style={{
            color: 'var(--orange)', cursor: target ? 'pointer' : 'default',
            textDecoration: target ? 'underline' : 'line-through',
            opacity: target ? 1 : 0.5,
            fontWeight: 600,
          }}>
            {linkTitle}{!target && ' ⚠'}
          </span>
        )
      }
      return <span key={i}>{part}</span>
    })
  }, [vault])

  const openNote = (id) => {
    const note = vault.find(v => v.id === id)
    if (note) { setView('editor'); setEditId(id) }
  }

  const activeNote = editId && view === 'editor' ? vault.find(v => v.id === editId) : null
  const activeBacklinks = activeNote ? getBacklinks(activeNote.title) : []

  // Stats
  const totalNotes = vault.length
  const totalLinked = vault.filter(v => v.content && v.content.includes('[[')).length

  return (
    <div className="fade-in">
      <PTitle sub="Knowledge base with wiki-style note linking">VAULT</PTitle>

      {/* Stats bar */}
      <div style={{ display:'flex', gap:16, marginBottom:16, fontSize:'0.75rem', fontFamily:'Space Mono', color:'var(--muted)' }}>
        <span>{totalNotes} notes</span>
        <span>{totalLinked} linked</span>
        <span>{CATS.slice(1).map(c => `${vault.filter(v=>v.category===c).length} ${c.toLowerCase()}`).join(' · ')}</span>
      </div>

      {/* Toolbar */}
      <div style={{ display:'flex', gap:8, marginBottom:16, flexWrap:'wrap', alignItems:'center' }}>
        <Input placeholder="Search vault..." value={search} onChange={e => setSearch(e.target.value)} style={{ flex:1, minWidth:200, fontSize:'0.85rem', padding:'8px 12px' }} />
        <div style={{ display:'flex', gap:4 }}>
          {CATS.map(c => (
            <button key={c} onClick={() => setCat(c)} style={{
              padding:'5px 10px', fontSize:'0.7rem', cursor:'pointer', fontFamily:'Syne',
              background: cat === c ? 'rgba(232,93,4,0.1)' : 'transparent',
              border: cat === c ? '1px solid var(--orange)' : '1px solid var(--border)',
              color: cat === c ? 'var(--orange)' : 'var(--muted)', transition:'all 0.15s'
            }}>{c}</button>
          ))}
        </div>
        <Btn small onClick={() => setShowAdd(true)}>+ Note</Btn>
        <Btn small ghost onClick={() => setView(view === 'grid' ? 'editor' : 'grid')}>{view === 'grid' ? '📝 Editor' : '📋 Grid'}</Btn>
      </div>

      {/* Quick Capture Hint */}
      <div style={{ fontSize:'0.6rem', color:'var(--muted)', fontFamily:'Space Mono', marginBottom:12 }}>
        Press <span style={{ background:'var(--card2)', padding:'2px 6px', borderRadius:2 }}>N</span> for quick capture · Use <span style={{ color:'var(--orange)' }}>[[Note Title]]</span> to link notes
      </div>

      {/* Grid View */}
      {view === 'grid' && (
        filtered.length === 0 ? <Empty icon="🗄️" title="Vault is empty" sub="Create your first note!" /> : (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(260px,1fr))', gap:12 }}>
            {filtered.map(v => {
              const backlinks = getBacklinks(v.title)
              return (
                <Card key={v.id} style={{ cursor:'pointer' }} onClick={() => { setEditId(v.id); setView('editor') }}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:4 }}>
                    <div style={{ fontWeight:700, fontSize:'0.9rem' }}>{v.title}</div>
                    <Badge color={v.category === 'Notes' ? 'var(--blue)' : v.category === 'Ideas' ? 'var(--purple)' : v.category === 'Links' ? 'var(--green)' : 'var(--muted)'}>{v.category}</Badge>
                  </div>
                  <div style={{ fontSize:'0.75rem', color:'var(--muted)', lineHeight:1.5, marginBottom:8, maxHeight:60, overflow:'hidden' }}>
                    {(v.content || '').slice(0, 120)}{(v.content || '').length > 120 ? '...' : ''}
                  </div>
                  <div style={{ display:'flex', gap:4, flexWrap:'wrap', marginBottom:6 }}>
                    {(v.tags || []).map(t => <Tag key={t}>{t}</Tag>)}
                  </div>
                  <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.6rem', color:'var(--muted)', fontFamily:'Space Mono' }}>
                    <span>{v.date}</span>
                    {backlinks.length > 0 && <span style={{ color:'var(--orange)' }}>🔗 {backlinks.length} backlink{backlinks.length > 1 ? 's' : ''}</span>}
                  </div>
                </Card>
              )
            })}
          </div>
        )
      )}

      {/* Editor View */}
      {view === 'editor' && (
        activeNote ? (
          <div style={{ display:'grid', gridTemplateColumns:'1fr 260px', gap:16 }}>
            <Card>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:12 }}>
                <div style={{ fontFamily:'Bebas Neue', fontSize:'1.4rem', letterSpacing:2 }}>{activeNote.title}</div>
                <div style={{ display:'flex', gap:6 }}>
                  <Btn small ghost onClick={() => edit(activeNote)}>✏️ Edit</Btn>
                  <Btn small ghost onClick={() => { remove(activeNote.id); setView('grid'); setEditId(null) }}>🗑️</Btn>
                  <Btn small ghost onClick={() => { setView('grid'); setEditId(null) }}>← Back</Btn>
                </div>
              </div>
              <div style={{ display:'flex', gap:6, marginBottom:12 }}>
                <Badge color="var(--blue)">{activeNote.category}</Badge>
                {(activeNote.tags || []).map(t => <Tag key={t}>{t}</Tag>)}
              </div>
              <div style={{ fontSize:'0.9rem', lineHeight:1.8, whiteSpace:'pre-wrap' }}>
                {renderLinked(activeNote.content)}
              </div>
              <div style={{ marginTop:16, fontSize:'0.6rem', color:'var(--muted)', fontFamily:'Space Mono' }}>
                Created {activeNote.date} · Updated {activeNote.updatedAt ? new Date(activeNote.updatedAt).toLocaleDateString() : activeNote.date}
              </div>
            </Card>

            {/* Sidebar: Backlinks */}
            <div>
              <Card>
                <div style={{ fontSize:'0.65rem', color:'var(--muted)', fontFamily:'Space Mono', marginBottom:8, letterSpacing:1 }}>BACKLINKS ({activeBacklinks.length})</div>
                {activeBacklinks.length === 0 ? (
                  <div style={{ fontSize:'0.75rem', color:'var(--muted)' }}>No notes link to this one</div>
                ) : (
                  activeBacklinks.map(bl => (
                    <div key={bl.id} onClick={() => setEditId(bl.id)} style={{ padding:'8px 0', borderBottom:'1px solid var(--border)', cursor:'pointer' }}>
                      <div style={{ fontWeight:600, fontSize:'0.8rem', color:'var(--orange)' }}>{bl.title}</div>
                      <div style={{ fontSize:'0.65rem', color:'var(--muted)', marginTop:2 }}>{(bl.content || '').slice(0, 80)}...</div>
                    </div>
                  ))
                )}
              </Card>
              <Card style={{ marginTop:8 }}>
                <div style={{ fontSize:'0.65rem', color:'var(--muted)', fontFamily:'Space Mono', marginBottom:8, letterSpacing:1 }}>LINK TO THIS NOTE</div>
                <div style={{ fontSize:'0.75rem', fontFamily:'Space Mono', padding:'6px 10px', background:'var(--card2)', borderRadius:4, cursor:'pointer', userSelect:'all' }}>
                  [[{activeNote.title}]]
                </div>
              </Card>
            </div>
          </div>
        ) : (
          <div style={{ textAlign:'center', padding:40, color:'var(--muted)' }}>
            <div style={{ fontSize:'1.2rem', marginBottom:8 }}>Select a note from the grid</div>
            <Btn small onClick={() => setView('grid')}>← Back to Grid</Btn>
          </div>
        )
      )}

      {/* Add/Edit Modal */}
      {showAdd && (
        <Modal title={editId ? 'Edit Note' : 'New Note'} onClose={resetForm}>
          <Input placeholder="Note title" value={title} onChange={e => setTitle(e.target.value)} />
          <div style={{ marginTop:8 }}>
            <select value={category} onChange={e => setCategory(e.target.value)} style={{ width:'100%', padding:'8px 12px', background:'var(--card2)', border:'1px solid var(--border)', color:'var(--text)', fontFamily:'Syne', fontSize:'0.85rem' }}>
              {CATS.slice(1).map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <Textarea placeholder="Content... Use [[Note Title]] to link to other notes" value={content} onChange={e => setContent(e.target.value)} style={{ marginTop:8, minHeight:180 }} />
          <Input placeholder="Tags (comma-separated)" value={tags} onChange={e => setTags(e.target.value)} style={{ marginTop:8 }} />
          <div style={{ marginTop:16, display:'flex', gap:8, justifyContent:'flex-end' }}>
            <Btn ghost onClick={resetForm}>Cancel</Btn>
            <Btn onClick={save}>{editId ? 'Update' : 'Save'}</Btn>
          </div>
        </Modal>
      )}

      {/* Quick Capture Modal */}
      {quickCapture && (
        <Modal title="⚡ Quick Capture" onClose={() => setQuickCapture(false)}>
          <Input placeholder="Title (optional)" value={title} onChange={e => setTitle(e.target.value)} />
          <Textarea placeholder="Start typing... (Ctrl+Enter to save)" value={content} onChange={e => setContent(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) quickSave() }} style={{ marginTop:8, minHeight:120 }} autoFocus />
          <div style={{ marginTop:12, display:'flex', gap:8, justifyContent:'space-between', alignItems:'center' }}>
            <span style={{ fontSize:'0.6rem', color:'var(--muted)', fontFamily:'Space Mono' }}>Ctrl+Enter to save</span>
            <div style={{ display:'flex', gap:8 }}>
              <Btn ghost onClick={() => { setQuickCapture(false); setTitle(''); setContent('') }}>Cancel</Btn>
              <Btn onClick={quickSave}>Save</Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
