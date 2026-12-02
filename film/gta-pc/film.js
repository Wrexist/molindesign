/* "PC waits": GTA 6, Delta #8. Rebuilt 2026-12-02 (jury 2026-11-28 r2: "a rebuild, not another patch").
   A vertical film written in code, narrated first and cut to the voice: every beat is keyed to a word time from
   vo/vo.js (window.VO) with at(id, word). Pure function of t. Contract: window.FILM, DUR, render(t), READY, EV, TEXTS(t), SCORE(ctx).
   The prop: a paper day-calendar per game, one printed tile per day of PC waiting, seven days to a column (one week).
   Each wait unrolls from its own paper roll, to scale (10 px per week): GTA 3, Vice City, San Andreas and GTA 4 are short
   strips (210 / 196 / 224 / 217 days, all before a dashed 8 MONTHS line); GTA 5's runs 82 weeks (574 days) and the camera
   pushes in and rides its leading edge until it lands on APR 14, 2015, where 574 DAYS slams; then it pans down to
   Red Dead 2 (375 days, just past 1 YEAR) and to GTA 6's roll, which has not unrolled at all.
   Frame 0: official GTA VI Trailer 2 footage under GTA 6 and our platform stack (PS5 ✓ · XBOX ✓ · PC ?); NOT LISTED on "Not".
   Footage (SAFE-EDIT rules 7, 11): muted official Rockstar video, each use under 5 s, ranges in clips.json; plates dimmed
   behind the paper and credited on screen. Our own flat shapes, no logos or key art, no music. */
(function () {
  'use strict';
  var W = 1080, H = 1920, VO = window.VO, DUR = VO.dur, CX = 510;
  var BG = '#0b0820', CREAM = '#fbf0ea';
  var HOT = '#ff4fa3', TEAL = '#19d3c5', ORG = '#ff8a3d';
  var PURP = '#241250', PURP2 = '#160b36', PAPER = '#fbf0ea', INK = '#0b0820';
  var DISP = 'Archivo';

  /* ---------- math ---------- */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function eo(k) { return k >= 1 ? 1 : 1 - Math.pow(2, -10 * k); }
  function eio(k) { return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function spring(dt, f, z) {
    if (dt <= 0) return 0;
    var w = 2 * Math.PI * f, wd = w * Math.sqrt(1 - z * z);
    return 1 - Math.exp(-z * w * dt) * (Math.cos(wd * dt) + z * w / wd * Math.sin(wd * dt));
  }
  function sp(t, a, f, z) { return spring(t - a, f || 2.4, z || .85); }
  function pop(t, a, f, z) { return clamp(sp(t, a, f || 3, z || .85), 0, 1.04); }
  function fin(t, a, f) { return clamp(sp(t, a, f || 3) * 2, 0, 1); }
  function knock(t, a, f, d) { if (t < a) return 0; var u = t - a; return Math.exp(-u * (d || 7)) * Math.sin(u * (f || 22)); }
  function kn(t, a) { return a == null ? 1 : 1 + Math.max(0, knock(t, a, 16, 6)) * .08; }
  function pin(t, a) { return lerp(1.15, 1, clamp(pop(t, a, 3.2), 0, 1)); }
  function out(t, a, d) { return 1 - seg(t, a - (d || .25), a); }
  function qt(t) { return (Math.floor(t * 30) + .5) / 30; }
  function strHash(s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h; }

  /* ---------- the voice is the timeline ---------- */
  var LINE = {}, ORDER = []; VO.lines.forEach(function (l) { LINE[l.id] = l; ORDER.push(l.id); });
  function norm(w) { return w.toLowerCase().replace(/[^a-z0-9%]/g, ''); }
  function find(id, word, nth) {
    var l = LINE[id], n = nth || 0; if (typeof word === 'number') return l.words[word];
    for (var i = 0; i < l.words.length; i++) if (norm(l.words[i].w) === norm(word) && n-- === 0) return l.words[i];
    throw new Error('no word "' + word + '" in line ' + id);
  }
  function at(id, word, nth) { return find(id, word, nth).t0; }
  function end(id) { return LINE[id].t1; }
  function start(id) { return LINE[id].t0; }

  /* ---------- the SFX gate: hits sit in pauses, clear of where the voice really sounds (vo/vad.js) ---------- */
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
  var BODY = { clack: .1, tick: .03, stamp: .16, tear: .22, blip: .16, pop: .12, swish: .26, whoosh: .2, paper: .2 };
  function nearGap(t, type, m) {
    var body = BODY[type] || .12, best = null;
    free(m || (window.VAD ? .15 : .2)).forEach(function (f) {
      var lo = f[0], hi = f[1] - body; if (hi < lo) return;
      var c = clamp(t, lo, hi); if (best === null || Math.abs(c - t) < Math.abs(best - t)) best = c;
    });
    return best;
  }
  var GT = {}, EV = [];
  function G(id, t, type, tol, gain, extra) {
    var n = nearGap(t, type, extra && extra.m);
    if (n !== null && Math.abs(n - t) <= (tol == null ? .35 : tol)) { GT[id] = n; var e = { t: n, type: type, g: gain == null ? 1 : gain, id: id }; if (extra) for (var k in extra) e[k] = extra[k]; EV.push(e); }
    else GT[id] = t;
    return GT[id];
  }
  function vadEndBefore(t, from) { var ve = from; (window.VAD || []).forEach(function (v) { if (v[0] < t - .2 && v[1] > ve) ve = v[1]; }); return ve; }
  function after(id) { var i = ORDER.indexOf(id), nx = ORDER[i + 1]; return vadEndBefore(nx ? start(nx) : DUR, end(id) - .6) + .155; }

  /* ---------- canvas + safe-area check ---------- */
  var cv, ctx, tmp, tctx, acc, actx, LIVE = { grain: true, text: true };
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  var BOUNDS = null, INCOMING = false, CURT = 0, SAFE = { x0: 90, x1: 930, y1: 1450 };
  function recBox(g, x0, y0, x1, y1, text) {
    if (!BOUNDS || INCOMING || (g !== ctx && g !== tctx) || g.globalAlpha < .05) return;
    var m = g.getTransform(), xs = [], ys = [];
    [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].forEach(function (p) { xs.push(m.a * p[0] + m.c * p[1] + m.e); ys.push(m.b * p[0] + m.d * p[1] + m.f); });
    var a = Math.min.apply(null, xs), b = Math.max.apply(null, xs), c = Math.max.apply(null, ys);
    if (a < SAFE.x0 - .5 || b > SAFE.x1 + .5 || c > SAFE.y1 + .5) BOUNDS.push({ t: CURT, text: text, x0: Math.round(a), x1: Math.round(b), y1: Math.round(c) });
  }
  function watch(g) {
    var orig = g.fillText;
    g.fillText = function (str, x, y) {
      if (BOUNDS) { var mm = this.measureText(str); recBox(this, x - mm.actualBoundingBoxLeft, y - mm.actualBoundingBoxAscent, x + mm.actualBoundingBoxRight, y + mm.actualBoundingBoxDescent, str); }
      return orig.apply(this, arguments);
    };
  }

  /* ---------- primitives (setting ctx.font resets fontStretch: font() re-applies it) ---------- */
  function font(g, px, wt, fam) { g.font = (wt || 800) + ' ' + px + 'px ' + (fam || DISP); if (g.__st) try { g.fontStretch = g.__st; } catch (e) {} }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); }
  function ls(g, px) { try { g.letterSpacing = px + 'px'; } catch (e) {} }
  function wide(g) { try { g.fontStretch = 'expanded'; } catch (e) {} }
  function cond(g) { g.__st = 'extra-condensed'; try { g.fontStretch = 'extra-condensed'; } catch (e) {} }
  function chip(g, text, x, y, o) {
    o = o || {}; var px = o.px || 64, a = o.a == null ? 1 : o.a, s = o.s == null ? 1 : o.s;
    if (a <= 0 || s <= 0) return 0;
    g.save(); if (o.cond) cond(g);
    font(g, px, o.wt, o.fam); ls(g, o.ls || 0);
    var tw = g.measureText(text).width, pad = o.pad == null ? px * .32 : o.pad;
    while (o.maxw && tw + pad * 2 > o.maxw && px > 36) { px -= 2; font(g, px, o.wt, o.fam); tw = g.measureText(text).width; pad = o.pad == null ? px * .32 : o.pad; }
    var w = o.w || tw + pad * 2, h = o.h || px * 1.28;
    g.globalAlpha *= clamp(a, 0, 1); g.translate(x, y); if (o.rot) g.rotate(o.rot); g.scale(s, s);
    if (o.bg || o.line) recBox(g, -w / 2, -h / 2, w / 2, h / 2, '[chip] ' + text);
    if (o.bg) { if (o.shadow !== false) { rr(g, -w / 2 + 6, -h / 2 + 9, w, h, o.r == null ? h * .26 : o.r); g.fillStyle = 'rgba(0,0,0,.35)'; g.fill(); } rr(g, -w / 2, -h / 2, w, h, o.r == null ? h * .26 : o.r); g.fillStyle = o.bg; g.fill(); }
    if (o.line) { if (o.fill) { rr(g, -w / 2, -h / 2, w, h, o.r == null ? h * .26 : o.r); g.fillStyle = o.fill; g.fill(); } rr(g, -w / 2, -h / 2, w, h, o.r == null ? h * .26 : o.r); g.strokeStyle = o.line; g.lineWidth = o.lw || 3; if (o.dash) g.setLineDash(o.dash); g.stroke(); g.setLineDash([]); }
    g.fillStyle = o.fg || (o.bg ? BG : CREAM); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, 0, px * .04); g.restore(); g.__st = null;
    return w;
  }
  function credit(g, text, x, y, a, col) {
    if (a <= 0) return;
    g.save(); g.globalAlpha *= clamp(a, 0, 1); cond(g); font(g, 38, 700); ls(g, 2); g.textAlign = 'center'; g.textBaseline = 'middle';
    var w = g.measureText(text).width;
    rr(g, x - w / 2 - 18, y - 27, w + 36, 54, 12); g.fillStyle = 'rgba(11,8,32,.94)'; g.fill();
    g.strokeStyle = 'rgba(251,240,234,.28)'; g.lineWidth = 2; g.stroke();
    g.fillStyle = col || CREAM; g.fillText(text, x, y + 2); g.restore(); g.__st = null;
  }
  function txt(g, text, x, y, o) {
    o = o || {}; var a = o.a == null ? 1 : o.a; if (a <= 0) return;
    var px = Math.max(36, o.px || 40);
    g.save(); g.globalAlpha *= clamp(a, 0, 1); if (o.cond !== false) cond(g); font(g, px, o.wt || 900); ls(g, o.ls == null ? 1 : o.ls);
    g.textAlign = o.align || 'left'; g.textBaseline = 'middle';
    if (o.s && o.s !== 1) { g.translate(x, y); g.scale(o.s, o.s); g.translate(-x, -y); }
    if (o.shadow !== false) { g.fillStyle = 'rgba(0,0,0,.55)'; g.fillText(text, x + 3, y + 4); }
    g.fillStyle = o.col || CREAM;
    g.fillText(text, x, y); g.restore(); g.__st = null;
  }
  function textW(text, px, wt, c) { var g = tctx; g.save(); if (c !== false) cond(g); font(g, px, wt || 900); ls(g, 1); var w = g.measureText(text).width; g.restore(); g.__st = null; return w; }
  /* rubber stamp: worn ink (seeded speckle), slammed */
  var STEX = {};
  function stampTex(text, col, px) {
    var key = text + col + px; if (STEX[key]) return STEX[key];
    var m = mk(4, 4).getContext('2d'); font(m, px, 900); ls(m, 4);
    var lw = m.measureText(text).width, pad = px * .4, h = px * 1.25, w = lw + pad * 2, c = mk(Math.ceil(w + 16), Math.ceil(h + 16)), g = c.getContext('2d');
    g.translate(8, 8); g.strokeStyle = col; g.fillStyle = col;
    g.lineWidth = Math.max(4, px * .085); rr(g, 2, 2, w - 4, h - 4, px * .14); g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'middle'; font(g, px, 900); ls(g, 4); g.fillText(text, w / 2, h / 2 + px * .05);
    var r = mulberry(strHash(key)), n = Math.floor(w * h / 120);
    g.globalCompositeOperation = 'destination-out';
    for (var i = 0; i < n; i++) { g.globalAlpha = .35 + r() * .65; g.beginPath(); g.arc(r() * w, r() * h, .6 + r() * 2.2, 0, 6.283); g.fill(); }
    g.globalCompositeOperation = 'destination-over'; g.globalAlpha = .92; g.fillStyle = BG; rr(g, 2, 2, w - 4, h - 4, px * .14); g.fill();
    c.w = w + 16; c.h = h + 16; STEX[key] = c; return c;
  }
  /* a stamp at (x, y), scaled by s; slams in at t0 (lands on that frame), lifts off after t1 */
  function stampAt(g, text, x, y, s, t, t0, t1, px, col, rot) {
    if (t < t0 || t > t1 + .3) return;
    var c = stampTex(text, col, px), k = sp(t, t0, 3.4, .8), sc = s * lerp(1.12, 1, clamp(k * 1.4, 0, 1)), al = (1 - seg(t, t1, t1 + .3));
    g.save(); g.globalAlpha *= al; g.translate(x, y); g.rotate(rot); g.scale(sc, sc);
    g.save(); g.globalAlpha *= .35; g.drawImage(c, -c.w / 2 + 8, -c.h / 2 + 10); g.restore();
    g.drawImage(c, -c.w / 2, -c.h / 2);
    recBox(g, -c.w / 2 + 8, -c.h / 2 + 8, c.w / 2 - 8, c.h / 2 - 8, text);
    g.restore();
  }
  function bigQ(g, x, y, px, a, t, col) {
    if (a <= 0) return;
    var s = 1 + .06 * Math.sin(t * 5.2);
    g.save(); g.globalAlpha *= clamp(a, 0, 1); g.translate(x, y); g.scale(s, s); font(g, px, 900); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillText('?', px * .04, px * .06); g.fillStyle = col || HOT; g.fillText('?', 0, 0); g.restore();
  }

  /* =====================================================================================================
     FRAME 0 · GTA 6 over the game (Trailer 2), our platform stack: PS5 ✓ · XBOX ✓ · PC ?, NOT LISTED on "Not".
     Five words on frame 0 (GTA 6 · PS5 · XBOX · PC); the clip credit waits until 2.0 s.
     ===================================================================================================== */
  var T = {}, U = {};
  var ROWY = [1080, 1190, 1300], ROWH = 92;
  function fullBleed(g, t, u, dim) {
    if (!u || !window.CLIP || !CLIP.manifest() || window.NOPLATE) return;
    CLIP.draw(g, t, 0, 0, W, H, u);
    g.fillStyle = 'rgba(11,8,32,' + dim + ')'; g.fillRect(0, 0, W, H);
    var gr = g.createLinearGradient(0, 0, 0, 640); gr.addColorStop(0, 'rgba(11,8,32,.97)'); gr.addColorStop(.42, 'rgba(11,8,32,.9)'); gr.addColorStop(1, 'rgba(11,8,32,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, 640); /* jury r3 fix 11: the car's dome light read as a ghost glyph under the progress bar */
  }
  function title(g, t, s) {
    g.save(); g.translate(CX, 520); g.scale(s, s); var px = 196; font(g, px, 900); wide(g); ls(g, 2);
    while (g.measureText('GTA 6').width > 780 && px > 120) { px -= 4; font(g, px, 900); wide(g); }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillText('GTA 6', 7, 10); g.fillStyle = CREAM; g.fillText('GTA 6', 0, 0); g.restore();
    recBox(g, 140, 450, 880, 590, 'GTA 6');
  }
  /* the stack: o.nl = NOT LISTED time (null = not yet), o.drop = when the PC row knocks down a notch */
  function stack(g, t, o) {
    var NM = ['PS5', 'XBOX'];
    for (var j = 0; j < 2; j++) {
      var y = ROWY[j], b = .5 + .5 * Math.sin(t * 2.2 + j * 1.3);
      g.save(); rr(g, 150 + 5, y - ROWH / 2 + 8, 720, ROWH, 16); g.fillStyle = 'rgba(0,0,0,.35)'; g.fill();
      rr(g, 150, y - ROWH / 2, 720, ROWH, 16); g.fillStyle = TEAL; g.fill();
      g.globalAlpha = .18 * b; rr(g, 150, y - ROWH / 2, 720, ROWH, 16); g.fillStyle = CREAM; g.fill(); g.restore();
      txt(g, NM[j], 190, y + 2, { px: 64, col: BG, ls: 3, shadow: false });
      txt(g, '✓', 830, y + 2, { px: 64, col: BG, align: 'right', shadow: false, cond: false });
    }
    var y2 = ROWY[2], dk = o.drop == null ? 0 : sp(t, o.drop, 2.2, .45), rot = .045 * dk, dy = 10 * dk;
    g.save(); g.translate(150, y2 - ROWH / 2); g.rotate(rot); g.translate(-150, -(y2 - ROWH / 2) - dy * 0);
    g.translate(0, dy);
    rr(g, 150, y2 - ROWH / 2, 720, ROWH, 16); g.fillStyle = 'rgba(11,8,32,.88)'; g.fill();
    g.setLineDash([22, 13]); g.lineDashOffset = -t * 30; g.strokeStyle = HOT; g.lineWidth = 6; g.stroke(); g.setLineDash([]);
    txt(g, 'PC', 190, y2 + 2, { px: 64, ls: 3 });
    var qa = o.nl == null ? 1 : 1 - seg(t, o.nl - .05, o.nl + .05);
    bigQ(g, 330, y2 + 2, 76, qa, t);
    if (o.nl != null) stampAt(g, 'NOT LISTED', 610, y2 + 2, 1, t, o.nl, 1e9, 60, HOT, -.05);
    g.restore();
  }
  function rigScene(g, t, home) {
    fullBleed(g, home ? 0 : t, U.hook, .58);
    title(g, t, 1);
    if (!home) chip(g, 'OUT NOW', CX, 662, { px: 46, wt: 900, cond: true, bg: CREAM, fg: BG, a: fin(t, T.out), s: pin(t, T.out), shadow: false, ls: 3 });
    stack(g, t, home ? {} : { nl: T.nl, drop: GT.pcdrop });
    if (!home && U.hook) { g.save(); g.globalAlpha *= seg(t, 2.0, 2.2); CLIP.credit(g, U.hook, 110, 1430, '700 30px "Geist Mono", monospace'); g.restore(); }
  }

  /* =====================================================================================================
     THE BOARD · one world under one camera: the re-created page card (top), then the paper calendars.
     World units: 10 px per week column, 7 day tiles per column; cam {x, y, z} maps world → screen.
     ===================================================================================================== */
  var X0 = 100, PW = 10, SH = 68;
  function dayOf(y, m, d) { return Date.UTC(y, m, d) / 864e5; }
  function months(y, m, d, days) { /* day offsets of every 1st of the month inside the wait */
    var o = [], d0 = dayOf(y, m, d), yy = y, mm = m + 1;
    for (;;) { if (mm > 11) { mm = 0; yy++; } var k = dayOf(yy, mm, 1) - d0; if (k >= days) break; o.push({ k: k, jan: mm === 0, y: yy }); mm++; }
    return o;
  }
  var ROWS = [
    { id: 'g3', name: 'GTA 3', days: 210, y: 560, m: months(2001, 9, 23, 210) },
    { id: 'vc', name: 'VICE CITY', days: 196, y: 685, m: months(2002, 9, 29, 196) },
    { id: 'sa', name: 'SAN ANDREAS', days: 224, y: 810, m: months(2004, 9, 26, 224) },
    { id: 'g4', name: 'GTA 4', days: 217, y: 935, m: months(2008, 3, 29, 217) },
    { id: 'g5', name: 'GTA 5 · 2013', days: 574, y: 1065, m: months(2013, 8, 17, 574) },
    { id: 'rd', name: 'RED DEAD 2 · 2018', days: 375, y: 1195, m: months(2018, 9, 26, 375) },
    { id: 'g6', name: 'GTA 6 · NOV 19, 2026', days: 0, y: 1325, m: [] }
  ];
  var RW = {}; ROWS.forEach(function (r) { RW[r.id] = r; });
  function colX(k) { return X0 + Math.floor(k / 7) * PW; }
  function stripEnd(r, n) { return X0 + Math.ceil(n / 7) * PW; }
  var X8 = X0 + 243.5 / 7 * PW, X1Y = X0 + 365 / 7 * PW;           /* 8 months = 243.5 days; 1 year = 365 days */

  /* ---------- camera ---------- */
  var CAM = { x: 510, y: -50, z: 1 }, MOVES = [];
  function camAt(t) {
    var c = { x: 510, y: -50, z: 1 };
    for (var i = 0; i < MOVES.length; i++) {
      var m = MOVES[i]; if (t < m.t0) break;
      var to = typeof m.to === 'function' ? m.to(Math.min(t, m.t1)) : m.to, k = m.blend ? eio(seg(t, m.t0, m.t0 + m.blend)) : eio(seg(t, m.t0, m.t1));
      c = { x: lerp(c.x, to.x, k), y: lerp(c.y, to.y, k), z: lerp(c.z, to.z, k) };
    }
    return c;
  }
  function S2(wx, wy) { return [(wx - CAM.x) * CAM.z + CX, (wy - CAM.y) * CAM.z + 960]; }
  /* text placed in the world, drawn in screen space; it fades out before it can cross the rail or y 1450 */
  function wtxt(g, text, wx, wy, pxw, o) {
    o = o || {}; var a = o.a == null ? 1 : o.a; if (a <= 0) return;
    var p = S2(wx, wy); if (o.stick != null && p[0] < o.stick) p[0] = o.stick;
    var px = Math.max(36, pxw * CAM.z * (o.zk == null ? 1 : o.zk)), w = textW(text, px, o.wt, o.cond), al = o.align || 'left';
    var x0 = al === 'left' ? p[0] : al === 'right' ? p[0] - w : p[0] - w / 2, x1 = x0 + w;
    var f = clamp((x0 - 90.5) / 8, 0, 1) * clamp((929.5 - x1) / 8, 0, 1) * clamp((1400 - (p[1] + px * .45)) / 30, 0, 1) * clamp((p[1] - 452) / 30, 0, 1);
    if (f * a <= .02) return;
    txt(g, text, p[0], p[1], { px: px, align: al, a: a * f, col: o.col, ls: o.ls == null ? 1 : o.ls, s: o.s, cond: o.cond, wt: o.wt });
  }
  function worldOn(g) { g.save(); g.translate(CX - CAM.x * CAM.z, 960 - CAM.y * CAM.z); g.scale(CAM.z, CAM.z); }

  /* ---------- the paper roll and its strip ---------- */
  /* a paper roll standing on the desk (jury r3 fix 6): cylinder body, the spiral end on top, the cardboard core,
     a soft shadow, and a curl where the strip leaves it (curl = the strip is out) */
  var RY = .3, LY = 30;
  function roll(g, x, y, R, a, wob, curl) {
    if (a <= 0) return;
    var top = y - 3, bot = y + SH + 8, ry = R * RY;
    g.save(); g.globalAlpha *= a; g.translate(0, wob || 0);
    g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 22; g.shadowOffsetX = 6; g.shadowOffsetY = 10;
    g.beginPath(); g.ellipse(x + 4, bot + 4, R * 1.02, ry * 1.1, 0, 0, 6.283); g.fillStyle = 'rgba(0,0,0,.42)'; g.fill(); g.restore();
    var gr = g.createLinearGradient(x - R, 0, x + R, 0); gr.addColorStop(0, '#a99c97'); gr.addColorStop(.28, PAPER); gr.addColorStop(.55, '#f3e7e0'); gr.addColorStop(1, '#9d908b');
    g.beginPath(); g.moveTo(x - R, top); g.lineTo(x - R, bot); g.ellipse(x, bot, R, ry, 0, Math.PI, 0, true); g.lineTo(x + R, top); g.closePath(); g.fillStyle = gr; g.fill();
    /* the printed day tiles show through on the outer turn */
    g.save(); g.clip(); g.fillStyle = 'rgba(255,79,163,.55)';
    for (var cx = x - R + 3; cx < x + R - 4; cx += PW) for (var j = 0; j < 7; j++) g.fillRect(cx, y + j * PW, 6, 6);
    g.restore();
    if (curl) { var cg = g.createLinearGradient(x - R - 12, 0, x - R + 6, 0); cg.addColorStop(0, PAPER); cg.addColorStop(.6, '#d9ccc5'); cg.addColorStop(1, '#8f827d');
      g.beginPath(); g.moveTo(x - R - 12, y - 9); g.quadraticCurveTo(x - R - 2, y - 11, x - R + 4, top + 2); g.lineTo(x - R + 4, bot - 2); g.quadraticCurveTo(x - R - 2, y + SH + 11, x - R - 12, y + SH + 9); g.closePath(); g.fillStyle = cg; g.fill(); }
    /* the end: paper turns in a spiral round a cardboard core */
    g.beginPath(); g.ellipse(x, top, R, ry, 0, 0, 6.283); g.fillStyle = '#fff7f2'; g.fill(); g.strokeStyle = 'rgba(11,8,32,.35)'; g.lineWidth = 1.4; g.stroke();
    var core = Math.max(R * .3, 5);
    g.strokeStyle = 'rgba(11,8,32,.2)'; g.lineWidth = 1; g.beginPath();
    for (var th = 0; th < 6.283 * 5; th += .2) { var rk = core + (R - 2 - core) * th / (6.283 * 5), px = x + Math.cos(th) * rk, py = top + Math.sin(th) * rk * RY; if (th === 0) g.moveTo(px, py); else g.lineTo(px, py); }
    g.stroke();
    g.beginPath(); g.ellipse(x, top, core, core * RY, 0, 0, 6.283); g.fillStyle = '#b88f6a'; g.fill();
    g.beginPath(); g.ellipse(x, top, core * .72, core * .72 * RY, 0, 0, 6.283); g.fillStyle = '#3a2a22'; g.fill();
    g.restore();
  }
  function g6R(t) { return lerp(34, 64, eio(seg(t, start('none') - .2, start('none') + .5))); }
  function strip(g, r, n, a, t) {
    if (a <= 0 || n <= 0) return;
    var cols = Math.ceil(n / 7), len = cols * PW, y = r.y;
    g.save(); g.globalAlpha *= a;
    g.fillStyle = 'rgba(0,0,0,.38)'; g.fillRect(X0 - 6 + 5, y - 9 + 7, len + 8, SH + 18);
    g.fillStyle = PAPER; g.fillRect(X0 - 6, y - 9, len + 8, SH + 18);
    /* perforations along both edges */
    g.fillStyle = 'rgba(11,8,32,.16)';
    for (var px = X0; px < X0 + len; px += 5) { g.fillRect(px, y - 6, 2, 2); g.fillRect(px, y + SH + 4, 2, 2); }
    /* the waited days: one pink tile each, crossed */
    g.fillStyle = HOT;
    for (var i = 0; i < n; i++) g.fillRect(X0 + Math.floor(i / 7) * PW, y + (i % 7) * PW, 8, 8);
    g.strokeStyle = 'rgba(11,8,32,.5)'; g.lineWidth = 1.1; g.beginPath();
    for (i = 0; i < n; i++) { var tx = X0 + Math.floor(i / 7) * PW, ty = y + (i % 7) * PW; g.moveTo(tx + 1.5, ty + 6.5); g.lineTo(tx + 6.5, ty + 1.5); }
    g.stroke();
    /* month notches; a taller one on January 1 */
    r.m.forEach(function (mo) {
      if (mo.k >= n) return; var mx = colX(mo.k) - 1;
      g.fillStyle = mo.jan ? INK : 'rgba(11,8,32,.55)'; g.fillRect(mx, y - (mo.jan ? 9 : 9), mo.jan ? 2.4 : 1.4, mo.jan ? SH + 18 : 12);
    });
    g.restore();
  }
  /* a whole row: strip unrolled to n days, the roll at its leading edge (R shrinks as the paper runs out) */
  function row(g, t, r, n, a, rollA, land) {
    if (a <= 0) return;
    strip(g, r, n, a, t);
    var ex = n > 0 ? stripEnd(r, n) + 2 : X0 + 2, left = r.days ? 1 - n / r.days : 1;
    var R = r.days ? 30 + 12 * Math.sqrt(left * r.days / 574) : g6R(t);
    var wob = land != null ? Math.max(0, knock(t, land, 26, 8)) * -4 : 0;
    roll(g, ex + R - 4, r.y, R, a * (rollA == null ? 1 : rollA), wob, n > 0);
  }

  /* ---------- the re-created page card (world y -540..0) and our PC tag under it ---------- */
  function recreated(g, x, y, a) { chip(g, 'RE-CREATED', x, y, { px: 36, wt: 900, cond: true, bg: CREAM, fg: BG, a: a == null ? 1 : a, shadow: false, ls: 2, pad: 14 }); }
  function pageCard(g, t) {
    var p0 = S2(110, -540), z = CAM.z, sy = p0[1];
    if (sy + 540 < 0 || t > T.tilt0 + .8) return;
    var fadeK = 1 - seg(t, T.tilt0 + .25, T.tilt0 + .75);
    var two = at('page', 'two');
    g.save(); g.beginPath(); g.rect(0, 446, W, H); g.clip(); g.globalAlpha *= fadeK; g.translate(0, sy + 540); /* card bottom; clipped under the caption band */
    var top = -540;
    rr(g, 110 + 8, top + 12, 800, 540, 26); g.fillStyle = 'rgba(0,0,0,.42)'; g.fill();
    rr(g, 110, top, 800, 540, 26); g.fillStyle = PURP; g.fill(); g.strokeStyle = 'rgba(251,240,234,.32)'; g.lineWidth = 4; g.stroke();
    g.save(); rr(g, 110, top, 800, 540, 26); g.clip(); g.fillStyle = PURP2; g.fillRect(110, top, 800, 74); g.restore();
    [HOT, ORG, TEAL].forEach(function (c, i) { g.fillStyle = c; g.beginPath(); g.arc(150 + i * 30, top + 37, 9, 0, 6.283); g.fill(); });
    chip(g, 'ROCKSTARGAMES.COM/VI', 420, top + 37, { px: 36, wt: 800, cond: true, line: 'rgba(251,240,234,.45)', lw: 2, fill: 'rgba(11,8,32,.85)', fg: CREAM, shadow: false, ls: 2 });
    recreated(g, 806, top + 37);
    g.save(); font(g, 104, 900); wide(g); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = CREAM; g.fillText('GTA VI', CX, top + 150); g.restore();
    txt(g, 'OUT NOW · NOV 19, 2026', CX, top + 228, { px: 42, align: 'center', col: TEAL, ls: 2, shadow: false });
    txt(g, 'PLATFORMS', 150, top + 296, { px: 40, ls: 3, shadow: false });
    [{ y: top + 388, name: 'PLAYSTATION 5', f: at('page', 'playstation'), lk: GT.slot1 }, { y: top + 488, name: 'XBOX SERIES X|S', f: at('page', 'and'), lk: GT.slot2 }].forEach(function (s, j) {
      var p0 = two + j * .12, k = eo(seg(t, p0, p0 + .18)), y = s.y - (1 - k) * 50;
      if (k <= 0) return;
      var fk = fin(t, s.f - .08);
      g.save(); g.globalAlpha *= clamp(k * 2, 0, 1);
      rr(g, 150, y - 40, 720, 80, 14); g.fillStyle = 'rgba(11,8,32,.6)'; g.fill();
      g.globalAlpha *= 1; g.save(); g.globalAlpha *= fk; rr(g, 150, y - 40, 720, 80, 14); g.fillStyle = TEAL; g.fill(); g.restore();
      g.strokeStyle = fk > .5 ? TEAL : CREAM; g.lineWidth = 4; rr(g, 150, y - 40, 720, 80, 14); g.stroke();
      var lk = s.lk != null && t >= s.lk ? 1 - seg(t, s.lk, s.lk + .35) : 0; if (lk > 0) { g.strokeStyle = 'rgba(251,240,234,' + lk.toFixed(3) + ')'; g.lineWidth = 10; rr(g, 150, y - 40, 720, 80, 14); g.stroke(); }
      g.restore();
      txt(g, s.name, CX, y + 2, { px: 52, align: 'center', col: BG, a: fk * k, s: pin(t, s.f - .08) * kn(t, s.lk), ls: 2, shadow: false });
    });
    /* under the card, outside it: the date we read it, and our own PC tag with our stamp */
    credit(g, 'READ 2 DEC 2026', CX, 50, fin(t, S('board').t0 + .35));
    var py = 216;
    rr(g, 150, py - 46, 720, 92, 16); g.fillStyle = 'rgba(11,8,32,.88)'; g.fill();
    g.setLineDash([22, 13]); g.lineDashOffset = -t * 30; g.strokeStyle = HOT; g.lineWidth = 6; g.stroke(); g.setLineDash([]);
    txt(g, 'PC', 190, py + 2, { px: 64, ls: 3, s: kn(t, at('ask', 'pc')) });
    stampAt(g, 'NOT LISTED', 610, py + 2, 1, t, -1, 1e9, 60, HOT, -.05);
    g.restore();
  }

  /* ---------- the boss quote: a cream card, all ink, no highlight (jury r2 fix 1) ---------- */
  var QL = 320, QW = 560, QH = 420;
  function quoteCard(g, t) {
    var a0 = T.cardIn, a1 = T.cardOut;
    var kin = eo(seg(t, a0, a0 + .3)), kout = eio(seg(t, a1, a1 + .3));
    if (kin <= 0 || kout >= 1) return;
    var dx = -(1 - kin) * 110, dy = -kout * 140, push = 1 + .08 * eio(seg(t, a0 + .2, a1)), rot = lerp(.05, -.012, kin) + .004 * Math.sin(t * 1.7);
    g.save(); g.globalAlpha *= kin * (1 - kout); g.translate(QL + dx, 850 + dy); g.rotate(rot); g.scale(push, push);
    rr(g, 8, -QH / 2 + 12, QW, QH, 22); g.fillStyle = 'rgba(0,0,0,.45)'; g.fill();
    rr(g, 0, -QH / 2, QW, QH, 22); g.fillStyle = PAPER; g.fill();
    g.fillStyle = INK; g.fillRect(0, -QH / 2, 14, QH);
    var mx = QW / 2 + 7;
    cond(g); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK;
    font(g, 60, 900); ls(g, 1);
    g.fillText('“ROCKSTAR ALWAYS', mx, -126);
    g.fillText('STARTS ON', mx, -52);
    var cs = kn(t, at('boss', 'console')); g.save(); g.translate(mx, 22); g.scale(cs, cs); g.fillText('CONSOLE…”', 0, 0); g.restore();
    font(g, 36, 900); ls(g, 2); g.fillText('STRAUSS ZELNICK · TAKE-TWO CEO', mx, 108);
    g.fillStyle = '#5d586e'; font(g, 34, 700); g.fillText('TO BLOOMBERG · VIA VGC, MAY 2026', mx, 156);
    g.restore(); g.__st = null;
  }

  /* how far each row has unrolled at t (days) */
  function unrolled(r, t) {
    var q = qt(t);
    if (r.id === 'g5') return Math.round(574 * eio(seg(q, T.v0, GT.vland)));
    if (r.id === 'rd') return Math.round(375 * eio(seg(q, T.r0u, GT.rland)));
    if (r.id === 'g6') return 0;
    var j = ['g3', 'vc', 'sa', 'g4'].indexOf(r.id); return Math.round(r.days * eo(seg(q, T.fast[j], T.fast[j] + .45)));
  }
  function boardScene(g, t) {
    CAM = camAt(t);
    var rowsA = fin(t, T.tilt0 + .2);
    /* --- the page card and our PC tag, in the world above the calendars --- */
    pageCard(g, t);
    /* --- the calendars --- */
    var none0 = start('none') - .15, dimTop = .55 * eio(seg(t, none0, none0 + .6));
    /* jury r3 fix 2: nothing on the desk ever crosses x 930; a strip that runs on is torn at the rail */
    g.save(); g.beginPath(); g.moveTo(90, 440); var tr = mulberry(11), ty;
    for (ty = 440; ty <= 1400; ty += 12) g.lineTo(921 + tr() * 7, ty);
    g.lineTo(90, 1400); g.closePath(); g.clip();
    worldOn(g);
    /* the dashed 8 MONTHS line, drawn only across the four short strips; it leaves with them (jury r3 fix 4) */
    var e8 = fin(t, at('fast', 'eight') - .1) * out(t, T.peel + .2, .35);
    if (e8 > 0) {
      var ek = eo(seg(t, at('fast', 'eight') - .1, at('fast', 'eight') + .35));
      g.save(); g.globalAlpha *= e8 * (1 - dimTop); g.setLineDash([12, 8]); g.lineDashOffset = -t * 14; g.strokeStyle = ORG; g.lineWidth = 3.5;
      ['g3', 'vc', 'sa', 'g4'].forEach(function (id, j) {
        var r = RW[id], y0 = r.y - 12, y1 = y0 + (SH + 24) * clamp(ek * 5 - j, 0, 1);
        if (y1 > y0) { g.beginPath(); g.moveTo(X8, y0); g.lineTo(X8, y1); g.stroke(); }
      });
      g.setLineDash([]); g.restore();
    }
    /* the 1 YEAR line on Red Dead 2's row */
    var e1 = fin(t, T.yr1L);
    if (e1 > 0) { g.save(); g.globalAlpha *= e1; g.setLineDash([12, 8]); g.strokeStyle = TEAL; g.lineWidth = 3.5; var r1 = RW.rd; g.beginPath(); g.moveTo(X1Y, r1.y - 14); g.lineTo(X1Y, r1.y - 14 + (SH + 28) * eo(seg(t, T.yr1L, T.yr1L + .35))); g.stroke(); g.setLineDash([]); g.restore(); }
    function botF(r) { return clamp((1425 - S2(0, r.y + SH + 12)[1]) / 40, 0, 1); }
    ROWS.forEach(function (r) {
      var n = unrolled(r, t), sy = S2(0, r.y)[1], topF = clamp((sy - 430) / 90, 0, 1) * botF(r);
      var a = rowsA * topF * (r.id === 'g6' ? 1 : 1 - dimTop * (r.id === 'rd' || r.id === 'g5' ? .55 : 1));
      var land = r.id === 'g5' ? GT.vland : r.id === 'rd' ? GT.rland : null;
      var rollA = r.days && n >= r.days ? 1 - seg(t, (land || 0) + .05, (land || 0) + .35) : 1;
      if (!land && r.days && n >= r.days) { var j = ['g3', 'vc', 'sa', 'g4'].indexOf(r.id); rollA = 1 - seg(t, T.fast[j] + .45, T.fast[j] + .7); }
      row(g, t, r, n, a, rollA, land);
      /* the GTA 5 pins: console launches and the PC day */
      if (r.id === 'g5' && t >= T.pin1 - .1 && t < T.peel + .4) {
        var pa = a * out(t, T.peel + .3, .3);
        [[X0, T.pin1, TEAL], [colX(427), T.pin2, TEAL], [stripEnd(r, 574), T.pin3, HOT]].forEach(function (P) {
          var k = fin(t, P[1] - .05) * pa; if (k <= 0) return; var h = (SH + 40) * eo(seg(t, P[1] - .05, P[1] + .2));
          g.save(); g.globalAlpha *= k; g.fillStyle = P[2]; g.fillRect(P[0] - 3, r.y - 20, 6, h); g.beginPath(); g.arc(P[0], r.y - 20, 9, 0, 6.283); g.fill(); g.restore();
        });
      }
    });
    g.restore(); g.restore();
    /* --- world labels (screen space, they fade before any edge) --- */
    ROWS.forEach(function (r, i) {
      var sy = S2(0, r.y)[1], topF = clamp((sy - 430) / 90, 0, 1) * botF(r), a = rowsA * topF;
      if (a <= 0) return;
      var stick = t >= GT.vland ? 100 : null, ly = r.y - LY - (r.id === 'g6' ? (g6R(t) - 34) * RY : 0);
      var dimK = r.id === 'g6' ? 0 : dimTop * (r.id === 'rd' || r.id === 'g5' ? .55 : 1);
      var fastK = (r.id === 'g5' || r.id === 'rd' || r.id === 'g6') ? 1 - fin(t, start('fast') - .2) * out(t, start('hero'), .3) : 1;
      var la = a * (1 - dimK) * fastK;
      var nameS = r.id === 'g6' ? kn(t, at('none', 'gta')) : r.id === 'rd' ? kn(t, at('rdr', 'red')) : r.id === 'g5' ? kn(t, at('hero', 'gta')) : 1;
      wtxt(g, r.name, X0, ly, 30, { a: la, s: nameS, col: CREAM, stick: stick });
      var land = r.id === 'g5' ? GT.vland : r.id === 'rd' ? GT.rland : r.days ? T.fast[['g3', 'vc', 'sa', 'g4'].indexOf(r.id)] + .45 : null;
      if (land != null && t >= land) {
        var nw = textW(r.name, Math.max(36, 30 * CAM.z), 900) / CAM.z, sx0 = S2(X0, 0)[0];
        var tick = r.id === 'g5' ? null : r.id === 'rd' ? GT.jin : GT['f' + ['g3', 'vc', 'sa', 'g4'].indexOf(r.id)];
        if (r.id === 'g5') la *= seg(t, T.pull0 + .1, T.pull0 + .3);
        wtxt(g, '· ' + r.days + ' DAYS', X0 + nw + 12 + (stick != null && sx0 < stick ? (stick - sx0) / CAM.z : 0), ly, 30, { a: la * fin(t, land), col: r.id === 'g5' ? ORG : r.id === 'rd' ? TEAL : CREAM, s: kn(t, tick) });
      }
    });
    /* GTA 5 dates along its strip, readable only while the camera rides it */
    var zk = seg(CAM.z, 1.35, 1.7) * (t < T.pull1 ? 1 : 0), g5 = RW.g5;
    if (zk > 0) {
      wtxt(g, '2014', colX(106), g5.y - LY, 22, { a: zk * fin(t, T.v0 + .7), col: CREAM });
      var ea = zk * fin(t, GT.vland - .05) * out(t, T.pull0 + .1, .2);
      wtxt(g, 'APR 14, 2015', stripEnd(g5, 574) + 2, g5.y - LY, 22, { a: ea, align: 'right', col: CREAM });
      wtxt(g, 'SEP 17, 2013', X0, g5.y + SH + 30, 22, { a: zk * seg(t, T.v0, T.v0 + .3), col: CREAM });
    }
    /* RED DEAD 2: 1 YEAR on its line */
    if (e1 > 0) wtxt(g, '1 YEAR', X1Y - 6, RW.rd.y - LY, 22, { a: e1 * (1 - .6 * dimTop), align: 'right', col: TEAL });
    /* 8 MONTHS label above the line */
    if (e8 > 0) wtxt(g, '8 MONTHS', X8, RW.g3.y - LY, 30, { a: e8 * (1 - dimTop), align: 'center', col: ORG, s: kn(t, GT.f3) });
    /* GTA 6: the roll never moves; a "?" beside it */
    var g6 = RW.g6, qp = S2(X0 + 2 * g6R(t) + 26, g6.y + SH / 2), q6 = rowsA * clamp((qp[1] - 430) / 90, 0, 1) * botF(g6) * (1 - seg(t, T.nopc - .05, T.nopc + .15));
    bigQ(g, qp[0], qp[1], Math.min(150, 74 * CAM.z) * kn(t, at('ask', 'wait')), q6 * (qp[1] < 1360 ? 1 : 0) * clamp((qp[0] - 130) / 30, 0, 1), t);

    /* --- screen-space plates on the calendar --- */
    /* fast: ALL UNDER 8 MONTHS */
    var uA = fin(t, at('fast', 'under') - .05) * out(t, start('hero') + .95, .3);
    chip(g, 'ALL UNDER 8 MONTHS', CX, 1352, { px: 52, wt: 900, cond: true, bg: CREAM, fg: BG, a: uA, s: pin(t, at('fast', 'under') - .05) * kn(t, GT.f3), ls: 2, rot: -.015 });
    /* hero: 574 DAYS slams on the landing frame; the group rides the pull-back to the free top-right of the wide shot */
    if (t >= GT.vland) {
      var pk = eio(seg(t, T.pull0, T.pull1)), sx = lerp(CX, 690, pk), sy2 = lerp(1190, 628, pk), ss = lerp(1, .64, pk), pa2 = 1 - seg(t, T.peel, T.peel + .3);
      g.save(); g.globalAlpha *= pa2;
      stampAt(g, '574 DAYS', sx, sy2, ss, t, GT.vland, 1e9, 112, ORG, -.03);
      var ca = fin(t, GT.vland + .12);
      chip(g, 'GTA 5: ALMOST 19 MONTHS', sx, sy2 + lerp(132, 84, pk), { px: lerp(48, 38, pk), wt: 900, cond: true, bg: CREAM, fg: BG, a: ca, shadow: false, ls: 2 });
      g.restore();
    }
    /* twice: the three launches, stacked in the free top-right, with pins on the strip */
    var cOut = out(t, T.peel + .3, .3);
    chip(g, '2013 · PS3 · XBOX 360', 690, 790, { px: 40, wt: 900, cond: true, bg: TEAL, fg: BG, a: fin(t, T.pin1 - .05) * cOut, s: pin(t, T.pin1 - .05), shadow: false, w: 420, ls: 1 });
    chip(g, '2014 · PS4 · XBOX ONE', 690, 860, { px: 40, wt: 900, cond: true, bg: TEAL, fg: BG, a: fin(t, T.pin2 - .05) * cOut, s: pin(t, T.pin2 - .05), shadow: false, w: 420, ls: 1 });
    chip(g, '2015 · PC', 690, 930, { px: 40, wt: 900, cond: true, bg: HOT, fg: BG, a: fin(t, T.pin3) * cOut, s: pin(t, T.pin3) * kn(t, GT.pcpin), shadow: false, w: 420, ls: 1 });
    /* none: NO PC DATE where GTA 6's strip would be; one small cream OUR MATH chip (jury r2 fix 8) */
    var np = S2(560, g6.y + SH / 2);
    stampAt(g, 'NO PC DATE', clamp(np[0], 330, 625), np[1], 1, t, T.nopc, 1e9, 62, HOT, -.04);
    mathChip(g, t);
    /* boss: the quote card over everything */
    quoteCard(g, t);
  }

  function mathChip(g, t) {
    var a = fin(t, T.math); if (a <= 0) return;
    g.save(); g.globalAlpha *= a; g.translate(CX, 1262); var s = pin(t, T.math); g.scale(s, s); g.rotate(-.012);
    cond(g); font(g, 56, 900); ls(g, 1); var l1 = 'IF LIKE GTA 5: JUNE 2028?', w1 = g.measureText(l1).width;
    font(g, 44, 900); ls(g, 3); var l2 = 'OUR MATH', w = Math.max(w1, g.measureText(l2).width) + 44, h = 150;
    rr(g, -w / 2, -h / 2, w, h, 18); g.fillStyle = CREAM; g.fill(); recBox(g, -w / 2, -h / 2, w / 2, h / 2, '[chip] OUR MATH');
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = BG;
    font(g, 56, 900); ls(g, 1); g.fillText(l1, 0, -28);
    g.fillStyle = 'rgba(11,8,32,.25)'; g.fillRect(-w / 2 + 22, 8, w - 44, 2);
    g.fillStyle = '#5d586e'; font(g, 44, 900); ls(g, 3); g.fillText(l2, 0, 40);
    g.restore(); g.__st = null;
  }

  /* =====================================================================================================
     END · the vote over the game, on frame 0's layout (GTA 6 title, the stack), so the loop closes on frame 0
     ===================================================================================================== */
  function endScene(g, t) {
    var s0 = S('end').t0, wt = at('end', 'wait'), by = at('end', 'buy');
    if (CLIP.active(t)) fullBleed(g, t, CLIP.active(t), .5);
    title(g, t, 1);
    chip(g, 'WAIT', CX, 735, { px: 92, wt: 900, bg: CREAM, fg: BG, s: kn(t, wt), rot: -.02 + .006 * Math.sin(t * 2.1) });
    txt(g, 'OR', CX, 838, { px: 46, align: 'center', ls: 4 });
    chip(g, 'BUY A CONSOLE', CX, 940, { px: 84, wt: 900, bg: CREAM, fg: BG, s: kn(t, by), rot: .02 - .006 * Math.sin(t * 2.1 + 1), maxw: 790 });
    stack(g, t, { nl: -1 });
    var u = CLIP.active(t) || CLIP.activePlate(t); if (u) CLIP.credit(g, u, 110, 1430, '700 30px "Geist Mono", monospace');
  }

  /* ---------- captions (the voice, phrase by phrase; the hook line is carried by the picture) ---------- */
  /* jury r3 fix 3: no three-line caption; these lines split into two cards after this word */
  var CAPBREAK = { boss: 'says', twice: 'out', none: '6' };
  var CAPS = (function () {
    var outc = [];
    VO.lines.forEach(function (l) {
      if (l.id === 'hook') return;
      var cur = [], ws = l.words.slice(), brk = CAPBREAK[l.id];
      ws.forEach(function (w, i) {
        cur.push(w);
        if ((/[.?!:]$/.test(w.w) || (brk && norm(w.w) === brk)) && i < ws.length - 1 && l.id !== 'end') { outc.push(cur); cur = []; }
      });
      if (cur.length) outc.push(cur);
    });
    return outc.map(function (ws) { return { t0: ws[0].t0, t1: ws[ws.length - 1].t1, words: ws }; });
  })();
  var STRESS;
  function stressed(w) { for (var i = 0; i < STRESS.length; i++) if (Math.abs(STRESS[i] - w.t0) < .02) return true; return false; }
  function wipeHide(t) {
    var a = 1; SC.forEach(function (sc) { if (sc.swipe) a = Math.min(a, 1 - seg(t, sc.t0 - SWIPE - .14, sc.t0 - SWIPE) * (1 - seg(t, sc.t0 + .02, sc.t0 + .14))); });
    return a;
  }
  var GLUE = { the: 1, a: 1, an: 1, your: 1, its: 1, of: 1, at: 1, to: 1, and: 1, in: 1, with: 1, on: 1, by: 1, so: 1, for: 1, own: 1, how: 1, or: 1 };
  function captions(g, t, alpha) {
    var card0 = null, ci = -1;
    CAPS.forEach(function (c, i) { if (t >= c.t0 - .04) { card0 = c; ci = i; } });
    if (!card0) return;
    var nx = CAPS[ci + 1], ns = nx ? nx.t0 - .04 : 1e9, o1 = Math.min(card0.t1 + .5, ns - .12), o0 = Math.min(card0.t1 + .35, o1 - .12);
    var fi = seg(t, card0.t0 - .04, card0.t0 + .06), outk = 1 - seg(t, o0, o1);
    if (fi * outk <= 0) return;
    var k = clamp(spring(t - card0.t0 + .04, 3.2, .8), 0, 1.04);
    g.save(); g.font = '800 72px Archivo'; wide(g);
    g.textBaseline = 'alphabetic';
    var words = card0.words, ws = words.map(function (w) { return g.measureText(w.w).width; }), gap = 20;
    var lines, lw, maxw = 740, cpx = 72;
    function lay() { lines = [[]]; lw = [0]; words.forEach(function (w, i) { var L = lines.length - 1; if (lw[L] + ws[i] > maxw && lines[L].length) { lines.push([]); lw.push(0); L++; } lines[L].push(i); lw[L] += ws[i] + gap; }); }
    function fixLines() {
      for (var L = 0; L < lines.length - 1; L++) {
        var last = lines[L][lines[L].length - 1];
        while (lines[L].length > 1 && GLUE[norm(words[last].w)]) { lines[L].pop(); lines[L + 1].unshift(last); last = lines[L][lines[L].length - 1]; }
      }
      var n = lines.length; if (n > 1 && lines[n - 1].length === 1 && lines[n - 2].length > 2) lines[n - 1].unshift(lines[n - 2].pop());
      lw = lines.map(function (ln) { var w = 0; ln.forEach(function (i) { w += ws[i] + gap; }); return w; });
    }
    lay(); fixLines();
    function widest() { return Math.max.apply(null, lw) - gap; }
    while ((lines.length > 2 || widest() > maxw) && cpx > 44) { cpx -= 4; g.font = '800 ' + cpx + 'px Archivo'; wide(g); ws = words.map(function (w) { return g.measureText(w.w).width; }); gap = cpx * .28; lay(); fixLines(); }
    var lh = cpx * 1.16, y0 = 400 - (lines.length - 1) * lh;
    g.globalAlpha = fi * outk * wipeHide(t) * (alpha == null ? 1 : alpha);
    lines.forEach(function (ln, li) {
      var x = CX - (lw[li] - gap) / 2, y = y0 + li * lh + (1 - Math.min(1, k)) * 36;
      ln.forEach(function (i) {
        var w = words[i], nw = words[i + 1], cur = stressed(w) && t >= w.t0 - .03 && t < Math.min(w.t1 + .05, nw ? nw.t0 - .03 : 1e9) + .15;
        if (cur) { g.fillStyle = HOT; g.beginPath(); g.roundRect(x - 12, y - cpx * .87, ws[i] + 24, cpx * 1.15, 18); g.fill(); }
        g.fillStyle = 'rgba(0,0,0,.5)'; g.fillText(w.w, x + 3, y + 4);
        g.fillStyle = cur ? BG : CREAM;
        g.fillText(w.w, x, y); x += ws[i] + gap;
      });
    });
    g.restore();
  }

  /* ---------- the picture ---------- */
  var NOISE, SWIPE = .42, PRE = .3, SC, HOME;
  function S(id) { for (var i = 0; i < SC.length; i++) if (SC[i].id === id) return SC[i]; }
  var SCENES = { rig: function (g, t) { rigScene(g, t, false); }, board: boardScene, end: endScene };
  function stage(g) { g.fillStyle = BG; g.fillRect(0, 0, W, H); }
  /* plates: official video behind our paper (rule 11), dimmed and credited; GTA 5's 2013 video greyed */
  var GREYC = { v5jump: 1, v5heli: 1, v5grove: 1 };
  function plateLayer(g, t) {
    if (!window.CLIP || !CLIP.manifest() || window.NOPLATE) return;
    var u = CLIP.activePlate(t); if (!u) return;
    var k = Math.min(seg(t, u.t0, u.t0 + .25), 1 - seg(t, u.t1 - .25, u.t1));
    g.save(); g.globalAlpha = .35 + .65 * k;
    if (GREYC[u.clip]) { g.filter = 'grayscale(1) contrast(1.1)'; CLIP.plate(g, t, 0, 0, W, H, { dim: .5 }); }
    else CLIP.plate(g, t, 0, 0, W, H, { dim: .55, blur: 2 });
    g.filter = 'none'; g.restore();
    g.fillStyle = 'rgba(11,8,32,.35)'; g.fillRect(0, 0, W, H);
  }
  function plateCredit(g, t) {
    if (!window.CLIP || !CLIP.manifest()) return;
    var u = CLIP.activePlate(t); if (!u) return;
    var k = Math.min(seg(t, u.t0 + .1, u.t0 + .35), 1 - seg(t, u.t1 - .25, u.t1));
    if (k <= 0) return;
    g.save(); g.globalAlpha *= k; CLIP.credit(g, u, 110, 1430, '700 30px "Geist Mono", monospace'); g.restore();
  }
  function sceneAt(t) { for (var i = SC.length - 1; i >= 0; i--) if (t >= SC[i].t0) return i; return 0; }
  function drawScene(g, Sc, t) { g.save(); SCENES[Sc.id](g, t); g.restore(); }
  function edgeY(x, ly, t) { return ly + (x - 540) * .10 + Math.sin(x * .02 + t * 6) * 3; }
  var POSTERMODE = false;
  function frame(g, t) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    stage(g); plateLayer(g, t);
    var si = sceneAt(t), Sc = SC[si], Nx = SC[si + 1];
    var sk = Nx && Nx.swipe ? eio(seg(t, Nx.t0 - SWIPE, Nx.t0)) : 0;
    var pre = Sc.swipe && t < Sc.t0 + PRE;
    drawScene(g, Sc, pre ? Sc.t0 + PRE : t);
    if (Sc.id === 'board' && sk <= 0) plateCredit(g, t);
    if (sk > 0) {
      var ly = H * (1 - sk) - 70, x;
      g.save(); g.beginPath(); g.moveTo(0, H); for (x = 0; x <= W; x += 30) g.lineTo(x, edgeY(x, ly, t)); g.lineTo(W, H); g.closePath(); g.clip();
      stage(g); plateLayer(g, t); INCOMING = true; drawScene(g, Nx, Nx.t0 + PRE); INCOMING = false; g.restore();
      g.save(); g.lineJoin = 'round'; g.beginPath(); g.rect(90, 0, 840, 1448); g.clip();
      [[HOT, 10, 0], [TEAL, 6, 16]].forEach(function (c) { g.strokeStyle = c[0]; g.lineWidth = c[1]; g.beginPath(); for (x = 0; x <= W; x += 30) { var yy = edgeY(x, ly, t) + c[2]; if (x === 0) g.moveTo(x, yy); else g.lineTo(x, yy); } g.stroke(); });
      g.restore();
    }
    var back = eio(seg(t, HOME, HOME + .35));
    if (back > 0) { g.save(); g.globalAlpha = back; stage(g); rigScene(g, 0, true); g.restore(); }
    if (POSTERMODE) posterTitle(g);
    else if (LIVE.text) { if (back > 0) captions(g, t, 1 - back); else captions(g, t); }
    if (!POSTERMODE) {
      g.fillStyle = 'rgba(251,240,234,.12)'; g.fillRect(90, 222, 840, 6);
      g.fillStyle = HOT; g.fillRect(90, 222, 840 * (back > 0 ? 1 - back : t / DUR), 6);
    }
    if (LIVE.grain && NOISE) { g.globalAlpha = .05; g.globalCompositeOperation = 'overlay'; var o = Math.floor(t * 24) * 37 % 256; g.fillStyle = g.createPattern(NOISE, 'repeat'); g.translate(-o, -o); g.fillRect(o, o, W, H); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  }
  function posterTitle(g) {
    g.save(); g.fillStyle = 'rgba(11,8,32,.96)'; g.fillRect(90, 300, 840, 150); font(g, 64, 900); wide(g); g.textBaseline = 'alphabetic'; g.textAlign = 'center';
    g.fillStyle = CREAM; g.fillText('GTA 6 ON PC?', CX, 364);
    font(g, 44, 900); wide(g);
    var b = 'PC WAITED 574 DAYS FOR GTA 5', wb = g.measureText(b).width, bp = 44;
    while (wb + 32 > 820 && bp > 30) { bp -= 2; font(g, bp, 900); wide(g); wb = g.measureText(b).width; }
    g.fillStyle = HOT; g.beginPath(); g.roundRect(CX - wb / 2 - 16, 382, wb + 32, 60, 14); g.fill();
    g.fillStyle = BG; g.fillText(b, CX, 426); g.restore();
  }
  function TEXTS(t) {
    var o = [];
    function Tx(id, text, a, b) { if (t >= a && t < b) o.push({ id: id, text: text, x0: 0, y0: 0, x1: 0, y1: 0 }); }
    var b0 = S('board').t0, e0 = S('end').t0;
    Tx('t6', 'GTA 6', 0, b0 - .3); Tx('t6e', 'GTA 6', e0, DUR + 1);
    Tx('stk', 'PS5 ✓ XBOX ✓ PC', 0, b0 - .3);
    Tx('out', 'OUT NOW', T.out + .1, b0 - .3);
    Tx('hnl', 'NOT LISTED', T.nl + .05, T.tilt0 + .5);
    Tx('url', 'ROCKSTARGAMES.COM/VI', b0, T.tilt0 + .4);
    Tx('rc', 'RE-CREATED', b0, T.tilt0 + .4);
    Tx('com', 'OUT NOW · NOV 19, 2026', b0, T.tilt0 + .4);
    Tx('ps5', 'PLAYSTATION 5', at('page', 'playstation') + .1, T.tilt0 + .6);
    Tx('xbx', 'XBOX SERIES X|S', at('page', 'and') - .02, T.tilt0 + .6);
    Tx('read', 'READ 2 DEC 2026', b0 + .5, T.tilt0 + .7);
    Tx('quote', '“ROCKSTAR ALWAYS STARTS ON CONSOLE…”', T.cardIn + .1, T.cardOut + .15);
    Tx('who', 'STRAUSS ZELNICK · TAKE-TWO CEO', T.cardIn + .1, T.cardOut + .15);
    Tx('src', 'TO BLOOMBERG · VIA VGC, MAY 2026', T.cardIn + .1, T.cardOut + .15);
    ['g3', 'vc', 'sa', 'g4'].forEach(function (id, j) { Tx('d' + j, RW[id].name + ' · ' + RW[id].days + ' DAYS', T.fast[j] + .5, start('hero') + .4); });
    Tx('m8', '8 MONTHS', at('fast', 'eight') + .1, T.peel);
    Tx('u8', 'ALL UNDER 8 MONTHS', at('fast', 'under') + .1, start('hero') + .8);
    Tx('h574', '574 DAYS', GT.vland, T.peel);
    Tx('h19', 'GTA 5: ALMOST 19 MONTHS', GT.vland + .2, T.peel);
    Tx('c1', '2013 · PS3 · XBOX 360', T.pin1 + .1, T.peel + .2);
    Tx('c2', '2014 · PS4 · XBOX ONE', T.pin2 + .1, T.peel + .2);
    Tx('c3', '2015 · PC', T.pin3 + .1, T.peel + .2);
    Tx('rd', 'RED DEAD 2 · 2018 · 375 DAYS', GT.rland + .1, e0 - .2);
    Tx('g6', 'GTA 6 · NOV 19, 2026', at('none', 'gta'), e0 - .2);
    Tx('math', 'IF LIKE GTA 5: JUNE 2028? · OUR MATH', T.math + .15, e0 - .2);
    Tx('nopc', 'NO PC DATE', T.nopc + .05, e0 - .2);
    Tx('vote', 'WAIT OR BUY A CONSOLE', e0, HOME);
    return o;
  }
  function none0() { return start('none') - .15; }

  /* ---------- times, camera moves, events: hits only in real pauses of the voice (vo/vad.js) ---------- */
  function initTimes() {
    SC = [
      { id: 'rig', name: 'GTA 6 · not listed', t0: 0 },
      { id: 'board', name: 'The page and the calendars', t0: start('page') - .1, swipe: true },
      { id: 'end', name: 'Wait or buy', t0: start('end') - .08, swipe: true }
    ];
    SC.forEach(function (s, i) { s.t1 = i + 1 < SC.length ? SC[i + 1].t0 : DUR; });
    HOME = DUR - .45;
    G('on', .04, 'pop', .06, .45);
    /* hook: OUT NOW on "out", NOT LISTED on "Not" (silent, mid-phrase); the PC row knocks down a notch after "PC." */
    T.out = at('hook', 'out') - .05; T.nl = at('hook', 'not') - .05;
    G('pcdrop', after('hook') + .02, 'clack', .2, 1.1);
    G('w_board', S('board').t0 - SWIPE + .02, 'tear', .25, .9);
    /* page: the two rows lock with a clack each after "Xbox." */
    G('slot1', after('page'), 'clack', .12, .9); G('slot2', GT.slot1 + .14, 'clack', .06, .8);
    /* ask: the camera tilts down from the page to the seven rolls; the quote card lands after "wait?" */
    T.tilt0 = start('ask') + .4;
    /* boss: the quote card slides in as the line starts and leaves as GTA 3 unrolls (the gaps here are 0.45 s, no hits) */
    T.cardIn = start('boss') - .3;
    /* fast: four short strips unroll across "GTA 3 to GTA 4"; their day counts tick after "each." */
    T.fast = [at('fast', '3') - .15, at('fast', 'to') - .05, at('fast', 'gta', 1) - .1, at('fast', '4') - .05];
    T.cardOut = T.fast[0] - .02;
    var f0 = after('fast');
    [0, 1, 2, 3].forEach(function (j) { G('f' + j, f0 + j * .07, 'tick', .04, .9 + j * .08); });
    /* hero: GTA 5's roll runs from "PC" and lands in the pause after "months." with the heavy stamp */
    T.v0 = at('hero', 'pc') - .02;
    G('vland', after('hero') + .02, 'stamp', .15, 1.6, { heavy: true });
    T.pull0 = GT.vland + .25; T.pull1 = GT.vland + .7;
    G('pull', GT.vland + .4, 'swish', .15, .6);
    /* twice: the console pins on their words; the PC pin pops after "first." */
    T.pin1 = at('twice', 'two') - .05; T.pin2 = at('twice', 'generations') - .05; T.pin3 = at('twice', 'first') - .03;
    G('pcpin', after('twice'), 'pop', .12, 1);
    T.peel = at('rdr', '2018') + .05;
    /* rdr: 1 YEAR on "2018?", ticks in the short pause; the roll lands after "year." */
    T.yr1L = at('rdr', 'dead') - .05;
    T.r0u = at('rdr', 'dead') + .05;
    GT.rland = at('rdr', 'just') - .02;
    G('jin', after('rdr'), 'clack', .15, 1.1);
    /* none: the camera finds GTA 6's roll; the OUR MATH chip; NO PC DATE on "Rockstar" (mid-phrase, silent) */
    T.math = start('none') - .15; T.nopc = at('none', 'rockstar') - .02; GT.nopc = T.nopc;
    G('w_end', S('end').t0 - SWIPE + .02, 'tear', .2, .9);
    G('home', HOME - .05, 'swish', .2, .8);
    STRESS = [['page', 'two'], ['ask', 'wait'], ['fast', 'eight'], ['hero', '19'],
      ['twice', 'two'], ['rdr', 'year'], ['none', 'all']].map(function (p) { return at(p[0], p[1], p[2]); });
    EV.sort(function (a, b) { return a.t - b.t; });

    /* camera: page → tilt to the rolls → short strips → ride GTA 5 → pull back → Red Dead 2 → GTA 6 */
    var g5y = RW.g5.y + SH / 2;
    function edge(t) { return X0 + 820 * eio(seg(qt(t), T.v0, GT.vland)); }
    MOVES = [
      { t0: T.tilt0, t1: T.tilt0 + 1.0, to: { x: 510, y: 960, z: 1 } },
      { t0: T.tilt0 + 1.0, t1: T.cardOut, to: { x: 490, y: 960, z: 1.03 } },
      { t0: T.cardOut - .1, t1: T.fast[0] + .6, to: { x: 300, y: 790, z: 1.5 } },
      { t0: start('fast') + .1, t1: end('fast'), to: { x: 305, y: 800, z: 1.55 } },
      { t0: start('hero') - .05, t1: start('hero') + .8, to: { x: 510, y: 985, z: 1 } },
      { t0: T.v0, t1: GT.vland, blend: .8, to: function (t) { var z = 1 + .9 * eio(seg(t, T.v0, T.v0 + .9)); return { x: edge(t) - 250 / z, y: g5y, z: z }; } },
      { t0: T.pull0, t1: T.pull1, to: { x: 510, y: 975, z: 1 } },
      { t0: T.pull1 + 1.0, t1: T.peel, to: { x: 510, y: 995, z: 1 } },
      { t0: T.peel, t1: T.peel + .75, to: { x: 370, y: 1205, z: 1.5 } },
      { t0: T.peel + .75, t1: start('none') - .2, to: { x: 372, y: 1205, z: 1.53 } },
      { t0: start('none') - .2, t1: start('none') + .5, to: { x: 300, y: 1285, z: 1.7 } },
      { t0: start('none') + .5, t1: S('end').t0, to: { x: 300, y: 1295, z: 1.78 } }
    ];
  }

  /* the footage: foreground on frame 0 and the end vote, dimmed plates behind the paper (rule 11).
     Every use under 5 s, each range once; all real footage together stays under 85 % of the runtime. */
  function clipUses() {
    CLIP.reset(); U = {};
    function fit(name, t0, t1) { var c = CLIP.manifest().clips[name]; return Math.min(1, (c.frames / 30 - .05) / (t1 - t0)); }
    var b0 = S('board').t0, e0 = S('end').t0;
    U.hook = CLIP.use('drive', 0, b0, { speed: fit('drive', 0, b0), zoom: [1.0, 1.16], focus: [.6, .45], note: 'frame 0: GTA 6 gameplay (Trailer 2) under GTA 6 and our platform stack, NOT LISTED on PC' });
    var em = e0 + (DUR - e0) / 2;
    U.end = CLIP.use('drive2', e0, em, { speed: fit('drive2', e0, em), zoom: [1.12, 1.0], focus: [.6, .45], note: 'end: GTA 6 gameplay under the vote WAIT or BUY A CONSOLE and the platform stack' });
    CLIP.use('lot', em, DUR + .02, { plate: true, speed: fit('lot', em, DUR + .02), zoom: [1.0, 1.1], focus: [.5, .45], note: 'end: background plate under the vote and the platform stack, credited' });
    function plate(name, t0, t1) { var v5 = GREYC[name]; return CLIP.use(name, t0, t1, { plate: true, speed: fit(name, t0, t1), zoom: v5 ? [1.2, 1.16] : [1.08, 1.0], focus: v5 ? [.5, 0] : [.5, .5], note: v5 ? 'background plate, credited; framed above the 2013 video\'s burned-in subtitles' : 'background plate, credited' }); }
    plate('polish', b0, start('ask') - .05);
    plate('window', start('ask') - .05, start('boss') + .3);
    plate('gym', start('fast') - .1, start('hero') - .05);
    plate('v5jump', start('hero') - .05, at('hero', 'waited'));
    plate('v5heli', at('hero', 'waited'), start('twice') - .05);
    plate('v5grove', start('twice') - .05, start('rdr') - .05);
    plate('shop', start('none') - .1, e0);
  }

  function render(t, samples, shutter, fps) {
    t = clamp(t, 0, DUR); samples = samples || 1;
    if (samples === 1) { POSTERMODE = t === window.FILM.POSTER; frame(ctx, t); POSTERMODE = false; return; }
    var span = (shutter || .5) / (fps || 30);
    for (var k = 0; k < samples; k++) {
      frame(tctx, clamp(t - span / 2 + span * (k + .5) / samples, 0, DUR));
      actx.globalAlpha = k === 0 ? 1 : 1 / (k + 1); actx.drawImage(tmp, 0, 0);
    }
    ctx.globalAlpha = 1; ctx.drawImage(acc, 0, 0);
  }

  /* ---------- sound: paper and desk foley, cut to the pauses; no music (Isac adds a TikTok sound) ---------- */
  function SCORE(ac) {
    var sr = ac.sampleRate, rnd = mulberry(7);
    var master = ac.createGain(); master.gain.value = .8;
    var hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 38;
    var comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3; comp.attack.value = .004; comp.release.value = .15;
    master.connect(hp); hp.connect(comp); comp.connect(ac.destination);
    var nb = ac.createBuffer(1, sr * 3, sr), nd = nb.getChannelData(0); for (var i = 0; i < nd.length; i++) nd[i] = rnd() * 2 - 1;
    function bus(g, pan) { var o = ac.createGain(); o.gain.value = g; var p = ac.createStereoPanner(); p.pan.value = pan || 0; o.connect(p); p.connect(master); return o; }
    function env(pm, pts) { pm.setValueAtTime(pts[0][1], Math.max(0, pts[0][0])); for (var k = 1; k < pts.length; k++) pm.linearRampToValueAtTime(pts[k][1], Math.max(0, pts[k][0])); }
    function noise(t0, dur) { var s = ac.createBufferSource(); s.buffer = nb; s.loop = true; s.start(Math.max(0, t0), rnd() * 2, dur); return s; }
    function osc(type, f, t0, t1, pts, pan) { var o = ac.createOscillator(), og = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, Math.max(0, t0)); o.connect(og); og.connect(bus(1, pan)); env(og.gain, pts); o.start(Math.max(0, t0)); o.stop(Math.max(0, t1)); return o; }
    function band(t0, t1, f0, f1, g0, g1, q, pan) { var o = bus(1, pan), bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = q || .7; var n = noise(t0, t1 - t0 + .1); n.connect(bp); bp.connect(o); env(bp.frequency, [[t0, f0], [t1, f1]]); env(o.gain, [[t0, 0], [t0 + (t1 - t0) * .4, g0], [t1 - .02, g1], [t1, 0]]); }
    function tick(t, g) { var n = noise(t, .03), bp = ac.createBiquadFilter(); bp.type = 'highpass'; bp.frequency.value = 3200; var o = bus(1, (rnd() - .5) * .3); n.connect(bp); bp.connect(o); env(o.gain, [[t, 0], [t + .003, .16 * (g || 1)], [t + .024, 0]]); }
    function thump(t, g, f) { var o = osc('sine', f || 150, t, t + .2, [[t, 0], [t + .004, g || .4], [t + .14, 0]]); o.frequency.exponentialRampToValueAtTime(50, t + .12); }
    /* a paper slap in 1-3 kHz on top of each body, so the hits read on a phone speaker (LESSONS wifi r2) */
    function slap(t, g) { var n = noise(t, .06), bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2000; bp.Q.value = 1.4; var o = bus(1, (rnd() - .5) * .2); n.connect(bp); bp.connect(o); env(o.gain, [[t, 0], [t + .002, .5 * g], [t + .05, 0]]); }
    function clack(t, g) { var n = noise(t, .05), bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1300; bp.Q.value = 4; var o = bus(1, (rnd() - .5) * .4); n.connect(bp); bp.connect(o); env(o.gain, [[t, 0], [t + .002, .55 * g], [t + .045, 0]]); thump(t + .005, .22 * g); tick(t + .06, .3 * g); }
    function stamp(t, g, heavy) { thump(t, .7 * g); if (heavy) thump(t + .01, .45 * g, 90); slap(t, .5 * g); var sn = noise(t, .12), sl = ac.createBiquadFilter(); sl.type = 'lowpass'; sl.frequency.value = 1500; var so = bus(1); sn.connect(sl); sl.connect(so); env(so.gain, [[t, 0], [t + .004, .32 * g], [t + .1, 0]]); }
    function popS(t, g) { var o = osc('sine', 300, t, t + .12, [[t, 0], [t + .004, .14 * (g || 1)], [t + .1, 0]]); o.frequency.exponentialRampToValueAtTime(900, t + .08); slap(t, .12 * (g || 1)); }
    function tear(t, t1, g) { band(t, t1, 700, 2600, .05 * g, .04 * g, 1.8); for (var j = 0; j < 4; j++) tick(t + (t1 - t) * (j + .5) / 4, .12 * g); }
    function paper(t, g) { band(t, t + .18, 2500, 4500, .07 * g, .02 * g, 1.5); tick(t + .1, .25 * g); thump(t + .1, .18 * g); slap(t + .1, .15 * g); }
    var LEVEL = { tick: 9, stamp: 1.5, tear: 50, blip: 20, pop: 10, swish: 30, whoosh: 30, paper: 6, clack: 6.5 };
    EV.forEach(function (e) {
      var g = (e.g == null ? 1 : e.g) * (LEVEL[e.type] || 1);
      if (e.type === 'clack') clack(e.t, g);
      else if (e.type === 'tick') { tick(e.t, .9 * g); thump(e.t, .08 * g); }
      else if (e.type === 'stamp') stamp(e.t, g, e.heavy);
      else if (e.type === 'tear') tear(e.t, e.t + .2, g);
      else if (e.type === 'pop') popS(e.t, g);
      else if (e.type === 'paper') paper(e.t, g);
      else if (e.type === 'whoosh') band(e.t, e.t + .18, 600, 3200, .09 * g, .02, 1.2);
      else if (e.type === 'swish') band(e.t, e.t + .24, 900, 5200, .1 * g, .02, 1.6);
    });
    var MUSIC = false;
    if (MUSIC) { /* intentionally empty */ }
    env(master.gain, [[0, .8], [DUR - .3, .8], [DUR, .55]]);
    /* room tone (jury r2 fix 7: no -70 dB holes): a soft low hiss under the whole film */
    (function () { var o = bus(1), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1100; lp.Q.value = .5;
      var n = noise(0, DUR); n.connect(lp); lp.connect(o); o.gain.value = window.ROOM_GAIN || .045; })();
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
    var fonts = ['900 84px Archivo', '800 84px Archivo', '700 46px Archivo', '600 46px Archivo', '500 30px "Geist Mono"', '700 30px "Geist Mono"', '400 60px "Instrument Serif"'];
    return Promise.all([CLIP.load('clips.json')].concat(fonts.map(function (f) { return document.fonts.load(f, 'Aa0%°×−≈≠µ“”’·→…#?‹|~✓'); }))).then(function () { return document.fonts.ready; }).then(function () {
      STEX = {}; clipUses();
      window.READY = true;
    });
  }

  initTimes();
  var POSTER_T = Math.min(T.pull1 + .15, start('twice') - .05);
  window.FILM = { bare: function () { ctx.setTransform(1, 0, 0, 1, 0, 0); stage(ctx); }, W: W, H: H, DUR: DUR, POSTER: POSTER_T, SLUG: 'gta-pc', SHOTS: SC.map(function (s) { return { id: s.id, name: s.name, t0: s.t0, t1: s.t1 }; }), init: init, render: render, frame: frame, LIVE: LIVE };
  window.BOUNDS_RUN = function (step) {
    BOUNDS = []; var o = {};
    for (var t = 0; t <= DUR + 1e-6; t += step || 1 / 15) { CURT = t; POSTERMODE = false; frame(ctx, t); }
    BOUNDS.forEach(function (b) { var r = o[b.text] || (o[b.text] = { text: b.text, from: b.t, to: b.t, x0: b.x0, x1: b.x1, y1: b.y1, n: 0 }); r.to = b.t; r.n++; r.x0 = Math.min(r.x0, b.x0); r.x1 = Math.max(r.x1, b.x1); r.y1 = Math.max(r.y1, b.y1); });
    BOUNDS = null; return Object.keys(o).map(function (k) { return o[k]; });
  };
  window.DUR = DUR; window.EV = EV; window.TEXTS = TEXTS; window.SCORE = SCORE; window.READY = false;
  window.render = function (t, s, sh, fps) { render(t, s, sh, fps); };
})();
