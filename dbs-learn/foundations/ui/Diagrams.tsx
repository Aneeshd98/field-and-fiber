/**
 * Diagrams for the lessons, drawn for this course after the anatomy and recordings they describe:
 * shapes, layers and proportions follow the real structures, and the action potential is computed
 * from the Hodgkin–Huxley equations rather than sketched. Sizes are drawn to scale where a caption says so.
 * Colours come from the shared theme: excitatory teal, inhibitory pink, signal orange.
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

/** A label with a thin leader line to the thing it names. */
const Label = ({ x, y, tx, ty, children, a = 'start', c }: { x: number; y: number; tx: number; ty: number; children: ReactNode; a?: 'start' | 'middle' | 'end'; c?: string }) => (
  <g>
    {/* A label centred above its point is reached from below; any other from its middle. */}
    <path d={`M${x} ${y} L${tx} ${a === 'middle' && ty < y ? ty + 4 : ty - 4}`} className="dg-leader" />
    <circle cx={x} cy={y} r="1.8" className="dg-leader-dot" />
    <T x={tx} y={ty + (ty > y ? 8 : 0)} a={a} c={(c ?? 'dg-text') + ' halo'}>
      {children}
    </T>
  </g>
)

const Arrow = ({ id = '' }: { id?: string }) => (
  <defs>
    <marker id={'dg-arrow' + id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0 L10 5 L0 10 z" className="dg-arrowhead" />
    </marker>
    <marker id={'dg-bar' + id} viewBox="0 0 10 10" refX="5" refY="5" markerWidth="8" markerHeight="8" orient="auto">
      <path d="M5 0 V10" className="dg-inh" strokeWidth="2.4" />
    </marker>
  </defs>
)

/** A small deterministic random source, so drawings are the same on every visit. */
function rng(seed: number) {
  let s = seed >>> 0 || 1
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 2 ** 32
  }
}

interface Branch {
  d: string
  w: number
  x2: number
  y2: number
}
/** A branching process (dendrite or dendritic tree): each segment thinner, bending slightly, forking in two. */
function grow(x: number, y: number, angle: number, len: number, width: number, depth: number, r: () => number, spread = 0.5, out: Branch[] = []): Branch[] {
  const bend = (r() - 0.5) * 0.5
  const a = angle + bend
  const x2 = x + Math.cos(a) * len,
    y2 = y + Math.sin(a) * len
  const cx = x + Math.cos(angle) * len * 0.5,
    cy = y + Math.sin(angle) * len * 0.5
  out.push({ d: `M${x.toFixed(1)} ${y.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`, w: width, x2, y2 })
  if (depth > 0) {
    const s = spread * (0.7 + r() * 0.6)
    grow(x2, y2, a - s, len * (0.68 + r() * 0.12), width * 0.68, depth - 1, r, spread, out)
    grow(x2, y2, a + s, len * (0.68 + r() * 0.12), width * 0.68, depth - 1, r, spread, out)
  }
  return out
}

/** Spines along the thinner branches: short necks with round heads, as on a cortical pyramidal neuron. */
function spines(branches: Branch[], r: () => number, minW = 0, maxW = 1.6) {
  const out: ReactNode[] = []
  branches
    .filter((b) => b.w > minW && b.w <= maxW)
    .forEach((b, i) => {
      const m = b.d.match(/M([\d.-]+) ([\d.-]+) Q[\d.-]+ [\d.-]+ ([\d.-]+) ([\d.-]+)/)!
      const [x1, y1, x2, y2] = [m[1], m[2], m[3], m[4]].map(Number)
      const len = Math.hypot(x2 - x1, y2 - y1)
      const nx = -(y2 - y1) / len,
        ny = (x2 - x1) / len
      for (let t = 0.2; t < 0.95; t += 0.28) {
        const side = r() > 0.5 ? 1 : -1
        const px = x1 + (x2 - x1) * t,
          py = y1 + (y2 - y1) * t
        const ex = px + nx * side * 3.4,
          ey = py + ny * side * 3.4
        out.push(
          <g key={i + '-' + t}>
            <path d={`M${px.toFixed(1)} ${py.toFixed(1)} L${ex.toFixed(1)} ${ey.toFixed(1)}`} className="dg-cell-line" strokeWidth="0.8" />
            <circle cx={ex} cy={ey} r="1.3" className="dg-cell-dot" />
          </g>,
        )
      }
    })
  return out
}

function Neuron() {
  const r = rng(11)
  // A cortical pyramidal neuron laid on its side: apical dendrite to the left, axon to the right.
  const apical = grow(108, 118, Math.PI, 46, 4.4, 3, r, 0.42)
  const basal = [
    ...grow(140, 104, -Math.PI * 0.62, 30, 3, 2, r, 0.5),
    ...grow(146, 101, -Math.PI * 0.38, 28, 2.8, 2, r, 0.5),
    ...grow(140, 134, Math.PI * 0.62, 30, 3, 2, r, 0.5),
    ...grow(147, 137, Math.PI * 0.4, 26, 2.6, 2, r, 0.5),
  ]
  const all = [...apical, ...basal]
  const internodes = [222, 290, 358, 426]
  // Labels sit in the clear space above and below the cell, with short leaders to what they name.
  const top = (bs: Branch[]) => bs.reduce((m, b) => (b.y2 < m.y2 ? b : m))
  const low = (bs: Branch[]) => bs.reduce((m, b) => (b.y2 > m.y2 ? b : m))
  const ap = top(apical),
    ba = top(basal),
    sp = low(apical)
  return (
    <svg viewBox="0 0 680 300">
      <Arrow />
      <g transform="translate(44 34)">
        {all.map((b, i) => (
          <path key={i} d={b.d} className="dg-cell-line" strokeWidth={b.w} />
        ))}
        {spines(all, r, 0, 1.6)}
        <path d="M104 118 C118 104 138 96 158 100 C168 104 172 112 172 118 C172 125 168 133 158 137 C138 141 118 132 104 118 Z" className="dg-cell" />
        <circle cx="146" cy="118" r="11" className="dg-nucleus" />
        <circle cx="149" cy="115" r="3.2" className="dg-nucleolus" />
        {/* Axon hillock tapering into the initial segment */}
        <path d="M170 110 C180 113 188 116 196 117 L196 119 C188 120 180 123 170 126 Z" className="dg-cell" />
        <path d="M196 118 H520" className="dg-cell-line" strokeWidth="2.2" />
        {/* A collateral leaving at a node */}
        <path d="M352 118 C356 136 368 156 392 170 M392 170 L406 172 M392 170 L398 184" className="dg-cell-line" strokeWidth="1.4" />
        <circle cx="407" cy="172" r="3" className="dg-signal" />
        <circle cx="399" cy="185" r="3" className="dg-signal" />
        {internodes.map((x) => (
          <rect key={x} x={x} y="111" width="62" height="14" rx="7" className="dg-myelin" />
        ))}
        {/* Terminal arbor */}
        <path d="M484 118 C500 112 510 96 526 86 M484 118 C502 118 516 120 534 116 M484 118 C500 126 508 142 524 152 M510 98 C516 92 526 92 534 94 M508 140 C514 136 524 138 534 136" className="dg-cell-line" strokeWidth="1.6" />
        {[
          [528, 85],
          [537, 115],
          [526, 153],
          [537, 93],
          [537, 136],
        ].map(([x, y]) => (
          <circle key={x + '-' + y} cx={x} cy={y} r="4.6" className="dg-signal" />
        ))}
        <circle cx="353" cy="118" r="7" className="dg-spike" />
        <path d="M222 214 H470" className="dg-line" markerEnd="url(#dg-arrow)" />
        <T x={346} y={234}>
          Action potential travels this way
        </T>
        <Label x={ap.x2} y={ap.y2} tx={Math.max(40, ap.x2)} ty={-14} a="middle">
          Apical dendrite
        </Label>
        <Label x={ba.x2} y={ba.y2} tx={Math.max(150, ba.x2)} ty={-14} a="middle">
          Basal dendrites
        </Label>
        <Label x={sp.x2} y={sp.y2} tx={Math.max(46, sp.x2)} ty={248} a="middle">
          Dendritic spines
        </Label>
        <Label x={166} y={110} tx={214} ty={14}>
          Cell body (soma) and nucleus
        </Label>
        <Label x={190} y={117} tx={236} ty={52}>
          Axon hillock, initial segment
        </Label>
        <Label x={318} y={111} tx={330} ty={84}>
          Myelin sheath
        </Label>
        <Label x={287} y={121} tx={262} ty={160} a="middle">
          Node of Ranvier
        </Label>
        <Label x={398} y={178} tx={424} ty={196}>
          Axon collateral
        </Label>
        <Label x={528} y={84} tx={540} ty={40} a="middle">
          Presynaptic terminals
        </Label>
      </g>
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
  // Typical mammalian concentrations, mM: inside, outside.
  const ions = [
    ['K⁺', 140, 5, 'dg-text exc'],
    ['Na⁺', 15, 145, 'dg-text signal'],
    ['Cl⁻', 10, 110, 'dg-text inh'],
  ] as const
  const X1 = 330
  return (
    <svg viewBox="0 0 620 290">
      <path d={`M40 ${y(0)} H${X1}`} className="dg-grid" />
      <T x={44} y={y(0) - 6} a="start">
        0 mV
      </T>
      {lines.map(([ion, mv, c, tc]) => (
        <g key={ion}>
          <path d={`M40 ${y(mv)} H${X1}`} className={c} strokeDasharray="5 5" />
          <T x={X1 + 8} y={y(mv) + 4} a="start" c={tc}>
            <Sub ion={ion} /> {mv > 0 ? '+' : '−'}
            {Math.abs(mv)} mV
          </T>
        </g>
      ))}
      <path d={`M40 ${y(-65)} H${X1}`} className="dg-trace" />
      <T x={44} y={y(-65) - 8} a="start" c="dg-text strong">
        Resting potential ≈ −65 mV
      </T>
      {/* The membrane, with the concentrations that set each equilibrium potential. */}
      <rect x="500" y="56" width="14" height="196" rx="4" className="dg-membrane" />
      <T x={452} y={48} c="dg-text strong">
        Inside
      </T>
      <T x={562} y={48} c="dg-text strong">
        Outside
      </T>
      {ions.map(([ion, inside, outside, c], i) => (
        <g key={ion}>
          <T x={452} y={100 + i * 64} c={c}>
            {ion} {inside}
          </T>
          <T x={562} y={100 + i * 64} c={c}>
            {ion} {outside}
          </T>
        </g>
      ))}
      <T x={507} y={276} c="dg-text small">
        Concentrations in mM
      </T>
    </svg>
  )
}

/** One action potential from the Hodgkin–Huxley equations (squid giant axon, 6.3 °C), with its two conductances. */
function hodgkinHuxley() {
  const dt = 0.01
  let V = -65,
    m = 0.0529,
    h = 0.596,
    n = 0.317
  const out: { t: number; v: number; gNa: number; gK: number }[] = []
  for (let i = 0; i <= 1000; i++) {
    const t = i * dt
    const I = t >= 1 && t < 1.5 ? 20 : 0
    const an = Math.abs(V + 55) < 1e-6 ? 0.1 : (0.01 * (V + 55)) / (1 - Math.exp(-(V + 55) / 10)),
      bn = 0.125 * Math.exp(-(V + 65) / 80)
    const am = Math.abs(V + 40) < 1e-6 ? 1 : (0.1 * (V + 40)) / (1 - Math.exp(-(V + 40) / 10)),
      bm = 4 * Math.exp(-(V + 65) / 18)
    const ah = 0.07 * Math.exp(-(V + 65) / 20),
      bh = 1 / (1 + Math.exp(-(V + 35) / 10))
    const gNa = 120 * m ** 3 * h,
      gK = 36 * n ** 4
    if (i % 5 === 0) out.push({ t, v: V, gNa, gK })
    V += dt * (I - gNa * (V - 50) - gK * (V + 77) - 0.3 * (V + 54.387))
    m += dt * (am * (1 - m) - bm * m)
    h += dt * (ah * (1 - h) - bh * h)
    n += dt * (an * (1 - n) - bn * n)
  }
  return out
}
const HH = hodgkinHuxley()

function ActionPotential() {
  const px = (t: number) => 60 + t * 50
  const py = (v: number) => 104 - v * 1.15
  const pg = (g: number) => 300 - g * 1.6
  const line = (f: (p: (typeof HH)[number]) => number, sy: (v: number) => number) => HH.map((p, i) => `${i ? 'L' : 'M'}${px(p.t).toFixed(1)} ${sy(f(p)).toFixed(1)}`).join(' ')
  const peak = HH.reduce((a, b) => (b.v > a.v ? b : a))
  const trough = HH.filter((p) => p.t > peak.t).reduce((a, b) => (b.v < a.v ? b : a))
  return (
    <svg viewBox="0 0 600 340">
      <Arrow />
      {[40, 0, -40, -80].map((v) => (
        <g key={v}>
          <path d={`M60 ${py(v)} H560`} className="dg-grid" />
          <T x={54} y={py(v) + 4} a="end" c="dg-text small">
            {v > 0 ? '+' + v : v === 0 ? '0' : '−' + Math.abs(v)}
          </T>
        </g>
      ))}
      <T x={14} y={py(-20)} a="middle" c="dg-text small">
        mV
      </T>
      <path d={`M60 ${py(-55)} H560`} className="dg-grid" strokeDasharray="4 4" />
      <T x={64} y={py(-55) - 5} a="start" c="dg-text small">
        Threshold ≈ −55 mV
      </T>
      <path d={line((p) => p.v, py)} className="dg-trace" />
      <path d={`M${px(1)} ${py(-92)} V${py(-86)} H${px(1.5)} V${py(-92)}`} className="dg-line" strokeWidth="1.4" />
      <T x={px(1.25)} y={py(-96) + 8} c="dg-text small">
        stimulus
      </T>
      <Label x={px(peak.t)} y={py(peak.v)} tx={px(peak.t) + 30} ty={py(peak.v) - 4}>
        Peak ≈ +{Math.round(peak.v)} mV: near E<tspan baselineShift="sub" fontSize="9">Na</tspan>
      </Label>
      <T x={px(7.4)} y={py(trough.v) + 22}>
        Afterhyperpolarization, toward E<tspan baselineShift="sub" fontSize="9">K</tspan>
      </T>
      {/* Conductances, mS/cm² */}
      <path d={`M60 ${pg(0)} H560`} className="dg-grid" />
      <path d={line((p) => p.gNa, pg)} className="dg-signal-line" />
      <path d={line((p) => p.gK, pg)} className="dg-exc-line" />
      <T x={px(2.95)} y={pg(20)} a="end" c="dg-text signal">
        Na⁺ conductance
      </T>
      <T x={px(6.2)} y={pg(11)} a="start" c="dg-text exc">
        K⁺ conductance
      </T>
      <T x={64} y={pg(36)} a="start" c="dg-text small">
        Conductances, mS/cm²
      </T>
      {[0, 2, 4, 6, 8, 10].map((t) => (
        <T key={t} x={px(t)} y={318} c="dg-text small">
          {t}
        </T>
      ))}
      <T x={px(10)} y={334} a="end" c="dg-text small">
        ms
      </T>
    </svg>
  )
}

function Synapse() {
  const r = rng(5)
  // Vesicles cluster at the active zone; a few sit further back as the reserve pool.
  const vesicles: [number, number][] = []
  while (vesicles.length < 26) {
    const x = 96 + r() * 132,
      y = 58 + r() ** 0.6 * 66
    if (Math.hypot(x - 196, y - 74) < 26) continue
    if (vesicles.every(([a, b]) => Math.hypot(a - x, b - y) > 13)) vesicles.push([x, y])
  }
  const transmitter = Array.from({ length: 16 }, () => [136 + r() * 54, 141 + r() * 13])
  return (
    <svg viewBox="0 0 740 300">
      <Arrow />
      <g transform="translate(150 10)">
      {/* Presynaptic bouton at the end of its axon */}
      <path d="M150 0 L150 24 C104 30 78 66 82 104 C84 124 92 134 104 138 L230 138 C244 134 250 122 250 104 C252 66 222 30 174 24 L174 0 Z" className="dg-cell" />
      <ellipse cx="196" cy="74" rx="24" ry="11" transform="rotate(-18 196 74)" className="dg-mito" />
      <path d="M178 78 C182 70 186 82 190 74 C194 66 198 80 202 72 C206 64 210 76 214 70" className="dg-mito-line" />
      {vesicles.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="5.6" className="dg-vesicle" />
      ))}
      {/* Docked vesicles and one fusing with the membrane, releasing transmitter */}
      {[118, 136, 186].map((x) => (
        <circle key={x} cx={x} cy={131} r="5.6" className="dg-vesicle" />
      ))}
      <path d="M150 138 C150 128 156 124 162 124 C168 124 174 128 174 138" className="dg-vesicle" />
      {[124, 152, 178].map((x) => (
        <path key={x} d={`M${x - 6} 138 L${x} 133 L${x + 6} 138 Z`} className="dg-dense" />
      ))}
      {[104, 208].map((x) => (
        <rect key={x} x={x - 4} y="132" width="8" height="12" rx="2" className="dg-channel" />
      ))}
      {transmitter.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="2" className="dg-signal" />
      ))}
      {/* Postsynaptic dendritic spine (mushroom head, thin neck) on a dendrite */}
      <path d="M92 156 L240 156 C248 176 230 192 196 196 C186 198 180 204 180 214 L180 236 L148 236 L148 214 C148 204 142 198 132 196 C98 192 82 176 92 156 Z" className="dg-cell" />
      <path d="M20 236 H330 V276 H20 Z" className="dg-cell" />
      <rect x="112" y="157" width="104" height="8" rx="3" className="dg-psd" />
      {[124, 144, 164, 184, 204].map((x) => (
        <rect key={x} x={x - 4} y="151" width="8" height="14" rx="2" className="dg-receptor" />
      ))}
      {/* Reuptake transporter on the presynaptic membrane */}
      <rect x="233" y="128" width="9" height="12" rx="2" className="dg-transporter" />
      <path d="M232 152 C246 150 252 140 246 128" className="dg-line" strokeWidth="1.4" markerEnd="url(#dg-arrow)" />
      {/* Step numbers on the structures */}
      {[
        [104, 124, 1],
        [162, 116, 2],
        [206, 150, 3],
        [242, 163, 4],
        [262, 136, 5],
      ].map(([x, y, n]) => (
        <g key={n}>
          <circle cx={x} cy={y} r="7.5" className="dg-step" />
          <T x={x} y={y + 4} c="dg-text step">
            {n}
          </T>
        </g>
      ))}
      <Label x={84} y={70} tx={-12} ty={36} a="end">
        Presynaptic bouton
      </Label>
      <Label x={100} y={100} tx={-12} ty={96} a="end">
        Synaptic vesicles
      </Label>
      <Label x={90} y={147} tx={-12} ty={150} a="end">
        Synaptic cleft
      </Label>
      <Label x={114} y={161} tx={-12} ty={184} a="end">
        Postsynaptic density
      </Label>
      <Label x={132} y={200} tx={-12} ty={222} a="end">
        Dendritic spine
      </Label>
      <T x={175} y={262}>
        Dendrite
      </T>
      <Label x={210} y={66} tx={268} ty={18}>
        Mitochondrion
      </Label>
      </g>
      <T x={444} y={56} a="start" c="dg-text strong">
        Chemical transmission
      </T>
      <T x={444} y={84} a="start">1. A spike opens voltage-gated Ca²⁺ channels</T>
      <T x={444} y={110} a="start">2. Ca²⁺ makes docked vesicles fuse</T>
      <T x={444} y={136} a="start">3. Transmitter crosses the ~20 nm cleft</T>
      <T x={444} y={162} a="start">4. It binds receptors in the postsynaptic</T>
      <T x={460} y={178} a="start">density and opens their channels</T>
      <T x={444} y={204} a="start">5. Transporters take it back up,</T>
      <T x={460} y={220} a="start">ending the signal</T>
    </svg>
  )
}

function StretchReflex() {
  return (
    <svg viewBox="0 0 700 320">
      <Arrow />
      {/* Seated leg: thigh horizontal, lower leg hanging from the knee. */}
      <path d="M20 118 C80 104 200 104 262 116 C286 122 296 140 292 164 L288 196 C286 240 290 280 292 312 L248 312 C250 280 248 236 244 196 L236 178 C190 186 80 188 20 182 Z" className="dg-skin" />
      <path d="M30 148 C90 144 200 144 250 148 C262 150 266 160 258 166 C252 170 246 168 238 164 C190 162 90 162 30 162 Z" className="dg-bone" />
      <path d="M252 170 C262 168 268 176 266 186 L270 312 L254 312 L250 190 C246 180 246 172 252 170 Z" className="dg-bone" />
      <path d="M40 120 C100 108 200 110 250 124 C254 132 250 140 240 142 C190 146 100 146 40 142 Z" className="dg-muscle" />
      <path d="M40 166 C100 164 200 164 236 170 C230 180 210 184 190 184 C130 186 80 184 40 180 Z" className="dg-muscle" />
      <ellipse cx="276" cy="140" rx="9" ry="14" className="dg-bone" />
      <path d="M278 154 C282 168 280 182 272 194" className="dg-tendon" />
      {/* Muscle spindle inside the quadriceps */}
      <path d="M126 128 C138 122 160 122 172 128 C160 134 138 134 126 128 Z" className="dg-spindle" />
      {/* Reflex hammer on the patellar tendon */}
      <path d="M292 182 L338 224" className="dg-hammer" />
      <rect x="278" y="170.5" width="24" height="11" rx="3" transform="rotate(-48 290 176)" className="dg-hammer-head" />
      {/* Lumbar spinal cord in cross-section, dorsal side up */}
      <ellipse cx="510" cy="112" rx="82" ry="60" className="dg-white" />
      <path d="M510 80 C500 70 484 58 470 58 C460 60 466 76 476 86 C482 94 484 100 478 108 C470 118 460 130 462 146 C466 158 484 156 494 144 C502 136 506 128 510 128 C514 128 518 136 526 144 C536 156 554 158 558 146 C560 130 550 118 542 108 C536 100 538 94 544 86 C554 76 560 60 550 58 C536 58 520 70 510 80 Z" className="dg-gray" />
      <circle cx="510" cy="104" r="3" className="dg-canal" />
      {/* Dorsal root ganglion and roots */}
      <ellipse cx="396" cy="60" rx="20" ry="13" className="dg-ganglion" />
      <path d="M414 58 C434 54 452 54 470 60" className="dg-root" />
      <path d="M476 140 C450 156 420 166 396 176" className="dg-root" />
      {/* Ia afferent: spindle → DRG → dorsal horn → motor neurons */}
      <path d="M172 128 C220 120 300 90 380 64" className="dg-exc-line" />
      <circle cx="396" cy="60" r="5" className="dg-exc" />
      <path d="M402 58 C440 52 468 58 476 72 C484 88 486 112 484 128" className="dg-exc-line" markerEnd="url(#dg-arrow)" />
      <path d="M478 92 C492 96 500 102 504 112" className="dg-exc-line" />
      {/* Motor neurons in the ventral horn */}
      <circle cx="480" cy="136" r="7" className="dg-motor" />
      <circle cx="540" cy="140" r="7" className="dg-motor" />
      <circle cx="508" cy="118" r="5" className="dg-inh" />
      <path d="M512 122 C522 130 528 134 532 138" className="dg-inh-line" markerEnd="url(#dg-bar)" />
      {/* Motor axons out through the ventral root to the two muscles */}
      <path d="M474 142 C420 172 330 150 226 132" className="dg-motor-line" markerEnd="url(#dg-arrow)" />
      <path d="M538 148 C520 196 400 214 224 178" className="dg-motor-line" markerEnd="url(#dg-arrow)" strokeDasharray="6 4" />
      <Label x={150} y={122} tx={86} ty={84}>
        Muscle spindle
      </Label>
      <T x={120} y={112} c="dg-text strong">
        Quadriceps (extensor)
      </T>
      <T x={120} y={206} c="dg-text strong">
        Hamstrings (flexor)
      </T>
      <Label x={60} y={155} tx={30} ty={232}>
        Femur
      </Label>
      <Label x={276} y={186} tx={330} ty={236}>
        Patellar tendon tapped
      </Label>
      <Label x={396} y={48} tx={360} ty={24}>
        Dorsal root ganglion
      </Label>
      <T x={300} y={84} c="dg-text exc">
        Ia afferent
      </T>
      <T x={510} y={40} c="dg-text strong">
        Spinal cord (L2–L4)
      </T>
      <Label x={510} y={117} tx={606} ty={96} a="start" c="dg-text inh">
        Inhibitory
      </Label>
      <T x={606} y={111} a="start" c="dg-text inh halo">
        interneuron
      </T>
      <Label x={544} y={144} tx={606} ty={168} a="start">
        α motor
      </Label>
      <T x={606} y={191} a="start" c="dg-text halo">
        neurons
      </T>
      <T x={530} y={280} c="dg-text">
        Quadriceps contracts (solid line);
      </T>
      <T x={530} y={298} c="dg-text">
        hamstrings are held off (dashed)
      </T>
    </svg>
  )
}

function FiberClasses() {
  // Fibre diameter, axon diameter (µm), myelinated, speed range (m/s), what they carry.
  const rows = [
    ['Aα', 16, 11, true, 80, 120, '13–20 µm', 'Muscle spindle, tendon organ', 'dg-exc'],
    ['Aβ', 9, 6, true, 35, 75, '6–12 µm', 'Touch, vibration', 'dg-exc'],
    ['Aδ', 3, 2, true, 5, 30, '1–5 µm', 'Sharp pain, cold', 'dg-signal'],
    ['C', 1, 1, false, 0.5, 2, '0.2–1.5 µm', 'Burning pain, warmth, itch', 'dg-inh'],
  ] as const
  const um = 3 // px per µm, for the cross-sections
  const sx = (v: number) => 230 + v * 2
  return (
    <svg viewBox="0 0 720 300">
      <T x={14} y={20} a="start" c="dg-text strong">
        Cross-section, to scale
      </T>
      <T x={230} y={20} a="start" c="dg-text strong">
        Conduction velocity, m/s
      </T>
      {rows.map(([name, fiber, axon, myelin, lo, hi, dia, what, c], i) => {
        const y = 62 + i * 60
        return (
          <g key={name}>
            {myelin ? (
              <>
                <circle cx="50" cy={y} r={(fiber * um) / 2} className="dg-myelin" />
                <circle cx="50" cy={y} r={(axon * um) / 2} className="dg-axon" />
              </>
            ) : (
              // C fibres run unmyelinated, several to one Schwann cell (a Remak bundle).
              <>
                <ellipse cx="50" cy={y} rx="15" ry="10" className="dg-schwann" />
                {[
                  [-8, -3],
                  [-1, 3],
                  [6, -3],
                  [9, 4],
                  [-6, 5],
                ].map(([dx, dy]) => (
                  <circle key={dx + '-' + dy} cx={50 + dx} cy={y + dy} r={(fiber * um) / 2} className="dg-axon" />
                ))}
              </>
            )}
            <T x={100} y={y - 2} a="start" c="dg-text strong">
              {name}
            </T>
            <T x={100} y={y + 14} a="start" c="dg-text small">
              {dia}
            </T>
            <rect x={sx(lo)} y={y - 8} width={Math.max(4, sx(hi) - sx(lo))} height="16" rx="4" className={c} />
            <T x={sx(hi) + 8} y={y + 4} a="start">
              {lo}–{hi} · {what}
            </T>
          </g>
        )
      })}
      <path d={`M${sx(0)} 284 H${sx(120)}`} className="dg-line" strokeWidth="1.2" />
      {[0, 40, 80, 120].map((v) => (
        <g key={v}>
          <path d={`M${sx(v)} 280 V288`} className="dg-line" strokeWidth="1.2" />
          <T x={sx(v)} y={298} c="dg-text small">
            {v}
          </T>
        </g>
      ))}
      <T x={50} y={298} c="dg-text small">
        myelin · axon
      </T>
    </svg>
  )
}

function SizePrinciple() {
  const units = [
    { name: 'S', soma: 7, axon: 1.2, fibers: 3, fw: 5, kind: 'Slow, fatigue-resistant', start: 0.8, rate: 2.2, c: 'dg-exc', fc: 'dg-muscle-slow' },
    { name: 'FR', soma: 11, axon: 2, fibers: 5, fw: 7, kind: 'Fast, fatigue-resistant', start: 2.2, rate: 2.8, c: 'dg-signal', fc: 'dg-muscle' },
    { name: 'FF', soma: 16, axon: 3, fibers: 7, fw: 9, kind: 'Fast, fatigable', start: 3.6, rate: 3.6, c: 'dg-inh', fc: 'dg-muscle-fast' },
  ]
  const tx = (t: number) => 420 + t * 34
  return (
    <svg viewBox="0 0 600 270">
      <Arrow />
      <T x={50} y={16} c="dg-text strong">
        Motor neurons
      </T>
      <T x={214} y={16} c="dg-text strong">
        Their muscle fibres
      </T>
      {units.map((u, i) => {
        const y = [44, 112, 212][i]
        return (
          <g key={u.name}>
            <circle cx="46" cy={y} r={u.soma} className={u.c} />
            <path d={`M${46 + u.soma} ${y} H140`} className="dg-cell-line" strokeWidth={u.axon} />
            {Array.from({ length: u.fibers }, (_, k) => {
              const fy = y - ((u.fibers - 1) * (u.fw + 2)) / 2 + k * (u.fw + 2)
              return (
                <g key={k}>
                  <path d={`M140 ${y} C150 ${y} 156 ${fy} 170 ${fy}`} className="dg-cell-line" strokeWidth="0.9" />
                  <rect x="168" y={fy - u.fw / 2} width="90" height={u.fw} rx={u.fw / 2} className={u.fc} />
                  <circle cx="172" cy={fy} r="1.8" className="dg-signal" />
                </g>
              )
            })}
            <T x={46} y={y + u.soma + 14} c="dg-text small">
              {u.name}
            </T>
            <T x={266} y={y + 4} a="start" c="dg-text small">
              {u.kind}
            </T>
          </g>
        )
      })}
      {/* Recruitment as force rises: each unit starts firing at its threshold, then fires faster. */}
      <T x={505} y={16} c="dg-text strong">
        Recruitment as force rises
      </T>
      <path d={`M${tx(0)} 118 L${tx(5)} 34`} className="dg-trace" />
      <T x={tx(0.2)} y={50} a="start" c="dg-text small">
        force
      </T>
      {units.map((u, i) => {
        const y = 150 + i * 30
        const spikes: number[] = []
        for (let t = u.start; t < 5; ) {
          spikes.push(t)
          t += 1 / (u.rate + (t - u.start) * 1.4)
        }
        return (
          <g key={u.name}>
            <T x={tx(0) - 8} y={y + 4} a="end" c="dg-text small">
              {u.name}
            </T>
            <path d={`M${tx(0)} ${y} H${tx(5)}`} className="dg-grid" />
            {spikes.map((t) => (
              <path key={t} d={`M${tx(t)} ${y - 9} V${y + 9}`} className={u.c === 'dg-exc' ? 'dg-exc-line' : u.c === 'dg-signal' ? 'dg-signal-line' : 'dg-inh-line'} strokeWidth="1.4" />
            ))}
          </g>
        )
      })}
      <path d={`M${tx(0)} 246 H${tx(5)}`} className="dg-line" markerEnd="url(#dg-arrow)" />
      <T x={tx(2.5)} y={264}>
        Time, force demand rising
      </T>
    </svg>
  )
}

function Cerebellum() {
  const r = rng(23)
  // Purkinje dendrites fan out in one plane through the molecular layer.
  const tree = [...grow(300, 150, -Math.PI / 2, 30, 4.2, 5, r, 0.42), ...grow(296, 146, -Math.PI / 2 - 0.5, 22, 3, 4, r, 0.45), ...grow(304, 146, -Math.PI / 2 + 0.5, 22, 3, 4, r, 0.45)].filter(
    (b) => b.y2 > 24,
  )
  const granules = Array.from({ length: 90 }, () => [30 + r() * 540, 168 + r() * 50])
  // The climbing fibre follows the main dendrites closely, wrapping them.
  const main = tree.filter((b) => b.w > 1.6)
  return (
    <svg viewBox="0 0 690 310">
      <Arrow />
      <rect x="20" y="20" width="560" height="134" className="dg-layer-mol" />
      <rect x="20" y="154" width="560" height="10" className="dg-layer-pk" />
      <rect x="20" y="164" width="560" height="62" className="dg-layer-gran" />
      <rect x="20" y="226" width="560" height="70" className="dg-white" />
      {granules.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="2.6" className="dg-granule" />
      ))}
      {/* Parallel fibres: granule cell axons, T-branching in the molecular layer */}
      {[48, 70, 92, 114].map((y) => (
        <path key={y} d={`M24 ${y} H576`} className="dg-exc-line faint" />
      ))}
      <path d="M140 196 V70 M24 70 H576" className="dg-exc-line" />
      <circle cx="140" cy="196" r="4.5" className="dg-exc" />
      {/* Mossy fibre and its rosette */}
      <path d="M60 296 C70 260 100 230 128 206" className="dg-exc-line" />
      <circle cx="132" cy="203" r="7" className="dg-rosette" />
      {tree.map((b, i) => (
        <path key={i} d={b.d} className="dg-purkinje" strokeWidth={b.w} />
      ))}
      <circle cx="300" cy="156" r="10" className="dg-inh" />
      {/* Climbing fibre from the inferior olive, entwining the main dendrites */}
      <path d="M470 296 C450 250 330 210 306 168" className="dg-signal-line" />
      {main.map((b, i) => (
        <path key={i} d={b.d} className="dg-signal-line" strokeWidth="1.2" strokeDasharray="3 3" transform="translate(2 1)" />
      ))}
      {/* Purkinje axon to a deep nucleus */}
      <path d="M300 166 V262" className="dg-inh-line" markerEnd="url(#dg-bar)" />
      <ellipse cx="300" cy="280" rx="84" ry="15" className="dg-fill" />
      <T x={300} y={284}>
        Deep nucleus → output
      </T>
      {[
        ['Molecular layer', 82],
        ['Purkinje layer', 158],
        ['Granular layer', 194],
        ['White matter', 262],
      ].map(([t, y]) => (
        <T key={t} x={590} y={+y + 4} a="start" c="dg-text small">
          {t}
        </T>
      ))}
      <Label x={420} y={70} tx={440} ty={40} c="dg-text exc">
        Parallel fibres (granule cell axons)
      </Label>
      <Label x={144} y={199} tx={172} ty={244} c="dg-text exc">
        Granule cell
      </Label>
      <Label x={71} y={270} tx={88} ty={270} c="dg-text exc">
        Mossy fibre
      </Label>
      <Label x={309} y={152} tx={372} ty={140} c="dg-text inh">
        Purkinje cell
      </Label>
      <Label x={439} y={262} tx={466} ty={244} c="dg-text signal">
        Climbing fibre
      </Label>
      <T x={466} y={259} a="start" c="dg-text small halo">
        from the inferior olive
      </T>
    </svg>
  )
}

/** Points along a closed Catmull–Rom curve through the anchors. */
function spline(anchors: [number, number][], per = 14): [number, number][] {
  const out: [number, number][] = []
  const n = anchors.length
  for (let i = 0; i < n; i++) {
    const p0 = anchors[(i - 1 + n) % n],
      p1 = anchors[i],
      p2 = anchors[(i + 1) % n],
      p3 = anchors[(i + 2) % n]
    for (let k = 0; k < per; k++) {
      const t = k / per,
        t2 = t * t,
        t3 = t2 * t
      const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3)
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])])
    }
  }
  return out
}
const toPath = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ') + ' Z'

function BasalGangliaAnatomy() {
  // One hemisphere in coronal section through the subthalamic nucleus; the midline is on the right.
  const MID = 380
  const outline: [number, number][] = [
    [MID, 22], [300, 14], [220, 18], [150, 36], [96, 72], [62, 120], [52, 166], [58, 208], [82, 248], [126, 272], [186, 274], [230, 262], [256, 240], [282, 238], [306, 252], [326, 274], [MID - 30, 292], [MID, 292],
  ]
  const base = spline(outline, 16)
  // Cortex folds into gyri and sulci on the free surface; the cut midline face stays flat.
  let dist = 0
  const pial = base.map(([x, y], i) => {
    const [px, py] = base[(i - 1 + base.length) % base.length]
    dist += Math.hypot(x - px, y - py)
    if (x > MID - 8) return [x, y] as [number, number]
    const [nx0, ny0] = base[(i + 1) % base.length]
    const tx = nx0 - px,
      ty = ny0 - py,
      l = Math.hypot(tx, ty) || 1
    const bump = 5 * Math.cos(dist / 7.5)
    return [x - (ty / l) * bump, y + (tx / l) * bump] as [number, number]
  })
  // White matter sits a cortical thickness inside the surface.
  const cx = 230,
    cy = 160
  const white = base.map(([x, y]) => (x > MID - 8 ? ([x - 2, y] as [number, number]) : ([cx + (x - cx) * 0.9, cy + (y - cy) * 0.9] as [number, number])))
  return (
    <svg viewBox="0 0 640 300">
      <path d={toPath(pial)} className="dg-cortex" />
      <path d={toPath(white)} className="dg-white" />
      {/* Lateral (Sylvian) fissure separating the temporal lobe, with the insula at its depth */}
      <path d="M52 192 C90 186 130 186 168 190" className="dg-fissure" />
      <path d="M168 150 C162 166 162 190 170 208" className="dg-insula" />
      {/* Internal capsule: fibres passing between the lentiform nucleus and the caudate and thalamus, on into the cerebral peduncle under the nigra */}
      {[0, 7, 14, 21].map((o) => (
        <path key={o} d={`M${250 + o} 92 C${262 + o} 130 ${262 + o} 170 ${280 + o} 214 C${290 + o} 236 ${300 + o} 256 ${312 + o} 272`} className="dg-capsule" />
      ))}
      {/* Third ventricle between the two thalami, on the midline */}
      <path d={`M${MID} 120 C${MID - 6} 140 ${MID - 6} 164 ${MID} 182 Z`} className="dg-ventricle" />
      <path d="M346 78 C334 80 326 92 326 106 C328 116 338 118 346 112 Z" className="dg-ventricle" />
      <path d="M336 72 C318 74 306 86 306 100 C308 110 318 114 326 108 C326 92 330 80 336 72 Z" className="dg-nucleus-bg" />
      <path d="M200 112 C186 124 184 156 194 184 C204 190 214 188 220 180 C222 154 218 126 200 112 Z" className="dg-nucleus-bg" />
      <path d="M224 128 C220 144 220 164 226 180 C234 180 240 174 242 164 C242 150 236 136 224 128 Z" className="dg-gpe" />
      <path d="M244 144 C242 154 242 166 246 176 C252 174 256 166 256 158 C254 150 250 146 244 144 Z" className="dg-gpi" />
      <path d="M380 116 C350 112 314 124 300 146 C296 164 310 178 340 180 C360 182 376 176 380 168 Z" className="dg-nucleus-bg" />
      <path d="M304 194 C312 186 330 184 344 188 C340 196 326 200 304 194 Z" className="dg-stn" />
      <path d="M310 210 C324 202 346 200 366 206 C362 216 340 220 310 210 Z" className="dg-sn" />
      <Label x={316} y={90} tx={300} ty={50} a="end">
        Caudate
      </Label>
      <Label x={338} y={98} tx={420} ty={70}>
        Lateral ventricle
      </Label>
      <Label x={198} y={150} tx={150} ty={112} a="end">
        Putamen
      </Label>
      <Label x={232} y={160} tx={204} ty={236} a="end">
        GPe
      </Label>
      <Label x={249} y={164} tx={250} ty={226} a="start">
        GPi
      </Label>
      <Label x={268} y={130} tx={262} ty={84} a="end">
        Internal capsule
      </Label>
      <Label x={340} y={150} tx={420} ty={140}>
        Thalamus
      </Label>
      <Label x={324} y={192} tx={420} ty={192}>
        Subthalamic nucleus (STN)
      </Label>
      <Label x={340} y={210} tx={420} ty={228}>
        Substantia nigra
      </Label>
      <Label x={92} y={232} tx={60} ty={278} a="middle">
        Temporal lobe
      </Label>
      <T x={384} y={18} a="start" c="dg-text small">
        midline
      </T>
      <path d={`M${MID} 22 V292`} className="dg-grid" strokeDasharray="3 4" />
    </svg>
  )
}

function BasalGangliaCircuit() {
  const box = (x: number, y: number, label: string, c = 'dg-fill') => (
    <g>
      <rect x={x - 56} y={y - 16} width="112" height="32" rx="9" className={c} />
      <T x={x} y={y + 4} c="dg-text strong">
        {label}
      </T>
    </g>
  )
  return (
    <svg viewBox="0 0 640 270">
      <Arrow id="c" />
      {box(280, 24, 'Cortex')}
      {box(170, 92, 'Striatum D1')}
      {box(390, 92, 'Striatum D2')}
      {box(280, 148, 'SNc dopamine', 'dg-soft')}
      {box(470, 156, 'GPe')}
      {box(470, 228, 'STN')}
      {box(220, 208, 'GPi / SNr')}
      {box(70, 246, 'Thalamus')}
      <path d="M252 40 L196 74" className="dg-exc-line" markerEnd="url(#dg-arrowc)" />
      <path d="M308 40 L364 74" className="dg-exc-line" markerEnd="url(#dg-arrowc)" />
      <path d="M336 22 C470 14 590 60 560 180 C552 206 540 220 528 226" className="dg-exc-line" markerEnd="url(#dg-arrowc)" strokeDasharray="5 4" />
      <T x={556} y={118} a="end" c="dg-text small halo">
        hyperdirect
      </T>
      <path d="M240 134 L196 110" className="dg-signal-line" markerEnd="url(#dg-arrowc)" />
      <path d="M320 134 L364 110" className="dg-signal-line" markerEnd="url(#dg-barc)" />
      <path d="M160 108 L200 190" className="dg-inh-line" markerEnd="url(#dg-barc)" />
      <T x={204} y={176} a="start">
        direct
      </T>
      <path d="M410 108 L448 138" className="dg-inh-line" markerEnd="url(#dg-barc)" />
      <path d="M470 172 V210" className="dg-inh-line" markerEnd="url(#dg-barc)" />
      <path d="M414 228 L278 214" className="dg-exc-line" markerEnd="url(#dg-arrowc)" />
      <T x={350} y={240}>indirect</T>
      <path d="M180 220 L116 240" className="dg-inh-line" markerEnd="url(#dg-barc)" />
      <path d="M40 230 C14 160 100 40 222 26" className="dg-exc-line" markerEnd="url(#dg-arrowc)" />
      <T x={54} y={150} a="start">
        Back to cortex
      </T>
      <T x={630} y={250} a="end" c="dg-text exc">
        → excites
      </T>
      <T x={630} y={266} a="end" c="dg-text inh">
        ⊣ inhibits
      </T>
    </svg>
  )
}

function BasalGanglia() {
  return (
    <>
      <BasalGangliaAnatomy />
      <BasalGangliaCircuit />
    </>
  )
}

function Decision() {
  const px = (t: number) => 60 + t * 380
  const path = (seed: number, drift: number) => {
    let v = 0
    const r = rng(seed)
    const pts: string[] = [`M${px(0)} 120`]
    for (let i = 1; i <= 200; i++) {
      // Gaussian-ish noise from a sum of uniforms: a smoother, more realistic walk.
      const noise = r() + r() + r() - 1.5
      v += drift + noise * 5
      if (Math.abs(v) >= 70) {
        v = Math.sign(v) * 70
        pts.push(`L${px(i / 200).toFixed(1)} ${(120 - v).toFixed(1)}`)
        break
      }
      pts.push(`L${px(i / 200).toFixed(1)} ${(120 - v).toFixed(1)}`)
    }
    return pts.join(' ')
  }
  // Reaction times from a drift-diffusion process are right-skewed: a fast mode and a long tail.
  const rt = [2, 9, 18, 22, 19, 14, 10, 7, 5, 3.5, 2.5, 1.6, 1]
  return (
    <svg viewBox="0 0 600 240">
      <path d={`M60 50 H${px(1)}`} className="dg-exc-line" />
      <path d={`M60 190 H${px(1)}`} className="dg-inh-line" />
      <path d={`M60 120 H${px(1)}`} className="dg-grid" strokeDasharray="4 4" />
      <T x={px(1)} y={44} a="end" c="dg-text exc">
        Bound: choose right
      </T>
      <T x={px(1)} y={208} a="end" c="dg-text inh">
        Bound: choose left
      </T>
      <path d={path(7, 0.9)} className="dg-trace" />
      <path d={path(42, 0.6)} className="dg-trace faint" />
      <path d={path(19, -0.25)} className="dg-trace faint" />
      <T x={54} y={124} a="end">
        Start
      </T>
      <T x={250} y={232}>
        Time → evidence accumulates until a bound is reached
      </T>
      {/* Reaction-time distribution for right choices */}
      {rt.map((h, i) => (
        <rect key={i} x={460 + i * 9} y={50 - h * 1.6} width="8" height={h * 1.6} className="dg-exc" opacity="0.75" />
      ))}
      <path d="M460 50 H580" className="dg-grid" />
      <T x={520} y={66} c="dg-text small">
        Reaction times: skewed
      </T>
      <T x={520} y={80} c="dg-text small">
        with a long tail
      </T>
    </svg>
  )
}

const DIAGRAMS: Record<DiagramId, { draw: () => ReactNode; caption: string }> = {
  neuron: {
    draw: Neuron,
    caption: 'A cortical pyramidal neuron, laid on its side. Spiny dendrites collect input, the spike starts at the axon initial segment and jumps between nodes of Ranvier along the myelinated axon to its terminals and collaterals.',
  },
  'resting-potential': { draw: RestingPotential, caption: 'Equilibrium potentials for a typical mammalian neuron, set by the ion concentrations on either side of the membrane, and where rest sits among them.' },
  'action-potential': {
    draw: ActionPotential,
    caption: 'An action potential computed from the Hodgkin–Huxley equations (squid giant axon, 6.3 °C), with the sodium and potassium conductances that shape it. Mammalian spikes have the same shape but last about 1 ms.',
  },
  synapse: { draw: Synapse, caption: 'A chemical synapse onto a dendritic spine, with the five steps of transmission marked on the structures that carry them out. The cleft is drawn wider than its true ~20 nm.' },
  'stretch-reflex': {
    draw: StretchReflex,
    caption: 'The knee-jerk: tapping the patellar tendon stretches the quadriceps spindles; Ia afferents excite the quadriceps motor neurons directly and, through an inhibitory interneuron, hold off the hamstrings.',
  },
  'fiber-classes': { draw: FiberClasses, caption: 'Somatosensory fibre classes. Cross-sections are to scale; C fibres are unmyelinated and share a Schwann cell. Velocity ranges are typical values, bars to scale.' },
  'size-principle': { draw: SizePrinciple, caption: 'Henneman’s size principle: small motor neurons drive few, slow fibres and are recruited first; larger units join as force rises, and every active unit fires faster.' },
  cerebellum: {
    draw: Cerebellum,
    caption: 'A cerebellar folium in cross-section. Mossy fibres reach Purkinje cells through granule cells and their parallel fibres; each Purkinje cell also gets one climbing fibre, which wraps its dendrites, and inhibits a deep nucleus.',
  },
  'basal-ganglia': {
    draw: BasalGanglia,
    caption: 'Top: where the basal ganglia sit, in a coronal section through the subthalamic nucleus. Bottom: the direct, indirect and hyperdirect pathways. Dopamine from the SNc excites D1 and inhibits D2 striatal neurons.',
  },
  decision: { draw: Decision, caption: 'Bounded evidence accumulation: noisy evidence is summed until it reaches a bound. A higher bound means slower but more accurate choices, and reaction times come out right-skewed, as measured.' },
}

export function Diagram({ id }: { id: DiagramId }) {
  const { draw: Draw, caption } = DIAGRAMS[id]
  return (
    <figure className="diagram" aria-label={caption}>
      {/* On a phone the drawing keeps a readable size and scrolls sideways, rather than shrinking its labels. */}
      <div className="diagram-scroll" tabIndex={0} role="region" aria-label="Diagram">
        <Draw />
      </div>
      <p className="diagram-hint">Swipe sideways to see the whole diagram.</p>
      <figcaption>{caption}</figcaption>
    </figure>
  )
}

export const diagramIds = Object.keys(DIAGRAMS) as DiagramId[]
