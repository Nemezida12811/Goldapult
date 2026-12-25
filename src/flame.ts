import * as THREE from 'three'

const geo = (() => {
  // Три схрещені площини: полум'я об'ємне з будь-якого боку
  const g = new THREE.PlaneGeometry(1, 1.5, 1, 1).translate(0, 0.62, 0)
  const parts = [0, 1, 2].map(i => g.clone().rotateY((i * Math.PI) / 3))
  const pos = parts.flatMap(p => [...p.attributes.position.array])
  const uv = parts.flatMap(p => [...p.attributes.uv.array])
  const index = parts.flatMap((p, i) => [...p.index!.array].map(k => k + i * 4))
  const out = new THREE.BufferGeometry()
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  out.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  out.setIndex(index)
  return out
})()
const mat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide,
  uniforms: {t: {value: 0}},
  vertexShader: `varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: /* glsl */ `varying vec2 u; uniform float t;
    float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
    float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
    void main(){
      vec2 p=vec2(u.x*2.-1.,u.y);
      float w=n(vec2(p.x*2.2,p.y*2.6-t*3.2))*.6+n(vec2(p.x*5.,p.y*5.-t*5.5))*.4;
      p.x+=(w-.5)*.75*p.y;
      float body=1.-abs(p.x)/mix(.85,.1,pow(p.y,.9));
      float f=smoothstep(0.,.42,body-(1.-w)*.7*p.y)*smoothstep(0.,.1,p.y)*smoothstep(1.,.6,p.y);
      vec3 c=mix(vec3(.75,.07,.0),vec3(.95,.33,.03),smoothstep(.15,.7,f));
      c=mix(c,vec3(1.05,.68,.2),smoothstep(.7,1.,f)*(1.-p.y)*.8);
      gl_FragColor=vec4(c*1.25,min(1.,f*1.5)*.85);
    }`,
})

/** Вогонь на голові того, кого забуцали. */
export class Flame extends THREE.Mesh {
  constructor() {
    super(geo, mat)
    this.visible = false
  }
  static tick(time: number) { mat.uniforms.t.value = time }
}
