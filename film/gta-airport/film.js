/* "In GTA 6, watch this window": Delta, VIDEO-PLAN format 5 + 7 (an Extended Look detail, shown), slug gta-airport. Sources in BRIEF.md.
   In Rockstar's GTA VI: An Extended Look (Aug 27 2026, 19:30.25-19:33.7) a woman sits in a sunny airport lounge; through the
   window behind her a large airliner rolls left to right, nose first, while a small dark jet and the terminal stay put.
   Nobody is named; no airport name, mission or flying is claimed. Muted official clips, each use under 5 s, on our own cards.
   Pure function of t. Contract: window.FILM, DUR, render(t), READY, EV, TEXTS(t), SCORE(ctx). Engine from gta-knock;
   set (a split-flap departures board, a boarding pass, a drawn window), look and native move (the flap wipe) are new. */
(function () {
  'use strict';
  var W = 1080, H = 1920, VO = window.VO, DUR = VO.dur, CX = 510;
  var INK = '#0c0f13', BOARD = '#15181d', TILE = '#23272e', AMBER = '#ffc93c', AMBER2 = '#ffe08a', CREAM = '#f3ead6', CORAL = '#ff5b45', SKY = '#8fc4dc', MULL = '#e6ecef', BLUE = '#5db4ff', TAR = '#2a2f36';
  var DISP = 'Archivo', MONO = '"Geist Mono"';
  var BY1 = 1430, TAU = Math.PI * 2;

  /* ---------- math ---------- */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function eo(k) { return k >= 1 ? 1 : 1 - Math.pow(2, -10 * k); }
  function eio(k) { return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function cd(t, a, w) { if (t <= a) return 0; var u = (t - a) * (w || 14); return 1 - (1 + u) * Math.exp(-u); }
  function kn(t, a, amt) { if (t < a) return 1; var u = t - a; return 1 + (amt || .08) * (1 - Math.exp(-u * 40)) * Math.exp(-u * 7); }
  function bump(t, a, d) { return Math.sin(Math.PI * seg(t, a, a + d)); }
  function osc(t, k, ph) { return Math.sin(TAU * k * t / DUR + (ph || 0)); }

  /* ---------- the voice is the timeline ---------- */
  var LINE = {}; VO.lines.forEach(function (l) { LINE[l.id] = l; });
  function norm(w) { return w.toLowerCase().replace(/[^a-z0-9%]/g, ''); }
  function find(id, word, nth) {
    var l = LINE[id], n = nth || 0; if (typeof word === 'number') return l.words[word];
    for (var i = 0; i < l.words.length; i++) if (norm(l.words[i].w).indexOf(norm(word)) === 0 && n-- === 0) return l.words[i];
    throw new Error('no word "' + word + '" in line ' + id);
  }
  function at(id, word, nth) { return find(id, word, nth).t0; }
  function start(id) { return LINE[id].t0; }
  function lastw(id) { var w = LINE[id].words; return w[w.length - 1].t1; }

  /* ---------- the SFX gate: hits sit in pauses (vo/vad.js) ---------- */
  var EDGES = [], VOICED = [];
  if (window.VAD) window.VAD.forEach(function (v) { VOICED.push({ t0: v[0], t1: v[1] }); EDGES.push(v[0], v[1]); });
  else VO.lines.forEach(function (l) { l.words.forEach(function (w) { VOICED.push({ t0: w.t0, t1: w.t1 }); EDGES.push(w.t0, w.t1); }); });
  function free(m) {
    var B = [], M = [], F = [], p = 0;
    EDGES.forEach(function (e) { B.push([e - m, e + m]); });
    VOICED.forEach(function (v) { B.push([v.t0 - .03, v.t1 + .03]); });
    B.sort(function (x, y) { return x[0] - y[0]; });
    B.forEach(function (b) { var L = M[M.length - 1]; if (L && b[0] <= L[1]) L[1] = Math.max(L[1], b[1]); else M.push(b.slice()); });
    M.forEach(function (b) { if (b[0] > p) F.push([p, b[0]]); p = Math.max(p, b[1]); });
    F.push([p, DUR + 9]); return F;
  }
  var BODY = { flap: .2, tick: .05, thud: .2, whoosh: .35, stamp: .15, ding: .3, tickrun: .06, flaprun: .4 };
  function nearGap(t, type, m) {
    var bd = BODY[type] || .12, best = null;
    free(m || .12).forEach(function (f) { var lo = f[0], hi = f[1] - bd; if (hi < lo) return; var c = clamp(t, lo, hi); if (best === null || Math.abs(c - t) < Math.abs(best - t)) best = c; });
    return best;
  }
  var GT = {}, EV = [];
  function G(id, t, type, tol, gain, m) {
    var n = nearGap(t, type, m);
    if (n !== null && Math.abs(n - t) <= (tol == null ? .3 : tol)) { GT[id] = n; EV.push({ t: n, type: type, g: gain == null ? 1 : gain, id: id }); }
    else GT[id] = t;
    return GT[id];
  }

  /* ---------- canvas + safe-area check ---------- */
  var cv, ctx, tmp, tctx, acc, actx, LIVE = { grain: true, text: true }, LIVE2 = { bg: true, clip: true };
  function mk(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
  var BOUNDS = null, NOREC = false, CURT = 0, SAFE = { x0: 90, x1: 930, y1: 1450 };
  function recBox(g, x0, y0, x1, y1, text) {
    if (!BOUNDS || NOREC || (g !== ctx && g !== tctx) || g.globalAlpha < .05) return;
    var m = g.getTransform(), xs = [], ys = [];
    [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].forEach(function (p) { xs.push(m.a * p[0] + m.c * p[1] + m.e); ys.push(m.b * p[0] + m.d * p[1] + m.f); });
    var a = Math.min.apply(null, xs), b = Math.max.apply(null, xs), c = Math.max.apply(null, ys), d = Math.min.apply(null, ys);
    if (d > BY1 || b < SAFE.x0 || a > SAFE.x1) return;
    if (a < SAFE.x0 - .5 || b > SAFE.x1 + .5 || c > SAFE.y1 + .5) BOUNDS.push({ t: CURT, text: text, x0: Math.round(a), x1: Math.round(b), y1: Math.round(c) });
  }
  function watch(g) {
    var orig = g.fillText;
    g.fillText = function (str, x, y) {
      if (BOUNDS) { var mm = this.measureText(str); recBox(this, x - mm.actualBoundingBoxLeft, y - mm.actualBoundingBoxAscent, x + mm.actualBoundingBoxRight, y + mm.actualBoundingBoxDescent, str); }
      return orig.apply(this, arguments);
    };
  }

  /* ---------- type ---------- */
  function cond(g, st) { g.__st = st || 'extra-condensed'; try { g.fontStretch = g.__st; } catch (e) {} }
  function unst(g) { g.__st = null; try { g.fontStretch = 'normal'; } catch (e) {} }
  function font(g, px, wt, fam) { g.font = (wt || 900) + ' ' + px + 'px ' + (fam || DISP); if (g.__st) try { g.fontStretch = g.__st; } catch (e) {} }
  function ls(g, px) { try { g.letterSpacing = px + 'px'; } catch (e) {} }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); }
  function T2(g, s, x, y, px, o) {
    o = o || {}; px = Math.max(36, px);
    g.save(); cond(g, o.st || 'condensed'); font(g, px, o.wt || 900); ls(g, o.ls == null ? 1 : o.ls);
    if (o.max) while (g.measureText(s).width > o.max && px > 36) { px -= 2; font(g, px, o.wt || 900); }
    g.textAlign = o.align || 'center'; g.textBaseline = 'middle'; g.fillStyle = o.col || CREAM;
    if (o.a != null) g.globalAlpha *= clamp(o.a, 0, 1);
    g.fillText(s, x, y + px * .04); var w = g.measureText(s).width; g.restore(); unst(g); return w;
  }
  function M2(g, s, x, y, px, o) {
    o = o || {}; g.save(); font(g, Math.max(30, px), o.wt || 700, MONO); ls(g, o.ls == null ? 2 : o.ls);
    g.textAlign = o.align || 'left'; g.textBaseline = 'middle'; g.fillStyle = o.col || CREAM; g.fillText(s, x, y); var w = g.measureText(s).width; g.restore(); return w;
  }
  function tw(s, px, st, wt) { var m = mk(4, 4).getContext('2d'); cond(m, st || 'condensed'); font(m, px, wt || 900); ls(m, 1); var w = m.measureText(s).width; unst(m); return w; }
  function chip(g, s, x, y, px, bg, fg, o) {
    o = o || {}; var w = tw(s, px) + px * .9, h = px * 1.32;
    g.save(); if (o.rot) { g.translate(x, y); g.rotate(o.rot); g.translate(-x, -y); }
    rr(g, x - w / 2 + 4, y - h / 2 + 8, w, h, h * .18); g.fillStyle = 'rgba(0,0,0,.45)'; g.fill();
    rr(g, x - w / 2, y - h / 2, w, h, h * .18); g.fillStyle = bg; g.fill();
    if (o.edge !== false) { g.lineWidth = Math.max(3, px * .06); g.strokeStyle = o.edge || 'rgba(0,0,0,.35)'; g.stroke(); }
    T2(g, s, x, y, px, { col: fg }); g.restore(); return w;
  }
  function disc(g, x, y, r, c) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = c; g.fill(); }

  /* =====================================================================================================
     THE SET: an airport departures board. Charcoal board, split-flap tiles with amber letters, a cream boarding pass,
     a drawn window with white mullions. One hero per beat: the footage card, the board, the pass or the two-frame proof.
     Native move: THE FLAP WIPE. On a cut, rows of board tiles flip down over the frame from the top, then flip away.
     ===================================================================================================== */
  var HOOKC = { x: 40, y: 330, w: 1000, h: 900 }, CARD = { x: 60, y: 560, w: 960, h: 540 }, FULL = { x: 0, y: 520, w: 1080, h: 608 };
  var PROOF = { x: 0, y: 560, w: 1080, h: 620 };
  /* frame B (19:33.4) registered onto frame A (19:31.6) on the terminal + small jet: B pixel = 1.015 * A pixel + (-83, -73) (NCC search, checked by a 50 % blend) */
  var REG = { s: 1.015, dx: -83, dy: -73 };
  var T = {}, U = {}, BG, NOISE, WIPES = [];
  /* the airliner's tail fin and the small dark jet, in the source frame (absolute second, x, y as 0..1), read off full-res frames */
  var TAIL = [[1170.25, .680, .36], [1170.55, .69, .37], [1170.9, .72, .38], [1171.58, .75, .40], [1172.0, .775, .36], [1172.42, .80, .306], [1172.9, .835, .31], [1173.42, .865, .324], [1173.7, .885, .32]];
  var JET = [[1170.25, .30, .454], [1170.55, .297, .454], [1171.58, .245, .463], [1172.42, .23, .43], [1173.42, .203, .398], [1173.7, .20, .395]];
  var LJET = [[1156.05, .65, .43], [1157.2, .65, .37], [1158.6, .66, .37]];

  function buildBG() {
    var c = mk(W, H), g = c.getContext('2d'), r = mulberry(1930);
    var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#151a21'); gr.addColorStop(.7, '#0f1318'); gr.addColorStop(1, '#090b0e'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    /* terminal floor tiles, faint, and a runway centreline far below */
    g.strokeStyle = 'rgba(255,255,255,.035)'; g.lineWidth = 2;
    for (var x = -200; x < W + 200; x += 120) { g.beginPath(); g.moveTo(x, 1460); g.lineTo(x * 1.6 - 300, H); g.stroke(); }
    for (var y = 1480; y < H; y += 70) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    for (var k = 0; k < 8000; k++) { g.fillStyle = r() < .5 ? 'rgba(255,255,255,.02)' : 'rgba(0,0,0,.08)'; g.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2); }
    var lamp = g.createRadialGradient(540, -100, 10, 540, -100, 1150); lamp.addColorStop(0, 'rgba(255,214,120,.12)'); lamp.addColorStop(1, 'rgba(255,214,120,0)'); g.fillStyle = lamp; g.fillRect(0, 0, W, H);
    var vg = g.createRadialGradient(510, 900, 300, 510, 900, 1250); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    return c;
  }
  function srcAt(u, t) { var l = t - u.t0; if (u.freeze != null) l = Math.min(l, u.freeze); return u.from + l * u.speed; }
  function absAt(u, t) { return CLIP.manifest().clips[u.clip].in + srcAt(u, t); }
  function trackS(s, pts) {
    var i = 0; while (i < pts.length - 2 && s > pts[i + 1][0]) i++;
    var a = pts[i], b = pts[Math.min(i + 1, pts.length - 1)], k = b[0] === a[0] ? 0 : clamp((s - a[0]) / (b[0] - a[0]), 0, 1);
    return [lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
  }
  function trackAbs(u, t, pts) { return trackS(absAt(u, t), pts); }
  function mmss(s, dec) { var m = Math.floor(s / 60), ss = s - m * 60; return m + ':' + (dec ? (ss < 10 ? '0' : '') + ss.toFixed(1) : String(Math.floor(ss)).padStart(2, '0')); }

  /* ---------- the footage card: a board frame with rivets ---------- */
  function card(g, box, t, u, o) {
    o = o || {};
    var X = box.x, Y = box.y, w = box.w, h = box.h;
    g.save();
    rr(g, X + 10, Y + 18, w, h, 14); g.fillStyle = 'rgba(0,0,0,.55)'; g.fill();
    rr(g, X - 12, Y - 12, w + 24, h + 24, 16); g.fillStyle = BOARD; g.fill();
    g.lineWidth = 4; g.strokeStyle = o.edge || AMBER; g.stroke();
    g.save(); rr(g, X, Y, w, h, 8); g.clip(); g.fillStyle = '#050505'; g.fillRect(X, Y, w, h);
    var tt = Math.min(t, u.t1 - 1e-3);
    g.filter = 'brightness(' + (o.br || 1.05) + ') contrast(1.05) saturate(1.08)'; CLIP.draw(g, tt, X, Y, w, h, u); g.filter = 'none';
    if (o.after) o.after(g, X, Y, w, h, tt);
    if (!o.noCredit) CLIP.credit(g, u, Math.max(X + 22, 124), Y + h - 22, '700 30px "Geist Mono", monospace');
    g.restore();
    if (o.tc) { var str = mmss(absAt(u, tt), o.tcDec); g.save(); g.translate(Math.min(X + w - 140, 790), Y + 46); var bw = o.tcDec ? 250 : 200; rr(g, -bw / 2, -32, bw, 64, 10); g.fillStyle = INK; g.fill(); g.lineWidth = 3; g.strokeStyle = AMBER; g.stroke(); disc(g, -bw / 2 + 28, 0, 9, CORAL); M2(g, str, 16, 2, 36, { col: AMBER2, align: 'center', ls: 1 }); g.restore(); }
    g.restore();
  }
  function ring(g, x, y, rx, ry, k, col, lw) {
    if (k <= 0) return; g.save(); g.strokeStyle = col || AMBER; g.lineWidth = lw || 9; g.lineCap = 'round';
    var s = 1 + .25 * (1 - eo(k)); g.beginPath(); g.ellipse(x, y, rx * s, ry * s, 0, -Math.PI / 2, -Math.PI / 2 + TAU * eo(k)); g.stroke(); g.restore();
  }
  function sticker(g, s, x, y, px, k, lx, ly, o) {
    if (k <= 0) return; o = o || {}; var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= clamp(k * 3, 0, 1);
    if (lx != null) { g.strokeStyle = o.line || CREAM; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y); g.lineTo(lerp(x, lx, eo(k)), lerp(y, ly, eo(k))); g.stroke(); disc(g, lx, ly, 10 * eo(k), o.line || CREAM); }
    g.translate(x, y); var s2 = lerp(1.3, 1, eo(k)) * (o.knock ? kn(o.t, o.knock, .1) : 1); g.scale(s2, s2); chip(g, s, 0, 0, px, o.bg || CREAM, o.fg || INK, { rot: o.rot == null ? -.03 : o.rot }); g.restore(); NOREC = nr;
  }
  function stamp(g, s, x, y, px, t, a, bg, fg, rot) {
    var k = seg(t, a, a + .2); if (k <= 0) return; var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.translate(x, y); var sc = lerp(1.6, 1, eo(k)) * kn(t, a + .2, .12); g.scale(sc, sc); g.globalAlpha *= clamp(k * 3, 0, 1); chip(g, s, 0, 0, px, bg, fg, { rot: rot == null ? -.03 : rot }); g.restore(); NOREC = nr;
  }
  /* a dotted trail through the tail's past positions (screen space of the frame it was seen in), and the ring now */
  function tailTrail(g, u, t, x, y, w, h, o) {
    o = o || {}; var t0 = Math.max(u.t0, t - (o.len || 1.6)), n = 14, pts = [];
    for (var i = 0; i <= n; i++) { var tt = lerp(t0, t, i / n), p = trackAbs(u, tt, TAIL); pts.push(CLIP.toScreen(u, t, p[0], p[1] + .07, x, y, w, h)); }
    var now = pts[pts.length - 1];
    /* the trail is drawn in the current frame's geometry, from the tail's source positions: it shows where the tail was in the picture */
    g.save(); g.globalAlpha *= (o.a == null ? 1 : o.a);
    for (var j = 0; j < pts.length - 1; j++) { var a = j / (pts.length - 1); disc(g, pts[j][0], pts[j][1], 4 + 5 * a, 'rgba(255,201,60,' + (.25 + .6 * a) + ')'); }
    var q = trackAbs(u, t, TAIL), Q = CLIP.toScreen(u, t, q[0], q[1], x, y, w, h);
    ring(g, Q[0], Q[1], o.rx || 120, o.ry || 110, o.k == null ? 1 : o.k, AMBER, o.lw || 9);
    g.restore(); return Q;
  }

  /* ---------- split-flap tiles: each letter flips through a few seeded letters to its target ---------- */
  var FLAPCH = 'ABCDEFGHIJKLMNOPRSTUVWXYZ0123456789';
  function flapTile(g, x, y, w, h, ch, o) {
    o = o || {};
    rr(g, x + 3, y + 6, w, h, 8); g.fillStyle = 'rgba(0,0,0,.5)'; g.fill();
    rr(g, x, y, w, h, 8); g.fillStyle = o.bg || TILE; g.fill();
    var hl = g.createLinearGradient(0, y, 0, y + h); hl.addColorStop(0, 'rgba(255,255,255,.07)'); hl.addColorStop(.5, 'rgba(255,255,255,0)'); hl.addColorStop(.5, 'rgba(0,0,0,.18)'); hl.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = hl; rr(g, x, y, w, h, 8); g.fill();
    if (ch && ch !== ' ') {
      g.save(); var px = h * .74; cond(g, 'condensed'); font(g, px, 900); ls(g, 0); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = o.col || AMBER;
      if (o.squash) { g.translate(x + w / 2, y + h / 2); g.scale(1, o.squash); g.fillText(ch, 0, px * .04); } else g.fillText(ch, x + w / 2, y + h / 2 + px * .04);
      g.restore(); unst(g);
    }
    g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(x, y + h / 2 - 2, w, 4);
  }
  /* str flips in starting at tf (stagger per letter); before tf shows prev (or blank) */
  function flapRow(g, str, cx, y, cw, chh, t, tf, o) {
    o = o || {}; var n = str.length, gap = cw * .12, W0 = n * cw + (n - 1) * gap, x0 = cx - W0 / 2, prev = o.prev || '', r;
    var allSet = t >= tf + (n - 1) * .035 + .16, nr = NOREC; NOREC = nr || !allSet;
    for (var i = 0; i < n; i++) {
      var a = tf + i * .035, ch, sq = 1;
      if (t < a) ch = prev.charAt(i) || ' ';
      else if (t < a + .16) { r = mulberry(i * 31 + Math.floor(t * 30) * 7 + (o.seed || 0)); ch = str.charAt(i) === ' ' ? ' ' : FLAPCH.charAt(Math.floor(r() * FLAPCH.length)); sq = .6 + .4 * Math.abs(Math.cos(t * 60)); }
      else ch = str.charAt(i);
      flapTile(g, x0 + i * (cw + gap), y - chh / 2, cw, chh, ch, { col: o.col, bg: o.bg, squash: sq < 1 ? sq : 0 });
    }
    NOREC = nr; return W0;
  }

  /* ---------- the flap wipe (native move): rows of blank tiles flip down over the frame, then flip away ---------- */
  function flapWipe(g, t) {
    for (var i = 0; i < WIPES.length; i++) {
      var c = WIPES[i].t;
      if (t < c - .26 || t >= c + .3) continue;
      var rows = 12, rh = H / rows, cols = 7, cw = W / cols;
      g.save();
      for (var r = 0; r < rows; r++) {
        var d = r * .012, k = t < c ? eio(seg(t, c - .26 + d, c - .08 + d)) : 1 - eio(seg(t, c + .06 + d, c + .2 + d));
        if (k <= 0) continue;
        var hh = rh * k;
        for (var q = 0; q < cols; q++) {
          var x = q * cw, y = r * rh;
          g.fillStyle = BOARD; g.fillRect(x, y, cw, hh + 1);
          g.fillStyle = TILE; rr(g, x + 6, y + 6, cw - 12, Math.max(0, hh - 12), 8); g.fill();
          g.fillStyle = 'rgba(0,0,0,.5)'; if (hh > rh / 2) g.fillRect(x + 6, y + rh / 2 - 2, cw - 12, 4);
          if (k > .9 && (r * 7 + q) % 5 === 2) { g.fillStyle = 'rgba(255,201,60,.55)'; g.fillRect(x + cw * .35, y + rh * .42, cw * .3, 8); }
        }
      }
      g.restore();
    }
  }
  function wiping(t) { for (var i = 0; i < WIPES.length; i++) if (t > WIPES[i].t - .28 && t < WIPES[i].t + .32) return true; return false; }

  /* ---------- our flat airliner, side view, nose to the right ---------- */
  function drawnPlane(g, x, y, s, o) {
    o = o || {}; g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(10, 70, 300, 14, 0, 0, TAU); g.fill();
    g.fillStyle = o.body || '#eef1f3';
    g.beginPath(); g.moveTo(-300, -10); g.lineTo(220, -24); g.quadraticCurveTo(300, -20, 312, 4); g.quadraticCurveTo(300, 26, 220, 30); g.lineTo(-250, 26); g.quadraticCurveTo(-300, 20, -300, -10); g.closePath(); g.fill();
    g.fillStyle = '#1d2a4a'; g.beginPath(); g.moveTo(-300, -10); g.lineTo(-262, -150); g.lineTo(-205, -150); g.lineTo(-170, -14); g.closePath(); g.fill();
    g.fillStyle = '#c8283a'; g.beginPath(); g.moveTo(-262, -150); g.lineTo(-205, -150); g.lineTo(-222, -96); g.lineTo(-245, -96); g.closePath(); g.fill();
    g.fillStyle = '#c9d1d8'; g.beginPath(); g.moveTo(-40, 8); g.lineTo(60, 8); g.lineTo(-80, 46); g.lineTo(-130, 46); g.closePath(); g.fill();
    g.fillStyle = '#8b96a1'; rr(g, -40, 30, 70, 22, 10); g.fill();
    g.fillStyle = '#2b3440'; for (var i = 0; i < 16; i++) g.fillRect(-200 + i * 24, -8, 10, 9);
    g.fillStyle = '#2b3440'; g.beginPath(); g.moveTo(262, -12); g.lineTo(290, -10); g.lineTo(290, 0); g.lineTo(262, 0); g.closePath(); g.fill();
    var spin = o.spin || 0;
    [[-170, 50], [150, 50]].forEach(function (p) { g.strokeStyle = '#555'; g.lineWidth = 5; g.beginPath(); g.moveTo(p[0], 28); g.lineTo(p[0], p[1]); g.stroke(); disc(g, p[0], p[1] + 10, 14, '#111'); g.strokeStyle = '#777'; g.lineWidth = 3; g.beginPath(); g.moveTo(p[0], p[1] + 10); g.lineTo(p[0] + 10 * Math.cos(spin), p[1] + 10 + 10 * Math.sin(spin)); g.stroke(); });
    g.restore();
  }
  /* a board panel */
  function panel(g, x, y, w, h, o) {
    o = o || {}; rr(g, x + 10, y + 18, w, h, 18); g.fillStyle = 'rgba(0,0,0,.55)'; g.fill();
    rr(g, x, y, w, h, 18); g.fillStyle = BOARD; g.fill(); g.lineWidth = 4; g.strokeStyle = o.edge || 'rgba(255,201,60,.6)'; g.stroke();
    [[x + 18, y + 18], [x + w - 18, y + 18], [x + 18, y + h - 18], [x + w - 18, y + h - 18]].forEach(function (p) { disc(g, p[0], p[1], 6, 'rgba(255,255,255,.18)'); });
  }

  /* ---------- hook: GTA 6 / WATCH THE WINDOW over the window; the status tiles flip to MOVING at 1.45 s ---------- */
  function hookTitle(g, t, k) {
    if (k <= 0) return;
    var nr = NOREC; NOREC = nr || k < .999; var dy = -520 * (1 - k);
    g.save(); g.translate(0, dy);
    chip(g, 'GTA 6', CX, 150, 80, AMBER, INK, { rot: -.04 });
    T2(g, 'WATCH THE WINDOW', CX, 268, 100, { col: CREAM, align: 'center', max: 770 });
    g.restore(); NOREC = nr;
  }
  function hookBeat(g, t, seam) {
    var u = seam ? U.seam : U.hook, k = seam ? eo(seg(t, T.seamIn, T.seamIn + .2)) : 1;
    if (!seam && t >= u.t1) return;
    g.save(); g.globalAlpha *= k;
    card(g, HOOKC, t, u, { br: 1.05, noCredit: seam || t < 1.0, after: function (gg, x, y, w, h, tt) {
      tailTrail(gg, u, tt, x, y, w, h, { rx: 150, ry: 140, len: 1.4, lw: 10 });
    } });
    /* the status row: blank tiles on frame 0, MOVING flips in at 1.45 s */
    var tf = seam ? 1e9 : T.payW;
    flapRow(g, 'MOVING', CX + 60, 1330, 104, 140, t, tf, { seed: 5 });
    var ak = seam ? 0 : seg(t, tf + .25, tf + .45);
    if (ak > 0) { g.save(); g.globalAlpha *= ak; g.translate(CX - 360 + 20 * eo(ak), 1330); g.fillStyle = CORAL; g.beginPath(); g.moveTo(-50, -26); g.lineTo(10, -26); g.lineTo(10, -50); g.lineTo(60, 0); g.lineTo(10, 50); g.lineTo(10, 26); g.lineTo(-50, 26); g.closePath(); g.fill(); g.restore(); }
    g.restore();
  }

  /* moving: our board, MOVING big, our plane rolling along a taxi line */
  function movingBeat(g, t) {
    if (t < T.movCut || t >= T.shownIn) return;
    var k = eo(seg(t, T.movCut, T.movCut + .25)), nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1);
    panel(g, 70, 600, 880, 760);
    M2(g, 'STATUS', CX, 670, 40, { col: CREAM, align: 'center', ls: 6 });
    /* MOVING is already set: no re-roll (jury r1 fix 4), only our plane rolls */
    flapRow(g, 'MOVING', CX, 800, 120, 170, t, -1e9, { seed: 9 });
    /* the taxi line and the plane */
    g.strokeStyle = AMBER; g.lineWidth = 8; g.setLineDash([40, 30]); g.lineDashOffset = -t * 200; g.beginPath(); g.moveTo(120, 1220); g.lineTo(900, 1220); g.stroke(); g.setLineDash([]);
    var px = lerp(-120, 1100, seg(t, T.movCut - .2, T.shownIn + .3));
    g.save(); g.beginPath(); g.rect(76, 900, 868, 450); g.clip(); drawnPlane(g, px, 1130, .78, { spin: t * 14 }); g.restore();
    g.restore(); NOREC = nr;
  }

  /* shown: a boarding pass for Rockstar's video (2.2 s), then 19:30 becomes the hero with our airliner rolling past a drawn window */
  function shownBeat(g, t) {
    if (t < T.shownIn - .02 || t >= T.loungeCut) return;
    var k = eo(seg(t, T.shownIn + .02, T.shownIn + .3)), ex = eio(seg(t, T.passOut - .2, T.passOut + .1)), nr = NOREC;
    var X = 110, Y = 600, Wd = 800, Hd = 620;
    if (ex < 1) {
      NOREC = nr || k < .999 || ex > .001; g.save(); g.globalAlpha *= clamp(k * 2, 0, 1) * (1 - ex);
      g.translate(-ex * 260, -ex * 900);
      g.translate(CX, Y + Hd / 2); g.rotate(-.02 + .015 * Math.sin(TAU * (t - T.shownIn) / 3) - ex * .2); g.scale(lerp(.8, 1, k), lerp(.8, 1, k)); g.translate(-CX, -(Y + Hd / 2));
      g.translate(0, (1 - k) * 300);
      rr(g, X + 10, Y + 18, Wd, Hd, 22); g.fillStyle = 'rgba(0,0,0,.5)'; g.fill();
      rr(g, X, Y, Wd, Hd, 22); g.fillStyle = CREAM; g.fill();
      rr(g, X, Y, Wd, 110, 22); g.fillStyle = AMBER; g.fill(); g.fillRect(X, Y + 60, Wd, 50);
      T2(g, 'BOARDING PASS', X + 40, Y + 58, 64, { col: INK, align: 'left' });
      M2(g, 'OUR DRAWING', X + Wd - 40, Y + 58, 30, { col: INK, align: 'right', ls: 2 });
      g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 4; g.setLineDash([10, 12]); g.beginPath(); g.moveTo(X + Wd - 190, Y + 130); g.lineTo(X + Wd - 190, Y + Hd - 20); g.stroke(); g.setLineDash([]);
      var lx = X + 40;
      var field = function (lbl, val, y, a, px) {
        var fk = seg(t, a - .1, a + .12); if (fk <= 0) return;
        g.save(); g.globalAlpha *= clamp(fk * 2, 0, 1);
        M2(g, lbl, lx, y, 30, { col: 'rgba(12,15,19,.6)', ls: 3 });
        g.translate(lx, y + 56); var s = lerp(1.25, 1, eo(fk)) * kn(t, a + .12, .06); g.scale(s, s); T2(g, val, 0, 0, px || 66, { col: INK, align: 'left', max: 540 }); g.restore();
      };
      field('FROM', 'ROCKSTAR', Y + 160, T.shownIn + .15);
      field('FLIGHT', 'AN EXTENDED LOOK', Y + 300, T.shownIn + .25);
      field('DATE', 'AUG 27, 2026', Y + 440, T.shownIn + .35, 56);
      g.save(); g.translate(X + Wd - 95, Y + 380); g.rotate(-Math.PI / 2); T2(g, 'IN-GAME FOOTAGE · PS5', 0, 0, 40, { col: 'rgba(12,15,19,.6)' }); g.restore();
      var r = mulberry(19); g.fillStyle = INK; for (var b = 0; b < 46; b++) { var bw = 2 + Math.floor(r() * 6); g.fillRect(lx + b * 11, Y + Hd - 64, bw, 40); }
      g.restore();
    }
    /* the 19:30 board: flips in under the pass on the spoken time, then rises to be the hero as the pass leaves */
    var tk = seg(t, T.timeIn - .25, T.timeIn); if (tk > 0) {
      var up = eio(seg(t, T.passOut - .2, T.passOut + .2)), py = lerp(1345, 822, up), sc = lerp(1, 1.3, up);
      NOREC = nr || tk < .999 || (up > .001 && up < .999); g.save(); g.globalAlpha *= clamp(tk * 3, 0, 1);
      /* the window strip with our airliner, under the big 19:30 */
      if (up > 0) {
        g.save(); g.globalAlpha *= up; g.translate(0, (1 - up) * 200);
        panel(g, 70, 600, 880, 790);
        M2(g, 'ROCKSTAR · AN EXTENDED LOOK', CX, 650, 32, { col: CREAM, align: 'center', ls: 2 });
        M2(g, 'AUG 27, 2026', CX, 698, 32, { col: 'rgba(243,234,214,.75)', align: 'center', ls: 2 });
        var wy = 955, wh = 400;
        rr(g, 110, wy, 800, wh, 12); g.fillStyle = '#cfe6ef'; g.fill();
        g.fillStyle = '#9aa7a3'; g.fillRect(110, wy + wh * .66, 800, wh * .34);
        g.save(); rr(g, 110, wy, 800, wh, 12); g.clip(); drawnPlane(g, lerp(-260, 1150, seg(t, T.passOut - .3, T.loungeCut + .1)), wy + wh * .62, .62, { spin: t * 14 }); g.restore();
        g.fillStyle = MULL; [110, 370, 630, 890].forEach(function (x) { g.fillRect(x, wy, 20, wh); }); g.fillRect(110, wy, 800, 16); g.fillRect(110, wy + wh - 16, 800, 16);
        g.restore();
      }
      g.translate(CX, py); g.scale(sc, sc); g.translate(-CX, -py);
      panel(g, 190, py - 75, 640, 150, {}); M2(g, 'AT', 250, py, 40, { col: CREAM });
      g.translate(CX + 40, py); var ps2 = kn(t, T.timeW, .08); g.scale(ps2, ps2); flapRow(g, '19:30', 0, 0, 92, 116, t, T.timeIn, { seed: 3 });
      g.restore();
    }
    NOREC = nr;
  }

  /* lounge: the real lounge, a ring on the jet behind her */
  function loungeBeat(g, t) {
    if (t < T.loungeCut || t >= T.watchIn) return;
    var u = U.lounge;
    if (t >= u.t0 && t < u.t1) card(g, CARD, t, u, { tc: true, after: function (gg, x, y, w, h, tt) {
      var p = trackAbs(u, tt, LJET), q = CLIP.toScreen(u, tt, p[0], p[1], x, y, w, h); ring(gg, q[0], q[1], 150, 95, seg(t, T.loungeCut + .8, T.loungeCut + 1.1), AMBER);
      var gw = CLIP.toScreen(u, tt, .89, .22, x, y, w, h); ring(gg, gw[0], gw[1], 70, 150, seg(t, T.loungeCut + .45, T.loungeCut + .75), CREAM, 7);
    } });
    var tt2 = Math.min(t, u.t1 - 1e-3), p2 = trackAbs(u, tt2, LJET), q2 = CLIP.toScreen(u, tt2, p2[0], p2[1], CARD.x, CARD.y, CARD.w, CARD.h);
    sticker(g, 'SUNNY LOUNGE', 320, 1180, 58, seg(t, T.loungeCut + .15, T.loungeCut + .3), null, null, { bg: CREAM, fg: INK, rot: -.03 });
    sticker(g, 'GLASS WALLS', 720, 1250, 58, seg(t, T.loungeCut + .5, T.loungeCut + .65), null, null, { bg: CREAM, fg: INK, rot: .03 });
    sticker(g, 'JET OUTSIDE', CX, 1360, 72, seg(t, T.loungeCut + .85, T.loungeCut + 1.0), clamp(q2[0], 120, 900), clamp(q2[1] + 60, CARD.y + 40, CARD.y + CARD.h - 30), { bg: AMBER, fg: INK, rot: -.02, line: AMBER, knock: T.jetsW, t: t });
  }

  /* watch: our drawn window; her silhouette on the left; look past her, to the right pane */
  function watchBeat(g, t) {
    if (t < T.watchIn - .02 || t >= T.trackCut) return;
    var k = eo(seg(t, T.watchIn, T.watchIn + .3)), push = 1 + .1 * eio(seg(t, T.watchIn, T.trackCut)), nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1);
    g.translate(CX, 960); g.scale(push, push); g.translate(-CX, -960);
    var X = 80, Y = 560, Wd = 860, Hd = 780;
    var sky = g.createLinearGradient(0, Y, 0, Y + Hd); sky.addColorStop(0, '#bfe0ee'); sky.addColorStop(.62, '#e8f3f6'); sky.addColorStop(.63, '#9aa7a3'); sky.addColorStop(.75, '#7e8c83'); sky.addColorStop(1, '#5d6b61');
    g.fillStyle = sky; g.fillRect(X, Y, Wd, Hd);
    g.fillStyle = 'rgba(160,172,180,.8)'; for (var b = 0; b < 6; b++) g.fillRect(X + 30 + b * 70, Y + Hd * .5 - 20 - (b % 3) * 18, 60, 60 + (b % 3) * 18);
    /* the panes: white mullions */
    g.fillStyle = MULL; g.fillRect(X, Y, Wd, 22); g.fillRect(X, Y + Hd - 22, Wd, 22); g.fillRect(X, Y + Hd * .36, Wd, 16);
    for (var m = 0; m <= 3; m++) g.fillRect(X + m * (Wd - 24) / 3, Y, 24, Hd);
    /* her: a flat silhouette, head and shoulders, on the left */
    g.fillStyle = '#3a2c27'; g.beginPath(); g.ellipse(X + 230, Y + 380, 95, 120, 0, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(X + 40, Y + Hd); g.quadraticCurveTo(X + 60, Y + 560, X + 230, Y + 540); g.quadraticCurveTo(X + 400, Y + 560, X + 420, Y + Hd); g.closePath(); g.fill();
    g.fillStyle = '#cbb9a0'; g.beginPath(); g.ellipse(X + 250, Y + 300, 100, 70, -.2, Math.PI, TAU); g.fill();
    /* the arrow sweeps past her to the right pane, a dashed box waits there */
    var ak = eio(seg(t, T.pastW - .3, T.pastW + .25)), ax0 = X + 360, ax1 = lerp(ax0, X + 640, ak), ay = Y + 330;
    g.strokeStyle = AMBER; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(ax0, ay); g.lineTo(ax1, ay); g.stroke();
    g.fillStyle = AMBER; g.beginPath(); g.moveTo(ax1 + 40, ay); g.lineTo(ax1 - 10, ay - 36); g.lineTo(ax1 - 10, ay + 36); g.closePath(); g.fill();
    var bk = seg(t, T.pastW, T.pastW + .25); if (bk > 0) { g.save(); g.globalAlpha *= bk; g.strokeStyle = AMBER; g.lineWidth = 8; g.setLineDash([26, 16]); g.lineDashOffset = -t * 120; g.strokeRect(X + 600, Y + 300, 240, 200); g.setLineDash([]); g.restore(); }
    g.restore(); NOREC = nr;
  }

  /* track: the real shot full width, ring and trail on the tail, a ruler that follows it */
  function trackBeat(g, t) {
    if (t < T.trackCut || t >= T.proofIn) return;
    var u = U.track, R = FULL, tt = Math.min(t, u.t1 - 1e-3), Q = null;
    if (t < u.t1) card(g, R, t, u, { tc: true, tcDec: true, after: function (gg, x, y, w, h, t2) { Q = tailTrail(gg, u, t2, x, y, w, h, { rx: 110, ry: 100, len: 2.2, k: seg(t, u.t0 + .1, u.t0 + .4) }); } });
    if (!Q) { var q = trackAbs(u, tt, TAIL); Q = CLIP.toScreen(u, tt, q[0], q[1], R.x, R.y, R.w, R.h); }
    sticker(g, 'BIG AIRLINER', 320, 1200, 68, seg(t, T.airW - .1, T.airW + .1), clamp(Q[0] - 40, 120, 900), clamp(Q[1] + 70, R.y + 40, R.y + R.h - 40), { bg: CREAM, fg: INK, rot: -.03 });
    sticker(g, 'LEFT → RIGHT', 700, 1295, 64, seg(t, T.trackCut + .2, T.trackCut + .35), null, null, { bg: CORAL, fg: CREAM, rot: .03, knock: T.leftW, t: t });
    /* our ruler: the window from left to right, a plane marker at the tail's place in the source frame */
    var ka = seg(t, T.trackCut + .1, T.trackCut + .4), nr = NOREC; NOREC = nr || ka < .999;
    var x0 = 180, x1 = 840, y = 1380, q2 = trackAbs(u, tt, TAIL), kx = clamp((q2[0] - .66) / (.9 - .66), 0, 1);
    g.save(); g.globalAlpha *= ka;
    rr(g, x0 - 90, y - 34, x1 - x0 + 180, 68, 34); g.fillStyle = 'rgba(21,24,29,.92)'; g.fill(); g.lineWidth = 3; g.strokeStyle = 'rgba(255,201,60,.5)'; g.stroke();
    g.fillStyle = 'rgba(243,234,214,.25)'; g.fillRect(x0, y - 3, x1 - x0, 6);
    for (var s = 0; s <= 12; s++) g.fillRect(x0 + (x1 - x0) * s / 12 - 1, y - (s % 4 === 0 ? 13 : 7), 2, s % 4 === 0 ? 26 : 14);
    g.fillStyle = AMBER; g.fillRect(x0, y - 3, (x1 - x0) * kx, 6);
    g.save(); g.translate(x0 + (x1 - x0) * kx, y - 6); drawnPlane(g, 0, 0, .14, {}); g.restore();
    M2(g, 'L', x0 - 50, y, 36, { col: CREAM, align: 'center' }); M2(g, 'R', x1 + 50, y, 36, { col: CREAM, align: 'center' });
    g.restore(); NOREC = nr;
  }

  /* proof: ONE full-width frame that toggles between 19:31.6 (A) and 19:33.4 (B) every 0.5 s. B is registered onto A on the
     terminal and the small jet (REG), so they stay locked while the tail jumps right; a coral ghost keeps A's tail where it was. */
  function regA(nx, ny) { return [(nx * 1920 - REG.dx) / REG.s / 1920, (ny * 1080 - REG.dy) / REG.s / 1080]; }   /* a B source point in A's frame */
  function showB(t) { var n = 0; for (var i = 0; i < T.tog.length; i++) if (t >= T.tog[i]) n++; return n % 2 === 1; }
  function proofBeat(g, t) {
    if (t < T.proofIn - .02 || t >= T.scopeIn) return;
    if (t >= U.pa.t1) return;
    var ua = U.pa, ub = U.pb, B = showB(t), R = PROOF, ka = eo(seg(t, ua.t0, ua.t0 + .2));
    var jA = trackAbs(ua, t, JET), pA = trackAbs(ua, t, TAIL), jB = regA.apply(null, trackAbs(ub, t, JET)), pB = regA.apply(null, trackAbs(ub, t, TAIL));
    var J = CLIP.toScreen(ua, t, B ? jB[0] : jA[0], B ? jB[1] : jA[1], R.x, R.y, R.w, R.h), P = CLIP.toScreen(ua, t, B ? pB[0] : pA[0], B ? pB[1] : pA[1], R.x, R.y, R.w, R.h), P0 = CLIP.toScreen(ua, t, pA[0], pA[1], R.x, R.y, R.w, R.h);
    g.save(); g.globalAlpha *= ka;
    card(g, R, t, B ? ub : ua, { tc: true, tcDec: true, noCredit: false, after: function (gg, x, y, w, h, tt) {
      if (B) {
        /* draw frame B in A's geometry: the terminal and the jet land where they were */
        var q0 = CLIP.toScreen(ua, tt, 0, 0, x, y, w, h), q1 = CLIP.toScreen(ua, tt, 1, 1, x, y, w, h), sw = (q1[0] - q0[0]) / 1920, sh = (q1[1] - q0[1]) / 1080;
        gg.fillStyle = '#050505'; gg.fillRect(x, y, w, h);
        gg.filter = 'brightness(1.05) contrast(1.05) saturate(1.08)';
        gg.drawImage(CLIP.frameAt(ub, tt).img, q0[0] - REG.dx / REG.s * sw, q0[1] - REG.dy / REG.s * sh, 1920 / REG.s * sw, 1080 / REG.s * sh);
        gg.filter = 'none';
        /* the coral ghost: frame A's tail, faint, where it was */
        var img = CLIP.frameAt(ua, tt).img, gx = pA[0] * 1920, gy = pA[1] * 1080, gr = 120;
        gg.save(); gg.beginPath(); gg.ellipse(P0[0], P0[1], gr * sw * 1.05, gr * sh * .95, 0, 0, TAU); gg.clip(); gg.globalAlpha *= .55;
        gg.drawImage(img, gx - gr, gy - gr, gr * 2, gr * 2, P0[0] - gr * sw, P0[1] - gr * sh, gr * 2 * sw, gr * 2 * sh); gg.restore();
        gg.save(); gg.strokeStyle = CORAL; gg.lineWidth = 6; gg.setLineDash([18, 12]); gg.beginPath(); gg.ellipse(P0[0], P0[1], 80, 76, 0, 0, TAU); gg.stroke(); gg.setLineDash([]); gg.restore();
      }
      ring(gg, J[0], J[1], 80, 50, seg(t, T.jetW - .15, T.jetW + .2), BLUE, 8);
      ring(gg, P[0], P[1], 85, 80, seg(t, T.tog[0] - .3, T.tog[0]), CORAL, 9);
      /* the gap: an amber bracket from the jet to the tail, on one line under both */
      var gk = seg(t, T.tog[0] - .3, T.tog[0]); if (gk > 0) {
        var ly = Math.min(y + h - 60, Math.max(J[1], P[1]) + 110), xe = lerp(J[0], P[0], eo(gk));
        gg.save(); gg.strokeStyle = AMBER; gg.lineWidth = 9; gg.lineCap = 'round'; gg.beginPath(); gg.moveTo(J[0], ly); gg.lineTo(xe, ly); gg.stroke();
        gg.beginPath(); gg.moveTo(J[0], ly - 24); gg.lineTo(J[0], ly + 24); gg.moveTo(xe, ly - 24); gg.lineTo(xe, ly + 24); gg.stroke();
        if (B) { gg.strokeStyle = 'rgba(255,91,69,.8)'; gg.lineWidth = 5; gg.beginPath(); gg.moveTo(P0[0], ly - 20); gg.lineTo(P0[0], ly + 20); gg.stroke(); }
        gg.restore();
      }
    } });
    g.restore();
    sticker(g, 'SMALL JET', 250, 1290, 56, seg(t, T.jetW - .1, T.jetW + .1), clamp(J[0], 120, 900), J[1] + 45, { bg: BLUE, fg: INK, rot: -.03, line: BLUE });
    sticker(g, 'STAYS PUT', 250, 1385, 56, seg(t, T.staysW - .1, T.staysW + .1), null, null, { bg: BLUE, fg: INK, rot: .02 });
    stamp(g, 'GAP GROWS', 680, 1330, 76, t, T.gapS, CORAL, CREAM, -.03);
  }

  /* scope: our board over the night plate: CAMERA A BIT, PLANE MOVES */
  function scopeBeat(g, t) {
    if (t < T.scopeIn - .02 || t >= T.endCut) return;
    var k = eo(seg(t, T.scopeIn + .02, T.scopeIn + .3)), nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1); g.translate(0, (1 - k) * 200);
    panel(g, 70, 620, 880, 780);
    M2(g, 'WHAT MOVES', CX, 680, 40, { col: CREAM, align: 'center', ls: 6 });
    /* tiles as big as the hook's MOVING (jury r1 fix 6): 100 x 140 */
    T2(g, 'CAMERA', 150, 770, 60, { col: CREAM, align: 'left' });
    flapRow(g, 'A BIT', CX, 880, 100, 140, t, T.scopeIn + .2, { seed: 11 });
    T2(g, 'PLANE', 150, 1010, 60, { col: CREAM, align: 'left' });
    var hot = t >= T.movesHot, hk = kn(t, T.movesHot, .1);
    g.save(); g.translate(CX, 1120); g.scale(hk, hk); flapRow(g, 'MOVES', 0, 0, 100, 140, t, T.scopeIn + .3, { seed: 13, col: hot ? INK : AMBER, bg: hot ? AMBER : TILE }); g.restore();
    g.strokeStyle = 'rgba(255,201,60,.6)'; g.lineWidth = 6; g.setLineDash([30, 22]); g.lineDashOffset = -t * 160; g.beginPath(); g.moveTo(110, 1345); g.lineTo(910, 1345); g.stroke(); g.setLineDash([]);
    g.save(); g.beginPath(); g.rect(76, 1200, 868, 194); g.clip(); drawnPlane(g, lerp(-150, 1150, seg(t, T.scopeIn, T.endCut + .2)), 1300, .45, { spin: t * 14 }); g.restore();
    g.restore(); NOREC = nr;
  }

  /* end: CAUGHT IT? with YES and NO tiles, both the same; the plane keeps rolling */
  function endBeat(g, t) {
    var k = eo(seg(t, T.endCut, T.endCut + .25)); if (k <= 0 || t >= T.seamIn + .2) return;
    var out = 1 - seg(t, T.seamIn - .05, T.seamIn + .15), nr = NOREC; NOREC = nr || k < .999 || out < .999;
    g.save(); g.globalAlpha *= out; g.translate(0, 900 * (1 - k));
    panel(g, 70, 560, 880, 840);
    flapRow(g, 'CAUGHT IT?', CX, 720, 74, 116, t, T.endCut + .08, { seed: 17 });
    var b1 = 1 + .03 * Math.sin(TAU * (t - T.endIn) / 1.2), b2 = 1 + .03 * Math.sin(TAU * (t - T.endIn) / 1.2 + Math.PI);
    g.save(); g.translate(300, 930); g.scale(b1, b1); flapRow(g, 'YES', 0, 0, 96, 140, t, T.yesW, { seed: 19 }); g.restore();
    g.save(); g.translate(720, 930); g.scale(b2, b2); flapRow(g, 'NO', 0, 0, 96, 140, t, T.yesW + .12, { seed: 23 }); g.restore();
    T2(g, 'OR', CX, 930, 60, { col: CREAM });
    /* the window strip with our plane rolling through, as in the film */
    rr(g, 110, 1100, 800, 250, 12); g.fillStyle = '#cfe6ef'; g.fill();
    g.fillStyle = '#8a978f'; g.fillRect(110, 1270, 800, 80);
    g.save(); rr(g, 110, 1100, 800, 250, 12); g.clip(); drawnPlane(g, lerp(-200, 1200, ((t - T.endCut) / 4.2) % 1), 1250, .5, { spin: t * 10 }); g.restore();
    g.fillStyle = MULL; [110, 370, 630, 890].forEach(function (x) { g.fillRect(x, 1100, 20, 250); }); g.fillRect(110, 1100, 800, 16);
    g.restore(); NOREC = nr;
  }

  function props(g, t) {
    if (t < T.movCut + .02) hookBeat(g, t, false);
    movingBeat(g, t); shownBeat(g, t); loungeBeat(g, t); watchBeat(g, t); trackBeat(g, t); proofBeat(g, t); scopeBeat(g, t); endBeat(g, t);
    if (t >= T.seamIn - .02) hookBeat(g, t, true);
    if (POSTERMODE) { hookTitle(g, t, 1); return; }
    if (t < T.seamIn) hookTitle(g, t, 1 - eio(seg(t, T.titleOut, T.titleOut + .15)));
    else hookTitle(g, t, eio(seg(t, T.seamIn, T.seamIn + .2)));
  }

  /* CAPTIONS: board tape near the top of the safe box, phrase by phrase (hook and end have their own boards) */
  var BREAK = { shown: ['look,'] }, SPLIT = {};
  var CAPS = (function () {
    var outc = [];
    VO.lines.forEach(function (l) {
      if (l.id === 'hook' || l.id === 'end') return;
      var cur = [], ws = l.words;
      ws.forEach(function (w, i) { cur.push(w); if ((/[.?!]["”]?$/.test(w.w) || (SPLIT[l.id] || []).indexOf(w.w.toLowerCase()) >= 0) && i < ws.length - 1) { cur.id = l.id; outc.push(cur); cur = []; } });
      if (cur.length) { cur.id = l.id; outc.push(cur); }
    });
    outc = outc.map(function (ws) { var o = []; ws.forEach(function (w) { var L = o[o.length - 1]; if (L && /:$/.test(L.w)) o[o.length - 1] = { w: L.w + w.w, t0: L.t0, t1: w.t1 }; else o.push(w); }); o.id = ws.id; return o; });
    return outc.map(function (ws) { return { id: ws.id, t0: ws[0].t0, t1: ws[ws.length - 1].t1, s: ws[0].t0 - .04, words: ws }; });
  })();
  var STRESS = [], CAPY = 380, CUTS = [];
  function stressed(w) { for (var i = 0; i < STRESS.length; i++) if (Math.abs(STRESS[i] - w.t0) < .02) return true; return false; }
  function tq(t) { return (Math.floor(t * 30) + .5) / 30; }
  function captions(g, t) {
    t = tq(t);
    var c0 = null, ci = -1;
    CAPS.forEach(function (c, i) { if (t >= c.s) { c0 = c; ci = i; } });
    if (!c0) return;
    var nx = CAPS[ci + 1], ns = nx ? nx.s : T.endIn;
    var end = Math.min(c0.t1 + .55, ns, T.endIn - .2);
    var s0 = c0.s; for (var bj = 0; bj < CUTS.length; bj++) if (CUTS[bj] > c0.s - .3 && CUTS[bj] < c0.s + .6) s0 = Math.max(s0, CUTS[bj] + .3);
    if (c0.id === 'moving') s0 = Math.max(s0, T.titleOut + .17);
    if (t < s0) return;
    for (var bi = 0; bi < CUTS.length; bi++) if (CUTS[bi] > s0 + .2) { end = Math.min(end, CUTS[bi] - .3); break; }
    if (t >= end) return;
    var k = cd(t, s0, 16), ko = 1 - seg(t, end - .06, end);
    g.save(); g.globalAlpha *= ko; cond(g, 'condensed'); var cpx = 70; font(g, cpx, 900); ls(g, 1); g.textBaseline = 'alphabetic';
    var words = c0.words, up = words.map(function (w) { return w.w.toUpperCase(); }), ws, gap, lines, lw, maxw = 800, br = BREAK[c0.id] || [];
    function meas() { ws = up.map(function (u) { return g.measureText(u).width; }); gap = cpx * .26; }
    function lay() {
      lines = [[]]; var cw = 0;
      words.forEach(function (w, i) {
        var L = lines[lines.length - 1];
        if (L.length && cw + ws[i] > maxw) { lines.push([]); L = lines[lines.length - 1]; cw = 0; }
        L.push(i); cw += ws[i] + gap;
        if (br.indexOf(w.w.toLowerCase()) >= 0 && i < words.length - 1) { lines.push([]); cw = 0; }
      });
      lw = lines.map(function (ln) { var w = 0; ln.forEach(function (i) { w += ws[i] + gap; }); return w; });
    }
    meas(); lay();
    while (Math.max.apply(null, lw) - gap > maxw && cpx > 60) { cpx -= 4; font(g, cpx, 900); meas(); lay(); }
    var lh = cpx * 1.3, y0 = CAPY - (lines.length - 1) * lh / 2 + cpx * .36;
    lines.forEach(function (ln, li) {
      var tw0 = lw[li] - gap, x = CX - tw0 / 2, y = y0 + li * lh + (1 - k) * 26;
      var x0 = x - 22, x1 = x + tw0 + 22, yt = y - cpx * .86, yb = y + cpx * .24;
      g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 10; g.shadowOffsetX = 3; g.shadowOffsetY = 6; g.fillStyle = BOARD; rr(g, x0, yt, x1 - x0, yb - yt, 8); g.fill(); g.restore();
      g.fillStyle = AMBER; g.fillRect(x0, yb - 5, x1 - x0, 5);
      ln.forEach(function (i) {
        var w = words[i], nw = words[i + 1], cur = stressed(w) && t >= w.t0 - .03 && t < Math.min(w.t1 + .05, nw ? nw.t0 - .03 : 1e9) + .25;
        if (cur) { g.save(); g.fillStyle = AMBER; g.fillRect(x - 6, y - cpx * .78, ws[i] + 12, cpx * .98); g.restore(); }
        g.fillStyle = cur ? INK : CREAM; g.fillText(up[i], x, y); x += ws[i] + gap;
      });
    });
    g.restore(); unst(g); ls(g, 0);
  }

  /* =====================================================================================================
     FRAME
     ===================================================================================================== */
  var POSTERMODE = false, STAGEC = '#0b0d10';
  function stage(g) { g.fillStyle = STAGEC; g.fillRect(0, 0, W, H); }
  function railClip(g) { g.beginPath(); if (LIVE2.clip) g.rect(-40, 0, W + 80, BY1 + 20); else g.rect(-500, -500, 2080, BY1 + 520); g.clip(); }
  function plateLayer(g, t) {
    var u = CLIP.activePlate(t);
    if (!u) return;
    var k = seg(t, u.t0, u.t0 + .2) * (1 - seg(t, u.t1 - .2, u.t1));
    g.save(); g.globalAlpha = k; CLIP.plate(g, t, 0, 0, W, H, { dim: u.clip === 'pend' && t < T.endCut ? .68 : .6, blur: u.clip === 'pend' && t < T.endCut ? 8 : 4 }); g.restore();
  }
  function push(t) { if (t < 1.4) return 1 + .035 * (1 - eio(seg(t, .2, 1.4))); if (t >= T.seamIn) return 1 + .035 * eio(seg(t, T.seamIn + .1, DUR)); return 1 + .012 * Math.sin(TAU * t / 3.1); }
  var PUNCH = [];
  function punch(t) { for (var i = 0; i < PUNCH.length; i++) if (t >= PUNCH[i] && t < PUNCH[i] + .3) return 1 + .06 * (1 - eo(seg(t, PUNCH[i], PUNCH[i] + .3))); return 1; }
  function frame(g, t) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    stage(g);
    if (LIVE2.bg) { g.drawImage(BG, 0, 0); plateLayer(g, t); }
    var dw = seg(t, 0, .6) * (1 - seg(t, DUR - .6, DUR - .05));
    var ddx = 3 * osc(t, 13, .3) * dw, ddy = 3 * osc(t, 11, 2.1) * dw, ps = push(t) * punch(t);
    g.save(); railClip(g); g.translate(510 + ddx, 900 + ddy); g.scale(ps, ps); g.translate(-510, -900);
    props(g, t); g.restore();
    if (!POSTERMODE && LIVE.text) { captions(g, t); }
    if (LIVE2.bg) flapWipe(g, t);
    if (LIVE.grain && NOISE && LIVE2.bg) { g.globalAlpha = .05; g.globalCompositeOperation = 'overlay'; var o = Math.floor(t * 24) * 37 % 256; g.fillStyle = g.createPattern(NOISE, 'repeat'); g.translate(-o, -o); g.fillRect(o, o, W, H); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  }
  function TEXTS(t) {
    var o = [];
    function Tx(id, text, a, b) { if (t >= a && t < b) o.push({ id: id, text: text, x0: 0, y0: 0, x1: 0, y1: 0 }); }
    Tx('title', 'GTA 6 WATCH THE WINDOW', 0, T.titleOut + .15); Tx('title', 'GTA 6 WATCH THE WINDOW', T.seamIn + .1, DUR + 1);
    Tx('moving', 'MOVING', T.payW + .34, T.shownIn - .05);
    Tx('rock', 'ROCKSTAR', T.shownIn + .27, T.loungeCut); Tx('el', 'AN EXTENDED LOOK', T.shownIn + .37, T.loungeCut); Tx('date', 'AUG 27, 2026', T.shownIn + .47, T.loungeCut);
    Tx('time', 'AT 19:30', T.timeIn + .2, T.loungeCut);
    Tx('sunny', 'SUNNY LOUNGE', T.loungeCut + .3, T.watchIn); Tx('glass', 'GLASS WALLS', T.loungeCut + .65, T.watchIn); Tx('jet', 'JET OUTSIDE', T.loungeCut + 1.0, T.watchIn);
    Tx('air', 'BIG AIRLINER', T.airW + .1, T.proofIn - .1); Tx('lr', 'LEFT → RIGHT', T.trackCut + .35, T.proofIn - .1);
    Tx('small', 'SMALL JET', T.jetW + .1, T.scopeIn - .05); Tx('stays', 'STAYS PUT', T.staysW + .1, T.scopeIn - .05); Tx('gap', 'GAP GROWS', T.gapS + .15, T.scopeIn - .05);
    Tx('cam', 'CAMERA A BIT', T.scopeIn + .5, T.endCut); Tx('plane', 'PLANE MOVES', T.scopeIn + .5, T.endCut);
    Tx('caught', 'CAUGHT IT?', T.endCut + .3, T.seamIn - .05); Tx('yesno', 'YES OR NO', T.yesW + .2, T.seamIn - .05);
    return o;
  }

  /* ---------- times, clips and sound events, all from the voice ---------- */
  function initTimes() {
    T.payW = 1.45;
    T.movIn = start('moving') - .1; T.movCut = 2.1; T.titleOut = 2.45;
    T.shownIn = start('shown') - .2; T.rockW = at('shown', 'rockstar'); T.extW = at('shown', 'extended'); T.timeW = at('shown', '19'); T.timeIn = T.shownIn + .95; T.passOut = T.shownIn + 2.1;
    T.loungeCut = start('lounge') - .1; T.sunnyW = at('lounge', 'sunny'); T.glassW = at('lounge', 'glass'); T.jetsW = at('lounge', 'jets');
    T.watchIn = start('watch') - .1; T.pastW = at('watch', 'past');
    T.trackCut = start('track') + .12;   /* r1: 0.3 s later, keeps Rockstar footage under the cap (jury fix 8) */ T.airW = at('track', 'airliner'); T.leftW = at('track', 'left');
    T.proofIn = start('proof') - .15; T.jetW = at('proof', 'jet'); T.staysW = at('proof', 'stays'); T.air2W = at('proof', 'gap') - .1; T.doesntW = at('proof', 'gap') - .1;
    T.scopeIn = start('scope') - .02; T.cameraW = at('scope', 'camera'); T.movesW = at('scope', 'moves');
    T.endIn = start('end') - .1; T.endCut = start('end') - .15; T.yesW = T.endCut + .2;
    T.seamIn = DUR - .3;
    CLIP.reset();
    U.hook = CLIP.use('plane', 0, T.movCut, { from: 40 / 30, speed: 1, zoom: [2.9, 2.9], focus: [.805, .40], note: 'hook: An Extended Look 19:31.6-19:33.7 at real speed, pushed in 2.9x on the lounge window (tail clear of the mullion on frame 0): the airliner\'s tail rolls left to right; ring + trail on the tail, WATCH THE WINDOW, MOVING tiles at 1.45 s' });
    U.lounge = CLIP.use('lounge', T.loungeCut, T.watchIn - .22, { from: 0, speed: Math.min(1, 2.5 / (T.watchIn - .22 - T.loungeCut)), zoom: [1.0, 1.06], focus: [.55, .45], note: 'An Extended Look 19:16.1-19:18.6: the sunny lounge, a jet right outside the glass; SUNNY LOUNGE, GLASS WALLS, ring on the jet' });
    var tl = T.proofIn - .45 - T.trackCut;
    U.track = CLIP.use('plane', T.trackCut, T.trackCut + tl, { from: Math.max(.05, 3.42 - tl), speed: 1, zoom: [1.25, 1.32], focus: [.72, .36], note: 'An Extended Look 19:30.8-19:33.7 at real speed, full width: the airliner rolls left to right, nose first; ring + trail on the tail, BIG AIRLINER, LEFT TO RIGHT, our L-R ruler' });
    U.pa = CLIP.use('plane', T.proofIn + .1, T.scopeIn - .12, { from: 40.5 / 30, freeze: 0, zoom: [1.08, 1.08], focus: [.573, .537], note: 'proof, frame A: An Extended Look 19:31.6 held, A/B toggle with frame B every 0.5 s; blue ring on the small jet, coral ring on the tail, the gap between them' });
    U.pb = CLIP.use('plane', T.proofIn + .1, T.scopeIn - .12, { from: 95.5 / 30, freeze: 0, zoom: [1.08, 1.08], focus: [.573, .537], note: 'proof, frame B: An Extended Look 19:33.4 held, registered on the terminal: the small jet STAYS PUT, the tail jumps right of its coral ghost, the gap GROWS' });
    U.seam = CLIP.use('plane', T.seamIn, DUR + .02, { from: 40 / 30 - (DUR + .02 - T.seamIn), speed: 1, zoom: [2.9, 2.9], focus: [.805, .40], note: 'loop seam: the frame-0 layout returns' });
    function plate(name, t0, t1, o) { o = o || {}; return CLIP.use(name, t0, t1, { plate: true, from: o.from || 0, speed: o.speed || 1, zoom: o.zoom || [1.1, 1.0], focus: o.focus || [.5, .5], note: 'background plate' }); }
    plate('pshow', T.shownIn - .1, Math.min(T.loungeCut, T.shownIn - .1 + 3.45), { focus: [.5, .45] });
    /* the scope board sits on a dimmed, blurred piece of the lounge (jury r1 fix 6: the night plate read as dark noise) */
    plate('pend', T.scopeIn - .1, T.endCut, { focus: [.5, .5] });
    plate('pend', T.endCut, T.endCut + 1.05, { from: 2.95, focus: [.5, .5] });
    /* the flap wipe on the bigger turns; plain cuts get a punch-in */
    WIPES = [{ t: T.shownIn }, { t: T.watchIn }, { t: T.proofIn }, { t: T.scopeIn }, { t: T.endCut }];
    WIPES.forEach(function (c, i) { G('wf' + i, c.t - .2, 'flap', .3, 1); });
    PUNCH = [T.movCut, T.loungeCut, T.trackCut];
    PUNCH.forEach(function (c, i) { G('pc' + i, c, 'thud', .2, .8); });
    G('mov', T.movCut, 'tick', .2, 1);
    G('roll', T.movCut + .4, 'whoosh', .9, .8);
    G('time', T.timeW + .5, 'tick', .5, 1);
    G('jets', T.jetsW + .4, 'tick', .5, 1);
    G('past', T.pastW + .25, 'whoosh', .4, .9);
    G('left', T.leftW - .2, 'tick', .3, 1);
    G('stays', lastw('proof') - 1.25, 'tick', .4, 1);
    /* payoff sounds (jury r1 fix 2). GAP GROWS: a stamp in the 16.13-16.41 voice gap (VAD). PLANE · MOVES: a tick run in the
       20.13-20.26 gap between "camera." and "The plane". The MOVING flip has no voice gap near it (the hook is one breath), so
       its flap run sits UNDER "watch this window" on purpose, quiet and ducked, measured >= 3 dB under the words. */
    T.gapS = G('gap', 16.25, 'stamp', .3, 1.2, .04);
    T.tog = [T.gapS - 1.0, T.gapS - .5, T.gapS, T.gapS + .5, T.gapS + 1.0];
    T.movesHot = G('moves', 20.17, 'tickrun', .3, 1, .02);
    EV.push({ t: T.payW, type: 'flaprun', g: window.MOVFLAP_G || .5, id: 'movflap', under: true });
    G('yes', lastw('end') + .15, 'flap', .3, .8); G('no', lastw('end') + .45, 'tick', .3, .8);
    G('roll2', lastw('end') + 1.0, 'whoosh', .5, .6);
    G('seam', T.seamIn - .1, 'flap', .25, .7);
    CUTS = WIPES.map(function (w) { return w.t; });
    STRESS = [at('moving', 'moving'), at('lounge', 'jets'), at('watch', 'past'), at('track', 'airliner'), at('track', 'left'), at('proof', 'stays'), at('proof', 'grows'), at('scope', 'really')];
    EV.sort(function (a, b) { return a.t - b.t; });
  }

  function render(t, samples, shutter, fps) {
    t = clamp(t, 0, DUR); samples = samples || 1;
    if (wiping(t)) samples = 1;
    if (samples === 1) { POSTERMODE = t === window.FILM.POSTER; frame(ctx, t); POSTERMODE = false; return; }
    var span = (shutter || .5) / (fps || 30);
    for (var k = 0; k < samples; k++) { frame(tctx, clamp(t - span / 2 + span * (k + .5) / samples, 0, DUR)); actx.globalAlpha = k === 0 ? 1 : 1 / (k + 1); actx.drawImage(tmp, 0, 0); }
    ctx.globalAlpha = 1; ctx.drawImage(acc, 0, 0);
  }

  function SCORE(ac) {
    var sr = ac.sampleRate, rnd = mulberry(7);
    var master = ac.createGain(); master.gain.value = .8;
    var hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 38;
    var comp = ac.createDynamicsCompressor(); comp.threshold.value = -8; comp.ratio.value = 2; comp.attack.value = .004; comp.release.value = .15;
    master.connect(hp); hp.connect(comp); comp.connect(ac.destination);
    var nb = ac.createBuffer(1, sr * 3, sr), nd = nb.getChannelData(0); for (var i = 0; i < nd.length; i++) nd[i] = rnd() * 2 - 1;
    function bus(g, pan) { var o = ac.createGain(); o.gain.value = g; var p = ac.createStereoPanner(); p.pan.value = pan || 0; o.connect(p); p.connect(master); return o; }
    function env(pm, pts) { pm.value = pts[0][1]; pm.setValueAtTime(pts[0][1], 0); pm.setValueAtTime(pts[0][1], Math.max(0, pts[0][0])); for (var k = 1; k < pts.length; k++) pm.linearRampToValueAtTime(pts[k][1], Math.max(0, pts[k][0])); }
    function noise(t0, dur) { var s = ac.createBufferSource(); s.buffer = nb; s.loop = true; s.start(Math.max(0, t0), rnd() * 2, dur); return s; }
    function osc2(type, f, t0, t1, pts, pan) { var o = ac.createOscillator(), og = ac.createGain(); og.gain.value = 0; o.type = type; o.frequency.setValueAtTime(f, Math.max(0, t0)); o.connect(og); og.connect(bus(1, pan)); env(og.gain, pts); o.start(Math.max(0, t0)); o.stop(Math.max(0, t1)); return o; }
    function nband(t0, t1, f0, f1, g0, g1, q, pan, type) { var o = bus(0, pan), bp = ac.createBiquadFilter(); bp.type = type || 'bandpass'; bp.Q.value = q || .7; var n = noise(t0, t1 - t0 + .1); n.connect(bp); bp.connect(o); env(bp.frequency, [[t0, f0], [t1, f1]]); env(o.gain, [[t0, 0], [t0 + Math.min(.004, (t1 - t0) * .4), g0], [t1 - .02, g1], [t1, 0]]); }
    function tick(t, g, f) { var n = noise(t, .03), bp = ac.createBiquadFilter(); bp.type = 'highpass'; bp.frequency.value = f || 3200; var o = bus(0, (rnd() - .5) * .3); n.connect(bp); bp.connect(o); env(o.gain, [[t, 0], [t + .003, .16 * (g || 1)], [t + .024, 0]]); }
    /* split-flap clatter: a fast run of plastic clicks */
    function flap(t, g) { for (var k = 0; k < 9; k++) { var tk = t + k * .021 + rnd() * .006; tick(tk, (.7 + .3 * rnd()) * g, 1800 + rnd() * 1400); osc2('triangle', 1400 + rnd() * 500, tk, tk + .02, [[tk, 0], [tk + .002, .03 * g], [tk + .018, 0]]); } }
    function thud(t, g) { var o = osc2('sine', 140, t, t + .22, [[t, 0], [t + .004, .4 * g], [t + .18, 0]]); o.frequency.exponentialRampToValueAtTime(55, t + .16); nband(t, t + .06, 1200, 600, .12 * g, .01 * g, .8); }
    /* a distant jet rolling by: filtered noise swelling and passing, low rumble */
    function whoosh(t, g) { nband(t, t + .35, 400, 1600, .02 * g, .1 * g, 1.2); nband(t, t + .35, 120, 220, .08 * g, .02 * g, .9, 0, 'lowpass'); }
    /* the MOVING flip: six tiles, a few clicks each, staggered like flapRow (.035 s per tile, .16 s per flip) */
    function flaprun(t, g) { for (var i = 0; i < 6; i++) for (var k = 0; k < 4; k++) { var tk = t + i * .035 + k * .04 + rnd() * .006; tick(tk, (.6 + .4 * rnd()) * g, 1800 + rnd() * 1400); } }
    function tickrun(t, g) { for (var k = 0; k < 4; k++) tick(t + k * .016, g * (1 - k * .12), 2600 + k * 300); }
    function stampS(t, g) { thud(t, g * 1.1); nband(t, t + .05, 2500, 1500, .3 * g, .02 * g, 1.1); tick(t, g, 2000); }
    var LEVEL = { flap: 2.5, thud: 3, whoosh: 3, tick: 2, stamp: 3, flaprun: 2.5, tickrun: 2 };
    /* r1 trims (dB), measured on the final mix with a 50 ms RMS meter against the neighbouring words: the flaps sat 25-31 dB
       under the voice and the MOVING run 34 dB under; every hit now lands 6-14 dB under the words (>= 3 dB rule) */
    var TRIM = window.SFX_TRIM || { movflap: 26, moves: 21, wf0: 20, wf1: 20, wf2: 20, wf3: 20, mov: 14, time: 14, yes: 16, no: 14, seam: 16 };
    var TYPE_DB = { flap: -12, thud: -12, whoosh: -6, tick: -10, stamp: -6, flaprun: -12, tickrun: -8 };
    EV.forEach(function (e) {
      var g = (e.g == null ? 1 : e.g) * (LEVEL[e.type] || 1) * Math.pow(10, ((TRIM[e.id] || 0) + (TYPE_DB[e.type] || 0)) / 20);
      ({ flap: flap, thud: thud, whoosh: whoosh, tick: tick, stamp: stampS, flaprun: flaprun, tickrun: tickrun })[e.type](e.t, g);
    });
    /* no music: Isac adds a platform sound; the film ships voice + sound effects */
    var MUSIC = false; if (MUSIC) { /* intentionally empty */ }
    (function () { var o = bus(0), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 600; lp.Q.value = .5; var n = noise(0, DUR); n.connect(lp); lp.connect(o); env(o.gain, [[0, 0], [.05, window.ROOM_GAIN || .03]]); })();
  }

  /* ---------- boot ---------- */
  function init(canvas, opts) {
    cv = canvas; ctx = cv.getContext('2d'); cv.width = W; cv.height = H;
    tmp = mk(W, H); tctx = tmp.getContext('2d'); acc = mk(W, H); actx = acc.getContext('2d');
    watch(ctx); watch(tctx);
    if (opts && opts.grain === false) LIVE.grain = false;
    NOISE = mk(256, 256); var ng = NOISE.getContext('2d'), id = ng.createImageData(256, 256), r = mulberry(3);
    for (var i = 0; i < id.data.length; i += 4) { var v = 120 + r() * 135; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
    ng.putImageData(id, 0, 0);
    var fonts = ['900 84px Archivo', '800 84px Archivo', '700 40px "Geist Mono"'];
    return Promise.all([CLIP.load('clips.json')].concat(fonts.map(function (f) { return document.fonts.load(f, 'Aa0?“…→+&\''); }))).then(function () { return document.fonts.ready; }).then(function () {
      BG = buildBG(); EV.length = 0; initTimes();
      window.FILM.POSTER = 1.9 + 1 / 120;
      window.FILM.SHOTS = [
        { id: 'hook', name: 'GTA 6: watch the window', t0: 0, t1: start('moving') },
        { id: 'moving', name: 'That plane is moving', t0: start('moving'), t1: start('shown') },
        { id: 'shown', name: 'Rockstar, 19:30', t0: start('shown'), t1: start('lounge') },
        { id: 'lounge', name: 'The lounge', t0: start('lounge'), t1: start('watch') },
        { id: 'watch', name: 'Look past her', t0: start('watch'), t1: start('track') },
        { id: 'track', name: 'Left to right', t0: start('track'), t1: start('proof') },
        { id: 'proof', name: 'The gap grows', t0: start('proof'), t1: start('scope') },
        { id: 'scope', name: 'Not just the camera', t0: start('scope'), t1: start('end') },
        { id: 'end', name: 'Caught it?', t0: start('end'), t1: DUR }];
      window.READY = true;
    });
  }
  window.FILM = { bare: function () { ctx.setTransform(1, 0, 0, 1, 0, 0); stage(ctx); }, W: W, H: H, DUR: DUR, POSTER: 0, SLUG: 'gta-airport', SHOTS: [], init: init, render: render, frame: frame, LIVE: LIVE, LIVE2: LIVE2, T: T, GT: GT };
  window.BOUNDS_RUN = function (step) {
    BOUNDS = []; var o = {};
    for (var t = 0; t <= DUR + 1e-6; t += step || 1 / 15) { CURT = t; POSTERMODE = false; frame(ctx, t); }
    BOUNDS.forEach(function (b) { var r = o[b.text] || (o[b.text] = { text: b.text, from: b.t, to: b.t, x0: b.x0, x1: b.x1, y1: b.y1, n: 0 }); r.to = b.t; r.n++; r.x0 = Math.min(r.x0, b.x0); r.x1 = Math.max(r.x1, b.x1); r.y1 = Math.max(r.y1, b.y1); });
    BOUNDS = null; return Object.keys(o).map(function (k) { return o[k]; });
  };
  window.DUR = DUR; window.EV = EV; window.TEXTS = TEXTS; window.SCORE = SCORE; window.READY = false;
  window.render = function (t, s, sh, fps) { render(t, s, sh, fps); };
})();
