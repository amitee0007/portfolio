const navToggle = document.getElementById('nav-toggle');
const navMenu = document.getElementById('nav-menu');
const navbar = document.getElementById('navbar');

if (navToggle && navMenu) {
  navToggle.addEventListener('click', () => {
    const open = navMenu.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', open);
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });

  document.querySelectorAll('.nav-link').forEach((link) => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.setAttribute('aria-label', 'Open menu');
    });
  });
}

document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', function (e) {
    const href = this.getAttribute('href');
    if (!href || href === '#') return;
    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

function updateNavScroll() {
  if (navbar) {
    navbar.classList.toggle('is-scrolled', window.scrollY > 24);
  }
}
window.addEventListener('scroll', updateNavScroll, { passive: true });
updateNavScroll();

const observerOptions = {
  threshold: 0.12,
  rootMargin: '0px 0px -40px 0px',
};

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, observerOptions);

document.querySelectorAll('.reveal-section').forEach((el) => {
  revealObserver.observe(el);
});

function initHeroReveal() {
  document.querySelectorAll('.hero-content .reveal').forEach((el, i) => {
    setTimeout(() => el.classList.add('is-visible'), 80 + i * 70);
  });
}
// Use DOM ready, not `load` — `load` waits for all iframes (e.g. YouTube embeds) and
// blocks the hero from appearing for a long time on first visit.
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initHeroReveal);
} else {
  initHeroReveal();
}

const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link');

function highlightNav() {
  let current = '';
  const y = window.scrollY + 120;
  sections.forEach((section) => {
    const top = section.offsetTop;
    const h = section.offsetHeight;
    if (y >= top && y < top + h) {
      current = section.getAttribute('id') || '';
    }
  });
  navLinks.forEach((link) => {
    const href = link.getAttribute('href');
    link.classList.toggle('active', href === `#${current}`);
  });
}

window.addEventListener('scroll', highlightNav, { passive: true });
highlightNav();

const navActiveStyle = document.createElement('style');
navActiveStyle.textContent = `
  .nav-link.active { color: var(--accent); }
`;
document.head.appendChild(navActiveStyle);

const tiltOk = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (tiltOk) {
  document.querySelectorAll('.tilt-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      const max = 5;
      card.style.setProperty('--tilt-y', `${px * -max}deg`);
      card.style.setProperty('--tilt-x', `${py * max}deg`);
    });
    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--tilt-x', '0deg');
      card.style.setProperty('--tilt-y', '0deg');
    });
  });
}

console.log('%cAmit Tripathi — Portfolio', 'font-size:16px;font-weight:700;color:#38bdf8;');
