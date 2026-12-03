/**
 * Cursor-visor: quatro colchetes de foco seguem o ponteiro.
 * Sobre links, botões e [data-af] os colchetes "travam" no elemento,
 * como o autofoco travando no assunto. Clique = obturador (aperta e volta).
 * Desligado em telas de toque.
 */
import { gsap, coarse, reduced } from './motion.js'

const SIZE = 34
const PAD = 8
const TARGETS = 'a, button, [data-af], input, label'

export function initCursor() {
  if (coarse || !window.matchMedia('(pointer: fine)').matches) return

  const el = document.querySelector('.cursor')
  const dot = document.querySelector('.cursor__dot')
  const label = el?.querySelector('.cursor__label')
  if (!el || !dot) return
  document.documentElement.classList.add('has-cursor')

  const pos = { x: innerWidth / 2, y: innerHeight / 2 }
  const box = { x: pos.x - SIZE / 2, y: pos.y - SIZE / 2, w: SIZE, h: SIZE }
  let locked = null
  const k = reduced ? 1 : 0.2

  addEventListener('pointermove', (e) => {
    pos.x = e.clientX
    pos.y = e.clientY
    dot.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`
    el.classList.add('is-visible')
    dot.classList.add('is-visible')
  }, { passive: true })

  document.addEventListener('pointerleave', () => {
    el.classList.remove('is-visible')
    dot.classList.remove('is-visible')
  })

  document.addEventListener('pointerover', (e) => {
    const t = e.target.closest(TARGETS)
    if (t === locked) return
    locked = t
    el.classList.toggle('is-locked', !!t)
    const text = t?.dataset.cursor
    el.classList.toggle('has-label', !!text)
    if (text && label) label.textContent = text
    gsap.to(dot, { scale: t ? 0 : 1, duration: 0.3 })
  })

  addEventListener('pointerdown', () => gsap.to(el, { scale: 0.82, duration: 0.12, ease: 'shutter' }))
  addEventListener('pointerup', () => gsap.to(el, { scale: 1, duration: 0.5, ease: 'focus' }))

  gsap.ticker.add(() => {
    let tx, ty, tw, th
    if (locked && locked.isConnected) {
      const r = locked.getBoundingClientRect()
      tx = r.left - PAD
      ty = r.top - PAD
      tw = r.width + PAD * 2
      th = r.height + PAD * 2
    } else {
      tx = pos.x - SIZE / 2
      ty = pos.y - SIZE / 2
      tw = th = SIZE
    }
    box.x += (tx - box.x) * k
    box.y += (ty - box.y) * k
    box.w += (tw - box.w) * k
    box.h += (th - box.h) * k
    el.style.transform = `translate3d(${box.x}px, ${box.y}px, 0)`
    el.style.width = `${box.w}px`
    el.style.height = `${box.h}px`
  })
}
