import express from 'express'

const app = express()
const PORT = 3001

const DEEPSEEK_API_KEY = 'sk-9c330ee5aece4c1a9c16d258810efda9'
const DEEPSEEK_BASE_URL = 'https://api.deepseek.com'

const TYPE_LABELS = {
  gaokao_chinese: '高考语文作文（思辨性议论文）',
  gaokao_english: '高考英语作文（读后续写/应用文）',
  zhongkao_chinese: '中考语文作文（记叙文/议论文）',
  zhongkao_english: '中考英语作文（话题作文）',
}

app.use(express.json())

app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') { res.sendStatus(204); return }
  next()
})

app.post('/analyze', async (req, res) => {
  try {
    const { essay, type } = req.body
    if (!essay || essay.trim().length < 10) {
      return res.status(400).json({ error: '作文内容太短' })
    }

    const prompt = `你是一位深度适配上海中高考评分标准的资深语文/英语教师，同时精通"智领申考"平台的三大核心批改维度。

请对以下【${TYPE_LABELS[type] || type}】进行专业批改分析，严格按照以下JSON格式返回结果，不要返回任何JSON以外的内容：

{
  "totalScore": <0-100的总分>,
  "grade": "<优秀|良好|中等|待提升>",
  "summary": "<3-4句话的总体评价，用倪老师风格：先讲一个具体的场景或细节，再给出核心判断>",
  "dimensions": {
    "sibian": { "score": <0-100>, "label": "思辨张力", "comment": "<评语，举原文例句>" },
    "waikan": { "score": <0-100>, "label": "外刊感应度", "comment": "<评语>" },
    "yixiang": { "score": <0-100>, "label": "意象转化率", "comment": "<评语>" },
    "jiegou": { "score": <0-100>, "label": "结构完整度", "comment": "<评语>" },
    "yuyan": { "score": <0-100>, "label": "语言表达力", "comment": "<评语>" }
  },
  "highlights": ["<亮点1：引用原文句子，说明为什么好>", "<亮点2>", "<亮点3>"],
  "improvements": [
    { "original": "<原文片段15字内>", "suggestion": "<修改后>", "reason": "<原因>" },
    { "original": "<原文片段2>", "suggestion": "<修改后>", "reason": "<原因>" },
    { "original": "<原文片段3>", "suggestion": "<修改后>", "reason": "<原因>" }
  ],
  "actionAdvice": "<倪老师风格一句话行动建议：这篇作文要提分，你下一步只需要做一件事——>"
}

以下是待批改的作文：

${essay}`

    const apiRes = await fetch(`${DEEPSEEK_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        max_tokens: 2000,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: '你是专业的作文批改教师。请严格只返回合法的JSON，不要包含任何其他文字或markdown。' },
          { role: 'user', content: prompt },
        ],
      }),
    })

    if (!apiRes.ok) {
      const errData = await apiRes.json().catch(() => ({}))
      throw new Error(errData?.error?.message || `DeepSeek 请求失败 (${apiRes.status})`)
    }

    const data = await apiRes.json()
    const raw = data.choices?.[0]?.message?.content?.trim()
    if (!raw) throw new Error('AI 返回内容为空，请重试')

    const jsonMatch = raw.match(/\{[\s\S]*\}/)
    if (!jsonMatch) throw new Error('AI 返回格式异常，请重试')

    const result = JSON.parse(jsonMatch[0])
    res.json(result)
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

app.listen(PORT, () => {
  console.log(`API server running on http://localhost:${PORT}`)
})
