import * as THREE from 'three'

const geo = (() => {
  // Злиток-трапеція
  const g = new THREE.BoxGeometry(0.46, 0.16, 0.24)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setXYZ(i, p.getX(i) * 0.84, p.getY(i), p.getZ(i) * 0.7)
  g.computeVertexNormals()
  return g
})()
export const goldMat = new THREE.MeshStandardMaterial({color: '#ffb52e', metalness: 1, roughness: 0.24, emissive: '#7a4300', emissiveIntensity: 0.45})

const m = new THREE.Matrix4()
const q = new THREE.Quaternion()
const e = new THREE.Euler()
const one = new THREE.Vector3(1, 1, 1)

/** Охайний стос злитків: шари по 4 або 6 штук, повернуті навхрест. */
export class GoldStack extends THREE.InstancedMesh {
  constructor(private max: number, private perLayer = 6) {
    super(geo, goldMat, max)
    this.castShadow = true
    this.frustumCulled = false
    this.count = 0
    for (let i = 0; i < max; i++) this.setMatrixAt(i, this.slot(i, new THREE.Matrix4()))
  }
  private slot(i: number, out: THREE.Matrix4) {
    const layer = Math.floor(i / this.perLayer)
    const k = i % this.perLayer
    const turn = layer % 2 === 1
    let x = 0
    let z = 0
    if (this.perLayer === 4) {
      x = (Math.floor(k / 2) - 0.5) * 0.5
      z = ((k % 2) - 0.5) * 0.5
    } else if (this.perLayer === 6) {
      x = (Math.floor(k / 3) - 0.5) * 0.5
      z = ((k % 3) - 1) * 0.29
    }
    const p = turn ? new THREE.Vector3(z, 0, x) : new THREE.Vector3(x, 0, z)
    p.y = 0.08 + layer * 0.165
    return out.compose(p, q.setFromEuler(e.set(0, (turn ? Math.PI / 2 : 0) + Math.sin(i * 7.3) * 0.07, 0)), one)
  }
  setCount(n: number) {
    this.count = Math.min(this.max, Math.max(0, n))
  }
  /** Світові позиції видимих злитків — щоб запустити їх у політ. */
  worldPositions() {
    this.updateWorldMatrix(true, false)
    return Array.from({length: this.count}, (_, i) =>
      new THREE.Vector3().setFromMatrixPosition(this.slot(i, m)).applyMatrix4(this.matrixWorld))
  }
}

interface Body {p: THREE.Vector3; v: THREE.Vector3; r: THREE.Euler; w: THREE.Vector3; on: boolean}

/** Злитки, що летять геть із катапульт. */
export class FlyingGold {
  mesh = new THREE.InstancedMesh(geo, goldMat, 160)
  private bodies: Body[] = Array.from({length: 160}, () => ({
    p: new THREE.Vector3(0, -99, 0), v: new THREE.Vector3(), r: new THREE.Euler(), w: new THREE.Vector3(), on: false,
  }))
  private next = 0
  constructor() {
    this.mesh.frustumCulled = false
    this.mesh.castShadow = true
    this.mesh.count = 0
  }
  launch(from: THREE.Vector3[], dir: THREE.Vector3) {
    for (const p of from) {
      const b = this.bodies[this.next++ % this.bodies.length]
      b.on = true
      b.p.copy(p)
      b.v.copy(dir).multiplyScalar(10 + Math.random() * 4)
      b.v.x += (Math.random() - 0.5) * 3
      b.v.z += (Math.random() - 0.5) * 3
      b.v.y = 14.5 + Math.random() * 4
      b.w.set(Math.random() * 12 - 6, Math.random() * 12 - 6, Math.random() * 12 - 6)
    }
  }
  update(dt: number, trail: (p: THREE.Vector3) => void) {
    let n = 0
    for (const b of this.bodies) {
      if (!b.on) continue
      b.v.y -= 13 * dt
      b.p.addScaledVector(b.v, dt)
      b.r.set(b.r.x + b.w.x * dt, b.r.y + b.w.y * dt, b.r.z + b.w.z * dt)
      if (b.p.y < -30) b.on = false
      if (b.p.y > -8 && Math.random() < dt * 14) trail(b.p)
      this.mesh.setMatrixAt(n++, m.compose(b.p, q.setFromEuler(b.r), one))
    }
    this.mesh.count = n
    if (n) this.mesh.instanceMatrix.needsUpdate = true
  }
}
