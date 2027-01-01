/**
 * Focusflow/js/eyetracker.js — Nexora V13.1 MediaPipe 1-Minute Distraction Eye-Tracker
 * • Lazy-loads bundled ./assets/mediapipe/vision_bundle.mjs + wasm/ + face_landmarker.task
 * • Polls at ~4Hz during Zen Mode; fires chime + glass HUD alert after 60s continuous drift
 * • Cleanly releases camera MediaStream tracks on stop/exit
 */
(function () {
  'use strict';

  const FF = (window.FF = window.FF || {});
  let active = false;
  let stream = null;
  let videoEl = null;
  let landmarker = null;
  let timerId = null;
  let driftStartTs = 0;
  let alertFired = false;

  const DRIFT_THRESHOLD_MS = 60 * 1000;

  function playAlertChime() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const now = ctx.currentTime;
      [880, 660, 880].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.14);
        g.gain.setValueAtTime(0.08, now + i * 0.14);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.14 + 0.12);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + i * 0.14);
        osc.stop(now + i * 0.14 + 0.13);
      });
    } catch (_) {}
  }

  function showHudAlert(show) {
    let el = document.getElementById('nx-eye-hud-alert');
    if (!show) {
      el?.remove();
      return;
    }
    if (!el) {
      el = document.createElement('div');
      el.id = 'nx-eye-hud-alert';
      el.className = 'nx-eye-hud-alert glass-card';
      el.innerHTML = '<strong>ATTENTION DRIFT DETECTED — REALIGN WITH OBJECTIVE</strong>';
      const curtain = document.getElementById('zen-curtain') || document.body;
      curtain.appendChild(el);
    }
  }

  async function ensureLandmarker() {
    if (landmarker) return landmarker;
    try {
      const mod = await import('../assets/mediapipe/vision_bundle.mjs');
      const { FaceLandmarker, FilesetResolver } = mod;
      const vision = await FilesetResolver.forVisionTasks('./assets/mediapipe/wasm');
      landmarker = await FaceLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: './assets/mediapipe/face_landmarker.task',
          delegate: 'GPU'
        },
        runningMode: 'VIDEO',
        numFaces: 1
      });
      return landmarker;
    } catch (err) {
      console.warn('[Nexora EyeTracker] Offline MediaPipe load skipped:', err?.message || err);
      return null;
    }
  }

  function isLookingAway(result) {
    const lm = result?.faceLandmarks?.[0];
    if (!lm || !lm.length) return true; // No face at desk
    const nose = lm[1];
    const leftEye = lm[33];
    const rightEye = lm[263];
    if (!nose || !leftEye || !rightEye) return false;
    const eyeMidX = (leftEye.x + rightEye.x) * 0.5;
    const yawOffset = Math.abs(nose.x - eyeMidX);
    return yawOffset > 0.085;
  }

  async function start() {
    const st = FF.Storage?.getState?.();
    if (st?.settings?.features?.eyeTracker !== true) return false;
    if (active) return true;
    if (!navigator.mediaDevices?.getUserMedia) return false;

    active = true;
    driftStartTs = 0;
    alertFired = false;

    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 320, height: 240 }, audio: false });
      if (!active) { stop(); return false; }
      videoEl = document.createElement('video');
      videoEl.playsInline = true;
      videoEl.muted = true;
      videoEl.srcObject = stream;
      await videoEl.play();

      const lm = await ensureLandmarker();
      if (!active || !lm) { stop(); return false; }

      timerId = setInterval(() => {
        if (!active || !videoEl || videoEl.readyState < 2) return;
        try {
          const res = lm.detectForVideo(videoEl, performance.now());
          const away = isLookingAway(res);
          const now = Date.now();
          if (away) {
            if (!driftStartTs) driftStartTs = now;
            if (!alertFired && (now - driftStartTs) >= DRIFT_THRESHOLD_MS) {
              alertFired = true;
              playAlertChime();
              FF.Utils?.haptic?.(35);
              showHudAlert(true);
              FF.VoiceAssistant?.warnDistraction?.();
            }
          } else {
            driftStartTs = 0;
            if (alertFired) {
              alertFired = false;
              showHudAlert(false);
            }
          }
        } catch (_) {}
      }, 250);
      return true;
    } catch (_) {
      stop();
      return false;
    }
  }

  function stop() {
    active = false;
    if (timerId) { clearInterval(timerId); timerId = null; }
    if (stream) {
      stream.getTracks().forEach((t) => { try { t.stop(); } catch (_) {} });
      stream = null;
    }
    if (videoEl) {
      try { videoEl.srcObject = null; } catch (_) {}
      videoEl = null;
    }
    driftStartTs = 0;
    alertFired = false;
    showHudAlert(false);
  }

  FF.EyeTracker = { start, stop, isActive: () => active };
})();
