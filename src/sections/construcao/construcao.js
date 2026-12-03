/**
 * 04 · Construção do logotipo.
 * Uma planta técnica montada pelo scroll, em cinco tempos:
 *   01 Grade    linhas de topo e base se estendem
 *   02 Eixo     as guias nascem retas e tombam até o ângulo real das hastes
 *   03 Desenho  o contorno é traçado em verde e a tinta entra pela diagonal
 *   04 Ponto    o trapézio abre do lado estreito e o visor trava nele
 *   05 Versões  troca de foco entre compacta, larga e com slogan
 */
import { gsap, ScrollTrigger, reduced, small, BLUR } from '../../core/motion.js'
import { splitLines } from '../../core/split.js'

// Inclinação medida no SVG (haste do L: 57,11 de recuo em 209,66 de altura)
const SLOPE = 57.11 / 209.66
const ANGLE = (Math.atan(SLOPE) * 180) / Math.PI // 15,24°
const BASE = 215.92
const AXIS_TOP = -50
const AXIS_BOTTOM = 266
const ARC_R = 90
const PLUMB_X = -0.96 // pé do eixo do B na linha de base

// Tempos de cada etapa na timeline (a última fecha a conta)
const STEP_AT = [0, 1.2, 3.0, 5.6, 7.0, 9.8]

export function initConstrucao() {
  const root = document.querySelector('.construcao')
  if (!root) return

  const stage = root.querySelector('.construcao__stage')
  const title = root.querySelector('.construcao__title')
  const svg = root.querySelector('.bp')
  const grid = svg.querySelector('.bp__grid')
  const rules = svg.querySelectorAll('.bp__rule')
  const tags = svg.querySelectorAll('.bp__tag')
  const axesG = svg.querySelector('.bp__axes')
  const axes = [...svg.querySelectorAll('.bp__axis')]
  const plumb = svg.querySelector('.bp__plumb')
  const arc = svg.querySelector('.bp__arc')
  const deg = svg.querySelector('.bp__deg')
  const ink = svg.querySelectorAll('.bp__ink path')
  const wipe = svg.querySelector('.bp__wipe')
  const trap = svg.querySelector('.bp__trap')
  const brackets = svg.querySelector('.bp__brackets')
  const versions = root.querySelectorAll('.versions__wm')
  const vLabel = root.querySelector('.versions__label')
  const vNames = [...vLabel.children]
  const steps = [...root.querySelectorAll('.step')]
  const bars = steps.map((s) => s.querySelector('.step__bar i'))

  if (reduced) {
    root.querySelector('.steps').classList.add('is-static')
    return
  }

  // ---------- Título: linhas sobem de trás da máscara ----------
  const lines = splitLines(title, { mask: 'lines', linesClass: 'm-line' }).lines
  gsap.set(lines, { yPercent: 105, filter: `blur(${BLUR * 0.5}px)` })
  ScrollTrigger.create({
    trigger: root,
    start: 'top 78%',
    once: true,
    onEnter: () =>
      gsap.to(lines, { yPercent: 0, filter: 'blur(0px)', duration: 1.1, ease: 'shutter', stagger: 0.12, clearProps: 'filter' }),
  })

  // ---------- Estado desenhado à mão (ângulo e cortina de tinta) ----------
  const st = { a: 0, edge: 40 }
  const xb = axes.map((l) => parseFloat(l.dataset.xb))

  const drawAngle = () => {
    const t = Math.tan((st.a * Math.PI) / 180)
    axes.forEach((l, i) => {
      l.setAttribute('x1', (xb[i] + (BASE - AXIS_TOP) * t).toFixed(2))
      l.setAttribute('x2', (xb[i] - (AXIS_BOTTOM - BASE) * t).toFixed(2))
    })
    const rad = (st.a * Math.PI) / 180
    const ex = PLUMB_X + ARC_R * Math.sin(rad)
    const ey = BASE - ARC_R * Math.cos(rad)
    arc.setAttribute('d', `M${PLUMB_X},${BASE - ARC_R}A${ARC_R},${ARC_R} 0 0 1 ${ex.toFixed(2)},${ey.toFixed(2)}`)
    deg.textContent = `${Math.round(st.a)}°`
  }

  // A tinta entra por uma borda inclinada a 15°, como as hastes
  const drawWipe = () => {
    const e = st.edge
    wipe.setAttribute('points', `-200,-100 ${(e + 100 * SLOPE).toFixed(1)},-100 ${(e - 320 * SLOPE).toFixed(1)},320 -200,320`)
  }

  // ---------- Estado inicial ----------
  gsap.set(rules, { scaleX: 0, transformOrigin: '0% 50%' })
  gsap.set([...tags, plumb, arc, deg, ...axes], { opacity: 0 })
  gsap.set(ink, { drawSVG: '0% 0%' })
  gsap.set(trap, { scale: 0, opacity: 0, transformOrigin: '0% 50%' })
  gsap.set(brackets, { opacity: 0, scale: 2.4, svgOrigin: '655.44 188.6' })
  gsap.set(versions, { opacity: 0, filter: `blur(${BLUR}px)` })
  drawAngle()
  drawWipe()

  // ---------- Timeline (scrub) ----------
  const tl = gsap.timeline({ defaults: { ease: 'none' } })

  // 01 Grade
  tl.to(rules, { scaleX: 1, duration: 0.9, ease: 'glide', stagger: 0.18 }, 0.05)
    .to(tags, { opacity: 1, duration: 0.35, stagger: 0.18 }, 0.45)

  // 02 Eixo: aparecem retas e tombam até o ângulo medido
    .to(axes, { opacity: 1, duration: 0.3, stagger: 0.07 }, 1.2)
    .to([plumb, deg], { opacity: 1, duration: 0.3 }, 1.45)
    .to(arc, { opacity: 1, duration: 0.15 }, 1.65)
    .to(st, { a: ANGLE, duration: 1.15, ease: 'glide', onUpdate: drawAngle }, 1.65)

  // 03 Desenho: contorno verde, depois a tinta branca e o contorno sai
    .to(ink, { drawSVG: '0% 100%', duration: 1.1, ease: 'glide', stagger: 0.15 }, 3.0)
    .to(st, { edge: 740, duration: 1.0, ease: 'glide', onUpdate: drawWipe }, 4.35)
    .to(ink, { opacity: 0, duration: 0.45 }, 5.0)

  // 04 Ponto: o resto recua, o trapézio abre e o visor trava
    .to([grid, axesG], { opacity: 0.35, duration: 0.4 }, 5.6)
    .to(trap, { scale: 1, opacity: 1, duration: 0.55, ease: 'focus' }, 5.65)
    .to(brackets, { opacity: 1, scale: 1, svgOrigin: '655.44 188.6', duration: 0.7, ease: 'focus' }, 5.9)

  // 05 Versões: troca de foco no mesmo lugar
    .to([grid, axesG, brackets], { opacity: 0, duration: 0.4 }, 7.0)
    .to(vLabel, { opacity: 1, duration: 0.35 }, 7.1)
    .to(svg, { opacity: 0, filter: `blur(${BLUR}px)`, duration: 0.5 }, 7.35)
    .to(versions[0], { opacity: 1, filter: 'blur(0px)', duration: 0.55 }, 7.55)
    .to(versions[0], { opacity: 0, filter: `blur(${BLUR}px)`, duration: 0.5 }, 8.5)
    .to(versions[1], { opacity: 1, filter: 'blur(0px)', duration: 0.55 }, 8.7)
    .to({}, { duration: 0.55 }, 9.25)

  // ---------- Legenda acompanha a timeline ----------
  const VERSION_AT = [0, 7.55, 8.7]
  let lastStep = -1
  let lastVersion = -1
  const sync = () => {
    const t = tl.time()
    let idx = 0
    while (idx < STEP_AT.length - 2 && t >= STEP_AT[idx + 1]) idx++
    if (idx !== lastStep) {
      steps.forEach((s, i) => {
        s.classList.toggle('is-done', i < idx)
        s.classList.toggle('is-active', i === idx)
      })
      lastStep = idx
    }
    bars.forEach((b, i) => {
      const k = i < idx ? 1 : i > idx ? 0 : (t - STEP_AT[i]) / (STEP_AT[i + 1] - STEP_AT[i])
      b.style.transform = `scaleX(${Math.min(1, Math.max(0, k)).toFixed(3)})`
    })
    let v = 0
    while (v < VERSION_AT.length - 1 && t >= VERSION_AT[v + 1]) v++
    if (v !== lastVersion) {
      vNames.forEach((n, i) => n.classList.toggle('is-on', i === v))
      lastVersion = v
    }
  }
  tl.eventCallback('onUpdate', sync)
  sync()

  ScrollTrigger.create({
    trigger: stage,
    start: 'top top',
    end: () => `+=${innerHeight * (small ? 2.8 : 3.6)}`,
    pin: true,
    scrub: 0.8,
    animation: tl,
    invalidateOnRefresh: true,
  })
}
