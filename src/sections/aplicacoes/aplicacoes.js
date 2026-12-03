/**
 * 10 · Aplicações
 *   abertura  a moldura do símbolo 3D abre até a borda e o vídeo recua
 *   painéis   palco pinado; cada mockup entra por um corte a 15° (a inclinação
 *             do logotipo) e o vídeo assenta do zoom. Só o painel da frente toca.
 *   app       três telas sobem em velocidades diferentes
 *   filme     as pranchas correm na horizontal enquanto a página desce
 */
import { gsap, ScrollTrigger, reduced, small, BLUR, DUR, STAGGER } from '../../core/motion.js'
import { splitLines } from '../../core/split.js'
import { loadVideo, playVideo, pauseVideo } from '../../core/media.js'

const TAN = Math.tan((15 * Math.PI) / 180)

export function initAplicacoes() {
  const root = document.querySelector('.apl')
  if (!root) return

  if (reduced) {
    root.classList.add('is-static')
    return
  }

  // ---------- Título ----------
  const title = root.querySelector('.apl__title')
  const lines = splitLines(title, { mask: 'lines', linesClass: 'm-line' }).lines
  gsap.set(lines, { yPercent: 105, filter: `blur(${BLUR * 0.6}px)` })
  ScrollTrigger.create({
    trigger: title,
    start: 'top 82%',
    once: true,
    onEnter: () => gsap.to(lines, { yPercent: 0, filter: 'blur(0px)', duration: DUR.l, stagger: STAGGER.line, clearProps: 'filter' }),
  })

  // ---------- Abertura ----------
  const frame = root.querySelector('.apl__hero-frame')
  const heroTl = gsap.timeline({ defaults: { ease: 'none' } })
  heroTl
    .fromTo(frame, { clipPath: 'inset(16% 22% 16% 22% round 2.5rem)' }, { clipPath: 'inset(0% 0% 0% 0% round 1.5rem)' }, 0)
    .fromTo(frame.querySelector('video'), { scale: 1.3 }, { scale: 1 }, 0)
  ScrollTrigger.create({ trigger: frame, start: 'top bottom', end: 'center 55%', scrub: 0.6, animation: heroTl })

  // ---------- Painéis ----------
  const stage = root.querySelector('.apl__stage')
  const panels = [...root.querySelectorAll('.panel')]
  const videos = panels.map((p) => p.querySelector('video'))

  // Corte diagonal: a borda esquerda do painel é uma reta a 15°, que corre da direita para a esquerda
  const clipFor = (p) => {
    const w = stage.clientWidth
    const h = stage.clientHeight
    const x = (1 - p) * (w + h * TAN) // borda no topo
    return `polygon(${x}px 0px, ${w}px 0px, ${w}px ${h}px, ${x - h * TAN}px ${h}px)`
  }
  const wipes = panels.map(() => ({ p: 0 }))

  const tl = gsap.timeline({ defaults: { ease: 'glide' } })
  panels.forEach((panel, i) => {
    const text = panel.querySelectorAll('.panel__text > *')
    const media = panel.querySelector('.panel__media')
    const video = videos[i]
    if (i === 0) return
    const at = i - 1
    gsap.set(panel, { clipPath: clipFor(0) })
    tl.to(wipes[i], { p: 1, duration: 1, onUpdate: () => (panel.style.clipPath = clipFor(wipes[i].p)) }, at)
    tl.fromTo(video, { scale: 1.35 }, { scale: 1, duration: 1.1, ease: 'focus' }, at)
    tl.fromTo(media, { xPercent: 18, rotate: 4 }, { xPercent: 0, rotate: 0, duration: 1, ease: 'focus' }, at)
    tl.fromTo(text, { y: 50, opacity: 0, filter: `blur(${BLUR}px)` }, { y: 0, opacity: 1, filter: 'blur(0px)', duration: 0.6, stagger: 0.08, ease: 'focus' }, at + 0.35)
    // o painel de trás recua um pouco enquanto é coberto
    tl.to(panels[i - 1].querySelector('.panel__media'), { scale: 0.9, opacity: 0.4, duration: 1 }, at)
  })
  tl.to({}, { duration: 0.35 })

  let front = 0
  let inView = false
  const sync = () => {
    const i = Math.min(panels.length - 1, Math.max(0, Math.floor(tl.time() + 0.45)))
    front = i
    videos.forEach((v, k) => (inView && k === i ? playVideo(v) : pauseVideo(v)))
    if (videos[i + 1]) loadVideo(videos[i + 1])
  }
  tl.eventCallback('onUpdate', () => {
    const i = Math.min(panels.length - 1, Math.max(0, Math.floor(tl.time() + 0.45)))
    if (i !== front) sync()
  })

  ScrollTrigger.create({ trigger: stage, start: 'top 250%', once: true, onEnter: () => loadVideo(videos[0]) })
  ScrollTrigger.create({
    trigger: stage,
    start: 'top top',
    end: () => `+=${innerHeight * (panels.length - 1) * (small ? 0.8 : 1)}`,
    pin: true,
    scrub: 0.8,
    animation: tl,
    invalidateOnRefresh: true,
    onRefresh: () => panels.forEach((p, i) => i && (p.style.clipPath = clipFor(wipes[i].p))),
  })

  // Visível = o espaço inteiro do pin na tela. Usa o pin-spacer (criado acima), que já inclui
  // o tempo em que o palco fica preso; o palco sozinho sairia de cena no meio do pin.
  ScrollTrigger.create({
    trigger: stage.parentElement,
    start: 'top bottom',
    end: 'bottom top',
    onToggle: (self) => {
      inView = self.isActive
      sync()
    },
  })

  // ---------- App: três velocidades ----------
  const speeds = { a: [8, -10], b: [22, -22], c: [-4, 6] }
  for (const k in speeds) {
    const el = root.querySelector(`.phone--${k}`)
    gsap.fromTo(el, { yPercent: speeds[k][0] }, {
      yPercent: speeds[k][1],
      ease: 'none',
      scrollTrigger: { trigger: root.querySelector('.app__phones'), start: 'top bottom', end: 'bottom top', scrub: true },
    })
  }

  // ---------- Filme ----------
  const film = root.querySelector('.film')
  const track = film.querySelector('.film__track')
  gsap.fromTo(track, { x: () => innerWidth * 0.25 }, {
    x: () => -(track.scrollWidth - innerWidth),
    ease: 'none',
    scrollTrigger: { trigger: film, start: 'top bottom', end: 'bottom top', scrub: 0.5, invalidateOnRefresh: true },
  })
}
