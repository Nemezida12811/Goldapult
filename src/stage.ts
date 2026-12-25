import * as THREE from 'three'
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js'
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js'
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js'
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import {Board} from './board'
import {Catapult} from './catapult'
import {FlyingGold, GoldStack, goldMat} from './gold'
import {Particles} from './particles'
import {sfx} from './sfx'
import {World} from './world'

export type Quality = 'auto' | 'high' | 'low'
export const VAULT = new THREE.Vector3(0, 0, 6.5)
export const BUTTON = new THREE.Vector3(0, 0, 0)

const SPARK = new THREE.Color(2.2, 1.3, 0.35)
const DUST = new THREE.Color(0.5, 0.36, 0.22)
const CONFETTI = ['#ff6b4a', '#ffc93c', '#5fd06f', '#3fa7ff', '#ff7eb6'].map(c => new THREE.Color(c).multiplyScalar(1.6))

/** Уся видима сцена: світ, катапульти, табло, кнопка, купа золота, рендер. */
export class Stage {
  renderer: THREE.WebGLRenderer
  camera = new THREE.PerspectiveCamera(58, 1, 0.1, 900)
  world: World
  catapults: Catapult[]
  board = new Board()
  vault = new GoldStack(60)
  flying = new FlyingGold()
  particles = new Particles()
  shake = 0
  private composer: EffectComposer
  private bloom: UnrealBloomPass
  private cap = new THREE.Group()
  private capMat = new THREE.MeshStandardMaterial({color: '#e0322f', roughness: 0.28, emissive: '#ff1c10', emissiveIntensity: 0.5})
  private pressed = 0
  private scale = 1
  private frames = 0
  private span = 0
  quality: Quality = 'auto'

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({canvas, antialias: false, powerPreference: 'high-performance'})
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.02
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFShadowMap
    this.world = new World(this.renderer)
    const {scene} = this.world
    this.catapults = [-66, -22.5, 22.5, 66].map((a, i) => {
      const c = new Catapult(i, (a * Math.PI) / 180, 11)
      c.onFire = () => {
        const from = c.gold.worldPositions()
        this.flying.launch(from, c.outward)
        c.gold.setCount(0)
        sfx.whoosh()
        this.shake = 0.35
        from.forEach(p => this.particles.burst(p, SPARK, 3, 3, 0.8, 5))
      }
      c.onSnap = p => {
        sfx.chop()
        this.shake = 0.2
        this.particles.burst(p, DUST, 26, 3.5, 0.7)
      }
      scene.add(c)
      return c
    })
    this.board.position.set(0, 13.2, -28)
    this.board.rotation.x = 0.1

    this.vault.position.copy(VAULT).setY(0.36)
    const wood = new THREE.MeshStandardMaterial({color: '#70472d', roughness: 0.8})
    const pallet = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.4, 0.35, 32), wood)
    pallet.position.copy(VAULT).setY(0.18)
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.07, 8, 48).rotateX(Math.PI / 2), goldMat)
    hoop.position.copy(VAULT).setY(0.33)

    const stone = new THREE.MeshStandardMaterial({color: '#6f6578', roughness: 0.8})
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.95, 0.75, 8), stone)
    base.position.copy(BUTTON).setY(0.375)
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.09, 10, 36).rotateX(Math.PI / 2), goldMat)
    collar.position.copy(BUTTON).setY(0.77)
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2), this.capMat)
    dome.scale.y = 0.62
    this.cap.position.copy(BUTTON).setY(0.78)
    this.cap.add(dome)
    for (const m of [pallet, hoop, base, collar, dome]) m.castShadow = m.receiveShadow = true
    scene.add(this.board, this.vault, pallet, hoop, base, collar, this.cap, this.flying.mesh, this.particles.points)

    const target = new THREE.WebGLRenderTarget(4, 4, {type: THREE.HalfFloatType, samples: 4})
    this.composer = new EffectComposer(this.renderer, target)
    this.composer.addPass(new RenderPass(scene, this.camera))
    this.bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.42, 0.55, 1.05)
    this.composer.addPass(this.bloom)
    this.composer.addPass(new OutputPass())
    addEventListener('resize', () => this.resize())
    this.resize()
  }

  setQuality(q: Quality) {
    this.quality = q
    this.scale = q === 'low' ? 0.6 : 1
    this.effects(q !== 'low')
    this.resize()
  }
  private effects(on: boolean) {
    this.bloom.enabled = on
    if (this.world.sun.castShadow !== on) this.world.sun.castShadow = on
  }
  resize() {
    const w = innerWidth
    const h = innerHeight
    const ratio = Math.min(devicePixelRatio, 1.75) * this.scale
    this.renderer.setPixelRatio(ratio)
    this.renderer.setSize(w, h, false)
    this.composer.setPixelRatio(ratio)
    this.composer.setSize(w, h)
    this.camera.aspect = w / h
    // На вузькому екрані ширший кут, щоб влізли всі катапульти
    this.camera.fov = w < h ? 78 : 58
    this.camera.updateProjectionMatrix()
  }
  /** У режимі «Авто» знижує роздільність, а потім ефекти, якщо кадрів замало. */
  private adapt(dt: number) {
    if (this.quality !== 'auto' || dt > 0.5) return
    this.frames++
    this.span += dt
    if (this.span < 2.5) return
    const fps = this.frames / this.span
    this.frames = this.span = 0
    if (fps < 42 && this.scale > 0.55) {
      this.scale -= 0.15
      this.resize()
    } else if (fps < 30 && this.bloom.enabled) this.effects(false)
  }

  press() {
    this.pressed = 1
    sfx.press()
  }
  celebrate(i: number) {
    const p = this.catapults[i].spot.setY(5)
    for (let k = 0; k < 110; k++) this.particles.emit(p, CONFETTI[k % 5], 7, 2.4, 4, 5)
  }

  update(dt: number, time: number, excited: boolean) {
    this.world.update(time, this.camera)
    this.catapults.forEach(c => c.update(dt, time))
    this.flying.update(dt, p => this.particles.emit(p, SPARK, 0.6, 0.6, 0, 2))
    this.particles.update(dt)
    this.board.update(time, excited)
    this.pressed = Math.max(0, this.pressed - dt * 3.5)
    this.cap.position.y = 0.78 - Math.sin(this.pressed * Math.PI) * 0.17
    this.capMat.emissiveIntensity = 0.45 + Math.sin(time * 3) * 0.15 + this.pressed * 2
    this.shake = Math.max(0, this.shake - dt * 0.9)
  }
  render(dt: number) {
    if (this.shake > 0) {
      this.camera.position.x += (Math.random() - 0.5) * this.shake * 0.5
      this.camera.position.y += (Math.random() - 0.5) * this.shake * 0.5
    }
    this.composer.render(dt)
    this.adapt(dt)
  }
}
