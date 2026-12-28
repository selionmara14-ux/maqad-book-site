document.documentElement.classList.add('js');

const header = document.getElementById('site-head');
const navToggle = document.querySelector('.nav-toggle');
const nav = document.getElementById('site-nav');
const toTop = document.querySelector('.to-top');
const progressBar = document.getElementById('progress-bar');
const filterStatus = document.getElementById('filter-status');
const hero = document.querySelector('.hero');
const heroImage = document.querySelector('.hero-art img');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function closeNav() {
  if (!header) return;
  header.classList.remove('nav-open');
  if (navToggle) {
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'فتح القائمة');
  }
}

if (header && navToggle && nav) {
  navToggle.addEventListener('click', () => {
    const open = header.classList.toggle('nav-open');
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    navToggle.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
  });

  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) closeNav();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeNav();
  });
}

function handleScroll() {
  const top = window.scrollY || document.documentElement.scrollTop;

  if (header) header.classList.toggle('is-scrolled', top > 6);
  if (toTop) toTop.classList.toggle('is-visible', top > 520);

  if (progressBar) {
    const height = document.documentElement.scrollHeight - window.innerHeight;
    const value = height > 0 ? Math.min(100, Math.max(0, (top / height) * 100)) : 0;
    progressBar.style.width = value + '%';
  }

  if (heroImage && hero) {
    if (reduceMotion.matches || window.innerWidth < 961) {
      heroImage.style.transform = '';
    } else {
      const offset = Math.max(-46, Math.min(46, -hero.getBoundingClientRect().top * 0.07));
      heroImage.style.transform = 'translate3d(0,' + offset.toFixed(2) + 'px,0)';
    }
  }
}

let frame = null;

function onScroll() {
  if (frame !== null) return;
  frame = window.requestAnimationFrame(() => {
    frame = null;
    handleScroll();
  });
}

window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', onScroll);
handleScroll();

if (toTop) {
  toTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

const revealItems = document.querySelectorAll('.reveal');

if (revealItems.length) {
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }
}

const counters = document.querySelectorAll('[data-count]');

function runCounter(element) {
  const target = Number(element.dataset.count) || 0;

  if (reduceMotion.matches) {
    element.textContent = target.toLocaleString('ar-EG');
    return;
  }

  const duration = 1300;
  const start = window.performance.now();

  function tick(now) {
    const progress = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    element.textContent = Math.round(target * eased).toLocaleString('ar-EG');
    if (progress < 1) window.requestAnimationFrame(tick);
  }

  window.requestAnimationFrame(tick);
}

if (counters.length) {
  if ('IntersectionObserver' in window) {
    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          runCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });

    counters.forEach((counter) => counterObserver.observe(counter));
  } else {
    counters.forEach(runCounter);
  }
}

const chapters = document.querySelectorAll('.chapter');

if (chapters.length) {
  chapters.forEach((chapter) => {
    const button = chapter.querySelector('.chapter-btn');
    const panel = chapter.querySelector('.chapter-panel');

    if (!button || !panel) return;

    button.addEventListener('click', () => {
      const wasOpen = chapter.classList.contains('is-open');

      chapters.forEach((other) => {
        const otherButton = other.querySelector('.chapter-btn');
        const otherPanel = other.querySelector('.chapter-panel');
        other.classList.remove('is-open');
        if (otherButton) otherButton.setAttribute('aria-expanded', 'false');
        if (otherPanel) otherPanel.hidden = true;
      });

      if (!wasOpen) {
        chapter.classList.add('is-open');
        button.setAttribute('aria-expanded', 'true');
        panel.hidden = false;
      }
    });
  });
}

function formatCount(count) {
  const number = count.toLocaleString('ar-EG');
  if (count === 1) return 'اقتباس واحد';
  if (count === 2) return 'اقتباسان';
  if (count >= 3 && count <= 10) return number + ' اقتباسات';
  return number + ' اقتباسًا';
}

const chips = document.querySelectorAll('.chip[data-filter]');
const quoteCards = document.querySelectorAll('.quote-card');

function updateStatus() {
  if (!filterStatus) return;
  const visible = document.querySelectorAll('.quote-card:not(.is-hidden)').length;
  filterStatus.textContent = formatCount(visible);
}

if (chips.length && quoteCards.length) {
  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      chips.forEach((other) => {
        const active = other === chip;
        other.classList.toggle('is-active', active);
        other.setAttribute('aria-pressed', active ? 'true' : 'false');
      });

      const filter = chip.dataset.filter;

      quoteCards.forEach((card) => {
        const show = filter === 'all' || card.dataset.tag === filter;
        card.classList.toggle('is-hidden', !show);
      });

      updateStatus();
    });
  });

  updateStatus();
}

function fallbackCopy(text) {
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.top = '-1000px';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();

  let done = false;
  try {
    done = document.execCommand('copy');
  } catch (error) {
    done = false;
  }

  document.body.removeChild(area);
  return done;
}

function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text).then(() => true).catch(() => fallbackCopy(text));
  }
  return Promise.resolve(fallbackCopy(text));
}

document.querySelectorAll('.copy-btn').forEach((button) => {
  button.addEventListener('click', () => {
    const card = button.closest('.quote-card');
    const text = card ? card.querySelector('.quote-text') : null;
    const label = button.querySelector('span');

    if (!text || !label) return;

    copyText(text.textContent.trim()).then((done) => {
      button.classList.toggle('is-done', done);
      label.textContent = done ? 'تم النسخ' : 'تعذّر النسخ';
      window.setTimeout(() => {
        button.classList.remove('is-done');
        label.textContent = 'نسخ';
      }, 2000);
    });
  });
});

document.querySelectorAll('[data-year]').forEach((item) => {
  item.textContent = String(new Date().getFullYear());
});

(function () {
  if (!('serviceWorker' in navigator)) return;
  var hadController = !!navigator.serviceWorker.controller;
  var refreshing = false;
  navigator.serviceWorker.addEventListener('controllerchange', function () {
    if (!hadController || refreshing) return;
    refreshing = true;
    window.location.reload();
  });
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('./sw.js', { scope: './' }).then(function (registration) {
      registration.update();
      var last = Date.now();
      document.addEventListener('visibilitychange', function () {
        if (document.visibilityState !== 'visible') return;
        if (Date.now() - last < 1800000) return;
        last = Date.now();
        registration.update();
      });
    }).catch(function () {});
  });
})();
