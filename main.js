const root = document.documentElement;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------- theme ---------------- */

const themeToggle = document.querySelector('[data-theme-toggle]');
const themeMeta = document.querySelector('meta[name="theme-color"]');

function setTheme(theme, persist) {
  root.dataset.theme = theme;
  if (themeMeta) {
    themeMeta.setAttribute('content', theme === 'dark' ? '#08090b' : '#f6f7f9');
  }
  if (themeToggle) {
    const next = theme === 'dark' ? '浅色' : '深色';
    themeToggle.setAttribute('aria-label', `切换到${next}主题`);
  }
  if (persist) {
    try {
      localStorage.setItem('theme', theme);
    } catch (error) {
      /* storage unavailable */
    }
  }
}

if (themeToggle) {
  setTheme(root.dataset.theme === 'light' ? 'light' : 'dark', false);
  themeToggle.addEventListener('click', () => {
    setTheme(root.dataset.theme === 'light' ? 'dark' : 'light', true);
  });
}

/* ---------------- mobile menu ---------------- */

const menuToggle = document.querySelector('[data-menu-toggle]');
const mobileMenu = document.querySelector('[data-mobile-menu]');

function setMenu(open) {
  if (!menuToggle || !mobileMenu) return;
  mobileMenu.classList.toggle('is-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
}

if (menuToggle && mobileMenu) {
  menuToggle.addEventListener('click', () => {
    setMenu(!mobileMenu.classList.contains('is-open'));
  });

  mobileMenu.addEventListener('click', (event) => {
    if (event.target.closest('a')) setMenu(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setMenu(false);
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth >= 900) setMenu(false);
  });
}

/* ---------------- header state ---------------- */

const header = document.querySelector('[data-header]');

function onScroll() {
  if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
}

onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

/* ---------------- tabs ---------------- */

document.querySelectorAll('[data-tabs]').forEach((group) => {
  const tabs = Array.from(group.querySelectorAll('[role="tab"]'));
  const panels = tabs
    .map((tab) => document.getElementById(tab.getAttribute('aria-controls')))
    .filter(Boolean);

  function activate(index, focus) {
    tabs.forEach((tab, i) => {
      const selected = i === index;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      if (selected && focus) tab.focus();
    });
    panels.forEach((panel, i) => {
      panel.hidden = i !== index;
    });
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activate(index, false));
    tab.addEventListener('keydown', (event) => {
      let next = index;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else return;
      event.preventDefault();
      activate(next, true);
    });
  });
});

/* ---------------- copy buttons ---------------- */

document.querySelectorAll('.codeblock').forEach((block) => {
  const head = block.querySelector('.codeblock-head');
  const code = block.querySelector('pre code');
  if (!head || !code) return;

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'copy-btn';
  button.textContent = '复制';
  button.setAttribute('aria-label', '复制代码');

  let resetTimer;
  button.addEventListener('click', async () => {
    const text = code.innerText;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        area.remove();
      }
      button.textContent = '已复制';
      button.classList.add('is-done');
    } catch (error) {
      button.textContent = '复制失败';
    }

    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => {
      button.textContent = '复制';
      button.classList.remove('is-done');
    }, 1800);
  });

  head.appendChild(button);
});

/* ---------------- background canvas ---------------- */

(function initCanvas() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas || reduceMotion) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let particles = [];
  let frame = 0;
  let raf = 0;
  let dots = 'rgba(210, 220, 235, 0.5)';
  let lines = 'rgba(160, 175, 195, 1)';
  const maxDistance = 120;

  function readColors() {
    const styles = getComputedStyle(document.documentElement);
    dots = styles.getPropertyValue('--canvas-dot').trim() || dots;
    lines = styles.getPropertyValue('--canvas-line').trim() || lines;
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = width < 640 ? 26 : width < 1024 ? 38 : 52;
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      r: Math.random() * 1.3 + 0.4,
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i += 1) {
      const a = particles[i];
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fillStyle = dots;
      ctx.fill();

      for (let j = i + 1; j < particles.length; j += 1) {
        const b = particles[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const distance = Math.hypot(dx, dy);
        if (distance < maxDistance) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = lines;
          ctx.globalAlpha = (1 - distance / maxDistance) * 0.22;
          ctx.lineWidth = 0.5;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
    }
  }

  function loop() {
    frame += 1;
    particles.forEach((particle) => {
      particle.x += particle.vx;
      particle.y += particle.vy;
      if (particle.x < 0 || particle.x > width) particle.vx *= -1;
      if (particle.y < 0 || particle.y > height) particle.vy *= -1;
    });
    if (frame % 2 === 0) draw();
    raf = requestAnimationFrame(loop);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(raf);
    } else {
      loop();
    }
  });

  window.addEventListener(
    'resize',
    () => {
      resize();
    },
    { passive: true }
  );

  new MutationObserver(readColors).observe(root, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });

  readColors();
  resize();
  loop();
})();
