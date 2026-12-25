import * as THREE from 'three'

export const FONT = 'Unbounded, Rubik, sans-serif'
export const PLAYER_COLORS = ['#ff6b4a', '#3fa7ff', '#ffc93c', '#5fd06f', '#c77dff', '#ff7eb6', '#2ed9c3', '#f3f0e6']
export const OPTION_COLORS = ['#e5484d', '#2f7de1', '#e2a30f', '#2c9f5b']
export const LETTERS = ['A', 'B', 'C', 'D']

function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 4294967296
  }
}

function canvasTexture(size: number, draw: (g: CanvasRenderingContext2D, s: number) => void, color = true) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  draw(c.getContext('2d')!, size)
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.anisotropy = 16
  if (color) t.colorSpace = THREE.SRGBColorSpace
  return t
}

/** Колова кладка з каменю: малюється одразу на весь диск платформи. */
export function stoneDisc(bump: boolean) {
  // На телефонах 4096 зайве навантаження на пам'ять
  const size = matchMedia('(pointer:coarse)').matches ? 2048 : 4096
  const u = size / 2048
  const rnd = seeded(7)
  return canvasTexture(size, (g, s) => {
    const m = s / 2
    g.fillStyle = bump ? '#000' : '#2b2630'
    g.fillRect(0, 0, s, s)
    const rings = 13
    for (let r = 0; r < rings; r++) {
      const r0 = (r / rings) * m
      const r1 = ((r + 1) / rings) * m
      const n = Math.max(6, Math.round(((r0 + r1) / u) * 0.0215))
      const off = rnd() * 6
      for (let i = 0; i < n; i++) {
        const pad = (3.5 * u) / Math.max(r1, 60 * u)
        const a0 = off + (i / n) * Math.PI * 2 + pad
        const a1 = off + ((i + 1) / n) * Math.PI * 2 - pad
        const l = rnd()
        const gold = r === 4 || r === 11
        g.fillStyle = bump
          ? `hsl(0 0% ${70 + l * 25}%)`
          : gold ? `hsl(${34 + l * 6} 42% ${43 + l * 9}%)` : `hsl(${258 + l * 30} ${8 + l * 7}% ${44 + l * 14}%)`
        g.beginPath()
        g.arc(m, m, r1 - 3 * u, a0, a1)
        g.arc(m, m, r0 + 3 * u, a1, a0, true)
        g.fill()
      }
    }
    // Зерно й потертості
    for (let i = 0; i < 26000 * u * u; i++) {
      g.fillStyle = `rgba(${rnd() > 0.5 ? '255,240,220' : '20,10,30'},${rnd() * 0.12})`
      const z = 1 + rnd() * 4
      g.fillRect(rnd() * s, rnd() * s, z, z)
    }
  }, !bump)
}

export function wood() {
  const rnd = seeded(3)
  return canvasTexture(1024, (g, px) => {
    const s = 256
    g.scale(px / s, px / s)
    g.fillStyle = '#9a6a3f'
    g.fillRect(0, 0, s, s)
    for (let i = 0; i < 420; i++) {
      g.strokeStyle = `rgba(${rnd() > 0.55 ? '60,30,12' : '225,170,110'},${0.08 + rnd() * 0.22})`
      g.lineWidth = 0.25 + rnd() * 1.6
      const x = rnd() * s
      const k = rnd() * 9
      g.beginPath()
      for (let y = 0; y <= s; y += 16) g.lineTo(x + Math.sin((y / s) * Math.PI * 2) * k, y)
      g.stroke()
    }
  })
}

/**
 * Злиток: литий метал із подряпинами, на верхній грані рамка й клеймо.
 * kind: колір, рельєф або шорсткість.
 */
export function ingot(kind: 'color' | 'bump' | 'rough', stamp: boolean) {
  const rnd = seeded(stamp ? 11 : 23)
  return canvasTexture(1024, (g, px) => {
    // Малюємо в пропорціях грані, щоб літери не розтягнуло
    const W = 1024
    const H = stamp ? 460 : 340
    g.scale(px / W, px / H)
    const pick = (color: string, bump: string, rough: string) => (kind === 'color' ? color : kind === 'bump' ? bump : rough)
    g.fillStyle = pick('#ffcb3c', '#9a9a9a', '#5c5c5c')
    g.fillRect(0, 0, W, H)
    // Плями лиття
    for (let i = 0; i < 90; i++) {
      const x = rnd() * W
      const y = rnd() * H
      const q = 30 + rnd() * 130
      const r = g.createRadialGradient(x, y, 0, x, y, q)
      const up = rnd() > 0.5
      r.addColorStop(0, pick(up ? 'rgba(255,214,110,.3)' : 'rgba(214,150,30,.28)', up ? 'rgba(190,190,190,.2)' : 'rgba(90,90,90,.2)', up ? 'rgba(50,50,50,.4)' : 'rgba(170,170,170,.35)'))
      r.addColorStop(1, 'rgba(128,128,128,0)')
      g.fillStyle = r
      g.fillRect(x - q, y - q, q * 2, q * 2)
    }
    // Подряпини
    for (let i = 0; i < 170; i++) {
      const x = rnd() * W
      const y = rnd() * H
      const a = (rnd() - 0.5) * 0.9 + (rnd() > 0.85 ? 1.3 : 0)
      const l = 15 + rnd() * 130
      g.strokeStyle = pick(rnd() > 0.45 ? 'rgba(160,100,10,.4)' : 'rgba(255,240,180,.55)', 'rgba(40,40,40,.5)', 'rgba(200,200,200,.5)')
      g.lineWidth = 0.6 + rnd() * 1.6
      g.beginPath()
      g.moveTo(x, y)
      g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l)
      g.stroke()
    }
    // Дрібні раковини
    for (let i = 0; i < 260; i++) {
      g.fillStyle = pick('rgba(120,62,8,.45)', 'rgba(30,30,30,.6)', 'rgba(190,190,190,.5)')
      g.beginPath()
      g.arc(rnd() * W, rnd() * H, 0.7 + rnd() * 2.4, 0, 7)
      g.fill()
    }
    // Потемніння до країв
    const edge = g.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.6)
    edge.addColorStop(0, 'rgba(120,60,0,0)')
    edge.addColorStop(1, pick('rgba(190,120,10,.3)', 'rgba(60,60,60,.25)', 'rgba(190,190,190,.3)'))
    g.fillStyle = edge
    g.fillRect(0, 0, W, H)
    if (!stamp) return
    // Карбування: темне заглиблення зі світлим нижнім краєм
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    const engrave = (dy: number, style: string) => {
      g.fillStyle = g.strokeStyle = style
      g.lineWidth = 9
      g.beginPath()
      g.roundRect(70, 52 + dy, W - 140, H - 104, 34)
      g.stroke()
      g.font = `700 58px ${FONT}`
      g.fillText('FINE GOLD', W / 2, 142 + dy)
      g.font = `700 150px ${FONT}`
      g.fillText('999.9', W / 2, 272 + dy)
      for (const s of [-1, 1]) {
        g.beginPath()
        for (let k = 0; k < 10; k++) {
          const a = (k / 10) * Math.PI * 2 - Math.PI / 2
          const q = k % 2 ? 12 : 28
          g.lineTo(W / 2 + s * 330 + Math.cos(a) * q, 142 + dy + Math.sin(a) * q)
        }
        g.fill()
      }
    }
    if (kind === 'color') engrave(5, 'rgba(255,240,175,.85)')
    engrave(0, pick('#8a4a08', '#141414', '#a8a8a8'))
  }, kind === 'color')
}

export function rope() {
  return canvasTexture(256, (g, px) => {
    const s = 64
    g.scale(px / s, px / s)
    g.fillStyle = '#d9b67c'
    g.fillRect(0, 0, s, s)
    g.strokeStyle = '#8a6233'
    g.lineWidth = 7
    for (let i = -s; i < s * 2; i += 21) {
      g.beginPath()
      g.moveTo(i, s)
      g.lineTo(i + s, 0)
      g.stroke()
    }
  })
}

export function glow() {
  return canvasTexture(64, (g, s) => {
    const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2)
    r.addColorStop(0, 'rgba(255,255,255,1)')
    r.addColorStop(0.35, 'rgba(255,255,255,.5)')
    r.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = r
    g.fillRect(0, 0, s, s)
  })
}

/** Вписує текст у прямокутник: переносить рядки й зменшує кегль, поки не влізе. */
export function fitText(
  g: CanvasRenderingContext2D, text: string, x: number, y: number, w: number, h: number,
  max: number, weight = 700, align: 'center' | 'left' = 'center',
) {
  let size = max
  let lines: string[] = []
  for (; size > 12; size -= 2) {
    g.font = `${weight} ${size}px ${FONT}`
    lines = []
    let line = ''
    for (const word of text.split(/\s+/)) {
      const next = line ? `${line} ${word}` : word
      if (g.measureText(next).width > w && line) {
        lines.push(line)
        line = word
      } else line = next
    }
    lines.push(line)
    if (lines.length * size * 1.22 <= h && lines.every(l => g.measureText(l).width <= w)) break
  }
  g.textAlign = align
  g.textBaseline = 'middle'
  const lh = size * 1.22
  lines.forEach((l, i) => g.fillText(l, align === 'center' ? x + w / 2 : x, y + h / 2 + (i - (lines.length - 1) / 2) * lh))
}
