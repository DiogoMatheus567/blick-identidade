/**
 * 05 · O símbolo "b."
 *   chegada   o papel branco sobe com a borda a 15° e o símbolo acha o foco
 *   pin       a sombra longa (prancha 14) corre até sair da tela, o ponto cai
 *             no lugar, o ponto vira lente (prancha 16), a lente cresce até
 *             cobrir a tela e o diafragma fecha em preto para a próxima seção
 */
import { gsap, ScrollTrigger, reduced, small, BLUR } from '../../core/motion.js'
import { splitLines } from '../../core/split.js'
import { createIris } from '../../core/iris.js'

const VB = { w: 201.68, h: 204.39 }
const DOT = { x: 137.16, y: 167.87, r: 36.52 }
// Onde está a lente na foto (medido no arquivo): centro e diâmetro do aro
const LENS = { x: 0.4995, y: 0.4888, d: 0.56, ratio: 2133 / 1600 }
const ECHOES = 14 // cópias próximas, para a sombra preencher os cantos côncavos
const ECHO_STEP = 4
const SHADOW_MAX = 1100

export function initSimbolo() {
  const root = document.querySelector('.simbolo')
  if (!root) return

  const stage = root.querySelector('.simbolo__stage')
  const paper = root.querySelector('.simbolo__paper')
  const title = root.querySelector('.simbolo__title')
  const lead = root.querySelector('.simbolo__lead')
  const index = root.querySelector('.simbolo__index')
  const mark = root.querySelector('.simbolo__mark')
  const focus = root.querySelector('.simbolo__focus')
  const svg = root.querySelector('.sym')
  const geom = svg.querySelector('#s05-b')
  const band = svg.querySelector('.sym__band')
  const echoesG = svg.querySelector('.sym__echoes')
  const cap = svg.querySelector('.sym__cap')
  const dot = svg.querySelector('.sym__dot')
  const lens = root.querySelector('.simbolo__lens')
  const photo = root.querySelector('.simbolo__photo')
  const lensFill = root.querySelector('.simbolo__lens-fill')
  const caption = root.querySelector('.simbolo__caption')
  const irisHolder = root.querySelector('.simbolo__iris')

  // ---------- Sombra longa: faixa entre as duas tangentes a 45° + ecos ----------
  const NS = 'http://www.w3.org/2000/svg'
  const echoes = Array.from({ length: ECHOES }, () => {
    const u = document.createElementNS(NS, 'use')
    u.setAttribute('href', '#s05-b')
    echoesG.append(u)
    return u
  })

  // Pontos de tangência: extremos de (x - y) no contorno, recuados meia espessura de traço
  const tangents = () => {
    const len = geom.getTotalLength()
    let lo = { v: Infinity }
    let hi = { v: -Infinity }
    for (let i = 0; i <= 400; i++) {
      const p = geom.getPointAtLength((len * i) / 400)
      const v = p.x - p.y
      if (v < lo.v) lo = { v, x: p.x, y: p.y }
      if (v > hi.v) hi = { v, x: p.x, y: p.y }
    }
    const half = parseFloat(getComputedStyle(cap).strokeWidth) / 2 || 11
    const o = half * Math.SQRT1_2
    return { a: { x: lo.x - o, y: lo.y + o }, b: { x: hi.x + o, y: hi.y - o } }
  }
  let tan = tangents()

  const sh = { s: 0 }
  const drawShadow = () => {
    const s = sh.s
    echoes.forEach((u, i) => {
      const k = Math.min((i + 1) * ECHO_STEP, s)
      u.setAttribute('transform', `translate(${k} ${k})`)
    })
    cap.setAttribute('transform', `translate(${s} ${s})`)
    const { a, b } = tan
    band.setAttribute('points', `${a.x},${a.y} ${b.x},${b.y} ${b.x + s},${b.y + s} ${a.x + s},${a.y + s}`)
  }

  if (reduced) {
    sh.s = SHADOW_MAX
    drawShadow()
    return
  }

  drawShadow()

  // ---------- Geometria em px (relativa ao palco), refeita a cada refresh ----------
  const geo = { cx: 0, cy: 0, r: 1, R: 1, ox: 0, oy: 0 }
  const measure = () => {
    const scale = mark.offsetWidth / VB.w
    geo.ox = (DOT.x / VB.w) * mark.offsetWidth
    geo.oy = DOT.y * scale
    geo.cx = mark.offsetLeft + geo.ox
    geo.cy = mark.offsetTop + geo.oy
    geo.r = DOT.r * scale
    const W = stage.offsetWidth
    const H = stage.offsetHeight
    geo.R = Math.max(Math.hypot(geo.cx, geo.cy), Math.hypot(W - geo.cx, geo.cy), Math.hypot(geo.cx, H - geo.cy), Math.hypot(W - geo.cx, H - geo.cy)) * 1.02

    // A foto entra com o aro da lente do tamanho exato do ponto
    const w = (geo.r * 2) / LENS.d
    const h = w * LENS.ratio
    gsap.set(photo, {
      width: w,
      height: h,
      left: geo.cx - LENS.x * w,
      top: geo.cy - LENS.y * h,
      transformOrigin: `${LENS.x * w}px ${LENS.y * h}px`,
    })
    gsap.set(lens, { '--cx': `${geo.cx}px`, '--cy': `${geo.cy}px` })
    gsap.set(mark, { transformOrigin: `${geo.ox}px ${geo.oy}px` })

    // Diafragma: o hexágono aberto precisa conter a tela inteira
    const side = ((geo.R * 2) / Math.cos(Math.PI / 6)) * 1.04
    gsap.set(iris.el, { width: side, height: side, left: geo.cx - side / 2, top: geo.cy - side / 2 })
    tan = tangents()
    drawShadow()
  }

  const iris = createIris({ open: 1, closed: 0.002, turn: 60 })
  irisHolder.append(iris.el)
  const seams = iris.el.querySelector('.iris__seams')
  const ir = { k: 0 }

  // ---------- Chegada: papel inclinado + foco do símbolo ----------
  gsap.set(paper, { clipPath: 'polygon(0% 26.8vw, 100% 0%, 100% 100%, 0% 100%)' })
  gsap.set(focus, { opacity: 0, scale: 1.14, filter: `blur(${BLUR}px)` })
  const arrive = gsap
    .timeline({ defaults: { ease: 'none' } })
    .to(paper, { clipPath: 'polygon(0% 0vw, 100% 0%, 100% 100%, 0% 100%)', duration: 1 }, 0)
    .to(focus, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.55, ease: 'focus' }, 0.45)
  ScrollTrigger.create({ trigger: root, start: 'top bottom', end: 'top top', scrub: 0.6, animation: arrive })

  // ---------- Textos ----------
  const titleLines = splitLines(title, { mask: 'lines', linesClass: 'm-line' }).lines
  const leadLines = splitLines(lead, { linesClass: 'f-line' }).lines
  gsap.set(titleLines, { yPercent: 105 })
  gsap.set(leadLines, { opacity: 0, filter: `blur(${BLUR * 0.6}px)`, y: 14 })
  gsap.set(index, { opacity: 0 })
  gsap.set(dot, { y: -280, opacity: 0 })
  gsap.set(caption, { filter: `blur(${BLUR * 0.6}px)`, y: 10 })

  // ---------- Timeline do pin ----------
  const tl = gsap.timeline({ defaults: { ease: 'none' } })
  tl.to(sh, { s: SHADOW_MAX, duration: 1.4, ease: 'shutter', onUpdate: drawShadow }, 0)
    .to(dot, { y: 0, opacity: 1, duration: 0.7, ease: 'focus' }, 0.95)
    .to(index, { opacity: 1, duration: 0.4 }, 1.1)
    .to(titleLines, { yPercent: 0, duration: 0.8, ease: 'shutter', stagger: 0.12 }, 1.15)
    .to(leadLines, { opacity: 1, filter: 'blur(0px)', y: 0, duration: 0.8, ease: 'focus', stagger: 0.12 }, 1.6)

    // O ponto vira lente
    .to([index, ...titleLines, ...leadLines], { opacity: 0, filter: `blur(${BLUR}px)`, duration: 0.45, stagger: 0.03 }, 2.9)
    .set(lens, { visibility: 'visible', '--r': () => `${geo.r + 0.5}px` }, 3.2)
    .to(lensFill, { opacity: 0, duration: 0.45 }, 3.25)
    .to(lens, { '--r': () => `${geo.R}px`, duration: 1.6, ease: 'glide' }, 3.7)
    .to(photo, { scale: () => Math.pow(geo.R / geo.r, 0.78), duration: 1.6, ease: 'glide' }, 3.7)
    .to(mark, { scale: 1.3, duration: 1.6, ease: 'glide' }, 3.7)
    .to(caption, { opacity: 1, filter: 'blur(0px)', y: 0, duration: 0.5, ease: 'focus' }, 4.5)

    // O diafragma fecha em preto
    .set(irisHolder, { visibility: 'visible' }, 5.25)
    .to(caption, { opacity: 0, filter: `blur(${BLUR * 0.6}px)`, duration: 0.35 }, 5.3)
    .to(ir, { k: 1, duration: 1.0, ease: 'shutter', onUpdate: () => iris.set(ir.k) }, 5.3)
    .to(seams, { opacity: 0, duration: 0.3 }, 6.15)
    .to(iris.el, { color: '#000000', duration: 0.3 }, 6.15)
    .to({}, { duration: 0.4 }, 6.45)

  ScrollTrigger.create({
    trigger: stage,
    start: 'top top',
    end: () => `+=${innerHeight * (small ? 2.6 : 3.2)}`,
    pin: true,
    scrub: 0.8,
    animation: tl,
    invalidateOnRefresh: true,
    onRefreshInit: measure,
    onRefresh: measure,
  })
  measure()
}
