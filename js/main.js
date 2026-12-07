/**
 * Haseelah (حصيلة) — Main Client JavaScript
 * Pure Vanilla JS: App Config, APK Download Handler, Scroll Reveal Animations,
 * Bilingual (AR/EN) Engine, Responsive Menu, Interactive Mockup Showcase
 */

// Single centralized configuration for APK downloads & release metadata
const APP_CONFIG = {
  apkUrl: "", // Paste Cloudflare R2 direct APK link here later
  version: "v1.0.0",
  size: "قريباً",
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
        threshold: 0.12,
        rootMargin: '0px 0px -36px 0px'
      }
    );

    revealEls.forEach((el) => observer.observe(el));
  }
  setupScrollReveal();

  // --- 5. Automatic Screenshot Fallback Handler ---
  document.querySelectorAll('.device-real-img').forEach((img) => {
    if (img.complete && img.naturalWidth === 0) {
      img.classList.add('is-missing');
    }
    img.addEventListener('error', () => {
      img.classList.add('is-missing');
    });
  });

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
          { title: 'شرح كتاب التوحيد — الشريط الأول', sub: 'الشيخ صالح الفوزان • 45 دقيقة', icon: 'audio' },
          { title: 'تفسير جزء عم — سورة النبأ', sub: 'الشيخ ابن عثيمين رحمه الله • 32 دقيقة', icon: 'audio' },
          { title: 'الأربعون النووية — الحديث الأول', sub: 'الشيخ عبدالمحسن العباد • 28 دقيقة', icon: 'audio' }
        ]
      },
      en: {
        badge: 'Offline Audio Library',
        items: [
          { title: 'Kitab At-Tawheed — Lesson 1', sub: 'Sheikh Saleh Al-Fawzan • 45 mins', icon: 'audio' },
          { title: 'Tafseer Juz Amma — An-Naba', sub: 'Sheikh Ibn Uthaymeen • 32 mins', icon: 'audio' },
          { title: 'The 40 Nawawi Hadiths — #1', sub: 'Sheikh Abdul-Muhsin Al-Abbad • 28 mins', icon: 'audio' }
        ]
      }
    },
    schedules: {
      ar: {
        badge: 'جداول الدروس الأسبوعية',
        items: [
          { title: 'درس السبت: صحيح البخاري', sub: 'جامع الصديق • بعد صلاة المغرب', icon: 'calendar' },
          { title: 'درس الاثنين: بلوغ المرام', sub: 'جامع الخير • بعد صلاة العشاء', icon: 'calendar' },
          { title: 'محاضرة عامة: فضل طلب العلم', sub: 'جامع الرحمن • الجمعة بعد العصر', icon: 'calendar' }
        ]
      },
      en: {
        badge: 'Weekly Lesson Schedules',
        items: [
          { title: 'Saturday: Sahih Al-Bukhari', sub: 'Al-Siddiq Mosque • After Maghrib', icon: 'calendar' },
          { title: 'Monday: Bulugh Al-Maram', sub: 'Al-Khair Mosque • After Isha', icon: 'calendar' },
          { title: 'Public Lecture: Seeking Knowledge', sub: 'Al-Rahman Mosque • Friday After Asr', icon: 'calendar' }
        ]
      }
    },
    mosques: {
      ar: {
        badge: 'المساجد والمشايخ المعتمدون',
        items: [
          { title: 'جامع الصديق — المنصورة', sub: 'دروس يومية ومصلى للنساء', icon: 'mosque' },
          { title: 'جامع الرحمن — خور مكسر', sub: 'سلاسل الفقه والتفسير الأسبوعية', icon: 'mosque' },
          { title: 'جامع التقوى — زنجبار', sub: 'محاضرات ودورات علمية موسمية', icon: 'mosque' }
        ]
      },
      en: {
        badge: 'Verified Mosques & Scholars',
        items: [
          { title: 'Al-Siddiq Mosque — Al-Mansoora', sub: 'Daily lessons & dedicated facilities', icon: 'mosque' },
          { title: 'Al-Rahman Mosque — Khormaksar', sub: 'Weekly Fiqh & Tafseer series', icon: 'mosque' },
          { title: 'Al-Taqwa Mosque — Zinjibar', sub: 'Seasonal scientific lectures', icon: 'mosque' }
        ]
      }
    },
    prayers: {
      ar: {
        badge: 'مواقيت الصلاة الدقيقة',
        items: [
          { title: 'صلاة الفجر', sub: '04:52 ص • الأذان والإقامة', icon: 'clock' },
          { title: 'صلاة الظهر', sub: '11:48 ص • الأذان والإقامة', icon: 'clock' },
          { title: 'صلاة العصر', sub: '02:55 م • الأذان والإقامة', icon: 'clock' }
        ]
      },
      en: {
        badge: 'Accurate Prayer Times',
        items: [
          { title: 'Fajr Prayer', sub: '04:52 AM • Adhan & Iqama', icon: 'clock' },
          { title: 'Dhuhr Prayer', sub: '11:48 AM • Adhan & Iqama', icon: 'clock' },
          { title: 'Asr Prayer', sub: '02:55 PM • Adhan & Iqama', icon: 'clock' }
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
