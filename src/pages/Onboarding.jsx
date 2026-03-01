import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { demoData } from '../context/AppContext'
import { Btn, Input, AddRow, Card, Bar, Spinner, PhotoAvatar } from '../components/UI'

const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year', '5th Year', 'Postgrad', 'PhD']
const GOALS = ['Get a First / Top Grades', 'Build Consistent Study Habits', 'Prepare for Competitive Exams', 'Land a Top Internship/Job', 'Master My Subjects Deeply', 'Improve Time Management']
const AVATAR_COLORS = ['#E85D04', '#3b82f6', '#8b5cf6', '#ec4899', '#10b981', '#f59e0b', '#ef4444', '#06b6d4', '#6366f1', '#84cc16', '#f97316', '#14b8a6', '#1a1a2e', '#0f172a', '#1e293b', '#0a0a0a']
const RESERVED = ['rageos', 'admin', 'root', 'support', 'help', 'system', 'staff', 'official']

export default function Onboarding() {
  const { user, setUser, setReady, set, setPhoto } = useApp()
  const nav = useNavigate()

  const [stepIdx, setStepIdx] = useState(0)
  const [direction, setDirection] = useState('right')
  const [profile, setProfile] = useState({
    username: '',
    avatarMode: 'avatar', // 'photo' or 'avatar'
    avatarColor: AVATAR_COLORS[0],
    photoBase64: null,
    university: '',
    course: '',
    year: '1st Year',
    subjects: [],
    goal: '',
    goalDetail: ''
  })

  const [usernameStatus, setUsernameStatus] = useState('idle') // idle, checking, ok, taken, short, invalid, reserved
  const [launching, setLaunching] = useState(false)
  const [launchStep, setLaunchStep] = useState(0)

  const p = (k, v) => setProfile(prev => ({ ...prev, [k]: v }))
  const fileInputRef = useRef(null)

  // Username validation effect
  useEffect(() => {
    const un = profile.username.toLowerCase()
    if (!un) { setUsernameStatus('idle'); return }
    if (un.length < 3) { setUsernameStatus('short'); return }
    if (!/^[a-z0-9_.]+$/.test(un)) { setUsernameStatus('invalid'); return }
    if (RESERVED.includes(un)) { setUsernameStatus('reserved'); return }

    setUsernameStatus('checking')
    const timer = setTimeout(() => {
      const existingNames = JSON.parse(localStorage.getItem('ro_names') || '[]')
      if (existingNames.includes(un) && user?.username !== un) {
        setUsernameStatus('taken')
      } else {
        setUsernameStatus('ok')
      }
    }, 420)
    return () => clearTimeout(timer)
  }, [profile.username, user])

  const canNext = () => {
    if (stepIdx === 0) return true
    if (stepIdx === 1) return usernameStatus === 'ok'
    if (stepIdx === 2) return profile.avatarMode === 'avatar' ? !!profile.avatarColor : !!profile.photoBase64
    if (stepIdx === 3) return profile.university.trim() && profile.course.trim()
    if (stepIdx === 4) return profile.subjects.length > 0
    if (stepIdx === 5) return profile.goal
    return true
  }

  const handleNext = () => {
    setDirection('right')
    setStepIdx(Math.min(6, stepIdx + 1))
  }

  const handleBack = () => {
    setDirection('left')
    setStepIdx(Math.max(0, stepIdx - 1))
  }

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      p('photoBase64', ev.target.result)
      p('avatarMode', 'photo')
    }
    reader.readAsDataURL(file)
  }

  const launch = () => {
    setLaunching(true)
    let i = 0
    // Animated Launch Sequence
    // 1. Show loading (0)
    // 2. 400ms: Setting up profile (1)
    // 3. 800ms: Initializing data (2)
    // 4. 1200ms: Loading RAGE OS (3)
    // 5. 1600ms: done
    const iv = setInterval(() => {
      i++
      setLaunchStep(i)
      if (i >= 4) {
        clearInterval(iv)

        const finalProfile = {
          name: user?.name || 'Explorer',
          username: profile.username.toLowerCase(),
          university: profile.university,
          course: profile.course,
          year: profile.year,
          subjects: profile.subjects,
          goal: profile.goal,
          goalDetail: profile.goalDetail,
          bio: '',
          avatar: (user?.name || 'E')[0].toUpperCase(),
          avatarColor: profile.avatarColor,
          level: 'Spark'
        }

        if (profile.avatarMode === 'photo' && profile.photoBase64) {
          setPhoto(profile.photoBase64)
        } else {
          setPhoto(null)
        }

        // Generate Demo Data
        const demo = demoData(finalProfile)
        Object.keys(demo).forEach(key => set(key, demo[key]))

        // Save username globally to prevent dupes in demo
        const existingNames = JSON.parse(localStorage.getItem('ro_names') || '[]')
        if (!existingNames.includes(finalProfile.username)) {
          localStorage.setItem('ro_names', JSON.stringify([...existingNames, finalProfile.username]))
        }

        setUser(u => ({ ...u, username: finalProfile.username }))
        setReady(true)
        nav('/app')
      }
    }, 400)
  }

  const animClass = direction === 'right' ? 'slide-right' : 'slide-left'

  const STEPS = [
    // 0: Welcome
    () => (
      <div className={animClass} style={{ textAlign: 'center', animationDuration: '0.35s' }}>
        <div className="bounce" style={{ fontSize: '3rem', marginBottom: 16 }}>⚡</div>
        <h1 style={{ fontFamily: 'Bebas Neue', fontSize: '2.5rem', letterSpacing: 4 }}>
          WELCOME, <span style={{ color: 'var(--orange)' }}>{user?.name?.toUpperCase() || 'EXPLORER'}</span>
        </h1>
        <p style={{ color: 'var(--muted)', marginTop: 12, fontSize: '0.9rem', lineHeight: 1.7 }}>
          Let's set up your Student OS. This takes about 60 seconds.
        </p>
      </div>
    ),
    // 1: Username
    () => (
      <div className={animClass} style={{ display: 'flex', flexDirection: 'column', gap: 16, animationDuration: '0.35s' }}>
        <h2 style={{ fontFamily: 'Bebas Neue', fontSize: '1.8rem', letterSpacing: 3 }}>CLAIM YOUR <span style={{ color: 'var(--orange)' }}>@HANDLE</span></h2>
        <p style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>Permanent. Unique. Yours forever.</p>

        <div style={{ display: 'flex', alignItems: 'center', background: 'var(--card2)', border: `1px solid ${usernameStatus === 'ok' ? 'var(--green)' : usernameStatus === 'taken' ? 'var(--red)' : 'var(--border)'}`, padding: '8px 16px', transition: 'border 0.3s' }}>
          <span style={{ fontFamily: 'Bebas Neue', fontSize: '1.4rem', color: 'var(--orange)', marginRight: 8 }}>@</span>
          <input
            autoFocus
            style={{ flex: 1, background: 'transparent', border: 'none', color: 'var(--text)', fontSize: '1.1rem', outline: 'none', fontFamily: 'Syne' }}
            placeholder="username"
            value={profile.username}
            onChange={e => p('username', e.target.value.toLowerCase().replace(/\s/g, ''))}
          />
        </div>

        <div style={{ fontSize: '0.75rem', height: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
          {usernameStatus === 'checking' && <><Spinner /> <span style={{ color: 'var(--muted)' }}>Checking...</span></>}
          {usernameStatus === 'ok' && <><span style={{ color: 'var(--green)' }}>✅</span> <span style={{ color: 'var(--green)' }}>@{profile.username} is yours!</span></>}
          {usernameStatus === 'taken' && <><span style={{ color: 'var(--red)' }}>❌</span> <span style={{ color: 'var(--red)' }}>@{profile.username} is taken.</span></>}
          {usernameStatus === 'reserved' && <><span style={{ color: 'var(--red)' }}>❌</span> <span style={{ color: 'var(--red)' }}>Reserved username.</span></>}
          {usernameStatus === 'invalid' && <span style={{ color: 'var(--red)' }}>Letters, numbers, underscore, dot only.</span>}
          {usernameStatus === 'short' && profile.username.length > 0 && <span style={{ color: 'var(--muted)' }}>3 characters minimum.</span>}
        </div>

        <p style={{ fontSize: '0.7rem', color: 'var(--muted)', fontFamily: 'Space Mono', marginTop: 8 }}>Rules: Letters, numbers, underscore, dot only · 3–24 chars · Permanent</p>

        <div style={{ marginTop: 24, padding: 16, border: '1px solid var(--border)', background: 'rgba(255,255,255,0.02)', display: 'flex', alignItems: 'center', gap: 16, borderRadius: 8 }}>
          <PhotoAvatar letter={user?.name?.[0] || 'E'} color={profile.avatarColor} size={48} />
          <div>
            <div style={{ fontWeight: 'bold', fontSize: '0.95rem' }}>{user?.name || 'Explorer'}</div>
            <div style={{ color: 'var(--orange)', fontSize: '0.8rem', fontFamily: 'Space Mono' }}>@{profile.username || 'username'}</div>
            <div style={{ color: 'var(--muted)', fontSize: '0.7rem', marginTop: 2 }}>RAGE OS Member</div>
          </div>
        </div>
      </div>
    ),
    // 2: Photo
    () => (
      <div className={animClass} style={{ animationDuration: '0.35s' }}>
        <h2 style={{ fontFamily: 'Bebas Neue', fontSize: '1.8rem', letterSpacing: 3, marginBottom: 8 }}>YOUR <span style={{ color: 'var(--orange)' }}>IDENTITY</span></h2>
        <p style={{ color: 'var(--muted)', fontSize: '0.85rem', marginBottom: 20 }}>Add a photo or build your avatar.</p>

        <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
          <button
            className="btn-press"
            onClick={() => p('avatarMode', 'photo')}
            style={{ flex: 1, padding: '10px', background: profile.avatarMode === 'photo' ? 'rgba(232,93,4,0.1)' : 'transparent', border: `1px solid ${profile.avatarMode === 'photo' ? 'var(--orange)' : 'var(--border)'}`, color: profile.avatarMode === 'photo' ? 'var(--orange)' : 'var(--text)', cursor: 'pointer', fontFamily: 'Syne', fontWeight: 600, transition: 'all 0.2s' }}>
            📷 Upload Photo
          </button>
          <button
            className="btn-press"
            onClick={() => p('avatarMode', 'avatar')}
            style={{ flex: 1, padding: '10px', background: profile.avatarMode === 'avatar' ? 'rgba(232,93,4,0.1)' : 'transparent', border: `1px solid ${profile.avatarMode === 'avatar' ? 'var(--orange)' : 'var(--border)'}`, color: profile.avatarMode === 'avatar' ? 'var(--orange)' : 'var(--text)', cursor: 'pointer', fontFamily: 'Syne', fontWeight: 600, transition: 'all 0.2s' }}>
            🎨 Build Avatar
          </button>
        </div>

        {profile.avatarMode === 'photo' ? (
          <div style={{ textAlign: 'center', padding: '32px 16px', border: '2px dashed var(--border)', background: 'var(--card2)', cursor: 'pointer' }} onClick={() => fileInputRef.current?.click()}>
            <input type="file" ref={fileInputRef} hidden accept="image/*" onChange={handlePhotoUpload} />
            {profile.photoBase64 ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
                <PhotoAvatar photo={profile.photoBase64} size={120} />
                <span style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>Click to change photo</span>
              </div>
            ) : (
              <div style={{ color: 'var(--muted)' }}>
                <div style={{ fontSize: '2rem', marginBottom: 8 }}>📥</div>
                <div style={{ fontWeight: 600, marginBottom: 4 }}>Click or drag photo here</div>
                <div style={{ fontSize: '0.75rem' }}>Square images work best</div>
              </div>
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', gap: 24, alignItems: 'center', padding: 16, border: '1px solid var(--border)', background: 'var(--card2)' }}>
            <PhotoAvatar letter={user?.name?.[0] || 'E'} color={profile.avatarColor} size={90} />
            <div style={{ flex: 1 }}>
              <div style={{ color: 'var(--muted)', fontSize: '0.75rem', marginBottom: 8, textTransform: 'uppercase', fontFamily: 'Space Mono' }}>Select Color</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: 8 }}>
                {AVATAR_COLORS.map(c => (
                  <div key={c} onClick={() => p('avatarColor', c)} style={{ width: '100%', paddingBottom: '100%', background: c, borderRadius: '50%', cursor: 'pointer', border: profile.avatarColor === c ? '2px solid white' : '2px solid transparent', transform: profile.avatarColor === c ? 'scale(1.15)' : 'none', transition: 'all 0.2s' }} />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    ),
    // 3: Course
    () => (
      <div className={animClass} style={{ display: 'flex', flexDirection: 'column', gap: 16, animationDuration: '0.35s' }}>
        <h2 style={{ fontFamily: 'Bebas Neue', fontSize: '1.8rem', letterSpacing: 3 }}>YOUR <span style={{ color: 'var(--orange)' }}>ACADEMIC INFO</span></h2>
        <Input label="University / College" value={profile.university} onChange={e => p('university', e.target.value)} placeholder="e.g. Stanford University" />
        <Input label="Course / Degree" value={profile.course} onChange={e => p('course', e.target.value)} placeholder="e.g. B.S. Computer Science" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <label style={{ fontSize: '0.7rem', color: 'var(--muted)', fontFamily: 'Space Mono', letterSpacing: 1, textTransform: 'uppercase' }}>Year</label>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {YEARS.map(y => (
              <button key={y} onClick={() => p('year', y)} className="btn-press" style={{
                padding: '8px 14px', fontSize: '0.8rem', cursor: 'pointer', fontFamily: 'Syne', transition: 'all 0.2s',
                background: profile.year === y ? 'var(--orange)' : 'var(--card2)',
                color: profile.year === y ? '#fff' : 'var(--muted)',
                border: profile.year === y ? 'none' : '1px solid var(--border)'
              }}>{y}</button>
            ))}
          </div>
        </div>
      </div>
    ),
    // 4: Subjects
    () => (
      <div className={animClass} style={{ animationDuration: '0.35s' }}>
        <h2 style={{ fontFamily: 'Bebas Neue', fontSize: '1.8rem', letterSpacing: 3, marginBottom: 16 }}>YOUR <span style={{ color: 'var(--orange)' }}>SUBJECTS</span></h2>
        <p style={{ color: 'var(--muted)', fontSize: '0.8rem', marginBottom: 16 }}>Add the subjects you're studying this semester.</p>
        <AddRow placeholder="Add a subject... (e.g. Physics)" onAdd={s => p('subjects', [...profile.subjects, s])} />
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 12 }}>
          {profile.subjects.map((s, i) => (
            <span key={i} className="scale-in" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 12px', background: 'var(--card2)', border: '1px solid var(--border)', fontSize: '0.8rem' }}>
              {s}
              <span style={{ cursor: 'pointer', color: 'var(--red)' }} onClick={() => p('subjects', profile.subjects.filter((_, j) => j !== i))}>×</span>
            </span>
          ))}
        </div>
        {profile.subjects.length === 0 && <div style={{ fontSize: '0.8rem', color: 'var(--muted)', marginTop: 12 }}>Please add at least one subject.</div>}
      </div>
    ),
    // 5: Goal
    () => (
      <div className={animClass} style={{ animationDuration: '0.35s' }}>
        <h2 style={{ fontFamily: 'Bebas Neue', fontSize: '1.8rem', letterSpacing: 3, marginBottom: 16 }}>YOUR <span style={{ color: 'var(--orange)' }}>PRIMARY GOAL</span></h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {GOALS.map(g => (
            <div key={g} onClick={() => p('goal', g)} className="card-hover" style={{
              padding: '14px 18px', background: profile.goal === g ? 'rgba(232,93,4,0.08)' : 'var(--card)',
              border: profile.goal === g ? '2px solid var(--orange)' : '1px solid var(--border)',
              cursor: 'pointer', fontSize: '0.9rem', transition: 'all 0.2s'
            }}>
              {g}
            </div>
          ))}
        </div>
        <Input label="Details (optional)" value={profile.goalDetail} onChange={e => p('goalDetail', e.target.value)} placeholder="e.g. Aiming for Top Honors this semester" style={{ marginTop: 16 }} />
      </div>
    ),
    // 6: Launch
    () => (
      <div className={animClass} style={{ textAlign: 'center', animationDuration: '0.35s' }}>
        {!launching ? (
          <>
            <div className="bounce" style={{ fontSize: '3rem', marginBottom: 16 }}>🚀</div>
            <h2 style={{ fontFamily: 'Bebas Neue', fontSize: '2.5rem', letterSpacing: 4 }}>READY TO <span style={{ color: 'var(--orange)' }}>RAGE</span>?</h2>
            <p style={{ color: 'var(--muted)', marginTop: 12, marginBottom: 30, fontSize: '0.9rem' }}>
              {profile.subjects.length} subjects loaded. Profile configured. Let's go.
            </p>
            <Btn onClick={launch} style={{ padding: '16px 50px', fontSize: '1.1rem' }} className="btn-press">LAUNCH RAGE OS ⚡</Btn>
          </>
        ) : (
          <div className="fade-in">
            <div className="pulse" style={{ fontFamily: 'Bebas Neue', fontSize: '1.8rem', letterSpacing: 3, marginBottom: 24, color: 'var(--orange)' }}>SETTING UP YOUR OS...</div>
            <Bar pct={(launchStep / 4) * 100} height={6} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 24, textAlign: 'left', maxWidth: 240, margin: '24px auto 0' }}>
              {['Setting up profile...', 'Initializing your data...', 'Loading RAGE OS...'].map((s, i) => (
                <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'center', fontSize: '0.9rem', color: launchStep > i ? 'var(--green)' : launchStep === i ? 'var(--text)' : 'var(--dim)', transition: 'all 0.3s' }}>
                  <span>{launchStep > i ? '✅' : launchStep === i ? <Spinner /> : '⏳'}</span>
                  <span>{s}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    ),
  ]

  const totalSteps = STEPS.length

  return (
    <div className="fade-in" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, overflowX: 'hidden' }}>
      <div style={{ width: '100%', maxWidth: 560 }}>
        {/* Animated Progress Bar */}
        <div style={{ height: 4, background: 'var(--card2)', marginBottom: 24, borderRadius: 2, overflow: 'hidden' }}>
          <div style={{
            height: '100%', background: 'var(--orange)',
            width: `${((stepIdx + 1) / totalSteps) * 100}%`,
            transition: 'width 0.4s cubic-bezier(0.16, 1, 0.3, 1)'
          }} />
        </div>

        <Card hot style={{ padding: 32, position: 'relative', overflow: 'hidden' }}>
          {STEPS[stepIdx]()}

          {stepIdx < totalSteps - 1 && !launching && (
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 32 }}>
              <Btn ghost onClick={handleBack} disabled={stepIdx === 0} style={{ opacity: stepIdx === 0 ? 0 : 1 }}>← BACK</Btn>
              <Btn onClick={handleNext} disabled={!canNext()} className={canNext() ? "btn-press" : ""}>NEXT →</Btn>
            </div>
          )}
        </Card>

        <div style={{ textAlign: 'center', marginTop: 16, fontSize: '0.7rem', color: 'var(--muted)', fontFamily: 'Space Mono' }}>
          Steps {stepIdx + 1} of {totalSteps}
        </div>
      </div>
    </div>
  )
}
