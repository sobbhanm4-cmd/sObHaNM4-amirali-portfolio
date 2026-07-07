(() => {
  'use strict';

  const html = document.documentElement;
  const body = document.body;
  const preloader = document.querySelector('.preloader');
  const preloaderCount = document.querySelector('.preloader__count');
  const preloaderBar = document.querySelector('.preloader__track i');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  body.classList.add('is-loading');

  function runPreloader() {
    if (prefersReducedMotion) {
      preloaderBar.style.width = '100%';
      preloaderCount.textContent = '100';
      preloader.classList.add('is-hidden');
      body.classList.remove('is-loading');
      revealHero();
      return;
    }

    let progress = 0;
    const timer = window.setInterval(() => {
      progress += Math.ceil(Math.random() * 9);
      if (progress >= 100) progress = 100;
      preloaderBar.style.width = `${progress}%`;
      preloaderCount.textContent = String(progress).padStart(2, '0');
      if (progress === 100) {
        window.clearInterval(timer);
        window.setTimeout(() => {
          preloader.classList.add('is-hidden');
          body.classList.remove('is-loading');
          revealHero();
        }, 260);
      }
    }, 55);
  }

  function revealHero() {
    const lines = document.querySelectorAll('.hero-title .line > span');
    lines.forEach((line, index) => {
      line.animate(
        [{ transform: 'translateY(115%)' }, { transform: 'translateY(0)' }],
        { duration: 900, delay: index * 110, easing: 'cubic-bezier(.2,.75,.25,1)', fill: 'forwards' }
      );
    });
    document.querySelectorAll('.hero .reveal-up, .hero .reveal-scale').forEach((element, index) => {
      window.setTimeout(() => element.classList.add('is-visible'), 460 + index * 120);
    });
  }

  window.addEventListener('load', runPreloader);

  // Theme
  const themeToggle = document.querySelector('.theme-toggle');
  const savedTheme = localStorage.getItem('amirali-theme');
  if (savedTheme === 'light' || savedTheme === 'dark') html.dataset.theme = savedTheme;

  themeToggle.addEventListener('click', () => {
    const nextTheme = html.dataset.theme === 'dark' ? 'light' : 'dark';
    html.dataset.theme = nextTheme;
    localStorage.setItem('amirali-theme', nextTheme);
  });

  // Mobile menu
  const menuToggle = document.querySelector('.menu-toggle');
  const navLinks = document.querySelectorAll('.site-nav a');
  menuToggle.addEventListener('click', () => {
    const isOpen = body.classList.toggle('menu-open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
  });
  navLinks.forEach(link => link.addEventListener('click', () => {
    body.classList.remove('menu-open');
    menuToggle.setAttribute('aria-expanded', 'false');
  }));

  // Header, progress and active navigation
  const header = document.querySelector('.site-header');
  const progressBar = document.querySelector('.scroll-progress span');
  const sections = [...document.querySelectorAll('main section[id]')];
  const navMap = new Map([...document.querySelectorAll('.nav-link')].map(link => [link.getAttribute('href').slice(1), link]));

  function updateScrollUI() {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 20);
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.width = `${maxScroll > 0 ? (y / maxScroll) * 100 : 0}%`;

    let current = 'home';
    sections.forEach(section => {
      if (y >= section.offsetTop - window.innerHeight * 0.42) current = section.id;
    });
    if (current === 'skills') current = 'about';
    navMap.forEach((link, id) => link.classList.toggle('is-active', id === current));
  }
  updateScrollUI();
  window.addEventListener('scroll', updateScrollUI, { passive: true });

  // Reveal on scroll
  const revealElements = document.querySelectorAll('.reveal-up, .reveal-scale, .reveal-text');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.13, rootMargin: '0px 0px -5% 0px' });
  revealElements.forEach(element => {
    if (!element.closest('.hero')) observer.observe(element);
  });

  // Counters
  const counters = document.querySelectorAll('[data-count]');
  const counterObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const element = entry.target;
      const target = Number(element.dataset.count);
      const duration = 1200;
      const start = performance.now();
      function tick(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        element.textContent = Math.floor(target * eased);
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
      counterObserver.unobserve(element);
    });
  }, { threshold: .5 });
  counters.forEach(counter => counterObserver.observe(counter));

  // Custom cursor
  const cursorDot = document.querySelector('.cursor--dot');
  const cursorRing = document.querySelector('.cursor--ring');
  let pointerX = window.innerWidth / 2;
  let pointerY = window.innerHeight / 2;
  let ringX = pointerX;
  let ringY = pointerY;

  window.addEventListener('pointermove', event => {
    pointerX = event.clientX;
    pointerY = event.clientY;
    cursorDot.style.transform = `translate(${pointerX}px, ${pointerY}px) translate(-50%, -50%)`;
  });

  function animateCursor() {
    ringX += (pointerX - ringX) * .14;
    ringY += (pointerY - ringY) * .14;
    cursorRing.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  document.querySelectorAll('a, button, .tilt-card').forEach(element => {
    element.addEventListener('pointerenter', () => cursorRing.classList.add('is-hovering'));
    element.addEventListener('pointerleave', () => cursorRing.classList.remove('is-hovering'));
  });

  // Magnetic elements
  document.querySelectorAll('.magnetic').forEach(element => {
    element.addEventListener('pointermove', event => {
      if (window.matchMedia('(hover: none)').matches) return;
      const rect = element.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;
      element.style.transform = `translate(${x * .16}px, ${y * .16}px)`;
    });
    element.addEventListener('pointerleave', () => {
      element.style.transform = '';
    });
  });

  // Tilt cards
  document.querySelectorAll('.tilt-card').forEach(card => {
    card.addEventListener('pointermove', event => {
      if (window.matchMedia('(hover: none)').matches || prefersReducedMotion) return;
      const rect = card.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;
      const rotateY = (px - .5) * 8;
      const rotateX = (.5 - py) * 8;
      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });
    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  });

  // Feedback slider
  const slides = [...document.querySelectorAll('.feedback-slide')];
  const currentLabel = document.querySelector('.feedback-current');
  let activeSlide = 0;
  let autoSlideTimer;

  function showSlide(index) {
    activeSlide = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => slide.classList.toggle('is-active', slideIndex === activeSlide));
    currentLabel.textContent = String(activeSlide + 1).padStart(2, '0');
  }

  function restartAutoSlide() {
    window.clearInterval(autoSlideTimer);
    autoSlideTimer = window.setInterval(() => showSlide(activeSlide + 1), 6500);
  }

  document.querySelector('.feedback-next').addEventListener('click', () => {
    showSlide(activeSlide + 1);
    restartAutoSlide();
  });
  document.querySelector('.feedback-prev').addEventListener('click', () => {
    showSlide(activeSlide - 1);
    restartAutoSlide();
  });
  restartAutoSlide();

  // Toasts for case study placeholders
  const toast = document.querySelector('.toast');
  let toastTimer;
  document.querySelectorAll('[data-toast]').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      toast.textContent = link.dataset.toast;
      toast.classList.add('is-visible');
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2200);
    });
  });

  // Animated 3D point sphere rendered with Canvas 2D (no library)
  const canvas = document.getElementById('hero-canvas');
  const context = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let mouseX = 0;
  let mouseY = 0;
  const points = [];
  const pointCount = window.innerWidth < 700 ? 110 : 220;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < pointCount; i += 1) {
    const y = 1 - (i / (pointCount - 1)) * 2;
    const radiusAtY = Math.sqrt(1 - y * y);
    const theta = goldenAngle * i;
    points.push({
      x: Math.cos(theta) * radiusAtY,
      y,
      z: Math.sin(theta) * radiusAtY,
      size: .55 + Math.random() * 1.25
    });
  }

  function resizeCanvas() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();
  window.addEventListener('pointermove', event => {
    mouseX = (event.clientX / window.innerWidth - .5) * .65;
    mouseY = (event.clientY / window.innerHeight - .5) * .45;
  });

  function rotatePoint(point, angleY, angleX) {
    const cosY = Math.cos(angleY);
    const sinY = Math.sin(angleY);
    const x1 = point.x * cosY - point.z * sinY;
    const z1 = point.x * sinY + point.z * cosY;
    const cosX = Math.cos(angleX);
    const sinX = Math.sin(angleX);
    const y2 = point.y * cosX - z1 * sinX;
    const z2 = point.y * sinX + z1 * cosX;
    return { x: x1, y: y2, z: z2 };
  }

  let sphereTime = 0;
  function drawSphere() {
    context.clearRect(0, 0, width, height);
    sphereTime += prefersReducedMotion ? 0 : .0024;
    const size = Math.min(width, height) * (width < 800 ? .31 : .36);
    const centerX = width < 800 ? width * .52 : width * .78;
    const centerY = width < 800 ? height * .58 : height * .46;
    const transformed = points.map(point => rotatePoint(point, sphereTime + mouseX, mouseY));
    transformed.sort((a, b) => a.z - b.z);

    context.lineWidth = .7;
    transformed.forEach((point, index) => {
      const perspective = 1.45 / (1.9 - point.z * .35);
      const x = centerX + point.x * size * perspective;
      const y = centerY + point.y * size * perspective;
      const alpha = .08 + ((point.z + 1) / 2) * .55;
      const original = points[index % points.length];
      context.beginPath();
      context.fillStyle = html.dataset.theme === 'light'
        ? `rgba(7, 93, 61, ${alpha * .62})`
        : `rgba(141, 240, 184, ${alpha})`;
      context.arc(x, y, original.size * perspective, 0, Math.PI * 2);
      context.fill();
    });

    for (let i = 0; i < transformed.length; i += 10) {
      const a = transformed[i];
      const b = transformed[(i + 13) % transformed.length];
      if (!b || Math.abs(a.z - b.z) > .38) continue;
      const pa = 1.45 / (1.9 - a.z * .35);
      const pb = 1.45 / (1.9 - b.z * .35);
      context.beginPath();
      context.strokeStyle = html.dataset.theme === 'light' ? 'rgba(7,93,61,.10)' : 'rgba(141,240,184,.11)';
      context.moveTo(centerX + a.x * size * pa, centerY + a.y * size * pa);
      context.lineTo(centerX + b.x * size * pb, centerY + b.y * size * pb);
      context.stroke();
    }
    requestAnimationFrame(drawSphere);
  }
  drawSphere();

  document.getElementById('year').textContent = new Date().getFullYear();
})();
