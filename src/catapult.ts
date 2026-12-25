import * as THREE from 'three'
import {FONT, LETTERS, OPTION_COLORS, fitText, rope as ropeTex, wood} from './textures'
import {PIVOT_Y, PLATE, REST} from './layout'

const TIP = 3.55 // довжина плеча
const ROPE_Z = 1.15
const RELEASE = -1.25

const woodMat = new THREE.MeshStandardMaterial({map: wood(), roughness: 0.82})
const darkWood = new THREE.MeshStandardMaterial({map: wood(), color: '#8a6a58', roughness: 0.9})
const iron = new THREE.MeshStandardMaterial({color: '#4a454f', metalness: 0.85, roughness: 0.42})
const steel = new THREE.MeshStandardMaterial({color: '#dfe6ee', metalness: 1, roughness: 0.16})
const stone = new THREE.MeshStandardMaterial({color: '#7d7384', roughness: 0.95, flatShading: true})
const ropeMat = new THREE.MeshStandardMaterial({map: ropeTex(), roughness: 1})
ropeMat.map!.repeat.set(1, 5)

function box(w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat)
  m.position.set(x, y, z)
  m.castShadow = m.receiveShadow = true
  return m
}
function rod(r: number, len: number, mat: THREE.Material, r2 = r) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r2, len, 14), mat)
  m.castShadow = true
  return m
}

/** Локальна вісь -Z дивиться назовні, туди й летить золото. Мотузка — з боку гравців (+Z). */
export class Catapult extends THREE.Group {
  private arm = new THREE.Group()
  private bucket = new THREE.Group()
  private ropeHeld = new THREE.Group()
  private ropeTop = new THREE.Group()
  private ropeStub = new THREE.Group()
  private axe = new THREE.Group()
  private halo: THREE.Mesh
  private signCtx: CanvasRenderingContext2D
  private signTex: THREE.CanvasTexture
  private signKey = ''
  private t = -1 // час від початку розрізу, -1 = ціла
  private vel = 0
  private fired = false
  private glowK = 0
  won = false
  onFire?: () => void
  onSnap?: (p: THREE.Vector3) => void

  constructor(readonly index: number, angle: number, radius: number) {
    super()
    this.position.set(Math.sin(angle) * radius, 0, -Math.cos(angle) * radius)
    this.rotation.y = -angle
    const color = new THREE.Color(OPTION_COLORS[index])

    // Рама на колесах
    for (const s of [-1, 1]) {
      this.add(box(0.28, 0.32, 4.4, woodMat, s * 0.95, 0.62, 0.05))
      for (const z of [-1.5, 1.9]) {
        const wheel = rod(0.6, 0.2, darkWood)
        wheel.rotation.z = Math.PI / 2
        wheel.position.set(s * 1.25, 0.6, z)
        const tire = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.06, 8, 28), iron)
        tire.rotation.y = Math.PI / 2
        tire.position.copy(wheel.position)
        const hub = rod(0.14, 0.32, iron)
        hub.rotation.z = Math.PI / 2
        hub.position.copy(wheel.position)
        this.add(wheel, tire, hub)
      }
      // А-подібні стійки
      for (const k of [-1, 1]) {
        const leg = box(0.24, 2.2, 0.24, woodMat, s * 0.95, 1.6, k * 0.55)
        leg.rotation.x = -k * 0.5
        this.add(leg)
      }
      this.add(box(0.36, 0.42, 0.5, iron, s * 0.95, PIVOT_Y, 0))
    }
    for (const z of [-2, -0.2, 2.05]) this.add(box(1.9, 0.24, 0.3, darkWood, 0, 0.62, z))
    const axle = rod(0.13, 2.5, iron)
    axle.rotation.z = Math.PI / 2
    axle.position.y = PIVOT_Y
    this.add(axle)

    // Плече з кошиком і противагою
    this.arm.position.y = PIVOT_Y
    this.arm.rotation.x = REST
    const beam = box(0.3, 0.36, TIP + 1.3, woodMat, 0, 0, (TIP - 1.3) / 2)
    this.arm.add(beam)
    for (const z of [0, 1.2, 2.4]) this.arm.add(box(0.36, 0.42, 0.14, iron, 0, 0, z))
    const weight = new THREE.Mesh(new THREE.DodecahedronGeometry(0.72), stone)
    weight.position.set(0, -0.55, -1.25)
    weight.castShadow = true
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.06, 8, 24), iron)
    strap.position.copy(weight.position)
    this.arm.add(weight, strap)

    // Низька лопата без бортиків: у спокої лежить горизонтально на висоті PLATE.y
    const dy = PLATE.y - PIVOT_Y
    this.bucket.position.set(0, dy * Math.cos(REST) + PLATE.z * Math.sin(REST), PLATE.z * Math.cos(REST) - dy * Math.sin(REST))
    this.bucket.rotation.x = -REST
    const paint = new THREE.MeshStandardMaterial({color, roughness: 0.5, metalness: 0.1})
    const w = PLATE.half * 2
    this.bucket.add(box(w, PLATE.thick, w, paint), box(w - 0.24, 0.02, w - 0.24, woodMat, 0, PLATE.thick / 2, 0))
    for (const x of [-0.55, 0.55]) this.bucket.add(box(0.16, 0.12, w - 0.1, iron, x, -PLATE.thick, 0))
    this.arm.add(this.bucket)
    this.add(this.arm)

    // Мотузка тримає плече з двох боків: від вузла розходиться до кілець на рамі
    const onArm = ROPE_Z / Math.cos(REST)
    const top = new THREE.Vector3(0, PIVOT_Y - Math.sin(REST) * onArm + 0.05, ROPE_Z)
    const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.2, 0.09, 64, 10), ropeMat)
    knot.position.set(0, 0.05, onArm)
    this.arm.add(knot)
    this.ropeTop.position.set(0, 0, onArm)
    this.arm.add(this.ropeTop)
    for (const s of [-1, 1]) {
      const end = new THREE.Vector3(s * 0.95, 0.86, ROPE_Z)
      const len = top.distanceTo(end)
      const held = rod(0.1, len, ropeMat)
      held.position.copy(top).lerp(end, 0.5)
      held.rotation.z = Math.atan2(end.x - top.x, top.y - end.y)
      this.ropeHeld.add(held)
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.055, 10, 24), iron)
      ring.position.copy(end)
      this.add(ring)
      const tail = rod(0.1, len * 0.5, ropeMat)
      tail.position.set(s * 0.14, -len * 0.25, 0)
      this.ropeTop.add(tail)
      const stub = new THREE.Group()
      stub.position.copy(end)
      stub.userData.side = s
      const bit = rod(0.1, len * 0.5, ropeMat)
      bit.position.y = len * 0.25
      stub.add(bit)
      this.ropeStub.add(stub)
    }
    this.add(this.ropeHeld, this.ropeStub)

    // Сокира на стояку поруч із мотузкою
    const stand = box(0.18, 1.6, 0.18, darkWood, 1.42, 0.8, ROPE_Z)
    this.axe.position.set(1.42, 1.6, ROPE_Z)
    const handle = box(0.09, 1.55, 0.09, woodMat, 0, 0.7, 0)
    const bladeShape = new THREE.Shape()
    bladeShape.moveTo(0, -0.14)
    bladeShape.lineTo(-0.38, -0.36)
    bladeShape.quadraticCurveTo(-0.6, 0, -0.38, 0.36)
    bladeShape.lineTo(0, 0.14)
    const blade = new THREE.Mesh(new THREE.ExtrudeGeometry(bladeShape, {depth: 0.05, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2}), steel)
    blade.position.set(0, 1.25, -0.025)
    blade.castShadow = true
    this.axe.add(handle, blade)
    this.add(stand, this.axe)

    // Вказівник з варіантом відповіді
    const c = document.createElement('canvas')
    c.width = 1280
    c.height = 800
    this.signCtx = c.getContext('2d')!
    this.signCtx.scale(2, 2)
    this.signTex = new THREE.CanvasTexture(c)
    this.signTex.colorSpace = THREE.SRGBColorSpace
    this.signTex.anisotropy = 16
    const sign = new THREE.Group()
    sign.position.set(0, 4.4, -2.9)
    const face = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 2.06), new THREE.MeshStandardMaterial({
      map: this.signTex, roughness: 0.8, emissive: '#ffffff', emissiveMap: this.signTex, emissiveIntensity: 0.5,
    }))
    face.position.z = 0.09
    sign.add(box(3.55, 2.3, 0.15, darkWood), face)
    // Щит стоїть за катапультою, далі, ніж дістає плече
    for (const s of [-1, 1]) this.add(box(0.16, 5.3, 0.16, darkWood, s * 1.55, 2.65, -3.05))
    this.add(sign)

    this.halo = new THREE.Mesh(
      new THREE.CylinderGeometry(2.3, 2.3, 7, 40, 1, true),
      new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
        uniforms: {k: {value: 0}},
        vertexShader: `varying float y; void main(){ y=uv.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
        fragmentShader: `varying float y; uniform float k; void main(){ gl_FragColor=vec4(vec3(.62,.36,.08)*pow(max(1.-y,0.),2.2)*k,1.); }`,
      }),
    )
    this.halo.position.set(0, 3.5, 1)
    this.halo.visible = false
    this.add(this.halo)
    this.reset()
  }

  /** Центр лопати у світі. */
  get spot() {
    return this.localToWorld(new THREE.Vector3(0, PLATE.y, PLATE.z))
  }
  get isCut() {
    return this.t >= 0
  }

  setSign(text: string, count: number, state: 'idle' | 'wrong' | 'right' | 'second') {
    const key = `${text}|${count}|${state}`
    if (key === this.signKey) return
    this.signKey = key
    const g = this.signCtx
    g.fillStyle = state === 'wrong' ? '#3a3238' : state === 'right' ? '#ffe39a' : state === 'second' ? '#d5e2f0' : '#f4e6c8'
    g.fillRect(0, 0, 640, 400)
    g.fillStyle = state === 'wrong' ? '#5a4d55' : OPTION_COLORS[this.index]
    g.fillRect(0, 0, 640, 118)
    g.fillStyle = '#fff'
    g.textBaseline = 'middle'
    g.textAlign = 'left'
    g.font = `700 88px ${FONT}`
    g.fillText(LETTERS[this.index], 30, 64)
    if (text) {
      g.textAlign = 'right'
      g.font = `700 58px ${FONT}`
      g.fillText(`${count}`, 610, 64)
      const w = g.measureText(`${count}`).width
      g.fillStyle = '#ffd257'
      g.beginPath()
      g.moveTo(610 - w - 92, 86)
      g.lineTo(610 - w - 80, 44)
      g.lineTo(610 - w - 32, 44)
      g.lineTo(610 - w - 20, 86)
      g.fill()
    }
    g.fillStyle = state === 'wrong' ? '#8d7e86' : '#2b1c14'
    if (text) fitText(g, text, 24, 130, 592, 256, 92)
    if (state === 'wrong') {
      g.strokeStyle = '#e5484d'
      g.lineWidth = 16
      g.beginPath()
      g.moveTo(50, 372)
      g.lineTo(590, 146)
      g.stroke()
    }
    this.signTex.needsUpdate = true
  }

  reset() {
    this.t = -1
    this.vel = 0
    this.fired = false
    this.won = false
    this.arm.rotation.x = REST
    this.ropeHeld.visible = true
    this.ropeTop.visible = this.ropeStub.visible = false
    this.axe.rotation.z = -0.45
  }
  cut() {
    if (this.t < 0) this.t = 0
  }

  update(dt: number, time: number) {
    this.glowK += ((this.won ? 1 : 0) - this.glowK) * Math.min(1, dt * 3)
    this.halo.visible = this.glowK > 0.01
    ;(this.halo.material as THREE.ShaderMaterial).uniforms.k.value = this.glowK * (0.75 + Math.sin(time * 4) * 0.12)
    if (this.t < 0) return
    this.t += dt
    // Замах і удар сокирою
    const s = this.t
    this.axe.rotation.z = s < 0.35 ? -0.45 - Math.sin((s / 0.35) * Math.PI * 0.5) * 0.5 : Math.min(1.9, -0.95 + ((s - 0.35) / 0.13) * 2.85)
    if (s < 0.46) return
    if (this.ropeHeld.visible) {
      this.ropeHeld.visible = false
      this.ropeTop.visible = this.ropeStub.visible = true
      this.onSnap?.(this.localToWorld(new THREE.Vector3(0.4, 1.3, ROPE_Z)))
    }
    // Обрізки падають назовні через раму
    const flop = Math.min(1, (s - 0.46) * 3.5)
    for (const o of this.ropeStub.children) o.rotation.z = o.userData.side * (0.85 - flop * 3.4)
    // Противага падає, плече злітає і потім гойдається біля вертикалі
    const a = this.arm.rotation.x
    const target = -1.75
    this.vel += (target - a) * 34 * dt
    if (this.fired) this.vel *= Math.exp(-2.6 * dt)
    this.arm.rotation.x = a + this.vel * dt
    if (this.arm.rotation.x < -2.1) {
      this.arm.rotation.x = -2.1 // упор
      this.vel *= -0.35
    }
    this.ropeTop.rotation.x = -this.arm.rotation.x + this.vel * 0.08
    if (!this.fired && this.arm.rotation.x < RELEASE) {
      this.fired = true
      this.onFire?.()
    }
  }
}
