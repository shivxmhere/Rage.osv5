import { useState, useMemo } from 'react'
import { useApp, today } from '../../context/AppContext'
import { PTitle, Card, Btn, Textarea, Input, AddRow, Ava, Tag, Empty, Tabs, Badge } from '../../components/UI'

const POST_TYPES = [
  { id:'log', icon:'📖', label:'Study Log', color:'var(--blue)' },
  { id:'win', icon:'🏆', label:'Win', color:'var(--green)' },
  { id:'question', icon:'❓', label:'Question', color:'var(--purple)' },
  { id:'tip', icon:'💡', label:'Tip', color:'var(--yellow)' },
  { id:'motivation', icon:'🔥', label:'Motivation', color:'var(--orange)' },
]

const FILTER_TABS = [
  { id:'all', label:'All' },
  { id:'log', label:'Study Logs' },
  { id:'win', label:'Wins' },
  { id:'question', label:'Questions' },
  { id:'tip', label:'Tips' },
]

export default function Feed() {
  const { data, set, user } = useApp()
  const feed = data.feed || []
  const connections = data.connections || []

  const [text, setText] = useState('')
  const [subject, setSubject] = useState('')
  const [postType, setPostType] = useState('log')
  const [hasPoll, setHasPoll] = useState(false)
  const [pollOptions, setPollOptions] = useState(['', ''])
  const [filter, setFilter] = useState('all')
  const [searchUser, setSearchUser] = useState('')

  const post = () => {
    if (!text.trim()) return
    const newPost = {
      id: Date.now(),
      author: user?.username || 'anon',
      authorName: user?.name || 'Anonymous',
      text,
      subject,
      type: postType,
      respects: 0,
      comments: [],
      date: today(),
      createdAt: new Date().toISOString(),
      poll: hasPoll ? { options: pollOptions.filter(o => o.trim()).map(o => ({ text:o, votes:0 })), voted: false } : null,
      files: []
    }
    set('feed', [newPost, ...feed])
    setText(''); setSubject(''); setHasPoll(false); setPollOptions(['', ''])
  }

  const respect = (id) => set('feed', feed.map(p => p.id === id ? { ...p, respects:(p.respects||0)+1 } : p))

  const addComment = (id, text) => {
    if (!text.trim()) return
    set('feed', feed.map(p => p.id === id ? {
      ...p, comments: [...(p.comments||[]), { id:Date.now(), author:user?.username, authorName:user?.name, text, date:today() }]
    } : p))
  }

  const votePoll = (postId, optIdx) => {
    set('feed', feed.map(p => {
      if (p.id !== postId || !p.poll || p.poll.voted) return p
      const opts = p.poll.options.map((o, i) => i === optIdx ? { ...o, votes: o.votes + 1 } : o)
      return { ...p, poll: { ...p.poll, options: opts, voted: true } }
    }))
  }

  const toggleFollow = (username) => {
    if (connections.includes(username)) {
      set('connections', connections.filter(c => c !== username))
    } else {
      set('connections', [...connections, username])
    }
  }

  const filtered = filter === 'all' ? feed : feed.filter(p => p.type === filter)

  // Trending topics
  const trending = useMemo(() => {
    const counts = {}
    feed.forEach(p => {
      if (p.subject) counts[p.subject] = (counts[p.subject] || 0) + 1
    })
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 6)
  }, [feed])

  // Unique authors for search
  const authors = useMemo(() => {
    const unique = {}
    feed.forEach(p => { if (p.author && p.author !== user?.username) unique[p.author] = p.authorName })
    return Object.entries(unique)
  }, [feed, user])

  const filteredAuthors = searchUser ? authors.filter(([u, n]) => u.includes(searchUser.toLowerCase()) || n.toLowerCase().includes(searchUser.toLowerCase())) : []

  const typeInfo = (type) => POST_TYPES.find(t => t.id === type) || POST_TYPES[0]

  return (
    <div className="fade-in">
      <PTitle sub="Academic social feed with posts, polls, and filters">FEED</PTitle>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 280px', gap:20 }}>
        {/* Main feed */}
        <div>
          {/* Compose */}
          <Card hot style={{ marginBottom:16 }}>
            <div style={{ display:'flex', gap:8, marginBottom:12, flexWrap:'wrap' }}>
              {POST_TYPES.map(t => (
                <button key={t.id} onClick={() => setPostType(t.id)} style={{
                  padding:'5px 12px', fontSize:'0.7rem', cursor:'pointer', fontFamily:'Syne',
                  background: postType === t.id ? 'rgba(232,93,4,0.1)' : 'transparent',
                  border: postType === t.id ? `1px solid ${t.color}` : '1px solid var(--border)',
                  color: postType === t.id ? t.color : 'var(--muted)', transition:'all 0.15s'
                }}>
                  {t.icon} {t.label}
                </button>
              ))}
            </div>
            <Textarea placeholder={`Share a ${typeInfo(postType).label.toLowerCase()}...`} value={text} onChange={e => setText(e.target.value)} />
            <div style={{ display:'flex', gap:8, marginTop:8, alignItems:'center', flexWrap:'wrap' }}>
              <Input placeholder="Subject tag" value={subject} onChange={e => setSubject(e.target.value)} style={{ width:150, padding:'6px 10px', fontSize:'0.8rem' }} />
              <label style={{ display:'flex', alignItems:'center', gap:4, fontSize:'0.75rem', color:'var(--muted)', cursor:'pointer' }}>
                <input type="checkbox" checked={hasPoll} onChange={e => setHasPoll(e.target.checked)} /> Add Poll
              </label>
              <div style={{ flex:1 }} />
              <Btn small onClick={post} disabled={!text.trim()}>POST</Btn>
            </div>
            {hasPoll && (
              <div style={{ marginTop:12, display:'flex', flexDirection:'column', gap:6 }}>
                <div style={{ fontSize:'0.65rem', color:'var(--muted)', fontFamily:'Space Mono' }}>POLL OPTIONS (2-4)</div>
                {pollOptions.map((o, i) => (
                  <div key={i} style={{ display:'flex', gap:6 }}>
                    <input placeholder={`Option ${i+1}`} value={o} onChange={e => { const n = [...pollOptions]; n[i]=e.target.value; setPollOptions(n) }} style={{ flex:1, padding:'6px 10px', background:'var(--card2)', border:'1px solid var(--border)', color:'var(--text)', fontSize:'0.8rem', outline:'none', fontFamily:'Syne' }} />
                    {pollOptions.length > 2 && <span style={{ cursor:'pointer', color:'var(--red)', padding:'6px' }} onClick={() => setPollOptions(pollOptions.filter((_,j)=>j!==i))}>×</span>}
                  </div>
                ))}
                {pollOptions.length < 4 && <Btn ghost small onClick={() => setPollOptions([...pollOptions, ''])}>+ Option</Btn>}
              </div>
            )}
          </Card>

          {/* Filters */}
          <Tabs tabs={FILTER_TABS} active={filter} onChange={setFilter} />

          {/* Posts */}
          {filtered.length === 0 ? <Empty icon="🔥" title="No posts yet" sub="Be the first to post!" /> : (
            filtered.map(p => <PostCard key={p.id} post={p} respect={respect} addComment={addComment} votePoll={votePoll} typeInfo={typeInfo} />)
          )}
        </div>

        {/* Sidebar */}
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          {/* Search users */}
          <Card>
            <div style={{ fontSize:'0.65rem', color:'var(--muted)', fontFamily:'Space Mono', marginBottom:8, letterSpacing:1 }}>FIND USERS</div>
            <Input placeholder="Search by username..." value={searchUser} onChange={e => setSearchUser(e.target.value)} style={{ fontSize:'0.8rem', padding:'6px 10px' }} />
            {filteredAuthors.map(([u, n]) => (
              <div key={u} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'8px 0', borderBottom:'1px solid var(--border)' }}>
                <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                  <Ava name={n} size={24} />
                  <div>
                    <div style={{ fontSize:'0.8rem', fontWeight:600 }}>{n}</div>
                    <div style={{ fontSize:'0.6rem', color:'var(--muted)', fontFamily:'Space Mono' }}>@{u}</div>
                  </div>
                </div>
                <Btn small ghost={connections.includes(u)} onClick={() => toggleFollow(u)}>{connections.includes(u) ? 'Unfollow' : 'Follow'}</Btn>
              </div>
            ))}
          </Card>

          {/* Following */}
          <Card>
            <div style={{ fontSize:'0.65rem', color:'var(--muted)', fontFamily:'Space Mono', marginBottom:8, letterSpacing:1 }}>FOLLOWING ({connections.length})</div>
            {connections.length === 0 ? <div style={{ fontSize:'0.75rem', color:'var(--muted)' }}>Not following anyone</div> : (
              connections.map(c => (
                <div key={c} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'4px 0', fontSize:'0.8rem' }}>
                  <span>@{c}</span>
                  <span style={{ cursor:'pointer', color:'var(--red)', fontSize:'0.7rem' }} onClick={() => toggleFollow(c)}>×</span>
                </div>
              ))
            )}
          </Card>

          {/* Trending */}
          {trending.length > 0 && (
            <Card>
              <div style={{ fontSize:'0.65rem', color:'var(--muted)', fontFamily:'Space Mono', marginBottom:8, letterSpacing:1 }}>TRENDING TOPICS</div>
              {trending.map(([topic, count]) => (
                <div key={topic} style={{ display:'flex', justifyContent:'space-between', padding:'4px 0', fontSize:'0.8rem' }}>
                  <Tag>{topic}</Tag>
                  <span style={{ fontSize:'0.65rem', color:'var(--muted)', fontFamily:'Space Mono' }}>{count}</span>
                </div>
              ))}
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

function PostCard({ post, respect, addComment, votePoll, typeInfo }) {
  const [showComments, setShowComments] = useState(false)
  const [commentText, setCommentText] = useState('')
  const t = typeInfo(post.type)

  const submitComment = () => {
    addComment(post.id, commentText)
    setCommentText('')
  }

  const totalVotes = post.poll ? post.poll.options.reduce((a, o) => a + o.votes, 0) : 0

  return (
    <Card style={{ marginBottom:12, borderLeft:`3px solid ${t.color}` }}>
      <div style={{ display:'flex', gap:10, alignItems:'flex-start' }}>
        <Ava name={post.authorName || 'A'} size={32} />
        <div style={{ flex:1 }}>
          <div style={{ display:'flex', gap:8, alignItems:'center', marginBottom:2 }}>
            <span style={{ fontWeight:700, fontSize:'0.85rem' }}>{post.authorName}</span>
            <span style={{ fontSize:'0.65rem', color:'var(--muted)', fontFamily:'Space Mono' }}>@{post.author}</span>
            <Badge color={t.color}>{t.icon} {t.label}</Badge>
          </div>
          <div style={{ fontSize:'0.7rem', color:'var(--muted)', fontFamily:'Space Mono', marginBottom:6 }}>{post.date}</div>
          <div style={{ fontSize:'0.9rem', lineHeight:1.6, marginBottom:8 }}>{post.text}</div>
          {post.subject && <Tag style={{ marginBottom:8 }}>{post.subject}</Tag>}

          {/* Poll */}
          {post.poll && (
            <div style={{ marginBottom:8, display:'flex', flexDirection:'column', gap:6 }}>
              {post.poll.options.map((opt, i) => {
                const pct = totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0
                return (
                  <div key={i} onClick={() => !post.poll.voted && votePoll(post.id, i)} style={{
                    padding:'8px 12px', border:'1px solid var(--border)', cursor: post.poll.voted ? 'default' : 'pointer',
                    position:'relative', overflow:'hidden'
                  }}>
                    {post.poll.voted && <div style={{ position:'absolute', left:0, top:0, bottom:0, width:`${pct}%`, background:'rgba(232,93,4,0.1)', transition:'width 0.3s' }} />}
                    <div style={{ position:'relative', display:'flex', justifyContent:'space-between', fontSize:'0.8rem' }}>
                      <span>{opt.text}</span>
                      {post.poll.voted && <span style={{ fontFamily:'Space Mono', fontSize:'0.7rem', color:'var(--muted)' }}>{pct}%</span>}
                    </div>
                  </div>
                )
              })}
              <div style={{ fontSize:'0.6rem', color:'var(--muted)', fontFamily:'Space Mono' }}>{totalVotes} votes</div>
            </div>
          )}

          {/* Actions */}
          <div style={{ display:'flex', gap:16, fontSize:'0.75rem' }}>
            <span style={{ cursor:'pointer', color:'var(--orange)' }} onClick={() => respect(post.id)}>🤝 {post.respects || 0}</span>
            <span style={{ cursor:'pointer', color:'var(--muted)' }} onClick={() => setShowComments(!showComments)}>💬 {(post.comments||[]).length}</span>
          </div>

          {/* Comments */}
          {showComments && (
            <div style={{ marginTop:8 }}>
              {(post.comments || []).map(c => (
                <div key={c.id} style={{ padding:'6px 0', borderTop:'1px solid var(--border)', fontSize:'0.8rem' }}>
                  <span style={{ fontWeight:600, marginRight:6 }}>{c.authorName}</span>
                  <span style={{ color:'var(--muted)' }}>{c.text}</span>
                </div>
              ))}
              <div style={{ display:'flex', gap:6, marginTop:6 }}>
                <input placeholder="Add comment..." value={commentText} onChange={e => setCommentText(e.target.value)} onKeyDown={e => e.key === 'Enter' && submitComment()} style={{ flex:1, padding:'6px 10px', background:'var(--card2)', border:'1px solid var(--border)', color:'var(--text)', fontSize:'0.8rem', outline:'none', fontFamily:'Syne' }} />
                <Btn small onClick={submitComment}>→</Btn>
              </div>
            </div>
          )}
        </div>
      </div>
    </Card>
  )
}
