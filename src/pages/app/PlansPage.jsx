import { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import PaymentModal from '@/components/PaymentModal'
import s from './Plans.module.css'

const PLANS = {
  guest: {
    key: 'guest',
    name: 'Invitado',
    icon: 'ti-user',
    iconClass: 'guest',
    monthly: 0,
    yearly: 0,
    features: [
      { label: '5 escaneos por día',      ok: true },
      { label: 'Resultados básicos',       ok: true },
      { label: 'Historial de análisis',   ok: false },
      { label: 'Comparador visual',        ok: false },
      { label: 'Reportes PDF',             ok: false },
      { label: 'Análisis avanzado',        ok: false },
      { label: 'Soporte prioritario',      ok: false },
    ],
  },
  plus: {
    key: 'plus',
    name: 'Plus',
    icon: 'ti-star',
    iconClass: 'plus',
    monthly: 19.9,
    yearly: 190,
    features: [
      { label: '50 escaneos por día',     ok: true },
      { label: 'Resultados detallados',   ok: true },
      { label: 'Historial de análisis',   ok: true },
      { label: 'Comparador visual',        ok: true },
      { label: 'Reportes PDF',             ok: false },
      { label: 'Análisis avanzado',        ok: false },
      { label: 'Soporte prioritario',      ok: false },
    ],
  },
  premium: {
    key: 'premium',
    name: 'Premium',
    icon: 'ti-crown',
    iconClass: 'premium',
    monthly: 29.9,
    yearly: 490,
    features: [
      { label: 'Escaneos ilimitados',      ok: true },
      { label: 'Resultados detallados',    ok: true },
      { label: 'Historial de análisis',    ok: true },
      { label: 'Comparador visual',        ok: true },
      { label: 'Reportes PDF',             ok: true },
      { label: 'Análisis avanzado',        ok: true },
      { label: 'Soporte prioritario',      ok: true },
    ],
  },
}

export default function PlansPage() {
  const { plan: currentPlan, upgradePlan, updatePaymentCard } = useAuth()
  const [period, setPeriod]   = useState('monthly')
  const [modal, setModal]     = useState(null)   // { plan, period, price }

  function openModal(planKey) {
    const p = PLANS[planKey]
    const price = period === 'monthly' ? p.monthly : p.yearly
    setModal({ planKey, planName: p.name, period, price })
  }

  function handleSuccess({ planKey, period, cardInfo }) {
    upgradePlan(planKey, period)
    updatePaymentCard(cardInfo)
    setModal(null)
  }

  return (
    <div className={s.page}>
      <div className={s.intro}>
        <h2>Elige tu plan</h2>
        <p>Accede a todas las funcionalidades con el plan que mejor se adapte a ti.</p>

        <div className={s.periodToggle}>
          <button
            className={`${s.periodBtn} ${period === 'monthly' ? s.periodActive : ''}`}
            onClick={() => setPeriod('monthly')}
          >
            Mensual
          </button>
          <button
            className={`${s.periodBtn} ${period === 'yearly' ? s.periodActive : ''}`}
            onClick={() => setPeriod('yearly')}
          >
            Anual <span className={s.discountBadge}>−17%</span>
          </button>
        </div>
      </div>

      <div className={s.grid}>
        {Object.values(PLANS).map(plan => {
          const isCurrent = plan.key === currentPlan
          const price = period === 'monthly' ? plan.monthly : plan.yearly
          const isFeatured = plan.key === 'premium'

          return (
            <div
              key={plan.key}
              className={`${s.card} ${isFeatured ? s.featured : ''} ${isCurrent ? s.current : ''}`}
            >
              {isFeatured && <div className={s.featuredLabel}>Más popular</div>}

              <div className={s.cardHeader}>
                <div className={`${s.planIcon} ${s[plan.iconClass]}`}>
                  <i className={`ti ${plan.icon}`} />
                </div>
                <div>
                  <div className={s.planName}>{plan.name}</div>
                  {isCurrent && <span className={s.activeBadge}>Plan activo</span>}
                </div>
              </div>

              <div className={s.priceBlock}>
                <span className={s.priceAmount}>
                  {price === 0 ? 'Gratis' : `S/. ${price}`}
                </span>
                {price > 0 && (
                  <span className={s.pricePeriod}>
                    {period === 'monthly' ? '/mes' : '/año'}
                  </span>
                )}
              </div>

              {period === 'yearly' && plan.monthly > 0 && (
                <div className={s.yearlySaving}>
                  Ahorras S/. {plan.monthly * 12 - plan.yearly} al año
                </div>
              )}

              <ul className={s.features}>
                {plan.features.map((f, i) => (
                  <li key={i} className={`${s.feature} ${f.ok ? '' : s.featureOff}`}>
                    <i className={`ti ${f.ok ? 'ti-circle-check' : 'ti-circle-x'}`} />
                    {f.label}
                  </li>
                ))}
              </ul>

              {isCurrent ? (
                <button className={s.btnCurrent} disabled>Plan actual</button>
              ) : plan.key === 'guest' ? (
                <button className={s.btnCurrent} disabled>Plan gratuito</button>
              ) : (
                <button
                  className={`${s.btn} ${isFeatured ? s.btnPremium : s.btnUpgrade}`}
                  onClick={() => openModal(plan.key)}
                >
                  Mejorar a {plan.name}
                </button>
              )}
            </div>
          )
        })}
      </div>

      {/* Guarantee strip */}
      <div className={s.guarantee}>
        <div className={s.guaranteeItem}>
          <i className="ti ti-shield-check" />
          <span>Pago 100% seguro con SSL</span>
        </div>
        <div className={s.guaranteeItem}>
          <i className="ti ti-refresh" />
          <span>Cancela cuando quieras</span>
        </div>
        <div className={s.guaranteeItem}>
          <i className="ti ti-headset" />
          <span>Soporte en español</span>
        </div>
      </div>

      {modal && (
        <PaymentModal
          planName={modal.planName}
          planKey={modal.planKey}
          period={modal.period}
          price={modal.price}
          onClose={() => setModal(null)}
          onSuccess={handleSuccess}
        />
      )}
    </div>
  )
}
