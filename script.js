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
})();
