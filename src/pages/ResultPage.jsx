import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  PolarRadiusAxis, ResponsiveContainer, Tooltip
} from 'recharts'

const GRADE_COLOR = {
  '优秀': '#c8933a',
  '良好': '#3d7a5a',
  '中等': '#4a7aaa',
  '待提升': '#c0392b',
}

const DIM_ICONS = {
  sibian: '◎', waikan: '◈', yixiang: '◇', jiegou: '▣', yuyan: '◉'
}

function ScoreArc({ score }) {
  const r = 54
  const circ = 2 * Math.PI * r
  const filled = (score / 100) * circ * 0.75 // 270deg arc
  const gap = circ - filled
  const rotation = -225 // start from bottom-left

  return (
    <svg width={140} height={140} viewBox="0 0 140 140">
      <circle cx="70" cy="70" r={r} fill="none" stroke="var(--mist)" strokeWidth="10"
        strokeDasharray={`${circ * 0.75} ${circ * 0.25}`}
        strokeLinecap="round"
        transform={`rotate(${rotation} 70 70)`} />
      <circle cx="70" cy="70" r={r} fill="none"
        stroke={GRADE_COLOR['优秀']}
        strokeWidth="10"
        strokeDasharray={`${filled} ${circ - filled}`}
        strokeLinecap="round"
        transform={`rotate(${rotation} 70 70)`}
        style={{ transition: 'stroke-dasharray 1s ease', filter: 'drop-shadow(0 0 6px rgba(200,147,58,0.5))' }}
      />
      <text x="70" y="65" textAnchor="middle" fontFamily="Noto Serif SC" fontSize="28" fontWeight="900" fill="var(--ink)">{score}</text>
      <text x="70" y="83" textAnchor="middle" fontFamily="Noto Sans SC" fontSize="11" fill="#9a8a7a">总分</text>
    </svg>
  )
}

export default function ResultPage({ result, onReset }) {
  const dims = result.dimensions || {}
  const radarData = Object.entries(dims).map(([key, d]) => ({
    subject: d.label, score: d.score, fullMark: 100
  }))

  const gradeColor = GRADE_COLOR[result.grade] || 'var(--gold)'

  return (
    <div style={{ background: 'var(--paper)', minHeight: '100vh' }}>
      {/* Header */}
      <header style={{
        borderBottom: '1px solid var(--mist)', padding: '16px 0',
        background: 'rgba(250,247,242,0.95)', backdropFilter: 'blur(8px)',
        position: 'sticky', top: 0, zIndex: 100
      }}>
        <div style={{ maxWidth: 960, margin: '0 auto', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 7,
              background: 'linear-gradient(135deg, var(--gold), var(--deep))',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <span style={{ color: '#fff', fontSize: 14, fontFamily: 'Noto Serif SC', fontWeight: 700 }}>智</span>
            </div>
            <span className="serif" style={{ fontSize: 15, fontWeight: 700, color: 'var(--ink)' }}>批改报告</span>
          </div>
          <button onClick={onReset} style={{
            padding: '7px 18px', borderRadius: 6, cursor: 'pointer',
            border: '1.5px solid var(--mist)', background: 'transparent',
            fontSize: 13, color: 'var(--ink)', fontFamily: 'Noto Sans SC'
          }}>
            ← 重新批改
          </button>
        </div>
      </header>

      <main style={{ maxWidth: 960, margin: '0 auto', padding: '36px 24px 80px' }}>
        {/* Score + Summary */}
        <div className="fade-up" style={{
          display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 32,
          alignItems: 'center', marginBottom: 40,
          background: 'rgba(255,255,255,0.6)', border: '1px solid var(--mist)',
          borderRadius: 16, padding: '28px 32px'
        }}>
          <div style={{ textAlign: 'center' }}>
            <ScoreArc score={result.totalScore} />
            <div style={{
              marginTop: 8, display: 'inline-block',
              padding: '4px 16px', borderRadius: 12,
              background: `${gradeColor}22`, border: `1px solid ${gradeColor}55`,
              color: gradeColor, fontSize: 13, fontWeight: 700
            }}>
              {result.grade}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: 'var(--gold)', letterSpacing: 2, marginBottom: 10, fontWeight: 600 }}>
              总体评价
            </div>
            <p className="serif" style={{ fontSize: 16, lineHeight: 2, color: 'var(--ink)', margin: 0 }}>
              {result.summary}
            </p>
            {result.actionAdvice && (
              <div style={{
                marginTop: 16, padding: '12px 16px', borderRadius: 8,
                background: 'rgba(200,147,58,0.08)', borderLeft: '3px solid var(--gold)',
                fontSize: 14, color: 'var(--deep)', lineHeight: 1.8, fontStyle: 'italic'
              }}>
                {result.actionAdvice}
              </div>
            )}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 24 }}>
          {/* Radar Chart */}
          <div className="fade-up-1" style={{
            background: 'rgba(255,255,255,0.6)', border: '1px solid var(--mist)',
            borderRadius: 16, padding: '24px'
          }}>
            <div style={{ fontSize: 11, color: 'var(--gold)', letterSpacing: 2, marginBottom: 4, fontWeight: 600 }}>
              五维雷达图
            </div>
            <h3 className="serif" style={{ fontSize: 16, margin: '0 0 16px', color: 'var(--ink)' }}>
              能力维度分析
            </h3>
            <ResponsiveContainer width="100%" height={260}>
              <RadarChart data={radarData} margin={{ top: 10, right: 30, bottom: 10, left: 30 }}>
                <PolarGrid />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fontFamily: 'Noto Sans SC', fill: 'var(--ink)' }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar
                  name="得分" dataKey="score" stroke="var(--gold)"
                  fill="var(--gold)" fillOpacity={0.25}
                  strokeWidth={2}
                />
                <Tooltip
                  formatter={(v) => [`${v} 分`, '得分']}
                  contentStyle={{
                    fontFamily: 'Noto Sans SC', fontSize: 12,
                    borderRadius: 8, border: '1px solid var(--mist)',
                    background: 'rgba(250,247,242,0.95)'
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* Dim scores */}
          <div className="fade-up-2" style={{
            background: 'rgba(255,255,255,0.6)', border: '1px solid var(--mist)',
            borderRadius: 16, padding: '24px'
          }}>
            <div style={{ fontSize: 11, color: 'var(--gold)', letterSpacing: 2, marginBottom: 4, fontWeight: 600 }}>
              分项得分
            </div>
            <h3 className="serif" style={{ fontSize: 16, margin: '0 0 16px', color: 'var(--ink)' }}>
              各维度详情
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {Object.entries(dims).map(([key, d]) => (
                <div key={key}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                    <span style={{ fontSize: 13, color: 'var(--ink)', fontWeight: 500 }}>
                      {DIM_ICONS[key]} {d.label}
                    </span>
                    <span style={{ fontSize: 13, fontWeight: 700, color: d.score >= 80 ? 'var(--sage)' : d.score >= 60 ? 'var(--gold)' : 'var(--red)' }}>
                      {d.score}
                    </span>
                  </div>
                  <div style={{ height: 6, background: 'var(--mist)', borderRadius: 3, overflow: 'hidden' }}>
                    <div style={{
                      height: '100%', borderRadius: 3,
                      width: `${d.score}%`,
                      background: d.score >= 80 ? 'var(--sage)' : d.score >= 60 ? 'var(--gold)' : 'var(--red)',
                      transition: 'width 1s ease'
                    }} />
                  </div>
                  <p style={{ fontSize: 11, color: '#7a6a5a', marginTop: 4, lineHeight: 1.6 }}>{d.comment}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Highlights */}
        {result.highlights?.length > 0 && (
          <div className="fade-up-3" style={{
            background: 'rgba(61,122,90,0.06)', border: '1px solid rgba(61,122,90,0.2)',
            borderRadius: 16, padding: '24px', marginBottom: 24
          }}>
            <div style={{ fontSize: 11, color: 'var(--sage)', letterSpacing: 2, marginBottom: 4, fontWeight: 600 }}>
              ✦ 亮点批注
            </div>
            <h3 className="serif" style={{ fontSize: 16, margin: '0 0 16px', color: 'var(--ink)' }}>
              这些地方写得好
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {result.highlights.map((h, i) => (
                <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <span style={{
                    flexShrink: 0, width: 22, height: 22, borderRadius: '50%',
                    background: 'var(--sage)', color: '#fff',
                    fontSize: 11, fontWeight: 700,
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>{i + 1}</span>
                  <p style={{ margin: 0, fontSize: 14, lineHeight: 1.8, color: 'var(--ink)' }}>{h}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Improvements */}
        {result.improvements?.length > 0 && (
          <div className="fade-up-4" style={{
            background: 'rgba(255,255,255,0.6)', border: '1px solid var(--mist)',
            borderRadius: 16, padding: '24px'
          }}>
            <div style={{ fontSize: 11, color: 'var(--red)', letterSpacing: 2, marginBottom: 4, fontWeight: 600 }}>
              ✎ 修改建议
            </div>
            <h3 className="serif" style={{ fontSize: 16, margin: '0 0 16px', color: 'var(--ink)' }}>
              这样改，分数会更高
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              {result.improvements.map((item, i) => (
                <div key={i} style={{
                  borderRadius: 10, overflow: 'hidden',
                  border: '1px solid var(--mist)'
                }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
                    <div style={{ padding: '12px 16px', background: 'rgba(192,57,43,0.05)', borderRight: '1px solid var(--mist)' }}>
                      <div style={{ fontSize: 10, color: 'var(--red)', marginBottom: 6, letterSpacing: 1, fontWeight: 600 }}>原文</div>
                      <p className="serif" style={{ margin: 0, fontSize: 14, lineHeight: 1.8, color: 'var(--ink)' }}>
                        「{item.original}」
                      </p>
                    </div>
                    <div style={{ padding: '12px 16px', background: 'rgba(61,122,90,0.05)' }}>
                      <div style={{ fontSize: 10, color: 'var(--sage)', marginBottom: 6, letterSpacing: 1, fontWeight: 600 }}>建议改为</div>
                      <p className="serif" style={{ margin: 0, fontSize: 14, lineHeight: 1.8, color: 'var(--ink)' }}>
                        「{item.suggestion}」
                      </p>
                    </div>
                  </div>
                  <div style={{ padding: '8px 16px', background: 'rgba(0,0,0,0.02)', borderTop: '1px solid var(--mist)' }}>
                    <span style={{ fontSize: 12, color: '#7a6a5a', lineHeight: 1.6 }}>
                      <span style={{ color: 'var(--gold)', fontWeight: 600 }}>◎ 理由：</span>{item.reason}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <div style={{
        textAlign: 'center', padding: '24px', borderTop: '1px solid var(--mist)',
        fontSize: 12, color: '#9a8a7a'
      }}>
        智领申考 · AI批改系统 · 深度适配上海中高考评分标准
      </div>
    </div>
  )
}
