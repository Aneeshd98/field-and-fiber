/**
 * Diagrams for the lessons, drawn for this course. Shapes follow real anatomy and recordings as
 * closely as a line drawing allows, and numbers are typical published values: the action potential
 * is computed from the Hodgkin–Huxley model, and the equilibrium potentials from the Nernst equation.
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

const Sub = ({ ion }: { ion: string }) => (
  <>
    E
    <tspan baselineShift="sub" fontSize="10">
      {ion}
    </tspan>
  </>
)

const Defs = () => (
  <defs>
    <marker id="dg-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0 L10 5 L0 10 z" className="dg-arrowhead" />
    </marker>
    <marker id="dg-arrow-exc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0 L10 5 L0 10 z" className="dg-exc" />
    </marker>
    <marker id="dg-arrow-sig" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0 L10 5 L0 10 z" className="dg-signal" />
    </marker>
    <marker id="dg-bar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="8" markerHeight="8" orient="auto">
      <path d="M5 0 V10" className="dg-inh" strokeWidth="2.4" />
    </marker>
  </defs>
)

/** A tapered branch: a filled outline that narrows from w0 at (x0,y0) to w1 at (x1,y1). */
function branch(x0: number, y0: number, x1: number, y1: number, w0: number, w1: number) {
  const dx = x1 - x0,
    dy = y1 - y0,
    len = Math.hypot(dx, dy) || 1
  const nx = -dy / len,
    ny = dx / len
  const p = (x: number, y: number, w: number, s: number) => `${(x + (s * nx * w) / 2).toFixed(1)} ${(y + (s * ny * w) / 2).toFixed(1)}`
  return `M${p(x0, y0, w0, 1)} L${p(x1, y1, w1, 1)} L${p(x1, y1, w1, -1)} L${p(x0, y0, w0, -1)} Z`
}

function Neuron() {
  // A spinal motor neuron: tapering, branching dendrites; an axon hillock; myelinated axon; terminal boutons.
  const dendrites: [number, number, number, number, number, number][] = [
    [96, 92, 52, 58, 7, 3.5], [52, 58, 24, 44, 3.5, 1.4], [52, 58, 40, 26, 3.5, 1.4], [40, 26, 46, 10, 1.4, 0.8],
    [94, 108, 44, 118, 7, 3.5], [44, 118, 16, 104, 3.5, 1.2], [44, 118, 22, 140, 3.5, 1.2],
    [104, 120, 76, 160, 6, 3], [76, 160, 52, 178, 3, 1.2], [76, 160, 86, 188, 3, 1.2],
    [110, 82, 102, 40, 6, 3], [102, 40, 84, 18, 3, 1.2], [102, 40, 120, 14, 3, 1.2],
  ]
  return (
    <svg viewBox="0 0 560 210">
      <Defs />
      {dendrites.map((d) => (
        <path key={d.join()} d={branch(...d)} className="dg-cell" />
      ))}
      <path d="M86 100 C 86 72, 130 70, 136 96 C 140 120, 120 130, 104 126 C 92 124, 86 114, 86 100 Z" className="dg-cell" />
      <circle cx="110" cy="100" r="9" className="dg-nucleus" />
      <path d="M134 92 L152 98 L152 102 L134 108 Z" className="dg-cell" />
      <path d="M152 99 H170" className="dg-axon" />
      {[170, 232, 294, 356].map((x) => (
        <rect key={x} x={x + 2} y="91" width="56" height="18" rx="9" className="dg-myelin" />
      ))}
      <path d="M414 100 H440" className="dg-axon" />
      <path d="M440 100 C 456 100, 462 76, 484 70 M440 100 H490 M440 100 C 456 100, 462 124, 484 132" className="dg-axon thin" />
      {[
        [488, 69],
        [494, 100],
        [488, 133],
      ].map(([x, y]) => (
        <ellipse key={x + '-' + y} cx={x} cy={y} rx="7" ry="6" className="dg-bouton" />
      ))}
      <path d="M172 160 H410" className="dg-line" markerEnd="url(#dg-arrow)" />
      <T x={40} y={204}>
        Dendrites
      </T>
      <T x={150} y={64}>
        Cell body
      </T>
      <T x={150} y={130} a="start">
        Axon hillock,
      </T>
      <T x={150} y={146} a="start">
        initial segment
      </T>
      <T x={260} y={84}>
        Myelin (internodes)
      </T>
      <T x={326} y={132}>
        Nodes of Ranvier
      </T>
      <T x={292} y={180}>
        Action potential travels this way, up to about 100 m/s
      </T>
      <T x={492} y={160}>
        Synaptic boutons
      </T>
    </svg>
  )
}

/** Typical mammalian concentrations (mM) and the Nernst potentials at 37 °C they give. */
const IONS = [
  { ion: 'K', label: 'K⁺', inside: 140, outside: 5, z: 1, line: 'dg-exc-line', text: 'dg-text exc' },
  { ion: 'Na', label: 'Na⁺', inside: 15, outside: 145, z: 1, line: 'dg-signal-line', text: 'dg-text signal' },
  { ion: 'Cl', label: 'Cl⁻', inside: 7, outside: 110, z: -1, line: 'dg-inh-line', text: 'dg-text inh' },
]
const nernst = (out: number, inn: number, z: number) => (61.5 / z) * Math.log10(out / inn)

function RestingPotential() {
  const y = (mv: number) => 26 + (70 - mv) * 1.35
  return (
    <svg viewBox="0 0 600 260">
      <T x={20} y={22} a="start" c="dg-text strong">
        Ion
      </T>
      <T x={92} y={22} c="dg-text strong">
        Inside
      </T>
      <T x={160} y={22} c="dg-text strong">
        Outside
      </T>
      {IONS.map((i, k) => (
        <g key={i.ion}>
          <T x={20} y={52 + k * 30} a="start" c={i.text}>
            {i.label}
          </T>
          <T x={92} y={52 + k * 30}>
            {i.inside} mM
          </T>
          <T x={160} y={52 + k * 30}>
            {i.outside} mM
          </T>
        </g>
      ))}
      <T x={20} y={150} a="start">
        Typical mammalian neuron, 37 °C.
      </T>
      <T x={20} y={168} a="start">
        E = (61.5 / z) · log₁₀([out] / [in]) mV
      </T>
      <path d={`M220 ${y(0)} H440`} className="dg-grid" />
      <T x={446} y={y(0) + 4} a="start">
        0 mV
      </T>
      {IONS.map((i) => {
        const e = nernst(i.outside, i.inside, i.z)
        return (
          <g key={i.ion}>
            <path d={`M220 ${y(e)} H440`} className={i.line} strokeDasharray="5 5" />
            <T x={446} y={y(e) + 4 + (i.ion === 'K' ? 8 : i.ion === 'Cl' ? -4 : 0)} a="start" c={i.text}>
              <Sub ion={i.ion} /> {e > 0 ? '+' : '−'}
              {Math.abs(Math.round(e))} mV
            </T>
          </g>
        )
      })}
      <path d={`M220 ${y(-65)} H440`} className="dg-trace" />
      <T x={224} y={y(-65) - 8} a="start" c="dg-text strong">
        Resting potential ≈ −65 mV
      </T>
    </svg>
  )
}

/** Hodgkin–Huxley squid axon (6.3 °C), resting at −65 mV, given a 1 ms, 10 µA/cm² pulse. */
function hodgkinHuxley() {
  let V = -65,
    m = 0.0529,
    h = 0.5961,
    n = 0.3177
  const dt = 0.01
  const out: { t: number; v: number; gNa: number; gK: number }[] = []
  for (let i = 0; i < 1200; i++) {
    const t = i * dt
    const I = t >= 1 && t < 2 ? 10 : 0
    const am = (0.1 * (V + 40)) / (1 - Math.exp(-(V + 40) / 10)),
      bm = 4 * Math.exp(-(V + 65) / 18)
    const ah = 0.07 * Math.exp(-(V + 65) / 20),
      bh = 1 / (1 + Math.exp(-(V + 35) / 10))
    const an = (0.01 * (V + 55)) / (1 - Math.exp(-(V + 55) / 10)),
      bn = 0.125 * Math.exp(-(V + 65) / 80)
    const gNa = 120 * m ** 3 * h,
      gK = 36 * n ** 4
    if (i % 5 === 0) out.push({ t, v: V, gNa, gK })
    m += dt * (am * (1 - m) - bm * m)
    h += dt * (ah * (1 - h) - bh * h)
    n += dt * (an * (1 - n) - bn * n)
    V += dt * (I - gNa * (V - 50) - gK * (V + 77) - 0.3 * (V + 54.387))
  }
  return out
}
const HH = hodgkinHuxley()

function ActionPotential() {
  const px = (t: number) => 70 + t * 38
  const py = (v: number) => 30 + (45 - v) * 1.3
  const pg = (g: number) => 310 - g * 2.4
  const line = (f: (s: (typeof HH)[number]) => number, y: (x: number) => number) => HH.map((s, i) => `${i ? 'L' : 'M'}${px(s.t).toFixed(1)} ${y(f(s)).toFixed(1)}`).join(' ')
  return (
    <svg viewBox="0 0 560 352">
      <path d={`M70 ${py(40)} V${py(-80)} H${px(12)}`} className="dg-line" />
      {[40, 0, -40, -80].map((v) => (
        <g key={v}>
          <path d={`M64 ${py(v)} H70`} className="dg-line" />
          <T x={60} y={py(v) + 4} a="end">
            {v}
          </T>
        </g>
      ))}
      <T x={18} y={py(-20)} a="start">
        mV
      </T>
      <path d={`M70 ${py(-55)} H${px(12)}`} className="dg-grid" strokeDasharray="4 4" />
      <T x={px(12)} y={py(-55) - 5} a="end">
        Threshold ≈ −55 mV
      </T>
      <path d={`M70 ${py(0)} H${px(12)}`} className="dg-grid" />
      <path d={`M${px(1)} ${py(-80) + 6} H${px(2)}`} className="dg-signal-line" />
      <T x={px(1.5)} y={py(-80) + 20}>
        Stimulus
      </T>
      <path d={line((s) => s.v, py)} className="dg-trace" />
      <T x={px(3.6)} y={py(40) - 6} a="start" c="dg-text strong">
        Overshoot
      </T>
      <T x={px(6.2)} y={py(-76) + 18} a="start">
        Afterhyperpolarization
      </T>
      <T x={74} y={py(-65) + 16} a="start">
        Rest −65 mV
      </T>
      {/* Conductances underneath, on their own scale. */}
      <path d={`M70 ${pg(30)} V${pg(0)} H${px(12)}`} className="dg-line" />
      {[0, 30].map((g) => (
        <g key={g}>
          <path d={`M64 ${pg(g)} H70`} className="dg-line" />
          <T x={60} y={pg(g) + 4} a="end">
            {g}
          </T>
        </g>
      ))}
      <T x={18} y={pg(15) + 4} a="start">
        mS/cm²
      </T>
      <path d={line((s) => s.gNa, pg)} className="dg-signal-line" />
      <path d={line((s) => s.gK, pg)} className="dg-exc-line" />
      <T x={px(4.3)} y={pg(28)} a="start" c="dg-text signal">
        g_Na: opens fast, inactivates
      </T>
      <T x={px(6.6)} y={pg(16)} a="start" c="dg-text exc">
        g_K: opens slowly, stays open longer
      </T>
      {[0, 2, 4, 6, 8, 10, 12].map((t) => (
        <g key={t}>
          <path d={`M${px(t)} ${pg(0)} V${pg(0) + 5}`} className="dg-line" />
          <T x={px(t)} y={pg(0) + 18}>
            {t}
          </T>
        </g>
      ))}
      <T x={px(6)} y={pg(0) + 34}>
        Time (ms)
      </T>
    </svg>
  )
}

function Synapse() {
  // An axon bouton on a dendritic spine, as in electron micrographs: vesicles clustered over the active zone,
  // a few docked, a narrow cleft and a dense band under the postsynaptic membrane.
  const vesicles = [
    [118, 60], [140, 52], [162, 58], [184, 52], [206, 62], [128, 80], [152, 76], [176, 74], [198, 82], [140, 98], [164, 96], [188, 98], [114, 104], [212, 104],
  ]
  return (
    <svg viewBox="0 0 560 250">
      <Defs />
      <path d="M100 10 C 100 30, 76 40, 80 80 C 84 116, 110 124, 168 124 C 226 124, 252 116, 256 80 C 260 40, 236 30, 236 10 Z" className="dg-cell" />
      <T x={168} y={26} c="dg-text strong">
        Presynaptic bouton
      </T>
      <ellipse cx="226" cy="44" rx="14" ry="8" className="dg-mito" />
      {vesicles.map(([x, y]) => (
        <circle key={x + '-' + y} cx={x} cy={y} r="7.5" className="dg-vesicle" />
      ))}
      {[136, 168, 200].map((x) => (
        <circle key={x} cx={x} cy="116" r="7.5" className="dg-vesicle docked" />
      ))}
      <path d="M110 124 H226" className="dg-az" />
      {[120, 216].map((x) => (
        <rect key={x} x={x - 4} y="118" width="8" height="10" rx="1.5" className="dg-channel" />
      ))}
      <path d="M92 136 C 110 132, 226 132, 244 136 C 262 148, 260 186, 230 196 C 214 202, 196 204, 186 222 L 186 246 L 150 246 L 150 222 C 140 204, 122 202, 106 196 C 76 186, 74 148, 92 136 Z" className="dg-cell post" />
      <path d="M112 134 H224" className="dg-psd" />
      {[124, 146, 168, 190, 212].map((x) => (
        <rect key={x} x={x - 3.5} y="131" width="7" height="9" rx="1.5" className="dg-receptor" />
      ))}
      <T x={168} y={176} c="dg-text strong">
        Dendritic spine
      </T>
      <path d="M262 116 H290" className="dg-line" />
      <T x={296} y={112} a="start">
        Docked vesicles at the active zone
      </T>
      <path d="M262 130 H290" className="dg-line" />
      <T x={296} y={134} a="start">
        Cleft, about 20 nm across
      </T>
      <path d="M262 144 H290" className="dg-line" />
      <T x={296} y={156} a="start">
        Postsynaptic density with receptors
      </T>
      <T x={296} y={22} a="start" c="dg-text strong">
        Sequence
      </T>
      <T x={296} y={40} a="start">
        1. Spike opens Ca²⁺ channels
      </T>
      <T x={296} y={56} a="start">
        2. Ca²⁺ makes docked vesicles fuse
      </T>
      <T x={296} y={72} a="start">
        3. Transmitter binds receptors
      </T>
      <T x={296} y={88} a="start">
        4. Reuptake or enzymes clear it
      </T>
      <T x={56} y={126} a="end" c="dg-text signal">
        Ca²⁺
      </T>
      <path d="M60 122 L110 122" className="dg-signal-line" markerEnd="url(#dg-arrow-sig)" />
    </svg>
  )
}

function StretchReflex() {
  // A lumbar spinal cord cross-section (butterfly grey matter), dorsal root ganglion, and the thigh muscles.
  return (
    <svg viewBox="0 0 580 290">
      <Defs />
      <ellipse cx="430" cy="120" rx="100" ry="76" className="dg-white" />
      <path
        d="M430 70 C 420 70, 410 50, 396 40 C 386 34, 378 44, 384 56 C 392 72, 404 88, 404 104 C 380 108, 356 120, 356 150 C 356 176, 376 186, 392 178 C 406 170, 414 152, 430 150 C 446 152, 454 170, 468 178 C 484 186, 504 176, 504 150 C 504 120, 480 108, 456 104 C 456 88, 468 72, 476 56 C 482 44, 474 34, 464 40 C 450 50, 440 70, 430 70 Z"
        className="dg-grey"
      />
      <circle cx="430" cy="120" r="3" className="dg-soft" />
      <T x={480} y={30}>
        Spinal cord (cross-section)
      </T>
      <T x={538} y={64} a="start">
        Dorsal
      </T>
      <T x={538} y={186} a="start">
        Ventral
      </T>
      <ellipse cx="300" cy="62" rx="18" ry="12" className="dg-cell" />
      <T x={300} y={40}>
        Dorsal root ganglion
      </T>
      {/* Thigh: quadriceps in front, hamstring behind, around the femur. */}
      <path d="M40 70 C 70 40, 170 40, 210 66 L 210 130 C 170 140, 70 140, 40 120 Z" className="dg-muscle" />
      <path d="M40 150 C 70 140, 170 140, 210 150 L 210 214 C 170 240, 70 240, 40 214 Z" className="dg-muscle flex" />
      <path d="M50 138 H206" className="dg-bone" />
      <ellipse cx="120" cy="92" rx="22" ry="7" className="dg-spindle" />
      <T x={120} y={58} c="dg-text strong">
        Quadriceps (extensor)
      </T>
      <T x={120} y={118}>
        Muscle spindle
      </T>
      <T x={120} y={232} c="dg-text strong">
        Hamstring (flexor)
      </T>
      {/* Ia afferent: spindle → DRG → dorsal horn → ventral horn motor neuron. */}
      <path d="M142 92 C 200 92, 250 66, 282 62 M318 62 C 360 62, 392 80, 412 112 L 400 150" className="dg-exc-line" markerEnd="url(#dg-arrow-exc)" />
      <T x={240} y={98} a="start" c="dg-text exc">
        Ia afferent
      </T>
      <path d="M392 158 L398 164 L392 170 L386 164 Z" className="dg-exc" />
      <path d="M392 166 C 360 200, 280 160, 212 120" className="dg-line" markerEnd="url(#dg-arrow)" />
      <T x={300} y={122}>
        α motor neuron
      </T>
      <circle cx="420" cy="146" r="6" className="dg-inh" />
      <path d="M412 118 L420 140" className="dg-exc-line" />
      <path d="M422 150 L470 168" className="dg-inh-line" markerEnd="url(#dg-bar)" />
      <path d="M476 170 L482 176 L476 182 L470 176 Z" className="dg-line" />
      <path d="M476 180 C 440 260, 300 240, 212 186" className="dg-line" markerEnd="url(#dg-arrow)" />
      <T x={360} y={260}>
        Ia inhibitory interneuron silences the hamstring motor neuron
      </T>
    </svg>
  )
}

function FiberClasses() {
  // Axon cross-sections drawn to scale (diameter in µm × 3), with myelin where present.
  const rows = [
    { name: 'Aα', d: 16, size: '12–20', myelin: 0.3, speed: '72–120', what: 'Muscle spindle Ia, tendon organ Ib', c: 'dg-exc' },
    { name: 'Aβ', d: 9, size: '6–12', myelin: 0.3, speed: '36–72', what: 'Touch and vibration', c: 'dg-exc' },
    { name: 'Aδ', d: 3, size: '1–5', myelin: 0.25, speed: '4–36', what: 'Sharp pain, cold', c: 'dg-signal' },
    { name: 'C', d: 1, size: '0.2–1.5', myelin: 0, speed: '0.5–2', what: 'Burning pain, warmth, itch', c: 'dg-inh' },
  ]
  return (
    <svg viewBox="0 0 600 240">
      <T x={50} y={22} c="dg-text strong">
        To scale
      </T>
      <T x={110} y={22} a="start" c="dg-text strong">
        Class
      </T>
      <T x={170} y={22} a="start" c="dg-text strong">
        Diameter
      </T>
      <T x={250} y={22} a="start" c="dg-text strong">
        Speed (m/s)
      </T>
      <T x={350} y={22} a="start" c="dg-text strong">
        Carries
      </T>
      {rows.map((r, i) => {
        const y = 62 + i * 46
        const R = (r.d * 3) / 2
        return (
          <g key={r.name}>
            {r.myelin > 0 && <circle cx="50" cy={y} r={R} className="dg-myelin" />}
            <circle cx="50" cy={y} r={Math.max(1.6, R * (1 - r.myelin * 1.4))} className={r.c} />
            <T x={110} y={y + 4} a="start" c="dg-text strong">
              {r.name}
            </T>
            <T x={170} y={y + 4} a="start">
              {r.size} µm
            </T>
            <T x={250} y={y + 4} a="start">
              {r.speed}
            </T>
            <T x={350} y={y + 4} a="start">
              {r.what}
            </T>
          </g>
        )
      })}
      <T x={20} y={232} a="start">
        Teal ring: myelin. C fibres have none.
      </T>
    </svg>
  )
}

function SizePrinciple() {
  // A slow ramp of force with spike trains of three motor units: small ones start first and fire steadily,
  // larger ones join at higher force, and every unit fires faster as force rises (rate coding).
  const X0 = 150,
    X1 = 540
  const force = (x: number) => (x - X0) / (X1 - X0)
  const units = [
    { name: 'Small unit', thr: 0.05, c: 'dg-exc-line', y: 104 },
    { name: 'Medium unit', thr: 0.35, c: 'dg-signal-line', y: 144 },
    { name: 'Large unit', thr: 0.7, c: 'dg-inh-line', y: 184 },
  ]
  const spikes = (thr: number) => {
    const xs: number[] = []
    let x = X0 + thr * (X1 - X0)
    while (x < X1) {
      xs.push(x)
      const rate = 8 + 22 * (force(x) - thr) // spikes per second, rising with force
      x += 380 / rate
    }
    return xs
  }
  return (
    <svg viewBox="0 0 580 240">
      <Defs />
      <path d={`M${X0} 70 L${X1} 24`} className="dg-trace" />
      <path d={`M${X0} 70 H${X1}`} className="dg-grid" />
      <T x={140} y={50} a="end" c="dg-text strong">
        Force
      </T>
      {units.map((u) => (
        <g key={u.name}>
          <T x={140} y={u.y + 4} a="end">
            {u.name}
          </T>
          <path d={`M${X0} ${u.y} H${X1}`} className="dg-grid" />
          {spikes(u.thr).map((x) => (
            <path key={x} d={`M${x.toFixed(1)} ${u.y + 9} V${u.y - 9}`} className={u.c} />
          ))}
        </g>
      ))}
      <path d={`M${X0} 214 H${X1}`} className="dg-line" markerEnd="url(#dg-arrow)" />
      <T x={(X0 + X1) / 2} y={232}>
        Time, as force rises slowly
      </T>
    </svg>
  )
}

function Cerebellum() {
  // A slice of cerebellar cortex cut across a folium: molecular, Purkinje and granular layers over white matter.
  // The Purkinje dendrite is a flat fan; parallel fibres run through it at right angles (seen end-on as dots).
  const fan: [number, number, number, number, number, number][] = [
    [300, 150, 300, 120, 6, 4], [300, 120, 270, 96, 4, 2.4], [300, 120, 330, 94, 4, 2.4], [270, 96, 250, 60, 2.4, 1.2], [270, 96, 286, 52, 2.4, 1.2],
    [330, 94, 318, 50, 2.4, 1.2], [330, 94, 356, 58, 2.4, 1.2], [250, 60, 236, 40, 1.2, 0.8], [356, 58, 372, 42, 1.2, 0.8], [286, 52, 294, 34, 1.2, 0.8], [318, 50, 312, 32, 1.2, 0.8],
  ]
  const dots: [number, number][] = []
  for (let x = 200; x <= 420; x += 16) for (let y = 40; y <= 130; y += 18) dots.push([x + ((y / 18) % 2) * 8, y])
  return (
    <svg viewBox="0 0 600 290">
      <Defs />
      <rect x="180" y="24" width="260" height="120" className="dg-layer mol" />
      <rect x="180" y="144" width="260" height="24" className="dg-layer pk" />
      <rect x="180" y="168" width="260" height="70" className="dg-layer gran" />
      <rect x="180" y="238" width="260" height="40" className="dg-layer wm" />
      <T x={172} y={86} a="end">
        Molecular layer
      </T>
      <T x={172} y={160} a="end">
        Purkinje layer
      </T>
      <T x={172} y={206} a="end">
        Granular layer
      </T>
      <T x={172} y={262} a="end">
        White matter
      </T>
      {dots.map(([x, y]) => (
        <circle key={x + '-' + y} cx={x} cy={y} r="1.6" className="dg-pf" />
      ))}
      {fan.map((d) => (
        <path key={d.join()} d={branch(...d)} className="dg-purkinje" />
      ))}
      <circle cx="300" cy="156" r="10" className="dg-purkinje" />
      <path d="M300 166 V276" className="dg-inh-line" markerEnd="url(#dg-bar)" />
      {[220, 236, 252, 380, 396].map((x, i) => (
        <circle key={x} cx={x} cy={200 + (i % 2) * 14} r="4.5" className="dg-exc" />
      ))}
      <path d="M236 200 V40" className="dg-exc-line" />
      <path d="M200 270 C 210 240, 226 220, 236 206" className="dg-exc-line" markerEnd="url(#dg-arrow-exc)" />
      <path d="M360 284 C 350 240, 330 200, 314 170 C 306 150, 318 132, 308 116 C 298 100, 314 86, 304 70" className="dg-signal-line" />
      <T x={448} y={52} a="start">
        Parallel fibres (dots):
      </T>
      <T x={448} y={68} a="start">
        granule cell axons, run
      </T>
      <T x={448} y={84} a="start">
        through the fan
      </T>
      <T x={448} y={130} a="start" c="dg-text inh">
        Purkinje cell: sole,
      </T>
      <T x={448} y={146} a="start" c="dg-text inh">
        inhibitory output
      </T>
      <T x={448} y={200} a="start" c="dg-text exc">
        Granule cells, fed
      </T>
      <T x={448} y={216} a="start" c="dg-text exc">
        by mossy fibres
      </T>
      <T x={448} y={262} a="start" c="dg-text signal">
        Climbing fibre (olive)
      </T>
      <T x={448} y={278} a="start" c="dg-text signal">
        twines up the dendrite
      </T>
      <T x={310} y={16}>
        The Purkinje axon leaves through the white matter to the deep nuclei
      </T>
    </svg>
  )
}

function BasalGanglia() {
  // Nuclei placed roughly where they sit in a coronal section of one hemisphere, with the classic pathways.
  return (
    <svg viewBox="0 0 680 320">
      <Defs />
      <path d="M300 14 C 180 14, 70 70, 60 170 C 54 240, 110 300, 210 306 C 260 310, 300 296, 300 296 Z" className="dg-white" />
      <path d="M300 14 C 210 18, 120 60, 84 140" className="dg-cortex" />
      <T x={112} y={58} a="end" c="dg-text strong">
        Cortex
      </T>
      <path d="M262 84 C 236 84, 222 104, 226 126 C 230 142, 248 146, 258 134 C 266 122, 272 98, 262 84 Z" className="dg-nucleus-shape" />
      <T x={244} y={74}>
        Caudate
      </T>
      <path d="M150 150 C 150 118, 196 110, 210 132 C 220 160, 214 210, 186 222 C 160 230, 148 196, 150 150 Z" className="dg-nucleus-shape" />
      <T x={150} y={240}>
        Putamen
      </T>
      <path d="M214 150 C 230 146, 240 170, 234 196 C 228 214, 214 210, 212 196 Z" className="dg-nucleus-shape gpe" />
      <T x={222} y={230}>
        GPe
      </T>
      <path d="M238 172 C 250 170, 256 190, 250 206 C 244 216, 236 210, 236 198 Z" className="dg-nucleus-shape gpi" />
      <T x={254} y={230}>
        GPi
      </T>
      <path d="M262 126 C 300 120, 300 176, 276 180 C 262 182, 256 150, 262 126 Z" className="dg-nucleus-shape thal" />
      <T x={282} y={196} a="start">
        Thalamus
      </T>
      <ellipse cx="270" cy="250" rx="16" ry="7" className="dg-nucleus-shape stn" />
      <T x={292} y={254} a="start">
        STN
      </T>
      <path d="M228 276 C 246 268, 278 268, 290 278" className="dg-sn" />
      <T x={292} y={300} a="start">
        Substantia nigra
      </T>
      {/* Pathways, drawn on the right as a wiring diagram. */}
      <g transform="translate(80 0)">
        <T x={460} y={30} c="dg-text strong">
          Wiring
        </T>
        <T x={400} y={60}>
          Cortex
        </T>
        <path d="M400 66 L400 92" className="dg-exc-line" markerEnd="url(#dg-arrow-exc)" />
        <T x={380} y={108} a="end">
          D1 striatum
        </T>
        <T x={420} y={108} a="start">
          D2 striatum
        </T>
        <path d="M362 114 L362 218" className="dg-inh-line" markerEnd="url(#dg-bar)" />
        <T x={354} y={170} a="end" c="dg-text inh">
          direct
        </T>
        <path d="M440 114 L440 140" className="dg-inh-line" markerEnd="url(#dg-bar)" />
        <T x={440} y={156}>
          GPe
        </T>
        <path d="M440 162 L440 184" className="dg-inh-line" markerEnd="url(#dg-bar)" />
        <T x={440} y={200}>
          STN
        </T>
        <path d="M430 206 L378 222" className="dg-exc-line" markerEnd="url(#dg-arrow-exc)" />
        <T x={480} y={200} a="start" c="dg-text inh">
          indirect
        </T>
        <T x={362} y={236}>
          GPi / SNr
        </T>
        <path d="M362 242 L362 268" className="dg-inh-line" markerEnd="url(#dg-bar)" />
        <T x={362} y={284}>
          Thalamus → cortex
        </T>
        <T x={590} y={276} a="end" c="dg-text exc">
          → excites
        </T>
        <T x={590} y={294} a="end" c="dg-text inh">
          ⊣ inhibits
        </T>
      </g>
    </svg>
  )
}

function Decision() {
  // Left: accumulation to a bound. Right: the pattern recorded from LIP neurons in the random-dot task:
  // firing ramps faster for stronger motion and reaches a common level just before the eye movement.
  const ddm = (seed: number, drift: number) => {
    let v = 0,
      s = seed
    const pts = ['M40 140']
    for (let i = 1; i <= 60; i++) {
      s = (s * 9301 + 49297) % 233280
      v += drift + (s / 233280 - 0.5) * 9
      const x = 40 + i * 3.6
      if (Math.abs(v) >= 70) {
        pts.push(`L${x.toFixed(1)} ${(140 - Math.sign(v) * 70).toFixed(1)}`)
        break
      }
      pts.push(`L${x.toFixed(1)} ${(140 - v).toFixed(1)}`)
    }
    return pts.join(' ')
  }
  const coh = [
    { label: '51%', slope: 0.9, c: 'dg-trace' },
    { label: '12.8%', slope: 0.45, c: 'dg-trace mid' },
    { label: '0%', slope: 0.15, c: 'dg-trace faint' },
  ]
  const lip = (slope: number) => {
    // Rate in spikes/s from motion onset (x=340) after a brief dip, until the commitment level (60 sp/s).
    const pts = ['M340 152', 'L360 158', 'L380 152']
    let r = 22
    for (let x = 380; x <= 560; x += 4) {
      r += slope * 2
      if (r >= 60) {
        pts.push(`L${x} ${200 - 60 * 2.2}`)
        break
      }
      pts.push(`L${x} ${(200 - r * 2.2).toFixed(1)}`)
    }
    return pts.join(' ')
  }
  return (
    <svg viewBox="0 0 640 260">
      <path d="M40 70 H260" className="dg-exc-line" />
      <path d="M40 210 H260" className="dg-inh-line" />
      <path d="M40 140 H260" className="dg-grid" strokeDasharray="4 4" />
      <T x={260} y={62} a="end" c="dg-text exc">
        Bound: right
      </T>
      <T x={260} y={228} a="end" c="dg-text inh">
        Bound: left
      </T>
      <path d={ddm(7, 2.2)} className="dg-trace" />
      <path d={ddm(42, 1.2)} className="dg-trace faint" />
      <path d={ddm(19, -0.6)} className="dg-trace faint" />
      <T x={150} y={250}>
        Model: evidence summed to a bound
      </T>
      <path d="M340 60 V200 H570" className="dg-line" />
      <path d={`M340 ${200 - 60 * 2.2} H570`} className="dg-grid" strokeDasharray="4 4" />
      <T x={346} y={60} a="start">
        Level at commitment
      </T>
      {[0, 20, 40, 60].map((r) => (
        <T key={r} x={334} y={200 - r * 2.2 + 4} a="end">
          {r}
        </T>
      ))}
      {coh.map((c) => (
        <path key={c.label} d={lip(c.slope)} className={c.c} />
      ))}
      <T x={472} y={72} a="start">
        51%
      </T>
      <T x={556} y={72} a="start">
        12.8%
      </T>
      <T x={566} y={126} a="start">
        0%
      </T>
      <T x={455} y={250}>
        LIP firing (sp/s) by motion coherence
      </T>
    </svg>
  )
}

const DIAGRAMS: Record<DiagramId, { draw: () => ReactNode; caption: string }> = {
  neuron: { draw: Neuron, caption: 'A spinal motor neuron, the textbook’s model cell. Tapering dendrites receive input, the spike starts at the initial segment and jumps node to node along the myelinated axon to the boutons.' },
  'resting-potential': { draw: RestingPotential, caption: 'Typical ion concentrations in a mammalian neuron and the equilibrium potentials the Nernst equation gives for them. Rest sits near the K⁺ equilibrium potential because resting channels mostly pass K⁺.' },
  'action-potential': {
    draw: ActionPotential,
    caption: 'An action potential computed from the Hodgkin–Huxley equations for the squid giant axon. Below it, the Na⁺ and K⁺ conductances that shape it: Na⁺ opens first and inactivates, K⁺ follows and outlasts the spike.',
  },
  synapse: { draw: Synapse, caption: 'A glutamatergic synapse on a dendritic spine, drawn after electron micrographs: vesicles crowd the active zone, a few are docked, and receptors sit in the postsynaptic density across a 20 nm cleft.' },
  'stretch-reflex': { draw: StretchReflex, caption: 'The knee-jerk in a cross-section of the lumbar cord. The Ia afferent, with its cell body in the dorsal root ganglion, excites quadriceps motor neurons directly and, through an inhibitory interneuron, silences the hamstring’s.' },
  'fiber-classes': { draw: FiberClasses, caption: 'Somatosensory fibre classes with typical diameters and conduction velocities. The cross-sections on the left are drawn to the same scale.' },
  'size-principle': { draw: SizePrinciple, caption: 'Recruitment during a slowly rising contraction, as seen in motor unit recordings. Small units start first, larger ones join at higher force, and every active unit fires faster as force grows.' },
  cerebellum: { draw: Cerebellum, caption: 'A slice of cerebellar cortex. Purkinje dendrites spread in a flat fan crossed by thousands of parallel fibres; one climbing fibre from the inferior olive wraps each Purkinje cell.' },
  'basal-ganglia': { draw: BasalGanglia, caption: 'Left, the basal ganglia nuclei placed roughly as in a coronal section. Right, the classic direct and indirect pathways. Dopamine excites D1 and inhibits D2 striatal neurons.' },
  decision: {
    draw: Decision,
    caption: 'Left, bounded accumulation of noisy evidence. Right, the pattern recorded in parietal area LIP during the random-dot task: stronger motion makes firing ramp faster, and the choice is made when it reaches a common level.',
  },
}

export function Diagram({ id }: { id: DiagramId }) {
  const { draw: Draw, caption } = DIAGRAMS[id]
  return (
    <figure className="diagram">
      <div role="img" aria-label={caption}>
        <Draw />
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  )
}

export const diagramIds = Object.keys(DIAGRAMS) as DiagramId[]
