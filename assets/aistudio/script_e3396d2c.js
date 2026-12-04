// ============================================================
//  Portfolio JavaScript - 前田清斗 (kiyo)
// ============================================================

// --- ハンバーガーメニュー (スマホ) ---
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');

if (hamburger && mobileMenu) {
  hamburger.addEventListener('click', () => {
    mobileMenu.classList.toggle('open');
  });

  document.querySelectorAll('.mobile-link').forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
    });
  });
}

// --- スクロールで Navbar に影を追加 ---
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  if (navbar) {
    if (window.scrollY > 40) {
      navbar.style.boxShadow = '0 2px 12px rgba(0,0,0,0.04)';
    } else {
      navbar.style.boxShadow = 'none';
    }
  }
});

// --- サムネイル内のインライン動画再生 (YouTube & mp4 両対応) ---
document.querySelectorAll('.play-video-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const youtubeId = btn.getAttribute('data-youtube');
    const videoUrl = btn.getAttribute('data-video');
    const targetId = btn.getAttribute('data-target');
    const targetThumb = document.getElementById(targetId);

    if (!targetThumb) return;

    if (youtubeId) {
      // YouTube iframe 埋め込み自動再生
      targetThumb.innerHTML = `
        <iframe 
          src="https://www.youtube.com/embed/${youtubeId}?autoplay=1&rel=0&modestbranding=1" 
          title="YouTube video player" 
          frameborder="0" 
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
          allowfullscreen 
          style="width:100%;height:100%;border:none;background:#000;">
        </iframe>
      `;
    } else if (videoUrl) {
      // HTML5 video 再生
      targetThumb.innerHTML = `
        <video src="${videoUrl}" controls autoplay playsinline style="width:100%;height:100%;object-fit:contain;background:#000;">
          お使いのブラウザは動画再生に対応していません。
        </video>
      `;
    }
  });
});

// --- スクロールアニメーション (Intersection Observer) ---
const animateOnScroll = () => {
  const elements = document.querySelectorAll('.work-card, .about-card, .section-title, .section-desc');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  elements.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(8px)';
    el.style.transition = 'opacity 0.15s ease, transform 0.15s ease';
    observer.observe(el);
  });
};

document.addEventListener('DOMContentLoaded', () => {
  animateOnScroll();
});

// --- モーダル共通制御 ---
const openModal = (modal) => {
  if (!modal) return;
  modal.classList.add('active');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
};

const closeModal = (modal) => {
  if (!modal) return;
  modal.classList.remove('active');
  modal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('modal-open');
  if (modal.id === 'work-modal') {
    const media = document.getElementById('work-modal-media');
    if (media) media.innerHTML = '';
  }
};

document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal(overlay);
  });
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay.active').forEach(closeModal);
  }
});

// --- 自己PR モーダル ---
const prModal = document.getElementById('pr-modal');
const prModalClose = document.getElementById('pr-modal-close');

document.querySelectorAll('.open-pr-modal-btn').forEach(btn => {
  btn.addEventListener('click', () => openModal(prModal));
});
if (prModalClose) {
  prModalClose.addEventListener('click', () => closeModal(prModal));
}

// --- 作品詳細 モーダル ---
const workModal = document.getElementById('work-modal');
const workModalClose = document.getElementById('work-modal-close');

if (workModalClose) {
  workModalClose.addEventListener('click', () => closeModal(workModal));
}

const playMediaInModal = (container, youtubeId, videoUrl) => {
  if (youtubeId) {
    container.innerHTML = `
      <iframe
        src="https://www.youtube.com/embed/${youtubeId}?autoplay=1&rel=0&modestbranding=1"
        title="YouTube video player"
        frameborder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowfullscreen
        style="width:100%;height:100%;border:none;background:#000;">
      </iframe>
    `;
  } else if (videoUrl) {
    container.innerHTML = `
      <video src="${videoUrl}" controls autoplay playsinline style="width:100%;height:100%;object-fit:contain;background:#000;">
        お使いのブラウザは動画再生に対応していません。
      </video>
    `;
  }
};

document.querySelectorAll('.featured-work, .work-card').forEach(card => {
  card.addEventListener('click', (e) => {
    if (e.target.closest('a, iframe') || (e.target.closest('button') && !e.target.closest('.work-btn-detail'))) return;

    const isFeatured = card.classList.contains('featured-work');
    const titleEl = card.querySelector(isFeatured ? '.featured-title' : '.work-title');
    const metaEl = card.querySelector(isFeatured ? '.featured-meta' : '.work-meta-row, .work-meta');
    const descEl = card.querySelector(isFeatured ? '.featured-desc' : '.work-desc');
    const pointsEl = card.querySelector(isFeatured ? '.featured-points' : '.work-points');
    const tagsEl = card.querySelector('.work-tags');
    const linksEl = card.querySelector('.work-links');
    const videoEl = card.querySelector('video');
    const playBtn = card.querySelector('.play-video-btn');
    const improvementText = card.getAttribute('data-improvement');

    const badgesContainer = document.getElementById('work-modal-badges');
    badgesContainer.innerHTML = '';
    card.querySelectorAll('.badge-featured, .badge-genre').forEach(b => {
      badgesContainer.appendChild(b.cloneNode(true));
    });

    document.getElementById('work-modal-title').textContent = titleEl ? titleEl.textContent.trim() : '';
    document.getElementById('work-modal-desc').textContent = descEl ? descEl.textContent.trim() : '';

    // 2. 開発環境・担当箇所テーブル
    const specBody = document.getElementById('work-modal-spec-body');
    specBody.innerHTML = '';
    if (metaEl) {
      metaEl.querySelectorAll('span').forEach(sp => {
        const text = sp.textContent.trim();
        const parts = text.split(':');
        const tr = document.createElement('tr');
        if (parts.length >= 2) {
          tr.innerHTML = `<td>${parts[0].trim()}</td><td>${parts.slice(1).join(':').trim()}</td>`;
        } else {
          tr.innerHTML = `<td>情報</td><td>${text}</td>`;
        }
        specBody.appendChild(tr);
      });
    }
    document.getElementById('work-modal-tags').innerHTML = tagsEl ? tagsEl.innerHTML : '';

    // 3. 技術的なこだわり・実装のポイント
    const pointsBox = document.getElementById('work-modal-points-box');
    if (pointsEl) {
      pointsBox.style.display = 'block';
      const clonePoints = pointsEl.cloneNode(true);
      const cloneTitle = clonePoints.querySelector('.featured-points-title, .work-points-title');
      if (cloneTitle) cloneTitle.remove();
      document.getElementById('work-modal-points-body').innerHTML = clonePoints.innerHTML.trim();
    } else {
      pointsBox.style.display = 'none';
    }

    // 4. 反省点・今後の改善案
    const impBox = document.getElementById('work-modal-improvement-box');
    const impBody = document.getElementById('work-modal-improvement-body');
    if (improvementText) {
      impBox.style.display = 'block';
      impBody.textContent = improvementText;
    } else {
      impBox.style.display = 'none';
    }

    const modalLinks = document.getElementById('work-modal-links');
    if (linksEl) {
      const cloneLinks = linksEl.cloneNode(true);
      cloneLinks.querySelectorAll('.work-btn-detail').forEach(b => b.remove());
      modalLinks.innerHTML = cloneLinks.innerHTML;
    } else {
      modalLinks.innerHTML = '';
    }

    // 動画メディア（YouTube優先またはMP4をコントローラ付きで再生）
    const mediaContainer = document.getElementById('work-modal-media');
    mediaContainer.innerHTML = '';
    const youtubeId = playBtn ? playBtn.getAttribute('data-youtube') : null;
    const videoUrl = (playBtn ? playBtn.getAttribute('data-video') : null) || (videoEl ? videoEl.getAttribute('src') : null);

    if (videoUrl) {
      mediaContainer.innerHTML = `
        <video src="${videoUrl}" poster="${videoEl ? videoEl.getAttribute('poster') || '' : ''}" controls autoplay muted loop playsinline>
          お使いのブラウザは動画再生に対応していません。
        </video>
      `;
    } else if (youtubeId) {
      playMediaInModal(mediaContainer, youtubeId, null);
    }

    openModal(workModal);
  });
});

// --- 設計比較UI (Before / After タブ切替) ---
document.querySelectorAll('.diff-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    const target = tab.getAttribute('data-diff');
    document.querySelectorAll('.diff-tab').forEach(t => {
      t.classList.remove('active');
      t.setAttribute('aria-selected', 'false');
    });
    document.querySelectorAll('.diff-panel').forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    tab.setAttribute('aria-selected', 'true');
    const panel = document.getElementById(`diff-${target}`);
    if (panel) panel.classList.add('active');
  });
});

// --- チャプターミニマップ（現在地トラッキング） ---
const minimapItems = document.querySelectorAll('.minimap-item');
const sectionIds = ['home', 'works', 'architecture', 'about', 'contact'];
const sections = sectionIds.map(id => document.getElementById(id)).filter(Boolean);

const updateMinimap = () => {
  const scrollPos = window.scrollY + 180;
  let currentId = 'home';
  for (const sec of sections) {
    if (sec.offsetTop <= scrollPos) {
      currentId = sec.id;
    }
  }
  minimapItems.forEach(item => {
    item.classList.toggle('active', item.getAttribute('data-section') === currentId);
  });
};

window.addEventListener('scroll', updateMinimap, { passive: true });
document.addEventListener('DOMContentLoaded', updateMinimap);
