import React from 'react'
import { AnesthesiaDiagram } from './components/diagram/AnesthesiaDiagram'
import { AlertPanel } from './components/displays/AlertPanel'
import { useVentilatorCycle } from './hooks/useVentilatorCycle'
import { useAnesthesiaStore } from './store/useAnesthesiaStore'
import type { OperatingMode } from './store/useAnesthesiaStore'

const FONT_SERIF = "'IBM Plex Serif', Georgia, serif"
const FONT_MONO  = "'IBM Plex Mono', Consolas, monospace"
const FONT_SANS  = "'IBM Plex Sans', system-ui, sans-serif"

// ── Botón rectangular estilo plano técnico ─────────────────────
function SepiaBtn({
  children, onClick, onMouseDown, onMouseUp, onMouseLeave, onTouchStart, onTouchEnd,
  active = false, danger = false, style = {},
}: {
  children: React.ReactNode
  onClick?: () => void
  onMouseDown?: () => void; onMouseUp?: () => void; onMouseLeave?: () => void
  onTouchStart?: () => void; onTouchEnd?: () => void
  active?: boolean; danger?: boolean; style?: React.CSSProperties
}) {
  const bg = active ? (danger ? 'var(--cinnabar)' : 'var(--olive)') : 'var(--cream)'
  const fg = active ? 'var(--cream)' : 'var(--ink)'
  const bc = active ? (danger ? 'var(--cinnabar)' : 'var(--olive)') : 'var(--border)'
  return (
    <button
      onClick={onClick}
      onMouseDown={onMouseDown} onMouseUp={onMouseUp} onMouseLeave={onMouseLeave}
      onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}
      style={{
        border: `1.5px solid ${bc}`, borderRadius: 2,
        background: bg, color: fg,
        fontFamily: FONT_MONO, fontSize: 10, letterSpacing: '0.07em',
        padding: '2px 8px', cursor: 'pointer',
        textTransform: 'uppercase', lineHeight: 1.4, ...style,
      }}>
      {children}
    </button>
  )
}

// ── Cartucho de panel — contenido scrolleable, cajetín absoluto ─
function Cartridge({ title, children, style = {} }: {
  title: string; children: React.ReactNode; style?: React.CSSProperties
}) {
  return (
    <div style={{
      position: 'relative',
      background: 'var(--panel-bg)',
      border: '1.5px solid var(--border)',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      boxSizing: 'border-box',
      ...style,
    }}>
      <div style={{ flex: 1, overflowY: 'auto', padding: '8px 8px 20px 8px', minHeight: 0 }}>
        {children}
      </div>
      <div style={{
        position: 'absolute', bottom: 0, right: 0,
        padding: '1px 8px',
        borderTop: '1px solid var(--border)', borderLeft: '1px solid var(--border)',
        fontFamily: FONT_MONO, fontSize: 7, letterSpacing: '0.14em',
        textTransform: 'uppercase', color: 'var(--ink-dim)',
        background: 'var(--panel-deep)', lineHeight: 1.8, zIndex: 1,
        pointerEvents: 'none',
      }}>
        {title}
      </div>
    </div>
  )
}

// ── Regleta milimétrica ────────────────────────────────────────
interface SliderProps {
  label: string; value: number; min: number; max: number; step: number
  unit: string; color: string; onChange: (v: number) => void; disabled?: boolean
}

function SepiaSlider({ label, value, min, max, step, unit, color, onChange, disabled }: SliderProps) {
  const pct = ((value - min) / (max - min)) * 100
  return (
    <div style={{ marginBottom: 8, opacity: disabled ? 0.4 : 1, pointerEvents: disabled ? 'none' : 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 2 }}>
        <span style={{ fontFamily: FONT_SERIF, fontSize: 9, color: 'var(--ink-dim)', textTransform: 'uppercase', letterSpacing: '0.09em' }}>
          {label}
        </span>
        <span style={{ fontFamily: FONT_MONO, fontSize: 11, fontWeight: 700, color }}>
          {value.toFixed(step < 1 ? 1 : 0)}
          <span style={{ fontSize: 9, fontWeight: 400, color: 'var(--ink-dim)' }}> {unit}</span>
        </span>
      </div>
      <div style={{ position: 'relative', height: 14 }}>
        <div style={{ position: 'absolute', top: '50%', left: 0, right: 0, height: 1, background: 'var(--ink-faint)', transform: 'translateY(-50%)' }} />
        {Array.from({ length: 11 }).map((_, i) => (
          <div key={i} style={{
            position: 'absolute', left: `${i * 10}%`,
            top: i % 5 === 0 ? '15%' : '30%', bottom: i % 5 === 0 ? '15%' : '30%',
            width: 1, background: 'var(--border)', opacity: 0.45,
          }} />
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

// ── Control paso a paso ────────────────────────────────────────
function SepiaStep({ label, value, min, max, step, unit, onChange, color = 'var(--ink)' }: {
  label: string; value: number; min: number; max: number; step: number
  unit: string; onChange: (v: number) => void; color?: string
}) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '3px 0', borderBottom: '1px solid var(--ink-faint)',
    }}>
      <span style={{ fontFamily: FONT_SERIF, fontSize: 9, color: 'var(--ink-dim)', textTransform: 'uppercase', letterSpacing: '0.07em', width: 74, flexShrink: 0 }}>
        {label}
      </span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
        <SepiaBtn style={{ padding: '1px 6px', fontSize: 11 }}
          onClick={() => onChange(Math.max(min, Math.round((value - step) * 10) / 10))}>
          −
        </SepiaBtn>
        <span style={{ fontFamily: FONT_MONO, fontSize: 10, fontWeight: 700, width: 62, textAlign: 'center', color }}>
          {step < 1 ? value.toFixed(1) : value}
          <span style={{ fontSize: 8, fontWeight: 400, color: 'var(--ink-dim)' }}> {unit}</span>
        </span>
        <SepiaBtn style={{ padding: '1px 6px', fontSize: 11 }}
          onClick={() => onChange(Math.min(max, Math.round((value + step) * 10) / 10))}>
          +
        </SepiaBtn>
      </div>
    </div>
  )
}

// ── Estampilla de aviso ────────────────────────────────────────
function Stamp({ text, color, bg }: { text: string; color: string; bg: string }) {
  return (
    <div style={{
      border: `1.5px dashed ${color}`, background: bg,
      padding: '2px 8px', fontFamily: FONT_MONO, fontSize: 8.5,
      color, textTransform: 'uppercase', letterSpacing: '0.04em', lineHeight: 1.4,
    }}>
      {text}
    </div>
  )
}

// ════════════════════════════════════════════════════════════════
// BARRA DE LECTURAS KPI — una sola línea, 32px
// ════════════════════════════════════════════════════════════════
function KpiBar() {
  const { fio2, fn2o, agentFraction, totalFGF, o2FlushActive, failSafeActive } = useAnesthesiaStore()
  const hypoxic = fio2 > 0 && fio2 < 0.21

  const lecturas = [
    { label: 'FiO₂',  val: `${(fio2 * 100).toFixed(0)}%`,         col: hypoxic ? 'var(--cinnabar)' : 'var(--olive)' },
    { label: 'FiN₂O', val: `${(fn2o * 100).toFixed(0)}%`,          col: 'var(--ochre)' },
    { label: 'Agente', val: `${(agentFraction * 100).toFixed(1)}%`, col: 'var(--cinnabar)' },
    { label: 'FGF',    val: `${totalFGF.toFixed(1)} L/min`,         col: 'var(--ink-mid)' },
  ]

  return (
    <div style={{
      background: 'var(--panel-deep)', borderBottom: '1.5px solid var(--border)',
      padding: '0 16px', height: 32,
      display: 'flex', alignItems: 'center',
      overflow: 'hidden',
    }}>
      <span style={{ fontFamily: FONT_SERIF, fontSize: 8, color: 'var(--ink-dim)', textTransform: 'uppercase', letterSpacing: '0.12em', marginRight: 14, flexShrink: 0 }}>
        Lecturas
      </span>
      {lecturas.map(({ label, val, col }, i) => (
        <React.Fragment key={label}>
          {i > 0 && <div style={{ width: 1, height: 14, background: 'var(--border)', opacity: 0.4, margin: '0 12px', flexShrink: 0 }} />}
          <span style={{ fontFamily: FONT_MONO, fontSize: 8, color: 'var(--ink-dim)', textTransform: 'uppercase', letterSpacing: '0.07em', marginRight: 5, flexShrink: 0 }}>
            {label}
          </span>
          <span style={{ fontFamily: FONT_MONO, fontSize: 11, fontWeight: 700, color: col, flexShrink: 0 }}>
            {val}
          </span>
        </React.Fragment>
      ))}
      <div style={{ flex: 1 }} />
      {o2FlushActive && <Stamp text="● Flush O₂ activo" color="var(--olive)" bg="var(--olive-lite)" />}
      {failSafeActive && <Stamp text="▲ Fail-safe activado" color="var(--cinnabar)" bg="var(--cinnabar-lite)" />}
      {hypoxic && <Stamp text="▲ Mezcla hipóxica" color="var(--cinnabar)" bg="var(--cinnabar-lite)" />}
    </div>
  )
}

// ════════════════════════════════════════════════════════════════
// COLUMNA SUPERIOR 1 — Control de flujos
// ════════════════════════════════════════════════════════════════
function FlowColumn() {
  const { o2Flow, n2oFlow, setO2Flow, setN2oFlow, failSafeActive } = useAnesthesiaStore()
  const n2oBlocked = failSafeActive || o2Flow === 0

  return (
    <Cartridge title="Control de flujos">
      <div style={{ fontFamily: FONT_SERIF, fontSize: 10, color: 'var(--ink-mid)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6, borderBottom: '1px solid var(--border)', paddingBottom: 3 }}>
        Rotámetros
      </div>
      <SepiaSlider label="Oxígeno O₂" value={o2Flow} min={0} max={12} step={0.1}
        unit="L/min" color="var(--olive)" onChange={setO2Flow} />
      <SepiaSlider label="Óxido nitroso N₂O" value={n2oFlow} min={0} max={12} step={0.1}
        unit="L/min" color="var(--ochre)" onChange={setN2oFlow} disabled={n2oBlocked} />
      {failSafeActive && (
        <Stamp text="▲ Fail-safe activo: N₂O bloqueado, presión O₂ bajo 26 PSI"
          color="var(--cinnabar)" bg="var(--cinnabar-lite)" />
      )}
      {o2Flow === 0 && !failSafeActive && (
        <Stamp text="◆ N₂O bloqueado: no hay flujo de O₂"
          color="var(--ochre)" bg="var(--ochre-lite)" />
      )}
    </Cartridge>
  )
}

// ════════════════════════════════════════════════════════════════
// COLUMNA SUPERIOR 2 — Vaporizador y válvula flush
// ════════════════════════════════════════════════════════════════
function VaporizerColumn() {
  const { vaporizerOn, agentConcentration, setVaporizerOn, setAgentConcentration,
          o2FlushActive, setO2FlushActive, mode } = useAnesthesiaStore()
  return (
    <Cartridge title="Vaporizador">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
        <span style={{ fontFamily: FONT_SERIF, fontSize: 10, color: 'var(--ink-mid)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
          Agente anestésico
        </span>
        <SepiaBtn active={vaporizerOn} onClick={() => setVaporizerOn(!vaporizerOn)} style={{ fontSize: 9 }}>
          {vaporizerOn ? 'Encendido' : 'Apagado'}
        </SepiaBtn>
      </div>
      <SepiaSlider label="Concentración" value={agentConcentration}
        min={0} max={8} step={0.1} unit="vol%"
        color="var(--cinnabar)" onChange={setAgentConcentration} disabled={!vaporizerOn} />
      {mode === 'vaporizer_leak' && (
        <Stamp text="◆ Fuga detectada: concentración inestable"
          color="var(--ochre)" bg="var(--ochre-lite)" />
      )}
      <div style={{ marginTop: 6, borderTop: '1px solid var(--border)', paddingTop: 6 }}>
        <button
          onMouseDown={() => setO2FlushActive(true)}
          onMouseUp={() => setO2FlushActive(false)}
          onMouseLeave={() => setO2FlushActive(false)}
          onTouchStart={() => setO2FlushActive(true)}
          onTouchEnd={() => setO2FlushActive(false)}
          style={{
            width: '100%',
            border: `1.5px solid ${o2FlushActive ? 'var(--olive)' : 'var(--border)'}`,
            borderRadius: 2,
            background: o2FlushActive ? 'var(--olive)' : 'var(--cream)',
            color: o2FlushActive ? 'var(--cream)' : 'var(--olive)',
            fontFamily: FONT_MONO, fontSize: 9, letterSpacing: '0.08em',
            padding: '4px 0', cursor: 'pointer',
            textTransform: 'uppercase', transition: 'all 0.1s', userSelect: 'none',
          }}>
          {o2FlushActive ? 'Flush activo — 50 L/min' : 'Mantener presionado para activar'}
        </button>
        <div style={{ fontFamily: FONT_MONO, fontSize: 7.5, color: 'var(--ink-faint)', textAlign: 'center', marginTop: 3, letterSpacing: '0.04em' }}>
          Válvula flush O₂, de 35 a 75 L/min
        </div>
      </div>
    </Cartridge>
  )
}

// ════════════════════════════════════════════════════════════════
// COLUMNA SUPERIOR 3 — Escenarios de simulación
// ════════════════════════════════════════════════════════════════
const ESCENARIOS: { id: OperatingMode; label: string; desc: string }[] = [
  { id: 'normal',         label: 'Normal',              desc: 'Operación estándar' },
  { id: 'o2_failure',     label: 'Falla de O₂',         desc: 'Falla de presión de oxígeno' },
  { id: 'circuit_leak',   label: 'Fuga en circuito',    desc: 'Fuga en el circuito respiratorio' },
  { id: 'vaporizer_leak', label: 'Fuga en vaporizador', desc: 'Concentración inestable' },
]

function ScenarioColumn() {
  const { mode, setMode } = useAnesthesiaStore()
  return (
    <Cartridge title="Escenarios">
      <div style={{ fontFamily: FONT_SERIF, fontSize: 10, color: 'var(--ink-mid)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6, borderBottom: '1px solid var(--border)', paddingBottom: 3 }}>
        Modo activo
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {ESCENARIOS.map(e => {
          const isActive = mode === e.id
          const isNormal = e.id === 'normal'
          return (
            <button key={e.id}
              onClick={() => setMode(e.id)}
              style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                border: `1.5px solid ${isActive ? (isNormal ? 'var(--olive)' : 'var(--cinnabar)') : 'var(--border)'}`,
                borderRadius: 2,
                background: isActive ? (isNormal ? 'var(--olive)' : 'var(--cinnabar)') : 'var(--cream)',
                color: isActive ? 'var(--cream)' : 'var(--ink)',
                fontFamily: FONT_MONO, fontSize: 9, letterSpacing: '0.06em',
                padding: '4px 8px', cursor: 'pointer',
                textTransform: 'uppercase', transition: 'all 0.1s', textAlign: 'left',
              }}>
              <span>{e.label}</span>
              {isActive
                ? <span style={{ fontSize: 7, opacity: 0.85 }}>■ activo</span>
                : <span style={{ fontSize: 7, color: 'var(--ink-dim)' }}>{e.desc}</span>
              }
            </button>
          )
        })}
      </div>
    </Cartridge>
  )
}

// ════════════════════════════════════════════════════════════════
// COLUMNA INFERIOR 1 — Ventilador mecánico
// ════════════════════════════════════════════════════════════════
function VentilatorColumn() {
  const {
    ventilatorOn, toggleVentilator,
    tidalVolume, setTidalVolume,
    respiratoryRate, setRespiratoryRate,
    ieRatioI, ieRatioE, setIeRatio,
    inspPressureLimit, setInspPressureLimit,
    ventPhase, breathProgress,
    mode,
  } = useAnesthesiaStore()

  const cycleSec = 60 / respiratoryRate
  const inspSec  = (cycleSec * ieRatioI / (ieRatioI + ieRatioE)).toFixed(2)
  const expSec   = (cycleSec * ieRatioE / (ieRatioI + ieRatioE)).toFixed(2)
  const mv       = ((tidalVolume / 1000) * respiratoryRate).toFixed(2)

  return (
    <Cartridge title="Ventilador mecánico">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
        <span style={{ fontFamily: FONT_SERIF, fontSize: 10, color: 'var(--ink-mid)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
          Ventilador
        </span>
        <div style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
          {mode !== 'normal' && (
            <span style={{ fontFamily: FONT_MONO, fontSize: 8, color: 'var(--cinnabar)', border: '1px dashed var(--cinnabar)', padding: '1px 5px' }}>
              {mode === 'o2_failure' ? '▲ Falla O₂' : mode === 'circuit_leak' ? '▲ Fuga en circuito' : '▲ Fuga en vaporizador'}
            </span>
          )}
          <SepiaBtn active={ventilatorOn} onClick={toggleVentilator} style={{ fontSize: 9 }}>
            {ventilatorOn ? 'Detener' : 'Iniciar'}
          </SepiaBtn>
        </div>
      </div>

      {ventilatorOn && (
        <div style={{ marginBottom: 5 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
            <span style={{ fontFamily: FONT_MONO, fontSize: 8, color: ventPhase === 'inspiration' ? 'var(--olive)' : 'var(--ochre)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              {ventPhase === 'inspiration' ? '↓ Inspiración' : '↑ Espiración'}
            </span>
            <span style={{ fontFamily: FONT_MONO, fontSize: 8, color: 'var(--ink-dim)' }}>
              Ti {inspSec}s / Te {expSec}s
            </span>
          </div>
          <div style={{ height: 4, background: 'var(--ink-faint)' }}>
            <div style={{ height: '100%', width: `${breathProgress * 100}%`, background: ventPhase === 'inspiration' ? 'var(--olive)' : 'var(--ochre)' }} />
          </div>
        </div>
      )}

      <SepiaStep label="Vol. tidal"  value={tidalVolume}       min={50}  max={1500} step={25} unit="mL"     onChange={setTidalVolume} />
      <SepiaStep label="Frec. resp." value={respiratoryRate}   min={2}   max={40}   step={1}  unit="rpm"    onChange={setRespiratoryRate} />

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '3px 0', borderBottom: '1px solid var(--ink-faint)' }}>
        <span style={{ fontFamily: FONT_SERIF, fontSize: 9, color: 'var(--ink-dim)', textTransform: 'uppercase', letterSpacing: '0.07em', width: 74, flexShrink: 0 }}>
          Relación I:E
        </span>
        <div style={{ display: 'flex', gap: 3 }}>
          {[1, 2, 3, 4].map(e => (
            <SepiaBtn key={e} active={ieRatioE === e} style={{ padding: '1px 4px', fontSize: 9 }}
              onClick={() => setIeRatio(1, e)}>
              1:{e}
            </SepiaBtn>
          ))}
        </div>
      </div>

      <SepiaStep label="P. límite"   value={inspPressureLimit} min={10}  max={80}   step={5}  unit="cmH₂O"  onChange={setInspPressureLimit}
        color={inspPressureLimit > 60 ? 'var(--cinnabar)' : 'var(--ink)'} />

      {ventilatorOn && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 3, marginTop: 4 }}>
          {[
            { label: 'Vol. minuto', val: `${mv} L/min` },
            { label: 'T. ciclo',   val: `${cycleSec.toFixed(1)} s` },
          ].map(({ label, val }) => (
            <div key={label} style={{ background: 'var(--panel-deep)', border: '1px solid var(--border)', padding: '2px 5px', textAlign: 'center' }}>
              <div style={{ fontFamily: FONT_SERIF, fontSize: 7, color: 'var(--ink-dim)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>{label}</div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 10, fontWeight: 700, color: 'var(--ink)' }}>{val}</div>
            </div>
          ))}
        </div>
      )}
    </Cartridge>
  )
}

// ════════════════════════════════════════════════════════════════
// COLUMNA INFERIOR 2 — Cal sodada y mezcla resultante
// ════════════════════════════════════════════════════════════════
function CanisterMixColumn() {
  const { canisterSaturation, resetCanister, fio2, fn2o, agentFraction, totalFGF } = useAnesthesiaStore()
  const hypoxic = fio2 > 0 && fio2 < 0.21

  const canCol = canisterSaturation < 50 ? 'var(--olive)'
               : canisterSaturation < 75 ? 'var(--ochre)'
               : 'var(--cinnabar)'

  return (
    <Cartridge title="Cal sodada y mezcla">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
        <span style={{ fontFamily: FONT_SERIF, fontSize: 10, color: 'var(--ink-mid)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          Cal sodada CO₂
        </span>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <span style={{ fontFamily: FONT_MONO, fontSize: 11, fontWeight: 700, color: canCol }}>
            {canisterSaturation.toFixed(1)}%
          </span>
          <SepiaBtn onClick={resetCanister} style={{ padding: '1px 5px', fontSize: 8 }}>
            Reemplazar
          </SepiaBtn>
        </div>
      </div>
      <div style={{ height: 6, background: 'var(--ink-faint)', marginBottom: 4 }}>
        <div style={{ height: '100%', width: `${canisterSaturation}%`, background: canCol, transition: 'width 0.5s' }} />
      </div>
      <div style={{ marginBottom: 6 }}>
        <Stamp
          text={
            canisterSaturation < 50 ? 'Cal sodada funcional' :
            canisterSaturation < 75 ? 'Reemplazo próximo recomendado' :
            canisterSaturation < 90 ? 'Reemplazar cal sodada' :
                                      'Saturada: riesgo de hipercapnia'
          }
          color={canCol}
          bg={canisterSaturation < 50 ? 'var(--olive-lite)' : canisterSaturation < 75 ? 'var(--ochre-lite)' : 'var(--cinnabar-lite)'}
        />
      </div>
      <div style={{ fontFamily: FONT_SERIF, fontSize: 9, color: 'var(--ink-dim)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 4 }}>
        Mezcla resultante
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 3 }}>
        {[
          { label: 'FiO₂',      val: `${(fio2 * 100).toFixed(0)}%`,         col: hypoxic ? 'var(--cinnabar)' : 'var(--olive)' },
          { label: 'FiN₂O',     val: `${(fn2o * 100).toFixed(0)}%`,          col: 'var(--ochre)' },
          { label: 'Agente',    val: `${(agentFraction * 100).toFixed(1)}%`, col: 'var(--cinnabar)' },
          { label: 'FGF total', val: `${totalFGF.toFixed(1)} L/min`,         col: 'var(--ink-mid)' },
        ].map(({ label, val, col }) => (
          <div key={label} style={{ background: 'var(--panel-deep)', border: '1px solid var(--border)', padding: '2px 5px' }}>
            <div style={{ fontFamily: FONT_SERIF, fontSize: 7, color: 'var(--ink-dim)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>{label}</div>
            <div style={{ fontFamily: FONT_MONO, fontSize: 11, fontWeight: 700, color: col }}>{val}</div>
          </div>
        ))}
      </div>
      {hypoxic && (
        <div style={{ marginTop: 4 }}>
          <Stamp text="▲ Mezcla hipóxica: FiO₂ por debajo del 21%"
            color="var(--cinnabar)" bg="var(--cinnabar-lite)" />
        </div>
      )}
    </Cartridge>
  )
}

// ════════════════════════════════════════════════════════════════
// APP PRINCIPAL — CSS Grid 6 filas, sin scroll de página
// ════════════════════════════════════════════════════════════════
export default function App() {
  useVentilatorCycle()

  return (
    <div style={{
      height: '100vh',
      display: 'grid',
      gridTemplateRows: 'auto 32px min(200px, 18vh) 1fr min(200px, 18vh) 28px',
      overflow: 'hidden',
      background: 'var(--sepia-bg)',
      fontFamily: FONT_SANS,
    }}>

      {/* ── Cabecera — una sola línea, máx 64px ── */}
      <header style={{
        background: 'var(--panel-bg)',
        borderBottom: '1.5px solid var(--border)',
        padding: '6px 16px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        maxHeight: 64, overflow: 'hidden',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 30, height: 30, flexShrink: 0,
            border: '2px solid var(--cinnabar)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: FONT_SERIF, fontSize: 13, fontWeight: 600,
            color: 'var(--cinnabar)', background: 'var(--cream)',
          }}>
            Rx
          </div>
          <div>
            <div style={{ fontFamily: FONT_SERIF, fontSize: 12, fontWeight: 600, color: 'var(--ink)', textTransform: 'uppercase', letterSpacing: '0.07em', lineHeight: 1.2 }}>
              Simulador de máquina de anestesia
            </div>
            <div style={{ fontFamily: FONT_MONO, fontSize: 8, color: 'var(--ink-dim)', letterSpacing: '0.09em', lineHeight: 1.2 }}>
              Flujo de gases y circuito respiratorio
            </div>
          </div>
        </div>
        <div style={{
          fontFamily: FONT_MONO, fontSize: 7.5, color: 'var(--ink-dim)',
          letterSpacing: '0.1em', textAlign: 'right',
          border: '1px solid var(--border)', padding: '3px 10px',
          background: 'var(--panel-deep)', lineHeight: 1.6, flexShrink: 0,
        }}>
          REF: ANESTH-SIM-V3
        </div>
      </header>

      {/* ── Barra de lecturas KPI — 32px ── */}
      <KpiBar />

      {/* ── Panel superior — 3 columnas, altura min(200px, 18vh) ── */}
      <div style={{
        display: 'grid', gridTemplateColumns: '1fr 1fr 1fr',
        borderBottom: '1.5px solid var(--border)',
        overflow: 'hidden',
        height: '100%',
      }}>
        <FlowColumn />
        <VaporizerColumn />
        <ScenarioColumn />
      </div>

      {/* ── Diagrama central — ocupa todo el espacio restante ── */}
      <div style={{ position: 'relative', overflow: 'hidden' }}>
        <AnesthesiaDiagram />
      </div>

      {/* ── Panel inferior — 2 columnas, altura min(200px, 18vh) ── */}
      <div style={{
        display: 'grid', gridTemplateColumns: '1fr 1fr',
        borderTop: '1.5px solid var(--border)',
        overflow: 'hidden',
        height: '100%',
      }}>
        <VentilatorColumn />
        <CanisterMixColumn />
      </div>

      {/* ── Barra de estado — 28px ── */}
      <AlertPanel />
    </div>
  )
}
