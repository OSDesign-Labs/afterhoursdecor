// Blind-embossed cover: the wordmark is a height map, lit by a raking light that follows the pointer.
import * as THREE from '../vendor/three.module.min.js';

const vertex = /* glsl */`
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;

const fragment = /* glsl */`
precision highp float;
uniform sampler2D uHeight;
uniform vec2 uTexel;
uniform vec2 uRes;
uniform vec3 uLight;      // x,y in uv space, z = height above paper
uniform float uReveal;
varying vec2 vUv;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) { float v = 0., a = .5; for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.03; a *= .5; } return v; }

// paper fibre + embossed letters
float height(vec2 uv) {
  float letters = texture2D(uHeight, uv).r * uReveal;
  float fibre = fbm(uv * uRes / 2.5) * .012 + fbm(uv * uRes / 60.) * .03;
  return letters + fibre;
}

void main() {
  vec2 uv = vUv;
  float h = height(uv);
  float hx = height(uv + vec2(uTexel.x, 0.)) - height(uv - vec2(uTexel.x, 0.));
  float hy = height(uv + vec2(0., uTexel.y)) - height(uv - vec2(0., uTexel.y));
  vec3 N = normalize(vec3(-hx * 5., -hy * 5., 1.));

  float aspect = uRes.x / uRes.y;
  vec3 P = vec3(uv.x * aspect, uv.y, h * .02);
  vec3 Lp = vec3(uLight.x * aspect, uLight.y, uLight.z);
  vec3 L = normalize(Lp - P);
  float dist = length(Lp.xy - P.xy);

  float diff = max(dot(N, L), 0.);
  float spec = pow(max(dot(reflect(-L, N), vec3(0., 0., 1.)), 0.), 24.) * .25;
  float falloff = 1. / (1. + dist * dist * 1.6);

  vec3 paper = vec3(.204, .031, .059);                    // oxblood #34080f
  paper *= .9 + fbm(uv * uRes / 2.) * .2;                 // fibre tone
  vec3 col = paper * (.5 + diff * 1. * falloff) + vec3(1., .78, .7) * spec * falloff;
  // letter faces catch a touch more light, like the pressed card in her logo
  col += paper * smoothstep(.2, .9, texture2D(uHeight, uv).r) * .12 * uReveal;
  gl_FragColor = vec4(col, 1.);
}`;

function drawWordmark(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  const size = w < h ? w * .25 : Math.min(w * .19, h * .3);
  const sharp = document.createElement('canvas');
  sharp.width = w; sharp.height = h;
  const s = sharp.getContext('2d');
  s.fillStyle = '#000'; s.fillRect(0, 0, w, h);
  s.fillStyle = '#fff';
  s.font = `400 ${size}px Marcellus`;
  s.textAlign = 'center'; s.textBaseline = 'middle';
  if ('letterSpacing' in s) s.letterSpacing = `${size * .02}px`;
  s.fillText('AFTER', w / 2, h / 2 - size * .46);
  s.fillText('HOURS', w / 2, h / 2 + size * .46);
  // bevel: stack a wide soft blur under a tight one
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, h);
  ctx.filter = `blur(${size * .03}px)`; ctx.globalAlpha = .55; ctx.drawImage(sharp, 0, 0);
  ctx.filter = `blur(${size * .008}px)`; ctx.globalAlpha = .6; ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(sharp, 0, 0);
  return c;
}

export async function initCover(root) {
  const canvas = root.querySelector('.cover__gl');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
  } catch {
    root.classList.add('no-gl');
    return { reveal: () => {} };
  }
  await document.fonts.load('400 100px Marcellus');
  const dpr = Math.min(devicePixelRatio, 2);
  renderer.setPixelRatio(dpr);

  const uniforms = {
    uHeight: { value: null },
    uTexel: { value: new THREE.Vector2() },
    uRes: { value: new THREE.Vector2() },
    uLight: { value: new THREE.Vector3(.2, .85, .35) },
    uReveal: { value: reduce ? 1 : 0 },
  };
  const scene = new THREE.Scene();
  const camera = new THREE.Camera();
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms })));

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    const tw = Math.round(w * dpr), th = Math.round(h * dpr);
    uniforms.uHeight.value?.dispose();
    const tex = new THREE.CanvasTexture(drawWordmark(tw, th));
    tex.minFilter = THREE.LinearFilter;
    uniforms.uHeight.value = tex;
    uniforms.uTexel.value.set(1.5 / tw, 1.5 / th);
    uniforms.uRes.value.set(tw, th);
  }
  resize();
  addEventListener('resize', resize);

  // light: drifts like a lamp being carried around; the pointer takes it over
  const target = new THREE.Vector2(.2, .85);
  let lastMove = -1e9;
  root.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    target.set((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height);
    lastMove = performance.now();
  });

  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);

  renderer.setAnimationLoop((t) => {
    if (!visible) return;
    if (!reduce && t - lastMove > 2500) {
      const a = t * .00018;
      target.set(.5 + Math.cos(a) * .42, .5 + Math.sin(a * 1.3) * .38);
    }
    const L = uniforms.uLight.value;
    L.x += (target.x - L.x) * .05;
    L.y += (target.y - L.y) * .05;
    renderer.render(scene, camera);
  });

  return {
    // letters rise out of the paper
    reveal(gsap) {
      if (reduce) return;
      gsap.to(uniforms.uReveal, { value: 1, duration: 2.4, ease: 'power2.out' });
    },
  };
}
