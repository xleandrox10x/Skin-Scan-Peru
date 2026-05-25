import { useState } from 'react'
import { Link } from 'react-router-dom'
import s from './Auth.module.css'

export default function ForgotPage() {
  const [email, setEmail]       = useState('')
  const [error, setError]       = useState('')
  const [sent, setSent]         = useState(false)
  const [loading, setLoading]   = useState(false)

  async function handleSubmit(ev) {
    ev.preventDefault()
    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) {
      setError('Ingresa un correo electrónico válido.')
      return
    }
    setLoading(true)
    await new Promise(r => setTimeout(r, 800))
    setLoading(false)
    setSent(true)
  }

  if (sent) {
    return (
      <div className={s.card}>
        <div style={{ textAlign: 'center', padding: '1rem 0' }}>
          <div style={{ width: 56, height: 56, background: 'var(--green-bg)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem', fontSize: 26, color: 'var(--green)' }}>
            <i className="ti ti-mail-check" />
          </div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, marginBottom: 8 }}>Revisa tu correo</h2>
          <p style={{ fontSize: 13, color: 'var(--text-2)', lineHeight: 1.6, marginBottom: '1.5rem' }}>
            Si el correo <strong>{email}</strong> está registrado, recibirás un enlace de recuperación en los próximos minutos.
          </p>
          <Link to="/login" className={s.backLink}>
            <i className="ti ti-arrow-left" /> Volver al inicio de sesión
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className={s.card}>
      <div className={s.cardHeader}>
        <h2>Recuperar contraseña</h2>
        <p>Te enviaremos un enlace de acceso seguro</p>
      </div>

      <form className={s.form} onSubmit={handleSubmit} noValidate>
        <div className={s.fieldGroup}>
          <label>Correo electrónico</label>
          <div className={`${s.inputWrap} ${error ? s.error : ''}`}>
            <i className={`ti ti-mail ${s.inputIcon}`} />
            <input type="email" placeholder="tu@email.com" autoComplete="email" value={email}
              onChange={e => { setEmail(e.target.value); setError('') }} />
          </div>
          {error && <span className={s.fieldError}>{error}</span>}
        </div>
        <button type="submit" className={s.submitBtn} disabled={loading}>
          {loading ? <Spinner /> : <><span>Enviar Enlace</span><i className="ti ti-send" style={{fontSize:15}} /></>}
        </button>
      </form>

      <div className={s.divider}><span>o</span></div>
      <Link to="/login" className={s.backLink}>
        <i className="ti ti-arrow-left" /> Volver al inicio de sesión
      </Link>
    </div>
  )
}

function Spinner() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 12a9 9 0 1 1-6.219-8.56" style={{animation:'spin 0.8s linear infinite',transformOrigin:'center'}} /><style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style></svg>
}
