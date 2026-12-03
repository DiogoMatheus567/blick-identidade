/**
 * 07 · Tipografia
 *   07.1  as letras de BEBAS NEUE sobem de uma fenda em ordem aleatória (scrub)
 *         e a palavra desliza de leve no sentido da leitura
 *   07.2  régua de pesos: o scroll varre de Thin a Black até o visitante pegar
 *         a régua; dali em diante quem manda é ele (arrastar ou setas do teclado)
 *   07.3  a página se monta: guias descem, depois título, apoio, texto e legenda,
 *         e a lista ao lado acende junto
 */
import { gsap, ScrollTrigger, SplitText, reduced, BLUR, DUR, STAGGER } from '../../core/motion.js'
import { splitLines } from '../../core/split.js'

const WEIGHTS = [100, 200, 300, 400, 500, 600, 700, 800, 900]
const NAMES = ['Thin', 'ExtraLight', 'Light', 'Regular', 'Medium', 'SemiBold', 'Bold', 'ExtraBold', 'Black']
// Itálicos que existem na pasta; os outros pesos caem no itálico mais próximo (regra do CSS)
const ITALIC = { 100: 300, 200: 300, 300: 300, 400: 400, 500: 500, 600: 700, 700: 700, 800: 900, 900: 900 }

export function initTipografia() {
  const root = document.querySelector('.tipo')
  if (!root) return

  // ---------- Régua de pesos (funciona com ou sem animação) ----------
  const word = root.querySelector('.gont__word')
  const input = root.querySelector('.ruler__input')
  const thumb = root.querySelector('.ruler__thumb')
  const ticks = [...root.querySelectorAll('.ruler__ticks li')]
  const nameEl = root.querySelector('.gont__name')
  const valEl = root.querySelector('.gont__val')
  const italicBtn = root.querySelector('.gont__italic')
  let italic = false
  let idx = 3
  let touched = false

  const apply = (i, animate = true) => {
    idx = i
    const w = italic ? ITALIC[WEIGHTS[i]] : WEIGHTS[i]
    const base = NAMES[WEIGHTS.indexOf(w)]
    const name = italic ? (w === 400 ? 'Itálico' : `${base} Itálico`) : base
    word.style.fontWeight = w
    word.style.fontStyle = italic ? 'italic' : 'normal'
    nameEl.textContent = name
    valEl.textContent = w
    input.value = i
    input.setAttribute('aria-valuetext', `${name}, ${w}`)
    ticks.forEach((t, k) => {
      t.classList.toggle('is-on', k === i)
      t.classList.toggle('is-off', italic && ITALIC[WEIGHTS[k]] !== WEIGHTS[k])
    })
    gsap.to(thumb, { left: `${(i / 8) * 100}%`, duration: animate && !reduced ? 0.45 : 0, ease: 'focus', overwrite: true })
  }

  input.addEventListener('pointerdown', () => (touched = true))
  input.addEventListener('keydown', () => (touched = true))
  input.addEventListener('input', () => {
    touched = true
    apply(Number(input.value))
  })
  italicBtn.addEventListener('click', () => {
    italic = !italic
    italicBtn.setAttribute('aria-pressed', String(italic))
    apply(idx)
  })
  apply(3, false)

  // ---------- Hierarquia: a lista aponta o trecho da página ----------
  const notes = [...root.querySelectorAll('.hier__notes li')]
  const parts = [...root.querySelectorAll('.page [data-n]')]
  const hot = (n) => parts.forEach((p) => p.classList.toggle('is-hot', p.dataset.n === n))
  notes.forEach((li) => {
    li.addEventListener('pointerenter', () => hot(li.dataset.n))
    li.addEventListener('pointerleave', () => hot(null))
  })

  if (reduced) {
    notes.forEach((n) => n.classList.add('is-on'))
    return
  }

  // ---------- Título ----------
  const title = root.querySelector('.tipo__title')
  const lines = splitLines(title, { mask: 'lines', linesClass: 'm-line' }).lines
  gsap.set(lines, { yPercent: 105, filter: `blur(${BLUR * 0.6}px)` })
  ScrollTrigger.create({
    trigger: title,
    start: 'top 82%',
    once: true,
    onEnter: () => gsap.to(lines, { yPercent: 0, filter: 'blur(0px)', duration: DUR.l, stagger: STAGGER.line, clearProps: 'filter' }),
  })

  // ---------- 07.1 Bebas ----------
  const bebas = root.querySelector('.bebas__word')
  const chars = SplitText.create(bebas.firstElementChild, { type: 'chars', charsClass: 'b-char', mask: 'chars' }).chars
  gsap.set(chars, { yPercent: 104 })
  gsap.to(chars, {
    yPercent: 0,
    ease: 'none',
    stagger: { each: 0.05, from: 'random' },
    scrollTrigger: { trigger: bebas, start: 'top 94%', end: 'top 42%', scrub: 0.6 },
  })
  gsap.fromTo(
    bebas.firstElementChild,
    { xPercent: 2.5 },
    { xPercent: -2.5, ease: 'none', scrollTrigger: { trigger: bebas, start: 'top bottom', end: 'bottom top', scrub: true } },
  )

  // ---------- 07.2 Gontserrat: o scroll varre os pesos até alguém pegar a régua ----------
  gsap.fromTo(word, { opacity: 0, filter: `blur(${BLUR}px)`, y: 30 }, {
    opacity: 1,
    filter: 'blur(0px)',
    y: 0,
    duration: DUR.l,
    clearProps: 'filter',
    scrollTrigger: { trigger: word, start: 'top 86%', once: true },
  })
  ScrollTrigger.create({
    trigger: root.querySelector('.gont'),
    start: 'top 70%',
    end: 'bottom 30%',
    onUpdate: (self) => {
      if (touched) return
      const i = Math.round(self.progress * 8)
      if (i !== idx) apply(i)
    },
  })

  // ---------- 07.3 A página se monta ----------
  const page = root.querySelector('.page')
  const guides = page.querySelectorAll('.page__guides i')
  const steps = ['1', '2', '3', '4'].map((n) => parts.find((p) => p.dataset.n === n))
  const AT = (k) => 0.55 + k * 0.5
  gsap.set(guides, { scaleY: 0 })
  gsap.set(steps, { opacity: 0, y: 36, filter: `blur(${BLUR}px)` })

  const tl = gsap.timeline({ defaults: { ease: 'focus' } })
  tl.to(guides, { scaleY: 1, duration: 0.8, stagger: 0.07, ease: 'glide' }, 0)
  steps.forEach((el, k) => tl.to(el, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.6 }, AT(k)))
  tl.to({}, { duration: 0.3 })
  tl.eventCallback('onUpdate', () => {
    const t = tl.time()
    notes.forEach((li) => li.classList.toggle('is-on', t >= AT(Number(li.dataset.n) - 1) + 0.15))
  })
  ScrollTrigger.create({ trigger: page, start: 'top 78%', end: 'center 52%', scrub: 0.7, animation: tl })
}
