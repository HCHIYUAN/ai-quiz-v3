import React, { useState, useEffect, useRef } from 'react'
import { db } from '../firebase'
import { ref, onValue, set } from 'firebase/database'
import { QUESTIONS, getLevel } from '../data/questions'

const TIMER  = 10
const COLORS = ['#6366F1','#EC4899','#F59E0B','#10B981']
const LABELS = ['A','B','C','D']

function Ring({ left }) {
  const r = 28, c = 2 * Math.PI * r
  const pct = left / TIMER
  const col = left > 5 ? '#10B981' : left > 2 ? '#F59E0B' : '#EF4444'
  return (
    <svg width={72} height={72} style={{ transform:'rotate(-90deg)', flexShrink:0 }}>
      <circle cx={36} cy={36} r={r} fill="none" stroke="rgba(255,255,255,.12)" strokeWidth={6}/>
      <circle cx={36} cy={36} r={r} fill="none" stroke={col} strokeWidth={6}
        strokeDasharray={`${c*pct} ${c}`} strokeLinecap="round"
        style={{ transition:'stroke-dasharray .25s linear, stroke .3s' }}/>
      <text x={36} y={36} textAnchor="middle" dominantBaseline="central"
        style={{ transform:'rotate(90deg)', transformOrigin:'36px 36px',
          fill:col, fontSize:22, fontWeight:900, fontFamily:'system-ui' }}>
        {left}
      </text>
    </svg>
  )
}

export default function PlayerPage() {
  const [phase, setPhase]       = useState('join')
  const [name,  setName]        = useState('')
  const [pid]                   = useState(() => 'p_' + Math.random().toString(36).slice(2,8))
  const [game,  setGame]        = useState(null)
  const [selected, setSelected] = useState(null)
  const [answers, setAnswers]   = useState({})
  const [joined, setJoined]     = useState(false)
  const [timeLeft, setTimeLeft] = useState(TIMER)
  const [timeUp, setTimeUp]     = useState(false)
  const prevQ = useRef(null)
  const timerRef = useRef(null)

  // ── Firebase listener ──
  useEffect(() => {
    if (!joined) return
    return onValue(ref(db, 'game'), snap => {
      const g = snap.val()
      setGame(g)
      if (!g) return
      const q = g.currentQ ?? 0
      if (prevQ.current !== q) {
        prevQ.current = q
        setSelected(null)
        setTimeUp(false)
      }
      if (g.state === 'waiting')    setPhase('waiting')
      if (g.state === 'question')   setPhase(p => p === 'answered' ? 'answered' : 'question')
      if (g.state === 'reveal')     setPhase('reveal')
      if (g.state === 'leaderboard') setPhase('leaderboard')
    })
  }, [joined])

  // ── Timer ──
  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current)
    if (phase !== 'question' || !game?.startTime) return
    setTimeUp(false)
    const tick = () => {
      const left = Math.max(0, TIMER - Math.floor((Date.now() - game.startTime) / 1000))
      setTimeLeft(left)
      if (left === 0) { setTimeUp(true); clearInterval(timerRef.current) }
    }
    tick()
    timerRef.current = setInterval(tick, 250)
    return () => clearInterval(timerRef.current)
  }, [phase, game?.startTime, game?.currentQ])

  // ── Actions ──
  async function join() {
    if (!name.trim()) return
    await set(ref(db, `players/${pid}`), { name: name.trim(), joinTime: Date.now() })
    setJoined(true)
    setPhase('waiting')
  }

  async function answer(i) {
    if (selected !== null || timeUp) return
    const qi = game?.currentQ ?? 0
    setSelected(i)
    setAnswers(prev => ({ ...prev, [qi]: i }))
    setPhase('answered')
    await set(ref(db, `answers/${qi}/${pid}`), i)
  }

  const qi  = game?.currentQ ?? 0
  const q   = QUESTIONS[qi]
  const myScore = QUESTIONS.filter((qq, i) => answers[i] === qq.ans).length
  const lv  = getLevel(myScore)

  // ── JOIN ──
  if (phase === 'join') return (
    <div style={{ minHeight:'100dvh', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:24, background:'linear-gradient(135deg,#4F46E5,#7C3AED)' }}>
      <div style={{ fontSize:72, marginBottom:12 }}>🧠</div>
      <div style={{ color:'#fff', fontSize:28, fontWeight:900, marginBottom:4 }}>AI 知識大考驗</div>
      <div style={{ color:'rgba(255,255,255,.7)', fontSize:16, marginBottom:32 }}>輸入名字加入</div>
      <input value={name} onChange={e=>setName(e.target.value)} onKeyDown={e=>e.key==='Enter'&&join()}
        placeholder="你的名字" maxLength={10} autoFocus
        style={{ width:'100%', maxWidth:320, background:'rgba(255,255,255,.15)', color:'#fff', border:'2px solid rgba(255,255,255,.3)', borderRadius:16, padding:'14px 20px', fontSize:22, textAlign:'center', outline:'none', fontFamily:'inherit', marginBottom:16 }}/>
      <button onClick={join} disabled={!name.trim()}
        style={{ width:'100%', maxWidth:320, background:name.trim()?'#fff':'rgba(255,255,255,.25)', color:name.trim()?'#4F46E5':'#fff', border:'none', borderRadius:16, padding:16, fontSize:20, fontWeight:800, cursor:name.trim()?'pointer':'default', fontFamily:'inherit' }}>
        加入遊戲 →
      </button>
    </div>
  )

  // ── WAITING ──
  if (phase === 'waiting') return (
    <div style={{ minHeight:'100dvh', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:32, background:'linear-gradient(135deg,#4F46E5,#7C3AED)', color:'#fff', textAlign:'center' }}>
      <div style={{ fontSize:80, marginBottom:20 }}>⏳</div>
      <div style={{ fontSize:28, fontWeight:800, marginBottom:8 }}>等待開始...</div>
      <div style={{ fontSize:20, color:'rgba(255,255,255,.75)' }}>Hi，<b>{name}</b>！準備好了嗎？</div>
      <div style={{ fontSize:16, color:'rgba(255,255,255,.5)', marginTop:8 }}>主持人開始後題目會出現</div>
    </div>
  )

  // ── QUESTION ──
  if ((phase === 'question' || phase === 'question') && q) return (
    <div style={{ minHeight:'100dvh', display:'flex', flexDirection:'column', background:'#0F172A', padding:16 }}>
      {/* header */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:14 }}>
        <div>
          <div style={{ color:'#818CF8', fontSize:13 }}>{q.cat}</div>
          <div style={{ color:'rgba(255,255,255,.4)', fontSize:13 }}>Q{qi+1} / {QUESTIONS.length}</div>
        </div>
        <Ring left={timeLeft}/>
      </div>

      {/* time up banner */}
      {timeUp && (
        <div style={{ background:'#EF4444', borderRadius:12, padding:'10px', textAlign:'center', marginBottom:12 }}>
          <span style={{ color:'#fff', fontWeight:800, fontSize:17 }}>⏰ 時間到！</span>
        </div>
      )}

      {/* question */}
      <div style={{ background:'rgba(255,255,255,.07)', borderRadius:18, padding:'18px', marginBottom:16 }}>
        <p style={{ color:'#fff', fontSize:21, fontWeight:700, lineHeight:1.5, margin:0 }}>{q.q}</p>
      </div>

      {/* options */}
      <div style={{ display:'flex', flexDirection:'column', gap:12, flex:1 }}>
        {q.opts.map((opt, i) => {
          const isSel = selected === i
          const dimmed = (selected !== null && !isSel) || (timeUp && selected === null)
          return (
            <button key={i} onClick={() => answer(i)}
              disabled={selected !== null || timeUp}
              style={{ display:'flex', alignItems:'center', gap:14, padding:'17px 18px', borderRadius:18,
                border:`2px solid ${COLORS[i]}`, background:isSel?COLORS[i]:COLORS[i]+'33',
                opacity:dimmed?0.3:1, cursor:(selected!==null||timeUp)?'default':'pointer',
                textAlign:'left', fontFamily:'inherit', transition:'all .15s' }}>
              <span style={{ width:42, height:42, borderRadius:'50%', background:isSel?'rgba(255,255,255,.3)':COLORS[i], color:'#fff', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:900, fontSize:19, flexShrink:0 }}>
                {LABELS[i]}
              </span>
              <span style={{ fontSize:18, fontWeight:600, color:'#fff', lineHeight:1.3 }}>{opt}</span>
            </button>
          )
        })}
      </div>
    </div>
  )

  // ── ANSWERED ──
  if (phase === 'answered' && q) return (
    <div style={{ minHeight:'100dvh', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:32, background:'linear-gradient(135deg,#0F172A,#1E1B4B)', color:'#fff', textAlign:'center' }}>
      <div style={{ fontSize:88, marginBottom:20 }}>✅</div>
      <div style={{ fontSize:26, fontWeight:800, marginBottom:14 }}>已作答！</div>
      <div style={{ background:'rgba(255,255,255,.1)', borderRadius:16, padding:'14px 24px', marginBottom:10 }}>
        <div style={{ color:'#818CF8', fontSize:14, marginBottom:4 }}>你選了</div>
        <div style={{ color:'#fff', fontWeight:700, fontSize:19 }}>{LABELS[selected]}  {q.opts[selected]}</div>
      </div>
      <div style={{ color:'rgba(255,255,255,.45)', fontSize:15, marginTop:10 }}>等待主持人公布答案...</div>
    </div>
  )

  // ── REVEAL ──
  if (phase === 'reveal' && q) {
    const ok = selected === q.ans
    const na = selected === null
    const bg = na ? '#1E293B' : ok ? '#065F46' : '#7F1D1D'
    return (
      <div style={{ minHeight:'100dvh', display:'flex', flexDirection:'column', padding:20, background:bg, color:'#fff' }}>
        <div style={{ textAlign:'center', padding:'24px 0 18px' }}>
          <div style={{ fontSize:88, marginBottom:10 }}>{na?'⏭️':ok?'🎉':'😢'}</div>
          <div style={{ fontSize:30, fontWeight:900 }}>{na?'未作答':ok?'答對了！':'答錯了...'}</div>
        </div>
        <div style={{ background:'rgba(255,255,255,.12)', borderRadius:16, padding:'14px 18px', marginBottom:10 }}>
          <div style={{ fontSize:13, color:'rgba(255,255,255,.6)', marginBottom:6 }}>✅ 正確答案</div>
          <div style={{ fontSize:19, fontWeight:700 }}>{LABELS[q.ans]}.  {q.opts[q.ans]}</div>
        </div>
        {!na && !ok && (
          <div style={{ background:'rgba(0,0,0,.2)', borderRadius:16, padding:'13px 18px', marginBottom:10 }}>
            <div style={{ fontSize:13, color:'rgba(255,255,255,.5)', marginBottom:6 }}>❌ 你的答案</div>
            <div style={{ fontSize:17 }}>{LABELS[selected]}.  {q.opts[selected]}</div>
          </div>
        )}
        <div style={{ background:'rgba(255,255,255,.08)', borderRadius:16, padding:'14px 18px' }}>
          <div style={{ fontSize:15, lineHeight:1.65 }}>💡 {q.exp}</div>
        </div>
      </div>
    )
  }

  // ── LEADERBOARD ──
  if (phase === 'leaderboard') {
    const cats = ['📱 日常應用篇','💼 工作應用篇','🧠 進階知識篇','⚙️ 技術深度篇']
    return (
      <div style={{ minHeight:'100dvh', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:24, background:'linear-gradient(135deg,#1E1B4B,#0F172A)', color:'#fff', textAlign:'center' }}>
        <div style={{ fontSize:80, marginBottom:8 }}>{lv.emoji}</div>
        <div style={{ fontSize:24, fontWeight:800, marginBottom:4 }}>{name}</div>
        <div style={{ fontSize:80, fontWeight:900, color:lv.color, lineHeight:1 }}>{myScore}</div>
        <div style={{ fontSize:18, color:'rgba(255,255,255,.45)', marginBottom:10 }}>/ {QUESTIONS.length} 題</div>
        <div style={{ fontSize:22, fontWeight:800, color:lv.color, marginBottom:6 }}>{lv.name}</div>
        <div style={{ fontSize:15, color:'rgba(255,255,255,.55)', marginBottom:24 }}>{lv.desc}</div>
        <div style={{ width:'100%', maxWidth:340 }}>
          {cats.map((cat, ci) => {
            const cqs = QUESTIONS.filter(qq => qq.cat === cat)
            return (
              <div key={cat} style={{ marginBottom:12, textAlign:'left' }}>
                <div style={{ color:'rgba(255,255,255,.45)', fontSize:12, marginBottom:6 }}>{cat}</div>
                <div style={{ display:'flex', gap:8 }}>
                  {cqs.map(qq => {
                    const gi = QUESTIONS.indexOf(qq)
                    const mine = answers[gi]
                    return (
                      <div key={gi} style={{ width:40, height:40, borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', fontSize:15, fontWeight:700,
                        background: mine===undefined?'#1E293B': mine===qq.ans?'#10B981':'#EF4444', color:'#fff' }}>
                        {mine===undefined?'?': mine===qq.ans?'✓':'✗'}
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  return null
}
