import * as THREE from 'three'
import {FONT, PLAYER_COLORS} from './textures'
import {Flame} from './flame'
import {GoldStack, goldMat} from './gold'

export const skins = ['#f2c29b', '#e0a878', '#a86f4a', '#f6d2b3', '#7c4d33', '#efb68c', '#c98e63', '#f4cba6']
const std = (color: string, roughness = 0.75) => new THREE.MeshStandardMaterial({color, roughness})
const mesh = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => {
  const o = new THREE.Mesh(g, m)
  o.position.set(x, y, z)
  o.castShadow = true
  return o
}

export const KICK_LEN = 0.54
/** Скільки вдарений лежить разом із падінням і вставанням, секунд. */
export const DOWN_LEN = 2.5
export const DOWN_HIT = 0.42 // коли торкається підлоги
/** 0 — стоїть, 1 — лежить. t: секунди від удару. */
export function lying(t: number) {
  if (t < 0 || t >= DOWN_LEN) return 0
  const smooth = (x: number) => x * x * (3 - 2 * x)
  if (t < DOWN_HIT) return smooth(t / DOWN_HIT)
  return 1 - smooth(Math.max(0, (t - (DOWN_LEN - 0.5)) / 0.5))
}
/** Кут ноги під час удару: замах назад, різкий мах уперед, повернення. */
export function kickAngle(t: number) {
  if (t < 0.13) return -0.85 * Math.sin((t / 0.13) * Math.PI * 0.5)
  if (t < 0.22) return -0.85 + ((t - 0.13) / 0.09) * 2.6
  return 1.75 * Math.cos((Math.min(1, (t - 0.22) / (KICK_LEN - 0.22)) * Math.PI) / 2)
}

const ghost = new THREE.MeshBasicMaterial({colorWrite: false, depthWrite: false})

/** Невеликий чоловічок із простими процедурними анімаціями. Обличчям дивиться в +Z. */
export class Character extends THREE.Group {
  readonly target = new THREE.Vector3()
  targetYaw = 0
  speed = 0
  ready = false
  private rig = new THREE.Group()
  private torso = new THREE.Group()
  private head = new THREE.Group()
  private arms: THREE.Group[] = []
  private legs: THREE.Group[] = []
  private eyes: THREE.Mesh[] = []
  private held = new GoldStack(5, 2)
  private phase = Math.random() * 6
  private carryK = 0
  private cheer = 0
  private kickT = 0
  private hitT = 0
  private fallSide = -1 // 1 — долілиць, -1 — на спину
  readonly label: THREE.Sprite
  private flame = new Flame()
  private heat = 0
  /** 0 — не горить, 1 — рейдж, проміжне — тліє, поки не витратив сильний пінок. */
  burn = 0

  constructor(name: string, colorIndex: number) {
    super()
    const color = PLAYER_COLORS[colorIndex % PLAYER_COLORS.length]
    const shirt = std(color, 0.7)
    const skin = std(skins[colorIndex % skins.length], 0.6)
    const pants = std('#33405e', 0.85)
    const boots = std('#4a2f22', 0.7)
    const dark = std('#1d1720', 0.35)

    for (const s of [-1, 1]) {
      const leg = new THREE.Group()
      leg.position.set(s * 0.17, 0.52, 0)
      const boot = mesh(new THREE.SphereGeometry(0.17, 16, 12), boots, 0, -0.42, 0.06)
      boot.scale.set(1, 0.65, 1.4)
      leg.add(mesh(new THREE.CapsuleGeometry(0.13, 0.24, 4, 12), pants, 0, -0.18, 0), boot)
      this.legs.push(leg)
      this.rig.add(leg)
    }
    this.torso.position.y = 0.52
    const body = mesh(new THREE.CapsuleGeometry(0.33, 0.3, 8, 22), shirt, 0, 0.33, 0)
    body.scale.z = 0.86
    const belt = mesh(new THREE.CylinderGeometry(0.335, 0.33, 0.1, 22), boots, 0, 0.12, 0)
    belt.scale.z = 0.88
    this.torso.add(body, belt, mesh(new THREE.BoxGeometry(0.14, 0.11, 0.05), goldMat, 0, 0.12, 0.29))
    const scarf = mesh(new THREE.TorusGeometry(0.22, 0.08, 10, 22), std('#fff3dd', 0.95), 0, 0.68, 0)
    scarf.rotation.x = Math.PI / 2
    this.torso.add(scarf)
    for (const s of [-1, 1]) {
      const arm = new THREE.Group()
      arm.position.set(s * 0.36, 0.52, 0)
      arm.add(mesh(new THREE.CapsuleGeometry(0.1, 0.28, 4, 12), shirt, 0, -0.18, 0), mesh(new THREE.SphereGeometry(0.115, 14, 10), skin, 0, -0.42, 0))
      this.arms.push(arm)
      this.torso.add(arm)
    }

    this.head.position.y = 0.98
    const skull = mesh(new THREE.SphereGeometry(0.4, 30, 22), skin)
    skull.scale.set(1, 0.95, 0.95)
    this.head.add(skull, mesh(new THREE.SphereGeometry(0.06, 12, 8), skin, 0, -0.03, 0.4))
    for (const s of [-1, 1]) {
      const eye = mesh(new THREE.SphereGeometry(0.058, 14, 10), dark, s * 0.145, 0.05, 0.352)
      eye.scale.set(1, 1.35, 0.6)
      const shine = mesh(new THREE.SphereGeometry(0.017, 8, 6), new THREE.MeshBasicMaterial({color: '#fff'}), 0.018, 0.022, 0.052)
      eye.add(shine)
      this.eyes.push(eye)
      this.head.add(eye, mesh(new THREE.SphereGeometry(0.08, 12, 8), skin, s * 0.39, 0, 0))
      const cheek = mesh(new THREE.CircleGeometry(0.055, 14), new THREE.MeshBasicMaterial({color: '#ff7a6b', transparent: true, opacity: 0.35}), s * 0.235, -0.075, 0.325)
      cheek.rotation.y = s * 0.65
      cheek.castShadow = false
      this.head.add(cheek)
    }
    const smile = mesh(new THREE.TorusGeometry(0.08, 0.015, 6, 14, Math.PI), dark, 0, -0.1, 0.36)
    smile.rotation.set(-0.25, 0, Math.PI)
    this.head.add(smile, makeHat(colorIndex, color))
    this.flame.position.y = -0.1
    this.head.add(this.flame)
    this.torso.add(this.head)

    this.held.position.set(0, 0.12, 0.62)
    this.torso.add(this.held)
    this.rig.add(this.torso)
    this.add(this.rig)
    this.label = makeLabel(name, color)
    this.label.position.y = 2.65
    this.add(this.label)
  }

  kick() {
    this.kickT = KICK_LEN
  }
  /** Отримав пінка: падає в бік удару, лежить і встає. */
  hurt(x: number, z: number) {
    this.hitT = DOWN_LEN
    this.fallSide = x * Math.sin(this.rotation.y) + z * Math.cos(this.rotation.y) > 0 ? 1 : -1
  }
  /** Від першого лиця власне тіло не видно, але тінь лишається. */
  setGhost(on: boolean) {
    this.rig.traverse(o => {
      if (!(o instanceof THREE.Mesh)) return
      o.userData.mat ??= o.material
      o.material = on ? ghost : o.userData.mat
    })
  }
  setCarry(n: number) {
    this.held.setCount(n)
  }
  celebrate() {
    this.cheer = 3
  }
  /** Відстань, на яку персонаж став ближче до цілі, задає швидкість анімації. */
  follow(dt: number) {
    const k = 1 - Math.exp(-14 * dt)
    const px = this.position.x
    const pz = this.position.z
    if (this.position.distanceToSquared(this.target) > 36) this.position.copy(this.target)
    else this.position.lerp(this.target, k)
    this.speed = dt > 0 ? Math.hypot(this.position.x - px, this.position.z - pz) / dt : 0
    const d = Math.atan2(Math.sin(this.targetYaw - this.rotation.y), Math.cos(this.targetYaw - this.rotation.y))
    this.rotation.y += d * k
  }

  update(dt: number, time: number) {
    const run = Math.min(1, this.speed / 6)
    this.phase += dt * (3 + this.speed * 1.75)
    this.cheer = Math.max(0, this.cheer - dt)
    const joy = Math.min(1, this.cheer * 2)
    const air = this.position.y > 0.03
    const sw = Math.sin(this.phase) * run
    this.legs[0].rotation.x = air ? 0.7 : sw * 0.95
    this.legs[1].rotation.x = air ? -0.45 : -sw * 0.95
    this.kickT = Math.max(0, this.kickT - dt)
    const swing = this.kickT > 0 ? kickAngle(KICK_LEN - this.kickT) : 0
    if (this.kickT > 0) {
      this.legs[0].rotation.x = 0.1
      this.legs[1].rotation.x = -swing
    }
    this.hitT = Math.max(0, this.hitT - dt)
    const fall = lying(DOWN_LEN - this.hitT)
    this.rig.rotation.x = this.fallSide * fall * Math.PI * 0.5
    this.rig.position.y += fall * 0.36
    this.label.position.y = 2.65 - fall * 1.4 + this.heat * 0.95
    if (fall > 0.9) this.legs.forEach((l, i) => (l.rotation.x = Math.sin(time * 9 + i * 2) * 0.13)) // дриґає ногами
    this.heat += (this.burn - this.heat) * Math.min(1, dt * 5)
    this.flame.visible = this.heat > 0.02
    this.flame.scale.set(2 * this.heat, 1.6 * this.heat, 2 * this.heat)
    this.carryK += ((this.held.count > 0 ? 1 : 0) - this.carryK) * Math.min(1, dt * 12)
    const c = this.carryK
    this.arms.forEach((a, i) => {
      const s = i ? 1 : -1
      const free = (i ? sw : -sw) * 0.9 + (air ? -1.3 : 0)
      a.rotation.x = THREE.MathUtils.lerp(THREE.MathUtils.lerp(free, -1.15, c), -2.9 + Math.sin(time * 16) * 0.2, joy)
      a.rotation.z = THREE.MathUtils.lerp(s * 0.16, -s * 0.22, c) + s * (fall * 1.5 + Math.abs(swing) * 0.35)
    })
    this.rig.position.y = Math.abs(Math.cos(this.phase)) * run * 0.09 + Math.abs(Math.sin(time * 8)) * joy * 0.35
    this.torso.rotation.x = run * 0.13 - c * 0.08 - swing * 0.16
    this.torso.scale.y = 1 + Math.sin(time * 2.4 + this.phase * 0.05) * 0.012
    this.head.rotation.z = Math.sin(this.phase) * run * 0.04
    const blink = (time * 0.7 + this.id * 0.37) % 2.6 < 0.09 ? 0.12 : 1.35
    this.eyes.forEach(e => (e.scale.y = blink))
  }
  dispose() {
    this.label.material.map?.dispose()
    this.label.material.dispose()
    this.traverse(o => {
      if (o instanceof THREE.Mesh && !(o instanceof THREE.InstancedMesh) && !(o instanceof Flame)) o.geometry.dispose()
    })
  }
}

function makeHat(i: number, color: string) {
  const g = new THREE.Group()
  const c = std(color, 0.6)
  const dark = std('#2b2230', 0.55)
  const cyl = (a: number, b: number, h: number, m: THREE.Material, y: number, seg = 28) => mesh(new THREE.CylinderGeometry(a, b, h, seg), m, 0, y, 0)
  switch (i % 8) {
    case 0: // циліндр
      g.add(cyl(0.5, 0.5, 0.045, dark, 0.24), cyl(0.33, 0.3, 0.48, dark, 0.49), cyl(0.312, 0.306, 0.1, c, 0.31))
      break
    case 1: // шапка з помпоном
      g.add(mesh(new THREE.SphereGeometry(0.425, 26, 14, 0, Math.PI * 2, 0, Math.PI * 0.44), c, 0, 0.03, 0),
        cyl(0.43, 0.43, 0.13, std('#fff3dd', 1), 0.1), mesh(new THREE.SphereGeometry(0.13, 14, 10), std('#fff3dd', 1), 0, 0.5, 0))
      break
    case 2: { // корона
      g.add(cyl(0.34, 0.31, 0.16, goldMat, 0.33))
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2
        g.add(mesh(new THREE.ConeGeometry(0.085, 0.2, 8), goldMat, Math.cos(a) * 0.29, 0.49, Math.sin(a) * 0.29))
      }
      break
    }
    case 3: // чарівницький ковпак
      g.add(cyl(0.56, 0.56, 0.045, c, 0.2), mesh(new THREE.ConeGeometry(0.34, 0.85, 26), c, 0, 0.62, 0), cyl(0.33, 0.345, 0.09, goldMat, 0.26))
      break
    case 4: // шолом із рогами
      g.add(mesh(new THREE.SphereGeometry(0.43, 26, 14, 0, Math.PI * 2, 0, Math.PI * 0.42), std('#8b8f9c', 0.35), 0, 0.03, 0))
      for (const s of [-1, 1]) {
        const h = mesh(new THREE.ConeGeometry(0.09, 0.42, 12), std('#fff0d0', 0.5), s * 0.46, 0.38, 0)
        h.rotation.z = -s * 0.5
        g.add(h)
      }
      break
    case 5: // бант і чубчик
      g.add(mesh(new THREE.SphereGeometry(0.425, 26, 14, 0, Math.PI * 2, 0, Math.PI * 0.42), std('#5a2f26', 0.8), 0, 0.03, -0.03))
      for (const s of [-1, 1]) {
        const b = mesh(new THREE.ConeGeometry(0.14, 0.26, 14), c, s * 0.14, 0.47, 0)
        b.rotation.z = s * Math.PI / 2
        g.add(b)
      }
      break
    case 6: { // кепка
      g.add(mesh(new THREE.SphereGeometry(0.425, 26, 14, 0, Math.PI * 2, 0, Math.PI * 0.42), c, 0, 0.03, 0))
      const v = cyl(0.3, 0.3, 0.04, c, 0.16)
      v.position.z = 0.36
      g.add(v)
      break
    }
    default: // кухарський ковпак
      g.add(cyl(0.33, 0.31, 0.26, std('#ffffff', 0.9), 0.36), mesh(new THREE.SphereGeometry(0.4, 20, 14), std('#ffffff', 0.9), 0, 0.6, 0))
      g.children[1].scale.y = 0.6
  }
  g.rotation.x = -0.08
  return g
}

function makeLabel(name: string, color: string) {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 96
  const g = c.getContext('2d')!
  g.font = `600 46px ${FONT}`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.lineWidth = 12
  g.lineJoin = 'round'
  g.strokeStyle = 'rgba(28,14,34,.85)'
  g.strokeText(name, 256, 50, 490)
  g.fillStyle = color
  g.fillText(name, 256, 50, 490)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  const s = new THREE.Sprite(new THREE.SpriteMaterial({map: t, depthWrite: false, toneMapped: false}))
  s.scale.set(2.5, 0.47, 1)
  return s
}
