/**
 * Linhas que acompanham a largura.
 *
 * O SplitText divide o texto em linhas uma vez só. Se a janela muda de largura
 * (redimensionar, girar o celular), as quebras ficam velhas: uma linha curta
 * seguida de uma longa. Aqui cada divisão em linhas fica registrada e, quando a
 * largura do elemento muda, é refeita sem perder a animação:
 *   1. as timelines que mexem nessas linhas voltam ao início (sem eventos),
 *      para as linhas antigas mostrarem o estado de partida;
 *   2. o texto é dividido de novo e cada linha nova herda o estado da antiga
 *      na mesma posição relativa;
 *   3. cada tween que mirava as linhas antigas é recriado mirando as novas,
 *      no mesmo ponto da mesma timeline;
 *   4. as timelines voltam ao tempo em que estavam.
 * O array `lines` devolvido é sempre o mesmo objeto, atualizado no lugar, então
 * quem guardou a referência (um onEnter que ainda vai rodar) pega as linhas novas.
 */
import { gsap, ScrollTrigger, SplitText } from './motion.js'

const entries = new Set()
let listening = false

/** Divide `el` em linhas. Mesmas opções do SplitText (type e autoSplit são fixos). */
export function splitLines(el, vars = {}) {
  const entry = { el, vars: { ...vars, type: 'lines', autoSplit: false }, lines: [], split: null, width: 0 }
  cut(entry)
  entries.add(entry)
  listen()
  return { lines: entry.lines }
}

function cut(entry) {
  entry.split = SplitText.create(entry.el, entry.vars)
  entry.lines.length = 0
  entry.lines.push(...entry.split.lines)
  entry.width = entry.el.offsetWidth
}

// O ScrollTrigger já refaz as medidas quando a janela muda; depois dele, as linhas.
function listen() {
  if (listening) return
  listening = true
  ScrollTrigger.addEventListener('refresh', () => {
    let changed = false
    entries.forEach((entry) => {
      if (!entry.el.isConnected) return entries.delete(entry)
      const w = entry.el.offsetWidth
      if (!w || Math.abs(w - entry.width) < 1) return
      resplit(entry)
      changed = true
    })
    // Linhas novas podem mudar alturas: mede de novo (na segunda vez nada muda).
    if (changed) requestAnimationFrame(() => ScrollTrigger.refresh())
  })
}

const top = (anim) => {
  let r = anim
  while (r.parent && r.parent !== gsap.globalTimeline) r = r.parent
  return r
}

const readState = (el) => ({
  yPercent: gsap.getProperty(el, 'yPercent'),
  y: gsap.getProperty(el, 'y'),
  opacity: el.style.opacity,
  filter: el.style.filter,
  visibility: el.style.visibility,
})

const writeState = (el, s) => {
  gsap.set(el, { yPercent: s.yPercent, y: s.y })
  el.style.opacity = s.opacity
  el.style.filter = s.filter
  el.style.visibility = s.visibility
}

function resplit(entry) {
  const old = entry.lines.slice()
  if (!old.length) return cut(entry)

  // 1. timelines no começo
  const tweens = gsap.getTweensOf(old)
  const roots = new Map()
  tweens.forEach((tw) => {
    const r = top(tw)
    if (!roots.has(r)) roots.set(r, r.totalTime())
  })
  roots.forEach((_, r) => r.totalTime(0, true))

  // 2. divide de novo e passa o estado
  const states = old.map(readState)
  entry.split.revert()
  cut(entry)
  const fresh = entry.lines
  const last = fresh.length - 1
  fresh.forEach((line, i) => {
    const k = last > 0 ? Math.round((i * (old.length - 1)) / last) : 0
    writeState(line, states[k])
  })

  // 3. tweens apontando para as linhas novas
  tweens.forEach((tw) => {
    let swapped = false
    const targets = []
    tw.targets().forEach((t) => {
      if (!old.includes(t)) targets.push(t)
      else if (!swapped) {
        targets.push(...fresh)
        swapped = true
      }
    })
    const parent = tw.parent
    const nested = parent && parent !== gsap.globalTimeline
    const start = tw.startTime()
    const paused = tw.paused()
    const { parent: _p, delay: _d, ...vars } = tw.vars
    if (nested) delete vars.paused
    tw.kill()
    const next = gsap.to(targets, vars)
    if (nested) parent.add(next, start)
    else {
      if (paused) next.pause()
      roots.set(next, roots.get(tw) ?? 0)
      roots.delete(tw)
    }
  })

  // 4. de volta ao tempo de antes
  roots.forEach((time, r) => r.totalTime(time, true))
}
