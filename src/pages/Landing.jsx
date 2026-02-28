import { useNavigate } from 'react-router-dom'
import { Btn } from '../components/UI'

const FEATURES = [
  { icon:'📊', title:'RAGE Report', desc:'Analytics, charts, burnout detection — know exactly where you stand.' },
  { icon:'⚡', title:'Study Tracker', desc:'Timer, streaks, heatmap — every minute is logged and visualised.' },
  { icon:'🍅', title:'Pomodoro Timer', desc:'Focus/break cycles with auto-advance and Web Audio bell.' },
  { icon:'🃏', title:'Flashcards', desc:'Create decks, flip cards, spaced repetition quiz mode.' },
  { icon:'📝', title:'Exam Countdown', desc:'Days/hours remaining for every exam, with panic mode.' },
  { icon:'📓', title:'Daily Journal', desc:'Mood tracking, wins, struggles, gratitude, AI reflections.' },
  { icon:'🔥', title:'Academic Feed', desc:'Post study logs, wins, questions, tips. Polls and filters.' },
  { icon:'📚', title:'Knowledge Vault', desc:'Notes, files, wiki-style [[linking]] and backlinks.' },
  { icon:'🎯', title:'Goal System', desc:'OKR goals with milestones, timeline view, daily check-ins.' },
  { icon:'📅', title:'Smart Timetable', desc:'Weekly schedule with browser alarms and quick slot management.' },
  { icon:'🤖', title:'AI Tutor', desc:'Claude-powered study assistant with multi-session chat.' },
  { icon:'🏆', title:'Profile + Badges', desc:'12 unlockable achievements, shareable profile card.' },
]

export default function Landing() {
  const nav = useNavigate()
  return (
    <div style={{ minHeight:'100vh' }}>
      {/* Navbar */}
      <nav style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'18px 40px', borderBottom:'1px solid var(--border)' }}>
        <div style={{ fontFamily:'Bebas Neue', fontSize:'1.6rem', letterSpacing:4, color:'var(--orange)' }}>RAGE OS</div>
        <div style={{ display:'flex', gap:12 }}>
          <Btn ghost small onClick={() => nav('/auth')}>LOGIN</Btn>
          <Btn small onClick={() => nav('/auth')}>SIGN UP</Btn>
        </div>
      </nav>

      {/* Hero */}
      <section className="fade-in" style={{ textAlign:'center', padding:'100px 20px 60px' }}>
        <div style={{ fontFamily:'Space Mono', fontSize:'0.7rem', color:'var(--orange)', letterSpacing:4, marginBottom:16 }}>RISE. ACHIEVE. GROW. EVOLVE.</div>
        <h1 style={{ fontFamily:'Bebas Neue', fontSize:'clamp(3rem,8vw,6rem)', letterSpacing:6, lineHeight:1 }}>
          THE STUDENT
          <br />
          <span style={{ color:'var(--orange)' }}>OPERATING SYSTEM</span>
        </h1>
        <p style={{ maxWidth:560, margin:'24px auto 0', color:'var(--muted)', fontSize:'1rem', lineHeight:1.7 }}>
          RAGE OS v5 replaces 12 apps in one brutal interface. Track, study, reflect, connect — all in a system built for students who refuse to be average.
        </p>
        <div style={{ marginTop:40, display:'flex', gap:16, justifyContent:'center', flexWrap:'wrap' }}>
          <Btn onClick={() => nav('/auth')} style={{ padding:'14px 40px', fontSize:'1rem' }}>START RAGING</Btn>
          <Btn ghost onClick={() => document.getElementById('features')?.scrollIntoView({ behavior:'smooth' })} style={{ padding:'14px 40px', fontSize:'1rem' }}>SEE FEATURES</Btn>
        </div>
      </section>

      {/* Stats strip */}
      <div style={{ display:'flex', justifyContent:'center', gap:40, padding:'30px 20px', flexWrap:'wrap' }}>
        {[['12+','Modules'],['3','Themes'],['1000','Max RAGE Score'],['∞','Potential']].map(([n,l]) => (
          <div key={l} style={{ textAlign:'center' }}>
            <div style={{ fontFamily:'Bebas Neue', fontSize:'2.2rem', color:'var(--orange)' }}>{n}</div>
            <div style={{ fontSize:'0.7rem', color:'var(--muted)', fontFamily:'Space Mono', letterSpacing:1 }}>{l}</div>
          </div>
        ))}
      </div>

      {/* Features */}
      <section id="features" style={{ padding:'60px 40px', maxWidth:1100, margin:'0 auto' }}>
        <h2 style={{ fontFamily:'Bebas Neue', fontSize:'2.5rem', letterSpacing:4, textAlign:'center', marginBottom:40 }}>
          <span style={{ color:'var(--orange)' }}>EVERY MODULE</span> YOU NEED
        </h2>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(280px, 1fr))', gap:16 }}>
          {FEATURES.map(f => (
            <div key={f.title} style={{ background:'var(--card)', border:'1px solid var(--border)', padding:24, transition:'border 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.borderColor='var(--border-hot)'}
              onMouseLeave={e => e.currentTarget.style.borderColor='var(--border)'}>
              <div style={{ fontSize:'1.8rem', marginBottom:10 }}>{f.icon}</div>
              <div style={{ fontFamily:'Bebas Neue', fontSize:'1.2rem', letterSpacing:2, marginBottom:6 }}>{f.title}</div>
              <div style={{ fontSize:'0.8rem', color:'var(--muted)', lineHeight:1.6 }}>{f.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Comparison */}
      <section style={{ padding:'60px 40px', maxWidth:800, margin:'0 auto' }}>
        <h2 style={{ fontFamily:'Bebas Neue', fontSize:'2rem', letterSpacing:4, textAlign:'center', marginBottom:30, color:'var(--orange)' }}>VS THE OLD WAY</h2>
        <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'0.85rem' }}>
          <thead>
            <tr>
              <th style={{ textAlign:'left', padding:12, borderBottom:'1px solid var(--border)', color:'var(--muted)', fontFamily:'Space Mono', fontSize:'0.7rem' }}>FEATURE</th>
              <th style={{ textAlign:'center', padding:12, borderBottom:'1px solid var(--border)', color:'var(--red)' }}>OTHER APPS</th>
              <th style={{ textAlign:'center', padding:12, borderBottom:'1px solid var(--border)', color:'var(--green)' }}>RAGE OS</th>
            </tr>
          </thead>
          <tbody>
            {[
              ['Study Timer','Scattered','Integrated + Heatmap'],
              ['Pomodoro','Separate app','Built-in + Auto-cycle'],
              ['Flashcards','Another app','Spaced repetition inside'],
              ['Exam Tracking','Calendar maybe','Countdown + Panic mode'],
              ['Journal','Yet another app','Mood-tracked + AI reflection'],
              ['Goal Tracking','Spreadsheet','OKR + Milestones'],
              ['AI Help','ChatGPT tab','In-context AI tutor'],
              ['Analytics','Nowhere','Full RAGE Report'],
            ].map(([f,o,r]) => (
              <tr key={f}>
                <td style={{ padding:12, borderBottom:'1px solid var(--border)' }}>{f}</td>
                <td style={{ padding:12, borderBottom:'1px solid var(--border)', textAlign:'center', color:'var(--red)' }}>{o}</td>
                <td style={{ padding:12, borderBottom:'1px solid var(--border)', textAlign:'center', color:'var(--green)' }}>{r}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* CTA */}
      <section style={{ textAlign:'center', padding:'80px 20px' }}>
        <h2 style={{ fontFamily:'Bebas Neue', fontSize:'3rem', letterSpacing:4 }}>STOP BEING <span style={{ color:'var(--orange)' }}>AVERAGE</span></h2>
        <p style={{ color:'var(--muted)', maxWidth:400, margin:'16px auto', fontSize:'0.9rem' }}>Join the students who chose discipline over distraction.</p>
        <Btn onClick={() => nav('/auth')} style={{ padding:'16px 50px', fontSize:'1.1rem', marginTop:20 }}>START NOW — FREE</Btn>
      </section>

      {/* Footer */}
      <footer style={{ padding:'30px 40px', borderTop:'1px solid var(--border)', display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:12 }}>
        <div style={{ fontFamily:'Bebas Neue', fontSize:'1rem', letterSpacing:3, color:'var(--muted)' }}>RAGE OS v5.0</div>
        <div style={{ fontSize:'0.7rem', color:'var(--dim)', fontFamily:'Space Mono' }}>Built for students who do more.</div>
      </footer>
    </div>
  )
}
