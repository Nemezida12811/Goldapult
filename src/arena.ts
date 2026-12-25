import * as THREE from 'three'
import {GRAVITY, EDGE_R, PALMS, PALM_H, PEEL_FLIGHT, PERCH, SNOW_PILE} from './layout'
import type {Particles} from './particles'
import type {EventKind} from './rules'
import {glow} from './textures'

const std = (color: string, roughness = 0.8, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({color, roughness, ...extra})
const part = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => {
  const o = new THREE.Mesh(g, m)
  o.position.set(x, y, z)
  o.castShadow = true
  return o
}
const WHITE = new THREE.Color(0.9, 0.95, 1.05)
const LEAF = new THREE.Color(0.35, 0.6, 0.15)

// ---------- Мавпа на пальмі ----------

const fur = std('#6b4226', 0.95)
const face = std('#d9a878', 0.8)
const ink = std('#1b1210', 0.4)
const bark = std('#8a6238', 0.95)
const leafMat = std('#3f8f3a', 0.7, {side: THREE.DoubleSide})
const leafMat2 = std('#57a844', 0.7, {side: THREE.DoubleSide})
const banana = std('#ffd83a', 0.55, {side: THREE.DoubleSide})
const bananaIn = std('#fff3c4', 0.8, {side: THREE.DoubleSide})

class Monkey extends THREE.Group {
  private arm = new THREE.Group()
  private tail = new THREE.Group()
  private head = new THREE.Group()
  private t = 9
  constructor() {
    super()
    const ball = (r: number) => new THREE.SphereGeometry(r, 18, 14)
    const belly = part(ball(0.24), face, 0, 0.34, 0.12)
    belly.scale.set(0.8, 1, 0.7)
    this.add(part(new THREE.CapsuleGeometry(0.27, 0.22, 6, 18), fur, 0, 0.36, 0), belly)
    this.head.position.y = 0.88
    const muzzle = part(ball(0.17), face, 0, -0.07, 0.19)
    muzzle.scale.set(1.15, 0.8, 0.8)
    const mask = part(ball(0.2), face, 0, 0.06, 0.13)
    mask.scale.set(1.2, 0.85, 0.75)
    this.head.add(part(ball(0.28), fur), mask, muzzle)
    for (const s of [-1, 1]) {
      this.head.add(part(ball(0.035), ink, s * 0.09, 0.08, 0.275), part(ball(0.1), fur, s * 0.29, 0.02, 0), part(ball(0.065), face, s * 0.31, 0.02, 0.045))
      const leg = part(new THREE.CapsuleGeometry(0.08, 0.26, 4, 10), fur, s * 0.24, 0.08, 0.2)
      leg.rotation.x = 1.25
      this.add(leg, part(ball(0.09), face, s * 0.24, 0.02, 0.42))
    }
    this.add(this.head)
    const still = part(new THREE.CapsuleGeometry(0.07, 0.36, 4, 10), fur, -0.32, 0.34, 0.08)
    still.rotation.z = -0.35
    this.add(still, this.arm)
    this.arm.position.set(0.27, 0.58, 0)
    this.arm.add(part(new THREE.CapsuleGeometry(0.07, 0.36, 4, 10), fur, 0, -0.22, 0), part(ball(0.09), face, 0, -0.46, 0))
    this.tail.add(part(new THREE.TorusGeometry(0.22, 0.045, 8, 20, 4), fur, 0.18, 0, 0))
    this.tail.position.set(0, 0.2, -0.28)
    this.tail.rotation.y = 1.4
    this.add(this.tail)
  }
  throwAt(p: THREE.Vector3) {
    this.t = 0
    const w = this.getWorldPosition(new THREE.Vector3())
    this.rotation.y = Math.atan2(p.x - w.x, p.z - w.z)
  }
  update(dt: number, time: number, seed: number) {
    this.t += dt
    const swing = this.t < 0.5 ? -2.9 + (this.t / 0.5) * 3.4 : 0.5 * Math.exp(-(this.t - 0.5) * 3) - 0.2
    this.arm.rotation.x = -swing - (this.t < 0.5 ? 0 : Math.max(0, Math.sin(time * 5 + seed)) * 0.5)
    this.tail.rotation.z = Math.sin(time * 2.6 + seed) * 0.4
    this.head.rotation.set(Math.sin(time * 3.1 + seed) * 0.1, Math.sin(time * 1.3 + seed * 2) * 0.35, Math.sin(time * 2.2 + seed) * 0.12)
    this.scale.y = 1 + Math.abs(Math.sin(time * 6 + seed)) * 0.05
  }
}

function makePalm() {
  const g = new THREE.Group()
  const n = 11
  for (let i = 0; i < n; i++) {
    const t = i / n
    const seg = part(new THREE.CylinderGeometry(0.26 - t * 0.09, 0.31 - t * 0.09, PALM_H / n + 0.03, 10), bark, Math.sin(t * 1.6) * 0.22, (i + 0.5) * (PALM_H / n), 0)
    g.add(seg)
  }
  const crown = new THREE.Group()
  crown.position.set(0.22, PALM_H, 0)
  for (let i = 0; i < 9; i++) {
    // Листок: вигнута смуга, що звужується
    const leaf = new THREE.PlaneGeometry(0.75, 2.7, 4, 8).translate(0, 1.35, 0)
    const p = leaf.attributes.position
    for (let k = 0; k < p.count; k++) {
      const t = p.getY(k) / 2.7
      const x = p.getX(k) * Math.sin(Math.min(1, t * 1.6 + 0.12) * Math.PI * 0.5) * (1 - t * t * 0.9)
      p.setXYZ(k, x, Math.sin(t * 2.1) * 0.62 - t * 0.55 - Math.abs(x) * 0.55, t * 2.5)
    }
    leaf.computeVertexNormals()
    const o = part(leaf, i % 2 ? leafMat : leafMat2)
    o.rotation.y = (i / 9) * Math.PI * 2 + (i % 2) * 0.2
    o.scale.setScalar(0.85 + (i % 3) * 0.12)
    crown.add(o)
  }
  for (let i = 0; i < 3; i++) crown.add(part(new THREE.SphereGeometry(0.15, 12, 10), std('#6b3f1f', 0.7), Math.cos(i * 2.1) * 0.24, -0.16, Math.sin(i * 2.1) * 0.24))
  g.add(crown)
  return g
}

function makePeel() {
  const g = new THREE.Group()
  for (let i = 0; i < 4; i++) {
    const s = new THREE.PlaneGeometry(0.17, 0.48, 2, 6).translate(0, 0.24, 0)
    const p = s.attributes.position
    for (let k = 0; k < p.count; k++) {
      const t = p.getY(k) / 0.48
      p.setXYZ(k, p.getX(k) * (1 - t * 0.75), 0.2 * (1 - t) ** 2 + 0.025 + Math.sin(t * 3.1) * 0.03, t * 0.4)
    }
    s.computeVertexNormals()
    const a = part(s, banana)
    const b = part(s, bananaIn, 0, -0.012, 0)
    b.castShadow = false
    const strip = new THREE.Group()
    strip.add(a, b)
    strip.rotation.y = (i * Math.PI) / 2 + 0.3
    g.add(strip)
  }
  g.add(part(new THREE.CylinderGeometry(0.025, 0.045, 0.13, 8), std('#7a5a1a'), 0, 0.27, 0))
  g.scale.setScalar(1.35)
  return g
}

class Gull extends THREE.Group {
  private wings: THREE.Group[] = []
  constructor() {
    super()
    const white = std('#f6f8fb', 0.8)
    const grey = std('#9aa7b8', 0.8, {side: THREE.DoubleSide})
    const beak = std('#ff9d1f', 0.5)
    const body = part(new THREE.SphereGeometry(0.32, 20, 14), white)
    body.scale.set(0.8, 0.75, 1.75)
    const tail = part(new THREE.ConeGeometry(0.22, 0.5, 8), white, 0, 0.02, -0.68)
    tail.rotation.x = -Math.PI / 2
    tail.scale.y = 1
    const bill = part(new THREE.ConeGeometry(0.06, 0.26, 8), beak, 0, 0.18, 0.86)
    bill.rotation.x = Math.PI / 2
    this.add(body, tail, bill, part(new THREE.SphereGeometry(0.2, 18, 14), white, 0, 0.2, 0.6))
    for (const s of [-1, 1]) {
      this.add(part(new THREE.SphereGeometry(0.035, 8, 8), ink, s * 0.15, 0.26, 0.71))
      const wing = new THREE.Group()
      const shape = new THREE.Shape()
      shape.moveTo(0, 0.28)
      shape.quadraticCurveTo(0.8, 0.5, 1.75, -0.1)
      shape.quadraticCurveTo(0.9, -0.12, 0, -0.32)
      const w = part(new THREE.ShapeGeometry(shape, 8).rotateX(Math.PI / 2), grey)
      w.scale.x = s
      wing.position.set(s * 0.16, 0.1, 0.05)
      wing.add(w)
      this.wings.push(wing)
      this.add(wing)
    }
    this.scale.setScalar(1.35)
  }
  update(time: number, i: number) {
    const a = time * 0.55 + i * Math.PI
    const r = 9 + Math.sin(time * 0.4 + i * 2) * 2
    this.position.set(Math.cos(a) * r, 8.2 + Math.sin(time * 0.9 + i) * 0.9, Math.sin(a) * r)
    this.rotation.set(0, -a, 0.28)
    const flap = Math.sin(time * 7 + i * 2) * 0.5 * (0.55 + 0.45 * Math.sin(time * 0.8 + i))
    this.wings[0].rotation.z = -flap - 0.12
    this.wings[1].rotation.z = flap + 0.12
  }
}

interface Peel {o: THREE.Object3D; from: THREE.Vector3; x: number; z: number; t: number}
interface Ball {o: THREE.Mesh; v: THREE.Vector3; by: string; life: number}
interface Drop {o: THREE.Mesh; from: THREE.Vector3; to: () => THREE.Vector3; t: number; done: () => void}

const FLAKES = 900
const STREAKS = 90

/** Усе, що з'являється на платформі під час івентів. */
export class Arena {
  kind: EventKind | null = null
  private root = new THREE.Group()
  private grove = new THREE.Group()
  private monkeys: Monkey[] = []
  private ice: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>
  private pile = new THREE.Group()
  private flakes: THREE.Points
  private gulls = [new Gull(), new Gull()]
  private flock = new THREE.Group()
  private cloud = new THREE.Group()
  private heart: THREE.Mesh
  private peels = new Map<number, Peel>()
  private balls: Ball[] = []
  private drops: Drop[] = []
  private ballGeo = new THREE.SphereGeometry(0.13, 14, 10)
  private snowMat = std('#f4f9ff', 0.9, {emissive: '#9fc4ff', emissiveIntensity: 0.12})
  private streaks: THREE.InstancedMesh
  private gusts = Array.from({length: STREAKS}, () => ({x: 0, y: 0, z: 0, s: 0.7 + Math.random() * 0.6}))
  private wind = 0 // напрямок
  private gustK = 0
  private grow = {monkeys: 0, winter: 0, gulls: 0}

  constructor(scene: THREE.Scene, private particles: Particles) {
    PALMS.forEach((p, i) => {
      const palm = makePalm()
      palm.position.set(p.x, 0, p.z)
      palm.rotation.y = i * 2.1
      const m = new Monkey()
      m.position.set(p.x, PALM_H + 0.6, p.z)
      m.rotation.y = Math.atan2(-p.x, -p.z)
      this.monkeys.push(m)
      this.grove.add(palm, m)
    })
    this.ice = new THREE.Mesh(
      new THREE.CircleGeometry(EDGE_R, 96).rotateX(-Math.PI / 2),
      new THREE.MeshStandardMaterial({color: '#bfe3f5', roughness: 0.12, metalness: 0.1, transparent: true, opacity: 0, envMapIntensity: 1.6}),
    )
    this.ice.material.onBeforeCompile = s => {
      // Іній і тріщини просто в шейдері
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vIce;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvIce=position.xz;')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec2 vIce;
        vec2 h2(vec2 p){ p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))); return fract(sin(p)*43758.5453); }
        float cracks(vec2 p){ vec2 i=floor(p),f=fract(p); float a=8.,b=8.;
          for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y); vec2 r=g+h2(i+g)-f; float d=dot(r,r); if(d<a){b=a;a=d;} else if(d<b) b=d; }
          return sqrt(b)-sqrt(a); }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          float big=1.-smoothstep(.0,.035,cracks(vIce*.33)); float fine=1.-smoothstep(.0,.03,cracks(vIce*1.1+7.));
          float frost=h2(floor(vIce*22.)).x*.5+h2(floor(vIce*7.)).y*.5;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.),big*.75+fine*.3+frost*.16);
          diffuseColor.a*=mix(.8,1.,clamp(big+fine*.5+frost*.4,0.,1.));`)
    }
    this.ice.position.y = 0.014
    this.ice.receiveShadow = true

    for (let i = 0; i < 26; i++) {
      const a = i * 2.4
      const d = Math.sqrt(i / 26) * 1.1
      const r = 0.52 - d * 0.22
      this.pile.add(part(new THREE.SphereGeometry(r, 14, 10), this.snowMat, Math.cos(a) * d, r * 0.45 + (1.1 - d) * 0.42, Math.sin(a) * d))
    }
    for (let i = 0; i < 7; i++) this.pile.add(part(this.ballGeo, this.snowMat, Math.cos(i * 0.9) * 1.42, 0.12, Math.sin(i * 0.9) * 1.42))
    this.pile.position.set(SNOW_PILE.x, 0, SNOW_PILE.z)

    const pos = new Float32Array(FLAKES * 3)
    for (let i = 0; i < FLAKES; i++) pos.set([Math.random() * 44 - 22, Math.random() * 18, Math.random() * 44 - 22], i * 3)
    const fg = new THREE.BufferGeometry()
    fg.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    this.flakes = new THREE.Points(fg, new THREE.PointsMaterial({color: '#ffffff', size: 0.16, map: glow(), transparent: true, opacity: 0.85, depthWrite: false}))
    this.flakes.frustumCulled = false

    this.flock.add(...this.gulls)

    const puff = std('#fff4f0', 1, {emissive: '#c98aa8', emissiveIntensity: 0.25})
    for (const [x, z, r] of [[0, 0, 0.9], [0.9, 0.1, 0.65], [-0.9, 0.05, 0.7], [0.4, 0.6, 0.6], [-0.45, 0.55, 0.62], [0.1, -0.65, 0.65]]) {
      const b = part(new THREE.SphereGeometry(r, 20, 14), puff, x, -0.35, z)
      b.scale.y = 0.55
      b.castShadow = false
      this.cloud.add(b)
    }
    this.cloud.position.set(PERCH.x, PERCH.y - 0.1, PERCH.z)

    const hs = new THREE.Shape()
    hs.moveTo(0, -0.3)
    hs.bezierCurveTo(-0.55, 0.05, -0.32, 0.45, 0, 0.18)
    hs.bezierCurveTo(0.32, 0.45, 0.55, 0.05, 0, -0.3)
    this.heart = new THREE.Mesh(new THREE.ExtrudeGeometry(hs, {depth: 0.08, bevelSize: 0.04, bevelThickness: 0.05, bevelSegments: 3}).translate(0, 0, -0.04), std('#ff3d6e', 0.3, {emissive: '#ff1e55', emissiveIntensity: 0.8}))
    this.heart.visible = false

    this.streaks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.022, 0.022, 2.6), new THREE.MeshBasicMaterial({color: '#fff1e2', transparent: true, opacity: 0, depthWrite: false}), STREAKS)
    this.streaks.frustumCulled = false
    this.streaks.visible = false
    for (const g of this.gusts) Object.assign(g, {x: Math.random() * 40 - 20, y: 0.3 + Math.random() ** 1.6 * 7, z: Math.random() * 40 - 20})
    this.root.add(this.streaks, this.grove, this.ice, this.pile, this.flakes, this.flock, this.cloud, this.heart)
    this.grove.visible = this.ice.visible = this.pile.visible = this.flakes.visible = this.flock.visible = this.cloud.visible = false
    scene.add(this.root)
  }

  set(kind: EventKind | null) {
    this.kind = kind
    if (kind !== 'monkeys') for (const id of [...this.peels.keys()]) this.drop(id)
  }
  showCloud(on: boolean) { this.cloud.visible = on }
  heartOver(p: THREE.Vector3 | null, time: number) {
    this.heart.visible = !!p
    if (!p) return
    this.heart.position.set(p.x, p.y + 3.05 + Math.sin(time * 3) * 0.08, p.z)
    this.heart.rotation.y = time * 2
    this.heart.scale.setScalar(1 + Math.max(0, Math.sin(time * 7)) * 0.16)
  }

  // ---------- Мавпи ----------

  throwPeel(id: number, m: number, x: number, z: number) {
    const monkey = this.monkeys[m] ?? this.monkeys[0]
    monkey.throwAt(new THREE.Vector3(x, 0, z))
    this.addPeel(id, x, z, monkey.position.clone().add(new THREE.Vector3(0, 0.9, 0)), 0)
  }
  private addPeel(id: number, x: number, z: number, from: THREE.Vector3, t: number) {
    if (this.peels.has(id)) return
    const o = makePeel()
    this.root.add(o)
    this.peels.set(id, {o, from, x, z, t})
  }
  private drop(id: number) {
    const p = this.peels.get(id)
    if (!p) return
    p.o.removeFromParent()
    this.peels.delete(id)
  }
  /** Звірити шкурки зі станом хоста (для тих, хто зайшов пізніше, і після падінь). */
  sync(list: number[]) {
    const live = new Set<number>()
    for (let i = 0; i < list.length; i += 3) {
      live.add(list[i])
      this.addPeel(list[i], list[i + 1], list[i + 2], new THREE.Vector3(list[i + 1], 3, list[i + 2]), 0.6)
    }
    for (const id of [...this.peels.keys()]) if (!live.has(id)) this.drop(id)
  }
  peelUnder(p: THREE.Vector3) {
    for (const [id, b] of this.peels) if (b.t >= 1 && Math.hypot(b.x - p.x, b.z - p.z) < 0.52) return id
    return 0
  }

  // ---------- Зима ----------

  /** Чи вказує приціл на кучугуру. Повертає відстань або Infinity. */
  aimPile(from: THREE.Vector3, dir: THREE.Vector3) {
    if (this.kind !== 'winter') return Infinity
    const hit = new THREE.Ray(from, dir).intersectSphere(new THREE.Sphere(new THREE.Vector3(SNOW_PILE.x, 0.35, SNOW_PILE.z), 1.35), new THREE.Vector3())
    return hit ? hit.distanceTo(from) : Infinity
  }
  addBall(by: string, b: number[]) {
    const o = new THREE.Mesh(this.ballGeo, this.snowMat)
    o.castShadow = true
    o.position.set(b[0], b[1], b[2])
    this.root.add(o)
    this.balls.push({o, v: new THREE.Vector3(b[3], b[4], b[5]).clampLength(0, 30), by, life: 5})
  }
  splash(p: THREE.Vector3) { this.particles.burst(p, WHITE, 26, 3, 0.7, 1.2, 7) }

  // ---------- Чайки ----------

  poop(g: number, to: () => THREE.Vector3, done: () => void) {
    const o = new THREE.Mesh(this.ballGeo, this.snowMat)
    const from = this.gulls[g % 2].position.clone()
    o.position.copy(from)
    this.root.add(o)
    this.drops.push({o, from, to, t: 0, done})
  }
  gullAt(i: number) { return this.gulls[i % 2].position }

  /** Смуги повітря летять за вітром. k: 0 — тихо, 1 — порив. */
  blow(angle: number, k: number, dt: number) {
    this.wind = angle
    this.gustK += (k - this.gustK) * Math.min(1, dt * 5)
    const m = this.streaks.material as THREE.MeshBasicMaterial
    m.opacity = this.gustK * 0.5
    this.streaks.visible = this.gustK > 0.02
    if (!this.streaks.visible) return
    const dx = Math.sin(this.wind)
    const dz = Math.cos(this.wind)
    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), this.wind)
    const mat = new THREE.Matrix4()
    const one = new THREE.Vector3(1, 1, 1)
    const p = new THREE.Vector3()
    this.gusts.forEach((g, i) => {
      const v = 26 * g.s * (0.35 + this.gustK * 0.65) * dt
      g.x += dx * v
      g.z += dz * v
      // Вилетіла за край — повертається з навітряного боку
      if (g.x * dx + g.z * dz > 21) {
        const side = Math.random() * 40 - 20
        g.x = -dx * 21 + dz * side
        g.z = -dz * 21 - dx * side
      }
      this.streaks.setMatrixAt(i, mat.compose(p.set(g.x, g.y, g.z), q, one))
    })
    this.streaks.instanceMatrix.needsUpdate = true
  }

  /** hit: у кого влучила сніжка в цій точці. */
  update(dt: number, time: number, hit: (p: THREE.Vector3, by: string) => boolean) {
    const ease = (k: keyof Arena['grow']) => (this.grow[k] += ((this.kind === k ? 1 : 0) - this.grow[k]) * Math.min(1, dt * 3.5))
    const palms = ease('monkeys')
    this.grove.visible = palms > 0.01
    if (this.grove.visible) {
      this.grove.scale.set(1, palms, 1) // пальми виростають із підлоги
      this.monkeys.forEach((m, i) => m.update(dt, time, i * 2))
    }
    const cold = ease('winter')
    this.ice.visible = this.pile.visible = this.flakes.visible = cold > 0.01
    if (this.ice.visible) {
      this.ice.material.opacity = cold * 0.86
      this.pile.scale.setScalar(cold)
      ;(this.flakes.material as THREE.PointsMaterial).opacity = cold * 0.85
      const a = this.flakes.geometry.attributes.position as THREE.BufferAttribute
      for (let i = 0; i < FLAKES; i++) {
        let y = a.getY(i) - dt * (1.4 + (i % 7) * 0.16)
        if (y < 0) y += 18
        a.setXYZ(i, a.getX(i) + Math.sin(time + i) * dt * 0.5, y, a.getZ(i) + Math.cos(time * 0.8 + i) * dt * 0.4)
      }
      a.needsUpdate = true
    }
    const air = ease('gulls')
    this.flock.visible = air > 0.01
    this.flock.position.y = (1 - air) * 16
    if (this.flock.visible) this.gulls.forEach((g, i) => g.update(time, i))
    if (this.cloud.visible) this.cloud.position.y = PERCH.y - 0.1 + Math.sin(time * 1.2) * 0.05

    for (const p of this.peels.values()) {
      if (p.t >= 1) continue
      p.t = Math.min(1, p.t + (dt * 1000) / PEEL_FLIGHT)
      p.o.position.set(p.from.x + (p.x - p.from.x) * p.t, p.from.y * (1 - p.t) + Math.sin(p.t * Math.PI) * 1.6, p.from.z + (p.z - p.from.z) * p.t)
      p.o.rotation.set((1 - p.t) * 9, p.t * 5, (1 - p.t) * 4)
      if (p.t === 1) this.particles.burst(p.o.position, LEAF, 5, 1, 0.4, 0.5)
    }
    this.balls = this.balls.filter(b => {
      b.v.y -= GRAVITY * dt
      b.o.position.addScaledVector(b.v, dt)
      const p = b.o.position
      b.life -= dt
      const ground = p.y < 0.1 && Math.hypot(p.x, p.z) < EDGE_R
      if (ground || hit(p, b.by)) this.splash(p)
      else if (b.life > 0) return true
      b.o.removeFromParent()
      return false
    })
    this.drops = this.drops.filter(d => {
      d.t += dt / 0.85
      d.o.position.lerpVectors(d.from, d.to(), Math.min(1, d.t * d.t))
      if (d.t < 1) return true
      this.splash(d.o.position)
      d.o.removeFromParent()
      d.done()
      return false
    })
  }
}
