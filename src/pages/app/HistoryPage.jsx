import { useState, useMemo, useCallback } from 'react'
import { jsPDF } from 'jspdf'
import { useAuth } from '@/context/AuthContext'
import { useAnalysis } from '@/context/AnalysisContext'
import { RiskBadge } from '@/components/RiskBadge'
import { formatDate } from '@/utils/date'
import { format, subDays } from 'date-fns'
import s from './History.module.css'

const RISK_ORDER = { bajo: 1, medio: 2, alto: 3, muy_alto: 4 }

function buildEvolution(selected) {
  const ordered = [...selected].reverse()
  const first = ordered[0]
  const last = ordered[ordered.length - 1]
  const alertaIncremento = RISK_ORDER[last.risk] > RISK_ORDER[first.risk]
  const confidenceChange = last.confidence - first.confidence

  return {
    selected,
    metrics_evolucion: {
      firstDate: first.analyzedAt,
      lastDate: last.analyzedAt,
      alerta_incremento: alertaIncremento,
      confidenceDelta: confidenceChange,
      firstConfidence: first.confidence,
      lastConfidence: last.confidence,
      steps: ordered.map(item => ({
        id: item.id,
        date: item.analyzedAt,
        confidence: item.confidence,
        risk: item.risk,
        label: item.riskLabel,
        className: item.className,
      })),
    },
  }
}

export default function HistoryPage() {
  const { history } = useAnalysis()
  const { plan } = useAuth()

  const today = format(new Date(), 'yyyy-MM-dd')
  const [from, setFrom]   = useState(format(subDays(new Date(), 30), 'yyyy-MM-dd'))
  const [to, setTo]       = useState(today)
  const [compareMode, setCompareMode] = useState(false)
  const [selectedIds, setSelectedIds] = useState([])
  const [compareView, setCompareView] = useState(false)
  const [compareData, setCompareData] = useState(null)
  const [detailItem, setDetailItem] = useState(null)
  const [paywallOpen, setPaywallOpen] = useState(false)
  const [notice, setNotice] = useState('')

  const filtered = useMemo(() => {
    if (!from && !to) return history
    return history.filter(item => {
      const d = item.analyzedAt.slice(0, 10)
      return (!from || d >= from) && (!to || d <= to)
    })
  }, [history, from, to])

  // If user is guest, show the locked banner page
  if (plan === 'guest') {
    return (
      <div className={s.page}>
        <div className={s.emptyState}>
          <div style={{ width: 56, height: 56, background: 'var(--surface-2)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 6 }}>
            <i className="ti ti-lock" style={{ fontSize: 22, color: 'var(--text-3)' }} />
          </div>
          <h3>Historial bloqueado</h3>
          <p>Mejora a Plus o Premium para guardar tus análisis, comparar imágenes y descargar reportes en PDF.</p>
          <button className={s.presetBtn} onClick={() => window.location.href = '/plans'}>
            <i className="ti ti-crown" /> Ver planes
          </button>
        </div>
      </div>
    )
  }

  const selectedItems = useMemo(
    () => filtered.filter(item => selectedIds.includes(item.id)),
    [filtered, selectedIds],
  )

  const canCompare = selectedItems.length >= 2 && selectedItems.length <= 3
  const isGuest = plan === 'guest'

  const toggleCompareMode = () => {
    setCompareMode(prev => !prev)
    setSelectedIds([])
    setCompareView(false)
    setCompareData(null)
    setNotice('')
  }

  const handleCardToggle = (id) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(prev => prev.filter(itemId => itemId !== id))
      setNotice('')
      return
    }

    if (selectedIds.length >= 3) {
      setNotice('Puedes seleccionar hasta 3 análisis para comparar.')
      return
    }

    setSelectedIds(prev => [...prev, id])
    setNotice('')
  }

  const handleCompare = () => {
    if (isGuest) {
      setPaywallOpen(true)
      return
    }
    if (!canCompare) {
      setNotice('Selecciona entre 2 y 3 análisis para habilitar la comparación.')
      return
    }

    const result = buildEvolution(selectedItems)
    setCompareData(result)
    setCompareView(true)
  }

  const closeCompare = () => {
    setCompareView(false)
    setCompareMode(false)
    setSelectedIds([])
    setCompareData(null)
    setNotice('')
  }

  const openDetail = useCallback((item) => {
    if (compareMode) return
    setDetailItem(item)
  }, [compareMode])

  const closeDetail = () => {
    setDetailItem(null)
  }

  const toDataUrl = (url) => new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = img.naturalWidth
      canvas.height = img.naturalHeight
      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0)
      resolve(canvas.toDataURL('image/jpeg', 0.85))
    }
    img.onerror = () => resolve(null)
    img.src = url
  })

  const downloadPdf = async (item) => {
    if (plan !== 'premium') return
    const doc = new jsPDF({ unit: 'px', format: 'a4' })
    doc.setFontSize(18)
    doc.text('SkinScan Perú — Reporte de Análisis', 40, 50)
    doc.setFontSize(12)
    doc.text(`Fecha: ${formatDate(item.analyzedAt)}`, 40, 80)
    doc.text(`Diagnóstico: ${item.className}`, 40, 100)

    const badgeX = 160
    const badgeY = 110
    const badgeWidth = 20
    const badgeHeight = 10
    doc.setFillColor(item.riskColor || '#f97316')
    doc.rect(badgeX, badgeY, badgeWidth, badgeHeight, 'F')
    doc.setTextColor('#111')
    doc.text(`Riesgo: ${item.riskLabel}`, 40, 120)
    doc.text(`Confianza: ${(item.confidence * 100).toFixed(1)}%`, 40, 140)
    doc.setFontSize(12)
    doc.text('Recomendación:', 40, 170)
    doc.setFontSize(11)
    doc.text(item.recommendation, 40, 190, { maxWidth: 510 })

    const imageData = await toDataUrl(item.imageUrl)
    if (imageData) {
      const maxWidth = 510
      const scale = Math.min(maxWidth / 300, 1)
      doc.addImage(imageData, 'JPEG', 40, 240, 510, 360 * scale)
    }

    doc.save(`SkinScan-${item.id}.pdf`)
  }

  const clearFilters = () => {
    setFrom('')
    setTo('')
  }

  if (history.length === 0) {
    return (
      <div className={s.page}>
        <div className={s.emptyState}>
          <i className="ti ti-history" />
          <h3>Aún no tienes análisis</h3>
          <p>Realiza un primer escaneo para empezar a registrar tu evolución.</p>
        </div>
      </div>
    )
  }

  return (
    <div className={s.page}>
      <div className={s.headerRow}>
        <div>
          <p className={s.sectionLabel}>Historial</p>
          <h2>Comparar análisis previos</h2>
          <p className={s.sectionDescription}>
            Selecciona hasta 3 registros para contrastar la evolución visual y las métricas de confianza.
          </p>
        </div>
        <div className={s.actionsRow}>
          <button
            className={`${s.modeBtn} ${compareMode ? s.modeBtnActive : ''}`}
            onClick={toggleCompareMode}
          >
            <i className="ti ti-arrows-diagonal" /> {compareMode ? 'Salir de comparar' : 'Modo Comparar'}
          </button>
          <button
            className={`${s.compareBtn} ${canCompare ? '' : s.compareBtnDisabled}`}
            onClick={handleCompare}
            disabled={!canCompare && !isGuest}
          >
            <i className="ti ti-layout-grid" /> Comparar {selectedItems.length > 0 ? `(${selectedItems.length})` : ''}
          </button>
        </div>
      </div>

      <div className={s.toolbar}>
        <div className={s.filterGroup}>
          <span className={s.filterLabel}>Desde</span>
          <input type="date" className={s.dateInput} value={from} onChange={e => setFrom(e.target.value)} max={to || today} />
        </div>
        <div className={s.filterGroup}>
          <span className={s.filterLabel}>Hasta</span>
          <input type="date" className={s.dateInput} value={to} onChange={e => setTo(e.target.value)} min={from} max={today} />
        </div>
        <button className={s.presetBtn} onClick={() => { setFrom(format(subDays(new Date(), 7), 'yyyy-MM-dd')); setTo(today) }}>
          <i className="ti ti-calendar" /> Últimos 7 días
        </button>
        <button className={s.presetBtn} onClick={() => { setFrom(format(subDays(new Date(), 30), 'yyyy-MM-dd')); setTo(today) }}>
          <i className="ti ti-calendar" /> Últimos 30 días
        </button>
        <button className={s.clearBtn} onClick={clearFilters}>
          <i className="ti ti-x" /> Limpiar
        </button>
      </div>

      <div className={s.resultsHeader}>
        <span className={s.resultsCount}>{filtered.length} registro{filtered.length !== 1 ? 's' : ''}</span>
        {compareMode && (
          <span className={s.helperText}>
            Selecciona {selectedItems.length || 2} de 2 a 3 para comparar.
          </span>
        )}
      </div>

      {notice && <div className={s.noticeBanner}>{notice}</div>}

      <div className={s.list}>
        {filtered.map(item => {
          const selected = selectedIds.includes(item.id)
          return (
            <div
              key={item.id}
              className={`${s.item} ${selected ? s.selectedItem : ''}`}
              onClick={() => !compareMode && openDetail(item)}
              style={{ cursor: compareMode ? 'default' : 'pointer' }}
            >
              {compareMode && (
                <label className={s.selectCheckbox} onClick={e => e.stopPropagation()}>
                  <input
                    type="checkbox"
                    checked={selected}
                    onChange={() => handleCardToggle(item.id)}
                  />
                  <span>Seleccionar</span>
                </label>
              )}
              <div className={s.cardContent}>
                <div className={s.thumb}>
                  <img src={item.imageUrl} alt="análisis" />
                </div>
                <div className={s.info}>
                  <div className={s.diagnosis}>{item.className}</div>
                  <div className={s.date}>{formatDate(item.analyzedAt)}</div>
                </div>
                <div className={s.right}>
                  <RiskBadge risk={item.risk} label={item.riskLabel} />
                  <span className={s.conf}>{(item.confidence * 100).toFixed(1)}% confianza</span>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {compareView && compareData && (
        <div className={s.comparePanel}>
          <div className={s.compareHeader}>
            <div>
              <p className={s.sectionLabel}>Comparación</p>
              <h2>Comparación lado a lado</h2>
            </div>
            <button className={s.closeCompare} onClick={closeCompare}>
              <i className="ti ti-x" /> Cerrar comparación
            </button>
          </div>

          <div className={s.compareGrid}>
            {compareData.selected.map((item, index) => (
              <div key={item.id} className={s.compareCard}>
                <div className={s.compareMeta}>
                  <span>{`Análisis ${index + 1}`}</span>
                  <strong>{formatDate(item.analyzedAt)}</strong>
                </div>
                <div className={s.compareImage}>
                  <img src={item.imageUrl} alt={`Análisis ${index + 1}`} />
                </div>
                <div className={s.compareInfo}>
                  <div className={s.compareDiagnosis}>{item.className}</div>
                  <RiskBadge risk={item.risk} label={item.riskLabel} />
                  <div className={s.compareConfidence}>{(item.confidence * 100).toFixed(1)}% confianza</div>
                </div>
              </div>
            ))}
          </div>

          <div className={s.evolutionPanel}>
            {compareData.metrics_evolucion.alerta_incremento && (
              <div className={s.alertBanner}>
                <span>⚠️</span>
                <div>
                  <strong>Atención:</strong> La IA ha detectado cambios o un aumento en el nivel de riesgo entre estos análisis.
                  Te recomendamos descargar este reporte y agendar una cita con un dermatólogo especialista.
                </div>
              </div>
            )}

            <div className={s.metricsGrid}>
              <div className={s.metricCard}>
                <span className={s.metricLabel}>Confianza inicial</span>
                <strong>{(compareData.metrics_evolucion.firstConfidence * 100).toFixed(1)}%</strong>
              </div>
              <div className={s.metricCard}>
                <span className={s.metricLabel}>Confianza final</span>
                <strong>{(compareData.metrics_evolucion.lastConfidence * 100).toFixed(1)}%</strong>
              </div>
              <div className={s.metricCard}>
                <span className={s.metricLabel}>Cambio de confianza</span>
                <strong>{(compareData.metrics_evolucion.confidenceDelta * 100).toFixed(1)}%</strong>
              </div>
            </div>

            <div className={s.progressContainer}>
              <div className={s.progressLabel}>Evolución de confianza</div>
              <div className={s.progressBar}>
                <div className={s.progressFill} style={{ width: `${Math.max(0, Math.min((compareData.metrics_evolucion.lastConfidence - compareData.metrics_evolucion.firstConfidence) * 100 + 50, 100))}%` }} />
              </div>
            </div>

            <div className={s.timelineList}>
              {compareData.metrics_evolucion.steps.map((step, idx) => (
                <div key={step.id} className={s.timelineStep}>
                  <div className={s.timelineDot}>{idx + 1}</div>
                  <div>
                    <div className={s.timelineTitle}>{formatDate(step.date)} · {step.label}</div>
                    <div>{step.className} · {(step.confidence * 100).toFixed(1)}% confianza</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {detailItem && (
        <div className={s.detailOverlay} onClick={closeDetail}>
          <div className={s.detailModal} onClick={e => e.stopPropagation()}>
            <div className={s.detailHeader}>
              <div>
                <p className={s.sectionLabel}>Detalle del análisis</p>
                <div className={s.detailTitleRow}>
                  <h3>{detailItem.className}</h3>
                  {plan === 'premium' ? (
                    <span className={s.premiumBadge}><i className="ti ti-crown" /> Premium</span>
                  ) : (
                    <span className={s.premiumBadgeDisabled}><i className="ti ti-lock" /> Premium</span>
                  )}
                </div>
                <p className={s.detailMeta}>{formatDate(detailItem.analyzedAt)}</p>
              </div>
              <button className={s.detailClose} onClick={closeDetail}>
                <i className="ti ti-x" />
              </button>
            </div>
            <div className={s.detailBody}>
              <div className={s.detailImage}>
                <img src={detailItem.imageUrl} alt="Detalle del análisis" />
              </div>
              <div className={s.detailInfo}>
                <div className={s.detailRow}>
                  <span>Diagnóstico</span>
                  <strong>{detailItem.className}</strong>
                </div>
                <div className={s.detailRow}>
                  <span>Riesgo</span>
                  <RiskBadge risk={detailItem.risk} label={detailItem.riskLabel} />
                </div>
                <div className={s.detailRow}>
                  <span>Confianza</span>
                  <strong>{(detailItem.confidence * 100).toFixed(1)}%</strong>
                </div>
                <div className={s.detailRow}>
                  <span>Recomendación</span>
                  <p>{detailItem.recommendation}</p>
                </div>
              </div>
            </div>
            <div className={s.detailFooter}>
              <button
                className={`${s.downloadBtn} ${plan !== 'premium' ? s.downloadBtnDisabled : ''}`}
                onClick={() => downloadPdf(detailItem)}
                disabled={plan !== 'premium'}
              >
                <i className="ti ti-file-text" /> Descargar PDF
              </button>
              {plan !== 'premium' && (
                <span className={s.premiumHint}>Disponible solo en Premium</span>
              )}
            </div>
          </div>
        </div>
      )}

      {paywallOpen && (
        <div className={s.paywallOverlay}>
          <div className={s.paywallModal}>
            <h3>¡Monitorea la evolución de tu piel con el Plan Plus!</h3>
            <p>
              Esta función te permite comparar visual y matemáticamente tus registros históricos.
              Actualiza tu plan aquí para acceder a comparaciones avanzadas y seguimiento profesional.
            </p>
            <div className={s.paywallActions}>
              <button className={s.paywallClose} onClick={() => setPaywallOpen(false)}>Cerrar</button>
              <button className={s.paywallAction} onClick={() => window.location.href = '/plans'}>
                Actualizar a Plus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
