/* ==========================================================================
   JENEVY — Main JavaScript
   Hero Carousel, GSAP Scroll Animations, Particle System, 3-Tap Reveal
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);
  initLoadingScreen();
  initNavbar();
  initMobileMenu();
  initHero();
  initScrollAnimations();
  initParticles();
  initContactReveal();
  initQuickView();
  initSmoothScroll();
});

function initLoadingScreen() {
  const loader = document.getElementById('loading-screen');
  if (!loader) return;
  const hideLoader = () => {
    gsap.to(loader, {
      opacity: 0, duration: 0.8, ease: 'power2.inOut',
      onComplete: () => { loader.classList.add('hidden'); setTimeout(() => loader.remove(), 100); }
    });
  };
  window.addEventListener('load', hideLoader);
  setTimeout(hideLoader, 3000);
}

function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let particles = [];
  const particleCount = window.innerWidth < 768 ? 30 : 60;

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.size = Math.random() * 1.5 + 0.5;
      this.speedX = (Math.random() - 0.5) * 0.3;
      this.speedY = (Math.random() - 0.5) * 0.3;
      this.opacity = Math.random() * 0.4 + 0.1;
    }
    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) this.reset();
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(201, 169, 110, ${this.opacity})`;
      ctx.fill();
    }
  }

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    particles = [];
    for (let i = 0; i < particleCount; i++) particles.push(new Particle());
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(animate);
  }

  window.addEventListener('resize', resize);
  resize();
  animate();
}

function initNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;
  ScrollTrigger.create({
    start: 'top -50',
    onUpdate: (self) => {
      if (self.direction === 1) navbar.classList.add('scrolled');
      else if (self.scroll() < 50) navbar.classList.remove('scrolled');
    }
  });
}

function initMobileMenu() {
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobile-menu');
  const overlay = document.getElementById('mobile-menu-overlay');
  const links = mobileMenu ? mobileMenu.querySelectorAll('a') : [];
  if (!hamburger || !mobileMenu || !overlay) return;

  const tl = gsap.timeline({ paused: true });
  tl.to(overlay, { autoAlpha: 1, duration: 0.3 })
    .to(mobileMenu, { right: 0, duration: 0.5, ease: 'power3.out' }, '-=0.2')
    .from(links, { x: 50, opacity: 0, stagger: 0.1, duration: 0.4 }, '-=0.3');

  const toggle = () => {
    if (mobileMenu.classList.contains('open')) {
      tl.reverse();
      mobileMenu.classList.remove('open');
      hamburger.classList.remove('active');
      document.body.style.overflow = '';
    } else {
      tl.play();
      mobileMenu.classList.add('open');
      hamburger.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  };

  hamburger.addEventListener('click', toggle);
  overlay.addEventListener('click', toggle);
  links.forEach(link => link.addEventListener('click', toggle));
}

function initHero() {
  const slides = document.querySelectorAll('.hero-slide');
  const dots = document.querySelectorAll('.hero-dot');
  if (slides.length === 0) return;

  let current = 0;
  const duration = 6000;

  const tl = gsap.timeline({ delay: 0.5 });
  tl.from('.hero-overlay-box', { y: 60, opacity: 0, duration: 1.5, ease: 'power4.out' })
    .from('.hero-label', { opacity: 0, y: 10, duration: 0.8 }, '-=1')
    .from('.hero-title', { opacity: 0, y: 20, duration: 1, ease: 'power3.out' }, '-=0.7')
    .from('.hero-subtitle', { opacity: 0, duration: 1 }, '-=0.7')
    .from('.hero-buttons .btn', { opacity: 0, y: 20, stagger: 0.2, duration: 0.6 }, '-=0.6');

  const showSlide = (index) => {
    slides[current].classList.remove('active');
    if (dots[current]) dots[current].classList.remove('active');
    current = (index + slides.length) % slides.length;
    slides[current].classList.add('active');
    if (dots[current]) dots[current].classList.add('active');
  };

  let timer = setInterval(() => showSlide(current + 1), duration);
  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      clearInterval(timer);
      showSlide(i);
      timer = setInterval(() => showSlide(current + 1), duration);
    });
  });
}

function initScrollAnimations() {
  document.querySelectorAll('.reveal').forEach((el) => {
    if (el.closest('.products-grid') || el.closest('.categories-grid')) return;
    gsap.from(el, {
      scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: 'play none none none' },
      y: 40, opacity: 0, duration: 1.2, ease: 'power2.out'
    });
  });

  ['.categories-grid', '.products-grid'].forEach(selector => {
    const grid = document.querySelector(selector);
    if (!grid) return;
    gsap.from(grid.children, {
      scrollTrigger: { trigger: grid, start: 'top 80%' },
      y: 60, opacity: 0, stagger: 0.15, duration: 1, ease: 'power3.out'
    });
  });

  document.querySelectorAll('.category-card img, .product-image-wrapper img').forEach(img => {
    gsap.to(img, {
      scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom top', scrub: true },
      scale: 1.15, ease: 'none'
    });
  });
}

function initContactReveal() {
  const s1 = document.getElementById('contact-step-1');
  const s2 = document.getElementById('contact-step-2');
  const s3 = document.getElementById('contact-step-3');
  const num = document.getElementById('revealed-number');
  const link = document.getElementById('whatsapp-final-link');
  if (!s1 || !s2 || !s3) return;

  const phone = ['+234', '803', '335', '716', '43'].join(' ');
  const waUrl = 'https://wa.me/2348033571643?text=Hi%20JENEVY!%20I%27m%20interested%20in%20your%20products.';

  const transition = (from, to) => {
    gsap.to(from, { opacity: 0, y: -10, duration: 0.3, onComplete: () => {
      from.classList.add('contact-step-hidden');
      to.classList.remove('contact-step-hidden');
      gsap.fromTo(to, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4 });
    }});
  };

  s1.addEventListener('click', () => transition(s1, s2));
  s2.querySelector('button').addEventListener('click', () => {
    num.textContent = phone;
    link.href = waUrl;
    transition(s2, s3);
  });
}

function initQuickView() {
  const modal = document.getElementById('quick-view-modal');
  if (!modal) return;
  const img = modal.querySelector('.modal-image img');
  const title = modal.querySelector('.modal-details h3');
  const cat = modal.querySelector('.modal-category');
  const close = modal.querySelector('.modal-close');

  document.querySelectorAll('[data-quickview]').forEach(btn => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.product-card');
      img.src = card.querySelector('.product-image-wrapper img').src;
      title.textContent = card.querySelector('.product-info h3').textContent;
      cat.textContent = card.querySelector('.product-info span').textContent;
      modal.classList.add('open');
      gsap.fromTo(modal.querySelector('.modal-content'),
        { scale: 0.85, opacity: 0, y: 20 },
        { scale: 1, opacity: 1, y: 0, duration: 0.5, ease: 'back.out(1.2)' }
      );
      document.body.style.overflow = 'hidden';
    });
  });

  const closeM = () => {
    gsap.to(modal.querySelector('.modal-content'), {
      scale: 0.9, opacity: 0, y: 10, duration: 0.3,
      onComplete: () => { modal.classList.remove('open'); document.body.style.overflow = ''; }
    });
  };
  close.addEventListener('click', closeM);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeM(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && modal.classList.contains('open')) closeM(); });
}

function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const navH = document.getElementById('navbar')?.offsetHeight || 72;
      gsap.to(window, {
        duration: 1.2,
        scrollTo: { y: target.offsetTop - navH, autoKill: true },
        ease: 'power3.inOut'
      });
    });
  });
}
