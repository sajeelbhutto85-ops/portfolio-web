

(function () {
  'use strict';


  const navbar    = document.getElementById('navbar');
  const navToggle = document.getElementById('navToggle');
  const navLinks  = document.getElementById('navLinks');
  const allLinks  = document.querySelectorAll('.nav-link');
  const contactForm  = document.getElementById('contactForm');
  const formSuccess  = document.getElementById('formSuccess');

 
  window.addEventListener('scroll', () => {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
    highlightActiveSection();
  }, { passive: true });

 
  navToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    navToggle.classList.toggle('open', isOpen);
    navToggle.setAttribute('aria-expanded', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  allLinks.forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      navToggle.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });


  document.addEventListener('click', (e) => {
    if (
      navLinks.classList.contains('open') &&
      !navLinks.contains(e.target) &&
      !navToggle.contains(e.target)
    ) {
      navLinks.classList.remove('open');
      navToggle.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
  });


  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (!target) return;
      e.preventDefault();

      const navHeight = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 68;
      const top = target.getBoundingClientRect().top + window.scrollY - navHeight;

      window.scrollTo({ top, behavior: 'smooth' });
    });
  });


  const sections = document.querySelectorAll('section[id]');

  function highlightActiveSection () {
    const scrollY = window.scrollY + 100;

    sections.forEach(section => {
      const sectionTop    = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      const id            = section.getAttribute('id');
      const link          = document.querySelector(`.nav-link[href="#${id}"]`);

      if (!link) return;

      if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
        allLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
      }
    });
  }

  highlightActiveSection(); // run on load

 
  const fadeTargets = [
    '.section-label',
    '.section-title',
    '.hero-eyebrow',
    '.hero-name',
    '.hero-tagline',
    '.hero-cta',
    '.hero-photo-wrap',
    '.about-headline',
    '.about-content',
    '.project-card',
    '.contact-left',
    '.contact-right',
  ];

  fadeTargets.forEach(sel => {
    document.querySelectorAll(sel).forEach(el => {
      el.classList.add('fade-in');
    });
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
  );

  document.querySelectorAll('.fade-in').forEach((el, i) => {
    el.style.transitionDelay = `${(i % 4) * 80}ms`;
    observer.observe(el);
  });

  
  if (contactForm) {
    contactForm.addEventListener('submit', async function (e) {
      e.preventDefault();

      const name    = contactForm.querySelector('#name').value.trim();
      const email   = contactForm.querySelector('#email').value.trim();
      const message = contactForm.querySelector('#message').value.trim();

      // Your existing validation stays the same
      if (!name || !email || !message) {
        shakeForm();
        return;
      }

      if (!isValidEmail(email)) {
        shakeInput(contactForm.querySelector('#email'));
        return;
      }

      const btn = contactForm.querySelector('button[type="submit"]');
      btn.textContent = 'Sending…';
      btn.disabled = true;

      // CHANGED: replaced setTimeout mock with real fetch to Formspree
      try {
        const res = await fetch('https://formspree.io/f/xkovlzqb', {  // ← replace with your Formspree URL
          method: 'POST',
          body: new FormData(contactForm),
          headers: { 'Accept': 'application/json' }
        });

        if (res.ok) {
          btn.textContent = 'Send Message';
          btn.disabled = false;
          contactForm.reset();
          formSuccess.classList.add('show');
          setTimeout(() => formSuccess.classList.remove('show'), 5000);
        } else {
          btn.textContent = 'Failed — Try Again';
          btn.disabled = false;
          shakeForm();
        }
      } catch (err) {
        btn.textContent = 'Failed — Try Again';
        btn.disabled = false;
        shakeForm();
      }
    });
  }

  function isValidEmail (email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function shakeForm () {
    contactForm.style.animation = 'shake 0.4s ease';
    setTimeout(() => { contactForm.style.animation = ''; }, 400);
  }

  function shakeInput (input) {
    input.style.borderColor = '#e05555';
    input.style.animation = 'shake 0.4s ease';
    setTimeout(() => {
      input.style.animation = '';
      input.style.borderColor = '';
    }, 400);
  }

  const shakeStyle = document.createElement('style');
  shakeStyle.textContent = `
    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      20%       { transform: translateX(-6px); }
      40%       { transform: translateX(6px); }
      60%       { transform: translateX(-4px); }
      80%       { transform: translateX(4px); }
    }
  `;
  document.head.appendChild(shakeStyle);

  if (window.matchMedia('(pointer: fine)').matches) {
    const glow = document.createElement('div');
    Object.assign(glow.style, {
      position: 'fixed',
      top: '0', left: '0',
      width: '300px', height: '300px',
      borderRadius: '50%',
      background: 'radial-gradient(circle, rgba(201,169,110,0.04) 0%, transparent 70%)',
      pointerEvents: 'none',
      zIndex: '9998',
      transform: 'translate(-50%, -50%)',
      transition: 'transform 0.05s linear',
    });
    document.body.appendChild(glow);

    window.addEventListener('mousemove', (e) => {
      glow.style.left = e.clientX + 'px';
      glow.style.top  = e.clientY + 'px';
    }, { passive: true });
  }

})();
