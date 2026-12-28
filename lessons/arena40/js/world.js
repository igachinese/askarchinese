/* Arena 40 NEON — Living Stadium World Renderer
 * Drives sky tint, rotating pitch shadows, lawn-care mower machine (hours 5-6),
 * four stadium floodlight towers (hour 7+), footballers emerging on pitch (hour 8),
 * VIP lounge panoramic window sync, and three-quarter penalty kick animation. */
(function () {
  'use strict';

  var rafId = null;
  var currentCanvas = null;
  var currentMode = 'stadium'; // 'stadium' | 'lounge-window' | 'penalty'
  var currentHour = 8;
  var isPaused = false;
  var startTime = performance.now();

  // Penalty state
  var penaltyState = {
    active: false,
    phase: 'ready', // 'ready' | 'flying' | 'goal' | 'saved'
    kickSide: 0,    // 0 = left, 1 = right
    keeperSide: 1,
    t: 0,
    startTs: 0,
    onDone: null
  };

  function reducedMotion() {
    return document.documentElement.classList.contains('reduced-motion') ||
      (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function resizeCanvas(canvas) {
    var rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = Math.round(rect.width * dpr);
    var h = Math.round(rect.height * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, w: rect.width, h: rect.height };
  }

  function drawStadiumEffects(ctx, w, h, hour, elapsed, bounds) {
    var bx = bounds ? bounds.x : 0;
    var by = bounds ? bounds.y : 0;
    var bw = bounds ? bounds.w : w;
    var bh = bounds ? bounds.h : h;

    ctx.save();
    if (bounds) {
      ctx.beginPath();
      ctx.rect(bx, by, bw, bh);
      ctx.clip();
    }

    // 1. Sky & atmosphere lighting shift by hour (1..12)
    var skyColor = 'rgba(8, 36, 32, 0.25)';
    var fieldTint = 'rgba(0, 0, 0, 0)';
    var lightsPower = 0;
    var showMower = false;
    var showPlayers = false;

    if (hour >= 1 && hour <= 4) {
      skyColor = 'rgba(54, 152, 168, 0.20)';
      fieldTint = 'rgba(248, 224, 146, 0.08)';
      lightsPower = 0.06;
    } else if (hour === 5 || hour === 6) {
      skyColor = 'rgba(208, 126, 52, 0.22)';
      fieldTint = 'rgba(18, 48, 38, 0.14)';
      lightsPower = 0.18;
      showMower = true;
    } else if (hour === 7) {
      skyColor = 'rgba(12, 54, 52, 0.24)';
      fieldTint = 'rgba(255, 226, 134, 0.08)';
      lightsPower = 0.92;
    } else if (hour === 8) {
      skyColor = 'rgba(7, 28, 30, 0.34)';
      fieldTint = 'rgba(255, 232, 148, 0.12)';
      lightsPower = 1.0;
      showPlayers = true;
    } else {
      // 9, 10, 11, 12: deep quiet night
      skyColor = 'rgba(4, 16, 20, 0.56)';
      fieldTint = 'rgba(4, 18, 22, 0.36)';
      lightsPower = 0.12;
    }

    var skyGrad = ctx.createLinearGradient(bx, by, bx, by + bh * 0.52);
    skyGrad.addColorStop(0, skyColor);
    skyGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(bx, by, bw, bh);

    ctx.fillStyle = fieldTint;
    ctx.fillRect(bx, by, bw, bh);

    // 2. Moving architectural shadow across the pitch driven by hour angle
    var shadowShift = ((hour % 12) / 12) * bw * 0.55 - bw * 0.12;
    ctx.fillStyle = hour >= 9 || hour === 12 ? 'rgba(3, 14, 15, 0.30)' : 'rgba(5, 24, 22, 0.22)';
    ctx.beginPath();
    ctx.moveTo(bx + shadowShift, by + bh * 0.62);
    ctx.lineTo(bx + shadowShift + bw * 0.42, by + bh * 0.62);
    ctx.lineTo(bx + shadowShift + bw * 0.30, by + bh);
    ctx.lineTo(bx + shadowShift - bw * 0.08, by + bh);
    ctx.closePath();
    ctx.fill();

    // 3. Four Floodlight Tower Volumetric Beams (ignite brightly at 7:00 & 8:00)
    if (lightsPower > 0.25) {
      var towers = [
        [bx + bw * 0.17, by + bh * 0.15, bx + bw * 0.38, by + bh * 0.84],
        [bx + bw * 0.39, by + bh * 0.21, bx + bw * 0.48, by + bh * 0.80],
        [bx + bw * 0.58, by + bh * 0.22, bx + bw * 0.58, by + bh * 0.78],
        [bx + bw * 0.87, by + bh * 0.16, bx + bw * 0.66, by + bh * 0.82]
      ];
      for (var i = 0; i < towers.length; i++) {
        var tw = towers[i];
        var grad = ctx.createLinearGradient(tw[0], tw[1], tw[2], tw[3]);
        grad.addColorStop(0, 'rgba(255, 244, 198, ' + (0.44 * lightsPower).toFixed(2) + ')');
        grad.addColorStop(0.55, 'rgba(130, 238, 226, ' + (0.14 * lightsPower).toFixed(2) + ')');
        grad.addColorStop(1, 'rgba(255, 244, 198, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(tw[0] - bw * 0.018, tw[1]);
        ctx.lineTo(tw[0] + bw * 0.018, tw[1]);
        ctx.lineTo(tw[2] + bw * 0.14, tw[3]);
        ctx.lineTo(tw[2] - bw * 0.14, tw[3]);
        ctx.closePath();
        ctx.fill();

        // Crisp illuminated floodlight lamp head
        ctx.fillStyle = 'rgba(255, 247, 212, ' + (0.85 * lightsPower).toFixed(2) + ')';
        ctx.fillRect(tw[0] - bw * 0.022, tw[1] - bh * 0.018, bw * 0.044, bh * 0.032);
      }

      // Turquoise ribbon rim brightening
      ctx.strokeStyle = 'rgba(94, 232, 216, ' + (0.52 * lightsPower).toFixed(2) + ')';
      ctx.lineWidth = Math.max(2, bh * 0.006);
      ctx.beginPath();
      ctx.moveTo(bx + bw * 0.06, by + bh * 0.45);
      ctx.quadraticCurveTo(bx + bw * 0.5, by + bh * 0.52, bx + bw * 0.94, by + bh * 0.45);
      ctx.stroke();
    }

    // 4. Pitch Maintenance Lawn Mower Machine (hours 5 and 6)
    if (showMower) {
      var progress = reducedMotion() ? 0.52 : ((elapsed * 0.00018) % 1);
      var mx = bx + bw * (0.28 + progress * 0.44);
      var my = by + bh * (0.76 - progress * 0.06);
      var scale = Math.max(0.65, bw / 760);

      // Freshly mowed grass stripe behind machine
      ctx.fillStyle = 'rgba(136, 224, 148, 0.28)';
      ctx.beginPath();
      ctx.moveTo(bx + bw * 0.25, by + bh * 0.77);
      ctx.lineTo(mx, my + 4 * scale);
      ctx.lineTo(mx, my + 16 * scale);
      ctx.lineTo(bx + bw * 0.25, by + bh * 0.80);
      ctx.closePath();
      ctx.fill();

      // Compact emerald-gold turf tractor silhouette
      ctx.save();
      ctx.translate(mx, my);
      ctx.scale(scale, scale);
      ctx.fillStyle = '#0f382f';
      ctx.fillRect(-20, -4, 40, 14);
      ctx.fillStyle = '#e5b842';
      ctx.fillRect(-14, -14, 24, 12);
      ctx.fillStyle = '#6fe8d8';
      ctx.fillRect(14, -6, 8, 6);
      // Wheels
      ctx.fillStyle = '#121e1c';
      ctx.beginPath();
      ctx.arc(-11, 10, 6, 0, Math.PI * 2);
      ctx.arc(11, 10, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 5. Footballers walking out into 3/4 formation (hour 8)
    if (showPlayers) {
      var walk = reducedMotion() ? 1 : Math.min(1, 0.75 + 0.25 * Math.sin(elapsed * 0.002));
      var scaleP = Math.max(0.55, bw / 720);
      var squad = [
        [0.44, 0.77, true], [0.50, 0.75, true], [0.56, 0.78, true], [0.47, 0.83, true], [0.54, 0.84, true],
        [0.62, 0.74, false], [0.66, 0.77, false], [0.61, 0.80, false], [0.69, 0.72, false]
      ];
      for (var p = 0; p < squad.length; p++) {
        var pl = squad[p];
        var px = bx + bw * pl[0];
        var py = by + bh * pl[1] - (reducedMotion() ? 0 : Math.abs(Math.sin(elapsed * 0.004 + p)) * 2.5 * scaleP);
        var isGold = pl[2];

        // Ground shadow
        ctx.fillStyle = 'rgba(5, 22, 19, 0.48)';
        ctx.beginPath();
        ctx.ellipse(px, py + 14 * scaleP, 7 * scaleP, 3 * scaleP, 0, 0, Math.PI * 2);
        ctx.fill();

        // Legs
        ctx.strokeStyle = '#102e27';
        ctx.lineWidth = 2.4 * scaleP;
        ctx.beginPath();
        ctx.moveTo(px - 2.5 * scaleP, py + 5 * scaleP);
        ctx.lineTo(px - 3 * scaleP, py + 13 * scaleP);
        ctx.moveTo(px + 2.5 * scaleP, py + 5 * scaleP);
        ctx.lineTo(px + 3 * scaleP, py + 13 * scaleP);
        ctx.stroke();

        // Torso kit (warm gold for Club 40 vs turquoise-emerald away)
        ctx.fillStyle = isGold ? '#eab83a' : '#4dd4c2';
        ctx.fillRect(px - 5 * scaleP, py - 5 * scaleP, 10 * scaleP, 11 * scaleP);

        // Head
        ctx.fillStyle = '#f2cca4';
        ctx.beginPath();
        ctx.arc(px, py - 9 * scaleP, 4 * scaleP, 0, Math.PI * 2);
        ctx.fill();
      }
      // Ball at center spot
      ctx.fillStyle = '#f6fbf9';
      ctx.beginPath();
      ctx.arc(bx + bw * 0.525, by + bh * 0.79, 4.2 * scaleP * walk, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawPenaltyScene(ctx, w, h, elapsed) {
    // Three-quarter stadium pitch foreground + goal frame + swaying net + diving keeper + arcing ball
    ctx.clearRect(0, 0, w, h);

    // Evening floodlight glow & turf focus
    drawStadiumEffects(ctx, w, h, 7, elapsed, null);

    // Dark emerald pitch scrim in lower half to frame penalty box clearly
    var pitchGrad = ctx.createLinearGradient(0, h * 0.42, 0, h);
    pitchGrad.addColorStop(0, 'rgba(6, 36, 28, 0.35)');
    pitchGrad.addColorStop(0.35, 'rgba(13, 74, 52, 0.88)');
    pitchGrad.addColorStop(1, 'rgba(8, 48, 35, 0.96)');
    ctx.fillStyle = pitchGrad;
    ctx.fillRect(0, h * 0.42, w, h * 0.58);

    // Perspective penalty box lines (3/4 view)
    ctx.strokeStyle = 'rgba(235, 248, 244, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(w * 0.08, h * 0.62);
    ctx.lineTo(w * 0.92, h * 0.62);
    ctx.moveTo(w * 0.14, h * 0.62);
    ctx.lineTo(w * 0.04, h * 0.94);
    ctx.moveTo(w * 0.86, h * 0.62);
    ctx.lineTo(w * 0.96, h * 0.94);
    ctx.stroke();

    // Penalty spot
    ctx.fillStyle = '#eef8f4';
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.84, 7, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Goal dimensions
    var gx = w * 0.21;
    var gy = h * 0.24;
    var gw = w * 0.58;
    var gh = h * 0.38;

    // Net ripple factor on goal impact
    var ripple = 0;
    if (penaltyState.phase === 'goal' && !reducedMotion()) {
      ripple = Math.sin((elapsed - penaltyState.startTs) * 0.025) * Math.max(0, 1 - (elapsed - penaltyState.startTs) / 1400) * 10;
    }

    // Goal net mesh (with 3/4 depth back-frame)
    ctx.fillStyle = 'rgba(8, 32, 28, 0.48)';
    ctx.fillRect(gx, gy, gw, gh);

    ctx.strokeStyle = 'rgba(218, 245, 239, 0.34)';
    ctx.lineWidth = 1.3;
    var cols = 14;
    var rows = 7;
    for (var c = 1; c < cols; c++) {
      var lx = gx + (gw * c) / cols;
      var bend = (penaltyState.kickSide === 0 ? c < cols / 2 : c >= cols / 2) ? ripple : ripple * 0.25;
      ctx.beginPath();
      ctx.moveTo(lx, gy);
      ctx.quadraticCurveTo(lx + bend, gy + gh * 0.5, lx, gy + gh);
      ctx.stroke();
    }
    for (var r = 1; r < rows; r++) {
      var ly = gy + (gh * r) / rows;
      ctx.beginPath();
      ctx.moveTo(gx, ly);
      ctx.quadraticCurveTo(gx + gw * 0.5, ly + ripple * 0.45, gx + gw, ly);
      ctx.stroke();
    }

    // Crisp white goalposts
    ctx.strokeStyle = '#f2faf7';
    ctx.lineWidth = 7;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(gx, gy + gh);
    ctx.lineTo(gx, gy);
    ctx.lineTo(gx + gw, gy);
    ctx.lineTo(gx + gw, gy + gh);
    ctx.stroke();

    // Animation progress t in [0..1]
    var t = penaltyState.t;
    if (penaltyState.phase === 'flying') {
      if (reducedMotion()) {
        t = 1;
      } else {
        t = Math.min(1, (elapsed - penaltyState.startTs) / 680);
      }
      penaltyState.t = t;
      if (t >= 1) {
        var scored = penaltyState.kickSide !== penaltyState.keeperSide;
        penaltyState.phase = scored ? 'goal' : 'saved';
        penaltyState.startTs = elapsed;
        if (typeof penaltyState.onDone === 'function') {
          var cb = penaltyState.onDone;
          penaltyState.onDone = null;
          cb(scored);
        }
      }
    }

    // Goalkeeper position & dive
    var ease = 1 - Math.pow(1 - t, 3);
    var diveOffset = penaltyState.phase === 'ready' ? 0 : (penaltyState.keeperSide === 0 ? -gw * 0.30 : gw * 0.30) * ease;
    var diveAngle = penaltyState.phase === 'ready' ? 0 : (penaltyState.keeperSide === 0 ? -0.82 : 0.82) * ease;
    var kx = w * 0.5 + diveOffset;
    var ky = gy + gh * 0.72 - Math.sin(ease * Math.PI) * 14;
    var kScale = Math.min(w, h) / 420;

    ctx.save();
    ctx.translate(kx, ky);
    ctx.rotate(diveAngle);
    ctx.scale(kScale, kScale);
    // Keeper jersey (turquoise-emerald)
    ctx.fillStyle = '#38bfa9';
    ctx.fillRect(-16, -24, 32, 34);
    // Shorts
    ctx.fillStyle = '#0c2b25';
    ctx.fillRect(-14, 10, 28, 16);
    // Arms outstretched
    ctx.strokeStyle = '#38bfa9';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-14, -18);
    ctx.lineTo(-34, -30);
    ctx.moveTo(14, -18);
    ctx.lineTo(34, -30);
    ctx.stroke();
    // Gloves
    ctx.fillStyle = '#f2c94c';
    ctx.beginPath();
    ctx.arc(-36, -32, 7, 0, Math.PI * 2);
    ctx.arc(36, -32, 7, 0, Math.PI * 2);
    ctx.fill();
    // Head
    ctx.fillStyle = '#f2cba0';
    ctx.beginPath();
    ctx.arc(0, -37, 13, 0, Math.PI * 2);
    ctx.fill();
    // Hair
    ctx.fillStyle = '#132822';
    ctx.beginPath();
    ctx.arc(0, -41, 13, Math.PI, Math.PI * 2);
    ctx.fill();
    // Number 1
    ctx.fillStyle = '#09241e';
    ctx.font = '700 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('1', 0, 1);
    ctx.restore();

    // Football arc trajectory
    var bx0 = w * 0.5;
    var by0 = h * 0.84;
    var targetX = penaltyState.kickSide === 0 ? gx + gw * 0.18 : gx + gw * 0.82;
    var targetY = penaltyState.phase === 'saved' ? gy + gh * 0.58 : gy + gh * 0.44;
    var bx = bx0 + (targetX - bx0) * ease;
    var arcLift = Math.sin(ease * Math.PI) * h * 0.22;
    var by = by0 + (targetY - by0) * ease - arcLift;
    var br = (18 - 6 * ease) * Math.max(0.75, kScale);

    // Ball ground shadow
    ctx.fillStyle = 'rgba(4, 18, 15, 0.45)';
    ctx.beginPath();
    ctx.ellipse(bx, by0 + (gy + gh - by0) * ease, br * 1.05, br * 0.36, 0, 0, Math.PI * 2);
    ctx.fill();

    // Ball body
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(ease * Math.PI * 3 * (penaltyState.kickSide ? 1 : -1));
    ctx.fillStyle = '#f8fcfb';
    ctx.beginPath();
    ctx.arc(0, 0, br, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0d3e33';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Pentagon center patch
    ctx.fillStyle = '#0f4a3c';
    ctx.beginPath();
    for (var s = 0; s < 5; s++) {
      var ang = (s * 2 * Math.PI) / 5 - Math.PI / 2;
      var sx = Math.cos(ang) * br * 0.46;
      var sy = Math.sin(ang) * br * 0.46;
      if (s === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function frame(now) {
    if (!currentCanvas || !document.body.contains(currentCanvas)) {
      rafId = null;
      return;
    }
    if (!isPaused) {
      var info = resizeCanvas(currentCanvas);
      if (info) {
        var elapsed = now - startTime;
        info.ctx.clearRect(0, 0, info.w, info.h);
        if (currentMode === 'stadium') {
          drawStadiumEffects(info.ctx, info.w, info.h, currentHour, elapsed, null);
        } else if (currentMode === 'lounge-window') {
          // Window region matches media/lounge-neon.webp panoramic glass pane
          var winBounds = {
            x: info.w * 0.235,
            y: info.h * 0.245,
            w: info.w * 0.53,
            h: info.h * 0.345
          };
          drawStadiumEffects(info.ctx, info.w, info.h, currentHour, elapsed, winBounds);
        } else if (currentMode === 'penalty') {
          drawPenaltyScene(info.ctx, info.w, info.h, elapsed);
        }
      }
    }
    if (reducedMotion() && currentMode !== 'penalty') {
      // Static single draw when reduced motion is enabled
      rafId = null;
      return;
    }
    rafId = requestAnimationFrame(frame);
  }

  function attach(canvas, mode, hour) {
    if (rafId) cancelAnimationFrame(rafId);
    currentCanvas = canvas;
    currentMode = mode || 'stadium';
    currentHour = hour || 8;
    if (mode !== 'penalty') {
      penaltyState.active = false;
      penaltyState.phase = 'ready';
      penaltyState.t = 0;
    }
    rafId = requestAnimationFrame(frame);
  }

  function setHour(hour) {
    currentHour = hour;
    if (currentCanvas && !rafId) {
      rafId = requestAnimationFrame(frame);
    }
  }

  function setPaused(paused) {
    isPaused = !!paused;
  }

  function launchPenalty(kickSide, keeperSide, onDone) {
    penaltyState.active = true;
    penaltyState.phase = 'flying';
    penaltyState.kickSide = kickSide;
    penaltyState.keeperSide = keeperSide;
    penaltyState.t = 0;
    penaltyState.startTs = performance.now() - startTime;
    penaltyState.onDone = onDone;
    if (!rafId && currentCanvas) {
      rafId = requestAnimationFrame(frame);
    }
  }

  function resetPenalty() {
    penaltyState.phase = 'ready';
    penaltyState.t = 0;
    penaltyState.onDone = null;
    if (!rafId && currentCanvas) {
      rafId = requestAnimationFrame(frame);
    }
  }

  function describeHourState(hour) {
    if (hour === 7) return '07:00 — прожекторы стадиона зажглись!';
    if (hour === 8) return '08:00 — футболисты вышли на поле!';
    if (hour === 5 || hour === 6) return (hour < 10 ? '0' : '') + hour + ':00 — машина ровняет газон перед вечером';
    if (hour >= 1 && hour <= 4) return '0' + hour + ':00 — дневной свет над стадионом';
    return (hour < 10 ? '0' : '') + hour + ':00 — ночная тишина на арене';
  }

  window.ArenaWorld = {
    attach: attach,
    setHour: setHour,
    setPaused: setPaused,
    launchPenalty: launchPenalty,
    resetPenalty: resetPenalty,
    describeHourState: describeHourState
  };
})();
