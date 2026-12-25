import * as THREE from 'three'
import {glow} from './textures'

const N = 900

/** Іскри й конфеті одним викликом малювання. */
export class Particles {
  points: THREE.Points
  private pos = new Float32Array(N * 3).fill(-999)
  private col = new Float32Array(N * 3)
  private vel = new Float32Array(N * 3)
  private life = new Float32Array(N)
  private grav = new Float32Array(N)
  private next = 0
  constructor() {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3))
    g.setAttribute('color', new THREE.BufferAttribute(this.col, 3))
    this.points = new THREE.Points(g, new THREE.PointsMaterial({
      size: 0.3, map: glow(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    }))
    this.points.frustumCulled = false
  }
  emit(p: THREE.Vector3, color: THREE.Color, speed: number, life: number, up = 0, grav = 6) {
    const i = this.next++ % N
    const j = i * 3
    this.pos.set([p.x, p.y, p.z], j)
    this.col.set([color.r, color.g, color.b], j)
    const a = Math.random() * Math.PI * 2
    const h = Math.random() * 2 - 1
    const s = speed * (0.4 + Math.random() * 0.6)
    const k = Math.sqrt(1 - h * h) * s
    this.vel.set([Math.cos(a) * k, h * s + up, Math.sin(a) * k], j)
    this.life[i] = life * (0.6 + Math.random() * 0.4)
    this.grav[i] = grav
  }
  burst(p: THREE.Vector3, color: THREE.Color, n: number, speed: number, life: number, up = 0, grav = 6) {
    for (let i = 0; i < n; i++) this.emit(p, color, speed, life, up, grav)
  }
  update(dt: number) {
    for (let i = 0; i < N; i++) {
      if (this.life[i] <= 0) continue
      const j = i * 3
      this.life[i] -= dt
      if (this.life[i] <= 0) {
        this.pos[j + 1] = -999
        continue
      }
      this.vel[j + 1] -= this.grav[i] * dt
      for (let k = 0; k < 3; k++) this.pos[j + k] += this.vel[j + k] * dt
      if (this.life[i] < 0.4) for (let k = 0; k < 3; k++) this.col[j + k] *= 1 - Math.min(1, dt * 5)
    }
    this.points.geometry.attributes.position.needsUpdate = true
    this.points.geometry.attributes.color.needsUpdate = true
  }
}
