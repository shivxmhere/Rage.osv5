import { createContext, useContext, useState, useEffect, useCallback } from 'react'

const Ctx = createContext()
export const useApp = () => useContext(Ctx)
export const today = () => new Date().toDateString()

export const QUOTES = [
  "Your future is built in the hours no one sees.",
  "RAGE isn't anger. It's relentless academic grind energy.",
  "While they sleep, you study. While they party, you prepare.",
  "Every session is a deposit into your future self's bank.",
  "You didn't come this far to only come this far.",
  "The grind doesn't care about your feelings. Show up.",
  "Comfort is the enemy of achievement.",
  "Be the student your professors use as an example.",
  "Small daily improvements are the key to staggering long-term results.",
  "Champions study when they don't feel like it.",
  "The cost of discipline is always less than the pain of regret.",
  "You are one study session away from a better mood.",
  "Stop waiting for motivation. Start and it will follow.",
  "They will call your obsession unhealthy until you succeed.",
  "You're not tired, you're uninspired. Find your reason.",
  "Outwork everyone quietly. Let results make the noise.",
  "Fall in love with the process and the results will come.",
  "Grades fade but the discipline you build lasts forever.",
  "Discipline is the bridge between goals and accomplishment.",
  "The student who studies consistently beats the genius who studies occasionally.",
  "Each page you read is a step your future self will thank you for.",
  "Hard work compounds. Start now and let time do the heavy lifting.",
  "Regret weighs tonnes. Effort weighs grams. Choose wisely.",
  "You don't need motivation. You need a system. Build it."
]

const THEMES = {
  dark: {
    '--orange':'#E85D04','--bg':'#080810','--card':'#0d0d1c',
    '--card2':'#111122','--border':'rgba(255,255,255,0.06)',
    '--border-hot':'rgba(232,93,4,0.35)','--text':'#eeeef8',
    '--muted':'#666','--dim':'#333','--green':'#22c55e',
    '--red':'#ef4444','--blue':'#38bdf8','--purple':'#a78bfa','--yellow':'#fbbf24'
  },
  light: {
    '--orange':'#c94a00','--bg':'#f5f5f0','--card':'#ffffff',
    '--card2':'#f0ede8','--border':'rgba(0,0,0,0.08)',
    '--border-hot':'rgba(201,74,0,0.4)','--text':'#111118',
    '--muted':'#888','--dim':'#ccc','--green':'#16a34a',
    '--red':'#dc2626','--blue':'#0284c7','--purple':'#7c3aed','--yellow':'#d97706'
  },
  blood: {
    '--orange':'#ff0040','--bg':'#0a0005','--card':'#130008',
    '--card2':'#1a000c','--border':'rgba(255,0,64,0.08)',
    '--border-hot':'rgba(255,0,64,0.4)','--text':'#ffe8ef',
    '--muted':'#6b3344','--dim':'#3d1120','--green':'#00ff88',
    '--red':'#ff0040','--blue':'#ff6eb4','--purple':'#cc00ff','--yellow':'#ffcc00'
  }
}

export const blank = () => ({
  profile: { name:'', username:'', university:'', course:'', year:'', subjects:[], goal:'', goalDetail:'', bio:'', avatar:'', avatarColor:'', level:'Spark', socialLinks:{ github:'', linkedin:'', twitter:'' }, learningStyle:'', lastCheckinDate:null },
  sessions: [],
  habits: [],
  goals: [],
  vault: [],
  feed: [],
  timetable: [],
  connections: [],
  squad: { name:'', members:[], chat:[] },
  challenges: [],
  aiChats: { sessions:[], currentId:null },
  weeklyReports: [],
  streaks: { study:0, lastStudyDate:null, habit:0, lastHabitDate:null },
  pomodoro: { sessions:0, totalFocusMins:0, history:[] },
  flashcards: [],
  exams: [],
  journal: [],
  heatmap: {},
  leaderboard: {},
  notes: {}
})

export function demoData(profile) {
  const now = Date.now()
  const day = 86400000

  // Generate 30 days of study sessions
  const subjects = profile.subjects?.length ? profile.subjects : ['Mathematics','Physics','Data Structures']
  const sessions = Array.from({length:42}, (_,i) => {
    const daysAgo = Math.floor(i/1.4)
    const secs = Math.floor(Math.random()*5400 + 1800) // 30min-2.5hr
    const sub = subjects[i % subjects.length]
    const start = new Date(now - daysAgo*day - Math.random()*28800000)
    return {
      id: now - i*100000,
      subject: sub,
      secs,
      note: i%5===0 ? `Deep session on ${sub}` : '',
      startedAt: start.toISOString(),
      endedAt: new Date(start.getTime() + secs*1000).toISOString()
    }
  })

  // Generate habits
  const habits = [
    { id:1, label:'Review notes for 20 mins', done:false, doneDate:null },
    { id:2, label:'Solve 3 practice problems', done:false, doneDate:null },
    { id:3, label:'No phone during study blocks', done:false, doneDate:null },
    { id:4, label:'Read academic paper or article', done:false, doneDate:null },
  ]

  // Mark some as done today
  habits[0].done = true; habits[0].doneDate = today()
  habits[2].done = true; habits[2].doneDate = today()

  // Generate goals
  const goals = [
    {
      id:now-1, title: profile.goal || 'Score 90%+ in final exams',
      detail:'This defines my next semester entirely.',
      subject: subjects[0], progress:62, target:100, unit:'%',
      deadline: new Date(now + 45*day).toISOString().split('T')[0],
      done:false, createdAt: new Date(now-15*day).toISOString()
    },
    {
      id:now-2, title:'Complete all assigned problem sets',
      detail:'Consistency beats cramming.', subject: subjects[1]||subjects[0],
      progress:18, target:30, unit:'problems',
      deadline: new Date(now + 20*day).toISOString().split('T')[0],
      done:false, createdAt: new Date(now-10*day).toISOString()
    },
    {
      id:now-3, title:'Build one side project this semester',
      detail:'Portfolio is everything.', subject:'Projects',
      progress:100, target:100, unit:'%',
      deadline:'', done:true, createdAt: new Date(now-30*day).toISOString()
    },
  ]

  // Generate vault items
  const vault = [
    { id:now-1, title:'Big O Complexity Cheatsheet', subject:subjects[2]||subjects[0], body:'O(1) → constant. O(log n) → binary search. O(n) → linear scan. O(n log n) → merge sort. O(n²) → nested loops. O(2ⁿ) → recursive fibonacci.', tags:['reference','algorithms'], files:[], type:'note', createdAt:new Date(now-8*day).toISOString() },
    { id:now-2, title:'Kinematics Formula Sheet', subject:subjects[1]||subjects[0], body:'v = u + at | s = ut + ½at² | v² = u² + 2as | s = ½(u+v)t', tags:['formulas','physics'], files:[], type:'note', createdAt:new Date(now-12*day).toISOString() },
    { id:now-3, title:'Exam Preparation Strategy', subject:'General', body:'1. Past papers are gold. 2. Teach concepts aloud to yourself. 3. Spaced repetition beats cramming. 4. Sleep is consolidation. 5. Start with hardest topic when fresh.', tags:['strategy','tips'], files:[], type:'note', createdAt:new Date(now-5*day).toISOString() },
    { id:now-4, title:'Integration Techniques', subject:subjects[0], body:'By parts: ∫u dv = uv − ∫v du. Substitution: let u = f(x). Partial fractions for rational functions. Trig identities for trig integrals.', tags:['calculus','math'], files:[], type:'note', createdAt:new Date(now-3*day).toISOString() },
  ]

  // Generate feed posts
  const feed = [
    { id:now-1, author:profile.name||'You', username:profile.username||'you', university:profile.university||'', subject:subjects[0], type:'win', text:'Just solved 15 problems in 2 hours straight. The focus was insane today. RAGE mode activated 🔥', files:[], createdAt:new Date(now-2*day).toISOString(), respect:7, comments:[] },
    { id:now-2, author:profile.name||'You', username:profile.username||'you', university:profile.university||'', subject:subjects[1]||subjects[0], type:'study_log', text:`Pulled a 3-hour session on ${subjects[1]||subjects[0]} today. Covered kinematics and circular motion. Notes in the Vault.`, files:[], createdAt:new Date(now-4*day).toISOString(), respect:4, comments:[] },
    { id:now-3, author:profile.name||'You', username:profile.username||'you', university:profile.university||'', subject:'General', type:'motivation', text:'"You don\'t rise to the level of your goals, you fall to the level of your systems." — Building my system one day at a time. Day 12 of consistent study.', files:[], createdAt:new Date(now-7*day).toISOString(), respect:11, comments:[] },
  ]

  // Heatmap
  const heatmap = {}
  sessions.forEach(s => {
    const d = new Date(s.startedAt)
    const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
    heatmap[key] = (heatmap[key]||0) + Math.round(s.secs/60)
  })

  // Timetable
  const timetable = {
    Monday:    [{ id:1, time:'09:00', subject:subjects[0], duration:90, note:'Morning session', alarm:true },{ id:2, time:'14:00', subject:subjects[1]||subjects[0], duration:60, note:'Afternoon review', alarm:false }],
    Tuesday:   [{ id:3, time:'10:00', subject:subjects[2]||subjects[0], duration:120, note:'Lab problems', alarm:true }],
    Wednesday: [{ id:4, time:'09:00', subject:subjects[0], duration:90, note:'Problem solving', alarm:true },{ id:5, time:'19:00', subject:'Revision', duration:60, note:'Daily review', alarm:false }],
    Thursday:  [{ id:6, time:'11:00', subject:subjects[1]||subjects[0], duration:90, note:'Core concepts', alarm:true }],
    Friday:    [{ id:7, time:'09:00', subject:subjects[0], duration:120, note:'Weekly mock test', alarm:true }],
    Saturday:  [{ id:8, time:'10:00', subject:'Revision', duration:180, note:'Full revision session', alarm:true }],
    Sunday:    [],
  }

  return {
    profile: { ...blank().profile, ...profile},
    sessions,
    habits,
    goals,
    vault,
    feed,
    timetable,
    connections: [],
    squad: { name:'', members:[], chat:[] },
    challenges: [],
    aiChats: { sessions:[], currentId:null },
    weeklyReports: [],
    streaks: { study: 12, lastStudyDate: today(), habit:0, lastHabitDate:null },
    pomodoro: { sessions: 8, totalFocusMins: 200, history: [] },
    flashcards: [
      { id:now-1, name:'Data Structures Quick Reference', subject:subjects[2]||subjects[0], color:'#E85D04',
        cards:[
          { id:1, front:'What is a Stack?', back:'LIFO (Last In First Out) data structure. Operations: push, pop, peek. Used in: undo/redo, call stack, DFS.', difficulty:2, lastReviewed:new Date(now-2*day).toISOString(), nextReview:new Date(now+3*day).toISOString(), streak:3 },
          { id:2, front:'What is a Queue?', back:'FIFO (First In First Out). Operations: enqueue, dequeue. Used in: BFS, task scheduling, print queue.', difficulty:1, lastReviewed:new Date(now-1*day).toISOString(), nextReview:new Date(now+1*day).toISOString(), streak:1 },
          { id:3, front:'Binary Search time complexity?', back:'O(log n) — halves the search space each step. Requires sorted array.', difficulty:2, lastReviewed:null, nextReview:new Date(now).toISOString(), streak:0 },
        ],
        createdAt: new Date(now-5*day).toISOString()
      }
    ],
    exams: [
      { id:now-1, name:'Mid-Semester Mathematics', subject:subjects[0], date: new Date(now+18*day).toISOString().split('T')[0], time:'10:00', venue:'Exam Hall B', syllabus:['Calculus — Integration','Differential Equations','Linear Algebra'], done:false, priority:'high' },
      { id:now-2, name:`${subjects[1]||'Physics'} Unit Test`, subject:subjects[1]||subjects[0], date: new Date(now+6*day).toISOString().split('T')[0], time:'14:00', venue:'Room 204', syllabus:['Kinematics','Newton\'s Laws','Work & Energy'], done:false, priority:'high' },
    ],
    journal: [
      { id:now-1, date:new Date(now-1*day).toDateString(), mood:7, moodLabel:'Good', text:'Solid day. Got through 2 chapters and actually understood the content instead of just reading it. The pomodoro method is working really well for me.', wins:['Finished chapter 3','Solved 5 problems without hints'], struggles:['Got distracted after lunch for 30 mins'], gratitude:['Good study environment','Strong coffee'], studyRating:7, aiReflection:'', createdAt:new Date(now-1*day).toISOString() },
      { id:now-2, date:new Date(now-3*day).toDateString(), mood:5, moodLabel:'Okay', text:'Average day. Couldn\'t concentrate well in the morning but recovered in the evening session. Need to fix my sleep schedule.', wins:['Evening session was productive'], struggles:['Morning focus was terrible','Procrastinated for 2 hours'], gratitude:['Made progress despite slow start'], studyRating:5, aiReflection:'', createdAt:new Date(now-3*day).toISOString() },
    ],
    heatmap,
    leaderboard: {},
    notes: {},
  }
}

const applyTheme = (name) => {
  const vars = THEMES[name] || THEMES.dark
  const el = document.documentElement
  Object.entries(vars).forEach(([k, v]) => el.style.setProperty(k, v))
}

export function AppProvider({ children }) {
  const [user, setUserState] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ro_user')) } catch { return null }
  })
  const [ready, setReady] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ro_ready')) || false } catch { return false }
  })
  const [data, setData] = useState(() => {
    try { const d = JSON.parse(localStorage.getItem('ro_data')); return d ? { ...blank(), ...d } : blank() } catch { return blank() }
  })
  const [theme, setThemeState] = useState(() => localStorage.getItem('ro_theme') || 'dark')
  const [cmdOpen, setCmdOpen] = useState(false)
  
  const [photoState, setPhotoState] = useState(() => {
    try { return localStorage.getItem('ro_photo') || null } catch { return null }
  })

  const [alarmSettingsState, setAlarmSettingsState] = useState(() => {
    try { 
      const parsed = JSON.parse(localStorage.getItem('ro_alarm'));
      return parsed || { sound: 'bell', customAudio: null, volume: 0.8, enabled: true };
    } catch { 
      return { sound: 'bell', customAudio: null, volume: 0.8, enabled: true };
    }
  })

  const isGuest = user?.isGuest === true

  useEffect(() => { applyTheme(theme) }, [theme])

  useEffect(() => {
    if (!isGuest && user) localStorage.setItem('ro_user', JSON.stringify(user))
  }, [user, isGuest])

  useEffect(() => {
    if (!isGuest) localStorage.setItem('ro_ready', JSON.stringify(ready))
  }, [ready, isGuest])

  useEffect(() => {
    if (!isGuest) localStorage.setItem('ro_data', JSON.stringify(data))
  }, [data, isGuest])

  const setTheme = useCallback((name) => {
    setThemeState(name)
    localStorage.setItem('ro_theme', name)
    applyTheme(name)
  }, [])

  const setUser = useCallback((fn) => {
    setUserState(prev => typeof fn === 'function' ? fn(prev) : fn)
  }, [])

  const set = useCallback((key, val) => {
    setData(prev => ({ ...prev, [key]: typeof val === 'function' ? val(prev[key]) : val }))
  }, [])

  const setPhoto = useCallback((base64) => {
    setPhotoState(base64)
    if (base64) localStorage.setItem('ro_photo', base64)
    else localStorage.removeItem('ro_photo')
  }, [])

  const setAlarmSettings = useCallback((settings) => {
    setAlarmSettingsState(settings)
    localStorage.setItem('ro_alarm', JSON.stringify(settings))
  }, [])

  const logout = useCallback(() => {
    setUserState(null)
    setReady(false)
    setData(blank())
    setPhotoState(null)
    setAlarmSettingsState({ sound: 'bell', customAudio: null, volume: 0.8, enabled: true })
    localStorage.removeItem('ro_user')
    localStorage.removeItem('ro_ready')
    localStorage.removeItem('ro_data')
    localStorage.removeItem('ro_photo')
    localStorage.removeItem('ro_alarm')
  }, [])

  const playAlarm = useCallback((overrideSettings) => {
    const settings = overrideSettings || alarmSettingsState
    if (!settings.enabled) return

    if (settings.sound === 'custom' && settings.customAudio) {
      const audio = new Audio(settings.customAudio)
      audio.volume = settings.volume
      audio.play().catch(()=>{})
      return
    }

    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    if (!ctx) return
    const gain = ctx.createGain()
    gain.connect(ctx.destination)
    gain.gain.setValueAtTime(settings.volume * 0.4, ctx.currentTime)

    const sounds = {
      bell: () => {
        const osc = ctx.createOscillator()
        osc.connect(gain)
        osc.type = 'sine'
        osc.frequency.setValueAtTime(880, ctx.currentTime)
        osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.5)
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.5)
        osc.start(); osc.stop(ctx.currentTime + 1.5)
      },
      digital: () => {
        [0, 0.15, 0.30].forEach(offset => {
          const osc = ctx.createOscillator()
          osc.connect(gain)
          osc.type = 'square'
          osc.frequency.setValueAtTime(1200, ctx.currentTime + offset)
          osc.start(ctx.currentTime + offset)
          osc.stop(ctx.currentTime + offset + 0.1)
        })
      },
      nature: () => {
        const buffer = ctx.createBuffer(1, ctx.sampleRate * 1.5, ctx.sampleRate)
        const data = buffer.getChannelData(0)
        for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * 0.15
        const source = ctx.createBufferSource()
        source.buffer = buffer
        const filter = ctx.createBiquadFilter()
        filter.type = 'bandpass'
        filter.frequency.value = 800
        source.connect(filter)
        filter.connect(gain)
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.5)
        source.start()
      },
      gong: () => {
        const osc = ctx.createOscillator()
        osc.connect(gain)
        osc.type = 'sine'
        osc.frequency.setValueAtTime(220, ctx.currentTime)
        osc.frequency.exponentialRampToValueAtTime(110, ctx.currentTime + 2)
        gain.gain.setValueAtTime(settings.volume * 0.6, ctx.currentTime)
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 3)
        osc.start(); osc.stop(ctx.currentTime + 3)
      }
    }

    const fn = sounds[settings.sound]
    if (fn) fn()
  }, [alarmSettingsState])

  const quote = QUOTES[Math.floor(Math.random() * QUOTES.length)]

  const rageScore = Math.min(1000,
    Math.floor(
      (data.sessions || []).reduce((a, s) => a + (s.secs || 0), 0) / 300
      + (data.goals || []).filter(g => g.done).length * 50
      + (data.vault || []).length * 5
      + (data.feed || []).length * 3
      + (data.streaks?.study || 0) * 10
      + (data.habits || []).filter(h => h.doneDate === today()).length * 8
      + (data.pomodoro?.sessions || 0) * 4
      + (data.flashcards || []).reduce((a, d) => a + (d.cards || []).length, 0) * 2
      + (data.journal || []).length * 6
      + (data.exams || []).filter(e => !e.done).length * 3
    )
  )

  return (
    <Ctx.Provider value={{ 
      user, setUser, ready, setReady, data, set, logout, quote, rageScore, 
      theme, setTheme, cmdOpen, setCmdOpen, photo: photoState, setPhoto, 
      alarmSettings: alarmSettingsState, setAlarmSettings, playAlarm 
    }}>
      {children}
    </Ctx.Provider>
  )
}
