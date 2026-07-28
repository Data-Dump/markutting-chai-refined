'use strict';

/* ══════════════════════════════════════
   MARKUTTING CHAI — Main JS
   Premium interactivity. No heavy libs.
   Performance: IntersectionObserver + rAF
   ══════════════════════════════════════ */

/* ── CURSOR ── */
(function () {
  if (window.matchMedia('(pointer: coarse)').matches) return;

  const dot  = document.getElementById('cursor');
  const ring = document.getElementById('follower');
  if (!dot || !ring) return;

  let mx = -300, my = -300;
  let rx = -300, ry = -300;
  let rafId;

  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    dot.style.left = mx + 'px';
    dot.style.top  = my + 'px';
  }, { passive: true });

  // Smooth follower with lerp
  function trackCursor() {
    rx += (mx - rx) * 0.09;
    ry += (my - ry) * 0.09;
    ring.style.left = Math.round(rx) + 'px';
    ring.style.top  = Math.round(ry) + 'px';
    rafId = requestAnimationFrame(trackCursor);
  }
  trackCursor();

  // Grow on interactive elements
  const hoverSel = 'a, button, .cs-card, .client-card, .follow-testi, .cta-pill';
  document.querySelectorAll(hoverSel).forEach(el => {
    el.addEventListener('mouseenter', () => dot.classList.add('grow'), { passive: true });
    el.addEventListener('mouseleave', () => dot.classList.remove('grow'), { passive: true });
  });

  // Hide when leaving window
  document.addEventListener('mouseleave', () => {
    dot.style.opacity = '0'; ring.style.opacity = '0';
  });
  document.addEventListener('mouseenter', () => {
    dot.style.opacity = '1'; ring.style.opacity = '1';
  });
})();


/* ── NAV: scroll state + burger ── */
(function () {
  const nav    = document.getElementById('nav');
  const burger = document.getElementById('navBurger');
  const links  = document.getElementById('navLinks');
  if (!nav) return;

  // Scroll-triggered frosted glass and logo progress
  const onScroll = () => {
    const scrollY = window.scrollY;
    nav.classList.toggle('scrolled', scrollY > 10);
    const progress = Math.min(scrollY / 160, 1);
    document.documentElement.style.setProperty('--logo-progress', progress);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Burger toggle
  burger?.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    burger.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    nav.classList.toggle('burger-open', open);
  });

  // Close on link click
  links?.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      links.classList.remove('open');
      burger?.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      nav.classList.remove('burger-open');
    });
  });

  // Active nav link highlighting via IntersectionObserver
  const sections = document.querySelectorAll('section[id], div[id="about"]');
  const navLinks = document.querySelectorAll('.nav-link');

  const navIO = new IntersectionObserver(entries => {
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      navLinks.forEach(l => {
        const isActive = l.getAttribute('href') === `#${target.id}`;
        l.classList.toggle('active', isActive);
      });
    });
  }, { threshold: 0.4, rootMargin: '-20% 0px -60% 0px' });

  sections.forEach(s => navIO.observe(s));
})();


/* ── SCROLL REVEAL ── */
(function () {
  const els = document.querySelectorAll('.reveal, .reveal-clip');
  if (!els.length) return;

  const io = new IntersectionObserver(entries => {
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      target.classList.add('in');
      io.unobserve(target);
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -48px 0px' });

  els.forEach(el => io.observe(el));
})();


/* ── PULLQUOTE SECTION: stacked text + photo entrance ── */
(function () {
  const pqLeft  = document.querySelector('.pq-left');
  const pqRight = document.querySelector('.pq-right');
  if (!pqLeft) return;

  const io = new IntersectionObserver(entries => {
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      // Trigger stacked text slide-in
      pqLeft.classList.add('in');
      if (pqRight) pqRight.classList.add('in');
      io.unobserve(target);
    });
  }, { threshold: 0.2 });

  io.observe(pqLeft);
})();


/* ── COUNTERS: smooth count-up ── */
(function () {
  const els = document.querySelectorAll('[data-count]');
  if (!els.length) return;

  const io = new IntersectionObserver(entries => {
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      const end = +target.dataset.count;
      const dur = 1600;
      const t0  = performance.now();
      function run(now) {
        const p = Math.min((now - t0) / dur, 1);
        // Ease out cubic
        const eased = 1 - Math.pow(1 - p, 3);
        target.textContent = Math.round(eased * end);
        if (p < 1) requestAnimationFrame(run);
        else target.textContent = end;
      }
      requestAnimationFrame(run);
      io.unobserve(target);
    });
  }, { threshold: 0.5 });

  els.forEach(el => io.observe(el));
})();


/* ── MANIFESTO PARALLAX ── */
(function () {
  const word = document.querySelector('.manifesto-watermark');
  if (!word) return;
  const section = word.closest('.manifesto');

  window.addEventListener('scroll', () => {
    const rect = section.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > window.innerHeight) return;
    const progress = -rect.top / (rect.height + window.innerHeight);
    // Gentle parallax: moves opposite to scroll
    word.style.transform = `translateY(${progress * -80}px)`;
  }, { passive: true });
})();


/* ── CARD STAGGER (reveal slide in) ── */
(function () {
  const cards = document.querySelectorAll('.cs-card, .client-card');
  if (!cards.length) return;

  const io = new IntersectionObserver(entries => {
    entries.forEach(({ target, isIntersecting }) => {
      if (isIntersecting) target.classList.add('in');
    });
  }, { threshold: 0.15 });

  cards.forEach(c => io.observe(c));
})();





/* ── HERO TICKER: pause on hover ── */
(function () {
  const ticker = document.querySelector('.hero-ticker');
  const track  = document.getElementById('tickerTrack');
  if (!ticker || !track) return;
  ticker.addEventListener('mouseenter', () => track.style.animationPlayState = 'paused');
  ticker.addEventListener('mouseleave', () => track.style.animationPlayState = 'running');
})();


/* ── FOOTER: appears with slide-up ── */
(function () {
  const footer = document.querySelector('.footer');
  if (!footer) return;

  footer.style.opacity = '0';
  footer.style.transform = 'translateY(24px)';
  footer.style.transition = 'opacity .8s cubic-bezier(0.16,1,0.3,1), transform .8s cubic-bezier(0.16,1,0.3,1)';

  const io = new IntersectionObserver(entries => {
    entries.forEach(({ isIntersecting }) => {
      if (!isIntersecting) return;
      footer.style.opacity = '1';
      footer.style.transform = '';
    });
  }, { threshold: 0.05 });

  io.observe(footer);
})();


/* ── TESTIMONIALS: subtle entrance stagger ── */
(function () {
  const testis = document.querySelectorAll('.follow-testi');
  if (!testis.length) return;
  // Already handled by .reveal class, but add a tab-index for a11y
  testis.forEach(t => { t.setAttribute('tabindex', '0'); });
})();


/* ── HERO: subtle background noise texture animation ── */
(function () {
  // Add a floating particle/grain effect on the hero
  const hero = document.querySelector('.hero');
  if (!hero) return;

  // We use CSS animation via ::before already, so nothing extra needed
  // But we can animate the hero wordmark lines slightly on load
  const wordmark = document.getElementById('heroWordmark');
  if (!wordmark) return;
  wordmark.style.perspective = '600px';
})();
