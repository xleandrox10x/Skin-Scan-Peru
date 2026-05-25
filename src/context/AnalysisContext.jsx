import { createContext, useContext, useState, useCallback } from 'react'

const AnalysisContext = createContext(null)

const CLASSES = [
  { id: 0, name: 'Nevus melanocítico', risk: 'bajo',     color: '#16a34a', label: 'Riesgo Bajo',      rec: 'Lesión benigna. Se recomienda monitoreo periódico y protección solar. Consulta a un dermatólogo si observas cambios.' },
  { id: 1, name: 'Queratosis seborreica', risk: 'bajo',  color: '#16a34a', label: 'Riesgo Bajo',      rec: 'Lesión benigna frecuente. No requiere tratamiento urgente, pero se recomienda revisión dermatológica para confirmación.' },
  { id: 2, name: 'Dermatofibroma',     risk: 'bajo',     color: '#16a34a', label: 'Riesgo Bajo',      rec: 'Lesión benigna del tejido conectivo. Generalmente no requiere tratamiento. Consulta si causa molestias.' },
  { id: 3, name: 'Queratosis actínica', risk: 'medio',   color: '#b45309', label: 'Riesgo Medio',     rec: 'Lesión precancerosa asociada a exposición solar crónica. Se recomienda evaluación dermatológica pronta.' },
  { id: 4, name: 'Carcinoma basocelular', risk: 'medio', color: '#b45309', label: 'Riesgo Medio',     rec: 'Tipo más común de cáncer de piel. Rara vez se disemina, pero requiere tratamiento médico. Acude a un dermatólogo.' },
  { id: 5, name: 'Carcinoma espinocelular', risk: 'alto', color: '#dc2626', label: 'Riesgo Alto',     rec: 'Cáncer de piel que puede diseminarse. CONSULTA A UN DERMATÓLOGO CON URGENCIA para evaluación y tratamiento.' },
  { id: 6, name: 'Melanoma',            risk: 'muy_alto', color: '#7f1d1d', label: 'Riesgo Muy Alto', rec: 'Tipo más peligroso de cáncer de piel. ACUDE DE INMEDIATO a un médico para evaluación especializada.' },
]

function simulateAnalysis(imageUrl) {
  const seed = imageUrl.length % CLASSES.length
  const cls = CLASSES[seed]
  const confidence = 0.72 + Math.random() * 0.25
  const top3 = [cls, CLASSES[(seed + 1) % CLASSES.length], CLASSES[(seed + 2) % CLASSES.length]]
  return {
    id: Date.now().toString(),
    classId: cls.id,
    className: cls.name,
    risk: cls.risk,
    riskLabel: cls.label,
    riskColor: cls.color,
    confidence: parseFloat(confidence.toFixed(4)),
    recommendation: cls.rec,
    topPredictions: top3.map((c, i) => ({
      name: c.name,
      confidence: parseFloat((confidence - i * 0.18 > 0 ? confidence - i * 0.18 : 0.05).toFixed(4)),
    })),
    imageUrl,
    analyzedAt: new Date().toISOString(),
  }
}

export function AnalysisProvider({ children }) {
  const [history, setHistory] = useState([])

  const addAnalysis = useCallback((result) => {
    setHistory(prev => [result, ...prev])
  }, [])

  const analyze = useCallback(async (imageUrl) => {
    // Simulate network delay
    await new Promise(r => setTimeout(r, 3200))
    const result = simulateAnalysis(imageUrl)
    addAnalysis(result)
    return result
  }, [addAnalysis])

  return (
    <AnalysisContext.Provider value={{ history, analyze, addAnalysis }}>
      {children}
    </AnalysisContext.Provider>
  )
}

export const useAnalysis = () => {
  const ctx = useContext(AnalysisContext)
  if (!ctx) throw new Error('useAnalysis must be used inside AnalysisProvider')
  return ctx
}
