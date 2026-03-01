import { useState, useRef, useEffect } from 'react'
import { useApp, today } from '../../context/AppContext'
import { PTitle, Card, Btn, Input, Stat, Badge, PhotoAvatar, AnimatedNumber, StaggerList } from '../../components/UI'

const LEVELS = [
  { min: 0, label: 'Freshman', emoji: '🌱' },
  { min: 100, label: 'Sophomore', emoji: '📗' },
  { min: 250, label: 'Junior', emoji: '📘' },
  { min: 500, label: 'Senior', emoji: '📙' },
  { min: 750, label: 'Scholar', emoji: '🎓' },
  { min: 900, label: 'Legend', emoji: '👑' },
]

const getLevel = (score) => {
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (score >= LEVELS[i].min) return LEVELS[i]
  }
  return LEVELS[0]
}

const ACHIEVEMENTS = [
  { id: 'first_session', icon: '🎯', name: 'First Session', desc: 'Complete your first study session', check: d => (d.sessions || []).length >= 1 },
  { id: 'streak_7', icon: '🔥', name: 'Week Warrior', desc: 'Reach a 7-day study streak', check: d => (d.streaks?.study || 0) >= 7 },
  { id: 'streak_30', icon: '💎', name: 'Monthly Master', desc: 'Reach a 30-day study streak', check: d => (d.streaks?.study || 0) >= 30 },
  { id: 'pomodoro_10', icon: '⏱️', name: 'Focus Machine', desc: 'Complete 10 Pomodoro sessions', check: d => (d.pomodoro?.sessions || 0) >= 10 },
  { id: 'vault_20', icon: '🗄️', name: 'Knowledge Keeper', desc: 'Store 20 items in the Vault', check: d => (d.vault || []).length >= 20 },
  { id: 'goals_5', icon: '🏆', name: 'Goal Crusher', desc: 'Complete 5 goals', check: d => (d.goals || []).filter(g => g.status === 'completed').length >= 5 },
  { id: 'journal_7', icon: '📓', name: 'Journal Addict', desc: 'Write journal entries for 7 days', check: d => (d.journal || []).length >= 7 },
  { id: 'flashcard_100', icon: '🃏', name: 'Card Master', desc: 'Create 100 flashcards total', check: d => (d.flashcards || []).reduce((a, dk) => a + (dk.cards || []).length, 0) >= 100 },
  { id: 'score_500', icon: '⚡', name: 'Rising Star', desc: 'Reach RAGE Score of 500', check: (_d, score) => score >= 500 },
  { id: 'score_900', icon: '👑', name: 'Legend Status', desc: 'Reach RAGE Score of 900', check: (_d, score) => score >= 900 },
  { id: 'feed_10', icon: '📢', name: 'Social Butterfly', desc: 'Make 10 feed posts', check: d => (d.feed || []).length >= 10 },
  { id: 'habits_all', icon: '✅', name: 'Habit Champion', desc: 'Complete all habits in one day', check: d => { const h = d.habits || []; return h.length > 0 && h.every(x => (x.log || []).includes(today())) } },
]

function RageRing({ score }) {
  const [animated, setAnimated] = useState(false)
  useEffect(() => { setTimeout(() => setAnimated(true), 300) }, [])
  const R = 70, C = 2 * Math.PI * R
  const offset = animated ? C * (1 - score / 1000) : C
  let level = 'Spark'
  if (score > 200) level = 'Flame'
  if (score > 500) level = 'Fire'
  if (score > 800) level = 'Inferno'

  return (
    <div style={{ position: 'relative', width: 180, height: 180, margin: '0 auto 16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg width="160" height="160" style={{ position: 'absolute', top: 10, left: 10, transform: 'rotate(-90deg)' }}>
        <circle cx="80" cy="80" r={R} fill="none" stroke="var(--dim)" strokeWidth="8" />
        <circle cx="80" cy="80" r={R} fill="none" stroke="var(--orange)"
          strokeWidth="8" strokeLinecap="butt"
          strokeDasharray={C} strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1.4s cubic-bezier(0.16,1,0.3,1)' }} />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontFamily: 'Bebas Neue', fontSize: '2.4rem', color: 'var(--orange)', letterSpacing: 2, lineHeight: 1, marginTop: 8 }}>
          <AnimatedNumber value={score} duration={1400} />
        </div>
        <div style={{ fontSize: '0.45rem', color: 'var(--muted)', fontFamily: "'Space Mono'", letterSpacing: '1px', marginTop: '4px' }}>RAGE SCORE</div>
        <div style={{ fontSize: '0.6rem', color: 'var(--orange)', fontFamily: "'Bebas Neue'", letterSpacing: '2px', marginTop: '2px', textTransform: 'uppercase' }}>{level}</div>
      </div>
    </div>
  )
}

function StatCard({ label, value, color, decimal = false }) {
  return (
    <Card style={{ padding: 12, flex: 1 }} className="card-hover">
      <div style={{ fontSize: '0.6rem', color: 'var(--muted)', textTransform: 'uppercase', fontFamily: 'Space Mono', letterSpacing: 1, marginBottom: 4 }}>{label}</div>
      <div style={{ fontFamily: 'Bebas Neue', fontSize: '1.6rem', color: color || 'var(--orange)', letterSpacing: 1 }}>
        {decimal ? (
          <div><AnimatedNumber value={value * 10} /> <span style={{ fontSize: '0.8rem' }}>hrs</span></div>
        ) : (
          <AnimatedNumber value={value} duration={1200} />
        )}
      </div>
    </Card>
  )
}

export default function Profile() {
  const { data, set, user, setUser, photo, setPhoto, rageScore } = useApp()
  const profile = data.profile || {}

  const [editing, setEditing] = useState(false)
  const [editingPhoto, setEditingPhoto] = useState(false)

  const [name, setName] = useState(user?.name || '')
  const [email, setEmail] = useState(user?.email || '')
  const [bio, setBio] = useState(profile.bio || '')
  const [github, setGithub] = useState(profile.socialLinks?.github || '')
  const [linkedin, setLinkedin] = useState(profile.socialLinks?.linkedin || '')
  const [twitter, setTwitter] = useState(profile.socialLinks?.twitter || '')
  const [toast, setToast] = useState(null)

  const COLORS = ['#E85D04', '#3B82F6', '#10B981', '#8B5CF6', '#F59E0B', '#EF4444', '#EC4899']

  const level = getLevel(rageScore)
  const nextLevel = LEVELS[LEVELS.indexOf(level) + 1]
  const progress = nextLevel ? Math.round(((rageScore - level.min) / (nextLevel.min - level.min)) * 100) : 100

  const unlockedAchievements = ACHIEVEMENTS.filter(a => a.check(data, rageScore))
  const lockedAchievements = ACHIEVEMENTS.filter(a => !a.check(data, rageScore))

  // Stats
  const totalHours = Math.floor((data.sessions || []).reduce((a, s) => a + (s.secs || 0), 0) / 3600)
  const totalSessions = (data.sessions || []).length
  const totalGoals = (data.goals || []).filter(g => g.done).length

  const save = () => {
    setUser({ ...user, name, email })
    set('profile', {
      ...profile,
      bio,
      socialLinks: { github, linkedin, twitter },
    })
    setEditing(false)
  }

  const copyProfileCard = () => {
    const text = `🔥 RAGE OS Profile Card\n━━━━━━━━━━━━━━━━━━━━━\n${level.emoji} ${user?.name || 'Student'} (@${user?.username || 'anon'})\nLevel: ${level.label}\nRAGE Score: ${rageScore}/1000\n\n📊 Stats:\n• ${totalHours}h studied\n• ${totalSessions} sessions\n• ${totalGoals} goals completed\n\n🏆 Achievements: ${unlockedAchievements.length}/${ACHIEVEMENTS.length}\n${unlockedAchievements.map(a => `  ${a.icon} ${a.name}`).join('\n')}\n${bio ? `\n💬 "${bio}"` : ''}\n━━━━━━━━━━━━━━━━━━━━━`
    try { navigator.clipboard.writeText(text) } catch { }
    setToast('Profile card copied to clipboard!')
    setTimeout(() => setToast(null), 3000)
  }

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      if (file.size > 2 * 1024 * 1024) return alert('File too large (max 2MB)')
      const reader = new FileReader()
      reader.onload = (ev) => {
        setPhoto(ev.target.result)
        setEditingPhoto(false)
      }
      reader.readAsDataURL(file)
    }
  }

  // RAGE score breakdown categories
  const breakdown = [
    { label: 'Study Time', value: Math.min(((data.sessions || []).reduce((a, s) => a + (s.secs || 0), 0)) / 3600 / 3, 1) * 200, max: 200, color: 'var(--orange)' },
    { label: 'Goals', value: Math.min(totalGoals * 50, 200), max: 200, color: 'var(--green)' },
    { label: 'Vault', value: Math.min((data.vault || []).length * 5, 100), max: 100, color: 'var(--blue)' },
    { label: 'Feed', value: Math.min((data.feed || []).length * 3, 50), max: 50, color: 'var(--purple)' },
    { label: 'Streak', value: Math.min((data.streaks?.study || 0) * 10, 100), max: 100, color: 'var(--red)' },
    { label: 'Habits', value: Math.min((data.habits || []).length * 8, 80), max: 80, color: 'var(--yellow)' },
  ]

  return (
    <div className="fade-in">
      <PTitle sub="Your profile, achievements, and shareable card">PROFILE</PTitle>

      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 20 }}>
        {/* Left: Profile card */}
        <div>
          <Card style={{ textAlign: 'center', padding: 24 }} className="card-hover">
            <div style={{ position: 'relative', width: 100, height: 100, margin: '0 auto 16px', borderRadius: '50%', cursor: 'pointer', overflow: 'hidden' }}
              className="photo-container" onClick={() => setEditingPhoto(true)}>
              <PhotoAvatar photo={photo} letter={user?.name?.[0]} avatarColor={data.profile?.avatarColor} size={100} />
              <div className="photo-overlay" style={{
                position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.6)', color: 'white',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem',
                opacity: 0, transition: 'opacity 0.2s', fontWeight: 'bold'
              }}>
                ✏️ Change Photo
              </div>
              <style dangerouslySetInnerHTML={{
                __html: `
                .photo-container:hover .photo-overlay { opacity: 1 !important; }
              `}} />
            </div>

            <div style={{ fontFamily: 'Bebas Neue', fontSize: '1.8rem', letterSpacing: 1, color: 'var(--text)' }}>{user?.name || 'Student'}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--orange)', fontFamily: 'Space Mono', marginBottom: 4 }}>@{user?.username || 'anon'}</div>
            {bio && <div style={{ fontSize: '0.8rem', color: 'var(--muted)', marginBottom: 16, fontStyle: 'italic' }}>"{bio}"</div>}

            {/* Level */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 12 }}>
              <span style={{ fontSize: '1.8rem' }} className="bounce">{level.emoji}</span>
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text)' }}>{level.label}</div>
                {nextLevel && <div style={{ fontSize: '0.65rem', color: 'var(--muted)', fontFamily: 'Space Mono' }}>
                  <AnimatedNumber value={rageScore} /> / {nextLevel.min} to {nextLevel.label}
                </div>}
              </div>
            </div>

            <div style={{ height: 6, background: 'var(--card2)', borderRadius: 3, overflow: 'hidden', marginBottom: 16 }}>
              <div style={{ height: '100%', width: `${progress}%`, background: 'var(--orange)', borderRadius: 3, transition: 'width 1s ease-out' }} />
            </div>

            {/* RAGE Ring */}
            <RageRing score={rageScore} />

            {/* Social links */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginBottom: 20 }}>
              {github && <a href={`https://github.com/${github}`} target="_blank" rel="noopener" style={{ color: 'var(--text)', fontSize: '0.85rem', textDecoration: 'none', transition: 'color 0.2s' }} className="hover-orange">🐙 GitHub</a>}
              {linkedin && <a href={`https://linkedin.com/in/${linkedin}`} target="_blank" rel="noopener" style={{ color: 'var(--text)', fontSize: '0.85rem', textDecoration: 'none', transition: 'color 0.2s' }} className="hover-orange">💼 LinkedIn</a>}
              {twitter && <a href={`https://twitter.com/${twitter}`} target="_blank" rel="noopener" style={{ color: 'var(--text)', fontSize: '0.85rem', textDecoration: 'none', transition: 'color 0.2s' }} className="hover-orange">🐦 Twitter</a>}
            </div>

            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Btn small onClick={() => setEditing(true)} ghost className="btn-press">✏️ Edit Profile</Btn>
              <Btn small onClick={copyProfileCard} className="btn-press">📋 Share Card</Btn>
            </div>
          </Card>

          {/* Quick stats */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 16 }}>
            <StaggerList>
              <StatCard label="Hours" value={totalHours} color="var(--orange)" />
              <StatCard label="Sessions" value={totalSessions} color="var(--blue)" />
              <StatCard label="Goals Done" value={totalGoals} color="var(--green)" />
              <StatCard label="Streak" value={data.streaks?.study || 0} color="var(--red)" />
            </StaggerList>
          </div>
        </div>

        {/* Right */}
        <div>
          {/* RAGE Score breakdown */}
          <Card style={{ marginBottom: 16 }} className="card-hover">
            <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: 16 }}>RAGE Score Breakdown</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {breakdown.map(b => (
                <div key={b.label} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 70, fontSize: '0.65rem', fontFamily: 'Space Mono', color: 'var(--muted)' }}>{b.label}</div>
                  <div style={{ flex: 1, height: 6, background: 'var(--card2)', borderRadius: 3, overflow: 'hidden' }}>
                    <div className="slide-right" style={{ height: '100%', width: `${(b.value / b.max) * 100}%`, background: b.color, borderRadius: 3, animationDuration: '1s' }} />
                  </div>
                  <div style={{ width: 40, fontSize: '0.65rem', fontFamily: 'Space Mono', color: 'var(--text)', textAlign: 'right' }}>
                    <AnimatedNumber value={Math.floor(b.value)} />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Achievements */}
          <Card className="card-hover">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>Achievements</div>
              <Badge color="var(--orange)">{unlockedAchievements.length}/{ACHIEVEMENTS.length}</Badge>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: 12 }}>
              <StaggerList>
                {unlockedAchievements.map(a => (
                  <div key={a.id} className="card-hover" style={{
                    display: 'flex', gap: 12, alignItems: 'center', padding: '12px',
                    background: 'rgba(232,93,4,0.05)', border: '1px solid rgba(232,93,4,0.2)', borderRadius: 6,
                  }}>
                    <span style={{ fontSize: '1.6rem' }} className="bounce">{a.icon}</span>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>{a.name}</div>
                      <div style={{ fontSize: '0.65rem', color: 'var(--muted)' }}>{a.desc}</div>
                    </div>
                  </div>
                ))}
              </StaggerList>

              {lockedAchievements.map(a => (
                <div key={a.id} style={{
                  display: 'flex', gap: 12, alignItems: 'center', padding: '12px',
                  background: 'var(--card2)', border: '1px solid var(--border)', borderRadius: 6, opacity: 0.5,
                }}>
                  <span style={{ fontSize: '1.6rem', filter: 'grayscale(1)' }}>{a.icon}</span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>{a.name}</div>
                    <div style={{ fontSize: '0.65rem', color: 'var(--muted)' }}>{a.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Edit Modal */}
      {editing && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)' }} onClick={() => setEditing(false)}>
          <div onClick={e => e.stopPropagation()} className="scale-in" style={{ background: 'var(--card)', border: '1px solid var(--border)', padding: 28, width: 460, borderRadius: 8, boxShadow: '0 10px 40px rgba(0,0,0,0.5)', animationDuration: '0.2s' }}>
            <div style={{ fontFamily: 'Bebas Neue', fontSize: '1.4rem', letterSpacing: 2, marginBottom: 20, color: 'var(--orange)' }}>EDIT PROFILE</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label style={{ fontSize: '0.6rem', fontFamily: 'Space Mono', color: 'var(--muted)' }}>NAME</label>
                <Input value={name} onChange={e => setName(e.target.value)} />
              </div>
              <div>
                <label style={{ fontSize: '0.6rem', fontFamily: 'Space Mono', color: 'var(--muted)' }}>EMAIL</label>
                <Input value={email} onChange={e => setEmail(e.target.value)} />
              </div>
              <div>
                <label style={{ fontSize: '0.6rem', fontFamily: 'Space Mono', color: 'var(--muted)' }}>BIO</label>
                <Input value={bio} onChange={e => setBio(e.target.value)} placeholder="Tell us about yourself..." />
              </div>
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: 16, marginTop: 8 }}>
                <div style={{ fontSize: '0.65rem', fontFamily: 'Space Mono', color: 'var(--muted)', marginBottom: 10, letterSpacing: 1 }}>SOCIAL LINKS</div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
                  <span style={{ width: 24, textAlign: 'center' }}>🐙</span>
                  <Input placeholder="GitHub username" value={github} onChange={e => setGithub(e.target.value)} style={{ flex: 1 }} />
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
                  <span style={{ width: 24, textAlign: 'center' }}>💼</span>
                  <Input placeholder="LinkedIn username" value={linkedin} onChange={e => setLinkedin(e.target.value)} style={{ flex: 1 }} />
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span style={{ width: 24, textAlign: 'center' }}>🐦</span>
                  <Input placeholder="Twitter handle" value={twitter} onChange={e => setTwitter(e.target.value)} style={{ flex: 1 }} />
                </div>
              </div>
            </div>
            <div style={{ marginTop: 24, display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <Btn ghost onClick={() => setEditing(false)} className="btn-press">Cancel</Btn>
              <Btn onClick={save} className="btn-press">Save Changes</Btn>
            </div>
          </div>
        </div>
      )}

      {/* Photo Modal */}
      {editingPhoto && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)' }} onClick={() => setEditingPhoto(false)}>
          <div onClick={e => e.stopPropagation()} className="scale-in" style={{ background: 'var(--card)', border: '1px solid var(--border)', padding: 28, width: 380, borderRadius: 8, textAlign: 'center' }}>
            <div style={{ fontFamily: 'Bebas Neue', fontSize: '1.4rem', letterSpacing: 2, marginBottom: 20 }}>CHANGE PHOTO</div>

            <PhotoAvatar photo={photo} letter={user?.name?.[0]} avatarColor={profile.avatarColor} size={120} />
            <div style={{ marginTop: 24 }}>
              <label style={{
                display: 'inline-block', padding: '10px 24px', background: 'var(--orange)', color: '#fff',
                borderRadius: 4, fontFamily: 'Syne', fontWeight: 600, cursor: 'pointer', fontSize: '0.9rem',
                transition: 'all 0.2s'
              }} className="btn-press">
                Upload Custom Photo
                <input type="file" accept="image/*" onChange={handlePhotoUpload} style={{ display: 'none' }} />
              </label>
            </div>

            <div style={{ margin: '24px 0', borderTop: '1px solid var(--border)', position: 'relative' }}>
              <span style={{ position: 'absolute', top: -10, left: '50%', transform: 'translateX(-50%)', background: 'var(--card)', padding: '0 10px', fontSize: '0.7rem', color: 'var(--muted)', fontFamily: 'Space Mono' }}>OR CHOOSE COLOR</span>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
              {COLORS.map(c => (
                <div key={c} onClick={() => { setPhoto(null); set('profile', { ...profile, avatarColor: c }); setEditingPhoto(false) }}
                  className="btn-press" style={{
                    width: 36, height: 36, borderRadius: '50%', background: c, cursor: 'pointer',
                    border: profile.avatarColor === c && !photo ? '3px solid white' : '3px solid transparent'
                  }} />
              ))}
            </div>

            <div style={{ marginTop: 32 }}>
              <Btn ghost onClick={() => setEditingPhoto(false)}>Cancel</Btn>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="slide-up" style={{
          position: 'fixed', bottom: '28px', right: '28px',
          background: 'var(--card)', border: '1px solid var(--border-hot)',
          padding: '14px 20px', zIndex: 999, maxWidth: '320px',
          boxShadow: '0 8px 32px rgba(232,93,4,0.15)', borderRadius: 4
        }}>
          <span style={{ color: 'var(--green)' }}>✅ </span>
          <span style={{ fontSize: '0.88rem' }}>{toast}</span>
        </div>
      )}
    </div>
  )
}
