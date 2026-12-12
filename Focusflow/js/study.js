(function () {
  const FF = (window.FF = window.FF || {});
  let tickInterval = null;
  let tickCounter = 0;
  let standbyOpen = false;
  let standbyDrawerOpen = false;
  let standbyClockTimer = null;
  let standbyMediaTimer = null;
  let wakeLockSentinel = null;
  let pixelShiftOffset = 0;
  let isSeeking = false;
  let isAdjustingVolume = false;
  let mediaListenerBound = false;
  let previousTrack = null;
  let galleryFocus = 0;

  let lastNowPlaying = {
    listenerEnabled: true, active: false, title: '', artist: '', album: '',
    durationMs: 0, positionMs: 0, canSeek: false, audioDevice: 'Phone Speaker',
    volume: 8, maxVolume: 15, packageName: '', albumArt: '',
    nextTitle: '', nextArt: '', color1: '#1C1E24', color2: '#0C0D10'
  };

  const VOLUME_SVG = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/></svg>';

  function formatMMSS(sec) {
    const s = Math.max(0, Math.floor(sec));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }
  function formatMs(ms) { return formatMMSS(Math.floor(Math.max(0, Number(ms || 0)) / 1000)); }
  function formatClockNow() { return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }

  function getTodayStudyStats() {
    const st = FF.Storage.getState(), today = FF.Utils.todayStr(), sessions = st.study?.sessions || [];
    const totalMins = sessions.filter((s) => s.date === today).reduce((a, b) => a + Number(b.durationMinutes || 0), 0);
    const targetMins = Number(st.study?.dailyTargetMinutes || 360);
    let activeDays = 0;
    for (let i = 0; i < 7; i++) if (sessions.some((s) => s.date === FF.Utils.addDays(today, -i))) activeDays++;
    return { totalMins, targetMins, remainingMins: Math.max(0, targetMins - totalMins), sessionsCount: sessions.filter((s) => s.date === today).length, consistencyPct: Math.round((activeDays / 7) * 100) };
  }

  function syncNativeFocusShield(st) {
    if (!FF.Native?.isNativeAndroid()) return;
    const t = st.study.timer, dist = st.study.distraction || {};
    if (t.status === 'running' && t.phase === 'study' && (dist.appBlockingEnabled || dist.websiteBlockingEnabled)) FF.Native.startFocusBlocker(dist);
    else FF.Native.stopFocusBlocker();
  }

  async function acquireWakeLock() { try { if ('wakeLock' in navigator && !wakeLockSentinel) wakeLockSentinel = await navigator.wakeLock.request('screen'); } catch (_) {} }
  function releaseWakeLock() { try { if (wakeLockSentinel) { wakeLockSentinel.release(); wakeLockSentinel = null; } } catch (_) {} }

  function ensureMediaPushListener() {
    if (mediaListenerBound) return;
    mediaListenerBound = true;
    window.addEventListener('ff-native-media-update', () => {
      if (!standbyOpen) return;
      const ov = document.getElementById('ff-standby-overlay');
      if (ov) refreshStandByNowPlaying(ov);
    });
  }

  function artFallbackHtml(size = 28) {
    return `<div style="opacity:0.42;transform:scale(${size / 18});">${FF.Icons.spotify}</div>`;
  }

  function updateSpotifyLiveDom(overlay) {
    if (!overlay) return;
    overlay.style.setProperty('--sp-c1', lastNowPlaying.color1 || '#1C1E24');
    overlay.style.setProperty('--sp-c2', lastNowPlaying.color2 || '#0C0D10');

    const reduced = Boolean(FF.Storage.getState().settings?.reducedMotion);
    const amb = overlay.querySelector('.standby-sp-ambient');
    if (amb) amb.classList.toggle('is-playing', Boolean(lastNowPlaying.active && !reduced));

    const artBg = overlay.querySelector('#sb-sp-art-bg');
    if (artBg) {
      if (lastNowPlaying.albumArt) {
        artBg.style.backgroundImage = `url("${lastNowPlaying.albumArt}")`;
        artBg.classList.add('has-art');
      } else {
        artBg.style.backgroundImage = 'none';
        artBg.classList.remove('has-art');
      }
    }

    const l1Art = overlay.querySelector('.sp-l1-art');
    if (l1Art) l1Art.classList.toggle('floating', Boolean(lastNowPlaying.active && !reduced));

    const vinylDisc = overlay.querySelector('#sb-vinyl-disc');
    if (vinylDisc) vinylDisc.classList.toggle('spinning', Boolean(lastNowPlaying.active && !reduced));
    const tonearm = overlay.querySelector('#sb-tonearm');
    if (tonearm) tonearm.classList.toggle('engaged', Boolean(lastNowPlaying.active));

    const titleEl = overlay.querySelector('#sb-np-title'), subEl = overlay.querySelector('#sb-np-sub'), albumEl = overlay.querySelector('#sb-np-album');
    const artEl = overlay.querySelector('#sb-np-art'), vinylLbl = overlay.querySelector('#sb-vinyl-label'), posterEl = overlay.querySelector('#sb-cinema-poster'), bladeEl = overlay.querySelector('#sb-blade-img');
    const prevArtEl = overlay.querySelector('#sb-gal-prev-art'), nextArtEl = overlay.querySelector('#sb-gal-next-art');
    const playBtn = overlay.querySelector('#sb-playpause-btn'), posEl = overlay.querySelector('#sb-pos-time'), durEl = overlay.querySelector('#sb-dur-time');
    const seekEl = overlay.querySelector('#sb-seek-range'), fillEl = overlay.querySelector('#sb-prog-fill'), orbitArc = overlay.querySelector('#sb-orbit-arc');
    const volEl = overlay.querySelector('#sb-vol-range'), devEl = overlay.querySelector('#sb-audio-dev'), devDot = overlay.querySelector('#sb-dev-dot'), permEl = overlay.querySelector('#sb-np-perm-hint');

    const hasTrack = Boolean(lastNowPlaying.title);
    if (titleEl) titleEl.textContent = lastNowPlaying.title || 'Spotify Idle';
    if (subEl) {
      if (albumEl) {
        subEl.textContent = lastNowPlaying.artist || (hasTrack ? 'Playing on Spotify' : 'Open Spotify or press Play');
        albumEl.textContent = lastNowPlaying.album || '';
      } else {
        const parts = [lastNowPlaying.artist, lastNowPlaying.album].filter(Boolean);
        subEl.textContent = parts.length ? parts.join(' • ') : (hasTrack ? 'Playing' : 'Open Spotify or press Play');
      }
    }

    const artSig = lastNowPlaying.albumArt ? `${lastNowPlaying.title}_${lastNowPlaying.albumArt.length}` : 'none';
    [artEl, vinylLbl].forEach((el) => {
      if (el && el.dataset.artSig !== artSig) {
        el.dataset.artSig = artSig;
        el.innerHTML = lastNowPlaying.albumArt ? `<img src="${lastNowPlaying.albumArt}" alt="Album artwork">` : artFallbackHtml(el === vinylLbl ? 18 : 30);
      }
    });
    if (posterEl) { if (lastNowPlaying.albumArt) { posterEl.src = lastNowPlaying.albumArt; posterEl.style.display = 'block'; } else posterEl.style.display = 'none'; }
    if (bladeEl) { if (lastNowPlaying.albumArt) { bladeEl.src = lastNowPlaying.albumArt; bladeEl.style.display = 'block'; } else bladeEl.style.display = 'none'; }

    if (prevArtEl) {
      const pSig = previousTrack?.albumArt ? previousTrack.title : 'none';
      if (prevArtEl.dataset.artSig !== pSig) {
        prevArtEl.dataset.artSig = pSig;
        prevArtEl.innerHTML = previousTrack?.albumArt ? `<img src="${previousTrack.albumArt}" alt="Previous artwork">` : artFallbackHtml(20);
      }
    }
    if (nextArtEl) {
      const nSig = lastNowPlaying.nextArt ? lastNowPlaying.nextTitle : 'none';
      if (nextArtEl.dataset.artSig !== nSig) {
        nextArtEl.dataset.artSig = nSig;
        nextArtEl.innerHTML = lastNowPlaying.nextArt ? `<img src="${lastNowPlaying.nextArt}" alt="Next artwork">` : artFallbackHtml(20);
      }
    }

    if (playBtn) {
      const want = lastNowPlaying.active ? 'pause' : 'play';
      if (playBtn.dataset.iconState !== want) {
        playBtn.dataset.iconState = want;
        playBtn.innerHTML = lastNowPlaying.active ? FF.Icons.pause : FF.Icons.play;
      }
    }

    const dur = Math.max(0, lastNowPlaying.durationMs || 0);
    const pos = Math.min(dur || lastNowPlaying.positionMs, Math.max(0, lastNowPlaying.positionMs || 0));
    const pct = dur > 0 ? Math.min(100, Math.round((pos / dur) * 100)) : 0;

    if (posEl) posEl.textContent = formatMs(pos);
    if (durEl) durEl.textContent = formatMs(dur);
    if (fillEl) fillEl.style.width = `${pct}%`;
    if (orbitArc) {
      const circ = 2 * Math.PI * 56;
      orbitArc.setAttribute('stroke-dasharray', String(circ.toFixed(1)));
      orbitArc.setAttribute('stroke-dashoffset', String((circ - (pct / 100) * circ).toFixed(1)));
    }
    if (seekEl && !isSeeking) {
      seekEl.max = String(dur || 100); seekEl.value = String(dur > 0 ? pos : 0);
      seekEl.disabled = !(lastNowPlaying.canSeek && dur > 0);
    }
    if (volEl && !isAdjustingVolume && typeof lastNowPlaying.volume === 'number') {
      volEl.max = String(Math.max(1, lastNowPlaying.maxVolume || 15));
      volEl.value = String(lastNowPlaying.volume);
    }
    if (devEl) devEl.textContent = lastNowPlaying.audioDevice || 'Phone Speaker';
    if (devDot) devDot.classList.toggle('live', Boolean(lastNowPlaying.active));
    if (permEl) permEl.classList.toggle('hidden', Boolean(lastNowPlaying.listenerEnabled));
  }

  async function refreshStandByNowPlaying(overlay) {
    if (!overlay || !FF.Native?.isNativeAndroid() || document.visibilityState === 'hidden') return;
    const np = await FF.Native.getNowPlaying();
    if (np && np.available) {
      if (np.title && lastNowPlaying.title && np.title !== lastNowPlaying.title && lastNowPlaying.albumArt) {
        previousTrack = { title: lastNowPlaying.title, albumArt: lastNowPlaying.albumArt };
      }
      lastNowPlaying = { ...lastNowPlaying, ...np };
      updateSpotifyLiveDom(overlay);
    }
  }

  function buildProgressHtml(thin = false) {
    const dur = Math.max(0, lastNowPlaying.durationMs || 0), pos = Math.max(0, lastNowPlaying.positionMs || 0);
    const pct = dur > 0 ? Math.min(100, Math.round((pos / dur) * 100)) : 0;
    const hStyle = thin ? 'height:2.5px;' : 'height:4px;';
    if (lastNowPlaying.canSeek && dur > 0) {
      return `<div class="sp-prog-row"><span id="sb-pos-time">${formatMs(pos)}</span><input type="range" id="sb-seek-range" class="sp-seek-input" style="${hStyle}" min="0" max="${dur}" value="${pos}" aria-label="Seek track"><span id="sb-dur-time">${formatMs(dur)}</span></div>`;
    }
    return `<div class="sp-prog-row"><span id="sb-pos-time">${formatMs(pos)}</span><div class="standby-mono-track" style="flex:1;${hStyle}"><div id="sb-prog-fill" class="standby-mono-fill" style="width:${pct}%;"></div></div><span id="sb-dur-time">${formatMs(dur)}</span></div>`;
  }

  function buildControlsHtml() {
    return `<div class="sp-ctrl-row"><button type="button" class="sp-cbtn" id="sb-prev-btn" aria-label="Previous">${FF.Icons.prev}</button><button type="button" class="sp-cbtn main" id="sb-playpause-btn" data-icon-state="${lastNowPlaying.active ? 'pause' : 'play'}" aria-label="Play or Pause">${lastNowPlaying.active ? FF.Icons.pause : FF.Icons.play}</button><button type="button" class="sp-cbtn" id="sb-next-btn" aria-label="Next">${FF.Icons.next}</button></div>`;
  }

  function buildVolumeSliderHtml() {
    const maxV = Math.max(1, lastNowPlaying.maxVolume || 15), curV = Math.min(maxV, Math.max(0, Number(lastNowPlaying.volume ?? 8)));
    return `<div class="flex-center" style="gap:0.45rem;width:100%;"><span style="opacity:0.75;display:flex;">${VOLUME_SVG}</span><input type="range" id="sb-vol-range" class="sp-seek-input" min="0" max="${maxV}" value="${curV}" aria-label="Media Volume"></div>`;
  }

  function buildSpotifyLayoutHtml(layoutId) {
    const title = FF.Utils.escapeHtml(lastNowPlaying.title || 'Spotify Idle');
    const artist = FF.Utils.escapeHtml(lastNowPlaying.artist || (lastNowPlaying.title ? 'Playing on Spotify' : 'Open Spotify or press Play'));
    const album = FF.Utils.escapeHtml(lastNowPlaying.album || '');
    const sub = FF.Utils.escapeHtml([lastNowPlaying.artist, lastNowPlaying.album].filter(Boolean).join(' • ') || 'Open Spotify or press Play');
    const artHtml = lastNowPlaying.albumArt ? `<img src="${lastNowPlaying.albumArt}" alt="Album artwork">` : artFallbackHtml(30);
    const artSig = lastNowPlaying.albumArt ? `${lastNowPlaying.title}_${lastNowPlaying.albumArt.length}` : 'none';
    const dev = FF.Utils.escapeHtml(lastNowPlaying.audioDevice || 'Phone Speaker');
    const reduced = Boolean(FF.Storage.getState().settings?.reducedMotion);

    // 1. FLOATING SPATIAL PLAYER
    if (layoutId === 1) {
      return `
        <div class="sp-l1-stage">
          <div class="sp-l1-hero"><div class="sp-l1-halo"></div><div class="sp-art-box sp-l1-art ${lastNowPlaying.active && !reduced ? 'floating' : ''}" id="sb-np-art" data-art-sig="${artSig}">${artHtml}</div></div>
          <div class="sp-l1-dock"><div><div class="sp-title" id="sb-np-title">${title}</div><div class="sp-sub" id="sb-np-sub">${sub}</div></div>${buildProgressHtml(true)}${buildControlsHtml()}</div>
        </div>`;
    }
    // 2. GROOVESYNC — SPATIAL MUSIC INTERFACE
    if (layoutId === 2) {
      return `
        <div class="sp-l2-stage">
          <div class="sp-l2-comp">
            <div class="sp-art-box sp-l2-art" id="sb-np-art" data-art-sig="${artSig}">${artHtml}</div>
            <div class="sp-l2-info-float"><div class="sp-title" id="sb-np-title">${title}</div><div class="sp-sub" id="sb-np-sub">${artist}</div><div class="sp-sub" id="sb-np-album" style="font-size:0.72rem;opacity:0.7;">${album}</div></div>
          </div>
          ${buildProgressHtml(true)}
          <div class="sp-l2-ctrl-capsule">${buildControlsHtml()}</div>
        </div>`;
    }
    // 3. FLOATING GLASS ECOSYSTEM
    if (layoutId === 3) {
      return `
        <div class="sp-l3-grid">
          <div class="sp-l3-top">
            <div class="sp-art-box sp-l3-art" id="sb-np-art" data-art-sig="${artSig}">${artHtml}</div>
            <div class="sp-glass-mod" style="display:flex;flex-direction:column;justify-content:center;min-width:0;"><div class="sp-title" id="sb-np-title">${title}</div><div class="sp-sub" id="sb-np-sub" style="margin-top:0.2rem;">${artist}</div><div class="sp-sub" id="sb-np-album" style="font-size:0.72rem;opacity:0.7;">${album}</div></div>
          </div>
          <div class="sp-glass-mod" style="padding:0.46rem 0.78rem;">${buildProgressHtml(false)}</div>
          <div class="sp-l3-bottom">
            <div class="sp-glass-mod" style="padding:0.38rem 0.65rem;">${buildControlsHtml()}</div>
            <div class="sp-glass-mod stack-sm" style="gap:0.32rem;padding:0.48rem 0.72rem;min-width:0;"><div class="sp-sub" style="font-size:0.7rem;" id="sb-audio-dev">${dev}</div>${buildVolumeSliderHtml()}</div>
          </div>
        </div>`;
    }
    // 4. FLOATING ALBUM GALLERY
    if (layoutId === 4) {
      const leftCls = galleryFocus === -1 ? 'pos-center' : 'pos-left';
      const centerCls = galleryFocus === 0 ? 'pos-center' : galleryFocus === -1 ? 'pos-right' : 'pos-left';
      const rightCls = galleryFocus === 1 ? 'pos-center' : 'pos-right';
      const prevArtHtml = previousTrack?.albumArt ? `<img src="${previousTrack.albumArt}" alt="Previous album">` : artFallbackHtml(20);
      const nextArtHtml = lastNowPlaying.nextArt ? `<img src="${lastNowPlaying.nextArt}" alt="Next album">` : artFallbackHtml(20);
      return `
        <div class="sp-l4-stage">
          <div class="sp-l4-carousel">
            <div class="sp-l4-card ${leftCls}" id="sb-gal-left"><div id="sb-gal-prev-art" style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;" data-art-sig="${previousTrack?.albumArt ? previousTrack.title : 'none'}">${prevArtHtml}</div></div>
            <div class="sp-l4-card ${centerCls}" id="sb-gal-center"><div id="sb-np-art" style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;" data-art-sig="${artSig}">${artHtml}</div></div>
            <div class="sp-l4-card ${rightCls}" id="sb-gal-right" style="background:radial-gradient(circle at 40% 35%, var(--sp-c1), rgba(14,15,18,0.88));"><div id="sb-gal-next-art" style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;" data-art-sig="${lastNowPlaying.nextArt ? lastNowPlaying.nextTitle : 'none'}">${nextArtHtml}</div></div>
          </div>
          <div style="width:100%;max-width:320px;display:flex;flex-direction:column;gap:0.42rem;"><div><div class="sp-title" id="sb-np-title">${title}</div><div class="sp-sub" id="sb-np-sub">${sub}</div></div>${buildProgressHtml(true)}${buildControlsHtml()}</div>
        </div>`;
    }
    // 5. VINYL TURNTABLE PRO (Spinning Vinyl + Engaging Metallic Tonearm)
    if (layoutId === 5) {
      return `
        <div class="sp-l5-vinyl-stage">
          <div class="sp-vinyl-deck">
            <div class="sp-art-box sp-vinyl-sleeve" id="sb-np-art" data-art-sig="${artSig}">${artHtml}</div>
            <div class="sp-vinyl-disc ${lastNowPlaying.active && !reduced ? 'spinning' : ''}" id="sb-vinyl-disc">
              <div class="sp-vinyl-label" id="sb-vinyl-label" data-art-sig="${artSig}">${lastNowPlaying.albumArt ? `<img src="${lastNowPlaying.albumArt}" alt="Label">` : artFallbackHtml(18)}<span class="sp-vinyl-spindle"></span></div>
            </div>
            <div class="sp-tonearm ${lastNowPlaying.active ? 'engaged' : ''}" id="sb-tonearm"></div>
          </div>
          <div style="width:100%;max-width:320px;display:flex;flex-direction:column;gap:0.42rem;"><div><div class="sp-title" id="sb-np-title">${title}</div><div class="sp-sub" id="sb-np-sub">${sub}</div></div>${buildProgressHtml(true)}${buildControlsHtml()}</div>
        </div>`;
    }
    // 6. CINEMA LETTERBOX STAGE
    if (layoutId === 6) {
      return `
        <div class="sp-l6-cinema">
          <div class="sp-l6-frame">
            <img id="sb-cinema-poster" class="sp-l6-poster" src="${lastNowPlaying.albumArt || ''}" style="${lastNowPlaying.albumArt ? '' : 'display:none;'}" alt="Cinema cover">
            <div class="sp-l6-sheen"></div>
            <div class="sp-l6-meta"><div class="sp-title" id="sb-np-title">${title}</div><div class="sp-sub" id="sb-np-sub">${sub}</div></div>
          </div>
          ${buildProgressHtml(true)}
          ${buildControlsHtml()}
        </div>`;
    }
    // 7. ORBITAL LIQUID CORE (Live SVG Circular Progress Arc Around Art)
    if (layoutId === 7) {
      const dur = Math.max(0, lastNowPlaying.durationMs || 0), pos = Math.max(0, lastNowPlaying.positionMs || 0);
      const pct = dur > 0 ? Math.min(100, (pos / dur) * 100) : 0, circ = 2 * Math.PI * 56, offset = circ - (pct / 100) * circ;
      return `
        <div class="sp-l7-orbital">
          <div class="sp-orbit-wrap">
            <svg class="sp-orbit-svg" viewBox="0 0 124 124"><circle cx="62" cy="62" r="56" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="3.5"/><circle id="sb-orbit-arc" cx="62" cy="62" r="56" fill="none" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"/></svg>
            <div class="sp-art-box sp-orbit-art" id="sb-np-art" data-art-sig="${artSig}">${artHtml}</div>
          </div>
          <div style="width:100%;max-width:320px;display:flex;flex-direction:column;gap:0.42rem;"><div><div class="sp-title" id="sb-np-title">${title}</div><div class="sp-sub" id="sb-np-sub">${sub}</div></div>${buildProgressHtml(true)}${buildControlsHtml()}</div>
        </div>`;
    }
    // 8. MONOLITH SPLIT BLADE
    if (layoutId === 8) {
      return `
        <div class="sp-l8-blade">
          <div class="sp-l8-left"><img id="sb-blade-img" src="${lastNowPlaying.albumArt || ''}" style="${lastNowPlaying.albumArt ? '' : 'display:none;'}" alt="Album blade"><div class="sp-l8-fade"></div></div>
          <div class="sp-l8-right">
            <div style="padding-right:2rem;margin-top:0.2rem;"><div class="sp-title" id="sb-np-title">${title}</div><div class="sp-sub" id="sb-np-sub" style="margin-top:0.2rem;">${artist}</div><div class="sp-sub" id="sb-np-album" style="font-size:0.72rem;opacity:0.65;">${album}</div></div>
            <div class="stack-sm" style="gap:0.45rem;">${buildProgressHtml(true)}${buildControlsHtml()}<div class="sp-glass-mod" style="padding:0.4rem 0.65rem;">${buildVolumeSliderHtml()}</div></div>
          </div>
        </div>`;
    }
    // 9. HOLOGRAPHIC PRISM DECK
    if (layoutId === 9) {
      return `
        <div class="sp-l9-prism">
          <div class="sp-prism-stack">
            <div class="sp-prism-echo e1"></div><div class="sp-prism-echo e2"></div>
            <div class="sp-art-box" id="sb-np-art" data-art-sig="${artSig}" style="width:100%;height:100%;position:relative;z-index:2;border-radius:20px;">${artHtml}</div>
          </div>
          <div class="sp-glass-mod" style="width:100%;display:flex;flex-direction:column;gap:0.42rem;"><div><div class="sp-title" id="sb-np-title">${title}</div><div class="sp-sub" id="sb-np-sub">${sub}</div></div>${buildProgressHtml(true)}${buildControlsHtml()}</div>
        </div>`;
    }
    // 10. KINETIC STUDIO CONSOLE
    return `
      <div class="sp-l10-console">
        <div class="sp-l10-top">
          <div class="sp-art-box sp-l10-art" id="sb-np-art" data-art-sig="${artSig}">${artHtml}</div>
          <div class="sp-glass-mod" style="min-width:0;">
            <div class="sp-title" id="sb-np-title">${title}</div>
            <div class="sp-sub" id="sb-np-sub">${artist}</div>
            <div class="flex-between" style="margin-top:0.25rem;"><span class="sp-sub" style="font-size:0.7rem;"><span id="sb-dev-dot" class="sp-dev-dot ${lastNowPlaying.active ? 'live' : ''}"></span><span id="sb-audio-dev">${dev}</span></span><button type="button" class="standby-btn" id="sb-open-spotify" style="padding:0.18rem 0.58rem;font-size:0.68rem;">Spotify</button></div>
          </div>
        </div>
        <div class="sp-glass-mod" style="padding:0.46rem 0.78rem;">${buildProgressHtml(false)}</div>
        <div class="sp-l10-bottom">
          <div class="sp-glass-mod" style="display:flex;align-items:center;justify-content:center;">${buildControlsHtml()}</div>
          <div class="sp-glass-mod" style="display:flex;flex-direction:column;justify-content:center;gap:0.32rem;"><span style="font-size:0.64rem;letter-spacing:0.1em;color:rgba(255,255,255,0.55);font-weight:700;">VOLUME</span>${buildVolumeSliderHtml()}</div>
        </div>
      </div>`;
  }

  function buildDrawerHtml(currentLayout) {
    if (!standbyDrawerOpen) return '';
    const layouts = [
      { id: 1, name: 'Floating Spatial Player', prev: '<i style="width:16px;height:16px;border-radius:5px;"></i>' },
      { id: 2, name: 'GrooveSync Spatial', prev: '<i style="width:12px;height:14px;"></i><i style="width:18px;height:9px;margin-top:6px;"></i>' },
      { id: 3, name: 'Floating Glass Ecosystem', prev: '<i style="width:10px;height:14px;"></i><i style="flex:1;height:14px;"></i>' },
      { id: 4, name: 'Floating Album Gallery', prev: '<i style="width:8px;height:12px;opacity:0.45;"></i><i style="width:14px;height:16px;"></i><i style="width:8px;height:12px;opacity:0.45;"></i>' },
      { id: 5, name: 'Vinyl Turntable Pro', prev: '<i style="width:14px;height:14px;"></i><i style="width:14px;height:14px;border-radius:50%;"></i>' },
      { id: 6, name: 'Cinema Letterbox Stage', prev: '<i style="flex:1;height:16px;border-radius:4px;"></i>' },
      { id: 7, name: 'Orbital Liquid Core', prev: '<i style="width:16px;height:16px;border-radius:50%;border:2px solid #fff;"></i>' },
      { id: 8, name: 'Monolith Split Blade', prev: '<i style="width:16px;height:20px;"></i><i style="flex:1;height:12px;"></i>' },
      { id: 9, name: 'Holographic Prism Deck', prev: '<i style="width:16px;height:16px;transform:rotate(-8deg);"></i>' },
      { id: 10, name: 'Kinetic Studio Console', prev: '<i style="width:12px;height:14px;"></i><i style="flex:1;height:14px;"></i><i style="width:10px;height:14px;"></i>' }
    ];
    return `
      <div class="standby-settings-drawer" id="sb-settings-drawer">
        <div class="flex-between">
          <strong style="font-size:0.86rem;color:#FFFFFF;">Spotify StandBy Layout (10 Styles)</strong>
          <button type="button" class="standby-btn" style="padding:0.2rem 0.62rem;font-size:0.74rem;" id="sb-drawer-close" aria-label="Close layout settings">&times;</button>
        </div>
        <div class="standby-layout-grid">
          ${layouts.map((l) => `
            <button type="button" class="standby-layout-opt ${currentLayout === l.id ? 'active' : ''}" data-sb-layout="${l.id}">
              <div class="sp-mini-prev">${l.prev}</div>
              <span style="font-size:0.7rem;font-weight:600;line-height:1.2;">${l.id}. ${l.name} ${currentLayout === l.id ? '✓' : ''}</span>
            </button>
          `).join('')}
        </div>
        <div class="flex-between" style="margin-top:auto;padding-top:0.25rem;">
          <button type="button" class="standby-btn" style="font-size:0.7rem;" id="sb-open-spotify-drawer">Open Spotify</button>
          ${FF.Native?.isNativeAndroid() && !lastNowPlaying.listenerEnabled ? '<button type="button" class="standby-btn" style="font-size:0.7rem;" id="sb-grant-notif-listener">Enable Track Sync</button>' : ''}
        </div>
      </div>
    `;
  }

  function renderStandByOverlay() {
    let overlay = document.getElementById('ff-standby-overlay');
    if (!standbyOpen) { if (overlay) overlay.remove(); return; }
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'ff-standby-overlay';
      overlay.className = 'standby-overlay';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-label', 'StandBy Focus Mode');
      document.body.appendChild(overlay);
    }

    const st = FF.Storage.getState(), timer = st.study.timer, stats = getTodayStudyStats(), today = FF.Utils.todayStr();
    const dayTasks = FF.Timetable?.getTasksForDate ? FF.Timetable.getTasksForDate(today) : [];
    const linkedTask = timer.linkedTaskId ? (st.timetable.tasks || []).find((t) => t.id === timer.linkedTaskId) : dayTasks.find((t) => !t.completedDates?.[today]);
    const pct = Math.min(100, Math.round((stats.totalMins / Math.max(1, stats.targetMins)) * 100));
    const currentLayout = Math.max(1, Math.min(10, Number(st.study.standbySpotifyLayout || 1)));
    const reduced = Boolean(st.settings?.reducedMotion);
    const isNative = FF.Native?.isNativeAndroid();

    overlay.style.setProperty('--sp-c1', lastNowPlaying.color1 || '#1C1E24');
    overlay.style.setProperty('--sp-c2', lastNowPlaying.color2 || '#0C0D10');

    overlay.innerHTML = `
      <div class="standby-split">
        <!-- LEFT PANEL: 10-Layout Spatial Black Liquid Glass Spotify Player -->
        <div class="standby-panel" id="sb-spotify-panel">
          <div id="sb-sp-art-bg" class="standby-sp-art-bg ${lastNowPlaying.albumArt ? 'has-art' : ''}" style="${lastNowPlaying.albumArt ? `background-image:url('${lastNowPlaying.albumArt}')` : ''}"></div>
          <div class="standby-sp-ambient ${lastNowPlaying.active && !reduced ? 'is-playing' : ''}"></div>
          <div class="standby-sp-scrim"></div>
          <button type="button" class="standby-gear-btn" id="sb-gear-btn" aria-label="Spotify layout settings">${FF.Icons.settings}</button>
          <div class="standby-sp-content">
            ${buildSpotifyLayoutHtml(currentLayout)}
            ${isNative ? `<div id="sb-np-perm-hint" class="${lastNowPlaying.listenerEnabled ? 'hidden' : ''}" style="text-align:center;margin-top:0.25rem;"><button type="button" class="standby-btn" id="sb-grant-notif-listener" style="font-size:0.7rem;padding:0.24rem 0.65rem;">Enable Track Display</button></div>` : ''}
          </div>
          ${buildDrawerHtml(currentLayout)}
        </div>

        <!-- RIGHT PANEL: Preserved Clock + Study Countdown -->
        <div class="standby-panel standby-clock-panel" id="sb-clock-panel">
          <button type="button" class="standby-exit-btn" id="sb-exit-btn">Exit</button>
          <div id="sb-right-shift" style="display:flex;flex-direction:column;align-items:center;gap:0.62rem;width:100%;transform:translate(${pixelShiftOffset}px, ${pixelShiftOffset}px);">
            <div id="standby-clock-now" class="standby-clock-now">${formatClockNow()}</div>
            <div class="standby-phase-lbl">${timer.phase === 'study' ? 'DEEP FOCUS' : 'RECOVERY BREAK'} • ${timer.status.toUpperCase()}</div>
            <div id="standby-timer-digits" class="standby-digits">${formatMMSS(timer.remainingSeconds)}</div>
            <div style="font-size:0.84rem;color:rgba(255,255,255,0.68);">${linkedTask ? FF.Utils.escapeHtml(linkedTask.title) : 'Double-tap to pause / resume'}</div>
            <div style="width:100%;max-width:280px;">
              <div style="display:flex;justify-content:space-between;font-size:0.72rem;color:rgba(255,255,255,0.52);margin-bottom:0.25rem;" class="tabular"><span>${(stats.totalMins / 60).toFixed(1)}h done</span><span>${pct}% of ${(stats.targetMins / 60).toFixed(1)}h</span></div>
              <div class="standby-mono-track"><div class="standby-mono-fill" style="width:${pct}%;"></div></div>
            </div>
            <div class="flex-center" style="justify-content:center;flex-wrap:wrap;margin-top:0.25rem;">
              ${timer.status === 'running' ? '<button type="button" class="standby-btn" id="sb-pause-btn">Pause</button>' : `<button type="button" class="standby-btn primary-mono" id="sb-start-btn">${timer.status === 'paused' ? 'Resume' : 'Start Focus'}</button>`}
              ${timer.status !== 'idle' ? '<button type="button" class="standby-btn" id="sb-finish-btn">Finish</button>' : ''}
            </div>
          </div>
        </div>
      </div>
    `;

    overlay.querySelector('#sb-exit-btn')?.addEventListener('click', exitStandBy);
    overlay.querySelector('#sb-start-btn')?.addEventListener('click', () => startTimer());
    overlay.querySelector('#sb-pause-btn')?.addEventListener('click', pauseTimer);
    overlay.querySelector('#sb-finish-btn')?.addEventListener('click', completeCurrentPhase);

    let lastTap = 0;
    overlay.querySelector('#sb-clock-panel')?.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      const nowMs = Date.now();
      if (nowMs - lastTap < 340) { FF.Utils.haptic?.(12); if (FF.Storage.getState().study.timer.status === 'running') pauseTimer(); else startTimer(); }
      lastTap = nowMs;
    });

    if (currentLayout === 1 && !reduced) {
      const spPanel = overlay.querySelector('#sb-spotify-panel');
      spPanel?.addEventListener('pointermove', (ev) => {
        const r = spPanel.getBoundingClientRect();
        overlay.style.setProperty('--sp-px', `${((0.5 - (ev.clientY - r.top) / Math.max(1, r.height)) * 10).toFixed(1)}deg`);
        overlay.style.setProperty('--sp-py', `${(((ev.clientX - r.left) / Math.max(1, r.width) - 0.5) * 10).toFixed(1)}deg`);
      });
      spPanel?.addEventListener('pointerleave', () => { overlay.style.setProperty('--sp-px', '0deg'); overlay.style.setProperty('--sp-py', '0deg'); });
    }

    if (currentLayout === 4) {
      overlay.querySelector('#sb-gal-left')?.addEventListener('click', () => { galleryFocus = (galleryFocus === -1 ? 0 : -1); renderStandByOverlay(); });
      overlay.querySelector('#sb-gal-center')?.addEventListener('click', () => { galleryFocus = 0; renderStandByOverlay(); });
      overlay.querySelector('#sb-gal-right')?.addEventListener('click', () => { galleryFocus = (galleryFocus === 1 ? 0 : 1); renderStandByOverlay(); });
    }

    overlay.querySelector('#sb-prev-btn')?.addEventListener('click', () => { FF.Utils.haptic?.(8); FF.Native.mediaControl('previous'); setTimeout(() => refreshStandByNowPlaying(overlay), 450); });
    overlay.querySelector('#sb-playpause-btn')?.addEventListener('click', () => {
      FF.Utils.haptic?.(10); lastNowPlaying.active = !lastNowPlaying.active; updateSpotifyLiveDom(overlay);
      FF.Native.mediaControl('play_pause'); setTimeout(() => refreshStandByNowPlaying(overlay), 450);
    });
    overlay.querySelector('#sb-next-btn')?.addEventListener('click', () => { FF.Utils.haptic?.(8); FF.Native.mediaControl('next'); setTimeout(() => refreshStandByNowPlaying(overlay), 450); });

    const seekEl = overlay.querySelector('#sb-seek-range');
    if (seekEl) {
      seekEl.addEventListener('pointerdown', () => { isSeeking = true; });
      seekEl.addEventListener('input', () => { const p = overlay.querySelector('#sb-pos-time'); if (p) p.textContent = formatMs(seekEl.value); });
      seekEl.addEventListener('change', () => { isSeeking = false; const pos = Number(seekEl.value || 0); lastNowPlaying.positionMs = pos; FF.Native.seekTo(pos); setTimeout(() => refreshStandByNowPlaying(overlay), 450); });
    }

    const volEl = overlay.querySelector('#sb-vol-range');
    if (volEl) {
      volEl.addEventListener('pointerdown', () => { isAdjustingVolume = true; });
      volEl.addEventListener('input', () => { lastNowPlaying.volume = Number(volEl.value || 0); FF.Native.setMediaVolume(lastNowPlaying.volume); });
      volEl.addEventListener('change', () => { isAdjustingVolume = false; FF.Native.setMediaVolume(Number(volEl.value || 0)); });
    }

    overlay.querySelector('#sb-open-spotify')?.addEventListener('click', () => FF.Native.openSpotifyApp());
    overlay.querySelector('#sb-open-spotify-drawer')?.addEventListener('click', () => FF.Native.openSpotifyApp());
    overlay.querySelectorAll('#sb-grant-notif-listener').forEach((b) => b.addEventListener('click', () => FF.Native.openNotificationListenerSettings()));
    overlay.querySelector('#sb-gear-btn')?.addEventListener('click', () => { FF.Utils.haptic?.(6); standbyDrawerOpen = !standbyDrawerOpen; renderStandByOverlay(); });
    overlay.querySelector('#sb-drawer-close')?.addEventListener('click', () => { standbyDrawerOpen = false; renderStandByOverlay(); });
    overlay.querySelectorAll('[data-sb-layout]').forEach((opt) => opt.addEventListener('click', () => {
      FF.Storage.updateState((s) => { s.study.standbySpotifyLayout = Number(opt.dataset.sbLayout || 1); });
      FF.Utils.haptic?.(8); standbyDrawerOpen = false; galleryFocus = 0; renderStandByOverlay();
    }));

    refreshStandByNowPlaying(overlay);
  }

  function closeStandByDrawerIfOpen() {
    if (standbyDrawerOpen) { standbyDrawerOpen = false; renderStandByOverlay(); return true; }
    return false;
  }

  function enterStandBy() {
    standbyOpen = true; standbyDrawerOpen = false; galleryFocus = 0;
    ensureMediaPushListener(); acquireWakeLock();
    try { screen.orientation?.lock?.('landscape').catch(() => {}); } catch (_) {}

    if (standbyClockTimer) clearInterval(standbyClockTimer);
    let secCount = 0;
    standbyClockTimer = setInterval(() => {
      if (document.visibilityState === 'hidden') return;
      const clockEl = document.getElementById('standby-clock-now');
      if (clockEl) clockEl.textContent = formatClockNow();
      if (lastNowPlaying.active && lastNowPlaying.durationMs > 0 && !isSeeking) {
        lastNowPlaying.positionMs = Math.min(lastNowPlaying.durationMs, (lastNowPlaying.positionMs || 0) + 1000);
        const ov = document.getElementById('ff-standby-overlay');
        if (ov) updateSpotifyLiveDom(ov);
      }
      secCount++;
      if (secCount % 60 === 0) {
        pixelShiftOffset = pixelShiftOffset === 1 ? -1 : 1;
        const shiftEl = document.getElementById('sb-right-shift');
        if (shiftEl) shiftEl.style.transform = `translate(${pixelShiftOffset}px, ${pixelShiftOffset}px)`;
      }
    }, 1000);

    if (standbyMediaTimer) clearInterval(standbyMediaTimer);
    standbyMediaTimer = setInterval(() => {
      const ov = document.getElementById('ff-standby-overlay');
      if (ov) refreshStandByNowPlaying(ov);
    }, 6000);

    renderStandByOverlay();
  }

  function exitStandBy() {
    standbyOpen = false; standbyDrawerOpen = false; releaseWakeLock();
    try { screen.orientation?.unlock?.(); } catch (_) {}
    if (standbyClockTimer) clearInterval(standbyClockTimer);
    if (standbyMediaTimer) clearInterval(standbyMediaTimer);
    renderStandByOverlay();
  }

  function syncTimerOnLoad() {
    const st = FF.Storage.getState(), timer = st.study.timer;
    if (timer.status === 'running' && timer.endTimestamp) {
      const left = Math.ceil((timer.endTimestamp - Date.now()) / 1000);
      if (left <= 0) completeCurrentPhase();
      else { FF.Storage.updateState((s) => { s.study.timer.remainingSeconds = left; }); startTickLoop(); syncNativeFocusShield(FF.Storage.getState()); }
    }
    FF.App?.renderLiveFocusPill?.();
  }

  function startTickLoop() {
    if (tickInterval) clearInterval(tickInterval);
    tickCounter = 0;
    tickInterval = setInterval(() => {
      const st = FF.Storage.getState(), timer = st.study.timer;
      if (timer.status !== 'running' || !timer.endTimestamp) { clearInterval(tickInterval); return; }
      const left = Math.ceil((timer.endTimestamp - Date.now()) / 1000);
      if (left <= 0) completeCurrentPhase();
      else {
        tickCounter++;
        if (tickCounter % 10 === 0) FF.Storage.updateState((s) => { s.study.timer.remainingSeconds = left; }); else timer.remainingSeconds = left;
        const formatted = formatMMSS(left);
        const d1 = document.getElementById('study-timer-digits'); if (d1) d1.textContent = formatted;
        const d2 = document.getElementById('standby-timer-digits'); if (d2) d2.textContent = formatted;
        const d3 = document.getElementById('live-pill-digits'); if (d3) d3.textContent = formatted;
      }
    }, 500);
  }

  function startTimer(linkedTaskId = null) {
    const updated = FF.Storage.updateState((st) => {
      const t = st.study.timer;
      if (linkedTaskId) t.linkedTaskId = linkedTaskId;
      t.justCompletedPhase = null;
      if (t.status === 'idle') t.remainingSeconds = (t.phase === 'break' ? st.study.breakDurationMinutes : st.study.studyDurationMinutes) * 60;
      t.endTimestamp = Date.now() + t.remainingSeconds * 1000; t.status = 'running';
    });
    FF.Utils.haptic?.(10); startTickLoop(); syncNativeFocusShield(updated); FF.App?.renderLiveFocusPill?.(); render();
    if (standbyOpen) renderStandByOverlay();
  }

  function startFromTask(task) { startTimer(task.id); FF.Utils.showToast(`Focus started: ${task.title}`); }

  function pauseTimer() {
    const updated = FF.Storage.updateState((st) => {
      const t = st.study.timer;
      if (t.status === 'running' && t.endTimestamp) t.remainingSeconds = Math.max(1, Math.ceil((t.endTimestamp - Date.now()) / 1000));
      t.status = 'paused'; t.endTimestamp = null;
    });
    FF.Utils.haptic?.(8); if (tickInterval) clearInterval(tickInterval); syncNativeFocusShield(updated); FF.App?.renderLiveFocusPill?.(); render();
    if (standbyOpen) renderStandByOverlay();
  }

  function resetTimer() {
    if (tickInterval) clearInterval(tickInterval);
    const updated = FF.Storage.updateState((st) => { st.study.timer = { status: 'idle', phase: 'study', remainingSeconds: st.study.studyDurationMinutes * 60, endTimestamp: null, linkedTaskId: null, justCompletedPhase: null }; });
    syncNativeFocusShield(updated); FF.App?.renderLiveFocusPill?.(); render();
    if (standbyOpen) renderStandByOverlay();
  }

  function completeCurrentPhase() {
    if (tickInterval) clearInterval(tickInterval);
    const today = FF.Utils.todayStr(); let completedPhase = 'study', autoNext = false;
    const updated = FF.Storage.updateState((st) => {
      const t = st.study.timer; if (t.status === 'idle') return;
      completedPhase = t.phase; autoNext = Boolean(st.study.autoStartNext);
      if (completedPhase === 'study') {
        const plannedSecs = st.study.studyDurationMinutes * 60, leftSecs = t.endTimestamp ? Math.max(0, Math.ceil((t.endTimestamp - Date.now()) / 1000)) : (t.remainingSeconds || 0);
        st.study.sessions.unshift({ id: FF.Utils.uid('std'), date: today, durationMinutes: Math.max(1, Math.round(Math.max(60, plannedSecs - leftSecs) / 60)), completedAt: new Date().toISOString() });
        t.phase = 'break'; t.remainingSeconds = st.study.breakDurationMinutes * 60;
      } else { t.phase = 'study'; t.remainingSeconds = st.study.studyDurationMinutes * 60; }
      t.status = 'idle'; t.endTimestamp = null; t.justCompletedPhase = completedPhase;
    });
    syncNativeFocusShield(updated); FF.Utils.haptic?.(16); FF.Utils.playChime();
    FF.Notifications?.sendBrowserNotification(completedPhase === 'study' ? 'Focus Complete' : 'Break Finished', completedPhase === 'study' ? 'Time for a break.' : 'Ready to resume studying.');
    if (autoNext) startTimer(); else { FF.Navigation.refreshActiveView(); if (standbyOpen) renderStandByOverlay(); }
  }

  function openEmergencyExitModal() {
    const strict = Boolean(FF.Storage.getState().study.distraction?.strictExit);
    let countdown = strict ? 10 : 0, cdTimer = null;
    FF.Utils.openModal({
      title: 'Emergency Exit',
      bodyHtml: `<div class="stack-md"><p class="muted-text">Stopping Focus Shield early requires a brief reason.</p>${strict ? '<div class="glass-subcard"><strong>Strict Mode:</strong> Wait <span id="ee-wait-sec" class="tabular">10</span>s and type <code>exit focus</code>.</div>' : ''}<div class="form-group"><label class="form-label" for="exit-reason-input">Reason *</label><textarea id="exit-reason-input" class="input-field" placeholder="Why are you pausing early?"></textarea></div>${strict ? '<input type="text" id="ee-phrase-inp" class="input-field" placeholder="Type: exit focus">' : ''}<p id="exit-err" class="error-text hidden"></p></div>`,
      footerHtml: `<button type="button" class="btn btn-ghost" id="ee-cancel">Stay Focused</button><button type="button" class="btn btn-danger" id="ee-confirm" ${strict ? 'disabled' : ''}>${strict ? 'Wait 10s...' : 'Log & Exit'}</button>`,
      onOpen: (body, footer) => {
        const okBtn = footer.querySelector('#ee-confirm');
        if (strict) { const waitEl = body.querySelector('#ee-wait-sec'); cdTimer = setInterval(() => { countdown--; if (waitEl) waitEl.textContent = String(Math.max(0, countdown)); if (countdown <= 0) { clearInterval(cdTimer); okBtn.disabled = false; okBtn.textContent = 'Log & Exit'; } }, 1000); }
        footer.querySelector('#ee-cancel').addEventListener('click', () => { clearInterval(cdTimer); FF.Utils.closeModal(); });
        okBtn.addEventListener('click', () => {
          const reason = body.querySelector('#exit-reason-input').value.trim(), err = body.querySelector('#exit-err');
          if (reason.length < 4) { err.textContent = 'Enter at least 4 characters.'; err.classList.remove('hidden'); return; }
          if (strict && body.querySelector('#ee-phrase-inp').value.trim().toLowerCase() !== 'exit focus') { err.textContent = 'Type "exit focus" to confirm.'; err.classList.remove('hidden'); return; }
          clearInterval(cdTimer);
          const updated = FF.Storage.updateState((s) => {
            s.study.distraction.emergencyExits.unshift({ id: FF.Utils.uid('exit'), time: new Date().toISOString(), reason });
            if (s.study.timer.status === 'running') { s.study.timer.remainingSeconds = Math.max(1, Math.ceil((s.study.timer.endTimestamp - Date.now()) / 1000)); s.study.timer.status = 'paused'; s.study.timer.endTimestamp = null; }
          });
          if (tickInterval) clearInterval(tickInterval); syncNativeFocusShield(updated); FF.Utils.closeModal(); FF.App?.renderLiveFocusPill?.(); render();
        });
      }
    });
  }

  async function openDeviceAppPickerModal() {
    if (!FF.Native?.isNativeAndroid()) {
      FF.Utils.openModal({
        title: 'Choose Apps to Block',
        bodyHtml: '<div class="stack-sm"><p class="muted-text">In the installed Android APK, this shows all installed phone apps with toggles.</p><div id="web-app-presets" class="stack-sm"></div></div>',
        footerHtml: '<button type="button" class="btn btn-primary" id="wap-done">Done</button>',
        onOpen: (body, footer) => {
          const common = [{ name: 'YouTube', packageName: 'com.google.android.youtube' }, { name: 'Instagram', packageName: 'com.instagram.android' }, { name: 'Reddit', packageName: 'com.reddit.frontpage' }, { name: 'Chrome', packageName: 'com.android.chrome' }];
          const listEl = body.querySelector('#web-app-presets'), pkgSet = new Set((FF.Storage.getState().study.distraction.blockedApps || []).map((a) => (a.packageName || a.name).toLowerCase()));
          listEl.innerHTML = common.map((app, i) => `<label class="glass-subcard switch-row"><div><strong>${app.name}</strong><div class="tiny-note">${app.packageName}</div></div><span class="switch"><input type="checkbox" data-wap-idx="${i}" ${pkgSet.has(app.packageName) ? 'checked' : ''}><span class="switch-slider"></span></span></label>`).join('');
          listEl.querySelectorAll('[data-wap-idx]').forEach((chk) => chk.addEventListener('change', () => {
            const app = common[Number(chk.dataset.wapIdx)];
            FF.Storage.updateState((s) => { if (chk.checked) s.study.distraction.blockedApps.push({ id: FF.Utils.uid('app'), name: app.name, packageName: app.packageName, dailyLimitMins: 30, allowedDuringFocus: false }); else s.study.distraction.blockedApps = s.study.distraction.blockedApps.filter((x) => x.packageName !== app.packageName); });
          }));
          footer.querySelector('#wap-done').addEventListener('click', () => { FF.Utils.closeModal(); render(); });
        }
      });
      return;
    }

    FF.Utils.openModal({
      title: 'Choose Apps from Device',
      bodyHtml: '<div class="stack-sm"><input type="text" id="dev-app-search" class="input-field" placeholder="Search installed apps..."><div id="dev-app-list" class="stack-sm"><p class="muted-text">Loading installed apps...</p></div></div>',
      footerHtml: '<button type="button" class="btn btn-primary" id="dev-app-done">Done</button>',
      onOpen: async (body, footer) => {
        const listEl = body.querySelector('#dev-app-list'), searchEl = body.querySelector('#dev-app-search'), apps = (await FF.Native.getInstalledApps())?.apps || [];
        function drawApps() {
          const q = searchEl.value.trim().toLowerCase(), blockedSet = new Set((FF.Storage.getState().study.distraction.blockedApps || []).map((b) => (b.packageName || b.name).toLowerCase()));
          const filtered = apps.filter((a) => !q || a.name.toLowerCase().includes(q) || a.packageName.toLowerCase().includes(q));
          listEl.innerHTML = filtered.length ? filtered.map((app) => `<label class="glass-subcard switch-row"><div style="min-width:0;"><strong>${FF.Utils.escapeHtml(app.name)}</strong><div class="tiny-note">${FF.Utils.escapeHtml(app.packageName)}</div></div><span class="switch"><input type="checkbox" data-pkg="${FF.Utils.escapeHtml(app.packageName)}" data-appname="${FF.Utils.escapeHtml(app.name)}" ${blockedSet.has(app.packageName.toLowerCase()) || blockedSet.has(app.name.toLowerCase()) ? 'checked' : ''}><span class="switch-slider"></span></span></label>`).join('') : '<p class="muted-text">No matching apps found.</p>';
          listEl.querySelectorAll('input[type="checkbox"]').forEach((chk) => chk.addEventListener('change', () => {
            const pkg = chk.dataset.pkg, name = chk.dataset.appname;
            const updated = FF.Storage.updateState((s) => {
              if (chk.checked) { if (!s.study.distraction.blockedApps.some((x) => x.packageName === pkg)) s.study.distraction.blockedApps.push({ id: FF.Utils.uid('app'), name, packageName: pkg, dailyLimitMins: 30, allowedDuringFocus: false }); }
              else s.study.distraction.blockedApps = s.study.distraction.blockedApps.filter((x) => x.packageName !== pkg && x.name !== name);
            });
            FF.Utils.haptic?.(8); syncNativeFocusShield(updated);
          }));
        }
        drawApps(); searchEl.addEventListener('input', drawApps);
        footer.querySelector('#dev-app-done').addEventListener('click', () => { FF.Utils.closeModal(); render(); });
      }
    });
  }

  function render() {
    const root = document.getElementById('view-study');
    if (!root) return;
    const st = FF.Storage.getState(), stats = getTodayStudyStats(), timer = st.study.timer, today = FF.Utils.todayStr(), dist = st.study.distraction, isNative = FF.Native?.isNativeAndroid();
    let weekMins = 0; for (let i = 0; i < 7; i++) weekMins += (st.study.sessions || []).filter((s) => s.date === FF.Utils.addDays(today, -i)).reduce((a, b) => a + b.durationMinutes, 0);
    const blockedCount = (dist.blockedApps || []).length;

    root.innerHTML = `
      <div class="section-header"><h2 class="section-title">Study</h2><button type="button" class="btn btn-ghost btn-sm" id="study-log-manual-btn">+ Log Study Block</button></div>
      <div class="grid-4" style="margin-bottom:0.85rem;">
        <div class="glass-card card-pad"><div class="tiny-note">Daily Target</div><div class="tabular" style="font-size:1.4rem;font-weight:700;">${(stats.targetMins / 60).toFixed(1)}h</div></div>
        <div class="glass-card card-pad"><div class="tiny-note">Studied Today</div><div class="tabular" style="font-size:1.4rem;font-weight:700;">${Math.floor(stats.totalMins / 60)}h ${stats.totalMins % 60}m</div></div>
        <div class="glass-card card-pad"><div class="tiny-note">Remaining</div><div class="tabular" style="font-size:1.4rem;font-weight:700;">${Math.floor(stats.remainingMins / 60)}h ${stats.remainingMins % 60}m</div></div>
        <div class="glass-card card-pad"><div class="tiny-note">Sessions / 7d</div><div class="tabular" style="font-size:1.4rem;font-weight:700;">${stats.sessionsCount} • ${stats.consistencyPct}%</div></div>
      </div>
      ${timer.justCompletedPhase === 'study' ? `<div class="celebration-banner" style="margin-bottom:0.85rem;"><strong>Focus Session Complete!</strong><div style="margin-top:0.45rem;"><button type="button" class="btn btn-sage btn-sm" id="study-start-break-btn">Start ${st.study.breakDurationMinutes}m Break</button></div></div>` : timer.justCompletedPhase === 'break' ? `<div class="celebration-banner" style="margin-bottom:0.85rem;"><strong>Break Finished</strong><div style="margin-top:0.45rem;"><button type="button" class="btn btn-primary btn-sm" id="study-resume-after-break">Resume Studying</button></div></div>` : ''}
      <div class="grid-2" style="margin-bottom:0.85rem;">
        <div class="glass-card timer-card">
          <span class="badge-pill">${timer.phase === 'study' ? 'Focus Session' : 'Recovery Break'} • ${timer.status.toUpperCase()}</span>
          <div id="study-timer-digits" class="timer-digits">${formatMMSS(timer.remainingSeconds)}</div>
          <div class="chip-group" style="justify-content:center;margin-bottom:0.75rem;">
            <button type="button" class="chip-btn ${st.study.studyDurationMinutes === 25 ? 'active' : ''}" data-preset-focus="25:5">25 / 5</button>
            <button type="button" class="chip-btn ${st.study.studyDurationMinutes === 50 ? 'active' : ''}" data-preset-focus="50:10">50 / 10</button>
            <button type="button" class="chip-btn ${st.study.studyDurationMinutes === 90 ? 'active' : ''}" data-preset-focus="90:15">90 / 15</button>
          </div>
          <div class="flex-center" style="justify-content:center;flex-wrap:wrap;">
            ${timer.status === 'running' ? '<button type="button" class="btn btn-ghost" id="timer-pause-btn">Pause</button>' : `<button type="button" class="btn btn-primary" id="timer-start-btn">${timer.status === 'paused' ? 'Resume' : 'Start Focus'}</button>`}
            ${timer.status !== 'idle' ? '<button type="button" class="btn btn-sage" id="timer-complete-btn">Finish</button>' : ''}
            <button type="button" class="btn btn-ghost" id="timer-reset-btn">Reset</button>
          </div>
          <div class="flex-center" style="justify-content:center;flex-wrap:wrap;margin-top:0.7rem;">
            <button type="button" class="btn btn-ghost btn-sm" id="study-standby-btn">${FF.Icons.sparkle} StandBy Mode</button>
            ${timer.status === 'running' ? '<button type="button" class="btn btn-danger btn-sm" id="study-emergency-exit">Emergency Exit</button>' : ''}
          </div>
        </div>
        <div class="glass-card card-pad stack-sm">
          <h3>Timer & Target Settings</h3>
          <div class="form-row"><div class="form-group"><label class="form-label" for="std-target-hrs">Daily Target (Hours)</label><input type="number" step="0.5" min="0.5" max="16" id="std-target-hrs" class="input-field" value="${(st.study.dailyTargetMinutes / 60).toFixed(1)}"></div><div class="form-group"><label class="form-label" for="std-study-mins">Focus Length (Mins)</label><input type="number" min="5" max="180" id="std-study-mins" class="input-field" value="${st.study.studyDurationMinutes}"></div></div>
          <div class="form-row"><div class="form-group"><label class="form-label" for="std-break-mins">Break Length (Mins)</label><input type="number" min="1" max="60" id="std-break-mins" class="input-field" value="${st.study.breakDurationMinutes}"></div><div class="form-group" style="justify-content:flex-end;"><label class="switch-row"><span>Auto-Start Next</span><span class="switch"><input type="checkbox" id="std-auto-next" ${st.study.autoStartNext ? 'checked' : ''}><span class="switch-slider"></span></span></label></div></div>
          <button type="button" class="btn btn-sage btn-sm" id="std-save-prefs">Save Settings</button>
          <div class="tiny-note">7-Day Total: ${(weekMins / 60).toFixed(1)} hours</div>
        </div>
      </div>
      <div class="grid-2">
        <div class="glass-card card-pad stack-sm">
          <div class="flex-between"><h3>Focus Shield</h3><span class="badge-pill">${blockedCount} apps</span></div>
          <div id="study-shield-perms"></div>
          <label class="switch-row"><span>Block Selected Apps & YouTube</span><span class="switch"><input type="checkbox" id="dist-app-toggle" ${dist.appBlockingEnabled ? 'checked' : ''}><span class="switch-slider"></span></span></label>
          <button type="button" class="btn btn-primary btn-sm" id="dist-pick-apps-btn">Choose Apps from Device (${blockedCount} selected)</button>
          ${blockedCount > 0 ? `<div class="chip-group">${dist.blockedApps.map((a) => `<span class="badge-pill badge-sage">${FF.Utils.escapeHtml(a.name)}</span>`).join('')}</div>` : ''}
          <label class="switch-row"><span>Website Blocking (DNS + Browser Bar)</span><span class="switch"><input type="checkbox" id="dist-web-toggle" ${dist.websiteBlockingEnabled ? 'checked' : ''}><span class="switch-slider"></span></span></label>
          <div class="form-group"><label class="form-label" for="dist-web-list">Blocked Websites</label><input id="dist-web-list" class="input-field" value="${FF.Utils.escapeHtml((dist.blockedWebsites || []).join(', '))}"></div>
          <div class="form-group"><label class="form-label" for="dist-warning-msg">Shield Message</label><input id="dist-warning-msg" class="input-field" value="${FF.Utils.escapeHtml(dist.warningMessage)}"></div>
          <label class="switch-row"><span>Strict Emergency Exit (10s Wait + Phrase)</span><span class="switch"><input type="checkbox" id="dist-strict-exit" ${dist.strictExit ? 'checked' : ''}><span class="switch-slider"></span></span></label>
          <button type="button" class="btn btn-sage btn-sm" id="dist-save-btn">Save Shield Rules</button>
        </div>
        <div class="glass-card card-pad stack-sm">
          <h3>YouTube Keywords & Session Log</h3>
          <div class="form-group"><label class="form-label" for="yt-restricted-input">Blocked Keywords / Shorts</label><input id="yt-restricted-input" class="input-field" placeholder="e.g., Shorts, Gaming" value="${FF.Utils.escapeHtml((dist.youtubeRestrictedChannels || []).join(', '))}"></div>
          <button type="button" class="btn btn-ghost btn-sm" id="yt-save-btn">Save YouTube Filter</button>
          <hr style="border:none;border-top:1px solid rgba(var(--taupe-rgb),0.14);">
          <strong>Recent Focus Sessions</strong>
          ${(st.study.sessions || []).slice(0, 5).map((s) => `<div class="glass-subcard flex-between"><span>${FF.Utils.formatDateDisplay(s.date)}</span><strong class="tabular">${s.durationMinutes} mins</strong></div>`).join('') || '<p class="tiny-note">No sessions logged yet.</p>'}
        </div>
      </div>
    `;

    if (isNative) {
      FF.Native.getPermissionStatuses().then((p) => {
        const slot = root.querySelector('#study-shield-perms'); if (!slot) return;
        const missing = [];
        if (!p.accessibility) missing.push('<button type="button" class="btn btn-primary btn-sm" id="sh-grant-acc">Enable Instant Shield (Accessibility)</button>');
        if (!p.overlay) missing.push('<button type="button" class="btn btn-ghost btn-sm" id="sh-grant-ov">Allow Overlay</button>');
        slot.innerHTML = missing.length ? `<div class="glass-subcard stack-sm"><div class="tiny-note" style="margin:0;">Grant these once for instant blocking:</div><div class="flex-center" style="flex-wrap:wrap;">${missing.join('')}</div></div>` : '<div class="badge-pill badge-sage">Instant Android Shield Ready</div>';
        slot.querySelector('#sh-grant-acc')?.addEventListener('click', () => FF.Native.openAccessibilitySettings());
        slot.querySelector('#sh-grant-ov')?.addEventListener('click', () => FF.Native.openOverlaySettings());
      });
    }

    root.querySelector('#timer-start-btn')?.addEventListener('click', () => startTimer());
    root.querySelector('#timer-pause-btn')?.addEventListener('click', pauseTimer);
    root.querySelector('#timer-reset-btn')?.addEventListener('click', resetTimer);
    root.querySelector('#timer-complete-btn')?.addEventListener('click', completeCurrentPhase);
    root.querySelector('#study-standby-btn')?.addEventListener('click', enterStandBy);
    root.querySelector('#study-start-break-btn')?.addEventListener('click', () => startTimer());
    root.querySelector('#study-resume-after-break')?.addEventListener('click', () => startTimer());
    root.querySelector('#study-emergency-exit')?.addEventListener('click', openEmergencyExitModal);
    root.querySelector('#dist-pick-apps-btn')?.addEventListener('click', openDeviceAppPickerModal);
    root.querySelectorAll('[data-preset-focus]').forEach((chip) => chip.addEventListener('click', () => {
      const [f, b] = chip.dataset.presetFocus.split(':').map(Number);
      FF.Storage.updateState((s) => { s.study.studyDurationMinutes = f; s.study.breakDurationMinutes = b; if (s.study.timer.status === 'idle') s.study.timer.remainingSeconds = (s.study.timer.phase === 'study' ? f : b) * 60; });
      FF.Utils.haptic?.(8); render();
    }));
    root.querySelector('#std-save-prefs')?.addEventListener('click', () => {
      const hrs = Math.max(0.5, Number(root.querySelector('#std-target-hrs').value || 6)), sMins = Math.max(5, Number(root.querySelector('#std-study-mins').value || 50)), bMins = Math.max(1, Number(root.querySelector('#std-break-mins').value || 10));
      FF.Storage.updateState((s) => { s.study.dailyTargetMinutes = Math.round(hrs * 60); s.study.studyDurationMinutes = sMins; s.study.breakDurationMinutes = bMins; s.study.autoStartNext = root.querySelector('#std-auto-next').checked; if (s.study.timer.status === 'idle') s.study.timer.remainingSeconds = (s.study.timer.phase === 'study' ? sMins : bMins) * 60; });
      FF.Utils.showToast('Study settings saved.'); render();
    });
    root.querySelector('#dist-save-btn')?.addEventListener('click', () => {
      const updated = FF.Storage.updateState((s) => {
        s.study.distraction.websiteBlockingEnabled = root.querySelector('#dist-web-toggle').checked;
        s.study.distraction.appBlockingEnabled = root.querySelector('#dist-app-toggle').checked;
        s.study.distraction.strictExit = root.querySelector('#dist-strict-exit').checked;
        s.study.distraction.blockedWebsites = root.querySelector('#dist-web-list').value.split(',').map((x) => x.trim()).filter(Boolean);
        s.study.distraction.warningMessage = root.querySelector('#dist-warning-msg').value.trim() || 'Stay focused.';
      });
      syncNativeFocusShield(updated); FF.Utils.showToast('Shield rules saved.');
    });
    root.querySelector('#yt-save-btn')?.addEventListener('click', () => {
      const updated = FF.Storage.updateState((s) => { s.study.distraction.youtubeRestrictedChannels = root.querySelector('#yt-restricted-input').value.split(',').map((x) => x.trim()).filter(Boolean); });
      syncNativeFocusShield(updated); FF.Utils.showToast('YouTube filter saved.');
    });
    root.querySelector('#study-log-manual-btn')?.addEventListener('click', () => {
      FF.Utils.openModal({
        title: 'Log Self-Study Block',
        bodyHtml: `<div class="form-group"><label class="form-label" for="manual-std-mins">Duration (Minutes)</label><input type="number" id="manual-std-mins" class="input-field" min="5" max="600" value="50"></div><div class="form-group"><label class="form-label" for="manual-std-date">Date</label><input type="date" id="manual-std-date" class="input-field" value="${today}"></div>`,
        footerHtml: '<button type="button" class="btn btn-primary" id="manual-std-save">Save Study Time</button>',
        onOpen: (body, footer) => footer.querySelector('#manual-std-save').addEventListener('click', () => {
          FF.Storage.updateState((s) => { s.study.sessions.unshift({ id: FF.Utils.uid('std'), date: body.querySelector('#manual-std-date').value || today, durationMinutes: Math.max(5, Number(body.querySelector('#manual-std-mins').value || 50)), completedAt: new Date().toISOString() }); });
          FF.Utils.closeModal(); FF.Navigation.refreshActiveView();
        })
      });
    });
  }

  FF.Study = { render, syncTimerOnLoad, startTimer, startFromTask, pauseTimer, resetTimer, enterStandBy, exitStandBy, closeStandByDrawerIfOpen, enterSanctuary: enterStandBy, exitSanctuary: exitStandBy, getTodayStudyStats };
})();
