import { useState } from 'react'
import InputPage from './pages/InputPage'
import ResultPage from './pages/ResultPage'

export default function App() {
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  return (
    <div style={{ minHeight: '100vh' }}>
      {result
        ? <ResultPage result={result} onReset={() => setResult(null)} />
        : <InputPage onResult={setResult} loading={loading} setLoading={setLoading} />
      }
    </div>
  )
}
