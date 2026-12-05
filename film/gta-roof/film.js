/* "GTA 6: roof down?": Delta, VIDEO-PLAN format 5 on a format 7 find (an Extended Look detail, shown), slug gta-roof. Sources in BRIEF.md.
   In Rockstar's GTA VI: An Extended Look (Aug 27 2026), 8:15-8:56: Jason gets into a red convertible with its soft top up (8:17);
   as the car pulls out of a carport and turns into the street, the roof lifts (from 8:26.45), tips back and folds into the back
   (8:28.5-8:30) while the car moves; from 8:45 it drives top down through traffic. Rockstar hasn't said how the roof works; the
   film never says or shows how (no button, no switch, no motor sound).
   Pure function of t. Contract: window.FILM, DUR, render(t), READY, EV, TEXTS(t), SCORE(ctx). Engine from gta-hurry/gta-airport;
   the set (the carport: concrete slab, salmon pillars, painted bays), OUR TRACE drawings and the roof wipe are this film's own. */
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
  var BODY = { swish: .26, tick: .05, thud: .2, stamp: .15, slam: .2, pen: .45 };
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
     THE SET: the carport the car leaves in the source. A concrete slab with tube lights, salmon pillars, a painted parking floor
     whose bays slide by, cream-framed footage cards, and OUR TRACE: flat drawings of the car from behind, traced by hand from five
     real frames of An Extended Look (8:26.3 up, 8:26.7 lifts, 8:28.7 tips back, 8:29.9 folding, 8:45.0 down), the roof filled
     sun-yellow. One hero per beat.
     Native move: THE ROOF WIPE. A stitched soft-top panel unfolds down over the frame (never fully: the next beat shows through
     its rear window) and folds back up. Two only: into the get-in shot and into the vote.
     Nothing on screen or in the sound says how the roof works: no drawn button, no switch, no motor whir.
     ===================================================================================================== */
  /* the traces: source px (1920 x 1080) read off full-res frames with a 20 px grid, checked by overlaying them on the frame */
  var TR = {
    '506.3': { body: [[695, 735], [1190, 735], [1210, 760], [1230, 850], [1240, 930], [1190, 960], [720, 960], [660, 940], [645, 905], [655, 860], [670, 770]],
      roof: [[745, 710], [775, 650], [805, 600], [820, 588], [1095, 585], [1130, 630], [1165, 705]],
      holes: [[[855, 608], [1070, 608], [1085, 675], [835, 670]]], lights: [[690, 820, 840, 865], [1040, 820, 1225, 865]], plate: [885, 800, 1000, 860] },
    '506.7': { body: [[700, 725], [1180, 725], [1190, 770], [1210, 920], [1200, 970], [650, 970], [630, 920], [655, 780]],
      roof: [[750, 715], [750, 630], [780, 600], [840, 555], [890, 540], [1060, 540], [1090, 570], [1130, 610], [1145, 700]],
      holes: [[[820, 635], [1090, 635], [1090, 670], [820, 670]]], lights: [[650, 835, 810, 870], [1020, 835, 1190, 870]], plate: [860, 840, 965, 895] },
    '508.7': { body: [[590, 800], [1060, 790], [1120, 860], [1110, 960], [1060, 1040], [555, 1020], [530, 960], [545, 860]],
      roof: [[845, 490], [1085, 495], [1090, 540], [1075, 585], [855, 580], [845, 540]],
      hump: [[720, 660], [740, 625], [790, 600], [1000, 592], [1000, 660]],
      lid: [[630, 585], [675, 585], [680, 665], [995, 665], [1000, 585], [1055, 585], [1050, 740], [1000, 770], [740, 775], [655, 760], [630, 720]],
      lights: [[540, 890, 665, 945], [1000, 910, 1050, 960]], plate: [725, 900, 825, 960] },
    '509.9': { body: [[660, 785], [1100, 785], [1140, 840], [1135, 940], [1100, 1020], [630, 1020], [595, 960], [585, 920], [615, 840]],
      roof: [[825, 485], [1085, 485], [1085, 550], [1070, 575], [840, 570], [825, 560]],
      hump: [[755, 665], [775, 610], [800, 590], [840, 580], [1040, 585], [1050, 660]],
      lid: [[675, 580], [725, 580], [725, 660], [1050, 660], [1050, 580], [1100, 590], [1085, 735], [1040, 770], [840, 770], [715, 760], [680, 720]],
      lights: [[600, 875, 745, 940], [940, 885, 1100, 940]], plate: [795, 880, 895, 935] },
    '525.0': { body: [[760, 790], [1240, 790], [1280, 860], [1300, 1010], [1290, 1035], [735, 1035], [720, 1010], [725, 860]],
      frame: [[770, 750], [810, 600], [1140, 600], [1200, 750]], seats: [[830, 690, 945, 790], [1015, 690, 1130, 790], [855, 640, 925, 695], [1030, 640, 1100, 695]],
      lights: [[725, 910, 890, 975], [1120, 910, 1295, 975]], plate: [960, 920, 1070, 975] }
  };
  var STEPS = ['506.3', '506.7', '508.7', '509.9'];
  var LAB = { '506.3': 'UP', '506.7': 'LIFTS', '508.7': 'TIPS BACK', '509.9': 'FOLDING', '525.0': 'DOWN' };
  var TC = { '506.3': '8:26.3', '506.7': '8:26.7', '508.7': '8:28.7', '509.9': '8:29.9', '525.0': '8:45.0' };
  var BB = {};
  Object.keys(TR).forEach(function (k) {
    var d = TR[k], xs = [], ys = [];
    function P(p) { xs.push(p[0]); ys.push(p[1]); }
    ['body', 'roof', 'hump', 'lid', 'frame'].forEach(function (n) { if (d[n]) d[n].forEach(P); });
    (d.holes || []).forEach(function (h) { h.forEach(P); });
    (d.lights || []).concat(d.seats || [], [d.plate]).forEach(function (r) { P([r[0], r[1]]); P([r[2], r[3]]); });
    BB[k] = [Math.min.apply(null, xs), Math.min.apply(null, ys), Math.max.apply(null, xs), Math.max.apply(null, ys) + 20];
  });
  function poly(g, pts, s, ox, oy, open) { g.beginPath(); pts.forEach(function (p, i) { var x = ox + p[0] * s, y = oy + p[1] * s; if (i) g.lineTo(x, y); else g.moveTo(x, y); }); if (!open) g.closePath(); }
  /* one trace, fitted into w x h around (cx, cy); k < 1 draws it on left to right behind a pen */
  function trace(g, key, cx, cy, w, h, o) {
    o = o || {}; var d = TR[key], b = BB[key], s = Math.min(w / (b[2] - b[0]), h / (b[3] - b[1]));
    var ox = cx - (b[0] + b[2]) / 2 * s, oy = cy - (b[1] + b[3]) / 2 * s, lw = o.lw || 5, k = o.k == null ? 1 : o.k;
    if (k <= 0) return;
    var X0 = ox + b[0] * s - lw * 2, X1 = ox + b[2] * s + lw * 2;
    g.save();
    if (k < 1) { g.beginPath(); g.rect(X0, cy - h, (X1 - X0) * k, 2 * h); g.clip(); }
    g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = lw; g.strokeStyle = CREAM;
    var bw = b[2] - b[0], byb = Math.max.apply(null, d.body.map(function (q) { return q[1]; }));
    [b[0] + bw * .06, b[2] - bw * .06 - bw * .13].forEach(function (tx) { rr(g, ox + tx * s, oy + (byb - 30) * s, bw * .13 * s, 50 * s, 6 * s + 1); g.fillStyle = '#05060d'; g.fill(); });
    poly(g, d.body, s, ox, oy); g.fillStyle = 'rgba(226,51,44,.62)'; g.fill(); g.stroke();
    (d.lights || []).forEach(function (r) { rr(g, ox + r[0] * s, oy + r[1] * s, (r[2] - r[0]) * s, (r[3] - r[1]) * s, 3); g.fillStyle = CORAL; g.fill(); g.stroke(); });
    var p = d.plate; rr(g, ox + p[0] * s, oy + p[1] * s, (p[2] - p[0]) * s, (p[3] - p[1]) * s, 3); g.fillStyle = CREAM; g.fill();
    if (d.frame) { poly(g, d.frame, s, ox, oy, true); g.strokeStyle = CREAM; g.stroke(); }
    (d.seats || []).forEach(function (r) { rr(g, ox + r[0] * s, oy + r[1] * s, (r[2] - r[0]) * s, (r[3] - r[1]) * s, 12 * s + 2); g.fillStyle = CREAM; g.fill(); });
    var RC = o.roof || SUN;
    if (d.hump) { poly(g, d.hump, s, ox, oy); g.fillStyle = 'rgba(255,194,61,.35)'; g.fill(); g.strokeStyle = RC; g.stroke(); }
    if (d.lid) { poly(g, d.lid, s, ox, oy); g.fillStyle = 'rgba(255,194,61,.55)'; g.fill(); g.strokeStyle = RC; g.stroke(); }
    if (d.roof) { poly(g, d.roof, s, ox, oy); g.fillStyle = RC; g.fill(); g.lineWidth = lw * .7; g.strokeStyle = INK; g.stroke(); }
    (d.holes || []).forEach(function (hh) { poly(g, hh, s, ox, oy); g.fillStyle = NAVY; g.fill(); });
    g.restore();
    if (k < 1) { var px = X0 + (X1 - X0) * k; disc(g, px, cy - h * .1 + Math.sin(k * 40) * h * .25, lw * 1.6, SUN); }
    return { x0: ox + b[0] * s, y0: oy + b[1] * s, x1: ox + b[2] * s, y1: oy + b[3] * s };
  }

  /* ---------- the set: the carport. A concrete slab overhead with tube lights, salmon concrete pillars at the edges (the
     carport the car leaves in the source), and a painted parking floor whose bay lines, wheel stops and curb slide by as if we
     pull out with the car. Flat, hand-built; no sky, no sun, no palms. ---------- */
  function buildBG() {
    var c = mk(W, H), g = c.getContext('2d'), r = mulberry(826);
    var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#15161b'); gr.addColorStop(.12, '#1c1e24'); gr.addColorStop(.55, '#26282f'); gr.addColorStop(.76, '#2d2a2c'); gr.addColorStop(1, '#1a1b20'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    /* back wall: big poured-concrete panels with form-tie dots */
    for (var py = 180; py < 1480; py += 260) { g.fillStyle = 'rgba(255,241,220,.035)'; g.fillRect(0, py, W, 3); }
    for (var px = 0; px < W; px += 270) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(px, 140, 3, 1340); for (var ty = 230; ty < 1480; ty += 130) { disc(g, px + 70, ty, 4, 'rgba(0,0,0,.28)'); disc(g, px + 200, ty, 4, 'rgba(0,0,0,.28)'); } }
    /* the slab overhead */
    g.fillStyle = '#101115'; g.fillRect(0, 0, W, 120); g.fillStyle = '#2b2d33'; g.fillRect(0, 120, W, 26); g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, 146, W, 10);
    /* pillars at the edges, salmon concrete like the carport in the source, with a painted yellow foot */
    [[-30, 92], [1018, 92]].forEach(function (p) {
      var pg = g.createLinearGradient(p[0], 0, p[0] + p[1], 0); pg.addColorStop(0, '#8d5f50'); pg.addColorStop(.45, CONC); pg.addColorStop(1, '#7a5044'); g.fillStyle = pg; g.fillRect(p[0], 146, p[1], 1334);
      g.fillStyle = SUN; g.fillRect(p[0], 1380, p[1], 100); g.fillStyle = '#121318'; for (var k = 0; k < 4; k++) { g.save(); g.beginPath(); g.rect(p[0], 1380, p[1], 100); g.clip(); g.beginPath(); g.moveTo(p[0] - 40 + k * 50, 1480); g.lineTo(p[0] - 10 + k * 50, 1480); g.lineTo(p[0] + 90 + k * 50, 1380); g.lineTo(p[0] + 60 + k * 50, 1380); g.closePath(); g.fill(); g.restore(); }
    });
    /* the floor */
    g.fillStyle = '#24262c'; g.fillRect(0, 1480, W, H - 1480); g.fillStyle = '#383a41'; g.fillRect(0, 1480, W, 14);
    for (var k2 = 0; k2 < 5000; k2++) { g.fillStyle = r() < .5 ? 'rgba(255,255,255,.025)' : 'rgba(0,0,0,.12)'; g.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2); }
    var vg = g.createRadialGradient(510, 900, 420, 510, 900, 1300); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.45)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    return c;
  }
  /* what moves: tube lights overhead and the painted bays on the floor, sliding left (the car pulls out to the right) */
  function road(g, t) {
    var off = (t * 150) % 340, offL = (t * 90) % 380;
    for (var x = -380 + offL; x < W + 380; x += 380) { rr(g, x, 46, 230, 22, 11); g.fillStyle = 'rgba(255,248,230,.9)'; g.fill(); g.fillStyle = 'rgba(255,248,230,.08)'; g.fillRect(x - 40, 68, 310, 52); }
    g.save(); g.beginPath(); g.rect(0, 1494, W, H - 1494); g.clip();
    for (var bx = -340 - off; bx < W + 340; bx += 340) {
      /* a bay: a slanted cream line, a grey wheel stop, an oil stain */
      g.fillStyle = 'rgba(255,241,220,.75)'; g.beginPath(); g.moveTo(bx, 1494); g.lineTo(bx + 14, 1494); g.lineTo(bx + 134, H); g.lineTo(bx + 120, H); g.closePath(); g.fill();
      rr(g, bx + 60, 1560, 170, 30, 10); g.fillStyle = '#8a8d95'; g.fill(); g.fillStyle = SUN; g.fillRect(bx + 80, 1566, 34, 18); g.fillRect(bx + 176, 1566, 34, 18);
      g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(bx + 190, 1760, 70, 26, 0, 0, TAU); g.fill();
    }
    g.fillStyle = SUN; g.fillRect(0, 1494, W, 8);
    g.restore();
  }

  /* ---------- footage cards ---------- */
  function frameBox(g, box, o) {
    o = o || {}; var X = box.x, Y = box.y, w = box.w, h = box.h;
    rr(g, X + 10, Y + 18, w, h, 18); g.fillStyle = 'rgba(0,0,0,.5)'; g.fill();
    rr(g, X - 6, Y - 6, w + 12, h + 12, 20); g.fillStyle = o.edge || CREAM; g.fill();
  }
  /* draw a source region (centre cx, cy; sw source px wide, the box's aspect) of use u at t into box; returns source -> screen */
  function crop(g, u, t, box, cx, cy, sw, o) {
    o = o || {}; var img = CLIP.frameAt(u, Math.min(t, u.t1 - 1e-3)).img, k = img.naturalWidth / 1920, sh = sw * box.h / box.w;
    var sx = clamp(cx - sw / 2, 0, Math.max(0, 1920 - sw)), sy = clamp(cy - sh / 2, 0, Math.max(0, 1080 - sh));
    g.save(); rr(g, box.x, box.y, box.w, box.h, 14); g.clip(); g.fillStyle = '#06070f'; g.fillRect(box.x, box.y, box.w, box.h);
    g.filter = 'brightness(' + (o.br || 1.08) + ') contrast(1.05) saturate(1.06)'; g.drawImage(img, sx * k, sy * k, sw * k, sh * k, box.x, box.y, box.w, box.h);
    /* slow motion: blend the next source frame by the fractional position, so 0.5x doesn't stutter (LESSONS gta-switch) */
    if (o.smooth && u.speed < 1) {
      var fps = CLIP.manifest().clips[u.clip].fps, sf = (u.from + (Math.min(t, u.t1 - 1e-3) - u.t0) * u.speed) * fps, fr = sf - Math.floor(sf);
      var nt = Math.min(t + (1 - fr + .01) / fps / u.speed, u.t1 - 1e-3), img2 = CLIP.frameAt(u, nt).img;
      if (fr > .02 && img2 !== img) { g.globalAlpha *= fr; g.drawImage(img2, sx * k, sy * k, sw * k, sh * k, box.x, box.y, box.w, box.h); }
    }
    g.filter = 'none';
    g.restore();
    return function (px, py) { return [box.x + (px - sx) / sw * box.w, box.y + (py - sy) / sh * box.h]; };
  }
  /* where the roof is in the source frame (cx, cy, w, h), keyed by hand from frames every 0.25-0.5 s */
  var TRACK = {
    fold: [[504.0, 1050, 640, 420, 150], [504.5, 1100, 630, 430, 150], [505.0, 960, 640, 400, 150], [505.3, 940, 625, 370, 150], [506.3, 955, 648, 430, 135], [506.75, 948, 628, 405, 185], [507.0, 980, 548, 330, 120], [507.25, 905, 545, 330, 125], [507.5, 930, 562, 310, 160], [508.25, 850, 545, 350, 125], [508.75, 860, 632, 470, 295], [509.95, 888, 628, 440, 295]],
    getin: [[497.6, 1260, 620, 840, 160], [498.0, 1300, 630, 840, 140], [498.4, 1260, 660, 600, 120], [498.8, 1110, 650, 420, 100], [499.4, 1100, 650, 440, 100]],
    downa: [[525.0, 985, 675, 450, 170], [527.0, 985, 675, 450, 170]]
  };
  function track(name, s) {
    var K = TRACK[name], i = 0; if (s <= K[0][0]) return K[0].slice(1);
    while (i < K.length - 1 && K[i + 1][0] < s) i++;
    if (i >= K.length - 1) return K[K.length - 1].slice(1);
    var a = K[i], b = K[i + 1], q = (s - a[0]) / (b[0] - a[0]);
    return [lerp(a[1], b[1], q), lerp(a[2], b[2], q), lerp(a[3], b[3], q), lerp(a[4], b[4], q)];
  }
  function srcAbs(u, t) { var l = t - u.t0; if (u.freeze != null) l = Math.min(l, u.freeze); return CLIP.manifest().clips[u.clip].in + u.from + l * u.speed; }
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
  function stamp(g, s, x, y, px, t, a, bg, fg, rot) {
    var k = seg(t, a, a + .2); if (k <= 0) return; var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.translate(x, y); var sc = lerp(1.25, 1, eo(k)) * kn(t, a + .2, .08); g.scale(sc, sc); g.globalAlpha *= clamp(k * 3, 0, 1); chip(g, s, 0, 0, px, bg, fg, { rot: rot == null ? -.03 : rot }); g.restore(); NOREC = nr;
  }

  /* ---------- the roof wipe (native move): a stitched soft top unfolds down and folds back up; its rear window shows the next beat ---------- */
  function roofWipe(g, t) {
    for (var i = 0; i < WIPES.length; i++) {
      var c = WIPES[i].t;
      if (t < c - .24 || t >= c + .34) continue;
      var k = t < c ? eio(seg(t, c - .24, c - .02)) : 1 - eio(seg(t, c + .04, c + .32));
      if (k <= 0) continue;
      var bot = 1500 * k, top = bot - 1500;
      g.save();
      g.beginPath(); g.moveTo(0, top); g.lineTo(W, top); g.lineTo(W, bot - 120); g.quadraticCurveTo(W, bot, W - 140, bot); g.lineTo(140, bot); g.quadraticCurveTo(0, bot, 0, bot - 120); g.closePath();
      /* the rear window: a hole, so no frame is all canvas */
      var wy = bot - 560, wh = 360; g.moveTo(230, wy); g.lineTo(230, wy + wh - 40); g.quadraticCurveTo(230, wy + wh, 270, wy + wh); g.lineTo(750, wy + wh); g.quadraticCurveTo(790, wy + wh, 790, wy + wh - 40); g.lineTo(790, wy); g.closePath();
      g.fillStyle = ASH; g.fill('evenodd');
      g.lineWidth = 4; g.setLineDash([18, 14]); g.strokeStyle = 'rgba(255,241,220,.45)';
      for (var s = 1; s < 4; s++) { g.beginPath(); g.moveTo(0, top + s * 1500 / 4.2); g.lineTo(W, top + s * 1500 / 4.2); g.stroke(); }
      g.setLineDash([]); g.lineWidth = 10; g.strokeStyle = '#151320'; g.strokeRect(230, wy, 560, wh);
      g.fillStyle = RED; g.fillRect(0, bot - 10, W, 10);
      g.restore();
    }
  }
  function wiping(t) { for (var i = 0; i < WIPES.length; i++) if (t > WIPES[i].t - .26 && t < WIPES[i].t + .36) return true; return false; }

  /* =====================================================================================================
     BEATS
     ===================================================================================================== */
  var HOOKB = { x: 50, y: 470, w: 980, h: 940 }, CARD = { x: 100, y: 440, w: 820, h: 600 }, BIG = { x: 40, y: 470, w: 1000, h: 960 }, GETB = { x: 100, y: 500, w: 820, h: 640 };
  var STRIP = { x: 100, y: 1105, w: 820, h: 325, gap: 12 };
  var T = {}, U = {}, BG, NOISE, WIPES = [];

  function titleTop(g, t, s, k, chipK) {
    var nr = NOREC;
    if (chipK > 0) { NOREC = nr || chipK < .999; g.save(); g.globalAlpha *= chipK; chip(g, 'GTA 6', CX, 165, 84, SUN, INK, { rot: -.04 }); g.restore(); }
    if (k > 0) { NOREC = nr || k < .999; g.save(); g.globalAlpha *= k; g.translate(CX, 320); var sc = lerp(1.06, 1, eo(k)); g.scale(sc, sc); T2(g, s, 0, 0, 150, { col: CREAM, max: 800, stroke: 10, scol: '#121318' }); g.restore(); }
    NOREC = nr;
  }
  /* hook: the real car, top up, already moving; the roof starts to lift at 0.25 s (8:26.45) */
  function hookCard(g, t, u, k, o) {
    if (k <= 0) return; o = o || {}; var nr = NOREC; NOREC = nr || k < .999;
    var s = srcAbs(u, Math.min(t, u.t1 - 1e-3)), r = track('fold', s), B = HOOKB;
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1); var sc = lerp(.92, 1, eo(k)); g.translate(CX, B.y + B.h / 2); g.scale(sc, sc); g.translate(-CX, -(B.y + B.h / 2));
    frameBox(g, B);
    var map = crop(g, u, t, B, r[0] + 10, r[1] + 110, 820, { br: 1.12 });
    ringE(g, map, r, 1, SUN, 9, 30);
    if (o.credit) { g.save(); g.globalAlpha *= o.credit; CLIP.credit(g, u, 112, B.y + 52, '700 30px "Geist Mono", monospace'); g.restore(); }
    g.restore(); NOREC = nr;
  }
  function hookBeat(g, t) {
    if (t >= T.shownCut) return;
    var out = seg(t, T.shownCut - .12, T.shownCut);
    g.save(); g.globalAlpha *= 1 - out; hookCard(g, t, U.hook, 1, { credit: seg(t, .35, .5) }); g.restore();
  }

  /* shown: our dash plate for Rockstar's video; 8:26 (the roof starts at 8:26.45) slams on the card's first frame, static (no rolling counter) */
  function shownBeat(g, t) {
    if (t < T.shownCut || t >= T.upCut) return;
    var k = eo(seg(t, T.shownCut, T.shownCut + .3)), nr = NOREC; NOREC = nr || k < .999;
    var Y = 520 + 140 * (1 - k) + 8 * Math.sin(TAU * (t - T.shownCut) / 2.2);
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1);
    rr(g, 110, Y + 14, 800, 800, 30); g.fillStyle = 'rgba(0,0,0,.45)'; g.fill();
    rr(g, 100, Y, 820, 800, 30); g.fillStyle = PANEL; g.fill(); g.lineWidth = 6; g.strokeStyle = CREAM; g.stroke();
    rr(g, 124, Y + 24, 772, 752, 20); g.lineWidth = 2; g.strokeStyle = 'rgba(255,241,220,.25)'; g.stroke();
    M2(g, 'ROCKSTAR GAMES', CX, Y + 90, 40, { align: 'center', ls: 6, col: SUN });
    var ek = seg(t, T.elIn, T.elIn + .12);
    if (ek > 0) { var nr2 = NOREC; NOREC = nr2 || ek < .999; g.save(); g.globalAlpha *= clamp(ek * 3, 0, 1); g.translate(CX, Y + 190); var es = lerp(1.25, 1, eo(ek)); g.scale(es, es); T2(g, 'AN EXTENDED LOOK', 0, 0, 96, { col: CREAM, max: 740 }); g.restore(); NOREC = nr2; }
    var sk = seg(t, T.tcW, T.tcW + .14);
    if (sk > 0) { var nr3 = NOREC; NOREC = nr3 || sk < .999; g.save(); g.globalAlpha *= clamp(sk * 3, 0, 1); g.translate(CX, Y + 470); var ss = lerp(1.7, 1, eo(sk)) * kn(t, T.tcW + .2, .1); g.scale(ss, ss); T2(g, '8:26', 0, 0, 240, { col: SUN, st: 'normal' }); g.restore(); NOREC = nr3; }
    var ik = seg(t, T.tcW + .3, T.tcW + .5);
    if (ik > 0) { g.save(); g.globalAlpha *= ik; M2(g, 'AUG 27, 2026 · IN-GAME · PS5', CX, Y + 690, 36, { align: 'center', ls: 1, col: CREAM }); g.restore(); }
    g.restore(); NOREC = nr;
  }

  /* up: Jason gets in, the top is up (8:17), the roof ringed */
  function upBeat(g, t) {
    if (t < T.upCut || t >= T.traceCut) return;
    var u = U.getin, tt = clamp(t, u.t0, u.t1 - 1e-3), s = srcAbs(u, tt), r = track('getin', s), B = GETB;
    var out = seg(t, T.traceCut - .12, T.traceCut), nr = NOREC; NOREC = nr || out > 0;
    g.save(); g.globalAlpha *= 1 - out; var sc = .97 + .03 * seg(t, T.upCut, T.traceCut); g.translate(CX, B.y + B.h / 2); g.scale(sc, sc); g.translate(-CX, -(B.y + B.h / 2));
    frameBox(g, B);
    var map = crop(g, u, tt, B, r[0] - 120, 600, 1400, { br: 1.15 });
    ringE(g, map, r, seg(t, T.upCut + .35, T.upCut + .6), SUN, 8, 24);
    CLIP.credit(g, u, B.x + 22, B.y + 52, '700 30px "Geist Mono", monospace');
    tag(g, '8:18', B.x + B.w - 22, B.y + B.h - 44, { align: 'right', col: SUN });
    g.restore(); NOREC = nr;
  }

  /* moving: OUR TRACE of the 8:26.3 frame, top up, draws itself (static under 1 s); the real pull-out comes in over it on "He" */
  var BIGT = { x: 100, y: 500, w: 820, h: 760 };
  function slotBox(i) { var sw = (STRIP.w - STRIP.gap * 3) / 4; return { x: STRIP.x + i * (sw + STRIP.gap), y: STRIP.y, w: sw, h: STRIP.h }; }
  function tracePanel(g, t, key, box, k, o) {
    o = o || {}; var X = box.x, Y = box.y, w = box.w, h = box.h, big = w > 400;
    rr(g, X + 8, Y + 14, w, h, 18); g.fillStyle = 'rgba(0,0,0,.4)'; g.fill();
    rr(g, X, Y, w, h, big ? 24 : 14); g.fillStyle = PANEL; g.fill(); g.lineWidth = big ? 5 : 4; g.strokeStyle = o.edge || 'rgba(255,241,220,.55)'; g.stroke();
    if (big) {
      tag(g, 'OUR TRACE', X + 24, Y + 52, { col: CREAM });
      tag(g, TC[key], X + w - 24, Y + 52, { align: 'right', col: SUN });
      trace(g, key, X + w / 2, Y + h * .52 + (o.bob || 0), w - 160, h - 300, { lw: 7, k: o.draw == null ? 1 : o.draw });
      if (o.label !== false) { var lk = o.labelK == null ? 1 : o.labelK; if (lk > 0) { g.save(); g.globalAlpha *= clamp(lk * 3, 0, 1); g.translate(X + w / 2, Y + h - 80); var ls2 = lerp(1.5, 1, eo(lk)) * (o.knock != null ? kn(t, o.knock, .1) : 1); g.scale(ls2, ls2); chip(g, LAB[key], 0, 0, 96, SUN, INK, { rot: -.03 }); g.restore(); } }
    } else {
      tag(g, TC[key], X + w / 2, Y + 34, { align: 'center', col: SUN, px: 36, bg: 'rgba(0,0,0,0)', edge: 'rgba(0,0,0,0)' });
      trace(g, key, X + w / 2, Y + h * .5 + 4, w - 26, h - 150, { lw: 3.5 });
      T2(g, LAB[key], X + w / 2, Y + h - 38, 40, { col: o.labCol || CREAM, max: w - 18 });
    }
  }
  function movingBeat(g, t) {
    if (t < T.traceCut || t >= T.foldCut + .12) return;
    var k = eo(seg(t, T.traceCut, T.traceCut + .25)), out = eio(seg(t, T.foldCut - .1, T.foldCut + .12)), nr = NOREC; NOREC = nr || k < .999 || out > 0;
    var B = BIGT;
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1) * (1 - out); g.translate(0, 120 * (1 - k));
    /* a slow push the whole time, then it drops back as the real footage comes in over it */
    var push = 1 + .03 * eio(seg(t, T.traceCut + .5, T.foldCut)) - .12 * out, pcx = B.x + B.w / 2, pcy = B.y + B.h / 2;
    g.translate(pcx, pcy); g.scale(push, push); g.translate(-pcx, -pcy);
    tracePanel(g, t, '506.3', B, 1, { draw: seg(t, T.traceCut + .1, T.traceCut + .55), labelK: seg(t, T.upW - .05, T.upW + .15), knock: T.upW + .15, bob: 7 * Math.sin(TAU * t * 1.6) });
    g.restore(); NOREC = nr;
  }
  /* fold: the real thing, full width. Real speed from "He pulls out" (8:24.0, leaving the carport) to 8:26.8; our trace of
     8:26.7 LIFTS for half a second; then 8:28.3-8:29.9 at 0.5x, labelled, frame-blended. Stickers land on the stressed words. */
  function foldBeat(g, t) {
    if (t < T.foldCut || t >= T.downCut) return;
    var B = BIG, k = eo(seg(t, T.foldCut, T.foldCut + .22)), nr = NOREC;
    g.save(); var sc = lerp(.9, 1, k); g.translate(CX, B.y + B.h / 2); g.scale(sc, sc); g.translate(-CX, -(B.y + B.h / 2)); g.globalAlpha *= clamp(k * 2, 0, 1);
    NOREC = nr || k < .999;
    frameBox(g, B);
    var u = t < T.realEnd ? U.fold : t >= T.slowIn ? U.slow : null;
    if (u) {
      var tt = clamp(t, u.t0, u.t1 - 1e-3), s = srcAbs(u, tt), r = track('fold', s), slow = u === U.slow;
      var bump = slow ? kn(t, T.slowIn, .04) : 1;
      g.save(); g.translate(CX, B.y + B.h / 2); g.scale(bump, bump); g.translate(-CX, -(B.y + B.h / 2));
      var map = crop(g, u, tt, B, r[0] + 10, r[1] + 120, 980, { br: 1.1, smooth: slow });
      g.restore();
      var pulse = 0; [T.movW, T.liftT, T.tipsW, T.foldsW].forEach(function (p) { if (t >= p && t < p + .35) pulse = 1 - seg(t, p, p + .35); });
      ringE(g, map, r, slow ? 1 : seg(t, T.foldCut + .2, T.foldCut + .45), pulse > 0 ? CREAM : SUN, 9 + 6 * pulse, 30 + 16 * pulse);
      CLIP.credit(g, u, 112, B.y + 52, '700 30px "Geist Mono", monospace');
      if (!slow) tag(g, '8:24–8:26.8 · REAL SPEED', 100, B.y + B.h - 50, { col: SUN });
      else {
        tag(g, '8:28.3–8:29.9', 100, B.y + B.h - 50, { col: SUN, px: 34 });
        var sk = seg(t, T.slowIn, T.slowIn + .2);
        if (sk > 0) { var nr2 = NOREC; NOREC = nr2 || sk < .999; g.save(); g.globalAlpha *= clamp(sk * 3, 0, 1); g.translate(700, B.y + B.h - 50); var ss = lerp(1.4, 1, eo(sk)) * kn(t, T.slowIn + .2, .08); g.scale(ss, ss); chip(g, '0.5× SLOW-MO', 0, 0, 62, CORAL, CREAM, { rot: .03 }); g.restore(); NOREC = nr2; }
      }
    } else {
      /* between the real-speed run and the slow motion: our trace of 8:26.7, LIFTS, on the word */
      g.save(); rr(g, B.x, B.y, B.w, B.h, 14); g.fillStyle = '#16181e'; g.fill(); g.restore();
      tracePanel(g, t, '506.7', { x: 100, y: B.y + 40, w: 820, h: B.h - 80 }, 1, { labelK: seg(t, T.liftW - .05, T.liftW + .15), knock: T.liftW + .15, bob: 4 * Math.sin(TAU * t * 1.6) });
    }
    g.restore(); NOREC = nr;
    /* the stress words on the real footage */
    if (t >= T.slowIn) {
      var tb = seg(t, T.tipsW, T.tipsW + .2) * (1 - seg(t, T.downCut - .12, T.downCut));
      sticker(g, 'TIPS BACK', 290, B.y + 140, 74, tb, { rot: -.04, t: t, knock: T.tipsW + .2 });
      sticker(g, 'FOLDING', 270, B.y + 255, 74, seg(t, T.foldsW, T.foldsW + .2) * (1 - seg(t, T.downCut - .12, T.downCut)), { rot: -.04, t: t, knock: T.foldsW + .2 });
    }
  }
  /* down: top down, out into traffic (8:45) */
  function downBeat(g, t) {
    if (t < T.downCut || t >= T.unkCut) return;
    var B = CARD, u = U.down, tt = clamp(t, u.t0, u.t1 - 1e-3), s = srcAbs(u, tt), r = track('downa', s), out = seg(t, T.unkCut - .12, T.unkCut), nr = NOREC;
    var k = eo(seg(t, T.downCut, T.downCut + .2));
    g.save(); g.globalAlpha *= 1 - out; var sc = lerp(1.1, 1, k); g.translate(CX, B.y + B.h / 2); g.scale(sc, sc); g.translate(-CX, -(B.y + B.h / 2));
    frameBox(g, B);
    var map = crop(g, u, tt, B, 990, 700, 1250, { br: 1.08 });
    var ring = ringE(g, map, r, seg(t, T.downCut + .15, T.downCut + .4), SUN, 8, 22);
    CLIP.credit(g, u, 122, B.y + 52, '700 30px "Geist Mono", monospace');
    NOREC = nr || out > 0 || k < .999; tag(g, '8:45', B.x + B.w - 22, B.y + B.h - 44, { align: 'right', col: SUN });
    g.restore();
    if (ring) sticker(g, 'DOWN', 250, B.y + B.h - 70, 80, seg(t, T.dnS, T.dnS + .2) * (1 - out), { lx: ring[0] - ring[2] / 2 + 10, ly: ring[1], rot: -.04 });
    NOREC = nr;
  }
  /* unknown: the four traces flick in one at a time, then NOT SAID; on "how" the street behind comes up bright for 0.6 s */
  function unkBeat(g, t) {
    if (t < T.unkCut || t >= T.endCut) return;
    var nr = NOREC, dy = -380, dim = 1 - .55 * T.howK(t);
    tag(g, 'OUR TRACE · 8:26–8:30', STRIP.x, STRIP.y + dy - 34, { col: CREAM, px: 30 });
    var lit = t < T.tileIn[3] + .3 ? -1 : Math.floor((t - T.tileIn[3] - .3) / .45) % 4;
    for (var i = 0; i < 4; i++) {
      var a = T.tileIn[i], k = seg(t, a, a + .2); if (k <= 0) continue;
      var b = slotBox(i); NOREC = nr || k < .999;
      g.save(); g.translate(0, dy); g.globalAlpha *= clamp(k * 3, 0, 1) * dim; var sc = lerp(1.2, 1, eo(k)) * kn(t, a + .2, .08);
      g.translate(b.x + b.w / 2, b.y + b.h / 2); g.scale(sc, sc); g.translate(-(b.x + b.w / 2), -(b.y + b.h / 2));
      tracePanel(g, t, STEPS[i], b, 1, { edge: i === lit ? SUN : null, labCol: i === lit ? SUN : CREAM }); g.restore();
    }
    NOREC = nr;
    stamp(g, 'NOT SAID', CX, STRIP.y + dy + STRIP.h + 150, 130, t, T.nsS, CORAL, CREAM, -.05);
    var hk = seg(t, T.nsS + .02, T.nsS + .22);
    if (hk > 0) { g.save(); g.globalAlpha *= hk; M2(g, 'HOW IT WORKS', CX, STRIP.y + dy + STRIP.h + 285, 40, { align: 'center', col: CREAM, ls: 3 }); g.restore(); }
  }
  /* end: ROOF UP OR DOWN? two traces, two neutral pills of the same size and colour */
  var EL = { x: 100, y: 500, w: 404, h: 720 }, ER = { x: 516, y: 500, w: 404, h: 720 };
  function endBeat(g, t) {
    if (t < T.endCut - .02 || t >= DUR) return;
    var k = eo(seg(t, T.endCut, T.endCut + .3)), out = seg(t, T.seamIn, T.seamIn + .2), nr = NOREC; NOREC = nr || k < .999 || out > 0;
    g.save(); g.globalAlpha *= (1 - out);
    [[EL, '506.3'], [ER, '525.0']].forEach(function (p, i) {
      var b = p[0], dx = 0, dy0 = 90 * (1 - k), bob = 6 * Math.sin(TAU * (t - T.endCut) / 1.6 + i * Math.PI);
      g.save(); g.globalAlpha *= clamp(k * 2, 0, 1); g.translate(dx, bob + dy0);
      rr(g, b.x + 8, b.y + 14, b.w, b.h, 18); g.fillStyle = 'rgba(0,0,0,.4)'; g.fill();
      rr(g, b.x, b.y, b.w, b.h, 22); g.fillStyle = PANEL; g.fill(); g.lineWidth = 5; g.strokeStyle = 'rgba(255,241,220,.55)'; g.stroke();
      tag(g, TC[p[1]], b.x + b.w / 2, b.y + 50, { align: 'center', col: SUN });
      trace(g, p[1], b.x + b.w / 2, b.y + b.h * .5, b.w - 60, b.h - 280, { lw: 5 });
      g.restore();
    });
    tag(g, 'OUR TRACE', CX, 1262, { align: 'center', col: CREAM, px: 30 });
    var yk = seg(t, T.upPv, T.upPv + .15), wk = seg(t, T.dnPv, T.dnPv + .15), b1 = 1 + .03 * Math.sin(TAU * (t - T.endCut) / 1.2), b2 = 1 + .03 * Math.sin(TAU * (t - T.endCut) / 1.2 + Math.PI);
    if (yk > 0) { g.save(); g.globalAlpha *= clamp(yk * 3, 0, 1); g.translate(EL.x + EL.w / 2, 1360); var s1 = lerp(1.4, 1, eo(yk)) * b1; g.scale(s1, s1); chip(g, 'UP', 0, 0, 96, CREAM, INK, { rot: -.03 }); g.restore(); }
    if (wk > 0) { g.save(); g.globalAlpha *= clamp(wk * 3, 0, 1); g.translate(ER.x + ER.w / 2, 1360); var s2 = lerp(1.4, 1, eo(wk)) * b2; g.scale(s2, s2); chip(g, 'DOWN', 0, 0, 96, CREAM, INK, { rot: .03 }); g.restore(); }
    g.restore(); NOREC = nr;
  }

  function props(g, t) {
    hookBeat(g, t); shownBeat(g, t); upBeat(g, t); movingBeat(g, t); foldBeat(g, t); downBeat(g, t); unkBeat(g, t); endBeat(g, t);
    var seamK = eio(seg(t, T.seamIn, T.seamIn + .2));
    if (t >= T.seamIn) hookCard(g, t, U.seam, seamK, { ringK: seamK, credit: 0 });
    /* the top line: GTA 6 + ROOF DOWN? in the hook; ROOF UP OR DOWN? in the vote; back to ROOF DOWN? at the seam */
    if (POSTERMODE || t < T.shownCut) { var o = POSTERMODE ? 0 : seg(t, T.shownCut - .12, T.shownCut); titleTop(g, t, 'ROOF DOWN?', 1 - o, 1 - o); return; }
    if (t >= T.endCut) {
      var ek = seg(t, T.endCut, T.endCut + .25);
      titleTop(g, t, 'ROOF UP OR DOWN?', ek * (1 - seg(t, T.seamIn, T.seamIn + .08)), 0);
      titleTop(g, t, 'ROOF DOWN?', eio(seg(t, T.seamIn + .06, T.seamIn + .2)), ek);
    }
  }
  /* CAPTIONS: navy tape near the top of the safe box, phrase by phrase (hook and end have their own boards) */
  var BREAK = { moving: ['out,'] }, SPLIT = {};
  var CAPS = (function () {
    var outc = [];
    VO.lines.forEach(function (l) {
      if (l.id === 'hook' || l.id === 'end') return;
      var cur = [], ws = l.words;
      ws.forEach(function (w, i) { cur.push(w); if ((/[.?!]["”]?$/.test(w.w) || (SPLIT[l.id] || []).indexOf(w.w.toLowerCase()) >= 0) && i < ws.length - 1) { cur.id = l.id; outc.push(cur); cur = []; } });
      if (cur.length) { cur.id = l.id; outc.push(cur); }
    });
    outc = outc.map(function (ws) { var o = []; ws.forEach(function (w) { var L = o[o.length - 1]; if (L && /:$/.test(L.w) && /^\d/.test(w.w)) o[o.length - 1] = { w: L.w + w.w, t0: L.t0, t1: w.t1 }; else o.push(w); }); o.id = ws.id; return o; });
    return outc.map(function (ws) { return { id: ws.id, t0: ws[0].t0, t1: ws[ws.length - 1].t1, s: ws[0].t0 - .04, words: ws }; });
  })();
  var STRESS = [], CAPY = 350, CUTS = [];
  function stressed(w) { for (var i = 0; i < STRESS.length; i++) if (Math.abs(STRESS[i] - w.t0) < .02) return true; return false; }
  function tq(t) { return (Math.floor(t * 30) + .5) / 30; }
  function captions(g, t) {
    t = tq(t);
    var c0 = null, ci = -1;
    CAPS.forEach(function (c, i) { if (t >= c.s) { c0 = c; ci = i; } });
    if (!c0) return;
    var nx = CAPS[ci + 1], ns = nx ? nx.s : T.endCut;
    var end = Math.min(c0.t1 + .55, ns, T.endCut - .1);
    var s0 = c0.s; for (var bj = 0; bj < CUTS.length; bj++) if (CUTS[bj] > c0.s - .3 && CUTS[bj] < c0.s + .6) s0 = Math.max(s0, CUTS[bj] + .3);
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

  /* =====================================================================================================
     FRAME
     ===================================================================================================== */
  var POSTERMODE = false, STAGEC = '#14161b';
  function stage(g) { g.fillStyle = STAGEC; g.fillRect(0, 0, W, H); }
  function railClip(g) { g.beginPath(); if (LIVE2.clip) g.rect(-40, 0, W + 80, BY1 + 20); else g.rect(-500, -500, 2080, BY1 + 520); g.clip(); }
  function plateLayer(g, t) {
    var u = CLIP.activePlate(t);
    if (!u) return;
    var k = seg(t, u.t0, u.t0 + .2) * (1 - seg(t, u.t1 - .2, u.t1));
    if (u.t1 >= DUR) k = seg(t, u.t0, u.t0 + .2);
    var dx = -50 * seg(t, u.t0, u.t1);
    g.save(); g.globalAlpha = k; g.translate(dx, 0); var hk = T.howK(t); CLIP.plate(g, t, -30, 0, W + 110, H, { dim: .64 - .29 * hk, blur: 4 * (1 - hk), bright: 1 + .25 * hk }); g.restore();
  }
  function frame(g, t) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    stage(g);
    if (LIVE2.bg) { g.drawImage(BG, 0, 0); road(g, t); plateLayer(g, t); }
    g.save(); railClip(g);
    props(g, t); g.restore();
    if (!POSTERMODE && LIVE.text) { captions(g, t); }
    if (LIVE2.bg) roofWipe(g, t);
    if (LIVE.grain && NOISE && LIVE2.bg) { g.globalAlpha = .05; g.globalCompositeOperation = 'overlay'; var o = Math.floor(t * 24) * 37 % 256; g.fillStyle = g.createPattern(NOISE, 'repeat'); g.translate(-o, -o); g.fillRect(o, o, W, H); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  }
  function TEXTS(t) {
    var o = [];
    function Tx(id, text, a, b) { if (t >= a && t < b) o.push({ id: id, text: text, x0: 0, y0: 0, x1: 0, y1: 0 }); }
    Tx('gta', 'GTA 6', 0, T.shownCut); Tx('gta', 'GTA 6', T.seamIn + .1, DUR + 1);
    Tx('q', 'ROOF DOWN?', 0, T.shownCut); Tx('q', 'ROOF DOWN?', T.seamIn + .1, DUR + 1);
    Tx('rs', 'ROCKSTAR GAMES', T.shownCut + .15, T.upCut - .1); Tx('el', 'AN EXTENDED LOOK', T.elIn + .1, T.upCut - .1);
    Tx('tc', '8:26', T.tcW + .05, T.upCut - .05);
    Tx('trace', 'OUR TRACE', T.traceCut + .2, T.foldCut); Tx('trace', 'OUR TRACE', T.realEnd + .1, T.slowIn); Tx('trace', 'OUR TRACE', T.unkCut + .1, T.endCut);
    Tx('up', 'UP', T.upW + .1, T.foldCut); Tx('up', 'UP', T.tileIn[0] + .15, T.endCut); Tx('up', 'UP', T.upPv + .1, T.seamIn);
    Tx('lifts', 'LIFTS', T.tileIn[1] + .15, T.endCut); Tx('tips', 'TIPS BACK', T.tileIn[2] + .15, T.endCut); Tx('fold', 'FOLDING', T.tileIn[3] + .15, T.endCut);
 Tx('speed', 'REAL SPEED', T.foldCut + .2, T.realEnd);
    Tx('lifts', 'LIFTS', T.liftW + .1, T.slowIn);
    Tx('slow', '0.5× SLOW-MO', T.slowIn + .1, T.downCut); Tx('tips', 'TIPS BACK', T.tipsW + .1, T.downCut - .12); Tx('fold', 'FOLDING', T.foldsW + .1, T.downCut - .12);
    Tx('down', 'DOWN', T.dnS + .1, T.unkCut - .12); Tx('down', 'DOWN', T.dnPv + .1, T.seamIn);
    Tx('ns', 'NOT SAID', T.nsS + .15, T.endCut); Tx('how', 'HOW IT WORKS', T.nsS + .07, T.endCut);
    Tx('vote', 'ROOF UP OR DOWN?', T.endCut + .08, T.seamIn + .05);
    return o;
  }

  /* ---------- times, clips and sound events, all from the voice ---------- */
  function initTimes() {
    /* the fold clip is cut 504.0-509.95; the roof starts to lift at 506.45 (8:26.45), read on 5 fps frames */
    var LIFT = 506.45;
    T.shownCut = 2.35;
    T.elIn = T.shownCut + .02; T.tcW = T.shownCut + .03;
    T.upCut = 5.6;
    T.traceCut = 6.4; T.upW = at('up', 'up');
    T.foldCut = start('moving'); T.movW = at('moving', 'moving');
    T.realEnd = T.foldCut + 2.8;                       /* 504.0 -> 506.8: the roof starts at 506.45, on screen at foldCut + 2.45 */
    T.liftT = T.foldCut + (LIFT - 504.0);
    T.liftW = at('fold', 'lifts');
    T.slowIn = 11.6; T.tipsW = at('fold', 'tips'); T.foldsW = at('fold', 'folds');
    T.downCut = T.slowIn + 3.2;                        /* 508.3 -> 509.9 at 0.5x */
    T.dnW = at('down', 'down'); T.dnS = T.downCut + .2;
    T.unkCut = 16.0;
    T.tileIn = [T.unkCut, T.unkCut + .25, T.unkCut + .5, T.unkCut + .75];
    T.nsS = start('unknown') - .12; T.howW = at('unknown', 'how');
    T.howK = function (t) { return eio(seg(t, T.howW - .1, T.howW + .1)) * (1 - eio(seg(t, T.howW + .5, T.howW + .75))); };
    T.endCut = 18.85;
    T.seamIn = DUR - .25;
    CLIP.reset();
    var M = CLIP.manifest().clips;
    function fromAbs(name, abs) { return abs - M[name].in; }
    U.hook = CLIP.use('fold', 0, T.shownCut, { from: fromAbs('fold', 506.2), speed: 1, zoom: [1, 1], note: 'hook: An Extended Look 8:26.2-8:28.55 at real speed, 980 px wide: the red convertible pulls out with its top up and the roof lifts while it moves (from 8:26.45, on screen at 0.25 s); a yellow ring on the roof, under ROOF DOWN? and the GTA 6 chip; credit in at 0.35 s so frame 0 holds 3 words' });
    U.getin = CLIP.use('getin', T.upCut, T.traceCut, { from: fromAbs('getin', 497.75), speed: 1, zoom: [1, 1], note: 'up: An Extended Look 8:17.75-8:18.55: Jason gets into the red convertible, soft top up; roof ringed, tagged 8:18' });
    U.fold = CLIP.use('fold', T.foldCut, T.realEnd, { from: fromAbs('fold', 504.0), speed: 1, zoom: [1, 1], note: 'pull-out: An Extended Look 8:24.0-8:26.8 at real speed, full width, from "He pulls out": the car leaves the carport top up, and the roof starts to lift at 8:26.45 while it moves; ring on the roof (pulses on "moving" and at the lift), tagged 8:24-8:26.8 REAL SPEED' });
    U.slow = CLIP.use('fold', T.slowIn, T.downCut, { from: fromAbs('fold', 508.3), speed: .5, zoom: [1, 1], note: 'fold: An Extended Look 8:28.3-8:29.9 at 0.5x (labelled 0.5x SLOW-MO, frames blended), full width, on "tips back, and folds away": the roof tips back and folds into the back while the car turns into the street; ring on the roof, TIPS BACK / FOLDING stickers, tagged 8:28.3-8:29.9' });
    U.down = CLIP.use('downa', T.downCut, T.unkCut, { from: 0, speed: 1, zoom: [1, 1], note: 'down: An Extended Look 8:45.0-8:46.0: top down, out into traffic; ring on the open cabin, DOWN sticker, tagged 8:45' });
    U.seam = CLIP.use('fold', T.seamIn, DUR + .02, { from: fromAbs('fold', 506.2), freeze: 0, zoom: [1, 1], note: 'loop seam: the frame-0 shot (8:26.2, top up) returns under ROOF DOWN?' });
    function plate(name, t0, t1, from) { return CLIP.use(name, t0, t1, { plate: true, from: from, speed: 1, zoom: [1.08, 1.0], focus: [.5, .5], note: 'background plate' }); }
    plate('pa', T.upCut - 3.1, T.upCut - 1.8, 0);
    plate('pb', T.upCut - 1.8, T.upCut, 0);
    plate('downb', T.unkCut, T.endCut, 0);
    plate('downb', T.endCut, T.endCut + 1.25, (T.endCut - T.unkCut) + .1);
    /* two roof wipes only; every other turn is a cut or a push */
    WIPES = [{ t: T.upCut }, { t: T.endCut }];
    G('h0', .02, 'tick', .1, 1, .02);
    U_('tc', T.tcW, 'slam', .45);
    WIPES.forEach(function (c, i) { G('w' + i, c.t - .22, 'swish', .2, 1, .02); });
    G('tr', T.traceCut, 'tick', .15, 1, .03);
    U_('pen', T.traceCut + .12, 'pen', .35);
    U_('up', T.upW, 'stamp', .45);
    G('shrink', T.foldCut - .3, 'swish', .2, .7, .03);
    G('fc', T.foldCut, 'tick', .15, 1, .03);
    G('lift', T.liftT, 'tick', .3, 1, .03);
    U_('s1', T.liftW, 'tick', .45);
    G('slow', T.slowIn, 'tick', .2, 1, .03);
    U_('s3', T.foldsW, 'tick', .5);
    G('fab', T.slowIn + 1.9, 'swish', .3, .6, .03);
    G('dc', T.downCut, 'thud', .15, .45, .03);
    U_('uc', T.unkCut, 'thud', .45);
    [1, 2, 3].forEach(function (i) { U_('t' + i, T.tileIn[i], 'tick', .4); });
    T.nsS = G('ns', T.nsS, 'stamp', .15, 1, .02);
    T.upPv = at('end', 'up'); T.dnPv = at('end', 'down'); T.upP = U_('upP', T.upPv, 'tick', .45);
    T.dnP = U_('dnP', T.dnPv, 'tick', .45);
    G('seam', T.seamIn, 'thud', .15, .7, .02);
    CUTS = [T.shownCut, T.upCut, T.unkCut];
    STRESS = [at('shown', '8:'), at('up', 'top'), at('moving', 'moving'), at('fold', 'lifts'), at('fold', 'tips'), at('fold', 'folds'), at('down', 'top'), at('unknown', 'hasn')];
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
    /* the roof wipe: a canvas flap, a soft fabric whoosh (no snap at the end: it read as a word against the next line) */
    function swish(t, g) { nband(t, t + .26, 700, 2600, .03 * g, .13 * g, 1.0); nband(t, t + .26, 220, 500, .06 * g, .01 * g, .8); }
    /* a marker on paper for the trace drawing itself */
    function pen(t, g) { for (var k = 0; k < 9; k++) nband(t + k * .05, t + k * .05 + .04, 2400 + 300 * Math.sin(k), 3200, .05 * g, .02 * g, 2.5); }
    function stampS(t, g) { thud(t, g * 1.1); nband(t, t + .05, 2500, 1500, .3 * g, .02 * g, 1.1); tick(t, g, 2000); }
    function slam(t, g) { thud(t, g); tick(t, g, 1800); nband(t, t + .04, 3000, 2000, .2 * g, .02 * g, 1); }
    var LEVEL = { swish: 3, thud: 3, tick: 2, stamp: 3, slam: 3, pen: 2 };
    /* trims (dB), measured on the final mix against the neighbouring words (50 ms RMS peak); target every hit 6-14 dB under the words */
    var TRIM = window.SFX_TRIM || { h0: 20, w0: 0, tr: 14, pen: 20, up: -4, fc: 14, lift: 14, s1: 14, slow: 6, s3: 18, fab: 4, dc: 3, uc: 0, t1: 16, t2: 16, t3: 16, tc: 2, ns: -4, w1: 6, upP: 14, dnP: 14, seam: -2 };
    var TYPE_DB = { swish: -8, thud: -12, tick: -10, stamp: -6, slam: -8, pen: -10 };
    EV.forEach(function (e) {
      var g = (e.g == null ? 1 : e.g) * (LEVEL[e.type] || 1) * Math.pow(10, ((TRIM[e.id] || 0) + (TYPE_DB[e.type] || 0)) / 20);
      ({ swish: swish, thud: thud, tick: tick, stamp: stampS, slam: slam, pen: pen })[e.type](e.t, g);
    });
    /* no music: Isac adds a platform sound; the film ships voice + sound effects. No motor or servo sound anywhere: we don't know how the roof works */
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
    return Promise.all([CLIP.load('clips.json')].concat(fonts.map(function (f) { return document.fonts.load(f, 'Aa0?“…→+&\'×·–'); }))).then(function () { return document.fonts.ready; }).then(function () {
      BG = buildBG(); EV.length = 0; initTimes();
      window.FILM.POSTER = 1.0 + 1 / 120;
      window.FILM.SHOTS = [
        { id: 'hook', name: 'GTA 6: roof down?', t0: 0, t1: start('shown') },
        { id: 'shown', name: 'Extended Look, 8:26', t0: start('shown'), t1: start('up') },
        { id: 'up', name: 'Top up', t0: start('up'), t1: start('moving') },
        { id: 'moving', name: 'Pulls out', t0: start('moving'), t1: start('fold') },
        { id: 'fold', name: 'The fold', t0: start('fold'), t1: start('down') },
        { id: 'down', name: 'Top down', t0: start('down'), t1: start('unknown') },
        { id: 'unknown', name: 'Not said', t0: start('unknown'), t1: start('end') },
        { id: 'end', name: 'Roof up or down?', t0: start('end'), t1: DUR }];
      window.READY = true;
    });
  }
  window.FILM = { bare: function () { ctx.setTransform(1, 0, 0, 1, 0, 0); stage(ctx); }, W: W, H: H, DUR: DUR, POSTER: 0, SLUG: 'gta-roof', SHOTS: [], init: init, render: render, frame: frame, LIVE: LIVE, LIVE2: LIVE2, T: T, GT: GT };
  window.BOUNDS_RUN = function (step) {
    BOUNDS = []; var o = {};
    for (var t = 0; t <= DUR + 1e-6; t += step || 1 / 15) { CURT = t; POSTERMODE = false; frame(ctx, t); }
    BOUNDS.forEach(function (b) { var r = o[b.text] || (o[b.text] = { text: b.text, from: b.t, to: b.t, x0: b.x0, x1: b.x1, y1: b.y1, n: 0 }); r.to = b.t; r.n++; r.x0 = Math.min(r.x0, b.x0); r.x1 = Math.max(r.x1, b.x1); r.y1 = Math.max(r.y1, b.y1); });
    BOUNDS = null; return Object.keys(o).map(function (k) { return o[k]; });
  };
  window.DUR = DUR; window.EV = EV; window.TEXTS = TEXTS; window.SCORE = SCORE; window.READY = false;
  window.render = function (t, s, sh, fps) { render(t, s, sh, fps); };
})();
