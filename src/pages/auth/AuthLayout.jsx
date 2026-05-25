import { Outlet, Link, useLocation } from 'react-router-dom'
import styles from './Auth.module.css'

export default function AuthLayout() {
  return (
    <div className={styles.screen}>
      <div className={styles.bgShapes}>
        <div className={`${styles.shape} ${styles.s1}`} />
        <div className={`${styles.shape} ${styles.s2}`} />
        <div className={`${styles.shape} ${styles.s3}`} />
      </div>

      {/* Left panel */}
      <div className={styles.left}>
        <div className={styles.brand}>
          <div className={styles.brandIcon}>
            <BoltIcon />
          </div>
          <span className={styles.brandName}>SkinScan Perú</span>
        </div>
        <div className={styles.hero}>
          <h1>Detección inteligente de lesiones cutáneas</h1>
          <p>
            Tecnología de redes neuronales convolucionales para un análisis
            dermatológico preciso, accesible y seguro.
          </p>
          <ul className={styles.features}>
            <li><span className={styles.featureIcon}><i className="ti ti-brain" /></span>IA con 94% de precisión clínica</li>
            <li><span className={styles.featureIcon}><i className="ti ti-shield-check" /></span>Datos cifrados con AES-256</li>
            <li><span className={styles.featureIcon}><i className="ti ti-clock" /></span>Resultados en menos de 10 segundos</li>
            <li><span className={styles.featureIcon}><i className="ti ti-file-description" /></span>Reportes PDF descargables</li>
          </ul>
        </div>
        <div className={styles.leftFooter}>
          <span>© 2025 SkinScan Perú</span>
          <span>·</span>
          <a href="#">Política de Privacidad</a>
          <span>·</span>
          <a href="#">Términos</a>
        </div>
      </div>

      {/* Right panel */}
      <div className={styles.right}>
        <Outlet />
      </div>
    </div>
  )
}

function BoltIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  )
}
