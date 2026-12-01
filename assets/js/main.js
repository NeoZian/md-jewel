
(() => {
  document.documentElement.classList.add('js');
  document.body.classList.add('js-ready');

  const themes = ['space', 'aurora', 'nebula', 'nova'];
  const savedTheme = localStorage.getItem('portfolio-theme');
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.site-nav');
  const year = document.getElementById('year');
  const progress = document.querySelector('.scroll-progress span');
  const topButtons = document.querySelectorAll('[data-back-to-top]');
  const floatingTop = document.querySelector('.floating-top');
  const navLinks = [...document.querySelectorAll('.site-nav a[href^="#"]')];
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);
  const themeToggle = document.querySelector('.theme-toggle');
  const themePanel = document.getElementById('theme-panel');
  const themeOptions = [...document.querySelectorAll('[data-theme-choice]')];
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');

  const themeColors = {
    space: '#090b16',
    aurora: '#071116',
    nebula: '#11081c',
    nova: '#160d0b'
  };

  const applyTheme = (theme) => {
    const validTheme = themes.includes(theme) ? theme : 'space';
    document.body.setAttribute('data-theme', validTheme);
    localStorage.setItem('portfolio-theme', validTheme);
    themeOptions.forEach((option) => {
      option.classList.toggle('is-active', option.dataset.themeChoice === validTheme);
    });
    if (themeColorMeta) themeColorMeta.setAttribute('content', themeColors[validTheme] || '#090b16');
  };

  applyTheme(savedTheme || document.body.dataset.theme || 'space');

  if (year) year.textContent = new Date().getFullYear();

  const closeMenu = () => {
    nav?.classList.remove('open');
    menuButton?.setAttribute('aria-expanded', 'false');
    menuButton?.setAttribute('aria-label', 'Open navigation');
  };

  const closeThemePanel = () => {
    if (!themePanel || !themeToggle) return;
    themePanel.hidden = true;
    themeToggle.setAttribute('aria-expanded', 'false');
  };

  const openThemePanel = () => {
    if (!themePanel || !themeToggle) return;
    themePanel.hidden = false;
    themeToggle.setAttribute('aria-expanded', 'true');
  };

  menuButton?.addEventListener('click', () => {
    const isOpen = nav?.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(Boolean(isOpen)));
    menuButton.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
  });

  themeToggle?.addEventListener('click', () => {
    const isHidden = themePanel?.hidden !== false;
    if (isHidden) openThemePanel();
    else closeThemePanel();
  });

  themeOptions.forEach((option) => {
    option.addEventListener('click', () => {
      applyTheme(option.dataset.themeChoice);
      closeThemePanel();
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (nav?.classList.contains('open')) {
        closeMenu();
        menuButton?.focus();
      }
      if (themePanel && themePanel.hidden === false) {
        closeThemePanel();
        themeToggle?.focus();
      }
    }
  });

  nav?.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));

  document.addEventListener('click', (event) => {
    if (nav?.classList.contains('open')) {
      if (!nav.contains(event.target) && !menuButton?.contains(event.target)) {
        closeMenu();
      }
    }
    if (themePanel && themePanel.hidden === false) {
      if (!themePanel.contains(event.target) && !themeToggle?.contains(event.target)) {
        closeThemePanel();
      }
    }
  });

  const scrollToTop = (event) => {
    event?.preventDefault();
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    if (window.location.hash) {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

  topButtons.forEach((button) => button.addEventListener('click', scrollToTop));

  const updateScrollUI = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = scrollable > 0 ? Math.min(1, scrollTop / scrollable) : 0;

    if (progress) progress.style.width = `${ratio * 100}%`;
    floatingTop?.classList.toggle('visible', scrollTop > 650);
    if (sections[0] && scrollTop < sections[0].offsetTop - 120) {
      navLinks.forEach((link) => link.classList.remove('active'));
    }
  };

  updateScrollUI();
  window.addEventListener('scroll', updateScrollUI, { passive: true });
  window.addEventListener('resize', updateScrollUI);

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));

    const sectionObserver = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

      if (!visible?.target?.id) return;
      navLinks.forEach((link) => {
        link.classList.toggle('active', link.getAttribute('href') === `#${visible.target.id}`);
      });
    }, { rootMargin: '-24% 0px -58% 0px', threshold: [0.01, 0.12, 0.3] });

    sections.forEach((section) => sectionObserver.observe(section));
  } else {
    document.querySelectorAll('.reveal').forEach((element) => element.classList.add('is-visible'));
  }
})();
