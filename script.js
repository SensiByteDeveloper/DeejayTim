// ===== DEEJAY TIM - Interactie & Muziek =====

/* Pjax: laad eerst zodat navigatie geen volledige reload doet – muziek blijft spelen */
(function () {
  const s = document.createElement('script');
  s.src = '/js/pjax.js?v=2';
  s.async = false;
  document.head.appendChild(s);
})();

// Google reviews URL – directe link naar Google Business Profile
const GOOGLE_REVIEWS_URL = 'https://share.google/Ogn2xmPrBQb6ZqaAt';

function initGoogleReviewsLinks() {
  document.querySelectorAll('.google-reviews-link').forEach((a) => { a.href = GOOGLE_REVIEWS_URL; });
}

document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initGoogleReviewsLinks();
  initMusicPlayer();
  initSmoothScroll();
  if (location.hash) {
    const hash = location.hash;
    const scrollAfterLoad = () => {
      scrollToHash(hash);
      const testimonials = document.getElementById('homepage-testimonials');
      if (testimonials?.getAttribute('aria-busy') === 'true') {
        const obs = new MutationObserver(() => {
          obs.disconnect();
          scrollToHash(hash);
        });
        obs.observe(testimonials, { attributes: true, attributeFilter: ['aria-busy'] });
      }
    };
    requestAnimationFrame(() => requestAnimationFrame(scrollAfterLoad));
    let userScrolled = false;
    const markUserScroll = () => { userScrolled = true; };
    ['wheel', 'touchstart', 'keydown'].forEach((type) => window.addEventListener(type, markUserScroll, { once: true, passive: true }));
    const correctAfterLayout = () => {
      if (!userScrolled) scrollToHash(hash, 'instant');
    };
    window.addEventListener('load', () => {
      (document.fonts?.ready || Promise.resolve()).then(() => requestAnimationFrame(correctAfterLayout));
    }, { once: true });
  }
  initScrollEffects();
  initForm();
  initVideoPreviews();
  initVideoRandomPositions();
  initHandsUpModal();
  initWhatsAppWidget();
  window.addEventListener('resize', initVideoRandomPositions);
  document.addEventListener('partialsloaded', (e) => {
    initGoogleReviewsLinks();
    if (!e.detail?.fromPjax) {
      initMusicPlayer();
      initVideoPreviews();
      initVideoRandomPositions();
    }
    if (e.detail?.fromPjax) {
      initSmoothScroll();
      initScrollEffects();
      initVideoPreviews();
      initVideoRandomPositions();
      initForm();
      initHandsUpModal();
    }
  });
  window.addEventListener('hashchange', () => {
    if (location.hash) scrollToHash(location.hash);
  });
});

// WhatsApp Chat Widget – toggle popup
function initWhatsAppWidget() {
  const widget = document.getElementById('whatsappWidget');
  const trigger = widget?.querySelector('.whatsapp-float');
  const popup = document.getElementById('whatsappPopup');
  const closeBtn = widget?.querySelector('.whatsapp-popup-close');

  if (!widget || !trigger || !popup) return;

  const open = () => {
    widget.classList.add('open');
    popup.setAttribute('aria-hidden', 'false');
    trigger?.setAttribute('aria-expanded', 'true');
  };
  const close = () => {
    widget.classList.remove('open');
    popup.setAttribute('aria-hidden', 'true');
    trigger?.setAttribute('aria-expanded', 'false');
  };

  trigger.addEventListener('click', () => {
    if (widget.classList.contains('open')) close();
    else open();
  });
  closeBtn?.addEventListener('click', close);
  widget.querySelector('.whatsapp-popup-cta')?.addEventListener('click', close);
  document.addEventListener('click', (e) => {
    if (widget.classList.contains('open') && !widget.contains(e.target)) close();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && widget.classList.contains('open')) close();
  });
}

// Navigation – headerloaded wordt getriggerd vóór DOMContentLoaded; listener staat daarom buiten DOMContentLoaded
function initNav() {
  const nav = document.querySelector('.nav');
  const toggle = document.querySelector('.nav-toggle');
  if (!nav || !toggle || nav.dataset.navInit === '1') return;
  nav.dataset.navInit = '1';
  const links = document.querySelector('.nav-links');
  const backdrop = document.getElementById('navBackdrop');

  const closeMenu = () => {
    links?.classList.remove('open');
    nav?.classList.remove('menu-open');
    toggle?.setAttribute('aria-expanded', 'false');
    backdrop?.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('nav-menu-open');
    document.body.style.overflow = '';
    updateHomeNavReveal();
  };

  const openMenu = () => {
    links?.classList.add('open');
    nav?.classList.add('menu-open');
    toggle?.setAttribute('aria-expanded', 'true');
    backdrop?.setAttribute('aria-hidden', 'false');
    document.body.classList.add('nav-menu-open');
    document.body.style.overflow = 'hidden';
    updateHomeNavReveal();
  };

  let scrollTicking = false;
  const HOME_NAV_SHOW_AT = 80;
  const HOME_NAV_HIDE_AT = 20;
  const homeNavMobileMq = window.matchMedia('(max-width: 768px)');
  let homeNavRevealed = false;

  const isHomePath = (path) => {
    const raw = path != null ? path : (location.pathname || '/');
    const p = String(raw).replace(/\/index\.html$/i, '').replace(/\/$/, '') || '/';
    return p === '/';
  };

  const updateHomeNavReveal = () => {
    const home = isHomePath();
    document.body.classList.toggle('page-home', home);
    if (!nav) return;

    const mobile = homeNavMobileMq.matches;
    if (!home || !mobile) {
      homeNavRevealed = false;
      nav.classList.remove('nav-revealed');
      nav.removeAttribute('inert');
      if (nav.getAttribute('aria-hidden') === 'true') nav.removeAttribute('aria-hidden');
      return;
    }

    const y = window.scrollY || 0;
    if (nav.classList.contains('menu-open')) {
      homeNavRevealed = true;
    } else if (!homeNavRevealed && y >= HOME_NAV_SHOW_AT) {
      homeNavRevealed = true;
    } else if (homeNavRevealed && y <= HOME_NAV_HIDE_AT) {
      homeNavRevealed = false;
    }

    nav.classList.toggle('nav-revealed', homeNavRevealed);
    if (homeNavRevealed) {
      nav.removeAttribute('inert');
      nav.removeAttribute('aria-hidden');
    } else {
      nav.setAttribute('inert', '');
      nav.setAttribute('aria-hidden', 'true');
    }
  };

  const onNavScroll = () => {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      scrollTicking = false;
      if (!nav) return;
      if (window.scrollY > 50) nav.classList.add('scrolled');
      else nav.classList.remove('scrolled');
      updateHomeNavReveal();
    });
  };
  window.addEventListener('scroll', onNavScroll, { passive: true });
  window.addEventListener('resize', onNavScroll, { passive: true });
  if (homeNavMobileMq.addEventListener) {
    homeNavMobileMq.addEventListener('change', updateHomeNavReveal);
  } else if (homeNavMobileMq.addListener) {
    homeNavMobileMq.addListener(updateHomeNavReveal);
  }
  document.addEventListener('pjax:navigate', (e) => {
    const path = e?.detail?.path;
    if (path != null) {
      const normalized = String(path).replace(/\/index\.html$/i, '').replace(/\/$/, '') || '/';
      document.body.classList.toggle('page-home', normalized === '/');
    }
    homeNavRevealed = false;
    updateHomeNavReveal();
  });
  updateHomeNavReveal();

  toggle?.addEventListener('click', () => {
    const open = links?.classList.toggle('open');
    nav?.classList.toggle('menu-open', open);
    toggle?.setAttribute('aria-expanded', open ? 'true' : 'false');
    backdrop?.setAttribute('aria-hidden', open ? 'false' : 'true');
    document.body.classList.toggle('nav-menu-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    updateHomeNavReveal();
  });

  backdrop?.addEventListener('click', closeMenu);

  links?.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && links?.classList.contains('open')) closeMenu();
  });
}

document.addEventListener('headerloaded', initNav);

// Music Player – multi-track, shuffle, state persists across page navigations
const MUSIC_STATE_KEY = 'deejaytim-music-state';

const MUSIC_TRACKS = [
  { src: "/media/DJ Tim - Let's Go DJ Tim.mp3", title: "Let's Go DJ Tim" },
  { src: "/media/DJ Tim - Bounce Control.mp3", title: "Bounce Control" },
  { src: "/media/DJ Tim - Faz Assim.mp3", title: "Faz Assim" },
  { src: "/media/DJ Tim - Waistline Spin.mp3", title: "Waistline Spin" },
  { src: "/media/DJ Tim - Under The Same Rhythm.mp3", title: "Under The Same Rhythm" },
  { src: "/media/DJ Tim - Fiesta Fusion.mp3", title: "Fiesta Fusion" },
  { src: "/media/DJ Tim - Súbelo.mp3", title: "Súbelo" },
  { src: "/media/DJ Tim - Bachata en la Noche.mp3", title: "Bachata en la Noche" },
  { src: "/media/DJ Tim - Baila Conmigo.mp3", title: "Baila Conmigo" }
];
const PLAYLIST_ORDER = [...MUSIC_TRACKS];

/* Audio direct beschikbaar + vroege restore – geen wachten op footer */
const RESTORED_FLAG = 'deejaytim-music-restored';
(function () {
  if (!document.body) return;
  let audio = document.getElementById('bgMusic');
  if (!audio) {
    audio = document.createElement('audio');
    audio.id = 'bgMusic';
    audio.preload = 'none';
    document.body.appendChild(audio);
  }
  try {
    const raw = sessionStorage.getItem(MUSIC_STATE_KEY);
    if (!raw) return;
    const s = JSON.parse(raw);
    if (!s || s.muted || !s.isPlaying) return;
    const indices = s.playbackOrderIndices || [];
    const idx = s.currentIndexInOrder ?? 0;
    const trackIdx = indices[idx];
    if (typeof trackIdx !== 'number' || trackIdx < 0 || trackIdx >= PLAYLIST_ORDER.length) return;
    const track = PLAYLIST_ORDER[trackIdx];
    if (!track?.src) return;
    const link = document.createElement('link');
    link.rel = 'prefetch';
    link.href = track.src;
    document.head.appendChild(link);
    audio.src = track.src;
    audio.load();
    const seekAndPlay = () => {
      audio.currentTime = Math.min(s.currentTime ?? 0, audio.duration || 0);
      audio.play().catch(() => {});
      audio.removeEventListener('canplay', seekAndPlay);
      sessionStorage.setItem(RESTORED_FLAG, '1');
    };
    audio.addEventListener('canplay', seekAndPlay);
    if (audio.readyState >= 2) seekAndPlay();
    const fl = document.createElement('link');
    fl.rel = 'prefetch';
    fl.href = '/pages/partials/footer.html';
    document.head.appendChild(fl);
  } catch (_) {}
})();

function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function initMusicPlayer() {
  const player = document.getElementById('musicPlayer');
  const muteBtn = document.getElementById('musicMute');
  const playBtn = document.getElementById('musicPlay');
  const collapseBtn = document.getElementById('musicCollapse');
  const expandBtn = document.getElementById('musicExpand');
  const progressEl = document.getElementById('musicProgress');
  const trackTrigger = document.getElementById('musicTrackTrigger');
  let audio = document.getElementById('bgMusic');
  if (!audio && document.body) {
    audio = document.createElement('audio');
    audio.id = 'bgMusic';
    audio.preload = 'none';
    document.body.appendChild(audio);
  }

  // Migrate old "no-music" preference: clear it so player always shows
  const MUSIC_PREF_KEY = 'deejaytim-music';
  try {
    localStorage.removeItem(MUSIC_PREF_KEY);
  } catch (_) {}

  const trackDisplay = document.getElementById('musicTrackDisplay');
  const playlistEl = document.getElementById('musicPlaylist');
  const nextBtn = player?.querySelector('.music-next');

  if (!audio || !player) return;

  // Default: not muted, paused, no autoplay. MP3 loads only on first Play click.
  audio.muted = false;
  player?.classList.remove('muted');

  let userSeeking = false;
  let restoredFromState = false;
  let progressBarProgrammatic = false; /* Voorkom dat updateProgress → input → seek 0 */
  let playbackOrder = shuffleArray(MUSIC_TRACKS);
  let currentIndex = 0;

  const getCurrentTrack = () => playbackOrder[currentIndex];

  const indexInPlaylist = (track) => PLAYLIST_ORDER.findIndex((t) => t.src === track.src);

  const updateUI = () => {
    const t = getCurrentTrack();
    if (trackDisplay) trackDisplay.textContent = t?.title ?? '';
    const activeIdx = indexInPlaylist(t);
    playlistEl?.querySelectorAll('[role="option"]').forEach((el, i) => {
      el.setAttribute('aria-selected', i === activeIdx);
      el.classList.toggle('active', i === activeIdx);
    });
  };

  const FAVICON_DATA_URL = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAALQAAAC0CAIAAACyr5FlAAAD/ElEQVR4nO3dO3LbMABFUVvjsYpUWU72X3g5qdmlSCZRJD5+IIoEiHN6yx7iEgAlG37//Pz29gLD9x+veFmS68+vt629bxiHIE4WygZxaOKslZTHoYnTV1IYx2wZr1gC2XlEVscx8UMIohJbjdG6OEa/qyaq9eR4LY1DFu0qHrtFcTy+utmiOQWDeHnFi1Khx1Gb3cPOxKGMnvuYWlbuvtKEcRoLRzbOHMo4sbsa0vwxHocyTm9JH/MbUqvJWZU8rfjQpE/Dw+RxH4cFpSvXycVlalmxoPRgYpQvKRxl9ON2rG8b+BeHrQZ3JYwvK6aN3oyO+PyjLN36E4fdBteHnYeZg0gcTH4qa01h5lEW7oiDSBxEFxsO0gOtmYNIHETiIBIHkTiIxEEkDiJxEImDSBxE4iASB5E4iMRBJA4icRCJg0gcROIgEgfRx9txHPqw0FGHHhwThywKLtf+iewdhywaSmTXPYcy2rqGR+45nB9U+U2138zhEMtXn0Z9kkdZc0YTV2ynOPxF7usOhHwdb4IRiYNIHETiIBIHkTiIxEEkDiJxEImDKr8bKV1w/p3otp6a1gcJYbSNyiP+s2MMpYVInGsNjz9uUYrv9ciDiJxcKIN6emfEerRUhydPCPUw7JC+3H084xQj2biYH/i4BQb0g155Fmiuzg88ixnWSHqKw6PPKv0FQeriINIHETiIBIHkTiIxEEkDiJxEImDSBxE4iASB5E4iMRBJA4icRCJg0gcROIgEgeROGg/jucPUHAEw2njYH8t/Tnk71vfn7nupqU4frM67MayQiQOInEQiYNIHETiIBIHkTiIxEEkDiJxrHbt5vNhcRD1FcdWN/3151fZSxV/4SHa+1S2Htd2hrnqmeP2Oh77ry3avemHm+u2z09yzMwxfP9x7IVu7qYfjrijLkeNh3+Ns9zdtdqt7CP3HPqo3K5PK81N5hXa8xp+tPJLwlx3v7WOWVYk0sSMe+SewypTub7eIWUVcRCJg0gcROIgEgeROIjEQSQOInEQiYNIHETiIBIHkTiIxEEkDiJxEImDSBxE4iASB9Glnr9/pwa3DZg5iMRBJA4m47DtYPTwIDMHkTiYi8PKwvBwIJ2Zg2g8Du+G9WZ0xP/F4SgV7kr4b+aw8+jTEI6/ndpzWFx6MDHK93E4SrYrw+TxtyMzh81Hn64PZxbOP8paXM5qdmTH47C4nN6S89TjzKGPE1t40v775+e35a9iR9K6VQM6s+d4/EpbkHatvdXnN6T6OIeCRWBmWZl4aUtMK4rHbmkcT34bDvHkeK2LY3rPoZJKbDVGq+OY/fYFPwTPe8WIFMbhsaUtZfdqeRx/ebit1pPz9wZx/KWStzpstab/AnRBX+OzKb6ZAAAAAElFTkSuQmCC';
  const updateMediaSession = () => {
    if (!('mediaSession' in navigator)) return;
    const track = getCurrentTrack();
    const baseUrl = typeof location !== 'undefined' ? new URL('.', location.href).href : '';
    navigator.mediaSession.metadata = new MediaMetadata({
      title: track?.title ?? 'Deejay Tim',
      artist: 'Deejay Tim',
      album: 'Deejay Tim',
      artwork: [
        { src: FAVICON_DATA_URL, sizes: '180x180', type: 'image/png' },
        { src: baseUrl + 'favicon-512.png', sizes: '512x512', type: 'image/png' },
        { src: baseUrl + 'favicon-180.png', sizes: '180x180', type: 'image/png' }
      ]
    });
  };

  const setupMediaSessionHandlers = () => {
    if (!('mediaSession' in navigator)) return;
    navigator.mediaSession.setActionHandler('play', () => {
      if (!audio?.muted) audio?.play().catch(() => {});
    });
    navigator.mediaSession.setActionHandler('pause', () => audio?.pause());
    navigator.mediaSession.setActionHandler('nexttrack', () => playNext());
    navigator.mediaSession.setActionHandler('previoustrack', () => playPrev());
    navigator.mediaSession.setActionHandler('seekbackward', (d) => {
      audio.currentTime = Math.max(0, audio.currentTime - (d.seekOffset || 10));
    });
    navigator.mediaSession.setActionHandler('seekforward', (d) => {
      audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + (d.seekOffset || 10));
    });
  };

  const loadTrack = (displayIndex) => {
    if (displayIndex < 0 || displayIndex >= PLAYLIST_ORDER.length) return;
    userSeeking = false;
    const t = PLAYLIST_ORDER[displayIndex];
    currentIndex = playbackOrder.findIndex((x) => x.src === t.src);
    if (currentIndex < 0) currentIndex = 0;
    audio.src = t.src;
    audio.load();
    if (progressEl) { progressEl.value = '0'; progressEl.style.setProperty('--progress', '0%'); }
    updateUI();
    updateMediaSession();
  };

  const loadAndPlay = (displayIndex) => {
    loadTrack(displayIndex);
    if (!audio.muted) {
      audio.play().catch(() => {});
    }
  };

  /** Herstel muziek na paginanavigatie – skip als al vroeg hersteld */
  const tryRestoreState = () => {
    try {
      if (sessionStorage.getItem(RESTORED_FLAG)) return;
      const raw = sessionStorage.getItem(MUSIC_STATE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (!saved || typeof saved.trackIndex !== 'number' || typeof saved.playbackOrderIndices !== 'object') return;
      if (saved.muted || !saved.isPlaying) return;
      playbackOrder = (saved.playbackOrderIndices || [])
        .map((i) => PLAYLIST_ORDER[i])
        .filter(Boolean);
      if (!playbackOrder.length) playbackOrder = [...MUSIC_TRACKS];
      currentIndex = Math.min(saved.currentIndexInOrder ?? 0, playbackOrder.length - 1);
      const displayIndex = indexInPlaylist(playbackOrder[currentIndex]);
      if (displayIndex < 0) return;
      loadTrack(displayIndex);
      restoredFromState = true;
      const seekAndPlay = () => {
        audio.currentTime = Math.min(saved.currentTime ?? 0, audio.duration || 0);
        if (!audio.muted) audio.play().catch(() => {});
        audio.removeEventListener('canplay', seekAndPlay);
      };
      audio.addEventListener('canplay', seekAndPlay);
      if (audio.readyState >= 2) seekAndPlay();
    } catch (_) {}
  };

  /** Lazy load: fetch MP3 only on first Play click. Does NOT play. */
  const ensureAudioLoaded = () => {
    if (!audio.src) {
      loadTrack(indexInPlaylist(playbackOrder[0]));
    }
  };

  const playNext = () => {
    if (currentIndex + 1 >= playbackOrder.length) {
      playbackOrder = shuffleArray(MUSIC_TRACKS);
      loadAndPlay(indexInPlaylist(playbackOrder[0]));
    } else {
      const nextTrack = playbackOrder[currentIndex + 1];
      loadAndPlay(indexInPlaylist(nextTrack));
    }
  };

  const playPrev = () => {
    if (audio.currentTime > 3) {
      audio.currentTime = 0;
      return;
    }
    const prev = currentIndex - 1;
    const prevTrack = playbackOrder[prev < 0 ? playbackOrder.length - 1 : prev];
    loadAndPlay(indexInPlaylist(prevTrack));
  };

  const setCollapsed = (collapsed) => {
    player.classList.toggle('state-collapsed', collapsed);
    player.classList.toggle('state-expanded', !collapsed);
    collapseBtn?.setAttribute('aria-expanded', !collapsed);
    expandBtn?.setAttribute('aria-expanded', collapsed);
    expandBtn?.toggleAttribute('hidden', !collapsed);
  };

  /* API voor "Achtergrondmuziek aan/uit" + nav-toggle */
  const musicToggle = document.getElementById('navMusicToggle');
  const musicToggleDesc = document.getElementById('navMusicToggleDesc');
  const t = (key) => (typeof window.i18n !== 'undefined' && window.i18n.t ? window.i18n.t(key) : key);

  const updateMusicToggleState = () => {
    if (!musicToggle || !musicToggleDesc) return;
    const on = !audio.muted;
    musicToggle.setAttribute('aria-pressed', String(on));
    musicToggle.setAttribute('aria-label', on ? t('music.toggleOffAria') : t('music.toggleOnAria'));
    musicToggle.setAttribute('title', on ? t('music.toggleOffTitle') : t('music.toggleOnTitle'));
    musicToggleDesc.textContent = on ? t('music.toggleOffTitle') : t('music.toggleOnTitle');
    const iconOn = musicToggle.querySelector('.nav-music-icon-on');
    const iconOff = musicToggle.querySelector('.nav-music-icon-off');
    if (iconOn) iconOn.hidden = !on;
    if (iconOff) iconOff.hidden = on;
  };

  window.deejayTimMusic = {
    setMuted: (muted) => {
      audio.muted = muted;
      player?.classList.toggle('muted', muted);
      muteBtn?.setAttribute('aria-pressed', String(muted));
      updateMuteAria();
      updateMusicToggleState();
    }
  };

  musicToggle?.addEventListener('click', () => {
    const willMute = !audio.muted;
    window.deejayTimMusic?.setMuted(willMute);
    window.track?.('music_mute_toggle', { muted: willMute });
  });
  window.addEventListener('langchange', () => {
    updateMusicToggleState();
    updatePlayState();
    updateMuteAria();
  });

  const updatePlayState = () => {
    const playing = !audio.paused;
    player?.classList.toggle('playing', playing);
    if (playBtn) {
      playBtn.classList.toggle('is-playing', playing);
      playBtn.setAttribute('aria-label', playing ? (t('music.pauseAria') || 'Pauzeren') : (t('music.playAria') || 'Afspelen'));
    }
  };
  const updateMuteAria = () => {
    if (muteBtn) muteBtn.setAttribute('aria-label', audio.muted ? (t('music.unmuteAria') || 'Muziek aanzetten') : (t('music.muteAria') || 'Muziek dempen'));
  };

  audio.addEventListener('ended', playNext);
  audio.addEventListener('play', updatePlayState);
  audio.addEventListener('pause', updatePlayState);
  audio.addEventListener('error', () => {
    if (userSeeking) return;
    playNext();
  });

  /* Herstel na tab-inactiviteit: alleen hervatten als muziek speelde toen gebruiker wegging */
  let wasPlayingWhenHidden = false;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      wasPlayingWhenHidden = !audio.paused;
    } else {
      if (!audio.muted && wasPlayingWhenHidden && audio.paused && audio.src) {
        audio.play().then(() => updatePlayState()).catch(() => {});
      }
    }
  });
  window.addEventListener('focus', () => {
    if (!document.hidden && !audio.muted && wasPlayingWhenHidden && audio.paused && audio.src) {
      audio.play().then(() => updatePlayState()).catch(() => {});
    }
  });
  window.addEventListener('pageshow', (e) => {
    if (e.persisted && !document.hidden && !audio.muted && wasPlayingWhenHidden && audio.paused && audio.src) {
      audio.play().then(() => updatePlayState()).catch(() => {});
    }
  });

  muteBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    audio.muted = !audio.muted;
    player?.classList.toggle('muted', audio.muted);
    muteBtn?.setAttribute('aria-pressed', String(audio.muted));
    updateMuteAria();
    updateMusicToggleState();
    updatePlayState();
    window.track?.('music_mute_toggle', { muted: audio.muted });
  });

  collapseBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    setCollapsed(true);
    player.classList.remove('playlist-open');
    trackTrigger?.setAttribute('aria-expanded', 'false');
    playlistEl?.setAttribute('aria-hidden', 'true');
    window.track?.('music_minimize');
  });
  expandBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    setCollapsed(false);
    window.track?.('music_expand');
  });

  trackTrigger?.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = player.classList.toggle('playlist-open');
    trackTrigger?.setAttribute('aria-expanded', open);
    playlistEl?.setAttribute('aria-hidden', !open);
  });

  progressEl?.addEventListener('input', () => {
    if (progressBarProgrammatic) return; /* Niet reageren op onze eigen update */
    const d = audio.duration;
    if (!d || !isFinite(d) || d <= 0) return;
    userSeeking = true;
    const pct = Number(progressEl.value) / 100;
    audio.currentTime = pct * d;
    progressEl.style.setProperty('--progress', progressEl.value + '%');
  });
  progressEl?.addEventListener('change', () => { userSeeking = false; });

  playBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    const willPlay = audio.paused;
    if (willPlay) {
      ensureAudioLoaded();
      audio.play().then(() => updatePlayState()).catch(() => {
        const idx = indexInPlaylist(getCurrentTrack());
        if (idx >= 0) loadAndPlay(idx);
      });
      window.track?.('music_play');
    } else {
      audio.pause();
      window.track?.('music_pause');
    }
    playBtn?.classList.toggle('is-playing', willPlay);
    if (playBtn) playBtn.setAttribute('aria-label', willPlay ? (t('music.pauseAria') || 'Pauzeren') : (t('music.playAria') || 'Afspelen'));
  });

  nextBtn?.addEventListener('click', (e) => { e.stopPropagation(); playNext(); });

  const updateProgress = () => {
    if (userSeeking || !progressEl || !audio.duration || !isFinite(audio.duration)) return;
    const pct = (audio.currentTime / audio.duration) * 100;
    progressBarProgrammatic = true;
    progressEl.value = String(pct);
    progressEl.style.setProperty('--progress', pct + '%');
    /* Reset na event-loop: sommige browsers firen input bij programmatische value-change */
    requestAnimationFrame(() => { progressBarProgrammatic = false; });
  };
  audio.addEventListener('timeupdate', updateProgress);
  audio.addEventListener('loadedmetadata', updateProgress);

  // Playlist UI – Let's Go altijd bovenaan
  playlistEl?.replaceChildren(); /* Leeg maken voor herbouw */
  PLAYLIST_ORDER.forEach((t, i) => {
    const div = document.createElement('div');
    div.role = 'option';
    div.setAttribute('aria-selected', i === 0);
    div.setAttribute('data-track-index', String(i));
    div.className = 'music-playlist-item' + (i === 0 ? ' active' : '');
    div.textContent = t.title;
    div.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx = parseInt(div.getAttribute('data-track-index'), 10);
      if (!isNaN(idx)) loadAndPlay(idx);
      player.classList.remove('playlist-open');
      trackTrigger?.setAttribute('aria-expanded', 'false');
      playlistEl?.setAttribute('aria-hidden', 'true');
    });
    playlistEl?.appendChild(div);
  });

  setCollapsed(false);
  muteBtn?.setAttribute('aria-pressed', String(audio.muted));
  updatePlayState();
  updateMuteAria();
  updateUI();
  updateProgress();
  updateMediaSession();
  setupMediaSessionHandlers();

  /* Herstel na paginanavigatie */
  tryRestoreState();

  /* Prefetch bij link-hover – track + footer in cache voor soepele navigatie */
  let prefetchDone = false;
  const prefetchForNavigation = () => {
    if (prefetchDone || audio.muted || audio.paused) return;
    const src = getCurrentTrack()?.src;
    if (src) {
      prefetchDone = true;
      fetch(src).catch(() => {});
      fetch('/pages/partials/footer.html').catch(() => {});
    }
  };
  document.addEventListener('mouseover', (e) => {
    const a = e.target?.closest('a[href^="/"]');
    if (a && !a.href.includes('#')) prefetchForNavigation();
  }, { passive: true });

  /* Opslaan bij navigatie – muziek gaat door tenzij mute of pauze */
  const saveMusicState = () => {
    try {
      sessionStorage.removeItem(RESTORED_FLAG);
      const trackIndex = indexInPlaylist(getCurrentTrack());
      const playbackOrderIndices = playbackOrder.map((t) => indexInPlaylist(t));
      sessionStorage.setItem(MUSIC_STATE_KEY, JSON.stringify({
        trackIndex,
        playbackOrderIndices,
        currentIndexInOrder: currentIndex,
        currentTime: audio.currentTime,
        isPlaying: !audio.paused,
        muted: audio.muted
      }));
    } catch (_) {}
  };
  window.addEventListener('pagehide', saveMusicState);
  window.addEventListener('beforeunload', saveMusicState);

  if (!restoredFromState) {
    player?.classList.add('draw-attention');
    const stopAttention = () => player?.classList.remove('draw-attention');
    setTimeout(stopAttention, 6200);
    collapseBtn?.addEventListener('click', stopAttention);
    document.addEventListener('scroll', stopAttention, { once: true });
  }
}

// Smooth scroll – ook voor /#contact etc. (zelfde pagina met hash)
const SCROLL_OFFSET = 80; // ruimte voor vaste header

function scrollToHash(hash, behavior = 'smooth') {
  if (!hash || hash === '#') return;
  const el = document.querySelector(hash);
  if (!el) return;
  const nav = document.querySelector('.nav');
  const offset = nav ? nav.offsetHeight : SCROLL_OFFSET;
  const top = el.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top, behavior });
}

function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        scrollToHash(this.getAttribute('href'));
      }
    });
  });
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href*="#"]');
    if (!a) return;
    try {
      const url = new URL(a.href, location.origin);
      if (url.origin !== location.origin) return;
      if (url.pathname !== location.pathname && url.pathname !== '/' && url.pathname + '/' !== location.pathname) return;
      const hash = url.hash;
      if (!hash || hash === '#') return;
      const el = document.querySelector(hash);
      if (!el) return;
      const samePage = url.pathname === location.pathname || (url.pathname === '/' && (!location.pathname || location.pathname === '/'));
      if (samePage) {
        e.preventDefault();
        scrollToHash(hash);
        history.replaceState(null, '', url.pathname + hash);
      }
    } catch (_) {}
  }, true);
}

// Scroll-animaties
function initScrollEffects() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  document.querySelectorAll('.pricing-card, .hands-up-content, .intro-text').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
  });

  observer.observe(document.querySelector('.intro-text') || document.body);
}

// Formvalidatie – e-mail en telefoon
function clearFormErrors(form) {
  form.querySelectorAll('.form-group').forEach((g) => {
    const input = g.querySelector('input, textarea');
    const err = g.querySelector('.form-error-msg');
    if (input) {
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
    }
    if (err) err.remove();
    g.classList.remove('has-error');
  });
}
function showFieldError(inputEl, i18nKey) {
  const group = inputEl.closest('.form-group');
  if (!group) return;
  group.classList.add('has-error');
  const msg = window.i18n?.t?.(i18nKey) ?? i18nKey;
  let el = group.querySelector('.form-error-msg');
  if (!el) {
    el = document.createElement('span');
    el.className = 'form-error-msg';
    el.id = inputEl.id ? inputEl.id + '-error' : 'form-error-' + (Math.random().toString(36).slice(2));
    el.setAttribute('role', 'alert');
    el.textContent = msg;
    group.appendChild(el);
  } else {
    el.textContent = msg;
  }
  inputEl.setAttribute('aria-invalid', 'true');
  const descId = el.id;
  const existingDesc = inputEl.getAttribute('aria-describedby');
  inputEl.setAttribute('aria-describedby', existingDesc ? existingDesc + ' ' + descId : descId);
}
function isValidEmail(val) {
  if (!val || typeof val !== 'string') return false;
  const trimmed = val.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed) && trimmed.length <= 254;
}
function isValidPhone(val) {
  if (!val || typeof val !== 'string') return false;
  const digits = val.replace(/\D/g, '');
  if (digits.length < 9 || digits.length > 15) return false;
  if (digits.length === 9) return digits.startsWith('0') || digits.startsWith('6');
  if (digits.length === 10) return digits.startsWith('06') || digits.startsWith('0');
  if (digits.length === 11) return digits.startsWith('31') || /^[1-9]\d{10}$/.test(digits);
  return /^[1-9]\d{8,14}$/.test(digits);
}

// Form submit – Formspree voor e-mail, of fallback
function initForm() {
  const form = document.getElementById('contactForm') || document.querySelector('.contact-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearFormErrors(form);
    const emailEl = form.querySelector('#email');
    const phoneEl = form.querySelector('#phone');
    const errors = [];
    if (emailEl && !isValidEmail(emailEl.value)) {
      errors.push({ el: emailEl, key: 'contact.form.errorEmail' });
    }
    if (phoneEl && !isValidPhone(phoneEl.value)) {
      errors.push({ el: phoneEl, key: 'contact.form.errorPhone' });
    }
    if (errors.length) {
      errors.forEach(({ el, key }) => showFieldError(el, key));
      errors[0].el.focus({ preventScroll: false });
      return;
    }
    const action = form.getAttribute('action');
    if (action && action.includes('formspree.io') && !action.includes('YOUR_FORM_ID')) {
      const submitBtn = form.querySelector('.form-submit');
      const originalText = submitBtn?.textContent;
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = '…'; }
      try {
        const fd = new FormData(form);
        const res = await fetch(action, { method: 'POST', body: fd, headers: { Accept: 'application/json' } });
        const data = await res.json();
        if (data.ok) showFormSuccess(form);
        else throw new Error(data.error || 'Er ging iets mis');
      } catch (err) {
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = originalText; }
        alert('Er ging iets mis. Probeer het later opnieuw of stuur een mail naar contact@deejaytim.nl');
      }
    } else {
      showFormSuccess(form);
    }
  });

  const emailInput = form.querySelector('#email');
  const phoneInput = form.querySelector('#phone');
  [emailInput, phoneInput].forEach((el) => {
    if (!el) return;
    el.addEventListener('input', () => {
      const group = el.closest('.form-group');
      if (group?.classList.contains('has-error')) {
        const err = group.querySelector('.form-error-msg');
        if (err) err.remove();
        el.removeAttribute('aria-invalid');
        el.removeAttribute('aria-describedby');
        group.classList.remove('has-error');
      }
    });
  });

  // Floating label – JS-fallback voor textarea (Safari :placeholder-shown werkt niet goed)
  const syncFloatingLabel = (el) => {
    const group = el?.closest('.form-group');
    if (!group) return;
    const hasValue = el.value.trim().length > 0;
    const hasFocus = document.activeElement === el;
    group.classList.toggle('label-floated', hasValue || hasFocus);
  };
  form.querySelectorAll('input, textarea').forEach((el) => {
    el.addEventListener('focus', () => requestAnimationFrame(() => syncFloatingLabel(el)));
    el.addEventListener('focusin', () => syncFloatingLabel(el));
    el.addEventListener('blur', () => syncFloatingLabel(el));
    el.addEventListener('input', () => syncFloatingLabel(el));
    syncFloatingLabel(el);
  });
}

function showFormSuccess(form) {
  const msg = window.i18n?.t?.('contact.success') ?? 'Bedankt! We nemen zo snel mogelijk contact op.';
  const existing = form.querySelector('.form-success');
  if (existing) return;
  const el = document.createElement('p');
  el.className = 'form-success';
  el.style.cssText = 'color: var(--neon-cyan); margin-top: 1rem; font-weight: 600;';
  el.setAttribute('role', 'status');
  el.textContent = msg;
  form.appendChild(el);
  const submitBtn = form.querySelector('.form-submit');
  if (submitBtn) {
    submitBtn.disabled = false;
    submitBtn.textContent = window.i18n?.t?.('contact.form.submit') || 'Verstuur';
  }
}

// Posities voor video's – beperkte overlap, alle zichtbaar
function initVideoRandomPositions() {
  if (window.innerWidth < 1600) return;

  // Video ~533px hoog. Secties 1000px → ruimte voor max ~15% overlap. Meer marge tussen top/bottom.
  const positions = {
    intro: [
      { top: '0', rotate: -6 },
      { bottom: '0', rotate: 8 },
      /* IMG_4860: rechts, verticaal gecentreerd t.o.v. de sectie (= tussen boven/onder linker video’s) */
      { centerY: true, rotate: 5 }
    ],
    diensten: [
      { top: '0', rotate: -6 },
      { bottom: '0', rotate: 8 }
    ],
    'hands-up': [
      { top: '0', rotate: 6 },
      { bottom: '0', rotate: -8 }
    ]
  };

  document.querySelectorAll('.video-float').forEach((el) => {
    const zone = el.dataset.zone || 'right';
    let section, idx;
    if (el.closest('.hero')) return;
    if (el.closest('#intro')) {
      section = 'intro';
      if (el.classList.contains('video-float-2')) idx = 0;
      else if (el.classList.contains('video-float-5')) idx = 1;
      else if (el.classList.contains('video-float-intro-4860')) idx = 2;
      else idx = 1;
    } else if (el.closest('#diensten')) { section = 'diensten'; idx = el.classList.contains('video-float-3') ? 0 : 1; }
    else if (el.closest('#hands-up')) { section = 'hands-up'; idx = el.classList.contains('video-float-4') ? 0 : 1; }
    else return;

    const p = positions[section][idx];
    if (!p) return;

    el.style.left = zone === 'left' ? '1.5rem' : '';
    el.style.right = zone === 'right' ? '1.5rem' : '';
    if (p.centerY) {
      el.style.top = '50%';
      el.style.bottom = 'auto';
      el.style.transform = `translateY(-50%) rotate(${p.rotate}deg)`;
    } else {
      el.style.top = p.top || '';
      el.style.bottom = p.bottom || '';
      el.style.transform = `rotate(${p.rotate}deg)`;
    }
    el.style.setProperty('--video-rotate', `${p.rotate}deg`);
  });
}

// Hands Up! – klik op afbeelding toont app-screenshots
function initHandsUpModal() {
  const trigger = document.getElementById('handsUpPreview');
  const modal = document.getElementById('handsupModal');
  const zoomModal = document.getElementById('handsupZoom');
  const closeBtn = modal?.querySelector('.handsup-overlay-close');

  if (!trigger || !modal) return;

  const open = () => {
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  };
  const close = () => {
    modal.classList.remove('open');
    document.body.style.overflow = '';
    closeZoom?.(); /* zoom ook sluiten als overlay sluit */
  };

  trigger.addEventListener('click', open);
  trigger.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
  });
  document.getElementById('handsUpCtaLink')?.addEventListener('click', (e) => {
    e.preventDefault();
    open();
  });
  closeBtn?.addEventListener('click', close);
  modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal?.classList.contains('open')) close();
  });

  // Zoom modal – carousel met swipen en pijlen (NL/EN varianten)
  const HANDSUP_SLIDES = {
    nl: [
      { src: 'media/handsup-party.png', altKey: 'handsUp.screenParty' },
      { src: 'media/handsup-verzoeknummers.png', altKey: 'handsUp.screenRequests' }
    ],
    en: [
      { src: 'media/handsup-partyEN.png', altKey: 'handsUp.screenParty' },
      { src: 'media/handsup-verzoeknummersEN.png', altKey: 'handsUp.screenRequests' }
    ]
  };
  const getSlides = () => HANDSUP_SLIDES[window.i18n?.currentLang === 'en' ? 'en' : 'nl'];
  const zoomImg = document.getElementById('handsupZoomImg');
  const zoomCloseBtn = zoomModal?.querySelector('.handsup-zoom-close');
  const zoomBackdrop = zoomModal?.querySelector('.handsup-zoom-backdrop');
  const prevBtn = zoomModal?.querySelector('.handsup-carousel-prev');
  const nextBtn = zoomModal?.querySelector('.handsup-carousel-next');
  const dotsEl = zoomModal?.querySelector('.handsup-carousel-dots');

  let handsupIndex = 0;

  const getSlideAlt = (s) => (window.i18n?.t?.(s.altKey) ?? s.altKey);

  const goToSlide = (idx) => {
    const slides = getSlides();
    if (idx < 0) idx = slides.length - 1;
    if (idx >= slides.length) idx = 0;
    handsupIndex = idx;
    const s = slides[idx];
    if (zoomImg) { zoomImg.src = s.src; zoomImg.alt = getSlideAlt(s); }
    dotsEl?.querySelectorAll('button').forEach((btn, i) => {
      btn.setAttribute('aria-selected', i === idx);
    });
  };

  const openZoom = (srcOrIndex, alt) => {
    if (!zoomModal || !zoomImg) return;
    const slides = getSlides();
    const idx = typeof srcOrIndex === 'number' ? srcOrIndex : slides.findIndex(s => s.src === srcOrIndex);
    handsupIndex = idx >= 0 ? idx : 0;
    goToSlide(handsupIndex);
    zoomModal.classList.add('open');
    document.body.classList.add('handsup-zoom-open');
  };
  const closeZoom = () => {
    zoomModal?.classList.remove('open');
    document.body.classList.remove('handsup-zoom-open');
  };

  getSlides().forEach((_, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.role = 'tab';
    btn.setAttribute('aria-label', `Scherm ${i + 1}`);
    btn.setAttribute('aria-selected', i === 0);
    btn.addEventListener('click', () => goToSlide(i));
    dotsEl?.appendChild(btn);
  });

  prevBtn?.addEventListener('click', (e) => { e.stopPropagation(); goToSlide(handsupIndex - 1); });
  nextBtn?.addEventListener('click', (e) => { e.stopPropagation(); goToSlide(handsupIndex + 1); });

  let touchStartX = 0;
  const content = zoomModal?.querySelector('.handsup-zoom-content');
  content?.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
  content?.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 50) goToSlide(dx < 0 ? handsupIndex + 1 : handsupIndex - 1);
  }, { passive: true });

  const updateHandsupImages = () => {
    const slides = getSlides();
    const phones = modal?.querySelectorAll('.handsup-phone.handsup-phone-clickable');
    phones?.forEach((phone, i) => {
      const s = slides[i];
      if (!s) return;
      const screenImg = phone.querySelector('.handsup-phone-screen img');
      if (screenImg) { screenImg.src = s.src; screenImg.alt = getSlideAlt(s); }
      phone.dataset.zoomSrc = s.src;
    });
    if (zoomModal?.classList.contains('open')) goToSlide(handsupIndex);
  };

  updateHandsupImages();
  window.addEventListener('langchange', updateHandsupImages);

  document.querySelectorAll('.handsup-phone-clickable').forEach((phone) => {
    phone.addEventListener('click', (e) => {
      e.stopPropagation();
      const src = phone.dataset.zoomSrc;
      const alt = phone.querySelector('.handsup-phone-screen img')?.alt || '';
      if (src) openZoom(src, alt);
    });
  });

  zoomCloseBtn?.addEventListener('click', closeZoom);
  zoomBackdrop?.addEventListener('click', closeZoom);
  zoomModal?.addEventListener('click', (e) => { if (e.target === zoomModal) closeZoom(); });
  document.addEventListener('keydown', (e) => {
    if (zoomModal?.classList.contains('open')) {
      if (e.key === 'Escape') closeZoom();
      else if (e.key === 'ArrowLeft') { e.preventDefault(); goToSlide(handsupIndex - 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); goToSlide(handsupIndex + 1); }
      return;
    }
    if (e.key === 'Escape' && modal?.classList.contains('open')) close();
  });
}

// Homepage video-floats: geen src in HTML — laden bij bijna in beeld (IntersectionObserver) of bij klik
const VIDEO_LAZY_ROOT_MARGIN = '220px 0px';
let lazyVideoFloatResizeBound = false;

function loadVideoFloat(wrapper) {
  if (!wrapper || wrapper.getAttribute('data-video-loaded') === '1') return;
  const src = wrapper.getAttribute('data-video');
  if (!src) return;
  const video = wrapper.querySelector('video');
  if (!video) return;
  video.preload = 'auto';
  video.src = src;
  video.muted = true;
  video.playsInline = true;
  video.loop = true;
  video.load();
  wrapper.setAttribute('data-video-loaded', '1');
  video.play().catch(() => {});
}

function setupLazyVideoFloats() {
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target;
        if (getComputedStyle(el).display === 'none') continue;
        loadVideoFloat(el);
        io.unobserve(el);
      }
    },
    { root: null, rootMargin: VIDEO_LAZY_ROOT_MARGIN, threshold: 0.01 }
  );

  document.querySelectorAll('.video-float[data-video]').forEach((el) => {
    if (el.dataset.lazyObserve === '1') return;
    if (getComputedStyle(el).display === 'none') return;
    el.dataset.lazyObserve = '1';
    io.observe(el);
  });

  if (lazyVideoFloatResizeBound) return;
  lazyVideoFloatResizeBound = true;
  let resizeT;
  window.addEventListener(
    'resize',
    () => {
      clearTimeout(resizeT);
      resizeT = setTimeout(() => {
        const margin = 240;
        const vh = window.innerHeight;
        document.querySelectorAll('.video-float[data-video]').forEach((el) => {
          if (el.getAttribute('data-video-loaded') === '1') return;
          if (getComputedStyle(el).display === 'none') return;
          const rect = el.getBoundingClientRect();
          if (rect.bottom < -margin || rect.top > vh + margin) return;
          loadVideoFloat(el);
        });
      }, 200);
    },
    { passive: true }
  );
}

// Video previews: muted afspelen, klik opent modal met carousel (zoals Hands Up)
function initVideoPreviews() {
  setupLazyVideoFloats();
  const modal = document.getElementById('videoModal');
  const modalPlayer = document.getElementById('videoModalPlayer');
  const modalClose = modal?.querySelector('.video-modal-close');
  const modalBackdrop = modal?.querySelector('.video-modal-backdrop');
  const prevBtn = modal?.querySelector('.video-carousel-prev');
  const nextBtn = modal?.querySelector('.video-carousel-next');
  const dotsEl = modal?.querySelector('.video-carousel-dots');
  const content = modal?.querySelector('.video-modal-content');
  const bgMusic = document.getElementById('bgMusic');
  const musicPlayer = document.getElementById('musicPlayer');

  if (!modal || !modalPlayer) return;

  // Lijst van video-sources op basis van zichtbare video-floats (desktop vs mobiel)
  const getVideoList = () => {
    return [...document.querySelectorAll('.video-float[data-video]')]
      .filter(el => getComputedStyle(el).display !== 'none')
      .map(el => el.getAttribute('data-video'));
  };

  let videoIndex = 0;
  let wasMusicPlayingBeforeVideo = false;

  const goToVideo = (idx) => {
    const videos = getVideoList();
    if (videos.length === 0) return;
    if (idx < 0) idx = videos.length - 1;
    if (idx >= videos.length) idx = 0;
    videoIndex = idx;
    modalPlayer.src = videos[idx];
    modalPlayer.muted = false;
    modalPlayer.play().catch(() => {});
    dotsEl?.querySelectorAll('button').forEach((btn, i) => {
      btn.setAttribute('aria-selected', i === idx);
    });
  };

  const openVideo = (srcOrIndex) => {
    const videos = getVideoList();
    if (videos.length === 0) return;
    /* Video float klik = we zijn op home → geen return bij sluiten */
    const path = (location.pathname || '/').replace(/\/$/, '') || '/';
    if (path === '' || path === '/index.html') {
      try { sessionStorage.removeItem(VIDEO_RETURN_KEY); } catch (_) {}
    }
    const idx = typeof srcOrIndex === 'number'
      ? srcOrIndex
      : Math.max(0, videos.indexOf(srcOrIndex));
    videoIndex = idx;
    goToVideo(videoIndex);

    // Dots opnieuw opbouwen (viewport kan gewisseld zijn)
    dotsEl.innerHTML = '';
    videos.forEach((_, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.role = 'tab';
      btn.setAttribute('aria-label', `Video ${i + 1}`);
      btn.setAttribute('aria-selected', i === videoIndex);
      btn.addEventListener('click', () => goToVideo(i));
      dotsEl?.appendChild(btn);
    });

    modal.classList.add('open');
    document.body.classList.add('video-modal-open');
    document.body.style.overflow = 'hidden';
    document.querySelectorAll('.video-float video').forEach(v => v.pause());
    wasMusicPlayingBeforeVideo = bgMusic && !bgMusic.muted && !bgMusic.paused;
    if (bgMusic && !bgMusic.muted) {
      bgMusic.pause();
    }
  };

  const VIDEO_RETURN_KEY = 'deejaytim-video-return';

  const closeVideo = () => {
    modal.classList.remove('open');
    document.body.classList.remove('video-modal-open');
    modalPlayer.pause();
    document.querySelectorAll('.video-float video').forEach(v => v.play().catch(() => {}));
    modalPlayer.src = '';
    document.body.style.overflow = '';
    if (bgMusic && !bgMusic.muted && wasMusicPlayingBeforeVideo) {
      bgMusic.play().catch(() => {});
    }
    try {
      const returnUrl = sessionStorage.getItem(VIDEO_RETURN_KEY);
      if (returnUrl) {
        sessionStorage.removeItem(VIDEO_RETURN_KEY);
        if (window.pjaxNavigate) {
          window.pjaxNavigate(returnUrl);
        } else {
          location.href = returnUrl;
        }
      }
    } catch (_) {}
  };

  document.querySelectorAll('.video-float[data-video]').forEach(el => {
    if (el.dataset.videoPreviewBound === '1') return;
    el.dataset.videoPreviewBound = '1';
    el.addEventListener('click', () => {
      loadVideoFloat(el);
      const src = el.getAttribute('data-video');
      if (src) openVideo(src);
    });
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        loadVideoFloat(el);
        const src = el.getAttribute('data-video');
        if (src) openVideo(src);
      }
    });
  });

  prevBtn?.addEventListener('click', (e) => { e.stopPropagation(); goToVideo(videoIndex - 1); });
  nextBtn?.addEventListener('click', (e) => { e.stopPropagation(); goToVideo(videoIndex + 1); });

  let touchStartX = 0;
  content?.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
  content?.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 50) goToVideo(dx < 0 ? videoIndex + 1 : videoIndex - 1);
  }, { passive: true });

  modalClose?.addEventListener('click', closeVideo);
  modalBackdrop?.addEventListener('click', closeVideo);
  modal?.addEventListener('click', (e) => { if (e.target === modal) closeVideo(); });

  document.addEventListener('keydown', (e) => {
    if (modal?.classList.contains('open')) {
      if (e.key === 'Escape') closeVideo();
      else if (e.key === 'ArrowLeft') { e.preventDefault(); goToVideo(videoIndex - 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); goToVideo(videoIndex + 1); }
      return;
    }
  });

  // Vanaf inspiratie: /#video opent direct de videocarousel
  if (window.location.hash === '#video') {
    openVideo(0);
    history.replaceState(null, '', window.location.pathname);
  }
}

// Visible class voor scroll-animaties
const style = document.createElement('style');
style.textContent = `
  .pricing-card.visible,
  .hands-up-content.visible,
  .intro-text.visible {
    opacity: 1 !important;
    transform: translateY(0) !important;
  }
`;
document.head.appendChild(style);
