/* "Don't swim in GTA 6": Delta, revival 2026-11-29, round 2 (slug gta-gators). Sources in BRIEF.md (top block wins).
   Rockstar's Only in Leonida Grassrivers page: a screenshot described (alt text) as "…an airboat surrounded by alligators
   in the Grassrivers", and "The gators may be the most famous attraction, but there are far deadlier predators and weirder
   discoveries among the mangroves." / "You never know what lies beneath the surface…". Leonida Keys: "…dangerous waters
   in all of America." One labeled THEORY · OUR GUESS / REAL WORLD beat (NPS: Burmese pythons in the real Everglades),
   on our own paper with no game picture behind it, asked as a question. Never claims GTA 6 has pythons.
   Set: frame 0 is Trailer 1's moving motel-pool gator (no Rockstar text over it), then Rockstar's Grassrivers stills
   with slow pushes, our torn newsprint strips with tape and a source chip, hand-drawn teal rings, two teal torn-paper
   sweeps that reveal the next place under them, one pink stamp NOT THE DEADLIEST.
   Footage: t1pool (frame 0 + seam), g03 (3 uses), g04 (3), g01 (1), k04 (1); each use < 5 s (clipkit lint).
   Pure function of t. Contract: window.FILM, DUR, render(t), READY, EV, TEXTS(t), SCORE(ctx). Engine from gta-iguana. */
(function () {
  'use strict';
  var W = 1080, H = 1920, VO = window.VO, DUR = VO.dur, CX = 540;
  var INK = '#081114', CREAM = '#fbf3e4', PINK = '#ff4fa3', TEAL = '#19d3c5', ORANGE = '#ff8a3d', NEWS = '#f1e8d2', TEAPE = 'rgba(236,222,170,.92)';
  var DISP = 'Archivo', MONO = '"Geist Mono"';
  var RX0 = 90, RX1 = 930, RY0 = 300, RY1 = 1430, TAU = Math.PI * 2;

  /* ---------- math ---------- */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function eo(k) { return k >= 1 ? 1 : 1 - Math.pow(2, -10 * k); }
  function eio(k) { return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }
  function ein(k) { return k * k * k; }
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function cd(t, a, w) { if (t <= a) return 0; var u = (t - a) * (w || 14); return 1 - (1 + u) * Math.exp(-u); }
  function kn(t, a, amt) { if (t < a) return 1; var u = t - a; return 1 + (amt || .08) * (1 - Math.exp(-u * 40)) * Math.exp(-u * 7); }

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
  var BODY = { swish: .22, slap: .1, tock: .06, pop: .1, flick: .07, splash: .3, stamp: .25, bub: .3, clip: .08 };
  function nearGap(t, type, m) {
    var bd = BODY[type] || .12, best = null;
    free(m || .12).forEach(function (f) { var lo = f[0], hi = f[1] - bd; if (hi < lo) return; var c = clamp(t, lo, hi); if (best === null || Math.abs(c - t) < Math.abs(best - t)) best = c; });
    return best;
  }
  var GT = {}, EV = [];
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
    if (a < SAFE.x0 - .5 || b > SAFE.x1 + .5 || c > SAFE.y1 + .5 || d < 300 - .5) BOUNDS.push({ t: CURT, text: text, x0: Math.round(a), x1: Math.round(b), y1: Math.round(c), y0: Math.round(d) });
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
    o = o || {}; g.save(); font(g, Math.max(36, px), o.wt || 700, MONO); ls(g, o.ls == null ? 1 : o.ls);
    g.textAlign = o.align || 'left'; g.textBaseline = 'middle'; g.fillStyle = o.col || CREAM;
    if (o.a != null) g.globalAlpha *= clamp(o.a, 0, 1);
    g.fillText(s, x, y); var w = g.measureText(s).width; g.restore(); return w;
  }
  function tw(s, px, st, wt) { var m = mk(4, 4).getContext('2d'); cond(m, st || 'condensed'); font(m, px, wt || 900); ls(m, 1); var w = m.measureText(s).width; unst(m); return w; }
  function mw(s, px) { var m = mk(4, 4).getContext('2d'); font(m, px, 700, MONO); ls(m, 0); return m.measureText(s).width; }
  function chip(g, s, x, y, px, bg, fg, o) {
    o = o || {}; var w = tw(s, px) + px * .8, h = px * 1.3;
    g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); if (o.sc) g.scale(o.sc, o.sc);
    rr(g, -w / 2 + 5, -h / 2 + 7, w, h, 10); g.fillStyle = 'rgba(0,0,0,.4)'; g.fill();
    rr(g, -w / 2, -h / 2, w, h, 10); g.fillStyle = bg; g.fill();
    T2(g, s, 0, 0, px, { col: fg }); g.restore(); return w;
  }
  function chipW(s, px) { return tw(s, px) + px * .8; }

  /* ---------- paper ---------- */
  /* a torn edge: seeded jitter, the same every frame */
  function tornPath(g, x0, y0, x1, y1, seed, amp) {
    var r = mulberry(seed), step = 22, a = amp || 7, x;
    g.beginPath(); g.moveTo(x0, y0 + (r() - .5) * a);
    for (x = x0 + step; x < x1; x += step) g.lineTo(x, y0 + (r() - .5) * a * 2);
    g.lineTo(x1, y0 + (r() - .5) * a);
    for (var y = y0 + step; y < y1; y += step) g.lineTo(x1 + (r() - .5) * 3, y);
    g.lineTo(x1, y1 + (r() - .5) * a);
    for (x = x1 - step; x > x0; x -= step) g.lineTo(x, y1 + (r() - .5) * a * 2);
    g.lineTo(x0, y1 + (r() - .5) * a);
    for (var y2 = y1 - step; y2 > y0; y2 -= step) g.lineTo(x0 + (r() - .5) * 3, y2);
    g.closePath();
  }
  function paperSheet(g, x0, y0, x1, y1, seed, col) {
    g.save(); g.translate(7, 10); tornPath(g, x0, y0, x1, y1, seed); g.fillStyle = 'rgba(0,0,0,.45)'; g.fill(); g.restore();
    tornPath(g, x0, y0, x1, y1, seed); g.fillStyle = col || NEWS; g.fill();
    g.save(); g.clip(); var r = mulberry(seed + 9);
    for (var i = 0; i < 260; i++) { g.fillStyle = r() < .5 ? 'rgba(120,100,60,.08)' : 'rgba(255,255,255,.25)'; g.fillRect(lerp(x0, x1, r()), lerp(y0, y1, r()), 2 + r() * 3, 1 + r() * 2); }
    g.restore();
  }
  function tape(g, x, y, w, rot) {
    g.save(); g.translate(x, y); g.rotate(rot);
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(-w / 2 + 3, -19, w, 40);
    g.fillStyle = TEAPE; g.fillRect(-w / 2, -22, w, 40);
    g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(-w / 2, -22, w, 8);
    g.restore();
  }
  /* Rockstar's words on a torn newsprint strip. lines: uppercase strings. Returns its box. */
  function strip(g, cx, y0, lines, px, k, seed, o) {
    o = o || {}; if (k <= 0) return;
    var lh = px * 1.16, w = 0; lines.forEach(function (l) { w = Math.max(w, tw(l, px, 'condensed', 800)); });
    w = Math.min(780, w + 70); var h = lines.length * lh + 48, x0 = cx - w / 2;
    var nr = NOREC; NOREC = nr || k < .999 || !!o.moving;
    g.save(); g.translate(cx, y0 + h / 2); g.rotate(o.rot || -.012); var s = lerp(1.25, 1, eo(k)); g.scale(s, s); g.translate(-cx, -(y0 + h / 2));
    g.globalAlpha *= clamp(k * 3, 0, 1);
    paperSheet(g, x0, y0, x0 + w, y0 + h, seed, NEWS);
    lines.forEach(function (l, i) { T2(g, l, cx, y0 + 24 + lh * (i + .5), px, { col: '#15130f', wt: 800, max: w - 50 }); });
    var t1 = o.tape1 == null ? 1 : o.tape1, t2 = o.tape2 == null ? 1 : o.tape2, t3 = o.tape3 || 0;
    if (t1 > 0) { g.save(); g.globalAlpha *= clamp(t1 * 3, 0, 1); tape(g, x0 + 30, y0 + 4, 130 * lerp(1.3, 1, eo(t1)), -.5); g.restore(); }
    if (t2 > 0) { g.save(); g.globalAlpha *= clamp(t2 * 3, 0, 1); tape(g, x0 + w - 30, y0 + 4, 130 * lerp(1.3, 1, eo(t2)), .45); g.restore(); }
    if (t3 > 0) { g.save(); g.globalAlpha *= clamp(t3 * 3, 0, 1); tape(g, cx + 60, y0 + h - 4, 150 * lerp(1.3, 1, eo(t3)), -.08); g.restore(); }
    g.restore(); NOREC = nr;
    return { x0: x0, y0: y0, x1: x0 + w, y1: y0 + h };
  }
  /* source chip under a strip: our label, kept >= 25 px clear of Rockstar's paper */
  function srcChip(g, s, x, y, k) {
    if (k <= 0) return; var nr = NOREC; NOREC = nr || k < .999;
    var w = mw(s, 36) + 32;
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1); g.translate((1 - eo(k)) * -30, 0);
    rr(g, x + 4, y - 24 + 6, w, 48, 8); g.fillStyle = 'rgba(0,0,0,.4)'; g.fill();
    rr(g, x, y - 24, w, 48, 8); g.fillStyle = INK; g.fill(); g.strokeStyle = 'rgba(251,243,228,.35)'; g.lineWidth = 2; g.stroke();
    M2(g, s, x + 16, y + 1, 36, { col: CREAM, ls: 0 }); g.restore(); NOREC = nr;
  }

  /* ---------- rings, ripples: hand-drawn, clipped to the rail ---------- */
  function railClip(g) { g.beginPath(); g.rect(RX0, RY0, RX1 - RX0, RY1 - RY0); g.clip(); }
  function ring(g, cx, cy, rx, ry, rot, k, col, pulse) {
    if (k <= 0) return; g.save(); railClip(g); g.strokeStyle = col || TEAL; g.lineCap = 'round';
    var s = (1 + .18 * (1 - eo(k))) * (pulse || 1);
    g.lineWidth = 10; g.beginPath(); g.ellipse(cx, cy, rx * s, ry * s, rot, -Math.PI / 2, -Math.PI / 2 + TAU * eo(k) * 1.04); g.stroke();
    g.globalAlpha *= .45; g.lineWidth = 4; g.beginPath(); g.ellipse(cx + 4, cy - 3, rx * s * 1.04, ry * s * 1.06, rot + .03, -Math.PI / 2 + .3, -Math.PI / 2 + .3 + TAU * .8 * eo(k)); g.stroke();
    g.restore();
  }
  /* ripples: period P divides DUR, so the last frame matches frame 0 */
  var RP;
  function ripples(g, t, cx, cy, sc, a) {
    if (a <= 0) return; g.save(); railClip(g); g.strokeStyle = CREAM; g.lineWidth = 3;
    for (var i = 0; i < 3; i++) { var ph = ((t / RP) + i / 3) % 1, r = (60 + 360 * ph) * sc; g.globalAlpha = a * .4 * (1 - ph); g.beginPath(); g.ellipse(cx, cy, r, r * .42, -.25, 0, TAU); g.stroke(); }
    g.restore();
  }

  /* =====================================================================================================
     THE PICTURE: Rockstar's footage (foreground uses bright, plates dimmed >= 35 %), keyed to the voice.
     ===================================================================================================== */
  var T = {}, U = {};
  /* g03 source point (0..1 of the 3840x2160 still): the gator at the gun */
  var GAT = { x: .552, y: .477, rx: .062, ry: .03, rot: -.2 };
  var POOLH = 1500;                                    // the pool clip fills y 0..1500: the post's caption UI stays out of frame
  function viewPool(t) { var k = t >= T.seam ? 0 : seg(t, 0, T.a1); return { z: lerp(1.7, 1.78, k), fx: lerp(.485, .545, k), fy: .539 }; }
  function viewA(t) { var k = seg(t, T.a1, T.w1); return { z: lerp(1.9, 2.02, k), fx: GAT.x, fy: .433 }; }
  function viewB(t) { var k = seg(t, T.w1, T.c0); return { z: lerp(1.35, 1.52, k), fx: .75, fy: lerp(.70, .66, k) }; }
  function viewC(t) { var k = seg(t, T.c0, T.g1); return { z: lerp(2.0, 2.1, k), fx: .262, fy: .1 }; }
  var BAND0 = 880, BAND1 = 1380;
  function viewG1(t) { var k = seg(t, T.g1, T.d0); return { z: lerp(3.34, 3.5, k), fx: .203, fy: .847 }; }
  function viewD(t) { var k = seg(t, T.d0, T.e0); return { z: lerp(1.0, 1.12, k), fx: .62, fy: .55 }; }
  function viewE(t) { var k = eio(seg(t, T.e0, T.eEnd)); return { z: lerp(1.5, 1.85, k), fx: .86, fy: .82 }; }
  function viewF(t) { var k = seg(t, T.w3, T.w4c); return { z: lerp(1.08, 1.24, k), fx: .58, fy: lerp(.66, .7, k) }; }
  function viewH(t) { var k = eio(seg(t, T.w5, T.seam)); return { z: lerp(1.62, 1.45, k), fx: GAT.x, fy: lerp(.44, .46, k) }; }
  /* which picture is on screen at t */
  function shot(t) {
    if (t < T.a1) return { u: U.p0, v: viewPool(t), pool: true };
    if (t < T.w1) return { u: U.ap, v: viewA(t), plate: true, dim: .42, f: 'brightness(1.1) contrast(1.05)' };
    if (t < T.c0) return { u: U.b, v: viewB(t) };
    if (t < T.g1) return { u: U.c, v: viewC(t), plate: true, dim: .42, f: 'brightness(1.1) contrast(1.05)' };
    if (t < T.d0) return { u: U.g1, v: viewG1(t), band: [BAND0, BAND1], f: 'brightness(1.1) contrast(1.06) saturate(1.05)' };
    if (t < T.e0) return { u: U.d, v: viewD(t), plate: true, dim: .45, f: 'none' };
    if (t < T.w3) return { xs: true };
    if (t < T.w4c) return { u: U.f, v: viewF(t) };
    if (t < T.w5) return { ours: true };
    if (t < T.seam) return { u: U.h, v: viewH(t), f: 'brightness(1.45) contrast(1.06) saturate(1.1)' };
    return { u: U.pz, v: viewPool(t), pool: true };
  }
  function P(s, t, nx, ny) { return CLIP.toScreen(s.u, t, nx, ny, 0, 0, W, H); }
  var UNDER = 'rgb(14,80,84)', SHARP = false;
  /* ---------- our own water cross-section (beneath): surface at y 700, roots, dark shapes below; the camera sinks on "beneath" ---------- */
  var XS, SURF = 700, SINK = 780;
  function buildXS() {
    var c = mk(W, H + SINK + 40), g = c.getContext('2d'), r = mulberry(47), HH = H + SINK + 40;
    var sk = g.createLinearGradient(0, 0, 0, SURF); sk.addColorStop(0, '#0a1a1f'); sk.addColorStop(1, '#12302f'); g.fillStyle = sk; g.fillRect(0, 0, W, SURF);
    g.beginPath(); g.arc(800, 250, 64, 0, TAU); g.fillStyle = 'rgba(251,243,228,.14)'; g.fill();
    var wa = g.createLinearGradient(0, SURF, 0, HH); wa.addColorStop(0, 'rgb(22,96,96)'); wa.addColorStop(.35, 'rgb(12,62,66)'); wa.addColorStop(1, '#03121a'); g.fillStyle = wa; g.fillRect(0, SURF, W, HH - SURF);
    function tree(bx, s, col) { g.save(); g.translate(bx, SURF); g.scale(s, s); g.fillStyle = col;
      g.beginPath(); g.ellipse(0, -330, 210, 120, 0, 0, TAU); g.ellipse(-120, -280, 130, 90, 0, 0, TAU); g.ellipse(130, -270, 140, 95, 0, 0, TAU); g.fill();
      g.strokeStyle = col; g.lineCap = 'round'; for (var i = -3; i <= 3; i++) { g.lineWidth = 16; g.beginPath(); g.moveTo(i * 14, -250); g.quadraticCurveTo(i * 60, -120, i * 70 + (i % 2) * 20, 0); g.stroke(); }
      g.strokeStyle = 'rgba(6,30,32,.9)'; for (var j = -3; j <= 3; j++) { g.lineWidth = 12; g.beginPath(); g.moveTo(j * 70, 0); g.quadraticCurveTo(j * 90, 160, j * 80 + 30, 300 + 60 * Math.abs(j % 2)); g.stroke(); }
      g.restore(); }
    tree(120, .9, '#0d2a2b'); tree(980, 1.05, '#0d2a2b'); tree(560, .6, '#123534');
    for (var k = 0; k < 3000; k++) { g.fillStyle = r() < .5 ? 'rgba(255,255,255,.025)' : 'rgba(0,0,0,.08)'; g.fillRect(r() * W, r() * HH, 1 + r() * 2, 1 + r() * 2); }
    for (var p = 0; p < 9; p++) { var px = 60 + r() * 960; g.fillStyle = '#1f5a3a'; g.beginPath(); g.ellipse(px, SURF - 4, 34 + r() * 20, 9, 0, 0, TAU); g.fill(); }
    return c;
  }
  function crossSection(g, t) {
    var sink = SINK * eio(seg(t, T.dipW, T.eEnd)), y0 = -sink;
    g.drawImage(XS, 0, y0);
    /* dark shapes below the surface: a gator, cut paper, drifting; and something much bigger, unresolved */
    var gx = lerp(560, 640, seg(t, T.e0, T.w3)), gy = SURF + 175 + y0;
    g.save(); g.translate(gx, gy); g.fillStyle = 'rgba(4,22,26,.92)'; g.beginPath();
    g.moveTo(-200, 0); g.quadraticCurveTo(-150, -34, -40, -30); g.quadraticCurveTo(120, -40, 200, -6); g.lineTo(330, 0); g.lineTo(200, 10); g.quadraticCurveTo(80, 34, -60, 26); g.quadraticCurveTo(-160, 24, -200, 0); g.fill();
    g.fillRect(-90, 20, 18, 36); g.fillRect(70, 18, 18, 38); g.restore();
    var bx = lerp(820, 300, seg(t, T.e0, T.w3)), by = SURF + 820 + y0;
    g.save(); g.filter = 'blur(10px)'; g.fillStyle = 'rgba(2,10,14,.85)'; g.beginPath(); g.ellipse(bx, by, 520, 120, -.05, 0, TAU); g.fill(); g.filter = 'none'; g.restore();
    /* the surface line, alive */
    var sy = SURF + y0;
    if (sy > -40) { g.strokeStyle = 'rgba(210,255,250,.95)'; g.lineWidth = 8; g.beginPath();
      for (var x = -20; x <= W + 20; x += 30) { var yy = sy + 12 * Math.sin(x * .018 + t * 5); if (x < 0) g.moveTo(x, yy); else g.lineTo(x, yy); } g.stroke(); }
    var ku = seg(t, T.eEnd - .2, T.eEnd + .1);
    if (ku > 0) { g.save(); g.globalAlpha = .12 * ku; g.fillStyle = 'rgb(200,255,250)'; for (var j = 0; j < 4; j++) { g.beginPath(); var sx = 150 + j * 230 + 30 * Math.sin(t + j); g.moveTo(sx, 0); g.lineTo(sx + 90, 0); g.lineTo(sx + 220, H); g.lineTo(sx + 60, H); g.closePath(); g.fill(); } g.restore(); }
  }
  function photo(g, t, s) {
    if (!s || s.ours) return;
    if (s.xs) { crossSection(g, t); return; }
    s.u.zoom = [s.v.z, s.v.z]; s.u.focus = [s.v.fx, s.v.fy];
    g.save();
    if (s.pool) {
      g.filter = (SHARP ? 'url(#sharp) ' : '') + 'brightness(1.04) contrast(1.06) saturate(1.08)'; CLIP.draw(g, t, 0, 0, W, POOLH, s.u); g.filter = 'none';
      /* below the picture: a plain dark gradient (it sits under the platform UI) */
      var gp = g.createLinearGradient(0, POOLH - 140, 0, POOLH + 40); gp.addColorStop(0, 'rgba(8,17,20,0)'); gp.addColorStop(1, INK); g.fillStyle = gp; g.fillRect(0, POOLH - 140, W, 181);
    } else if (s.band) {
      /* g01 as a torn photo band: the dead gator's legs and claws only (no person, no gun in frame) */
      var b0 = s.band[0], b1 = s.band[1];
      g.save(); g.translate(8, 12); tornPath(g, -30, b0, W + 30, b1, 141, 9); g.fillStyle = 'rgba(0,0,0,.5)'; g.fill(); g.restore();
      g.save(); tornPath(g, -30, b0, W + 30, b1, 141, 9); g.clip(); g.filter = s.f || 'none'; CLIP.draw(g, t, 0, b0, W, b1 - b0, s.u); g.filter = 'none'; g.restore();
    } else if (s.rect) {
      g.filter = s.f || 'none'; CLIP.plate(g, t, 0, 0, W, H, { dim: .72, blur: 22 });
      g.save(); g.beginPath(); g.rect(0, 0, W, s.rect); g.clip(); g.filter = s.f || 'none'; CLIP.plate(g, t, 0, 0, W, s.rect, { dim: s.dim, blur: 0 }); g.restore(); g.filter = 'none';
      var gq = g.createLinearGradient(0, s.rect - 90, 0, s.rect + 60); gq.addColorStop(0, 'rgba(8,17,20,0)'); gq.addColorStop(.6, 'rgba(8,17,20,.55)'); gq.addColorStop(1, 'rgba(8,17,20,0)'); g.fillStyle = gq; g.fillRect(0, s.rect - 90, W, 150);
    } else if (s.plate) { g.globalAlpha = 1; g.filter = s.f || 'none'; CLIP.plate(g, t, 0, 0, W, H, { dim: s.dim, blur: s.blur || 0 }); g.filter = 'none'; }
    else {
      g.filter = s.f || 'brightness(1.02) contrast(1.04) saturate(1.05)';
      CLIP.draw(g, t, 0, 0, W, H, s.u); g.filter = 'none';
    }
    g.restore();
    /* legibility: a soft ink band under the caption zone and under the bottom row */
    var gr = g.createLinearGradient(0, 150, 0, 640); gr.addColorStop(0, 'rgba(8,17,20,0)'); gr.addColorStop(.45, 'rgba(8,17,20,.5)'); gr.addColorStop(1, 'rgba(8,17,20,0)'); g.fillStyle = gr; g.fillRect(0, 150, W, 490);
    var gb = g.createLinearGradient(0, 1250, 0, 1500); gb.addColorStop(0, 'rgba(8,17,20,0)'); gb.addColorStop(1, 'rgba(8,17,20,.5)'); g.fillStyle = gb; g.fillRect(0, 1250, W, 670);
  }

  /* ---------- our own night swamp (THEORY beat): cut paper, no game picture ---------- */
  var SWAMP;
  function buildSwamp() {
    var c = mk(W, H), g = c.getContext('2d'), r = mulberry(31);
    var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0b1d22'); gr.addColorStop(.6, '#0a1719'); gr.addColorStop(1, '#061012'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    for (var k = 0; k < 4200; k++) { g.fillStyle = r() < .5 ? 'rgba(255,255,255,.025)' : 'rgba(0,0,0,.08)'; g.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2); }
    g.beginPath(); g.arc(820, 330, 70, 0, TAU); g.fillStyle = 'rgba(251,243,228,.16)'; g.fill();
    function mangrove(bx, by, s, col) {
      g.save(); g.translate(bx, by); g.scale(s, s); g.fillStyle = col;
      g.beginPath(); g.ellipse(0, -330, 210, 120, 0, 0, TAU); g.ellipse(-120, -280, 130, 90, 0, 0, TAU); g.ellipse(130, -270, 140, 95, 0, 0, TAU); g.fill();
      g.strokeStyle = col; g.lineCap = 'round';
      for (var i = -3; i <= 3; i++) { g.lineWidth = 16; g.beginPath(); g.moveTo(i * 14, -250); g.quadraticCurveTo(i * 60, -120, i * 70 + (i % 2) * 20, 0); g.stroke(); }
      g.restore();
    }
    mangrove(150, 1560, 1.1, '#0f2f30'); mangrove(930, 1600, 1.25, '#0f2f30'); mangrove(520, 1700, .9, '#123a3a');
    g.fillStyle = '#0a2224'; g.fillRect(0, 1640, W, H - 1640);
    g.strokeStyle = 'rgba(25,211,197,.18)'; g.lineWidth = 3;
    for (var y = 1665; y < H; y += 46) { g.beginPath(); g.moveTo(0, y); for (var x = 0; x <= W; x += 40) g.lineTo(x, y + 5 * Math.sin(x * .02 + y)); g.stroke(); }
    return c;
  }

  /* ---------- the sweep: a narrow teal torn-paper sheet crosses right to left. The next place is already drawn on its
     right; the last frame of the old place (frozen) stays on its left until the sheet passes. No empty stage. ---------- */
  var WD = .6, SW = 280;
  function sheetL(t, w0) { return lerp(W + 30, -SW - 40, eio(seg(t, w0, w0 + WD))); }
  function sheet(g, xl, seed) {
    g.save(); g.translate(xl, 0);
    g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(SW, -20, 22, H + 40);
    tornPath(g, 0, -40, SW, H + 40, seed, 4); g.fillStyle = '#0f4a48'; g.fill();
    var r = mulberry(seed);
    g.save(); g.clip(); for (var i = 0; i < 260; i++) { g.fillStyle = r() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.12)'; g.fillRect(r() * SW, r() * H, 2 + r() * 4, 1 + r() * 3); } g.restore();
    g.fillStyle = TEAL; g.fillRect(0, 0, 12, H); g.fillRect(SW - 8, 0, 8, H);
    g.restore();
  }

  /* ---------- frame 0 / seam: the hook title on a torn strip, upper middle (the pool gator sits below it) ---------- */
  var TY = -540;
  function hookTitle(g, t, k) {
    if (k <= 0) return;
    var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= clamp(k * 1.6, 0, 1); g.translate(0, -40 * (1 - k));
    var y0 = 1010 + TY, y1 = 1350 + TY, x0 = 130, x1 = 910;
    g.save(); g.translate(CX, 1180 + TY); g.rotate(-.02); g.translate(-CX, -(1180 + TY));
    paperSheet(g, x0, y0, x1, y1, 77, CREAM);
    T2(g, 'DON’T SWIM', CX, 1110 + TY, 178, { col: INK, max: 720 });
    var wi = tw('IN', 112), wc = chipW('GTA 6', 112), tot = wi + 26 + wc, xa = CX - tot / 2;
    T2(g, 'IN', xa + wi / 2, 1262 + TY, 112, { col: INK });
    chip(g, 'GTA 6', xa + wi + 26 + wc / 2, 1262 + TY, 112, PINK, CREAM, { rot: -.03 });
    tape(g, x0 + 34, y0 + 6, 140, -.5); tape(g, x1 - 34, y0 + 6, 140, .45);
    g.restore();
    g.restore(); NOREC = nr;
  }

  /* ---------- bottom row: GTA 6 pill, place tag, credit (Grassrivers / Keys beats only) ---------- */
  function bottomRow(g, t) {
    if (t < T.a1 + .2 || t >= T.seam - .1) { if (t >= .2 && t < T.a1) M2(g, '© ROCKSTAR', 920, 1404, 36, { col: 'rgba(251,243,228,.85)', align: 'right', ls: 0, a: seg(t, .2, .35) }); return; }
    if (t >= T.w4c && t < T.w5) return;
    var ka = eo(seg(t, T.a1 + .2, T.a1 + .4)) * (1 - seg(t, T.seam - .35, T.seam - .1));
    if (t >= T.w5) ka *= eo(seg(t, T.w5 - .05, T.w5 + .2));
    var nr = NOREC; NOREC = nr || ka < .999;
    g.save(); g.globalAlpha *= ka;
    var wp = chipW('GTA 6', 46); chip(g, 'GTA 6', 110 + wp / 2, 1402, 46, PINK, CREAM, { rot: -.02 });
    var keys = t >= T.w3 && t < T.w4c, place = keys ? 'LEONIDA KEYS' : 'GRASSRIVERS', wq = chipW(place, 40);
    var kp = keys ? eo(seg(t, T.keysW - .05, T.keysW + .2)) : 1;
    var nr2 = NOREC; NOREC = NOREC || kp < .999;
    chip(g, place, 110 + wp + 32 + wq / 2, 1402, 40, TEAL, INK, { rot: .015, sc: lerp(1.12, 1, kp) * kn(t, keys ? T.keysW + .2 : T.a1 + .2, .06) });
    NOREC = nr2;
    M2(g, '© ROCKSTAR', 920, 1404, 36, { col: 'rgba(251,243,228,.85)', align: 'right', ls: 0 });
    g.restore(); NOREC = nr;
  }

  /* ---------- beat layers ---------- */
  /* A: g03 close on the gator at the gun; ring lands after the cut, pulses on "alligators"; Rockstar's description on a strip */
  function layerA(g, t, s) {
    if (!s || !s.u || s.u !== U.h) return;
    var c = P(s, t, GAT.x, GAT.y), e = P(s, t, GAT.x + GAT.rx, GAT.y), f = P(s, t, GAT.x, GAT.y + GAT.ry);
    var rx = 1.15 * Math.min(390, Math.abs(e[0] - c[0]) * 1.0), ry = 1.15 * Math.min(200, Math.abs(f[1] - c[1]) * 1.6); c[0] -= 60;
    var kr, pulse = 1;
    if (s.u === U.h) kr = seg(t, T.endRing, T.endRing + .35) * (1 - seg(t, T.seam - .35, T.seam - .05));
    else { kr = seg(t, T.ring1, T.ring1 + .35); pulse = kn(t, T.algW, .12); }
    ring(g, c[0], c[1], rx, ry, GAT.rot, kr, t >= T.algW && t < T.w1 ? ORANGE : TEAL, pulse);
  }
  var SAY = 560;                                       // strip A sits above the gator
  function stripA(g, t) {
    var k = eo(seg(t, T.stA, T.stA + .22)); if (k <= 0 || t >= T.w1) return;
    strip(g, CX, SAY, ['“…SURROUNDED BY', 'ALLIGATORS…”'], 92, k, 41, { tape1: k, tape2: seg(t, T.stA + .1, T.stA + .3), rot: -.015 });
    srcChip(g, 'ROCKSTARGAMES.COM/VI', 130, SAY + 2 * 92 * 1.16 + 48 + 52, seg(t, T.stA + .2, T.stA + .45));
  }
  /* B: g04, two gators in the swamp water */
  var G4 = [{ x: .742, y: .73 }, { x: .763, y: .628 }];
  function layerB(g, t, s) {
    if (!s || s.u !== U.b) return;
    G4.forEach(function (p, i) {
      var c = P(s, t, p.x, p.y), e = P(s, t, p.x + .035, p.y), f = P(s, t, p.x, p.y + .022);
      ring(g, c[0], c[1], Math.abs(e[0] - c[0]) * 1.4, Math.abs(f[1] - c[1]) * 1.9, -.1, seg(t, T.gW + i * .18, T.gW + i * .18 + .35), TEAL, kn(t, T.deadW, .1));
    });
  }
  /* C: Rockstar's sentence in two halves ("far" on the lone gator, "weirder" after the cut to g01), then the stamp in the pause */
  var C1Y = 476, C2Y = 628;
  function stripC(g, t) {
    var k1 = eo(seg(t, T.h1, T.h1 + .22)), k2 = eo(seg(t, T.h2, T.h2 + .22)), ko = eio(seg(t, T.stCo, T.stCo + .28)); if (k1 <= 0 || ko >= 1) return;
    g.save(); g.translate(1100 * ko, 0);
    strip(g, CX, C1Y, ['“…FAR DEADLIER PREDATORS'], 74, k1, 53, { tape1: k1, tape2: k1, moving: ko > 0, rot: -.01 });
    if (k2 > 0) strip(g, CX + 14, C2Y, ['AND WEIRDER DISCOVERIES…”'], 74, k2, 59, { tape1: 0, tape2: k2, tape3: k2, moving: ko > 0, rot: .008 });
    srcChip(g, 'ROCKSTARGAMES.COM/VI', 930 - mw('ROCKSTARGAMES.COM/VI', 36) - 32, C2Y + 134 + 56, seg(t, T.h2 + .12, T.h2 + .35) * (ko > 0 ? 0 : 1));
    g.restore();
  }
  var STX = 320, STY = 1150, STS = .8;
  function stamp(g, t) {
    var k = eo(seg(t, T.stamp, T.stamp + .16)), ko = seg(t, T.stampO, T.stampO + .25); if (k <= 0 || ko >= 1) return;
    var sc = STS * lerp(1.7, 1, k) * kn(t, T.stamp + .16, .07);
    var nr = NOREC; NOREC = nr || k < .999 || ko > 0;
    g.save(); g.globalAlpha *= clamp(k * 4, 0, 1) * (1 - ko); g.translate(STX, STY - 60 * ko); g.rotate(-.075); g.scale(sc, sc);
    paperSheet(g, -250, -150, 250, 150, 91, CREAM);
    g.strokeStyle = PINK; g.lineWidth = 9; rr(g, -222, -124, 444, 248, 12); g.stroke(); g.lineWidth = 3; rr(g, -206, -108, 412, 216, 8); g.stroke();
    T2(g, 'NOT THE', 0, -48, 104, { col: PINK, max: 380 });
    T2(g, 'DEADLIEST', 0, 50, 116, { col: PINK, max: 390 });
    g.restore(); NOREC = nr;
  }
  /* D: the ? tag, right of the stamp, clear of the strips */
  function qTag(g, t) {
    var k = eo(seg(t, T.qIn, T.qIn + .18)), ko = eio(seg(t, T.qOut, T.qOut + .25)); if (k <= 0 || ko >= 1) return;
    var nr = NOREC; NOREC = nr || k < .999 || ko > 0;
    g.save(); railClip(g); g.translate(772 + 500 * ko, 1150); g.rotate(.07 + .03 * Math.sin(t * 2.2)); var s = .74 * lerp(1.25, 1, k) * kn(t, T.qIn + .18, .08) * (1 + .03 * Math.sin(t * 3)); g.scale(s, s); g.globalAlpha *= clamp(k * 3, 0, 1);
    g.save(); g.translate(8, 12); tornCircle(g, 175, 61); g.fillStyle = 'rgba(0,0,0,.45)'; g.fill(); g.restore();
    tornCircle(g, 175, 61); g.fillStyle = PINK; g.fill();
    T2(g, '?', 0, 8, 270, { col: CREAM });
    g.restore(); NOREC = nr;
  }
  function tornCircle(g, r0, seed) { var r = mulberry(seed); g.beginPath(); for (var i = 0; i < 40; i++) { var a = i / 40 * TAU, rr0 = r0 + (r() - .5) * 12; if (i) g.lineTo(Math.cos(a) * rr0, Math.sin(a) * rr0); else g.moveTo(Math.cos(a) * rr0, Math.sin(a) * rr0); } g.closePath(); }
  /* E: beneath: the strip, then on "beneath" the water line rises past the lens and the camera is under: bubbles */
  function stripE(g, t) {
    var k = eo(seg(t, T.stE, T.stE + .22)); if (k <= 0 || t >= T.w3) return;
    strip(g, CX, 1000, ['“…WHAT LIES', 'BENEATH…”'], 96, k, 67, { tape1: k, tape2: k, rot: .012 });
    srcChip(g, 'ROCKSTARGAMES.COM/VI', 130, 1326, seg(t, T.stE + .08, T.stE + .3));
  }
  function dip(g, t) {
    if (t < T.dipW - .05 || t >= T.w3) return;
    g.save();
    /* bubbles rising */
    var r = mulberry(5);
    for (var i = 0; i < 26; i++) {
      var b0 = T.dipW + .1 + r() * .9, bx2 = 160 + r() * 760, br = 8 + r() * 18, sp = 380 + r() * 300, life = t - b0;
      if (life < 0) continue; var by = 1400 - life * sp; if (by < 320) continue;
      g.globalAlpha = .88; g.strokeStyle = 'rgba(225,255,250,1)'; g.lineWidth = 4; g.beginPath(); g.arc(bx2 + 10 * Math.sin(life * 6 + i), by, br, 0, TAU); g.stroke();
      g.globalAlpha = .5; g.fillStyle = 'rgba(255,255,255,1)'; g.beginPath(); g.arc(bx2 + 10 * Math.sin(life * 6 + i) - br * .35, by - br * .35, br * .22, 0, TAU); g.fill();
    }
    g.restore();
  }
  /* F: Keys strip, high and clear of the turtle */
  function stripF(g, t) {
    var k = eo(seg(t, T.stF, T.stF + .22)); if (k <= 0 || t >= T.w4c) return;
    strip(g, CX, 560, ['“…DANGEROUS WATERS', 'IN ALL OF AMERICA.”'], 84, k, 83, { tape1: k, tape2: seg(t, T.stF + .1, T.stF + .3), rot: -.012 });
    srcChip(g, 'ROCKSTARGAMES.COM/VI', 130, 862, seg(t, T.stF + .1, T.stF + .3));
  }
  function bubblesF(g, t) {
    if (t < T.w3 || t >= T.w4c) return;
    g.save(); railClip(g); var r = mulberry(17);
    for (var i = 0; i < 14; i++) { var bx = 140 + r() * 760, ph = ((t * (.25 + r() * .2)) + r()) % 1, by = 1420 - ph * 520, br = 5 + r() * 10;
      g.globalAlpha = .55 * (1 - ph); g.strokeStyle = 'rgba(220,255,250,.9)'; g.lineWidth = 3; g.beginPath(); g.arc(bx, by, br, 0, TAU); g.stroke(); }
    g.restore();
  }
  /* G: THEORY, all ours: night swamp, lined index card asking the question, pencil python drawing from the first frame */
  var CQ = 'WHAT COULD BE DEADLIER?';
  /* a hand-cut paper python (our art, REAL WORLD), ~860 px long, sliding right to left through the mangroves under the card */
  function python(g, t) {
    var hx = lerp(720, 250, seg(t, T.w4c, T.w5)), L = 860, N = 90, PY = 1300, ph = -t * 5.5;
    function yAt(u) { return PY + 44 * Math.sin(u / 150 * Math.PI + ph) * (.4 + .6 * Math.min(1, u / 200)); }
    function wAt(u) { var q = u / L; return q < .08 ? 40 + 110 * q : 49 * Math.pow(1 - q, .7) + 5; }
    var top = [], bot = [];
    for (var i = 0; i <= N; i++) { var u = i / N * L, x = hx + u, y = yAt(u), y2 = yAt(u + 2), a = Math.atan2(y2 - y, 2), w = wAt(u);
      top.push([x - Math.sin(a) * w, y + Math.cos(a) * -w]); bot.push([x + Math.sin(a) * w, y + Math.cos(a) * w]); }
    function body() { g.beginPath(); g.moveTo(top[0][0], top[0][1]); top.forEach(function (p) { g.lineTo(p[0], p[1]); }); for (var j = bot.length - 1; j >= 0; j--) g.lineTo(bot[j][0], bot[j][1]); g.closePath(); }
    g.save();
    g.save(); g.translate(8, 12); body(); g.fillStyle = 'rgba(0,0,0,.45)'; g.fill(); g.beginPath(); g.ellipse(hx - 22, yAt(0), 50, 32, 0, 0, TAU); g.fill(); g.restore();
    body(); g.fillStyle = '#b8945a'; g.fill();
    g.save(); body(); g.clip(); var r = mulberry(29);
    for (var b = 30; b < L; b += 52 + r() * 20) { g.fillStyle = 'rgba(70,46,20,.85)'; g.beginPath(); g.ellipse(hx + b, yAt(b) + (r() - .5) * 14, 22 + r() * 10, 16 + r() * 6, r(), 0, TAU); g.fill(); }
    g.restore();
    body(); g.strokeStyle = 'rgba(251,243,228,.85)'; g.lineWidth = 3; g.stroke();
    var hy = yAt(0); g.beginPath(); g.ellipse(hx - 26, hy, 62, 40, -.05, 0, TAU); g.fillStyle = '#a7834b'; g.fill(); g.strokeStyle = 'rgba(251,243,228,.85)'; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#1a120a'; g.beginPath(); g.arc(hx - 44, hy - 10, 6, 0, TAU); g.fill();
    var tf = ((t * 1.3) % 1); if (tf < .35) { g.strokeStyle = '#d23a3a'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(hx - 70, hy + 4); g.lineTo(hx - 98, hy + 4); g.moveTo(hx - 98, hy + 4); g.lineTo(hx - 110, hy - 4); g.moveTo(hx - 98, hy + 4); g.lineTo(hx - 110, hy + 10); g.stroke(); }
    g.restore();
  }
  function theory(g, t) {
    if (t < T.w4c || t >= T.w5) return;
    var drift = (t - T.w4c);
    g.save(); g.drawImage(SWAMP, -10 - drift * 4, 0, W + 40, H); g.restore();
    var nr = NOREC; NOREC = nr || t < T.w4c + .3;
    var kt = eo(seg(t, T.tagT, T.tagT + .2));
    var w1 = chipW('THEORY · OUR GUESS', 48); chip(g, 'THEORY · OUR GUESS', 110 + w1 / 2, 490, 48, ORANGE, INK, { rot: -.025, sc: lerp(1.3, 1, kt) * kn(t, T.tagT + .2, .07) });
    var w2 = chipW('REAL WORLD', 44); chip(g, 'REAL WORLD', 916 - w2 / 2, 496, 44, TEAL, INK, { rot: .03, sc: lerp(1.3, 1, kt) });
    var bob = 4 * Math.sin(t * 1.6), CY0 = 596, CY1 = 1122;
    g.save(); g.translate(CX, 990 + bob); g.rotate(-.018); g.translate(-CX, -990);
    g.fillStyle = 'rgba(0,0,0,.45)'; rr(g, 140 + 9, CY0 + 13, 780, CY1 - CY0, 10); g.fill();
    g.fillStyle = '#f8f3e6'; rr(g, 140, CY0, 780, CY1 - CY0, 10); g.fill();
    g.strokeStyle = 'rgba(60,120,170,.28)'; g.lineWidth = 2; for (var y = 790; y < CY1 - 10; y += 52) { g.beginPath(); g.moveTo(150, y); g.lineTo(910, y); g.stroke(); }
    g.strokeStyle = 'rgba(220,60,60,.45)'; g.lineWidth = 3; g.beginPath(); g.moveTo(205, CY0 + 10); g.lineTo(205, CY1 - 10); g.stroke();
    T2(g, CQ, 230, 668, 60, { col: '#c4490f', align: 'left', max: 640 });
    M2(g, 'NPS.GOV · EVERGLADES', 230, 744, 36, { col: '#2a2a2a', ls: 0 });
    T2(g, 'REAL EVERGLADES:', 230, 836, 66, { col: INK, align: 'left', max: 660 });
    var wpy = T2(g, 'BURMESE PYTHONS', 230, 940, 112, { col: INK, align: 'left', max: 670 });
    var ku = seg(t, T.pyW, T.pyW + .35);
    if (ku > 0) { g.strokeStyle = ORANGE; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(232, 1006); for (var ux = 0; ux <= 1; ux += .05) { if (ux > ku) break; g.lineTo(232 + ux * wpy, 1006 + 4 * Math.sin(ux * 9)); } g.stroke(); }
    T2(g, '“SECRETIVE AND WELL CAMOUFLAGED”', 230, 1072, 44, { col: '#3a3a3a', align: 'left', wt: 800, max: 660 });
    g.restore();
    python(g, t);
    var kc = seg(t, T.clip, T.clip + .12);
    g.save(); g.translate(842, CY0 - 5 + bob - 10 * (1 - kc)); g.rotate(.2); g.strokeStyle = '#b9c3c8'; g.lineWidth = 7; g.lineCap = 'round';
    g.beginPath(); g.moveTo(0, 60); g.lineTo(0, -20); g.arc(18, -20, 18, Math.PI, 0); g.lineTo(36, 70); g.arc(14, 70, 22, 0, Math.PI); g.lineTo(-8, 0); g.stroke(); g.restore();
    NOREC = nr;
  }

  /* =====================================================================================================
     CAPTIONS: tape in the upper third, phrase by phrase, our words only. When a strip prints Rockstar's words, the caption
     stops before them (CUTW), so nothing is read twice. hook (title) and theory (card) carry their own.
     ===================================================================================================== */
  var BREAK = { gators: ['own'], stake: ['gators?', 'deadliest'], ask: ['they?'], keys: ['keys'], end: ['think', 'there?'] };
  var CUTW = { gators: 'description:', quote: 'words:', beneath: 'says:', keys: 'warning:' };
  var CAPS = (function () {
    var outc = [];
    VO.lines.forEach(function (l) {
      if (['hook', 'theory'].indexOf(l.id) >= 0) return;
      var ws = l.words, cut = ws.length;
      if (CUTW[l.id]) for (var i = 0; i < ws.length; i++) if (ws[i].w.toLowerCase() === CUTW[l.id]) { cut = i + 1; break; }
      outc.push({ id: l.id, t0: ws[0].t0, t1: ws[ws.length - 1].t1, s: ws[0].t0 - .06, words: ws.slice(0, cut) });
    });
    return outc;
  })();
  var STRESS = [], CAPY = 418;
  function stressed(w) { for (var i = 0; i < STRESS.length; i++) if (Math.abs(STRESS[i] - w.t0) < .02) return true; return false; }
  function tq(t) { return (Math.floor(t * 30) + .5) / 30; }
  function captions(g, t) {
    t = tq(t);
    var c0 = null, ci = -1;
    CAPS.forEach(function (c, i) { if (t >= c.s) { c0 = c; ci = i; } });
    if (!c0) return;
    var nx = CAPS[ci + 1], ns = nx ? nx.s : DUR + 1;
    var end = Math.min(c0.t1 + .45, ns - .02, c0.id === 'end' ? T.seam - .1 : 1e9);
    if (c0.id === 'quote') end = Math.min(end, T.h1 - .04);
    if (c0.id === 'keys') end = Math.min(end, T.w4c);
    if (c0.id === 'beneath' || c0.id === 'ask') end = Math.min(end, c0.id === 'beneath' ? T.w3 : 1e9);
    if (t >= end) return;
    var k = cd(t, c0.s, 16), ko = 1 - seg(t, end - .06, end);
    g.save(); g.globalAlpha *= ko; cond(g, 'condensed'); var cpx = 70; font(g, cpx, 900); ls(g, 1); g.textBaseline = 'alphabetic';
    var words = c0.words, up = words.map(function (w) { return w.w.toUpperCase(); }), ws, gap, lines, lw, maxw = 780, br = BREAK[c0.id] || [];
    function meas() { ws = up.map(function (u) { return g.measureText(u).width; }); gap = cpx * .26; }
    function lay() {
      lines = [[]];
      words.forEach(function (w, i) { lines[lines.length - 1].push(i); if (br.indexOf(w.w.toLowerCase()) >= 0 && i < words.length - 1) lines.push([]); });
      lw = lines.map(function (ln) { var w = 0; ln.forEach(function (i) { w += ws[i] + gap; }); return w; });
    }
    meas(); lay();
    while (Math.max.apply(null, lw) - gap > maxw && cpx > 44) { cpx -= 4; font(g, cpx, 900); meas(); lay(); }
    var lh = cpx * 1.28, y0 = CAPY - (lines.length - 1) * lh / 2 + cpx * .36;
    if (y0 - cpx * .9 < 312) y0 = 312 + cpx * .9;
    lines.forEach(function (ln, li) {
      var tw0 = lw[li] - gap, x = CX - tw0 / 2, y = y0 + li * lh + (1 - k) * 26, r = mulberry(Math.round(c0.t0 * 100) + li * 7);
      var x0 = x - 22, x1 = x + tw0 + 22, yt = y - cpx * .86, yb = y + cpx * .24, rot = (r() - .5) * .025;
      g.save(); g.translate(CX, y); g.rotate(rot); g.translate(-CX, -y);
      g.save(); g.shadowColor = 'rgba(0,4,20,.45)'; g.shadowBlur = 10; g.shadowOffsetX = 3; g.shadowOffsetY = 6; g.fillStyle = INK; rr(g, x0, yt, x1 - x0, yb - yt, 6); g.fill(); g.restore();
      ln.forEach(function (i) {
        var w = words[i], nw = words[i + 1], cur = stressed(w) && t >= w.t0 - .03 && t < Math.min(w.t1 + .05, nw ? nw.t0 - .03 : 1e9) + .25;
        if (cur) { g.save(); g.fillStyle = PINK; g.fillRect(x - 6, y - cpx * .78, ws[i] + 12, cpx * .98); g.restore(); }
        g.fillStyle = CREAM; g.fillText(up[i], x, y); x += ws[i] + gap;
      });
      g.restore();
    });
    g.restore(); unst(g); ls(g, 0);
  }

  /* =====================================================================================================
     FRAME
     ===================================================================================================== */
  var POSTERMODE = false;
  function stage(g) { g.fillStyle = INK; g.fillRect(0, 0, W, H); }
  function scene(g, t) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none';
    stage(g);
    var s = shot(t);
    if (LIVE2.bg) photo(g, t, s);
    theory(g, t);
    layerA(g, t, s); layerB(g, t, s);
    dip(g, t); bubblesF(g, t);
    stripA(g, t); stripC(g, t); stamp(g, t); qTag(g, t); stripE(g, t); stripF(g, t);
    if (t < T.a1) hookTitle(g, t, 1 - eio(seg(t, T.a1 - .2, T.a1 - .02)));
    if (t >= T.seam) hookTitle(g, t, eo(seg(t, T.seam, T.seam + .3)));
    bottomRow(g, t);
    if (!POSTERMODE && LIVE.text) captions(g, t);
  }
  var OLD, octx;
  function frame(g, t) {
    scene(g, t);
    [[T.w1, 101]].forEach(function (w) {
      if (t < w[0] || t >= w[0] + WD) return;
      var xl = sheetL(t, w[0]);
      if (xl > 0) { var nr = NOREC; NOREC = true; scene(octx, w[0] - 1 / 120); NOREC = nr;
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(0, 0, xl + 6, H); g.clip(); g.drawImage(OLD, 0, 0); g.restore(); }
      g.setTransform(1, 0, 0, 1, 0, 0); sheet(g, xl, w[1]);
    });
    if (LIVE.grain && NOISE && LIVE2.bg) { g.globalAlpha = .05; g.globalCompositeOperation = 'overlay'; var o = Math.floor(t * 24) * 37 % 256; g.fillStyle = g.createPattern(NOISE, 'repeat'); g.translate(-o, -o); g.fillRect(o, o, W, H); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  }
  var NOISE;
  function TEXTS(t) {
    var o = [];
    function Tx(id, text, a, b) { if (t >= a && t < b) o.push({ id: id, text: text, x0: 0, y0: 0, x1: 0, y1: 0 }); }
    Tx('title', 'DON’T SWIM IN GTA 6', 0, T.a1 - .14); Tx('title', 'DON’T SWIM IN GTA 6', T.seam + .1, DUR + 1);
    Tx('gta6', 'GTA 6', T.a1 + .3, T.w4c); Tx('gta6', 'GTA 6', T.w5 + .1, T.seam - .2);
    Tx('place', 'GRASSRIVERS', T.a1 + .3, T.w3); Tx('place', 'GRASSRIVERS', T.w5 + .1, T.seam - .2);
    Tx('keys', 'LEONIDA KEYS', T.keysW + .1, T.w4c);
    Tx('credit', '© ROCKSTAR', T.a1 + .3, T.w4c); Tx('credit', '© ROCKSTAR', T.w5 + .1, T.seam - .2);
    Tx('creditP', '© ROCKSTAR', .25, T.a1);
    Tx('strA', '“…SURROUNDED BY ALLIGATORS…”', T.stA + .1, T.w1 + .2);
    Tx('srcA', 'ROCKSTARGAMES.COM/VI', T.stA + .3, T.w1 + .2);
    Tx('strC1', '“…FAR DEADLIER PREDATORS', T.h1 + .1, T.stCo);
    Tx('strC2', 'AND WEIRDER DISCOVERIES…”', T.h2 + .1, T.stCo);
    Tx('srcC', 'ROCKSTARGAMES.COM/VI', T.h2 + .25, T.stCo);
    Tx('stamp', 'NOT THE DEADLIEST', T.stamp + .1, T.stampO);
    Tx('q', '?', T.qIn + .1, T.qOut);
    Tx('strE', '“…WHAT LIES BENEATH…”', T.stE + .08, T.w3);
    Tx('srcE', 'ROCKSTARGAMES.COM/VI', T.stE + .1, T.w3);
    Tx('strF', '“…DANGEROUS WATERS IN ALL OF AMERICA.”', T.stF + .08, T.w4c);
    Tx('srcF', 'ROCKSTARGAMES.COM/VI', T.stF + .17, T.w4c);
    Tx('tagT', 'THEORY · OUR GUESS', T.tagT + .1, T.w5); Tx('real', 'REAL WORLD', T.tagT + .1, T.w5);
    Tx('cardQn', CQ, T.w4c, T.w5);
    Tx('cardH', 'NPS.GOV · EVERGLADES', T.w4c, T.w5);
    Tx('cardM', 'REAL EVERGLADES: BURMESE PYTHONS', T.w4c, T.w5);
    Tx('cardQ', '“SECRETIVE AND WELL CAMOUFLAGED”', T.w4c, T.w5);
    return o;
  }

  /* ---------- times, clips and sound events, all from the voice ---------- */
  function initTimes() {
    T.a1 = start('gators') - .1;                        // hard cut: pool → g03 close on the gator; no Rockstar text over the pool
    T.ring1 = T.a1 + .2;
    T.stA = T.a1 + .06;                                  // Rockstar's description on a strip, just after the cut
    T.algW = at('gators', 'alligators');
    T.w1 = nearGap(lastw('gators') + .55, 'swish');      // sweep: g04 is already under the sheet
    T.gW = at('stake', 'gators'); T.deadW = at('stake', 'deadliest');
    T.c0 = lastw('stake') + .12;                        // hard cut: the lone gator, under "In its words:"
    T.h1 = at('quote', 'far');                          // first half of the strip on "far"
    T.h2 = at('quote', 'deadlier') + .1;               // second half lands right behind the first
    T.g1 = at('quote', 'weirder') - .05;                // hard cut to g01 (the dead gator's legs and claws) on "weirder"
    T.stamp = nearGap(lastw('quote') + .3, 'stamp');   // the one hero stamp, in the measured pause after "discoveries."
    T.d0 = start('ask') - .12; T.qIn = T.d0;            // hard cut to the wide swamp; ? lands just before "So"
    T.stCo = T.d0;
    T.e0 = start('beneath') - .25; T.stE = T.e0 + .02;
    T.stampO = T.e0 - .1; T.qOut = T.e0 - .05; T.dipW = at('beneath', 'beneath');
    T.eEnd = T.dipW + .55;                              // the camera is under: our own water until the sweep
    T.w3 = Math.max(lastw('beneath') + .3, T.eEnd + .2);
    T.stF = T.w3 + .1; T.keysW = at('keys', 'keys');
    T.w4c = lastw('keys') + 1.04;                        // hard cut to THEORY (all ours)
    T.tagT = T.w4c + .05; T.sketch0 = T.w4c + .08; T.sketch1 = lastw('theory') + .05; T.pyW = at('theory', 'pythons');
    T.clip = nearGap(lastw('theory') + .25, 'clip');
    T.w5 = Math.max(T.clip + .14, start('end') + .16);   // hard cut back to the swamp
    T.endRing = at('end', 'down');
    T.seam = DUR - .45;                                 // hard cut to frame 0: the pool, title returns
    CAPS.forEach(function (c) { if (c.id === 'stake') c.s = Math.max(c.s, T.w1 + WD); if (c.id === 'keys') c.s = Math.max(c.s, T.w3 + .05); if (c.id === 'end') c.s = Math.max(c.s, T.w5 + .02); });
    CLIP.reset();
    function still(name, t0, t1, z, f, note, plate) { return CLIP.use(name, t0, t1, { from: 0, freeze: 0, zoom: z, focus: f, note: note, plate: !!plate }); }
    U.p0 = CLIP.use('t1pool', 0, T.a1, { from: 0, speed: .6, zoom: [1.7, 1.78], focus: [.5, .54], note: 'hook: Trailer 1, a poacher drags a gator out of a motel pool (moving, slowed to 0.6), DON\'T SWIM IN GTA 6; no Rockstar text over it' });
    U.ap = still('g03', T.a1, T.w1, [1.9, 2.02], [GAT.x, .433], 'plate (dimmed 42 %, no ring): Rockstar\'s Grassrivers top-down airboat screenshot behind Rockstar\'s own description "…surrounded by alligators…" on a strip', true);
    U.b = still('g04', T.w1, T.c0, [1.35, 1.52], [.75, .68], 'stake: Rockstar\'s Grassrivers swamp-chase screenshot, cropped on two gators in the water, rings on "gators"');
    U.c = still('g03', T.c0, T.g1, [2.0, 2.1], [.262, .1], 'plate (dimmed 42 %): black Grassrivers water behind "In its words:" and Rockstar\'s sentence on strips', true);
    U.g1 = still('g01', T.g1, T.d0, [3.34, 3.5], [.203, .847], 'g01 cropped to the dead gator\'s legs and claws only (no person, no gun), torn photo band under the strips, the NOT THE DEADLIEST stamp');
    U.d = still('g04', T.d0, T.e0, [1.0, 1.12], [.62, .55], 'plate (dimmed 45 %): the wide Grassrivers swamp behind the caption, stamp and ? tag', true);
    U.f = still('k04', T.w3, T.w4c, [1.08, 1.24], [.58, .68], 'keys: Rockstar\'s Leonida Keys underwater screenshot, "…dangerous waters in all of America." strip + LEONIDA KEYS tag');
    U.h = still('g03', T.w5, T.seam, [1.62, 1.45], [GAT.x, .45], 'end: back to the gator at the gun, ring on "down there"');
    U.pz = CLIP.use('t1pool', T.seam, DUR + .02, { from: 0, freeze: 0, zoom: [1.7, 1.7], focus: [.5, .54], note: 'seam: the pool\'s first frame (frozen) under the returning title, so the last frame is frame 0' });
    /* sound: hits sit in the voice's pauses */
    G('f0', 0, 'flick', .1, .8);
    G('stA', T.stA + .08, 'slap', .25, 1);
    G('w1', T.w1, 'swish', .2, 1.1);
    G('cut', T.c0, 'slap', .25, 1);
    G('h1', T.h1, 'slap', .2, .8);
    G('h2', T.h2, 'slap', .2, .8);
    G('stamp', T.stamp, 'stamp', .2, 1.2);
    G('q', T.qIn, 'slap', .2, .9);
    G('stE', T.stE, 'slap', .25, .9);
    G('bub', lastw('beneath') + .02, 'bub', .25, 1);
    G('w3', T.w3, 'slap', .25, .9);
    G('stF', T.stF, 'slap', .2, .9);
    G('cut4', T.w4c, 'slap', .25, 1);
    G('tag', at('theory', 'the'), 'pop', .3, .8);
    G('clip', T.clip, 'clip', .2, 1);
    G('w5', T.w5, 'flick', .25, 1);
    G('ering', T.endRing, 'tock', .3, .7);
    G('seam', T.seam, 'splash', .3, .7);
    STRESS = [at('stake', 'not'), at('stake', 'deadliest'), at('ask', 'doesn'), at('keys', 'warning'), at('end', 'one')];
    EV.sort(function (a, b) { return a.t - b.t; });
  }

  function render(t, samples, shutter, fps) {
    t = clamp(t, 0, DUR); samples = samples || 1;
    if (samples === 1) { POSTERMODE = t === window.FILM.POSTER; frame(ctx, t); POSTERMODE = false; return; }
    var span = (shutter || .5) / (fps || 30), CUTS = [T.a1, T.c0, T.g1, T.d0, T.e0, T.w3, T.w4c, T.w5, T.seam];
    for (var k = 0; k < samples; k++) {
      var ts = clamp(t - span / 2 + span * (k + .5) / samples, 0, DUR);
      CUTS.forEach(function (c) { if (t < c && ts >= c) ts = c - 1e-4; else if (t >= c && ts < c) ts = c; });
      frame(tctx, ts); actx.globalAlpha = k === 0 ? 1 : 1 / (k + 1); actx.drawImage(tmp, 0, 0); }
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
    function thump(t, g, f) { var o = osc2('sine', f || 150, t, t + .3, [[t, 0], [t + .004, g || .4], [t + .2, 0]]); o.frequency.exponentialRampToValueAtTime(45, t + .18); }
    function slap(t, g) { thump(t, .3 * g, 240); nband(t, t + .07, 2600, 1200, .14 * g, .01 * g, .9); tick(t, 1.1 * g, 2000); }
    function tock(t, g) { tick(t, .7 * g, 2600); thump(t, .12 * g, 520); }
    function swish(t, g) { nband(t, t + .22, 700, 3000, .2 * g, .03 * g, .8); }
    function pop(t, g) { var o = osc2('sine', 520, t, t + .12, [[t, 0], [t + .004, .18 * g], [t + .1, 0]]); o.frequency.exponentialRampToValueAtTime(880, t + .08); tick(t, .5 * g, 3000); }
    function flick(t, g) { var o = bus(1), hp2 = ac.createBiquadFilter(); hp2.type = 'highpass'; hp2.frequency.value = 1800; var n = noise(t, .08); n.connect(hp2); hp2.connect(o); env(o.gain, [[t, 0], [t + .004, .2 * g], [t + .05, .09 * g], [t + .075, 0]]); thump(t, .18 * g, 200); }
    /* water: a low slosh (lowpassed noise swell) */
    function splash(t, g) { var o = bus(1), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 1.2; var n = noise(t, .4); n.connect(lp); lp.connect(o); env(lp.frequency, [[t, 300], [t + .08, 1600], [t + .35, 400]]); env(o.gain, [[t, 0], [t + .05, .32 * g], [t + .3, 0]]); }
    /* the hero stamp: a low boom with a paper slap on top */
    function stampH(t, g) { thump(t, .62 * g, 110); slap(t, .9 * g); nband(t, t + .12, 1400, 600, .1 * g, .01 * g, .8); }
    function bub(t, g) { for (var j = 0; j < 5; j++) { var tt = t + j * .055, f = 380 + rnd() * 420, o = osc2('sine', f, tt, tt + .06, [[tt, 0], [tt + .005, .09 * g], [tt + .05, 0]]); o.frequency.exponentialRampToValueAtTime(f * 1.9, tt + .05); } }
    function clipS(t, g) { tick(t, 1.0 * g, 4200); tick(t + .03, .6 * g, 3000); }
    var LEVEL = { tock: 2, slap: 3, swish: 3, pop: 2, flick: 3, splash: 3, stamp: 3, bub: 3, clip: 3 };
    var TRIM = window.SFX_TRIM || {};
    var TYPE_DB = { tock: -18, slap: -14, swish: -16, pop: -16, flick: -15, splash: -12, stamp: -27, bub: -12, clip: -14 };
    EV.forEach(function (e) {
      var g = (e.g == null ? 1 : e.g) * (LEVEL[e.type] || 1) * Math.pow(10, ((TRIM[e.id] || 0) + (TYPE_DB[e.type] || 0)) / 20);
      ({ tock: tock, slap: slap, swish: swish, pop: pop, flick: flick, splash: splash, stamp: stampH, bub: bub, clip: clipS })[e.type](e.t, g);
    });
    /* no music: Isac adds a platform sound; the film ships voice + sound effects */
    var MUSIC = false; if (MUSIC) { /* intentionally empty */ }
    /* night-swamp room tone: low water bed + faint insects */
    (function () { var o = bus(1), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 500; lp.Q.value = .5; var n = noise(0, DUR); n.connect(lp); lp.connect(o); o.gain.value = window.ROOM_GAIN || .03; })();
    (function () { var o = bus(1), bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 5200; bp.Q.value = 8; var n = noise(0, DUR); n.connect(bp); bp.connect(o); o.gain.value = .006; })();
  }

  /* ---------- boot ---------- */
  function init(canvas, opts) {
    cv = canvas; ctx = cv.getContext('2d'); cv.width = W; cv.height = H;
    tmp = mk(W, H); tctx = tmp.getContext('2d'); OLD = mk(W, H); octx = OLD.getContext('2d'); acc = mk(W, H); actx = acc.getContext('2d');
    watch(ctx); watch(tctx);
    if (opts && opts.grain === false) LIVE.grain = false;
    NOISE = mk(256, 256); var ng = NOISE.getContext('2d'), id = ng.createImageData(256, 256), r = mulberry(3);
    for (var i = 0; i < id.data.length; i += 4) { var v = 120 + r() * 135; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
    ng.putImageData(id, 0, 0);
    var fonts = ['900 84px Archivo', '800 84px Archivo', '700 40px "Geist Mono"'];
    return Promise.all([CLIP.load('clips.json')].concat(fonts.map(function (f) { return document.fonts.load(f, 'Aa0?“”…’·©&\''); }))).then(function () { return document.fonts.ready; }).then(function () {
      SWAMP = buildSwamp(); XS = buildXS(); try { SHARP = !!document.getElementById('sharp'); } catch (e) {} EV.length = 0; initTimes();
      window.FILM.POSTER = Math.round((T.stamp + .5) * 30) / 30 + 1 / 60;
      window.FILM.SHOTS = [
        { id: 'hook', name: 'Don’t swim in GTA 6', t0: 0, t1: start('gators') },
        { id: 'gators', name: 'Surrounded by alligators', t0: start('gators'), t1: start('stake') },
        { id: 'stake', name: 'Not the deadliest', t0: start('stake'), t1: start('quote') },
        { id: 'quote', name: 'Far deadlier predators', t0: start('quote'), t1: start('ask') },
        { id: 'ask', name: 'Rockstar doesn’t say', t0: start('ask'), t1: start('beneath') },
        { id: 'beneath', name: 'What lies beneath', t0: start('beneath'), t1: start('keys') },
        { id: 'keys', name: 'Dangerous waters', t0: start('keys'), t1: start('theory') },
        { id: 'theory', name: 'Theory: pythons (real world)', t0: start('theory'), t1: start('end') },
        { id: 'end', name: 'What’s down there?', t0: start('end'), t1: DUR }];
      window.READY = true;
    });
  }
  window.FILM = { bare: function () { ctx.setTransform(1, 0, 0, 1, 0, 0); stage(ctx); }, W: W, H: H, DUR: DUR, POSTER: 0, SLUG: 'gta-gators', SHOTS: [], init: init, render: render, frame: frame, LIVE: LIVE, LIVE2: LIVE2, T: T, GT: GT };
  window.BOUNDS_RUN = function (step) {
    BOUNDS = []; var o = {};
    for (var t = 0; t <= DUR + 1e-6; t += step || 1 / 15) { CURT = t; POSTERMODE = false; frame(ctx, t); }
    BOUNDS.forEach(function (b) { var r = o[b.text] || (o[b.text] = { text: b.text, from: b.t, to: b.t, x0: b.x0, x1: b.x1, y1: b.y1, n: 0 }); r.to = b.t; r.n++; r.x0 = Math.min(r.x0, b.x0); r.x1 = Math.max(r.x1, b.x1); r.y1 = Math.max(r.y1, b.y1); });
    BOUNDS = null; return Object.keys(o).map(function (k) { return o[k]; });
  };
  window.DUR = DUR; window.EV = EV; window.TEXTS = TEXTS; window.SCORE = SCORE; window.READY = false;
  window.render = function (t, s, sh, fps) { render(t, s, sh, fps); };
})();
