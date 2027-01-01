/**
 * Focusflow/js/eyetracker.js — Nexora V13.0 Offline MediaPipe 1-Minute Distraction Eye-Tracker
 * • Uses local bundled ./assets/mediapipe/ (vision_bundle.mjs + wasm/ + face_landmarker.task)
 * • Monitors face presence & head orientation at ~4Hz (Galaxy F23 5G thermal-safe!)
 * • After 60 continuous seconds away/looking off-screen, fires tactical chime + glass HUD alert:
 *   "ATTENTION DRIFT DETECTED — REALIGN WITH OBJECTIVE"
 */
(function () {
  'use strict';

  const FF = (window.FF = window.FF || {});
  const DRIFT_THRESHOLD_MS = 60000;
  const POLL_MS = 260;

  let stream = null;
  let videoEl = null;
  let landmarker = null;
  let pollTimer = null;
  let awaySince = 0;
  let alerted = false;
  let bannerEl = null;

  function playAlertChime() {
    try {
      const st = FF.Storage?.getState?.();
      if (st?.settings?.soundProfile === 'silent') return;
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const now = ctx.currentTime;
      [660, 880, 660].forEach((f, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + i * 0.14);
        g.gain.setValueAtTime(0.001, now + i * 0.14);
        g.gain.linearRampToValueAtTime(0.09, now + i * 0.14 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.14 + 0.12);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(now + i * 0.14);
        osc.stop(now + i * 0.14 + 0.13);
      });
    } catch (_) {}
  }

  function showDriftBanner() {
    if (bannerEl) return;
    bannerEl = document.createElement('div');
    bannerEl.id = 'nx-eye-banner';
    bannerEl.className = 'nx-eye-banner';
    bannerEl.innerHTML = `
      <div style="min-width:0;flex:1;">
        <div style="font-family:var(--font-mono);font-size:0.72rem;font-weight:800;letter-spacing:0.06em;">ATTENTION DRIFT DETECTED</div>
        <div style="font-size:0.74rem;opacity:0.9;">REALIGN WITH OBJECTIVE</div>
      </div>
      <button type="button" class="btn btn-ghost btn-sm" id="nx-eye-dismiss" style="color:#FEE2E2;border-color:rgba(252,165,165,0.45);">Back</button>`;
    bannerEl.querySelector('#nx-eye-dismiss').onclick = () => {
      awaySince = 0; alerted = false; hideDriftBanner();
    };
    document.body.appendChild(bannerEl);
    playAlertChime();
    FF.Utils?.haptic?.(35);
  }

  function hideDriftBanner() {
    bannerEl?.remove();
    bannerEl = null;
  }

  async function ensureLandmarker() {
    if (landmarker) return landmarker;
    try {
      const modUrl = new URL('assets/mediapipe/vision_bundle.mjs', location.href).href;
      const vision = await import(modUrl);
      const fileset = await vision.FilesetResolver.forVisionTasks('./assets/mediapipe/wasm');
      landmarker = await vision.FaceLandmarker.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: './assets/mediapipe/face_landmarker.task', delegate: 'GPU' },
        runningMode: 'VIDEO',
        numFaces: 1
      });
      return landmarker;
    } catch (_) {
      return null;
    }
  }

  function isLookingAway(result) {
    const lms = result?.faceLandmarks?.[0];
    if (!lms || lms.length < 264) return true; // No face at desk
    const nose = lms[1];
    const leftEdge = lms[234];
    const rightEdge = lms[454];
    const faceW = Math.max(0.01, Math.abs(rightEdge.x - leftEdge.x));
    const yawRatio = (nose.x - (leftEdge.x + rightEdge.x) * 0.5) / faceW;
    return Math.abs(yawRatio) > 0.28; // Turned strongly left/right away from screen
  }

  async function start() {
    if (!FF.Engines?.isEnabled?.('eyeTracker')) return false;
    if (pollTimer) return true;
    if (!navigator.mediaDevices?.getUserMedia) return false;
    try {
      const lm = await ensureLandmarker();
      if (!lm) {
        FF.Utils?.showToast?.('Eye-tracker model not bundled in web preview');
        return false;
      }
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 320, height: 240 }, audio: false });
      videoEl = document.createElement('video');
      videoEl.srcObject = stream;
      videoEl.playsInline = true;
      videoEl.muted = true;
      await videoEl.play();

      awaySince = 0; alerted = false;
      pollTimer = setInterval(() => {
        if (!videoEl || videoEl.readyState < 2 || !landmarker) return;
        const now = performance.now();
        let away = false;
        try {
          const res = landmarker.detectForVideo(videoEl, now);
          away = isLookingAway(res);
        } catch (_) {
          away = false;
        }
        if (away) {
          if (!awaySince) awaySince = now;
          if (!alerted && (now - awaySince) >= DRIFT_THRESHOLD_MS) {
            alerted = true;
            showDriftBanner();
          }
        } else {
          awaySince = 0;
          if (alerted) { alerted = false; hideDriftBanner(); }
        }
      }, POLL_MS);
      return true;
    } catch (_) {
      stop();
      return false;
    }
  }

  function stop() {
    if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
      stream = null;
    }
    if (videoEl) { videoEl.srcObject = null; videoEl = null; }
    awaySince = 0; alerted = false;
    hideDriftBanner();
  }

  FF.EyeTracker = { start, stop, isActive: () => Boolean(pollTimer), showDriftBanner, hideDriftBanner };
})();
