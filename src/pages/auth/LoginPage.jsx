import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import s from './Auth.module.css'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail]     = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [errors, setErrors]   = useState({})
  const [loading, setLoading] = useState(false)

  function validate() {
    const e = {}
    if (!email.trim())              e.email = 'El correo es requerido.'
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Formato de correo inválido.'
    if (!password)                  e.password = 'La contraseña es requerida.'
    return e
  }

  async function handleSubmit(ev) {
    ev.preventDefault()
    const e = validate()
    if (Object.keys(e).length) { setErrors(e); return }
    setLoading(true)
    try {
      await login(email, password)
      navigate('/dashboard')
    } catch (err) {
      if (err.errores) {
        const mapped = {}
        if (err.errores.email) mapped.email = err.errores.email
        if (err.errores.password) mapped.password = err.errores.password
        setErrors(mapped)
      } else {
        setErrors({ general: err.message || 'Correo o contraseña incorrectos.' })
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={s.card}>
      <div className={s.cardHeader}>
        <h2>Bienvenido de vuelta</h2>
        <p>Ingresa tus credenciales para continuar</p>
      </div>
      {errors.general && <span className={s.fieldError}>{errors.general}</span>}

      <form className={s.form} onSubmit={handleSubmit} noValidate>
        {/* Email */}
        <div className={s.fieldGroup}>
          <label htmlFor="lg-email">Correo electrónico</label>
          <div className={`${s.inputWrap} ${errors.email ? s.error : ''}`}>
            <i className={`ti ti-mail ${s.inputIcon}`} />
            <input
              id="lg-email"
              type="email"
              placeholder="tu@email.com"
              autoComplete="email"
              value={email}
              onChange={e => { setEmail(e.target.value); setErrors(p => ({...p, email: ''})) }}
            />
          </div>
          {errors.email && <span className={s.fieldError}>{errors.email}</span>}
        </div>

        {/* Password */}
        <div className={s.fieldGroup}>
          <label htmlFor="lg-pass">Contraseña</label>
          <div className={`${s.inputWrap} ${errors.password ? s.error : ''}`}>
            <i className={`ti ti-lock ${s.inputIcon}`} />
            <input
              id="lg-pass"
              type={showPass ? 'text' : 'password'}
              placeholder="Tu contraseña"
              autoComplete="current-password"
              value={password}
              onChange={e => { setPassword(e.target.value); setErrors(p => ({...p, password: ''})) }}
            />
            <button type="button" className={s.eyeBtn} onClick={() => setShowPass(v => !v)}>
              <i className={`ti ${showPass ? 'ti-eye-off' : 'ti-eye'}`} />
            </button>
          </div>
          {errors.password && <span className={s.fieldError}>{errors.password}</span>}
        </div>

        <div className={s.forgotRow}>
          <Link to="/forgot">¿Olvidaste tu contraseña?</Link>
        </div>

        <button type="submit" className={s.submitBtn} disabled={loading}>
          {loading ? <Spinner /> : <><span>Iniciar Sesión</span><ArrowRight /></>}
        </button>
      </form>

      <div className={s.divider}><span>o</span></div>
      <p className={s.switchText}>¿No tienes cuenta? <Link to="/register">Regístrate gratis</Link></p>

      <div className={s.demoHint}>
        <i className="ti ti-info-circle" />
        <span>Demo: usa cualquier email y contraseña válidos</span>
      </div>
    </div>
  )
}

function ArrowRight() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
}

function Spinner() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 12a9 9 0 1 1-6.219-8.56" style={{animation:'spin 0.8s linear infinite',transformOrigin:'center'}} /><style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style></svg>
}
