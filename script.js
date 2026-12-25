(function () {
  'use strict';

  const doc = document;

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
      setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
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

  /* ------------------------------------------------------------ floating pill header, progress & scroll spy */
  const header = doc.getElementById('site-header');
  const progressBar = doc.querySelector('.scroll-progress');
  const navLinks = Array.from(doc.querySelectorAll('[data-nav-link]'));
  const tracked = ['about', 'expertise', 'experience', 'work', 'open-source', 'contact']
    .map((id) => ({ id, el: doc.getElementById(id) }))
    .filter((item) => item.el);

  let scrollTicking = false;

  const updateScroll = () => {
    scrollTicking = false;
    const y = window.scrollY || window.pageYOffset || 0;
    const vh = window.innerHeight || 1;
    const scrollable = doc.documentElement.scrollHeight - vh;

    if (header) header.classList.toggle('is-scrolled', y > 24);

    if (progressBar) {
      const progress = scrollable > 0 ? Math.max(0, Math.min(1, y / scrollable)) : 0;
      progressBar.style.transform = 'scaleX(' + progress.toFixed(4) + ')';
    }

    if (navLinks.length && tracked.length) {
      const marker = y + Math.min(vh * 0.36, 320);
      let current = null;
      tracked.forEach((item) => {
        if (item.el.getBoundingClientRect().top + y <= marker) current = item.id;
      });
      navLinks.forEach((link) => {
        const active = current !== null && link.dataset.navLink === current;
        link.classList.toggle('is-active', active);
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }
  };

  const requestScroll = () => {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(updateScroll);
  };

  window.addEventListener('scroll', requestScroll, { passive: true });
  window.addEventListener('resize', requestScroll);
  updateScroll();

  /* ------------------------------------------------------------ selected work carousel */
  const carousel = doc.querySelector('[data-carousel]');
  if (carousel) {
    const tabs = Array.from(carousel.querySelectorAll('[data-slide-tab]'));
    const panels = Array.from(carousel.querySelectorAll('[data-slide-panel]'));
    const dots = Array.from(carousel.querySelectorAll('[data-slide-dot]'));
    const prevBtn = carousel.querySelector('[data-carousel-prev]');
    const nextBtn = carousel.querySelector('[data-carousel-next]');
    const countEl = carousel.querySelector('[data-carousel-count]');
    const total = panels.length;
    let activeIdx = 0;

    const showSlide = (idx, focusTab) => {
      activeIdx = ((idx % total) + total) % total;

      tabs.forEach((tab, i) => {
        const sel = i === activeIdx;
        tab.setAttribute('aria-selected', String(sel));
        tab.tabIndex = sel ? 0 : -1;
        if (sel && focusTab) tab.focus();
      });

      panels.forEach((panel, i) => {
        panel.hidden = i !== activeIdx;
      });

      dots.forEach((dot, i) => {
        const sel = i === activeIdx;
        dot.classList.toggle('is-active', sel);
        dot.setAttribute('aria-pressed', String(sel));
      });

      if (countEl) {
        const cur = String(activeIdx + 1).padStart(2, '0');
        const tot = String(total).padStart(2, '0');
        countEl.textContent = cur + ' / ' + tot;
      }
    };

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => showSlide(i, false));
      tab.addEventListener('keydown', (event) => {
        let next = i;
        if (event.key === 'ArrowRight') next = i + 1;
        else if (event.key === 'ArrowLeft') next = i - 1;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = total - 1;
        else return;
        event.preventDefault();
        showSlide(next, true);
      });
    });

    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => showSlide(i, false));
    });

    if (prevBtn) prevBtn.addEventListener('click', () => showSlide(activeIdx - 1, false));
    if (nextBtn) nextBtn.addEventListener('click', () => showSlide(activeIdx + 1, false));
  }

  /* ------------------------------------------------------------ Zentriq inner view switcher */
  const zTabs = Array.from(doc.querySelectorAll('[data-zentriq-tab]'));
  const zPanels = Array.from(doc.querySelectorAll('[data-zentriq-panel]'));
  if (zTabs.length && zPanels.length) {
    const selectZ = (name, focusTab) => {
      zTabs.forEach((tab) => {
        const sel = tab.dataset.zentriqTab === name;
        tab.setAttribute('aria-selected', String(sel));
        tab.tabIndex = sel ? 0 : -1;
        if (sel && focusTab) tab.focus();
      });
      zPanels.forEach((panel) => {
        panel.hidden = panel.dataset.zentriqPanel !== name;
      });
    };

    zTabs.forEach((tab, i) => {
      tab.addEventListener('click', () => selectZ(tab.dataset.zentriqTab, false));
      tab.addEventListener('keydown', (event) => {
        if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
        event.preventDefault();
        const next = (i + (event.key === 'ArrowRight' ? 1 : -1) + zTabs.length) % zTabs.length;
        selectZ(zTabs[next].dataset.zentriqTab, true);
      });
    });
  }

  /* ------------------------------------------------------------ unified copy handler */
  const copyButtons = Array.from(doc.querySelectorAll('[data-copy]'));
  const copyStatus = doc.querySelector('[data-copy-status]');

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
    try { ok = doc.execCommand('copy'); } catch (err) { ok = false; }
    field.remove();
    return ok;
  };

  copyButtons.forEach((btn) => {
    const value = btn.dataset.copy;
    const label = btn.dataset.copyLabel || 'Text';
    const original = btn.textContent;
    let resetTimer = null;

    btn.addEventListener('click', async () => {
      let ok = false;
      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(value);
          ok = true;
        } catch (err) {
          ok = legacyCopy(value);
        }
      } else {
        ok = legacyCopy(value);
      }

      window.clearTimeout(resetTimer);
      btn.classList.toggle('is-copied', ok);
      btn.textContent = ok ? 'Copied' : 'Error';
      if (copyStatus) {
        copyStatus.textContent = ok ? label + ' copied to clipboard.' : 'Could not copy automatically: ' + value;
      }

      resetTimer = window.setTimeout(() => {
        btn.classList.remove('is-copied');
        btn.textContent = original;
        if (copyStatus) copyStatus.textContent = '';
      }, 2200);
    });
  });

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
      list.forEach((el, i) => {
        if (!el.style.getPropertyValue('--reveal-delay')) {
          el.style.setProperty('--reveal-delay', Math.min(i * 60, 300) + 'ms');
        }
      });
    });

    if (reduceMotion.matches || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-revealed'));
    } else {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        });
      }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });

      revealEls.forEach((el) => observer.observe(el));
    }
  }
})();
