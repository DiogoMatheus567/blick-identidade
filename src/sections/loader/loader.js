/**
 * 00 · Loader "Obturador"
 *  1. o vídeo faz o dolly-in até a lente; os colchetes do visor fecham, o contador de foco sobe
 *  2. clique: flash de um frame, o quadro congela (a foto foi tirada)
 *  3. o centro da lente vira o ponto limão; o "b" se desenha em volta dele
 *  4. o ponto vira íris: abre um furo que revela o site, e o anel limão some no caminho
 * Segunda visita na sessão: só os passos 3 e 4 (~1 s). Reduced motion: fade.
 */
import { gsap, reduced, small } from '../../core/motion.js'

const KEY = 'blick:intro'
const FPS = 24
const RATE = 1.5 // velocidade do dolly-in
const CLICK_AT = 2.6 // segundo do vídeo em que a lente já está fechada no quadro: o clique acontece aqui

const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const pad = (n, l = 2) => String(Math.floor(n)).padStart(l, '0')

export function runLoader({ onReveal } = {}) {
  const el = document.querySelector('[data-loader]')
  if (!el) {
    onReveal?.()
    return Promise.resolve()
  }

  const $ = (s) => el.querySelector(s)
  const video = $('.loader__video')
  const shade = $('.loader__shade')
  const frame = $('.loader__frame')
  const hud = $('.loader__hud')
  const counter = $('[data-counter]')
  const timecode = $('[data-timecode]')
  const body = $('.loader__body')
  const dot = $('.loader__dot')
  const ring = $('.loader__ring')
  const flash = $('.loader__flash')

  const fonts = document.fonts?.ready ?? Promise.resolve()
  const seen = sessionStorage.getItem(KEY) === '1'
  try { sessionStorage.setItem(KEY, '1') } catch {}

  return new Promise((resolve) => {
    let revealed = false
    const reveal = () => {
      if (revealed) return
      revealed = true
      onReveal?.()
    }
    const finish = () => {
      gsap.ticker.remove(tick)
      el.remove()
      resolve()
    }

    if (reduced) {
      fonts.then(() => {
        reveal()
        gsap.to(el, { opacity: 0, duration: 0.5, ease: 'none', onComplete: finish })
      })
      return
    }

    // ---------- Geometria ----------
    const W = innerWidth
    const H = innerHeight
    const dotBox = dot.getBoundingClientRect()
    const r = dotBox.width / 2
    const cx = W / 2
    const cy = H / 2
    const m = Math.min(W, H) * 0.045
    const F = { x: m, y: m, w: W - m * 2, h: H - m * 2 }
    const mid = { x: W * 0.2, y: H * 0.16, w: W * 0.6, h: H * 0.68 }
    const lockSize = r * 3.2
    const lock = { x: cx - lockSize / 2, y: cy - lockSize / 2, w: lockSize, h: lockSize }
    const applyFrame = () => {
      frame.style.setProperty('--fx', `${F.x}px`)
      frame.style.setProperty('--fy', `${F.y}px`)
      frame.style.setProperty('--fw', `${F.w}px`)
      frame.style.setProperty('--fh', `${F.h}px`)
    }
    applyFrame()
    gsap.set(dot, { scale: 0 })

    // ---------- HUD ----------
    const C = { v: 0 }
    const renderCount = () => (counter.textContent = pad(C.v, 3))
    function tick() {
      const t = video.currentTime || 0
      timecode.textContent = `00:00:${pad(t)}:${pad((t % 1) * FPS)}`
    }
    gsap.ticker.add(tick)

    // ---------- Abertura da íris (comum às duas versões) ----------
    const open = () => {
      const S = { hole: 0, ring: r }
      const max = Math.hypot(W / 2, H / 2) + 60
      const apply = () => {
        el.style.setProperty('--hole', `${S.hole}px`)
        el.style.setProperty('--ring', `${S.ring}px`)
      }
      return gsap
        .timeline()
        .add(() => {
          apply()
          el.classList.add('is-opening')
          gsap.set(ring, { opacity: 1 })
          gsap.set(dot, { opacity: 0 })
          reveal()
        })
        .to(S, { hole: max, ring: 0, duration: 1.0, ease: 'shutter', onUpdate: apply })
        .to(frame, { opacity: 0, duration: 0.25, ease: 'none' }, 0)
        .add(finish)
    }

    // ---------- Segunda visita: só ponto, "b" e íris ----------
    if (seen) {
      gsap.set([hud, frame], { opacity: 0 })
      video.remove()
      fonts.then(() => {
        gsap
          .timeline()
          .to(dot, { scale: 1, duration: 0.4 })
          .fromTo(body, { opacity: 1, drawSVG: '0%' }, { drawSVG: '100%', duration: 0.4, ease: 'glide' }, 0.05)
          .to(body, { fillOpacity: 1, strokeOpacity: 0, duration: 0.25 }, 0.3)
          .add(open(), 0.6)
      })
      return
    }

    // ---------- Primeira visita ----------
    const webm = video.canPlayType('video/webm; codecs="vp9"') !== ''
    video.src = small ? '/media/lens-intro-720.mp4' : webm ? '/media/lens-intro-1080.webm' : '/media/lens-intro-1080.mp4'
    video.load()

    // Pré-rolagem enquanto o vídeo e as fontes carregam
    const preroll = gsap.to(C, { v: 18, duration: 1.4, ease: 'glide', onUpdate: renderCount })
    const canPlay = new Promise((res) => {
      if (video.readyState >= 3) return res()
      video.addEventListener('canplaythrough', res, { once: true })
      video.addEventListener('error', res, { once: true })
    })

    Promise.all([fonts, Promise.race([canPlay, wait(3000)])]).then(() => {
      preroll.kill()
      const base = C.v
      video.playbackRate = RATE
      video.play().catch(() => {})

      // O foco abre junto com o dolly-in; o contador segue o tempo real do vídeo,
      // então o clique sempre cai no quadro da lente fechada, em qualquer conexão.
      gsap
        .timeline()
        .fromTo(video, { scale: 1.08, filter: 'blur(8px) brightness(0.6)' }, { scale: 1, filter: 'blur(0px) brightness(1)', duration: 1.3 }, 0)
        .to(F, { ...mid, duration: CLICK_AT / RATE, ease: 'focus', onUpdate: applyFrame }, 0)

      let clicked = false
      const follow = () => {
        const p = Math.min(1, (video.currentTime || 0) / CLICK_AT)
        C.v = Math.max(C.v, base + (100 - base) * p)
        renderCount()
        if (p >= 1) click()
      }
      gsap.ticker.add(follow)
      const fallback = setTimeout(() => click(), 4200)

      function click() {
        if (clicked) return
        clicked = true
        gsap.ticker.remove(follow)
        clearTimeout(fallback)
        C.v = 100
        renderCount()
        video.pause()

        gsap
          .timeline()
          .to(flash, { opacity: 0.85, duration: 0.05, ease: 'none' }, 0)
          .to(flash, { opacity: 0, duration: 0.5 }, 0.05)
          .to(shade, { opacity: 0.88, duration: 0.55 }, 0)
          .to(video, { scale: 1.035, duration: 0.5, ease: 'shutter' }, 0)
          .to(hud, { opacity: 0, duration: 0.3, ease: 'none' }, 0.1)
          .to(dot, { scale: 1, duration: 0.45 }, 0)
          .to(F, { ...lock, duration: 0.5, ease: 'shutter', onUpdate: applyFrame }, 0)
          .to(frame, { color: '#8fff00', duration: 0.2, ease: 'none' }, 0)
          // O "b" nasce em volta do ponto
          .fromTo(body, { opacity: 1, drawSVG: '0%' }, { drawSVG: '100%', duration: 0.5, ease: 'glide' }, 0.1)
          .to(body, { fillOpacity: 1, strokeOpacity: 0, duration: 0.3 }, 0.48)
          .add(open(), 0.9)
      }
    })
  })
}
