document.documentElement.classList.add('js');

// ---------- Theme toggle ----------
document.getElementById('theme-toggle').addEventListener('click', () => {
  const isDark = document.documentElement.classList.toggle('dark');
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
});

// ---------- Mobile menu ----------
const nav = document.getElementById('nav');
const menuBtn = document.getElementById('menu-btn');

function setMenu(open) {
  nav.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.innerHTML = open ? '<i class="fas fa-xmark"></i>' : '<i class="fas fa-bars"></i>';
}

menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('click', (e) => {
  if (nav.classList.contains('open') && !nav.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') setMenu(false);
});

// ---------- Header shadow + active nav link ----------
const header = document.getElementById('site-header');
window.addEventListener('scroll', () => header.classList.toggle('scrolled', window.scrollY > 10), { passive: true });

const navLinks = [...nav.querySelectorAll('a')];
const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id));
      }
    });
  },
  { rootMargin: '-45% 0px -50% 0px' }
);
document.querySelectorAll('main section[id]').forEach((s) => sectionObserver.observe(s));

// ---------- Reveal on scroll ----------
const revealObserver = new IntersectionObserver(
  (entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.08 }
);
document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

// ---------- Project filters ----------
const filters = document.querySelectorAll('.filter');
const cards = document.querySelectorAll('.project-grid .card');
filters.forEach((btn) =>
  btn.addEventListener('click', () => {
    const f = btn.dataset.filter;
    filters.forEach((b) => {
      b.classList.toggle('is-active', b === btn);
      b.setAttribute('aria-selected', String(b === btn));
    });
    cards.forEach((c) => c.classList.toggle('is-hidden', f !== 'all' && c.dataset.cat !== f));
  })
);

// ---------- Typing effect ----------
const WORDS = {
  en: ['web', 'Internet of Things', 'AI research', 'digital content'],
  id: ['web', 'Internet of Things', 'riset AI', 'konten digital'],
};
let lang = 'en';
const words = () => WORDS[lang];
const typedEl = document.getElementById('typed');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (typedEl && !reduceMotion) {
  let w = 0;
  let i = words()[0].length;
  let deleting = true;
  let pause = 2200;

  function tick() {
    const word = words()[w];
    i += deleting ? -1 : 1;
    typedEl.textContent = word.slice(0, i);

    let delay = deleting ? 45 : 85;
    if (!deleting && i === word.length) {
      deleting = true;
      delay = pause;
    } else if (deleting && i === 0) {
      deleting = false;
      w = (w + 1) % words().length;
      delay = 350;
    }
    setTimeout(tick, delay);
  }
  setTimeout(tick, pause);
}

// ---------- Footer year ----------
function setYear() {
  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
}
setYear();

// ---------- Language toggle (EN / ID) ----------
const META = {
  en: {
    title: document.title,
    desc: document.querySelector('meta[name="description"]').content,
  },
  id: {
    title: "Lu'luil Maknun (Decul) | Mahasiswa IT · Web, IoT & Konten Digital",
    desc: "Portofolio Lu'luil Maknun (Decul), mahasiswa Teknologi Informasi Telkom University. Pengembangan web (Laravel, Java/JSP), IoT, riset deep learning, dan konten digital.",
  },
};
const langBtn = document.getElementById('lang-toggle');
const i18nEls = document.querySelectorAll('[data-id]');
i18nEls.forEach((el) => (el.dataset.en = el.innerHTML));
document.querySelectorAll('[data-id-href]').forEach((el) => (el.dataset.enHref = el.getAttribute('href')));
langBtn.dataset.enAria = langBtn.getAttribute('aria-label');

function setLang(next) {
  lang = next;
  const isId = lang === 'id';
  document.documentElement.lang = lang;
  i18nEls.forEach((el) => (el.innerHTML = isId ? el.dataset.id : el.dataset.en));
  document.querySelectorAll('[data-id-href]').forEach((el) =>
    el.setAttribute('href', isId ? el.dataset.idHref : el.dataset.enHref)
  );
  document.title = META[lang].title;
  document.querySelector('meta[name="description"]').content = META[lang].desc;
  langBtn.textContent = isId ? 'EN' : 'ID';
  langBtn.setAttribute('aria-label', isId ? langBtn.dataset.idAria : langBtn.dataset.enAria);
  setYear();
  localStorage.setItem('lang', lang);
}

langBtn.addEventListener('click', () => setLang(lang === 'en' ? 'id' : 'en'));
const savedLang = localStorage.getItem('lang');
if (savedLang === 'id' || (!savedLang && (navigator.language || '').toLowerCase().startsWith('id'))) setLang('id');
