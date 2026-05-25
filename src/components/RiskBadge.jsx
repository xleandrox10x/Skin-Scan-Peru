import s from './RiskBadge.module.css'

const CONFIG = {
  bajo:     { cls: s.low,      icon: 'ti-shield-check' },
  medio:    { cls: s.medium,   icon: 'ti-alert-circle' },
  alto:     { cls: s.high,     icon: 'ti-alert-triangle' },
  muy_alto: { cls: s.veryHigh, icon: 'ti-skull' },
}

export function RiskBadge({ risk, label }) {
  const cfg = CONFIG[risk] ?? CONFIG.bajo
  return (
    <span className={`${s.badge} ${cfg.cls}`}>
      <i className={`ti ${cfg.icon}`} />
      {label}
    </span>
  )
}
