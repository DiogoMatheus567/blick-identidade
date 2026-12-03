/**
 * 06 · Cores
 *   título    linhas sobem da máscara
 *   tickets   palco pinado: cada ticket novo sobe e assenta; os anteriores recuam,
 *             encolhem e escurecem, formando a pilha. A sala (fundo da página)
 *             ganha a luz da cor que está na frente.
 *   HEX       clique copia; o código desliza para "Copiado" e a estrela gira
 *   proporção as faixas crescem com o scroll e os números contam
 *   degradês  os quadros abrem num corte a 15°
 */
import { gsap, ScrollTrigger, reduced, small, BLUR, DUR, STAGGER } from '../../core/motion.js'
import { splitLines } from '../../core/split.js'
import { setTone } from '../../core/tone.js'

export function initCores() {
  const root = document.querySelector('.cores')
  if (!root) return

  const stage = root.querySelector('.cores__stage')
  const list = root.querySelector('.tickets')
  const cards = [...root.querySelectorAll('.tk')]
  const shades = cards.map((c) => c.querySelector('.tk__shade'))
  const status = root.querySelector('[data-copy-status]')

  // ---------- Copiar HEX (vale com ou sem animação) ----------
  root.querySelectorAll('.tk__copy').forEach((btn) =>
    btn.addEventListener('click', async () => {
      const hex = btn.dataset.hex
      try {
        await navigator.clipboard.writeText(hex)
        status.textContent = `${hex} copiado`
      } catch {
        status.textContent = `Não deu para copiar. O código é ${hex}`
      }
      btn.classList.add('is-copied')
      clearTimeout(btn._t)
      btn._t = setTimeout(() => btn.classList.remove('is-copied'), 1500)
      if (reduced) return
      const star = btn.closest('.tk').querySelector('.tk__lens svg')
      gsap.fromTo(star, { rotate: 0, scale: 0.55 }, { rotate: 90, scale: 1, duration: 0.8, ease: 'focus' })
    }),
  )

  if (reduced) {
    root.classList.add('is-static')
    return
  }

  // ---------- Título ----------
  const title = root.querySelector('.cores__title')
  const lines = splitLines(title, { mask: 'lines', linesClass: 'm-line' }).lines
  gsap.set(lines, { yPercent: 105, filter: `blur(${BLUR * 0.6}px)` })
  ScrollTrigger.create({
    trigger: title,
    start: 'top 82%',
    once: true,
    onEnter: () => gsap.to(lines, { yPercent: 0, filter: 'blur(0px)', duration: DUR.l, stagger: STAGGER.line, clearProps: 'filter' }),
  })

  // ---------- Entrada da pilha: o primeiro ticket chega inclinado e assenta ----------
  gsap.fromTo(
    list,
    { yPercent: 14, rotate: small ? 2 : 3 },
    { yPercent: 0, rotate: 0, ease: 'none', scrollTrigger: { trigger: stage, start: 'top bottom', end: 'top top', scrub: 0.6 } },
  )

  // ---------- Pilha (scrub) ----------
  const SHIFT = small ? 2.2 : 3.2 // recuo vertical por camada, em % da altura do ticket
  gsap.set(cards.slice(1), { yPercent: 122, rotate: small ? 2.5 : 4 })

  const tl = gsap.timeline({ defaults: { ease: 'glide' } })
  for (let i = 1; i < cards.length; i++) {
    const t = i - 1
    tl.to(cards[i], { yPercent: 0, rotate: 0, duration: 1 }, t)
    for (let j = 0; j < i; j++) {
      const depth = i - j
      tl.to(cards[j], { scale: 1 - 0.055 * depth, yPercent: -SHIFT * depth, duration: 1 }, t)
      tl.to(shades[j], { opacity: Math.min(0.8, 0.4 * depth), duration: 1 }, t)
      // camadas muito no fundo saem: não aparecem e não custam pintura
      if (depth === 4) tl.to(cards[j], { autoAlpha: 0, duration: 0.3 }, t + 0.7)
    }
  }
  tl.to({}, { duration: 0.4 })

  // A sala troca de cor quando o ticket novo passa de 60% da subida
  const rooms = cards.map((c) => c.dataset.room)
  let room = -1
  let pinned = false
  const applyRoom = (force) => {
    const i = Math.min(cards.length - 1, Math.max(0, Math.floor(tl.time() + 0.4)))
    if (i === room && !force) return
    room = i
    if (pinned) setTone(rooms[i])
  }
  tl.eventCallback('onUpdate', () => applyRoom(false))

  ScrollTrigger.create({
    trigger: stage,
    start: 'top top',
    end: () => `+=${innerHeight * (cards.length - 1) * (small ? 0.75 : 0.9)}`,
    pin: true,
    scrub: 0.8,
    animation: tl,
    invalidateOnRefresh: true,
    onToggle: (self) => {
      pinned = self.isActive
      if (pinned) applyRoom(true)
      else setTone('#000000')
    },
  })

  // ---------- Proporção ----------
  const segs = [...root.querySelectorAll('.mix__seg')]
  const bars = segs.map((s) => s.querySelector('i'))
  const nums = segs.map((s) => s.querySelector('b'))
  const counts = nums.map(() => ({ v: 0 }))
  gsap.set(bars, { scaleX: 0 })
  nums.forEach((n) => (n.textContent = '0%'))
  const mixTl = gsap.timeline({ defaults: { ease: 'glide' } })
  segs.forEach((s, i) => {
    mixTl.to(bars[i], { scaleX: 1, duration: 1 }, i * 0.18)
    mixTl.to(
      counts[i],
      { v: Number(nums[i].dataset.to), duration: 1, onUpdate: () => (nums[i].textContent = `${Math.round(counts[i].v)}%`) },
      i * 0.18,
    )
  })
  ScrollTrigger.create({ trigger: root.querySelector('.mix'), start: 'top 88%', end: 'top 50%', scrub: 0.6, animation: mixTl })

  // ---------- Degradês: corte a 15° ----------
  const tiles = root.querySelectorAll('.grad__tile')
  gsap.set(tiles, { '--x': '0%' })
  gsap.to(tiles, {
    '--x': '120%',
    duration: 1.1,
    ease: 'shutter',
    stagger: 0.14,
    scrollTrigger: { trigger: root.querySelector('.grads'), start: 'top 80%', once: true },
  })
}
