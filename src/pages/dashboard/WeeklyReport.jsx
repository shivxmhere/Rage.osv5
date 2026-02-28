import { useState, useMemo } from 'react'
import { useApp, today } from '../../context/AppContext'
import { PTitle, Card, Btn, Stat, Empty, Badge, Spinner } from '../../components/UI'

const SECTIONS = ['Overview', 'Wins', 'Areas for Growth', 'Recommendations', 'Next Week Goals']

export default function WeeklyReport() {
  const { data, set, rageScore } = useApp()
  const reports = data.weeklyReports || []
  const sessions = data.sessions || []
  const goals = data.goals || []
  const habits = data.habits || []
  const journal = data.journal || []
  const pomodoro = data.pomodoro || {}
  const flashcards = data.flashcards || []

  const [loading, setLoading] = useState(false)
  const [selectedReport, setSelectedReport] = useState(null)

  // Calculate this week's stats
  const weekStats = useMemo(() => {
    const now = new Date()
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    const weekSessions = sessions.filter(s => new Date(s.date) >= weekAgo)
    const totalMins = weekSessions.reduce((a, s) => a + (s.duration || 0), 0)
    const totalHours = (totalMins / 60).toFixed(1)
    const subjects = [...new Set(weekSessions.map(s => s.subject).filter(Boolean))]
    const goalsCompleted = goals.filter(g => g.status === 'completed' && g.completedDate && new Date(g.completedDate) >= weekAgo).length
    const journalEntries = journal.filter(j => new Date(j.date) >= weekAgo).length
    const avgMood = journal.filter(j => new Date(j.date) >= weekAgo).reduce((a, j) => a + (j.mood || 5), 0) / Math.max(journalEntries, 1)
    const pomodoroSessions = pomodoro.history ? pomodoro.history.filter(h => new Date(h.date) >= weekAgo).length : 0
    const habitsCompleted = habits.reduce((a, h) => a + (h.log || []).filter(d => new Date(d) >= weekAgo).length, 0)
    const flashcardReviews = flashcards.reduce((a, deck) => a + (deck.cards || []).filter(c => c.lastReviewed && new Date(c.lastReviewed) >= weekAgo).length, 0)

    return {
      totalSessions: weekSessions.length,
      totalHours,
      totalMins,
      subjects,
      goalsCompleted,
      journalEntries,
      avgMood: avgMood.toFixed(1),
      pomodoroSessions,
      habitsCompleted,
      flashcardReviews,
      streak: data.streaks?.study || 0,
    }
  }, [sessions, goals, journal, pomodoro, habits, flashcards, data.streaks])

  const hasEnoughData = weekStats.totalSessions > 0

  const generateReport = async () => {
    if (!hasEnoughData) return
    setLoading(true)

    const prompt = `Generate a detailed, encouraging weekly study report for a student. Use the following data:

WEEK STATS:
- Study sessions: ${weekStats.totalSessions}
- Total hours: ${weekStats.totalHours}h
- Subjects studied: ${weekStats.subjects.join(', ') || 'None logged'}
- Goals completed: ${weekStats.goalsCompleted}
- Journal entries: ${weekStats.journalEntries}
- Average mood: ${weekStats.avgMood}/10
- Pomodoro sessions: ${weekStats.pomodoroSessions}
- Habits completed: ${weekStats.habitsCompleted}
- Flashcard reviews: ${weekStats.flashcardReviews}
- Current streak: ${weekStats.streak} days
- RAGE Score: ${rageScore}/1000

FORMAT YOUR RESPONSE EXACTLY LIKE THIS (use these exact headers):
## Overview
[2-3 sentences summarizing the week]

## Wins
[3-4 bullet points of achievements]

## Areas for Growth
[2-3 bullet points of areas to improve]

## Recommendations
[3-4 specific, actionable recommendations]

## Next Week Goals
[3-4 suggested goals for next week]

Be encouraging, specific, and reference actual numbers. Use emoji sparingly.`

    try {
      const apiKey = localStorage.getItem('ro_claude_key')
      let text = ''

      if (apiKey) {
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
            messages: [{ role: 'user', content: prompt }],
          })
        })
        const d = await res.json()
        text = d.content?.[0]?.text || ''
      }

      if (!text) {
        // Smart fallback
        const hours = parseFloat(weekStats.totalHours)
        const mood = parseFloat(weekStats.avgMood)
        text = `## Overview
${hours > 10 ? 'An incredible week of focused studying!' : hours > 5 ? 'A solid week with good study consistency.' : 'A lighter week — every session still counts!'} You logged ${weekStats.totalHours} hours across ${weekStats.totalSessions} sessions${weekStats.subjects.length > 0 ? `, covering ${weekStats.subjects.join(', ')}` : ''}. Your RAGE Score sits at ${rageScore}/1000.

## Wins
- 📚 Completed ${weekStats.totalSessions} study sessions (${weekStats.totalHours}h total)
${weekStats.pomodoroSessions > 0 ? `- ⏱️ Crushed ${weekStats.pomodoroSessions} Pomodoro sessions — great focus discipline` : '- 💡 Tip: Try the Pomodoro timer next week for better focus blocks'}
${weekStats.goalsCompleted > 0 ? `- 🎯 Achieved ${weekStats.goalsCompleted} goal${weekStats.goalsCompleted > 1 ? 's' : ''} — amazing progress!` : '- 🎯 Active goals are in motion — keep pushing toward completion'}
${weekStats.streak > 3 ? `- 🔥 Maintained a ${weekStats.streak}-day streak — consistency is key!` : '- 🌱 Building study habits — consistency will come with time'}

## Areas for Growth
${hours < 5 ? '- Consider increasing study time to 1-2 hours daily for better results' : '- Watch for burnout signs if averaging over 3 hours daily'}
${weekStats.journalEntries < 3 ? '- Try journaling more often — it helps process what you learn and track mood patterns' : '- Great journaling habit! Consider adding more detail to reflections'}
${weekStats.flashcardReviews < 10 ? '- Flashcard reviews are low — spaced repetition dramatically improves retention' : '- Solid flashcard practice — keep the spaced repetition going'}

## Recommendations
- ${hours < 5 ? 'Set a daily minimum of 45 minutes of focused study' : 'Maintain your current pace but add variety in study methods'}
- ${weekStats.pomodoroSessions < 5 ? 'Use the Pomodoro timer for at least 3 sessions this week' : 'Try extending focus periods to 45-minute blocks'}
- ${mood < 6 ? 'Your mood has been lower — prioritize self-care and breaks between sessions' : 'Your mood is positive — channel that energy into your hardest subjects'}
- Review your weakest subject first thing in the morning when energy is highest

## Next Week Goals
- Study at least ${Math.max(Math.ceil(hours * 1.2), 5)} hours total
- Complete ${Math.max(weekStats.pomodoroSessions + 2, 5)} Pomodoro sessions
- ${weekStats.goalsCompleted > 0 ? 'Complete 1 more goal than this week' : 'Make progress on at least 1 active goal'}
- Journal at least 4 days to maintain self-awareness`
      }

      // Parse sections
      const parsedSections = {}
      SECTIONS.forEach(sec => {
        const regex = new RegExp(`## ${sec}\\n([\\s\\S]*?)(?=## |$)`)
        const match = text.match(regex)
        parsedSections[sec] = match ? match[1].trim() : ''
      })

      const report = {
        id: Date.now(),
        date: today(),
        weekOf: `${new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toLocaleDateString()} — ${new Date().toLocaleDateString()}`,
        stats: { ...weekStats },
        sections: parsedSections,
        rageScore,
        raw: text,
      }

      set('weeklyReports', [report, ...reports])
      setSelectedReport(report)
    } catch (err) {
      console.error(err)
    }
    setLoading(false)
  }

  const saveToVault = (report) => {
    const vault = data.vault || []
    set('vault', [{
      id: Date.now(),
      title: `Weekly Report — ${report.weekOf}`,
      content: report.raw,
      category: 'Saved',
      tags: ['weekly-report'],
      date: today(),
    }, ...vault])
  }

  const active = selectedReport || reports[0]

  return (
    <div className="fade-in">
      <PTitle sub="AI-generated weekly study analysis and recommendations">WEEKLY REPORT</PTitle>

      {/* This week stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:12, marginBottom:20 }}>
        <Stat label="Sessions" value={weekStats.totalSessions} color="var(--orange)" />
        <Stat label="Hours" value={weekStats.totalHours} color="var(--blue)" />
        <Stat label="Pomodoros" value={weekStats.pomodoroSessions} color="var(--green)" />
        <Stat label="Goals Done" value={weekStats.goalsCompleted} color="var(--purple)" />
        <Stat label="Avg Mood" value={weekStats.avgMood} color="var(--yellow)" />
      </div>

      {/* Generate button */}
      <div style={{ display:'flex', gap:8, marginBottom:20, alignItems:'center' }}>
        <Btn onClick={generateReport} disabled={loading || !hasEnoughData}>
          {loading ? '⏳ Generating...' : '🤖 Generate Weekly Report'}
        </Btn>
        {!hasEnoughData && <span style={{ fontSize:'0.75rem', color:'var(--red)' }}>Not enough data — study more this week to generate a report</span>}
        {reports.length > 0 && <span style={{ fontSize:'0.7rem', color:'var(--muted)', fontFamily:'Space Mono', marginLeft:'auto' }}>{reports.length} report{reports.length > 1 ? 's' : ''} saved</span>}
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'200px 1fr', gap:16 }}>
        {/* Report history sidebar */}
        <div>
          <div style={{ fontSize:'0.65rem', fontFamily:'Space Mono', color:'var(--muted)', marginBottom:8, letterSpacing:1 }}>HISTORY</div>
          {reports.length === 0 ? (
            <div style={{ fontSize:'0.75rem', color:'var(--muted)' }}>No reports yet</div>
          ) : (
            reports.slice(0, 8).map(r => (
              <div key={r.id} onClick={() => setSelectedReport(r)} style={{
                padding:'8px 10px', cursor:'pointer', borderRadius:4, marginBottom:4,
                background: active?.id === r.id ? 'rgba(232,93,4,0.1)' : 'transparent',
                border: active?.id === r.id ? '1px solid var(--orange)' : '1px solid transparent',
              }}>
                <div style={{ fontSize:'0.8rem', fontWeight: active?.id === r.id ? 700 : 400 }}>{r.date}</div>
                <div style={{ fontSize:'0.6rem', color:'var(--muted)', fontFamily:'Space Mono' }}>Score: {r.rageScore}</div>
              </div>
            ))
          )}
        </div>

        {/* Report display */}
        <div>
          {loading && (
            <Card style={{ textAlign:'center', padding:40 }}>
              <Spinner size={32} />
              <div style={{ marginTop:12, color:'var(--muted)' }}>Analyzing your week...</div>
            </Card>
          )}

          {!loading && !active && (
            <Empty icon="📊" title="No reports generated" sub="Click 'Generate Weekly Report' to get your AI analysis" />
          )}

          {!loading && active && (
            <div>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:12 }}>
                <div>
                  <div style={{ fontFamily:'Bebas Neue', fontSize:'1.4rem', letterSpacing:2 }}>WEEK OF {active.weekOf}</div>
                  <div style={{ fontSize:'0.7rem', color:'var(--muted)', fontFamily:'Space Mono' }}>RAGE Score: {active.rageScore} · {active.stats?.totalSessions || 0} sessions · {active.stats?.totalHours || 0}h</div>
                </div>
                <Btn small ghost onClick={() => saveToVault(active)}>💾 Save to Vault</Btn>
              </div>

              {SECTIONS.map(sec => {
                const content = active.sections?.[sec]
                if (!content) return null
                const colors = { 'Overview':'var(--blue)', 'Wins':'var(--green)', 'Areas for Growth':'var(--orange)', 'Recommendations':'var(--purple)', 'Next Week Goals':'var(--yellow)' }
                const icons = { 'Overview':'📋', 'Wins':'🏆', 'Areas for Growth':'📈', 'Recommendations':'💡', 'Next Week Goals':'🎯' }
                return (
                  <Card key={sec} style={{ marginBottom:12, borderLeft:`3px solid ${colors[sec] || 'var(--border)'}` }}>
                    <div style={{ display:'flex', gap:8, alignItems:'center', marginBottom:8 }}>
                      <span style={{ fontSize:'1.1rem' }}>{icons[sec]}</span>
                      <div style={{ fontWeight:700, fontSize:'0.95rem' }}>{sec}</div>
                    </div>
                    <div style={{ fontSize:'0.85rem', lineHeight:1.8, whiteSpace:'pre-wrap', color:'var(--text)' }}>
                      {content}
                    </div>
                  </Card>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
