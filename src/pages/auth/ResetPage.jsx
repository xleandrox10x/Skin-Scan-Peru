import { useState } from 'react'
import { useNavigate, Link, useLocation } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import s from './Auth.module.css'

export default function ResetPage(){
  const navigate = useNavigate()
  const { resetPassword } = useAuth()
  const location = useLocation()

  const [email, setEmail] = useState(() => location?.state?.email || '')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  function validate(){
    if (!email.trim()) return 'El correo es requerido.'
    if (!/\S+@\S+\.\S+/.test(email)) return 'Formato de correo inválido.'
    if (!password) return 'La contraseña es requerida.'
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(password)) {
      return 'La contraseña debe tener mínimo 8 caracteres, una mayúscula, una minúscula y un número.'
    }
    if (password !== confirm) return 'Las contraseñas no coinciden.'
    return ''
  }

  async function handleSubmit(ev){
    ev.preventDefault()
    const v = validate()
    if (v) { setError(v); return }
    setLoading(true)
    try {
      await resetPassword(email, password)
      setDone(true)
      setTimeout(() => navigate('/login'), 1200)
    } catch (err) {
      // Support backend JSON error objects or network error messages
      const msg = (err && (err.message || err.error || err.msg)) || 'No se pudo restablecer la contraseña. Intenta nuevamente.'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  if (done) {
    return (
      <div className={s.card}>
        <div style={{ textAlign: 'center', padding: '1rem 0' }}>
          <div style={{ width:56, height:56, background: 'var(--green-bg)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem', fontSize: 26, color: 'var(--green)'}}>
            <i className="ti ti-check" />
          </div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, marginBottom: 8 }}>Contraseña restablecida</h2>
          <p style={{ fontSize: 13, color: 'var(--text-2)', lineHeight: 1.6 }}>Tu contraseña se actualizó correctamente. Serás redirigido al inicio de sesión.</p>
        </div>
      </div>
    )
  }

  return (
    <div className={s.card}>
      <div className={s.cardHeader}>
        <h2>Restablecer contraseña</h2>
        <p>Ingresa tu correo electrónico y una nueva contraseña.</p>
      </div>

      <form className={s.form} onSubmit={handleSubmit} noValidate>
        <div className={s.fieldGroup}>
          <label>Correo electrónico</label>
          <div className={s.inputWrap}>
            <i className={`ti ti-mail ${s.inputIcon}`} />
            <input type="email" placeholder="tu@email.com" autoComplete="email" value={email} onChange={e => { setEmail(e.target.value); setError('') }} readOnly disabled />
          </div>
        </div>

        <div className={s.fieldGroup}>
          <label>Nueva contraseña</label>
          <div className={s.inputWrap}>
            <i className={`ti ti-lock ${s.inputIcon}`} />
            <input type="password" placeholder="Nueva contraseña" value={password} onChange={e => { setPassword(e.target.value); setError('') }} />
          </div>
        </div>

        <div className={s.fieldGroup}>
          <label>Confirmar contraseña</label>
          <div className={s.inputWrap}>
            <i className={`ti ti-lock ${s.inputIcon}`} />
            <input type="password" placeholder="Confirmar contraseña" value={confirm} onChange={e => { setConfirm(e.target.value); setError('') }} />
          </div>
          {error && <span className={s.fieldError}>{error}</span>}
        </div>

        <button type="submit" className={s.submitBtn} disabled={loading}>
          {loading ? <Spinner /> : <span>Restablecer contraseña</span>}
        </button>
      </form>

      <div className={s.divider}><span>o</span></div>
      <Link to="/login" className={s.backLink}><i className="ti ti-arrow-left" /> Volver al inicio de sesión</Link>
    </div>
  )
}

function Spinner() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 12a9 9 0 1 1-6.219-8.56" style={{animation:'spin 0.8s linear infinite',transformOrigin:'center'}} /><style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style></svg>
}
