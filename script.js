// script.js
// Vanilla JS for:
// - mobile nav toggle
// - service filtering
// - skill progress bar animation (IntersectionObserver)
// - basic contact form client-side validation and feedback
// - footer year injection
// Script is deferred in HTML for performance.

const qs = (s, ctx=document) => ctx.querySelector(s);
const qsa = (s, ctx=document) => Array.from(ctx.querySelectorAll(s));

document.addEventListener('DOMContentLoaded', () => {
  // Insert current year
  const yearEl = qs('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* Mobile nav toggle */
  const navToggle = qs('.nav-toggle');
  const nav = qs('#primary-nav');
  const siteNav = qs('.nav');
  if (navToggle && siteNav) {
    navToggle.addEventListener('click', () => {
      const open = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!open));
      siteNav.setAttribute('aria-open', String(!open));
    });
  }

  /* Service / project filtering (works for elements with data-filter and data-category) */
  const filterBtns = qsa('.filter-btn');
  const serviceCards = qsa('.service-card');
  const projectCards = qsa('.project-card');

  function setActive(btn) {
    filterBtns.forEach(b => {
      b.classList.toggle('active', b === btn);
      b.setAttribute('aria-pressed', String(b === btn));
    });
  }
  function applyFilter(category) {
    // filter services
    serviceCards.forEach(card => {
      const cat = card.dataset.category || '';
      if (category === 'all' || cat === category) card.classList.remove('hidden');
      else card.classList.add('hidden');
    });
    // you can extend to filter projects similarly if desired
  }

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.filter || 'all';
      setActive(btn);
      applyFilter(cat);
    });
  });

  /* Progress bars: animate when visible */
  const bars = qsa('.progress-bar');
  if ('IntersectionObserver' in window && bars.length) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const level = parseInt(el.dataset.level, 10) || 0;
          el.style.width = level + '%';
          obs.unobserve(el);
        }
      });
    }, { threshold: 0.25 });
    bars.forEach(b => io.observe(b));
  } else {
    // fallback
    bars.forEach(b => b.style.width = (b.dataset.level || 0) + '%');
  }

  /* Contact form handling (client-side only) */
  const contactForm = qs('#contactForm');
  const feedback = qs('#formFeedback');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      feedback.textContent = '';
      if (!contactForm.checkValidity()) {
        const invalid = contactForm.querySelector(':invalid');
        if (invalid) invalid.focus();
        feedback.textContent = 'Please complete the form correctly.';
        feedback.style.color = 'salmon';
        return;
      }

      // Build payload (for production, POST to your backend)
      const data = new FormData(contactForm);
      const payload = Object.fromEntries(data.entries());
      console.log('Contact payload (demo):', payload);

      // UX success message (demo)
      feedback.style.color = '';
      feedback.textContent = "Thanks — your message looks great! (Demo form — replace with a backend to send.)";
      contactForm.reset();
    });
  }

  /* Accessibility: allow Enter to 'open' service cards (if you add links later) */
  serviceCards.concat(projectCards).forEach(card => {
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const link = card.querySelector('a');
        if (link) link.click();
        else {
          card.animate([{ transform: 'scale(1)' }, { transform: 'scale(0.99)' }, { transform: 'scale(1)' }], { duration: 260 });
        }
      }
    });
  });

  // Small performance note: images use loading="lazy" in HTML for thumbnails.
});

