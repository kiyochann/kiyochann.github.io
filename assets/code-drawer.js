// ============================================================
//  Code Architecture Drawer Extension
//  Integrates code-walkthrough pages into the existing work detail drawer.
// ============================================================
(function () {
  const shootingGameCodePage = {
    url: './code-shooting-game.html',
    index: '02',
    label: 'ShootingGame（AI不使用/クラス設計） · コード解説・細かな意図'
  };

  const monochromeCodePage = {
    url: './code-monochrome.html',
    index: '06',
    label: 'Monochrome（仮称） · コード解説・細かな意図'
  };

  const CODE_PAGES = {
    DialogueSystem: {
      url: './code-dialogue-system.html',
      index: '01',
      label: 'DialogueSystem · コード解説・細かな意図'
    },
    ShootingGame: shootingGameCodePage,
    'ShootingGame（AI不使用/クラス設計）': shootingGameCodePage,
    UnityDrawingSystem: {
      url: './code-unity-drawing-system.html',
      index: '03',
      label: 'UnityDrawingSystem · コード解説・細かな意図'
    },
    Monochrome: monochromeCodePage,
    'Monochrome（仮称）': monochromeCodePage
  };

  let codeDrawerOverlay = null;
  let codeDrawerAside = null;
  let codeDrawerHeader = null;
  let codeDrawerTitleEl = null;
  let codeDrawerIndexEl = null;
  let codeDrawerIframe = null;
  let codeDrawerNewTabLink = null;
  let activeWorkDialog = null;
  let activeWorkBackdrop = null;
  let activeWorkAside = null;
  let isCodeDrawerOpen = false;
  let codeDrawerMode = 'standalone';

  function acquireCodeScrollLock() {
    if (window.__portfolioScrollLock && typeof window.__portfolioScrollLock.acquire === 'function') {
      window.__portfolioScrollLock.acquire('code-drawer');
      return;
    }
    const html = document.documentElement;
    const state = window.__portfolioScrollLockState || (window.__portfolioScrollLockState = {
      locks: new Set(),
      lockedY: window.scrollY,
      savedScrollBehavior: '',
      lastTouchY: null,
      cleanup: null
    });
    const wasEmpty = state.locks.size === 0;
    state.locks.add('code-drawer');
    if (wasEmpty && !state.cleanup) {
      state.lockedY = window.scrollY;
      state.savedScrollBehavior = html.style.scrollBehavior;
      html.style.scrollBehavior = 'auto';
      html.dataset.scrollLocked = '1';
      const keepY = () => {
        if (window.scrollY !== state.lockedY) window.scrollTo(0, state.lockedY);
      };
      const blockWheel = (e) => e.preventDefault();
      window.addEventListener('scroll', keepY, { passive: true });
      window.addEventListener('wheel', blockWheel, { passive: false, capture: true });
      state.cleanup = () => {
        window.removeEventListener('scroll', keepY);
        window.removeEventListener('wheel', blockWheel, { capture: true });
        delete html.dataset.scrollLocked;
        html.style.scrollBehavior = state.savedScrollBehavior;
        state.cleanup = null;
      };
    }
  }

  function releaseCodeScrollLock() {
    if (window.__portfolioScrollLock && typeof window.__portfolioScrollLock.release === 'function') {
      window.__portfolioScrollLock.release('code-drawer');
      return;
    }
    const state = window.__portfolioScrollLockState;
    if (!state || !state.locks.has('code-drawer')) return;
    state.locks.delete('code-drawer');
    if (state.locks.size === 0 && state.cleanup) {
      state.cleanup();
    }
  }

  const style = document.createElement('style');
  style.textContent = `
    .work-backdrop-enhanced {
      background-color: rgba(103, 50, 59, 0.28) !important;
      pointer-events: auto !important;
      cursor: pointer;
      transition: background-color 0.24s ease !important;
    }
    .work-backdrop-enhanced.is-deeper-dim {
      background-color: rgba(103, 50, 59, 0.52) !important;
    }
    .work-drawer-shifted {
      transition: transform 0.24s cubic-bezier(0.16, 1, 0.3, 1), filter 0.24s ease !important;
    }
    .work-drawer-shifted.is-shifted-left {
      filter: brightness(0.72);
      cursor: pointer;
    }
    @media (min-width: 640px) {
      .work-drawer-shifted.is-shifted-left {
        transform: translateX(-20vw) !important;
      }
    }
    .code-drawer-backdrop {
      position: fixed;
      inset: 0;
      z-index: 60;
      display: flex;
      justify-content: flex-end;
      background: transparent;
      opacity: 0;
      pointer-events: none;
      overscroll-behavior: none;
      transition: opacity 0.2s ease;
    }
    .code-drawer-backdrop.open {
      opacity: 1;
      pointer-events: auto;
    }
    .code-drawer-backdrop.standalone-dim.open {
      background: rgba(103, 50, 59, 0.28);
    }
    .code-drawer-panel {
      display: flex;
      flex-direction: column;
      height: 100dvh;
      width: 95vw;
      max-width: 980px;
      background-color: #ECE0A9;
      background-image:
        linear-gradient(rgba(236, 224, 169, 0.36), rgba(236, 224, 169, 0.36)),
        url('/images/kinako-texture.jpg');
      background-repeat: repeat;
      background-size: 420px 420px;
      color: #67323B;
      border-left: 1px solid rgba(103, 50, 59, 0.3);
      box-shadow: inset 1px 0 0 rgba(255, 254, 238, 0.55), -16px 0 40px rgba(103, 50, 59, 0.24);
      transform: translateX(100%);
      transition: transform 0.24s cubic-bezier(0.16, 1, 0.3, 1);
      overscroll-behavior: contain;
      cursor: default;
    }
    @media (min-width: 640px) {
      .code-drawer-panel { width: 74vw; }
    }
    @media (min-width: 1024px) {
      .code-drawer-panel { width: 64vw; }
    }
    .code-drawer-backdrop.open .code-drawer-panel {
      transform: translateX(0);
    }
    /* Match main portfolio tactile button animations */
    .drawer-tactile-btn {
      transition: transform 0.16s cubic-bezier(0.16, 1, 0.3, 1),
                  background-color 0.18s cubic-bezier(0.16, 1, 0.3, 1),
                  color 0.16s cubic-bezier(0.16, 1, 0.3, 1),
                  box-shadow 0.18s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .drawer-tactile-btn:hover {
      background-color: #F2CE79;
      background-image:
        linear-gradient(rgba(242, 206, 121, 0.46), rgba(242, 206, 121, 0.46)),
        url('/images/kinako-texture.jpg');
      background-repeat: repeat;
      background-size: 360px 360px;
      color: #67323B;
      transform: translate(-1.5px, -1.5px);
      box-shadow: 3px 3px 0 #67323B;
    }
    .drawer-tactile-btn:active {
      transform: translate(1px, 1px);
      box-shadow: none;
    }
  `;
  document.head.appendChild(style);

  function getMainHeaderHeight() {
    const mainHeader = document.querySelector('header.sticky') || document.querySelector('header');
    if (mainHeader) {
      const h = Math.round(mainHeader.getBoundingClientRect().height);
      if (h > 0) return h;
    }
    return 65;
  }

  function syncDrawerHeaderHeights() {
    const h = getMainHeaderHeight();
    if (activeWorkAside && activeWorkAside.firstElementChild) {
      activeWorkAside.firstElementChild.style.height = h + 'px';
      activeWorkAside.firstElementChild.style.minHeight = h + 'px';
      activeWorkAside.firstElementChild.style.boxSizing = 'border-box';
    }
    if (codeDrawerHeader) {
      codeDrawerHeader.style.height = h + 'px';
      codeDrawerHeader.style.minHeight = h + 'px';
      codeDrawerHeader.style.boxSizing = 'border-box';
    }
  }

  function closeWorkDrawer() {
    if (!activeWorkAside) return;
    const closeBtn = activeWorkAside.querySelector('button[aria-label="閉じる"]');
    if (closeBtn) {
      closeBtn.click();
    } else {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    }
  }

  function ensureCodeDrawer() {
    if (codeDrawerOverlay) return;

    codeDrawerOverlay = document.createElement('div');
    codeDrawerOverlay.className = 'code-drawer-backdrop';
    codeDrawerOverlay.setAttribute('role', 'dialog');
    codeDrawerOverlay.setAttribute('aria-modal', 'true');
    codeDrawerOverlay.setAttribute('aria-label', 'コード解説・細かな意図');

    codeDrawerOverlay.innerHTML = `
      <aside class="code-drawer-panel">
        <div id="code-drawer-header" class="flex items-center justify-between gap-4 border-b border-[#67323B]/25 bg-[#745350]/95 px-5 sm:px-6 text-[#FFFEEE] shrink-0">
          <div class="flex items-center gap-3 min-w-0">
            <span class="inline-block h-[3px] w-4 bg-[#F2CE79] shrink-0" aria-hidden="true"></span>
            <span id="code-drawer-index" class="font-mono-spec text-xs font-semibold text-[#F2CE79] shrink-0">01</span>
            <span id="code-drawer-title" class="font-mono-spec text-xs text-[#FFFEEE]/95 truncate">コード解説・細かな意図</span>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <a id="code-drawer-newtab" href="#" target="_blank" rel="noopener noreferrer"
               class="drawer-tactile-btn inline-flex h-8 items-center gap-1.5 border border-[#F2CE79]/50 bg-[#67323B]/40 px-2.5 text-xs font-medium text-[#FFFEEE]">
              <span>別タブで開く</span>
            </a>
            <button type="button" id="code-drawer-close" aria-label="閉じる"
               class="drawer-tactile-btn inline-flex h-8 items-center gap-1.5 border border-[#F2CE79]/50 bg-[#67323B]/50 px-2.5 text-xs font-medium text-[#F2CE79]">
              <span class="hidden sm:inline">閉じる</span>
              <span aria-hidden="true">✕</span>
            </button>
          </div>
        </div>
        <iframe id="code-drawer-iframe" title="コード解説" class="w-full flex-1 border-0 bg-[#ECE0A9] overscroll-contain"></iframe>
      </aside>
    `;

    document.body.appendChild(codeDrawerOverlay);

    codeDrawerAside = codeDrawerOverlay.querySelector('.code-drawer-panel');
    codeDrawerHeader = codeDrawerOverlay.querySelector('#code-drawer-header');
    codeDrawerTitleEl = codeDrawerOverlay.querySelector('#code-drawer-title');
    codeDrawerIndexEl = codeDrawerOverlay.querySelector('#code-drawer-index');
    codeDrawerIframe = codeDrawerOverlay.querySelector('#code-drawer-iframe');
    codeDrawerNewTabLink = codeDrawerOverlay.querySelector('#code-drawer-newtab');

    syncDrawerHeaderHeights();

    codeDrawerOverlay.addEventListener('click', (e) => {
      if (e.target !== codeDrawerOverlay) return;

      let clickedOnWorkAside = false;
      if (activeWorkAside) {
        const rect = activeWorkAside.getBoundingClientRect();
        clickedOnWorkAside =
          e.clientX >= rect.left &&
          e.clientX <= rect.right &&
          e.clientY >= rect.top &&
          e.clientY <= rect.bottom;
      }

      closeCodeDrawer();
      if (!clickedOnWorkAside) {
        closeWorkDrawer();
      }
    });

    codeDrawerAside.addEventListener('click', (e) => e.stopPropagation());
    codeDrawerOverlay.querySelector('#code-drawer-close').addEventListener('click', closeCodeDrawer);

    // Block wheel/touch scroll leakage on dimmed backdrop or header behind the frontmost drawer
    const preventBackdropScroll = (e) => {
      if (e.target === codeDrawerOverlay || (codeDrawerHeader && codeDrawerHeader.contains(e.target))) {
        e.preventDefault();
      }
    };
    codeDrawerOverlay.addEventListener('wheel', preventBackdropScroll, { passive: false });
    codeDrawerOverlay.addEventListener('touchmove', preventBackdropScroll, { passive: false });

    codeDrawerIframe.addEventListener('load', () => {
      try {
        const win = codeDrawerIframe.contentWindow;
        const doc = codeDrawerIframe.contentDocument;
        if (win && doc && !doc.documentElement.dataset.scrollGuardBound) {
          doc.documentElement.dataset.scrollGuardBound = '1';
          win.addEventListener('wheel', (e) => {
            if (Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
            const scroller = doc.scrollingElement || doc.documentElement;
            const maxScroll = scroller.scrollHeight - scroller.clientHeight;
            if (maxScroll <= 0) {
              e.preventDefault();
            } else if (e.deltaY < 0 && scroller.scrollTop <= 0) {
              e.preventDefault();
            } else if (e.deltaY > 0 && scroller.scrollTop >= maxScroll - 1) {
              e.preventDefault();
            }
          }, { passive: false, capture: true });
        }
      } catch (_err) {
        // ignore
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isCodeDrawerOpen) {
        e.stopImmediatePropagation();
        closeCodeDrawer();
      }
    }, true);
  }

  function openCodeDrawer(entry, options) {
    ensureCodeDrawer();
    syncDrawerHeaderHeights();
    const isStandalone = Boolean(options && options.standalone);
    codeDrawerMode = isStandalone ? 'standalone' : (activeWorkAside ? 'attached' : 'standalone');
    isCodeDrawerOpen = true;
    acquireCodeScrollLock();

    codeDrawerIndexEl.textContent = entry.index;
    codeDrawerTitleEl.textContent = entry.label;
    codeDrawerNewTabLink.href = entry.url;
    if (codeDrawerIframe.getAttribute('src') !== entry.url) {
      codeDrawerIframe.setAttribute('src', entry.url);
    } else {
      try {
        if (codeDrawerIframe.contentWindow) {
          codeDrawerIframe.contentWindow.scrollTo(0, 0);
        }
      } catch (_err) {
        // ignore cross-origin access if any
      }
    }

    if (codeDrawerMode === 'attached' && activeWorkAside) {
      codeDrawerOverlay.classList.remove('standalone-dim');
      activeWorkAside.classList.add('work-drawer-shifted', 'is-shifted-left');
      if (activeWorkBackdrop) {
        activeWorkBackdrop.classList.add('is-deeper-dim');
      }
    } else {
      codeDrawerOverlay.classList.add('standalone-dim');
      if (activeWorkAside) {
        activeWorkAside.classList.remove('is-shifted-left');
      }
      if (activeWorkBackdrop) {
        activeWorkBackdrop.classList.remove('is-deeper-dim');
      }
    }

    void codeDrawerOverlay.offsetWidth;
    requestAnimationFrame(() => {
      if (isCodeDrawerOpen && codeDrawerOverlay) {
        codeDrawerOverlay.classList.add('open');
      }
    });
  }

  function closeCodeDrawer() {
    if (!isCodeDrawerOpen) return;
    isCodeDrawerOpen = false;
    codeDrawerMode = 'standalone';
    releaseCodeScrollLock();

    if (codeDrawerOverlay) {
      codeDrawerOverlay.classList.remove('open', 'standalone-dim');
    }
    if (activeWorkAside) {
      activeWorkAside.classList.remove('is-shifted-left');
    }
    if (activeWorkBackdrop) {
      activeWorkBackdrop.classList.remove('is-deeper-dim');
    }
  }

  window.openCodeDrawerByWorkTitle = function (title) {
    if (!title) return false;
    const entry = CODE_PAGES[String(title).trim()];
    if (!entry) return false;
    openCodeDrawer(entry, { standalone: true });
    return true;
  };

  window.closeCodeDrawer = closeCodeDrawer;

  window.addEventListener('open-code-drawer', (e) => {
    const title = e && e.detail && e.detail.title;
    if (title) {
      window.openCodeDrawerByWorkTitle(title);
    }
  });

  function syncWorkDrawerButton() {
    const titleEl = document.getElementById('work-drawer-title');
    if (!titleEl) {
      activeWorkDialog = null;
      activeWorkBackdrop = null;
      activeWorkAside = null;
      if (isCodeDrawerOpen && codeDrawerMode === 'attached') closeCodeDrawer();
      return;
    }

    const dialog = titleEl.closest('[role="dialog"]');
    const aside = dialog ? dialog.querySelector('aside') : null;
    const backdrop = dialog ? dialog.firstElementChild : null;
    if (!aside) return;

    activeWorkDialog = dialog;
    activeWorkAside = aside;
    aside.classList.add('work-drawer-shifted');
    syncDrawerHeaderHeights();

    // Also align tactile button animation on the parent drawer's close/prev/next buttons if needed
    aside.querySelectorAll('button[aria-label="閉じる"], button[aria-label="前の作品"], button[aria-label="次の作品"]').forEach((btn) => {
      if (!btn.classList.contains('drawer-tactile-btn')) {
        btn.classList.add('drawer-tactile-btn');
      }
    });

    if (backdrop && backdrop !== aside) {
      activeWorkBackdrop = backdrop;
      backdrop.classList.add('work-backdrop-enhanced');
      if (isCodeDrawerOpen) {
        backdrop.classList.add('is-deeper-dim');
      }
      if (!backdrop.dataset.codeDrawerBound) {
        backdrop.dataset.codeDrawerBound = '1';
        backdrop.addEventListener('click', (e) => {
          e.stopPropagation();
          if (isCodeDrawerOpen) closeCodeDrawer();
          closeWorkDrawer();
        });
      }
    }

    const title = titleEl.textContent.trim();
    const entry = CODE_PAGES[title];

    const sections = aside.querySelectorAll('section');
    let targetSection = null;
    sections.forEach((sec) => {
      const h3 = sec.querySelector('h3');
      if (h3 && h3.textContent.includes('3. 技術的なこだわり')) {
        targetSection = sec;
      }
    });

    const existingBtnWrap = aside.querySelector('#code-walkthrough-trigger-wrap');

    if (!entry || !targetSection) {
      if (existingBtnWrap) existingBtnWrap.remove();
      if (isCodeDrawerOpen && codeDrawerMode === 'attached') closeCodeDrawer();
      return;
    }

    if (existingBtnWrap && existingBtnWrap.dataset.workTitle === title) {
      return;
    }

    if (existingBtnWrap) existingBtnWrap.remove();

    const wrap = document.createElement('div');
    wrap.id = 'code-walkthrough-trigger-wrap';
    wrap.dataset.workTitle = title;
    wrap.className = 'pt-3 border-t border-[#E9DEBB] mt-3';
    wrap.innerHTML = `
      <button type="button" class="btn-akane group inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#67323B]">
        <span>コードの解説・細かな意図を開く</span>
        <span aria-hidden="true" class="transition-transform duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5">↗</span>
      </button>
    `;

    wrap.querySelector('button').addEventListener('click', (e) => {
      e.stopPropagation();
      openCodeDrawer(entry, { standalone: false });
    });

    targetSection.appendChild(wrap);
  }

  window.addEventListener('resize', syncDrawerHeaderHeights);

  const observer = new MutationObserver(() => {
    syncWorkDrawerButton();
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true
  });
})();
