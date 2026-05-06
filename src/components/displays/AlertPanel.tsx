import React from 'react'
import { useAnesthesiaStore } from '../../store/useAnesthesiaStore'

const FONT_MONO = "'IBM Plex Mono', Consolas, monospace"

export function AlertPanel() {
  const { alerts, dismissAlert } = useAnesthesiaStore()

  const stampColor = (sev: string) =>
    sev === 'danger'  ? 'var(--cinnabar)' :
    sev === 'warning' ? 'var(--ochre)'    : 'var(--ink-dim)'

  const stampBg = (sev: string) =>
    sev === 'danger'  ? 'var(--cinnabar-lite)' :
    sev === 'warning' ? 'var(--ochre-lite)'    : 'var(--panel-bg)'

  const stampIcon = (sev: string) =>
    sev === 'danger' ? '▲' : sev === 'warning' ? '◆' : '●'

  return (
    <div style={{
      background: 'var(--panel-bg)',
      borderTop: '1.5px solid var(--border)',
      padding: '0 16px',
      height: 28,
      display: 'flex',
      alignItems: 'center',
      gap: 6,
      overflow: 'hidden',
    }}>
      {alerts.length === 0 ? (
        <div style={{
          border: '1.5px dashed var(--olive)',
          background: 'var(--olive-lite)',
          padding: '1px 10px',
          fontFamily: FONT_MONO,
          fontSize: 8.5,
          color: 'var(--olive)',
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
        }}>
          <span>■</span>
          <span>Sistema en parámetros normales</span>
        </div>
      ) : (
        alerts.map(alert => (
          <div key={alert.id} style={{
            border: `1.5px dashed ${stampColor(alert.severity)}`,
            background: stampBg(alert.severity),
            padding: '1px 6px 1px 8px',
            fontFamily: FONT_MONO,
            fontSize: 8.5,
            color: stampColor(alert.severity),
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            flexShrink: 0,
          }}>
            <span>{stampIcon(alert.severity)}</span>
            <span>{alert.message}</span>
            <button
              onClick={() => dismissAlert(alert.id)}
              style={{
                marginLeft: 2,
                background: 'none', border: 'none',
                cursor: 'pointer', fontFamily: FONT_MONO,
                fontSize: 9, color: 'inherit',
                padding: '0 2px', lineHeight: 1,
              }}>
              ✕
            </button>
          </div>
        ))
      )}
    </div>
  )
}
