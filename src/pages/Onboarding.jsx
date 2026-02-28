import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { Btn, Input, AddRow, Card, Bar } from '../components/UI'

const YEARS = ['1st Year','2nd Year','3rd Year','4th Year','5th Year','Postgrad','PhD']
const GOALS = ['Get a First / Top Grades','Build Consistent Study Habits','Prepare for Competitive Exams','Land a Top Internship/Job','Master My Subjects Deeply','Improve Time Management']
const LEARNING_STYLES = [
  { id:'reading', icon:'📖', label:'Reading & Notes', desc:'I absorb best through reading and organized notes' },
  { id:'audio', icon:'🎧', label:'Audio & Video', desc:'I learn by watching/listening then doing' },
  { id:'practice', icon:'✍️', label:'Practice & Problems', desc:'I learn by doing problems and testing myself' },
  { id:'teaching', icon:'🗣️', label:'Teaching & Discussion', desc:'I understand by explaining to others' },
]

export default function Onboarding() {
  const { user, set, setReady } = useApp()
  const nav = useNavigate()
  const [step, setStep] = useState(0)
  const [profile, setProfile] = useState({ university:'', course:'', year:'1st Year', subjects:[], goal:'', goalDetail:'', learningStyle:'' })
  const [habits, setHabits] = useState([])
  const [launching, setLaunching] = useState(false)
  const [launchStep, setLaunchStep] = useState(0)

  const p = (k, v) => setProfile(prev => ({ ...prev, [k]: v }))

  const canNext = () => {
    if (step === 0) return true
    if (step === 1) return profile.university.trim() && profile.course.trim()
    if (step === 2) return profile.subjects.length > 0
    if (step === 3) return profile.learningStyle
    if (step === 4) return profile.goal
    if (step === 5) return habits.length > 0
    return true
  }

  const launch = () => {
    setLaunching(true)
    const steps = [0, 1, 2, 3]
    let i = 0
    const iv = setInterval(() => {
      i++
      setLaunchStep(i)
      if (i >= 4) {
        clearInterval(iv)
        setTimeout(() => {
          set('profile', prev => ({
            ...prev,
            name: user.name,
            username: user.username,
            university: profile.university,
            course: profile.course,
            year: profile.year,
            subjects: profile.subjects,
            goal: profile.goal,
            goalDetail: profile.goalDetail,
            learningStyle: profile.learningStyle,
            avatar: user.name[0],
            level: 'Spark'
          }))
          set('habits', habits.map((h, i) => ({ id: Date.now() + i, label: h, doneDate: null })))
          setReady(true)
          nav('/app')
        }, 400)
      }
    }, 350)
  }

  const STEPS = [
    // Step 0: Welcome
    () => (
      <div style={{ textAlign:'center' }}>
        <div style={{ fontSize:'3rem', marginBottom:16 }}>⚡</div>
        <h1 style={{ fontFamily:'Bebas Neue', fontSize:'2.5rem', letterSpacing:4 }}>
          WELCOME, <span style={{ color:'var(--orange)' }}>{user?.name?.toUpperCase()}</span>
        </h1>
        <p style={{ color:'var(--muted)', marginTop:12, fontSize:'0.9rem', lineHeight:1.7 }}>
          Let's set up your Student OS. This takes about 60 seconds.
        </p>
      </div>
    ),
    // Step 1: Course
    () => (
      <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
        <h2 style={{ fontFamily:'Bebas Neue', fontSize:'1.8rem', letterSpacing:3 }}>YOUR <span style={{ color:'var(--orange)' }}>ACADEMIC INFO</span></h2>
        <Input label="University / College" value={profile.university} onChange={e => p('university', e.target.value)} placeholder="e.g. IIT Bombay" />
        <Input label="Course / Degree" value={profile.course} onChange={e => p('course', e.target.value)} placeholder="e.g. B.Tech Computer Science" />
        <div style={{ display:'flex', flexDirection:'column', gap:4 }}>
          <label style={{ fontSize:'0.7rem', color:'var(--muted)', fontFamily:'Space Mono', letterSpacing:1, textTransform:'uppercase' }}>Year</label>
          <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
            {YEARS.map(y => (
              <button key={y} onClick={() => p('year', y)} style={{
                padding:'8px 14px', fontSize:'0.8rem', cursor:'pointer', fontFamily:'Syne', transition:'all 0.2s',
                background: profile.year === y ? 'var(--orange)' : 'var(--card2)',
                color: profile.year === y ? '#fff' : 'var(--muted)',
                border: profile.year === y ? 'none' : '1px solid var(--border)'
              }}>{y}</button>
            ))}
          </div>
        </div>
      </div>
    ),
    // Step 2: Subjects
    () => (
      <div>
        <h2 style={{ fontFamily:'Bebas Neue', fontSize:'1.8rem', letterSpacing:3, marginBottom:16 }}>YOUR <span style={{ color:'var(--orange)' }}>SUBJECTS</span></h2>
        <p style={{ color:'var(--muted)', fontSize:'0.8rem', marginBottom:16 }}>Add the subjects you're studying this semester.</p>
        <AddRow placeholder="Add a subject..." onAdd={s => p('subjects', [...profile.subjects, s])} />
        <div style={{ display:'flex', gap:6, flexWrap:'wrap', marginTop:12 }}>
          {profile.subjects.map((s, i) => (
            <span key={i} style={{ display:'inline-flex', alignItems:'center', gap:6, padding:'6px 12px', background:'var(--card2)', border:'1px solid var(--border)', fontSize:'0.8rem' }}>
              {s}
              <span style={{ cursor:'pointer', color:'var(--red)' }} onClick={() => p('subjects', profile.subjects.filter((_, j) => j !== i))}>×</span>
            </span>
          ))}
        </div>
      </div>
    ),
    // Step 3: Learning Style
    () => (
      <div>
        <h2 style={{ fontFamily:'Bebas Neue', fontSize:'1.8rem', letterSpacing:3, marginBottom:8 }}>HOW DO YOU <span style={{ color:'var(--orange)' }}>LEARN BEST</span>?</h2>
        <p style={{ color:'var(--muted)', fontSize:'0.8rem', marginBottom:20 }}>This helps your AI tutor customize responses.</p>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
          {LEARNING_STYLES.map(ls => (
            <div key={ls.id} onClick={() => p('learningStyle', ls.id)} style={{
              padding:20, background: profile.learningStyle === ls.id ? 'rgba(232,93,4,0.08)' : 'var(--card)',
              border: profile.learningStyle === ls.id ? '2px solid var(--orange)' : '1px solid var(--border)',
              cursor:'pointer', transition:'all 0.2s', textAlign:'center'
            }}>
              <div style={{ fontSize:'2rem', marginBottom:8 }}>{ls.icon}</div>
              <div style={{ fontWeight:700, fontSize:'0.9rem', marginBottom:4 }}>{ls.label}</div>
              <div style={{ fontSize:'0.7rem', color:'var(--muted)', lineHeight:1.5 }}>{ls.desc}</div>
            </div>
          ))}
        </div>
      </div>
    ),
    // Step 4: Goal
    () => (
      <div>
        <h2 style={{ fontFamily:'Bebas Neue', fontSize:'1.8rem', letterSpacing:3, marginBottom:16 }}>YOUR <span style={{ color:'var(--orange)' }}>PRIMARY GOAL</span></h2>
        <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
          {GOALS.map(g => (
            <div key={g} onClick={() => p('goal', g)} style={{
              padding:'14px 18px', background: profile.goal === g ? 'rgba(232,93,4,0.08)' : 'var(--card)',
              border: profile.goal === g ? '2px solid var(--orange)' : '1px solid var(--border)',
              cursor:'pointer', fontSize:'0.9rem', transition:'all 0.2s'
            }}>
              {g}
            </div>
          ))}
        </div>
        <Input label="Details (optional)" value={profile.goalDetail} onChange={e => p('goalDetail', e.target.value)} placeholder="e.g. Aiming for 9.0+ CGPA this semester" style={{ marginTop:16 }} />
      </div>
    ),
    // Step 5: Habits
    () => (
      <div>
        <h2 style={{ fontFamily:'Bebas Neue', fontSize:'1.8rem', letterSpacing:3, marginBottom:8 }}>DAILY <span style={{ color:'var(--orange)' }}>HABITS</span></h2>
        <p style={{ color:'var(--muted)', fontSize:'0.8rem', marginBottom:16 }}>Add habits you want to track every day.</p>
        <AddRow placeholder="Add a habit..." onAdd={h => setHabits([...habits, h])} />
        <div style={{ display:'flex', flexDirection:'column', gap:6, marginTop:12 }}>
          {habits.map((h, i) => (
            <div key={i} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'10px 14px', background:'var(--card2)', border:'1px solid var(--border)' }}>
              <span style={{ fontSize:'0.85rem' }}>{h}</span>
              <span style={{ cursor:'pointer', color:'var(--red)', fontSize:'0.8rem' }} onClick={() => setHabits(habits.filter((_, j) => j !== i))}>×</span>
            </div>
          ))}
        </div>
        {habits.length === 0 && (
          <div style={{ color:'var(--muted)', fontSize:'0.8rem', marginTop:12 }}>
            Suggestions: "Study 2+ hours", "Review notes", "Exercise 30 min", "Read 20 pages"
          </div>
        )}
      </div>
    ),
    // Step 6: Launch
    () => (
      <div style={{ textAlign:'center' }}>
        {!launching ? (
          <>
            <div style={{ fontSize:'3rem', marginBottom:16 }}>🚀</div>
            <h2 style={{ fontFamily:'Bebas Neue', fontSize:'2.5rem', letterSpacing:4 }}>READY TO <span style={{ color:'var(--orange)' }}>RAGE</span>?</h2>
            <p style={{ color:'var(--muted)', marginTop:12, marginBottom:30, fontSize:'0.9rem' }}>
              {profile.subjects.length} subjects loaded. {habits.length} habits tracked. Let's go.
            </p>
            <Btn onClick={launch} style={{ padding:'16px 50px', fontSize:'1.1rem' }}>LAUNCH RAGE OS ⚡</Btn>
          </>
        ) : (
          <div>
            <div style={{ fontFamily:'Bebas Neue', fontSize:'1.8rem', letterSpacing:3, marginBottom:24, color:'var(--orange)' }}>SETTING UP YOUR OS...</div>
            <Bar pct={launchStep * 25} height={6} />
            <div style={{ display:'flex', flexDirection:'column', gap:10, marginTop:20, textAlign:'left' }}>
              {['Creating your profile','Initializing RAGE Score','Setting up modules','Ready to RAGE'].map((s, i) => (
                <div key={i} style={{ display:'flex', gap:10, alignItems:'center', fontSize:'0.85rem', color: launchStep > i ? 'var(--green)' : 'var(--muted)', transition:'color 0.3s' }}>
                  <span>{launchStep > i ? '✅' : '⏳'}</span>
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
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', padding:20 }}>
      <div style={{ width:'100%', maxWidth:560 }} className="fade-in">
        {/* Progress */}
        <div style={{ display:'flex', gap:4, marginBottom:24 }}>
          {Array.from({ length: totalSteps }).map((_, i) => (
            <div key={i} style={{ flex:1, height:3, background: i <= step ? 'var(--orange)' : 'var(--dim)', transition:'background 0.3s' }} />
          ))}
        </div>

        <Card hot style={{ padding:30 }}>
          {STEPS[step]()}

          {step < totalSteps - 1 && !launching && (
            <div style={{ display:'flex', justifyContent:'space-between', marginTop:30 }}>
              <Btn ghost onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0}>← BACK</Btn>
              <Btn onClick={() => setStep(step + 1)} disabled={!canNext()}>NEXT →</Btn>
            </div>
          )}
        </Card>

        <div style={{ textAlign:'center', marginTop:12, fontSize:'0.7rem', color:'var(--muted)', fontFamily:'Space Mono' }}>
          Step {step + 1} of {totalSteps}
        </div>
      </div>
    </div>
  )
}
