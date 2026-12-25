(function () {
  'use strict';

  const doc = document;
  const root = doc.documentElement;

  /* ------------------------------------------------------------ mobile menu */
  const menuToggle = doc.querySelector('.menu-toggle');
  const mobileMenu = doc.getElementById('mobile-menu');

  if (menuToggle && mobileMenu) {
    const focusableSelector = 'a[href], button:not([disabled])';
    let lastFocused = null;

    const setMenu = (open) => {
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      mobileMenu.hidden = !open;
      doc.body.classList.toggle('menu-open', open);

      if (open) {
        lastFocused = doc.activeElement;
        const first = mobileMenu.querySelector(focusableSelector);
        if (first) window.setTimeout(() => first.focus(), 40);
      } else if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    };

    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenu(!isOpen);
    });

    mobileMenu.addEventListener('click', (event) => {
      if (event.target.closest('a')) setMenu(false);
    });

    doc.addEventListener('keydown', (event) => {
      if (menuToggle.getAttribute('aria-expanded') !== 'true') return;

      if (event.key === 'Escape') {
        event.preventDefault();
        setMenu(false);
        return;
      }

      if (event.key === 'Tab') {
        const items = Array.from(mobileMenu.querySelectorAll(focusableSelector)).filter((el) => el.offsetParent !== null);
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];

        if (event.shiftKey && doc.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && doc.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 900 && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
      }
    });
  }

  /* ------------------------------------------------------------ hero preview tabs */
  const preview = doc.querySelector('[data-preview]');

  if (preview) {
    const tabs = Array.from(preview.querySelectorAll('[data-preview-tab]'));
    const panels = Array.from(preview.querySelectorAll('[data-preview-panel]'));
    const captions = Array.from(preview.querySelectorAll('[data-preview-caption]'));
    const link = preview.querySelector('[data-preview-link]');
    const linkLabels = { zentriq: 'Zentriq', grim: 'Grim' };

    const selectTab = (name, moveFocus) => {
      tabs.forEach((tab) => {
        const selected = tab.dataset.previewTab === name;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
        if (selected && moveFocus) tab.focus();
      });

      panels.forEach((panel) => {
        panel.hidden = panel.dataset.previewPanel !== name;
      });

      captions.forEach((caption) => {
        caption.hidden = caption.dataset.previewCaption !== name;
      });

      if (link) {
        link.setAttribute('href', '#' + name);
        const label = linkLabels[name] || name;
        for (const node of link.childNodes) {
          if (node.nodeType === Node.TEXT_NODE && node.nodeValue.trim()) {
            node.nodeValue = 'Explore ' + label + ' ';
            break;
          }
        }
      }
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => selectTab(tab.dataset.previewTab, false));

      tab.addEventListener('keydown', (event) => {
        let next = index;
        if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
        else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = tabs.length - 1;
        else return;

        event.preventDefault();
        selectTab(tabs[next].dataset.previewTab, true);
      });
    });
  }

  /* ------------------------------------------------------------ copy email */
  const copyButton = doc.querySelector('[data-copy-email]');
  const copyStatus = doc.querySelector('[data-copy-status]');

  if (copyButton) {
    const email = copyButton.dataset.copyEmail;
    const originalLabel = copyButton.textContent;
    let resetTimer = null;

    const legacyCopy = (text) => {
      const field = doc.createElement('textarea');
      field.value = text;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.top = '-1000px';
      field.style.opacity = '0';
      doc.body.appendChild(field);
      field.select();
      let ok = false;
      try { ok = doc.execCommand('copy'); } catch (error) { ok = false; }
      field.remove();
      return ok;
    };

    const announce = (message) => {
      if (copyStatus) copyStatus.textContent = message;
    };

    copyButton.addEventListener('click', async () => {
      let copied = false;

      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(email);
          copied = true;
        } catch (error) {
          copied = legacyCopy(email);
        }
      } else {
        copied = legacyCopy(email);
      }

      window.clearTimeout(resetTimer);
      copyButton.classList.toggle('is-copied', copied);
      copyButton.textContent = copied ? 'Copied' : 'Press Ctrl+C';
      announce(copied ? 'Email address copied to clipboard.' : 'Could not copy automatically. The email address is ' + email + '.');

      resetTimer = window.setTimeout(() => {
        copyButton.classList.remove('is-copied');
        copyButton.textContent = originalLabel;
        announce('');
      }, 2200);
    });
  }

  /* ------------------------------------------------------------ nav scroll spy */
  const navLinks = Array.from(doc.querySelectorAll('[data-nav-link]'));
  const tracked = [
    { id: 'zentriq', nav: 'work' },
    { id: 'work', nav: 'work' },
    { id: 'services', nav: 'services' },
    { id: 'approach', nav: 'approach' },
    { id: 'about', nav: 'about' },
    { id: 'contact', nav: null }
  ]
    .map((item) => ({ ...item, el: doc.getElementById(item.id) }))
    .filter((item) => item.el);

  if (navLinks.length && tracked.length) {
    let ticking = false;

    const updateNav = () => {
      ticking = false;
      const marker = window.scrollY + Math.min(window.innerHeight * 0.42, 420);
      let current = null;

      tracked.forEach((item) => {
        if (item.el.getBoundingClientRect().top + window.scrollY <= marker) {
          current = item.nav;
        }
      });

      navLinks.forEach((link) => {
        const active = current !== null && link.dataset.navLink === current;
        link.classList.toggle('is-active', active);
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    };

    const requestNavUpdate = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(updateNav);
    };

    window.addEventListener('scroll', requestNavUpdate, { passive: true });
    window.addEventListener('resize', requestNavUpdate);
    updateNav();
  }

  /* ------------------------------------------------------------ scroll reveals */
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const revealEls = Array.from(doc.querySelectorAll('[data-reveal]'));

  if (revealEls.length) {
    const groups = new Map();
    revealEls.forEach((el) => {
      const parent = el.parentElement;
      if (!parent) return;
      if (!groups.has(parent)) groups.set(parent, []);
      groups.get(parent).push(el);
    });

    groups.forEach((list) => {
      if (list.length < 2) return;
      list.forEach((el, index) => {
        if (!el.style.getPropertyValue('--reveal-delay')) {
          el.style.setProperty('--reveal-delay', Math.min(index * 80, 420) + 'ms');
        }
      });
    });

    if (reduceMotion.matches || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-revealed'));
    } else {
      const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-revealed');
          revealObserver.unobserve(entry.target);
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

      revealEls.forEach((el) => revealObserver.observe(el));
    }
  }

  /* ------------------------------------------------------------ footer ticker */
  const ticker = doc.querySelector('[data-ticker]');

  if (ticker) {
    if (reduceMotion.matches || !('IntersectionObserver' in window)) {
      ticker.classList.add('is-running');
    } else {
      const tickerObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          ticker.classList.toggle('is-running', entry.isIntersecting);
        });
      }, { rootMargin: '80px 0px 80px 0px', threshold: 0.05 });

      tickerObserver.observe(ticker);
    }
  }

  /* ------------------------------------------------------------ header, progress, parallax */
  const header = doc.getElementById('site-header');
  const progressBar = doc.querySelector('.scroll-progress');
  const orbit = doc.querySelector('[data-orbit]');
  const footerEl = doc.getElementById('contact');
  const parallaxEls = Array.from(doc.querySelectorAll('[data-parallax]'));
  let scrollTicking = false;

  const updateScrollEffects = () => {
    scrollTicking = false;
    const y = window.scrollY || window.pageYOffset || 0;
    const vh = window.innerHeight || 1;

    // read phase
    const allowParallax = !reduceMotion.matches && (window.innerWidth || doc.documentElement.clientWidth) >= 900;
    const parallaxValues = parallaxEls.map((el) => {
      if (!allowParallax) return [el, null];
      const amount = parseFloat(el.dataset.parallax) || 0;
      const rect = el.getBoundingClientRect();
      const viewportCenter = vh / 2;
      const elementCenter = rect.top + rect.height / 2;
      const ratio = (elementCenter - viewportCenter) / (viewportCenter + rect.height / 2);
      const clamped = Math.max(-1, Math.min(1, ratio));
      return [el, (-clamped * amount).toFixed(2) + 'px'];
    });
    const footerTop = footerEl ? footerEl.getBoundingClientRect().top : Infinity;

    // write phase
    parallaxValues.forEach(([el, value]) => {
      if (value === null) el.style.removeProperty('--parallax-y');
      else el.style.setProperty('--parallax-y', value);
    });

    if (header) header.classList.toggle('is-scrolled', y > 12);
    if (orbit) orbit.classList.toggle('is-visible', y > vh * 0.9 && footerTop > vh * 0.45);

    if (progressBar) {
      const scrollable = doc.documentElement.scrollHeight - vh;
      const progress = scrollable > 0 ? Math.max(0, Math.min(1, y / scrollable)) : 0;
      progressBar.style.transform = 'scaleX(' + progress.toFixed(4) + ')';
    }
  };

  const requestScrollEffects = () => {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(updateScrollEffects);
  };

  window.addEventListener('scroll', requestScrollEffects, { passive: true });
  window.addEventListener('resize', requestScrollEffects);
  updateScrollEffects();

  /* ------------------------------------------------------------ hero preview tilt */
  const heroPreview = doc.querySelector('.hero-preview');
  const heroStage = heroPreview ? heroPreview.closest('.hero__stage') : null;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

  if (heroPreview && heroStage && finePointer.matches && !reduceMotion.matches) {
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let tiltFrame = null;

    const stepTilt = () => {
      tiltFrame = null;
      currentX += (targetX - currentX) * 0.14;
      currentY += (targetY - currentY) * 0.14;

      if (Math.abs(targetX - currentX) + Math.abs(targetY - currentY) > 0.02) {
        tiltFrame = window.requestAnimationFrame(stepTilt);
      } else {
        currentX = targetX;
        currentY = targetY;
      }

      heroPreview.style.setProperty('--tilt-x', currentY.toFixed(3) + 'deg');
      heroPreview.style.setProperty('--tilt-y', currentX.toFixed(3) + 'deg');
    };

    const queueTilt = () => {
      if (!tiltFrame) tiltFrame = window.requestAnimationFrame(stepTilt);
    };

    heroStage.addEventListener('pointermove', (event) => {
      const rect = heroPreview.getBoundingClientRect();
      const px = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
      const py = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
      targetX = (px - 0.5) * 2.8;
      targetY = (0.5 - py) * 2.2;
      heroPreview.style.setProperty('--spot-x', (px * 100).toFixed(1) + '%');
      heroPreview.style.setProperty('--spot-y', (py * 100).toFixed(1) + '%');
      queueTilt();
    });

    heroStage.addEventListener('pointerleave', () => {
      targetX = 0;
      targetY = 0;
      queueTilt();
    });
  }
})();
