import { initHero } from './hero.js';

// Fill in before launch: WhatsApp number in international format, digits only (e.g. 2588XXXXXXXX).
const WHATSAPP = '';
const INSTAGRAM = 'afterhoursdecor';

const { gsap, ScrollTrigger } = window;
gsap.registerPlugin(ScrollTrigger);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// ---------- smooth scroll ----------
const lenis = new window.Lenis({ lerp: .09, smoothWheel: !reduce });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);
lenis.stop();

$$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
  const id = a.getAttribute('href');
  if (id.length < 2 || a.hasAttribute('data-wa')) return;
  e.preventDefault();
  closeMenu();
  lenis.scrollTo(id === '#top' ? 0 : id, { offset: 0, duration: 1.6 });
}));

// ---------- hero GL ----------
const hero = initHero($('.hero__gl'));

// ---------- loader → intro ----------
function intro() {
  const count = $('.loader__count span');
  const n = { v: 0 };
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  tl.to('.loader__mark', { opacity: 1, duration: 1.6, ease: 'power2.out' }, 0)
    .to(n, { v: 100, duration: 1.6, ease: 'power2.inOut', onUpdate: () => { count.textContent = Math.round(n.v); } }, 0)
    .to('.loader', { clipPath: 'inset(0 0 100% 0)', duration: 1.2, ease: 'expo.inOut' }, 1.9)
    .from('.hero__title .line > span', { yPercent: 110, duration: 1.4, stagger: .09 }, 2.4)
    .from('.hero__eyebrow > *', { opacity: 0, y: 10, stagger: .06, duration: 1 }, 2.6)
    .from(['.hero__lede', '.hero__loc', '.hero__scroll'], { opacity: 0, y: 20, stagger: .08, duration: 1.2 }, 2.8)
    .from('.nav', { yPercent: -100, duration: 1.2, clearProps: 'transform' }, 2.6)
    .add(() => {
      document.body.classList.remove('is-loading');
      $('.loader').remove();
      lenis.start();
    }, 2.7);
  if (reduce) tl.progress(1);
}
gsap.set('.loader', { clipPath: 'inset(0 0 0% 0)' });
document.fonts.ready.then(intro);

// ---------- hero on scroll ----------
gsap.to('.hero__inner', {
  yPercent: -18, opacity: 0, ease: 'none',
  scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
});
ScrollTrigger.create({
  trigger: '.hero', start: 'top top', end: 'bottom top',
  onUpdate: (s) => hero.setScroll(s.progress),
});

// ---------- nav state ----------
const nav = $('.nav');
let lastY = 0;
lenis.on('scroll', ({ scroll }) => {
  nav.classList.toggle('is-scrolled', scroll > 40);
  nav.classList.toggle('is-hidden', scroll > lastY && scroll > innerHeight * .8 && !$('.menu').classList.contains('is-open'));
  lastY = scroll;
});

const burger = $('.nav__burger');
const menu = $('.menu');
function closeMenu() {
  menu.classList.remove('is-open');
  menu.setAttribute('aria-hidden', 'true');
  burger.setAttribute('aria-expanded', 'false');
}
burger.addEventListener('click', () => {
  const open = !menu.classList.contains('is-open');
  menu.classList.toggle('is-open', open);
  menu.setAttribute('aria-hidden', String(!open));
  burger.setAttribute('aria-expanded', String(open));
  open ? lenis.stop() : lenis.start();
});
menu.addEventListener('click', () => lenis.start());

// ---------- Maputo clock ----------
const clock = $('.hero__clock');
const fmt = new Intl.DateTimeFormat('pt-PT', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Maputo' });
const tick = () => { clock.textContent = fmt.format(new Date()); };
tick(); setInterval(tick, 15000);

// ---------- manifesto word reveal ----------
$$('[data-split]').forEach((el) => {
  el.innerHTML = el.textContent.trim().split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(' ');
  gsap.to($$('.w', el), {
    opacity: 1, stagger: .08, ease: 'none',
    scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true },
  });
});
gsap.from('.manifesto__meta > div', {
  y: 40, opacity: 0, stagger: .12, duration: 1.2, ease: 'expo.out',
  scrollTrigger: { trigger: '.manifesto__meta', start: 'top 85%' },
});

// ---------- headings ----------
$$('.h2').forEach((h) => gsap.from(h, {
  yPercent: 30, opacity: 0, duration: 1.4, ease: 'expo.out',
  scrollTrigger: { trigger: h, start: 'top 85%' },
}));

// ---------- services: horizontal pin on desktop ----------
const mm = gsap.matchMedia();
mm.add('(min-width: 861px)', () => {
  const track = $('.services__track');
  const dist = () => track.scrollWidth - innerWidth;
  const tween = gsap.to(track, {
    x: () => -dist(), ease: 'none',
    scrollTrigger: {
      trigger: '.services', start: 'top top', end: () => '+=' + dist(),
      pin: true, scrub: .6, invalidateOnRefresh: true,
    },
  });
  gsap.to('.services__progress i', {
    scaleX: 1, ease: 'none',
    scrollTrigger: { trigger: '.services', start: 'top top', end: () => '+=' + dist(), scrub: true },
  });
  $$('.card__img img').forEach((img) => gsap.fromTo(img, { xPercent: -6 }, {
    xPercent: 6, ease: 'none',
    scrollTrigger: { trigger: img, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true },
  }));
});
mm.add('(max-width: 860px)', () => {
  $$('.card').forEach((c) => gsap.from(c, {
    y: 60, opacity: 0, duration: 1.2, ease: 'expo.out',
    scrollTrigger: { trigger: c, start: 'top 88%' },
  }));
});

// ---------- senses ----------
gsap.fromTo('.senses__media img', { yPercent: -8 }, {
  yPercent: 8, ease: 'none',
  scrollTrigger: { trigger: '.senses', start: 'top bottom', end: 'bottom top', scrub: true },
});
gsap.from('.senses__list span', {
  yPercent: 105, duration: 1.3, stagger: .08, ease: 'expo.out',
  scrollTrigger: { trigger: '.senses__list', start: 'top 80%' },
});

// ---------- process ----------
$$('.process__steps li').forEach((li) => gsap.from(li, {
  opacity: 0, x: 40, duration: 1.2, ease: 'expo.out',
  scrollTrigger: { trigger: li, start: 'top 85%' },
}));

// ---------- gallery reveal + parallax ----------
$$('.tile').forEach((tile, i) => {
  const box = $('.tile__img', tile);
  const media = $('img, video', tile);
  gsap.to(box, {
    clipPath: 'inset(0% 0 0 0)', duration: 1.6, ease: 'expo.inOut',
    scrollTrigger: { trigger: tile, start: 'top 88%' },
  });
  gsap.fromTo(media, { scale: 1.3 }, { scale: 1, duration: 2, ease: 'expo.out', scrollTrigger: { trigger: tile, start: 'top 88%' } });
  gsap.to(tile, {
    y: (i % 2 ? -1 : 1) * -40, ease: 'none',
    scrollTrigger: { trigger: tile, start: 'top bottom', end: 'bottom top', scrub: true },
  });
});

// ---------- marquee, speed follows scroll velocity ----------
const row = $('.marquee__row');
let mx = 0, boost = 0;
lenis.on('scroll', ({ velocity }) => { boost = Math.min(Math.abs(velocity) * .4, 12); });
gsap.ticker.add(() => {
  if (reduce) return;
  const half = row.scrollWidth / 2;
  mx -= .6 + boost;
  boost *= .92;
  if (-mx >= half) mx += half;
  row.style.transform = `translate3d(${mx}px,0,0)`;
});

// ---------- cursor ----------
const cursor = $('.cursor');
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const xTo = gsap.quickTo(cursor, 'x', { duration: .35, ease: 'power3' });
  const yTo = gsap.quickTo(cursor, 'y', { duration: .35, ease: 'power3' });
  addEventListener('pointermove', (e) => { cursor.style.opacity = 1; xTo(e.clientX); yTo(e.clientY); });
  $$('[data-cursor]').forEach((el) => {
    el.addEventListener('pointerenter', () => cursor.classList.add('is-view'));
    el.addEventListener('pointerleave', () => cursor.classList.remove('is-view'));
  });
}

// ---------- after hours mode: lights off, cursor is the spotlight ----------
const root = document.documentElement;
const night = $('.night');
const nightBtn = $('.nav__night');
const hint = $('.night-hint');
let hintTimer;
function showHint(text, ms = 4200) {
  hint.textContent = text;
  hint.classList.add('is-on');
  clearTimeout(hintTimer);
  hintTimer = setTimeout(() => hint.classList.remove('is-on'), ms);
}
const spot = { x: innerWidth / 2, y: innerHeight / 2 };
const spotTo = { x: spot.x, y: spot.y };
['pointermove', 'pointerdown'].forEach((t) => addEventListener(t, (e) => { spotTo.x = e.clientX; spotTo.y = e.clientY; }, { passive: true }));
gsap.ticker.add(() => {
  if (!root.classList.contains('is-night')) return;
  spot.x += (spotTo.x - spot.x) * .12;
  spot.y += (spotTo.y - spot.y) * .12;
  night.style.setProperty('--x', spot.x + 'px');
  night.style.setProperty('--y', spot.y + 'px');
});
function setNight(on) {
  root.classList.toggle('is-night', on);
  nightBtn.setAttribute('aria-pressed', String(on));
  nightBtn.title = on ? 'Acender as luzes' : 'Apagar as luzes';
  if (on) showHint(matchMedia('(pointer: coarse)').matches ? 'Luzes apagadas. Toque para iluminar.' : 'Luzes apagadas. A luz segue o seu cursor.');
}
nightBtn.addEventListener('click', () => setNight(!root.classList.contains('is-night')));
// It's literally after hours in Maputo: nudge visitors towards the mode.
const maputoHour = +new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Africa/Maputo' }).format(new Date());
if (maputoHour >= 19 || maputoHour < 6) {
  setTimeout(() => showHint(`São ${fmt.format(new Date())} em Maputo. Experimente o modo After hours ↗`, 6000), reduce ? 500 : 4200);
}

// ---------- atelier: mood builder ----------
const MATERIALS = { veludo: 'Veludo bordeaux', cobalto: 'Vidro cobalto', cromado: 'Cromado', organza: 'Organza laranja', linho: 'Linho cru', pedra: 'Pedra' };
const LIGHTS = { dia: 'Luz do dia', dourada: 'Hora dourada', velas: 'Velas' };
// [left%, top%, width%, height%, rotation] per piece, by number of pieces
const SLOTS = {
  1: [[22, 18, 56, 64, -3]],
  2: [[10, 12, 46, 60, -5], [44, 30, 46, 56, 4]],
  3: [[8, 8, 42, 52, -6], [48, 6, 42, 46, 5], [26, 44, 50, 48, -2]],
  4: [[6, 6, 42, 44, -6], [52, 4, 42, 42, 4], [8, 52, 40, 42, 3], [48, 50, 44, 44, -4]],
};
const stage = $('.atelier__stage');
const caption = $('.atelier__caption');
const mood = { materials: [], light: 'dourada' };
const pieces = new Map();

function layout(skip) {
  const slots = SLOTS[mood.materials.length] || [];
  mood.materials.forEach((id, i) => {
    if (id === skip) return;
    const [left, top, width, height, rotation] = slots[i];
    gsap.to(pieces.get(id), { left: left + '%', top: top + '%', width: width + '%', height: height + '%', rotation, duration: 1, ease: 'expo.out' });
  });
  stage.classList.toggle('has-pieces', mood.materials.length > 0);
  caption.textContent = mood.materials.length
    ? `${mood.materials.map((m) => MATERIALS[m]).join(' · ')}, ${LIGHTS[mood.light].toLowerCase()}`
    : '—';
}

$$('[data-group="material"] button').forEach((btn) => btn.addEventListener('click', () => {
  const id = btn.dataset.id;
  const on = btn.getAttribute('aria-pressed') !== 'true';
  if (on && mood.materials.length >= 4) {
    // drop the oldest to make room
    const oldest = mood.materials[0];
    $(`[data-group="material"] [data-id="${oldest}"]`).click();
  }
  btn.setAttribute('aria-pressed', String(on));
  if (on) {
    mood.materials.push(id);
    const el = document.createElement('div');
    el.className = `piece sw--${id}`;
    el.dataset.depth = (Math.random() * .6 + .4).toFixed(2);
    stage.appendChild(el);
    pieces.set(id, el);
    const [l, t, w, h, r] = SLOTS[mood.materials.length][mood.materials.length - 1];
    gsap.set(el, { left: l + '%', top: t + '%', width: w + '%', height: h + '%', rotation: r });
    gsap.from(el, { yPercent: 60, rotation: `+=${gsap.utils.random(-25, 25)}`, scale: .7, opacity: 0, duration: 1.1, ease: 'expo.out' });
  } else {
    mood.materials = mood.materials.filter((m) => m !== id);
    const el = pieces.get(id);
    pieces.delete(id);
    gsap.to(el, { yPercent: -40, opacity: 0, scale: .8, duration: .5, ease: 'power2.in', onComplete: () => el.remove() });
  }
  layout(on ? id : null);
}));
$$('[data-group="luz"] button').forEach((btn) => btn.addEventListener('click', () => {
  $$('[data-group="luz"] button').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
  mood.light = btn.dataset.id;
  stage.dataset.light = mood.light;
  layout();
}));
// pieces drift with the pointer at different depths
stage.addEventListener('pointermove', (e) => {
  const r = stage.getBoundingClientRect();
  const dx = (e.clientX - r.left) / r.width - .5, dy = (e.clientY - r.top) / r.height - .5;
  pieces.forEach((el) => gsap.to(el, { x: dx * 30 * el.dataset.depth, y: dy * 30 * el.dataset.depth, duration: .8, ease: 'power3' }));
});
stage.addEventListener('pointerleave', () => pieces.forEach((el) => gsap.to(el, { x: 0, y: 0, duration: 1, ease: 'expo.out' })));
// start with the studio's signature palette
['veludo', 'cobalto', 'cromado'].forEach((id) => $(`[data-group="material"] [data-id="${id}"]`).click());

// ---------- contact ----------
const igLink = `https://ig.me/m/${INSTAGRAM}`;
const waLink = (text = '') => WHATSAPP
  ? `https://wa.me/${WHATSAPP}${text ? '?text=' + encodeURIComponent(text) : ''}`
  : igLink;
$$('[data-wa]').forEach((a) => { a.href = waLink(); a.target = '_blank'; a.rel = 'noopener'; });

const form = $('.brief');
const status = $('.brief__status');
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const via = e.submitter?.dataset.via || 'wa';
  const d = Object.fromEntries(new FormData(form));
  const nome = form.elements.nome;
  nome.closest('.field').classList.toggle('is-invalid', !d.nome.trim());
  if (!d.nome.trim()) { status.textContent = 'Diga-nos o seu nome, por favor.'; nome.focus(); return; }

  const lines = [
    `Olá After Hours! Sou ${d.nome.trim()}.`,
    `Projeto: ${d.tipo}`,
    d.data && `Data: ${new Date(d.data + 'T12:00').toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' })}`,
    d.local && `Local: ${d.local}`,
    d.convidados && `Convidados: ${d.convidados}`,
    mood.materials.length && `Atmosfera: ${mood.materials.map((m) => MATERIALS[m]).join(', ')}. Luz: ${LIGHTS[mood.light]}`,
    d.ideia && `\n${d.ideia}`,
  ].filter(Boolean).join('\n');

  if (via === 'wa' && WHATSAPP) {
    open(waLink(lines), '_blank', 'noopener');
    status.textContent = 'A abrir o WhatsApp…';
    return;
  }
  // Instagram DMs can't be prefilled, so copy the brief for pasting.
  try { await navigator.clipboard.writeText(lines); status.textContent = 'Mensagem copiada. Cole-a na conversa do Instagram.'; }
  catch { status.textContent = 'A abrir o Instagram…'; }
  open(igLink, '_blank', 'noopener');
});

$('.year').textContent = new Date().getFullYear();
addEventListener('load', () => ScrollTrigger.refresh());
