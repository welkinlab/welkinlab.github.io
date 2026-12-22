(() => {
  const root = document.documentElement;
  const savedTheme = localStorage.getItem('welkinlab-theme');
  const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
  const initialTheme = savedTheme || (prefersLight ? 'light' : 'dark');
  root.dataset.theme = initialTheme;

  const savedLang = localStorage.getItem('welkinlab-lang');
  const initialLang = savedLang || (navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en');
  root.dataset.lang = initialLang;

  function applyLang(lang) {
    root.dataset.lang = lang;
    root.lang = lang === 'zh' ? 'zh-CN' : 'en';
    localStorage.setItem('welkinlab-lang', lang);
    document.querySelectorAll('[data-zh][data-en]').forEach((el) => {
      el.textContent = el.dataset[lang];
    });
    const langBtn = document.getElementById('lang-toggle');
    if (langBtn) langBtn.textContent = lang === 'zh' ? 'EN' : '中文';
  }

  function applyTheme(theme) {
    root.dataset.theme = theme;
    localStorage.setItem('welkinlab-theme', theme);
    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) themeBtn.textContent = theme === 'dark' ? '☀︎ Light' : '☾ Dark';
  }

  window.addEventListener('DOMContentLoaded', () => {
    applyLang(initialLang);
    applyTheme(initialTheme);

    document.getElementById('lang-toggle')?.addEventListener('click', () => {
      applyLang(root.dataset.lang === 'zh' ? 'en' : 'zh');
    });

    document.getElementById('theme-toggle')?.addEventListener('click', () => {
      applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
    });

    // Screenshot tabs
    document.querySelectorAll('[data-shot-group]').forEach((group) => {
      const img = group.querySelector('[data-shot-img]');
      const tabs = group.querySelectorAll('[data-shot-src]');
      tabs.forEach((tab) => {
        tab.addEventListener('click', () => {
          tabs.forEach((t) => t.setAttribute('aria-selected', 'false'));
          tab.setAttribute('aria-selected', 'true');
          if (img) {
            img.src = tab.dataset.shotSrc;
            img.alt = tab.textContent.trim();
          }
        });
      });
    });

    // Copy buttons
    document.querySelectorAll('[data-copy]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(btn.dataset.copy);
          const old = btn.textContent;
          btn.textContent = root.dataset.lang === 'zh' ? '已复制 ✓' : 'Copied ✓';
          setTimeout(() => (btn.textContent = old), 1600);
        } catch {
          // ignore
        }
      });
    });
  });
})();
