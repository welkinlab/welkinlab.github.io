(() => {
  const LANG_KEY = 'welkinlab_lang';
  const reducedMotionMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  let langSwapTimer = null;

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
      ? 'welkinlab — Yucheng · Product Manager & Indie Developer'
      : 'welkinlab — 予成 · Product Manager & Indie Developer';

    document.querySelectorAll('[data-zh][data-en]').forEach((el) => {
      el.textContent = isEn ? el.dataset.en : el.dataset.zh;
    });

    document.querySelectorAll('[data-zh-label][data-en-label]').forEach((el) => {
      el.setAttribute('aria-label', isEn ? el.dataset.enLabel : el.dataset.zhLabel);
    });

    const langBtn = document.getElementById('lang-toggle');
    if (langBtn) {
      langBtn.textContent = isEn ? '中文' : 'EN';
      langBtn.setAttribute('aria-label', isEn ? '切换到中文' : 'Switch to English');
    }
  }

  function triggerLangTransition() {
    if (reducedMotionMQ.matches) return;
    const root = document.documentElement;
    if (langSwapTimer) {
      clearTimeout(langSwapTimer);
      langSwapTimer = null;
    }
    root.classList.remove('is-lang-swapped');
    void root.offsetWidth;
    root.classList.add('is-lang-swapped');
    langSwapTimer = setTimeout(() => {
      root.classList.remove('is-lang-swapped');
      langSwapTimer = null;
    }, 240);
  }

  function applyFilter(filter, { animate = false } = {}) {
    const pills = document.querySelectorAll('.filter-pill');
    pills.forEach((btn) => {
      const active = btn.dataset.filter === filter;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    const noteItems = document.querySelectorAll('.note-item');
    const matches = (el) => {
      if (filter === 'all') return true;
      const cats = (el.dataset.categories || '').split(/\s+/).filter(Boolean);
      return cats.includes(filter);
    };

    const shouldAnimate = animate && !reducedMotionMQ.matches;
    let visibleIndex = 0;

    noteItems.forEach((item) => {
      const show = matches(item);
      item.hidden = !show;
      item.classList.remove('is-filter-enter');
      item.style.removeProperty('--filter-delay');

      if (show) {
        if (animate) {
          item.classList.add('is-revealed', 'is-settled');
        }
        if (shouldAnimate) {
          const delay = Math.min(visibleIndex * 40, 160);
          item.style.setProperty('--filter-delay', `${delay}ms`);
          void item.offsetWidth;
          item.classList.add('is-filter-enter');
          const cleanup = () => {
            item.classList.remove('is-filter-enter');
            item.style.removeProperty('--filter-delay');
          };
          item.addEventListener('animationend', cleanup, { once: true });
          setTimeout(cleanup, delay + 340);
        }
        visibleIndex += 1;
      }
    });
  }

  function initRevealMotion() {
    const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));
    if (!revealEls.length) {
      return { revealScreen: () => {} };
    }

    function markAllImmediate() {
      document.documentElement.classList.remove('js-motion');
      revealEls.forEach((el) => {
        el.classList.add('is-revealed', 'is-settled');
      });
    }

    if (reducedMotionMQ.matches || !('IntersectionObserver' in window)) {
      markAllImmediate();
      return { revealScreen: () => {} };
    }

    document.documentElement.classList.add('js-motion');

    const settleTimers = new WeakMap();

    function settleEl(el) {
      if (el.classList.contains('is-settled')) return;
      const timer = settleTimers.get(el);
      if (timer) {
        clearTimeout(timer);
        settleTimers.delete(el);
      }
      el.classList.add('is-settled');
    }

    function revealEl(el) {
      if (!el || el.classList.contains('is-revealed')) return;
      el.classList.add('is-revealed');

      const stagger = Number(el.dataset.stagger || 0);
      const baseDur = el.dataset.reveal === 'hero' ? 480 : 540;
      const totalMs = baseDur + stagger * 60 + 80;

      const onEnd = (e) => {
        if (e.target === el && e.propertyName === 'opacity') {
          el.removeEventListener('transitionend', onEnd);
          settleEl(el);
        }
      };
      el.addEventListener('transitionend', onEnd);

      const timer = setTimeout(() => {
        el.removeEventListener('transitionend', onEnd);
        settleEl(el);
      }, totalMs);
      settleTimers.set(el, timer);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
            revealEl(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.06,
        rootMargin: '0px 0px -4% 0px',
      }
    );

    const immediateQueue = [];
    const vh = window.innerHeight || 900;

    revealEls.forEach((el) => {
      const rect = el.getBoundingClientRect();
      const inInitialView = rect.top < vh * 0.96;
      const isHeroAtTop = el.dataset.reveal === 'hero' && window.scrollY < vh * 0.6;
      if (inInitialView || isHeroAtTop) {
        immediateQueue.push(el);
      } else {
        observer.observe(el);
      }
    });

    if (immediateQueue.length) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          immediateQueue.forEach((el) => revealEl(el));
        });
      });

      // Failsafe so above-the-fold content never stalls even if rAF is throttled
      setTimeout(() => {
        immediateQueue.forEach((el) => revealEl(el));
      }, 900);
    }

    const onReducedMotionChange = (e) => {
      if (e.matches) {
        observer.disconnect();
        markAllImmediate();
      }
    };

    if (typeof reducedMotionMQ.addEventListener === 'function') {
      reducedMotionMQ.addEventListener('change', onReducedMotionChange);
    } else if (typeof reducedMotionMQ.addListener === 'function') {
      reducedMotionMQ.addListener(onReducedMotionChange);
    }

    function revealScreen(screenEl) {
      if (!screenEl) return;
      screenEl.querySelectorAll('[data-reveal]').forEach((el) => {
        revealEl(el);
        observer.unobserve(el);
      });
    }

    return { revealScreen };
  }

  document.addEventListener('DOMContentLoaded', () => {
    let currentLang = getInitialLang();
    applyLang(currentLang);
    applyFilter('all', { animate: false });

    const { revealScreen } = initRevealMotion();

    const langBtn = document.getElementById('lang-toggle');
    if (langBtn) {
      langBtn.addEventListener('click', () => {
        currentLang = currentLang === 'zh' ? 'en' : 'zh';
        try {
          localStorage.setItem(LANG_KEY, currentLang);
        } catch (_) {}
        applyLang(currentLang);
        triggerLangTransition();
      });
    }

    document.querySelectorAll('.filter-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        applyFilter(btn.dataset.filter || 'all', { animate: true });
      });
    });

    initFullPageScroll(revealScreen);
  });

  function initFullPageScroll(revealScreen) {
    const screens = Array.from(document.querySelectorAll('.snap-screen'));
    const dotsNav = document.querySelector('.page-dots');
    const dots = Array.from(document.querySelectorAll('.page-dot'));
    if (!screens.length) return;

    const desktopMQ = window.matchMedia('(min-width: 861px)');

    let activeIndex = 0;
    let isAnimating = false;
    let animFrameId = null;
    let animEndTime = 0;
    let lastWheelTime = 0;
    let prevAbsDelta = 0;
    let inertiaLocked = false;
    let lockedDir = 0;

    function getScreenTop(screen) {
      return Math.round(screen.getBoundingClientRect().top + window.scrollY);
    }

    function computeActiveIndex() {
      const midY = window.scrollY + window.innerHeight * 0.45;
      let best = 0;
      for (let i = 0; i < screens.length; i += 1) {
        if (getScreenTop(screens[i]) <= midY) {
          best = i;
        }
      }
      return best;
    }

    function updateIndicators(index, { triggerReveal = true } = {}) {
      activeIndex = index;
      dots.forEach((dot, i) => {
        const isCurrent = i === index;
        dot.classList.toggle('is-active', isCurrent);
        dot.setAttribute('aria-current', isCurrent ? 'true' : 'false');
      });
      if (dotsNav) {
        const activeScreen = screens[index];
        dotsNav.classList.toggle('is-on-dark', activeScreen && activeScreen.id === 'footer');
      }
      if (triggerReveal && typeof revealScreen === 'function') {
        for (let i = 0; i <= index; i += 1) {
          revealScreen(screens[i]);
        }
      }
    }

    function easeInOutQuart(t) {
      return t < 0.5
        ? 8 * t * t * t * t
        : 1 - Math.pow(-2 * t + 2, 4) / 2;
    }

    function goToScreen(targetIndex, { instant = false } = {}) {
      const clamped = Math.max(0, Math.min(screens.length - 1, targetIndex));
      const targetEl = screens[clamped];
      if (!targetEl) return;

      const targetY = getScreenTop(targetEl);
      const startY = window.scrollY;
      const distance = targetY - startY;

      updateIndicators(clamped);

      if (Math.abs(distance) < 2) {
        return;
      }

      if (animFrameId) {
        cancelAnimationFrame(animFrameId);
        animFrameId = null;
      }

      if (instant || reducedMotionMQ.matches) {
        window.scrollTo(0, targetY);
        return;
      }

      const root = document.documentElement;
      root.classList.add('is-snapping');
      isAnimating = true;

      const duration = 640;
      const startTime = performance.now();

      function step(now) {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / duration);
        const eased = easeInOutQuart(progress);
        window.scrollTo(0, Math.round(startY + distance * eased));

        if (progress < 1) {
          animFrameId = requestAnimationFrame(step);
        } else {
          animFrameId = null;
          window.scrollTo(0, targetY);
          isAnimating = false;
          animEndTime = performance.now();
          requestAnimationFrame(() => {
            root.classList.remove('is-snapping');
          });
        }
      }

      animFrameId = requestAnimationFrame(step);
    }

    function canScrollInside(screen, dir) {
      const vh = window.innerHeight;
      if (screen.scrollHeight <= vh + 8) return false;
      const rect = screen.getBoundingClientRect();
      if (dir > 0 && rect.bottom > vh + 4) return true;
      if (dir < 0 && rect.top < -4) return true;
      return false;
    }

    window.addEventListener(
      'wheel',
      (e) => {
        if (!desktopMQ.matches || reducedMotionMQ.matches) return;
        if (e.ctrlKey || e.metaKey) return;
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;

        let dy = e.deltaY;
        if (e.deltaMode === 1) dy *= 32;
        else if (e.deltaMode === 2) dy *= window.innerHeight;

        const absDy = Math.abs(dy);
        if (absDy < 4) return;

        const dir = dy > 0 ? 1 : -1;
        const now = performance.now();
        const gap = now - lastWheelTime;
        lastWheelTime = now;

        if (isAnimating) {
          e.preventDefault();
          prevAbsDelta = absDy;
          return;
        }

        // 过滤 macOS 触控板惯性尾流，防止一次滑动连跳两屏
        if (inertiaLocked) {
          const isNewDeliberateFlick =
            gap > 140 ||
            (now - animEndTime > 120 && (dir !== lockedDir || absDy > prevAbsDelta * 1.45 + 10));

          if (!isNewDeliberateFlick) {
            e.preventDefault();
            prevAbsDelta = absDy;
            return;
          }
          inertiaLocked = false;
        }

        const currentIdx = computeActiveIndex();
        const currentScreen = screens[currentIdx];

        if (canScrollInside(currentScreen, dir)) {
          prevAbsDelta = absDy;
          return;
        }

        const nextIdx = currentIdx + dir;
        if (nextIdx < 0 || nextIdx >= screens.length) {
          prevAbsDelta = absDy;
          return;
        }

        e.preventDefault();
        inertiaLocked = true;
        lockedDir = dir;
        prevAbsDelta = absDy;
        goToScreen(nextIdx);
      },
      { passive: false }
    );

    window.addEventListener('keydown', (e) => {
      if (!desktopMQ.matches) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const tag = document.activeElement ? document.activeElement.tagName : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' ||
          (document.activeElement && document.activeElement.isContentEditable)) {
        return;
      }

      let target = null;
      const currentIdx = computeActiveIndex();

      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        if (!canScrollInside(screens[currentIdx], 1)) target = currentIdx + 1;
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        if (!canScrollInside(screens[currentIdx], -1)) target = currentIdx - 1;
      } else if (e.key === ' ' && tag !== 'BUTTON' && tag !== 'A') {
        const dir = e.shiftKey ? -1 : 1;
        if (!canScrollInside(screens[currentIdx], dir)) target = currentIdx + dir;
      } else if (e.key === 'Home') {
        target = 0;
      } else if (e.key === 'End') {
        target = screens.length - 1;
      }

      if (target !== null && target >= 0 && target < screens.length && target !== currentIdx) {
        e.preventDefault();
        goToScreen(target);
      }
    });

    // 右侧分屏圆点点击跳转
    dots.forEach((dot) => {
      dot.addEventListener('click', () => {
        const idx = Number(dot.dataset.screenTarget);
        if (!Number.isNaN(idx)) {
          goToScreen(idx);
        }
      });
    });

    // 顶部导航锚点跳转走同一套分屏平滑动画
    const hashToIndex = {
      '#top': 0,
      '#featured': 0,
      '#notes': 1,
      '#footer': 2,
    };

    document.querySelectorAll('a[href^="#"]').forEach((link) => {
      const hash = link.getAttribute('href');
      if (hash && Object.prototype.hasOwnProperty.call(hashToIndex, hash)) {
        link.addEventListener('click', (e) => {
          if (!desktopMQ.matches) return;
          e.preventDefault();
          goToScreen(hashToIndex[hash]);
          if (history.replaceState) {
            history.replaceState(null, '', hash === '#top' ? window.location.pathname : hash);
          }
        });
      }
    });

    let scrollTicking = false;
    window.addEventListener(
      'scroll',
      () => {
        if (isAnimating || scrollTicking) return;
        scrollTicking = true;
        requestAnimationFrame(() => {
          updateIndicators(computeActiveIndex(), { triggerReveal: false });
          scrollTicking = false;
        });
      },
      { passive: true }
    );

    window.addEventListener('resize', () => {
      if (!isAnimating) {
        updateIndicators(computeActiveIndex(), { triggerReveal: false });
      }
    });

    updateIndicators(computeActiveIndex(), { triggerReveal: false });
  }
})();
