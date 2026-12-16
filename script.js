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

// ---------- Project "See more" ----------
document.querySelectorAll('.project-grid .card-points').forEach((list, n) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'more-toggle';
  list.id = list.id || `card-points-${n + 1}`;
  btn.setAttribute('aria-controls', list.id);

  const set = (open) => {
    list.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    btn.innerHTML = open ? 'See less <i class="fas fa-chevron-up"></i>' : 'See more <i class="fas fa-chevron-down"></i>';
  };
  btn.addEventListener('click', () => set(list.hidden));
  list.after(btn);
  list.closest('.card').classList.add('has-more');
  set(false);
});

// ---------- Back to top (floating) ----------
const toTop = document.querySelector('.to-top');
if (toTop) {
  const updateToTop = () => toTop.classList.toggle('is-shown', window.scrollY > 500);
  window.addEventListener('scroll', updateToTop, { passive: true });
  updateToTop();
}

// ---------- Typing effect ----------
const words = ['web', 'Internet of Things', 'AI research', 'digital content'];
const typedEl = document.getElementById('typed');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (typedEl && !reduceMotion) {
  let w = 0;
  let i = words[0].length;
  let deleting = true;
  let pause = 2200;

  function tick() {
    const word = words[w];
    i += deleting ? -1 : 1;
    typedEl.textContent = word.slice(0, i);

    let delay = deleting ? 45 : 85;
    if (!deleting && i === word.length) {
      deleting = true;
      delay = pause;
    } else if (deleting && i === 0) {
      deleting = false;
      w = (w + 1) % words.length;
      delay = 350;
    }
    setTimeout(tick, delay);
  }
  setTimeout(tick, pause);
}

// ---------- Spotify playlist (iframe loads only after a click) ----------
const music = document.getElementById('music');
const musicBtn = document.getElementById('music-btn');
const musicEmbed = document.getElementById('music-embed');
const spotifyMatch = music && (music.dataset.spotify || '').match(/open\.spotify\.com\/(track|album|playlist|episode|show)\/([A-Za-z0-9]+)/);

if (!spotifyMatch) {
  if (music) music.hidden = true;
} else {
  musicBtn.addEventListener('click', () => {
    const open = musicBtn.getAttribute('aria-expanded') !== 'true';
    if (open && !musicEmbed.firstChild) {
      const frame = document.createElement('iframe');
      frame.src = `https://open.spotify.com/embed/${spotifyMatch[1]}/${spotifyMatch[2]}?utm_source=generator`;
      frame.title = 'Spotify playlist';
      frame.height = 352;
      frame.loading = 'lazy';
      frame.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
      musicEmbed.appendChild(frame);
    }
    musicBtn.setAttribute('aria-expanded', String(open));
    music.classList.toggle('is-open', open);
    musicEmbed.hidden = !open;
    music.querySelector('.music-label').textContent = open ? 'Close' : 'Open';
  });
}

// ---------- Footer year ----------
document.getElementById('year').textContent = new Date().getFullYear();
