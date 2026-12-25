/** Клавіатура, миша й сенсорне керування зводяться до одного набору полів. */
export class Input {
  x = 0 // вправо
  y = 0 // вперед
  yaw = 0
  zoom = 4.5
  look = 0.1 // нахил погляду від першого лиця, вгору додатний
  first = true
  locked = false
  lockYaw = false // івент «Симпатія» сам повертає погляд
  speed = 1 // множник швидкості миші з налаштувань
  private canLock = matchMedia('(pointer:fine)').matches
  use = false
  throwing = false
  jump = false
  private keys = new Set<string>()
  private stick = {x: 0, y: 0}
  private pads = new Set<string>()

  constructor(private canvas: HTMLElement, onUse: () => void, onKick: () => void, playing: () => boolean) {
    const typing = (e: Event) => e.target instanceof HTMLElement && !!e.target.closest('input,textarea,select')
    addEventListener('keydown', e => {
      if (typing(e) || e.ctrlKey || e.metaKey) return
      if (/^(Arrow|Space)/.test(e.code) && !(e.target instanceof HTMLButtonElement)) e.preventDefault()
      if (e.code === 'KeyE' && !e.repeat) onUse()
      if (e.code === 'KeyR' && !e.repeat) onKick()
      if (e.code === 'KeyV' && !e.repeat) this.first = !this.first
      this.keys.add(e.code)
    })
    addEventListener('keyup', e => this.keys.delete(e.code))
    addEventListener('blur', () => { this.keys.clear(); this.pads.clear() })

    let drag = -1
    let px = 0
    let py = 0
    canvas.addEventListener('pointerdown', e => {
      ;(document.activeElement as HTMLElement | null)?.blur?.()
      if (this.locked) {
        // Миша захоплена: ліва кнопка бере, права кидає
        if (e.button === 0) { this.pads.add('use'); onUse() }
        if (e.button === 1) onKick()
        if (e.button === 2) this.pads.add('throw')
        return
      }
      if (playing() && e.pointerType === 'mouse') this.lock()
      drag = e.pointerId
      px = e.clientX
      py = e.clientY
      canvas.setPointerCapture(e.pointerId)
    })
    canvas.addEventListener('pointermove', e => {
      if (this.locked) return this.turn(e.movementX * 0.0023, e.movementY * 0.0023)
      if (e.pointerId !== drag) return
      this.turn((e.clientX - px) * 0.005, (e.clientY - py) * 0.0045)
      px = e.clientX
      py = e.clientY
    })
    const end = (e: PointerEvent) => {
      if (e.pointerId === drag) drag = -1
      if (e.pointerType === 'mouse') { this.pads.delete('use'); this.pads.delete('throw') }
    }
    document.addEventListener('pointerlockchange', () => {
      this.locked = document.pointerLockElement === canvas
      if (this.locked) drag = -1
      else this.pads.clear()
    })
    document.addEventListener('pointerlockerror', () => { this.canLock = false })
    canvas.addEventListener('pointerup', end)
    canvas.addEventListener('pointercancel', end)
    canvas.addEventListener('wheel', e => { this.zoom = Math.min(9, Math.max(2.5, this.zoom + e.deltaY * 0.008)) }, {passive: true})
    addEventListener('contextmenu', e => { if (!typing(e)) e.preventDefault() })

    if (matchMedia('(pointer:coarse)').matches) document.body.classList.add('touch')
    addEventListener('touchstart', () => document.body.classList.add('touch'), {once: true, passive: true})

    const stick = document.getElementById('stick')!
    const knob = stick.firstElementChild as HTMLElement
    const move = (e: PointerEvent) => {
      const r = stick.getBoundingClientRect()
      let x = (e.clientX - r.left - r.width / 2) / (r.width / 2)
      let y = (e.clientY - r.top - r.height / 2) / (r.height / 2)
      const l = Math.max(1, Math.hypot(x, y))
      x /= l
      y /= l
      this.stick = {x, y: -y}
      knob.style.transform = `translate(${x * 40}px,${y * 40}px)`
    }
    const release = () => { this.stick = {x: 0, y: 0}; knob.style.transform = '' }
    stick.addEventListener('pointerdown', e => { stick.setPointerCapture(e.pointerId); move(e) })
    stick.addEventListener('pointermove', e => { if (stick.hasPointerCapture(e.pointerId)) move(e) })
    stick.addEventListener('pointerup', release)
    stick.addEventListener('pointercancel', release)
    document.querySelectorAll<HTMLElement>('#pads button').forEach(b => {
      const k = b.dataset.k!
      b.addEventListener('pointerdown', e => { b.setPointerCapture(e.pointerId); this.pads.add(k); if (k === 'use') onUse(); if (k === 'kick') onKick() })
      for (const n of ['pointerup', 'pointercancel'] as const) b.addEventListener(n, () => this.pads.delete(k))
    })
  }

  private turn(dx: number, dy: number) {
    dx *= this.speed
    dy *= this.speed
    if (!this.lockYaw) this.yaw -= dx
    this.look = Math.min(1.35, Math.max(-1.35, this.look - dy))
  }
  /** Захопити мишу. Де браузер це забороняє (наприклад, у вбудованому перегляді), лишається перетягування. */
  lock() {
    if (!this.canLock || this.locked) return
    try {
      const r = this.canvas.requestPointerLock() as unknown as Promise<void> | undefined
      r?.catch?.((e: Error) => { if (e.name !== 'InvalidStateError' && e.name !== 'SecurityError' && e.name !== 'AbortError') this.canLock = false })
    } catch { this.canLock = false }
  }
  unlock() {
    if (this.locked) document.exitPointerLock()
  }

  read() {
    const d = (...c: string[]) => (c.some(k => this.keys.has(k)) ? 1 : 0)
    this.x = d('KeyD', 'ArrowRight') - d('KeyA', 'ArrowLeft') + this.stick.x
    this.y = d('KeyW', 'ArrowUp') - d('KeyS', 'ArrowDown') + this.stick.y
    const l = Math.hypot(this.x, this.y)
    if (l > 1) { this.x /= l; this.y /= l }
    this.use = this.keys.has('KeyE') || this.pads.has('use')
    this.throwing = this.keys.has('KeyF') || this.pads.has('throw')
    this.jump = this.keys.has('Space') || this.pads.has('jump')
  }
}
