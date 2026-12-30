(function () {
  'use strict';

  const doc = document;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

  /* ------------------------------------------------------------ eased anchor scrolling */
  let scrollAnimId = null;
  const cancelScrollAnim = () => {
    if (scrollAnimId !== null) {
      window.cancelAnimationFrame(scrollAnimId);
      scrollAnimId = null;
    }
  };

  if (!reduceMotion.matches) {
    ['wheel', 'touchstart', 'keydown'].forEach((evt) => {
      window.addEventListener(evt, cancelScrollAnim, { passive: true });
    });

    doc.addEventListener('click', (event) => {
      const link = event.target.closest('a[href^="#"]');
      if (!link || link.classList.contains('skip-link')) return;
      const href = link.getAttribute('href');
      if (!href || href.length < 2) return;
      const target = doc.getElementById(href.slice(1));
      if (!target) return;

      event.preventDefault();
      cancelScrollAnim();

      const startY = window.scrollY || window.pageYOffset || 0;
      const offset = href === '#top' ? 0 : 92;
      const maxScroll = Math.max(0, doc.documentElement.scrollHeight - (window.innerHeight || 1));
      const destY = href === '#top'
        ? 0
        : Math.max(0, Math.min(maxScroll, target.getBoundingClientRect().top + startY - offset));
      const dist = destY - startY;

      if (Math.abs(dist) < 4) {
        window.history.pushState(null, '', href);
        return;
      }

      const duration = 620;
      const t0 = performance.now();
      const step = (now) => {
        const p = Math.min(1, (now - t0) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        window.scrollTo({ top: startY + dist * eased, behavior: 'instant' });
        if (p < 1) {
          scrollAnimId = window.requestAnimationFrame(step);
        } else {
          scrollAnimId = null;
          if (window.location.hash !== href) window.history.pushState(null, '', href);
        }
      };
      scrollAnimId = window.requestAnimationFrame(step);
    });
  }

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
      if (window.innerWidth > 960 && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
      }
    });
  }

  /* ------------------------------------------------------------ floating pill header, gliding indicator, grid parallax */
  const header = doc.getElementById('site-header');
  const progressBar = doc.querySelector('.scroll-progress');
  const heroGrid = doc.querySelector('.hero--grid');
  const nav = doc.querySelector('.site-nav');
  const navIndicator = doc.querySelector('.site-nav__indicator');
  const navLinks = Array.from(doc.querySelectorAll('[data-nav-link]'));
  const tracked = ['services', 'about', 'expertise', 'experience', 'work', 'open-source', 'contact']
    .map((id) => ({ id, el: doc.getElementById(id) }))
    .filter((item) => item.el);

  let activeNavLink = null;
  let hoveredNavLink = null;

  const moveIndicator = (target) => {
    if (!navIndicator || !nav) return;
    if (!target || target.offsetParent === null) {
      navIndicator.classList.remove('is-visible');
      return;
    }
    navIndicator.style.width = target.offsetWidth + 'px';
    navIndicator.style.transform = 'translate3d(' + target.offsetLeft + 'px, 0, 0)';
    navIndicator.classList.add('is-visible');
  };

  if (nav && navIndicator && finePointer.matches) {
    navLinks.forEach((link) => {
      link.addEventListener('pointerenter', () => {
        hoveredNavLink = link;
        moveIndicator(link);
      });
    });
    nav.addEventListener('pointerleave', () => {
      hoveredNavLink = null;
      moveIndicator(activeNavLink);
    });
  }

  let scrollTicking = false;

  const updateScroll = () => {
    scrollTicking = false;
    const y = window.scrollY || window.pageYOffset || 0;
    const vh = window.innerHeight || 1;
    const vw = window.innerWidth || doc.documentElement.clientWidth || 0;
    const scrollable = doc.documentElement.scrollHeight - vh;

    if (header) header.classList.toggle('is-scrolled', y > 24);

    if (progressBar) {
      const progress = scrollable > 0 ? Math.max(0, Math.min(1, y / scrollable)) : 0;
      progressBar.style.transform = 'scaleX(' + progress.toFixed(4) + ')';
    }

    if (heroGrid) {
      if (!reduceMotion.matches && vw >= 900 && y < vh * 1.4) {
        heroGrid.style.setProperty('--grid-y', (y * 0.16).toFixed(1) + 'px');
      } else if (reduceMotion.matches || vw < 900) {
        heroGrid.style.removeProperty('--grid-y');
      }
    }

    if (navLinks.length && tracked.length) {
      const marker = y + Math.min(vh * 0.36, 320);
      let current = null;
      tracked.forEach((item) => {
        if (item.el.getBoundingClientRect().top + y <= marker) current = item.id;
      });
      activeNavLink = null;
      navLinks.forEach((link) => {
        const active = current !== null && link.dataset.navLink === current;
        link.classList.toggle('is-active', active);
        if (active) {
          link.setAttribute('aria-current', 'location');
          activeNavLink = link;
        } else {
          link.removeAttribute('aria-current');
        }
      });
      if (!hoveredNavLink) moveIndicator(activeNavLink);
    }
  };

  const requestScroll = () => {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(updateScroll);
  };

  window.addEventListener('scroll', requestScroll, { passive: true });
  window.addEventListener('resize', () => {
    requestScroll();
    window.setTimeout(() => moveIndicator(hoveredNavLink || activeNavLink), 180);
  });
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

    const showSlide = (idx, focusTab, forcedDir) => {
      const prevIdx = activeIdx;
      const nextIdx = ((idx % total) + total) % total;
      const dir = forcedDir || (nextIdx >= prevIdx ? 'next' : 'prev');
      activeIdx = nextIdx;

      tabs.forEach((tab, i) => {
        const sel = i === activeIdx;
        tab.setAttribute('aria-selected', String(sel));
        tab.tabIndex = sel ? 0 : -1;
        if (sel && focusTab) tab.focus();
      });

      panels.forEach((panel, i) => {
        const sel = i === activeIdx;
        panel.classList.remove('is-dir-next', 'is-dir-prev');
        panel.hidden = !sel;
        if (sel && nextIdx !== prevIdx && !reduceMotion.matches) {
          void panel.offsetWidth;
          panel.classList.add(dir === 'prev' ? 'is-dir-prev' : 'is-dir-next');
        }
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
        let dir = 'next';
        if (event.key === 'ArrowRight') { next = i + 1; dir = 'next'; }
        else if (event.key === 'ArrowLeft') { next = i - 1; dir = 'prev'; }
        else if (event.key === 'Home') { next = 0; dir = 'prev'; }
        else if (event.key === 'End') { next = total - 1; dir = 'next'; }
        else return;
        event.preventDefault();
        showSlide(next, true, dir);
      });
    });

    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => showSlide(i, false));
    });

    if (prevBtn) prevBtn.addEventListener('click', () => showSlide(activeIdx - 1, false, 'prev'));
    if (nextBtn) nextBtn.addEventListener('click', () => showSlide(activeIdx + 1, false, 'next'));

    doc.querySelectorAll('[data-open-slide]').forEach((link) => {
      link.addEventListener('click', () => {
        const idx = parseInt(link.dataset.openSlide, 10);
        if (!Number.isNaN(idx)) showSlide(idx, false);
      });
    });
  }

  /* ------------------------------------------------------------ sprint CTA selection */
  const contactEmail = doc.querySelector('[data-contact-email]');
  const emailCard = doc.querySelector('[data-email-card]');
  const sprintNote = doc.querySelector('[data-sprint-note]');
  let sprintHighlightTimer = null;

  doc.querySelectorAll('[data-sprint-cta]').forEach((link) => {
    link.addEventListener('click', () => {
      const name = link.dataset.sprintCta;
      if (!name) return;
      if (contactEmail) {
        contactEmail.setAttribute('href', 'mailto:arravpulkit@gmail.com?subject=' + encodeURIComponent('Sprint Inquiry: ' + name));
      }
      if (sprintNote) {
        sprintNote.textContent = 'Selected: ' + name;
        sprintNote.hidden = false;
      }
      if (emailCard) {
        emailCard.classList.add('is-highlighted');
        window.clearTimeout(sprintHighlightTimer);
        sprintHighlightTimer = window.setTimeout(() => {
          emailCard.classList.remove('is-highlighted');
        }, 2600);
      }
    });
  });

  /* ------------------------------------------------------------ inner frame view switchers */
  doc.querySelectorAll('[data-frame-switcher]').forEach((switcher) => {
    const fTabs = Array.from(switcher.querySelectorAll('[data-frame-tab]'));
    const fPanels = Array.from(switcher.querySelectorAll('[data-frame-panel]'));
    if (!fTabs.length || !fPanels.length) return;

    const selectFrame = (name, focusTab) => {
      fTabs.forEach((tab) => {
        const sel = tab.dataset.frameTab === name;
        tab.setAttribute('aria-selected', String(sel));
        tab.tabIndex = sel ? 0 : -1;
        if (sel && focusTab) tab.focus();
      });
      fPanels.forEach((panel) => {
        panel.hidden = panel.dataset.framePanel !== name;
      });
    };

    fTabs.forEach((tab, i) => {
      tab.addEventListener('click', () => selectFrame(tab.dataset.frameTab, false));
      tab.addEventListener('keydown', (event) => {
        if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
        event.preventDefault();
        const next = (i + (event.key === 'ArrowRight' ? 1 : -1) + fTabs.length) % fTabs.length;
        selectFrame(fTabs[next].dataset.frameTab, true);
      });
    });
  });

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

  /* ------------------------------------------------------------ scroll reveals & dividers */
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
          el.style.setProperty('--reveal-delay', Math.min(i * 65, 340) + 'ms');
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

  const dividers = Array.from(doc.querySelectorAll('[data-divider]'));
  if (dividers.length) {
    if (reduceMotion.matches || !('IntersectionObserver' in window)) {
      dividers.forEach((el) => el.classList.add('is-revealed'));
    } else {
      const targetToDivider = new Map();
      const divObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const d = targetToDivider.get(entry.target);
          if (d) d.classList.add('is-revealed');
          divObserver.unobserve(entry.target);
        });
      }, { rootMargin: '0px 0px -4% 0px', threshold: 0.01 });
      dividers.forEach((el) => {
        const obsTarget = el.parentElement || el;
        targetToDivider.set(obsTarget, el);
        divObserver.observe(obsTarget);
      });
    }
  }

  /* ------------------------------------------------------------ metrics count-up */
  const metricsGrid = doc.querySelector('.metrics-grid');
  const countEls = Array.from(doc.querySelectorAll('[data-count-to]'));
  if (metricsGrid && countEls.length && !reduceMotion.matches && 'IntersectionObserver' in window) {
    const animateCounts = () => {
      const duration = 780;
      const t0 = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - t0) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        countEls.forEach((el) => {
          const target = parseInt(el.dataset.countTo, 10) || 0;
          const prefix = el.dataset.countPrefix || '';
          const suffix = el.dataset.countSuffix || '';
          const pad = parseInt(el.dataset.countPad, 10) || 0;
          const cur = Math.round(target * eased);
          const str = pad ? String(cur).padStart(pad, '0') : String(cur);
          el.textContent = prefix + str + suffix;
        });
        if (p < 1) window.requestAnimationFrame(tick);
      };
      window.requestAnimationFrame(tick);
    };

    const countObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animateCounts();
        countObserver.unobserve(entry.target);
      });
    }, { threshold: 0.25 });
    countObserver.observe(metricsGrid);
  }

  /* ------------------------------------------------------------ pointer sheen & 3D showcase tilt */
  if (finePointer.matches && !reduceMotion.matches) {
    doc.querySelectorAll('[data-sheen]').forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        const r = card.getBoundingClientRect();
        const px = ((event.clientX - r.left) / Math.max(1, r.width)) * 100;
        const py = ((event.clientY - r.top) / Math.max(1, r.height)) * 100;
        card.style.setProperty('--mx', px.toFixed(1) + '%');
        card.style.setProperty('--my', py.toFixed(1) + '%');
      });
    });

    doc.querySelectorAll('[data-tilt]').forEach((frame) => {
      let tx = 0;
      let ty = 0;
      let cx = 0;
      let cy = 0;
      let raf = null;

      const step = () => {
        raf = null;
        cx += (tx - cx) * 0.14;
        cy += (ty - cy) * 0.14;
        if (Math.abs(tx - cx) + Math.abs(ty - cy) > 0.02) {
          raf = window.requestAnimationFrame(step);
        } else {
          cx = tx;
          cy = ty;
        }
        frame.style.setProperty('--tilt-x', cy.toFixed(3) + 'deg');
        frame.style.setProperty('--tilt-y', cx.toFixed(3) + 'deg');
      };

      const queue = () => {
        if (raf === null) raf = window.requestAnimationFrame(step);
      };

      frame.addEventListener('pointermove', (event) => {
        const r = frame.getBoundingClientRect();
        const px = Math.max(0, Math.min(1, (event.clientX - r.left) / Math.max(1, r.width)));
        const py = Math.max(0, Math.min(1, (event.clientY - r.top) / Math.max(1, r.height)));
        tx = (px - 0.5) * 4.4;
        ty = (0.5 - py) * 3.6;
        queue();
      });

      frame.addEventListener('pointerleave', () => {
        tx = 0;
        ty = 0;
        queue();
      });
    });
  }
})();
