/**
 * Formats an ISO date string to Spanish readable format.
 * e.g. "2025-05-25T14:32:00Z" → "25 may. 2025, 14:32"
 */
export function formatDate(iso) {
  if (!iso) return ''
  try {
    const d = new Date(iso)
    return d.toLocaleString('es-PE', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    })
  } catch {
    return iso
  }
}

/**
 * Returns relative time string (e.g. "hace 3 minutos")
 */
export function timeAgo(iso) {
  if (!iso) return ''
  const seconds = Math.floor((Date.now() - new Date(iso)) / 1000)
  if (seconds < 60)   return 'Hace un momento'
  if (seconds < 3600) return `Hace ${Math.floor(seconds / 60)} min`
  if (seconds < 86400)return `Hace ${Math.floor(seconds / 3600)} h`
  return formatDate(iso)
}
