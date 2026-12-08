import { initCover } from './cover.js';

// Fill in before launch: WhatsApp number in international format, digits only (e.g. 2588XXXXXXXX).
const WHATSAPP = '';
const INSTAGRAM = 'afterhoursdecor';

const { gsap, ScrollTrigger, Draggable } = window;
gsap.registerPlugin(ScrollTrigger, Draggable);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// ---------- scroll ----------
const lenis = new window.Lenis({ lerp: .1, smoothWheel: !reduce });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

$$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
  const id = a.getAttribute('href');
  if (id.length < 2 || a.hasAttribute('data-wa')) return;
  e.preventDefault();
  lenis.scrollTo(id === '#top' ? 0 : id, { duration: 1.4 });
}));

// ---------- cover ----------
const cover = await initCover($('.cover'));
cover.reveal(gsap);

// The cover swings open on its spine to show the first page.
if (!reduce) {
  gsap.timeline({
    scrollTrigger: { trigger: '.folio', start: 'top top', end: '+=110%', pin: true, scrub: .8 },
  })
    .to('.cover', { rotateY: -96, boxShadow: '40px 0 80px rgba(20,2,5,.35)', ease: 'power2.in' }, 0)
    .fromTo('.opening__inner', { opacity: .35, x: 30 }, { opacity: 1, x: 0, ease: 'power2.out' }, 0);
} else {
  // no swing: the cover and the opening page simply follow each other
  $('.folio').style.height = 'auto';
  $('.folio__stage').style.height = 'auto';
  $('.cover').style.position = 'relative';
  $('.cover').style.height = '100svh';
  $('.opening').style.position = 'relative';
}

// ---------- nav: light on the cover, paper on the pages, out of the way while reading ----------
const nav = $('.nav');
let lastY = 0;
lenis.on('scroll', ({ scroll }) => {
  const onCover = scroll < innerHeight * (reduce ? .9 : .8);
  nav.classList.toggle('is-paper', !onCover);
  nav.classList.toggle('is-hidden', !onCover && scroll > lastY + 2);
  if (Math.abs(scroll - lastY) > 2) lastY = scroll;
});

// ---------- plates: the photo settles in its frame ----------
if (!reduce) {
  $$('.plate__frame img').forEach((img) => gsap.fromTo(img, { scale: 1.12 }, {
    scale: 1, ease: 'none',
    scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'center center', scrub: true },
  }));
}

// ---------- samples ----------
const chosen = new Set();
const chosenLine = $('.samples__chosen');
const cardLine = $('.card__samples');
function renderChosen() {
  const list = [...chosen];
  const text = list.length ? `Escolhidas: ${list.join(', ')}.` : 'Nenhuma amostra escolhida.';
  chosenLine.textContent = text;
  chosenLine.classList.toggle('has', list.length > 0);
  cardLine.textContent = list.length ? `Amostras: ${list.join(', ')}.` : '';
}
function toggleSample(el) {
  const on = el.getAttribute('aria-pressed') !== 'true';
  el.setAttribute('aria-pressed', String(on));
  on ? chosen.add(el.dataset.id) : chosen.delete(el.dataset.id);
  renderChosen();
}

const table = $('.samples__table');
const desk = matchMedia('(min-width: 861px)');
let drags = [];
function setupSamples() {
  drags.forEach((d) => d.kill());
  drags = [];
  if (!desk.matches) return;
  let z = 10;
  drags = $$('.sample', table).map((el) => Draggable.create(el, {
    bounds: table, zIndexBoost: false,
    onPress() { el.style.zIndex = ++z; },
    onDragStart() { el.classList.add('is-dragging'); },
    onDragEnd() { el.classList.remove('is-dragging'); },
    onClick() { toggleSample(el); },
  })[0]);
}
// keyboard and touch (no drag on small screens) still toggle
$$('.sample', table).forEach((el) => {
  el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleSample(el); } });
  el.addEventListener('click', (e) => { if (!desk.matches && e.detail) toggleSample(el); });
});
setupSamples();
desk.addEventListener('change', setupSamples);

// ---------- enquiry ----------
const igLink = `https://ig.me/m/${INSTAGRAM}`;
const waLink = (text = '') => WHATSAPP ? `https://wa.me/${WHATSAPP}${text ? '?text=' + encodeURIComponent(text) : ''}` : igLink;
$$('[data-wa]').forEach((a) => { a.href = waLink(); a.target = '_blank'; a.rel = 'noopener'; });

const form = $('.card');
const status = $('.card__status');
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const via = e.submitter?.dataset.via || 'wa';
  const d = Object.fromEntries(new FormData(form));
  const name = d.nome.trim();
  form.elements.nome.closest('.line').classList.toggle('is-invalid', !name);
  if (!name) { status.textContent = 'Falta o seu nome.'; form.elements.nome.focus(); return; }

  const lines = [
    `Olá, sou ${name}.`,
    `${d.tipo}.`,
    d.data && `Data: ${new Date(d.data + 'T12:00').toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' })}`,
    d.local && `Local: ${d.local}`,
    d.convidados && `Pessoas: ${d.convidados}`,
    chosen.size && `Amostras: ${[...chosen].join(', ')}`,
    d.ideia && `\n${d.ideia}`,
  ].filter(Boolean).join('\n');

  if (via === 'wa' && WHATSAPP) {
    open(waLink(lines), '_blank', 'noopener');
    status.textContent = 'A abrir o WhatsApp.';
    return;
  }
  // Instagram DMs can't be prefilled, so the message goes to the clipboard.
  try { await navigator.clipboard.writeText(lines); status.textContent = 'O pedido foi copiado. Cole-o na conversa do Instagram.'; }
  catch { status.textContent = 'A abrir o Instagram.'; }
  open(igLink, '_blank', 'noopener');
});

// ---------- back cover video only plays when seen ----------
const video = $('.back__video');
new IntersectionObserver(([e]) => { e.isIntersecting && !reduce ? video.play().catch(() => {}) : video.pause(); }).observe(video);

$('.year').textContent = new Date().getFullYear();
addEventListener('load', () => ScrollTrigger.refresh());
