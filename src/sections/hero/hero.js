/**
 * 01 · Hero
 * Entrada (chamada pelo loader quando a íris abre): o wordmark chega rápido da
 * esquerda, desfocado, e os ecos atrás dele alcançam o logo e se escondem nele.
 * Scroll: o wordmark acelera para a direita e os ecos ficam para trás, cada um
 * num ritmo (parallax): o rastro se abre e a aurora segue acesa no fundo.
 */
import { gsap, reduced, small } from '../../core/motion.js'
import { focusIn } from '../../core/reveal.js'

// Ecos em repouso: alinhados com o logo, camuflados no contorno dele
const REST = [0, 0, 0]
const ALPHA = [0.55, 0.3, 0.14]

export function initHero() {
  const root = document.querySelector('.hero')
  if (!root) return { intro() {} }

  const aurora = root.querySelector('.hero__aurora')
  const media = root.querySelector('.hero__media')
  const main = root.querySelector('.hero__word--main')
  const echoes = [...root.querySelectorAll('.hero__word--echo')]
  const top = root.querySelector('.hero__top')
  const foot = root.querySelector('.hero__foot')
  const index = root.querySelector('.hero__index')
  const tagline = root.querySelector('.hero__tagline')
  const note = root.querySelector('.hero__note')
  const exif = root.querySelectorAll('.hero__exif span')
  const cue = root.querySelector('.hero__cue')


  gsap.set(echoes, { xPercent: (i) => REST[i], opacity: (i) => ALPHA[i] })

  if (!reduced) {
    gsap.set(main, { xPercent: -16, opacity: 0, filter: `blur(${small ? 6 : 16}px)` })
    gsap.set(echoes, { xPercent: (i) => -34 - i * 20, opacity: 0 })
    gsap.set([index, ...exif, cue], { opacity: 0 })
    gsap.set(aurora, { scale: 1.14, opacity: 0 })
  }

  function intro() {
    if (reduced) {
      ;[tagline, note].forEach((el) => gsap.set(el, { autoAlpha: 1 }))
      return
    }
    gsap
      .timeline()
      .to(aurora, { scale: 1, opacity: 0.5, duration: 2.4 }, 0)
      .to(main, { xPercent: 0, opacity: 1, filter: 'blur(0px)', duration: 1.25, clearProps: 'filter' }, 0.12)
      .to(echoes, { xPercent: (i) => REST[i], opacity: (i) => ALPHA[i], duration: 1.7, stagger: 0.07 }, 0.08)
      .to(index, { opacity: 1, duration: 0.6, ease: 'none' }, 0.5)
      .add(focusIn(tagline, { from: 'start' }), 0.5)
      .add(focusIn(note, { type: 'lines', stagger: 0.14 }), 0.7)
      .to(exif, { opacity: 1, duration: 0.4, stagger: 0.09, ease: 'none' }, 0.9)
      .to(cue, { opacity: 1, duration: 0.6 }, 1.1)
  }

  if (!reduced) {
    gsap
      .timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: 0.5 },
      })
      .to(main, { xPercent: 12 }, 0)
      .to(echoes, { xPercent: (i) => 12 - (i + 1) * 13, opacity: (i) => Math.min(1, ALPHA[i] * 1.5) }, 0)
      .to(media, { scale: 1.16 }, 0)
      .to([top, foot], { opacity: 0, y: -60 }, 0)
  }

  return { intro }
}
