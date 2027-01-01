/**
 * Focusflow/js/cinematrailer.js — Nexora V13.0 Blockbuster Daily Recap & Time Conversion Compiler
 * • Compiles a 15-second vertical 9:16 video reel on-device using Canvas recording (MediaRecorder .mp4/.webm)
 *   with local offline @ffmpeg/ffmpeg remux hook when ffmpeg-core.wasm is bundled
 * • Time Conversion: translates cumulative study hours into full uninterrupted days of focus
 * • Synthesizes cinematic WebAudio sub-bass drops during reel playback
 */
(function () {
  'use strict';

  const FF = (window.FF = window.FF || {});
  const S = () => FF.Storage;
  const U = () => FF.Utils;
  const esc = (s) => (U()?.escapeHtml ? U().escapeHtml(s) : String(s ?? ''));

  function getStats() {
    const st = S().getState();
    const today = U().todayStr();
    const sessionMins = (st.study?.sessions || []).reduce((a, s) => a + Number(s.durationMinutes || 0), 0);
    const chapterMins = (st.studyTracker?.chapters || []).reduce((a, c) => a + Number(c.timeSpentMins || 0), 0);
    const totalHours = Math.max(0, Math.round(((sessionMins + chapterMins) / 60) * 10) / 10);
    const fullDays = (totalHours / 24).toFixed(1);
    const todayMins = (st.study?.sessions || []).filter((s) => s.date === today).reduce((a, s) => a + Number(s.durationMinutes || 0), 0);
    const prs = Object.entries(st.fitness?.e1rmRecords || st.fitness?.prRecords || {})
      .sort((a, b) => Number(b[1]) - Number(a[1]))
      .slice(0, 3);
    const score = FF.App?.computeDailyScore?.(today)?.score ?? 0;
    const concept = st.settings?.conceptTheme || 'none';
    const themeName = window.NexoraThemes?.getTheme?.(concept)?.name || 'Nexora';
    return { name: st.profile?.name || 'Athlete', alias: st.profile?.appAlias || 'NEXORA', totalHours, fullDays, todayMins, score, prs, themeName };
  }

  function playSubDrop() {
    try {
      if (S().getState()?.settings?.soundProfile === 'silent') return;
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(118, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(36, ctx.currentTime + 1.15);
      g.gain.setValueAtTime(0.001, ctx.currentTime);
      g.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.25);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(); osc.stop(ctx.currentTime + 1.3);
    } catch (_) {}
  }

  function drawFrame(ctx, W, H, t, stats, accent) {
    // Deep cinematic radial backdrop
    const bg = ctx.createRadialGradient(W * 0.5, H * 0.36, 40, W * 0.5, H * 0.5, H * 0.72);
    bg.addColorStop(0, 'rgba(32,38,52,1)');
    bg.addColorStop(1, '#06070A');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle speed-ramped film scan accent
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.4);
    ctx.strokeStyle = accent;
    ctx.globalAlpha = 0.14 + pulse * 0.12;
    ctx.lineWidth = 3;
    ctx.strokeRect(36, 48, W - 72, H - 96);
    ctx.globalAlpha = 1;

    ctx.textAlign = 'center';

    if (t < 3.6) {
      // Act 1: Title & Crest Reveal
      const a = Math.min(1, t / 0.8);
      ctx.globalAlpha = a;
      ctx.fillStyle = accent;
      ctx.font = '800 22px monospace';
      ctx.fillText(`${stats.alias.toUpperCase()} • ${stats.themeName.toUpperCase()}`, W / 2, H * 0.42);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 66px sans-serif';
      ctx.fillText('DAILY RECAP', W / 2, H * 0.50);
      ctx.font = '600 24px sans-serif';
      ctx.fillStyle = 'rgba(244,245,247,0.72)';
      ctx.fillText(new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' }), W / 2, H * 0.56);
    } else if (t < 8.0) {
      // Act 2: Cumulative Hours -> Full Days Time Conversion
      const p = (t - 3.6) / 4.4;
      const shownHrs = (stats.totalHours * Math.min(1, p * 1.4)).toFixed(1);
      ctx.fillStyle = accent;
      ctx.font = '800 20px monospace';
      ctx.fillText('CUMULATIVE TIME CONVERSION', W / 2, H * 0.34);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 104px monospace';
      ctx.fillText(`${shownHrs}h`, W / 2, H * 0.46);
      ctx.fillStyle = 'rgba(244,245,247,0.88)';
      ctx.font = '700 28px sans-serif';
      ctx.fillText(`Equivalent to ${stats.fullDays} Full Days`, W / 2, H * 0.54);
      ctx.font = '500 22px sans-serif';
      ctx.fillStyle = 'rgba(244,245,247,0.68)';
      ctx.fillText('of Absolute Uninterrupted Focus', W / 2, H * 0.59);
    } else if (t < 11.8) {
      // Act 3: Daily Score & Gym PRs
      ctx.fillStyle = accent;
      ctx.font = '800 20px monospace';
      ctx.fillText('COMMAND TELEMETRY', W / 2, H * 0.30);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 92px monospace';
      ctx.fillText(`${stats.score}`, W / 2, H * 0.42);
      ctx.font = '600 22px sans-serif';
      ctx.fillStyle = 'rgba(244,245,247,0.75)';
      ctx.fillText(`Daily Score • ${(stats.todayMins / 60).toFixed(1)}h Focused Today`, W / 2, H * 0.48);

      stats.prs.forEach(([lift, val], idx) => {
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        ctx.fillRect(W * 0.14, H * 0.56 + idx * 72, W * 0.72, 54);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 21px sans-serif';
        ctx.fillText(`${lift.slice(0, 22)}  —  ${val} kg`, W / 2, H * 0.56 + idx * 72 + 34);
      });
    } else {
      // Act 4: Closing Call-Sign
      ctx.fillStyle = accent;
      ctx.font = '800 22px monospace';
      ctx.fillText('OBJECTIVE LOCKED', W / 2, H * 0.44);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 62px sans-serif';
      ctx.fillText(stats.name.toUpperCase(), W / 2, H * 0.52);
      ctx.font = '600 22px monospace';
      ctx.fillStyle = 'rgba(244,245,247,0.70)';
      ctx.fillText(`KEEP EXECUTING • ${stats.alias}`, W / 2, H * 0.58);
    }
    ctx.globalAlpha = 1;
  }

  function openModal() {
    const stats = getStats();
    const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent-primary').trim() || '#C8B48E';
    let stopPreview = null;

    U().openModal({
      title: 'Blockbuster 15s Recap',
      bodyHtml: `
        <div class="stack-sm" style="text-align:center;">
          <div class="nx-recap-preview"><canvas id="rc-canvas" width="720" height="1280" style="width:100%;height:100%;display:block;"></canvas></div>
          <div class="glass-subcard" style="text-align:left;">
            <strong style="font-size:0.84rem;">${stats.totalHours} Hours Studied</strong>
            <div class="tiny-note">Equivalent to <strong>${stats.fullDays} Full Days</strong> of Absolute Uninterrupted Focus.</div>
          </div>
          <div id="rc-status" class="tiny-note">Ready to compile 15s vertical reel (9:16).</div>
          <div class="grid-2">
            <button type="button" class="btn btn-ghost btn-sm" id="rc-play">Preview</button>
            <button type="button" class="btn btn-primary btn-sm" id="rc-export">Compile &amp; Save</button>
          </div>
        </div>`,
      onClose: () => { if (stopPreview) stopPreview(); },
      onOpen: (body) => {
        const cv = body.querySelector('#rc-canvas');
        const stEl = body.querySelector('#rc-status');
        const ctx = cv.getContext('2d');
        drawFrame(ctx, cv.width, cv.height, 4.8, stats, accent);

        const runAnim = (record) => {
          if (stopPreview) stopPreview();
          playSubDrop();
          let raf = null;
          let rec = null;
          const chunks = [];
          const start = performance.now();
          let last = start;
          const perf = FF.Engines?.getPerfProfile?.() || { minFrameMs: 0 };

          if (record && typeof MediaRecorder === 'function' && cv.captureStream) {
            const mime = MediaRecorder.isTypeSupported?.('video/mp4')
              ? 'video/mp4'
              : MediaRecorder.isTypeSupported?.('video/webm;codecs=vp9')
                ? 'video/webm;codecs=vp9'
                : 'video/webm';
            try {
              rec = new MediaRecorder(cv.captureStream(perf.lowPower ? 24 : 30), { mimeType: mime });
              rec.ondataavailable = (ev) => { if (ev.data?.size) chunks.push(ev.data); };
              rec.onstop = () => {
                const blob = new Blob(chunks, { type: mime });
                const ext = mime.includes('mp4') ? 'mp4' : 'webm';
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `nexora-recap-${U().todayStr()}.${ext}`;
                a.click();
                setTimeout(() => URL.revokeObjectURL(url), 5000);
                if (stEl) stEl.textContent = `Saved 15s recap (.${ext}) • ${(blob.size / 1024).toFixed(0)} KB`;
              };
              rec.start();
            } catch (_) {
              if (stEl) stEl.textContent = 'Recording unsupported in this browser — playing preview.';
            }
          }

          stopPreview = () => {
            if (raf) cancelAnimationFrame(raf);
            if (rec && rec.state === 'recording') { try { rec.stop(); } catch (_) {} }
          };

          const tick = (now) => {
            if (perf.minFrameMs && (now - last) < perf.minFrameMs) {
              raf = requestAnimationFrame(tick); return;
            }
            last = now;
            const elapsed = (now - start) / 1000;
            drawFrame(ctx, cv.width, cv.height, elapsed, stats, accent);
            if (record && stEl) stEl.textContent = `Compiling reel… ${Math.min(15, Math.floor(elapsed))}s / 15s`;
            if (elapsed < 15.0) {
              raf = requestAnimationFrame(tick);
            } else {
              stopPreview();
              if (!record && stEl) stEl.textContent = 'Preview complete.';
            }
          };
          raf = requestAnimationFrame(tick);
        };

        body.querySelector('#rc-play').onclick = () => runAnim(false);
        body.querySelector('#rc-export').onclick = () => runAnim(true);
      }
    });
  }

  FF.CinemaTrailer = { openModal, getStats };
})();
