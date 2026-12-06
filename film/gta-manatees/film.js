/* "GTA 6's football team? The Manatees.": Delta, VIDEO-PLAN format 5 (one thing, shown), slug gta-manatees. Sources in BRIEF.md.
   In Rockstar's GTA VI Trailer 2 (1:58.85-1:59.58) a man next to Jason (white tee) wears a teal football jersey with pink trim
   that reads MANATEES. Real Miami has the Dolphins; Florida Statutes s. 15.038 (s. 1, ch. 75-75, 1975) names the manatee the
   state marine mammal and the dolphin the state saltwater mammal. Rockstar hasn't explained the name; "a Dolphins parody?" is
   labelled OUR READ. Never claimed: the jersey number, who the wearer is, that the team plays in the game.
   Pure function of t. Contract: window.FILM, DUR, render(t), READY, EV, TEXTS(t), SCORE(ctx). Engine from gta-effluvia;
   the set (a team locker room), the locker-door move, the hang tag, jerseys, law book, animals, statute card, clipboard are this film's own. */
(function () {
  'use strict';
  var W = 1080, H = 1920, VO = window.VO, DUR = VO.dur, CX = 510;
  var INK = '#121318', NAVY = '#2a3040', BOARD = '#23262e', PANEL = 'rgba(20,22,28,.95)', CONC = '#c98b72', SUN = '#ffc23d', CORAL = '#ff5a4a', TEAL = '#2ec4b6', CREAM = '#fff1dc', RED = '#e2332c', ASH = '#2b2833';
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
  var BODY = { swish: .26, tick: .05, thud: .2, stamp: .2, slam: .2, pen: .45, ding: .28, zip: .27, knock: .1 };
  function nearGap(t, type, m) {
    var bd = BODY[type] || .12, best = null;
    free(m || .1).forEach(function (f) { var lo = f[0], hi = f[1] - bd; if (hi < lo) return; var c = clamp(t, lo, hi); if (best === null || Math.abs(c - t) < Math.abs(best - t)) best = c; });
    return best;
  }
  var GT = {}, EV = [];
  function G(id, t, type, tol, gain, m) {
    var n = nearGap(t, type, m);
    if (n !== null && Math.abs(n - t) <= (tol == null ? .3 : tol)) { GT[id] = n; EV.push({ t: n, type: type, g: gain == null ? 1 : gain, id: id }); }
    else GT[id] = t;
    return GT[id];
  }
  /* a hit placed under the voice on purpose (no gap near it): quiet, measured on the mix >= 3 dB under the words */
  function U_(id, t, type, gain) { GT[id] = t; EV.push({ t: t, type: type, g: gain == null ? .5 : gain, id: id, under: true }); return t; }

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
    if (o.stroke) { g.lineJoin = 'round'; g.lineWidth = o.stroke; g.strokeStyle = o.scol || '#000'; g.strokeText(s, x, y + px * .04); }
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
  function chipW(s, px) { return tw(s, px) + px * .9; }
  function disc(g, x, y, r, c) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = c; g.fill(); }
  /* a small mono tag: RE-DRAWN, timecodes */
  function tag(g, s, x, y, o) {
    o = o || {}; var px = o.px || 36; g.save(); font(g, px, 700, MONO); ls(g, 2); var w = g.measureText(s).width + 28, h = px + 18;
    var x0 = o.align === 'right' ? x - w : o.align === 'center' ? x - w / 2 : x;
    rr(g, x0, y - h / 2, w, h, 8); g.fillStyle = o.bg || 'rgba(18,10,18,.88)'; g.fill(); g.lineWidth = 3; g.strokeStyle = o.edge || 'rgba(251,240,226,.55)'; g.stroke();
    g.fillStyle = o.col || CREAM; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x0 + w / 2, y + 1); g.restore(); return w;
  }
  /* =====================================================================================================
     THE SET: a team locker room. Navy painted steel lockers with vent slots, blank brass plates and latch handles, a whistle on
     one handle, a pale wood bench along the bottom, a concrete floor with a painted teal line. Flat, hand-built, no logos.
     Native move: THE LOCKER DOOR. A full-height steel locker door (vents, plate, latch) swings shut from its hinge on the left
     edge with a clang and swings open on the next page. Three only (hook -> tag, shown -> jerseys, law -> clipboard).
     Hero objects, one per beat: the real MANATEES jersey (hook), our hang tag then the real shot with Jason (shown), our two
     jerseys (miami), our law book with a manatee and a dolphin (twist), our statute card (law, law2), our clipboard with the
     real jersey photo (why), our jersey on a hanger (end).
     ===================================================================================================== */
  var LOCK = '#2b3b5e', LOCK2 = '#22304d', LOCKD = '#151d31', STEEL = '#c9d2de', BRASS = '#c9a24e', WOOD = '#d4ad74', WOOD2 = '#a97f48', KRAFT = '#e6cf9f',
    JTEAL = '#1fa596', JPINK = '#e2367f', DAQUA = '#008e97', DORNG = '#fc4c02', BOOKG = '#1f4a34', GOLD = '#e0b85a', PAPER = '#fbf6ea', INKB = '#161a24', MANG = '#8d9590', DOLG = '#6d8ea8';
  function buildBG() {
    var c = mk(W, H), g = c.getContext('2d'), r = mulberry(1975);
    /* cinder-block wall above the lockers */
    g.fillStyle = '#20283a'; g.fillRect(0, 0, W, 170);
    g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 3;
    for (var by = 0; by < 170; by += 42) { g.beginPath(); g.moveTo(0, by); g.lineTo(W, by); g.stroke(); for (var bx = (by / 42) % 2 ? 0 : 60; bx < W; bx += 120) { g.beginPath(); g.moveTo(bx, by); g.lineTo(bx, by + 42); g.stroke(); } }
    /* the locker row */
    var LW = 180;
    for (var i = 0; i < 6; i++) {
      var x = i * LW;
      g.fillStyle = i % 2 ? LOCK : '#2e4066'; g.fillRect(x + 4, 170, LW - 8, 1170);
      g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(x + 4, 170, 6, 1170);
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + LW - 12, 170, 8, 1170);
      /* top and bottom vents */
      for (var v = 0; v < 5; v++) {
        g.fillStyle = LOCKD; rr(g, x + 40, 215 + v * 22, LW - 80, 9, 4); g.fill();
        g.fillStyle = LOCKD; rr(g, x + 40, 1190 + v * 22, LW - 80, 9, 4); g.fill();
      }
      /* blank brass plate and the latch */
      g.fillStyle = BRASS; rr(g, x + LW / 2 - 34, 345, 68, 34, 5); g.fill(); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + LW / 2 - 26, 360, 52, 4);
      g.fillStyle = STEEL; rr(g, x + LW - 46, 700, 18, 120, 8); g.fill(); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x + LW - 40, 712, 6, 96);
      /* door seam */
      g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x + 4, 170, LW - 8, 4);
    }
    /* a whistle hanging on one latch */
    g.strokeStyle = '#d8d8d8'; g.lineWidth = 4; g.beginPath(); g.moveTo(3 * LW - 38, 720); g.quadraticCurveTo(3 * LW - 60, 860, 3 * LW - 80, 900); g.stroke();
    g.fillStyle = STEEL; rr(g, 3 * LW - 120, 896, 60, 34, 14); g.fill(); g.fillStyle = 'rgba(0,0,0,.3)'; disc(g, 3 * LW - 106, 913, 8, 'rgba(0,0,0,.35)');
    var sh = g.createLinearGradient(0, 170, 0, 1340); sh.addColorStop(0, 'rgba(0,0,0,.45)'); sh.addColorStop(.4, 'rgba(0,0,0,.08)'); sh.addColorStop(1, 'rgba(0,0,0,.4)'); g.fillStyle = sh; g.fillRect(0, 170, W, 1170);
    /* the bench */
    g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(0, 1350, W, 20);
    g.fillStyle = WOOD; g.fillRect(0, 1338, W, 70);
    g.strokeStyle = 'rgba(120,80,30,.3)'; g.lineWidth = 2;
    for (var k = 0; k < 18; k++) { var y0 = 1346 + r() * 54, x0 = r() * W; g.beginPath(); g.moveTo(x0, y0); g.bezierCurveTo(x0 + 80, y0 + 6 * (r() - .5), x0 + 160, y0 + 6 * (r() - .5), x0 + 260, y0); g.stroke(); }
    g.fillStyle = WOOD2; g.fillRect(0, 1404, W, 12);
    g.fillStyle = '#1b2231'; g.fillRect(0, 1416, W, 38);
    /* concrete floor with a painted teal line */
    g.fillStyle = '#394151'; g.fillRect(0, 1454, W, H - 1454);
    for (var q = 0; q < 260; q++) { g.fillStyle = r() < .5 ? 'rgba(255,255,255,.04)' : 'rgba(0,0,0,.08)'; g.fillRect(r() * W, 1454 + r() * (H - 1454), 2 + r() * 5, 2 + r() * 4); }
    g.fillStyle = 'rgba(31,165,150,.55)'; g.fillRect(0, 1640, W, 22);
    g.fillStyle = '#4a5263'; g.fillRect(150, 1480, 30, 440); g.fillRect(900, 1480, 30, 440);
    var vg = g.createRadialGradient(510, 900, 420, 510, 900, 1300); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.5)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    return c;
  }
  /* ---------- the locker door (native move): hinged on the left edge, wpx = how far across it reaches ---------- */
  function lockerDoor(g, wpx) {
    if (wpx <= 2) return;
    var sx = wpx / W;
    g.save();
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(wpx, -20, 34, H + 40);
    g.save(); g.scale(sx, 1);
    g.fillStyle = '#34497a'; g.fillRect(0, -20, W, H + 40);
    g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(30, -20, 16, H + 40);
    g.strokeStyle = '#26365b'; g.lineWidth = 18; g.strokeRect(60, 60, W - 120, H - 120);
    /* hinge knuckles */
    g.fillStyle = STEEL; [260, 960, 1660].forEach(function (y) { rr(g, 0, y, 26, 110, 6); g.fill(); });
    /* vents top and bottom */
    for (var v = 0; v < 7; v++) { g.fillStyle = LOCKD; rr(g, 200, 170 + v * 44, W - 400, 18, 9); g.fill(); rr(g, 200, 1480 + v * 44, W - 400, 18, 9); g.fill(); }
    /* blank brass plate */
    g.fillStyle = BRASS; rr(g, W / 2 - 150, 560, 300, 120, 14); g.fill(); g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(W / 2 - 110, 615, 220, 10);
    /* latch */
    g.fillStyle = STEEL; rr(g, W - 190, 860, 64, 300, 28); g.fill(); g.fillStyle = 'rgba(0,0,0,.3)'; rr(g, W - 172, 890, 28, 240, 14); g.fill();
    g.restore();
    g.fillStyle = 'rgba(0,0,0,' + (.55 * (1 - sx)).toFixed(3) + ')'; g.fillRect(0, -20, wpx, H + 40);
    var hl = g.createLinearGradient(wpx - 60, 0, wpx, 0); hl.addColorStop(0, 'rgba(255,255,255,0)'); hl.addColorStop(1, 'rgba(255,255,255,' + (.12 * sx).toFixed(3) + ')'); g.fillStyle = hl; g.fillRect(Math.max(0, wpx - 60), -20, Math.min(60, wpx), H + 40);
    g.restore();
  }
  function doorPull(g, t) {
    for (var i = 0; i < WIPES.length; i++) {
      var c = WIPES[i].t, hold = WIPES[i].hold || 0;
      if (t < c - .24 || t >= c + .34 + hold) continue;
      var k = t < c ? eio(seg(t, c - .24, c - .02)) : 1 - eio(seg(t, c + .04 + hold, c + .32 + hold));
      lockerDoor(g, (W + 40) * k);
    }
  }
  function wiping(t) { for (var i = 0; i < WIPES.length; i++) if (t > WIPES[i].t - .26 && t < WIPES[i].t + .36 + (WIPES[i].hold || 0)) return true; return false; }
  /* ---------- footage cards ---------- */
  function frameBox(g, box, o) {
    o = o || {}; var X = box.x, Y = box.y, w = box.w, h = box.h;
    rr(g, X + 10, Y + 18, w, h, 18); g.fillStyle = 'rgba(0,0,0,.5)'; g.fill();
    rr(g, X - 6, Y - 6, w + 12, h + 12, 20); g.fillStyle = o.edge || CREAM; g.fill();
  }
  /* draw a source region (centre cx, cy; sw source px wide, the box's aspect) of use u at t into box; returns source -> screen.
     Source px are on the cut's own frame (the jersey cut is letterbox-cropped to 1920 x 864). */
  function crop(g, u, t, box, cx, cy, sw, o) {
    o = o || {}; var img = CLIP.frameAt(u, Math.min(t, u.t1 - 1e-3)).img, k = img.naturalWidth / 1920, IH = img.naturalHeight / k;
    sw = Math.min(sw, IH * box.w / box.h); var sh = sw * box.h / box.w;
    var sx = clamp(cx - sw / 2, 0, Math.max(0, 1920 - sw)), sy = clamp(cy - sh / 2, 0, Math.max(0, IH - sh));
    g.save(); rr(g, box.x, box.y, box.w, box.h, 14); g.clip(); g.fillStyle = '#06070f'; g.fillRect(box.x, box.y, box.w, box.h);
    g.filter = 'brightness(' + (o.br || 1.04) + ') contrast(1.05) saturate(1.04)'; g.drawImage(img, sx * k, sy * k, sw * k, sh * k, box.x, box.y, box.w, box.h);
    /* whole source frames only: no blending of neighbours (blends ghost the lettering) */
    g.filter = 'none';
    g.restore();
    return function (px, py) { return [box.x + (px - sx) / sw * box.w, box.y + (py - sy) / sh * box.h]; };
  }
  function srcAbs(u, t) { var l = t - u.t0; if (u.freeze != null) l = Math.min(l, u.freeze); return CLIP.manifest().clips[u.clip].in + u.from + l * u.speed; }
  /* the time of the source frame really on screen (clip frames sit on the source's 30 fps grid from floor(in x 30)) */
  function srcFrame(u, t) {
    var c = CLIP.manifest().clips[u.clip], l = t - u.t0; if (u.freeze != null) l = Math.min(l, u.freeze);
    var i = clamp(Math.floor((u.from + l * u.speed) * c.fps + 1e-6), 0, c.frames - 1);
    return (Math.floor(c.in * c.fps + 1e-6) + i) / c.fps;
  }
  function ringE(g, map, r, k, col, lw, pad) {
    if (k <= 0) return; pad = pad || 26;
    var a = map(r[0] - r[2] / 2, r[1] - r[3] / 2), b = map(r[0] + r[2] / 2, r[1] + r[3] / 2), p = 1 + .25 * (1 - eo(k));
    var cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, w = (b[0] - a[0]) * p + pad * 2, h = (b[1] - a[1]) * p + pad * 2;
    g.save(); g.globalAlpha *= clamp(k * 3, 0, 1); g.strokeStyle = col || SUN; g.lineWidth = lw || 8; g.beginPath(); g.ellipse(cx, cy, w / 2, h / 2, 0, 0, TAU); g.stroke(); g.restore();
    return [cx, cy, w, h];
  }
  function sticker(g, s, x, y, px, k, o) {
    if (k <= 0) return; o = o || {}; var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= clamp(k * 3, 0, 1);
    if (o.lx != null) { g.strokeStyle = o.line || SUN; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y); g.lineTo(lerp(x, o.lx, eo(k)), lerp(y, o.ly, eo(k))); g.stroke(); disc(g, o.lx, o.ly, 10 * eo(k), o.line || SUN); }
    g.translate(x, y); var s2 = lerp(1.3, 1, eo(k)) * (o.knock != null ? kn(o.t, o.knock, .1) : 1); g.scale(s2, s2); chip(g, s, 0, 0, px, o.bg || SUN, o.fg || INK, { rot: o.rot == null ? -.03 : o.rot }); g.restore(); NOREC = nr;
  }
  function stamp(g, s, x, y, px, t, a, bg, fg, rot, kt) {
    var k = seg(t, a, a + .2); if (k <= 0) return; var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.translate(x, y); var sc = lerp(1.25, 1, eo(k)) * kn(t, a + .2, .08) * (kt != null ? kn(t, kt, .12) : 1); g.scale(sc, sc); g.globalAlpha *= clamp(k * 3, 0, 1); chip(g, s, 0, 0, px, bg, fg, { rot: rot == null ? -.03 : rot }); g.restore(); NOREC = nr;
  }
  function fadeTag(g, s, x, y, k, o) { if (k <= 0) return; var nr = NOREC; NOREC = nr || k < .999; g.save(); g.globalAlpha *= clamp(k, 0, 1); tag(g, s, x, y, o); g.restore(); NOREC = nr; }

  /* ---------- our drawn objects ---------- */
  /* a football jersey on a wire hanger, centre of the neck at (0,0), about 460 wide x 500 tall at s = 1 */
  function jersey(g, x, y, s, rot, c) {
    g.save(); g.translate(x, y); g.rotate(rot || 0); g.scale(s, s);
    /* hanger */
    g.strokeStyle = '#d9dde3'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -20); g.lineTo(0, -60); g.arc(-16, -60, 16, 0, Math.PI * 1.2, true); g.stroke();
    g.beginPath(); g.moveTo(0, -20); g.lineTo(-190, 40); g.moveTo(0, -20); g.lineTo(190, 40); g.stroke();
    /* body */
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); jerseyPath(g, 10, 14); g.fill();
    g.fillStyle = c.body; g.beginPath(); jerseyPath(g, 0, 0); g.fill();
    /* side shading */
    g.save(); g.beginPath(); jerseyPath(g, 0, 0); g.clip(); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(140, 0, 120, 520); g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(-150, 60, 40, 440); g.restore();
    /* sleeve cuffs */
    g.fillStyle = c.trim;
    g.beginPath(); g.moveTo(-250, 196); g.lineTo(-178, 222); g.lineTo(-172, 206); g.lineTo(-244, 180); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(250, 196); g.lineTo(178, 222); g.lineTo(172, 206); g.lineTo(244, 180); g.closePath(); g.fill();
    /* sleeve stripes (plain white marks, no logo) */
    g.fillStyle = c.stripe || CREAM;
    g.beginPath(); g.moveTo(-232, 120); g.lineTo(-168, 136); g.lineTo(-206, 146); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(232, 120); g.lineTo(168, 136); g.lineTo(206, 146); g.closePath(); g.fill();
    /* V collar */
    g.fillStyle = c.trim; g.beginPath(); g.moveTo(-64, 0); g.lineTo(0, 74); g.lineTo(64, 0); g.lineTo(46, 0); g.lineTo(0, 52); g.lineTo(-46, 0); g.closePath(); g.fill();
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.moveTo(-46, 0); g.lineTo(0, 52); g.lineTo(46, 0); g.closePath(); g.fill();
    /* hem */
    g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(-150, 470, 300, 14);
    /* the name across the chest */
    if (c.name) { var nr = NOREC; T2(g, c.name, 0, 140, 58, { col: c.letters || CREAM, max: 250, stroke: c.outline ? 6 : 0, scol: c.outline }); NOREC = nr; }
    g.restore();
  }
  function jerseyPath(g, dx, dy) {
    g.moveTo(-64 + dx, 0 + dy); g.lineTo(-160 + dx, 24 + dy); g.lineTo(-258 + dx, 186 + dy); g.lineTo(-176 + dx, 224 + dy); g.lineTo(-150 + dx, 190 + dy);
    g.lineTo(-150 + dx, 484 + dy); g.lineTo(150 + dx, 484 + dy); g.lineTo(150 + dx, 190 + dy); g.lineTo(176 + dx, 224 + dy); g.lineTo(258 + dx, 186 + dy);
    g.lineTo(160 + dx, 24 + dy); g.lineTo(64 + dx, 0 + dy); g.lineTo(0 + dx, 74 + dy); g.closePath();
  }
  /* our Dolphins jersey carries no wordmark (we only draw colors; the label beside it names the team) */
  var MANA = { body: JTEAL, trim: JPINK, name: 'MANATEES', letters: CREAM }, DOLP = { body: DAQUA, trim: DORNG };
  /* a flat manatee: round grey body, paddle tail, small flipper, whiskered snout. Faces right. */
  function manatee(g, x, y, s, t) {
    g.save(); g.translate(x, y); g.scale(s, s); g.rotate(.04 * Math.sin(TAU * t / 2.4));
    g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(8, 14, 150, 62, 0, 0, TAU); g.fill();
    g.fillStyle = MANG;
    g.beginPath(); g.ellipse(-180, 6, 62, 52, 0, 0, TAU); g.fill();                       /* paddle tail */
    g.beginPath(); g.moveTo(-150, -30); g.bezierCurveTo(-60, -80, 90, -70, 140, -20); g.bezierCurveTo(175, 10, 160, 50, 120, 56); g.bezierCurveTo(40, 72, -90, 70, -150, 36); g.closePath(); g.fill();
    g.fillStyle = '#a7aea9'; g.beginPath(); g.ellipse(128, 18, 40, 34, 0, 0, TAU); g.fill();     /* snout */
    g.fillStyle = '#6f7772'; g.beginPath(); g.ellipse(20, 64, 40, 16, .5, 0, TAU); g.fill();    /* flipper */
    disc(g, 108, -6, 7, INKB);
    g.fillStyle = 'rgba(0,0,0,.35)'; for (var i = 0; i < 4; i++) disc(g, 134 + (i % 2) * 14, 16 + Math.floor(i / 2) * 12, 3, 'rgba(0,0,0,.4)');
    g.restore();
  }
  /* a flat dolphin: blue-grey curved body, dorsal fin, beak, flukes. Faces left. */
  function dolphin(g, x, y, s, t) {
    g.save(); g.translate(x, y); g.scale(s, s); g.rotate(-.05 + .06 * Math.sin(TAU * t / 1.9 + 1));
    g.fillStyle = DOLG;
    g.beginPath(); g.moveTo(-170, 10); g.bezierCurveTo(-120, -60, 40, -80, 130, -20); g.lineTo(190, -60); g.lineTo(178, 0); g.lineTo(210, 40); g.lineTo(140, 16);
    g.bezierCurveTo(40, 50, -100, 50, -150, 26); g.lineTo(-206, 30); g.lineTo(-200, 16); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(-10, -58); g.quadraticCurveTo(10, -120, 50, -122); g.quadraticCurveTo(30, -90, 40, -52); g.closePath(); g.fill();   /* dorsal fin */
    g.fillStyle = '#c4d3de'; g.beginPath(); g.moveTo(-150, 24); g.bezierCurveTo(-80, 48, 40, 44, 120, 14); g.bezierCurveTo(40, 30, -80, 30, -150, 24); g.fill();
    g.fillStyle = '#5a7890'; g.beginPath(); g.ellipse(-40, 34, 30, 12, -.5, 0, TAU); g.fill();
    disc(g, -130, -4, 7, INKB);
    g.restore();
  }
  /* the law book: a green cloth hardcover standing up, gold lettering */
  function lawBook(g, x, y, s, t, lab) {
    g.save(); g.translate(x, y); g.scale(s, s);
    var w = 520, h = 640;
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(-w / 2 + 16, -h / 2 + 22, w, h);
    g.fillStyle = '#e8e0cc'; g.fillRect(-w / 2 + 8, -h / 2 + 10, w, h);           /* page block */
    g.fillStyle = BOOKG; rr(g, -w / 2, -h / 2, w, h, 10); g.fill();
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-w / 2, -h / 2, 44, h);
    g.strokeStyle = GOLD; g.lineWidth = 5; g.strokeRect(-w / 2 + 70, -h / 2 + 40, w - 110, h - 80);
    var nr = NOREC;
    M2(g, 'THE', 20, -h / 2 + 120, 34, { col: GOLD, align: 'center', ls: 8 });
    T2(g, 'FLORIDA', 20, -110, 104, { col: GOLD, max: 380 });
    T2(g, 'STATUTES', 20, 0, 104, { col: GOLD, max: 380 });
    g.fillStyle = GOLD; g.fillRect(-120, 70, 280, 5);
    NOREC = nr;
    if (lab > 0) {
      g.save(); g.globalAlpha *= clamp(lab * 3, 0, 1); g.translate(20, 170); var sc = lerp(1.3, 1, eo(lab)); g.scale(sc, sc); g.rotate(-.03);
      rr(g, -150, -46, 300, 92, 8); g.fillStyle = PAPER; g.fill(); g.strokeStyle = INKB; g.lineWidth = 3; g.stroke();
      NOREC = nr || lab < .999; M2(g, 's. 15.038', 0, 2, 46, { col: INKB, align: 'center', ls: 1 }); NOREC = nr;
      g.restore();
    }
    /* ribbon bookmark */
    g.fillStyle = '#c8302c'; g.beginPath(); g.moveTo(150, h / 2 - 6); g.lineTo(150, h / 2 + 60 + 6 * Math.sin(TAU * t / 1.3)); g.lineTo(165, h / 2 + 48); g.lineTo(180, h / 2 + 60 + 6 * Math.sin(TAU * t / 1.3 + 1)); g.lineTo(180, h / 2 - 6); g.closePath(); g.fill();
    g.restore();
  }

  /* =====================================================================================================
     BEATS
     ===================================================================================================== */
  var HOOKB = { x: 60, y: 520, w: 960, h: 880 }, WIDEB = { x: 60, y: 560, w: 960, h: 640 }, PHOTOB = { x: 210, y: 1030, w: 640, h: 300 };
  var T = {}, U = {}, BG, NOISE, WIPES = [];
  /* where things are in the jersey cut (1920 x 864, letterbox cropped), read off frames 1 and 22 (BRIEF F2).
     The hook, the clipboard photo and the end hold source frame 3 (src 118.92), the sharpest MANATEES of the 22: whole frames, never blended. */
  var CUTIN = 118.85, CUTLEN = .7, HOLDF = 2.5 / 30;
  function jk(s) { return clamp((s - CUTIN) / CUTLEN, 0, 1); }
  function manAt(s) { var k = jk(s); return [lerp(1221, 1374, k), lerp(498, 472, k), lerp(276, 282, k), lerp(67, 55, k)]; }
  function jasonAt(s) { var k = jk(s); return [lerp(802, 967, k), lerp(180, 195, k)]; }

  function mmss(s) { var m = Math.floor(s / 60), r = s - m * 60; return m + ':' + (r < 10 ? '0' : '') + r.toFixed(2); }
  function fullCredit(g, u, y, x) { CLIP.credit(g, u, x || 112, y, '700 30px "Geist Mono", monospace'); }

  /* ---------- hook: the real MANATEES jersey, one sharp frame held with a slow push; ringed, then a big MANATEES chip ---------- */
  function titleTop(g, t, k, words) {
    var nr = NOREC; words = words || ["GTA 6'S", 'FOOTBALL TEAM?'];
    if (k > 0) {
      NOREC = nr || k < .999; g.save(); g.globalAlpha *= k; var sc = lerp(1.06, 1, eo(k));
      g.translate(CX, 262); g.scale(sc, sc); T2(g, words[0], 0, 0, 160, { col: CREAM, max: 820, stroke: 12, scol: '#121318' });
      g.translate(0, 150); T2(g, words[1], 0, 0, 150, { col: SUN, max: 820, stroke: 12, scol: '#121318' }); g.restore();
    }
    NOREC = nr;
  }
  function hookView(p) { return { cx: lerp(1150, 1240, p), cy: lerp(432, 450, p), sw: lerp(940, 840, p) }; }
  function hookCard(g, t) {
    var u = U.hook, p0 = seg(t, 0, T.shownCut), p = 1 - (1 - p0) * (1 - p0), nr = NOREC;
    frameBox(g, HOOKB);
    var v = hookView(p), map = crop(g, u, t, HOOKB, v.cx, v.cy, v.sw, { br: 1.05 });
    var rg = ringE(g, map, manAt(srcAbs(u, t)), seg(t, T.ringS, T.ringS + .2), CORAL, 10, 22);
    var ck = seg(t, .35, .5);
    if (ck > 0) { NOREC = nr || ck < .999; g.save(); g.globalAlpha *= ck; fullCredit(g, u, HOOKB.y + 46); tag(g, T.tcShort + ' · FREEZE FRAME', HOOKB.x + 30, HOOKB.y + HOOKB.h - 38, { col: SUN, px: 34 }); g.restore(); NOREC = nr; }
    sticker(g, 'GTA 6', 800, HOOKB.y + HOOKB.h - 52, 64, seg(t, .35, .55), { rot: .04, t: t });
    if (rg) {
      fadeTag(g, 'THE JERSEY SAYS', 100, T.hookNameY - 112, seg(t, T.lab0, T.lab0 + .15), { col: CREAM, px: 36, bg: 'rgba(18,19,24,.92)', edge: JTEAL });
      sticker(g, 'MANATEES', CX, T.hookNameY, 124, seg(t, T.ringS + .04, T.ringS + .24), { lx: rg[0], ly: rg[1] + rg[3] / 2, rot: -.02, bg: JTEAL, fg: CREAM, line: CORAL, t: t, knock: T.manW });
    }
  }
  function hookBeat(g, t) { if (t < T.shownCut) hookCard(g, t); }

  /* ---------- shown: our hang tag printed with the source, over the same Trailer 2 shot as a dimmed plate; then the shot wide ---------- */
  function hangTag(g, t) {
    var ls0 = t - T.shownCut, sw = .07 * Math.exp(-ls0 / .9) * Math.sin(TAU * ls0 / 1.1) + .02 * Math.sin(TAU * ls0 / 2.3);
    var px = CX, py = 520, w = 640, h = 780, nr = NOREC;
    disc(g, px, 486, 14, STEEL);
    g.save(); g.translate(px, 500); g.rotate(sw); g.translate(-px, -500);
    g.strokeStyle = '#efe6d2'; g.lineWidth = 5; g.beginPath(); g.moveTo(px, 500); g.lineTo(px - 40, py + 70); g.moveTo(px, 500); g.lineTo(px + 40, py + 70); g.stroke();
    var X = px - w / 2, Y = py + 40;
    g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); tagPath(g, X + 16, Y + 22, w, h); g.fill();
    g.fillStyle = KRAFT; g.beginPath(); tagPath(g, X, Y, w, h); g.fill();
    g.strokeStyle = JTEAL; g.lineWidth = 8; g.beginPath(); tagPath(g, X + 26, Y + 26, w - 52, h - 52); g.stroke();
    disc(g, px, Y + 60, 20, '#b49a68'); disc(g, px, Y + 60, 12, INKB);
    M2(g, 'ROCKSTAR', px, Y + 160, 40, { col: '#5b4626', align: 'center', ls: 6 });
    g.save(); g.translate(px, Y + 290); var es = kn(t, T.trW, .1); g.scale(es, es); T2(g, 'TRAILER 2', 0, 0, 128, { col: INKB, max: 520 }); g.restore();
    g.fillStyle = JPINK; g.fillRect(px - 190, Y + 390, 380, 8);
    g.save(); g.translate(px, Y + 530); var s2 = kn(t, T.twoW, .12); g.scale(s2, s2); T2(g, T.tcShort, 0, 0, 210, { col: JTEAL, st: 'normal' }); g.restore();
    M2(g, 'MIN : SEC', px, Y + 660, 30, { col: '#5b4626', align: 'center', ls: 4 });
    g.restore(); NOREC = nr;
  }
  function tagPath(g, X, Y, w, h) { var c = 70; g.moveTo(X + c, Y); g.lineTo(X + w - c, Y); g.lineTo(X + w, Y + c); g.lineTo(X + w, Y + h); g.lineTo(X, Y + h); g.lineTo(X, Y + c); g.closePath(); }
  function wideView(t) { var p = eio(seg(t, T.wideCut, WIPES[1].t)); return { cx: lerp(1190, 1150, p), cy: 432, sw: lerp(1296, 1200, p) }; }
  function shownBeat(g, t) {
    if (t < T.shownCut || t >= WIPES[1].t + .02) return;
    var nr = NOREC;
    if (t < T.wideCut) {
      var out = seg(t, T.wideCut - .14, T.wideCut); NOREC = nr || out > 0;
      g.save(); g.globalAlpha *= 1 - out; g.translate(0, -60 * eio(out)); hangTag(g, t); g.restore(); NOREC = nr;
      return;
    }
    var u = U.wide, k = eo(seg(t, T.wideCut, T.wideCut + .2)); NOREC = nr || k < .999;
    g.save(); var sc = lerp(.94, 1, k); g.translate(CX, 880); g.scale(sc, sc); g.translate(-CX, -880); g.globalAlpha *= clamp(k * 2, 0, 1);
    frameBox(g, WIDEB);
    var v = wideView(t), map = crop(g, u, t, WIDEB, v.cx, v.cy, v.sw, { br: 1.05 });
    var s = srcAbs(u, t);
    ringE(g, map, manAt(s), seg(t, T.wideCut + .1, T.wideCut + .3), CORAL, 8, 12);
    var jp = map(jasonAt(s)[0], jasonAt(s)[1]);
    sticker(g, 'JASON', clamp(jp[0] - 20, 230, 850), jp[1] + 330, 70, seg(t, T.jasA, T.jasA + .2), { lx: jp[0] - 10, ly: jp[1] + 120, rot: -.03, bg: SUN, t: t, knock: T.jasW + .15 });
    fullCredit(g, u, WIDEB.y + 46);
    tag(g, mmss(srcFrame(u, T.wideCut)), WIDEB.x + 30, WIDEB.y + WIDEB.h - 38, { col: SUN, px: 34 });
    g.restore(); NOREC = nr;
  }

  /* ---------- the two drawn jerseys: on the lockers for miami + twist, small under the full statute board, then up beside 1975 ---------- */
  function jPos(t, who) {
    var w1 = WIPES[1].t, ls0 = t - w1, c = eio(seg(t, T.cmp - .1, T.cmp + .35));
    var ly = lerp(1130, 960, c), lsz = lerp(.4, .6, c);
    if (who === 'M') {
      var e = eo(seg(t, w1 + .05, w1 + .4)), m = eio(seg(t, T.cardCut - .05, T.cardCut + .35));
      return { x: lerp(lerp(1100, 750, e), 740, m), y: lerp(540, ly, m), s: lerp(.66, lsz, m), rot: .03 * Math.sin(TAU * ls0 / 1.9 + 1),
        lab: t < T.cardCut - .05 ? 1 : 1 - seg(t, T.cardCut - .05, T.cardCut + .05), tagk: t < T.cardCut ? 1 : seg(t, T.cardCut + .35, T.cardCut + .5), chip: t < T.cardCut ? 1 : seg(t, T.cmp + .3, T.cmp + .45) };
    }
    var d1 = eo(seg(t, T.miaW - .2, T.miaW + .2)), o1 = eio(seg(t, T.cardCut - .05, T.cardCut + .3)), d2 = eo(seg(t, T.flip - .2, T.flip + .15));
    var back = t >= T.flip - .2;
    return { x: back ? lerp(-400, 290, d2) : t < T.cardCut - .05 ? lerp(-300, 290, d1) : lerp(290, -400, o1), y: back ? ly : 540, s: back ? lsz : .66,
      rot: .035 * Math.sin(TAU * ls0 / 1.7), lab: back ? 0 : seg(t, T.miaW + .2, T.miaW + .4) * (1 - seg(t, T.cardCut - .1, T.cardCut - .02)),
      tagk: back ? seg(t, T.flip + .15, T.flip + .3) : 1, chip: back ? seg(t, T.cmp + .3, T.cmp + .45) : 1 };
  }
  function jerseys(g, t) {
    if (t < WIPES[1].t || t >= WIPES[2].t + .02) return;
    var nr = NOREC, P = jPos(t, 'M'), Q = jPos(t, 'D'), w1 = WIPES[1].t;
    NOREC = true; jersey(g, Q.x, Q.y, Q.s, Q.rot, DOLP); jersey(g, P.x, P.y, P.s, P.rot, MANA); NOREC = nr;
    /* labels ride under each jersey: OUR DRAWING, then what it stands for. While a jersey moves its labels are off. */
    var hm = P.y + P.s * 484, hd = Q.y + Q.s * 484, law = t >= T.cardCut - .05;
    function labs(X, hy, tk, ck, isM) {
      g.save(); if (tk > 0) fadeTag(g, 'OUR DRAWING', X, hy + 30, tk, { col: CREAM, px: 30, align: 'center' });
      if (ck > 0) { g.globalAlpha *= ck; if (isM) sticker(g, 'GTA 6 JERSEY', X, hy + 96, 46, law ? 1 : seg(t, w1 + .45, w1 + .65), { rot: .03, bg: JTEAL, fg: CREAM, t: t });
        else stamp(g, 'MIAMI DOLPHINS', X, hy + 96, 46, t, T.dolW, DAQUA, CREAM, -.03); }
      g.restore();
    }
    var moving = law && (t < T.cardCut + .35 || (t > T.cmp - .1 && t < T.cmp + .35));
    if (!law) {
      if (P.lab > 0) { g.save(); g.globalAlpha *= P.lab; labs(P.x, hm, seg(t, w1 + .4, w1 + .6), 1, true); g.restore(); }
      if (Q.lab > 0) { g.save(); g.globalAlpha *= Q.lab; labs(Q.x, hd, 1, 1, false); g.restore(); }
    } else if (!moving) {
      labs(P.x, hm, P.tagk, P.chip, true);
      if (t >= T.flip - .2) labs(Q.x, hd, Q.tagk, Q.chip, false);
    }
  }
  /* ---------- twist: the law book slams onto the bench between them; a manatee and a dolphin pop up; all leave as the board drops in ---------- */
  function bookBeat(g, t) {
    if (t < T.bookIn || t >= T.cardCut + .35) return;
    var nr = NOREC, out = eio(seg(t, T.cardCut - .05, T.cardCut + .3));
    NOREC = nr || out > 0;
    g.save(); g.globalAlpha *= 1 - out;
    var f = eio(seg(t, T.bookIn, T.bookLand));
    lawBook(g, CX, lerp(-400, 1200, f) + 500 * out, .5 * kn(t, T.bookLand, .05), t, seg(t, T.lawW, T.lawW + .2));
    var mk1 = seg(t, T.bothW - .05, T.bothW + .25), mk2 = seg(t, T.animW - .05, T.animW + .25);
    if (mk1 > 0) { g.save(); g.globalAlpha *= clamp(mk1 * 3, 0, 1); manatee(g, 190, 1255 - 30 * (1 - eo(mk1)), .56 * lerp(.6, 1, eo(mk1)), t); g.restore(); }
    if (mk2 > 0) { g.save(); g.globalAlpha *= clamp(mk2 * 3, 0, 1); dolphin(g, 820, 1215 - 30 * (1 - eo(mk2)), .5 * lerp(.6, 1, eo(mk2)), t); g.restore(); }
    g.restore(); NOREC = nr;
  }

  /* ---------- law + law2: the coach's whiteboard in the locker room. s. 15.038 word for word, (1) then (2), marked up in the
     jerseys' own colors (teal = the manatee, orange = the dolphin); on "Same law" it folds down to the history line and the
     bridge lands: FLORIDA'S TWO OFFICIAL SEA MAMMALS / ONE IN THE NFL · ONE ON GTA 6'S JERSEY, 1975 stamped between the jerseys ---------- */
  var BX0 = 140, BX1 = 920, BY0 = 470, DX = 172, DF = 42;
  function dfont(g, px, wt) { unst(g); font(g, px, wt || 700); ls(g, 0); }
  function marker(g, s, x, y, px, k, col, circle) {
    if (k <= 0) return; g.save(); dfont(g, px); var w = g.measureText(s).width, e = eo(k);
    g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round'; g.globalAlpha *= .92;
    if (circle) {
      g.lineWidth = 5; g.beginPath(); var a0 = -2.6, n = 28;
      for (var i = 0; i <= n * e; i++) { var a = a0 + TAU * 1.06 * i / n, rx = w / 2 + 16 + 3 * Math.sin(i * 1.3), ry = px * .62 + 2 * Math.cos(i * 1.7); var xx = x + w / 2 + rx * Math.cos(a), yy = y + ry * Math.sin(a); i ? g.lineTo(xx, yy) : g.moveTo(xx, yy); }
      g.stroke();
    } else {
      g.lineWidth = 7; g.beginPath();
      for (var j = 0; j <= 14; j++) { var xj = x - 4 + (w + 8) * e * j / 14, yj = y + px * .56 + 2.5 * Math.sin(j * 1.9 + x * .01); j ? g.lineTo(xj, yj) : g.moveTo(xj, yj); }
      g.stroke();
    }
    g.restore();
  }
  function dline(g, parts, x, y, px, col) {
    parts.forEach(function (p) {
      g.save(); dfont(g, px); g.textAlign = 'left'; g.textBaseline = 'middle'; var w = g.measureText(p[0]).width;
      g.fillStyle = col || INKB; g.fillText(p[0], x, y); g.restore();
      if (p[1] > 0) marker(g, p[0], x, y, px, p[1], p[2], p[3]);
      x += w;
    });
  }
  var LAW1, LAW2;   /* the statute's lines, set in initTimes from the word times */
  function pageLines(g, L, t, y, a, dy) {
    if (a <= 0) return; var nr = NOREC; NOREC = nr || a < .999 || dy !== 0;
    g.save(); g.globalAlpha *= a;
    L.forEach(function (ln, i) { dline(g, ln.map(function (p) { return [p[0], p[1] ? seg(t, p[1] - .05, p[1] + .3) : 0, p[2], p[3]]; }), DX, y + dy + i * 50, DF); });
    g.restore(); NOREC = nr;
  }
  function board(g, t) {
    if (t < T.cardCut - .05 || t >= WIPES[2].t + .02) return;
    var nr = NOREC, ls0 = t - T.cardCut, kin = eo(seg(t, T.cardCut - .05, T.cardCut + .3));
    var c = eio(seg(t, T.cmp - .1, T.cmp + .3)), bh = lerp(610, 200, c), y0 = lerp(-680, BY0, kin);
    NOREC = nr || kin < .999 || (c > 0 && c < 1);
    g.save(); g.translate(CX, y0 + bh / 2); g.rotate(-.005 + .0035 * Math.sin(TAU * ls0 / 3.1)); g.translate(-CX, -(y0 + bh / 2));
    /* shadow, aluminium frame, white surface with old marker ghosts */
    g.fillStyle = 'rgba(0,0,0,.45)'; rr(g, BX0 + 14, y0 + 18, BX1 - BX0, bh + 22, 10); g.fill();
    g.fillStyle = '#aeb8c4'; rr(g, BX0, y0, BX1 - BX0, bh, 10); g.fill();
    g.fillStyle = '#f3f5f1'; g.fillRect(BX0 + 12, y0 + 12, BX1 - BX0 - 24, bh - 24);
    g.save(); g.beginPath(); g.rect(BX0 + 12, y0 + 12, BX1 - BX0 - 24, bh - 24); g.clip();
    g.strokeStyle = 'rgba(60,80,110,.07)'; g.lineWidth = 6; g.lineCap = 'round';
    [[220, 60, 380, 40], [600, 150, 820, 120], [300, 300, 460, 340], [700, 430, 860, 460]].forEach(function (s) { g.beginPath(); g.moveTo(s[0], y0 + s[1]); g.quadraticCurveTo((s[0] + s[2]) / 2, y0 + s[1] - 30, s[2], y0 + s[3]); g.stroke(); });
    /* kraft tape label: what this is */
    g.save(); g.translate(BX0 + 40, y0 + 44); g.rotate(-.012); g.fillStyle = 'rgba(214,190,140,.95)'; g.fillRect(0, -26, 610, 52); g.restore();
    M2(g, 'FLORIDA STATUTES · s. 15.038', BX0 + 58, y0 + 44, 32, { col: INKB, ls: 1 });
    /* (1) and (2) word for word, marked as they're said; folded away after "saltwater mammal", leaving the history line */
    pageLines(g, LAW1, t, y0 + 105, 1 - c, -40 * c);
    pageLines(g, LAW2, t, y0 + 323, 1 - c, -40 * c);
    var hk = seg(t, T.sameW, T.sameW + .3);
    g.save(); NOREC = true;
    dline(g, [['History.—s. 1, ch. ', 0], ['75-75', hk, CORAL, true], ['.', 0]], DX, lerp(y0 + 535, y0 + 108, c), 40, '#3b3426');
    g.restore(); NOREC = nr || kin < .999 || (c > 0 && c < 1);
    M2(g, 'OUR COPY · FLSENATE.GOV', DX, y0 + bh - 38, 30, { col: '#6b7380', ls: 2 });
    g.restore();
    /* marker tray with the two markers */
    g.fillStyle = '#8f99a6'; g.fillRect(BX0 + 60, y0 + bh - 2, BX1 - BX0 - 120, 16);
    g.fillStyle = JTEAL; rr(g, BX0 + 120, y0 + bh - 14, 110, 16, 8); g.fill(); g.fillStyle = DORNG; rr(g, BX0 + 250, y0 + bh - 14, 110, 16, 8); g.fill();
    g.restore(); NOREC = nr;
  }
  var BRIDGE1 = "FLORIDA'S TWO SEA MAMMALS", BRIDGE2 = 'ONE IN THE NFL.', BRIDGE3 = "ONE ON GTA 6'S JERSEY.", BPX1 = 60, BPX2 = 54;
  function bline(g, s, y, px, col, k) {
    if (k <= 0) return; var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1); g.translate(CX, y + 24 * (1 - eo(k))); T2(g, s, 0, 0, px, { col: col, stroke: 10, scol: '#121318', max: 830 }); g.restore(); NOREC = nr;
  }
  function bridge(g, t) {
    if (t < T.cmp || t >= WIPES[2].t + .02) return;
    bline(g, BRIDGE1, 730, BPX1, CREAM, seg(t, T.cmp + .15, T.cmp + .4));
    bline(g, BRIDGE2, 800, BPX2, '#7fe3e8', seg(t, T.cmp + .3, T.cmp + .55));
    bline(g, BRIDGE3, 866, BPX2, SUN, seg(t, T.cmp + .45, T.cmp + .7));
    /* 1975 lands between the two jerseys on the word; it's pressed again, with its sound, in the pause after the line */
    stamp(g, '1975', CX, 1080, 104, t, T.yr0 - .25, CORAL, CREAM, -.06, T.yrK);
  }

  /* ---------- why: OUR clipboard. Rockstar hasn't explained; our read; the real jersey frame clipped on as a photo ---------- */
  function clipboard(g) {
    g.fillStyle = 'rgba(0,0,0,.45)'; rr(g, 156, 518, 780, 880, 30); g.fill();
    g.fillStyle = '#9b6b3c'; rr(g, 140, 500, 780, 880, 30); g.fill();
    g.fillStyle = 'rgba(255,255,255,.06)'; rr(g, 150, 510, 760, 30, 14); g.fill();
    g.fillStyle = PAPER; g.fillRect(175, 560, 710, 790);
    g.strokeStyle = 'rgba(31,165,150,.35)'; g.lineWidth = 2; for (var y = 700; y < 1340; y += 60) { g.beginPath(); g.moveTo(175, y); g.lineTo(885, y); g.stroke(); }
    g.fillStyle = 'rgba(226,54,127,.45)'; g.fillRect(245, 560, 3, 790);
    g.fillStyle = '#aab4c2'; rr(g, CX - 150, 470, 300, 110, 22); g.fill(); g.fillStyle = '#7d8796'; rr(g, CX - 110, 500, 220, 46, 16); g.fill();
    g.fillStyle = '#dfe5ec'; rr(g, CX - 140, 478, 280, 18, 9); g.fill();
  }
  function clipRot(t) { return -.012 + .008 * Math.sin(TAU * (t - WIPES[2].t) / 2.6); }
  function photo(g, t, box, rot, view, edge) {
    var px = box.x + box.w / 2, py = box.y + box.h / 2;
    g.save(); g.translate(px, py); g.rotate(rot); g.translate(-px, -py);
    g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(box.x - 4, box.y + 6, box.w + 24, box.h + 30);
    g.fillStyle = '#fffdf6'; g.fillRect(box.x - edge, box.y - edge, box.w + 2 * edge, box.h + 2 * edge);
    var map = crop(g, U.photo, t, box, view.cx, view.cy, view.sw, { br: 1.05 });
    g.restore();
    return map;
  }
  function whyBeat(g, t) {
    if (t < WIPES[2].t || t >= T.endCut + .5) return;
    var nr = NOREC, out = eio(seg(t, T.endCut + .05, T.endCut + .4));
    NOREC = nr || out > 0;
    g.save(); g.translate(CX - 1300 * out, 930); g.rotate(clipRot(t)); g.translate(-CX, -930);
    clipboard(g);
    g.save(); g.translate(CX + 10, 650); var wk = kn(t, at('why', 'rockstar'), .08) * kn(t, T.jerW, .06); g.scale(wk, wk); T2(g, 'WHY MANATEES?', 0, 0, 88, { col: INKB, max: 620 }); g.restore();
    stamp(g, "ROCKSTAR HASN'T EXPLAINED", CX + 10, 775, 50, t, T.hasW, CORAL, CREAM, -.035, T.hasK);
    var rk = seg(t, T.readT, T.readT + .2);
    if (rk > 0) {
      g.save(); g.globalAlpha *= clamp(rk * 3, 0, 1);
      tag(g, 'OUR READ', 290, 865, { px: 32, col: '#0f5f56', bg: '#e3f4f1', edge: JTEAL });
      g.translate(CX + 10, 935); var s = lerp(1.2, 1, eo(rk)); g.scale(s, s); T2(g, 'A DOLPHINS PARODY?', 0, 0, 64, { col: '#0f5f56', max: 620 });
      g.restore();
    }
    /* the real jersey frame, clipped to the board as a photo (it grows into the end card on the cut) */
    var pk = seg(t, T.onlyW - .15, T.onlyW + .15);
    if (pk > 0 && t < T.endCut) {
      var nr2 = NOREC; NOREC = nr2 || pk < .999;
      g.save(); g.globalAlpha *= clamp(pk * 3, 0, 1); g.translate(0, 80 * (1 - eo(pk)));
      var map = photo(g, t, PHOTOB, .03, { cx: 1270, cy: 470, sw: 1000 }, 14);
      var px = PHOTOB.x + PHOTOB.w / 2, py = PHOTOB.y + PHOTOB.h / 2;
      g.save(); g.translate(px, py); g.rotate(.03); g.translate(-px, -py);
      ringE(g, map, manAt(srcAbs(U.photo, t)), seg(t, T.jerW, T.jerW + .2), CORAL, 7, 8);
      fullCredit(g, U.photo, PHOTOB.y + 40, PHOTOB.x + 16);
      g.fillStyle = 'rgba(240,230,190,.75)'; g.save(); g.translate(PHOTOB.x + 30, PHOTOB.y - 10); g.rotate(-.5); g.fillRect(-50, -16, 100, 32); g.restore();
      g.save(); g.translate(PHOTOB.x + PHOTOB.w - 30, PHOTOB.y - 10); g.rotate(.5); g.fillRect(-50, -16, 100, 32); g.restore();
      g.restore();
      g.restore(); NOREC = nr2;
    }
    g.restore(); NOREC = nr;
  }

  /* ---------- end: the clipped photo grows into the hook's card (the real frame), pushes in on MANATEES under WOULD YOU WEAR IT?,
     then settles on frame 0's exact framing and the question becomes GTA 6'S FOOTBALL TEAM? again: the loop ---------- */
  function endBeat(g, t) {
    if (t < T.endCut || t >= DUR + 1) return;
    var nr = NOREC, m = eio(seg(t, T.endCut, T.endCut + .45)), r0 = .03 + clipRot(T.endCut);
    NOREC = nr || m < .999;
    var box = { x: lerp(PHOTOB.x, HOOKB.x, m), y: lerp(PHOTOB.y, HOOKB.y, m), w: lerp(PHOTOB.w, HOOKB.w, m), h: lerp(PHOTOB.h, HOOKB.h, m) };
    var pin = eio(seg(t, T.endCut + .1, T.endCut + 1.2)), pout = eio(seg(t, T.wearW + .5, T.seamIn));
    var v = { cx: lerp(lerp(1270, 1240, pin), 1150, pout), cy: lerp(lerp(470, 478, pin), 432, pout), sw: lerp(lerp(1000, 700, pin), 940, pout) };
    if (m >= 1) frameBox(g, box);
    var map = m >= 1 ? crop(g, U.photo, t, box, v.cx, v.cy, v.sw, { br: 1.05 }) : photo(g, t, box, r0 * (1 - m), v, lerp(14, 6, m));
    if (m >= 1) {
      ringE(g, map, manAt(srcAbs(U.photo, t)), seg(t, T.wearW, T.wearW + .2) * (1 - seg(t, T.seamIn - .35, T.seamIn - .05)), CORAL, 10, 22);
      var ck = seg(t, T.endCut + .45, T.endCut + .6) * (1 - seg(t, T.seamIn - .2, T.seamIn - .02));
      if (ck > 0) { NOREC = nr || ck < .999; g.save(); g.globalAlpha *= ck; fullCredit(g, U.photo, HOOKB.y + 46); g.restore(); }
    }
    NOREC = nr;
    var qk = seg(t, T.endCut + .15, T.endCut + .3), sk = seg(t, T.seamIn, T.seamIn + .12);
    if (qk > 0) titleTop(g, t, qk * (1 - sk), ['WOULD YOU', 'WEAR IT?']);
    if (sk > 0) titleTop(g, t, sk);
  }

  function props(g, t) {
    if (POSTERMODE) { hookBeat(g, t); titleTop(g, t, 1); return; }
    hookBeat(g, t); shownBeat(g, t); jerseys(g, t); bookBeat(g, t); board(g, t); bridge(g, t); whyBeat(g, t); endBeat(g, t);
    if (t < T.shownCut) titleTop(g, t, 1);
  }
  /* CAPTIONS: navy tape near the top of the safe box, phrase by phrase (hook and end have their own boards).
     A line never ends on a small word or inside a noun ("THE / DOLPHINS", "SEA / COW"): that word moves down. */
  var BREAK = {}, SPLIT = { shown: ['trailer,'], law: ['cow,'] }, WEAK = /^(the|a|an|one|sea|of|or|to|in|is|has|and|on|we)$/;
  var CAPS = (function () {
    var outc = [];
    VO.lines.forEach(function (l) {
      if (l.id === 'hook' || l.id === 'end') return;
      var cur = [], ws = l.words;
      ws.forEach(function (w, i) { cur.push(w); if ((/[.?!]["”]?$/.test(w.w) || (SPLIT[l.id] || []).indexOf(w.w.toLowerCase()) >= 0) && i < ws.length - 1) { cur.id = l.id; outc.push(cur); cur = []; } });
      if (cur.length) { cur.id = l.id; outc.push(cur); }
    });
    return outc.map(function (ws) { return { id: ws.id, t0: ws[0].t0, t1: ws[ws.length - 1].t1, s: ws[0].t0 - .04, words: ws }; });
  })();
  var STRESS = [], CAPY = 335, CUTS = [];
  function stressed(w) { for (var i = 0; i < STRESS.length; i++) if (Math.abs(STRESS[i] - w.t0) < .02) return true; return false; }
  function tq(t) { return (Math.floor(t * 30) + .5) / 30; }
  function captions(g, t) {
    t = tq(t);
    var c0 = null, ci = -1;
    CAPS.forEach(function (c, i) { if (t >= c.s) { c0 = c; ci = i; } });
    if (!c0) return;
    var nx = CAPS[ci + 1], ns = nx ? nx.s : T.endCut;
    var end = Math.min(c0.t1 + .55, ns - .02, T.endCut - .1);
    var s0 = c0.s; for (var bj = 0; bj < CUTS.length; bj++) if (CUTS[bj] > c0.s - .3 && CUTS[bj] < c0.s + .6) s0 = Math.max(s0, CUTS[bj] + .3);
    if (t < s0) return;
    for (var bi = 0; bi < CUTS.length; bi++) if (CUTS[bi] > s0 + .2) { end = Math.min(end, CUTS[bi] - .3); break; }
    if (t >= end) return;
    var k = cd(t, s0, 16), ko = 1 - seg(t, end - .06, end);
    g.save(); g.globalAlpha *= ko; cond(g, 'condensed'); var cpx = 70; font(g, cpx, 900); ls(g, 1); g.textBaseline = 'alphabetic';
    var words = c0.words, up = words.map(function (w) { return w.w.toUpperCase(); }), ws, gap, lines, lw, maxw = 800;
    function meas() { ws = up.map(function (u) { return g.measureText(u).width; }); gap = cpx * .26; }
    function lay() {
      lines = [[]]; var cw = 0;
      words.forEach(function (w, i) {
        var L = lines[lines.length - 1];
        if (L.length && cw + ws[i] > maxw) {
          var mv = [];
          while (L.length > 1 && WEAK.test(norm(words[L[L.length - 1]].w))) mv.unshift(L.pop());
          lines.push(mv); L = lines[lines.length - 1]; cw = 0; mv.forEach(function (j) { cw += ws[j] + gap; });
        }
        L.push(i); cw += ws[i] + gap;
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
      g.fillStyle = SUN; g.fillRect(x0, yb - 5, x1 - x0, 5);
      ln.forEach(function (i) {
        var w = words[i], nw = words[i + 1], cur = stressed(w) && t >= w.t0 - .03 && t < Math.min(w.t1 + .05, nw ? nw.t0 - .03 : 1e9) + .25;
        if (cur) { g.save(); g.fillStyle = SUN; g.fillRect(x - 6, y - cpx * .78, ws[i] + 12, cpx * .98); g.restore(); }
        g.fillStyle = cur ? INK : CREAM; g.fillText(up[i], x, y); x += ws[i] + gap;
      });
    });
    g.restore(); unst(g); ls(g, 0);
  }


  /* =====================================================================================================
     FRAME
     ===================================================================================================== */
  var POSTERMODE = false, STAGEC = '#1d1820';
  function stage(g) { g.fillStyle = STAGEC; g.fillRect(0, 0, W, H); }
  function railClip(g) { g.beginPath(); if (LIVE2.clip) g.rect(-40, 0, W + 80, BY1 + 20); else g.rect(-500, -500, 2080, BY1 + 520); g.clip(); }
  function plateLayer(g, t) {
    var u = CLIP.activePlate(t);
    if (!u) return;
    var k = seg(t, u.t0, u.t0 + .2) * (1 - seg(t, u.t1 - .2, u.t1));
    var dx = -50 * seg(t, u.t0, u.t1);
    g.save(); g.globalAlpha = k; g.translate(dx, 0); CLIP.plate(g, t, -30, 0, W + 110, H, { dim: .55, blur: 4 }); g.restore();
    /* every plate is credited where it shows, top left, under nothing */
    var ck = seg(t, u.t0 + .2, u.t0 + .35) * (1 - seg(t, u.t1 - .2, u.t1 - .05));
    if (ck > 0) { var nr = NOREC; NOREC = nr || ck < .999; g.save(); g.globalAlpha = ck; fullCredit(g, u, 1432); g.restore(); NOREC = nr; }
  }
  function frame(g, t) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    stage(g);
    if (LIVE2.bg) { g.drawImage(BG, 0, 0); plateLayer(g, t); }
    g.save(); railClip(g);
    props(g, t); g.restore();
    if (!POSTERMODE && LIVE.text) { captions(g, t); }
    if (LIVE2.bg) doorPull(g, t);
    if (LIVE.grain && NOISE && LIVE2.bg) { g.globalAlpha = .05; g.globalCompositeOperation = 'overlay'; var o = Math.floor(t * 24) * 37 % 256; g.fillStyle = g.createPattern(NOISE, 'repeat'); g.translate(-o, -o); g.fillRect(o, o, W, H); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  }
  function TEXTS(t) {
    var o = [];
    function Tx(id, text, a, b) { if (t >= a && t < b) o.push({ id: id, text: text, x0: 0, y0: 0, x1: 0, y1: 0 }); }
    var w1 = WIPES[1].t, w2 = WIPES[2].t;
      Tx('q1', "GTA 6'S", 0, T.shownCut); Tx('q2', 'FOOTBALL TEAM?', 0, T.shownCut);
    Tx('q1', "GTA 6'S", T.seamIn + .1, DUR + 1); Tx('q2', 'FOOTBALL TEAM?', T.seamIn + .1, DUR + 1);
    Tx('gta', 'GTA 6', .5, T.shownCut);
    Tx('frz', T.tcShort + ' · FREEZE FRAME', .5, T.shownCut);
    Tx('nm', 'MANATEES', T.ringS + .2, T.shownCut);
    Tx('says', 'THE JERSEY SAYS', T.lab0 + .1, T.shownCut);
    Tx('rs', 'ROCKSTAR', T.shownCut + .05, T.wideCut);
    Tx('tr', 'TRAILER 2', T.shownCut + .05, T.wideCut);
    Tx('tc', T.tcShort, T.shownCut + .05, T.wideCut);
    Tx('jas', 'JASON', T.jasA + .05, w1);
    Tx('drw', 'OUR DRAWING', w1 + .5, T.cardCut);
    Tx('gj', 'GTA 6 JERSEY', w1 + .55, T.cardCut);
    Tx('dol', 'MIAMI DOLPHINS', T.dolW + .2, T.cardCut);
    Tx('fl', 'FLORIDA STATUTES', T.bookLand + .1, T.cardCut);
    Tx('sec', 's. 15.038', T.lawW + .12, T.cardCut);
    Tx('tape', 'FLORIDA STATUTES · s. 15.038', T.cardCut + .3, w2);
    Tx('copy', 'OUR COPY · FLSENATE.GOV', T.cardCut + .3, w2);
    LAW1.concat(LAW2).forEach(function (ln, i) { Tx('s' + (i + 1), ln.map(function (p) { return p[0]; }).join(''), T.cardCut + .3, T.cmp + .05); });
    Tx('hist', 'History.—s. 1, ch. 75-75.', T.cardCut + .3, w2);
    Tx('drw2', 'OUR DRAWING', T.cmp + .4, w2);
    Tx('br1', BRIDGE1, T.cmp + .2, w2);
    Tx('br2', BRIDGE2, T.cmp + .45, w2);
    Tx('br3', BRIDGE3, T.cmp + .6, w2);
    Tx('dol2', 'MIAMI DOLPHINS', T.cmp + .4, w2); Tx('gj2', 'GTA 6 JERSEY', T.cmp + .4, w2);
    Tx('yr', '1975', T.yr0 - .1, w2);
    Tx('why', 'WHY MANATEES?', w2 + .3, T.endCut + .2);
    Tx('rsn', "ROCKSTAR HASN'T EXPLAINED", T.hasW + .15, T.endCut + .2);
    Tx('read', 'OUR READ', T.readT + .15, T.endCut + .2);
    Tx('par', 'A DOLPHINS PARODY?', T.readT + .15, T.endCut + .2);
    Tx('fin1', 'WOULD YOU', T.endCut + .3, T.seamIn + .05); Tx('fin2', 'WEAR IT?', T.endCut + .3, T.seamIn + .05);
    return o;
  }

  /* ---------- times, clips and sound events, all from the voice ---------- */
  function initTimes() {
    /* sound: every hit sits in a pause of the voice track (vo/vad.js), 0.14-0.15 s clear of it with its whole body; a beat with no
       pause near it stays silent. The visual hit moves to where its sound is. */
    var c0 = G('c0', 3.64, 'knock', .2, .7, .14), c1 = G('c1', start('miami') - .3, 'knock', .2, .7, .14), c2 = G('c2', start('why') - .3, 'knock', .2, .7, .14);
    T.hookNameY = 1215; T.ringS = at('hook', '6'); T.manW = at('hook', 'manatees');
    T.lab0 = T.ringS + .55;   /* THE JERSEY SAYS: once the chip has settled (silent: no pause near it) */
    T.shownCut = c0 + .02; T.trW = at('shown', 'trailer'); T.twoW = at('shown', 'second');
    T.wideCut = T.shownCut + 2.1; T.jasW = at('shown', 'jason'); T.jasA = T.wideCut;
    var w1 = c1 + .02, w2 = c2 + .02;
    T.miaW = at('miami', 'miami'); T.dolW = G('dol', lastw('miami') + .4, 'stamp', .3, .6, .15);
    T.bookLand = G('book', lastw('twist') + .4, 'thud', .3, .9, .15); T.bookIn = T.bookLand - .3;
    T.lawW = at('twist2', 'florida'); T.bothW = at('twist2', 'both'); T.animW = at('twist2', 'animals');
    T.cardCut = G('card', lastw('twist2') + .5, 'thud', .3, .6, .15);
    T.flip = G('flip', lastw('law') + .4, 'tick', .25, 1.6, .14); T.dolW2 = at('law2', 'dolphin');
    T.cmp = at('law2', 'mammal') + .1; T.sameW = at('law2', 'same'); T.yr0 = at('law2', '1975'); T.yrK = G('yr', lastw('law2') + .55, 'stamp', .4, .7, .15);
    T.hasW = at('why', 'hasnt'); T.hasK = G('has', lastw('why') + .35, 'stamp', .3, .6, .15); T.readT = at('why', 'explained'); T.onlyW = at('why2', 'only'); T.jerW = at('why2', 'jersey');
    T.endCut = G('ec', lastw('why2') + .2, 'knock', .3, .6, .14);
    T.wouldW = at('end', 'would'); T.wearW = at('end', 'wear');
    T.seamIn = G('seam', DUR - .3, 'thud', .1, .6, .15);
    WIPES = [{ t: T.shownCut, hold: 0 }, { t: w1, hold: .05 }, { t: w2, hold: 0 }];
    var MT = 'rgba(31,165,150,1)', DT = DORNG;
    LAW1 = [
      [['(1) The ', 0], ['manatee', at('law', 'manatee'), MT, true], [', also commonly', 0]],
      [['known as the ', 0], ['sea cow', at('law', 'sea'), MT], [', is hereby', 0]],
      [['designated the Florida ', 0], ['state', at('law', 'state'), MT]],
      [['marine mammal', at('law', 'marine'), MT], ['.', 0]]];
    LAW2 = [
      [['(2) The porpoise, also commonly', 0]],
      [['known as the ', 0], ['dolphin', at('law2', 'dolphin'), DT, true], [', is hereby', 0]],
      [['designated as the Florida ', 0], ['state', at('law2', 'state'), DT]],
      [['saltwater mammal', at('law2', 'saltwater'), DT], ['.', 0]]];
    /* the statute's widest line sets the type size (never under 40 px), inside the board's 720 px */
    var m = mk(4, 4).getContext('2d'); dfont(m, 44); var mw = 0;
    LAW1.concat(LAW2).forEach(function (L) { mw = Math.max(mw, m.measureText(L.map(function (p) { return p[0]; }).join('')).width); });
    DF = Math.max(40, Math.min(42, Math.floor(44 * 700 / mw)));
    /* the bridge lines: >= 48 px inside 830 px */
    BPX1 = 60; while (tw(BRIDGE1, BPX1) > 830 && BPX1 > 48) BPX1 -= 1;
    BPX2 = 54; while (Math.max(tw(BRIDGE2, BPX2), tw(BRIDGE3, BPX2)) > 830 && BPX2 > 48) BPX2 -= 1;
    CLIP.reset();
    U.hook = CLIP.use('jersey', 0, T.shownCut, { from: HOLDF, freeze: 0, zoom: [1, 1], note: 'hook: Trailer 2 1:58.92, one sharp frame held (FREEZE FRAME tag) with a 1.0-1.12x push: the MANATEES jersey next to Jason; MANATEES ringed on "6", a MANATEES chip pinned to it by 0.7 s, under GTA 6\'S FOOTBALL TEAM?' });
    T.tcShort = (function (s) { var mm = Math.floor(s / 60), ss = Math.floor(s - mm * 60); return mm + ':' + (ss < 10 ? '0' : '') + ss; })(srcFrame(U.hook, 0));
    CLIP.use('jersey', T.shownCut, T.wideCut, { plate: true, from: HOLDF, freeze: 0, zoom: [1.25, 1.1], focus: [.62, .5], note: 'background plate: the same Trailer 2 frame, blurred and dimmed .55 under our TRAILER 2 / 1:58 hang tag (the tag names the footage behind it)' });
    U.wide = CLIP.use('jersey', T.wideCut, w1, { from: 0, speed: 1, freeze: .69, zoom: [1, 1], note: 'shown: the same shot wide at real speed, then held on its last frame; the jersey ringed, JASON chip on Jason (white tee) for 1.2 s; the wearer is not named' });
    U.photo = CLIP.use('jersey', T.onlyW - .15, DUR + .02, { from: HOLDF, freeze: 0, zoom: [1, 1], note: 'why + end: the held frame clipped to our clipboard as a photo, MANATEES ringed on "jersey"; on the cut it grows into the end card (WOULD YOU WEAR IT?) and settles on frame 0\'s framing for the loop' });
    var kd = 4.6;
    CLIP.use('keys', T.cardCut, T.cardCut + kd, { plate: true, from: 0, speed: Math.floor(.98 / kd * 100) / 100, zoom: [1.1, 1.0], focus: [.45, .5], note: 'background plate: in-game Leonida Keys aerial (Rockstar, Only in Leonida), dimmed .55 under our whiteboard, credited on screen' });
    CUTS = [T.shownCut, T.wideCut, w1, T.cardCut, w2, T.endCut];
    STRESS = [at('shown', 'trailer'), at('shown', 'jason'), at('miami', 'dolphins'), at('twist', 'twist'), at('twist2', 'both'), at('law', 'manatee'), at('law', 'cow'), at('law', 'marine'), at('law2', 'dolphin'), at('law2', 'saltwater'), at('law2', '1975'), at('why', 'hasnt'), at('why2', 'jersey')];
    EV.sort(function (a, b) { return a.t - b.t; });
  }
  function render(t, samples, shutter, fps) {
    t = clamp(t, 0, DUR); samples = samples || 1;
    if (wiping(t)) samples = Math.min(samples, 4);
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
    function thud(t, g) { var o = osc2('sine', 140, t, t + .22, [[t, 0], [t + .004, .4 * g], [t + .18, 0]]); o.frequency.exponentialRampToValueAtTime(55, t + .16); nband(t, t + .06, 1200, 600, .12 * g, .01 * g, .8); }
    /* the time bonus: a small two-tone bell, short */
    function ding(t, g) { osc2('sine', 1568, t, t + .3, [[t, 0], [t + .003, .16 * g], [t + .26, 0]], .1); osc2('sine', 2349, t + .045, t + .3, [[t + .045, 0], [t + .048, .12 * g], [t + .28, 0]], -.1); tick(t, g * .6, 4200); }
    /* the target pull: a trolley zipping along the wire, then a paper flap */
    function zip(t, g) { nband(t, t + .24, 900, 3400, .02 * g, .12 * g, 3, 0); nband(t + .2, t + .26, 500, 300, .14 * g, .01 * g, .9); }
    function pen(t, g) { for (var k = 0; k < 9; k++) nband(t + k * .05, t + k * .05 + .04, 2400 + 300 * Math.sin(k), 3200, .05 * g, .02 * g, 2.5); }
    function stampS(t, g) { thud(t, g * 1.1); nband(t, t + .05, 2500, 1500, .3 * g, .02 * g, 1.1); tick(t, g, 2000); }
    function slam(t, g) { thud(t, g); tick(t, g, 1800); nband(t, t + .04, 3000, 2000, .2 * g, .02 * g, 1); }
    /* a locker door shutting: a short low knock with a metal edge, silent by +0.1 s */
    function knock(t, g) { var o = osc2('sine', 190, t, t + .1, [[t, 0], [t + .003, .42 * g], [t + .08, 0]]); o.frequency.exponentialRampToValueAtTime(80, t + .07); nband(t, t + .045, 1400, 900, .12 * g, .01 * g, 6); tick(t, g * .8, 2200); }
    var LEVEL = { zip: 6, thud: 3, tick: 2, stamp: 3, slam: 3, pen: 2, ding: 3, knock: 3 };
    /* trims (dB), measured on the final mix against the neighbouring words (50 ms RMS peak); target every hit 6-14 dB under the words */
    var TRIM = window.SFX_TRIM || {};
    var TYPE_DB = { zip: -8, thud: -12, tick: -10, stamp: -11, slam: -8, pen: -10, ding: -8, knock: -8 };
    EV.forEach(function (e) {
      var g = (e.g == null ? 1 : e.g) * (LEVEL[e.type] || 1) * Math.pow(10, ((TRIM[e.id] || 0) + (TYPE_DB[e.type] || 0)) / 20);
      ({ zip: zip, thud: thud, tick: tick, stamp: stampS, slam: slam, pen: pen, ding: ding, knock: knock })[e.type](e.t, g);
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
    var fonts = ['900 84px Archivo', '800 84px Archivo', '700 84px Archivo', '700 40px "Geist Mono"'];
    return Promise.all([CLIP.load('clips.json')].concat(fonts.map(function (f) { return document.fonts.load(f, 'Aa0?“…→+&\'×·–'); }))).then(function () { return document.fonts.ready; }).then(function () {
      BG = buildBG(); EV.length = 0; initTimes();
      window.FILM.POSTER = 1.2 + 1 / 120;
      window.FILM.SHOTS = [
        { id: 'hook', name: "GTA 6's football team?", t0: 0, t1: start('shown') },
        { id: 'shown', name: 'Trailer 2, next to Jason', t0: start('shown'), t1: start('miami') },
        { id: 'miami', name: 'Real Miami: Dolphins', t0: start('miami'), t1: start('twist') },
        { id: 'twist', name: 'One Florida law', t0: start('twist'), t1: start('law') },
        { id: 'law', name: 'State marine mammal', t0: start('law'), t1: start('law2') },
        { id: 'law2', name: 'Same law, 1975: two sea mammals', t0: start('law2'), t1: start('why') },
        { id: 'why', name: "Rockstar hasn't explained", t0: start('why'), t1: start('end') },
        { id: 'end', name: 'Would you wear it?', t0: start('end'), t1: DUR }];
      window.READY = true;
    });
  }
  window.FILM = { bare: function () { ctx.setTransform(1, 0, 0, 1, 0, 0); stage(ctx); }, W: W, H: H, DUR: DUR, POSTER: 0, SLUG: 'gta-manatees', SHOTS: [], init: init, render: render, frame: frame, LIVE: LIVE, LIVE2: LIVE2, T: T, GT: GT };
  window.BOUNDS_RUN = function (step) {
    BOUNDS = []; var o = {};
    for (var t = 0; t <= DUR + 1e-6; t += step || 1 / 15) { CURT = t; POSTERMODE = false; frame(ctx, t); }
    BOUNDS.forEach(function (b) { var r = o[b.text] || (o[b.text] = { text: b.text, from: b.t, to: b.t, x0: b.x0, x1: b.x1, y1: b.y1, n: 0 }); r.to = b.t; r.n++; r.x0 = Math.min(r.x0, b.x0); r.x1 = Math.max(r.x1, b.x1); r.y1 = Math.max(r.y1, b.y1); });
    BOUNDS = null; return Object.keys(o).map(function (k) { return o[k]; });
  };
  window.DUR = DUR; window.EV = EV; window.TEXTS = TEXTS; window.SCORE = SCORE; window.READY = false;
  window.render = function (t, s, sh, fps) { render(t, s, sh, fps); };
})();
