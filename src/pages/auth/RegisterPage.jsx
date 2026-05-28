import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import s from './Auth.module.css'

function getPasswordStrength(pw) {
  let score = 0
  if (pw.length >= 8)  score++
  if (pw.length >= 12) score++
  if (/[A-Z]/.test(pw)) score++
  if (/[0-9]/.test(pw)) score++
  if (/[^A-Za-z0-9]/.test(pw)) score++
  if (score <= 1) return { pct: 20,  color: '#ef4444', label: 'Muy débil' }
  if (score === 2) return { pct: 40,  color: '#f97316', label: 'Débil' }
  if (score === 3) return { pct: 65,  color: '#eab308', label: 'Moderada' }
  if (score === 4) return { pct: 85,  color: '#22c55e', label: 'Fuerte' }
  return              { pct: 100, color: '#16a34a', label: 'Muy fuerte' }
}

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', confirm: '' })
  const [accepted, setAccepted] = useState(false)
  const [show, setShow]   = useState({ pass: false, confirm: false })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const strength = form.password ? getPasswordStrength(form.password) : null

  function set(field, value) {
    setForm(p => ({ ...p, [field]: value }))
    setErrors(p => ({ ...p, [field]: '' }))
  }

  function validate() {
    const e = {}
    if (!form.firstName.trim())          e.firstName = 'El nombre es requerido.'
    if (!form.lastName.trim())           e.lastName  = 'El apellido es requerido.'
    if (!form.email.trim())              e.email     = 'El correo es requerido.'
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Formato inválido.'
    if (!form.password)                  e.password  = 'La contraseña es requerida.'
    else if (form.password.length < 8)   e.password  = 'Mínimo 8 caracteres.'
    else if (!/[A-Z]/.test(form.password)) e.password = 'Debe incluir al menos una mayúscula.'
    else if (!/[0-9]/.test(form.password)) e.password = 'Debe incluir al menos un número.'
    if (!form.confirm)                   e.confirm   = 'Confirma tu contraseña.'
    else if (form.confirm !== form.password) e.confirm = 'Las contraseñas no coinciden.'
    if (!accepted)                       e.terms     = 'Debes aceptar los términos.'
    return e
  }

async function handleSubmit(ev) {
  ev.preventDefault()
  const e = validate()
  if (Object.keys(e).length) { setErrors(e); return }

  setLoading(true)
  try {
    await register(form.firstName, form.lastName, form.email, form.password)
    navigate('/login')          // después del registro redirige al login
  } catch (err) {
    if (err.errores) {
      const mapped = {}
      const fieldMap = {
        nombre: 'firstName',
        apellido: 'lastName',
        email: 'email',
        password: 'password',
      }
      Object.entries(err.errores).forEach(([key, value]) => {
        mapped[fieldMap[key] ?? key] = value
      })
      setErrors(mapped)
    } else {
      setErrors({ general: err.message || 'Error al crear la cuenta.' })
    }
  } finally {
    setLoading(false)               // siempre quita el spinner al terminar
  }
}

  return (
    <div className={s.card}>
      <div className={s.cardHeader}>
        <h2>Crear cuenta</h2>
        <p>Comienza gratis con 5 análisis diarios</p>
      </div>
      {errors.general && <span className={s.fieldError}>{errors.general}</span>}

      <form className={s.form} onSubmit={handleSubmit} noValidate>

        {/* Name row */}
        <div className={s.formRow}>
          <div className={s.fieldGroup}>
            <label>Nombre</label>
            <div className={`${s.inputWrap} ${errors.firstName ? s.error : ''}`}>
              <i className={`ti ti-user ${s.inputIcon}`} />
              <input type="text" placeholder="Juan" value={form.firstName}
                onChange={e => set('firstName', e.target.value)} />
            </div>
            {errors.firstName && <span className={s.fieldError}>{errors.firstName}</span>}
          </div>
          <div className={s.fieldGroup}>
            <label>Apellido</label>
            <div className={`${s.inputWrap} ${errors.lastName ? s.error : ''}`}>
              <i className={`ti ti-user ${s.inputIcon}`} />
              <input type="text" placeholder="Pérez" value={form.lastName}
                onChange={e => set('lastName', e.target.value)} />
            </div>
            {errors.lastName && <span className={s.fieldError}>{errors.lastName}</span>}
          </div>
        </div>

        {/* Email */}
        <div className={s.fieldGroup}>
          <label>Correo electrónico</label>
          <div className={`${s.inputWrap} ${errors.email ? s.error : ''}`}>
            <i className={`ti ti-mail ${s.inputIcon}`} />
            <input type="email" placeholder="tu@email.com" autoComplete="email" value={form.email}
              onChange={e => set('email', e.target.value)} />
          </div>
          {errors.email && <span className={s.fieldError}>{errors.email}</span>}
        </div>

        {/* Password */}
        <div className={s.fieldGroup}>
          <label>Contraseña</label>
          <div className={`${s.inputWrap} ${errors.password ? s.error : ''}`}>
            <i className={`ti ti-lock ${s.inputIcon}`} />
            <input type={show.pass ? 'text' : 'password'} placeholder="Mín. 8 caracteres" value={form.password}
              onChange={e => set('password', e.target.value)} />
            <button type="button" className={s.eyeBtn} onClick={() => setShow(p => ({...p, pass: !p.pass}))}>
              <i className={`ti ${show.pass ? 'ti-eye-off' : 'ti-eye'}`} />
            </button>
          </div>
          {strength && form.password && (
            <div className={s.passStrength}>
              <div className={s.strengthTrack}>
                <div className={s.strengthFill} style={{ width: `${strength.pct}%`, background: strength.color }} />
              </div>
              <span className={s.strengthLabel} style={{ color: strength.color }}>{strength.label}</span>
            </div>
          )}
          {errors.password && <span className={s.fieldError}>{errors.password}</span>}
        </div>

        {/* Confirm password */}
        <div className={s.fieldGroup}>
          <label>Confirmar contraseña</label>
          <div className={`${s.inputWrap} ${errors.confirm ? s.error : ''}`}>
            <i className={`ti ti-lock-check ${s.inputIcon}`} />
            <input type={show.confirm ? 'text' : 'password'} placeholder="Repite tu contraseña" value={form.confirm}
              onChange={e => set('confirm', e.target.value)} />
            <button type="button" className={s.eyeBtn} onClick={() => setShow(p => ({...p, confirm: !p.confirm}))}>
              <i className={`ti ${show.confirm ? 'ti-eye-off' : 'ti-eye'}`} />
            </button>
          </div>
          {errors.confirm && <span className={s.fieldError}>{errors.confirm}</span>}
        </div>

        {/* Terms */}
        <div className={`${s.fieldGroup} ${s.checkboxGroup}`}>
          <label className={s.checkLabel}>
            <input type="checkbox" checked={accepted} onChange={e => { setAccepted(e.target.checked); setErrors(p => ({...p, terms:''})) }} />
            <div className={s.checkBox}>{accepted && '✓'}</div>
            <span>Acepto los <a href="#">Términos de Servicio</a> y la <a href="#">Política de Privacidad</a></span>
          </label>
          {errors.terms && <span className={s.fieldError}>{errors.terms}</span>}
        </div>

        <button type="submit" className={s.submitBtn} disabled={loading}>
          {loading ? <Spinner /> : <><span>Crear Cuenta</span><ArrowRight /></>}
        </button>
      </form>

      <div className={s.divider}><span>o</span></div>
      <p className={s.switchText}>¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link></p>
    </div>
  )
}

function ArrowRight() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
}
function Spinner() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 12a9 9 0 1 1-6.219-8.56" style={{animation:'spin 0.8s linear infinite',transformOrigin:'center'}} /><style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style></svg>
}
