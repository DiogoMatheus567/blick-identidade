/**
 * Diafragma de 6 lâminas em SVG, o elemento de apoio da marca (pranchas 2, 5 e 12).
 * A abertura é um hexágono que encolhe e gira; cada lâmina continua um lado
 * do hexágono até o aro, como num diafragma de verdade.
 *
 *   const iris = createIris({ blades: 6 })
 *   el.append(iris.el)
 *   iris.set(0)   // aberto
 *   iris.set(1)   // fechado
 */
const NS = 'http://www.w3.org/2000/svg'
const R = 50

export function createIris({ blades = 6, open = 0.9, closed = 0.05, turn = 70, className = '' } = {}) {
  const svg = document.createElementNS(NS, 'svg')
  svg.setAttribute('viewBox', `${-R} ${-R} ${R * 2} ${R * 2}`)
  svg.setAttribute('class', `iris ${className}`.trim())
  svg.setAttribute('aria-hidden', 'true')

  const fill = document.createElementNS(NS, 'path')
  fill.setAttribute('class', 'iris__blades')
  const seams = document.createElementNS(NS, 'path')
  seams.setAttribute('class', 'iris__seams')
  const rim = document.createElementNS(NS, 'circle')
  rim.setAttribute('class', 'iris__rim')
  rim.setAttribute('r', R)
  svg.append(fill, seams, rim)

  const ring = `M${R},0A${R},${R} 0 1 1 ${-R},0A${R},${R} 0 1 1 ${R},0Z`
  const f = (n) => n.toFixed(2)

  function set(t) {
    const k = Math.min(1, Math.max(0, t))
    const r = R * (open + (closed - open) * k)
    const rot = (-90 + turn * k) * (Math.PI / 180)
    const v = []
    for (let i = 0; i < blades; i++) {
      const a = rot + (i * Math.PI * 2) / blades
      v.push([r * Math.cos(a), r * Math.sin(a)])
    }
    fill.setAttribute('d', `${ring}M${v.map((p) => p.map(f).join(',')).join('L')}Z`)

    // Cada lâmina: a reta do lado (Vi -> Vi+1) prolongada até o aro.
    let d = ''
    for (let i = 0; i < blades; i++) {
      const [x0, y0] = v[i]
      const [x1, y1] = v[(i + 1) % blades]
      const dx = x1 - x0
      const dy = y1 - y0
      const a = dx * dx + dy * dy
      const b = 2 * (x0 * dx + y0 * dy)
      const c = x0 * x0 + y0 * y0 - R * R
      const s = (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a)
      d += `M${f(x1)},${f(y1)}L${f(x0 + s * dx)},${f(y0 + s * dy)}`
    }
    seams.setAttribute('d', d)
  }

  set(0)
  return { el: svg, set }
}
