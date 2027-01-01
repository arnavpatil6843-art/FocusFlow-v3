/**
 * Focusflow/js/cockpit.js — Nexora V13.0 Interactive Virtual Cockpit (Zen Mode)
 * • Gyroscope-linked (deviceorientation + pointer fallback) perspective canvas behind Zen Timer
 * • Galaxy F23 5G safe: DPR capped strictly at 1.5, clamped dt <= 0.1s, 30fps battery saver
 * • Apex Pit Wall / Porsche GT: F1 steering wheel telemetry frame + live RPM shifting LEDs
 * • Kyoto Bamboo: Interactive rainy garden with expanding water ripples & drifting cedar leaves
 * • Stark Alloy: Dark workshop with rotating holographic exam wireframes & arc pulse rings
 */
(function () {
  'use strict';

  const FF = (window.FF = window.FF || {});
  let rafId = null;
  let canvas = null;
  let cleanupFns = [];

  function mount(themeId) {
    unmount();
    if (FF.Engines?.isEnabled && !FF.Engines.isEnabled('virtualCockpit')) return;
    const zen = document.getElementById('zen-curtain');
    if (!zen) return;

    const id = themeId || document.documentElement.getAttribute('data-concept') || 'none';
    const perf = FF.Engines?.getPerfProfile?.() || { dprCap: Math.min(1.5, window.devicePixelRatio || 1), minFrameMs: 0 };

    canvas = document.createElement('canvas');
    canvas.id = 'nx-cockpit-canvas';
    canvas.className = 'nx-cockpit-canvas';
    const W = window.innerWidth;
    const H = window.innerHeight;
    canvas.width = Math.round(W * perf.dprCap);
    canvas.height = Math.round(H * perf.dprCap);
    zen.insertBefore(canvas, zen.firstChild);

    const ctx = canvas.getContext('2d');
    ctx.scale(perf.dprCap, perf.dprCap);

    let tiltX = 0; let tiltY = 0;
    const onOrient = (e) => {
      tiltX = Math.max(-1, Math.min(1, (Number(e.gamma) || 0) / 30));
      tiltY = Math.max(-1, Math.min(1, ((Number(e.beta) || 45) - 45) / 30));
    };
    const onMove = (e) => {
      tiltX = ((e.clientX / Math.max(1, W)) - 0.5) * 1.4;
      tiltY = ((e.clientY / Math.max(1, H)) - 0.5) * 1.2;
    };
    window.addEventListener('deviceorientation', onOrient, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });
    cleanupFns.push(() => window.removeEventListener('deviceorientation', onOrient));
    cleanupFns.push(() => window.removeEventListener('pointermove', onMove));

    const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent-primary').trim() || '#C8B48E';

    // Scene particles
    const drops = Array.from({ length: perf.lowPower ? 24 : 44 }, () => ({
      x: Math.random() * W, y: Math.random() * H, l: 14 + Math.random() * 18, spd: 260 + Math.random() * 180
    }));
    const ripples = [];
    const leaves = Array.from({ length: perf.lowPower ? 7 : 12 }, () => ({
      x: Math.random() * W, y: Math.random() * H, r: 4 + Math.random() * 5, phase: Math.random() * Math.PI * 2, spd: 26 + Math.random() * 24
    }));

    let t = 0;
    let lastTs = performance.now();
    let rippleCd = 0;

    function tick(now) {
      if (!canvas || !document.body.contains(canvas)) { unmount(); return; }
      if (perf.minFrameMs && (now - lastTs) < perf.minFrameMs) {
        rafId = requestAnimationFrame(tick);
        return;
      }
      const dt = FF.Engines?.clampDt ? FF.Engines.clampDt(now, lastTs) : Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;
      t += dt;

      ctx.clearRect(0, 0, W, H);
      const px = tiltX * 22;
      const py = tiltY * 14;
      const cx = W * 0.5 + px;
      const cy = H * 0.5 + py;

      if (id === 'f1-pitwall' || id === 'porsche-gt') {
        // F1 steering wheel telemetry cockpit + live RPM shifting LEDs
        const wy = H * 0.80 + py * 0.5;
        const ww = Math.min(340, W * 0.86);
        const wh = 128;

        // Horizon speed rails
        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.lineWidth = 1.5;
        for (let i = -3; i <= 3; i++) {
          ctx.beginPath();
          ctx.moveTo(cx + i * 26, H * 0.34);
          ctx.lineTo(cx + i * 110, H);
          ctx.stroke();
        }

        // Steering wheel housing silhouette
        ctx.save();
        ctx.translate(cx, wy);
        ctx.rotate(tiltX * 0.08);
        ctx.fillStyle = 'rgba(14,16,22,0.72)';
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-ww / 2, -wh / 2, ww, wh, 28);
        ctx.fill();
        ctx.stroke();

        // 15 live RPM shift LEDs
        const rpmWave = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2.2));
        const lit = Math.round(rpmWave * 15);
        for (let i = 0; i < 15; i++) {
          const lx = -((14 * 16) / 2) + i * 16;
          const col = i < 5 ? '#22C55E' : i < 10 ? '#F59E0B' : '#EF4444';
          ctx.fillStyle = i < lit ? col : 'rgba(255,255,255,0.12)';
          ctx.beginPath();
          ctx.arc(lx, -wh / 2 + 22, 4.4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = 'rgba(244,245,247,0.72)';
        ctx.font = '700 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`ERS ${Math.round(74 + 22 * Math.sin(t * 0.6))}%   •   DELTA -0.14s   •   DRS LIVE`, 0, 12);
        ctx.restore();
      } else if (id === 'kyoto-bamboo') {
        // Rainy garden with expanding water ripples & falling cedar leaves
        rippleCd -= dt;
        if (rippleCd <= 0) {
          rippleCd = perf.lowPower ? 0.45 : 0.28;
          ripples.push({ x: Math.random() * W, y: H * (0.58 + Math.random() * 0.38), r: 2, life: 1 });
          if (ripples.length > 14) ripples.shift();
        }
        ctx.strokeStyle = 'rgba(186,230,253,0.22)';
        ctx.lineWidth = 1;
        drops.forEach((d) => {
          d.y += d.spd * dt;
          d.x -= 28 * dt;
          if (d.y > H) { d.y = -20; d.x = Math.random() * (W + 40); }
          ctx.beginPath();
          ctx.moveTo(d.x + px * 0.4, d.y);
          ctx.lineTo(d.x - 4 + px * 0.4, d.y + d.l);
          ctx.stroke();
        });
        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i];
          rp.r += 34 * dt;
          rp.life -= 0.45 * dt;
          if (rp.life <= 0) { ripples.splice(i, 1); continue; }
          ctx.strokeStyle = `rgba(134,239,172,${(rp.life * 0.35).toFixed(2)})`;
          ctx.beginPath();
          ctx.ellipse(rp.x, rp.y, rp.r * 1.8, rp.r * 0.55, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        leaves.forEach((lf) => {
          lf.y += lf.spd * dt;
          lf.x += Math.sin(t * 1.5 + lf.phase) * 20 * dt;
          if (lf.y > H + 12) { lf.y = -12; lf.x = Math.random() * W; }
          ctx.save();
          ctx.translate(lf.x + px * 0.6, lf.y);
          ctx.rotate(t + lf.phase);
          ctx.fillStyle = 'rgba(134,239,172,0.52)';
          ctx.beginPath();
          ctx.ellipse(0, 0, lf.r, lf.r * 0.42, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });
      } else if (id === 'crimson-alloy') {
        // Dark Stark workshop with rotating holographic wireframes
        ctx.save();
        ctx.translate(cx, cy);
        for (let ring = 0; ring < 3; ring++) {
          const r = 108 + ring * 38;
          ctx.save();
          ctx.rotate(t * (ring % 2 === 0 ? 0.25 : -0.18) + ring);
          ctx.strokeStyle = ring === 1 ? 'rgba(56,189,248,0.34)' : 'rgba(245,158,11,0.22)';
          ctx.lineWidth = ring === 0 ? 1.8 : 1.1;
          ctx.setLineDash([18, 12]);
          ctx.beginPath();
          ctx.arc(0, 0, r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        ctx.setLineDash([]);
        // Wireframe exam target cube
        ctx.strokeStyle = 'rgba(56,189,248,0.26)';
        ctx.lineWidth = 1;
        const size = 44;
        const sx = Math.cos(t * 0.7) * size;
        const sy = Math.sin(t * 0.5) * 14;
        ctx.strokeRect(-sx + 80, -size - 160 + sy, sx * 2, size * 0.8);
        ctx.restore();
      } else {
        // Clean universal parallax reticle + ambient drift
        ctx.save();
        ctx.translate(cx, cy);
        ctx.strokeStyle = accent;
        ctx.globalAlpha = 0.16;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(0, 0, 124 + Math.sin(t) * 6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 0.28;
        ctx.beginPath();
        ctx.arc(0, 0, 152, t * 0.3, t * 0.3 + Math.PI * 0.6);
        ctx.stroke();
        ctx.restore();
      }

      rafId = requestAnimationFrame(tick);
    }
    rafId = requestAnimationFrame(tick);
  }

  function unmount() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    cleanupFns.forEach((fn) => { try { fn(); } catch (_) {} });
    cleanupFns = [];
    canvas?.remove();
    canvas = null;
  }

  FF.VirtualCockpit = { mount, unmount };
})();
