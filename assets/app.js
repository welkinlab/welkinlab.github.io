(() => {
  const LANG_KEY = 'welkinlab_lang';

  function getInitialLang() {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      if (saved === 'en' || saved === 'zh') return saved;
    } catch (_) {}
    return 'zh';
  }

  function applyLang(lang) {
    const isEn = lang === 'en';
    document.documentElement.lang = isEn ? 'en' : 'zh-CN';
    document.title = isEn
      ? 'welkinlab — Wu Si · Product Manager & Indie Developer'
      : 'welkinlab — 伍肆 · Product Manager & Indie Developer';

    document.querySelectorAll('[data-zh][data-en]').forEach((el) => {
      el.textContent = isEn ? el.dataset.en : el.dataset.zh;
    });

    const langBtn = document.getElementById('lang-toggle');
    if (langBtn) {
      langBtn.textContent = isEn ? '中文' : 'EN';
      langBtn.setAttribute('aria-label', isEn ? '切换到中文' : 'Switch to English');
    }
  }

  function applyFilter(filter) {
    const pills = document.querySelectorAll('.filter-pill');
    pills.forEach((btn) => {
      const active = btn.dataset.filter === filter;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    const hero = document.getElementById('hero-featured');
    const featuredGrid = document.getElementById('featured-grid');
    const railItems = document.querySelectorAll('.rail-item');
    const noteItems = document.querySelectorAll('.note-item');

    const matches = (el) => {
      if (filter === 'all') return true;
      const cats = (el.dataset.categories || '').split(/\s+/).filter(Boolean);
      return cats.includes(filter);
    };

    const heroVisible = hero ? matches(hero) : false;
    if (hero) {
      hero.hidden = !heroVisible;
    }
    if (featuredGrid) {
      featuredGrid.classList.toggle('is-filtered', !heroVisible);
    }

    railItems.forEach((item) => {
      item.hidden = !matches(item);
    });

    noteItems.forEach((item) => {
      item.hidden = !matches(item);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    let currentLang = getInitialLang();
    applyLang(currentLang);
    applyFilter('all');

    const langBtn = document.getElementById('lang-toggle');
    if (langBtn) {
      langBtn.addEventListener('click', () => {
        currentLang = currentLang === 'zh' ? 'en' : 'zh';
        try {
          localStorage.setItem(LANG_KEY, currentLang);
        } catch (_) {}
        applyLang(currentLang);
      });
    }

    document.querySelectorAll('.filter-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        applyFilter(btn.dataset.filter || 'all');
      });
    });
  });
})();
