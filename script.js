// One module failing (an unexpected page, an old browser) must not stop the modules after it.
const initSafely = (name, module) => {
    try { module.init(); } catch (err) { console.error(name + '.init failed', err); }
};

// ================================================
// SAFE STORAGE — localStorage can throw (private mode, blocked site data,
// sandboxed frames); a SecurityError must never stop the rest of the script.
// ================================================
const SafeStorage = {
    get(key) {
        try { return localStorage.getItem(key); } catch { return null; }
    },
    set(key, value) {
        try { localStorage.setItem(key, value); } catch { /* storage unavailable */ }
    }
};

// ================================================
// THEME TOGGLE (DARK/LIGHT MODE)
// ================================================
const ThemeManager = {
    toggle: document.getElementById('themeToggle'),

    init() {
        // Theme is set pre-paint by an inline <head> script (defaults to dark,
        // honours a saved choice). Here we just sync the toggle.
        this.toggle?.setAttribute('aria-pressed', String(document.documentElement.getAttribute('data-theme') === 'dark'));
        this.toggle?.addEventListener('click', () => this.toggleTheme());
    },

    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

        document.documentElement.setAttribute('data-theme', newTheme);
        SafeStorage.set('theme', newTheme);
        this.toggle?.setAttribute('aria-pressed', String(newTheme === 'dark'));

        // Add transition effect
        document.body.style.transition = 'background 0.3s ease, color 0.3s ease';
        setTimeout(() => {
            document.body.style.transition = '';
        }, 300);
    }
};

initSafely('ThemeManager', ThemeManager);

// ================================================
// LANGUAGE TOGGLE (PL/EN)
// ================================================
const LanguageManager = {
    toggle: document.getElementById('langToggle'),
    currentLang: 'pl',
    originals: new Map(),

    translations: [
        // [selector, englishText, isHTML]
        // Nav
        ['.skip-link', 'Skip to content'],
        ['.nav-links a[href="#projekty"]', 'Projects'],
        ['.nav-links a[href="#kontakt"]', 'Contact'],

        // Hero
        ['.greeting-text', "Hi, I'm"],
        ['.hero-cta .btn-primary span', 'See projects'],
        ['.hero-cta .btn-secondary', 'Contact'],

        // Hero tabs
        ['.hero-tab[data-tab="employment"]', 'Experience'],
        ['.hero-tab[data-tab="education"]', 'Education'],
        ['.hero-tab[data-tab="skills"]', 'Skills'],

        // Jobs, schools and skills translate via data-en attributes next to the Polish text.
        // Do not match list items here by position (:nth-child): a new entry would shift every title.

        // Section titles (Projekty, Kontakt) translate via data-en on their <h2>
    ],

    // Assistive-tech attribute strings (aria-label) the textContent toggle can't reach.
    attrTranslations: [
        ['.showcase-prev', 'aria-label', 'Poprzedni projekt', 'Previous project'],
        ['.showcase-next', 'aria-label', 'Nast\u0119pny projekt', 'Next project'],
        ['.showcase-dots', 'aria-label', 'Wyb\u00f3r projektu', 'Choose project'],
        ['.showcase-carousel', 'aria-label', 'Projekty', 'Projects'],
        ['#emailLink', 'aria-label', 'E-mail: poka\u017c adres', 'Email: reveal address'],
    ],

    init() {
        this.translations.forEach(([selector, , isHTML]) => {
            document.querySelectorAll(selector).forEach((el, i) => {
                const key = selector + '__' + i;
                this.originals.set(key, isHTML ? el.innerHTML : el.textContent);
            });
        });

        // Attribute-based translations: [data-en] (text) / [data-en-html] (markup).
        // Cleaner than selector lists for large blocks like the project showcase.
        this.dataEls = Array.from(document.querySelectorAll('[data-en], [data-en-html]'));
        this.dataEls.forEach(el => {
            const isHTML = el.hasAttribute('data-en-html');
            this.originals.set(el, isHTML ? el.innerHTML : el.textContent);
        });

        // Attributes: data-en-content (meta description), data-en-aria (aria-label), data-en-alt (img alt).
        // <title data-en> needs nothing extra: [data-en] above already covers it.
        this.attrEls = [
            ...Array.from(document.querySelectorAll('[data-en-content]'), el => [el, 'content', 'data-en-content']),
            ...Array.from(document.querySelectorAll('[data-en-aria]'), el => [el, 'aria-label', 'data-en-aria']),
            ...Array.from(document.querySelectorAll('[data-en-alt]'), el => [el, 'alt', 'data-en-alt']),
        ].map(([el, attr, enAttr]) => ({ el, attr, pl: el.getAttribute(attr), en: el.getAttribute(enAttr) }));

        const savedLang = SafeStorage.get('lang');
        if (savedLang === 'en') {
            this.setLanguage('en', false);
        }

        this.toggle?.addEventListener('click', () => this.toggleLanguage());
    },

    toggleLanguage() {
        this.setLanguage(this.currentLang === 'pl' ? 'en' : 'pl', true);
    },

    setLanguage(lang, save) {
        this.currentLang = lang;
        document.documentElement.lang = lang;

        // a revealed e-mail address replaces the translated "show address" text and label
        const emailDisplay = document.getElementById('emailDisplay');
        const emailLink = document.getElementById('emailLink');
        const emailRevealed = emailLink?.dataset.revealed === 'true';
        const isRevealedEmail = (el) => emailRevealed && (el === emailLink || el === emailDisplay);

        this.attrTranslations.forEach(([sel, attr, pl, en]) => {
            document.querySelectorAll(sel).forEach(el => {
                if (isRevealedEmail(el)) {
                    const address = emailDisplay?.textContent || '';
                    el.setAttribute(attr, (lang === 'en' ? 'Email: ' : 'E-mail: ') + address);
                    return;
                }
                el.setAttribute(attr, lang === 'en' ? en : pl);
            });
        });

        if (lang === 'en') {
            this.translations.forEach(([selector, enText, isHTML]) => {
                document.querySelectorAll(selector).forEach(el => {
                    if (isHTML) el.innerHTML = enText;
                    else el.textContent = enText;
                });
            });
            this.dataEls?.forEach(el => {
                if (isRevealedEmail(el)) return;
                if (el.hasAttribute('data-en-html')) el.innerHTML = el.getAttribute('data-en-html');
                else el.textContent = el.getAttribute('data-en');
            });
        } else {
            this.translations.forEach(([selector, , isHTML]) => {
                document.querySelectorAll(selector).forEach((el, i) => {
                    const key = selector + '__' + i;
                    const original = this.originals.get(key);
                    if (original !== undefined) {
                        if (isHTML) el.innerHTML = original;
                        else el.textContent = original;
                    }
                });
            });
            this.dataEls?.forEach(el => {
                const original = this.originals.get(el);
                if (original === undefined || isRevealedEmail(el)) return;
                if (el.hasAttribute('data-en-html')) el.innerHTML = original;
                else el.textContent = original;
            });
        }

        this.attrEls?.forEach(({ el, attr, pl, en }) => {
            if (isRevealedEmail(el)) return;
            const value = lang === 'en' ? en : pl;
            if (value !== null) el.setAttribute(attr, value);
        });

        // Home page only: elsewhere the hidden address has its own data-en text
        if (emailDisplay && !emailRevealed && !emailDisplay.hasAttribute('data-en')) {
            emailDisplay.textContent = lang === 'en' ? '[click]' : '[kliknij]';
        }

        this.updateToggle();
        document.dispatchEvent(new CustomEvent('languagechange', { detail: { lang: lang } }));
        if (save) SafeStorage.set('lang', lang);
    },

    updateToggle() {
        if (!this.toggle) return;
        if (this.currentLang === 'en') {
            this.toggle.classList.add('lang-en');
            this.toggle.setAttribute('aria-label', 'PL EN: prze\u0142\u0105cz na polski');
        } else {
            this.toggle.classList.remove('lang-en');
            this.toggle.setAttribute('aria-label', 'PL EN: switch to English');
        }
    }
};

initSafely('LanguageManager', LanguageManager);

// ================================================
// PERFORMANCE: Reduced motion detection
// ================================================
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ================================================
// MOBILE NAVIGATION
// ================================================
const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');

if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
        const open = navLinks.classList.toggle('active');
        navToggle.classList.toggle('active');
        navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    // Close mobile menu when clicking a link
    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            navToggle.classList.remove('active');
            navToggle.setAttribute('aria-expanded', 'false');
        });
    });
}

// ================================================
// SMOOTH SCROLL
// ================================================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        // Skip if href is just "#" or empty. Read at click time: #emailLink starts as "#" and
        // becomes mailto: once the address is revealed, which is no selector.
        if (!href || href === '#' || !href.startsWith('#')) return;

        let target;
        try {
            target = document.querySelector(href);
        } catch {
            // Invalid selector, let browser handle default behavior
            console.warn('Invalid anchor href:', href);
            return;
        }
        if (!target) return;

        e.preventDefault();
        target.scrollIntoView({
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
            block: 'start'
        });
        // Keep the URL in sync, as the default link behaviour would.
        if (location.hash !== href) {
            // Resolved against this document's own URL (not a <base href>), so it never leaves the page.
            try { history.pushState(null, '', location.pathname + location.search + href); } catch { /* e.g. sandboxed frame */ }
        }
        // Move focus to the target too (skip link, TOC), so keyboard and screen-reader
        // users continue from there. Non-focusable targets get a temporary tabindex="-1"
        // (no focus ring on the whole section), removed again once focus leaves.
        if (!target.matches('a[href], button, input, select, textarea, [tabindex]')) {
            target.setAttribute('tabindex', '-1');
            target.style.outline = 'none';
            target.addEventListener('blur', () => {
                target.removeAttribute('tabindex');
                target.style.removeProperty('outline');
            }, { once: true });
        }
        target.focus({ preventScroll: true });
    });
});


// ================================================
// ENHANCED SCROLL REVEAL ANIMATIONS
// ================================================
const ScrollAnimations = {
    init() {
        // No IntersectionObserver (very old browsers): show everything at once instead of stopping the script.
        if (!('IntersectionObserver' in window)) {
            document.querySelectorAll('.fade-in-up').forEach(el => el.classList.add('animated'));
            return;
        }

        // Original reveal elements
        const revealElements = document.querySelectorAll(
            '.skill-card, .education-list li'
        );

        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    revealObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

        revealElements.forEach(el => {
            el.classList.add('reveal');
            revealObserver.observe(el);
        });

        // New fade-in animations
        const fadeElements = document.querySelectorAll('.fade-in-up');

        const fadeObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animated');
                    fadeObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -100px 0px' });

        fadeElements.forEach(el => {
            fadeObserver.observe(el);
        });

        // Section headers animation — skipped where CSS scroll-driven animations
        // (animation-timeline: view()) take over, see "SCROLL-DRIVEN REVEAL" in style.css
        // Under reduced motion the headers are simply there: nothing is hidden first.
        const noReveal = prefersReducedMotion || CSS.supports('animation-timeline: view()');
        const sectionHeaders = noReveal ? [] : document.querySelectorAll('.section-header');
        const headerObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                    headerObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.2 });

        sectionHeaders.forEach(header => {
            header.style.opacity = '0';
            header.style.transform = 'translateY(30px)';
            header.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            headerObserver.observe(header);
        });
    }
};

initSafely('ScrollAnimations', ScrollAnimations);

// ================================================
// NAVBAR SCROLL EFFECT (throttled with rAF)
// ================================================
const nav = document.querySelector('.nav');
let navScrollRaf = false;

window.addEventListener('scroll', () => {
    if (navScrollRaf) return;
    navScrollRaf = true;
    requestAnimationFrame(() => {
        const currentScroll = window.pageYOffset;
        if (currentScroll > 100) {
            nav?.classList.add('nav-scrolled');
        } else {
            nav?.classList.remove('nav-scrolled');
        }
        navScrollRaf = false;
    });
}, { passive: true });

// ================================================
// WINDOWS 95 CLOCK
// ================================================
const updateClock = () => {
    const clock = document.getElementById('clock');
    if (clock) {
        const now = new Date();
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        clock.textContent = `${hours}:${minutes}`;
    }
};

updateClock();
// Update every 15s instead of every 1s - clock only shows HH:MM
setInterval(updateClock, 15000);

// ================================================
// CATS EASTER EGG  (devtools: cats.show('Pimpek'|'Fryderyk'|'Both'))
// ================================================
const cats = {
    show(which) {
        const cat = String(which || 'both').toLowerCase();
        if (!['pimpek', 'fryderyk', 'both'].includes(cat)) {
            console.log("cats.show('Pimpek' | 'Fryderyk' | 'Both')");
            return;
        }
        // Already open (e.g. Konami code typed twice) — don't stack a second dialog.
        if (document.querySelector('.cat-easter-egg-overlay')) return;
        const en = LanguageManager.currentLang === 'en';
        const previouslyFocused = document.activeElement;
        const overlay = document.createElement('div');
        overlay.className = 'cat-easter-egg-overlay';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-label', en ? 'Cat photos' : 'Zdjęcia kotów');
        const container = document.createElement('div');
        container.className = 'cat-easter-egg-container';
        const closeBtn = document.createElement('button');
        closeBtn.className = 'cat-easter-egg-close';
        closeBtn.innerHTML = '×';
        closeBtn.setAttribute('aria-label', en ? 'Close' : 'Zamknij');
        const keyHandler = (e) => {
            if (e.key === 'Escape') closeModal();
            if (e.key === 'Tab') { e.preventDefault(); closeBtn.focus(); }
        };
        const closeModal = () => {
            overlay.remove();
            document.removeEventListener('keydown', keyHandler);
            if (previouslyFocused && previouslyFocused.focus) previouslyFocused.focus();
        };
        closeBtn.onclick = closeModal;
        const content = document.createElement('div');
        content.className = 'cat-easter-egg-content';
        const catNames = { 'pimpek': 'Pimpek', 'fryderyk': 'Fryderyk', 'both': 'Pimpek & Fryderyk' };
        const title = document.createElement('h3');
        title.className = 'cat-easter-egg-title';
        title.textContent = '🐱 ' + catNames[cat] + ' 🐱';
        const imageContainer = document.createElement('div');
        imageContainer.className = 'cat-easter-egg-images';
        if (cat === 'both') {
            ['pimpek', 'fryderyk'].forEach(name => {
                const img = document.createElement('img');
                img.src = '/assets/images/cats/' + name + '.jpg';
                img.alt = name.charAt(0).toUpperCase() + name.slice(1);
                img.className = 'cat-easter-egg-img';
                imageContainer.appendChild(img);
            });
        } else {
            const img = document.createElement('img');
            img.src = '/assets/images/cats/' + cat + '.jpg';
            img.alt = catNames[cat];
            img.className = 'cat-easter-egg-img cat-easter-egg-img-single';
            imageContainer.appendChild(img);
        }
        const subtitle = document.createElement('p');
        subtitle.className = 'cat-easter-egg-subtitle';
        subtitle.textContent = (en ? 'Secret legal assistants' : 'Sekretni asystenci prawni') + ' 🐾';
        content.appendChild(title);
        content.appendChild(imageContainer);
        content.appendChild(subtitle);
        container.appendChild(closeBtn);
        container.appendChild(content);
        overlay.appendChild(container);
        document.body.appendChild(overlay);
        closeBtn.focus();
        overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(); });
        document.addEventListener('keydown', keyHandler);
    }
};
window.cats = cats;

// Konami code (Up Up Down Down Left Right Left Right B A) keeps the cats discoverable.
(function () {
    const seq = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'];
    let pos = 0;
    document.addEventListener('keydown', (e) => {
        const k = e.key.toLowerCase();
        // a mismatched Up still counts: after Up Up, a third Up keeps the last two
        if (k === seq[pos]) pos++;
        else if (k === 'arrowup') pos = pos === 2 ? 2 : 1;
        else pos = 0;
        if (pos === seq.length) { pos = 0; cats.show('both'); }
    });
})();

// ================================================
// EMAIL PROTECTION - Anti-Scraper Obfuscation
// ================================================
const EmailProtection = {
    // The contact address as character codes, so simple scrapers do not find it.
    // Never write it here in plain text (checked by .github/checks/site/publish_test.js).
    encoded: [99,122,101,115,99,64,107,97,114,111,108,119,105,108,99,122,121,110,115,107,105,46,99,111,109],

    init() {
        const emailLink = document.getElementById('emailLink');
        const emailDisplay = document.getElementById('emailDisplay');

        if (emailLink && emailDisplay) {
            emailLink.addEventListener('click', (e) => {
                e.preventDefault();
                const email = this.decode();
                emailDisplay.textContent = email;
                emailLink.href = 'mailto:' + email;
                // Open mail client on subsequent clicks
                if (emailLink.dataset.revealed === 'true') {
                    window.location.href = 'mailto:' + email;
                }
                emailLink.dataset.revealed = 'true';
                const en = document.documentElement.lang === 'en';
                emailLink.setAttribute('aria-label', (en ? 'Email: ' : 'E-mail: ') + email);
            });
        }
    },

    decode() {
        // Reconstruct email from character codes
        return String.fromCharCode(...this.encoded);
    }
};

initSafely('EmailProtection', EmailProtection);

// Hero Tabs
const HeroTabs = {
    init() {
        const tabs = Array.from(document.querySelectorAll('.hero-tab'));
        const panels = document.querySelectorAll('.hero-tab-panel');
        if (!tabs.length) return;

        const activate = (tab, focus) => {
            const target = document.getElementById('panel-' + tab.dataset.tab);
            if (!target) return;
            tabs.forEach(t => {
                const on = t === tab;
                t.classList.toggle('active', on);
                t.setAttribute('aria-selected', on ? 'true' : 'false');
                t.setAttribute('tabindex', on ? '0' : '-1');
            });
            panels.forEach(p => p.classList.remove('active'));
            // Force animation restart
            target.style.animation = 'none';
            target.offsetHeight; // trigger reflow
            target.style.animation = '';
            target.classList.add('active');
            if (focus) tab.focus();
        };

        tabs.forEach((tab, i) => {
            tab.setAttribute('tabindex', tab.classList.contains('active') ? '0' : '-1');
            tab.addEventListener('click', () => {
                if (!tab.classList.contains('active')) activate(tab, false);
            });
            tab.addEventListener('keydown', (e) => {
                let j = null;
                if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (i + 1) % tabs.length;
                else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = (i - 1 + tabs.length) % tabs.length;
                else if (e.key === 'Home') j = 0;
                else if (e.key === 'End') j = tabs.length - 1;
                if (j === null) return;
                e.preventDefault();
                activate(tabs[j], true);
            });
        });
    }
};

initSafely('HeroTabs', HeroTabs);

// ================================================
// PROJECT SHOWCASE CAROUSEL
// ================================================
const ProjectShowcase = {
    init() {
        const carousel = document.querySelector('.showcase-carousel');
        if (!carousel) return;

        this.carousel = carousel;
        this.track = carousel.querySelector('.showcase-track');
        this.slides = Array.from(carousel.querySelectorAll('.showcase-slide'));
        this.prevBtn = carousel.querySelector('.showcase-prev');
        this.nextBtn = carousel.querySelector('.showcase-next');
        this.dotsWrap = carousel.querySelector('.showcase-dots');
        this.counterCurrent = carousel.querySelector('.showcase-counter-current');
        this.counterTotal = carousel.querySelector('.showcase-counter-total');
        if (!this.track || !this.slides.length) return;

        this.index = 0;
        this.count = this.slides.length;
        this.reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        this.buildDots();
        this.setupTabs();
        this.setupGalleries();
        this.handleMissingImages();
        this.bindControls();
        this.bindKeyboard();
        this.bindSwipe();
        this.bindAutoplay();
        this.liveRegion = document.createElement('span');
        this.liveRegion.className = 'sr-only';
        this.liveRegion.setAttribute('aria-live', 'polite');
        this.liveRegion.setAttribute('aria-atomic', 'true');
        this.carousel.appendChild(this.liveRegion);
        this.relabelControls();
        document.addEventListener('languagechange', () => {
            this.relabelControls();
            this.announce();
            if (this._syncPause) this._syncPause();
        });

        // Re-align the overlaid mobile controls when the layout changes size.
        window.addEventListener('resize', () => {
            if (this._rAF) cancelAnimationFrame(this._rAF);
            this._rAF = requestAnimationFrame(() => this.positionMobileControls());
        }, { passive: true });
        // The slide height (which the arrow offset is derived from) keeps growing
        // as fonts and images load, so recompute once everything has settled.
        window.addEventListener('load', () => this.positionMobileControls());
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(() => this.positionMobileControls());
        }

        if (this.counterTotal) this.counterTotal.textContent = this.pad(this.count);
        this.goTo(0, false);
    },

    pad(n) {
        return String(n).padStart(2, '0');
    },

    buildDots() {
        if (!this.dotsWrap) return;
        this.dots = this.slides.map((_slide, i) => {
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.className = 'showcase-dot' + (i === 0 ? ' is-active' : '');
            dot.setAttribute('aria-label', 'Przejdź do projektu ' + (i + 1));
            if (i === 0) dot.setAttribute('aria-current', 'true');
            dot.addEventListener('click', () => { this.goTo(i); this.restartAutoplay(); });
            this.dotsWrap.appendChild(dot);
            return dot;
        });
    },

    goTo(i, animate = true) {
        this.index = (i + this.count) % this.count;
        if (this.track) {
            if (!animate) {
                const prev = this.track.style.transition;
                this.track.style.transition = 'none';
                this.track.style.transform = `translateX(-${this.index * 100}%)`;
                void this.track.offsetHeight; // force reflow so the jump isn't animated
                this.track.style.transition = prev;
            } else {
                this.track.style.transform = `translateX(-${this.index * 100}%)`;
            }
        }
        this.updateUI();
    },

    next() { this.goTo(this.index + 1); },
    prev() { this.goTo(this.index - 1); },

    updateUI() {
        if (this.dots) {
            this.dots.forEach((d, i) => {
                const active = i === this.index;
                d.classList.toggle('is-active', active);
                if (active) d.setAttribute('aria-current', 'true');
                else d.removeAttribute('aria-current');
            });
        }
        if (this.counterCurrent) this.counterCurrent.textContent = this.pad(this.index + 1);

        // Keep off-screen slides out of the tab order and hidden from assistive tech.
        const active = this.slides[this.index];
        // Navigating to a slide always starts on its first tab (Opis).
        if (active && active._resetTab) active._resetTab();
        this.slides.forEach((slide, i) => {
            const offscreen = i !== this.index;
            // Never leave focus inside a slide we're about to aria-hide (covers swipe/dots/autoplay).
            if (offscreen && slide.contains(document.activeElement)) {
                const safe = active.querySelector('.showcase-tab.is-active')
                    || active.querySelector('.showcase-tab, a, button') || active;
                if (safe === active && !active.hasAttribute('tabindex')) active.setAttribute('tabindex', '-1');
                safe.focus({ preventScroll: true });
            }
            slide.setAttribute('aria-hidden', offscreen ? 'true' : 'false');
            slide.querySelectorAll('a, button').forEach(el => {
                if (offscreen) {
                    el.setAttribute('tabindex', '-1');
                } else if (el.classList.contains('showcase-tab')) {
                    // Roving tabindex: only the active tab stays in the tab order.
                    el.setAttribute('tabindex', el.classList.contains('is-active') ? '0' : '-1');
                } else {
                    el.removeAttribute('tabindex');
                }
            });
        });

        this.announce();
        this.positionMobileControls();
    },

    // On mobile the prev/next arrows and the counter are overlaid on the screenshot.
    // Align them to the active slide's image area (same vertical offset for every slide).
    positionMobileControls() {
        if (!this.carousel) return;
        if (!window.matchMedia('(max-width: 768px)').matches) {
            ['--sc-arrow-top', '--sc-badge-top', '--sc-edge-left', '--sc-edge-right']
                .forEach(prop => this.carousel.style.removeProperty(prop));
            return;
        }
        const slide = this.slides[this.index];
        const stage = slide && slide.querySelector('.showcase-stage');
        if (!stage) return;
        // Strzałki na bokach zrzutu (w połowie jego wysokości), licznik w jego
        // prawym górnym rogu; rząd zakładek zostaje wolny.
        const car = this.carousel.getBoundingClientRect();
        const sr = stage.getBoundingClientRect();
        const s = this.carousel.style;
        s.setProperty('--sc-arrow-top', (sr.top - car.top + sr.height / 2) + 'px');
        s.setProperty('--sc-badge-top', (sr.top - car.top + 10) + 'px');
        s.setProperty('--sc-edge-left', (sr.left - car.left + 8) + 'px');
        s.setProperty('--sc-edge-right', (car.right - sr.right + 8) + 'px');
    },

    lang() { return document.documentElement.lang === 'en' ? 'en' : 'pl'; },

    relabelControls() {
        if (!this.dots) return;
        const en = this.lang() === 'en';
        this.dots.forEach((d, i) => d.setAttribute('aria-label', (en ? 'Go to project ' : 'Przejdź do projektu ') + (i + 1)));
    },

    announce() {
        if (!this.liveRegion) return;
        const slide = this.slides[this.index];
        const titleEl = slide && slide.querySelector('.showcase-title');
        const title = titleEl ? titleEl.textContent.trim().replace(/\s+/g, ' ') : '';
        const en = this.lang() === 'en';
        this.liveRegion.textContent = en
            ? 'Project ' + (this.index + 1) + ' of ' + this.count + ': ' + title
            : 'Projekt ' + (this.index + 1) + ' z ' + this.count + ': ' + title;
    },

    addPauseButton() {
        const controls = this.carousel.querySelector('.showcase-controls');
        if (!controls) return;
        const PAUSE = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
        const PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'showcase-arrow showcase-pause';
        const sync = () => {
            const en = this.lang() === 'en';
            btn.innerHTML = this.userPaused ? PLAY : PAUSE;
            btn.setAttribute('aria-pressed', String(this.userPaused));
            btn.setAttribute('aria-label', this.userPaused
                ? (en ? 'Resume autoplay' : 'Wznów automatyczne przewijanie')
                : (en ? 'Pause autoplay' : 'Wstrzymaj automatyczne przewijanie'));
        };
        btn.addEventListener('click', () => {
            this.userPaused = !this.userPaused;
            sync();
            if (!this.userPaused) this.restartAutoplay();
        });
        sync();
        controls.appendChild(btn);
        this._syncPause = sync;
    },

    bindControls() {
        this.nextBtn?.addEventListener('click', () => { this.next(); this.restartAutoplay(); });
        this.prevBtn?.addEventListener('click', () => { this.prev(); this.restartAutoplay(); });
    },

    bindKeyboard() {
        this.carousel.addEventListener('keydown', (e) => {
            if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
            // Don't hijack arrows aimed at controls inside a slide — the tablist owns them.
            if (e.target.closest && e.target.closest('.showcase-slide')) return;
            e.preventDefault();
            if (e.key === 'ArrowRight') this.next(); else this.prev();
            this.restartAutoplay();
        });
    },

    bindSwipe() {
        const vp = this.carousel.querySelector('.showcase-viewport');
        if (!vp) return;
        let startX = 0, startY = 0, tracking = false;
        vp.addEventListener('pointerdown', (e) => {
            startX = e.clientX; startY = e.clientY; tracking = true;
        }, { passive: true });
        // A drag that ends outside the viewport or loses capture must not leave a stale start point.
        vp.addEventListener('lostpointercapture', () => { tracking = false; });
        vp.addEventListener('pointerup', (e) => {
            if (!tracking) return;
            tracking = false;
            const dx = e.clientX - startX;
            const dy = e.clientY - startY;
            if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
                if (dx < 0) this.next(); else this.prev();
                this.restartAutoplay();
            }
        }, { passive: true });
        vp.addEventListener('pointercancel', () => { tracking = false; });
    },

    setupTabs() {
        this.slides.forEach(slide => {
            const tabs = Array.from(slide.querySelectorAll('.showcase-tab'));
            const panels = Array.from(slide.querySelectorAll('.showcase-panel'));
            if (!tabs.length) return;

            const activate = (tab) => {
                tabs.forEach(t => {
                    const on = t === tab;
                    t.classList.toggle('is-active', on);
                    t.setAttribute('aria-selected', on ? 'true' : 'false');
                    t.setAttribute('tabindex', on ? '0' : '-1');
                });
                panels.forEach(p => { p.classList.remove('is-active'); p.hidden = true; });
                const target = slide.querySelector('#' + tab.getAttribute('aria-controls'));
                if (target) { target.hidden = false; target.classList.add('is-active'); }
            };

            // Let the carousel snap this slide back to its first tab (Opis) on navigation.
            slide._resetTab = () => activate(tabs[0]);

            // Roving tabindex: only the active tab is initially reachable via Tab.
            tabs.forEach(t => t.setAttribute('tabindex', t.classList.contains('is-active') ? '0' : '-1'));

            tabs.forEach((tab, i) => {
                tab.addEventListener('click', () => {
                    if (!tab.classList.contains('is-active')) activate(tab);
                });
                // ARIA tabs keyboard pattern: Left/Right move between tabs, Home/End jump to ends.
                tab.addEventListener('keydown', (e) => {
                    let next = -1;
                    if (e.key === 'ArrowRight') next = (i + 1) % tabs.length;
                    else if (e.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
                    else if (e.key === 'Home') next = 0;
                    else if (e.key === 'End') next = tabs.length - 1;
                    else return;
                    e.preventDefault();
                    e.stopPropagation(); // don't let the carousel-level handler also fire
                    activate(tabs[next]);
                    tabs[next].focus();
                });
            });
        });
    },

    setupGalleries() {
        this.slides.forEach(slide => {
            const gallery = slide.querySelector('.showcase-gallery');
            const mainImg = slide.querySelector('.showcase-img');
            const stage = slide.querySelector('.showcase-stage');
            if (!gallery || !mainImg) return;
            const thumbs = Array.from(gallery.querySelectorAll('.showcase-thumb'));
            // A single-image gallery adds no value — hide it until more screenshots are added.
            if (thumbs.length <= 1) { gallery.hidden = true; return; }
            thumbs.forEach(thumb => {
                thumb.addEventListener('click', () => {
                    const src = thumb.dataset.src;
                    if (src) {
                        mainImg.src = src;
                        stage?.classList.remove('is-missing');
                    }
                    thumbs.forEach(t => t.classList.remove('is-active'));
                    thumb.classList.add('is-active');
                });
            });
        });
    },

    handleMissingImages() {
        this.slides.forEach(slide => {
            const img = slide.querySelector('.showcase-img');
            const stage = slide.querySelector('.showcase-stage');
            if (!img || !stage) return;
            const markMissing = () => stage.classList.add('is-missing');
            if (img.complete && img.naturalWidth === 0) markMissing();
            img.addEventListener('error', markMissing);
            img.addEventListener('load', () => {
                if (img.naturalWidth > 0) stage.classList.remove('is-missing');
            });
        });
    },

    bindAutoplay() {
        if (this.reduceMotion || this.count <= 1) return;
        this.delay = 7000;
        this.userPaused = false;
        // Independent pause reasons: one event must never clear another's pause
        // (e.g. coming back on screen must not resume while the pointer or focus is inside).
        this.pauseFlags = { hovered: false, focused: false, hidden: document.hidden, offscreen: false };
        this.addPauseButton();
        this._startAutoplay = () => {
            this.stopAutoplay();
            this.timer = setInterval(() => { if (!this.isAutoplayPaused()) this.next(); }, this.delay);
        };

        // Pointer inside (mouse hover; a touch only while the finger is down).
        this.carousel.addEventListener('pointerenter', () => { this.pauseFlags.hovered = true; });
        this.carousel.addEventListener('pointerleave', () => { this.pauseFlags.hovered = false; });
        // Keyboard focus inside. A mouse click also focuses the arrow it hit, which used to be
        // ignored once the pointer left; keep that by pausing only for visible (keyboard) focus.
        this.carousel.addEventListener('focusin', (e) => {
            let visible = true;
            try { visible = e.target.matches(':focus-visible'); } catch { /* no :focus-visible support */ }
            this.pauseFlags.focused = visible;
        });
        this.carousel.addEventListener('focusout', (e) => {
            // Moving within the carousel fires focusin next, which sets the flag again.
            if (!this.carousel.contains(e.relatedTarget)) this.pauseFlags.focused = false;
        });
        document.addEventListener('visibilitychange', () => { this.pauseFlags.hidden = document.hidden; });

        // Only run autoplay while the carousel is on screen.
        if ('IntersectionObserver' in window) {
            const io = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    this.onScreen = entry.isIntersecting;
                    this.pauseFlags.offscreen = !entry.isIntersecting;
                    if (entry.isIntersecting) this._startAutoplay();
                    else this.stopAutoplay();
                });
            }, { threshold: 0.3 });
            io.observe(this.carousel);
        } else {
            this._startAutoplay();
        }
    },

    isAutoplayPaused() {
        if (this.userPaused) return true;
        const f = this.pauseFlags;
        return !!f && (f.hovered || f.focused || f.hidden || f.offscreen);
    },

    stopAutoplay() {
        if (this.timer) { clearInterval(this.timer); this.timer = null; }
    },

    restartAutoplay() {
        // Bail if the carousel is known to be off screen, so user interaction with the
        // bottom controls can't re-arm autoplay that the IntersectionObserver had stopped.
        if (this.reduceMotion || !this._startAutoplay || this.onScreen === false) return;
        this._startAutoplay();
    }
};

initSafely('ProjectShowcase', ProjectShowcase);

// ================================================
// TECH KEYWORD HIGHLIGHTER (carousel + tool copy)
// Wraps known stack/brand names in <span class="kw"> so they pop in the prose.
// Re-runs on languagechange because setLanguage rewrites the text nodes.
// ================================================
const TechHighlighter = {
    terms: ['Apple Silicon', 'Raspberry Pi', 'Stream Decka', 'Stream Deck', 'PLLuM-12B',
        'Claude Code', 'Next.js', 'Node.js', 'TypeScript', 'Playwright',
        'Selenium', 'Supabase', 'Postgres', 'Cloudflare', 'Discordzie', 'Discord', 'Whisperze',
        'Whisper', 'Béziera', 'Bézier', 'Telegrama', 'Telegram', 'OpenAI', 'Claude', 'macOS', 'PLLuM', 'Python', 'SQLite',
        'Flask', 'React', 'tRPC', 'Swing', 'Java', 'ISAP', 'CLI', 'GPT', 'MCP', 'CSV',
        'JSON', 'ONNX', 'NER', 'RLS', 'RSS', 'Bielik', 'HTML', 'Gemini', 'ChatGPT'],
    selector: '.showcase-panel p, .showcase-subtitle, .g-tool-line',

    init() {
        const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        // Whole tokens only: no "GPT" out of "GPT-4o-mini", no "Claude" out of "Claude’a".
        this.re = new RegExp('\\b(' + this.terms.map(esc).join('|') + ')(?![\\w\'’-])', 'g');
        this.run();
        document.addEventListener('languagechange', () => this.run());
    },

    run() {
        document.querySelectorAll(this.selector).forEach(el => this.mark(el));
    },

    mark(el) {
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
        const targets = [];
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
            if (node.parentElement.classList.contains('kw')) continue;
            this.re.lastIndex = 0;
            if (this.re.test(node.nodeValue)) targets.push(node);
        }
        targets.forEach(textNode => {
            const text = textNode.nodeValue;
            const frag = document.createDocumentFragment();
            let last = 0;
            this.re.lastIndex = 0;
            for (let m = this.re.exec(text); m; m = this.re.exec(text)) {
                if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
                const span = document.createElement('span');
                span.className = 'kw';
                span.textContent = m[0];
                frag.appendChild(span);
                last = m.index + m[0].length;
            }
            if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
            textNode.parentNode.replaceChild(frag, textNode);
        });
    }
};

initSafely('TechHighlighter', TechHighlighter);

// ==========================================
// GablotaVideo - a short silent clip plays over a tile's screenshot on hover/focus
// (desktop pointer only; never under reduced motion; the clip loads on first hover)
// ==========================================
const GablotaVideo = {
    init() {
        const shots = document.querySelectorAll('.g-shot[data-video]');
        if (!shots.length) return;
        const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
        shots.forEach(shot => {
            const tile = shot.closest('.g-tile, .ds-tile');
            if (!tile) return;
            let video = null;
            let hasPlayed = false;
            const play = () => {
                if (!fine.matches || reduce.matches) return;
                if (!video) {
                    video = document.createElement('video');
                    video.className = 'g-video';
                    video.muted = true;
                    video.loop = true;
                    video.playsInline = true;
                    video.preload = 'auto';
                    video.setAttribute('aria-hidden', 'true');
                    video.addEventListener('playing', () => { hasPlayed = true; shot.classList.add('is-playing'); });
                    video.addEventListener('error', () => { shot.classList.remove('is-playing'); });
                    shot.appendChild(video);
                }
                if (!video.hasAttribute('src')) video.src = shot.dataset.video;
                const p = video.play();
                if (p && p.catch) p.catch(() => {});
            };
            const stop = () => {
                if (!video) return;
                video.pause();
                shot.classList.remove('is-playing');
                if (!hasPlayed) {
                    // Only passing over the tile (also while scrolling): pause() would keep downloading,
                    // dropping the source and load() abort it. The next hover starts over.
                    video.removeAttribute('src');
                    video.load();
                    return;
                }
                video.currentTime = 0;
            };
            tile.addEventListener('pointerenter', play);
            tile.addEventListener('pointerleave', stop);
            tile.addEventListener('focusin', play);
            tile.addEventListener('focusout', (e) => { if (!tile.contains(e.relatedTarget)) stop(); });
        });
    }
};
initSafely('GablotaVideo', GablotaVideo);


// ================================================
// NUMBER SCRAMBLE — key project numbers (marked <span class="scramble-num"> in the HTML, both
// languages) roll through §¶{}<>/01# before settling. The real number never moves or changes:
// it only turns transparent while the rolling glyphs are painted over it from a CSS ::after
// (attr(data-roll)), so layout, screen readers, find-in-page and copying all keep the real value.
// ================================================
const NumberScramble = {
    chars: '§¶{}<>/01#',

    init() {
        if (prefersReducedMotion || !('IntersectionObserver' in window)) return;
        this.io = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                this.io.unobserve(entry.target);
                this.play(entry.target);
            });
        }, { threshold: 0.6 });
        this.observe();
        // setLanguage rebuilds the markup, so the new language rolls in again
        document.addEventListener('languagechange', () => this.observe());
    },

    observe() {
        this.io.disconnect();
        document.querySelectorAll('.scramble-num').forEach(el => this.io.observe(el));
    },

    play(el) {
        const final = el.textContent;
        const start = performance.now();
        const duration = 900;
        el.classList.add('is-rolling');
        const tick = (now) => {
            const p = Math.min(1, (now - start) / duration);
            if (p < 1 && el.isConnected) {
                const fixed = Math.floor(p * final.length);
                el.dataset.roll = Array.from(final).map((ch, i) =>
                    (i < fixed || /[\s,.~%]/.test(ch)) ? ch : this.chars[(Math.random() * this.chars.length) | 0]
                ).join('');
                requestAnimationFrame(tick);
            } else {
                el.classList.remove('is-rolling');
                delete el.dataset.roll;
            }
        };
        requestAnimationFrame(tick);
    }
};

initSafely('NumberScramble', NumberScramble);

// ================================================
// SCROLL PROGRESS — thin gold bar under the nav. CSS drives it with
// animation-timeline: scroll() where supported; this is the fallback.
// Hidden with prefers-reduced-motion (style.css), so nothing to do then.
// ================================================
const ScrollProgress = {
    init() {
        const bar = document.querySelector('.scroll-progress-bar');
        if (!bar || prefersReducedMotion || CSS.supports('animation-timeline: scroll()')) return;
        let ticking = false;
        const update = () => {
            ticking = false;
            const max = document.documentElement.scrollHeight - window.innerHeight;
            bar.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
        };
        window.addEventListener('scroll', () => {
            if (!ticking) {
                ticking = true;
                requestAnimationFrame(update);
            }
        }, { passive: true });
        window.addEventListener('resize', update);
        update();
    }
};

initSafely('ScrollProgress', ScrollProgress);

// ================================================
// TALKS MAP — #wystapienia: pins drop in once when the map scrolls into view;
// hovering an event lights its city pin, hovering (or tapping) a pin lights its
// events. The list carries every city as text, so the map is only a picture.
// ================================================
const TalksMap = {
    active: null,

    init() {
        const section = document.getElementById('wystapienia');
        const map = section && section.querySelector('.talks-map');
        if (!map) return;
        this.map = map;
        this.pins = new Map(Array.from(map.querySelectorAll('.tm-pin'), pin => [pin.dataset.city, pin]));
        this.items = Array.from(section.querySelectorAll('.talk[data-city]'));

        if (!prefersReducedMotion && 'IntersectionObserver' in window) {
            map.classList.add('is-armed');
            const io = new IntersectionObserver(entries => {
                if (entries.some(e => e.isIntersecting)) {
                    map.classList.add('is-in');
                    io.disconnect();
                }
            }, { threshold: 0.4 });
            io.observe(map);
        }

        // Hover only for a real mouse: on touch the emulated mouseenter would fire
        // right before the click and the click would toggle the pin straight back off.
        const isMouse = e => e.pointerType === 'mouse';
        // leaving a hovered row or pin goes back to the city the scroll position points at
        this.items.forEach(li => {
            li.addEventListener('pointerenter', e => { if (isMouse(e)) this.set(li.dataset.city); });
            li.addEventListener('pointerleave', e => { if (isMouse(e)) this.set(this.scrollCity); });
        });
        this.pins.forEach((pin, city) => {
            pin.addEventListener('pointerenter', e => { if (isMouse(e)) this.set(city); });
            pin.addEventListener('pointerleave', e => { if (isMouse(e)) this.set(this.scrollCity); });
            pin.addEventListener('click', e => {
                if (this.lastPointer === 'mouse') return; // the hover already shows it
                e.stopPropagation();
                this.set(this.active === city ? null : city);
            });
        });
        // remember the pointer type: a click is not a PointerEvent in every browser
        document.addEventListener('pointerdown', e => { this.lastPointer = e.pointerType; }, true);
        // a tap anywhere else clears a pinned city (back to the city the scroll points at);
        // a mouse click leaves the hover or scroll highlight alone
        document.addEventListener('click', () => {
            if (this.lastPointer === 'mouse' || !this.active) return;
            this.set(this.scrollCity ?? null);
        });

        this.initWide(section);
    },

    // Wide screens: the map is the pinned background of the section (style.css). It is cropped to the area
    // with the pins, the event crossing the middle of the screen lights its city, and the big year follows.
    initWide(section) {
        const svg = this.map.querySelector('svg');
        const wide = window.matchMedia('(min-width: 960px)');
        const fullBox = svg.getAttribute('viewBox');
        const fit = () => svg.setAttribute('viewBox', wide.matches ? '100 40 410 290' : fullBox);
        fit();
        if (wide.addEventListener) wide.addEventListener('change', fit);
        else wide.addListener(fit); // Safari < 14

        if (!('IntersectionObserver' in window)) return;
        const all = Array.from(section.querySelectorAll('.talk'));
        const year = document.getElementById('talksBigYear');
        this.scrollCity = null;
        const io = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting || !wide.matches) return;
                const li = entry.target;
                this.scrollCity = li.dataset.city || null;
                this.set(this.scrollCity);
                const time = li.querySelector('time');
                if (year && time) year.textContent = time.getAttribute('datetime').slice(0, 4);
            });
        }, { rootMargin: '-48% 0px -48% 0px' });
        all.forEach(li => io.observe(li));
    },

    set(city) {
        this.active = city;
        this.map.classList.toggle('has-active', Boolean(city));
        this.pins.forEach((pin, c) => pin.classList.toggle('is-active', c === city));
        this.items.forEach(li => li.classList.toggle('is-active', li.dataset.city === city));
    }
};

initSafely('TalksMap', TalksMap);

// ================================================
// NAV SCROLL-SPY — the nav link of the section crossing the middle of the
// viewport gets aria-current="true" (styled with a phthalo underline).
// Home page only: case pages link to /#… and have no such sections.
// ================================================
const NavSpy = {
    init() {
        if (!('IntersectionObserver' in window)) return;
        const links = new Map();
        document.querySelectorAll('.nav-links a[href^="#"]').forEach(a => {
            const section = document.getElementById(a.getAttribute('href').slice(1));
            if (section) links.set(section, a);
        });
        if (!links.size) return;
        const visible = new Set();
        const update = () => {
            // the last section (in document order) touching the middle band wins
            let current = null;
            links.forEach((a, section) => { if (visible.has(section)) current = a; });
            links.forEach(a => {
                if (a === current) a.setAttribute('aria-current', 'true');
                else a.removeAttribute('aria-current');
            });
        };
        const io = new IntersectionObserver(entries => {
            entries.forEach(e => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
            update();
        }, { rootMargin: '-45% 0px -50% 0px' });
        links.forEach((_a, section) => io.observe(section));
    }
};

initSafely('NavSpy', NavSpy);

// ================================================
// SCROLL MOTION — see "SCROLL MOTION" in style.css.
// Tiles (Gablota, Data Science): staggered reveal, once, in reading order.
// Case pages: "Kluczowe decyzje" become stacked sticky cards when every card fits
// under the nav (heights read only on resize, never per scroll frame).
// Nothing is armed under prefers-reduced-motion: the page stays static.
// ================================================
const ScrollMotion = {
    init() {
        if (prefersReducedMotion || !('IntersectionObserver' in window)) return;
        this.reveal();
        this.stack();
    },

    reveal() {
        const tiles = [];
        document.querySelectorAll('.gablota-grid, .ds-bento').forEach(grid => {
            grid.classList.add('is-motion');
            grid.querySelectorAll(':scope > .g-tile, :scope > .g-tools, :scope > .ds-tile').forEach(t => tiles.push(t));
        });
        if (!tiles.length) return;
        const io = new IntersectionObserver(entries => {
            // tiles entering together get 70 ms steps in document (reading) order
            entries.filter(e => e.isIntersecting)
                .map(e => e.target)
                .sort((a, b) => tiles.indexOf(a) - tiles.indexOf(b))
                .forEach((tile, n) => {
                    tile.style.setProperty('--d', Math.min(n, 6) * 70 + 'ms');
                    tile.classList.add('is-in');
                    io.unobserve(tile);
                });
        // a tile starts as soon as its top edge is near the viewport (tall tiles used to stay blank until
        // 12% of them was in view, so the first screen of Projekty looked empty)
        }, { threshold: 0, rootMargin: '0px 0px 8% 0px' });
        tiles.forEach(t => io.observe(t));
    },

    stack() {
        const lists = document.querySelectorAll('.case-decisions');
        if (!lists.length) return;
        const wide = window.matchMedia('(min-width: 900px)');
        const fits = [];
        lists.forEach(list => {
            const cards = Array.from(list.children).filter(c => c.classList.contains('case-decision'));
            if (cards.length < 2) return;
            list.style.setProperty('--n', String(cards.length));
            cards.forEach((c, i) => c.style.setProperty('--i', String(i)));
            fits.push(() => {
                // every card that gets covered must fit under the nav with its pile offset
                // (96px + 14px per card + margin); the last card is never covered
                const room = window.innerHeight - 96 - cards.length * 14 - 24;
                const ok = wide.matches && cards.slice(0, -1).every(c => c.offsetHeight <= room);
                list.classList.toggle('is-stack', ok);
            });
        });
        let queued = false;
        const check = () => {
            if (queued) return;
            queued = true;
            requestAnimationFrame(() => { queued = false; fits.forEach(f => f()); });
        };
        check();
        window.addEventListener('resize', check, { passive: true });
        if ('ResizeObserver' in window) {
            const ro = new ResizeObserver(check);
            lists.forEach(l => ro.observe(l));
        }
        document.addEventListener('languagechange', check);
    }
};

initSafely('ScrollMotion', ScrollMotion);

// ================================================
// CASE VISUALS — see "CASE STUDIES — VISUALS" in style.css. Case pages only.
// Charts (.case-chart): bars grow, lines draw, values fade in once when the figure scrolls into view.
// Diagrams (.case-diagram): a gold dot runs along every .cd-edge while the figure is on screen.
// Clips (.case-media video[data-src]): loaded and played only while on screen in a visible tab,
// with a pause button; under prefers-reduced-motion nothing is armed and a clip shows its poster only.
// ================================================
const CaseVisuals = {
    init() {
        if (!document.querySelector('.case') || !('IntersectionObserver' in window)) return;
        if (prefersReducedMotion) return;
        this.charts();
        this.diagrams();
        this.videos();
    },

    charts() {
        const charts = document.querySelectorAll('.case-chart');
        if (!charts.length) return;
        charts.forEach(chart => {
            // stagger index in document order, unless the author set --i by hand
            ['.cc-bar', '.cc-hbar', '.cc-value', '.cc-dot', '.cc-line'].forEach(sel => {
                chart.querySelectorAll(sel).forEach((el, i) => {
                    if (!el.style.getPropertyValue('--i')) el.style.setProperty('--i', String(i));
                });
            });
            chart.classList.add('is-armed');
        });
        const io = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-visible');
                io.unobserve(entry.target);
            });
        }, { threshold: 0.3 });
        charts.forEach(c => io.observe(c));
    },

    diagrams() {
        const figs = document.querySelectorAll('.case-diagram');
        if (!figs.length) return;
        figs.forEach(fig => {
            fig.querySelectorAll('.cd-edge').forEach((edge, i) => {
                if (typeof edge.getTotalLength !== 'function') return;
                const len = edge.getTotalLength();
                if (!len) return;
                const pulse = edge.cloneNode(false);
                pulse.removeAttribute('marker-end');
                pulse.removeAttribute('marker-start');
                pulse.removeAttribute('id');
                pulse.setAttribute('class', 'cd-pulse');
                pulse.setAttribute('aria-hidden', 'true');
                pulse.style.setProperty('--len', len.toFixed(1));
                // about 90 user units per second, never shorter than 1.4 s
                pulse.style.setProperty('--dur', Math.max(1.4, len / 90).toFixed(2) + 's');
                pulse.style.setProperty('--i', String(i));
                edge.after(pulse);
            });
        });
        const io = new IntersectionObserver(entries => {
            entries.forEach(entry => entry.target.classList.toggle('is-visible', entry.isIntersecting));
        }, { threshold: 0.15 });
        figs.forEach(f => io.observe(f));
    },

    videos() {
        const videos = Array.from(document.querySelectorAll('.case-media video[data-src]'));
        if (!videos.length) return;
        const state = new WeakMap();
        const label = (paused) => {
            const en = document.documentElement.lang === 'en';
            if (paused) return en ? 'Play the clip' : 'Odtwórz nagranie';
            return en ? 'Pause the clip' : 'Zatrzymaj nagranie';
        };
        const sync = (video) => {
            const s = state.get(video);
            const run = s.onScreen && !document.hidden && !s.userPaused;
            if (run) {
                if (!video.getAttribute('src')) {
                    video.src = video.dataset.src;
                }
                const p = video.play();
                if (p && p.catch) p.catch(() => {});
            } else if (!video.paused) {
                video.pause();
            }
        };
        const setButton = (video) => {
            const s = state.get(video);
            s.button.classList.toggle('is-paused', s.userPaused);
            s.button.setAttribute('aria-label', label(s.userPaused));
        };

        videos.forEach(video => {
            video.muted = true;
            video.playsInline = true;
            let host = video.closest('.case-media-shot');
            if (!host) {
                host = document.createElement('div');
                host.className = 'case-media-shot';
                video.before(host);
                host.appendChild(video);
            }
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'case-media-toggle';
            host.appendChild(button);
            state.set(video, { onScreen: false, userPaused: false, button });
            setButton(video);
            button.addEventListener('click', () => {
                const s = state.get(video);
                s.userPaused = !s.userPaused;
                setButton(video);
                sync(video);
            });
            video.addEventListener('error', () => button.remove());
        });

        const io = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                state.get(entry.target).onScreen = entry.isIntersecting;
                sync(entry.target);
            });
        }, { threshold: 0.35 });
        videos.forEach(v => io.observe(v));
        document.addEventListener('visibilitychange', () => videos.forEach(sync));
        document.addEventListener('languagechange', () => videos.forEach(setButton));
    }
};

initSafely('CaseVisuals', CaseVisuals);

// ================================================
// GITHUB ACTIVITY — #github-activity: the contribution grid of the last 12 months, in the site's colours.
// The data is /assets/data/github-contributions.json, written by pages.yml at every deploy and once a day
// (.github/scripts/github-contributions.sh); without it the section keeps its `hidden`. Weeks run Monday to
// Sunday. The cells fill in once, in a diagonal wave, when the grid comes into view (not under reduced motion).
// ================================================
const GitHubActivity = {
    url: '/assets/data/github-contributions.json',
    // older data (the API failed and the deploy kept the live copy, or GitHub paused the daily run) shows only its date
    staleAfter: 3 * 24 * 60 * 60 * 1000,
    now() { return Date.now(); },
    words: {
        pl: {
            total: { one: 'kontrybucja w ostatnich 12 miesiącach', few: 'kontrybucje w ostatnich 12 miesiącach', other: 'kontrybucji w ostatnich 12 miesiącach' },
            count: { one: 'kontrybucja', few: 'kontrybucje', other: 'kontrybucji' },
            active: { one: 'aktywny dzień z ', few: 'aktywne dni z ', other: 'aktywnych dni z ' },
            streak: { one: 'dzień w najdłuższej serii', other: 'dni w najdłuższej serii' },
            none: 'Brak kontrybucji',
            days: ['pn', 'śr', 'pt'],
            // for screen readers: the colours say nothing to them, the total and the busiest day do
            grid: (total) => 'Kontrybucje dzień po dniu z ostatnich 12 miesięcy, razem ' + total + '.',
            peak: (count, date) => ' Najwięcej, ' + count + ', było ' + date + '.',
            asof: (when, fresh) => 'Stan na ' + when + (fresh ? ' · odświeżane codziennie' : ''),
        },
        en: {
            total: { one: 'contribution in the last 12 months', other: 'contributions in the last 12 months' },
            count: { one: 'contribution', other: 'contributions' },
            active: { one: 'active day out of ', other: 'active days out of ' },
            streak: { one: 'day in the longest streak', other: 'days in the longest streak' },
            none: 'No contributions',
            days: ['Mon', 'Wed', 'Fri'],
            grid: (total) => 'Contributions day by day over the last 12 months, ' + total + ' in total.',
            peak: (count, date) => ' The busiest day was ' + date + ', with ' + count + '.',
            asof: (when, fresh) => 'As of ' + when + (fresh ? ' · refreshed daily' : ''),
        },
    },

    init() {
        const section = document.getElementById('github-activity');
        if (!section || typeof fetch !== 'function') return;
        // no-cache: asks the server each time (a cheap 304 when nothing changed), so a new day shows up at once
        fetch(this.url, { cache: 'no-cache' })
            .then((r) => (r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status))))
            .then((raw) => this.show(section, raw))
            .catch((err) => console.warn('GitHub activity not loaded', err));
    },

    /** The file as the grid needs it, or null when it is not usable (the section then stays hidden). */
    parse(raw) {
        if (!raw || !/^\d{4}-\d{2}-\d{2}$/.test(raw.start) || !Array.isArray(raw.counts) || !Array.isArray(raw.levels)) return null;
        // a day that is not on the calendar (2025-02-30) would quietly roll over into the next month
        if (this.day(raw.start, 0).toISOString().slice(0, 10) !== raw.start) return null;
        const counts = raw.counts.map(Number);
        const levels = raw.levels.map(Number);
        const whole = (x, max) => Number.isInteger(x) && x >= 0 && x <= max;
        if (counts.length < 7 || counts.length > 371 || levels.length !== counts.length) return null;
        if (!counts.every((c) => whole(c, 1e6)) || !levels.every((l) => whole(l, 4))) return null;
        const sum = counts.reduce((a, b) => a + b, 0);
        const total = whole(raw.total, 1e7) ? raw.total : sum;
        const updated = new Date(raw.updated);
        return { start: raw.start, counts, levels, total, updated: isNaN(updated) ? null : updated };
    },

    /** Day i after start, at midnight UTC (dates are calendar days, never shifted by the time zone). */
    day(start, i) {
        const [y, m, d] = start.split('-').map(Number);
        return new Date(Date.UTC(y, m - 1, d + i));
    },

    /** Monday-first weeks: empty slots before the first day, the number of week columns, month labels. */
    layout(start, n) {
        const lead = (this.day(start, 0).getUTCDay() + 6) % 7;
        const weeks = Math.ceil((lead + n) / 7);
        const months = [];
        for (let col = 0, prev = -1; col < weeks; col++) {
            const first = this.day(start, Math.max(0, col * 7 - lead));
            if (first.getUTCMonth() === prev) continue;
            prev = first.getUTCMonth();
            months.push({ col, date: first });
        }
        // a month that shows three weeks or fewer at the start would crowd the label of the next one
        if (months.length > 1 && months[1].col - months[0].col < 4) months.shift();
        return { lead, weeks, months };
    },

    /** Days with any activity, the longest run of such days, the busiest day. */
    stats(counts) {
        let active = 0, run = 0, longest = 0, peak = 0, peakAt = -1;
        counts.forEach((c, i) => {
            if (c > 0) { active++; run++; longest = Math.max(longest, run); } else run = 0;
            if (c > peak) { peak = c; peakAt = i; }
        });
        return { active, longest, peak, peakAt };
    },

    lang() { return document.documentElement.lang === 'en' ? 'en' : 'pl'; },

    /** "10 482" / "10,482" */
    num(n, lang) { return new Intl.NumberFormat(lang === 'en' ? 'en-GB' : 'pl-PL').format(n); },

    /** The right form after a number: 1 kontrybucja, 2 kontrybucje, 5 kontrybucji, 22 kontrybucje. */
    plural(n, forms, lang) {
        const rule = new Intl.PluralRules(lang === 'en' ? 'en-GB' : 'pl-PL').select(n);
        return forms[rule] ?? forms.other;
    },

    show(section, raw) {
        const data = this.parse(raw);
        const graph = section.querySelector('.gh-graph');
        if (!data || !graph) return;
        this.data = data;
        this.section = section;
        this.graph = graph;
        this.view = this.layout(data.start, data.counts.length);
        this.facts = this.stats(data.counts);
        this.build();
        this.render();
        section.hidden = false;
        document.addEventListener('languagechange', () => this.render());
        this.arm();
    },

    /** The cells, once: they do not depend on the language. */
    build() {
        const { counts, levels } = this.data;
        const { lead, weeks } = this.view;
        const cells = [];
        for (let i = 0; i < lead; i++) cells.push('<span class="gh-cell is-pad"></span>');
        counts.forEach((_, i) => {
            const slot = lead + i;
            cells.push('<span class="gh-cell" data-i="' + i + '" data-l="' + levels[i] + '" style="--c:' + Math.floor(slot / 7) + ';--r:' + (slot % 7) + '"></span>');
        });
        const part = (tag, className, hidden) => {
            const el = document.createElement(tag);
            el.className = className;
            if (hidden) el.setAttribute('aria-hidden', 'true');
            return el;
        };
        this.monthsEl = part('div', 'gh-months', true);
        this.daysEl = part('div', 'gh-days', true);
        this.grid = part('div', 'gh-grid', false);
        this.grid.setAttribute('role', 'img');
        this.grid.innerHTML = cells.join('');
        this.tipEl = part('p', 'gh-tip', true);
        this.graph.style.setProperty('--gh-weeks', String(weeks));
        this.graph.append(this.monthsEl, this.daysEl, this.grid, this.tipEl);

        // Mouse: the day under the pointer. Touch: a tap shows the day, a tap outside the grid hides it.
        this.grid.addEventListener('pointerover', (e) => {
            const cell = e.target.closest?.('.gh-cell[data-i]');
            if (cell) this.tip(cell);
        });
        this.grid.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') this.hideTip(); });
        document.addEventListener('pointerdown', (e) => {
            if (e.pointerType === 'touch' && !this.grid.contains(e.target)) this.hideTip();
        });
    },

    /** Everything that is text: stats, month and day labels, the grid's name, the date of the data. */
    render() {
        const lang = this.lang();
        const w = this.words[lang];
        const { total, counts, updated } = this.data;
        const { active, longest, peak, peakAt } = this.facts;
        const stat = (value, label) => '<p class="gh-stat"><span class="gh-stat-v">' + value + '</span> <span>' + label + '</span></p>';
        const stats = this.section.querySelector('.gh-stats');
        if (stats) {
            stats.innerHTML =
                stat(this.num(total, lang), this.plural(total, w.total, lang)) +
                stat(this.num(active, lang), this.plural(active, w.active, lang) + this.num(counts.length, lang)) +
                stat(this.num(longest, lang), this.plural(longest, w.streak, lang));
        }

        const month = new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'pl-PL', { month: 'short', timeZone: 'UTC' });
        // a label spans three weeks; one in the last two columns moves left, or it would add columns past the grid
        const { weeks } = this.view;
        const span = Math.min(3, weeks);
        this.monthsEl.innerHTML = this.view.months.map(({ col, date }) =>
            '<span class="gh-month" style="grid-column:' + (Math.min(col, weeks - span) + 1) + ' / span ' + span + '">' +
            month.format(date).replace('.', '') + '</span>').join('');
        this.daysEl.innerHTML = w.days.map((d, k) => '<span class="gh-day" style="grid-row:' + (k * 2 + 1) + '">' + d + '</span>').join('');

        const busiest = peakAt < 0 ? '' : w.peak(this.num(peak, lang), new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'pl-PL',
            { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(this.day(this.data.start, peakAt)));
        this.grid.setAttribute('aria-label', w.grid(this.num(total, lang)) + busiest);

        const asof = this.section.querySelector('.gh-asof');
        if (asof) {
            const when = updated && new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'pl-PL', lang === 'en'
                ? { day: 'numeric', month: 'short', year: 'numeric' }
                : { day: '2-digit', month: '2-digit', year: 'numeric' }).format(updated);
            asof.textContent = when ? w.asof(when, this.now() - updated.getTime() < this.staleAfter) : '';
        }
        this.hideTip();
    },

    tip(cell) {
        const i = Number(cell.dataset.i);
        const count = this.data.counts[i];
        if (count === undefined || !this.tipEl) return;
        const lang = this.lang();
        const w = this.words[lang];
        const date = new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'pl-PL',
            { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(this.day(this.data.start, i));
        this.tipEl.textContent = (count ? this.num(count, lang) + ' ' + this.plural(count, w.count, lang) : w.none) + ' · ' + date;
        this.hot?.classList.remove('is-hot');
        this.hot = cell;
        cell.classList.add('is-hot');

        // above the cell, kept inside the grid's width
        const g = this.graph.getBoundingClientRect();
        const c = cell.getBoundingClientRect();
        const half = (this.tipEl.offsetWidth || 0) / 2;
        const x = Math.min(Math.max(c.left - g.left + c.width / 2, half), Math.max(half, g.width - half));
        this.tipEl.style.left = x + 'px';
        this.tipEl.style.top = (c.top - g.top) + 'px';
        this.tipEl.classList.add('is-on');
    },

    hideTip() {
        this.tipEl?.classList.remove('is-on');
        this.hot?.classList.remove('is-hot');
        this.hot = null;
    },

    /** One wave when the grid first comes into view; under reduced motion or without the observer it is drawn at once. */
    arm() {
        if (prefersReducedMotion || !('IntersectionObserver' in window)) return;
        this.graph.classList.add('is-armed');
        const io = new IntersectionObserver((entries) => {
            if (!entries.some((e) => e.isIntersecting)) return;
            io.disconnect();
            this.graph.classList.add('is-drawn');
        }, { threshold: 0.35 });
        io.observe(this.graph);
    }
};

initSafely('GitHubActivity', GitHubActivity);

// ================================================
// PARTICLES — hero and contact scenes (particles.js + particle-morph.js).
// Fetched only after the page has loaded, so they never compete with the first paint.
// ================================================
window.addEventListener('load', () => {
    // Only the home page has particle scenes; case-study pages skip the fetch.
    if (!document.getElementById('heroParticles') && !document.getElementById('finaleParticles')) return;
    import('/particles.js?v=31').catch((err) => {
        // decoration only — the page is complete without it
        console.warn('particles not loaded', err);
    });
}, { once: true });
