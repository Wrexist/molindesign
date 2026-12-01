/* "GTA 6 just put a guy through a wall": Delta, "It has X, shown" Short (slug gta-throughwall). Sources in BRIEF.md.
   Rockstar's An Extended Look (Aug 27 2026, captured in-game on PS5): a hallway fight at 4:37 (277.4 s) ends with one man
   driven into the wall and the wall bursting (278.4 s); at 4:46 (286.2 s) Jason moves up the same hall past the torn hole.
   Footage (An Extended Look, muted, each use under 5 s): fight 276.9-279.4, hole 285.8-288.1; plates 262-266, 270-274,
   288.2-291.2, 291.3-294.3 (the same hallway). Pure function of t. Contract: window.FILM, DUR, render(t), READY, EV, TEXTS(t), SCORE(ctx).
   Engine from gta-calmchaos. */
(function () {
  'use strict';
  var W = 1080, H = 1920, VO = window.VO, DUR = VO.dur, CX = 510;
  var INK = '#10141a', CREAM = '#fbf3e4', RED = '#e0303a', PINK = '#ff4a3d', SUN = '#ffc94a';
  var DISP = 'Archivo', MONO = '"Geist Mono"';
  var BX0 = 90, BX1 = 930, BY1 = 1430, TAU = Math.PI * 2;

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
  var LINE = {}, ORDER = []; VO.lines.forEach(function (l) { LINE[l.id] = l; ORDER.push(l.id); });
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
  var BODY = { slap: .1, tock: .06, pop: .1, whip: .3, ctick: .05, tick2: .1, crash: .35 };
  function nearGap(t, type, m) {
    var bd = BODY[type] || .12, best = null;
    free(m || .12).forEach(function (f) { var lo = f[0], hi = f[1] - bd; if (hi < lo) return; var c = clamp(t, lo, hi); if (best === null || Math.abs(c - t) < Math.abs(best - t)) best = c; });
    return best;
  }
  var GT = {}, EV = [];
  /* a hit: snapped into the nearest pause within tol; the picture keeps its own time (the hit is sound only) */
  function G(id, t, type, tol, gain) {
    var n = nearGap(t, type);
    if (n !== null && Math.abs(n - t) <= (tol == null ? .3 : tol)) { GT[id] = n; EV.push({ t: n, type: type, g: gain == null ? 1 : gain, id: id }); }
    else GT[id] = t;
    return t;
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
  /* condensed display text; returns its width. o: align, col, st, wt, ls, max (shrinks to fit, never under 36 px) */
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
    o = o || {}; var w = tw(s, px) + px * .8, h = px * 1.3;
    g.save(); if (o.rot) { g.translate(x, y); g.rotate(o.rot); g.translate(-x, -y); }
    rr(g, x - w / 2 + 5, y - h / 2 + 7, w, h, 10); g.fillStyle = 'rgba(0,0,0,.35)'; g.fill();
    rr(g, x - w / 2, y - h / 2, w, h, 10); g.fillStyle = bg; g.fill();
    T2(g, s, x, y, px, { col: fg }); g.restore(); return w;
  }


  /* =====================================================================================================
     THE SET: hallway plaster. Cream plaster panels, a red dado stripe (the hallway's own colours), one accent
     (debris yellow). The hero is the WALL itself: a drawn plaster tile in the bottom band that goes INTACT (4:37) →
     BROKEN (4:38) → STILL BROKEN (4:46) on Rockstar's own clock. Native move: the CRACK WIPE, a plaster panel slams
     in and splits along a jagged crack, throwing chips.
     ===================================================================================================== */
  var CARDH = { x: 100, y: 620, w: 820, h: 700 }, CARDT = { x: 100, y: 560, w: 820, h: 640 }, CARDB = { x: 100, y: 540, w: 820, h: 760 }, CARDC = { x: 96, y: 520, w: 828, h: 860 };
  var T = {}, U = {}, BG, NOISE, WIPES = [];
  var DOORC = '#efe8dc', PLAST = '#e9dfcc', DADO = '#9e2a2b', ASH = '#14110f', DUST = '#cfc4b0';

  function buildBG() {
    var c = mk(W, H), g = c.getContext('2d'), r = mulberry(31);
    var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#1d1915'); gr.addColorStop(.6, '#15120f'); gr.addColorStop(1, '#0b0908'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    var a = g.createRadialGradient(540, 120, 10, 540, 120, 760); a.addColorStop(0, 'rgba(255,240,200,.16)'); a.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = a; g.fillRect(0, 0, W, H);
    /* the dado stripe, very faint, like the hallway in the footage */
    g.fillStyle = 'rgba(158,42,43,.10)'; g.fillRect(0, 1180, W, 260);
    for (var k = 0; k < 6000; k++) { g.fillStyle = r() < .5 ? 'rgba(255,255,255,.025)' : 'rgba(0,0,0,.08)'; g.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2); }
    var vg = g.createRadialGradient(510, 900, 300, 510, 900, 1250); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    return c;
  }
  function disc(g, x, y, r, c) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = c; g.fill(); }

  /* ---------- the footage card: a framed picture, our credit chip inside it ---------- */
  function card(g, box, t, u, o) {
    o = o || {};
    var X = box.x, Y = box.y, w = box.w, h = box.h;
    g.save(); if (o.rot) { g.translate(X + w / 2, Y + h / 2); g.rotate(o.rot); g.translate(-X - w / 2, -Y - h / 2); }
    if (o.shake) g.translate(o.shake[0], o.shake[1]);
    rr(g, X + 10, Y + 16, w, h, 22); g.fillStyle = 'rgba(0,0,0,.5)'; g.fill();
    rr(g, X - 8, Y - 8, w + 16, h + 16, 26); g.fillStyle = DOORC; g.fill();
    g.save(); rr(g, X, Y, w, h, 18); g.clip(); g.fillStyle = '#050309'; g.fillRect(X, Y, w, h);
    var tt = Math.min(t, u.t1 - 1e-3);
    g.filter = 'brightness(1.12) contrast(1.06) saturate(1.05)'; CLIP.draw(g, tt, X, Y, w, h, u); g.filter = 'none';
    if (o.after) o.after(g, X, Y, w, h, tt);
    if (!o.noCredit) CLIP.credit(g, u, X + 22, Y + h - 22, '700 30px "Geist Mono", monospace');
    g.restore();
    if (o.flash > 0) { g.save(); rr(g, X, Y, w, h, 18); g.fillStyle = 'rgba(255,248,230,' + o.flash + ')'; g.fill(); g.restore(); }
    g.restore();
  }
  function ring(g, x, y, r, k, col) {
    if (k <= 0) return; g.save(); g.strokeStyle = col || SUN; g.lineWidth = 9; g.lineCap = 'round';
    g.beginPath(); g.arc(x, y, r * (1 + .25 * (1 - eo(k))), -Math.PI / 2, -Math.PI / 2 + TAU * eo(k)); g.stroke(); g.restore();
  }
  function srcAt(u, t) { var l = t - u.t0; if (u.freeze != null) l = Math.min(l, u.freeze); return u.from + l * u.speed; }
  function track(u, t, pts) {
    var s = srcAt(u, t), i = 0; while (i < pts.length - 2 && s > pts[i + 1][0]) i++;
    var a = pts[i], b = pts[Math.min(i + 1, pts.length - 1)], k = b[0] === a[0] ? 0 : clamp((s - a[0]) / (b[0] - a[0]), 0, 1);
    return [lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
  }
  function sticker(g, s, x, y, px, k, lx, ly, o) {
    if (k <= 0) return; o = o || {}; var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= clamp(k * 3, 0, 1);
    if (lx != null) { g.strokeStyle = CREAM; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y); g.lineTo(lerp(x, lx, eo(k)), lerp(y, ly, eo(k))); g.stroke(); disc(g, lx, ly, 9 * eo(k), CREAM); }
    g.translate(x, y); var s2 = lerp(1.3, 1, eo(k)) * (o.knock ? kn(o.t, o.knock, .1) : 1); g.scale(s2, s2); chip(g, s, 0, 0, px, o.bg || CREAM, o.fg || INK, { rot: o.rot == null ? -.03 : o.rot }); g.restore(); NOREC = nr;
  }
  function shakeAt(t, a, amp) { if (t < a || t > a + .5) return [0, 0]; var d = Math.exp(-(t - a) * 9) * (amp || 14); return [d * Math.sin((t - a) * 90), d * Math.cos((t - a) * 77)]; }

  /* source points (seconds into the clip, x, y as 0..1 of the frame) */
  var FIGHT = [[.5, .2, .52], [1.1, .32, .5], [1.3, .44, .48], [1.5, .47, .48], [2.1, .56, .45], [2.5, .61, .44]];
  var HOLE = [[0, .72, .52], [.4, .73, .55], [1.2, .75, .5], [2.0, .87, .55], [2.3, .9, .55]];

  /* ---------- the source timecode chip (top right): Rockstar's own video clock while footage shows ---------- */
  function tcChip(g, t) {
    if (t < T.ownIn || t >= T.seamIn) return; var u = CLIP.active(t); if (!u) return;
    var c = CLIP.manifest().clips[u.clip], s = c.in + srcAt(u, Math.min(t, u.t1 - 1e-3)), m = Math.floor(s / 60), ss = Math.floor(s % 60);
    var str = m + ':' + String(ss).padStart(2, '0'), k = eo(seg(t, u.t0, u.t0 + .2)), nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= k; g.translate(800, 250); g.rotate(.02);
    rr(g, -120 + 6, -40 + 8, 240, 80, 14); g.fillStyle = 'rgba(0,0,0,.45)'; g.fill(); rr(g, -120, -40, 240, 80, 14); g.fillStyle = INK; g.fill();
    disc(g, -84, 0, 10, RED); M2(g, str, 16, 2, 44, { col: CREAM, align: 'center', ls: 2 });
    g.restore(); NOREC = nr;
  }

  /* ---------- the wall tile (the hero, bottom band): INTACT 4:37 → BROKEN 4:38 → STILL BROKEN 4:46 ---------- */
  function wallState(t) { if (t < T.burstW && t >= T.ownIn) return 0; if (t < T.laterIn && t >= T.ownIn) return 1; return 2; }
  var HOLEP = [[-.32, -.5], [-.18, -.62], [-.02, -.48], [.1, -.66], [.22, -.4], [.3, -.1], [.2, .2], [.28, .46], [.06, .62], [-.12, .5], [-.3, .58], [-.24, .2], [-.36, -.1]];
  function wallTile(g, x, y, w, h, broken, k) {
    g.save(); rr(g, x - w / 2, y - h / 2, w, h, 10); g.fillStyle = PLAST; g.fill(); g.clip();
    g.fillStyle = DADO; g.fillRect(x - w / 2, y + h * .18, w, h * .32);
    if (broken > 0) {
      var s = lerp(.2, 1, eo(broken));
      g.beginPath(); HOLEP.forEach(function (p, i) { var px = x + p[0] * w * .9 * s, py = y + p[1] * h * .7 * s; if (i) g.lineTo(px, py); else g.moveTo(px, py); }); g.closePath();
      g.fillStyle = '#1a140e'; g.fill(); g.save(); g.clip();
      /* inside the wall: two wooden studs and torn insulation strands */
      g.fillStyle = '#8a6a44'; g.fillRect(x - w * .2, y - h * .6, w * .07, h * 1.2); g.fillRect(x + w * .12, y - h * .6, w * .07, h * 1.2);
      g.strokeStyle = 'rgba(214,184,90,.8)'; g.lineWidth = Math.max(2, w * .012); var rq = mulberry(5);
      for (var i = 0; i < 14; i++) { var sx = x + (rq() - .5) * w * .5, sy = y + (rq() - .5) * h * .9; g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(sx + (rq() - .5) * w * .2, sy + h * .08, sx + (rq() - .5) * w * .15, sy + h * .16); g.stroke(); }
      g.restore(); g.strokeStyle = '#7c6f5c'; g.lineWidth = 4; g.stroke();
    }
    g.restore();
  }
  function wallBand(g, t) {
    if (t < T.ownIn - .1 || t >= T.endIn) return;
    var st = wallState(t), y = 1590, nr = NOREC; NOREC = true;
    var labs = [['4:37', 'INTACT'], ['4:38', 'BROKEN'], ['4:46', 'STILL THERE']], xs = [230, 510, 790];
    g.save();
    g.strokeStyle = 'rgba(251,243,228,.25)'; g.lineWidth = 6; g.beginPath(); g.moveTo(230, y); g.lineTo(790, y); g.stroke();
    g.strokeStyle = SUN; g.beginPath(); g.moveTo(230, y); g.lineTo(xs[st], y); g.stroke();
    labs.forEach(function (l, i) {
      var on = i <= st, here = i === st, sc = here ? kn(t, i === 1 ? T.burstW : i === 2 ? T.laterIn : T.ownIn, .14) : 1;
      g.save(); g.translate(xs[i], y); g.scale(sc, sc); g.globalAlpha *= on ? 1 : .35;
      wallTile(g, 0, 0, 120, 96, i === 0 ? 0 : (i === 1 ? (st >= 1 ? Math.max(seg(t, T.burstW, T.burstW + .35), st === 2 ? 1 : 0) : 0) : (st === 2 ? 1 : 0)), 1);
      g.restore();
      M2(g, l[0], xs[i], y - 78, 30, { col: on ? CREAM : 'rgba(251,243,228,.4)', align: 'center', ls: 1 });
      if (here) M2(g, l[1], xs[i], y + 80, 30, { col: i === 0 ? CREAM : SUN, align: 'center', ls: 2 });
    });
    g.restore(); NOREC = nr;
  }

  /* ---------- the crack wipe (native move) ---------- */
  var CRACK = (function () { var r = mulberry(11), p = [], y; for (y = -40; y <= H + 40; y += 80) p.push([W / 2 + (r() - .5) * 160, y]); return p; })();
  function crackWipe(g, t) {
    for (var i = 0; i < WIPES.length; i++) {
      var c = WIPES[i];
      if (t >= c - .22 && t < c) { var e = eio(seg(t, c - .22, c)); g.save(); g.translate(W * (1 - e), 0); g.fillStyle = PLAST; g.fillRect(0, 0, W, H); g.fillStyle = DADO; g.fillRect(0, 1180, W, 260); g.restore(); }
      else if (t >= c && t < c + .32) {
        var k = eio(seg(t, c, c + .32)), dx = 1.1 * W * k / 2;
        [-1, 1].forEach(function (s) {
          g.save(); g.translate(s * dx, 18 * k); g.rotate(s * .05 * k);
          g.beginPath(); if (s < 0) { g.moveTo(0, -40); CRACK.forEach(function (p) { g.lineTo(p[0], p[1]); }); g.lineTo(0, H + 40); }
          else { g.moveTo(W, -40); CRACK.forEach(function (p) { g.lineTo(p[0], p[1]); }); g.lineTo(W, H + 40); }
          g.closePath(); g.save(); g.clip(); g.fillStyle = PLAST; g.fillRect(-50, -50, W + 100, H + 100); g.fillStyle = DADO; g.fillRect(-50, 1180, W + 100, 260); g.restore();
          g.strokeStyle = '#7c6f5c'; g.lineWidth = 6; g.beginPath(); CRACK.forEach(function (p, j) { if (j) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.stroke();
          g.restore();
        });
        var r = mulberry(i * 17 + 3); g.fillStyle = DUST;
        for (var q = 0; q < 26; q++) { var cy = r() * H, sx = (r() - .5) * 2, vx = sx * 900, vy = -300 + r() * 600; g.save(); g.globalAlpha = 1 - k; g.translate(W / 2 + vx * k * .6, cy + vy * k * .6 + 500 * k * k); g.rotate(q + k * 6); g.fillRect(-9, -7, 18 + r() * 14, 14); g.restore(); }
      }
    }
  }
  function wiping(t) { for (var i = 0; i < WIPES.length; i++) if (t > WIPES[i] - .24 && t < WIPES[i] + .34) return true; return false; }

  /* ---------- frame 0 / seam: the hook ---------- */
  function hookTitle(g, t, k) {
    if (k <= 0) return;
    var nr = NOREC; NOREC = nr || k < .999; var dy = -620 * (1 - k);
    g.save(); g.translate(0, dy);
    chip(g, 'GTA 6', 205, 250, 64, RED, CREAM, { rot: -.05 });
    var w1 = tw('THROUGH', 128) + 56;
    g.save(); g.translate(CX - 40, 380); g.rotate(-.02); rr(g, -w1 / 2 + 6, -72 + 9, w1, 144, 12); g.fillStyle = 'rgba(0,0,0,.45)'; g.fill(); rr(g, -w1 / 2, -72, w1, 144, 12); g.fillStyle = CREAM; g.fill(); g.restore();
    T2(g, 'THROUGH', CX - 40, 380, 128, { col: INK });
    var w2 = tw('THE WALL', 128) + 56;
    g.save(); g.translate(CX + 90, 530); g.rotate(.02); rr(g, -w2 / 2 + 6, -72 + 9, w2, 144, 12); g.fillStyle = 'rgba(0,0,0,.45)'; g.fill(); rr(g, -w2 / 2, -72, w2, 144, 12); g.fillStyle = SUN; g.fill(); g.restore();
    T2(g, 'THE WALL', CX + 90, 530, 128, { col: INK });
    g.restore(); NOREC = nr;
  }
  function hookBeat(g, t, seam) {
    var u = seam ? U.seam : U.hook;
    card(g, CARDH, t, u, { rot: -.01, noCredit: seam || t < 2.0, shake: shakeAt(t, T.hookBurst, 16), after: function (gg, x, y, w, h, tt) {
      var p = track(u, tt, FIGHT), q = CLIP.toScreen(u, tt, p[0], p[1], x, y, w, h);
      ring(gg, q[0], q[1], 150, seam ? 1 : seg(t, T.hookBurst - .1, T.hookBurst + .35), SUN);
    } });
    if (!seam) sticker(g, 'HE WENT IN.', 660, 1250, 64, seg(t, T.payW, T.payW + .2), null, null, { bg: RED, fg: CREAM, rot: -.04, knock: T.payW + .2, t: t });
  }

  /* ---------- own: Rockstar's video, drawn as a player with its timeline ---------- */
  function playerBeat(g, t) {
    if (t < T.ownIn - .02 || t >= T.fightIn) return;
    var k = eo(seg(t, T.ownIn, T.ownIn + .35)), x = 100, y = 560, w = 820, h = 520, nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.translate(0, 120 * (1 - k)); g.globalAlpha *= clamp(k * 2, 0, 1);
    rr(g, x + 10, y + 16, w, h, 26); g.fillStyle = 'rgba(0,0,0,.5)'; g.fill();
    rr(g, x, y, w, h, 26); g.fillStyle = ASH; g.fill(); g.strokeStyle = 'rgba(251,243,228,.2)'; g.lineWidth = 3; g.stroke();
    /* play triangle */
    g.fillStyle = CREAM; g.beginPath(); g.moveTo(x + 90, y + 90); g.lineTo(x + 90, y + 160); g.lineTo(x + 150, y + 125); g.closePath(); g.fill();
    T2(g, 'AN EXTENDED LOOK', x + 180, y + 110, 64, { align: 'left', col: CREAM, max: 600 });
    M2(g, 'ROCKSTAR GAMES · AUG 27 2026', x + 182, y + 175, 30, { col: 'rgba(251,243,228,.65)', ls: 1 });
    M2(g, 'CAPTURED IN-GAME ON PS5', x + 182, y + 222, 30, { col: 'rgba(251,243,228,.65)', ls: 1 });
    /* timeline: 0:00 → 26:48, the playhead runs to 4:37 */
    var bx0 = x + 70, bx1 = x + w - 70, by = y + 340, target = 277.4 / 1608, kp = eio(seg(t, T.ownIn + .2, T.ownIn + .8)), ph = lerp(0, target, kp), px = lerp(bx0, bx1, ph);
    g.strokeStyle = 'rgba(251,243,228,.25)'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(bx0, by); g.lineTo(bx1, by); g.stroke();
    g.strokeStyle = RED; g.beginPath(); g.moveTo(bx0, by); g.lineTo(px, by); g.stroke(); disc(g, px, by, 20, CREAM);
    M2(g, '0:00', bx0, by + 56, 30, { col: 'rgba(251,243,228,.6)', align: 'center', ls: 1 });
    M2(g, '26:48', bx1, by + 56, 30, { col: 'rgba(251,243,228,.6)', align: 'center', ls: 1 });
    var km = seg(t, T.ownIn + .7, T.ownIn + .9);
    if (km > 0) { g.save(); g.globalAlpha *= clamp(km * 3, 0, 1); var sc = lerp(1.4, 1, eo(km)); g.translate(px, by - 64); g.scale(sc, sc); chip(g, '4:37', 0, 0, 56, SUN, INK, { rot: 0 }); g.restore(); }
    g.restore();
    sticker(g, 'OFFICIAL', CX, 1190, 72, seg(t, T.ownIn + .2, T.ownIn + .38), null, null, { bg: CREAM, fg: INK, rot: -.02, knock: T.ownIn + .38, t: t });
    NOREC = nr;
  }
  function fightBeat(g, t) {
    var u = U.fight; if (t < u.t0 - .02 || t >= u.t1) return;
    card(g, CARDT, t, u, { rot: .008, after: function (gg, x, y, w, h, tt) {
      var p = track(u, tt, FIGHT), q = CLIP.toScreen(u, tt, p[0], p[1], x, y, w, h);
      ring(gg, q[0], q[1], 130, seg(t, T.fightW - .2, T.fightW + .15), SUN);
    } });
    sticker(g, 'TWO MEN FIGHT', CX, 1250, 68, seg(t, T.fightIn, T.fightIn + .18), null, null, { knock: T.fightIn + .18, t: t, rot: -.02 });
  }
  /* shove: a top-down drawing of the hallway, the shove arrow into the wall */
  function planBeat(g, t) {
    if (t < T.shoveIn - .02 || t >= T.shoveClip) return;
    var k = eo(seg(t, T.shoveIn, T.shoveIn + .3)), nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1);
    var x = 150, y = 620, w = 720, h = 620;
    rr(g, x - 20, y - 20, w + 40, h + 40, 24); g.fillStyle = 'rgba(20,17,15,.85)'; g.fill();
    /* walls of the hall, seen from above */
    g.fillStyle = PLAST; g.fillRect(x + 120, y, 40, h); g.fillRect(x + w - 160, y, 40, h);
    g.fillStyle = DADO; g.fillRect(x + w - 160, y + 230, 40, 160);
    M2(g, 'HALLWAY · FROM ABOVE', x + w / 2, y + 40, 30, { col: 'rgba(251,243,228,.6)', align: 'center', ls: 2 });
    var kp = eio(seg(t, T.drivenW - .1, T.drivenW + .5)), ax = lerp(x + 330, x + w - 200, kp), ay = y + 310;
    disc(g, ax, ay, 36, '#3a3f46'); g.strokeStyle = CREAM; g.lineWidth = 5; g.beginPath(); g.arc(ax, ay, 36, 0, TAU); g.stroke(); disc(g, ax - 80, ay + 10, 34, CREAM);
    g.strokeStyle = RED; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + 220, ay); g.lineTo(ax - 50, ay); g.stroke();
    g.fillStyle = RED; g.beginPath(); g.moveTo(ax - 40, ay - 26); g.lineTo(ax - 4, ay); g.lineTo(ax - 40, ay + 26); g.closePath(); g.fill();
    g.restore();
    sticker(g, 'INTO THE WALL', 560, 1330, 60, seg(t, T.shoveIn + .25, T.shoveIn + .43), x + w - 150, y + 310, { bg: CREAM, fg: INK, rot: -.02, knock: T.shoveIn + .43, t: t });
    NOREC = nr;
  }
  function shoveBeat(g, t) {
    var u = U.shove; if (t < u.t0 - .02 || t >= u.t1) return;
    var pk = bump(t, T.burstW - .05, 1.1), fl = t >= T.burstW ? .55 * Math.exp(-(t - T.burstW) * 9) : 0;
    g.save(); g.translate(CX, CARDB.y + CARDB.h / 2); g.scale(1 + .14 * pk, 1 + .14 * pk); g.translate(-CX, -CARDB.y - CARDB.h / 2);
    card(g, CARDB, t, u, { rot: -.008, flash: fl, shake: shakeAt(t, T.burstW, 18), after: function (gg, x, y, w, h, tt) {
      var p = track(u, tt, FIGHT), q = CLIP.toScreen(u, tt, p[0], p[1], x, y, w, h);
      ring(gg, q[0] - 30, q[1], 210, seg(t, T.shoveClip, T.shoveClip + .35), t >= T.burstW ? SUN : CREAM);
    } });
    g.restore();
    sticker(g, 'INTO THE WALL', CX, 500, 60, 1, null, null, { bg: CREAM, fg: INK, rot: -.02 });
    sticker(g, 'THE WALL GIVES', CX, 1290, 72, seg(t, T.burstW, T.burstW + .16), null, null, { bg: SUN, fg: INK, rot: -.03, knock: T.burstW + .16, t: t });
  }
  /* through: the two outcomes, drawn; BOUNCE OFF gets crossed out */
  function bounceBeat(g, t) {
    if (t < T.thrIn - .02 || t >= T.thrClip) return;
    var k = eo(seg(t, T.thrIn, T.thrIn + .3)), nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1);
    function panel(cx, lab, through) {
      var x = cx - 190, y = 640, w = 380, h = 560;
      rr(g, x, y, w, h, 24); g.fillStyle = 'rgba(20,17,15,.88)'; g.fill();
      g.fillStyle = PLAST; g.fillRect(cx + 70, y + 60, 36, 380);
      if (through) { g.fillStyle = '#1a140e'; g.fillRect(cx + 70, y + 190, 36, 120); }
      var kk = eio(seg(t, through ? T.thrIn + .4 : T.thrIn + .2, (through ? T.thrIn + .4 : T.thrIn + .2) + .7)), bx = through ? lerp(cx - 120, cx + 160, kk) : (kk < .5 ? lerp(cx - 120, cx + 40, kk * 2) : lerp(cx + 40, cx - 90, (kk - .5) * 2));
      disc(g, bx, y + 250, 32, through ? SUN : CREAM);
      T2(g, lab, cx, y + 500, 56, { col: CREAM, max: w - 30 });
    }
    panel(300, 'BOUNCE OFF', false); panel(720, 'GO THROUGH', true);
    var kx = seg(t, T.offW - .05, T.offW + .2);
    if (kx > 0) { g.strokeStyle = RED; g.lineWidth = 18; g.lineCap = 'round'; var e = eo(kx); g.beginPath(); g.moveTo(140, 680); g.lineTo(lerp(140, 460, e), lerp(680, 1160, e)); g.stroke(); g.beginPath(); g.moveTo(460, 680); g.lineTo(lerp(460, 140, e), lerp(680, 1160, e)); g.stroke(); }
    g.restore(); NOREC = nr;
  }
  function throughBeat(g, t) {
    var u = U.through; if (t < u.t0 - .02 || t >= u.t1) return;
    card(g, CARDB, t, u, { rot: .008, after: function (gg, x, y, w, h, tt) {
      var p = track(u, tt, FIGHT), q = CLIP.toScreen(u, tt, p[0], p[1], x, y, w, h);
      ring(gg, q[0], q[1], 160, seg(t, T.thrClip + .1, T.thrClip + .45), SUN);
    } });
    sticker(g, 'THROUGH.', CX, 1290, 96, seg(t, T.thrClip, T.thrClip + .15), null, null, { bg: RED, fg: CREAM, rot: -.025, knock: T.thrClip + .15, t: t });
  }
  /* +8 seconds: the jump on Rockstar's clock */
  function jumpBeat(g, t) {
    if (t < T.laterIn - .02 || t >= T.holeIn) return;
    var k = eo(seg(t, T.laterIn, T.laterIn + .3)), nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.translate(CX, 860); var sc = lerp(1.5, 1, k) * kn(t, T.eightW, .1); g.scale(sc, sc); g.globalAlpha *= clamp(k * 2, 0, 1);
    chip(g, '+8 SECONDS', 0, 0, 150, SUN, INK, { rot: -.03 });
    g.restore();
    M2(g, '4:38', 300, 1100, 64, { col: CREAM, align: 'center' }); M2(g, '→', CX, 1100, 64, { col: SUN, align: 'center' });
    M2(g, '4:46', 720, 1100, 64, { col: CREAM, align: 'center' });
    NOREC = nr;
  }
  function holeBeat(g, t) {
    var u = U.hole; if (t < u.t0 - .02 || t >= u.t1) return;
    card(g, CARDC, t, u, { rot: -.006, after: function (gg, x, y, w, h, tt) {
      var p = track(u, tt, HOLE), q = CLIP.toScreen(u, tt, p[0], p[1], x, y, w, h);
      ring(gg, q[0], q[1], 170, seg(t, T.holeW - .25, T.holeW + .15), SUN);
      var j = CLIP.toScreen(u, tt, .48, .62, x, y, w, h);
      if (t >= T.jasonW - .05 && t < T.holeW - .2) sticker(gg, 'JASON', j[0], j[1] - 210, 52, seg(t, T.jasonW - .05, T.jasonW + .12), j[0], j[1] - 120, { bg: CREAM, fg: INK, rot: .02 });
    } });
    if (t < T.holeW) sticker(g, '+8 SECONDS', CX, 500, 60, 1, null, null, { bg: SUN, fg: INK, rot: -.02 });
    sticker(g, 'STILL THERE', CX, 1330, 76, seg(t, T.holeW - .05, T.holeW + .15), null, null, { bg: SUN, fg: INK, rot: -.03, knock: T.holeW + .15, t: t });
  }
  /* the drawn wall: the hole stays (bridges the end of the footage) */
  function stayBeat(g, t) {
    if (t < T.stayIn - .02 || t >= T.endIn) return;
    var k = eo(seg(t, T.stayIn, T.stayIn + .3)); g.save(); g.translate(CX, 900); g.scale(lerp(.85, 1, k), lerp(.85, 1, k)); g.globalAlpha *= clamp(k * 2, 0, 1);
    rr(g, -330 + 10, -300 + 16, 660, 600, 20); g.fillStyle = 'rgba(0,0,0,.5)'; g.fill();
    wallTile(g, 0, 0, 660, 600, 1, 1); g.restore();
    chip(g, 'STILL THERE', CX, 1330, 76, SUN, INK, { rot: -.03 });
  }

  /* ---------- the end: the question, two buttons ---------- */
  function endBeat(g, t) {
    var k = eo(seg(t, T.endIn - .05, T.endIn + .25)); if (k <= 0 || t >= T.seamIn) return;
    var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.translate(0, 1400 * (1 - k));
    var w1 = tw('ONE SHOVE.', 120) + 70; g.save(); g.translate(CX, 560); g.rotate(-.02); rr(g, -w1 / 2, -76, w1, 152, 14); g.fillStyle = CREAM; g.fill(); g.restore(); T2(g, 'ONE SHOVE.', CX, 560, 120, { col: INK });
    var kw = eo(seg(t, T.goneW - .1, T.goneW + .1));
    if (kw > 0) { var nrw = NOREC; NOREC = nrw || kw < .999; g.save(); g.globalAlpha *= kw; var w2 = tw('ONE WALL GONE.', 96) + 60; g.translate(CX, 720); g.rotate(.015); g.scale(lerp(1.3, 1, kw), lerp(1.3, 1, kw)); rr(g, -w2 / 2, -60, w2, 120, 14); g.fillStyle = RED; g.fill(); T2(g, 'ONE WALL GONE.', 0, 0, 96, { col: CREAM }); g.restore(); NOREC = nrw; }
    var kv = eo(seg(t, T.coverW - .12, T.coverW + .1));
    if (kv > 0) {
      var nrv = NOREC; NOREC = nrv || kv < .999; g.save(); g.globalAlpha *= kv; chip(g, 'TAKE COVER BEHIND ONE?', CX, 900, 64, CREAM, INK, { rot: -.015 }); g.restore(); NOREC = nrv;
      function btn(x, w, s1, kk, col) {
        if (kk <= 0) return; g.save(); g.translate(x, 1150); var sc = lerp(.6, 1, kk) * (1 + .035 * Math.sin(TAU * (t - T.coverW) / .9 + (x > CX ? Math.PI : 0))); g.scale(sc, sc); g.globalAlpha *= clamp(kk * 2, 0, 1);
        rr(g, -w / 2 + 8, -110 + 10, w, 220, 30); g.fillStyle = 'rgba(0,0,0,.45)'; g.fill(); rr(g, -w / 2, -110, w, 220, 30); g.fillStyle = col; g.fill();
        T2(g, s1, 0, 0, 96, { col: col === SUN ? INK : CREAM, max: w - 40 }); g.restore();
      }
      btn(300, 370, 'YES', eo(seg(t, T.coverW, T.coverW + .2)), SUN);
      btn(720, 370, 'NO WAY', eo(seg(t, T.behindW, T.behindW + .2)), RED);
    }
    g.restore(); NOREC = nr;
  }

  function props(g, t) {
    if (t < T.ownIn + .02) hookBeat(g, t, false);
    playerBeat(g, t); fightBeat(g, t); planBeat(g, t); shoveBeat(g, t); bounceBeat(g, t); throughBeat(g, t);
    jumpBeat(g, t); holeBeat(g, t); stayBeat(g, t); endBeat(g, t);
    if (t >= T.seamIn - .02) hookBeat(g, t, true);
    if (t < T.seamIn) hookTitle(g, t, 1 - eio(seg(t, T.titleOut, T.titleOut + .3)));
    else hookTitle(g, t, 1);
    tcChip(g, t);
  }

  /* CAPTIONS: cream tape near the top of the safe box, phrase by phrase (hook and end have their own boards) */
  var BREAK = { later: ['later,'], shove: ['wall,'] };
  var CAPS = (function () {
    var outc = [];
    VO.lines.forEach(function (l) {
      if (l.id === 'hook' || l.id === 'end' || l.id === 'loop') return;
      var cur = [], ws = l.words;
      ws.forEach(function (w, i) { cur.push(w); if (/[.?!]["”]?$/.test(w.w) && i < ws.length - 1) { cur.id = l.id; outc.push(cur); cur = []; } });
      if (cur.length) { cur.id = l.id; outc.push(cur); }
    });
    return outc.map(function (ws) { return { id: ws.id, t0: ws[0].t0, t1: ws[ws.length - 1].t1, s: ws[0].t0 - .04, words: ws }; });
  })();
  var STRESS = [], CAPY = 395, CUTS = [];
  function stressed(w) { for (var i = 0; i < STRESS.length; i++) if (Math.abs(STRESS[i] - w.t0) < .02) return true; return false; }
  function tq(t) { return (Math.floor(t * 30) + .5) / 30; }
  function captions(g, t) {
    t = tq(t);
    var c0 = null, ci = -1;
    CAPS.forEach(function (c, i) { if (t >= c.s) { c0 = c; ci = i; } });
    if (!c0) return;
    var nx = CAPS[ci + 1], ns = nx ? nx.s : T.endIn;
    var end = Math.min(c0.t1 + .55, ns, T.endIn - .2);
    /* a caption that starts just before a door wipe comes in after it (the walk line starts 0.3 s before the 2.5 s wipe) */
    var s0 = c0.s; for (var bj = 0; bj < CUTS.length; bj++) if (CUTS[bj] > c0.s && CUTS[bj] < c0.s + .6) s0 = CUTS[bj] + .3;
    if (t < s0) return;
    for (var bi = 0; bi < CUTS.length; bi++) if (CUTS[bi] > s0 + .2) { end = Math.min(end, CUTS[bi] - .3); break; }
    if (t >= end) return;
    var k = cd(t, s0, 16), ko = 1 - seg(t, end - .06, end);
    g.save(); g.globalAlpha *= ko; cond(g, 'condensed'); var cpx = 72; font(g, cpx, 900); ls(g, 1); g.textBaseline = 'alphabetic';
    var words = c0.words, up = words.map(function (w) { return w.w.toUpperCase(); }), ws, gap, lines, lw, maxw = 780, br = BREAK[c0.id] || [];
    function meas() { ws = up.map(function (u) { return g.measureText(u).width; }); gap = cpx * .26; }
    function lay() {
      lines = [[]];
      words.forEach(function (w, i) { lines[lines.length - 1].push(i); if (br.indexOf(w.w.toLowerCase()) >= 0 && i < words.length - 1) lines.push([]); });
      lw = lines.map(function (ln) { var w = 0; ln.forEach(function (i) { w += ws[i] + gap; }); return w; });
    }
    meas(); lay();
    while (Math.max.apply(null, lw) - gap > maxw && cpx > 52) { cpx -= 4; font(g, cpx, 900); meas(); lay(); }
    var lh = cpx * 1.3, y0 = CAPY - (lines.length - 1) * lh / 2 + cpx * .36;
    lines.forEach(function (ln, li) {
      var tw0 = lw[li] - gap, x = CX - tw0 / 2, y = y0 + li * lh + (1 - k) * 26, r = mulberry(Math.round(c0.t0 * 100) + li * 7);
      var x0 = x - 22, x1 = x + tw0 + 22, yt = y - cpx * .86, yb = y + cpx * .24, rot = (r() - .5) * .025;
      g.save(); g.translate(CX, y); g.rotate(rot); g.translate(-CX, -y);
      g.save(); g.shadowColor = 'rgba(0,4,20,.55)'; g.shadowBlur = 10; g.shadowOffsetX = 3; g.shadowOffsetY = 6; g.fillStyle = CREAM; rr(g, x0, yt, x1 - x0, yb - yt, 6); g.fill(); g.restore();
      ln.forEach(function (i) {
        var w = words[i], nw = words[i + 1], cur = stressed(w) && t >= w.t0 - .03 && t < Math.min(w.t1 + .05, nw ? nw.t0 - .03 : 1e9) + .25;
        if (cur) { g.save(); g.fillStyle = SUN; g.fillRect(x - 6, y - cpx * .78, ws[i] + 12, cpx * .98); g.restore(); }
        var isG = /^GTA$/.test(up[i]); g.fillStyle = isG ? COPR : INK; g.fillText(up[i], x, y); x += ws[i] + gap;
      });
      g.restore();
    });
    g.restore(); unst(g); ls(g, 0);
  }


  /* =====================================================================================================
     FRAME
     ===================================================================================================== */
  var POSTERMODE = false, STAGEC = '#0b0908';
  function stage(g) { g.fillStyle = STAGEC; g.fillRect(0, 0, W, H); }
  function railClip(g) { g.beginPath(); if (LIVE2.clip) g.rect(BX0, 0, BX1 - BX0, BY1 + 20); else g.rect(-500, -500, 2080, BY1 + 520); g.clip(); }
  function plateLayer(g, t) {
    var u = CLIP.activePlate(t);
    if (!u) { var a = CLIP.active(t); if (a) { g.save(); g.filter = 'blur(14px)'; CLIP.draw(g, Math.min(t, a.t1 - 1e-3), -60, -60, W + 120, H + 120, a); g.filter = 'none'; g.fillStyle = 'rgba(8,6,5,.62)'; g.fillRect(0, 0, W, H); g.restore(); } return; }
    var k = seg(t, u.t0, u.t0 + .2) * (1 - seg(t, u.t1 - .2, u.t1));
    g.save(); g.globalAlpha = k; CLIP.plate(g, t, 0, 0, W, H, { dim: .55, blur: 3 }); g.restore();
  }
  function push(t) { if (t < 1.4) return 1 + .035 * (1 - eio(seg(t, .3, 1.4))); if (t >= T.seamIn) return 1 + .035 * eio(seg(t, T.seamIn + .3, DUR)); return 1 + .012 * Math.sin(TAU * t / 3.1); }
  function frame(g, t) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    stage(g);
    if (LIVE2.bg) { g.drawImage(BG, 0, 0); plateLayer(g, t); }
    var dw = seg(t, 0, .6) * (1 - seg(t, DUR - .6, DUR - .05));
    var ddx = 3 * osc(t, 13, .3) * dw, ddy = 3 * osc(t, 11, 2.1) * dw, ps = push(t);
    g.save(); railClip(g); g.translate(510 + ddx, 900 + ddy); g.scale(ps, ps); g.translate(-510, -900);
    props(g, t); g.restore();
    if (!POSTERMODE && LIVE.text) { captions(g, t); }
    wallBand(g, t);
    if (LIVE2.bg) crackWipe(g, t);
    if (LIVE.grain && NOISE && LIVE2.bg) { g.globalAlpha = .05; g.globalCompositeOperation = 'overlay'; var o = Math.floor(t * 24) * 37 % 256; g.fillStyle = g.createPattern(NOISE, 'repeat'); g.translate(-o, -o); g.fillRect(o, o, W, H); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  }
  function TEXTS(t) {
    var o = [];
    function Tx(id, text, a, b) { if (t >= a && t < b) o.push({ id: id, text: text, x0: 0, y0: 0, x1: 0, y1: 0 }); }
    Tx('title', 'THROUGH THE WALL', 0, T.titleOut + .15); Tx('title', 'THROUGH THE WALL', T.seamIn + .3, DUR + 1);
    Tx('gta6', 'GTA 6', 0, T.titleOut + .15);
    Tx('in', 'HE WENT IN.', T.payW + .05, T.ownIn - .02);
    Tx('own', 'OFFICIAL', T.ownIn + .25, T.fightIn - .02);
    Tx('el', 'AN EXTENDED LOOK', T.ownIn + .05, T.fightIn - .02);
    Tx('tc', '4:37', T.ownIn + .8, T.shoveIn - .02);
    Tx('two', 'TWO MEN FIGHT', T.fightIn + .05, U.fight.t1 - .02);
    Tx('into', 'INTO THE WALL', T.shoveIn + .3, U.shove.t1 - .02);
    Tx('gives', 'THE WALL GIVES', T.burstW + .05, U.shove.t1 - .02);
    Tx('bounce', 'BOUNCE OFF', T.thrIn + .05, T.thrClip - .02);
    Tx('thru', 'GO THROUGH', T.thrIn + .05, T.thrClip - .02);
    Tx('straight', 'THROUGH.', T.thrClip + .02, U.through.t1 - .02);
    Tx('eight', '+8 SECONDS', T.laterIn + .2, T.holeW - .02);
    Tx('still', 'STILL THERE', T.holeW + .08, T.endIn - .02);
    Tx('shove', 'ONE SHOVE.', T.endIn + .2, T.seamIn - .1);
    Tx('gone', 'ONE WALL GONE.', T.goneW + .1, T.seamIn - .1);
    Tx('cover', 'TAKE COVER BEHIND ONE?', T.coverW + .1, T.seamIn - .1);
    return o;
  }

  /* ---------- times, clips and sound events, all from the voice ---------- */
  function initTimes() {
    T.payW = .5; T.hookBurst = .5;
    T.ownIn = start('own') - .15; T.titleOut = T.ownIn - .32;
    T.fightW = at('own', 'fight'); T.fightIn = T.fightW - .15;
    T.shoveIn = start('shove') - .15; T.drivenW = at('shove', 'driven'); T.shoveClip = at('shove', 'wall') - .15; T.burstW = at('shove', 'and') - .4;
    T.thrIn = start('through') - .23; T.offW = at('through', 'off'); T.throughW = at('through', 'through'); T.thrClip = T.throughW + .22;
    T.laterIn = start('later') - .05; T.eightW = at('later', 'eight'); T.jasonW = at('later', 'jason'); T.holeIn = T.jasonW - .2; T.holeW = at('later', 'hole'); T.stillW = at('later', 'still'); T.stayIn = T.stillW + .45;
    T.endIn = start('end') - .15; T.goneW = at('end', 'gone'); T.coverW = at('end', 'would'); T.behindW = at('end', 'behind');
    T.seamIn = at('loop', 'look');
    CLIP.reset();
    /* hook: the man against the wall (278.25 s), the wall bursts at 0.5 s, held on the debris */
    U.hook = CLIP.use('fight', 0, T.ownIn, { from: 1.35, speed: .3, freeze: 1.5, zoom: [1.3, 1.4], focus: [.47, .48], note: 'hook: a man driven into the hallway wall, the wall bursts (4:38), ringed; GTA 6 THROUGH THE WALL, HE WENT IN.' });
    U.fight = CLIP.use('fight', T.fightIn, T.shoveIn, { from: .1, speed: .45, zoom: [1.2, 1.3], focus: [.3, .5], note: '4:37 two men grappling in the hallway, ring + TWO MEN. ONE HALLWAY., timecode chip' });
    var spS = .3; U.shove = CLIP.use('fight', T.shoveClip, T.thrIn, { from: 1.5 - (T.burstW - T.shoveClip) * spS, speed: spS, zoom: [1.25, 1.4], focus: [.46, .48], note: '4:38 driven into the wall, the wall bursts (slowed), ring + THE WALL GIVES' });
    U.through = CLIP.use('fight', T.thrClip, T.laterIn, { from: 1.75, speed: (2.45 - 1.75) / (T.laterIn - T.thrClip), zoom: [1.2, 1.3], focus: [.58, .45], note: '4:38-4:39 the hole where he went through, ring + STRAIGHT THROUGH' });
    U.hole = CLIP.use('hole', T.holeIn, T.stayIn, { from: .3, speed: (2.25 - .3) / (T.stayIn - T.holeIn), zoom: [1.0, 1.05], focus: [.45, .52], note: '4:46 eight seconds later, Jason moves up the hall past the torn hole, ring + JASON + STILL THERE' });
    U.seam = CLIP.use('fight', T.seamIn, DUR + .02, { from: 1.35, speed: .3, freeze: .6, zoom: [1.3, 1.3], focus: [.47, .48], note: 'loop seam: the frame-0 layout returns' });
    function plate(name, t0, t1, from) { return CLIP.use(name, t0, t1, { plate: true, from: from || 0, speed: 1, zoom: [1.1, 1.0], focus: [.5, .5], note: 'background plate' }); }
    plate('p1', T.ownIn, T.fightIn, 0);
    plate('p6', T.endIn, T.endIn + 2.95, 0);
    plate('p7', T.endIn + 2.95, T.seamIn, 0);
    /* sound: hits sit in the voice's pauses */
    G('f0', 0, 'slap', .05, .78);
    G('burst0', T.hookBurst, 'crash', .3, 1);
    G('in', T.payW, 'pop', .35, .9);
    WIPES = [T.ownIn, T.shoveIn, T.thrIn, T.laterIn, T.endIn, T.seamIn];
    WIPES.forEach(function (c, i) { G('cw' + i, c - .05, 'whip', .25, 1); G('ck' + i, c + .02, 'tock', .25, .8); });
    G('own', at('own', 'rockstar'), 'pop', .35, .9); G('tc', at('own', 'look'), 'ctick', .35, 1);
    G('fight', T.fightW, 'tock', .35, 1);
    G('driven', T.drivenW, 'slap', .35, 1);
    G('burst', T.burstW, 'crash', .35, 1);
    G('off', T.offW, 'slap', .35, 1);
    G('thru', T.throughW, 'pop', .35, 1);
    G('eight', T.eightW, 'tick2', .35, 1);
    G('jason', T.jasonW, 'ctick', .35, .8); G('still', T.stillW, 'tock', .35, 1);
    G('gone', T.goneW, 'crash', .4, .7); G('yes', T.coverW, 'pop', .35, .9); G('no', T.behindW, 'pop', .35, .9);
    CUTS = WIPES.concat([T.fightIn, T.shoveClip, T.thrClip, T.holeIn, T.stayIn]).sort(function (a, b) { return a - b; });
    STRESS = [at('own', 'rockstar'), at('own', 'fight'), at('shove', 'driven'), at('shove', 'gives'), at('through', 'bounce'), at('through', 'through'), at('later', 'eight'), at('later', 'still')];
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
    function osc2(type, f, t0, t1, pts, pan) { var o = ac.createOscillator(), og = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, Math.max(0, t0)); o.connect(og); og.connect(bus(1, pan)); env(og.gain, pts); o.start(Math.max(0, t0)); o.stop(Math.max(0, t1)); return o; }
    function nband(t0, t1, f0, f1, g0, g1, q, pan) { var o = bus(1, pan), bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = q || .7; var n = noise(t0, t1 - t0 + .1); n.connect(bp); bp.connect(o); env(bp.frequency, [[t0, f0], [t1, f1]]); env(o.gain, [[t0, 0], [t0 + (t1 - t0) * .4, g0], [t1 - .02, g1], [t1, 0]]); }
    function tick(t, g, f) { var n = noise(t, .03), bp = ac.createBiquadFilter(); bp.type = 'highpass'; bp.frequency.value = f || 3200; var o = bus(1, (rnd() - .5) * .3); n.connect(bp); bp.connect(o); env(o.gain, [[t, 0], [t + .003, .16 * (g || 1)], [t + .024, 0]]); }
    function thump(t, g, f) { var o = osc2('sine', f || 150, t, t + .2, [[t, 0], [t + .004, g || .4], [t + .14, 0]]); o.frequency.exponentialRampToValueAtTime(50, t + .12); }
    function slap(t, g) { thump(t, .3 * g, 240); nband(t, t + .07, 2600, 1200, .14 * g, .01 * g, .9); tick(t, 1.1 * g, 2000); }
    function tock(t, g) { tick(t, .7 * g, 2600); thump(t, .12 * g, 520); }
    function pop(t, g) { var o = osc2('sine', 520, t, t + .12, [[t, 0], [t + .004, .18 * g], [t + .1, 0]]); o.frequency.exponentialRampToValueAtTime(880, t + .08); tick(t, .5 * g, 3000); }
    /* the clock sweep: an airy whoosh */
    function whip(t, g) { nband(t, t + .28, 600, 3200, .12 * g, .02 * g, .9); }
    function ctick(t, g) { tick(t, .5 * g, 4200); osc2('sine', 1250, t, t + .05, [[t, 0], [t + .003, .06 * g], [t + .04, 0]]); }
    /* a stopwatch tick when the clock jumps */
    function tick2(t, g) { tick(t, .8 * g, 5200); tick(t + .06, .5 * g, 4600); }
    /* the truck: a low metal crunch */
    function crash(t, g) { thump(t, .45 * g, 110); nband(t, t + .35, 1400, 300, .16 * g, .02 * g, .7); tick(t + .02, .9 * g, 1800); }
    var LEVEL = { tock: 2, slap: 3, pop: 2, whip: 2.5, ctick: 2, tick2: 2, crash: 3 };
    var TRIM = window.SFX_TRIM || {};
    var TYPE_DB = { tock: -18, slap: -14, pop: -16, whip: -17, ctick: -21, tick2: -9, crash: -14 };
    EV.forEach(function (e) {
      var g = (e.g == null ? 1 : e.g) * (LEVEL[e.type] || 1) * Math.pow(10, ((TRIM[e.id] || 0) + (TYPE_DB[e.type] || 0)) / 20);
      ({ slap: slap, tock: tock, pop: pop, whip: whip, ctick: ctick, tick2: tick2, crash: crash })[e.type](e.t, g);
    });
    /* no music: Isac adds a platform sound; the film ships voice + sound effects */
    var MUSIC = false; if (MUSIC) { /* intentionally empty */ }
    (function () { var o = bus(1), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 600; lp.Q.value = .5; var n = noise(0, DUR); n.connect(lp); lp.connect(o); o.gain.value = window.ROOM_GAIN || .03; })();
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
      window.FILM.POSTER = 1.45 + 1 / 60; /* the hook card: the wall burst ringed, THROUGH THE WALL, HE WENT IN. */
      window.FILM.SHOTS = [
        { id: 'hook', name: 'Through the wall', t0: 0, t1: start('own') },
        { id: 'own', name: "Rockstar's own video, 4:37", t0: start('own'), t1: start('shove') },
        { id: 'shove', name: 'The wall gives', t0: start('shove'), t1: start('through') },
        { id: 'through', name: 'Straight through', t0: start('through'), t1: start('later') },
        { id: 'later', name: '+8 s: still there', t0: start('later'), t1: start('end') },
        { id: 'end', name: 'Take cover behind one?', t0: start('end'), t1: DUR }];
      window.READY = true;
    });
  }
  window.FILM = { bare: function () { ctx.setTransform(1, 0, 0, 1, 0, 0); stage(ctx); }, W: W, H: H, DUR: DUR, POSTER: 0, SLUG: 'gta-throughwall', SHOTS: [], init: init, render: render, frame: frame, LIVE: LIVE, LIVE2: LIVE2, T: T, GT: GT };
  window.BOUNDS_RUN = function (step) {
    BOUNDS = []; var o = {};
    for (var t = 0; t <= DUR + 1e-6; t += step || 1 / 15) { CURT = t; POSTERMODE = false; frame(ctx, t); }
    BOUNDS.forEach(function (b) { var r = o[b.text] || (o[b.text] = { text: b.text, from: b.t, to: b.t, x0: b.x0, x1: b.x1, y1: b.y1, n: 0 }); r.to = b.t; r.n++; r.x0 = Math.min(r.x0, b.x0); r.x1 = Math.max(r.x1, b.x1); r.y1 = Math.max(r.y1, b.y1); });
    BOUNDS = null; return Object.keys(o).map(function (k) { return o[k]; });
  };
  window.DUR = DUR; window.EV = EV; window.TEXTS = TEXTS; window.SCORE = SCORE; window.READY = false;
  window.render = function (t, s, sh, fps) { render(t, s, sh, fps); };
})();
