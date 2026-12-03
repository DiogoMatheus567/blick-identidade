/**
 * Tom da página: cada seção declara a cor de fundo que quer (data-tone) e o fundo
 * da página inteira desliza até ela quando a seção chega ao meio da tela.
 * As seções são transparentes, então a troca de cor não tem emenda.
 * A barra do navegador no celular (theme-color) acompanha.
 */
import { gsap, ScrollTrigger, reduced } from './motion.js'

let setter = null

/** Uma seção pinada pode trocar o tom por dentro (ex.: um ticket por cor). */
export function setTone(tone) {
  setter?.(tone)
}

export function initTone() {
  const html = document.documentElement
  const meta = document.querySelector('meta[name="theme-color"]')
  let current = null

  const set = (setter = (tone) => {
    if (tone === current) return
    current = tone
    gsap.to(html, { backgroundColor: tone, duration: reduced ? 0 : 0.9, ease: 'glide', overwrite: 'auto' })
    meta?.setAttribute('content', tone)
  })

  document.querySelectorAll('[data-tone]').forEach((s) =>
    ScrollTrigger.create({
      trigger: s,
      start: 'top 55%',
      end: 'bottom 55%',
      onToggle: (self) => self.isActive && set(s.dataset.tone),
    }),
  )
}
