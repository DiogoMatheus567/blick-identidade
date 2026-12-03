/**
 * 03 · Onde a Blick está
 * - título: cada linha sobe de dentro de uma máscara, saindo do desfoque
 * - faixas: loop infinito; o scroll acelera, decide o sentido e inclina um pouco
 *   mais o texto, como rastro de velocidade; paradas quando fora da tela
 * - parallax: as duas faixas correm em sentidos opostos enquanto a seção passa
 */
import { gsap, ScrollTrigger, reduced, BLUR, DUR, STAGGER } from '../../core/motion.js'
import { splitLines } from '../../core/split.js'

export function initCenas() {
  const root = document.querySelector('.cenas')
  if (!root) return

  const title = root.querySelector('.cenas__title')
  const bandEls = [...root.querySelectorAll('[data-band]')]

  // Cada conjunto precisa ser pelo menos tão largo quanto a faixa; depois duplica para o loop.
  const bands = bandEls.map((band) => {
    const track = band.querySelector('.band__track')
    const set = track.querySelector('.band__set')
    const base = set.innerHTML
    for (let i = 0; set.offsetWidth < band.offsetWidth && i < 6; i++) set.insertAdjacentHTML('beforeend', base)
    track.append(set.cloneNode(true))
    return {
      band,
      track,
      set,
      dir: Number(band.dataset.dir) || -1,
      speed: Number(band.dataset.speed) || 70, // px/s em velocidade de cruzeiro
      x: 0,
      setX: gsap.quickSetter(track, 'x', 'px'),
      setSkew: gsap.quickSetter(track, 'skewX', 'deg'),
    }
  })

  if (reduced) return

  // ---------- Título ----------
  const lines = splitLines(title, { mask: 'lines', linesClass: 'm-line' }).lines
  gsap.set(lines, { yPercent: 105, filter: `blur(${BLUR * 0.6}px)` })
  ScrollTrigger.create({
    trigger: title,
    start: 'top 82%',
    once: true,
    onEnter: () =>
      gsap.to(lines, { yPercent: 0, filter: 'blur(0px)', duration: DUR.l, stagger: STAGGER.line, clearProps: 'filter' }),
  })

  // ---------- Loop das faixas ----------
  let width = bands.map((b) => b.set.offsetWidth)
  const measure = () => (width = bands.map((b) => b.set.offsetWidth))
  ScrollTrigger.addEventListener('refreshInit', measure)

  let active = false
  let scrollDir = 1
  let boost = 0
  let vel = 1

  ScrollTrigger.create({
    trigger: root,
    start: 'top bottom',
    end: 'bottom top',
    onToggle: (self) => (active = self.isActive),
    onUpdate: (self) => {
      scrollDir = self.direction
      boost = Math.max(boost, Math.min(Math.abs(self.getVelocity()) / 240, 7))
    },
  })

  const clampSkew = gsap.utils.clamp(-9, 9)
  gsap.ticker.add((time, dt) => {
    if (!active) return
    boost *= 0.9
    vel += (scrollDir * (1 + boost) - vel) * 0.08
    const step = Math.min(dt, 50) / 1000
    bands.forEach((b, i) => {
      const w = width[i]
      const move = b.dir * vel // em "velocidades de cruzeiro", com sinal
      b.x = gsap.utils.wrap(-w, 0, b.x + move * b.speed * step)
      b.setX(b.x)
      b.setSkew(clampSkew(-(move - Math.sign(move)) * 1.6))
    })
  })

  // ---------- Parallax de entrada ----------
  gsap.fromTo(
    bandEls[0],
    { xPercent: 5 },
    { xPercent: -5, ease: 'none', scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: true } },
  )
  gsap.fromTo(
    bandEls[1],
    { xPercent: -7 },
    { xPercent: 4, ease: 'none', scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: true } },
  )
}
