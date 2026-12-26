import {Bot} from './bots'
import {connect, offline, type MsgType, type Net} from './net'
import {perchX} from './layout'
import type {GoldPacket, GoldSim} from './physics'
import type {Question} from './questions'
import {Game, type Action, type Fx, type GameState, type Kick, type Secret, type Settings, type TestNote} from './rules'

export type Pos = [number, number, number, number] // x, y, z, поворот

interface Events {
  state(s: GameState): void
  pos(id: string, p: Pos): void
  gold(d: GoldPacket): void
  kick(k: Kick): void
  fall(id: string, rare: boolean): void
  fx(f: Fx): void
  /** Кинута сніжка: x,y,z і швидкість. */
  snow(from: string, b: number[]): void
  /** Моя таємна роль у режимі «Зрадник». */
  role(s: Secret): void
  gone(id: string): void
  hostLost(): void
  full(): void
  error(text: string): void
}

/**
 * Одна кімната. Хост рахує гру й розсилає стан, решта надсилає лише дії.
 * Кожен сам розсилає позицію свого персонажа, а злитки рухає фізика хоста.
 */
export class Session {
  net!: Net
  hostId: string | null = null
  private game: Game | null = null
  private sim: GoldSim | null = null
  private lastTick = performance.now()
  private wasDown = new Set<string>()
  private timer = 0
  private lastState = 0
  private lastHello = 0
  private gotState = false
  private bots = new Map<string, Bot>()
  private botNo = 0
  private spectators = new Map<string, number>() // хто дивиться згори і де стоїть
  private told = new Map<string, string>() // які ролі вже надіслано
  private peels: number[] = []

  private constructor(private name: string, private on: Events) {}

  static async open(mode: 'host' | 'guest' | 'solo', code: string, name: string, on: Events) {
    const s = new Session(name, on)
    if (mode !== 'guest') {
      // Фізика потрібна лише хосту, гості її не завантажують
      const {GoldSim} = await import('./physics')
      s.sim = await GoldSim.create()
      s.game = new Game(s.sim)
      s.game.onKick = k => {
        s.net.send('kick', k)
        on.kick(k)
        if (k.hit) s.bots.get(k.hit)?.hit(k)
      }
      s.game.onFx = f => {
        s.net.send('fx', f)
        on.fx(f)
        if (f.t === 'wind') s.bots.forEach(b => b.blow(f.a))
      }
    }
    s.net = mode === 'solo' ? offline() : await connect(code, {
      onMessage: (t, d, from) => s.receive(t, d, from),
      onJoin: id => { if (!s.game) s.net?.send('hello', name, id) },
      onLeave: id => s.left(id),
      onError: text => on.error(text),
    })
    if (s.game) {
      s.hostId = s.net.selfId
      s.game.join(s.net.selfId, name)
    }
    // setInterval, а не кадри: хост має рахувати час і у фоновій вкладці
    s.timer = window.setInterval(() => s.tick(), 33)
    s.tick()
    return s
  }

  get isHost() { return !!this.game }
  get connected() { return this.isHost || this.gotState }

  act(a: Action) {
    if (this.game) this.game.action(this.net.selfId, a)
    else if (this.hostId) this.net.send('act', a, this.hostId)
  }
  start(q: Question[], s: Settings, botName = 'Bot') {
    if (!this.game) return
    this.told.clear()
    // Самому зрадника не перевірити, тож у режимі тестера вільні місця займають боти
    if (s.mode === 'traitor' && s.tester) while (this.game.players.size < 4) this.addBot(botName)
    this.game.start(q, s)
  }
  private addBot(name: string) {
    const id = `bot-${++this.botNo}`
    if (!this.game!.join(id, `${name} ${this.botNo}`, true)) return false
    this.bots.set(id, new Bot(id, this.bots.size))
    return true
  }
  toLobby() { this.game?.toLobby() }
  /** Панель тестера: команди правил плюс боти. */
  test(cmd: string, botName = 'Bot'): TestNote | null {
    const g = this.game
    if (!g) return null
    if (cmd === 'bot') return this.addBot(botName) ? null : 'tFull'
    if (cmd === 'nobots') {
      for (const id of this.bots.keys()) { g.leave(id); this.on.gone(id) }
      this.bots.clear()
      return null
    }
    return g.test(cmd, this.net.selfId)
  }
  sendSnow(b: number[]) { this.net.send('snow', b.map(v => Math.round(v * 100) / 100)) }
  private runBots(dt: number) {
    const humans = [...this.game!.players.values()].filter(p => !p.bot && !this.spectators.has(p.id)).map(p => this.sim!.where(p.id)).filter(p => !!p)
    for (const [id, b] of this.bots) {
      const ball = b.update(Math.min(dt, 0.1), this.game!, this.peels, humans, this.spectators.get(id) ?? null)
      const pos: Pos = [b.p.x, b.p.y, b.p.z, b.yaw]
      this.net.send('bot', [id, ...pos.map(v => Math.round(v * 100) / 100)])
      this.on.pos(id, pos)
      this.walk(id, pos)
      if (ball) {
        this.net.send('snow', ball)
        this.on.snow(id, ball)
      }
    }
  }
  sendPos(p: Pos) {
    this.net.send('pos', p.map(v => Math.round(v * 100) / 100))
    this.walk(this.net.selfId, p)
  }
  /** Той, хто падає, сам вибирає крик, щоб усі почули однаковий. */
  sendFall(rare: boolean) { this.net.send('fall', rare) }
  /** Хост рухає капсулу гравця у фізиці й помічає падіння. */
  private walk(id: string, p: Pos) {
    if (!this.game?.players.has(id)) return
    const c = (v: number, m: number) => Math.min(m, Math.max(-m, v))
    this.sim!.setPlayer(id, {x: c(p[0], 40), y: c(p[1], 40), z: c(p[2], 40)})
    if (p[1] > -1) this.wasDown.delete(id)
    else if (p[1] < -5 && !this.wasDown.has(id)) {
      this.wasDown.add(id)
      this.game.fell(id)
    }
  }
  close() {
    clearInterval(this.timer)
    this.net.leave()
    this.sim?.free()
    this.sim = null
  }

  private tick() {
    const now = performance.now()
    if (this.game) {
      if (this.bots.size) this.runBots((now - this.lastTick) / 1000)
      this.sim!.step((now - this.lastTick) / 1000)
      this.game.tick()
      const gold = this.sim!.packet((now - this.lastTick) / 1000)
      this.lastTick = now
      if (gold) {
        this.net.send('gold', gold)
        this.on.gold(gold)
      }
      if (!this.game.dirty && now - this.lastState < 1000) return
      this.game.dirty = false
      this.lastState = now
      const s = this.game.snapshot()
      const playing = s.phase !== 'lobby' && s.phase !== 'end'
      this.spectators = new Map(playing ? s.players.filter(p => p.out || p.id === s.author).map(p => [p.id, perchX(p)]) : [])
      this.tellRoles()
      this.peels = s.peels
      this.net.send('state', s)
      this.on.state(s)
    } else if (!this.gotState && now - this.lastHello > 2000) {
      this.lastHello = now
      this.net.send('hello', this.name)
    }
  }

  /** Роль і відповідь отримує лише той, кого вони стосуються. */
  private tellRoles() {
    for (const p of this.game!.players.values()) {
      const secret = p.bot ? null : this.game!.secret(p.id)
      const key = JSON.stringify(secret)
      if (!secret || this.told.get(p.id) === key) continue
      this.told.set(p.id, key)
      if (p.id === this.net.selfId) this.on.role(secret)
      else this.net.send('role', secret, p.id)
    }
  }

  private left(id: string) {
    this.game?.leave(id)
    this.on.gone(id)
    if (!this.game && id === this.hostId) {
      this.hostId = null
      this.gotState = false // якщо хост перезавантажить сторінку, привітаємось знову
      this.on.hostLost()
    }
  }

  private receive(type: MsgType, data: any, from: string) {
    if (type === 'pos') {
      if (!Array.isArray(data) || data.length !== 4 || !data.every(Number.isFinite)) return
      this.on.pos(from, data as Pos)
      this.walk(from, data as Pos)
    } else if (type === 'fall') this.on.fall(from, data === true)
    else if (type === 'snow') {
      if (Array.isArray(data) && data.length === 6 && data.every(Number.isFinite)) this.on.snow(from, data)
    } else if (this.game) {
      if (type === 'hello' && !this.game.join(from, data)) this.net.send('full', 0, from)
      else if (type === 'act') this.game.action(from, data)
    } else if (type === 'state' && (!this.hostId || this.hostId === from) && Array.isArray(data?.players)) {
      this.hostId = from
      if (data.players.some((p: {id: string}) => p.id === this.net.selfId)) this.gotState = true
      this.on.state(data as GameState)
    } else if (type === 'gold' && from === this.hostId && Array.isArray(data?.a)) this.on.gold(data as GoldPacket)
    else if (type === 'kick' && from === this.hostId && Number.isFinite(data?.x) && Number.isFinite(data?.z)) this.on.kick(data as Kick)
    else if (type === 'fx' && from === this.hostId && data?.t) this.on.fx(data as Fx)
    else if (type === 'bot' && from === this.hostId && Array.isArray(data) && data.length === 5 && data.slice(1).every(Number.isFinite)) this.on.pos(`${data[0]}`, data.slice(1) as Pos)
    else if (type === 'role' && from === this.hostId && Array.isArray(data?.mates)) this.on.role(data as Secret)
    else if (type === 'full') this.on.full()
  }
}
