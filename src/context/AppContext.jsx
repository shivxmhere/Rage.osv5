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

const blank = () => ({
  profile: { name:'', username:'', university:'', course:'', year:'', subjects:[], goal:'', goalDetail:'', bio:'', avatar:'', level:'Spark', socialLinks:{ github:'', linkedin:'', twitter:'' }, learningStyle:'', lastCheckinDate:null },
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

  const logout = useCallback(() => {
    setUserState(null)
    setReady(false)
    setData(blank())
    localStorage.removeItem('ro_user')
    localStorage.removeItem('ro_ready')
    localStorage.removeItem('ro_data')
  }, [])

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
    <Ctx.Provider value={{ user, setUser, ready, setReady, data, set, logout, quote, rageScore, theme, setTheme, cmdOpen, setCmdOpen }}>
      {children}
    </Ctx.Provider>
  )
}
