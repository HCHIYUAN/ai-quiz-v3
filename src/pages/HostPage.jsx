import React, { useState, useEffect } from 'react'
import { db } from '../firebase'
import { ref, onValue, set, remove } from 'firebase/database'
import { QUESTIONS } from '../data/questions'

const PIN = '0529'

export default function HostPage() {
  const [authed, setAuthed]   = useState(false)
  const [pin, setPin]         = useState('')
  const [pinErr, setPinErr]   = useState(false)
  const [game, setGame]       = useState(undefined)
  const [players, setPlayers] = useState({})
  const [answers, setAnswers] = useState({})

  useEffect(() => {
    if (!authed) return
    const u1 = onValue(ref(db,'game'),    s => setGame(s.val()))
    const u2 = onValue(ref(db,'players'), s => setPlayers(s.val()||{}))
    const u3 = onValue(ref(db,'answers'), s => setAnswers(s.val()||{}))
    return () => { u1(); u2(); u3() }
  }, [authed])

  function tryPin() {
    if (pin === PIN) { setAuthed(true); setPinErr(false) }
    else { setPinErr(true); setPin('') }
  }

  async function init() {
    await set(ref(db,'game'),    { state:'waiting', currentQ:0 })
    await remove(ref(db,'players'))
    await remove(ref(db,'answers'))
  }

  async function startQ(qi) {
    await set(ref(db,'game'), { state:'question', currentQ:qi, startTime:Date.now() })
  }

  async function reveal() {
    await set(ref(db,'game'), { ...game, state:'reveal' })
  }

  async function next() {
    const qi = (game?.currentQ ?? 0) + 1
    if (qi >= QUESTIONS.length) {
      await set(ref(db,'game'), { ...game, state:'leaderboard' })
    } else {
      await set(ref(db,'game'), { state:'question', currentQ:qi, startTime:Date.now() })
    }
  }

  // ── PIN screen ──
  if (!authed) return (
    <div style={{ minHeight:'100dvh', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', background:'#0F172A' }}>
      <div style={{ fontSize:52, marginBottom:12 }}>🔐</div>
      <div style={{ color:'#fff', fontSize:20, fontWeight:700, marginBottom:20 }}>主持人控制台</div>
      <input type="password" value={pin} onChange={e=>setPin(e.target.value)} onKeyDown={e=>e.key==='Enter'&&tryPin()}
        maxLength={4} placeholder="PIN" autoFocus
        style={{ background:'rgba(255,255,255,.1)', color:'#fff', border:`2px solid ${pinErr?'#EF4444':'rgba(255,255,255,.2)'}`, borderRadius:12, padding:'12px 20px', fontSize:28, textAlign:'center', outline:'none', fontFamily:'inherit', letterSpacing:'0.3em', marginBottom:12, width:180 }}/>
      {pinErr && <div style={{ color:'#EF4444', fontSize:14, marginBottom:12 }}>密碼錯誤</div>}
      <button onClick={tryPin} style={{ background:'#6366F1', color:'#fff', border:'none', borderRadius:12, padding:'12px 36px', fontSize:18, fontWeight:700, cursor:'pointer', fontFamily:'inherit' }}>進入</button>
    </div>
  )

  if (game === undefined) return (
    <div style={{ minHeight:'100dvh', display:'flex', alignItems:'center', justifyContent:'center', background:'#0F172A' }}>
      <div style={{ color:'#94A3B8' }}>連線中...</div>
    </div>
  )

  const state    = game?.state ?? 'none'
  const qi       = game?.currentQ ?? 0
  const q        = QUESTIONS[qi]
  const pCount   = Object.keys(players).length
  const aCount   = Object.keys(answers[qi] || {}).length
  const isLast   = qi === QUESTIONS.length - 1

  return (
    <div style={{ minHeight:'100dvh', background:'#0F172A', color:'#fff', padding:16, fontFamily:'system-ui,sans-serif' }}>
      {/* header */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16, paddingTop:8 }}>
        <div>
          <div style={{ fontSize:17, fontWeight:700 }}>🎮 主持人控制台</div>
          <div style={{ color:'#64748B', fontSize:13 }}>PIN: {PIN} · {pCount} 人加入</div>
        </div>
        <button onClick={init} style={{ background:'#7F1D1D', color:'#FCA5A5', border:'1px solid #991B1B', borderRadius:10, padding:'8px 14px', fontSize:13, cursor:'pointer', fontFamily:'inherit' }}>🔄 重置</button>
      </div>

      {/* state badge */}
      <div style={{ marginBottom:14 }}>
        <span style={{ fontSize:13, fontWeight:700, padding:'4px 12px', borderRadius:100,
          background: state==='waiting'?'rgba(245,158,11,.2)': state==='question'?'rgba(16,185,129,.2)': state==='reveal'?'rgba(99,102,241,.2)':'rgba(139,92,246,.2)',
          color: state==='waiting'?'#F59E0B': state==='question'?'#10B981': state==='reveal'?'#818CF8':'#A78BFA' }}>
          {state==='waiting'?'⏳ 等待中': state==='question'?`🟢 Q${qi+1} 進行中 (${aCount}/${pCount}已答)`: state==='reveal'?`📣 Q${qi+1} 公布中`:'🏆 排行榜'}
        </span>
      </div>

      {/* question preview */}
      {q && (
        <div style={{ background:'rgba(255,255,255,.06)', borderRadius:16, padding:'14px 18px', marginBottom:16, border:'1px solid rgba(255,255,255,.1)' }}>
          <div style={{ color:'#818CF8', fontSize:12, marginBottom:6 }}>Q{qi+1} / {QUESTIONS.length}  ·  {q.cat}</div>
          <div style={{ fontSize:17, fontWeight:600, marginBottom:10 }}>{q.q}</div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
            {q.opts.map((opt,i) => (
              <div key={i} style={{ background: i===q.ans?'rgba(16,185,129,.2)':'rgba(255,255,255,.04)', borderRadius:10, padding:'8px 12px', fontSize:14, color: i===q.ans?'#10B981':'rgba(255,255,255,.7)', border: i===q.ans?'1px solid #10B98155':'1px solid rgba(255,255,255,.1)' }}>
                {['A','B','C','D'][i]}. {opt}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* answer progress */}
      {state === 'question' && pCount > 0 && (
        <div style={{ background:'rgba(255,255,255,.05)', borderRadius:14, padding:'12px 16px', marginBottom:14 }}>
          <div style={{ color:'#94A3B8', fontSize:13, marginBottom:8 }}>作答狀況</div>
          <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
            {Object.entries(players).map(([id,p]) => (
              <span key={id} style={{ fontSize:13, padding:'4px 12px', borderRadius:100, fontWeight:500,
                background: answers[qi]?.[id]!==undefined?'#10B981':'#374151',
                color: answers[qi]?.[id]!==undefined?'#fff':'rgba(255,255,255,.5)' }}>
                {p.name}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* action buttons */}
      <div style={{ display:'flex', flexDirection:'column', gap:12, marginBottom:20 }}>
        {state === 'waiting' && (
          <button onClick={() => startQ(0)} style={{ background:'#10B981', color:'#fff', border:'none', borderRadius:16, padding:'18px', fontSize:20, fontWeight:800, cursor:'pointer', fontFamily:'inherit' }}>
            🚀 開始第 1 題
          </button>
        )}
        {state === 'question' && (
          <button onClick={reveal} style={{ background:'#6366F1', color:'#fff', border:'none', borderRadius:16, padding:'18px', fontSize:20, fontWeight:800, cursor:'pointer', fontFamily:'inherit' }}>
            📣 公布答案 ({aCount}/{pCount})
          </button>
        )}
        {state === 'reveal' && !isLast && (
          <button onClick={next} style={{ background:'#F59E0B', color:'#000', border:'none', borderRadius:16, padding:'18px', fontSize:20, fontWeight:800, cursor:'pointer', fontFamily:'inherit' }}>
            ➡️ 下一題 (Q{qi+2})
          </button>
        )}
        {state === 'reveal' && isLast && (
          <button onClick={next} style={{ background:'#7C3AED', color:'#fff', border:'none', borderRadius:16, padding:'18px', fontSize:20, fontWeight:800, cursor:'pointer', fontFamily:'inherit' }}>
            🏆 公布最終排行榜
          </button>
        )}
      </div>

      {/* progress dots */}
      <div style={{ color:'#475569', fontSize:12, marginBottom:8 }}>題目進度</div>
      <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
        {QUESTIONS.map((_,i) => (
          <button key={i} onClick={() => startQ(i)}
            style={{ width:36, height:36, borderRadius:10, border:'none', cursor:'pointer', fontWeight:700, fontSize:13, fontFamily:'inherit',
              background: i===qi?'#6366F1': i<qi?'#1E3A5F':'#1E293B',
              color: i===qi?'#fff': i<qi?'#818CF8':'#475569' }}>
            {i+1}
          </button>
        ))}
      </div>
    </div>
  )
}
