/** Página do sistema de design: amostras vivas dos tokens. */
import '../styles/tokens.css'
import '../styles/fonts.css'
import '../styles/base.css'
import '../styles/type.css'
import '../styles/components.css'
import './sistema.css'
import { initMotion, gsap, EASE, DUR } from '../core/motion.js'
import { focusIn } from '../core/reveal.js'
import { initCursor } from '../core/cursor.js'
import { createIris } from '../core/iris.js'

initMotion()
initCursor()

// Curvas desenhadas a partir dos próprios tokens
const NOTES = {
  focus: 'Entradas e reveals. A lente acha o foco rápido e assenta devagar.',
  shutter: 'Cliques, íris e cortes. Seco e simétrico, como o obturador.',
  glide: 'Travessias e preenchimentos. Contínuo, como um trilho de câmera.',
}
const list = document.querySelector('[data-eases]')
for (const [name, [x1, y1, x2, y2]] of Object.entries(EASE)) {
  const li = document.createElement('li')
  li.innerHTML = `
    <svg viewBox="-6 -6 112 112" aria-hidden="true">
      <path class="ds-ease__grid" d="M0,100H100V0"/>
      <path class="ds-ease__curve" d="M0,100 C${x1 * 100},${100 - y1 * 100} ${x2 * 100},${100 - y2 * 100} 100,0"/>
    </svg>
    <div><p class="t-h3">${name}</p><p class="t-micro is-muted">cubic-bezier(${[x1, y1, x2, y2].join(', ')})</p><p class="t-small">${NOTES[name]}</p>
    <div class="ds-ease__track"><i data-ease="${name}"></i></div></div>`
  list.append(li)
}
document.querySelectorAll('[data-ease]').forEach((dot) => {
  gsap.fromTo(dot, { left: '0%' }, { left: '100%', duration: DUR.l, ease: dot.dataset.ease, repeat: -1, repeatDelay: 0.6, yoyo: true })
})

// Reveal de foco com replay
const demo = document.querySelector('[data-demo-focus]')
let tween = focusIn(demo)
document.querySelector('[data-demo-replay]').addEventListener('click', () => {
  tween.restart()
})

// Diafragma controlado pela régua
const iris = createIris()
document.querySelector('[data-iris]').append(iris.el)
const range = document.querySelector('[data-iris-range]')
const sync = () => iris.set(range.value / 100)
range.addEventListener('input', sync)
sync()

// Magnetismo dos botões
document.querySelectorAll('[data-magnetic]').forEach((el) => {
  const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'focus' })
  const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'focus' })
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect()
    xTo((e.clientX - (r.left + r.width / 2)) * 0.28)
    yTo((e.clientY - (r.top + r.height / 2)) * 0.28)
  })
  el.addEventListener('pointerleave', () => { xTo(0); yTo(0) })
  el.addEventListener('click', (e) => el.getAttribute('href') === '#' && e.preventDefault())
})
