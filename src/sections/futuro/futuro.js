/**
 * 12 · Futuro
 *   linha     pinada em dois tempos. Hoje: a agulha corre das 16h às 04h, o
 *             evento acende e, depois dele, acendem seleção, edição,
 *             organização e envio. Visão de futuro: a agulha volta, as quatro
 *             tarefas deslizam para dentro do evento e viram capturar, enviar,
 *             disponibilizar e vender. O relógio acompanha.
 *   comunidade  os fotógrafos chegam de fora e se juntam em volta da frase
 */
import { gsap, ScrollTrigger, reduced, small, BLUR, DUR, STAGGER } from '../../core/motion.js'
import { splitLines } from '../../core/split.js'

const HOURS = 12 // o eixo vai das 16h às 04h
const pad = (n) => String(n).padStart(2, '0')
const clock = (min) => {
  const m = Math.round(min) % (24 * 60)
  return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`
}

export function initFuturo() {
  const root = document.querySelector('.fut')
  if (!root) return

  if (reduced) {
    root.classList.add('is-static')
    return
  }

  // ---------- Título ----------
  const title = root.querySelector('.fut__title')
  const lines = splitLines(title, { mask: 'lines', linesClass: 'm-line' }).lines
  gsap.set(lines, { yPercent: 105, filter: `blur(${BLUR * 0.6}px)` })
  ScrollTrigger.create({
    trigger: title,
    start: 'top 82%',
    once: true,
    onEnter: () => gsap.to(lines, { yPercent: 0, filter: 'blur(0px)', duration: DUR.l, stagger: STAGGER.line, clearProps: 'filter' }),
  })

  // ---------- Linha do tempo ----------
  const stage = root.querySelector('.fut__stage')
  const axis = root.querySelector('.tl__axis')
  const head = root.querySelector('.tl__head')
  const clockEl = root.querySelector('[data-clock]')
  const mode = root.querySelector('.tl__mode-in')
  const event = root.querySelector('.tl__event')
  const tasks = [...root.querySelectorAll('.tl__task')]
  const words = tasks.map((t) => t.querySelectorAll('.tl__word b'))
  const caps = [...root.querySelectorAll('.tl__cap')]

  const st = { p: 0, min: 16 * 60 }
  const draw = () => {
    gsap.set(head, { x: st.p * axis.clientWidth })
    clockEl.textContent = clock(st.min)
  }
  draw()

  // os blocos acendem da esquerda para a direita por recorte (escala amassaria o texto)
  const SHUT = 'inset(0% 100% 0% 0%)'
  const OPEN = 'inset(0% 0% 0% 0%)'
  gsap.set([event, ...tasks], { clipPath: SHUT })
  gsap.set(caps, { autoAlpha: 0 })

  const SWEEP = 1.6
  const at = (hour) => (SWEEP * hour) / HOURS // hora do eixo (0 = 16h) para tempo da linha
  const tl = gsap.timeline({ defaults: { ease: 'none' } })

  // Hoje
  tl.to(st, { p: 1, min: 28 * 60, duration: SWEEP, onUpdate: draw }, 0)
  tl.to(event, { clipPath: OPEN, duration: at(5) }, at(2))
  tasks.forEach((t, i) => tl.to(t, { clipPath: OPEN, duration: at(1.25) }, at(7 + i * 1.25)))
  tl.fromTo(caps[0], { autoAlpha: 0, y: 24, filter: `blur(${BLUR}px)` }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 0.3, ease: 'focus' }, 0.05)

  // Virada
  const T1 = SWEEP + 0.1
  tl.to(caps[0], { autoAlpha: 0, y: -16, duration: 0.2, ease: 'glide' }, T1)
  tl.to(mode, { yPercent: -50, duration: 0.3, ease: 'shutter' }, T1)
  tl.to(st, { p: 0, min: 16 * 60, duration: 0.3, ease: 'glide', onUpdate: draw }, T1)

  // Visão de futuro
  const T2 = T1 + 0.35
  tl.to(st, { p: 7 / HOURS, min: 23 * 60, duration: 1.3, onUpdate: draw }, T2)
  tasks.forEach((t, i) => {
    tl.to(t, { x: () => (-axis.clientWidth * 5) / HOURS, backgroundColor: '#8fff00', color: '#000000', duration: 0.6, ease: 'focus' }, T2 + 0.1 + i * 0.12)
    tl.to(words[i], { yPercent: -100, duration: 0.4, ease: 'shutter' }, T2 + 0.25 + i * 0.12)
  })
  tl.fromTo(caps[1], { autoAlpha: 0, y: 24, filter: `blur(${BLUR}px)` }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 0.35, ease: 'focus' }, T2 + 0.5)
  tl.to({}, { duration: 0.4 })

  ScrollTrigger.create({
    trigger: stage,
    start: 'top top',
    end: () => `+=${innerHeight * (small ? 2.6 : 3.2)}`,
    pin: true,
    scrub: 0.8,
    animation: tl,
    invalidateOnRefresh: true,
    onRefresh: draw,
  })

  // ---------- Comunidade ----------
  const comm = root.querySelector('.comm')
  const photos = [...comm.querySelectorAll('.ph')]
  const l1 = comm.querySelector('.comm__l1')
  const l2 = comm.querySelector('.comm__l2')
  gsap.set([...photos, l1, l2], { xPercent: -50, yPercent: -50 })
  gsap.set(l2, { autoAlpha: 0 })

  const vec = photos.map((ph) => {
    const cs = getComputedStyle(ph)
    return { x: parseFloat(cs.getPropertyValue('--x')), y: parseFloat(cs.getPropertyValue('--y')), r: parseFloat(cs.getPropertyValue('--r')) }
  })

  const ctl = gsap.timeline({ defaults: { ease: 'focus' } })
  photos.forEach((ph, i) => {
    const v = vec[i]
    ctl.fromTo(ph, {
      x: () => (v.x / 100) * comm.clientWidth * 1.5,
      y: () => (v.y / 100) * comm.clientHeight * 1.7,
      rotation: v.r * 4,
      scale: 1.3,
      opacity: 0,
    }, { x: 0, y: 0, rotation: v.r, scale: 1, opacity: 1, duration: 1 }, i * 0.05)
  })
  ctl.fromTo(l1, { autoAlpha: 0, scale: 0.92, filter: `blur(${BLUR}px)` }, { autoAlpha: 1, scale: 1, filter: 'blur(0px)', duration: 0.6 }, 0.35)
  ctl.to(l1, { autoAlpha: 0, scale: 1.06, filter: `blur(${BLUR}px)`, duration: 0.4, ease: 'glide' }, 1.45)
  ctl.to(photos, { opacity: 0.28, scale: 0.94, duration: 0.5, ease: 'glide' }, 1.45)
  ctl.fromTo(l2, { autoAlpha: 0, y: 30, filter: `blur(${BLUR}px)` }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 0.6 }, 1.7)
  ctl.to({}, { duration: 0.5 })

  ScrollTrigger.create({
    trigger: comm,
    start: 'top top',
    end: () => `+=${innerHeight * (small ? 1.8 : 2.2)}`,
    pin: true,
    scrub: 0.8,
    animation: ctl,
    invalidateOnRefresh: true,
  })
}
