import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import styles from './App.module.css'

const NAV = [
  { to: '/dashboard', icon: 'ti-layout-dashboard', label: 'Dashboard',    access: 'guest' },
  { to: '/scanner',   icon: 'ti-scan',              label: 'Escáner',      access: 'guest' },
  { to: '/plans',     icon: 'ti-credit-card',        label: 'Planes',       access: 'guest' },
  { to: '/history',   icon: 'ti-history',            label: 'Historial',    access: 'plus'  },
  { to: '/profile',   icon: 'ti-user',               label: 'Perfil',       access: 'guest' },
]

const PAGE_LABELS = {
  '/dashboard': 'Dashboard',
  '/scanner':   'Escáner',
  '/plans':     'Planes',
  '/history':   'Historial',
  '/profile':   'Perfil',
}

export default function AppLayout() {
  const { user, plan, usedToday, dailyLimit, quotaPct, logout } = useAuth()
  const navigate  = useNavigate()
  const { pathname } = useLocation()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  const quotaClass = quotaPct >= 100 ? styles.quotaDanger : quotaPct >= 70 ? styles.quotaWarn : ''

  return (
    <div className={styles.layout}>
      {/* ── SIDEBAR ── */}
      <aside className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <div className={styles.brand}>
            <div className={styles.brandIcon}><BoltIcon /></div>
            <span className={styles.brandName}>SkinScan</span>
          </div>
        </div>

        <div className={styles.userBlock}>
          <div className={styles.userLabel}>Usuario</div>
          <div className={styles.userName}>{user?.name}</div>
          <span className={`${styles.planBadge} ${styles[plan]}`}>
            {plan === 'guest' ? 'Plan Invitado' : plan === 'plus' ? 'Plan Plus' : 'Plan Premium'}
          </span>
        </div>

        <div className={styles.quotaBlock}>
          <div className={styles.quotaRow}>
            <span className={styles.quotaLabel}>Cuota Diaria</span>
            <span className={styles.quotaValue}>{usedToday} / {dailyLimit}</span>
          </div>
          <div className={styles.quotaTrack}>
            <div className={`${styles.quotaFill} ${quotaClass}`} style={{ width: `${Math.min(quotaPct, 100)}%` }} />
          </div>
        </div>

        <nav className={styles.nav}>
          {NAV.map(item => {
            const level = { guest: 0, plus: 1, premium: 2 }
            const allowed = level[plan] >= level[item.access]
            const navClass = ({ isActive }) => `${styles.navItem} ${isActive ? styles.navActive : ''}`

            return allowed ? (
              <NavLink
                key={item.to}
                to={item.to}
                className={navClass}
              >
                <i className={`ti ${item.icon}`} />
                <span>{item.label}</span>
              </NavLink>
            ) : (
              <div key={item.to} className={`${styles.navItem} ${styles.navItemDisabled}`}>
                <i className={`ti ${item.icon}`} />
                <span>{item.label}</span>
                <i className={`ti ti-lock ${styles.navLock}`} />
              </div>
            )
          })}
        </nav>

        <div className={styles.sidebarFooter}>
          <button className={styles.logoutRow} onClick={handleLogout}>
            <div className={styles.avatarCircle}>{user?.avatar}</div>
            <span className={styles.logoutLabel}><i className="ti ti-logout" /> Cerrar Sesión</span>
          </button>
        </div>
      </aside>

      {/* ── CONTENT ── */}
      <div className={styles.contentArea}>
        <header className={styles.topbar}>
          <span className={styles.topbarPage}>{PAGE_LABELS[pathname] ?? 'Dashboard'}</span>
          <div className={styles.topbarRight}>
            <span className={styles.topbarUser}>{user?.name}</span>
            <button className={styles.topbarLogout} onClick={handleLogout} title="Cerrar sesión">
              <i className="ti ti-logout" />
            </button>
          </div>
        </header>

        <main className={styles.pageContent}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}

function BoltIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  )
}
