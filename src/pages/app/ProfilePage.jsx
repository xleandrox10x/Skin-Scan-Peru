import { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import s from './Profile.module.css'

const ACCESS_LEVEL = { guest: 0, plus: 1, premium: 2 }
const FEATURE_LIST = [
  { label: 'Historial de análisis', access: 'plus' },
  { label: 'Comparador visual', access: 'plus' },
  { label: 'Reportes PDF', access: 'premium' },
  { label: 'Análisis avanzado', access: 'premium' },
  { label: 'Soporte prioritario', access: 'premium' },
]

export default function ProfilePage() {
  const {
    user,
    plan,
    planExpiry,
    paymentCard,
    changePassword,
    logout,
  } = useAuth()

  const [form, setForm] = useState({ current: '', next: '', confirm: '' })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const currentPlanLabel = plan === 'guest' ? 'Plan Invitado' : plan === 'plus' ? 'Plan Plus' : 'Plan Premium'
  const planExpiryLabel = planExpiry ? new Date(planExpiry).toLocaleDateString('es-PE') : 'No aplica'

  function handleChange(field, value) {
    setForm(prev => ({ ...prev, [field]: value }))
    setError('')
    setSuccess('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const { current, next, confirm } = form

    if (!current || !next || !confirm) {
      setError('Completa todos los campos para cambiar la contraseña.')
      return
    }
    if (next.length < 6) {
      setError('La nueva contraseña debe tener al menos 6 caracteres.')
      return
    }
    if (next !== confirm) {
      setError('Las contraseñas no coinciden.')
      return
    }

    const result = changePassword(current, next)
    if (!result.ok) {
      setError(result.message)
      return
    }

    setSuccess('Contraseña actualizada correctamente.')
    setForm({ current: '', next: '', confirm: '' })
  }

  return (
    <div className={s.page}>
      <div className={s.headerBar}>
        <div>
          <p className={s.sectionLabel}>Perfil de usuario</p>
          <h2>Mi cuenta</h2>
          <p className={s.sectionDescription}>
            Revisa tus datos registrados, tu suscripción activa y los accesos bloqueados según tu plan.
          </p>
        </div>
        <button className={s.logoutBtn} onClick={logout}>
          <i className="ti ti-logout" /> Cerrar sesión
        </button>
      </div>

      <div className={s.grid}>
        <section className={s.card}>
          <div className={s.cardHeader}>
            <div className={s.avatar}>{user?.avatar}</div>
            <div>
              <span className={s.detailLabel}>Usuario</span>
              <h3>{user?.name}</h3>
              <p className={s.detailMeta}>{user?.email}</p>
            </div>
          </div>

          <div className={s.infoRow}>
            <div>
              <span className={s.detailLabel}>Plan activo</span>
              <strong className={s.planTag}>{currentPlanLabel}</strong>
            </div>
            <div>
              <span className={s.detailLabel}>Válido hasta</span>
              <strong>{plan === 'guest' ? 'Sin plan de pago activo' : planExpiryLabel}</strong>
            </div>
          </div>

          <div className={s.cardSection}>
            <div className={s.sectionTitle}>Método de pago</div>
            {paymentCard ? (
              <div className={s.cardInfo}>
                <div className={s.cardBrand} data-brand={paymentCard.brand}>
                  <i className="ti ti-credit-card" />
                </div>
                <div>
                  <div className={s.cardLabel}>{paymentCard.brand?.toUpperCase() || 'Tarjeta'}</div>
                  <div className={s.cardMeta}>•••• {paymentCard.last4} · Vence {paymentCard.expiry}</div>
                </div>
              </div>
            ) : (
              <p className={s.emptyState}>No hay tarjeta de pago registrada.</p>
            )}
          </div>
        </section>

        <section className={s.card}>
          <div className={s.cardHeaderAlt}>
            <span className={s.sectionTitle}>Acciones</span>
            <p className={s.sectionDescription}>Actualiza tu contraseña o revisa los accesos bloqueados para tu plan actual.</p>
          </div>

          <form className={s.passwordForm} onSubmit={handleSubmit}>
            <label>
              Contraseña actual
              <input type="password" value={form.current} onChange={e => handleChange('current', e.target.value)} />
            </label>
            <label>
              Nueva contraseña
              <input type="password" value={form.next} onChange={e => handleChange('next', e.target.value)} />
            </label>
            <label>
              Confirmar nueva contraseña
              <input type="password" value={form.confirm} onChange={e => handleChange('confirm', e.target.value)} />
            </label>
            {error && <div className={s.formError}>{error}</div>}
            {success && <div className={s.formSuccess}>{success}</div>}
            <button type="submit" className={s.primaryBtn}>Cambiar contraseña</button>
          </form>

          <div className={s.lockedFeatures}>
            <div className={s.sectionTitle}>Funciones bloqueadas</div>
            <p className={s.featureNotice}>
              Si estás en el plan Invitado no podrás usar algunas funciones Plus o Premium.
              Si estás en Plus, las funciones Premium se mantendrán bloqueadas.
            </p>
            <ul className={s.featureList}>
              {FEATURE_LIST.map(item => {
                const allowed = ACCESS_LEVEL[plan] >= ACCESS_LEVEL[item.access]
                return (
                  <li key={item.label} className={allowed ? s.featureOk : s.featureLocked}>
                    <i className={`ti ${allowed ? 'ti-circle-check' : 'ti-lock'}`} />
                    {item.label}
                    {!allowed && <span className={s.featureBadge}>{item.access === 'plus' ? 'Plus' : 'Premium'}</span>}
                  </li>
                )
              })}
            </ul>
          </div>
        </section>
      </div>
    </div>
  )
}
