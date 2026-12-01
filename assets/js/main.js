
(() => {
  document.documentElement.classList.add('js');
  document.body.classList.add('js-ready');

  const themes = ['space', 'aurora', 'nebula', 'nova'];
  const readSetting = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
  const writeSetting = (key, value) => { try { localStorage.setItem(key, value); } catch { /* private or file browsing */ } };
  const savedTheme = readSetting('portfolio-theme');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const motionButton = document.querySelector('.motion-toggle');
  const themeName = document.querySelector('.theme-name');
  const canvas = document.getElementById('cosmic-stars');
  const ctx = canvas?.getContext('2d');
  let motionEnabled = readSetting('portfolio-motion') !== 'off' && !reducedMotion.matches;
  let width = 0, height = 0, stars = [], frame = 0, lastTime = 0, elapsed = 0;
  let meteor = null, nextMeteor = 5.5;
  let starTint = '#a8b7ff';

  const random = (min, max) => min + Math.random() * (max - min);
  const renderSky = (now = 0) => {
    if (!ctx || !width || !height) return;
    const animate = motionEnabled && !reducedMotion.matches && !document.hidden;
    const dt = animate && lastTime ? Math.min((now - lastTime) / 1000, .05) : 0;
    lastTime = now;
    elapsed += dt;
    ctx.clearRect(0, 0, width, height);
    for (const star of stars) {
      if (animate) {
        star.x = (star.x + star.speed * dt + width) % width;
        star.y = (star.y + star.speed * .30 * dt + height) % height;
      }
      const pulse = .76 + .24 * Math.sin(elapsed * star.rate + star.phase);
      ctx.globalAlpha = star.alpha * pulse;
      ctx.fillStyle = star.tinted ? starTint : '#ffffff';
      ctx.beginPath(); ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2); ctx.fill();
      if (star.radius > 1.1) {
        ctx.globalAlpha = star.alpha * pulse * .2;
        ctx.fillRect(star.x - 3.5, star.y - .4, 7, .8);
        ctx.fillRect(star.x - .4, star.y - 3.5, .8, 7);
      }
    }
    ctx.globalAlpha = 1;
    if (animate && elapsed >= nextMeteor && !meteor) {
      meteor = { x: random(width * .35, width * .94), y: random(-20, height * .32), age: 0, lifetime: random(.85, 1.3) };
      nextMeteor = elapsed + random(9, 18);
    }
    if (meteor && animate) {
      meteor.age += dt; meteor.x -= dt * 310; meteor.y += dt * 155;
      const opacity = .58 * Math.sin(Math.PI * Math.min(1, meteor.age / meteor.lifetime));
      const trail = ctx.createLinearGradient(meteor.x, meteor.y, meteor.x + 105, meteor.y - 52.5);
      trail.addColorStop(0, '#ffffff'); trail.addColorStop(.25, starTint); trail.addColorStop(1, 'transparent');
      ctx.globalAlpha = opacity; ctx.strokeStyle = trail; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(meteor.x, meteor.y); ctx.lineTo(meteor.x + 105, meteor.y - 52.5); ctx.stroke(); ctx.globalAlpha = 1;
      if (meteor.age >= meteor.lifetime) meteor = null;
    }
    frame = animate ? requestAnimationFrame(renderSky) : 0;
  };
  const stopSky = () => { if (frame) cancelAnimationFrame(frame); frame = 0; lastTime = 0; };
  const refreshSky = () => {
    stopSky();
    if (!ctx) return;
    starTint = getComputedStyle(document.body).getPropertyValue('--accent').trim() || '#a8b7ff';
    if (!motionEnabled) meteor = null;
    renderSky(performance.now());
  };
  const resizeSky = () => {
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    width = window.innerWidth; height = window.innerHeight;
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.max(48, Math.min(155, Math.round(width * height / 6900)));
    stars = Array.from({ length: count }, () => ({ x: random(0, width), y: random(0, height), radius: random(.45, 1.42), alpha: random(.25, .74), phase: random(0, 6.283), rate: random(.35, 1.05), speed: random(1.1, 6.5), tinted: Math.random() < .35 }));
    refreshSky();
  };
  const applyMotion = (enabled, persist = false) => {
    motionEnabled = enabled && !reducedMotion.matches;
    document.body.dataset.motion = motionEnabled ? 'on' : 'off';
    if (persist) writeSetting('portfolio-motion', enabled ? 'on' : 'off');
    motionButton?.setAttribute('aria-pressed', String(motionEnabled));
    const state = motionButton?.querySelector('.motion-state');
    if (state) state.textContent = motionEnabled ? 'On' : 'Off';
    if (motionButton) {
      motionButton.disabled = reducedMotion.matches;
      motionButton.title = reducedMotion.matches ? 'Disabled by your system reduced-motion preference' : 'Toggle background animation';
    }
    refreshSky();
  };
  motionButton?.addEventListener('click', () => applyMotion(!motionEnabled, true));
  reducedMotion.addEventListener?.('change', () => applyMotion(readSetting('portfolio-motion') !== 'off'));
  document.addEventListener('visibilitychange', () => document.hidden ? stopSky() : refreshSky());
  window.addEventListener('resize', resizeSky, { passive: true });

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
    writeSetting('portfolio-theme', validTheme);
    if (themeName) themeName.textContent = validTheme[0].toUpperCase() + validTheme.slice(1);
    themeOptions.forEach((option) => {
      const active = option.dataset.themeChoice === validTheme;
      option.classList.toggle('is-active', active);
      option.setAttribute('aria-pressed', String(active));
    });
    if (themeColorMeta) themeColorMeta.setAttribute('content', themeColors[validTheme] || '#090b16');
    refreshSky();
  };

  applyTheme(savedTheme || document.body.dataset.theme || 'space');
  applyMotion(motionEnabled);
  resizeSky();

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
    closeThemePanel();
    const isOpen = nav?.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(Boolean(isOpen)));
    menuButton.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
  });

  themeToggle?.addEventListener('click', () => {
    const isHidden = themePanel?.hidden !== false;
    if (isHidden) { closeMenu(); openThemePanel(); }
    else closeThemePanel();
  });

  themeOptions.forEach((option) => {
    option.addEventListener('click', () => {
      applyTheme(option.dataset.themeChoice);
      closeThemePanel();
      themeToggle?.focus();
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
    window.scrollTo({ top: 0, left: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
    if (window.location.hash) {
      try { history.replaceState(null, '', window.location.pathname + window.location.search); } catch { /* restricted preview */ }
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
