// script.js — Interactivity for Kudan site
// Features:
// - Responsive menu toggle with ARIA support
// - Smooth scrolling to anchors (accessible focus handling)
// - Highlight active navigation link on scroll (IntersectionObserver)
// - Video behavior: hover play on pointer-enabled devices, click toggle on touch
// - Contact form validation + simulated submit with accessible status messages
// - Footer year auto-fill

(function () {
  'use strict';

  // Simple helpers
  const qs = (s, root = document) => root.querySelector(s);
  const qsa = (s, root = document) => Array.from(root.querySelectorAll(s));

  document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const menuToggle = qs('#menuToggle');
    const mainNav = qs('#mainNav');
    const navLinks = qsa('.nav-link');
    const sections = qsa('main section[id]');
  // Prefer the embedded page video; fall back to any element with class .ad-video
  const adVideo = qs('#pageVideo') || qs('.ad-video');
    const contactForm = qs('#contactForm');
    const formMsg = qs('#formMsg');
    const yearSpan = qs('#year');

    // 1) Footer year
    if (yearSpan) yearSpan.textContent = new Date().getFullYear();

    // 2) Menu toggle (mobile)
    if (menuToggle && mainNav) {
      // Initialize aria
      menuToggle.setAttribute('aria-expanded', 'false');

      const closeMenu = () => {
        menuToggle.classList.remove('open');
        mainNav.classList.remove('is-open');
        menuToggle.setAttribute('aria-expanded', 'false');
      };

      const openMenu = () => {
        menuToggle.classList.add('open');
        mainNav.classList.add('is-open');
        menuToggle.setAttribute('aria-expanded', 'true');
      };

      menuToggle.addEventListener('click', () => {
        const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
        if (expanded) closeMenu(); else openMenu();
      });

      // keyboard support
      menuToggle.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          menuToggle.click();
        }
      });

      // Close menu on Escape
      document.addEventListener('keydown', (ev) => {
        if (ev.key === 'Escape') closeMenu();
      });

      // Close menu when a nav link is clicked
      navLinks.forEach((a) => a.addEventListener('click', () => closeMenu()));

      // Click outside to close (mobile)
      document.addEventListener('click', (ev) => {
        if (!mainNav.contains(ev.target) && !menuToggle.contains(ev.target)) {
          closeMenu();
        }
      });
    }

    // 3) Smooth scroll with focus management
    navLinks.forEach((link) => {
      link.addEventListener('click', (ev) => {
        // Only handle same-page anchors
        const href = link.getAttribute('href');
        if (!href || !href.startsWith('#')) return;
        const target = qs(href);
        if (!target) return;
        ev.preventDefault();
        // Use smooth scroll
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        // Move focus after scrolling (delay) for accessibility
        setTimeout(() => {
          // Ensure element is focusable
          if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
          target.focus({ preventScroll: true });
        }, 500);
        // Update URL hash without jumping
        history.replaceState(null, '', href);
      });
    });

    // 4) Highlight active nav link using IntersectionObserver
    if (sections.length && navLinks.length) {
      const idToLink = {};
      navLinks.forEach((a) => {
        const href = a.getAttribute('href');
        if (href && href.startsWith('#')) idToLink[href.slice(1)] = a;
      });

      const observerOpts = { root: null, rootMargin: '0px 0px -40% 0px', threshold: 0 };
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          const id = entry.target.id;
          const link = idToLink[id];
          if (!link) return;
          if (entry.isIntersecting) {
            navLinks.forEach((l) => l.classList.remove('active'));
            link.classList.add('active');
            // ARIA current
            navLinks.forEach((l) => l.removeAttribute('aria-current'));
            link.setAttribute('aria-current', 'true');
          }
        });
      }, observerOpts);

      sections.forEach((s) => io.observe(s));
    }

    // 5) Video behaviour
    if (adVideo) {
      // If device supports hover, play on hover for nicer experience
      const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

      if (canHover) {
        adVideo.addEventListener('mouseenter', () => {
          // Try to play; ignore play promise rejections
          adVideo.muted = true; // mute to allow autoplay policies if any
          const p = adVideo.play();
          if (p && p.catch) p.catch(() => {});
        });
        adVideo.addEventListener('mouseleave', () => {
          adVideo.pause();
          adVideo.currentTime = 0;
        });
      } else {
        // On touch devices, toggle play/pause on tap
        adVideo.addEventListener('click', () => {
          if (adVideo.paused) {
            adVideo.play().catch(() => {});
          } else {
            adVideo.pause();
          }
        });
      }
      // Small UX niceties: pause when the page is hidden and focus on load for keyboard control
      window.addEventListener('pagehide', () => { try { adVideo.pause(); } catch (e) {} });
      window.addEventListener('load', () => { try { if (!adVideo.hasAttribute('tabindex')) adVideo.setAttribute('tabindex', '-1'); adVideo.focus(); } catch (e) {} });
    }

    // 6) Contact form validation + simulated submit
    if (contactForm && formMsg) {
      const submitBtn = contactForm.querySelector('button[type="submit"]');

      const showMessage = (text, type = 'info') => {
        formMsg.textContent = text;
        formMsg.className = 'form-msg ' + (type === 'error' ? 'error' : 'success');
      };

      const validateEmail = (email) => {
        // Simple but practical email regex
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      };

      contactForm.addEventListener('submit', (ev) => {
        ev.preventDefault();
        const fd = new FormData(contactForm);
        const name = (fd.get('name') || '').toString().trim();
        const email = (fd.get('email') || '').toString().trim();
        const message = (fd.get('message') || '').toString().trim();

        if (!name || name.length < 2) { showMessage('Masukkan nama lengkap (min 2 karakter).', 'error'); return; }
        if (!validateEmail(email)) { showMessage('Masukkan alamat email yang valid.', 'error'); return; }
        if (!message || message.length < 8) { showMessage('Pesan terlalu singkat (min 8 karakter).', 'error'); return; }

        // Simulate sending
        if (submitBtn) submitBtn.disabled = true;
        showMessage('Mengirim pesan...', 'info');

        // Simulated network latency
        setTimeout(() => {
          // On success
          showMessage('Pesan terkirim! Kami akan menghubungi Anda segera.', 'success');
          contactForm.reset();
          if (submitBtn) submitBtn.disabled = false;
        }, 900);
      });
    }

    // Accessibility: ensure focus outline visible when navigating with keyboard
    // (This small enhancement toggles a body class when using keyboard)
    (function keyboardFocusToggle() {
      function handleFirstTab(e) {
        if (e.key === 'Tab') {
          document.body.classList.add('user-is-tabbing');
          window.removeEventListener('keydown', handleFirstTab);
        }
      }
      window.addEventListener('keydown', handleFirstTab);
    })();

    // Product modal interaktif
    const productItems = qsa('.product-item');
    const modal = qs('#productModal');
    const modalImg = qs('.modal-img', modal);
    const modalTitle = qs('.modal-title', modal);
    const modalColor = qs('.modal-color', modal);
    const modalDesc = qs('.modal-desc', modal);
    const modalPrice = qs('.modal-price', modal);
    const modalClose = qs('.modal-close', modal);

    function openModal(product) {
      if (!modal) return;
      modalImg.src = product.img;
      modalImg.alt = product.name;
      modalTitle.textContent = product.name;
      modalDesc.textContent = product.desc;
      modalPrice.textContent = product.price;
      // show swatch + color name if available
      const colorLabel = product.colorName ? product.colorName : '';
      modalColor.innerHTML = `
        <span style="display:inline-block;width:28px;height:28px;border-radius:7px;background:${product.color};border:2px solid #fff;margin-right:10px;vertical-align:middle;box-shadow:0 2px 8px rgba(0,0,0,0.18);"></span>
        <span style="vertical-align:middle;font-weight:600;color:var(--ivory);margin-left:4px;">${colorLabel}</span>
      `;
      modal.setAttribute('aria-hidden', 'false');
      modal.classList.add('open');
      modal.focus();
      document.body.style.overflow = 'hidden';
    }

    function closeModal() {
      if (!modal) return;
      modal.setAttribute('aria-hidden', 'true');
      modal.classList.remove('open');
      document.body.style.overflow = '';
    }

    productItems.forEach(item => {
      item.addEventListener('click', () => {
        const data = item.getAttribute('data-product');
        if (!data) return;
        const product = JSON.parse(data);
        openModal(product);
      });
      item.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          item.click();
        }
      });
    });

    // Make product images clickable as well (open modal)
    const productThumbs = qsa('.product-thumb');
    productThumbs.forEach(img => {
      img.style.cursor = 'pointer';
      img.addEventListener('click', (ev) => {
        // find closest product-item parent
        const item = img.closest('.product-item');
        if (!item) return;
        const data = item.getAttribute('data-product');
        if (!data) return;
        const product = JSON.parse(data);
        openModal(product);
        // prevent card click double-handling
        ev.stopPropagation();
      });
    });

    if (modalClose) {
      modalClose.addEventListener('click', closeModal);
    }
    // Tutup modal dengan klik di luar konten
    if (modal) {
      modal.addEventListener('click', (ev) => {
        if (ev.target === modal) closeModal();
      });
    }
    // Tutup modal dengan Escape
    document.addEventListener('keydown', (ev) => {
      if (modal && modal.classList.contains('open') && ev.key === 'Escape') closeModal();
    });
  });
})();
