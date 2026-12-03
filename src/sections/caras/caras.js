/**
 * 09 · Várias caras
 *   título    linhas sobem da máscara
 *   palco     pinado. A roda de ícones (prancha 12) se desfaz para fora; o
 *             diafragma abre na primeira cena. Cada troca de cena é um clique:
 *             as lâminas fecham, a cena troca no escuro, as lâminas abrem.
 *             No fim a roda volta a se montar e fica a frase do briefing.
 *   vídeos    só a cena da frente toca; a seguinte já vai carregando
 */
import { gsap, ScrollTrigger, reduced, small, BLUR, DUR, STAGGER } from '../../core/motion.js'
import { splitLines } from '../../core/split.js'
import { createIris } from '../../core/iris.js'
import { loadVideo, playVideo, pauseVideo } from '../../core/media.js'

const NS = 'http://www.w3.org/2000/svg'
const C = { lime: '#8fff00', violet: '#8215e0', midnight: '#1d2331', white: '#ffffff' }
// Ângulo de cada ladrilho na roda e as cores medidas na prancha 12
const TILES = [
  { a: 60, tile: C.lime, body: C.midnight, dot: C.midnight },
  { a: 120, tile: C.violet, body: C.lime, dot: C.white },
  { a: 180, tile: C.midnight, body: C.white, dot: C.violet },
  { a: 240, tile: C.lime, body: C.midnight, dot: C.violet },
  { a: 300, tile: C.midnight, body: C.violet, dot: C.white },
  { a: 0, tile: C.violet, body: C.lime, dot: C.lime },
]
const SYM = { w: 201.68, h: 204.39, dx: 137.16, dy: 167.87, r: 36.52 }
const DIST = 96 // distância do centro de cada ladrilho ao centro da roda (ladrilho = 100)
const TILT = 18 // giro de cada ladrilho em relação ao seu raio: é o que faz a roda "rodar"

const make = (tag, attrs = {}) => {
  const n = document.createElementNS(NS, tag)
  for (const k in attrs) n.setAttribute(k, attrs[k])
  return n
}

function buildWheel(holder) {
  const svg = make('svg', { viewBox: '-160 -160 320 320', 'aria-hidden': 'true' })
  const h = 62
  const w = (h * SYM.w) / SYM.h
  const tiles = TILES.map((t) => {
    const g = make('g')
    const inner = make('g', { transform: `rotate(${t.a + TILT})` })
    inner.append(
      make('rect', { x: -50, y: -50, width: 100, height: 100, rx: 13, fill: t.tile }),
      make('use', { href: '#sym-body', x: -w / 2, y: -h / 2, width: w, height: h, fill: t.body }),
      make('circle', {
        cx: -w / 2 + (SYM.dx / SYM.w) * w,
        cy: -h / 2 + (SYM.dy / SYM.h) * h,
        r: (SYM.r / SYM.h) * h,
        fill: t.dot,
      }),
    )
    g.append(inner)
    svg.append(g)
    const rad = (t.a * Math.PI) / 180
    const home = { x: DIST * Math.cos(rad), y: DIST * Math.sin(rad) }
    gsap.set(g, { x: home.x, y: home.y, transformOrigin: '50% 50%' })
    return { g, home, rad }
  })
  holder.append(svg)
  return { svg, tiles }
}

export function initCaras() {
  const root = document.querySelector('.caras')
  if (!root) return

  const stage = root.querySelector('.caras__stage')
  const wheelHolder = root.querySelector('.caras__wheel')
  const wheel = buildWheel(wheelHolder)

  if (reduced) {
    root.classList.add('is-static')
    return
  }

  // centrado pelo GSAP (o translate do CSS seria absorvido pelos tweens)
  gsap.set(wheelHolder, { xPercent: -50, yPercent: -50 })

  const scenes = [...root.querySelectorAll('.scene')]
  const videos = scenes.map((s) => s.querySelector('video'))
  const caps = [...root.querySelectorAll('.cap')]
  const af = root.querySelector('.caras__af')
  const ai = root.querySelector('.caras__ai')
  const end = root.querySelector('.caras__end')

  // ---------- Título ----------
  const title = root.querySelector('.caras__title')
  const lines = splitLines(title, { mask: 'lines', linesClass: 'm-line' }).lines
  gsap.set(lines, { yPercent: 105, filter: `blur(${BLUR * 0.6}px)` })
  ScrollTrigger.create({
    trigger: title,
    start: 'top 82%',
    once: true,
    onEnter: () => gsap.to(lines, { yPercent: 0, filter: 'blur(0px)', duration: DUR.l, stagger: STAGGER.line, clearProps: 'filter' }),
  })

  // A roda entra em foco quando o palco chega
  gsap.fromTo(wheel.svg, { scale: 0.7, rotate: -40, filter: `blur(${BLUR}px)`, opacity: 0 }, {
    scale: 1,
    rotate: 0,
    filter: 'blur(0px)',
    opacity: 1,
    ease: 'none',
    scrollTrigger: { trigger: stage, start: 'top 85%', end: 'top 15%', scrub: 0.6 },
  })

  // ---------- Diafragma em tela cheia ----------
  const iris = createIris({ open: 1, closed: 0.002, turn: 60 })
  root.querySelector('.caras__iris').append(iris.el)
  const sizeIris = () => {
    const w = stage.clientWidth
    const h = stage.clientHeight
    const side = (Math.hypot(w, h) / Math.cos(Math.PI / 6)) * 1.04
    gsap.set(iris.el, { width: side, height: side, left: (w - side) / 2, top: (h - side) / 2 })
  }
  sizeIris()
  ScrollTrigger.addEventListener('refreshInit', sizeIris)
  const ir = { k: 1 }
  iris.set(1)
  const seams = iris.el.querySelector('.iris__seams')
  // As emendas das lâminas só aparecem com o diafragma a meio caminho
  const drawIris = () => {
    iris.set(ir.k)
    seams.style.opacity = (4 * ir.k * (1 - ir.k) * 0.8).toFixed(3)
  }

  // ---------- Linha do tempo do palco ----------
  const BLOCK = 2 // cada cena: abre, segura, fecha
  const T0 = 0.15
  const sceneAt = (i) => T0 + i * BLOCK
  const LAST = sceneAt(scenes.length) // momento em que a última cena fecha

  gsap.set(caps, { autoAlpha: 0 })
  gsap.set(end, { autoAlpha: 0 })

  const tl = gsap.timeline({ defaults: { ease: 'focus' } })

  // A roda se desfaz para fora, cada ladrilho no seu raio
  wheel.tiles.forEach(({ g, rad }, i) => {
    tl.to(g, {
      x: DIST * 3.2 * Math.cos(rad),
      y: DIST * 3.2 * Math.sin(rad),
      rotation: 110,
      scale: 0.55,
      opacity: 0,
      duration: 1,
      ease: 'glide',
    }, 0.02 * i)
  })

  scenes.forEach((scene, i) => {
    const s = sceneAt(i)
    tl.set(scene, { visibility: 'visible' }, s)
    tl.to(ir, { k: 0, duration: 0.75, ease: 'shutter', onUpdate: drawIris }, s)
    tl.fromTo(af, { autoAlpha: 0, scale: 1.45 }, { autoAlpha: 1, scale: 1, duration: 0.5 }, s + 0.3)
    tl.fromTo(caps[i], { autoAlpha: 0, y: 40, filter: `blur(${BLUR}px)` }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 0.5 }, s + 0.45)
    tl.to(caps[i], { autoAlpha: 0, y: -24, filter: `blur(${BLUR * 0.6}px)`, duration: 0.3, ease: 'glide' }, s + 1.45)
    tl.to(af, { autoAlpha: 0, scale: 0.8, duration: 0.25, ease: 'glide' }, s + 1.5)
    tl.to(ir, { k: 1, duration: 0.45, ease: 'shutter', onUpdate: drawIris }, s + 1.55)
    tl.set(scene, { visibility: 'hidden' }, s + BLOCK)
  })

  tl.fromTo(ai, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, T0 + 0.6)
  tl.to(ai, { autoAlpha: 0, duration: 0.3 }, LAST - 0.4)

  // A roda volta e a frase fica
  wheel.tiles.forEach(({ g, home }, i) => {
    tl.to(g, { x: home.x, y: home.y, rotation: 0, scale: 1, opacity: 1, duration: 1, ease: 'focus' }, LAST - 0.1 + 0.04 * i)
  })
  tl.fromTo(wheelHolder, { yPercent: -50, scale: 1 }, { yPercent: -64, scale: 0.78, duration: 0.8 }, LAST + 0.3)
  tl.fromTo(end, { autoAlpha: 0, y: 30, filter: `blur(${BLUR}px)` }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 0.7 }, LAST + 0.6)
  tl.to({}, { duration: 0.6 })

  // ---------- Vídeos: só a cena da frente toca ----------
  let current = -1
  let pinned = false
  const showVideo = (i) => {
    if (i === current) return
    current = i
    videos.forEach((v, k) => (k === i ? playVideo(v) : pauseVideo(v)))
    if (i >= 0 && videos[i + 1]) loadVideo(videos[i + 1])
  }
  const sync = () => {
    if (!pinned) return showVideo(-1)
    const t = tl.time()
    const i = Math.floor((t - T0) / BLOCK)
    showVideo(t >= T0 && i < scenes.length ? i : -1)
  }
  tl.eventCallback('onUpdate', sync)

  // A primeira cena começa a baixar antes de o palco chegar
  ScrollTrigger.create({ trigger: stage, start: 'top 250%', once: true, onEnter: () => loadVideo(videos[0]) })

  ScrollTrigger.create({
    trigger: stage,
    start: 'top top',
    end: () => `+=${innerHeight * (small ? 6 : 7.5)}`,
    pin: true,
    scrub: 0.8,
    animation: tl,
    invalidateOnRefresh: true,
    onToggle: (self) => {
      pinned = self.isActive
      sync()
    },
  })
}
