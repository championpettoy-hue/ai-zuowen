import { useState } from 'react'
import { analyzeEssay } from '../api/analyze'

const ESSAY_TYPES = [
  { id: 'gaokao_chinese', label: '高考语文作文', sub: '思辨性议论文' },
  { id: 'gaokao_english', label: '高考英语作文', sub: '读后续写 / 应用文' },
  { id: 'zhongkao_chinese', label: '中考语文作文', sub: '记叙文 / 议论文' },
  { id: 'zhongkao_english', label: '中考英语作文', sub: '话题作文' },
]

const SAMPLE = `在数字化浪潮席卷全球的今天，人工智能已悄然渗透入我们生活的每一个角落。有人忧虑：当算法能够写诗、绘画、作曲，人类的创造力是否终将沦为多余？

然而，创造力的本质并非输出结果，而是在不确定中寻找意义的能力。当李白举杯邀月，他感受到的孤独与美，来自那个特定的夜晚、那杯冰冷的酒、那轮无言的明月。这种根植于具身经验的情感共鸣，是算法无法复刻的。

诚然，人工智能可以模拟风格、整合素材，甚至在某些维度超越人类工匠。但创造的意义不在于"做出"，而在于"为何做"。当梵高用颤抖的笔触画下那片星空，他是在与内心的漩涡搏斗；当杜甫写下"烽火连三月，家书抵万金"，他是在替一个时代的眼泪发声。

因此，面对人工智能的崛起，我们不应将其视为竞争对手，而应将其视为延伸人类意志的工具。创造力的火种，永远燃于人心。`

export default function InputPage({ onResult, loading, setLoading }) {
  const [essay, setEssay] = useState('')
  const [type, setType] = useState('gaokao_chinese')
  const [error, setError] = useState('')

  const wordCount = essay.trim().length

  async function handleSubmit() {
    if (wordCount < 50) { setError('作文内容太短，请至少输入50字'); return }
    setError('')
    setLoading(true)
    try {
      const res = await analyzeEssay(essay, type)
      onResult(res)
    } catch (e) {
      setError(e.message || '分析失败，请检查 API Key 是否正确')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ background: 'var(--paper)', minHeight: '100vh' }}>
      {/* Header */}
      <header style={{
        borderBottom: '1px solid var(--mist)',
        padding: '20px 0',
        background: 'rgba(250,247,242,0.95)',
        backdropFilter: 'blur(8px)',
        position: 'sticky', top: 0, zIndex: 100
      }}>
        <div style={{ maxWidth: 900, margin: '0 auto', padding: '0 24px', display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 8,
            background: 'linear-gradient(135deg, var(--gold), var(--deep))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0
          }}>
            <span style={{ color: '#fff', fontSize: 16, fontFamily: 'Noto Serif SC', fontWeight: 700 }}>智</span>
          </div>
          <div>
            <div className="serif" style={{ fontSize: 16, fontWeight: 700, color: 'var(--ink)', letterSpacing: 1 }}>智领申考</div>
            <div style={{ fontSize: 11, color: 'var(--gold)', letterSpacing: 2 }}>AI作文批改系统</div>
          </div>
        </div>
      </header>

      <main style={{ maxWidth: 900, margin: '0 auto', padding: '40px 24px 80px' }}>
        {/* Hero */}
        <div className="fade-up" style={{ textAlign: 'center', marginBottom: 48 }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            background: 'rgba(200,147,58,0.1)', border: '1px solid rgba(200,147,58,0.3)',
            borderRadius: 20, padding: '5px 14px', marginBottom: 20,
            fontSize: 12, color: 'var(--gold)', letterSpacing: 1
          }}>
            <span>●</span> 深度适配上海中高考评分标准
          </div>
          <h1 className="serif" style={{
            fontSize: 'clamp(28px, 5vw, 44px)', fontWeight: 900,
            color: 'var(--ink)', lineHeight: 1.3, marginBottom: 12
          }}>
            AI 作文批改报告
          </h1>
          <p style={{ color: '#7a6a5a', fontSize: 15, lineHeight: 1.8, maxWidth: 500, margin: '0 auto' }}>
            粘贴作文，60秒生成专业批改报告<br />
            含思辨张力 · 外刊感应 · 意象转化 三维雷达图
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 24 }}>
          {/* Essay type selector */}
          <div className="fade-up-1">
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--ink)', marginBottom: 10, letterSpacing: 0.5 }}>
              作文类型
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10 }}>
              {ESSAY_TYPES.map(t => (
                <button key={t.id} onClick={() => setType(t.id)} style={{
                  padding: '12px 16px', borderRadius: 8, textAlign: 'left', cursor: 'pointer',
                  border: `1.5px solid ${type === t.id ? 'var(--gold)' : 'var(--mist)'}`,
                  background: type === t.id ? 'rgba(200,147,58,0.08)' : 'rgba(255,255,255,0.6)',
                  transition: 'all 0.2s'
                }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: type === t.id ? 'var(--gold)' : 'var(--ink)', marginBottom: 2 }}>
                    {t.label}
                  </div>
                  <div style={{ fontSize: 11, color: '#9a8a7a' }}>{t.sub}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Essay input */}
          <div className="fade-up-2">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink)', letterSpacing: 0.5 }}>
                粘贴作文内容
              </label>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <span style={{ fontSize: 12, color: wordCount < 50 ? 'var(--red)' : 'var(--sage)' }}>
                  {wordCount} 字{wordCount < 50 && '（至少50字）'}
                </span>
                <button onClick={() => setEssay(SAMPLE)} style={{
                  fontSize: 12, color: 'var(--gold)', background: 'none', border: 'none',
                  cursor: 'pointer', padding: '2px 8px', borderRadius: 4,
                  border: '1px solid rgba(200,147,58,0.4)'
                }}>
                  填入示例
                </button>
              </div>
            </div>
            <textarea
              rows={14}
              value={essay}
              onChange={e => setEssay(e.target.value)}
              placeholder="在此粘贴或输入作文内容……"
            />
          </div>

          {/* Error */}
          {error && (
            <div style={{
              padding: '12px 16px', borderRadius: 6,
              background: 'rgba(192,57,43,0.08)', border: '1px solid rgba(192,57,43,0.3)',
              color: 'var(--red)', fontSize: 13
            }}>
              {error}
            </div>
          )}

          {/* Submit */}
          <div className="fade-up-4">
            <button
              onClick={handleSubmit}
              disabled={loading}
              style={{
                width: '100%', padding: '16px', borderRadius: 8,
                background: loading ? 'var(--mist)' : 'linear-gradient(135deg, var(--gold), #a0702a)',
                color: loading ? '#9a8a7a' : '#fff',
                border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
                fontSize: 16, fontWeight: 700, fontFamily: 'Noto Sans SC',
                letterSpacing: 2, transition: 'all 0.2s',
                boxShadow: loading ? 'none' : '0 4px 16px rgba(200,147,58,0.35)'
              }}
            >
              {loading ? (
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                  <svg className="spin-slow" width="18" height="18" viewBox="0 0 18 18" fill="none">
                    <circle cx="9" cy="9" r="7" stroke="currentColor" strokeWidth="2" strokeDasharray="22 10" />
                  </svg>
                  AI 正在批改中…
                </span>
              ) : '开始批改 →'}
            </button>
          </div>

          {/* Features */}
          <div className="fade-up-5" style={{
            display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginTop: 8
          }}>
            {[
              { icon: '◎', title: '思辨张力', desc: '逻辑深度与辩证思维' },
              { icon: '◈', title: '外刊感应度', desc: '英语国际化表达能力' },
              { icon: '◇', title: '意象转化率', desc: '文学意象运用水准' },
            ].map(f => (
              <div key={f.title} style={{
                textAlign: 'center', padding: '16px 12px', borderRadius: 8,
                background: 'rgba(255,255,255,0.5)', border: '1px solid var(--mist)'
              }}>
                <div style={{ fontSize: 20, color: 'var(--gold)', marginBottom: 6 }}>{f.icon}</div>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink)', marginBottom: 4 }}>{f.title}</div>
                <div style={{ fontSize: 11, color: '#9a8a7a', lineHeight: 1.5 }}>{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}
