import { useState, useEffect } from 'react'
import s from './PaymentModal.module.css'

function formatCardNumber(val) {
  return val.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim()
}

function formatExpiry(val) {
  const digits = val.replace(/\D/g, '').slice(0, 4)
  if (digits.length >= 3) return digits.slice(0, 2) + ' / ' + digits.slice(2)
  return digits
}

function detectBrand(num) {
  const n = num.replace(/\s/g, '')
  if (/^4/.test(n)) return 'visa'
  if (/^5[1-5]/.test(n)) return 'mastercard'
  return null
}

const ICON_MAP = {
  plus:    { icon: 'ti-star',   bg: 'rgba(14,165,160,0.12)',  color: 'var(--teal)' },
  premium: { icon: 'ti-crown',  bg: 'rgba(251,191,36,0.12)',  color: '#d97706' },
}

export default function PaymentModal({ planName, planKey, period, price, onClose, onSuccess }) {
  const [form, setForm] = useState({ name: '', card: '', expiry: '', cvc: '' })
  const [errors, setErrors]   = useState({})
  const [status, setStatus]   = useState('idle')  // idle | processing | success | declined
  const [brand, setBrand]     = useState(null)

  // Prevent body scroll
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  function set(field, value) {
    setForm(p => ({ ...p, [field]: value }))
    setErrors(p => ({ ...p, [field]: '' }))
  }

  function validate() {
    const e = {}
    if (!form.name.trim())          e.name   = 'El nombre es requerido.'
    const rawCard = form.card.replace(/\s/g, '')
    if (rawCard.length !== 16)      e.card   = 'Número de tarjeta inválido (16 dígitos).'
    const expParts = form.expiry.replace(/\s/g, '').split('/')
    if (expParts.length !== 2 || expParts[0].length !== 2 || expParts[1].length !== 2)
                                    e.expiry = 'Fecha inválida (MM/AA).'
    if (form.cvc.length < 3)        e.cvc    = 'CVC inválido.'
    return e
  }

  async function handlePay() {
    const e = validate()
    if (Object.keys(e).length) { setErrors(e); return }

    setStatus('processing')
    await new Promise(r => setTimeout(r, 2200))

    const rawCard = form.card.replace(/\s/g, '')
    if (rawCard === '4000000000000002') {
      setStatus('declined')
      return
    }

    const cardInfo = {
      brand: detectBrand(form.card) || 'visa',
      last4: rawCard.slice(-4),
      expiry: form.expiry,
    }

    setStatus('success')
    await new Promise(r => setTimeout(r, 1800))
    onSuccess({ planKey, period, cardInfo })
  }

  const planMeta = ICON_MAP[planKey] || ICON_MAP.premium
  const periodLabel = period === 'monthly' ? 'Facturación mensual' : 'Facturación anual'

  return (
    <div className={s.overlay} onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className={s.modal}>

        {/* ── SUCCESS STATE ── */}
        {status === 'success' && (
          <div className={s.successState}>
            <div className={s.successIcon}><i className="ti ti-check" /></div>
            <h3>Pago exitoso</h3>
            <p>Tu suscripción al Plan <strong>{planName}</strong> ha sido activada.</p>
            <div className={s.successDetail}>S/. {price} · {periodLabel}</div>
          </div>
        )}

        {/* ── DECLINED STATE ── */}
        {status === 'declined' && (
          <div className={s.declinedState}>
            <div className={s.declinedIcon}><i className="ti ti-x" /></div>
            <h3>Pago rechazado</h3>
            <p>Tu tarjeta fue rechazada. Verifica los datos o usa una tarjeta diferente.</p>
            <button className={s.retryBtn} onClick={() => setStatus('idle')}>
              <i className="ti ti-refresh" /> Intentar de nuevo
            </button>
          </div>
        )}

        {/* ── PROCESSING STATE ── */}
        {status === 'processing' && (
          <div className={s.processingState}>
            <div className={s.processingRing}><div /><div /><div /></div>
            <h3>Procesando pago</h3>
            <p>No cierres esta ventana. Estamos verificando tu información.</p>
          </div>
        )}

        {/* ── IDLE FORM ── */}
        {status === 'idle' && (
          <>
            <div className={s.header}>
              <div>
                <h3>Mejorar a Plan {planName}</h3>
                <p>Activa tu suscripción de forma segura</p>
              </div>
              <button className={s.closeBtn} onClick={onClose}><i className="ti ti-x" /></button>
            </div>

            {/* Plan summary */}
            <div className={s.planSummary}>
              <div className={s.summaryLeft}>
                <div className={s.summaryIcon} style={{ background: planMeta.bg, color: planMeta.color }}>
                  <i className={`ti ${planMeta.icon}`} />
                </div>
                <div>
                  <div className={s.summaryName}>Plan {planName}</div>
                  <div className={s.summaryPeriod}>{periodLabel}</div>
                </div>
              </div>
              <div className={s.summaryPrice}>S/. {price}</div>
            </div>

            <div className={s.body}>
              <div className={s.sectionTitle}>Datos de pago</div>

              {/* Name */}
              <div className={s.fieldGroup}>
                <label>Nombre del titular</label>
                <div className={`${s.inputWrap} ${errors.name ? s.err : ''}`}>
                  <i className={`ti ti-user ${s.ico}`} />
                  <input type="text" placeholder="Como aparece en la tarjeta"
                    value={form.name} onChange={e => set('name', e.target.value)} />
                </div>
                {errors.name && <span className={s.fieldErr}>{errors.name}</span>}
              </div>

              {/* Card number */}
              <div className={s.fieldGroup}>
                <label>Número de tarjeta</label>
                <div className={`${s.inputWrap} ${errors.card ? s.err : ''}`}>
                  <i className={`ti ti-credit-card ${s.ico}`} />
                  <input
                    type="text"
                    placeholder="0000 0000 0000 0000"
                    value={form.card}
                    onChange={e => {
                      const fmt = formatCardNumber(e.target.value)
                      set('card', fmt)
                      setBrand(detectBrand(fmt))
                    }}
                  />
                  <div className={s.brands}>
                    <span className={`${s.brand} ${s.visa}       ${brand === 'visa'       ? s.brandActive : ''}`}>VISA</span>
                    <span className={`${s.brand} ${s.mastercard} ${brand === 'mastercard' ? s.brandActive : ''}`}>MC</span>
                  </div>
                </div>
                {errors.card && <span className={s.fieldErr}>{errors.card}</span>}
                <div className={s.cardHint}>
                  Prueba: <code>4242 4242 4242 4242</code> (exitosa) · <code>4000 0000 0000 0002</code> (rechazo)
                </div>
              </div>

              {/* Expiry + CVC */}
              <div className={s.row2}>
                <div className={s.fieldGroup}>
                  <label>Vencimiento</label>
                  <div className={`${s.inputWrap} ${errors.expiry ? s.err : ''}`}>
                    <i className={`ti ti-calendar ${s.ico}`} />
                    <input type="text" placeholder="MM / AA"
                      value={form.expiry}
                      onChange={e => set('expiry', formatExpiry(e.target.value))} />
                  </div>
                  {errors.expiry && <span className={s.fieldErr}>{errors.expiry}</span>}
                </div>
                <div className={s.fieldGroup}>
                  <label>CVC</label>
                  <div className={`${s.inputWrap} ${errors.cvc ? s.err : ''}`}>
                    <i className={`ti ti-lock ${s.ico}`} />
                    <input type="text" placeholder="123" maxLength={4}
                      value={form.cvc}
                      onChange={e => set('cvc', e.target.value.replace(/\D/g, ''))} />
                  </div>
                  {errors.cvc && <span className={s.fieldErr}>{errors.cvc}</span>}
                </div>
              </div>
            </div>

            <div className={s.footer}>
              <div className={s.secureBadge}>
                <i className="ti ti-shield-check" /> Pago seguro y encriptado con SSL
              </div>
              <div className={s.footerActions}>
                <button className={s.cancelBtn} onClick={onClose}>Cancelar</button>
                <button className={s.payBtn} onClick={handlePay}>
                  <i className="ti ti-credit-card" />
                  Pagar S/. {price}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
