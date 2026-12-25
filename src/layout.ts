/** Розміри арени, спільні для картинки й фізики. Без three.js, щоб працювало і в тестах. */
export interface P3 {x: number; y: number; z: number}

export const PLATFORM_R = 16
export const EDGE_R = PLATFORM_R + 0.5 // далі — прірва
export const GRAVITY = 13

export const VAULT: P3 = {x: 0, y: 0, z: 6.5}
export const BUTTON: P3 = {x: 0, y: 0, z: 0}
export const BRAZIERS: P3[] = [0.3, 0.95, 2.19, 2.84, 3.95, 5.47].map(a => ({
  x: Math.cos(a) * (PLATFORM_R - 1.1), y: 0, z: Math.sin(a) * (PLATFORM_R - 1.1),
}))

/** Злиток: довжина, висота, ширина. */
export const INGOT = {x: 0.69, y: 0.24, z: 0.36}

export const CATAPULT_R = 11
export const CATAPULT_ANGLES = [-66, -22.5, 22.5, 66].map(a => (a * Math.PI) / 180)

// Далі координати самої катапульти: +Z до гравців, -Z назовні
export const PIVOT_Y = 2.45
export const REST = 0.55 // нахил плеча, поки його тримає мотузка
export const PLATE = {y: 0.65, z: 3.45, half: 1.1, thick: 0.1}

export function toWorld(i: number, x: number, y: number, z: number): P3 {
  const a = CATAPULT_ANGLES[i]
  const c = Math.cos(a)
  const s = Math.sin(a)
  return {x: s * CATAPULT_R + x * c - z * s, y, z: -c * CATAPULT_R + x * s + z * c}
}
export function toLocal(i: number, p: P3): P3 {
  const a = CATAPULT_ANGLES[i]
  const c = Math.cos(a)
  const s = Math.sin(a)
  const dx = p.x - s * CATAPULT_R
  const dz = p.z + c * CATAPULT_R
  return {x: dx * c + dz * s, y: p.y, z: -dx * s + dz * c}
}

/** Швидкість кидка залежно від сили 0..1. Та сама формула малює підказку траєкторії. */
export const throwSpeed = (k: number) => 3.2 + 9.3 * Math.min(1, Math.max(0, k))
