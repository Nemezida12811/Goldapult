import * as THREE from 'three'
import {KICK_LEN, kickAngle, skins} from './character'
import {GoldStack} from './gold'
import {PLAYER_COLORS} from './textures'

/** Руки перед камерою в режимі від першого лиця. */
export class Hands extends THREE.Group {
  private arms: THREE.Group[] = []
  private gold = new GoldStack(5, 2)
  private hold = new THREE.Group()
  private k = 0
  private phase = 0
  private grab = 0
  private n = 0
  private leg = new THREE.Group()
  private kickT = 0

  constructor(color: number) {
    super()
    const skin = new THREE.MeshStandardMaterial({color: skins[color % skins.length], roughness: 0.6})
    const sleeve = new THREE.MeshStandardMaterial({color: PLAYER_COLORS[color % PLAYER_COLORS.length], roughness: 0.75})
    for (const s of [-1, 1]) {
      const a = new THREE.Group()
      const palm = new THREE.Mesh(new THREE.SphereGeometry(0.075, 20, 14), skin)
      palm.scale.set(0.8, 0.62, 1.15)
      a.add(palm)
      for (let i = 0; i < 4; i++) {
        const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.017, 0.05, 4, 10), skin)
        f.position.set((i - 1.5) * 0.03, 0.006, -0.088)
        f.rotation.x = Math.PI / 2 - 0.25
        a.add(f)
      }
      const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.019, 0.045, 4, 10), skin)
      thumb.position.set(-s * 0.068, 0.025, -0.03)
      thumb.rotation.set(Math.PI / 2, 0, s * 0.6)
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.076, 0.05, 20), sleeve)
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.095, 0.55, 20), sleeve)
      cuff.rotation.x = arm.rotation.x = Math.PI / 2
      cuff.position.z = 0.1
      arm.position.z = 0.38
      a.add(thumb, cuff, arm)
      this.arms.push(a)
      this.hold.add(a)
    }
    // Нога для пінка: з'являється знизу лише під час удару
    const pants = new THREE.MeshStandardMaterial({color: '#33405e', roughness: 0.85})
    const boot = new THREE.MeshStandardMaterial({color: '#7a4a2c', roughness: 0.55})
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.075, 0.8, 18), pants)
    shin.position.y = -0.42
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.088, 0.2, 18), boot)
    top.position.y = -0.8
    const foot = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.2, 6, 16), boot)
    foot.rotation.x = Math.PI / 2
    foot.position.set(0, -0.91, -0.1)
    this.leg.add(shin, top, foot)
    this.leg.position.set(0.16, -0.5, 0)
    this.leg.visible = false
    this.add(this.leg)
    this.gold.castShadow = false
    this.gold.scale.setScalar(0.28)
    this.hold.add(this.gold)
    this.ball.visible = false
    this.ball.position.set(0, 0.075, -0.05)
    this.arms[1].add(this.ball)
    this.add(this.hold)
  }

  /** Замах: що довше тримаєш кидок, то далі руки відведені назад. */
  charge = 0
  down = 0
  snow = 0
  private ball = new THREE.Mesh(new THREE.SphereGeometry(0.085, 18, 14), new THREE.MeshStandardMaterial({color: '#f4f9ff', roughness: 0.9}))

  kick() {
    this.kickT = KICK_LEN
  }

  update(dt: number, speed: number, carry: number) {
    this.ball.visible = this.snow > 0
    if (carry !== this.n) { this.grab = 1; this.n = carry }
    this.gold.setCount(carry)
    this.kickT = Math.max(0, this.kickT - dt)
    this.leg.visible = this.kickT > 0
    this.leg.rotation.x = kickAngle(KICK_LEN - this.kickT)
    this.grab = Math.max(0, this.grab - dt * 6)
    this.k += ((carry ? 1 : 0) - this.k) * Math.min(1, dt * 12)
    const run = Math.min(1, speed / 6)
    this.phase += dt * (2 + run * 9)
    const {k} = this
    this.gold.position.set(0, -0.4, -0.72)
    this.arms.forEach((a, i) => {
      const s = i ? 1 : -1
      const swing = Math.sin(this.phase + (i ? Math.PI : 0)) * run
      a.position.set(s * THREE.MathUtils.lerp(0.36, 0.12, k), THREE.MathUtils.lerp(-0.42 + swing * 0.03, -0.4, k), THREE.MathUtils.lerp(-0.62 - swing * 0.1, -0.66, k))
      a.rotation.set(THREE.MathUtils.lerp(0.12, 0.02, k), s * THREE.MathUtils.lerp(0.16, 0.42, k), s * THREE.MathUtils.lerp(-0.2, 0.15, k))
    })
    this.hold.position.set(Math.cos(this.phase * 0.5) * 0.012 * run, Math.abs(Math.sin(this.phase * 0.5)) * 0.018 * run - Math.sin(this.grab * Math.PI) * 0.035 + this.charge * 0.03 - this.down * 0.6, this.charge * 0.14)
  }
}
