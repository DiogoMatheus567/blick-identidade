/**
 * Vídeos sob demanda. Nenhum vídeo baixa com a página: a fonte só entra quando
 * ele chega perto da tela, e ele só toca enquanto está visível.
 *
 *   <video data-media="/media/mock-garrafa" data-auto muted loop playsinline preload="none" poster="...">
 *
 * data-media é a base do nome: o celular recebe "-720.mp4", o resto recebe
 * "-1080.webm" com "-1080.mp4" de reserva. Sem data-auto, a seção controla
 * (loadVideo / playVideo / pauseVideo). Com movimento reduzido, fica o pôster.
 */
import { reduced, small } from './motion.js'

const loaded = new WeakSet()

export function loadVideo(v) {
  if (!v || loaded.has(v)) return
  loaded.add(v)
  const base = v.dataset.media
  const list = small
    ? [[`${base}-720.mp4`, 'video/mp4']]
    : [
        [`${base}-1080.webm`, 'video/webm'],
        [`${base}-1080.mp4`, 'video/mp4'],
      ]
  for (const [src, type] of list) {
    const s = document.createElement('source')
    s.src = src
    s.type = type
    v.append(s)
  }
  v.load()
}

export function playVideo(v) {
  if (!v || reduced) return
  loadVideo(v)
  const p = v.play()
  if (p) p.catch(() => {})
}

export function pauseVideo(v) {
  if (v && !v.paused) v.pause()
}

/** Liga todos os video[data-media][data-auto]: carrega perto, toca só visível. */
export function initAutoVideos(scope = document) {
  const vids = scope.querySelectorAll('video[data-media][data-auto]')
  if (!vids.length) return
  const near = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return
        loadVideo(e.target)
        near.unobserve(e.target)
      }),
    { rootMargin: '120% 0px' },
  )
  const seen = new IntersectionObserver(
    (entries) => entries.forEach((e) => (e.isIntersecting ? playVideo(e.target) : pauseVideo(e.target))),
    { threshold: 0.12 },
  )
  vids.forEach((v) => {
    near.observe(v)
    seen.observe(v)
  })
}
