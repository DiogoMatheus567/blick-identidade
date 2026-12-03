/**
 * Reveal de foco: o blur reveal do site é sempre lido como "a lente achando foco".
 * Texto sai desfocado, transparente e um pouco abaixo, e assenta nítido.
 *
 * Uso no HTML:
 *   data-focus="words|lines|chars|block"   tipo de divisão (padrão: words)
 *   data-focus-from="start|center|end|edges|random"   origem do stagger
 *   data-focus-delay="0.2"
 *   data-focus-start="top 80%"             gatilho do ScrollTrigger
 *   data-focus-scrub                       amarra ao scroll em vez de tocar uma vez
 *   data-focus-manual                      a seção chama focusIn() quando quiser
 */
import { gsap, ScrollTrigger, SplitText, reduced, BLUR, RISE, DUR, STAGGER } from './motion.js'
import { splitLines } from './split.js'

const STAGGER_BY_TYPE = { words: STAGGER.word, lines: STAGGER.line, chars: STAGGER.char }

function splitFor(el, type) {
  if (el._split) return el._split
  // Linhas se refazem quando a largura muda (ver split.js)
  if (type === 'lines') return (el._split = splitLines(el, { linesClass: 'f-line' }))
  const opts = { type: type === 'chars' ? 'words,chars' : type }
  opts[`${type}Class`] = `f-${type.slice(0, -1)}`
  el._split = SplitText.create(el, opts)
  return el._split
}

/** Monta (sem tocar) a animação de foco de um elemento. */
export function focusIn(el, o = {}) {
  const type = o.type ?? el.dataset.focus ?? 'words'
  const from = o.from ?? el.dataset.focusFrom ?? 'start'
  const delay = o.delay ?? parseFloat(el.dataset.focusDelay ?? 0)
  const blur = o.blur ?? BLUR

  gsap.set(el, { autoAlpha: 1 })

  if (reduced) {
    return gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.6, delay, paused: o.paused })
  }

  if (type === 'block') {
    return gsap.fromTo(
      el,
      { opacity: 0, filter: `blur(${blur}px)`, y: 28 },
      { opacity: 1, filter: 'blur(0px)', y: 0, duration: o.duration ?? DUR.l, delay, paused: o.paused, clearProps: 'filter' },
    )
  }

  const targets = splitFor(el, type)[type]
  const tween = gsap.fromTo(
    targets,
    { opacity: 0, filter: `blur(${blur}px)`, y: `${o.rise ?? RISE}em` },
    {
      opacity: 1,
      filter: 'blur(0px)',
      y: 0,
      duration: o.duration ?? DUR.l,
      delay,
      paused: o.paused,
      ease: o.ease ?? 'focus',
      stagger: { each: o.stagger ?? STAGGER_BY_TYPE[type], from },
      onComplete: () => gsap.set(targets, { clearProps: 'filter' }),
    },
  )
  // Em linhas, o tween mora numa timeline: se as linhas forem refeitas, o tween
  // é trocado lá dentro e quem guardou a timeline (um ScrollTrigger) não perde nada.
  if (type !== 'lines') return tween
  tween.paused(false)
  return gsap.timeline({ paused: o.paused }).add(tween)
}

/** Liga todos os [data-focus] (que não sejam manuais) ao scroll. */
export function initReveals(scope = document) {
  scope.querySelectorAll('[data-focus]:not([data-focus-manual])').forEach((el) => {
    const scrub = el.hasAttribute('data-focus-scrub')
    const tween = focusIn(el, { paused: true })
    ScrollTrigger.create({
      trigger: el,
      start: el.dataset.focusStart ?? 'top 86%',
      end: el.dataset.focusEnd ?? 'bottom 45%',
      animation: tween,
      scrub: scrub ? 0.6 : false,
      once: !scrub,
    })
  })
}
