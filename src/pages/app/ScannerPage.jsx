import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { useAuth } from '@/context/AuthContext'
import { useAnalysis } from '@/context/AnalysisContext'
import { RiskBadge } from '@/components/RiskBadge'
import s from './Scanner.module.css'

const STEPS = ['Imagen cargada', 'Preprocesando', 'Inferencia CNN', 'Generando reporte']

export default function ScannerPage() {
  const { hasQuota, usedToday, dailyLimit, incrementUsage } = useAuth()
  const { analyze } = useAnalysis()

  const [view, setView]         = useState('upload')   // upload | preview | loading | result
  const [file, setFile]         = useState(null)
  const [preview, setPreview]   = useState(null)
  const [result, setResult]     = useState(null)
  const [step, setStep]         = useState(0)
  const [error, setError]       = useState('')

  const VALID_TYPES = ['image/jpeg', 'image/png', 'image/webp']
  const MAX_SIZE    = 10 * 1024 * 1024

  function handleFile(f) {
    setError('')
    if (!VALID_TYPES.includes(f.type)) { setError('Formato no permitido. Usa JPG, PNG o WEBP.'); return }
    if (f.size > MAX_SIZE)             { setError('El archivo supera los 10 MB.'); return }
    setFile(f)
    setPreview(URL.createObjectURL(f))
    setView('preview')
  }

  const onDrop = useCallback(accepted => { if (accepted[0]) handleFile(accepted[0]) }, [])
  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept: { 'image/*': ['.jpg','.jpeg','.png','.webp'] }, maxFiles: 1, noClick: true })

  async function runAnalysis() {
    if (!hasQuota) { setError('Alcanzaste el límite de análisis diarios. Actualiza tu plan.'); return }
    setView('loading')
    setStep(0)
    // Animate steps
    const delays = [600, 1200, 2200]
    delays.forEach((d, i) => setTimeout(() => setStep(i + 1), d))
    try {
      const res = await analyze(preview)
      incrementUsage()
      setResult(res)
      setView('result')
    } catch {
      setError('Error al procesar la imagen. Intenta de nuevo.')
      setView('upload')
    }
  }

  function reset() {
    setView('upload'); setFile(null)
    setPreview(null);  setResult(null)
    setStep(0);        setError('')
  }

  return (
    <div className={s.page}>
      {/* UPLOAD */}
      {view === 'upload' && (
        <div className={s.uploadView}>
          <div
            {...getRootProps()}
            className={`${s.dropzone} ${isDragActive ? s.dragover : ''}`}
          >
            <input {...getInputProps()} />
            <input id="file-inp" type="file" accept=".jpg,.jpeg,.png,.webp" style={{ display:'none' }}
              onChange={e => e.target.files[0] && handleFile(e.target.files[0])} />
            <input id="camera-inp" type="file" accept="image/*" capture="environment" style={{ display:'none' }}
              onChange={e => e.target.files[0] && handleFile(e.target.files[0])} />
            <div className={s.dropIconWrap}>
              <i className="ti ti-cloud-upload" />
            </div>
            <h3>Arrastra tu imagen aquí</h3>
            <p>o selecciónala desde tu dispositivo</p>
            <span className={s.dropMeta}>JPG, PNG o WEBP · Máximo 10 MB</span>
            <div className={s.buttonRow}>
              <button className={s.btnPrimary} onClick={() => document.getElementById('file-inp').click()}>
                <i className="ti ti-upload" /> Seleccionar Imagen
              </button>
              <button className={s.btnGhost} onClick={() => document.getElementById('camera-inp').click()}>
                <i className="ti ti-camera" /> Tomar Foto
              </button>
            </div>
          </div>
          {error && <div className={s.errorBanner}><i className="ti ti-alert-circle" /> {error}</div>}
          <div className={s.infoBanner}>
            <i className="ti ti-info-circle" />
            <div>
              <strong>Cuota disponible</strong><br />
              Tienes {Math.max(0, dailyLimit - usedToday)} análisis disponibles hoy.
            </div>
          </div>
        </div>
      )}

      {/* PREVIEW */}
      {view === 'preview' && (
        <div className={s.previewView}>
          <div className={s.previewLayout}>
            <div className={s.previewImgBox}>
              <img src={preview} alt="Vista previa" />
              <div className={s.previewOverlay}>
                <button className={s.btnGhostSm} onClick={reset}><i className="ti ti-x" /> Cambiar</button>
              </div>
            </div>
            <div className={s.previewInfo}>
              <div>
                <div className={s.previewFileName}>{file?.name}</div>
                <div className={s.previewFileMeta}>{(file?.size / 1024).toFixed(1)} KB · {file?.type.split('/')[1].toUpperCase()}</div>
              </div>
              <hr className={s.divider} />
              <p className={s.previewNote}>
                Asegúrate de que la imagen muestre claramente la lesión cutánea con buena iluminación antes de continuar con el análisis.
              </p>
              <div className={s.previewActions}>
                <button className={s.btnGhost} onClick={reset}>Cancelar</button>
                <button className={s.btnPrimary} onClick={runAnalysis}>
                  <i className="ti ti-brain" /> Analizar ahora
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LOADING */}
      {view === 'loading' && (
        <div className={s.loadingView}>
          <div className={s.loadingRing}>
            <div /><div /><div />
          </div>
          <h3>Analizando imagen</h3>
          <p>La IA está procesando tu imagen. Esto puede tardar hasta 10 segundos.</p>
          <div className={s.steps}>
            {STEPS.map((label, i) => (
              <div key={i} className={`${s.step} ${i < step ? s.stepDone : i === step ? s.stepActive : ''}`}>
                <i className={`ti ${i < step ? 'ti-check' : 'ti-point'}`} />
                {label}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* RESULT */}
      {view === 'result' && result && (
        <div className={s.resultView}>
          <div className={s.resultHeader}>
            <h2>Resultado del análisis</h2>
            <button className={s.btnGhost} onClick={reset}><i className="ti ti-refresh" /> Nuevo análisis</button>
          </div>
          <div className={s.resultGrid}>
            <div className={s.resultImgCard}>
              <img src={result.imageUrl} alt="Analizada" />
            </div>
            <div className={s.resultDataCard}>
              <RiskBadge risk={result.risk} label={result.riskLabel} />
              <div className={s.resultDiagnosis}>{result.className}</div>
              <div className={s.confRow}>
                <span className={s.confLabel}>Confianza del modelo</span>
                <span className={s.confValue}>{(result.confidence * 100).toFixed(1)}%</span>
              </div>
              <div className={s.confBar}>
                <div className={s.confFill} style={{ width: `${result.confidence * 100}%` }} />
              </div>
              <div className={s.topPreds}>
                <div className={s.predTitle}>Top predicciones</div>
                {result.topPredictions.map((p, i) => (
                  <div key={i} className={s.predRow}>
                    <span className={s.predName}>{p.name}</span>
                    <div className={s.predBarWrap}>
                      <div className={s.predBar} style={{ width: `${p.confidence * 100}%` }} />
                    </div>
                    <span className={s.predPct}>{(p.confidence * 100).toFixed(1)}%</span>
                  </div>
                ))}
              </div>
              <hr className={s.divider} />
              <div className={s.recTitle}>Recomendación médica</div>
              <p className={s.recText}>{result.recommendation}</p>
            </div>
          </div>
          <div className={s.disclaimer}>
            <i className="ti ti-alert-triangle" />
            Este análisis es orientativo y no reemplaza la evaluación de un profesional médico. Consulta siempre con un dermatólogo certificado.
          </div>
        </div>
      )}
    </div>
  )
}
