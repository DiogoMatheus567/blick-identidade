/**
 * 08 · Elementos de apoio
 *   título    linhas sobem da máscara
 *   08.1      o diafragma fecha conforme a página desce; com o cursor perto,
 *             fecha mais (a lente reage à luz). A leitura f/ acompanha.
 *   08.2      os rastros vazados saem de trás do logotipo, linha por linha;
 *             a textura do app corre por dentro da moldura
 *   08.3      a estrela gira com o scroll e pulsa quando o cursor passa
 */
import { gsap, ScrollTrigger, reduced, coarse, BLUR, DUR, STAGGER } from '../../core/motion.js'
import { splitLines } from '../../core/split.js'
import { createIris } from '../../core/iris.js'

const STOPS = ['1.4', '2', '2.8', '4', '5.6', '8', '11', '16', '22']

export function initApoio() {
  const root = document.querySelector('.apoio')
  if (!root) return

  // ---------- 08.1 Diafragma ----------
  const stage = root.querySelector('.dia__stage')
  const fEl = root.querySelector('[data-fstop]')
  const iris = createIris({ blades: 6, open: 0.94, closed: 0.1, turn: 70 })
  stage.append(iris.el)

  let shown = -1
  const read = (k) => {
    const i = Math.round(Math.min(1, Math.max(0, k)) * (STOPS.length - 1))
    if (i === shown) return
    shown = i
    fEl.textContent = `f/${STOPS[i]}`
  }

  if (reduced) {
    iris.set(0.38)
    read(0.38)
    return
  }

  const st = { scroll: 0.15, near: 0, k: 0.15 }
  const target = () => Math.min(1, st.scroll + st.near * 0.38)

  const diaST = ScrollTrigger.create({
    trigger: root.querySelector('.dia'),
    start: 'top bottom',
    end: 'bottom top',
    onUpdate: (self) => {
      st.scroll = 0.08 + self.progress * 0.6
      gsap.set(iris.el, { rotate: self.progress * 38 })
    },
  })

  if (!coarse) {
    let box = null
    const measure = () => (box = stage.getBoundingClientRect())
    window.addEventListener('pointermove', (e) => {
      if (!diaST.isActive) return
      if (!box) measure()
      const cx = box.left + box.width / 2
      const cy = box.top + box.height / 2
      const d = Math.hypot(e.clientX - cx, e.clientY - cy) / (box.width * 0.5)
      st.near = Math.max(0, Math.min(1, 1.35 - d))
    }, { passive: true })
    window.addEventListener('scroll', () => (box = null), { passive: true })
    window.addEventListener('resize', () => (box = null))
  }

  // Suaviza no ticker só enquanto a lente está na tela
  const tick = () => {
    if (!diaST.isActive) return
    const t = target()
    if (Math.abs(t - st.k) < 0.0005) return
    st.k += (t - st.k) * 0.1
    iris.set(st.k)
    read(st.k)
  }
  gsap.ticker.add(tick)
  iris.set(st.k)
  read(st.k)

  // Entrada: a lente abre do quase fechado e o conjunto assenta
  gsap.fromTo(iris.el, { scale: 0.82, opacity: 0 }, {
    scale: 1,
    opacity: 1,
    duration: DUR.xl,
    ease: 'focus',
    scrollTrigger: { trigger: stage, start: 'top 85%', once: true },
  })

  // ---------- Título ----------
  const title = root.querySelector('.apoio__title')
  const lines = splitLines(title, { mask: 'lines', linesClass: 'm-line' }).lines
  gsap.set(lines, { yPercent: 105, filter: `blur(${BLUR * 0.6}px)` })
  ScrollTrigger.create({
    trigger: title,
    start: 'top 82%',
    once: true,
    onEnter: () => gsap.to(lines, { yPercent: 0, filter: 'blur(0px)', duration: DUR.l, stagger: STAGGER.line, clearProps: 'filter' }),
  })

  // ---------- 08.2 Eco: os rastros saem de trás, linha por linha ----------
  const rows = [...root.querySelectorAll('.eco__row')]
  const ecoTl = gsap.timeline({ defaults: { ease: 'glide' } })
  rows.forEach((row, i) => {
    const [far, near] = row.querySelectorAll('.eco__ghost')
    const solid = row.querySelector('.eco__solid')
    const at = i * 0.22
    ecoTl.fromTo(solid, { x: 120, opacity: 0 }, { x: 0, opacity: 1, duration: 0.7 }, at)
    ecoTl.fromTo(near, { x: 0 }, { x: -120, duration: 1 }, at + 0.15)
    ecoTl.fromTo(far, { x: 0 }, { x: -240, duration: 1.1 }, at + 0.2)
  })
  ScrollTrigger.create({ trigger: root.querySelector('.eco__stack'), start: 'top 88%', end: 'bottom 55%', scrub: 0.7, animation: ecoTl })

  // A tela do app corre por trás da moldura (só a parte das etiquetas)
  const frame = root.querySelector('.tags__frame')
  const img = frame.querySelector('img')
  gsap.fromTo(
    img,
    { y: 0 },
    {
      y: () => -Math.max(0, img.offsetHeight * 0.7 - frame.offsetHeight),
      ease: 'none',
      scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
    },
  )
  gsap.fromTo(frame, { clipPath: 'inset(12% 8% 12% 8% round 2rem)' }, {
    clipPath: 'inset(0% 0% 0% 0% round 1.5rem)',
    ease: 'none',
    scrollTrigger: { trigger: frame, start: 'top 95%', end: 'top 45%', scrub: 0.6 },
  })

  // ---------- 08.3 Estrela ----------
  const mark = root.querySelector('.star__mark')
  const glyph = mark.querySelector('.star__glyph')
  const trail = mark.querySelector('.star__trail')
  gsap.fromTo(glyph, { scale: 0.3, filter: `blur(${BLUR}px)` }, {
    scale: 1,
    filter: 'blur(0px)',
    duration: DUR.l,
    ease: 'focus',
    clearProps: 'filter',
    scrollTrigger: { trigger: mark, start: 'top 80%', once: true },
  })
  const spin = gsap.timeline({ defaults: { ease: 'none' } })
  spin.fromTo(glyph, { rotate: -45 }, { rotate: 45 }, 0)
  spin.fromTo(trail, { rotate: 20, scale: 1.05 }, { rotate: -25, scale: 1.32 }, 0)
  ScrollTrigger.create({ trigger: mark, start: 'top bottom', end: 'bottom top', scrub: 0.8, animation: spin })

  if (!coarse) {
    const pop = () => gsap.fromTo(glyph, { scale: 1 }, { scale: 1.12, duration: 0.25, yoyo: true, repeat: 1, ease: 'focus' })
    mark.addEventListener('pointerenter', pop)
  }
}
