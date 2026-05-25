import { createContext, useContext, useState, useCallback } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [plan, setPlan] = useState('guest')
  const [password, setPassword] = useState('')
  const [planExpiry, setPlanExpiry] = useState(null)
  const [paymentCard, setPaymentCard] = useState(null)

  // Simulated quota state
  const QUOTA = { guest: 5, plus: 50, premium: 999 }
  const [usedToday, setUsedToday] = useState(2)

  function getExpiry(period = 'monthly') {
    const date = new Date()
    date.setMonth(date.getMonth() + (period === 'yearly' ? 12 : 1))
    return date.toISOString()
  }

  const login = useCallback((email, password) => {
    // Simulate auth — in production this calls the Flask API
    const name = email.split('@')[0]
    const formatted = name.charAt(0).toUpperCase() + name.slice(1)
    setUser({ id: '1', name: formatted, email, avatar: formatted.slice(0, 2).toUpperCase() })
    setPlan('guest')
    setPassword(password)
    setUsedToday(2)
    setPlanExpiry(null)
    setPaymentCard(null)
    return { ok: true }
  }, [])

  const register = useCallback((firstName, lastName, email, password) => {
    setUser({ id: '1', name: `${firstName} ${lastName}`, email, avatar: `${firstName[0]}${lastName[0]}`.toUpperCase() })
    setPlan('guest')
    setPassword(password)
    setUsedToday(0)
    setPlanExpiry(null)
    setPaymentCard(null)
    return { ok: true }
  }, [])

  const logout = useCallback(() => {
    setUser(null)
    setPlan('guest')
    setPassword('')
    setUsedToday(0)
    setPlanExpiry(null)
    setPaymentCard(null)
  }, [])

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
      login, register, logout, upgradePlan, incrementUsage,
      changePassword, updatePaymentCard,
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
