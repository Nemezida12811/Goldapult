import * as THREE from 'three'
import {INGOT} from './layout'
import type {GoldPacket} from './physics'

const geo = (() => {
  // Злиток-трапеція
  const g = new THREE.BoxGeometry(INGOT.x, INGOT.y, INGOT.z)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setXYZ(i, p.getX(i) * 0.86, p.getY(i), p.getZ(i) * 0.74)
  g.computeVertexNormals()
  return g
})()
export const goldMat = new THREE.MeshStandardMaterial({color: '#ffb52e', metalness: 1, roughness: 0.24, emissive: '#7a4300', emissiveIntensity: 0.45})

const m = new THREE.Matrix4()
const one = new THREE.Vector3(1, 1, 1)

/** Злитки в руках: акуратний стос по два в шарі. */
export class GoldStack extends THREE.InstancedMesh {
  constructor(private max: number, perLayer: number) {
    super(geo, goldMat, max)
    this.castShadow = true
    this.frustumCulled = false
    this.count = 0
    const q = new THREE.Quaternion()
    const up = new THREE.Vector3(0, 1, 0)
    for (let i = 0; i < max; i++) {
      const z = perLayer > 1 ? ((i % perLayer) - (perLayer - 1) / 2) * (INGOT.z + 0.02) : 0
      const p = new THREE.Vector3(0, INGOT.y / 2 + Math.floor(i / perLayer) * (INGOT.y + 0.005), z)
      this.setMatrixAt(i, m.compose(p, q.setFromAxisAngle(up, Math.sin(i * 7.3) * 0.06), one))
    }
  }
  setCount(n: number) {
    this.count = Math.min(this.max, Math.max(0, n))
  }
}

interface View {p: THREE.Vector3; q: THREE.Quaternion; tp: THREE.Vector3; tq: THREE.Quaternion; speed: number}
const CAP = 64
const PLAIN = new THREE.Color(1, 1, 1)
const PICKED = new THREE.Color(1.9, 1.75, 1.3)

/** Показує злитки, які рахує фізика хоста, і згладжує рух між пакетами. */
export class GoldView {
  mesh = new THREE.InstancedMesh(geo, goldMat, CAP)
  items = new Map<number, View>()
  target = 0 // злиток, який зараз можна взяти

  constructor() {
    this.mesh.frustumCulled = false
    this.mesh.castShadow = this.mesh.receiveShadow = true
    this.mesh.count = 0
    for (let i = 0; i < CAP; i++) this.mesh.setColorAt(i, PLAIN)
  }

  apply(d: GoldPacket, onGone: (p: THREE.Vector3, why: number) => void) {
    for (let i = 0; d.x && i < d.x.length; i += 2) {
      const v = this.items.get(d.x[i])
      if (v) onGone(v.p, d.x[i + 1])
      this.items.delete(d.x[i])
    }
    const seen = new Set<number>()
    for (let i = 0; i + 7 < d.a.length; i += 8) {
      const [id, x, y, z, qx, qy, qz, qw] = d.a.slice(i, i + 8)
      seen.add(id)
      let v = this.items.get(id)
      if (!v) {
        v = {p: new THREE.Vector3(x, y, z), q: new THREE.Quaternion(qx, qy, qz, qw), tp: new THREE.Vector3(), tq: new THREE.Quaternion(), speed: 0}
        this.items.set(id, v)
      }
      v.tp.set(x, y, z)
      v.tq.set(qx, qy, qz, qw).normalize()
    }
    if (d.f) for (const id of [...this.items.keys()]) if (!seen.has(id)) this.items.delete(id)
  }
  clear() { this.items.clear() }

  update(dt: number, trail: (p: THREE.Vector3) => void) {
    const k = 1 - Math.exp(-20 * dt)
    let n = 0
    for (const [id, v] of this.items) {
      if (n >= CAP) break
      const d = v.p.distanceTo(v.tp)
      if (d > 5) v.p.copy(v.tp) // повернули на піддон
      else v.p.lerp(v.tp, k)
      v.speed = dt ? (d * k) / dt : 0
      v.q.slerp(v.tq, k)
      if (d < 5 && v.speed > 9 && Math.random() < dt * 16) trail(v.p)
      this.mesh.setColorAt(n, id === this.target ? PICKED : PLAIN)
      this.mesh.setMatrixAt(n++, m.compose(v.p, v.q, one))
    }
    this.mesh.count = n
    this.mesh.instanceMatrix.needsUpdate = true
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true
  }
}

/** Пунктир польоту, поки гравець замахується. */
export class Aim {
  mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 10, 8), new THREE.MeshBasicMaterial({color: new THREE.Color(1, 0.8, 0.35), transparent: true, opacity: 0.85, depthWrite: false}), 22)
  constructor() {
    this.mesh.frustumCulled = false
    this.mesh.visible = false
  }
  show(from: THREE.Vector3, vel: THREE.Vector3, gravity: number) {
    this.mesh.visible = true
    let n = 0
    for (let i = 4; i < 26; i++) {
      const t = i * 0.055
      const y = from.y + vel.y * t - (gravity * t * t) / 2
      if (y < 0.05 && Math.hypot(from.x + vel.x * t, from.z + vel.z * t) < 16.5) break
      this.mesh.setMatrixAt(n++, m.makeTranslation(from.x + vel.x * t, y, from.z + vel.z * t))
    }
    this.mesh.count = n
    this.mesh.instanceMatrix.needsUpdate = true
  }
  hide() { this.mesh.visible = false }
}
