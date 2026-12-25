import * as THREE from 'three'
import {glow, stoneDisc, wood} from './textures'

export const PLATFORM_R = 16
/** Жаровні по краю: спільні координати для моделі та зіткнень. */
export const BRAZIERS = [0.3, 0.95, 2.19, 2.84, 3.95, 5.47].map(a => new THREE.Vector3(Math.cos(a) * (PLATFORM_R - 1.1), 0, Math.sin(a) * (PLATFORM_R - 1.1)))
const HORIZON = new THREE.Color('#ff9a5c')
const FOG = new THREE.Color('#8f4a72')

const NOISE = /* glsl */ `
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*noise(p); p=p*2.03+17.; a*=.5; } return s; }`

function makeSky() {
  return new THREE.Mesh(
    new THREE.SphereGeometry(420, 48, 24),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: {sun: {value: SUN_DIR}},
      vertexShader: `varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: /* glsl */ `varying vec3 d; uniform vec3 sun; ${NOISE}
        void main(){
          vec3 n=normalize(d); float h=n.y;
          vec3 col=mix(vec3(1.,.42,.16),vec3(.62,.16,.30),smoothstep(-.02,.16,h));
          col=mix(col,vec3(.13,.07,.27),smoothstep(.1,.42,h));
          col=mix(col,vec3(.025,.022,.10),smoothstep(.35,.95,h));
          float s=max(dot(n,sun),0.);
          col+=vec3(1.,.5,.2)*pow(s,6.)*.45+vec3(1.,.75,.4)*pow(s,90.)*1.2;
          col+=vec3(4.,2.8,1.5)*smoothstep(.9991,.9995,s);
          vec2 cp=n.xz/(abs(h)+.16);
          float c=smoothstep(.5,.85,fbm(cp*1.5+4.))*smoothstep(.02,.2,h);
          col=mix(col,vec3(1.,.45,.38)*(.55+.6*pow(s,2.)),c*.5);
          vec3 g=floor(n*190.); float st=fract(sin(dot(g,vec3(12.98,78.23,37.71)))*43758.5);
          vec3 f=fract(n*190.)-.5;
          col+=vec3(1.5)*step(.9975,st)*smoothstep(.35,.0,length(f))*smoothstep(.2,.6,h)*(1.-c);
          gl_FragColor=vec4(pow(col,vec3(1.25))*.62,1.);
        }`,
    }),
  )
}

export const SUN_DIR = new THREE.Vector3(-0.82, 0.3, -0.5).normalize()

function rockGeometry(radius: number, height: number, seed: number, taper = 0.2) {
  const g = new THREE.CylinderGeometry(radius, radius * taper, height, 26, 9)
  const p = g.attributes.position
  const v = new THREE.Vector3()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    const t = 0.5 - v.y / height
    const a = Math.atan2(v.z, v.x)
    const k = 1 + t * (Math.sin(a * 5 + seed) * 0.13 + Math.sin(a * 9 + seed * 3 + v.y) * 0.1 + Math.sin(v.y * 2.1 + seed) * 0.1)
    p.setXYZ(i, v.x * k, v.y - Math.abs(Math.sin(a * 4 + seed)) * t * height * 0.12, v.z * k)
  }
  const flat = g.toNonIndexed()
  flat.computeVertexNormals()
  return flat
}

function makeIsland(seed: number, r: number) {
  const g = new THREE.Group()
  const rock = new THREE.MeshStandardMaterial({color: '#6a5470', roughness: 1})
  const grass = new THREE.MeshStandardMaterial({color: '#5f8a4c', roughness: 1})
  const leaf = new THREE.MeshStandardMaterial({color: '#d8713f', roughness: 0.9, flatShading: true})
  const trunk = new THREE.MeshStandardMaterial({color: '#5b3a28', roughness: 1})
  const body = new THREE.Mesh(rockGeometry(r, r * 1.9, seed, 0.12), rock)
  body.position.y = -r * 0.95
  const top = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.05, r * 0.96, r * 0.16, 26), grass)
  g.add(body, top)
  const n = 3 + (seed % 4)
  for (let i = 0; i < n; i++) {
    const a = seed + i * 2.4
    const d = r * (0.2 + ((i * 37 + seed * 13) % 50) / 90)
    const h = r * (0.35 + ((i * 17 + seed) % 10) / 35)
    const t = new THREE.Mesh(new THREE.CylinderGeometry(h * 0.07, h * 0.11, h, 6), trunk)
    t.position.set(Math.cos(a) * d, h / 2, Math.sin(a) * d)
    const c = new THREE.Mesh(new THREE.IcosahedronGeometry(h * 0.55, 1), leaf)
    c.scale.y = 1.15
    c.position.set(t.position.x, h * 1.25, t.position.z)
    g.add(t, c)
  }
  return g
}

export class World {
  scene = new THREE.Scene()
  sun: THREE.DirectionalLight
  private sky: THREE.Mesh
  private clouds: THREE.ShaderMaterial
  private flames: {sprite: THREE.Sprite; light?: THREE.PointLight; seed: number}[] = []
  private islands: {o: THREE.Object3D; y: number; s: number}[] = []

  constructor(renderer: THREE.WebGLRenderer) {
    const {scene} = this
    this.sky = makeSky()
    scene.fog = new THREE.Fog(FOG, 70, 330)

    // Оточення для відбиттів рахуємо з того самого неба
    const envScene = new THREE.Scene()
    envScene.add(makeSky())
    const pm = new THREE.PMREMGenerator(renderer)
    scene.environment = pm.fromScene(envScene, 0.03, 0.1, 1000).texture
    scene.environmentIntensity = 1.2
    pm.dispose()
    scene.add(this.sky)

    this.sun = new THREE.DirectionalLight('#ffc18a', 3.4)
    this.sun.position.copy(SUN_DIR).multiplyScalar(45).setY(24)
    this.sun.castShadow = true
    this.sun.shadow.mapSize.set(2048, 2048)
    Object.assign(this.sun.shadow.camera, {left: -20, right: 20, top: 20, bottom: -20, near: 5, far: 95})
    this.sun.shadow.bias = -0.0004
    this.sun.shadow.normalBias = 0.04
    scene.add(this.sun, new THREE.HemisphereLight('#a58cff', '#6b4238', 1.1))
    const fill = new THREE.DirectionalLight('#9fb4ff', 1.1)
    fill.position.set(12, 14, 26)
    scene.add(fill)

    this.clouds = new THREE.ShaderMaterial({
      fog: false,
      uniforms: {t: {value: 0}, far: {value: HORIZON}},
      vertexShader: `varying vec3 w; void main(){ vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }`,
      fragmentShader: /* glsl */ `varying vec3 w; uniform float t; uniform vec3 far; ${NOISE}
        void main(){
          vec2 p=w.xz*.022; float a=fbm(p+t*.012+fbm(p*1.7-t*.02)*1.3);
          float b=fbm(p+vec2(-.12,-.07)+t*.012+fbm(p*1.7-t*.02)*1.3);
          float lit=clamp(.5+(a-b)*4.,0.,1.);
          vec3 c=mix(vec3(.20,.10,.30),vec3(.62,.27,.42),smoothstep(.25,.7,a));
          c=mix(c,vec3(1.,.58,.40),lit*smoothstep(.35,.75,a)*.75);
          c=mix(c,vec3(1.,.42,.16),smoothstep(90.,400.,length(w.xz)));
          gl_FragColor=vec4(pow(c,vec3(1.25))*.62,1.);
        }`,
    })
    const sea = new THREE.Mesh(new THREE.CircleGeometry(415, 64).rotateX(-Math.PI / 2), this.clouds)
    sea.position.y = -26
    scene.add(sea)

    this.buildPlatform()

    const spots = [[-60, 4, -70, 9], [52, 12, -95, 12], [95, -4, -30, 10], [-105, 14, -20, 13], [70, 2, 60, 8], [-55, -6, 65, 9], [5, 22, -150, 15], [-130, 24, -110, 16], [10, -2, 110, 11]]
    spots.forEach(([x, y, z, r], i) => {
      const o = makeIsland(i + 1, r)
      o.position.set(x, y, z)
      scene.add(o)
      this.islands.push({o, y, s: i * 1.7})
    })
  }

  private buildPlatform() {
    const R = PLATFORM_R
    const map = stoneDisc(false)
    const bump = stoneDisc(true)
    const floor = new THREE.MeshStandardMaterial({map, bumpMap: bump, bumpScale: 2.2, roughness: 0.72, metalness: 0.05})
    // Дрібне зерно рахується в шейдері: зблизька камінь не розмивається, здалеку зерно згасає
    floor.onBeforeCompile = s => {
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', `#include <common>\n${NOISE}`)
        .replace('#include <map_fragment>', `#include <map_fragment>
          vec2 gp = vMapUv * 32.;
          float near = 1. - smoothstep(.004, .03, length(fwidth(gp)));
          float grain = fbm(gp * 14.) * .6 + noise(gp * 95.) * .4;
          diffuseColor.rgb *= mix(1., .62 + grain * .76, near);`)
    }
    const top = new THREE.Mesh(new THREE.CircleGeometry(R, 96).rotateX(-Math.PI / 2), floor)
    top.receiveShadow = true
    const stone = new THREE.MeshStandardMaterial({color: '#8d8093', roughness: 0.85})
    const gold = new THREE.MeshStandardMaterial({color: '#ffb640', roughness: 0.28, metalness: 1})
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.5, R + 0.1, 0.9, 96, 1, true), stone)
    rim.position.y = -0.35
    const lip = new THREE.Mesh(new THREE.RingGeometry(R - 0.02, R + 0.5, 96).rotateX(-Math.PI / 2), stone)
    lip.position.y = 0.1
    const band = new THREE.Mesh(new THREE.TorusGeometry(R + 0.4, 0.11, 8, 128).rotateX(Math.PI / 2), gold)
    band.position.y = 0.1
    const under = new THREE.Mesh(rockGeometry(R, 21, 2.3, 0.1), new THREE.MeshStandardMaterial({color: '#6b566f', roughness: 1}))
    under.position.y = -11.2
    this.scene.add(top, rim, lip, band, under)

    // Стовпчики огорожі з ланцюгом і жаровні
    const post = new THREE.CylinderGeometry(0.2, 0.28, 1, 10)
    const cap = new THREE.SphereGeometry(0.24, 14, 10)
    const N = 32
    const posts = new THREE.InstancedMesh(post, stone, N)
    const caps = new THREE.InstancedMesh(cap, gold, N)
    posts.castShadow = true
    const m = new THREE.Matrix4()
    const pts: THREE.Vector3[] = []
    for (let i = 0; i < N; i++) {
      const a = ((i + 0.5) / N) * Math.PI * 2
      const p = new THREE.Vector3(Math.cos(a) * (R + 0.1), 0.55, Math.sin(a) * (R + 0.1))
      posts.setMatrixAt(i, m.makeTranslation(p))
      caps.setMatrixAt(i, m.makeTranslation(p.x, 1.15, p.z))
      const b = ((i + 1) / N) * Math.PI * 2
      pts.push(p.clone().setY(0.95), new THREE.Vector3(Math.cos(b) * (R + 0.1), 0.6, Math.sin(b) * (R + 0.1)))
    }
    const chain = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 400, 0.05, 6, true), gold)
    this.scene.add(posts, caps, chain)

    const tex = glow()
    const iron = new THREE.MeshStandardMaterial({color: '#2c2830', roughness: 0.5, metalness: 0.8})
    const w = new THREE.MeshStandardMaterial({map: wood(), roughness: 0.9})
    for (let i = 0; i < BRAZIERS.length; i++) {
      const g = new THREE.Group()
      g.position.copy(BRAZIERS[i])
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.22, 2, 8), w)
      leg.position.y = 1
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.25, 0.4, 14, 1), iron)
      bowl.position.y = 2.1
      leg.castShadow = bowl.castShadow = true
      const coals = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), new THREE.MeshBasicMaterial({color: new THREE.Color(4, 1.3, 0.25)}))
      coals.scale.y = 0.45
      coals.position.y = 2.3
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({map: tex, color: new THREE.Color(2.2, 0.9, 0.25), blending: THREE.AdditiveBlending, depthWrite: false}))
      sprite.position.y = 2.75
      g.add(leg, bowl, coals, sprite)
      let light: THREE.PointLight | undefined
      if (i < 4) {
        light = new THREE.PointLight('#ff8a3c', 26, 13, 1.8)
        light.position.y = 3
        g.add(light)
      }
      this.scene.add(g)
      this.flames.push({sprite, light, seed: i * 11.3})
    }
  }

  update(t: number, camera: THREE.Camera) {
    this.clouds.uniforms.t.value = t
    this.sky.position.copy(camera.position)
    for (const f of this.flames) {
      const k = 0.85 + Math.sin(t * 11 + f.seed) * 0.09 + Math.sin(t * 23.7 + f.seed * 2) * 0.07
      f.sprite.scale.set(1.5 * k, 2.3 * k, 1)
      if (f.light) f.light.intensity = 26 * k
    }
    for (const i of this.islands) i.o.position.y = i.y + Math.sin(t * 0.25 + i.s) * 1.2
  }
}
