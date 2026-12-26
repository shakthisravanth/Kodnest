const FEATURES = [
    {
        id: 'live classes',
        title: 'Live Classes',
        category: 'Learning',
        icon: 'video',
        summary: 'Check upcoming sessions, mark attendance popups, and interact live via chat and stage.'
    },
    {
        id: 'courses',
        title: 'Courses',
        category: 'Learning',
        icon: 'book-open',
        summary: 'Follow a structured learning path organized clearly into modules, topics, and subtopics.'
    },
    {
        id: 'recordings',
        title: 'Recordings',
        category: 'Learning',
        icon: 'play-circle',
        summary: 'Revisit missed live classes and revise previous sessions anytime at your own pace.'
    },
    {
        id: 'practices',
        title: 'Practices',
        category: 'Practice & AI',
        icon: 'code-2',
        summary: 'Build fluency through structured practice cards designed to sharpen coding skills daily.'
    },
    {
        id: 'BroKod',
        title: 'BroKod',
        category: 'Practice & AI',
        icon: 'sparkles',
        summary: 'Your friendly AI coding buddy that helps you debug, understand, and learn faster.'
    },
    {
        id: 'compiler',
        title: 'Compiler',
        category: 'Practice & AI',
        icon: 'terminal',
        summary: 'Write, test, and run your code directly inside the platform without extra setup.'
    },
    {
        id: 'mock interview',
        title: 'Mock Interview',
        category: 'Practice & AI',
        icon: 'mic',
        summary: 'Rehearse realistic interviews and build confidence before facing real hiring panels.'
    },
    {
        id: 'placements',
        title: 'Placements',
        category: 'Career',
        icon: 'briefcase',
        summary: 'Discover job drives, submit applications, and prepare for each interview stage.'
    },
    {
        id: 'AI resume builder',
        title: 'AI Resume Builder',
        category: 'Career',
        icon: 'file-text',
        summary: 'Craft a clean, well-structured, recruiter-ready resume effortlessly with AI guidance.'
    },
    {
        id: 'certifications',
        title: 'Certifications',
        category: 'Career',
        icon: 'award',
        summary: 'View, track, and download the certificates you earn across your learning journey.'
    },
    {
        id: 'mentor connect',
        title: 'Mentor Connect',
        category: 'Workspace',
        icon: 'users',
        summary: 'Connect directly with mentors whenever you are stuck or need guidance on your progress.'
    },
    {
        id: 'community',
        title: 'Community',
        category: 'Workspace',
        icon: 'globe',
        summary: 'Engage with peers, share wins, ask doubts, and stay connected across KodNest.'
    },
    {
        id: 'pending actions',
        title: 'Pending Actions',
        category: 'Workspace',
        icon: 'clock',
        summary: 'Stay on top of important platform tasks so you never miss deadlines or opportunities.'
    },
    {
        id: 'attendance management',
        title: 'Attendance Management',
        category: 'Workspace',
        icon: 'calendar-check',
        summary: 'Monitor and track your live class attendance history in one clear dashboard.'
    },
    {
        id: 'leave management',
        title: 'Leave Management',
        category: 'Workspace',
        icon: 'calendar-x',
        summary: 'Apply for leave smoothly and keep track of your leave records throughout the course.'
    },
    {
        id: 'user feedback',
        title: 'User Feedback',
        category: 'Workspace',
        icon: 'message-square',
        summary: 'Share suggestions and report issues directly using the feedback icon on the platform.'
    }
];

const CATEGORIES = ['All', 'Learning', 'Practice & AI', 'Career', 'Workspace'];

function toSlug(id) {
    return id.toLowerCase().replace(/\s+/g, '-');
}

function findFeatureBySlug(slug) {
    return FEATURES.find((f) => toSlug(f.id) === slug) || null;
}

function findFeatureIndex(id) {
    return FEATURES.findIndex((f) => f.id === id);
}

function estimateReadTime(html) {
    const text = (html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const words = text ? text.split(' ').length : 0;
    return Math.max(1, Math.round(words / 200));
}

function scrollToTop(instant = false) {
    window.scrollTo({ top: 0, behavior: instant ? 'auto' : 'smooth' });
}

function playVideo(element, videoId) {
    element.innerHTML = `
        <iframe
            class="video-iframe"
            src="https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0"
            title="KodNest Feature Walkthrough"
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            allowfullscreen>
        </iframe>
    `;
}

export function initializeNavigation(pageData, videoLinks) {
    let activeCategory = 'All';
    let activeFeatureId = null;
    let cmdSelectedIdx = 0;
    let cmdMatches = [...FEATURES];
    let tocObserver = null;

    const header = document.getElementById('site-header');
    const mainView = document.getElementById('main-view');
    const subView = document.getElementById('sub-view');
    const filterTabsEl = document.getElementById('filter-tabs');
    const cardsGridEl = document.getElementById('cards-grid');
    const readProgress = document.getElementById('read-progress');

    // Theme toggle refs
    const THEME_STORAGE_KEY = 'kodnest-theme';
    const themeToggle = document.getElementById('theme-toggle');
    const metaThemeColor = document.getElementById('meta-theme-color');
    const themeMedia = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    let themeTransitionTimer = null;

    function getSavedTheme() {
        try {
            const value = localStorage.getItem(THEME_STORAGE_KEY);
            return value === 'dark' || value === 'light' ? value : null;
        } catch {
            return null;
        }
    }

    function applyTheme(theme, options = {}) {
        const { persist = false, animate = false } = options;
        const resolved = theme === 'dark' ? 'dark' : 'light';

        if (animate) {
            document.documentElement.classList.add('theme-transitioning');
            clearTimeout(themeTransitionTimer);
            themeTransitionTimer = setTimeout(() => {
                document.documentElement.classList.remove('theme-transitioning');
            }, 260);
        }

        document.documentElement.setAttribute('data-theme', resolved);

        if (metaThemeColor) {
            metaThemeColor.setAttribute('content', resolved === 'dark' ? '#0F0E0C' : '#FAFBF9');
        }

        if (themeToggle) {
            const isDark = resolved === 'dark';
            const nextLabel = isDark ? 'Switch to light mode' : 'Switch to dark mode';
            themeToggle.setAttribute('aria-label', nextLabel);
            themeToggle.setAttribute('aria-pressed', String(isDark));
            themeToggle.setAttribute('title', nextLabel);
        }

        if (persist) {
            try {
                localStorage.setItem(THEME_STORAGE_KEY, resolved);
            } catch {
                // Ignore storage errors in restricted contexts
            }
        }
    }

    // Sync initial button accessibility state with theme set in <head>
    const initialTheme = document.documentElement.getAttribute('data-theme') ||
        getSavedTheme() ||
        (themeMedia?.matches ? 'dark' : 'light');
    applyTheme(initialTheme, { persist: false, animate: false });

    themeToggle?.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
        applyTheme(current === 'dark' ? 'light' : 'dark', { persist: true, animate: true });
    });

    // Follow OS theme changes when user has not saved an explicit choice
    themeMedia?.addEventListener?.('change', (e) => {
        if (!getSavedTheme()) {
            applyTheme(e.matches ? 'dark' : 'light', { persist: false, animate: true });
        }
    });

    // Command palette refs
    const cmdOverlay = document.getElementById('cmd-overlay');
    const cmdBackdrop = document.getElementById('cmd-backdrop');
    const cmdTrigger = document.getElementById('cmd-trigger');
    const cmdClose = document.getElementById('cmd-close');
    const cmdInput = document.getElementById('cmd-input');
    const cmdResults = document.getElementById('cmd-results');

    /* -------------------- Rendering: Filter Tabs -------------------- */
    function renderFilterTabs() {
        filterTabsEl.innerHTML = CATEGORIES.map((cat) => {
            const active = cat === activeCategory;
            return `
                <button
                    type="button"
                    role="tab"
                    aria-selected="${active}"
                    class="filter-tab${active ? ' active' : ''}"
                    data-category="${cat}"
                >${cat}</button>
            `;
        }).join('');

        filterTabsEl.querySelectorAll('.filter-tab').forEach((btn) => {
            btn.addEventListener('click', () => {
                activeCategory = btn.dataset.category;
                renderFilterTabs();
                renderCards();
                const activeTab = filterTabsEl.querySelector('.filter-tab.active');
                if (activeTab && filterTabsEl.scrollWidth > filterTabsEl.clientWidth) {
                    const offset = activeTab.offsetLeft - (filterTabsEl.clientWidth - activeTab.offsetWidth) / 2;
                    filterTabsEl.scrollTo({ left: Math.max(0, offset), behavior: 'smooth' });
                }
            });
        });
    }

    /* -------------------- Rendering: Cards Grid -------------------- */
    function renderCards() {
        const filtered = FEATURES.filter(
            (f) => activeCategory === 'All' || f.category === activeCategory
        );

        cardsGridEl.innerHTML = filtered.map((feature, idx) => {
            const delay = Math.min(idx * 30, 300);

            return `
                <button
                    type="button"
                    class="card"
                    data-category="${feature.category}"
                    data-feature-id="${feature.id}"
                    style="animation-delay: ${delay}ms"
                    aria-label="Open ${feature.title} guide"
                >
                    <div class="card-top">
                        <div class="card-icon">
                            <i data-lucide="${feature.icon}" aria-hidden="true"></i>
                        </div>
                        <span class="card-cat">
                            <span class="card-cat-dot" aria-hidden="true"></span>
                            <span>${feature.category}</span>
                        </span>
                    </div>

                    <h3 class="card-title">${feature.title}</h3>
                    <p class="card-desc">${feature.summary}</p>

                    <div class="card-foot">
                        <span class="card-cta-label">Explore guide</span>
                        <span class="card-arrow" aria-hidden="true">
                            <i data-lucide="arrow-right"></i>
                        </span>
                    </div>
                </button>
            `;
        }).join('');

        cardsGridEl.querySelectorAll('.card').forEach((card) => {
            card.addEventListener('click', () => navigateTo(card.dataset.featureId));
        });

        lucide.createIcons();
    }

    /* -------------------- TOC & Scroll Spy -------------------- */
    function buildTableOfContents(contentArea) {
        const tocList = document.getElementById('toc-list');
        if (tocObserver) {
            tocObserver.disconnect();
            tocObserver = null;
        }

        const headings = Array.from(contentArea.querySelectorAll('h3'));
        if (headings.length === 0) {
            tocList.innerHTML = `<span class="toc-link">Overview</span>`;
            return;
        }

        headings.forEach((h, i) => {
            h.id = `section-${i + 1}`;
        });

        tocList.innerHTML = headings.map((h, i) => `
            <a href="#section-${i + 1}" class="toc-link${i === 0 ? ' active' : ''}" data-toc-id="section-${i + 1}">
                ${h.textContent.trim()}
            </a>
        `).join('');

        tocList.querySelectorAll('.toc-link').forEach((link) => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.getElementById(link.dataset.tocId);
                if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
        });

        tocObserver = new IntersectionObserver(
            (entries) => {
                const visible = entries.find((entry) => entry.isIntersecting);
                if (!visible) return;
                tocList.querySelectorAll('.toc-link').forEach((l) => {
                    const isActive = l.dataset.tocId === visible.target.id;
                    l.classList.toggle('active', isActive);
                    if (isActive && tocList.scrollWidth > tocList.clientWidth) {
                        const offset = l.offsetLeft - (tocList.clientWidth - l.offsetWidth) / 2;
                        tocList.scrollTo({ left: Math.max(0, offset), behavior: 'smooth' });
                    }
                });
            },
            { rootMargin: '-90px 0px -65% 0px', threshold: 0 }
        );

        headings.forEach((h) => tocObserver.observe(h));
    }

    /* -------------------- Detail View Navigation -------------------- */
    function navigateTo(name, options = {}) {
        const { pushHash = true } = options;
        const featureIdx = findFeatureIndex(name);
        const feature = FEATURES[featureIdx] || {
            id: name,
            title: name,
            category: 'Guide',
            icon: 'book-open',
            summary: ''
        };

        activeFeatureId = feature.id;

        if (pushHash) {
            history.pushState({ name: feature.id }, '', `#${toSlug(feature.id)}`);
        }

        mainView.classList.add('fade-out');

        setTimeout(() => {
            mainView.classList.add('hidden');
            mainView.classList.remove('fade-out');

            subView.classList.remove('hidden');
            subView.classList.remove('fade-in');
            void subView.offsetWidth;
            subView.classList.add('fade-in');

            const rawHtml = pageData[feature.id] || `
                <div class="welcome-section">
                    <h2 class="welcome-text">Welcome to ${feature.title}</h2>
                    <p class="welcome-desc">This section is being prepared with your custom content.</p>
                </div>
            `;

            document.getElementById('sub-icon').innerHTML = `<i data-lucide="${feature.icon}" aria-hidden="true"></i>`;
            document.getElementById('sub-category').textContent = feature.category;
            document.getElementById('sub-title').textContent = feature.title;
            document.getElementById('sub-summary').textContent = feature.summary;
            document.getElementById('sub-read-time').innerHTML = `
                <i data-lucide="clock" aria-hidden="true"></i>
                <span>${estimateReadTime(rawHtml)} min read</span>
            `;

            // Populate video walkthrough card
            const videoId = videoLinks[feature.id];
            const videoContainer = document.getElementById('sub-video-container');
            if (videoId) {
                videoContainer.innerHTML = `
                    <div class="video-wrapper" onclick="playVideo(this, '${videoId}')" role="button" tabindex="0" aria-label="Play ${feature.title} walkthrough video">
                        <img src="https://img.youtube.com/vi/${videoId}/maxresdefault.jpg" alt="${feature.title} walkthrough thumbnail" class="video-thumbnail">
                        <span class="video-label">
                            <span class="video-label-dot" aria-hidden="true"></span>
                            <span>WALKTHROUGH</span>
                        </span>
                        <div class="play-button" aria-hidden="true">
                            <i data-lucide="play"></i>
                        </div>
                    </div>
                `;
                const wrapper = videoContainer.querySelector('.video-wrapper');
                wrapper.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        playVideo(wrapper, videoId);
                    }
                });
            } else {
                videoContainer.innerHTML = '';
            }

            // Populate content area + TOC
            const contentArea = document.getElementById('sub-content');
            contentArea.innerHTML = rawHtml;
            buildTableOfContents(contentArea);

            // Prev / Next feature navigation
            const prevIdx = featureIdx >= 0 ? (featureIdx - 1 + FEATURES.length) % FEATURES.length : 0;
            const nextIdx = featureIdx >= 0 ? (featureIdx + 1) % FEATURES.length : 0;
            const prevFeature = FEATURES[prevIdx];
            const nextFeature = FEATURES[nextIdx];

            document.getElementById('prev-mini-btn').onclick = () => navigateTo(prevFeature.id);
            document.getElementById('next-mini-btn').onclick = () => navigateTo(nextFeature.id);

            document.getElementById('feature-stepper').innerHTML = `
                <button type="button" class="stepper-card prev" data-step="${prevFeature.id}">
                    <span class="stepper-label"><i data-lucide="arrow-left" aria-hidden="true"></i> Previous</span>
                    <span class="stepper-title">${prevFeature.title}</span>
                </button>
                <button type="button" class="stepper-card next" data-step="${nextFeature.id}">
                    <span class="stepper-label">Next <i data-lucide="arrow-right" aria-hidden="true"></i></span>
                    <span class="stepper-title">${nextFeature.title}</span>
                </button>
            `;
            document.querySelectorAll('.stepper-card').forEach((card) => {
                card.addEventListener('click', () => navigateTo(card.dataset.step));
            });

            lucide.createIcons();
            updateReadingProgress();
            scrollToTop(true);
        }, 180);
    }

    function goBack(pushHash = true) {
        if (!activeFeatureId && subView.classList.contains('hidden')) {
            scrollToTop();
            return;
        }

        activeFeatureId = null;
        if (pushHash) {
            history.pushState({}, '', window.location.pathname);
        }
        if (tocObserver) {
            tocObserver.disconnect();
            tocObserver = null;
        }
        readProgress.style.width = '0%';

        subView.classList.add('fade-out');
        setTimeout(() => {
            subView.classList.add('hidden');
            subView.classList.remove('fade-out');
            mainView.classList.remove('hidden');
            mainView.classList.remove('fade-in');
            void mainView.offsetWidth;
            mainView.classList.add('fade-in');
            scrollToTop(true);
        }, 180);
    }

    function jumpToCategory(category) {
        activeCategory = category;
        renderFilterTabs();
        renderCards();

        if (!subView.classList.contains('hidden')) {
            goBack(true);
            setTimeout(() => {
                document.getElementById('directory')?.scrollIntoView({ behavior: 'smooth' });
            }, 240);
        } else {
            document.getElementById('directory')?.scrollIntoView({ behavior: 'smooth' });
        }
    }

    /* -------------------- Command Palette (⌘K) -------------------- */
    function renderCmdResults() {
        const q = cmdInput.value.trim().toLowerCase();
        cmdMatches = FEATURES.filter((f) => {
            if (!q) return true;
            return (
                f.title.toLowerCase().includes(q) ||
                f.category.toLowerCase().includes(q) ||
                f.summary.toLowerCase().includes(q)
            );
        });

        if (cmdSelectedIdx >= cmdMatches.length) cmdSelectedIdx = 0;

        if (cmdMatches.length === 0) {
            cmdResults.innerHTML = `<div class="cmd-empty">No features matching “${cmdInput.value.trim()}”</div>`;
            return;
        }

        cmdResults.innerHTML = cmdMatches.map((f, idx) => `
            <button
                type="button"
                role="option"
                aria-selected="${idx === cmdSelectedIdx}"
                class="cmd-item${idx === cmdSelectedIdx ? ' selected' : ''}"
                data-cmd-id="${f.id}"
                data-cmd-idx="${idx}"
            >
                <div class="cmd-item-icon">
                    <i data-lucide="${f.icon}" aria-hidden="true"></i>
                </div>
                <div class="cmd-item-body">
                    <div class="cmd-item-title">${f.title}</div>
                    <div class="cmd-item-sub">${f.summary}</div>
                </div>
                <span class="cmd-item-cat">${f.category}</span>
            </button>
        `).join('');

        cmdResults.querySelectorAll('.cmd-item').forEach((item) => {
            item.addEventListener('click', () => {
                closeCmdPalette();
                navigateTo(item.dataset.cmdId);
            });
            item.addEventListener('mouseenter', () => {
                cmdSelectedIdx = Number(item.dataset.cmdIdx);
                cmdResults.querySelectorAll('.cmd-item').forEach((el, i) => {
                    el.classList.toggle('selected', i === cmdSelectedIdx);
                });
            });
        });

        lucide.createIcons();
    }

    function openCmdPalette() {
        cmdOverlay.classList.remove('hidden');
        document.body.classList.add('modal-open');
        cmdInput.value = '';
        cmdSelectedIdx = 0;
        renderCmdResults();
        setTimeout(() => cmdInput.focus(), 20);
    }

    function closeCmdPalette() {
        cmdOverlay.classList.add('hidden');
        document.body.classList.remove('modal-open');
    }

    /* -------------------- Scroll Effects -------------------- */
    function updateReadingProgress() {
        if (subView.classList.contains('hidden')) {
            readProgress.style.width = '0%';
            return;
        }
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
        readProgress.style.width = `${pct}%`;
    }

    window.addEventListener('scroll', () => {
        header.classList.toggle('scrolled', window.scrollY > 12);
        updateReadingProgress();
    }, { passive: true });

    /* -------------------- Event Bindings -------------------- */
    document.querySelectorAll('[data-nav-category]').forEach((el) => {
        el.addEventListener('click', () => jumpToCategory(el.dataset.navCategory));
    });

    document.getElementById('brand-home').addEventListener('click', (e) => {
        e.preventDefault();
        goBack(true);
    });

    document.getElementById('footer-home').addEventListener('click', (e) => {
        e.preventDefault();
        goBack(true);
    });

    // Command palette events
    cmdTrigger.addEventListener('click', openCmdPalette);
    cmdBackdrop.addEventListener('click', closeCmdPalette);
    cmdClose?.addEventListener('click', closeCmdPalette);
    cmdInput.addEventListener('input', () => {
        cmdSelectedIdx = 0;
        renderCmdResults();
    });
    cmdInput.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (cmdMatches.length) {
                cmdSelectedIdx = (cmdSelectedIdx + 1) % cmdMatches.length;
                renderCmdResults();
                cmdResults.querySelector('.cmd-item.selected')?.scrollIntoView({ block: 'nearest' });
            }
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (cmdMatches.length) {
                cmdSelectedIdx = (cmdSelectedIdx - 1 + cmdMatches.length) % cmdMatches.length;
                renderCmdResults();
                cmdResults.querySelector('.cmd-item.selected')?.scrollIntoView({ block: 'nearest' });
            }
        } else if (e.key === 'Enter' && cmdMatches[cmdSelectedIdx]) {
            e.preventDefault();
            const chosen = cmdMatches[cmdSelectedIdx];
            closeCmdPalette();
            navigateTo(chosen.id);
        }
    });

    // Global keyboard shortcuts: Cmd/Ctrl+K, Esc
    document.addEventListener('keydown', (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            if (cmdOverlay.classList.contains('hidden')) {
                openCmdPalette();
            } else {
                closeCmdPalette();
            }
        } else if (e.key === 'Escape' && !cmdOverlay.classList.contains('hidden')) {
            closeCmdPalette();
        }
    });

    // Expose globals for inline handlers
    window.navigateTo = (name) => navigateTo(name);
    window.goBack = () => goBack(true);
    window.playVideo = playVideo;

    // Hash / history routing
    window.addEventListener('popstate', () => {
        const slug = window.location.hash.replace(/^#/, '');
        const match = slug ? findFeatureBySlug(slug) : null;
        if (match) {
            navigateTo(match.id, { pushHash: false });
        } else if (!subView.classList.contains('hidden')) {
            goBack(false);
        }
    });

    // Initial render
    renderFilterTabs();
    renderCards();

    // Open direct hash URL on first load
    const initialSlug = window.location.hash.replace(/^#/, '');
    const initialFeature = initialSlug ? findFeatureBySlug(initialSlug) : null;
    if (initialFeature) {
        navigateTo(initialFeature.id, { pushHash: false });
    }
}
