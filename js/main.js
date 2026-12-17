/**
 * MONKEY D. LUFFY - FAN PORTFOLIO
 * Interactions: nav, scroll reveal, particles, timeline drag, back-to-top
 */
(() => {
  'use strict';

  // ---------- DOM ----------
  const header = document.getElementById('site-header');
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = Array.from(document.querySelectorAll('.nav__link'));
  const backToTop = document.getElementById('back-to-top');
  const particlesContainer = document.getElementById('hero-particles');
  const timeline = document.getElementById('adventure-timeline');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Header scroll state ----------
  function handleHeaderScroll() {
    if (!header) return;
    const scrolled = window.scrollY > 20;
    header.classList.toggle('scrolled', scrolled);
  }

  // ---------- Mobile navigation ----------
  function openNav() {
    navMenu.classList.add('open');
    navToggle.classList.add('active');
    navToggle.setAttribute('aria-expanded', 'true');
    navToggle.setAttribute('aria-label', 'Close menu');
    document.body.classList.add('nav-open');
  }

  function closeNav() {
    navMenu.classList.remove('open');
    navToggle.classList.remove('active');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open menu');
    document.body.classList.remove('nav-open');
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.contains('open');
      if (isOpen) closeNav();
      else openNav();
    });

    // Close when clicking a nav link
    navMenu.querySelectorAll('a[href^="#"]').forEach(link => {
      link.addEventListener('click', () => {
        closeNav();
      });
    });

    // Close when clicking outside
    document.addEventListener('click', (e) => {
      const isOpen = navMenu.classList.contains('open');
      if (!isOpen) return;
      if (header && !header.contains(e.target)) {
        closeNav();
      }
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navMenu.classList.contains('open')) {
        closeNav();
        navToggle.focus();
      }
    });

    // Reset on resize to desktop
    let resizeTimer;
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (window.innerWidth > 980) {
          closeNav();
        }
      }, 100);
    });
  }

  // ---------- Smooth scroll with header offset ----------
  function getHeaderOffset() {
    return header ? header.offsetHeight + 20 : 80;
  }

  function smoothScrollTo(targetSelector) {
    const target = document.querySelector(targetSelector);
    if (!target) return;
    const top = target.getBoundingClientRect().top + window.scrollY - getHeaderOffset();
    window.scrollTo({
      top: Math.max(top, 0),
      behavior: prefersReducedMotion ? 'auto' : 'smooth'
    });
  }

  // Handle in-page anchor clicks (consistent offset)
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const href = link.getAttribute('href');
    if (!href || href === '#') return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    smoothScrollTo(href);
    // Update hash without jump
    history.pushState(null, '', href);
  });

  // ---------- Active nav link on scroll ----------
  const sections = Array.from(document.querySelectorAll('section[id]'));

  function updateActiveLink() {
    const offset = getHeaderOffset() + 120;
    let currentId = '';

    sections.forEach(section => {
      const top = section.offsetTop - offset;
      const bottom = top + section.offsetHeight;
      if (window.scrollY >= top && window.scrollY < bottom) {
        currentId = section.getAttribute('id');
      }
    });

    // If near bottom of page, activate last section (gallery/footer area)
    if ((window.innerHeight + window.scrollY) >= (document.body.offsetHeight - 60)) {
      const last = sections[sections.length - 1];
      if (last) currentId = last.getAttribute('id');
    }

    navLinks.forEach(link => {
      const href = link.getAttribute('href');
      const isActive = href === `#${currentId}`;
      link.classList.toggle('active', isActive);
    });
  }

  // ---------- Back to top ----------
  function handleBackToTop() {
    if (!backToTop) return;
    const show = window.scrollY > 600;
    backToTop.classList.toggle('visible', show);
  }

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    });
  }

  // ---------- Reveal on scroll ----------
  const revealElements = Array.from(document.querySelectorAll('.reveal'));

  function revealAll() {
    revealElements.forEach(el => el.classList.add('is-visible'));
  }

  function initReveal() {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealAll();
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px'
    });

    revealElements.forEach(el => observer.observe(el));
  }

  // ---------- Hero particles ----------
  function createParticles() {
    if (!particlesContainer || prefersReducedMotion) return;
    const count = window.innerWidth < 768 ? 14 : 26;
    particlesContainer.innerHTML = '';

    for (let i = 0; i < count; i++) {
      const p = document.createElement('span');
      p.className = 'particle';
      const size = 2 + Math.random() * 3;
      const left = Math.random() * 100;
      const top = 20 + Math.random() * 75;
      const duration = 6 + Math.random() * 8;
      const delay = Math.random() * 8;
      const drift = (Math.random() - 0.5) * 60;

      p.style.width = size + 'px';
      p.style.height = size + 'px';
      p.style.left = left + '%';
      p.style.top = top + '%';
      p.style.animationDuration = duration + 's';
      p.style.animationDelay = delay + 's';
      p.style.setProperty('--drift', drift + 'px');
      particlesContainer.appendChild(p);
    }
  }

  // ---------- Timeline drag to scroll ----------
  function initTimelineDrag() {
    if (!timeline) return;

    let isDown = false;
    let startX = 0;
    let scrollLeft = 0;
    let moved = false;

    timeline.addEventListener('pointerdown', (e) => {
      // Only primary button for mouse
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      isDown = true;
      moved = false;
      timeline.classList.add('is-dragging');
      startX = e.clientX;
      scrollLeft = timeline.scrollLeft;
      timeline.setPointerCapture(e.pointerId);
    });

    timeline.addEventListener('pointermove', (e) => {
      if (!isDown) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 6) moved = true;
      timeline.scrollLeft = scrollLeft - dx;
    });

    function endDrag(e) {
      if (!isDown) return;
      isDown = false;
      timeline.classList.remove('is-dragging');
      if (e && e.pointerId !== undefined) {
        try { timeline.releasePointerCapture(e.pointerId); } catch (_) { /* noop */ }
      }
    }

    timeline.addEventListener('pointerup', endDrag);
    timeline.addEventListener('pointerleave', endDrag);
    timeline.addEventListener('pointercancel', endDrag);

    // Prevent click-through when dragging
    timeline.addEventListener('click', (e) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);
  }

  // ---------- Wanted poster subtle parallax tilt ----------
  function initPosterTilt() {
    const poster = document.getElementById('wanted-poster');
    if (!poster || prefersReducedMotion) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;

    const maxTilt = 7;

    function onMove(e) {
      const rect = poster.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      const rotateY = (x - 0.5) * maxTilt * 2;
      const rotateX = (0.5 - y) * maxTilt * 2;
      poster.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
    }

    function onLeave() {
      poster.style.transform = '';
    }

    poster.addEventListener('mousemove', onMove);
    poster.addEventListener('mouseleave', onLeave);
  }

  // ---------- Scroll handler (throttled via rAF) ----------
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      handleHeaderScroll();
      handleBackToTop();
      updateActiveLink();
      ticking = false;
    });
  }

  // ---------- Init ----------
  function init() {
    handleHeaderScroll();
    handleBackToTop();
    createParticles();
    initReveal();
    initTimelineDrag();
    initPosterTilt();
    updateActiveLink();

    window.addEventListener('scroll', onScroll, { passive: true });

    // Handle initial hash
    if (window.location.hash) {
      const target = document.querySelector(window.location.hash);
      if (target) {
        setTimeout(() => smoothScrollTo(window.location.hash), 60);
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
