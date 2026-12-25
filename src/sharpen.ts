import {Vector2} from 'three'

/** Легке підвищення різкості. Обмежене сусідніми пікселями, тому без білих ореолів. */
export const SharpenShader = {
  uniforms: {tDiffuse: {value: null}, px: {value: new Vector2()}, k: {value: 0.35}},
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: /* glsl */ `uniform sampler2D tDiffuse; uniform vec2 px; uniform float k; varying vec2 vUv;
    void main(){
      vec3 c=texture2D(tDiffuse,vUv).rgb;
      vec3 n=texture2D(tDiffuse,vUv+vec2(0.,px.y)).rgb, s=texture2D(tDiffuse,vUv-vec2(0.,px.y)).rgb;
      vec3 e=texture2D(tDiffuse,vUv+vec2(px.x,0.)).rgb, w=texture2D(tDiffuse,vUv-vec2(px.x,0.)).rgb;
      vec3 lo=min(c,min(min(n,s),min(e,w))), hi=max(c,max(max(n,s),max(e,w)));
      gl_FragColor=vec4(clamp(c+(c*4.-n-s-e-w)*k,lo,hi),1.);
    }`,
}
