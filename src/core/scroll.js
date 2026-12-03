/**
 * Scroll suave (Lenis) sincronizado com o ScrollTrigger pelo ticker do GSAP.
 * Começa parado: o loader libera quando termina.
 */
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { gsap, ScrollTrigger, reduced } from './motion.js'

let lenis = null

export function initScroll() {
  if (!reduced) {
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, touchMultiplier: 1.4 })
    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.add((t) => lenis.raf(t * 1000))
    gsap.ticker.lagSmoothing(0)
    lenis.stop()
  }

  // Âncoras internas passam pelo Lenis (mesma inércia do scroll).
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]')
    if (!a) return
    const id = a.getAttribute('href')
    const target = id.length > 1 ? document.querySelector(id) : document.body
    if (!target) return
    e.preventDefault()
    if (lenis) lenis.scrollTo(target, { duration: 1.6, easing: (x) => 1 - Math.pow(1 - x, 4) })
    else target.scrollIntoView()
    if (target.tabIndex < 0 && id.length > 1) target.setAttribute('tabindex', '-1')
    target.focus({ preventScroll: true })
  })

  return {
    start() {
      document.documentElement.classList.remove('is-loading')
      lenis?.start()
      ScrollTrigger.refresh()
    },
    get lenis() {
      return lenis
    },
  }
}
