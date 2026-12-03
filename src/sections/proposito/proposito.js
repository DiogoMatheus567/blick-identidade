/**
 * 02 · Propósito
 * Beat 1, pinado e amarrado ao scroll:
 *   1. a primeira frase sai do desfoque palavra a palavra
 *   2. rack focus: a segunda frase foca e a primeira recua (fica um pouco mole e apagada)
 *   3. o marca-texto limão corre sob "potencializar", na inclinação do logotipo
 *   4. a nota foca, e a régua de foco termina no infinito
 * Beat 2: os pilares sobem em escada, do degrau de baixo para o de cima.
 */
import { gsap, ScrollTrigger, SplitText, reduced, small, BLUR, DUR, STAGGER } from '../../core/motion.js'
import { splitLines } from '../../core/split.js'

export function initProposito() {
  const root = document.querySelector('.proposito')
  if (!root) return

  const stage = root.querySelector('.proposito__stage')
  const [line1, line2] = root.querySelectorAll('.proposito__line')
  const mark = root.querySelector('.hl')
  const note = root.querySelector('.proposito__note')
  const track = root.querySelector('.fscale__track')
  const window_ = root.querySelector('.fscale__window')
  const pillars = root.querySelectorAll('.pilares__list li')

  if (reduced) {
    gsap.set(mark, { '--hl': 1, color: '#000' })
    return
  }

  const words1 = SplitText.create(line1, { type: 'words', wordsClass: 'f-word' }).words
  const words2 = SplitText.create(line2, { type: 'words', wordsClass: 'f-word' }).words
  const noteLines = splitLines(note, { linesClass: 'f-line' }).lines

  // Fora de foco: o texto já está lá, como um fantasma, antes de o scroll focar.
  const ghost = { opacity: 0.1, filter: `blur(${BLUR}px)`, y: '0.14em' }
  const sharp = { opacity: 1, filter: 'blur(0px)', y: 0, ease: 'focus' }
  gsap.set([...words1, ...words2], ghost)
  gsap.set(noteLines, { opacity: 0, filter: `blur(${BLUR * 0.6}px)`, y: 16 })

  // A régua leva o "0,5" até o índice no começo e o "∞" no fim.
  const marks = track.children
  const toIndex = (el) => window_.offsetWidth / 2 - (el.offsetLeft + el.offsetWidth / 2)
  gsap.set(track, { x: () => toIndex(marks[0]) })

  const tl = gsap.timeline({ defaults: { duration: 1.2 } })
  tl.to(words1, { ...sharp, stagger: 0.32 }, 0)
    // rack focus
    .to(words1, { opacity: 0.46, filter: 'blur(1.6px)', duration: 2, ease: 'glide', stagger: 0.04 }, 3)
    .to(words2, { ...sharp, stagger: 0.32 }, 3)
    // marca-texto
    .to(mark, { '--hl': 1, duration: 1.1, ease: 'glide' }, 5.4)
    .to(mark, { color: '#000', duration: 0.4, ease: 'none' }, 5.75)
    // nota
    .to(noteLines, { opacity: 1, filter: 'blur(0px)', y: 0, stagger: 0.25, duration: 1.4 }, 6.4)
    // régua de foco: perto no começo, infinito quando a frase do propósito assenta
    .to(track, { x: () => toIndex(marks[marks.length - 1]), duration: 6.2, ease: 'none' }, 0)
    .to({}, { duration: 0.8 }) // respiro antes de soltar o pin

  ScrollTrigger.create({
    trigger: stage,
    start: 'top top',
    end: () => `+=${innerHeight * (small ? 1.1 : 1.5)}`,
    pin: true,
    scrub: 0.8,
    animation: tl,
    invalidateOnRefresh: true,
    onLeave: () => gsap.set([...words1, ...words2, ...noteLines], { clearProps: 'filter' }),
  })

  // Beat 2: a escada se monta de baixo para cima, cada degrau subindo ao longo dos 15°.
  gsap.set(pillars, { opacity: 0, filter: `blur(${BLUR}px)`, x: '-0.16em', y: '0.6em' })
  ScrollTrigger.create({
    trigger: root.querySelector('.pilares__list'),
    start: 'top 78%',
    once: true,
    onEnter: () =>
      gsap.to(pillars, {
        opacity: 1,
        filter: 'blur(0px)',
        x: 0,
        y: 0,
        duration: DUR.l,
        stagger: { each: STAGGER.line, from: 'end' },
        clearProps: 'filter,transform',
      }),
  })
}
