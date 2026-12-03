/**
 * 11 · Uso
 *   11.1  provador de versões: a versão nova entra por cima num corte a 15°
 *   11.2  a área de respiro abre do logo para fora e as medidas x acendem
 *   11.3  a escada de tamanhos desce até o mínimo
 *   11.4  provador de erros: cada botão aplica um erro; o risco violeta atravessa
 */
import { gsap, ScrollTrigger, reduced, BLUR, DUR, STAGGER } from '../../core/motion.js'
import { splitLines } from '../../core/split.js'

const TAN = Math.tan((15 * Math.PI) / 180)

export function initUso() {
  const root = document.querySelector('.uso')
  if (!root) return

  // ---------- 11.1 Versões ----------
  const stage = root.querySelector('.ver__stage')
  const layers = [...stage.querySelectorAll('.ver__tile')]
  const chips = [...root.querySelectorAll('.vchip')]
  const nameEl = root.querySelector('[data-ver-name]')
  let top = 0 // camada que está na frente
  let busy = null

  const paint = (layer, chip) => {
    const svg = layer.querySelector('svg')
    const use = svg.querySelector('use')
    layer.style.background = chip.dataset.bg
    svg.style.fill = chip.dataset.fill
    use.setAttribute('href', chip.dataset.mark || '#wm')
    svg.setAttribute('viewBox', chip.dataset.vb || '0 0 687.18 215.92')
    svg.style.width = chip.dataset.mark ? '54%' : '64%'
  }
  const clipFor = (p) => {
    const w = stage.clientWidth
    const h = stage.clientHeight
    const x = (1 - p) * (w + h * TAN)
    return `polygon(${x}px 0px, ${w + 2}px 0px, ${w + 2}px ${h}px, ${x - h * TAN}px ${h}px)`
  }

  paint(layers[0], chips[0])
  layers[1].style.visibility = 'hidden'

  chips.forEach((chip) =>
    chip.addEventListener('click', () => {
      if (chip.getAttribute('aria-pressed') === 'true') return
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)))
      nameEl.textContent = chip.dataset.name
      const next = layers[1 - top]
      const prev = layers[top]
      paint(next, chip)
      busy?.progress(1)
      next.style.visibility = 'visible'
      next.style.zIndex = 2
      prev.style.zIndex = 1
      top = 1 - top
      if (reduced) {
        next.style.clipPath = 'none'
        prev.style.visibility = 'hidden'
        return
      }
      const w = { p: 0 }
      next.style.clipPath = clipFor(0)
      busy = gsap.timeline({ onComplete: () => { prev.style.visibility = 'hidden'; next.style.clipPath = 'none' } })
      busy.to(w, { p: 1, duration: 0.85, ease: 'shutter', onUpdate: () => (next.style.clipPath = clipFor(w.p)) }, 0)
      busy.fromTo(next.querySelector('svg'), { scale: 0.94, x: 40 }, { scale: 1, x: 0, duration: 1, ease: 'focus' }, 0.1)
      busy.to(prev.querySelector('svg'), { x: -30, duration: 0.85, ease: 'shutter' }, 0)
      busy.set(prev.querySelector('svg'), { x: 0 })
    }),
  )

  // ---------- 11.4 Não faça ----------
  const dStage = root.querySelector('.dont__stage')
  const dUse = dStage.querySelector('.dont__wm use')
  const verdict = root.querySelector('[data-verdict]')
  const errs = [...root.querySelectorAll('.dont__list button')]
  errs.forEach((btn) =>
    btn.addEventListener('click', () => {
      const on = btn.getAttribute('aria-pressed') !== 'true'
      errs.forEach((b) => b.setAttribute('aria-pressed', String(on && b === btn)))
      const err = on ? btn.dataset.err : ''
      dStage.dataset.err = err
      dStage.classList.toggle('is-wrong', on)
      dUse.setAttribute('href', err === 'nodot' ? '#wm-np' : '#wm')
      const label = btn.textContent.replace(/^\d+/, '').trim()
      verdict.textContent = on ? `Errado: ${label.toLowerCase()}` : 'Assim está certo'
      if (!reduced && on) gsap.fromTo(dStage, { x: -8 }, { x: 0, duration: 0.5, ease: 'elastic.out(1, 0.35)' })
    }),
  )

  if (reduced) return

  // ---------- Título ----------
  const title = root.querySelector('.uso__title')
  const lines = splitLines(title, { mask: 'lines', linesClass: 'm-line' }).lines
  gsap.set(lines, { yPercent: 105, filter: `blur(${BLUR * 0.6}px)` })
  ScrollTrigger.create({
    trigger: title,
    start: 'top 82%',
    once: true,
    onEnter: () => gsap.to(lines, { yPercent: 0, filter: 'blur(0px)', duration: DUR.l, stagger: STAGGER.line, clearProps: 'filter' }),
  })

  // Provador entra num corte a 15°, como as trocas
  const enter = { p: 0 }
  layers[0].style.clipPath = clipFor(0)
  gsap.to(enter, {
    p: 1,
    duration: 1.1,
    ease: 'shutter',
    onUpdate: () => (layers[0].style.clipPath = clipFor(enter.p)),
    onComplete: () => (layers[0].style.clipPath = 'none'),
    scrollTrigger: { trigger: stage, start: 'top 80%', once: true },
  })
  gsap.from(chips, { y: 16, opacity: 0, duration: DUR.m, stagger: 0.05, ease: 'focus', scrollTrigger: { trigger: stage, start: 'top 70%', once: true } })

  // ---------- 11.2 Respiro ----------
  root.querySelectorAll('.resp__fig').forEach((fig) => {
    const area = fig.querySelector('.resp__area')
    const xs = fig.querySelectorAll('.resp__x > *')
    const tl = gsap.timeline({ scrollTrigger: { trigger: fig, start: 'top 78%', once: true } })
    tl.fromTo(fig.querySelector('.resp__mark'), { opacity: 0, filter: `blur(${BLUR}px)` }, { opacity: 1, filter: 'blur(0px)', duration: DUR.m, ease: 'focus', clearProps: 'filter' })
      .fromTo(area, { scale: 0.72, opacity: 0, transformOrigin: '50% 50%' }, { scale: 1, opacity: 1, duration: DUR.l, ease: 'focus' }, 0.2)
      .fromTo(xs, { scale: 0, opacity: 0, transformOrigin: '50% 50%' }, { scale: 1, opacity: 1, duration: 0.5, stagger: 0.05, ease: 'back.out(2)' }, 0.65)
  })

  // ---------- 11.3 Escada ----------
  root.querySelectorAll('.ladder').forEach((ladder) => {
    gsap.from(ladder.children, {
      y: 30,
      opacity: 0,
      filter: `blur(${BLUR * 0.5}px)`,
      duration: DUR.m,
      stagger: 0.09,
      ease: 'focus',
      clearProps: 'filter',
      scrollTrigger: { trigger: ladder, start: 'top 85%', once: true },
    })
  })
}
