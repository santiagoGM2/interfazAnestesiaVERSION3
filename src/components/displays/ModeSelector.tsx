import React from 'react'
import { useAnesthesiaStore } from '../../store/useAnesthesiaStore'
import type { OperatingMode } from '../../store/useAnesthesiaStore'

const FONT_MONO = "'IBM Plex Mono', Consolas, monospace"

const MODES: { id: OperatingMode; label: string }[] = [
  { id: 'normal',         label: 'Normal'           },
  { id: 'o2_failure',     label: 'Falla O₂'         },
  { id: 'circuit_leak',   label: 'Fuga Circuito'    },
  { id: 'vaporizer_leak', label: 'Fuga Vaporizador' },
]

// Selector de escenarios — botones rectangulares estilo plano técnico
export function ModeSelector() {
  const { mode, setMode } = useAnesthesiaStore()
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
      {MODES.map(m => {
        const isActive  = mode === m.id
        const isNormal  = m.id === 'normal'
        return (
          <button key={m.id} onClick={() => setMode(m.id)}
            style={{
              border: `1.5px solid ${isActive ? (isNormal ? 'var(--olive)' : 'var(--cinnabar)') : 'var(--border)'}`,
              borderRadius: 2,
              background: isActive ? (isNormal ? 'var(--olive)' : 'var(--cinnabar)') : 'var(--cream)',
              color: isActive ? 'var(--cream)' : 'var(--ink)',
              fontFamily: FONT_MONO,
              fontSize: 9,
              letterSpacing: '0.06em',
              padding: '3px 8px',
              cursor: 'pointer',
              textTransform: 'uppercase',
              transition: 'all 0.1s',
            }}>
            {m.label}
          </button>
        )
      })}
    </div>
  )
}
