import * as THREE from 'three'

const vertex = `varying vec3 vN, vO, vV; void main(){ vec4 p = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vO = normalize(position); vV = normalize(-p.xyz); gl_Position = projectionMatrix*p; }`
const noise = `
float h(vec3 p){ return fract(sin(dot(p, vec3(127.1,311.7,74.7)))*43758.5453); }
float n(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ float a=.5, s=0.; for(int i=0;i<6;i++){ s+=a*n(p); p=p*2.07+3.1; a*=.5; } return s; }`

/* A black and white planet: cratered ground, a sunlit edge and city lights on the night side */
export function createPlanet() {
  const g = new THREE.Group(), sun = { value: new THREE.Vector3(.62, .62, -.12).normalize() }
  const ground = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 72), new THREE.ShaderMaterial({ uniforms: { sun }, vertexShader: vertex, fragmentShader: `
    uniform vec3 sun; varying vec3 vN, vO, vV; ${noise}
    void main(){
      float a = fbm(vO*2.4), b = fbm(vO*7. + a*2.);
      vec3 e = vec3(.012,0,0); float bump = fbm((vO+e)*9.) - fbm((vO-e)*9.), bumpY = fbm((vO+e.yxz)*9.) - fbm((vO-e.yxz)*9.);
      vec3 N = normalize(vN - vec3(bump, bumpY, 0.)*1.6);
      float day = smoothstep(-.04, .75, dot(N, sun)), land = smoothstep(.46,.54,a);
      float c = day*(.10 + .62*b*mix(.55,1.,land));
      vec3 q = vO*70., id = floor(q); float lamp = step(.93, h(id)) * smoothstep(.34,.0,length(fract(q)-.5)) * land * smoothstep(.5,.62,b+.12);
      c += lamp*(1.-smoothstep(0.,.2,day))*.75;
      float rim = pow(1.-max(dot(vN,vV),0.), 3.5); c += rim*smoothstep(-.35,.7,dot(vN,sun))*.9;
      gl_FragColor = vec4(vec3(c),1.);
    }` }))
  const air = new THREE.Mesh(new THREE.SphereGeometry(1.09, 96, 72), new THREE.ShaderMaterial({ uniforms: { sun }, vertexShader: vertex, side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fragmentShader: `
    uniform vec3 sun; varying vec3 vN, vO, vV;
    void main(){ float d = max(dot(-vN, vV), 0.); float a = pow(smoothstep(0.,.42,d),2.6) * smoothstep(-.3,.9,dot(vN,sun)); gl_FragColor = vec4(vec3(a*.55), a); }` }))
  g.add(ground, air); g.userData.ground = ground
  return g
}
