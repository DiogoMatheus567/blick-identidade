/**
 * Blick · Identidade visual
 * Boot: tokens de motion > scroll (parado) > chrome e cursor > seções > loader > libera o scroll.
 */
import './styles/index.css'
import { initMotion, ScrollTrigger } from './core/motion.js'
import { initScroll } from './core/scroll.js'
import { initReveals } from './core/reveal.js'
import { initCursor } from './core/cursor.js'
import { initChrome } from './core/chrome.js'
import { initTone } from './core/tone.js'
import { runLoader } from './sections/loader/loader.js'
import { initHero } from './sections/hero/hero.js'
import { initProposito } from './sections/proposito/proposito.js'
import { initCenas } from './sections/cenas/cenas.js'
import { initConstrucao } from './sections/construcao/construcao.js'
import { initSimbolo } from './sections/simbolo/simbolo.js'
import { initCores } from './sections/cores/cores.js'
import { initTipografia } from './sections/tipografia/tipografia.js'
import { initApoio } from './sections/apoio/apoio.js'
import { initCaras } from './sections/caras/caras.js'
import { initAplicacoes } from './sections/aplicacoes/aplicacoes.js'
import { initUso } from './sections/uso/uso.js'
import { initFuturo } from './sections/futuro/futuro.js'
import { initFim } from './sections/fim/fim.js'
import { initAutoVideos } from './core/media.js'

// O loader sempre começa no topo: o navegador não restaura a posição do scroll.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
window.scrollTo(0, 0)

initMotion()
const scroll = initScroll()
initCursor()

const hero = initHero()

runLoader({ onReveal: () => hero.intro() }).then(() => {
  scroll.start()
  // Seções na ordem da página (os pins precisam existir antes dos gatilhos que vêm depois deles)
  initProposito()
  initCenas()
  initConstrucao()
  initSimbolo()
  initCores()
  initTipografia()
  initApoio()
  initCaras()
  initAplicacoes()
  initUso()
  initFuturo()
  initFim()
  initChrome()
  initTone()
  initReveals()
  initAutoVideos()
  ScrollTrigger.refresh()
})

// Só em desenvolvimento: atalho para os testes pularem direto para uma seção.
if (import.meta.env.DEV) window.__blick = { scroll, ScrollTrigger }
