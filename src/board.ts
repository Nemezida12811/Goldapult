import * as THREE from 'three'
import {FONT, LETTERS, OPTION_COLORS, fitText, wood} from './textures'
import {goldMat} from './gold'

const W = 1536
const H = 800
const RES = 1.5 // щільність полотна: літери чіткі й зблизька

export interface BoardView {
  title: string // верхній рядок ліворуч
  timer: string
  urgent: boolean
  text: string
  options: string[]
  states: ('idle' | 'wrong' | 'right' | 'second')[]
}

/** Велике табло позаду катапульт. */
export class Board extends THREE.Group {
  private g: CanvasRenderingContext2D
  private tex: THREE.CanvasTexture
  private key = ''
  private bulbs: THREE.InstancedMesh

  constructor() {
    super()
    const c = document.createElement('canvas')
    c.width = W * RES
    c.height = H * RES
    this.g = c.getContext('2d')!
    this.g.scale(RES, RES)
    this.tex = new THREE.CanvasTexture(c)
    this.tex.colorSpace = THREE.SRGBColorSpace
    this.tex.anisotropy = 16
    const w = 19
    const h = (w * H) / W
    const frameMat = new THREE.MeshStandardMaterial({map: wood(), color: '#a5745c', roughness: 0.7})
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 1.3, h + 1.3, 0.7), frameMat)
    frame.position.z = -0.4
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({map: this.tex, toneMapped: false, fog: false}))
    screen.position.z = 0.02
    this.add(frame, screen)
    for (const [bw, bh, x, y] of [[w + 0.3, 0.14, 0, h / 2 + 0.08], [w + 0.3, 0.14, 0, -h / 2 - 0.08], [0.14, h + 0.3, w / 2 + 0.08, 0], [0.14, h + 0.3, -w / 2 - 0.08, 0]]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.16), goldMat)
      b.position.set(x, y, 0.02)
      this.add(b)
    }
    for (const s of [-1, 1]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.6, 26, 14), frameMat)
      p.position.set(s * (w / 2 - 1.2), -h / 2 - 12.5, -0.6)
      this.add(p)
    }
    const top = new THREE.Mesh(new THREE.SphereGeometry(0.8, 24, 16), goldMat)
    top.position.set(0, h / 2 + 1.2, -0.4)
    this.add(top)
    // Лампочки по рамі
    const pts: [number, number][] = []
    for (let i = 0; i <= 18; i++) for (const s of [-1, 1]) pts.push([(i / 18 - 0.5) * (w + 0.8), s * (h / 2 + 0.38)])
    for (let i = 1; i < 9; i++) for (const s of [-1, 1]) pts.push([s * (w / 2 + 0.4), (i / 9 - 0.5) * (h + 0.76)])
    this.bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13, 10, 8), new THREE.MeshBasicMaterial(), pts.length)
    const m = new THREE.Matrix4()
    pts.forEach(([x, y], i) => this.bulbs.setMatrixAt(i, m.makeTranslation(x, y, 0.05)))
    this.add(this.bulbs)
    this.update(0, false)
  }

  update(t: number, excited: boolean) {
    const col = new THREE.Color()
    for (let i = 0; i < this.bulbs.count; i++) {
      const on = Math.floor(t * (excited ? 9 : 1.6) + i) % 3 === 0
      this.bulbs.setColorAt(i, on ? col.setRGB(3.2, 1.9, 0.7) : col.setRGB(0.5, 0.25, 0.08))
    }
    this.bulbs.instanceColor!.needsUpdate = true
  }

  draw(v: BoardView) {
    const key = JSON.stringify(v)
    if (key === this.key) return
    this.key = key
    const {g} = this
    const bg = g.createLinearGradient(0, 0, 0, H)
    bg.addColorStop(0, '#2a1640')
    bg.addColorStop(1, '#170b28')
    g.fillStyle = bg
    g.fillRect(0, 0, W, H)
    g.textBaseline = 'middle'
    g.fillStyle = '#e8b04b'
    g.font = `600 40px ${FONT}`
    g.textAlign = 'left'
    g.fillText(v.title, 56, 62, W - 260)
    g.textAlign = 'right'
    g.fillStyle = v.urgent ? '#ff6a5c' : '#e8b04b'
    g.font = `700 58px ${FONT}`
    g.fillText(v.timer, W - 56, 62)
    g.fillStyle = 'rgba(232,176,75,.35)'
    g.fillRect(56, 108, W - 112, 3)
    g.fillStyle = '#fff6e2'
    if (!v.options.length) {
      fitText(g, v.text, 90, 130, W - 180, H - 180, 104)
    } else {
      fitText(g, v.text, 70, 122, W - 140, 300, 80)
      v.options.forEach((o, i) => {
        const x = 56 + (i % 2) * 724
        const y = 440 + Math.floor(i / 2) * 168
        const st = v.states[i]
        g.globalAlpha = st === 'wrong' ? 0.32 : 1
        g.fillStyle = st === 'right' ? '#ffcf4d' : st === 'second' ? '#c9d8ea' : '#3a2356'
        g.beginPath()
        g.roundRect(x, y, 700, 146, 18)
        g.fill()
        g.fillStyle = OPTION_COLORS[i]
        g.beginPath()
        g.roundRect(x, y, 122, 146, [18, 0, 0, 18])
        g.fill()
        g.fillStyle = '#fff'
        g.font = `700 72px ${FONT}`
        g.textAlign = 'center'
        g.fillText(LETTERS[i], x + 61, y + 77)
        g.fillStyle = st === 'right' || st === 'second' ? '#2b1640' : '#fff6e2'
        fitText(g, o, x + 146, y + 8, 536, 130, 50, 600, 'left')
        g.globalAlpha = 1
      })
    }
    this.tex.needsUpdate = true
  }
}
