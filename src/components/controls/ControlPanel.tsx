import React from 'react'
import { useAnesthesiaStore } from '../../store/useAnesthesiaStore'

// Colores de la paleta sepia para los elementos del panel
const FONT_MONO  = "'IBM Plex Mono', Consolas, monospace"
const FONT_SERIF = "'IBM Plex Serif', Georgia, serif"

interface SliderRowProps {
  label: string
  value: number
  min: number
  max: number
  step: number
  unit: string
  color: string
  onChange: (v: number) => void
  disabled?: boolean
}

function SliderRow({ label, value, min, max, step, unit, color, onChange, disabled }: SliderRowProps) {
  const pct = ((value - min) / (max - min)) * 100
  return (
    <div style={{ marginBottom: 10, opacity: disabled ? 0.4 : 1, pointerEvents: disabled ? 'none' : 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 3 }}>
        <span style={{ fontFamily: FONT_SERIF, fontSize: 9, color: 'var(--ink-dim)', textTransform: 'uppercase', letterSpacing: '0.09em' }}>
          {label}
        </span>
        <span style={{ fontFamily: FONT_MONO, fontSize: 12, fontWeight: 700, color }}>
          {value.toFixed(step < 1 ? 1 : 0)}
          <span style={{ fontSize: 9, fontWeight: 400, color: 'var(--ink-dim)' }}> {unit}</span>
        </span>
      </div>
      {/* Regleta milimétrica */}
      <div style={{ position: 'relative', height: 16 }}>
        <div style={{ position: 'absolute', top: '50%', left: 0, right: 0, height: 1, background: 'var(--ink-faint)', transform: 'translateY(-50%)' }} />
        {Array.from({ length: 11 }).map((_, i) => (
          <div key={i} style={{ position: 'absolute', left: `${i * 10}%`, top: i % 5 === 0 ? '15%' : '30%', bottom: i % 5 === 0 ? '15%' : '30%', width: 1, background: 'var(--border)', opacity: 0.4 }} />
        ))}
        <div style={{ position: 'absolute', top: '50%', left: 0, width: `${pct}%`, height: 2, background: color, opacity: 0.65, transform: 'translateY(-50%)' }} />
        <input type="range" min={min} max={max} step={step} value={value}
          disabled={disabled}
          onChange={e => onChange(Number(e.target.value))}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer', margin: 0 }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 1 }}>
        <span style={{ fontFamily: FONT_MONO, fontSize: 7, color: 'var(--ink-faint)' }}>{min}</span>
        <span style={{ fontFamily: FONT_MONO, fontSize: 7, color: 'var(--ink-faint)' }}>{max}</span>
      </div>
    </div>
  )
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 style={{ fontFamily: FONT_SERIF, fontSize: 10, fontWeight: 600, color: 'var(--ink-mid)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8, paddingBottom: 4, borderBottom: '1px solid var(--border)', margin: '0 0 8px 0' }}>
      {children}
    </h3>
  )
}

function Card({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ background: 'var(--panel-bg)', border: '1.5px solid var(--border)', borderRadius: 0, padding: 12, marginBottom: 8 }}>
      {children}
    </div>
  )
}

// GasControlPanel — mantiene la firma original intacta
export function GasControlPanel() {
  const {
    o2Flow, n2oFlow, setO2Flow, setN2oFlow,
    vaporizerOn, agentConcentration, setVaporizerOn, setAgentConcentration,
    o2FlushActive, setO2FlushActive,
    failSafeActive, fio2, fn2o, agentFraction, totalFGF,
    mode,
  } = useAnesthesiaStore()

  const hypoxic = fio2 > 0 && fio2 < 0.21

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
      <Card>
        <SectionTitle>Control de Flujos</SectionTitle>
        <SliderRow label="O₂" value={o2Flow} min={0} max={12} step={0.1}
          unit="L/min" color="var(--olive)" onChange={setO2Flow} />
        <SliderRow label="N₂O" value={n2oFlow} min={0} max={12} step={0.1}
          unit="L/min" color="var(--ochre)" onChange={setN2oFlow}
          disabled={failSafeActive || o2Flow === 0} />
        {failSafeActive && (
          <div style={{ border: '1.5px dashed var(--cinnabar)', padding: '4px 8px', background: 'var(--cinnabar-lite)', fontFamily: FONT_MONO, fontSize: 9, color: 'var(--cinnabar)', textTransform: 'uppercase', letterSpacing: '0.04em', lineHeight: 1.4, marginBottom: 8 }}>
            ▲ FAIL-SAFE ACTIVO — N₂O bloqueado · Pres. O₂ &lt;26 PSI
          </div>
        )}
        {o2Flow === 0 && !failSafeActive && (
          <div style={{ border: '1.5px dashed var(--ochre)', padding: '4px 8px', background: 'var(--ochre-lite)', fontFamily: FONT_MONO, fontSize: 9, color: 'var(--ochre)', textTransform: 'uppercase', letterSpacing: '0.04em', lineHeight: 1.4, marginBottom: 8 }}>
            ◆ N₂O BLOQUEADO — Sin flujo O₂ — Riesgo hipóxico
          </div>
        )}
        {/* Mezcla resultante */}
        <div style={{ background: 'var(--panel-deep)', border: '1px solid var(--border)', padding: '8px 10px' }}>
          <div style={{ fontFamily: FONT_SERIF, fontSize: 8, color: 'var(--ink-dim)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6 }}>Mezcla resultante</div>
          {[
            { label: 'FiO₂',     val: (fio2 * 100).toFixed(0) + '%',           col: hypoxic ? 'var(--cinnabar)' : 'var(--olive)' },
            { label: 'FiN₂O',    val: (fn2o * 100).toFixed(0) + '%',            col: 'var(--ochre)' },
            { label: 'Agente',   val: (agentFraction * 100).toFixed(1) + '%',   col: 'var(--cinnabar)' },
            { label: 'FGF Total',val: totalFGF.toFixed(1) + ' L/min',           col: 'var(--ink-mid)' },
          ].map(({ label, val, col }) => (
            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 }}>
              <span style={{ fontFamily: FONT_SERIF, fontSize: 8.5, color: 'var(--ink-dim)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>{label}</span>
              <span style={{ fontFamily: FONT_MONO, fontSize: 11, fontWeight: 700, color: col }}>{val}</span>
            </div>
          ))}
          {hypoxic && (
            <div style={{ border: '1.5px dashed var(--cinnabar)', padding: '3px 8px', background: 'var(--cinnabar-lite)', fontFamily: FONT_MONO, fontSize: 9, color: 'var(--cinnabar)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', textAlign: 'center', marginTop: 6 }}>
              ▲ MEZCLA HIPOXICA — FiO₂ &lt; 21%
            </div>
          )}
        </div>
      </Card>

      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <SectionTitle>Vaporizador</SectionTitle>
          <button
            onClick={() => setVaporizerOn(!vaporizerOn)}
            style={{ border: `1.5px solid ${vaporizerOn ? 'var(--olive)' : 'var(--border)'}`, borderRadius: 2, background: vaporizerOn ? 'var(--olive)' : 'var(--cream)', color: vaporizerOn ? 'var(--cream)' : 'var(--ink)', fontFamily: FONT_MONO, fontSize: 9, letterSpacing: '0.06em', padding: '3px 8px', cursor: 'pointer', textTransform: 'uppercase' }}>
            {vaporizerOn ? 'Encendido' : 'Apagado'}
          </button>
        </div>
        {mode === 'vaporizer_leak' && (
          <div style={{ border: '1.5px dashed var(--ochre)', padding: '4px 8px', background: 'var(--ochre-lite)', fontFamily: FONT_MONO, fontSize: 9, color: 'var(--ochre)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 8 }}>
            ◆ FUGA DETECTADA — Concentración inestable
          </div>
        )}
        <SliderRow label="Concentración" value={agentConcentration}
          min={0} max={8} step={0.1} unit="vol%" color="var(--cinnabar)"
          onChange={setAgentConcentration} disabled={!vaporizerOn} />
      </Card>

      <Card>
        <SectionTitle>Válvula Flush O₂</SectionTitle>
        <button
          onMouseDown={() => setO2FlushActive(true)}
          onMouseUp={() => setO2FlushActive(false)}
          onMouseLeave={() => setO2FlushActive(false)}
          onTouchStart={() => setO2FlushActive(true)}
          onTouchEnd={() => setO2FlushActive(false)}
          style={{ width: '100%', border: `1.5px solid ${o2FlushActive ? 'var(--olive)' : 'var(--border)'}`, borderRadius: 2, background: o2FlushActive ? 'var(--olive)' : 'var(--cream)', color: o2FlushActive ? 'var(--cream)' : 'var(--olive)', fontFamily: FONT_MONO, fontSize: 9, letterSpacing: '0.08em', padding: '8px 0', cursor: 'pointer', textTransform: 'uppercase', transition: 'all 0.1s', userSelect: 'none' }}>
          {o2FlushActive ? 'FLUSH ACTIVO — 50 L/min' : 'MANTENER PRESIONADO'}
        </button>
        <div style={{ fontFamily: FONT_MONO, fontSize: 7.5, color: 'var(--ink-faint)', textAlign: 'center', marginTop: 4, letterSpacing: '0.04em' }}>
          Flujo directo O₂ al circuito · 35-75 L/min
        </div>
      </Card>
    </div>
  )
}
