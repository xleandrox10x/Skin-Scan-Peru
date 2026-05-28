import { useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useAnalysis } from '@/context/AnalysisContext'
import { RiskBadge } from '@/components/RiskBadge'
import { formatDate } from '@/utils/date'
import s from './Dashboard.module.css'
import h from './History.module.css'

export default function DashboardPage() {
  const { user, plan, usedToday, dailyLimit, quotaPct } = useAuth()
  const { history } = useAnalysis()
  const navigate = useNavigate()
  const [paywallOpen, setPaywallOpen] = useState(false)

  const recent = history.slice(0, 4)

  return (
    <>
    <div className={s.page}>
      {/* Welcome card */}
      <div className={s.welcomeCard}>
        <div className={s.welcomeText}>
          <h2>Bienvenido, {user?.name}</h2>
          <p>Plataforma de análisis IA para lesiones cutáneas</p>
        </div>
        <button className={s.btnScan} onClick={() => navigate('/scanner')}>
          <i className="ti ti-camera" /> Nuevo Escaneo
        </button>
      </div>

      {/* Stats */}
      <div className={s.statsGrid}>
        <div className={s.statCard}>
          <div className={s.statTop}>
            <span className={s.statLabel}>Plan Actual</span>
            <span className={s.statDot} style={{ background: plan === 'premium' ? '#fbbf24' : plan === 'plus' ? '#5eead4' : '#93b4ff' }} />
          </div>
          <div className={s.statPlan}>
            {plan === 'guest' ? 'Plan Invitado' : plan === 'plus' ? 'Plan Plus' : 'Plan Premium'}
          </div>
          <button className={s.statLink} onClick={() => navigate('/plans')}>
            Ver Planes <i className="ti ti-chevron-right" />
          </button>
        </div>

        <div className={s.statCard}>
          <div className={s.statTop}>
            <span className={s.statLabel}>Cuota Diaria</span>
            <i className="ti ti-chart-bar" style={{ fontSize: 17, color: 'var(--text-4)' }} />
          </div>
          <div className={s.statValue}>{usedToday} <span style={{ fontSize: 16, color: 'var(--text-3)' }}>/ {dailyLimit}</span></div>
          <div className={s.miniBar}>
            <div className={s.miniBarFill} style={{ width: `${Math.min(quotaPct, 100)}%`, background: quotaPct >= 100 ? '#ef4444' : quotaPct >= 70 ? '#f59e0b' : 'var(--teal)' }} />
          </div>
          <span className={s.statSub}>{Math.round(quotaPct)}% del límite usado</span>
        </div>

        <div className={s.statCard}>
          <div className={s.statTop}>
            <span className={s.statLabel}>Total Escaneos</span>
            <i className="ti ti-trending-up" style={{ fontSize: 17, color: 'var(--text-4)' }} />
          </div>
          <div className={s.statValue}>{history.length}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 'auto' }}>
            <button className={s.statLink} onClick={() => navigate('/history')}>
              Ver Historial <i className="ti ti-chevron-right" />
            </button>
            {plan === 'guest' && (
              <button className={s.lockBtn} onClick={() => setPaywallOpen(true)} title="Historial bloqueado">
                <i className="ti ti-lock" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Recent */}
      <div className={s.sectionTitle}>Actividad reciente</div>

      {recent.length === 0 ? (
        <div className={s.emptyCard}>
          <i className="ti ti-file-analytics" style={{ fontSize: 38, color: 'var(--text-4)' }} />
          <p>No hay análisis recientes.</p>
          <button className={s.btnScanSm} onClick={() => navigate('/scanner')}>Ir al Escáner</button>
        </div>
      ) : (
        <div className={s.recentList}>
          {recent.map(item => (
            <div key={item.id} className={s.recentItem}>
              <div className={s.recentThumb}>
                <img src={item.imageUrl} alt="análisis" />
              </div>
              <div className={s.recentInfo}>
                <div className={s.recentDiag}>{item.className}</div>
                <div className={s.recentDate}>{formatDate(item.analyzedAt)}</div>
              </div>
              <div className={s.recentRight}>
                <RiskBadge risk={item.risk} label={item.riskLabel} />
                <span className={s.recentConf}>{(item.confidence * 100).toFixed(1)}% confianza</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>

      {paywallOpen && (
        <div className={h.paywallOverlay}>
          <div className={h.paywallModal}>
            <h3>Historial bloqueado</h3>
            <p>Mejora a Plus o Premium para guardar tus análisis, comparar imágenes y descargar reportes en PDF.</p>
            <div className={h.paywallActions}>
              <button className={h.paywallClose} onClick={() => setPaywallOpen(false)}>Cerrar</button>
              <button className={h.paywallAction} onClick={() => window.location.href = '/plans'}>
                Ver planes
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
