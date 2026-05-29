import React, { useState, useEffect, useRef } from 'react'
import { db } from '../firebase'
import { ref, onValue } from 'firebase/database'
import { QRCodeSVG } from 'qrcode.react'
import { QUESTIONS, getLevel } from '../data/questions'

const TIMER  = 10
const COLORS = ['#6366F1','#EC4899','#F59E0B','#10B981']
const LABELS = ['A','B','C','D']

export default function BoardPage() {
  const [game,    setGame]    = useState(null)
  const [players, setPlayers] = useState({})
  const [answers, setAnswers] = useState({})
  const [url,     setUrl]     = useState('')
  const [timeLeft,setTimeLeft]= useState(TIMER)
  const timerRef = useRef(null)

  useEffect(() => {
    setUrl(window.location.origin + '/')
    const u1 = onValue(ref(db,'game'),    s => setGame(s.val()))
    const u2 = onValue(ref(db,'players'), s => setPlayers(s.val()||{}))
    const u3 = onValue(ref(db,'answers'), s => setAnswers(s.val()||{}))
    return () => { u1(); u2(); u3() }
  }, [])

  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current)
    if (game?.state !== 'question' || !game?.startTime) return
    const tick = () => {
      const left = Math.max(0, TIMER - Math.floor((Date.now() - game.startTime) / 1000))
      setTimeLeft(left)
      if (left === 0) clearInterval(timerRef.current)
    }
    tick()
    timerRef.current = setInterval(tick, 250)
    return () => clearInterval(timerRef.current)
  }, [game?.state, game?.startTime, game?.currentQ])

  const state   = game?.state ?? 'waiting'
  const qi      = game?.currentQ ?? 0
  const q       = QUESTIONS[qi]
  const pCount  = Object.keys(players).length
  const aCount  = Object.keys(answers[qi]||{}).length
  const timerPct= timeLeft / TIMER
  const timerCol= timeLeft > 5 ? '#10B981' : timeLeft > 2 ? '#F59E0B' : '#EF4444'

  // ── WAITING ──
  if (state === 'waiting') return (
    <div style={{ minHeight:'100vh', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', background:'linear-gradient(135deg,#0F172A,#1E1B4B)' }}>
      <div style={{ position:'absolute', top:20, right:24 }}>
        <a href="/host" style={{ color:'rgba(255,255,255,.25)', fontSize:13, textDecoration:'none' }}>🔐 主持人</a>
      </div>
      <div style={{ fontSize:72, marginBottom:12 }}>🧠</div>
      <div style={{ color:'#fff', fontSize:52, fontWeight:900, marginBottom:4 }}>AI 知識大考驗</div>
      <div style={{ color:'rgba(255,255,255,.5)', fontSize:20, marginBottom:40 }}>掃描加入遊戲</div>
      <div style={{ display:'flex', alignItems:'center', gap:40, background:'rgba(255,255,255,.07)', borderRadius:24, padding:'28px 40px', marginBottom:32 }}>
        <QRCodeSVG value={url} size={140} bgColor="transparent" fgColor="#818CF8"/>
        <div>
          <div style={{ color:'rgba(255,255,255,.4)', fontSize:15, marginBottom:6 }}>開啟</div>
          <div style={{ color:'#fff', fontSize:24, fontWeight:800 }}>{url}</div>
          <div style={{ color:'rgba(255,255,255,.35)', fontSize:14, marginTop:6 }}>{pCount} 人已加入</div>
        </div>
      </div>
      <div style={{ display:'flex', gap:12, flexWrap:'wrap', justifyContent:'center' }}>
        {Object.values(players).map((p,i) => (
          <span key={i} style={{ background:COLORS[i%COLORS.length], color:'#fff', padding:'8px 20px', borderRadius:100, fontSize:18, fontWeight:700 }}>{p.name}</span>
        ))}
      </div>
    </div>
  )

  // ── QUESTION ──
  if (state === 'question' && q) {
    const r = 52, circ = 2*Math.PI*r
    return (
      <div style={{ minHeight:'100vh', display:'flex', flexDirection:'column', background:'#0F172A', padding:'28px 36px' }}>
        {/* top */}
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:18 }}>
          <div>
            <div style={{ color:'#818CF8', fontSize:18 }}>{q.cat}</div>
            <div style={{ color:'rgba(255,255,255,.35)', fontSize:14 }}>Q{qi+1} / {QUESTIONS.length}</div>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:20 }}>
            <div style={{ color:'rgba(255,255,255,.6)', fontSize:20 }}>
              <span style={{ color:aCount===pCount?'#10B981':'#fff', fontWeight:700 }}>{aCount}</span>
              <span style={{ color:'rgba(255,255,255,.35)' }}>/{pCount} 已答</span>
            </div>
            <svg width={120} height={120} style={{ transform:'rotate(-90deg)' }}>
              <circle cx={60} cy={60} r={r} fill="none" stroke="rgba(255,255,255,.08)" strokeWidth={9}/>
              <circle cx={60} cy={60} r={r} fill="none" stroke={timerCol} strokeWidth={9}
                strokeDasharray={`${circ*timerPct} ${circ}`} strokeLinecap="round"
                style={{ transition:'stroke-dasharray .25s linear, stroke .3s' }}/>
              <text x={60} y={60} textAnchor="middle" dominantBaseline="central"
                style={{ transform:'rotate(90deg)', transformOrigin:'60px 60px', fill:timerCol, fontSize:34, fontWeight:900, fontFamily:'system-ui' }}>
                {timeLeft}
              </text>
            </svg>
          </div>
        </div>
        {/* progress bar */}
        <div style={{ height:4, background:'rgba(255,255,255,.08)', borderRadius:2, marginBottom:20 }}>
          <div style={{ height:'100%', background:'#6366F1', borderRadius:2, transition:'width .3s', width:`${pCount>0?(aCount/pCount)*100:0}%` }}/>
        </div>
        {/* question */}
        <div style={{ background:'rgba(255,255,255,.07)', borderRadius:22, padding:'26px 32px', marginBottom:20, border:'1px solid rgba(255,255,255,.1)' }}>
          <p style={{ color:'#fff', fontSize:32, fontWeight:700, lineHeight:1.45, margin:0, textAlign:'center' }}>{q.q}</p>
        </div>
        {/* options */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14, flex:1 }}>
          {q.opts.map((opt,i) => (
            <div key={i} style={{ borderRadius:22, padding:'22px 24px', display:'flex', alignItems:'center', gap:16,
              background:COLORS[i]+'33', border:`2px solid ${COLORS[i]}` }}>
              <span style={{ fontSize:36, fontWeight:900, color:COLORS[i] }}>{LABELS[i]}</span>
              <span style={{ color:'#fff', fontSize:22, fontWeight:600 }}>{opt}</span>
            </div>
          ))}
        </div>
      </div>
    )
  }

  // ── REVEAL ──
  if (state === 'reveal' && q) {
    const roundAns = answers[qi] || {}
    const dist = q.opts.map((_,i) => Object.values(roundAns).filter(v=>v===i).length)
    const total = Object.values(roundAns).length || 1
    return (
      <div style={{ minHeight:'100vh', display:'flex', flexDirection:'column', background:'#0F172A', padding:'28px 36px' }}>
        <div style={{ display:'flex', alignItems:'center', gap:14, marginBottom:20 }}>
          <span style={{ background:'#6366F1', color:'#fff', fontSize:13, padding:'4px 14px', borderRadius:100, fontWeight:700 }}>Q{qi+1} / {QUESTIONS.length}</span>
          <span style={{ color:'#fff', fontSize:26, fontWeight:800 }}>答案公布</span>
          <span style={{ color:'rgba(255,255,255,.4)', fontSize:16, marginLeft:'auto' }}>{q.cat}</span>
        </div>
        <div style={{ background:'rgba(255,255,255,.07)', borderRadius:18, padding:'22px 28px', marginBottom:18 }}>
          <p style={{ color:'#fff', fontSize:26, fontWeight:700, margin:'0 0 18px', lineHeight:1.4 }}>{q.q}</p>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
            {q.opts.map((opt,i) => {
              const isAns = i === q.ans
              const pct = Math.round((dist[i]/total)*100)
              return (
                <div key={i} style={{ borderRadius:14, padding:'14px 18px', border:`2px solid ${isAns?'#10B981':COLORS[i]+'55'}`,
                  background: isAns?'rgba(16,185,129,.15)':COLORS[i]+'22' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:8 }}>
                    <span style={{ fontSize:22, fontWeight:900, color:isAns?'#10B981':COLORS[i] }}>{LABELS[i]}</span>
                    <span style={{ color:isAns?'#fff':'rgba(255,255,255,.7)', fontSize:18, fontWeight:isAns?700:400 }}>{opt}</span>
                    {isAns && <span style={{ marginLeft:'auto', color:'#10B981', fontSize:22 }}>✅</span>}
                  </div>
                  <div style={{ background:'rgba(255,255,255,.1)', borderRadius:6, height:8 }}>
                    <div style={{ background:isAns?'#10B981':COLORS[i], height:'100%', borderRadius:6, width:`${pct}%`, transition:'width .8s' }}/>
                  </div>
                  <div style={{ color:'rgba(255,255,255,.5)', fontSize:13, marginTop:4 }}>{dist[i]} 人  ({pct}%)</div>
                </div>
              )
            })}
          </div>
        </div>
        <div style={{ background:'rgba(99,102,241,.15)', borderRadius:16, padding:'16px 22px', border:'1px solid rgba(99,102,241,.3)' }}>
          <div style={{ color:'#818CF8', fontSize:14, fontWeight:700, marginBottom:6 }}>💡 解說</div>
          <div style={{ color:'rgba(255,255,255,.85)', fontSize:18, lineHeight:1.6 }}>{q.exp}</div>
        </div>
      </div>
    )
  }

  // ── LEADERBOARD ──
  if (state === 'leaderboard') {
    const scored = Object.entries(players).map(([id, p]) => {
      const score = QUESTIONS.filter((qq,i) => answers[i]?.[id] === qq.ans).length
      return { id, name: p.name, score }
    }).sort((a,b) => b.score - a.score)
    const medals = ['🥇','🥈','🥉','🎖️']
    return (
      <div style={{ minHeight:'100vh', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', background:'linear-gradient(135deg,#0F172A,#1E1B4B)' }}>
        <div style={{ fontSize:72, marginBottom:12 }}>🏆</div>
        <div style={{ color:'#fff', fontSize:52, fontWeight:900, marginBottom:36 }}>最終排行榜</div>
        <div style={{ display:'flex', flexDirection:'column', gap:14, width:'100%', maxWidth:560, padding:'0 24px' }}>
          {scored.map((p,i) => {
            const lv = getLevel(p.score)
            return (
              <div key={p.id} style={{ display:'flex', alignItems:'center', gap:16, padding:'18px 24px',
                background:i===0?'rgba(99,102,241,.15)':'rgba(255,255,255,.05)',
                borderRadius:18, border:i===0?'1px solid rgba(99,102,241,.4)':'1px solid rgba(255,255,255,.08)' }}>
                <span style={{ fontSize:36 }}>{medals[i]||'🎖️'}</span>
                <span style={{ fontSize:24 }}>{lv.emoji}</span>
                <span style={{ flex:1, color:'#fff', fontSize:24, fontWeight:800 }}>{p.name}</span>
                <span style={{ color:i===0?'#818CF8':'rgba(255,255,255,.6)', fontSize:14 }}>{lv.name}</span>
                <span style={{ color:'#fff', fontSize:40, fontWeight:900 }}>{p.score}</span>
                <span style={{ color:'rgba(255,255,255,.35)', fontSize:18 }}>/{QUESTIONS.length}</span>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  return null
}
