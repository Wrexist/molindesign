/* "Which skyline is GTA 6?": Delta, VIDEO-PLAN format 1 (GTA 5 vs GTA 6, same thing side by side), slug gta-skyline. Sources in BRIEF.md.
   Rockstar's GTA V Gameplay Video (July 9 2013) opens, after the ESRB card, on a downtown skyline against a low sun with a blimp
   (6.05-8.0 s); Rockstar's GTA VI: An Extended Look (Aug 27 2026) shows a downtown skyline against a low sun at 26:09.9-26:12.8
   with a helicopter, a plane and a tower whose lit facade shows a US flag. We compare those two shots only ("the GTA 5 shot has",
   IN THESE TWO SHOTS, 2013 SHOT / 2026 SHOT): no city names, no sunset/sunrise, no "only". Muted official clips, each use under 5 s.
   Jury r1 cut: no drawn copies of the shots, one source line over the real split (postcards flip between its halves),
   the sky log is a cream postcard with postmark entries, the flag gets a 3.5x push and hold.
   Pure function of t. Contract: window.FILM, DUR, render(t), READY, EV, TEXTS(t), SCORE(ctx). Engine from gta-airport. */
(function () {
  'use strict';
  var W = 1080, H = 1920, VO = window.VO, DUR = VO.dur, CX = 510;
  var INK = '#120e16', PANEL = '#1b1620', CREAM = '#f6ecd8', CREAM2 = '#e9dcc0', CORAL = '#ff5b45', AMBER = '#ffc04d';
  var VIO = '#8f7bb5', VIOD = '#4b3f66', BURN = '#e0602f', BURND = '#3b241b';
  var DISP = 'Archivo', MONO = '"Geist Mono"';
  var BY1 = 1470, TAU = Math.PI * 2;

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
  var BODY = { flap: .2, tick: .05, thud: .2, whoosh: .35, stamp: .15, tickrun: .06, flaprun: .4 };
  function nearGap(t, type, m) {
    var bd = BODY[type] || .12, best = null;
    free(m == null ? .08 : m).forEach(function (f) { var lo = f[0], hi = f[1] - bd; if (hi < lo) return; var c = clamp(t, lo, hi); if (best === null || Math.abs(c - t) < Math.abs(best - t)) best = c; });
    return best;
  }
  var GT = {}, EV = [];
  /* a hit in the nearest voice gap (within tol), else none */
  function G(id, t, type, tol, gain, m) {
    var n = nearGap(t, type, m);
    if (n !== null && Math.abs(n - t) <= (tol == null ? .3 : tol)) { GT[id] = n; EV.push({ t: n, type: type, g: gain == null ? 1 : gain, id: id }); }
    else GT[id] = t;
    return GT[id];
  }
  /* a hit placed under the voice on purpose (a visual that must land on a word); trimmed and measured under the words */
  function U2(id, t, type, gain) { GT[id] = t; EV.push({ t: t, type: type, g: gain == null ? 1 : gain, id: id, under: true }); return t; }

  /* ---------- canvas + safe-area check ---------- */
  var cv, ctx, tmp, tctx, acc, actx, LIVE = { grain: true, text: true }, LIVE2 = { bg: true, clip: true };
  function mk(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
  var BOUNDS = null, NOREC = false, CURT = 0, SAFE = { x0: 90, x1: 930, y1: 1450 };
  function recBox(g, x0, y0, x1, y1, text) {
    if (!BOUNDS || NOREC || (g !== ctx && g !== tctx) || g.globalAlpha < .05) return;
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

  /* ---------- type (36 px floor) ---------- */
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
    o = o || {}; g.save(); font(g, Math.max(36, px), o.wt || 700, MONO); ls(g, o.ls == null ? 2 : o.ls);
    g.textAlign = o.align || 'left'; g.textBaseline = 'middle'; g.fillStyle = o.col || CREAM; g.fillText(s, x, y); var w = g.measureText(s).width; g.restore(); return w;
  }
  function tw(s, px, st, wt) { var m = mk(4, 4).getContext('2d'); cond(m, st || 'condensed'); font(m, px, wt || 900); ls(m, 1); var w = m.measureText(s).width; unst(m); return w; }
  function chip(g, s, x, y, px, bg, fg, o) {
    o = o || {}; var w = tw(s, px) + px * .9, h = px * 1.32;
    g.save(); if (o.rot) { g.translate(x, y); g.rotate(o.rot); g.translate(-x, -y); }
    rr(g, x - w / 2 + 4, y - h / 2 + 8, w, h, h * .18); g.fillStyle = 'rgba(0,0,0,.45)'; g.fill();
    rr(g, x - w / 2, y - h / 2, w, h, h * .18); g.fillStyle = bg; g.fill();
    if (o.edge !== false) { g.lineWidth = Math.max(3, px * .06); g.strokeStyle = o.edge || 'rgba(0,0,0,.35)'; g.stroke(); }
    if (o.dbl) { rr(g, x - w / 2 + 7, y - h / 2 + 7, w - 14, h - 14, h * .14); g.lineWidth = 3; g.strokeStyle = o.dbl; g.stroke(); }
    T2(g, s, x, y, px, { col: fg }); g.restore(); return w;
  }
  function disc(g, x, y, r, c) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = c; g.fill(); }

  /* ---------- the native move: THE POSTMARK. A rubber-stamp chip with a double rule and cancel lines thumps down ---------- */
  function postmark(g, s, x, y, px, t, a, bg, fg, o) {
    o = o || {}; var k = seg(t, a, a + .2); if (k <= 0) return; var nr = NOREC; NOREC = nr || k < .999;
    var out = o.out == null ? 1 : o.out; if (out <= 0) { NOREC = nr; return; }
    g.save(); g.globalAlpha *= clamp(k * 3, 0, 1) * out; g.translate(x, y);
    var sc = lerp(1.7, 1, eo(k)) * kn(t, a + .2, .12) * (o.knock ? kn(t, o.knock, .1) : 1) * (o.knock2 ? kn(t, o.knock2, .1) : 1); g.scale(sc, sc);
    var rot = o.rot == null ? -.04 : o.rot; g.rotate(rot);
    var w = tw(s, px) + px * .9;
    if (o.lines !== false) {     /* cancel lines: four waves to the left (or right) of the chip */
      var side = o.side || -1, L = o.len || 170, x0 = side < 0 ? -w / 2 - 12 : w / 2 + 12;
      g.strokeStyle = o.lineCol || bg; g.lineWidth = 6; g.lineCap = 'round';
      for (var i = 0; i < 4; i++) { var yy = (i - 1.5) * 16; g.beginPath(); for (var q = 0; q <= 24; q++) { var xx = x0 + side * L * q / 24 * eo(k); var w8 = Math.sin(q * .9 + i) * 4; if (q === 0) g.moveTo(xx, yy + w8); else g.lineTo(xx, yy + w8); } g.stroke(); }
    }
    chip(g, s, 0, 0, px, bg, fg, { dbl: o.dbl || 'rgba(0,0,0,.28)' });
    g.restore(); NOREC = nr;
  }
  function sticker(g, s, x, y, px, k, lx, ly, o) {
    if (k <= 0) return; o = o || {}; var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= clamp(k * 3, 0, 1) * (o.a == null ? 1 : o.a);
    if (lx != null) { g.strokeStyle = o.line || CREAM; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y); g.lineTo(lerp(x, lx, eo(k)), lerp(y, ly, eo(k))); g.stroke(); disc(g, lx, ly, 10 * eo(k), o.line || CREAM); }
    g.translate(x, y); var s2 = lerp(1.3, 1, eo(k)) * (o.knock ? kn(o.t, o.knock, .1) : 1) * (o.knock2 ? kn(o.t, o.knock2, .1) : 1); g.scale(s2, s2); chip(g, s, 0, 0, px, o.bg || CREAM, o.fg || INK, { rot: o.rot == null ? -.03 : o.rot }); g.restore(); NOREC = nr;
  }
  function ring(g, x, y, rx, ry, k, col, lw) {
    if (k <= 0) return; g.save(); g.strokeStyle = col || CORAL; g.lineWidth = lw || 9; g.lineCap = 'round';
    var s = 1 + .25 * (1 - eo(k)); g.beginPath(); g.ellipse(x, y, rx * s, ry * s, 0, -Math.PI / 2, -Math.PI / 2 + TAU * eo(k)); g.stroke(); g.restore();
  }
  function panel(g, x, y, w, h, o) {
    o = o || {}; rr(g, x + 10, y + 18, w, h, 18); g.fillStyle = 'rgba(0,0,0,.5)'; g.fill();
    rr(g, x, y, w, h, 18); g.fillStyle = o.bg || CREAM; g.fill(); if (o.edge !== false) { g.lineWidth = 4; g.strokeStyle = o.edge || 'rgba(0,0,0,.2)'; g.stroke(); }
  }

  /* =====================================================================================================
     FOOTAGE: full-width cards, smoothed slow motion (blend to the next source frame), a credit chip.
     Jury r1: no drawn copies of the shots any more; every picture of a skyline is Rockstar's own frame.
     ===================================================================================================== */
  var TOPC = { x: 0, y: 360, w: 1080, h: 540 }, BOTC = { x: 0, y: 920, w: 1080, h: 540 };
  var FULL = { x: 0, y: 500, w: 1080, h: 760 }, FLAGC = { x: 0, y: 480, w: 1080, h: 900 };
  var LOG = { x: 100, y: 500, w: 820, h: 860 };
  var T = {}, U = {}, BG, NOISE, CUTS = [];
  function srcAt(u, t) { var l = t - u.t0; if (u.freeze != null) l = Math.min(l, u.freeze); return u.from + l * u.speed; }
  function trackS(s, pts) {
    var i = 0; while (i < pts.length - 2 && s > pts[i + 1][0]) i++;
    var a = pts[i], b = pts[Math.min(i + 1, pts.length - 1)], k = b[0] === a[0] ? 0 : clamp((s - a[0]) / (b[0] - a[0]), 0, 1);
    return [lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
  }
  /* tracked points, (seconds into the cut, x, y as 0..1 of the source frame), read off the clip frames on a 10 % grid */
  var BLIMP = [[0, .62, .093], [.97, .618, .125], [1.93, .64, .157]];
  var HELI = [[0, .026, .236], [1.37, .05, .223], [2.77, .083, .208]];
  var PLANE = [[0, .456, .213], [1.37, .461, .221], [2.77, .474, .226]];
  var FLAG = [[0, .622, .39], [1.37, .623, .387], [2.77, .625, .394]];
  function pt(u, t, pts) { var tt = Math.min(t, u.t1 - 1e-3), s = srcAt(u, tt), p = trackS(s, pts); return p; }
  function scr(u, t, p, R) { return CLIP.toScreen(u, Math.min(t, u.t1 - 1e-3), p[0], p[1], R.x, R.y, R.w, R.h); }
  function foot(g, u, t, R, o) {
    o = o || {}; var tt = Math.min(t, u.t1 - 1e-3);
    var q0 = CLIP.toScreen(u, tt, 0, 0, R.x, R.y, R.w, R.h), q1 = CLIP.toScreen(u, tt, 1, 1, R.x, R.y, R.w, R.h);
    var c = CLIP.manifest().clips[u.clip], fi = srcAt(u, tt) * c.fps, frac = fi - Math.floor(fi);
    g.save(); g.beginPath(); g.rect(R.x, R.y, R.w, R.h); g.clip(); g.fillStyle = '#050505'; g.fillRect(R.x, R.y, R.w, R.h);
    g.filter = 'brightness(' + (o.br || 1.04) + ') contrast(1.05) saturate(1.08)';
    g.drawImage(CLIP.frameAt(u, tt).img, q0[0], q0[1], q1[0] - q0[0], q1[1] - q0[1]);
    if (u.speed > 0 && u.speed < .99 && frac > .03 && u.freeze == null) {
      var nx = CLIP.frameAt(u, tt + 1 / (c.fps * u.speed)).img; g.globalAlpha *= frac; g.drawImage(nx, q0[0], q0[1], q1[0] - q0[0], q1[1] - q0[1]);
    }
    g.filter = 'none'; g.restore();
  }
  function credit(g, u, x, y, a) {
    if (!u || a <= 0) return; var src = CLIP.manifest().sources[CLIP.manifest().clips[u.clip].src];
    var txt = 'CLIP · ' + String(src.credit || 'Rockstar Games').toUpperCase(), px = 36;
    g.save(); g.globalAlpha *= a; var w = tw(txt, px, 'condensed', 700) + 28;
    g.fillStyle = 'rgba(18,14,22,.8)'; rr(g, x, y - 26, w, 52, 6); g.fill();
    g.save(); cond(g, 'condensed'); font(g, px, 700); ls(g, 1); g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = CREAM; g.fillText(txt, x + 14, y + 2); g.restore(); unst(g);
    g.restore();
  }
  function edgeLines(g, R, col) { g.fillStyle = col || CREAM; g.fillRect(R.x, R.y - 6, R.w, 6); g.fillRect(R.x, R.y + R.h, R.w, 6); }

  function buildBG() {
    var c = mk(W, H), g = c.getContext('2d'), r = mulberry(2013);
    var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#1c1620'); gr.addColorStop(.6, '#141017'); gr.addColorStop(1, '#0c0a0e'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    for (var k = 0; k < 9000; k++) { g.fillStyle = r() < .5 ? 'rgba(255,240,220,.022)' : 'rgba(0,0,0,.09)'; g.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2); }
    var glow = g.createRadialGradient(540, 980, 50, 540, 980, 1100); glow.addColorStop(0, 'rgba(255,150,90,.08)'); glow.addColorStop(1, 'rgba(255,150,90,0)'); g.fillStyle = glow; g.fillRect(0, 0, W, H);
    return c;
  }

  /* ---------- beat 1: the split (frame 0, the sources) and its seam ---------- */
  /* jury r2 fix 3: the hook title is one line at the full safe width (x 90-930), extra-condensed so the caps stand taller */
  var TITLEY = 262;
  function titleBlock(g, t, k) {
    if (k <= 0) return; var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= k; g.translate(0, -40 * (1 - k));
    var px = 150, s1 = 'WHICH SKYLINE IS ', s2 = 'GTA 6?', ST = 'extra-condensed';
    while (tw(s1 + s2, px, ST) > 796 && px > 60) px -= 2;
    var w1 = tw(s1, px, ST), w2 = tw(s2, px, ST), x0 = CX - (w1 + w2) / 2;
    T2(g, s1.trim(), x0 + tw(s1.trim(), px, ST) / 2, TITLEY, px, { col: CREAM, st: ST });
    T2(g, s2, x0 + w1 + w2 / 2, TITLEY, px, { col: AMBER, st: ST });
    g.restore(); NOREC = nr;
  }
  /* each postcard turns over on its own (jury r2 fixes 1-2): a flip squeezes the old side to an edge and opens the new one.
     Footage is drawn only while a card shows its front, so the written backs pay for the longer sky reveals (50 % cap). */
  var FH = .16;
  function cardSide(t, flips) {
    var side = 'front', open = 0, s = 1;
    flips.forEach(function (f) { if (t >= f[0]) { side = f[1]; open = f[0]; } var d = Math.abs(t - f[0]); if (d < FH) s = Math.min(s, Math.max(.02, Math.sin(Math.PI / 2 * d / FH))); });
    return { side: side, open: open, s: s };
  }
  /* the back of our postcard (ours, no footage): which video it is, its date as a postmark, the year in the stamp box */
  function cardBack(g, R, t, open, top) {
    g.fillStyle = CREAM; g.fillRect(R.x, R.y, R.w, R.h);
    var col = top ? VIO : BURN;
    g.save(); g.setLineDash([10, 8]); g.lineWidth = 5; g.strokeStyle = col; g.strokeRect(R.x + 780, R.y + 40, 150, 170); g.restore();
    T2(g, top ? '2013' : '2026', R.x + 855, R.y + 125, 54, { col: col });
    M2(g, 'POST CARD', R.x + 120, R.y + 72, 40, { col: 'rgba(18,14,22,.55)', ls: 4 });
    T2(g, top ? 'GTA V ·' : 'GTA VI ·', R.x + 120, R.y + 150, 72, { col: top ? VIOD : BURND, align: 'left' });
    T2(g, top ? 'GAMEPLAY VIDEO' : 'AN EXTENDED LOOK', R.x + 120, R.y + 248, 96, { col: INK, align: 'left', max: 640 });
    if (top) {
      postmark(g, 'JULY 9, 2013', 340, R.y + 410, 58, t, open + .08, VIO, INK, { rot: -.04, len: 110 });
      postmark(g, 'FIRST SHOT', 745, R.y + 405, 58, t, open + .2, CORAL, CREAM, { rot: .04, lines: false });
    } else {
      postmark(g, 'AUG 27, 2026', 345, R.y + 410, 58, t, open + .08, BURN, INK, { rot: -.04, len: 110 });
      postmark(g, '26:10', 760, R.y + 405, 64, t, open + .2, CORAL, CREAM, { rot: .04, lines: false });
    }
  }
  function splitBeat(g, t, seam) {
    if (!seam && t >= T.logCut) return;
    var k = seam ? eo(seg(t, T.seamIn, T.seamIn + .12)) : 1;
    g.save(); g.globalAlpha *= k;
    if (seam) {
      foot(g, U.s5, t, TOPC, { br: 1.04 }); foot(g, U.se, t, BOTC, { br: 1.08 });
      edgeLines(g, TOPC, CREAM2); edgeLines(g, BOTC, CREAM2); g.restore(); return;
    }
    [[TOPC, T.topFlips, true], [BOTC, T.botFlips, false]].forEach(function (c) {
      var R = c[0], cs = cardSide(t, c[1]), top = c[2], cy = R.y + R.h / 2, nr = NOREC;
      g.save(); g.translate(0, cy); g.scale(1, cs.s); g.translate(0, -cy); NOREC = nr || cs.s < .999;
      if (cs.side === 'back') {
        cardBack(g, R, t, cs.open, top);
        /* the card not being talked about rests a shade darker */
        var dim = top ? (t >= T.botOn ? .14 : 0) : (t >= T.topOn && t < T.topOff ? .14 : 0);
        if (dim) { g.fillStyle = 'rgba(18,14,22,' + dim + ')'; g.fillRect(R.x, R.y, R.w, R.h); }
      } else {
        var u = top ? (t < T.fa ? U.h5 : U.a5) : (t < T.fa ? U.he : U.be);
        foot(g, u, t, R, { br: top ? 1.04 : 1.08 });
        if (top) topMarks(g, t); else botMarks(g, t);
        edgeLines(g, R, CREAM2);
        /* the card being described gets a frame: cream for the top (srcA), coral for the answer (srcB) */
        if (t >= T.fa) {
          var on = top ? T.topOn : T.botOn, fa = seg(t, on, on + .15);
          g.save(); g.globalAlpha *= fa; g.strokeStyle = top ? CREAM : CORAL; g.lineWidth = (top ? 10 : 12) * (top ? 1 : kn(t, on, .3)); g.strokeRect(R.x + 8, R.y + 8, R.w - 16, R.h - 16); g.restore();
        }
      }
      NOREC = nr; g.restore();
    });
    g.restore();
  }
  /* the top card's marks: 2013 · GTA 5 (frame 0 payoff), then on the source line FIRST SHOT and the date */
  function topMarks(g, t) {
    postmark(g, '2013 · GTA 5', 690, 850, 62, t, T.st13, CREAM, INK, { rot: .03, lineCol: CREAM, len: 150 });
    if (t >= T.fa) {
      credit(g, U.a5, 100, TOPC.y + 44, 1);
      postmark(g, 'FIRST SHOT', 300, 560, 62, t, T.firstA, CORAL, CREAM, { rot: -.04, lines: false, knock: T.firstK });
      postmark(g, 'JULY 9, 2013', 700, 740, 56, t, T.vidA, CREAM, INK, { rot: .05, lineCol: CREAM, len: 130 });
    }
  }
  function botMarks(g, t) {
    postmark(g, '2026 · GTA 6', 690, 1390, 62, t, T.st26, CORAL, CREAM, { rot: -.04, lineCol: CORAL, len: 150 });
    if (t >= T.fa) {
      credit(g, U.be, 100, BOTC.y + 44, 1);
      postmark(g, 'AUG 27, 2026', 700, 1290, 56, t, T.pmE, CREAM, INK, { rot: .05, lineCol: CREAM, len: 130 });
      postmark(g, '26:10', 200, 1120, 62, t, T.tcE, BURN, INK, { rot: -.04, lines: false });
    }
  }

  /* ---------- beats 2-4: the sky log, our own card (no footage): IN THESE TWO SHOTS, 2013 SHOT / 2026 SHOT ---------- */
  var COLX = [305, 715], SLOTY = [990, 1085, 1180];
  /* jury r2 fix 5: each column's sky is a hand-cut stamp (flat sky, low sun, ink towers, a year postmark), no gradient, no "?".
     What each shot has is drawn into its stamp as the entry lands: blimp / helicopter, plane, a flag on one tower. */
  var TOWERS = [[0, 70, 22], [26, 118, 30], [60, 96, 24], [88, 150, 34], [126, 84, 26], [156, 132, 30], [190, 104, 28], [222, 160, 36], [262, 90, 28]];
  function skyStamp(g, t, x0, y0, w, h, i) {
    var sky = i ? '#f4b98a' : '#c9b6e4', sunx = i ? x0 + 205 : x0 + 225;
    g.fillStyle = CREAM; g.fillRect(x0 - 12, y0 - 12, w + 24, h + 24);
    for (var q = 0; q <= 12; q++) { disc(g, x0 - 12 + (w + 24) * q / 12, y0 - 12, 7, PANEL); disc(g, x0 - 12 + (w + 24) * q / 12, y0 + h + 12, 7, PANEL); }
    for (var j = 0; j <= 8; j++) { disc(g, x0 - 12, y0 - 12 + (h + 24) * j / 8, 7, PANEL); disc(g, x0 + w + 12, y0 - 12 + (h + 24) * j / 8, 7, PANEL); }
    g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip();
    g.fillStyle = sky; g.fillRect(x0, y0, w, h);
    disc(g, sunx, y0 + h - 70, 34, AMBER);
    g.fillStyle = i ? BURND : VIOD; TOWERS.forEach(function (b) { g.fillRect(x0 + b[0], y0 + h - b[1] * .62, b[2], b[1] * .62); });
    if (!i) {  /* a palm at the left edge of the 2013 stamp */
      g.strokeStyle = VIOD; g.lineWidth = 6; g.beginPath(); g.moveTo(x0 + 30, y0 + h); g.quadraticCurveTo(x0 + 36, y0 + h - 60, x0 + 28, y0 + h - 104); g.stroke();
      for (var f = 0; f < 5; f++) { var an = -2.6 + f * .55; g.beginPath(); g.moveTo(x0 + 28, y0 + h - 104); g.quadraticCurveTo(x0 + 28 + Math.cos(an) * 30, y0 + h - 104 + Math.sin(an) * 30 - 10, x0 + 28 + Math.cos(an) * 52, y0 + h - 104 + Math.sin(an) * 44 + 12); g.stroke(); }
    }
    /* the entries, drawn flat into the sky as they land */
    var pk;
    if (!i && (pk = eo(seg(t, T.blimpIn, T.blimpIn + .25))) > 0) {
      g.save(); g.translate(x0 + 150, y0 + 52 + 2 * Math.sin(t * 2.2)); g.scale(pk, pk); g.fillStyle = INK;
      g.beginPath(); g.ellipse(0, 0, 44, 16, 0, 0, TAU); g.fill();
      g.beginPath(); g.moveTo(38, 0); g.lineTo(58, -16); g.lineTo(58, 16); g.closePath(); g.fill(); g.fillRect(-8, 14, 18, 7); g.restore();
    }
    if (i && (pk = eo(seg(t, T.heliIn, T.heliIn + .25))) > 0) {
      g.save(); g.translate(x0 + 70, y0 + 60); g.scale(pk, pk); g.fillStyle = INK; g.strokeStyle = INK; g.lineWidth = 4;
      g.beginPath(); g.ellipse(0, 0, 16, 11, 0, 0, TAU); g.fill(); g.fillRect(10, -3, 30, 5); g.fillRect(38, -9, 4, 12);
      var rw = 30 * Math.cos(t * 40); g.beginPath(); g.moveTo(-rw, -16); g.lineTo(rw, -16); g.stroke(); g.fillRect(-2, -16, 4, 6); g.restore();
    }
    if (i && (pk = eo(seg(t, T.planeIn, T.planeIn + .25))) > 0) {
      g.save(); g.translate(x0 + 160 + 6 * Math.sin(t * .9), y0 + 44); g.scale(pk, pk); g.fillStyle = INK;
      g.fillRect(-40, -3, 80, 6); g.beginPath(); g.arc(0, 0, 8, 0, TAU); g.fill(); g.fillRect(-4, -16, 8, 14); disc(g, -22, 6, 6, INK); disc(g, 22, 6, 6, INK); g.restore();
    }
    if (i && (pk = eo(seg(t, T.usLog, T.usLog + .25))) > 0) {  /* the flag on the tallest tower's facade */
      var fx = x0 + 226, fy = y0 + h - 160 * .62 + 12;
      g.save(); g.globalAlpha *= pk; for (var st = 0; st < 5; st++) { g.fillStyle = st % 2 ? CREAM : CORAL; g.fillRect(fx, fy + st * 9, 24, 9); }
      g.fillStyle = '#3a4a8c'; g.fillRect(fx, fy, 11, 18); g.restore();
    }
    g.restore();
    /* a postmark ring with the year across the stamp's corner, cancel waves running into the sky */
    var px0 = x0 + 34, py0 = y0 + 16;
    g.save(); g.strokeStyle = 'rgba(18,14,22,.7)'; g.lineWidth = 4; g.beginPath(); g.arc(px0, py0, 50, 0, TAU); g.stroke();
    g.beginPath(); g.arc(px0, py0, 42, 0, TAU); g.stroke();
    for (var c = 0; c < 3; c++) { g.beginPath(); for (var s = 0; s <= 16; s++) { var xx = px0 + 56 + s * 6, yy = py0 - 14 + c * 14 + Math.sin(s * .9 + c) * 3; if (s === 0) g.moveTo(xx, yy); else g.lineTo(xx, yy); } g.stroke(); }
    g.restore();
    T2(g, i ? '2026' : '2013', px0, py0, 36, { col: INK, st: 'extra-condensed' });
  }
  function logBeat(g, t) {
    if (t < T.logCut - .02 || t >= T.endCut + .35) return;
    if (t >= T.blimpCut && t < T.blimpOut) return;
    if (t >= T.heliCut && t < T.heliOut) return;
    if (t >= T.flagCut && t < T.splitOut) return;
    var k = eo(seg(t, T.logCut, T.logCut + .3)), nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1); g.translate(0, (1 - k) * 240);
    var bob = 3 * Math.sin(TAU * t / 2.3);
    panel(g, LOG.x, LOG.y, LOG.w, LOG.h, { bg: CREAM });
    chip(g, 'IN THESE TWO SHOTS', CX, LOG.y + 74, 54, INK, CREAM, { edge: false });
    chip(g, '2013 SHOT', COLX[0], LOG.y + 176, 58, VIO, INK, { edge: false, rot: -.02 });
    chip(g, '2026 SHOT', COLX[1], LOG.y + 176, 58, BURN, INK, { edge: false, rot: .02 });
    g.save(); g.setLineDash([14, 12]); g.lineDashOffset = -t * 30; g.strokeStyle = 'rgba(18,14,22,.3)'; g.lineWidth = 4; g.beginPath(); g.moveTo(CX, LOG.y + 140); g.lineTo(CX, LOG.y + LOG.h - 40); g.stroke(); g.restore();
    [COLX[0], COLX[1]].forEach(function (x, i) { skyStamp(g, t, x - 140, LOG.y + 262 + (i ? -bob : bob), 280, 180, i); });
    /* "look at the sky": a coral arrow sweeps up the middle */
    var ak = eio(seg(t, T.arrowT, T.arrowT + .35)), ao = 1 - seg(t, T.arrowT + 1.1, T.arrowT + 1.4);
    if (ak > 0 && ao > 0) {
      var ax = CX, ay0 = LOG.y + 780, ay1 = lerp(ay0, LOG.y + 320, ak);
      g.save(); g.globalAlpha *= ao; g.strokeStyle = CORAL; g.lineWidth = 18; g.lineCap = 'round'; g.beginPath(); g.moveTo(ax, ay0); g.lineTo(ax, ay1); g.stroke();
      g.fillStyle = CORAL; g.beginPath(); g.moveTo(ax, ay1 - 50); g.lineTo(ax - 40, ay1 + 8); g.lineTo(ax + 40, ay1 + 8); g.closePath(); g.fill(); g.restore();
    }
    /* ruled lines, like a postcard's address side, under each entry */
    g.fillStyle = 'rgba(18,14,22,.16)'; [[0, 0], [1, 0], [1, 1], [1, 2]].forEach(function (s) { g.fillRect(COLX[s[0]] - 150, SLOTY[s[1]] + 44, 300, 3); });
    /* the column being talked about: a coral bracket */
    [[0, T.col13, T.col26], [1, T.col26, T.endCut + 1]].forEach(function (c) {
      var hk = eio(seg(t, c[1], c[1] + .25)) * (1 - seg(t, c[2] - .05, c[2] + .1)); if (hk <= 0) return;
      g.save(); g.globalAlpha *= hk; g.strokeStyle = CORAL; g.lineWidth = 8; rr(g, COLX[c[0]] - 190, LOG.y + 120, 380 * eo(hk), 700, 18); g.stroke(); g.restore();
    });
    /* the entries: postmark stamps */
    postmark(g, 'BLIMP', COLX[0], SLOTY[0], 56, t, T.blimpIn, VIO, INK, { rot: -.03, lines: false });
    postmark(g, 'HELICOPTER', COLX[1], SLOTY[0], 52, t, T.heliIn, BURN, INK, { rot: .02, lines: false });
    postmark(g, 'PLANE', COLX[1], SLOTY[1], 52, t, T.planeIn, BURN, INK, { rot: -.02, lines: false });
    postmark(g, 'US FLAG', COLX[1], SLOTY[2], 52, t, T.usLog, CORAL, CREAM, { rot: .03, lines: false });
    /* the recap: the two videos are 13 years apart (July 2013 -> Aug 2026) */
    postmark(g, '13 YEARS APART', CX, LOG.y + LOG.h - 62, 68, t, T.yrs, INK, CREAM, { rot: -.05, lines: false, knock: T.yrsK });
    g.restore(); NOREC = nr;
  }

  /* ---------- beats 5-6: the blimp, then the helicopter and the plane, on the real shots ---------- */
  /* jury r2 fix 1: each shot comes up on "shot", pushes in, rings on its word and holds before the log takes the stamp */
  function blimpBeat(g, t) {
    if (t < T.blimpCut || t >= T.blimpOut) return;
    var u = U.bl, z = 1 + 1.3 * eio(seg(t, T.blimpCut, T.blimpCut + .6)) + .15 * seg(t, T.blimpCut + .6, T.blimpOut); u.zoom = [z, z];
    foot(g, u, t, FULL); edgeLines(g, FULL, CREAM2);
    var p = scr(u, t, pt(u, t, BLIMP), FULL);
    ring(g, p[0], p[1], 120, 90, seg(t, T.blimpRing - .1, T.blimpRing + .2), CORAL, 10);
    sticker(g, 'BLIMP', 330, 1080, 76, seg(t, T.blimpLab - .1, T.blimpLab + .1), p[0] - 70, p[1] + 86, { bg: CORAL, fg: CREAM, line: CORAL, rot: -.04, t: t, knock: T.blimpLab });
    credit(g, u, 100, FULL.y + 44, 1);
  }
  function heliBeat(g, t) {
    if (t < T.heliCut || t >= T.heliOut) return;
    var v = U.hl, z = 1.1 + .2 * eio(seg(t, T.heliCut, T.heliCut + .5)) + .06 * seg(t, T.heliCut + .5, T.heliOut); v.zoom = [z, z];
    foot(g, v, t, FULL); edgeLines(g, FULL, CREAM2);
    var ph = scr(v, t, pt(v, t, HELI), FULL), pp = scr(v, t, pt(v, t, PLANE), FULL);
    ring(g, ph[0], ph[1], 66, 50, seg(t, T.heliRing - .1, T.heliRing + .2), CORAL, 9);
    ring(g, pp[0], pp[1], 66, 50, seg(t, T.planeRing - .1, T.planeRing + .2), CORAL, 9);
    sticker(g, 'HELICOPTER', 300, 1000, 60, seg(t, T.heliRing - .05, T.heliRing + .15), ph[0] + 20, ph[1] + 54, { bg: CORAL, fg: CREAM, line: CORAL, rot: -.03, t: t });
    sticker(g, 'PLANE', 760, 1000, 60, seg(t, T.planeRing - .05, T.planeRing + .15), pp[0], pp[1] + 54, { bg: CORAL, fg: CREAM, line: CORAL, rot: .03, t: t });
    credit(g, v, 100, FULL.y + 44, 1);
  }

  /* ---------- beat 7: the flag tower. Push 1x -> 3.5x, hold with US FLAG on it, snap on a hit to the split ---------- */
  function flagBeat(g, t) {
    if (t < T.flagCut || t >= T.snapT) return;
    var u = U.fl, z = 1 + 2.5 * eio(seg(t, T.flagCut, T.flagCut + .75)) + .12 * seg(t, T.flagCut + .75, T.snapT); u.zoom = [z, z];
    foot(g, u, t, FLAGC, { br: 1.1 }); edgeLines(g, FLAGC, CREAM2);
    var c = pt(u, t, FLAG), a = scr(u, t, [c[0] - .0105, c[1] - .0785], FLAGC), b = scr(u, t, [c[0] + .0105, c[1] + .0785], FLAGC);
    var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    ring(g, mx, my, (b[0] - a[0]) / 2 + 40, (b[1] - a[1]) / 2 + 40, seg(t, T.flagRing - .1, T.flagRing + .25), CORAL, 10);
    postmark(g, 'US FLAG', 300, 1230, 84, t, T.usIn, CORAL, CREAM, { rot: -.05, lines: false, knock: T.flagW });
    credit(g, u, 100, FLAGC.y + 44, 1);
  }
  /* jury r2 fix 4: the screenshot frame. Back to the frame-0 split with every ring on at once: blimp on top; helicopter,
     plane and the flag tower below. Held ~0.65 s, then the log takes the US FLAG stamp. */
  function recapSplit(g, t) {
    if (t < T.snapT || t >= T.splitOut) return;
    var u5 = U.r5, ue = U.re;
    foot(g, u5, t, TOPC, { br: 1.04 }); foot(g, ue, t, BOTC, { br: 1.08 });
    edgeLines(g, TOPC, CREAM2); edgeLines(g, BOTC, CREAM2);
    var k = function (i) { return seg(t, T.snapT + .04 + i * .05, T.snapT + .2 + i * .05); };
    var pb = scr(u5, t, pt(u5, t, BLIMP), TOPC), ph = scr(ue, t, pt(ue, t, HELI), BOTC), pp = scr(ue, t, pt(ue, t, PLANE), BOTC);
    var fc = pt(ue, t, FLAG), fa = scr(ue, t, [fc[0] - .0105, fc[1] - .0785], BOTC), fb = scr(ue, t, [fc[0] + .0105, fc[1] + .0785], BOTC);
    var fx = (fa[0] + fb[0]) / 2, fy = (fa[1] + fb[1]) / 2;
    ring(g, pb[0], pb[1], 70, 50, k(0), CORAL, 9);
    ring(g, ph[0], ph[1], 48, 38, k(1), CORAL, 8);
    ring(g, pp[0], pp[1], 48, 38, k(2), CORAL, 8);
    ring(g, fx, fy, (fb[0] - fa[0]) / 2 + 26, (fb[1] - fa[1]) / 2 + 26, k(3), CORAL, 8);
    sticker(g, 'BLIMP', 330, 560, 48, k(0), pb[0] - 50, pb[1] + 40, { bg: CORAL, fg: CREAM, line: CORAL, rot: -.04, t: t });
    sticker(g, 'HELICOPTER', 250, 1180, 48, k(1), ph[0] + 10, ph[1] + 38, { bg: CORAL, fg: CREAM, line: CORAL, rot: -.03, t: t });
    sticker(g, 'PLANE', 470, 1300, 48, k(2), pp[0], pp[1] + 38, { bg: CORAL, fg: CREAM, line: CORAL, rot: .03, t: t });
    sticker(g, 'US FLAG', 800, 1300, 48, k(3), fx, fy + (fb[1] - fa[1]) / 2 + 26, { bg: CORAL, fg: CREAM, line: CORAL, rot: .04, t: t });
    postmark(g, '2013 · GTA 5', 690, 850, 54, t, T.snapT - 1, CREAM, INK, { rot: .03, lines: false });
    postmark(g, '2026 · GTA 6', 690, 1400, 54, t, T.snapT - 1, CORAL, CREAM, { rot: -.04, lines: false });
  }

  /* ---------- beat 8: the vote card, both options alike (tiles in on "Which") ---------- */
  /* jury r2 fix 6: the tile frames (empty, dark) build with the card, so no frame is a blank card */
  function endBeat(g, t) {
    var k = eo(seg(t, T.endCut, T.endCut + .3)); if (k <= 0 || t >= T.seamIn) return;
    var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.translate(0, 900 * (1 - k));
    panel(g, 100, 500, 820, 860, { bg: CREAM });
    T2(g, 'WHICH SKYLINE', CX, 600, 96, { col: INK, max: 760 }); T2(g, 'WINS?', CX, 700, 96, { col: INK });
    [[310, '5', '2013', VIO, T.tile5, T.fiveW, 0], [710, '6', '2026', BURN, T.tile6, T.sixW, Math.PI]].forEach(function (o) {
      var x = o[0], y0 = 790, w = 330, hh = 480;
      /* the empty frame, in from the start */
      g.save(); rr(g, x - w / 2, y0, w, hh, 16); g.fillStyle = 'rgba(18,14,22,.88)'; g.fill(); g.lineWidth = 6; g.strokeStyle = o[3]; g.stroke();
      g.setLineDash([10, 8]); g.lineDashOffset = -t * 24; g.lineWidth = 4; rr(g, x - w / 2 + 26, y0 + 26, w - 52, hh - 52, 10); g.stroke(); g.restore();
      var fk = eio(seg(t, o[4], o[4] + .25)); if (fk <= 0) return;
      var bob = 1 + .025 * Math.sin(TAU * (t - T.endCut) / 1.3 + o[6]);
      var nr2 = NOREC; NOREC = nr2 || fk < .999;
      g.save(); g.translate(x, y0 + hh / 2); g.scale(bob * kn(t, o[5], .1), Math.max(.02, fk) * bob * kn(t, o[5], .1)); g.translate(-x, -(y0 + hh / 2));
      rr(g, x - w / 2 + 8, y0 + 14, w, hh, 16); g.fillStyle = 'rgba(0,0,0,.35)'; g.fill();
      rr(g, x - w / 2, y0, w, hh, 16); g.fillStyle = INK; g.fill(); g.lineWidth = 8; g.strokeStyle = o[3]; g.stroke();
      g.save(); g.setLineDash([10, 8]); g.lineWidth = 4; g.strokeStyle = o[3]; rr(g, x - w / 2 + 26, y0 + 26, w - 52, hh - 52, 10); g.stroke(); g.restore();
      T2(g, o[1], x, y0 + 230, 230, { col: o[3] });
      M2(g, o[2], x, y0 + 410, 44, { col: CREAM, align: 'center', ls: 3 });
      g.restore(); NOREC = nr2;
    });
    postmark(g, '13 YEARS APART', CX, 1338, 60, t, T.yrs, INK, CREAM, { rot: -.03, lines: false });
    g.restore(); NOREC = nr;
  }

  function props(g, t) {
    splitBeat(g, t, false);
    logBeat(g, t); blimpBeat(g, t); heliBeat(g, t); flagBeat(g, t); recapSplit(g, t); endBeat(g, t);
    if (t >= T.seamIn) splitBeat(g, t, true);
    if (POSTERMODE) { titleBlock(g, t, 1); return; }
    if (t < T.seamIn) titleBlock(g, t, 1 - eio(seg(t, T.titleOut, T.titleOut + .12)));
    else titleBlock(g, t, eio(seg(t, T.seamIn, T.seamIn + .12)));
  }

  /* CAPTIONS: cream tape, phrase by phrase. On the split they sit in the title slot above the cards; elsewhere above the card */
  var BREAK = {}, SPLIT = { srcB: ['bottom:'] }, NOCAP = { hook: 1, recap: 1, end: 1 };
  var CAPS = (function () {
    var outc = [];
    VO.lines.forEach(function (l) {
      if (NOCAP[l.id]) return;
      var cur = [], ws = l.words;
      ws.forEach(function (w, i) { cur.push(w); if ((/[.?!]["”]?$/.test(w.w) || (SPLIT[l.id] || []).indexOf(w.w.toLowerCase()) >= 0) && i < ws.length - 1) { cur.id = l.id; outc.push(cur); cur = []; } });
      if (cur.length) { cur.id = l.id; outc.push(cur); }
    });
    /* join a spoken clock time split by the word timer ("26:" + "10") */
    outc = outc.map(function (ws) { var o = []; ws.forEach(function (w) { var L = o[o.length - 1]; if (L && /\d:$/.test(L.w)) o[o.length - 1] = { w: L.w + w.w, t0: L.t0, t1: w.t1 }; else o.push(w); }); o.id = ws.id; return o; });
    return outc.map(function (ws) { return { id: ws.id, t0: ws[0].t0, t1: ws[ws.length - 1].t1, s: ws[0].t0 - .04, words: ws }; });
  })();
  var STRESS = [];
  function stressed(w) { for (var i = 0; i < STRESS.length; i++) if (Math.abs(STRESS[i] - w.t0) < .02) return true; return false; }
  function tq(t) { return (Math.floor(t * 30) + .5) / 30; }
  function captions(g, t) {
    t = tq(t);
    var c0 = null, ci = -1;
    CAPS.forEach(function (c, i) { if (t >= c.s) { c0 = c; ci = i; } });
    if (!c0) return;
    var nx = CAPS[ci + 1], ns = nx ? nx.s : T.endCut;
    var end = Math.min(c0.t1 + .55, ns - .02, T.endCut - .1);
    var s0 = c0.s; for (var bj = 0; bj < CUTS.length; bj++) if (CUTS[bj] > c0.s - .3 && CUTS[bj] < c0.s + .3) s0 = Math.max(s0, CUTS[bj] + .2);
    if (c0.id === 'srcA') s0 = Math.max(s0, T.titleOut + .1);
    if (t < s0) return;
    for (var bi = 0; bi < CUTS.length; bi++) if (CUTS[bi] > s0 + .2) { end = Math.min(end, CUTS[bi] - .15); break; }
    if (t >= end) return;
    var CAPY = (c0.id === 'srcA' || c0.id === 'srcB') ? TITLEY : 380;
    var k = cd(t, s0, 16), ko = 1 - seg(t, end - .06, end);
    g.save(); g.globalAlpha *= ko; cond(g, 'condensed'); var cpx = 66; font(g, cpx, 900); ls(g, 1); g.textBaseline = 'alphabetic';
    var words = c0.words, up = words.map(function (w) { return w.w.toUpperCase(); }), ws, gap, lines, lw, maxw = 820, br = BREAK[c0.id] || [];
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
    while ((Math.max.apply(null, lw) - gap > maxw || (CAPY < 300 && lines.length > 1)) && cpx > 56) { cpx -= 2; font(g, cpx, 900); meas(); lay(); }
    var lh = cpx * 1.24, y0 = CAPY - (lines.length - 1) * lh / 2 + cpx * .36;
    lines.forEach(function (ln, li) {
      var tw0 = lw[li] - gap, x = CX - tw0 / 2, y = y0 + li * lh + (1 - k) * 26;
      var x0 = x - 20, x1 = x + tw0 + 20, yt = y - cpx * .84, yb = y + cpx * .22;
      g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 10; g.shadowOffsetX = 3; g.shadowOffsetY = 6; g.fillStyle = CREAM; rr(g, x0, yt, x1 - x0, yb - yt, 6); g.fill(); g.restore();
      g.fillStyle = CORAL; g.fillRect(x0, yb - 5, x1 - x0, 5);
      ln.forEach(function (i) {
        var w = words[i], nw = words[i + 1], cur = stressed(w) && t >= w.t0 - .03 && t < Math.min(w.t1 + .05, nw ? nw.t0 - .03 : 1e9) + .25;
        if (cur) { g.save(); g.fillStyle = CORAL; g.fillRect(x - 6, y - cpx * .78, ws[i] + 12, cpx * .98); g.restore(); }
        g.fillStyle = cur ? CREAM : INK; g.fillText(up[i], x, y); x += ws[i] + gap;
      });
    });
    g.restore(); unst(g); ls(g, 0);
  }

  /* =====================================================================================================
     FRAME
     ===================================================================================================== */
  var POSTERMODE = false, STAGEC = '#141017';
  function stage(g) { g.fillStyle = STAGEC; g.fillRect(0, 0, W, H); }
  function railClip(g) { g.beginPath(); if (LIVE2.clip) g.rect(-40, 0, W + 80, BY1 + 20); else g.rect(-500, -500, 2080, BY1 + 520); g.clip(); }
  /* a slow push that never drops under 1 (full-width cards keep their edges off-frame) */
  function push(t) { if (t < T.fa) return 1.012 + .03 * (1 - eio(seg(t, 0, 1.6))); if (t >= T.seamIn) return 1.012 + .03 * eio(seg(t, T.seamIn + .02, DUR)); return 1.012 + .006 * Math.sin(TAU * t / 3.1); }
  var PUNCH = [];
  function punch(t) { for (var i = 0; i < PUNCH.length; i++) if (t >= PUNCH[i] && t < PUNCH[i] + .3) return 1 + .04 * (1 - eo(seg(t, PUNCH[i], PUNCH[i] + .3))); return 1; }
  function frame(g, t) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    stage(g);
    if (LIVE2.bg) g.drawImage(BG, 0, 0);
    var dw = seg(t, 0, .6) * (1 - seg(t, DUR - .6, DUR - .05));
    var ddx = 2 * osc(t, 13, .3) * dw, ddy = 3 * osc(t, 11, 2.1) * dw, ps = push(t) * punch(t);
    g.save(); railClip(g); g.translate(510 + ddx, 960 + ddy); g.scale(ps, ps); g.translate(-510, -960);
    props(g, t); g.restore();
    if (!POSTERMODE && LIVE.text) { captions(g, t); }
    if (LIVE.grain && NOISE && LIVE2.bg) { g.globalAlpha = .05; g.globalCompositeOperation = 'overlay'; var o = Math.floor(t * 24) * 37 % 256; g.fillStyle = g.createPattern(NOISE, 'repeat'); g.translate(-o, -o); g.fillRect(o, o, W, H); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  }
  function TEXTS(t) {
    var o = [];
    /* each text counts only while it is really on screen: a card's side (front footage or written back), the footage beats hide the log */
    var top = cardSide(t, T.topFlips), bot = cardSide(t, T.botFlips), pre = t < T.logCut;
    var tf = pre && top.side === 'front' && top.s > .7, tb = pre && top.side === 'back' && top.s > .7;
    var bf = pre && bot.side === 'front' && bot.s > .7, bb = pre && bot.side === 'back' && bot.s > .7;
    var rs = t >= T.snapT + .25 && t < T.splitOut;
    var logOn = t >= T.logCut + .2 && t < T.endCut + .3 && !(t >= T.blimpCut && t < T.blimpOut) && !(t >= T.heliCut && t < T.heliOut) && !(t >= T.flagCut && t < T.splitOut);
    function P(id, text) { o.push({ id: id, text: text, x0: 0, y0: 0, x1: 0, y1: 0 }); }
    function Tx(id, text, a, b) { if (t >= a && t < b) P(id, text); }
    function Lx(id, text, a) { if (logOn && t >= a) P(id, text); }
    Tx('title', 'WHICH SKYLINE IS GTA 6?', 0, T.titleOut); Tx('title', 'WHICH SKYLINE IS GTA 6?', T.seamIn + .1, DUR + 1);
    if (tf && t >= T.st13 + .15 || rs) P('s13', '2013 · GTA 5');
    if (bf && t >= T.st26 + .15 || rs) P('s26', '2026 · GTA 6');
    if (tf && t >= T.firstA + .15 || tb && t >= top.open + .35) P('first', 'FIRST SHOT');
    if (tf && t >= T.vidA + .15 || tb && t >= top.open + .23) P('pm5', 'JULY 9, 2013');
    if (tb) P('gv5', 'GTA V · GAMEPLAY VIDEO');
    if (bf && t >= T.pmE + .15 || bb && t >= bot.open + .23) P('pme', 'AUG 27, 2026');
    if (bf && t >= T.tcE + .15 || bb && t >= bot.open + .35) P('tce', '26:10');
    if (bb) P('gv6', 'GTA VI · AN EXTENDED LOOK');
    Lx('scope', 'IN THESE TWO SHOTS', 0); Lx('cols', '2013 SHOT 2026 SHOT', 0);
    Tx('blimp', 'BLIMP', T.blimpLab + .1, T.blimpOut); Lx('blimp', 'BLIMP', T.blimpIn + .15); if (rs) P('blimp', 'BLIMP');
    Tx('heli', 'HELICOPTER', T.heliRing + .15, T.heliOut); Lx('heli', 'HELICOPTER', T.heliIn + .15); if (rs) P('heli', 'HELICOPTER');
    Tx('plane', 'PLANE', T.planeRing + .15, T.heliOut); Lx('plane', 'PLANE', T.planeIn + .15); if (rs) P('plane', 'PLANE');
    Tx('us', 'US FLAG', T.usIn + .15, T.snapT); Lx('us', 'US FLAG', T.usLog + .15); if (rs) P('us', 'US FLAG');
    Lx('yrs', '13 YEARS APART', T.yrs + .15); Tx('yrs', '13 YEARS APART', T.endCut + .3, T.seamIn);
    Tx('wins', 'WHICH SKYLINE WINS?', T.endCut + .2, T.seamIn);
    Tx('tiles', '5 6', T.tile6 + .2, T.seamIn);
    return o;
  }

  /* ---------- times, clips and sound events, all from the voice ---------- */
  function initTimes() {
    /* beat 1: frame 0 = the question over both skylines; the answer stamps land by 1.9 s */
    T.st26 = 1.15; T.st13 = 1.5;
    /* the postcards (jury r2 fixes 1-2): both turn over as the hook ends; the top comes back to footage on "Top" and turns to its
       written back on "gameplay video"; the bottom comes up on "Bottom" and turns to its written back on "Extended Look" */
    T.fa = G('flipA', at('srcA', 'top') - .22, 'flap', .25, .9);
    T.topOn = at('srcA', 'top') + .1; T.topOff = at('srcA', 'gameplay') - .08;
    T.botOn = at('srcB', 'bottom'); T.botOff = at('srcB', 'extended') + .05;
    T.titleOut = T.topOn + .42;
    T.topFlips = [[T.fa, 'back'], [T.topOn, 'front'], [T.topOff, 'back']];
    T.botFlips = [[T.fa, 'back'], [T.botOn, 'front'], [T.botOff, 'back']];
    T.firstA = at('srcA', 'first'); T.vidA = at('srcA', '5'); T.firstK = T.vidA + .3;
    T.tcE = find('srcB', 'bottom').t1 + .04; T.pmE = T.tcE + .14;  /* both in the gap after "Bottom:", off "GTA 6's" (Whisper hears 6's as "6 is" under a stamp) */
    /* beats 2-4: the sky log */
    T.logCut = lastw('srcB') + .25; G('logcut', T.logCut, 'thud', .25, 1);
    T.arrowT = at('sky', 'sky') - .1;
    T.col13 = start('blimp') - .05;
    /* beat 5: the GTA V shot up on "shot", ring on "blimp", held to the next line */
    T.blimpCut = at('blimp', 'shot'); T.blimpRing = at('blimp', 'blimp'); T.blimpLab = T.blimpRing + .15;
    T.blimpOut = start('heli') - .05;
    T.blimpIn = U2('blin', T.blimpOut + .06, 'stamp', 1);
    T.col26 = T.blimpIn + .25;
    /* beat 6: the EL shot up on "shot", rings on "helicopter" and "plane", held to 15.6 s */
    T.heliCut = at('heli', 'shot'); T.heliRing = at('heli', 'helicopter'); T.planeRing = at('heli', 'plane');
    T.heliOut = start('flag') - .3;
    T.heliIn = G('hin', T.heliOut + .05, 'stamp', .3, 1); T.planeIn = T.heliIn + .14;
    /* beat 7: the flag tower, then the recap split with every ring on */
    T.flagCut = at('flag', 'tower') - .06;
    T.flagRing = at('flag', 'shows') + .3; T.usIn = T.flagRing - .1; T.flagW = at('flag', 'flag');
    T.snapT = G('snap', lastw('flag') + .02, 'thud', .15, 1.1);
    T.splitOut = T.snapT + .65;
    T.usLog = G('uslog', T.splitOut + .05, 'tick', .25, 1);
    T.yrs = U2('yrs', at('recap', 'thirteen'), 'stamp', .8); T.yrsK = at('recap', 'apart');
    /* beat 8: the vote card builds on "apart" with its empty tile frames; the tiles flap in on "Which" */
    T.endCut = at('recap', 'apart') - .3; U2('end', T.endCut, 'flap', .9);
    T.tile5 = at('end', 'which'); T.tile6 = T.tile5 + .12;
    T.fiveW = at('end', 'five'); T.sixW = at('end', 'six');
    T.seamIn = DUR - .15;
    CLIP.reset();
    var f5 = .2, fe = .3, s5 = .42, se = .6;
    U.h5 = CLIP.use('v5sky', 0, T.fa, { from: f5, speed: s5, zoom: [1.12, 1.0], focus: [.55, .3], note: 'frame 0 top card: GTA V Gameplay Video 6.25 s on, slow, the skyline with the blimp; 2013 · GTA 5 postmark at 1.5 s' });
    U.he = CLIP.use('elsky', 0, T.fa, { from: fe, speed: se, zoom: [1.12, 1.0], focus: [.5, .4], note: 'frame 0 bottom card: An Extended Look 26:10.3 on, slow; 2026 · GTA 6 postmark at 1.15 s' });
    U.a5 = CLIP.use('v5sky', T.topOn, T.topOff, { from: 1.15, speed: .25, zoom: [1.0, 1.04], focus: [.55, .3], note: 'source line, top card face up on "Top": FIRST SHOT and JULY 9, 2013 postmarks, credit (the bottom card shows its written back)' });
    U.be = CLIP.use('elsky', T.botOn, T.botOff, { from: 1.2, speed: .45, zoom: [1.0, 1.05], focus: [.5, .4], note: 'source line, bottom card face up on "Bottom": 26:10 and AUG 27, 2026 postmarks, coral answer frame, credit (the top card shows its written back)' });
    U.bl = CLIP.use('v5sky', T.blimpCut, T.blimpOut, { from: .3, speed: .8, zoom: [1, 2.45], focus: [.62, .14], note: 'GTA V shot full width, up on "shot", push 1x-2.3x, coral ring on "blimp" held ~1.1 s with BLIMP on the footage' });
    U.hl = CLIP.use('elsky', T.heliCut, T.heliOut, { from: .7, speed: .8, zoom: [1.1, 1.36], focus: [.25, .22], note: 'Extended Look shot full width, up on "shot": rings and labels on the helicopter and the plane, held to the next line' });
    U.fl = CLIP.use('elsky', T.flagCut, T.snapT, { from: .2, speed: .8, zoom: [1, 3.6], focus: [.622, .39], note: 'Extended Look shot, tall card: push 1x to 3.5x into the lit facade showing a US flag, hold with US FLAG' });
    U.r5 = CLIP.use('v5sky', T.snapT, T.splitOut, { from: 1.2, speed: .4, zoom: [1.12, 1.12], focus: [.55, .3], note: 'recap split (top): the frame-0 layout with the BLIMP ring on' });
    U.re = CLIP.use('elsky', T.snapT, T.splitOut, { from: 1.9, speed: .4, zoom: [1.0, 1.0], focus: [.5, .4], note: 'recap split (bottom): HELICOPTER, PLANE and US FLAG rings on at once' });
    U.s5 = CLIP.use('v5sky', T.seamIn, DUR + .02, { from: f5 - (DUR - T.seamIn) * s5, speed: s5, zoom: [1.12, 1.12], focus: [.55, .3], note: 'loop seam: the frame-0 split returns (top)' });
    U.se = CLIP.use('elsky', T.seamIn, DUR + .02, { from: fe - (DUR - T.seamIn) * se, speed: se, zoom: [1.12, 1.12], focus: [.5, .4], note: 'loop seam: the frame-0 split returns (bottom)' });
    /* sounds: the answer stamps land under "GTA 6?" on purpose (the hook is one breath; measured under the words) */
    U2('st26', T.st26, 'stamp', .7); U2('st13', T.st13, 'stamp', .6);
    U2('flipT2', T.topOff - .05, 'flap', .6); G('flipB', T.botOn - .25, 'flap', .3, .8);  /* no flap on the bottom card's turn at "Extended": it masked "6's" in the listen check */
    U2('first', T.firstA, 'tick', .8); U2('vid', T.vidA, 'stamp', .5);
    G('ext', T.pmE, 'stamp', .15, .5); G('look', T.tcE, 'tick', .15, .8);
    G('arrow', T.arrowT + .3, 'whoosh', .3, .8);
    U2('c13', T.col13, 'tick', .6);
    U2('blcut', T.blimpCut, 'tick', .8); U2('bllab', T.blimpRing, 'tick', .6);
    U2('c26', T.col26, 'tick', .6);
    U2('hcut', T.heliCut, 'tick', .7); U2('hring', T.heliRing + .1, 'tick', .6); U2('pring', T.planeRing, 'tick', .8);
    U2('flcut', T.flagCut + .05, 'tick', .7); U2('fring', T.flagRing, 'tick', .7); U2('usin', T.usIn, 'stamp', .5);
    G('rsring', T.snapT + .1, 'tickrun', .2, .8);
    U2('tiles', T.tile5, 'tick', .7);
    G('five', T.fiveW - .1, 'tick', .25, .9); U2('six', T.sixW, 'tick', .7);
    G('seam', T.seamIn, 'whoosh', .2, .7);
    /* captions run on across the two footage pop-ins (the line's key word lands on the footage) */
    CUTS = [T.logCut, T.blimpOut, T.heliOut, T.flagCut, T.snapT, T.splitOut, T.endCut];
    PUNCH = [T.logCut, T.blimpCut, T.heliCut, T.flagCut, T.snapT];
    STRESS = [at('srcA', 'first'), at('srcB', 'extended'), at('sky', 'sky'), at('blimp', 'blimp'), at('heli', 'helicopter'), at('heli', 'plane'), at('flag', 'american'), at('flag', 'flag')];
    EV.sort(function (a, b) { return a.t - b.t; });
  }

  function render(t, samples, shutter, fps) {
    t = clamp(t, 0, DUR); samples = samples || 1;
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
    function flap(t, g) { for (var k = 0; k < 7; k++) { var tk = t + k * .024 + rnd() * .006; tick(tk, (.7 + .3 * rnd()) * g, 1800 + rnd() * 1400); } }
    function thud(t, g) { var o = osc2('sine', 140, t, t + .22, [[t, 0], [t + .004, .4 * g], [t + .18, 0]]); o.frequency.exponentialRampToValueAtTime(55, t + .16); nband(t, t + .06, 1200, 600, .12 * g, .01 * g, .8); }
    function whoosh(t, g) { nband(t, t + .35, 400, 1800, .02 * g, .1 * g, 1.2); nband(t, t + .35, 150, 260, .06 * g, .02 * g, .9, 0, 'lowpass'); }
    function flaprun(t, g) { for (var i = 0; i < 2; i++) for (var k = 0; k < 5; k++) { var tk = t + i * .15 + k * .035 + rnd() * .006; tick(tk, (.6 + .4 * rnd()) * g, 1800 + rnd() * 1400); } }
    function tickrun(t, g) { for (var k = 0; k < 4; k++) tick(t + k * .016, g * (1 - k * .12), 2600 + k * 300); }
    /* the postmark: a rubber stamp on card, a low thump with a papery slap */
    function stampS(t, g) { thud(t, g * 1.1); nband(t, t + .05, 2500, 1500, .3 * g, .02 * g, 1.1); tick(t, g, 2000); }
    var LEVEL = { flap: 2.5, thud: 3, whoosh: 3, tick: 2, stamp: 3, flaprun: 2.5, tickrun: 2 };
    /* trims (dB), measured on the final mix with a 10 ms RMS meter against the neighbouring words: the gap stamps sat 2-6 dB over
       the voice on the first mix, the ticks 18+ dB under */
    var TRIM = window.SFX_TRIM || { blin: -10, hin: -10, yrs: -10, snap: -6, logcut: -6, st26: -4, st13: -4, vid: -4, ext: -4, usin: -4,
      flipA: 6, flipB: 4, flipT2: 4, flipB2: 4, end: 6, five: 8, arrow: 3, uslog: 8,
      first: 10, look: 10, c13: 10, c26: 10, blcut: 10, bllab: 10, hcut: 10, hring: 10, pring: 10, flcut: 10, fring: 10, tiles: 10, six: 10 };
    var TYPE_DB = { flap: -12, thud: -12, whoosh: -6, tick: -10, stamp: -6, flaprun: -12, tickrun: -8 };
    EV.forEach(function (e) {
      var g = (e.g == null ? 1 : e.g) * (LEVEL[e.type] || 1) * Math.pow(10, ((TRIM[e.id] || 0) + (TYPE_DB[e.type] || 0) + (e.under ? -6 : 0)) / 20);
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
    var fonts = ['900 84px Archivo', '700 84px Archivo', '700 40px "Geist Mono"'];
    return Promise.all([CLIP.load('clips.json')].concat(fonts.map(function (f) { return document.fonts.load(f, 'Aa0?·:,'); }))).then(function () { return document.fonts.ready; }).then(function () {
      BG = buildBG(); EV.length = 0; initTimes();
      window.FILM.POSTER = 1.78;
      window.FILM.SHOTS = [
        { id: 'hook', name: 'Which skyline is GTA 6?', t0: 0, t1: start('srcA') },
        { id: 'srcA', name: 'Top: GTA 5 gameplay video', t0: start('srcA'), t1: start('srcB') },
        { id: 'srcB', name: "Bottom: GTA 6's Extended Look", t0: start('srcB'), t1: start('sky') },
        { id: 'sky', name: 'Look at the sky', t0: start('sky'), t1: start('blimp') },
        { id: 'blimp', name: 'A blimp', t0: start('blimp'), t1: start('heli') },
        { id: 'heli', name: 'Helicopter and plane', t0: start('heli'), t1: start('flag') },
        { id: 'flag', name: 'The flag tower', t0: start('flag'), t1: start('recap') },
        { id: 'recap', name: '13 years apart', t0: start('recap'), t1: start('end') },
        { id: 'end', name: 'Five or six?', t0: start('end'), t1: DUR }];
      window.READY = true;
    });
  }
  window.FILM = { bare: function () { ctx.setTransform(1, 0, 0, 1, 0, 0); stage(ctx); }, W: W, H: H, DUR: DUR, POSTER: 0, SLUG: 'gta-skyline', SHOTS: [], init: init, render: render, frame: frame, LIVE: LIVE, LIVE2: LIVE2, T: T, GT: GT };
  window.BOUNDS_RUN = function (step) {
    BOUNDS = []; var o = {};
    for (var t = 0; t <= DUR + 1e-6; t += step || 1 / 15) { CURT = t; POSTERMODE = false; frame(ctx, t); }
    BOUNDS.forEach(function (b) { var r = o[b.text] || (o[b.text] = { text: b.text, from: b.t, to: b.t, x0: b.x0, x1: b.x1, y1: b.y1, n: 0 }); r.to = b.t; r.n++; r.x0 = Math.min(r.x0, b.x0); r.x1 = Math.max(r.x1, b.x1); r.y1 = Math.max(r.y1, b.y1); });
    BOUNDS = null; return Object.keys(o).map(function (k) { return o[k]; });
  };
  window.DUR = DUR; window.EV = EV; window.TEXTS = TEXTS; window.SCORE = SCORE; window.READY = false;
  window.render = function (t, s, sh, fps) { render(t, s, sh, fps); };
})();
