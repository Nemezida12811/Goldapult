import {EDGE_R, PEEL_FLIGHT, PERCH, freeFloor, windSpeed, type P3} from './layout'
import type {Game, Kick} from './rules'

/** Прості боти для режиму тестера: гуляють, падають, ковзаються й кидають сніжки. */
export class Bot {
  p: P3
  yaw = Math.PI
  private vy = 0
  private push = {x: 0, z: 0}
  private goal: P3
  private stun = 0
  private rest = 0
  private snowIn = 3
  private wind = {a: 0, at: -9e9}
  private slipAsked = new Map<number, number>()

  constructor(readonly id: string, n: number) {
    this.p = {x: n * 2 - 4, y: 0, z: 9.8}
    this.goal = {...this.p}
  }
  blow(a: number) { this.wind = {a, at: performance.now()} }
  hit(k: Kick) {
    const f = k.slip ? 3 : 6.5 * (k.strong ? 5 : 1)
    this.push = {x: k.x * f, z: k.z * f}
    this.vy = k.strong ? 7.5 : k.slip ? 2.5 : 4.6
    this.stun = 2.5
    this.p.y = Math.max(this.p.y, 0.02)
  }
  /** Повертає сніжку [x,y,z,vx,vy,vz], якщо бот її кинув. */
  update(dt: number, game: Game, peels: number[], others: P3[], spectator: number | null): number[] | null {
    if (spectator !== null) {
      this.p = {...PERCH, x: spectator}
      this.goal = {x: 0, y: 0, z: 9}
      return null
    }
    if (this.p.y > 6) this.p = {x: 0, y: 0, z: 9.5}
    this.stun = Math.max(0, this.stun - dt)
    const r = Math.hypot(this.p.x, this.p.z)
    const ground = r <= EDGE_R && this.p.y > -0.6
    let vx = 0
    let vz = 0
    const dx = this.goal.x - this.p.x
    const dz = this.goal.z - this.p.z
    const d = Math.hypot(dx, dz)
    if (ground && this.stun <= 0) {
      if (d < 0.4) {
        this.rest -= dt
        if (this.rest <= 0) this.wander()
      } else {
        vx = (dx / d) * 3.4
        vz = (dz / d) * 3.4
        this.yaw = Math.atan2(vx, vz)
        // Уперся в перешкоду — шукає інше місце
        if (!freeFloor(this.p.x + (vx / 3.4) * 0.7, this.p.z + (vz / 3.4) * 0.7) && freeFloor(this.p.x, this.p.z)) this.wander()
      }
    }
    const w = game.event === 'wind' ? windSpeed(performance.now() - this.wind.at) : 0
    this.p.x += (vx + this.push.x + Math.sin(this.wind.a) * w) * dt
    this.p.z += (vz + this.push.z + Math.cos(this.wind.a) * w) * dt
    const k = Math.exp(-(this.p.y > 0 ? 0.6 : 9) * dt)
    this.push.x *= k
    this.push.z *= k
    this.vy -= 19 * dt
    this.p.y += this.vy * dt
    if (ground && this.p.y <= 0) { this.p.y = 0; this.vy = Math.max(0, this.vy) }
    if (this.p.y < -45) {
      this.p = {x: Math.random() * 4 - 2, y: 3, z: 10}
      this.push = {x: 0, z: 0}
      this.vy = this.stun = 0
      this.wander()
    }
    const now = performance.now()
    for (let i = 0; i < peels.length && this.p.y === 0 && this.stun <= 0; i += 3) {
      if (Math.hypot(peels[i + 1] - this.p.x, peels[i + 2] - this.p.z) > 0.5 || now - (this.slipAsked.get(peels[i]) ?? -9e9) < PEEL_FLIGHT) continue
      this.slipAsked.set(peels[i], now)
      game.action(this.id, {t: 'slip', id: peels[i], x: Math.sin(this.yaw), z: Math.cos(this.yaw)})
    }
    this.snowIn -= dt
    if (game.event !== 'winter' || this.snowIn > 0 || !ground || this.stun > 0 || !others.length) return null
    this.snowIn = 3.5 + Math.random() * 3
    const t = others[Math.floor(Math.random() * others.length)]
    const sx = t.x - this.p.x
    const sz = t.z - this.p.z
    const sd = Math.hypot(sx, sz)
    if (sd < 1.5 || sd > 16) return null
    this.yaw = Math.atan2(sx, sz)
    const time = sd / 13
    return [this.p.x + (sx / sd) * 0.6, this.p.y + 1.5, this.p.z + (sz / sd) * 0.6, (sx / sd) * 13, 6.5 * time - 0.1 / time, (sz / sd) * 13]
  }
  private wander() {
    this.rest = 0.5 + Math.random() * 2.5
    for (let i = 0; i < 20; i++) {
      const a = Math.random() * Math.PI * 2
      const d = Math.sqrt(Math.random()) * 13
      const x = Math.cos(a) * d
      const z = Math.sin(a) * d
      if (freeFloor(x, z)) { this.goal = {x, y: 0, z}; return }
    }
  }
}
