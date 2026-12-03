/**
 * Tokens de motion: fonte única de curvas, durações e staggers.
 * O boot registra as curvas no GSAP (CustomEase) e escreve as mesmas
 * curvas como variáveis CSS (--ease-*, --dur-*), para hovers em CSS.
 *
 * As três curvas vêm da câmera:
 *  focus   : a lente acha o foco rápido e assenta devagar (entradas, reveals)
 *  shutter : o obturador é seco e simétrico (cliques, íris, cortes)
 *  glide   : o trilho de câmera, contínuo (travessias, preenchimentos)
 */
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { CustomEase } from 'gsap/CustomEase'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin'

gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase, DrawSVGPlugin, MorphSVGPlugin)

const mq = (q) => window.matchMedia(q).matches

export const reduced = mq('(prefers-reduced-motion: reduce)')
export const coarse = mq('(pointer: coarse)')
export const small = mq('(max-width: 760px)')

export const EASE = {
  focus: [0.16, 1, 0.3, 1],
  shutter: [0.76, 0, 0.24, 1],
  glide: [0.65, 0.05, 0.36, 1],
}

export const DUR = { xs: 0.18, s: 0.42, m: 0.8, l: 1.2, xl: 1.8 }

export const STAGGER = { char: 0.022, word: 0.045, line: 0.11, item: 0.08 }

/** Desfoque de partida do "foco" (menor no celular: blur custa caro). */
export const BLUR = small ? 7 : 14

/** Subida de partida dos textos, em em: acompanha o tamanho da fonte. */
export const RISE = 0.32

export function initMotion() {
  const root = document.documentElement.style
  for (const [name, b] of Object.entries(EASE)) {
    CustomEase.create(name, b.join(','))
    root.setProperty(`--ease-${name}`, `cubic-bezier(${b.join(', ')})`)
  }
  for (const [name, d] of Object.entries(DUR)) root.setProperty(`--dur-${name}`, `${d}s`)

  gsap.defaults({ ease: 'focus', duration: DUR.m })
  ScrollTrigger.config({ ignoreMobileResize: true })
  if (reduced) document.documentElement.classList.add('is-reduced')
}

export { gsap, ScrollTrigger, SplitText }
