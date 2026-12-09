interface ScrollLockState {
  locks: Set<string>;
  lockedY: number;
  savedScrollBehavior: string;
  lastTouchY: number | null;
  cleanup: (() => void) | null;
}

declare global {
  interface Window {
    __portfolioScrollLockState?: ScrollLockState;
    __portfolioScrollLock?: {
      acquire: (id: string) => void;
      release: (id: string) => void;
    };
  }
}

function getState(): ScrollLockState {
  if (!window.__portfolioScrollLockState) {
    window.__portfolioScrollLockState = {
      locks: new Set<string>(),
      lockedY: 0,
      savedScrollBehavior: '',
      lastTouchY: null,
      cleanup: null
    };
  }
  return window.__portfolioScrollLockState;
}

function getFrontmostLock(locks: Set<string>): string | null {
  if (locks.has('code-drawer')) return 'code-drawer';
  if (locks.has('self-pr-drawer')) return 'self-pr-drawer';
  if (locks.has('work-drawer')) return 'work-drawer';
  return null;
}

function findAllowedScroller(target: EventTarget | null, frontLock: string | null): HTMLElement | null {
  if (!frontLock || frontLock === 'code-drawer') return null;
  if (!(target instanceof Element)) return null;
  return target.closest(`[data-scroll-allow="${frontLock}"]`) as HTMLElement | null;
}

function installGlobalGuards(state: ScrollLockState): void {
  if (state.cleanup) return;

  const html = document.documentElement;
  state.lockedY = window.scrollY;
  state.savedScrollBehavior = html.style.scrollBehavior;
  html.style.scrollBehavior = 'auto';
  html.dataset.scrollLocked = '1';

  const handleScroll = () => {
    if (window.scrollY !== state.lockedY) {
      window.scrollTo(0, state.lockedY);
    }
  };

  const handleWheel = (e: WheelEvent) => {
    const front = getFrontmostLock(state.locks);
    const allowEl = findAllowedScroller(e.target, front);
    if (!allowEl) {
      e.preventDefault();
      return;
    }

    if (Math.abs(e.deltaY) >= Math.abs(e.deltaX)) {
      const maxScroll = allowEl.scrollHeight - allowEl.clientHeight;
      if (maxScroll <= 0) {
        e.preventDefault();
      } else if (e.deltaY < 0 && allowEl.scrollTop <= 0) {
        e.preventDefault();
      } else if (e.deltaY > 0 && allowEl.scrollTop >= maxScroll - 1) {
        e.preventDefault();
      }
    }
  };

  const handleTouchStart = (e: TouchEvent) => {
    if (e.touches.length === 1) {
      state.lastTouchY = e.touches[0].clientY;
    } else {
      state.lastTouchY = null;
    }
  };

  const handleTouchMove = (e: TouchEvent) => {
    const front = getFrontmostLock(state.locks);
    const allowEl = findAllowedScroller(e.target, front);
    if (!allowEl) {
      e.preventDefault();
      return;
    }

    const maxScroll = allowEl.scrollHeight - allowEl.clientHeight;
    if (maxScroll <= 0) {
      e.preventDefault();
      return;
    }

    if (e.touches.length === 1 && state.lastTouchY !== null) {
      const currentY = e.touches[0].clientY;
      const deltaY = state.lastTouchY - currentY;
      state.lastTouchY = currentY;
      if (deltaY < 0 && allowEl.scrollTop <= 0) {
        e.preventDefault();
      } else if (deltaY > 0 && allowEl.scrollTop >= maxScroll - 1) {
        e.preventDefault();
      }
    }
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    const scrollKeys = new Set(['PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown', ' ']);
    if (!scrollKeys.has(e.key)) return;

    const target = e.target as HTMLElement | null;
    if (e.key === ' ' && target && /^(BUTTON|A|INPUT|TEXTAREA|SELECT)$/i.test(target.tagName)) {
      return;
    }
    if (target && /^(INPUT|TEXTAREA|SELECT)$/i.test(target.tagName)) {
      return;
    }

    const front = getFrontmostLock(state.locks);
    const allowEl = findAllowedScroller(target, front);
    if (!allowEl) {
      e.preventDefault();
    }
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  window.addEventListener('wheel', handleWheel, { passive: false, capture: true });
  window.addEventListener('touchstart', handleTouchStart, { passive: true, capture: true });
  window.addEventListener('touchmove', handleTouchMove, { passive: false, capture: true });
  window.addEventListener('keydown', handleKeyDown, { capture: true });

  state.cleanup = () => {
    window.removeEventListener('scroll', handleScroll);
    window.removeEventListener('wheel', handleWheel, { capture: true });
    window.removeEventListener('touchstart', handleTouchStart, { capture: true });
    window.removeEventListener('touchmove', handleTouchMove, { capture: true });
    window.removeEventListener('keydown', handleKeyDown, { capture: true });
    delete html.dataset.scrollLocked;
    html.style.scrollBehavior = state.savedScrollBehavior;
    state.lastTouchY = null;
    state.cleanup = null;
  };
}

export function acquireScrollLock(id: string): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const state = getState();
  const wasEmpty = state.locks.size === 0;
  state.locks.add(id);

  if (wasEmpty && state.locks.size > 0) {
    installGlobalGuards(state);
  }
}

export function releaseScrollLock(id: string): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const state = getState();
  if (!state.locks.has(id)) return;
  state.locks.delete(id);

  if (state.locks.size === 0 && state.cleanup) {
    state.cleanup();
  }
}

if (typeof window !== 'undefined') {
  window.__portfolioScrollLock = {
    acquire: acquireScrollLock,
    release: releaseScrollLock
  };
}
