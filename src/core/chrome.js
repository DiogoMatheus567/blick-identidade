/**
 * Chrome global: contador de "frames" (seção atual) e diafragma de progresso,
 * que fecha conforme a página avança. Também liga o magnetismo dos botões.
 */
import { gsap, ScrollTrigger, coarse, reduced } from './motion.js'
import { createIris } from './iris.js'

export function initChrome() {
  const num = document.querySelector('[data-frame-num]')
  const name = document.querySelector('[data-frame-name]')
  const total = document.querySelector('[data-frame-total]')
  const sections = [...document.querySelectorAll('[data-section]')]
  if (total) total.textContent = '/13'

  let current = null
  const show = (s) => {
    if (!num || s === current) return
    const dir = current && sections.indexOf(s) < sections.indexOf(current) ? -1 : 1
    current = s
    const next = document.createElement('span')
    next.textContent = s.dataset.section
    // Rolagem rápida troca várias seções antes da animação acabar: só o número
    // que estava na tela sai animado; os que ainda estavam em trânsito somem já.
    const olds = [...num.children]
    const prev = olds.pop()
    olds.forEach((o) => {
      gsap.killTweensOf(o)
      o.remove()
    })
    num.append(next)
    name.textContent = s.dataset.title ?? ''
    if (reduced || !prev) return prev?.remove()
    gsap.killTweensOf(prev)
    gsap.fromTo(next, { yPercent: 100 * dir }, { yPercent: 0, duration: 0.6, ease: 'shutter' })
    gsap.to(prev, { yPercent: -100 * dir, duration: 0.6, ease: 'shutter', onComplete: () => prev.remove() })
  }

  // Começa na primeira; se a página abrir já rolada, o gatilho ativo corrige no refresh.
  if (sections[0]) show(sections[0])
  sections.forEach((s) =>
    ScrollTrigger.create({
      trigger: s,
      start: 'top 55%',
      end: 'bottom 55%',
      onToggle: (self) => self.isActive && show(s),
    }),
  )

  // Diafragma de progresso
  const holder = document.querySelector('[data-progress-iris]')
  const pct = document.querySelector('[data-progress-pct]')
  if (holder) {
    const iris = createIris({ className: 'progress__iris' })
    holder.replaceWith(iris.el)
    ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        iris.set(self.progress)
        if (pct) pct.textContent = String(Math.round(self.progress * 100)).padStart(2, '0')
      },
    })
  }

  initMagnetic()
}

/** Magnetismo sutil: o elemento puxa em direção ao ponteiro, até 28% da distância. */
function initMagnetic() {
  if (coarse || reduced) return
  document.querySelectorAll('[data-magnetic]').forEach((el) => {
    const strength = parseFloat(el.dataset.magnetic) || 0.28
    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'focus' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'focus' })
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect()
      xTo((e.clientX - (r.left + r.width / 2)) * strength)
      yTo((e.clientY - (r.top + r.height / 2)) * strength)
    })
    el.addEventListener('pointerleave', () => {
      xTo(0)
      yTo(0)
    })
  })
}
