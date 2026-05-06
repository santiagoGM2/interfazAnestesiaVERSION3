import React from 'react'
import { useAnesthesiaStore } from '../../store/useAnesthesiaStore'

const FONT_MONO  = "'IBM Plex Mono', Consolas, monospace"
const FONT_SERIF = "'IBM Plex Serif', Georgia, serif"

function Card({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ background: 'var(--panel-bg)', border: '1.5px solid var(--border)', borderRadius: 0, padding: 12, marginBottom: 8 }}>
      {children}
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

function StepControl({ label, value, min, max, step, unit, onChange, color = 'var(--ink)' }: {
  label: string; value: number; min: number; max: number; step: number;
  unit: string; onChange: (v: number) => void; color?: string
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px solid var(--ink-faint)' }}>
      <span style={{ fontFamily: FONT_SERIF, fontSize: 9, color: 'var(--ink-dim)', textTransform: 'uppercase', letterSpacing: '0.07em', width: 78, flexShrink: 0 }}>
        {label}
      </span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
        <button onClick={() => onChange(Math.max(min, Math.round((value - step) * 10) / 10))}
          style={{ border: '1.5px solid var(--border)', borderRadius: 2, background: 'var(--cream)', color: 'var(--ink)', fontFamily: FONT_MONO, fontSize: 12, padding: '1px 7px', cursor: 'pointer' }}>
          −
        </button>
        <span style={{ fontFamily: FONT_MONO, fontSize: 11, fontWeight: 700, width: 68, textAlign: 'center', color }}>
          {step < 1 ? value.toFixed(1) : value}
          <span style={{ fontSize: 9, fontWeight: 400, color: 'var(--ink-dim)' }}> {unit}</span>
        </span>
        <button onClick={() => onChange(Math.min(max, Math.round((value + step) * 10) / 10))}
          style={{ border: '1.5px solid var(--border)', borderRadius: 2, background: 'var(--cream)', color: 'var(--ink)', fontFamily: FONT_MONO, fontSize: 12, padding: '1px 7px', cursor: 'pointer' }}>
          +
        </button>
      </div>
    </div>
  )
}

// VentilatorPanel — mantiene la firma original intacta
export function VentilatorPanel() {
  const {
    ventilatorOn, toggleVentilator,
    tidalVolume, setTidalVolume,
    respiratoryRate, setRespiratoryRate,
    ieRatioI, ieRatioE, setIeRatio,
    inspPressureLimit, setInspPressureLimit,
    ventPhase, breathProgress,
    canisterSaturation, resetCanister,
    mode,
  } = useAnesthesiaStore()

  const cycleSec = 60 / respiratoryRate
  const inspSec  = (cycleSec * ieRatioI / (ieRatioI + ieRatioE)).toFixed(2)
  const expSec   = (cycleSec * ieRatioE / (ieRatioI + ieRatioE)).toFixed(2)
  const mv       = ((tidalVolume / 1000) * respiratoryRate).toFixed(2)
  const canCol   = canisterSaturation < 50 ? 'var(--olive)' : canisterSaturation < 75 ? 'var(--ochre)' : 'var(--cinnabar)'
  const canBar   = canisterSaturation < 50 ? 'var(--olive)' : canisterSaturation < 75 ? 'var(--ochre)' : 'var(--cinnabar)'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <SectionTitle>Ventilador Mecánico</SectionTitle>
          <button onClick={toggleVentilator}
            style={{ border: `1.5px solid ${ventilatorOn ? 'var(--olive)' : 'var(--border)'}`, borderRadius: 2, background: ventilatorOn ? 'var(--olive)' : 'var(--cream)', color: ventilatorOn ? 'var(--cream)' : 'var(--ink)', fontFamily: FONT_MONO, fontSize: 9, letterSpacing: '0.06em', padding: '3px 8px', cursor: 'pointer', textTransform: 'uppercase' }}>
            {ventilatorOn ? 'Detener' : 'Iniciar'}
          </button>
        </div>

        {ventilatorOn && (
          <div style={{ marginBottom: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
              <span style={{ fontFamily: FONT_MONO, fontSize: 8, color: ventPhase === 'inspiration' ? 'var(--olive)' : 'var(--ochre)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                {ventPhase === 'inspiration' ? '↓ INSPIRACION' : '↑ ESPIRACION'}
              </span>
              <span style={{ fontFamily: FONT_MONO, fontSize: 8, color: 'var(--ink-dim)' }}>
                Ti {inspSec}s / Te {expSec}s
              </span>
            </div>
            <div style={{ height: 5, background: 'var(--ink-faint)' }}>
              <div style={{ height: '100%', width: `${breathProgress * 100}%`, background: ventPhase === 'inspiration' ? 'var(--olive)' : 'var(--ochre)' }} />
            </div>
          </div>
        )}

        <StepControl label="Vol. Tidal"  value={tidalVolume}     min={50} max={1500} step={25} unit="mL"    onChange={setTidalVolume} />
        <StepControl label="Frec. Resp." value={respiratoryRate} min={2}  max={40}   step={1}  unit="rpm"   onChange={setRespiratoryRate} />

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px solid var(--ink-faint)' }}>
          <span style={{ fontFamily: FONT_SERIF, fontSize: 9, color: 'var(--ink-dim)', textTransform: 'uppercase', letterSpacing: '0.07em', width: 78, flexShrink: 0 }}>Relación I:E</span>
          <div style={{ display: 'flex', gap: 3 }}>
            {[1, 2, 3, 4].map(e => (
              <button key={e} onClick={() => setIeRatio(1, e)}
                style={{ border: `1.5px solid ${ieRatioE === e ? 'var(--olive)' : 'var(--border)'}`, borderRadius: 2, background: ieRatioE === e ? 'var(--olive)' : 'var(--cream)', color: ieRatioE === e ? 'var(--cream)' : 'var(--ink)', fontFamily: FONT_MONO, fontSize: 9, padding: '1px 5px', cursor: 'pointer', textTransform: 'uppercase' }}>
                1:{e}
              </button>
            ))}
          </div>
        </div>

        <StepControl label="P. Límite"   value={inspPressureLimit} min={10} max={80} step={5}  unit="cmH₂O" onChange={setInspPressureLimit}
          color={inspPressureLimit > 60 ? 'var(--cinnabar)' : 'var(--ink)'} />

        {ventilatorOn && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4, marginTop: 6 }}>
            {[
              { label: 'Vent. Minuto', val: `${mv} L/min` },
              { label: 'T. Ciclo', val: `${cycleSec.toFixed(1)}s` },
            ].map(({ label, val }) => (
              <div key={label} style={{ background: 'var(--panel-deep)', border: '1px solid var(--border)', padding: '3px 6px', textAlign: 'center' }}>
                <div style={{ fontFamily: FONT_SERIF, fontSize: 7.5, color: 'var(--ink-dim)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>{label}</div>
                <div style={{ fontFamily: FONT_MONO, fontSize: 11, fontWeight: 700, color: 'var(--ink)' }}>{val}</div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Absorbedor CO₂ */}
      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <SectionTitle>Absorbedor CO₂ (Cal Sodada)</SectionTitle>
          <button onClick={resetCanister}
            style={{ border: '1.5px solid var(--border)', borderRadius: 2, background: 'var(--cream)', color: 'var(--ink)', fontFamily: FONT_MONO, fontSize: 8, letterSpacing: '0.06em', padding: '2px 6px', cursor: 'pointer', textTransform: 'uppercase' }}>
            Reemplazar
          </button>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
          <span style={{ fontFamily: FONT_SERIF, fontSize: 9, color: 'var(--ink-dim)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>Saturación</span>
          <span style={{ fontFamily: FONT_MONO, fontSize: 12, fontWeight: 700, color: canCol }}>{canisterSaturation.toFixed(1)}%</span>
        </div>
        <div style={{ height: 7, background: 'var(--ink-faint)', marginBottom: 6 }}>
          <div style={{ height: '100%', width: `${canisterSaturation}%`, background: canBar, transition: 'width 0.5s' }} />
        </div>
        <div style={{ border: `1.5px dashed ${canCol}`, padding: '3px 8px', background: canisterSaturation < 50 ? 'var(--olive-lite)' : canisterSaturation < 75 ? 'var(--ochre-lite)' : 'var(--cinnabar-lite)', fontFamily: FONT_MONO, fontSize: 9, color: canCol, textTransform: 'uppercase', letterSpacing: '0.04em', textAlign: 'center' }}>
          {canisterSaturation < 50 ? 'Cal sodada funcional' :
           canisterSaturation < 75 ? 'Reemplazo próximo recomendado' :
           canisterSaturation < 90 ? 'REEMPLAZAR CAL SODADA' :
                                     'SATURADO — Riesgo de hipercapnia'}
        </div>
      </Card>

      {mode !== 'normal' && (
        <div style={{ border: '1.5px dashed var(--cinnabar)', padding: '8px 10px', background: 'var(--cinnabar-lite)' }}>
          <div style={{ fontFamily: FONT_SERIF, fontSize: 9, fontWeight: 600, color: 'var(--cinnabar)', textTransform: 'uppercase', letterSpacing: '0.09em', marginBottom: 4 }}>
            ▲ Modo de Falla Activo
          </div>
          <div style={{ fontFamily: FONT_MONO, fontSize: 9, color: 'var(--cinnabar)', lineHeight: 1.4 }}>
            {mode === 'o2_failure'     && 'Falla presión O₂ — Fail-safe activo, N₂O bloqueado'}
            {mode === 'circuit_leak'   && 'Fuga circuito respiratorio — Pérdida de volumen corriente'}
            {mode === 'vaporizer_leak' && 'Fuga vaporizador — Concentración agente inestable'}
          </div>
        </div>
      )}
    </div>
  )
}
