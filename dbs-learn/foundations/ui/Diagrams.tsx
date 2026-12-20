/**
 * Schematic diagrams for the lessons, drawn for this course. They show relations, not exact anatomy.
 * Colours come from the shared theme: excitatory green-teal, inhibitory pink, signal orange.
 */
import type { ReactNode } from 'react'

export type DiagramId =
  | 'neuron'
  | 'resting-potential'
  | 'action-potential'
  | 'synapse'
  | 'stretch-reflex'
  | 'fiber-classes'
  | 'size-principle'
  | 'cerebellum'
  | 'basal-ganglia'
  | 'decision'

const T = ({ x, y, children, a = 'middle', c = 'dg-text' }: { x: number; y: number; children: ReactNode; a?: 'start' | 'middle' | 'end'; c?: string }) => (
  <text x={x} y={y} textAnchor={a} className={c}>
    {children}
  </text>
)

const Arrow = () => (
  <defs>
    <marker id="dg-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0 L10 5 L0 10 z" className="dg-arrowhead" />
    </marker>
    <marker id="dg-bar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="8" markerHeight="8" orient="auto">
      <path d="M5 0 V10" className="dg-inh" strokeWidth="2.4" />
    </marker>
  </defs>
)

function Neuron() {
  return (
    <svg viewBox="0 0 520 200">
      <Arrow />
      {[
        'M90 100 L40 60 L22 66',
        'M90 100 L36 104 L18 96',
        'M90 100 L48 146 L30 160',
        'M48 146 L34 132',
        'M40 60 L44 38',
        'M90 100 L80 40 L66 26',
      ].map((d) => (
        <path key={d} d={d} className="dg-line" />
      ))}
      <circle cx="100" cy="100" r="24" className="dg-fill" />
      <circle cx="100" cy="100" r="8" className="dg-soft" />
      <path d="M124 100 L144 100" className="dg-line thick" />
      {[150, 214, 278, 342].map((x) => (
        <rect key={x} x={x} y="92" width="54" height="16" rx="8" className="dg-myelin" />
      ))}
      <path d="M404 100 L440 100 M440 100 L470 76 M440 100 L476 100 M440 100 L470 126" className="dg-line thick" />
      {[
        [474, 74],
        [480, 100],
        [474, 128],
      ].map(([x, y]) => (
        <circle key={x + '-' + y} cx={x} cy={y} r="6" className="dg-signal" />
      ))}
      <path d="M150 150 H400" className="dg-line" markerEnd="url(#dg-arrow)" />
      <T x={40} y={186}>Dendrites</T>
      <T x={100} y={60}>Cell body</T>
      <T x={128} y={130} a="start">
        Initial segment
      </T>
      <T x={246} y={84}>Myelin</T>
      <T x={274} y={170}>Action potential travels this way</T>
      <T x={318} y={128}>Nodes of Ranvier</T>
      <T x={472} y={160}>Terminals</T>
    </svg>
  )
}

const Sub = ({ ion }: { ion: string }) => (
  <>
    E<tspan baselineShift="sub" fontSize="10">
      {ion}
    </tspan>
  </>
)

function RestingPotential() {
  const y = (mv: number) => 20 + (60 - mv) * 1.6
  const lines = [
    ['Na', 58, 'dg-signal-line', 'dg-text signal'],
    ['Cl', -75, 'dg-inh-line', 'dg-text inh'],
    ['K', -90, 'dg-exc-line', 'dg-text exc'],
  ] as const
  return (
    <svg viewBox="0 0 560 280">
      <path d={`M40 ${y(0)} H430`} className="dg-grid" />
      <T x={44} y={y(0) - 6} a="start">
        0 mV
      </T>
      {lines.map(([ion, mv, c, tc]) => (
        <g key={ion}>
          <path d={`M40 ${y(mv)} H430`} className={c} strokeDasharray="5 5" />
          <T x={440} y={y(mv) + 4} a="start" c={tc}>
            <Sub ion={ion} /> {mv > 0 ? '+' : '−'}
            {Math.abs(mv)} mV
          </T>
        </g>
      ))}
      <path d={`M40 ${y(-65)} H430`} className="dg-trace" />
      <T x={44} y={y(-65) - 8} a="start" c="dg-text strong">
        Resting potential ≈ −65 mV
      </T>
    </svg>
  )
}

function ActionPotential() {
  const px = (t: number) => 60 + t * 90
  const py = (v: number) => 110 - v * 1.15
  const pts: [number, number][] = [
    [0, -65], [0.6, -64], [0.9, -55], [1.05, -20], [1.2, 30], [1.32, 38], [1.5, 10], [1.75, -40], [2.0, -72], [2.4, -78], [3.0, -70], [3.8, -66], [4.6, -65],
  ]
  const d = pts.map(([t, v], i) => `${i ? 'L' : 'M'}${px(t).toFixed(1)} ${py(v).toFixed(1)}`).join(' ')
  return (
    <svg viewBox="0 0 520 256">
      <Arrow />
      <path d={`M60 ${py(-55)} H480`} className="dg-grid" strokeDasharray="4 4" />
      <T x={480} y={py(-55) - 6} a="end">
        Threshold
      </T>
      <path d={`M60 ${py(0)} H480`} className="dg-grid" />
      <T x={480} y={py(0) - 6} a="end">
        0 mV
      </T>
      <path d={d} className="dg-trace" />
      <T x={px(1.05)} y={py(20)} a="end" c="dg-text signal">
        Na⁺ in
      </T>
      <T x={px(1.8)} y={py(10)} a="start" c="dg-text exc">
        K⁺ out
      </T>
      <path d={`M${px(1.15)} ${py(-10)} L${px(1.15)} ${py(25)}`} className="dg-signal-line" markerEnd="url(#dg-arrow)" />
      <path d={`M${px(1.7)} ${py(5)} L${px(1.7)} ${py(-30)}`} className="dg-exc-line" markerEnd="url(#dg-arrow)" />
      <T x={px(2.4)} y={py(-78) + 18} a="start">
        Afterhyperpolarization
      </T>
      <T x={px(0.05)} y={py(-65) - 8} a="start">
        Rest
      </T>
      <path d={`M${px(1.05)} 244 H${px(2.6)}`} className="dg-line" />
      <T x={px(1.05)} y={238} a="start">
        Refractory period
      </T>
    </svg>
  )
}

function Synapse() {
  return (
    <svg viewBox="0 0 520 220">
      <Arrow />
      <path d="M40 20 H230 Q260 20 260 60 V96 Q260 110 246 110 H40 Z" className="dg-fill" />
      <path d="M40 132 H246 Q260 132 260 146 V200 H40 Z" className="dg-soft" />
      {[90, 130, 170, 210].map((x, i) => (
        <circle key={x} cx={x} cy={i % 2 ? 60 : 76} r="11" className="dg-vesicle" />
      ))}
      <circle cx="232" cy="100" r="11" className="dg-vesicle" />
      {[150, 175, 200, 225].map((x) => (
        <rect key={x} x={x - 5} y="130" width="10" height="14" rx="2" className="dg-receptor" />
      ))}
      {[160, 186, 212].map((x, i) => (
        <circle key={x} cx={x} cy={118 + (i % 2) * 4} r="3" className="dg-signal" />
      ))}
      <rect x="60" y="102" width="16" height="10" rx="2" className="dg-channel" />
      <T x={300} y={44} a="start">1. Spike opens Ca²⁺ channels</T>
      <T x={300} y={72} a="start">2. Ca²⁺ triggers vesicle fusion</T>
      <T x={300} y={100} a="start">3. Transmitter crosses the cleft</T>
      <T x={300} y={128} a="start">4. It binds postsynaptic receptors</T>
      <T x={300} y={156} a="start">5. Reuptake or breakdown ends it</T>
      <T x={150} y={14}>Presynaptic terminal</T>
      <T x={150} y={216}>Postsynaptic cell</T>
      <T x={68} y={126}>Ca²⁺</T>
    </svg>
  )
}

function StretchReflex() {
  return (
    <svg viewBox="0 0 520 240">
      <Arrow />
      <rect x="300" y="20" width="190" height="110" rx="20" className="dg-soft" />
      <T x={395} y={42}>Spinal cord</T>
      <ellipse cx="90" cy="70" rx="70" ry="22" className="dg-fill" />
      <T x={90} y={74}>Quadriceps (extensor)</T>
      <ellipse cx="90" cy="170" rx="70" ry="22" className="dg-fill" />
      <T x={90} y={174}>Hamstring (flexor)</T>
      <path d="M150 60 C 230 40, 300 50, 350 70" className="dg-exc-line" markerEnd="url(#dg-arrow)" />
      <T x={236} y={40}>Ia afferent from spindle</T>
      <circle cx="356" cy="76" r="5" className="dg-exc" />
      <path d="M356 80 C 330 100, 220 100, 162 78" className="dg-line" markerEnd="url(#dg-arrow)" />
      <T x={262} y={112}>Excites extensor motor neuron</T>
      <path d="M356 80 L420 100" className="dg-exc-line" />
      <circle cx="426" cy="104" r="9" className="dg-inh" />
      <T x={430} y={126} a="start">Inhibitory interneuron</T>
      <path d="M426 112 C 420 190, 260 190, 166 174" className="dg-inh-line" markerEnd="url(#dg-bar)" />
      <T x={300} y={206}>Reciprocal inhibition of the antagonist</T>
    </svg>
  )
}

function FiberClasses() {
  const rows = [
    ['Aα', 13, 80, '80', 'Muscle spindle, tendon organ', 'dg-exc'],
    ['Aβ', 9, 50, '50', 'Touch', 'dg-exc'],
    ['Aδ', 3, 15, '15', 'Sharp pain, cold', 'dg-signal'],
    ['C', 1, 1, '0.5–2', 'Slow pain, warmth, itch', 'dg-inh'],
  ] as const
  const w = (speed: number) => Math.max(4, speed * 2.4)
  return (
    <svg viewBox="0 0 560 210">
      <T x={60} y={22} a="start" c="dg-text strong">
        Fibre
      </T>
      <T x={110} y={22} a="start" c="dg-text strong">
        Conduction speed, m/s (typical)
      </T>
      {rows.map(([name, r, speed, label, what, c], i) => {
        const y = 54 + i * 44
        return (
          <g key={name}>
            <circle cx="30" cy={y} r={Math.max(2.5, r)} className={c} />
            <T x={60} y={y + 4} a="start" c="dg-text strong">
              {name}
            </T>
            <rect x="110" y={y - 8} width={w(speed)} height="16" rx="4" className={c} />
            <T x={110 + w(speed) + 8} y={y + 4} a="start">
              {label} · {what}
            </T>
          </g>
        )
      })}
    </svg>
  )
}

function SizePrinciple() {
  const units = [
    ['Small', 10, 'Slow, fatigue-resistant', 'first', 'dg-exc'],
    ['Medium', 16, 'Fast, fatigue-resistant', 'next', 'dg-signal'],
    ['Large', 24, 'Fast, fatigable', 'last', 'dg-inh'],
  ] as const
  return (
    <svg viewBox="0 0 520 200">
      <Arrow />
      {units.map(([name, r, kind, when, c], i) => {
        const x = 100 + i * 160
        return (
          <g key={name}>
            <T x={x} y={24} c="dg-text strong">
              Recruited {when}
            </T>
            <circle cx={x} cy={70} r={r} className={c} />
            <T x={x} y={118}>
              {name} motor neuron
            </T>
            <T x={x} y={136}>
              {kind}
            </T>
          </g>
        )
      })}
      <path d="M40 166 H480" className="dg-line" markerEnd="url(#dg-arrow)" />
      <T x={260} y={190}>
        Increasing force demand
      </T>
    </svg>
  )
}

function Cerebellum() {
  return (
    <svg viewBox="0 0 520 250">
      <Arrow />
      <path d="M30 50 H490" className="dg-exc-line" />
      <T x={30} y={38} a="start">
        Parallel fibres (granule cell axons)
      </T>
      <path d="M130 142 V50" className="dg-exc-line" />
      <circle cx="130" cy="148" r="8" className="dg-exc" />
      <T x={150} y={152} a="start">
        Granule cells
      </T>
      <path d="M30 214 L122 154" className="dg-exc-line" markerEnd="url(#dg-arrow)" />
      <T x={30} y={236} a="start">
        Mossy fibres (pons, spinal cord)
      </T>
      <path d="M300 128 V84 M300 84 L268 50 M300 84 L332 50 M300 100 L280 66 M300 100 L322 64" className="dg-line thick" />
      <circle cx="300" cy="138" r="12" className="dg-inh" />
      <T x={320} y={136} a="start">
        Purkinje cell
      </T>
      <T x={320} y={152} a="start">
        (inhibitory)
      </T>
      <path d="M300 152 V190" className="dg-inh-line" markerEnd="url(#dg-bar)" />
      <rect x="236" y="194" width="128" height="24" rx="8" className="dg-fill" />
      <T x={300} y={210}>
        Deep nuclei → output
      </T>
      <path d="M470 214 C 470 120, 380 96, 314 92" className="dg-signal-line" markerEnd="url(#dg-arrow)" />
      <T x={500} y={238} a="end" c="dg-text signal">
        Climbing fibre (inferior olive): error signal
      </T>
    </svg>
  )
}

function BasalGanglia() {
  const box = (x: number, y: number, label: string, c = 'dg-fill') => (
    <g>
      <rect x={x - 52} y={y - 16} width="104" height="32" rx="9" className={c} />
      <T x={x} y={y + 4} c="dg-text strong">
        {label}
      </T>
    </g>
  )
  return (
    <svg viewBox="0 0 520 260">
      <Arrow />
      {box(260, 24, 'Cortex')}
      {box(170, 90, 'Striatum D1')}
      {box(350, 90, 'Striatum D2')}
      {box(420, 150, 'GPe')}
      {box(420, 210, 'STN')}
      {box(230, 178, 'GPi / SNr')}
      {box(70, 230, 'Thalamus')}
      <path d="M240 40 L190 72" className="dg-exc-line" markerEnd="url(#dg-arrow)" />
      <path d="M280 40 L330 72" className="dg-exc-line" markerEnd="url(#dg-arrow)" />
      <path d="M180 106 L218 160" className="dg-inh-line" markerEnd="url(#dg-bar)" />
      <T x={214} y={130} a="start">
        direct
      </T>
      <path d="M370 106 L405 132" className="dg-inh-line" markerEnd="url(#dg-bar)" />
      <path d="M420 166 V192" className="dg-inh-line" markerEnd="url(#dg-bar)" />
      <path d="M368 206 L282 186" className="dg-exc-line" markerEnd="url(#dg-arrow)" />
      <T x={330} y={226}>indirect</T>
      <path d="M190 190 L110 220" className="dg-inh-line" markerEnd="url(#dg-bar)" />
      <path d="M70 212 C 40 140, 120 40, 205 26" className="dg-exc-line" markerEnd="url(#dg-arrow)" />
      <T x={104} y={150} a="start">
        Back to cortex
      </T>
      <T x={500} y={60} a="end" c="dg-text exc">
        → excites
      </T>
      <T x={500} y={76} a="end" c="dg-text inh">
        ⊣ inhibits
      </T>
    </svg>
  )
}

function Decision() {
  const px = (t: number) => 60 + t * 420
  const path = (seed: number, drift: number) => {
    let v = 0
    let s = seed
    const pts: string[] = [`M${px(0)} 120`]
    for (let i = 1; i <= 80; i++) {
      s = (s * 9301 + 49297) % 233280
      v += drift + ((s / 233280) - 0.5) * 9
      if (Math.abs(v) >= 70) {
        v = Math.sign(v) * 70
        pts.push(`L${px(i / 80).toFixed(1)} ${(120 - v).toFixed(1)}`)
        break
      }
      pts.push(`L${px(i / 80).toFixed(1)} ${(120 - v).toFixed(1)}`)
    }
    return pts.join(' ')
  }
  return (
    <svg viewBox="0 0 520 230">
      <path d={`M60 50 H${px(1)}`} className="dg-exc-line" />
      <path d={`M60 190 H${px(1)}`} className="dg-inh-line" />
      <path d={`M60 120 H${px(1)}`} className="dg-grid" strokeDasharray="4 4" />
      <T x={px(1)} y={44} a="end" c="dg-text exc">
        Bound: choose right
      </T>
      <T x={px(1)} y={208} a="end" c="dg-text inh">
        Bound: choose left
      </T>
      <path d={path(7, 2.2)} className="dg-trace" />
      <path d={path(42, 1.2)} className="dg-trace faint" />
      <path d={path(19, -0.6)} className="dg-trace faint" />
      <T x={54} y={124} a="end">
        Start
      </T>
      <T x={270} y={226}>Time → evidence accumulates until a bound is reached</T>
    </svg>
  )
}

const DIAGRAMS: Record<DiagramId, { draw: () => ReactNode; caption: string }> = {
  neuron: { draw: Neuron, caption: 'A neuron’s four regions. Input arrives at the dendrites, the spike starts at the initial segment and jumps between nodes along the myelinated axon to the terminals.' },
  'resting-potential': { draw: RestingPotential, caption: 'Equilibrium potentials for typical mammalian neurons, and where rest sits among them.' },
  'action-potential': { draw: ActionPotential, caption: 'An action potential: Na⁺ influx drives the upstroke; Na⁺ inactivation and K⁺ efflux bring the voltage back down, past rest, before it recovers.' },
  synapse: { draw: Synapse, caption: 'The steps of chemical transmission at a synapse.' },
  'stretch-reflex': { draw: StretchReflex, caption: 'The knee-jerk circuit: a direct excitatory path to the stretched muscle and an inhibitory interneuron that relaxes its antagonist.' },
  'fiber-classes': { draw: FiberClasses, caption: 'Somatosensory fibre classes. Speeds are typical values; bar lengths are to scale.' },
  'size-principle': { draw: SizePrinciple, caption: 'Henneman’s size principle: as force demand rises, motor units are recruited from smallest to largest.' },
  cerebellum: { draw: Cerebellum, caption: 'The cerebellar cortical circuit. Mossy fibres reach Purkinje cells through granule cells; each Purkinje cell also gets one climbing fibre.' },
  'basal-ganglia': { draw: BasalGanglia, caption: 'The classic direct and indirect pathways through the basal ganglia. Dopamine excites D1 and inhibits D2 striatal neurons.' },
  decision: { draw: Decision, caption: 'Bounded evidence accumulation: noisy evidence is summed until it reaches a bound. A higher bound means slower but more accurate choices.' },
}

export function Diagram({ id }: { id: DiagramId }) {
  const { draw: Draw, caption } = DIAGRAMS[id]
  return (
    <figure className="diagram" aria-label={caption}>
      <Draw />
      <figcaption>{caption}</figcaption>
    </figure>
  )
}

export const diagramIds = Object.keys(DIAGRAMS) as DiagramId[]
