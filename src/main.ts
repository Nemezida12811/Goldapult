import '@fontsource/rubik/cyrillic-500.css'
import '@fontsource/rubik/latin-500.css'
import '@fontsource/rubik/cyrillic-700.css'
import '@fontsource/rubik/latin-700.css'
import '@fontsource/unbounded/cyrillic-700.css'
import '@fontsource/unbounded/latin-700.css'
import './style.css'
import * as THREE from 'three'
import type {BoardView} from './board'
import {Character, DOWN_HIT, DOWN_LEN, lying} from './character'
import {Hands} from './hands'
import {catName, guessLang, lang, localize, setLang, t, LANGS, type Lang} from './i18n'
import {Input} from './input'
import {clearMess, mess} from './mess'
import {defaultQuestions, parseQuestions, rankedQuestions, type Question} from './questions'
import {CUT_FIRST, CUT_STEP, CUT_TOTAL, KICK_PAUSE, MAX_PLAYERS, RAGE_TIME, REVEAL, STAND_UP, TRAITOR_MIN, type EventKind, type Fx, type GameState, type Kick, type Mode, type Player, type Secret} from './rules'
import {Session, type Pos} from './session'
import {burning, windGust, fallTime, play, setVolume, sfx, sound, unlockAudio, type Clip, type Place, type Voice} from './sfx'
import {BRAZIERS, BUTTON, EDGE_R, GRAVITY, PALMS, PERCH, SNOW_PILE, VAULT, perchX, WIND_END, freeFloor, windSpeed, throwSpeed, toLocal, toWorld, type P3} from './layout'
import {Stage, type Quality} from './stage'
import {PLAYER_COLORS} from './textures'

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T
const store = {
  get: (k: string) => { try { return localStorage.getItem(`zk-${k}`) } catch { return null } },
  set: (k: string, v: string) => { try { localStorage.setItem(`zk-${k}`, v) } catch { /* приватний режим */ } },
}

await Promise.all(['700 20px Unbounded', '500 20px Rubik'].flatMap(f => [document.fonts.load(f, 'Аб'), document.fonts.load(f, 'Ab')])).catch(() => {})

setLang(guessLang(store.get('lang'), navigator.languages ?? []))
const stage = new Stage($<HTMLCanvasElement>('view'))
const chars = new Map<string, Character>()
let session: Session | null = null
let state: GameState | null = null
let endsAt = 0 // локальний час кінця фази
let revealed = false
let lastTick = 0

// ---------- Мій персонаж ----------

const CARRY_MAX = 5 // як у physics.ts; той модуль вантажить лише хост
const me = {p: new THREE.Vector3(0, 0, 10), vy: 0, yaw: Math.PI}
const input = new Input($('view'), pressButton, kick, () => !!session && !!state)
let hands: Hands | null = null
stage.camera.rotation.order = 'YXZ'
stage.world.scene.add(stage.camera)
const EYE = 1.72
let atButton = false
let target = 0 // злиток, на який дивимось
let repeat = 0
let charge = -1 // секунди замаху, -1 = не замахуємось
let falling = false
let fallEnds = 0
let stun = 0
let kickReady = 0
const vel = {x: 0, z: 0} // власна швидкість: на льоду змінюється поволі
let snow = 0 // сніжок у руках
let atPile = false
let firstFall = true // рідкісний крик можливий лише при першому падінні за гру
let watching = false // автор питання дивиться згори
const slipAsked = new Map<number, number>()
const push = {x: 0, z: 0} // розгін від чужого пінка
let lastPos = 0
const asked = new Map<number, number>() // щойно попрошені злитки, щоб не просити двічі

const myPlayer = () => state?.players.find(p => p.id === session?.net.selfId)
const laid = (s: GameState) => s.counts.reduce((a, b) => a + b, 0)

/** Автор питання: спершу вибирає відповідь, потім спостерігає. */
const answering = () => state?.phase === 'about' && state.about?.id === session?.net.selfId
const picking = () => state?.phase === 'pick' && state.pick?.id === session?.net.selfId
const isAuthor = () => !!state?.author && state.author === session?.net.selfId && ['question', 'cut', 'result'].includes(state.phase)
/** Виключений або запізнілий гравець до кінця гри дивиться згори. */
const isOut = () => !!myPlayer()?.out && !['lobby', 'end'].includes(state!.phase)
const voting = () => state?.phase === 'vote' && !isOut()
const watcher = () => isAuthor() || isOut()
const frozen = () => answering() || picking() || voting() || watcher()
let secret: Secret | null = null // моя роль у «Зраднику»
let expelled = false // виключили саме мене, а не запізнився

function pressButton() {
  if (atButton && !target && !frozen() && stun <= 0 && state?.phase === 'question') {
    session?.act({t: 'press'})
    stage.press()
  }
}

/** Замах видно одразу, а сам удар зараховується, коли нога долітає вперед. */
function kick() {
  const now = performance.now()
  if (!session || !state || falling || stun > 0 || now < kickReady || frozen()) return
  kickReady = now + KICK_PAUSE
  hands?.kick()
  chars.get(session.net.selfId)?.kick()
  sfx.swing()
  setTimeout(() => session?.act({t: 'kick', d: {x: -Math.sin(input.yaw), y: 0, z: -Math.cos(input.yaw)}}), 170)
}

/** Гучність і сторона звуку відносно камери. */
function heard(p: P3): Place {
  const c = stage.camera
  const dx = p.x - c.position.x
  const dz = p.z - c.position.z
  const d = Math.hypot(dx, p.y - c.position.y, dz)
  const right = dx * Math.cos(input.yaw) - dz * Math.sin(input.yaw)
  return {near: 1 / (1 + (d / 9) ** 2), pan: d > 0.6 ? (right / d) * 0.7 : 0}
}
const HERE: Place = {near: 1, pan: 0}

const moans = new Map<string, Voice>()
const placeOf = (id: string): Place => {
  const c = chars.get(id)
  return !c || id === session?.net.selfId ? HERE : heard(c.position)
}
/** Крик того, хто полетів із платформи. */
function onFall(id: string, rare: boolean) {
  const c = chars.get(id)
  if (!c) return
  moans.get(id)?.stop()
  play(rare ? 'rare' : 'fall', id === session?.net.selfId ? HERE : heard({x: c.position.x, y: 0, z: c.position.z}))
}

/** Хто горить: до якого часу імунітет і чи лишився сильний пінок. */
const rages = new Map<string, {until: number; strong: boolean; voice: Voice | null}>()
function updateRage(dt: number, time: number, now: number) {
  let hot: THREE.Vector3 | null = null
  for (const [id, r] of rages) {
    const c = chars.get(id)
    const blazing = now < r.until
    if (!c || (!blazing && !r.strong)) {
      r.voice?.stop()
      if (c) c.burn = 0
      rages.delete(id)
      continue
    }
    c.burn = blazing ? 1 : 0.4
    if (blazing) {
      r.voice ??= burning(placeOf(id))
      r.voice.move(placeOf(id))
      hot = c.position.clone().setY(c.position.y + 2.2)
    } else {
      r.voice?.stop()
      r.voice = null
    }
  }
  stage.burnAt(hot, dt, time)
  const mine = rages.get(session?.net.selfId ?? '')
  const left = mine ? Math.ceil((mine.until - now) / 1000) : 0
  $('rage').hidden = !mine
  if (mine) {
    $('rage').classList.toggle('weak', left <= 0)
    const text = [left > 0 ? t('immunity', {n: Math.min(left, RAGE_TIME / 1000)}) : '', mine.strong ? t('kick5') : ''].filter(Boolean).join(' · ')
    if ($('rage-text').textContent !== text) $('rage-text').textContent = text
  }
}

function onKick(k: Kick) {
  const mine = session?.net.selfId
  if (k.by !== mine) chars.get(k.by)?.kick()
  if (k.slip) sfx.slip()
  else if (k.hit || k.gold) play('kick', k.hit === mine ? HERE : placeOf(k.by))
  if (k.strong) {
    const r = rages.get(k.by)
    if (r) r.strong = false
  }
  if (k.immune) {
    const c = chars.get(k.immune)
    sfx.shield()
    if (c) stage.sparks(c.position.clone().setY(c.position.y + 1))
    if (k.by === mine) say(t('heBurns'), 1300)
  }
  if (!k.hit) return
  const id = k.hit
  const c = chars.get(id)
  if (c) {
    // Послизнувся — ноги вперед, падає на спину; від удару падає за його напрямком
    if (k.slip) c.hurt(-Math.sin(c.rotation.y), -Math.cos(c.rotation.y))
    else c.hurt(k.x, k.z)
    stage.puff(c.position)
    if (k.rage) rages.set(id, {until: performance.now() + STAND_UP + RAGE_TIME, strong: true, voice: null})
    // Перші два падіння мовчки, далі дедалі голосніше обурення
    const cry: Clip | null = k.rage ? 'rage' : k.times >= 5 ? 'down' : k.times >= 3 ? 'ay' : null
    if (cry) setTimeout(() => {
      if (chars.get(id) !== c || c.position.y < -0.3 || Math.hypot(c.position.x, c.position.z) > EDGE_R) return // полетів із платформи, там свій крик
      moans.get(id)?.stop()
      moans.set(id, play(cry, placeOf(id)))
    }, DOWN_HIT * 1000)
  }
  if (k.hit !== mine || falling) return
  const force = k.slip ? 3.5 : 6.5 * (k.strong ? 5 : 1)
  vel.x = vel.z = 0
  snow = 0
  push.x = k.x * force
  push.z = k.z * force
  me.vy = k.strong ? 7.5 : k.slip ? 2.6 : 4.6
  me.p.y = Math.max(me.p.y, 0.02)
  stun = DOWN_LEN
  charge = -1
  stage.shake = k.strong ? 1 : 0.5
  if (k.rage) say(t('rage'), 2600)
  else if (k.slip) say(myPlayer()?.carry ? t('bananaGold') : t('banana'), 1300)
  else say(myPlayer()?.carry ? t('kickedGold') : t('kicked'), 1300)
}

// ---------- Івенти ----------

let ambience: Voice | null = null
let shownEvent: EventKind | null = null
const wind = {a: 0, at: -9e9}
const gust = () => (state?.event === 'wind' ? windSpeed(performance.now() - wind.at) : 0)

function setEvent(e: EventKind | null) {
  if (e === shownEvent) return
  shownEvent = e
  ambience?.stop()
  ambience = null
  stage.arena.set(e)
  snow = 0
  if (e !== 'crush') input.lockYaw = false
  if (e === 'monkeys') ambience = play('monkeys', HERE, true)
  if (e === 'gulls') ambience = play('gulls', HERE, true)
  if (e) say(`${t(e)}! ${t(`${e}Info`)}`, 4200)
}

function onFx(f: Fx) {
  if (f.t === 'peel') {
    stage.arena.throwPeel(f.id, f.m, f.x, f.z)
    sfx.toss()
    return
  }
  if (f.t === 'wind') {
    wind.a = f.a
    wind.at = performance.now()
    windGust()
    return
  }
  const c = chars.get(f.id)
  if (!c) return
  const mine = f.id === session?.net.selfId
  stage.arena.poop(f.g, () => v3.copy(c.position).setY(c.position.y + 2).clone(), () => {
    if (!mine) return
    mess('poop', 3000)
    sfx.splat()
  })
}

/** Погляд прикутий до голови симпатії: по горизонталі зовсім, по вертикалі ±45°. */
function lockOnCrush(dt: number, time: number) {
  const id = state?.event === 'crush' && !frozen() ? state.crush[session!.net.selfId] : undefined
  const c = id ? chars.get(id) : undefined
  input.lockYaw = !!c
  stage.arena.heartOver(c ? c.position : null, time)
  if (!c) return
  const from = input.first ? v3.set(me.p.x, me.p.y + EYE, me.p.z) : v3.copy(stage.camera.position)
  const dx = c.position.x - from.x
  const dz = c.position.z - from.z
  const d = Math.hypot(dx, dz)
  if (d > 0.25) {
    const turn = Math.atan2(-dx, -dz) - input.yaw
    input.yaw += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-16 * dt))
  }
  const head = Math.atan2(c.position.y + 1.5 - from.y, Math.max(d, 0.6))
  input.look = THREE.MathUtils.clamp(input.look, Math.max(-1.35, head - Math.PI / 4), Math.min(1.35, head + Math.PI / 4))
}

/** Сніжка влучає в того, крізь кого пролітає; забруднює екран лише собі сама жертва. */
function snowHit(p: THREE.Vector3, by: string) {
  for (const [id, c] of chars) {
    if (id === by || Math.hypot(c.position.x - p.x, c.position.z - p.z) > 0.55 || p.y < c.position.y || p.y > c.position.y + 2.1) continue
    if (id === session?.net.selfId) {
      mess('snow', 4000)
      stage.shake = 0.3
    }
    sfx.snow()
    return true
  }
  return false
}

function updateEvents(dt: number, time: number) {
  if (state?.event === 'monkeys' && me.p.y === 0 && stun <= 0 && !falling && !frozen()) {
    const id = stage.arena.peelUnder(me.p)
    if (id && performance.now() - (slipAsked.get(id) ?? -9e9) > 400) {
      slipAsked.set(id, performance.now())
      const l = Math.hypot(vel.x, vel.z)
      const [x, z] = l > 0.5 ? [vel.x, vel.z] : [Math.sin(me.yaw), Math.cos(me.yaw)]
      session!.act({t: 'slip', id, x, z})
    }
  }
  stage.arena.update(dt, time, snowHit)
  const age = performance.now() - wind.at
  const windy = state?.event === 'wind' && age < WIND_END && !watcher()
  stage.arena.blow(wind.a, state?.event === 'wind' && age < WIND_END ? 0.3 + 0.7 * Math.min(1, gust() / 3) : 0, dt)
  $('wind').hidden = !windy
  if (windy) {
    // Стрілка відносно погляду: вгору — від тебе, вниз — на тебе
    const dx = Math.sin(wind.a)
    const dz = Math.cos(wind.a)
    const right = dx * Math.cos(input.yaw) - dz * Math.sin(input.yaw)
    const ahead = -dx * Math.sin(input.yaw) - dz * Math.cos(input.yaw)
    $('wind').style.setProperty('--a', `${Math.atan2(right, ahead)}rad`)
    $('wind').classList.toggle('blowing', gust() > 0)
  }
  if (ambience && state?.event === 'gulls') ambience.move(heard(stage.arena.gullAt(0)))
  stage.arena.showCloud(!!state && (state.author ? ['question', 'cut', 'result'].includes(state.phase) : !['lobby', 'end'].includes(state.phase) && state.players.some(p => p.out)))
}

function pushOut(c: P3, r: number) {
  const dx = me.p.x - c.x || 0.01 // рівно в центрі теж треба кудись виштовхнути
  const dz = me.p.z - c.z
  const d = Math.hypot(dx, dz)
  if (d < r) {
    me.p.x = c.x + (dx / d) * r
    me.p.z = c.z + (dz / d) * r
  }
}

/** Повернути на платформу. */
function respawn(y: number) {
  me.vy = push.x = push.z = vel.x = vel.z = 0
  falling = false
  stun = 0
  do me.p.set((Math.random() - 0.5) * 6, y, 10.2 + Math.random() * 1.5)
  while (!freeFloor(me.p.x, me.p.z))
  input.yaw = 0
}

function moveMe(dt: number) {
  input.read()
  const author = watcher()
  if (author !== watching) {
    watching = author
    if (author) { input.yaw = 0; input.look = -0.5; snow = 0; charge = -1 }
    else respawn(3)
  }
  if (author) {
    me.p.set(perchX(myPlayer()!), PERCH.y, PERCH.z)
    me.vy = stun = 0
    falling = false
    me.yaw = input.yaw + Math.PI
    return
  }
  if (answering() || picking() || voting()) input.x = input.y = 0
  const sin = Math.sin(input.yaw)
  const cos = Math.cos(input.yaw)
  const vx = input.x * cos - input.y * sin
  const vz = -input.x * sin - input.y * cos
  stun = Math.max(0, stun - dt)
  const grip = stun > 0 ? 0 : 1
  // На льоду розгін і гальмування повільні, тож після зупинки ще несе
  const ice = state?.event === 'winter' && me.p.y >= 0
  const follow = ice ? 1 - Math.exp(-(Math.hypot(vx, vz) > 0.1 ? 2.6 : 1.3) * dt) : 1
  vel.x += (vx * 7 * grip - vel.x) * follow
  vel.z += (vz * 7 * grip - vel.z) * follow
  const w = gust() * (me.p.y > 0.05 ? 1.5 : 1) // у стрибку зносить сильніше
  me.p.x += (vel.x + push.x + Math.sin(wind.a) * w) * dt
  me.p.z += (vel.z + push.z + Math.cos(wind.a) * w) * dt
  const drag = Math.exp(-(me.p.y > 0 ? 0.6 : ice ? 1.6 : 9) * dt)
  push.x *= drag
  push.z *= drag
  if (input.first) me.yaw = input.yaw + Math.PI
  else if (Math.hypot(vx, vz) > 0.1) me.yaw = Math.atan2(vx, vz)
  const r = Math.hypot(me.p.x, me.p.z)
  const ground = r <= EDGE_R && me.p.y > -0.6
  if (ground && stun <= 0 && input.jump && me.p.y <= 0) me.vy = 7
  me.vy -= 19 * dt
  me.p.y += me.vy * dt
  if (ground && me.p.y <= 0) {
    me.p.y = 0
    me.vy = Math.max(0, me.vy)
  }
  if (me.p.y < -0.6) {
    // Летимо вниз: крізь скелю назад не пройти
    if (r < EDGE_R + 0.5) { me.p.x *= (EDGE_R + 0.5) / r; me.p.z *= (EDGE_R + 0.5) / r }
    if (!falling) {
      falling = true
      stun = 0
      const rare = firstFall && Math.random() < RARE_FALL
      firstFall = false
      snow = 0
      fallEnds = performance.now() + fallTime(rare) * 1000 // летимо рівно стільки, скільки звучить крик
      onFall(session!.net.selfId, rare)
      session!.sendFall(rare)
      say(myPlayer()?.carry ? t('fellGold') : t('fell'), 2600)
    }
    me.vy = Math.max(me.vy, -24)
    if (performance.now() >= fallEnds) respawn(4)
    return
  }

  if (me.p.y > 1.2) return
  for (const [id, c] of chars) if (id !== session?.net.selfId && c.position.y > -0.5) pushOut(c.position, 0.8)
  pushOut(VAULT, 1.75)
  pushOut(BUTTON, 1.25)
  BRAZIERS.forEach(b => pushOut(b, 0.75))
  if (state?.event === 'monkeys') PALMS.forEach(p => pushOut(p, 0.65))
  if (state?.event === 'winter') pushOut(SNOW_PILE, 1.6)
  stage.catapults.forEach((_, i) => {
    // Рама й лопата: два прямокутники у власних координатах катапульти
    const l = toLocal(i, me.p)
    for (const [hx, z0, z1] of [[1.85, -3.5, 2.85], [1.45, 2.5, 4.9]]) {
      if (Math.abs(l.x) >= hx || l.z <= z0 || l.z >= z1) continue
      const side = hx - Math.abs(l.x)
      if (side < z1 - l.z && side < l.z - z0) l.x = Math.sign(l.x || 1) * hx
      else l.z = z1 - l.z < l.z - z0 ? z1 : z0
      const w = toWorld(i, l.x, 0, l.z)
      me.p.x = w.x
      me.p.z = w.z
    }
  })
}

const eyePos = new THREE.Vector3()
const aimDir = new THREE.Vector3()
const v3 = new THREE.Vector3()
function aimFrom() {
  const c = Math.cos(input.look)
  aimDir.set(-Math.sin(input.yaw) * c, Math.sin(input.look), -Math.cos(input.yaw) * c)
  eyePos.set(me.p.x, me.p.y + EYE, me.p.z)
}

const RARE_FALL = 0.1 // як часто звучить рідкісний крик
const REACH = 3.4
const SNOW_MAX = 3
/** Взяти можна лише злиток, на який вказує точка посередині екрана. */
function findTarget() {
  target = 0
  atPile = false
  atButton = !frozen() && Math.hypot(me.p.x - BUTTON.x, me.p.z - BUTTON.z) < 2.1 && me.p.y > -1
  if (falling || stun > 0 || frozen()) return
  const carry = myPlayer()?.carry ?? 0
  const eyeAt = input.first ? eyePos : stage.camera.position
  if (!carry && snow < SNOW_MAX && stage.arena.aimPile(eyeAt, aimDir) <= REACH + 0.4 + eyeAt.distanceTo(eyePos)) { atPile = true; return }
  if (state?.phase !== 'question' || snow || carry >= CARRY_MAX) return
  // Зі спини промінь іде від камери, але дотягнутися має сам персонаж
  const from = input.first ? eyePos : stage.camera.position
  const hit = stage.gold.pick(from, aimDir, REACH + from.distanceTo(eyePos))
  if (!hit || (asked.get(hit.id) ?? 0) > performance.now()) return
  if (v3.copy(from).addScaledVector(aimDir, hit.at).distanceTo(eyePos) <= REACH) target = hit.id
}

function interact(dt: number) {
  repeat -= dt
  const p = myPlayer()
  const free = !!p && !falling && stun <= 0 && !frozen()
  const can = free && (state?.phase === 'question' || snow > 0)
  if (free && input.use && atPile && repeat <= 0) {
    snow++
    sfx.snow()
    repeat = 0.3
  }
  if (can && input.use && target && repeat <= 0) {
    session!.act({t: 'grab', id: target})
    asked.set(target, performance.now() + 500)
    repeat = 0.18
  }
  // Кидок: тримаєш — набирається сила, відпускаєш — летить
  if (!can || !(p!.carry || snow)) charge = -1
  else if (input.throwing) charge = Math.max(0, charge) + dt
  const k = Math.min(1, Math.max(0, charge) / 0.9)
  if (charge >= 0) {
    const from = eyePos.clone().addScaledVector(aimDir, 0.75)
    from.y -= 0.22
    const dir = aimDir.clone().setY(aimDir.y + 0.22).normalize() // трохи вгору, щоб летіло дугою
    const speed = snow ? 10 + 9 * k : throwSpeed(k)
    if (input.throwing) stage.aim.show(from, dir.clone().multiplyScalar(speed), GRAVITY)
    else if (snow) {
      const b = [from.x, from.y, from.z, dir.x * speed, dir.y * speed, dir.z * speed]
      stage.arena.addBall(session!.net.selfId, b)
      session!.sendSnow(b)
      snow--
      sfx.toss()
      charge = -1
    }
    else {
      session!.act({t: 'throw', p: {x: from.x, y: from.y, z: from.z}, d: {x: dir.x, y: dir.y, z: dir.z}, k})
      sfx.toss()
      charge = -1
    }
  }
  if (charge < 0) stage.aim.hide()
  if (hands) {
    hands.charge = Math.max(0, charge) ? k : 0
    hands.snow = snow
  }
  $('power').hidden = charge < 0
  $('power').style.setProperty('--k', `${k}`)
}

// ---------- Стан від хоста ----------

function onState(s: GameState) {
  const prev = state
  const before = myPlayer()
  state = s
  endsAt = performance.now() + s.left
  if (!session) return

  if (s.phase === 'lobby') { secret = null; expelled = false }
  if (s.verdict?.id && s.verdict.id === session.net.selfId) expelled = true

  const ids = new Set(s.players.map(p => p.id))
  for (const p of s.players) {
    let c = chars.get(p.id)
    if (!c) {
      c = new Character(p.name, p.color)
      const n = p.color - 3.5
      c.target.set(n * 1.3, 0, 10.5)
      c.targetYaw = c.rotation.y = Math.PI
      c.position.copy(c.target)
      if (p.id === session.net.selfId) {
        me.p.copy(c.target)
        hands?.removeFromParent()
        hands = new Hands(p.color)
        stage.camera.add(hands)
        c.label.visible = false // власне ім'я лише затуляло б огляд
      }
      chars.set(p.id, c)
      stage.world.scene.add(c)
    }
    c.setCarry(p.carry)
  }
  for (const id of [...chars.keys()]) if (!ids.has(id)) removeChar(id)

  const p = myPlayer()
  setEvent(s.phase === 'lobby' || s.phase === 'end' ? null : s.event)
  if (s.event === 'monkeys') stage.arena.sync(s.peels)
  showChoice()
  if (p && before && prev && s.phase === 'question' && (p.carry > before.carry || laid(s) > laid(prev))) sfx.clink()

  if (prev?.phase !== s.phase || prev.round !== s.round) {
    if (s.phase === 'question' || s.phase === 'lobby') {
      revealed = false
      stage.catapults.forEach(c => c.reset())
    }
    if (s.round === 1 && prev?.round !== 1) firstFall = true
    if (s.phase === 'pick') {
      sfx.round()
      if (!picking() && !s.event) say(t('picking', {name: nameOf(s.pick?.id)}), 2600)
    }
    if (s.phase === 'about') {
      sfx.round()
      if (!answering()) say(t('answeringNow', {name: nameOf(s.about?.id)}), 3500)
    }
    if (s.phase === 'question' && !s.event) {
      if (prev?.phase !== 'about' && prev?.phase !== 'pick') sfx.round()
      if (s.mode !== 'traitor' || s.round > 1) say(isAuthor() ? t('watchThem') : s.mode === 'ranked' && s.round === 1 ? t('rankedHint') : s.cat ? `${catName(s.cat)} ${stars(s.level)}` : t('round', {n: s.round}), s.round === 1 && s.mode === 'ranked' ? 3600 : 1800)
    } else if (s.phase === 'question' && s.cat) say(`${catName(s.cat)} ${stars(s.level)}`, 1800)
    if (s.phase === 'lobby' || s.phase === 'end') clearMess()
    if (s.phase === 'cut') say(t('cutting'), 1800)
    if (s.phase === 'result') {
      say(!s.gold ? t('allGone') : s.bonus ? t('savedBonus', {n: s.gold, b: s.bonus}) : t('saved', {n: s.gold}), 3600)
      if (s.gold) {
        sfx.win()
        chars.forEach(c => c.celebrate())
      } else sfx.lose()
    }
    if (s.phase === 'verdict' && s.verdict) {
      say(s.verdict.id ? t(s.verdict.traitor ? 'wasTraitor' : 'wasCrew', {name: s.verdict.name}) : t('nobodyOut'), 4600)
      if (s.verdict.id) sfx[s.verdict.traitor ? 'win' : 'lose']()
    }
    if (s.phase === 'end' && s.winner && prev?.phase !== 'verdict' && prev?.phase !== 'result') sfx[s.winner === 'crew' ? 'win' : 'lose']()
    if (s.phase === 'end' || s.phase === 'lobby') input.unlock() // потрібен курсор для панелей
    if (s.phase === 'end' && s.winner) chars.forEach((c, id) => { if (s.exposed.some(x => x.id === id) === (s.winner === 'traitors')) c.celebrate() })
    else if (s.phase === 'end' && s.gold) chars.forEach(c => c.celebrate())
  }
  renderPanels()
}

/** Роль прийшла особисто від хоста. */
function onRole(s: Secret) {
  if (secret?.traitor !== s.traitor) {
    say(t(s.traitor ? 'youTraitor' : 'youCrew'), 4000)
  }
  secret = s
}

const nameOf = (id?: string | null) => state?.players.find(p => p.id === id)?.name ?? t('player')

const stars = (n: number | null) => (n ? '★'.repeat(n) + '☆'.repeat(3 - n) : '')
const pickOptions = () => [...state!.pick!.cats.map(catName), t('randomCat')]

/** Панель вибору: відповідь про себе або категорія. Бачить лише той, чия черга. */
let choiceKey = ''
function showChoice() {
  const a = answering() ? state!.about! : null
  const k = picking() ? state!.pick! : null
  const key = a ? `${lang}${state!.round}${a.q}` : k ? `${lang}${state!.round}${k.cats}` : voting() ? `${lang}${state!.round}${state!.players.map(p => `${p.id}${p.out}`)}` : ''
  if (key === choiceKey) return
  choiceKey = key
  $('choice').hidden = !key
  if (!key) {
    if (['question', 'cut', 'verdict'].includes(state!.phase)) input.lock()
    return
  }
  input.unlock()
  if (voting()) return showVote()
  const own = a && localize(a.q, a.options, a.ref, true)
  $('choice-info').textContent = a ? t('aboutInfo') : t('pickInfo', {s: stars(state!.level)})
  $('choice-q').textContent = own ? own.q : t('pickTitle')
  $('choice-options').replaceChildren(...(own ? own.options : pickOptions()).map((o, i) => {
    const b = el('button', o) as HTMLButtonElement
    b.type = 'button'
    b.onclick = () => session?.act({t: a ? 'answer' : 'pick', i})
    return b
  }))
}
/** Голосування: усі, крім мене й тих, хто вибув. */
function showVote() {
  $('choice-q').textContent = t('voteTitle')
  const add = (id: string | null, text: string) => {
    const b = el('button', text) as HTMLButtonElement
    b.type = 'button'
    b.classList.toggle('wide', id === null)
    b.onclick = () => {
      $('choice-options').querySelectorAll('button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', String(x === b)) })
      session?.act({t: 'vote', id})
    }
    return b
  }
  $('choice-options').replaceChildren(...state!.players.filter(p => !p.out && p.id !== session!.net.selfId).map(p => add(p.id, p.name)), add(null, t('abstain')))
}
addEventListener('keydown', e => {
  const n = /^(?:Digit|Numpad)([1-8])$/.exec(e.code)
  if (n && !$('choice').hidden && !e.repeat) $('choice-options').querySelectorAll('button')[+n[1] - 1]?.click()
})

function removeChar(id: string) {
  const c = chars.get(id)
  if (!c) return
  moans.get(id)?.stop()
  moans.delete(id)
  rages.get(id)?.voice?.stop()
  rages.delete(id)
  c.removeFromParent()
  c.dispose()
  chars.delete(id)
}

/** Що вже розрізано, залежить лише від часу фази, тому в усіх збігається. */
function cutIndexes(): Set<number> {
  const done = new Set<number>()
  if (!state || state.correct === null) return done
  const t = state.phase === 'cut' ? CUT_TOTAL - (endsAt - performance.now()) : Infinity
  state.order.forEach((c, k) => { if (t > CUT_FIRST + k * CUT_STEP) done.add(c) })
  return done
}

/** Друге місце підсвічується трохи раніше за перше. */
function optionState(c: {isCut: boolean; won: boolean}, i: number) {
  if (c.isCut) return 'wrong'
  if (c.won) return 'right'
  const elapsed = state?.phase === 'cut' ? CUT_TOTAL - (endsAt - performance.now()) : Infinity
  return state?.second === i && elapsed > REVEAL - 1300 ? 'second' : 'idle'
}

/** Поточне питання мовою гравця. */
const myQuestion = () => localize(state!.question, state!.options, state!.ref)

function syncCatapults() {
  if (!state) return
  const options = state.phase === 'pick' ? pickOptions() : myQuestion().options
  const cut = cutIndexes()
  const elapsed = state.phase === 'cut' ? CUT_TOTAL - (endsAt - performance.now()) : Infinity
  const show = state.correct !== null && elapsed > REVEAL
  if (show && !revealed) {
    revealed = true
    stage.catapults[state.correct!].won = true
    stage.celebrate(state.correct!)
  }
  stage.catapults.forEach((c, i) => {
    if (cut.has(i)) c.cut()
    const count = state!.counts[i]
    c.setSign(options[i] ?? '', c.isCut ? 0 : count, optionState(c, i))
  })
  if (state.phase === 'cut' && elapsed > 600) {
    const beat = Math.floor(elapsed / 420)
    if (beat !== lastTick && !revealed) { lastTick = beat; sfx.drum() }
  }
}

// ---------- Табло та HUD ----------

const secondsLeft = () => Math.max(0, Math.ceil((endsAt - performance.now()) / 1000))

function boardView(): BoardView {
  const blank = {options: [], states: [], timer: '', urgent: false}
  if (!session) return {...blank, title: t('quiz'), text: t('title')}
  if (!state || state.phase === 'lobby') return {...blank, title: t('room'), text: t('soon')}
  if (state.phase === 'end') {
    if (state.winner) return {...blank, title: t('gameOver'), text: t(state.winner === 'crew' ? 'crewWin' : 'traitorsWin')}
    return {...blank, title: t('gameOver'), text: state.gold ? t('teamHas', {n: state.gold, m: state.start}) : t('noneLeft')}
  }
  const left = secondsLeft()
  const title = [t('roundOf', {n: state.round, m: state.rounds}), state.cat && catName(state.cat), stars(state.level), state.event && t(state.event), state.paused && t('paused')].filter(Boolean).join(' · ')
  if (state.phase === 'about') return {...blank, title, timer: `${left}`, text: t('choosing', {name: nameOf(state.about?.id)})}
  if (state.phase === 'pick') return {title, timer: `${left}`, urgent: left <= 5, text: t('picking', {name: nameOf(state.pick?.id)}), options: pickOptions(), states: ['idle', 'idle', 'idle', 'idle']}
  if (state.phase === 'vote') return {...blank, title, timer: `${left}`, urgent: left <= 3, text: t('voteBoard')}
  if (state.phase === 'verdict') {
    const v = state.verdict
    return {...blank, title, text: v?.id ? t(v.traitor ? 'wasTraitor' : 'wasCrew', {name: v.name}) : t('nobodyOut')}
  }
  const {q, options} = myQuestion()
  return {
    title,
    timer: state.phase === 'question' ? `${left}` : '',
    urgent: left <= 10,
    text: q,
    options,
    states: stage.catapults.map(optionState),
  }
}

let sayUntil = 0
function say(text: string, ms: number) {
  $('warn').textContent = text
  $('warn').classList.add('on')
  sayUntil = performance.now() + ms
}

let hudKey = ''
const screenPos = new THREE.Vector3()
function updateHud(now: number) {
  if (now > sayUntil) $('warn').classList.remove('on')
  if (!state || !session) return
  const p = myPlayer()
  const playing = state.phase === 'question'
  const left = secondsLeft()
  if (playing && left <= 10 && state.gold > laid(state) && now > sayUntil) say(t('hurry'), 2200)

  if (voting()) $('choice-info').textContent = t('voteInfo', {n: left})

  // Питання дублюється вгорі, коли табло не видно
  stage.board.getWorldPosition(screenPos).project(stage.camera)
  const visible = screenPos.z < 1 && Math.abs(screenPos.x) < 0.75 && Math.abs(screenPos.y) < 0.95 && innerWidth > 760
  $('question').classList.toggle('off', visible || !['question', 'cut'].includes(state.phase))

  const prompt: [string, string][] = []
  if (p && !frozen() && atPile) prompt.push(['E', t('takeSnow')])
  if (p && !frozen() && snow) prompt.push(['F', t('throwSnow', {n: snow})])
  if (playing && p && !frozen()) {
    if (target) prompt.push(['E', t('take')])
    else if (atButton) prompt.push(['E', p.ready ? t('cancel') : t('endRound')])
    if (p.carry) prompt.push(['F', t('throwHold')])
  }

  if (isAuthor()) prompt.push(['', t('spectate')])
  if (isOut()) prompt.push(['', t(expelled ? 'outInfo' : 'lateInfo')])
  const crush = state.event === 'crush' && !frozen() ? state.crush[session.net.selfId] : undefined
  const key = JSON.stringify([prompt, state.event, crush, state.author, state.paused, state.question, playing && left, lang, state.gold, state.counts, state.players, state.voted, state.verdict, secret, state.phase])
  if (key === hudKey) return
  hudKey = key
  $('question').textContent = `${myQuestion().q}${playing ? ` · ${t('sec', {n: left})}` : ''}`
  const role = isOut() ? null : secret
  $('event').hidden = (!state.event && !role) || state.phase === 'end'
  const notes: HTMLElement[] = []
  if (role) {
    const title = el('b', t(role.traitor ? 'youTraitor' : 'youCrew'))
    title.classList.toggle('bad', role.traitor)
    notes.push(title)
    if (role.traitor && role.safe && role.round === state.round && playing) notes.push(el('span', t('traitorKnows', {a: 'ABCD'[role.safe[0]], b: 'ABCD'[role.safe[1]]})))
    notes.push(el('span', role.traitor ? t('traitorGoal') : t('crewGoal', {n: state.traitorCount})))
    if (role.mates.length) notes.push(el('span', t('traitorMates', {x: role.mates.join(', ')})))
  }
  if (state.event) notes.push(el('b', t(state.event)), el('span', crush ? t('yourCrush', {name: nameOf(crush)}) : t(`${state.event}Info`)))
  $('event').replaceChildren(...notes)
  $('g-total').textContent = `${state.gold}`
  $('g-carry').textContent = `${p?.carry ?? 0}`
  $('g-bets').textContent = `${laid(state)}`
  $('prompt').replaceChildren(...prompt.flatMap(([k, text]) => (k && !document.body.classList.contains('touch') ? [el('kbd', k), text] : [text])))
  $('players').replaceChildren(...state.players.map(x => {
    const li = el('li')
    const votes = state!.verdict?.tally[x.id]
    const mark = votes ? t('votesFor', {n: votes}) : x.out ? t('outMark') : x.id === state!.author ? t('author') : state!.voted.includes(x.id) ? t('votedMark') : x.ready ? t('ready') : ''
    li.classList.toggle('out', x.out)
    li.append(dot(x), el('span', x.name), el('em', mark), el('b', x.carry ? `${x.carry}` : ''))
    return li
  }))
}

function el(tag: string, text = '') {
  const e = document.createElement(tag)
  e.textContent = text
  return e
}
function dot(p: Player) {
  const i = el('i')
  i.style.background = PLAYER_COLORS[p.color % PLAYER_COLORS.length]
  return i
}

function renderPanels() {
  if (!state || !session) return
  const host = session.isHost
  $('lobby').hidden = state.phase !== 'lobby'
  $('host').hidden = !host
  $('wait').hidden = host
  $('about-needs').hidden = state.players.length > 1 || $<HTMLSelectElement>('abouts').value === '0'
  const lonely = modeSelect.value === 'traitor' && state.players.length < TRAITOR_MIN
  $('traitor-needs').hidden = !lonely
  $<HTMLButtonElement>('start').disabled = lonely && !$<HTMLInputElement>('tester-on').checked
  $('t-role').hidden = state.mode !== 'traitor'
  document.body.classList.toggle('hunt', state.mode === 'traitor') // картка ролі вища за картку івенту
  $('count').textContent = t('count', {n: state.players.length, m: MAX_PLAYERS})
  $('tester').hidden = !host || !state.tester || state.phase === 'lobby' || state.phase === 'end'
  $('t-pause').textContent = t(state.paused ? 'resume' : 'pause')
  $('purse').hidden = state.phase === 'lobby' || state.phase === 'end'
  $('end').hidden = state.phase !== 'end'
  $('again').hidden = !host
  $('again-wait').hidden = host
  if (state.phase === 'end') {
    $('winner').hidden = !state.winner
    if (state.winner) {
      $('winner').querySelector('b')!.textContent = t(state.winner === 'crew' ? 'crewWin' : 'traitorsWin')
      $('winner').querySelector('p')!.textContent = t('traitorsWere', {x: state.exposed.map(x => x.name).join(', ')})
    }
    $('saved').textContent = `${state.gold}`
    $('of').textContent = t('endStats', {m: state.start, r: state.round})
  }
}

// ---------- Меню й кімнати ----------

const status = (text: string, bad = false) => { $('status').textContent = text; $('status').classList.toggle('bad', bad) }
const lockMenu = (on: boolean) => document.querySelectorAll<HTMLButtonElement>('#menu button').forEach(b => (b.disabled = on))
let joinTimer = 0

async function enter(mode: 'host' | 'guest' | 'solo', code = '') {
  if (session) return
  unlockAudio()
  const name = $<HTMLInputElement>('name').value.trim() || t('player')
  store.set('name', name)
  lockMenu(true)
  status(mode === 'guest' ? t('searching') : mode === 'host' ? t('creating') : '')
  try {
    let entered = false
    const show = () => {
      entered = true
      clearTimeout(joinTimer)
      $('menu').hidden = true
      $('hud').hidden = false
      $('room').textContent = code
      $('copy').hidden = mode === 'solo'
      if (mode === 'solo') {
        $('room-word').dataset.i = 'soloTitle'
        $('room-word').textContent = t('soloTitle')
      }
    }
    session = await Session.open(mode, code, name, {
      state: s => {
        // Перший виклик може прийти ще до присвоєння session
        queueMicrotask(() => {
          if (!session) return setTimeout(() => session && onState(s))
          if (!entered && session.connected) show()
          onState(s)
        })
      },
      pos: (id, p: Pos) => {
        const c = chars.get(id)
        if (!c || id === session?.net.selfId) return
        c.target.set(THREE.MathUtils.clamp(p[0], -150, 150), THREE.MathUtils.clamp(p[1], -100, 20), THREE.MathUtils.clamp(p[2], -150, 150))
        c.targetYaw = p[3]
      },
      gold: d => stage.gold.apply(d, (p, why) => { if (why === 1) stage.sparks(p) }),
      kick: onKick,
      fall: onFall,
      fx: onFx,
      snow: (from, b) => stage.arena.addBall(from, b),
      role: onRole,
      gone: removeChar,
      hostLost: () => say(t('hostLost'), 60000),
      full: () => leave(t('full')),
      error: text => (entered ? say(text, 5000) : status(text, true)),
    })
    if (mode === 'solo') show()
    if (mode !== 'solo') history.replaceState(null, '', `#${code}`)
    try {
      if (mode === 'host') sessionStorage.setItem('zk-host', code) // після F5 лишаємось хостом
    } catch { /* не критично */ }
    if (mode === 'guest') joinTimer = window.setTimeout(() => {
      status(t('notFound'), true)
      lockMenu(false)
      session?.close()
      session = null
      void enter('guest', code)
      clearTimeout(joinTimer)
    }, 25000)
  } catch (e) {
    console.error(e)
    session = null
    lockMenu(false)
    status(mode === 'solo' ? t('noPhysics') : t('noConnect'), true)
  }
}

function leave(message = '') {
  session?.close()
  try { sessionStorage.removeItem('zk-host') } catch { /* не критично */ }
  if (message) {
    status(message, true)
    lockMenu(false)
    session = null
    state = null
    clearTimeout(joinTimer)
    ;[...chars.keys()].forEach(removeChar)
    stage.gold.clear()
    setEvent(null)
    clearMess()
    $('choice').hidden = true
    $('hud').hidden = $('lobby').hidden = $('end').hidden = true
    $('menu').hidden = false
  } else {
    history.replaceState(null, '', location.pathname + location.search)
    location.reload()
  }
}

const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(5)), b => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join('')

$('create').onclick = () => enter('host', newCode())
$('solo').onclick = () => enter('solo')
$('join').onsubmit = e => {
  e.preventDefault()
  const code = $<HTMLInputElement>('code').value.trim().toUpperCase()
  if (code) void enter('guest', code)
  else status(t('enterCode'), true)
}
$('leave').onclick = () => leave()
$('copy').onclick = async () => {
  const link = location.href
  try {
    await navigator.clipboard.writeText(link)
    $('copy').textContent = t('copied')
  } catch {
    prompt(t('copyPrompt'), link)
  }
  setTimeout(() => ($('copy').textContent = t('copy')), 1800)
}

const custom = $<HTMLTextAreaElement>('custom')
custom.value = store.get('questions') ?? ''
function readCustom(): Question[] {
  const {questions, badLines} = parseQuestions(custom.value)
  store.set('questions', custom.value)
  $('custom-info').classList.toggle('bad', badLines.length > 0)
  $('custom-info').textContent = badLines.length
    ? t('badLines', {x: badLines.join(', ')})
    : questions.length ? t('ownCount', {n: questions.length}) : t('builtIn', {n: defaultQuestions.length})
  return questions
}
custom.oninput = readCustom
readCustom()

$('start').onclick = () => {
  input.lock()
  const own = readCustom()
  const mode = $<HTMLSelectElement>('mode').value as Mode
  session?.start(mode !== 'classic' ? rankedQuestions : own.length ? own : defaultQuestions, {
    mode,
    tester: $<HTMLInputElement>('tester-on').checked,
    rounds: +$<HTMLSelectElement>('rounds').value,
    gold: +$<HTMLSelectElement>('gold').value,
    eventEvery: +$<HTMLSelectElement>('events').value,
    aboutEvery: +$<HTMLSelectElement>('abouts').value,
    seconds: +$<HTMLSelectElement>('seconds').value,
    button: $<HTMLSelectElement>('button').value as 'all' | 'any',
  }, t('bot'))
}
const modeSelect = $<HTMLSelectElement>('mode')
/** Початкові налаштування режимів. Зміни хоста лишаються у своєму режимі. */
const presets: Record<string, Record<string, string>> = {
  classic: {rounds: '12', gold: '20', seconds: '90'},
  ranked: {rounds: '8', gold: '30', seconds: '60'},
  traitor: {rounds: '5', gold: '30', seconds: '60'},
}
let shownMode = ''
function showPreset() {
  if (shownMode === modeSelect.value) return // змінилася лише мова
  const old = presets[shownMode]
  shownMode = modeSelect.value
  for (const [id, v] of Object.entries(presets[shownMode])) {
    const s = $<HTMLSelectElement>(id)
    if (old) old[id] = s.value
    s.value = v
  }
}
$('mode-more').onclick = () => {
  const open = $('mode-settings').hidden
  $('mode-settings').hidden = !open
  $('mode-more').setAttribute('aria-expanded', String(open))
}
modeSelect.onchange = () => {
  showPreset()
  $('mode-info').textContent = t(`${modeSelect.value as Mode}Info`)
  $('custom-box').hidden = $('extras').hidden = modeSelect.value !== 'classic' // в інших режимах цього нема
  renderPanels()
}
modeSelect.onchange(new Event('change'))

$('tester-on').addEventListener('change', renderPanels)

// Частоту хост зазвичай лишає тією самою, тож пам'ятаємо її
for (const id of ['events', 'abouts']) {
  const s = $<HTMLSelectElement>(id)
  const saved = store.get(id)
  if (saved && [...s.options].some(o => o.value === saved)) s.value = saved
  s.addEventListener('change', () => { store.set(id, s.value); renderPanels() })
}

// ---------- Панель тестера ----------

document.querySelectorAll<HTMLElement>('[data-test]').forEach(b => (b.onclick = () => {
  const why = session?.test(b.dataset.test!, t('bot'))
  $('t-note').textContent = why ? t(why) : ''
}))
function toggleTester() {
  if ($('tester').hidden) return
  const open = $('tester').classList.toggle('open')
  if (open) input.unlock()
  else input.lock()
}
$('t-toggle').onclick = toggleTester

$('again').onclick = () => session?.toLobby()

const linked = location.hash.slice(1).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6)

// ---------- Мова ----------

function changeLang(l: Lang) {
  setLang(l)
  document.querySelectorAll<HTMLSelectElement>('[data-lang]').forEach(x => (x.value = l))
  modeSelect.dispatchEvent(new Event('change'))
  readCustom()
  hudKey = ''
  if (!session) status(linked ? t('invited') : '')
  $('t-note').textContent = ''
  renderPanels()
  showChoice()
}
document.querySelectorAll<HTMLSelectElement>('[data-lang]').forEach(x => (x.onchange = () => {
  if (!LANGS.includes(x.value as Lang)) return
  store.set('lang', x.value)
  changeLang(x.value as Lang)
}))

// ---------- Налаштування ----------

const settings = $('settings')
let backTo = false // чи повертати захоплення миші після закриття
function toggleSettings(on = settings.hidden) {
  unlockAudio()
  settings.hidden = !on
  if (on) {
    backTo = input.locked
    input.unlock()
  } else if (backTo) input.lock()
}
document.querySelectorAll<HTMLElement>('[data-settings]').forEach(b => (b.onclick = () => toggleSettings()))
addEventListener('keydown', e => {
  if (e.code === 'KeyT' && !e.repeat && !(e.target as HTMLElement).closest?.('input,textarea')) toggleTester()
  if (e.code === 'KeyO' && !e.repeat && !(e.target as HTMLElement).closest?.('input:not([type=range]):not([type=checkbox]),textarea')) toggleSettings()
})

/** Повзунок у відсотках, який пам'ятає значення. */
function slider(id: string, start: number, apply: (v: number) => void) {
  const i = $<HTMLInputElement>(id)
  const saved = store.get(id)
  i.value = `${saved === null || !Number.isFinite(+saved) ? start : +saved}`
  const show = () => { $(`${id}-out`).textContent = `${i.value}%`; apply(+i.value / 100) }
  i.oninput = () => { show(); store.set(id, i.value) }
  show()
  return i
}
slider('volume', store.get('sound') === 'off' ? 0 : 80, setVolume).onchange = () => { unlockAudio(); sfx.clink() }
slider('mouse', 100, v => (input.speed = v))
const wild = $<HTMLInputElement>('wild')
wild.checked = sound.wild = store.get('wild') === 'on'
wild.onchange = () => {
  sound.wild = wild.checked
  store.set('wild', wild.checked ? 'on' : 'off')
  unlockAudio()
  play('kick', HERE)
}

const quality = $<HTMLSelectElement>('quality')
quality.value = store.get('quality') ?? 'auto'
if (!quality.value) quality.value = 'auto'
quality.onchange = () => { store.set('quality', quality.value); stage.setQuality(quality.value as Quality) }
stage.setQuality(quality.value as Quality)

$<HTMLInputElement>('name').value = store.get('name') ?? ''
changeLang(lang)
if (linked) {
  $<HTMLInputElement>('code').value = linked
  let wasHost = false
  try { wasHost = sessionStorage.getItem('zk-host') === linked } catch { /* не критично */ }
  if (wasHost) void enter('host', linked)
  else status(t('invited'))
}

// ---------- Головний цикл ----------

const look = new THREE.Vector3(0, 4, -8)
const eye = new THREE.Vector3()
let lastSec = -1
let bob = 0

function update(dt: number, now: number) {
  const time = now / 1000
  if (session && state) {
    lockOnCrush(dt, time)
    moveMe(dt)
    aimFrom()
    findTarget()
    stage.gold.target = target
    interact(dt)
    const mine = chars.get(session.net.selfId)
    if (mine) {
      const x = mine.position.x
      const z = mine.position.z
      mine.position.copy(me.p)
      mine.speed = dt ? Math.min(8, Math.hypot(me.p.x - x, me.p.z - z) / dt) : 0
      const d = Math.atan2(Math.sin(me.yaw - mine.rotation.y), Math.cos(me.yaw - mine.rotation.y))
      mine.rotation.y += d * (1 - Math.exp(-16 * dt))
    }
    for (const [id, c] of chars) {
      if (id !== session.net.selfId) c.follow(dt)
      else c.setGhost(input.first)
      c.update(dt, time)
    }
    if (now - lastPos > 66) {
      lastPos = now
      session.sendPos([me.p.x, me.p.y, me.p.z, me.yaw])
    }
    updateRage(dt, time, now)
    updateEvents(dt, time)
    syncCatapults()
    const s = secondsLeft()
    if (state.phase === 'question' && s <= 5 && s !== lastSec) sfx.tick()
    lastSec = s
    hands!.visible = input.first && !isAuthor()
    hands!.update(dt, mine?.speed ?? 0, myPlayer()?.carry ?? 0)
    // Вид зі спини (клавіша V): через плече, приціл лишається посередині
    eye.set(me.p.x + Math.cos(input.yaw) * 0.75, me.p.y + 2.15, me.p.z - Math.sin(input.yaw) * 0.75).addScaledVector(aimDir, -input.zoom)
    eye.y = Math.max(me.p.y + 0.35, eye.y)
  } else {
    // Повільний обліт у меню
    const a = Math.sin(time * 0.09) * 0.5
    eye.set(Math.sin(a) * 21, 7.5, Math.cos(a) * 21)
    look.set(innerWidth > 760 ? -5 * Math.cos(a) : 0, 5, -6)
    stage.catapults.forEach(c => c.setSign('', 0, 'idle'))
  }
  if (session && state && input.first) {
    const run = Math.min(1, (chars.get(session.net.selfId)?.speed ?? 0) / 6)
    bob += dt * run * 11
    // Лежачи, бачимо світ від підлоги й набік
    const low = stun > 0 ? lying(DOWN_LEN - stun) : 0
    if (hands) hands.down = low
    stage.camera.position.set(me.p.x, me.p.y + EYE - low * 1.32 + Math.sin(bob) * 0.028 * run, me.p.z)
    stage.camera.rotation.set(input.look + low * 0.12, input.yaw, low * 1.05)
  } else if (session && state) {
    stage.camera.position.lerp(eye, 1 - Math.exp(-22 * dt))
    stage.camera.rotation.set(input.look, input.yaw, 0)
  } else {
    stage.camera.position.lerp(eye, 1 - Math.exp(-13 * dt))
    stage.camera.lookAt(look)
  }
  $('dot').hidden = !session || !['question', 'cut'].includes(state?.phase ?? '')
  $('dot').classList.toggle('on', target > 0)
  stage.update(dt, time, state?.phase === 'cut')
  stage.board.draw(boardView())
  updateHud(now)
}

stage.camera.position.set(0, 7.5, 21)
let last = performance.now()
function frame(now: number) {
  requestAnimationFrame(frame)
  const real = (now - last) / 1000
  last = now
  update(Math.min(0.05, Math.max(0, real)), now)
  stage.render(real)
}

if (import.meta.env.DEV && new URLSearchParams(location.search).has('still')) {
  // Для автотестів: кадри малюються лише на вимогу
  Object.assign(window, {
    t: {
      me, input, stage, chars, get state() { return state }, get session() { return session },
      step(sec: number) { for (let t = 0; t < sec; t += 0.04) update(0.04, performance.now()) },
      draw() { stage.render(0.02) },
    },
  })
  setInterval(() => update(0.05, performance.now()), 50)
} else requestAnimationFrame(frame)
