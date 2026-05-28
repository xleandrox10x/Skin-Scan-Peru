import { createContext, useContext, useState, useCallback } from 'react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('skinscan_user')
    return stored ? JSON.parse(stored) : null
  })
  const [token, setToken] = useState(() => localStorage.getItem('skinscan_token'))
  const [plan, setPlan] = useState('guest')
  const [password, setPassword] = useState('')
  const [planExpiry, setPlanExpiry] = useState(null)
  const [paymentCard, setPaymentCard] = useState(null)

  // Simulated quota state
  const QUOTA = { guest: 5, plus: 50, premium: 999 }
  const [usedToday, setUsedToday] = useState(2)

  const saveSession = useCallback((userData, tokenValue) => {
    setUser(userData)
    setToken(tokenValue)
    localStorage.setItem('skinscan_user', JSON.stringify(userData))
    localStorage.setItem('skinscan_token', tokenValue)
  }, [])

  const clearSession = useCallback(() => {
    setUser(null)
    setToken(null)
    localStorage.removeItem('skinscan_user')
    localStorage.removeItem('skinscan_token')
  }, [])

  const apiFetch = useCallback(async (path, options = {}) => {
    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    }
    const res = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
    })
    const json = await res.json()
    if (!res.ok) throw json
    return json
  }, [token])

  function getExpiry(period = 'monthly') {
    const date = new Date()
    date.setMonth(date.getMonth() + (period === 'yearly' ? 12 : 1))
    return date.toISOString()
  }

  const login = useCallback(async (email, password) => {
    const res = await fetch(`${API_URL}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    })
    const json = await res.json()
    if (!res.ok) throw json

    const payload = json.data || {}
    const name = payload.name || email.split('@')[0]
    const formatted = name.charAt(0).toUpperCase() + name.slice(1)
    const userData = {
      id: payload.id || '0',
      name: formatted,
      email,
      avatar: formatted.slice(0, 2).toUpperCase(),
    }

    saveSession(userData, payload.access_token || '')
    setPlan(payload.plan === 'Invitado' ? 'guest' : payload.plan?.toLowerCase() ?? 'guest')
    setPassword(password)
    setUsedToday(2)
    setPlanExpiry(null)
    setPaymentCard(null)

    return json
  }, [])

  const resetPasswordRequest = useCallback(async (email) => {
    try {
      const res = await fetch(`${API_URL}/api/v1/auth/forgot`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      const json = await res.json()
      if (!res.ok) throw json
      return json.data || {}
    } catch (e) {
      if (e instanceof TypeError) {
        throw { message: 'No se pudo conectar con el servidor. Verifica que el backend esté encendido.' }
      }
      throw e
    }
  }, [])

  const resetPassword = useCallback(async (email, newPassword) => {
    try {
      console.debug('resetPassword -> request', { url: `${API_URL}/api/v1/auth/reset`, email })
      const res = await fetch(`${API_URL}/api/v1/auth/reset`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: newPassword }),
      })
      console.debug('resetPassword -> response status', res.status)
      const body = await res.text()
      let json = null
      try {
        json = body ? JSON.parse(body) : null
      } catch (parseError) {
        console.debug('resetPassword -> response body not JSON', body)
      }
      console.debug('resetPassword -> response json', json)

      if (!res.ok) {
        const message = json?.message || json?.error || json?.msg || body || 'Error desconocido del servidor.'
        throw { message, status: res.status, body: json || body }
      }
      return json?.data || {}
    } catch (e) {
      if (e instanceof TypeError) {
        throw { message: 'No se pudo conectar con el servidor.' }
      }
      const message = e?.message || (typeof e === 'string' ? e : 'No se pudo restablecer la contraseña.')
      throw { message }
    }
  }, [])

  const register = useCallback(async (firstName, lastName, email, password) => {
    const res = await fetch(`${API_URL}/api/v1/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nombre:   firstName,
        apellido: lastName,
        email,
        password,
      }),
    })
    const json = await res.json()
    if (!res.ok) throw json          // el catch en RegisterPage.jsx lo captura

    const payload = json.data || {}
    const name = firstName.trim() || email.split('@')[0]
    const formattedName = name.charAt(0).toUpperCase() + name.slice(1)
    const userData = {
      id: payload.id || '0',
      name: formattedName,
      email,
      avatar: formattedName.slice(0, 2).toUpperCase(),
    }

    saveSession(userData, payload.access_token || '')
    setPlan(payload.plan === 'Invitado' ? 'guest' : payload.plan?.toLowerCase() ?? 'guest')
    setPassword(password)
    setUsedToday(2)
    setPlanExpiry(null)
    setPaymentCard(null)

    return json
  }, [])

  const logout = useCallback(() => {
    clearSession()
    setPlan('guest')
    setPassword('')
    setUsedToday(0)
    setPlanExpiry(null)
    setPaymentCard(null)
  }, [clearSession])

  const upgradePlan = useCallback((newPlan, period = 'monthly') => {
    setPlan(newPlan)
    setPlanExpiry(getExpiry(period))
  }, [])

  const changePassword = useCallback((currentPassword, nextPassword) => {
    if (currentPassword !== password) {
      return { ok: false, message: 'Contraseña actual incorrecta.' }
    }
    setPassword(nextPassword)
    return { ok: true }
  }, [password])

  const updatePaymentCard = useCallback((card) => {
    setPaymentCard(card)
  }, [])

  const incrementUsage = useCallback(() => {
    setUsedToday(prev => prev + 1)
  }, [])

  const dailyLimit = QUOTA[plan] ?? 5
  const quotaPct = Math.min((usedToday / dailyLimit) * 100, 100)
  const hasQuota = usedToday < dailyLimit

  return (
    <AuthContext.Provider value={{
      user, plan, usedToday, dailyLimit, quotaPct, hasQuota,
      planExpiry, paymentCard,
      token, apiFetch,
      login, register, logout, upgradePlan, incrementUsage,
      changePassword, updatePaymentCard,
      resetPasswordRequest, resetPassword,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
