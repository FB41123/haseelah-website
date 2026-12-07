/**
 * Haseelah (حصيلة) — Main Client JavaScript
 * Pure Vanilla JS: App Config, APK Download Handler, Scroll Reveal Animations,
 * Interactive 6-Screen App Tour, Bilingual (AR/EN) Engine & Mobile Nav
 */

// Single centralized configuration for APK downloads & release metadata
const APP_CONFIG = {
  apkUrl: "https://pub-10244a3ee51847439e0f496f0948e97c.r2.dev/releases/Hasselah_V1.0.0.apk",
  version: "v1.0.0",
  size: "28.26 MB",
  minAndroid: "Android 8.0+"
};

(function () {
  'use strict';

  // --- 1. Language & Internationalization ---
  const DEFAULT_LANG = 'ar';
  const STORAGE_KEY = 'haseelah_lang';

  function getInitialLang() {
    const urlParams = new URLSearchParams(window.location.search);
    const urlLang = urlParams.get('lang');
    if (urlLang === 'ar' || urlLang === 'en') {
      return urlLang;
    }
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'ar' || saved === 'en') {
      return saved;
    }
    return DEFAULT_LANG;
  }

  function setLanguage(lang) {
    const isAr = lang === 'ar';
    document.documentElement.lang = lang;
    document.documentElement.dir = isAr ? 'rtl' : 'ltr';
    localStorage.setItem(STORAGE_KEY, lang);

    const translatableElements = document.querySelectorAll('[data-ar][data-en]');
    translatableElements.forEach((el) => {
      const text = isAr ? el.getAttribute('data-ar') : el.getAttribute('data-en');
      if (text !== null) {
        if (el.dataset.allowHtml === 'true') {
          el.innerHTML = text;
        } else {
          el.textContent = text;
        }
      }
    });

    document.querySelectorAll('[data-ar-placeholder][data-en-placeholder]').forEach((el) => {
      el.placeholder = isAr ? el.getAttribute('data-ar-placeholder') : el.getAttribute('data-en-placeholder');
    });

    document.querySelectorAll('[data-ar-title][data-en-title]').forEach((el) => {
      el.title = isAr ? el.getAttribute('data-ar-title') : el.getAttribute('data-en-title');
    });

    const langBtns = document.querySelectorAll('.lang-toggle-btn');
    langBtns.forEach((btn) => {
      const label = btn.querySelector('.lang-label');
      if (label) {
        label.textContent = isAr ? 'English' : 'العربية';
      }
    });

    // Legal page split tabs
    const legalArTab = document.getElementById('legal-tab-ar');
    const legalEnTab = document.getElementById('legal-tab-en');
    const legalArContent = document.getElementById('legal-content-ar');
    const legalEnContent = document.getElementById('legal-content-en');

    if (legalArTab && legalEnTab && legalArContent && legalEnContent) {
      if (isAr) {
        legalArTab.classList.add('active');
        legalEnTab.classList.remove('active');
        legalArContent.style.display = 'block';
        legalEnContent.style.display = 'none';
      } else {
        legalEnTab.classList.add('active');
        legalArTab.classList.remove('active');
        legalEnContent.style.display = 'block';
        legalArContent.style.display = 'none';
      }
    }

    syncAppConfigLabels(isAr);
    window.dispatchEvent(new CustomEvent('haseelah:langchange', { detail: { lang } }));
  }

  function syncAppConfigLabels(isAr) {
    const versionEl = document.getElementById('app-version-label');
    const sizeEl = document.getElementById('app-size-label');
    const androidEl = document.getElementById('app-min-android-label');

    if (versionEl) {
      versionEl.textContent = isAr
        ? `الإصدار: ${APP_CONFIG.version}`
        : `Version: ${APP_CONFIG.version}`;
    }
    if (sizeEl) {
      const displaySize =
        !isAr && APP_CONFIG.size === 'قريباً' ? 'Soon' : APP_CONFIG.size;
      sizeEl.textContent = isAr ? `الحجم: ${displaySize}` : `Size: ${displaySize}`;
    }
    if (androidEl) {
      androidEl.textContent = APP_CONFIG.minAndroid;
    }
  }

  // --- 2. APK Download Wiring & Friendly Coming-Soon Modal ---
  function setupApkDownloads() {
    const downloadBtns = document.querySelectorAll('.js-apk-download');
    const modal = document.getElementById('apk-coming-soon-modal');
    const closeModalBtn = document.getElementById('apk-modal-close-btn');

    function openModal() {
      if (modal) {
        modal.classList.add('open');
        modal.setAttribute('aria-hidden', 'false');
      }
    }

    function closeModal() {
      if (modal) {
        modal.classList.remove('open');
        modal.setAttribute('aria-hidden', 'true');
      }
    }

    if (closeModalBtn) {
      closeModalBtn.addEventListener('click', closeModal);
    }

    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('open')) {
          closeModal();
        }
      });
    }

    const url = (APP_CONFIG.apkUrl || '').trim();
    downloadBtns.forEach((btn) => {
      if (url.length > 0) {
        btn.setAttribute('href', url);
        btn.setAttribute('download', '');
        btn.setAttribute('rel', 'noopener noreferrer');
      } else {
        btn.setAttribute('href', '#download');
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          openModal();
        });
      }
    });
  }

  // --- 3. Initialize Language on Load ---
  const currentLang = getInitialLang();
  setLanguage(currentLang);
  setupApkDownloads();

  window.toggleHaseelahLang = function () {
    const active = document.documentElement.lang;
    const next = active === 'ar' ? 'en' : 'ar';
    setLanguage(next);
  };

  // --- 4. IntersectionObserver Scroll-Reveal Animations ---
  function setupScrollReveal() {
    const revealEls = document.querySelectorAll('[data-reveal]');
    if (revealEls.length === 0) return;

    if (!('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -30px 0px'
      }
    );

    revealEls.forEach((el) => observer.observe(el));
  }
  setupScrollReveal();

  // --- 5. Interactive 6-Screen App Tour Navigation ---
  function setupAppTour() {
    const track = document.getElementById('tour-track');
    const pills = document.querySelectorAll('.tour-pill');
    const slides = document.querySelectorAll('.tour-slide');
    const prevBtn = document.getElementById('tour-prev');
    const nextBtn = document.getElementById('tour-next');

    if (!track || slides.length === 0) return;

    let activeIndex = 0;

    function selectSlide(idx, shouldScroll) {
      activeIndex = Math.max(0, Math.min(slides.length - 1, idx));
      pills.forEach((p, i) => p.classList.toggle('active', i === activeIndex));
      slides.forEach((s, i) => s.classList.toggle('is-focused', i === activeIndex));

      if (shouldScroll) {
        slides[activeIndex].scrollIntoView({
          behavior: 'smooth',
          inline: 'center',
          block: 'nearest'
        });
      }
    }

    pills.forEach((pill, idx) => {
      pill.addEventListener('click', () => selectSlide(idx, true));
    });

    slides.forEach((slide, idx) => {
      slide.addEventListener('click', () => selectSlide(idx, true));
    });

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        const nextIdx = activeIndex > 0 ? activeIndex - 1 : slides.length - 1;
        selectSlide(nextIdx, true);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        const nextIdx = activeIndex < slides.length - 1 ? activeIndex + 1 : 0;
        selectSlide(nextIdx, true);
      });
    }

    selectSlide(0, false);
  }
  setupAppTour();

  // --- 6. Sticky Header on Scroll ---
  const header = document.querySelector('.site-header');
  if (header) {
    window.addEventListener(
      'scroll',
      () => {
        if (window.scrollY > 30) {
          header.classList.add('scrolled');
        } else {
          header.classList.remove('scrolled');
        }
      },
      { passive: true }
    );
  }

  // --- 7. Mobile Menu Navigation ---
  const mobileToggle = document.querySelector('.mobile-toggle');
  const navMenu = document.querySelector('.nav-menu');

  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('open');
      mobileToggle.setAttribute('aria-expanded', isOpen);
    });

    navMenu.querySelectorAll('.nav-link').forEach((link) => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
        mobileToggle.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('click', (e) => {
      if (!navMenu.contains(e.target) && !mobileToggle.contains(e.target)) {
        navMenu.classList.remove('open');
        mobileToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // --- 8. Interactive Showcase Tabs ---
  const showcaseData = {
    audio: {
      ar: {
        badge: 'مكتبة حرة دون اتصال',
        items: [
          { title: 'شرح كتاب التوحيد — المجلس الأول', sub: 'الشيخ د. عبد الله بن صالح • 45 دقيقة', icon: 'audio' },
          { title: 'تفسير جزء عمّ — سورة النبأ', sub: 'الشيخ محمد بن علي • 32 دقيقة', icon: 'audio' },
          { title: 'الأربعون النووية — الحديث الأول', sub: 'الشيخ أحمد بن سالم • 28 دقيقة', icon: 'audio' }
        ]
      },
      en: {
        badge: 'Offline Audio Library',
        items: [
          { title: 'Kitab At-Tawheed — Session 1', sub: 'Sheikh Dr. Abdullah bin Saleh • 45 mins', icon: 'audio' },
          { title: 'Tafseer Juz Amma — An-Naba', sub: 'Sheikh Mohammed bin Ali • 32 mins', icon: 'audio' },
          { title: 'The 40 Nawawi Hadiths — #1', sub: 'Sheikh Ahmed bin Salem • 28 mins', icon: 'audio' }
        ]
      }
    },
    schedules: {
      ar: {
        badge: 'جداول الدروس الأسبوعية',
        items: [
          { title: 'درس السبت: شرح كتاب التوحيد', sub: 'جامع الرحمن — المنصورة، عدن • بعد صلاة المغرب', icon: 'calendar' },
          { title: 'درس الأحد: دروس من رياض الصالحين', sub: 'جامع النور — خورمكسر، عدن • بعد صلاة العشاء', icon: 'calendar' },
          { title: 'محاضرة الثلاثاء: شرح بلوغ المرام', sub: 'جامع الخير — جعار، أبين • بعد صلاة المغرب', icon: 'calendar' }
        ]
      },
      en: {
        badge: 'Weekly Lesson Schedules',
        items: [
          { title: 'Saturday: Kitab At-Tawheed', sub: 'Al-Rahman Mosque, Aden • After Maghrib', icon: 'calendar' },
          { title: 'Sunday: Riyad As-Salihin', sub: 'Al-Noor Mosque, Aden • After Isha', icon: 'calendar' },
          { title: 'Tuesday: Bulugh Al-Maram', sub: 'Al-Khair Mosque, Abyan • After Maghrib', icon: 'calendar' }
        ]
      }
    },
    mosques: {
      ar: {
        badge: 'المساجد والمشايخ المعتمدون',
        items: [
          { title: 'جامع الرحمن — المنصورة، عدن', sub: 'الشيخ د. عبد الله بن صالح', icon: 'mosque' },
          { title: 'جامع النور — خورمكسر، عدن', sub: 'الشيخ محمد بن علي', icon: 'mosque' },
          { title: 'جامع الخير — جعار، أبين', sub: 'الشيخ سعيد باوزير', icon: 'mosque' }
        ]
      },
      en: {
        badge: 'Verified Mosques & Scholars',
        items: [
          { title: 'Al-Rahman Mosque — Al-Mansoora, Aden', sub: 'Sheikh Dr. Abdullah bin Saleh', icon: 'mosque' },
          { title: 'Al-Noor Mosque — Khormaksar, Aden', sub: 'Sheikh Mohammed bin Ali', icon: 'mosque' },
          { title: 'Al-Khair Mosque — Jaar, Abyan', sub: 'Sheikh Saeed Bawazir', icon: 'mosque' }
        ]
      }
    },
    prayers: {
      ar: {
        badge: 'مواقيت الصلاة الدقيقة',
        items: [
          { title: 'صلاة الفجر', sub: '04:55 ص • عدن', icon: 'clock' },
          { title: 'صلاة المغرب', sub: '05:35 م • عدن', icon: 'clock' },
          { title: 'صلاة العشاء', sub: '06:45 م • عدن', icon: 'clock' }
        ]
      },
      en: {
        badge: 'Accurate Prayer Times',
        items: [
          { title: 'Fajr Prayer', sub: '04:55 AM • Aden', icon: 'clock' },
          { title: 'Maghrib Prayer', sub: '05:35 PM • Aden', icon: 'clock' },
          { title: 'Isha Prayer', sub: '06:45 PM • Aden', icon: 'clock' }
        ]
      }
    }
  };

  function getSvgIcon(type) {
    if (type === 'audio') {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>';
    } else if (type === 'calendar') {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>';
    } else if (type === 'mosque') {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L9 7h6l-3-5z"></path><path d="M4 10v11h16V10l-8-5-8 5z"></path><path d="M9 21v-6a3 3 0 0 1 6 0v6"></path></svg>';
    } else {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>';
    }
  }

  function renderShowcasePreview(tabKey) {
    const previewContainer = document.getElementById('showcase-preview-content');
    if (!previewContainer) return;

    const lang = document.documentElement.lang || 'ar';
    const data = showcaseData[tabKey] ? showcaseData[tabKey][lang] : null;
    if (!data) return;

    let itemsHtml = '';
    data.items.forEach((item) => {
      itemsHtml += `
        <div class="preview-list-item">
          <div class="preview-list-icon">
            ${getSvgIcon(item.icon)}
          </div>
          <div class="preview-list-text">
            <div class="preview-list-name">${item.title}</div>
            <div class="preview-list-sub">${item.sub}</div>
          </div>
        </div>
      `;
    });

    previewContainer.innerHTML = `
      <div class="preview-badge-row">
        <span class="preview-pill">${data.badge}</span>
        <span style="font-size: 11px; color: var(--text-muted); font-weight: 600;">Haseelah App</span>
      </div>
      <div class="preview-list">
        ${itemsHtml}
      </div>
    `;
  }

  const showcaseTabs = document.querySelectorAll('.showcase-tab');
  if (showcaseTabs.length > 0) {
    showcaseTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        showcaseTabs.forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        const tabKey = tab.getAttribute('data-tab');
        renderShowcasePreview(tabKey);
      });
    });

    renderShowcasePreview('audio');

    window.addEventListener('haseelah:langchange', () => {
      const activeTab = document.querySelector('.showcase-tab.active');
      const tabKey = activeTab ? activeTab.getAttribute('data-tab') : 'audio';
      renderShowcasePreview(tabKey);
    });
  }

  // --- 9. Legal Page Dual Language Tabs ---
  const legalArBtn = document.getElementById('legal-tab-ar');
  const legalEnBtn = document.getElementById('legal-tab-en');
  if (legalArBtn && legalEnBtn) {
    legalArBtn.addEventListener('click', () => setLanguage('ar'));
    legalEnBtn.addEventListener('click', () => setLanguage('en'));
  }
})();
