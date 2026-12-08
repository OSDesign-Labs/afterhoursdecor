// Velvet drape: a displaced plane lit like oxblood velvet, reacting to pointer and scroll.
import * as THREE from '../vendor/three.module.min.js';

const NOISE = /* glsl */`
vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}
vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}
vec4 permute(vec4 x){return mod289(((x*34.)+1.)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1./6.,1./3.);const vec4 D=vec4(0.,.5,1.,2.);
  vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
  float n_=.142857142857;vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.*x_);
  vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.+1.;vec4 s1=floor(b1)*2.+1.;vec4 sh=-step(h,vec4(0.));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);m=m*m;
  return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;

const vertex = /* glsl */`
uniform float uTime;
uniform vec2 uMouse;
uniform float uMouseForce;
uniform float uScroll;
varying vec3 vNormal;
varying vec3 vWorld;
varying float vH;
${NOISE}
float height(vec2 p){
  float t = uTime * .12;
  // long diagonal folds, like suspended fabric
  vec2 q = vec2(p.x * .8 + p.y * .35, p.y);
  float f = sin(q.x * 1.25 + snoise(vec3(p * .22, t)) * 1.6 + t * 2.) * .32;
  f += sin(q.x * 2.7 - p.y * .5 + t * 1.7) * .07;
  f += snoise(vec3(p * .5, t * 1.2)) * .12;
  float d = distance(p, uMouse);
  f += exp(-d * d * 3.5) * .22 * uMouseForce;
  f *= 1. + uScroll * .9;
  return f;
}
void main(){
  vec3 pos = position;
  float e = .02;
  float h = height(pos.xy);
  float hx = height(pos.xy + vec2(e, 0.));
  float hy = height(pos.xy + vec2(0., e));
  pos.z += h;
  vec3 n = normalize(cross(vec3(e, 0., hx - h), vec3(0., e, hy - h)));
  vNormal = normalize(mat3(modelMatrix) * n);
  vec4 w = modelMatrix * vec4(pos, 1.);
  vWorld = w.xyz;
  vH = h;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const fragment = /* glsl */`
uniform float uTime;
uniform vec2 uRes;
uniform float uScroll;
varying vec3 vNormal;
varying vec3 vWorld;
varying float vH;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  vec3 N = normalize(vNormal);
  vec3 V = normalize(cameraPosition - vWorld);
  vec3 L = normalize(vec3(-.55, .7, .65));
  vec3 L2 = normalize(vec3(.8, -.3, .4));

  float diff = max(dot(N, L), 0.);
  float fill = max(dot(N, L2), 0.) * .25;
  float rim = pow(1. - max(dot(N, V), 0.), 2.6);          // velvet sheen at grazing angles
  float spec = pow(max(dot(reflect(-L, N), V), 0.), 28.);

  vec3 deep  = vec3(.07, .008, .016);
  vec3 ox    = vec3(.36, .05, .08);
  vec3 sheen = vec3(.95, .48, .46);
  vec3 cobalt= vec3(.13, .2, .77);

  vec3 col = mix(deep, ox, diff * .9 + fill);
  col += sheen * rim * .4;
  col += vec3(1., .82, .7) * spec * .12;
  // faint cobalt bounce in the troughs, a nod to the glassware
  col += cobalt * smoothstep(.05, -.3, vH) * .06;

  vec2 uv = gl_FragCoord.xy / uRes;
  float vig = smoothstep(1.25, .35, length(uv - vec2(.5, .55)));
  col *= mix(.45, 1., vig);
  col *= 1. - uScroll * .55;
  col += (hash(gl_FragCoord.xy + fract(uTime)) - .5) * .035;
  gl_FragColor = vec4(col, 1.);
}`;

export function initHero(canvas) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  } catch (e) {
    canvas.style.background = 'radial-gradient(120% 90% at 30% 30%, #5e111b, #1f0407 70%)';
    return { setScroll() {} };
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, .1, 50);
  camera.position.set(0, -1.2, 6.2);
  camera.lookAt(0, 0, 0);

  const uniforms = {
    uTime: { value: 0 },
    uMouse: { value: new THREE.Vector2(9, 9) },
    uMouseForce: { value: 0 },
    uScroll: { value: 0 },
    uRes: { value: new THREE.Vector2(1, 1) },
  };
  const segs = innerWidth < 700 ? 140 : 220;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 10, segs, segs),
    new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms })
  );
  mesh.rotation.x = -.32;
  mesh.rotation.z = .08;
  scene.add(mesh);

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    uniforms.uRes.value.set(w * renderer.getPixelRatio(), h * renderer.getPixelRatio());
  }
  resize();
  addEventListener('resize', resize);

  // pointer → plane coordinates via raycast
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const target = new THREE.Vector2(9, 9);
  let force = 0;
  canvas.parentElement.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObject(mesh)[0];
    if (hit) {
      const local = mesh.worldToLocal(hit.point.clone());
      target.set(local.x, local.y);
      force = 1;
    }
  });
  canvas.parentElement.addEventListener('pointerleave', () => { force = 0; });

  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);

  const clock = new THREE.Clock();
  let t = 8;
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), .05);
    if (!visible) return;
    t += reduce ? 0 : dt;
    uniforms.uTime.value = t;
    uniforms.uMouse.value.lerp(target, .06);
    uniforms.uMouseForce.value += (force - uniforms.uMouseForce.value) * .04;
    renderer.render(scene, camera);
  });

  return {
    setScroll(p) { uniforms.uScroll.value = p; },
  };
}
