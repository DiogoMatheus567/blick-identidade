/**
 * 13 · Fim
 *   logotipo  entra num corte a 15°, de baixo para cima no scroll
 *   pin       o diafragma fecha a tela; quando fecha, sobra o ponto Chartreuse
 *   créditos  os textos da prancha 21 entram em foco (data-focus)
 */
import { gsap, ScrollTrigger, reduced, small, BLUR } from '../../core/motion.js'
import { createIris } from '../../core/iris.js'

const TAN = Math.tan((15 * Math.PI) / 180)

export function initFim() {
  const root = document.querySelector('.fim')
  if (!root) return

  if (reduced) {
    root.classList.add('is-static')
    return
  }

  const stage = root.querySelector('.fim__stage')
  const wm = root.querySelector('.fim__wm')
  const tag = root.querySelector('.fim__tag')
  const dot = root.querySelector('.fim__dot')

  // ---------- Logotipo: corte a 15° ----------
  const clipFor = (p) => {
    const w = wm.clientWidth // caixa sem transformação: o recorte vive no espaço do próprio elemento
    const h = wm.clientHeight
    const x = p * (w + h * TAN)
    return `polygon(-2px -2px, ${x}px -2px, ${x - h * TAN}px ${h + 2}px, -2px ${h + 2}px)`
  }
  const wipe = { p: 0 }
  wm.style.clipPath = clipFor(0)
  gsap.to(wipe, {
    p: 1,
    ease: 'none',
    onUpdate: () => (wm.style.clipPath = clipFor(wipe.p)),
    scrollTrigger: { trigger: stage, start: 'top 85%', end: 'top 15%', scrub: 0.6 },
  })
  gsap.fromTo(tag, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'focus', scrollTrigger: { trigger: stage, start: 'top 30%', once: true } })

  // ---------- Diafragma que fecha ----------
  const iris = createIris({ open: 1, closed: 0.002, turn: 60 })
  root.querySelector('.fim__iris').append(iris.el)
  const seams = iris.el.querySelector('.iris__seams')
  const sizeIris = () => {
    const w = stage.clientWidth
    const h = stage.clientHeight
    const side = (Math.hypot(w, h) / Math.cos(Math.PI / 6)) * 1.04
    gsap.set(iris.el, { width: side, height: side, left: (w - side) / 2, top: (h - side) / 2 })
  }
  sizeIris()
  ScrollTrigger.addEventListener('refreshInit', sizeIris)
  const ir = { k: 0 }
  const drawIris = () => {
    iris.set(ir.k)
    seams.style.opacity = (4 * ir.k * (1 - ir.k) * 0.8).toFixed(3)
  }
  drawIris()

  const tl = gsap.timeline({ defaults: { ease: 'none' } })
  tl.to(wm, { scale: 0.92, filter: `blur(${BLUR * 0.5}px)`, duration: 1 }, 0)
  tl.to(tag, { autoAlpha: 0, duration: 0.3 }, 0)
  tl.to(ir, { k: 1, duration: 1, ease: 'shutter', onUpdate: drawIris }, 0.1)
  tl.fromTo(dot, { scale: 0 }, { scale: 1, duration: 0.35, ease: 'back.out(2.2)' }, 0.95)
  tl.to({}, { duration: 0.4 })

  ScrollTrigger.create({
    trigger: stage,
    start: 'top top',
    end: () => `+=${innerHeight * (small ? 1.2 : 1.5)}`,
    pin: true,
    scrub: 0.8,
    animation: tl,
    invalidateOnRefresh: true,
    onRefresh: () => (wm.style.clipPath = clipFor(wipe.p)),
  })
}
