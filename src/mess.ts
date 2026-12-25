/** Плями просто на екрані: сніг і слід від чайки. */
const box = () => document.getElementById('mess')!

function blob(g: CanvasRenderingContext2D, x: number, y: number, r: number, rough: number) {
  const n = 13
  const pts = Array.from({length: n}, (_, i) => {
    const a = (i / n) * Math.PI * 2
    const k = r * (1 - rough / 2 + Math.random() * rough)
    return [x + Math.cos(a) * k, y + Math.sin(a) * k]
  })
  g.beginPath()
  pts.forEach(([px, py], i) => {
    const [nx, ny] = pts[(i + 1) % n]
    if (i === 0) g.moveTo((px + pts[n - 1][0]) / 2, (py + pts[n - 1][1]) / 2)
    g.quadraticCurveTo(px, py, (px + nx) / 2, (py + ny) / 2)
  })
  g.fill()
}

export function mess(kind: 'snow' | 'poop', ms: number) {
  const c = document.createElement('canvas')
  const w = (c.width = Math.min(1280, innerWidth))
  const h = (c.height = Math.round((w * innerHeight) / innerWidth))
  const g = c.getContext('2d')!
  const m = Math.min(w, h)
  if (kind === 'snow') {
    g.shadowColor = 'rgba(80,110,160,.45)'
    g.shadowBlur = m * 0.03
    for (let i = 0; i < 22; i++) {
      // Гущі ближче до центру, щоб справді заважало
      const a = Math.random() * Math.PI * 2
      const d = Math.random()
      g.fillStyle = `rgba(${235 + Math.random() * 20},${243 + Math.random() * 12},255,${0.88 + Math.random() * 0.12})`
      blob(g, w / 2 + Math.cos(a) * d * w * 0.52, h / 2 + Math.sin(a) * d * h * 0.52, m * (0.08 + Math.random() * 0.12), 0.24)
    }
    g.shadowBlur = 0
    for (let i = 0; i < 160; i++) {
      g.fillStyle = `rgba(255,255,255,${0.5 + Math.random() * 0.5})`
      g.beginPath()
      g.arc(Math.random() * w, Math.random() * h, 1 + Math.random() * m * 0.008, 0, 7)
      g.fill()
    }
  } else {
    const x = w * (0.35 + Math.random() * 0.3)
    const y = h * (0.3 + Math.random() * 0.2)
    const r = m * 0.2
    g.shadowColor = 'rgba(40,40,60,.5)'
    g.shadowBlur = m * 0.02
    g.fillStyle = '#f7f7f0'
    blob(g, x, y, r, 0.3)
    for (let i = 0; i < 7; i++) {
      // Патьоки донизу
      const dx = x + (Math.random() - 0.5) * r * 1.4
      const len = r * (0.7 + Math.random() * 1.7)
      const t = r * (0.05 + Math.random() * 0.06)
      g.beginPath()
      g.roundRect(dx - t, y, t * 2, len, t)
      g.fill()
      g.beginPath()
      g.arc(dx, y + len, t * 1.45, 0, 7)
      g.fill()
    }
    for (let i = 0; i < 16; i++) {
      const a = Math.random() * Math.PI * 2
      const d = r * (1.15 + Math.random() * 0.9)
      blob(g, x + Math.cos(a) * d, y + Math.sin(a) * d, r * (0.03 + Math.random() * 0.1), 0.3)
    }
    g.shadowBlur = 0
    g.fillStyle = 'rgba(120,125,105,.4)'
    blob(g, x + r * 0.12, y - r * 0.05, r * 0.33, 0.5)
  }
  c.dataset.kind = kind
  box().append(c)
  const fade = 600
  setTimeout(() => c.classList.add('off'), ms - fade)
  setTimeout(() => c.remove(), ms)
}
export const clearMess = () => box().replaceChildren()
