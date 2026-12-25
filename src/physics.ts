import RAPIER from '@dimforge/rapier3d-compat'
import {
  BRAZIERS, BUTTON, PALMS, PILES, PILE_SIZE, SNOW_PILE, CATAPULT_ANGLES, EDGE_R, GRAVITY, INGOT, PIVOT_Y, PLATE, REST, VAULT, throwSpeed, toLocal, toWorld, type P3,
} from './layout'

const STEP = 1 / 60
const LOST_Y = -24
export const CARRY_MAX = 5

/** Чому злиток зник зі сцени. */
export const GONE = {held: 0, burned: 1, fell: 2} as const

/** Пакет для гравців: a = [id, x,y,z, qx,qy,qz,qw, …], x = [id, причина, …], f = повний список. */
export interface GoldPacket {a: number[]; x?: number[]; f?: 1}

interface Ingot {
  id: number
  body: RAPIER.RigidBody
  holder: string | null
  flung: boolean // уже летить із катапульти, рятувати пізно
  sent: boolean
}
interface Walker {body: RAPIER.RigidBody; p: P3}

const round = (v: number, k: number) => Math.round(v * k) / k

/** Фізика всіх злитків. Працює лише в браузері хоста. */
export class GoldSim {
  private world = new RAPIER.World({x: 0, y: -GRAVITY, z: 0})
  private ingots = new Map<number, Ingot>()
  private walkers = new Map<string, Walker>()
  private plates: RAPIER.Collider[][] = []
  private floor!: RAPIER.Collider
  private palms: RAPIER.Collider[] = []
  private snow!: RAPIER.Collider
  private gone: number[] = []
  private nextId = 1
  private acc = 0
  private full = 0

  static async create() {
    await RAPIER.init()
    return new GoldSim()
  }

  private constructor() {
    this.world.timestep = STEP
    const fixed = (d: RAPIER.ColliderDesc, p: P3) =>
      this.world.createCollider(d.setTranslation(p.x, p.y, p.z).setFriction(0.9))
    // Товста плита: швидкий злиток крізь неї не проскочить
    this.floor = fixed(RAPIER.ColliderDesc.cylinder(2, EDGE_R), {x: 0, y: -2, z: 0})
    this.palms = PALMS.map(p => fixed(RAPIER.ColliderDesc.cylinder(2.2, 0.28), {...p, y: 2.2}))
    this.snow = fixed(RAPIER.ColliderDesc.ball(1.1), {...SNOW_PILE, y: -0.2})
    this.arena(null)
    fixed(RAPIER.ColliderDesc.cylinder(0.175, 1.4), {...VAULT, y: 0.175})
    fixed(RAPIER.ColliderDesc.cylinder(0.45, 0.85), {...BUTTON, y: 0.45})
    for (const b of BRAZIERS) fixed(RAPIER.ColliderDesc.cylinder(1.15, 0.4), {...b, y: 1.15})

    CATAPULT_ANGLES.forEach((a, i) => {
      const turn = {x: 0, y: Math.sin(-a / 2), z: 0, w: Math.cos(a / 2)}
      const box = (hx: number, hy: number, hz: number, x: number, y: number, z: number, tilt = 0) => {
        // поворот катапульти, а потім нахил довкола її осі X
        const s = Math.sin(tilt / 2)
        const c = Math.cos(tilt / 2)
        const q = {x: turn.w * s, y: turn.y * c, z: -turn.y * s, w: turn.w * c}
        return fixed(RAPIER.ColliderDesc.cuboid(hx, hy, hz).setRotation(q), toWorld(i, x, y, z))
      }
      for (const s of [-1, 1]) {
        box(0.14, 0.16, 2.2, s * 0.95, 0.62, 0.05)
        for (const z of [-1.5, 1.9]) box(0.1, 0.6, 0.55, s * 1.25, 0.6, z)
        box(0.13, 1.1, 0.35, s * 0.95, 1.6, 0)
        box(0.08, 2.65, 0.08, s * 1.55, 2.65, -3.05)
      }
      const plate = box(PLATE.half, PLATE.thick / 2, PLATE.half, 0, PLATE.y, PLATE.z)
      // Без бортиків, зате шорстка: злиток не з’їжджає від легкого поштовху
      plate.setFriction(2.5)
      plate.setFrictionCombineRule(RAPIER.CoefficientCombineRule.Max)
      const mid = 1.75
      const arm = box(0.15, 0.18, 1.75, 0, PIVOT_Y - Math.sin(REST) * mid, Math.cos(REST) * mid, REST)
      this.plates.push([plate, arm])
    })
  }

  // ---------- Рахунок ----------

  total() { return [...this.ingots.values()].filter(g => !g.flung).length }
  carried(id: string) { return [...this.ingots.values()].filter(g => g.holder === id).length }
  /** Скільки злитків лежить на кожній лопаті. */
  counts() {
    const n = [0, 0, 0, 0]
    for (const g of this.ingots.values()) {
      const c = this.plateOf(g)
      if (c >= 0) n[c]++
    }
    return n
  }
  private plateOf(g: Ingot) {
    if (g.holder || g.flung) return -1
    const p = g.body.translation()
    return CATAPULT_ANGLES.findIndex((_, i) => {
      const l = toLocal(i, p)
      return Math.abs(l.x) < PLATE.half + 0.12 && Math.abs(l.z - PLATE.z) < PLATE.half + 0.12 && l.y > PLATE.y && l.y < 3
    })
  }

  // ---------- Етапи раунду ----------

  /** Рівно n нових злитків купою на піддоні. */
  reset(n: number) {
    for (const g of [...this.ingots.values()]) this.remove(g, GONE.held)
    this.openPlates()
    for (let i = 0; i < n; i++) this.create()
    this.stack()
  }
  private create() {
    const body = this.world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setCcdEnabled(true).setAngularDamping(0.7).setLinearDamping(0.05))
    this.world.createCollider(
      RAPIER.ColliderDesc.cuboid(INGOT.x / 2, INGOT.y / 2, INGOT.z / 2).setDensity(6).setFriction(0.95).setRestitution(0.06), body)
    const g: Ingot = {id: this.nextId++, body, holder: null, flung: false, sent: false}
    this.ingots.set(g.id, g)
    return g
  }
  /** Бонусні злитки падають згори на лопату; lay — покласти одразу, без польоту. */
  addGold(plate: number, n: number, lay = false) {
    const have = this.counts()[plate]
    for (let i = 0; i < n; i++) {
      const k = i % 4
      const y = lay ? 0.85 + (Math.floor((have + i) / 4) + 1) * 0.3 : 2.2 + Math.floor(i / 4) * 0.35
      this.place(this.create(), toWorld(plate, ((k % 2) - 0.5) * 0.8, y, PLATE.z + (Math.floor(k / 2) - 0.5) * 0.6), -CATAPULT_ANGLES[plate])
    }
  }
  /** Перешкоди й підлога під поточний івент. */
  arena(event: string | null) {
    const ice = event === 'winter'
    this.floor.setFriction(ice ? 0.03 : 0.9)
    this.floor.setFrictionCombineRule(ice ? RAPIER.CoefficientCombineRule.Min : RAPIER.CoefficientCombineRule.Average)
    this.snow.setEnabled(ice)
    this.palms.forEach(c => c.setEnabled(event === 'monkeys'))
    for (const g of this.ingots.values()) if (!g.holder) g.body.wakeUp()
  }
  where(id: string): P3 | undefined { return this.walkers.get(id)?.p }

  /** Повернути все вціліле на піддон перед новим раундом. */
  restack() {
    this.openPlates()
    this.stack()
  }
  private openPlates() {
    this.plates.flat().forEach(c => c.setEnabled(true))
  }
  private stack() {
    let i = 0
    for (const g of this.ingots.values()) {
      const pile = PILES[Math.min(PILES.length - 1, Math.floor(i / PILE_SIZE))]
      const layer = Math.floor((i % PILE_SIZE) / 6)
      const k = i++ % 6
      const x = (Math.floor(k / 3) - 0.5) * 0.74
      const z = ((k % 3) - 1) * 0.4
      const turn = layer % 2 === 1
      this.place(g, {x: pile.x + (turn ? z : x), y: pile.y + INGOT.y / 2 + layer * (INGOT.y + 0.012), z: pile.z + (turn ? x : z)}, turn ? Math.PI / 2 : 0)
    }
  }
  private place(g: Ingot, p: P3, yaw: number) {
    g.holder = null
    g.sent = false
    g.body.setEnabled(true)
    g.body.setTranslation(p, true)
    g.body.setRotation({x: 0, y: Math.sin(yaw / 2), z: 0, w: Math.cos(yaw / 2)}, true)
    g.body.setLinvel({x: 0, y: 0, z: 0}, true)
    g.body.setAngvel({x: 0, y: 0, z: 0}, true)
  }

  /** Згорає все, що не лежить на лопатах (або не на вказаних лопатах). */
  burnExcept(keep?: number[]) {
    for (const g of [...this.ingots.values()]) {
      if (g.flung) continue
      const c = this.plateOf(g)
      if (c < 0 || (keep && !keep.includes(c))) this.remove(g, GONE.burned)
    }
  }
  /** Мотузку перерізано: катапульта жбурляє все, що на ній лежало. */
  fling(i: number) {
    const a = CATAPULT_ANGLES[i]
    for (const g of this.ingots.values()) {
      if (this.plateOf(g) !== i) continue
      const v = 10.5 + Math.random() * 3
      g.flung = true
      g.body.setLinvel({x: Math.sin(a) * v + (Math.random() - 0.5) * 2, y: 14.5 + Math.random() * 3, z: -Math.cos(a) * v + (Math.random() - 0.5) * 2}, true)
      g.body.setAngvel({x: Math.random() * 12 - 6, y: Math.random() * 12 - 6, z: Math.random() * 12 - 6}, true)
    }
    this.plates[i].forEach(c => c.setEnabled(false))
  }

  // ---------- Гравці ----------

  setPlayer(id: string, p: P3) {
    let w = this.walkers.get(id)
    if (!w) {
      const body = this.world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(p.x, p.y + 0.95, p.z))
      this.world.createCollider(RAPIER.ColliderDesc.capsule(0.55, 0.36).setFriction(0.3), body)
      w = {body, p}
      this.walkers.set(id, w)
    }
    const far = Math.hypot(p.x - w.p.x, p.y - w.p.y, p.z - w.p.z) > 2.5
    w.p = {...p}
    // Після телепорту не тягнемо капсулу крізь усю арену
    if (far) w.body.setTranslation({x: p.x, y: p.y + 0.95, z: p.z}, true)
    w.body.setNextKinematicTranslation({x: p.x, y: p.y + 0.95, z: p.z})
  }
  removePlayer(id: string) {
    const w = this.walkers.get(id)
    let k = 0
    for (const g of this.ingots.values()) {
      if (g.holder !== id) continue
      if (w) this.place(g, {x: w.p.x, y: Math.max(0.3, w.p.y + 0.3) + k++ * 0.26, z: w.p.z}, 0)
      else g.holder = null
    }
    if (w) this.world.removeRigidBody(w.body)
    this.walkers.delete(id)
  }
  /** Гравець упав із платформи: те, що ніс, пропало. */
  loseCarried(id: string) {
    let n = 0
    for (const g of [...this.ingots.values()]) if (g.holder === id) { this.remove(g, GONE.held); n++ }
    return n
  }

  grab(id: string, ingot: number) {
    const g = this.ingots.get(ingot)
    const w = this.walkers.get(id)
    if (!g || !w || g.holder || g.flung || this.carried(id) >= CARRY_MAX) return false
    const p = g.body.translation()
    // Запас на затримку мережі
    if (Math.hypot(p.x - w.p.x, p.y - w.p.y - 1, p.z - w.p.z) > 4.2) return false
    g.holder = id
    g.body.setEnabled(false)
    this.gone.push(g.id, GONE.held)
    // Сусіди могли спиратися на цей злиток
    for (const o of this.ingots.values()) if (!o.holder) o.body.wakeUp()
    return true
  }
  /**
   * Удар ногою. Найближчий злиток перед гравцем летить на повну, сусідні з ним слабше.
   * Повертає id гравця, якого зачепило, та чи вдарили по золоту.
   */
  kick(id: string, dir: P3, withGold: boolean): {hit: string | null; gold: boolean} {
    const none = {hit: null, gold: false}
    const w = this.walkers.get(id)
    const len = Math.hypot(dir.x, dir.z)
    if (!w || !(len > 0.01) || w.p.y < -0.5) return none
    const dx = dir.x / len
    const dz = dir.z / len
    /** Відстань до точки, якщо вона в секторі перед ногою. */
    const ahead = (p: P3, reach: number) => {
      const x = p.x - w.p.x
      const z = p.z - w.p.z
      const d = Math.hypot(x, z)
      return d < reach && (d < 0.3 || (x * dx + z * dz) / d > 0.6) ? d : Infinity
    }
    let hit: string | null = null
    let best = 2.1
    for (const [other, o] of this.walkers) {
      if (other === id || Math.abs(o.p.y - w.p.y) > 1.2) continue
      const d = ahead(o.p, best)
      if (d < best) { best = d; hit = other }
    }
    if (hit) return {hit, gold: false}
    if (!withGold) return none

    let ball: Ingot | null = null
    best = 1.9
    for (const g of this.ingots.values()) {
      if (g.holder || g.flung) continue
      const p = g.body.translation()
      if (p.y - w.p.y < -0.3 || p.y - w.p.y > 1.15) continue
      const d = ahead(p, best)
      if (d < best) { best = d; ball = g }
    }
    if (!ball) return none
    const c = ball.body.translation()
    for (const g of this.ingots.values()) {
      if (g.holder || g.flung) continue
      const p = g.body.translation()
      const k = Math.max(0, 1 - Math.hypot(p.x - c.x, p.y - c.y, p.z - c.z) / 0.85)
      if (!k) continue
      const side = (Math.random() - 0.5) * 1.6
      g.body.setLinvel({x: (dx * 8.5 - dz * side) * k, y: 3.6 * k, z: (dz * 8.5 + dx * side) * k}, true)
      // Крутиться вперед, як м'яч після удару носком
      g.body.setAngvel({x: dz * 9 * k, y: (Math.random() - 0.5) * 5, z: -dx * 9 * k}, true)
    }
    return {hit: null, gold: true}
  }
  /** Злитки випадають із рук довкола гравця й трохи летять за напрямком удару. */
  dropCarried(id: string, dir: P3) {
    const w = this.walkers.get(id)
    if (!w) return 0
    const held = [...this.ingots.values()].filter(g => g.holder === id)
    const spin = Math.random() * 6
    held.forEach((g, i) => {
      const a = spin + (i / held.length) * Math.PI * 2
      const x = Math.cos(a)
      const z = Math.sin(a)
      // Поза капсулою гравця, щоб злиток не вистрілив із неї
      this.place(g, {x: w.p.x + x * 0.82, y: Math.max(0.4, w.p.y + 1), z: w.p.z + z * 0.82}, -a)
      g.body.setLinvel({x: x * 1.3 + dir.x * 2, y: 2 + Math.random(), z: z * 1.3 + dir.z * 2}, true)
      g.body.setAngvel({x: Math.random() * 8 - 4, y: Math.random() * 8 - 4, z: Math.random() * 8 - 4}, true)
    })
    return held.length
  }
  throw(id: string, from: P3, dir: P3, k: number) {
    const w = this.walkers.get(id)
    const g = [...this.ingots.values()].filter(o => o.holder === id).pop()
    const len = Math.hypot(dir.x, dir.y, dir.z)
    if (!g || !w || !(len > 0.01) || ![from.x, from.y, from.z, k].every(Number.isFinite)) return false
    const near = Math.hypot(from.x - w.p.x, from.y - w.p.y - 1.4, from.z - w.p.z) < 3
    const v = throwSpeed(k) / len
    this.place(g, near ? from : {x: w.p.x + dir.x / len, y: w.p.y + 1.5, z: w.p.z + dir.z / len}, Math.atan2(-dir.x, -dir.z))
    g.body.setLinvel({x: dir.x * v, y: dir.y * v, z: dir.z * v}, true)
    g.body.setAngvel({x: (Math.random() - 0.5) * 2, y: (Math.random() - 0.5) * 2.5, z: 0}, true)
    return true
  }

  // ---------- Крок і розсилка ----------

  step(dt: number) {
    // У фоновій вкладці таймер спрацьовує раз на секунду, наздоганяємо
    this.acc = Math.min(this.acc + dt, 1.2)
    while (this.acc >= STEP) {
      this.acc -= STEP
      this.world.step()
    }
    for (const g of [...this.ingots.values()]) if (!g.holder && g.body.translation().y < LOST_Y) this.remove(g, GONE.fell)
  }
  private remove(g: Ingot, why: number) {
    this.world.removeRigidBody(g.body)
    this.ingots.delete(g.id)
    this.gone.push(g.id, why)
  }
  /** Лише рухомі злитки, а час від часу весь список. null, якщо слати нічого. */
  packet(dt: number): GoldPacket | null {
    this.full -= dt
    const all = this.full <= 0
    if (all) this.full = 1
    const a: number[] = []
    for (const g of this.ingots.values()) {
      if (g.holder) continue
      const moving = !g.body.isSleeping()
      if (!all && !moving && g.sent) continue
      g.sent = !moving
      const p = g.body.translation()
      const q = g.body.rotation()
      a.push(g.id, round(p.x, 500), round(p.y, 500), round(p.z, 500), round(q.x, 1000), round(q.y, 1000), round(q.z, 1000), round(q.w, 1000))
    }
    const x = this.gone
    this.gone = []
    if (!all && !a.length && !x.length) return null
    return {a, ...(x.length ? {x} : {}), ...(all ? {f: 1 as const} : {})}
  }
  free() { this.world.free() }
}
