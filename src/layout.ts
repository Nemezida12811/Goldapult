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

// ---------- Івенти ----------

/** Хмарка, з якої автор питання спостерігає за раундом. */
export const PERCH: P3 = {x: 0, y: 9.5, z: 12}
/** Кілька глядачів стоять поруч, автор питання посередині. */
export const perchX = (p: {out: boolean; color: number}) => (p.out ? (p.color - 3.5) * 0.75 : 0)
export const PALMS: P3[] = [{x: 0, y: 0, z: -13.6}, {x: 11.6, y: 0, z: 7.4}, {x: -11.6, y: 0, z: 7.4}]
export const PALM_H = 4.6
export const SNOW_PILE: P3 = {x: -7.2, y: 0, z: 3.4}
export const PEEL_FLIGHT = 950 // мс, скільки летить шкурка
/** Запасні місця для великої купи золота: перше — піддон. */
export const PILES: P3[] = [{...VAULT, y: 0.36}, {x: -3, y: 0.01, z: 6.5}, {x: 3, y: 0.01, z: 6.5}, {x: 6, y: 0.01, z: 6.5}]
export const PILE_SIZE = 42

/** Чи вільна підлога в цій точці: без катапульт, піддона, кнопки й самого краю. */
export function freeFloor(x: number, z: number) {
  if (Math.hypot(x, z) > 14.3) return false
  if (Math.hypot(x - VAULT.x, z - VAULT.z) < 1.9 || Math.hypot(x - BUTTON.x, z - BUTTON.z) < 1.4) return false
  if (PALMS.some(p => Math.hypot(x - p.x, z - p.z) < 1)) return false
  return !CATAPULT_ANGLES.some((_, i) => {
    const l = toLocal(i, {x, y: 0, z})
    return Math.abs(l.x) < 1.9 && l.z > -3.6 && l.z < 5
  })
}

/** Вітер: спершу попередження, далі порив. t — мс від оголошення напрямку, результат у м/с. */
export const WIND_EVERY = 6500
export const WIND_WARN = 1000
export const WIND_END = 4000
export function windSpeed(t: number) {
  if (t < WIND_WARN || t > WIND_END) return 0
  return 4.4 * Math.min(1, (t - WIND_WARN) / 350, (WIND_END - t) / 500)
}
