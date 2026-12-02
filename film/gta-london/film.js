/* "GTA left America once": Delta, GTA history, slug gta-london. Sources in BRIEF.md.
   GTA went outside America once: London 1969 (a mission pack for the first GTA, PC + PS1, 1999) and the free PC add-on
   London 1961 (1999). The first GTA was made in Scotland (DMA Design, Dundee); Rockstar co-founder Dan Houser grew up in
   London and said "it just felt like the game was so much about America, possibly from an outsider's perspective."
   Our own paper map, bus and props; official Rockstar video only as dimmed background plates (SAFE-EDIT rule 11).
   Native move: THE BUS CROSSING. A coral double-decker drives off the US map, across the Atlantic to London, back again,
   and turns to face London for the vote; the last frame is frame 0. Pure function of t.
   Contract: window.FILM, DUR, render(t), READY, EV, TEXTS(t), SCORE(ctx). Engine from gta-knock. */
(function () {
  'use strict';
  var W = 1080, H = 1920, VO = window.VO, DUR = VO.dur, CX = 540;
  var INK = '#11141b', CREAM = '#f3ead6', PAPER = '#efe3c6', SEA = '#c9dcd6', SEA2 = '#a9c6c0', LAND = '#f8f0dc', LINE = '#2b2f38';
  var CORAL = '#ff5b45', BUS = '#e2372a', BUSD = '#a8231b', GOLD = '#f1b23e', TEAL = '#1f9e92', NAVY = '#1d2633', SAND = '#d9b678', SAND2 = '#b8935a';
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
  function voiced(t) { for (var i = 0; i < VOICED.length; i++) if (t >= VOICED[i].t0 && t < VOICED[i].t1) return true; return false; }
  function free(m) {
    var B = [], M = [], F = [], p = 0;
    EDGES.forEach(function (e) { B.push([e - m, e + m]); });
    VOICED.forEach(function (v) { B.push([v.t0 - .03, v.t1 + .03]); });
    B.sort(function (x, y) { return x[0] - y[0]; });
    B.forEach(function (b) { var L = M[M.length - 1]; if (L && b[0] <= L[1]) L[1] = Math.max(L[1], b[1]); else M.push(b.slice()); });
    M.forEach(function (b) { if (b[0] > p) F.push([p, b[0]]); p = Math.max(p, b[1]); });
    F.push([p, DUR + 9]); return F;
  }
  var BODY = { whip: .35, thud: .2, tick: .05, pop: .1, rip: .3, flap: .16, fold: .25, horn: .3, rev: .7 };
  function nearGap(t, type, m) {
    var bd = BODY[type] || .12, best = null;
    free(m || .1).forEach(function (f) { var lo = f[0], hi = Math.min(f[1], DUR - .05) - bd; if (hi < lo) return; var c = clamp(t, lo, hi); if (best === null || Math.abs(c - t) < Math.abs(best - t)) best = c; });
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
  function tw(s, px, st, wt) { var m = mk(4, 4).getContext('2d'); cond(m, st || 'condensed'); font(m, px, wt || 900); ls(m, 1); var w = m.measureText(s).width; unst(m); return w; }
  function chip(g, s, x, y, px, bg, fg, o) {
    o = o || {}; var w = tw(s, px) + px * .9, h = px * 1.32;
    g.save(); if (o.rot) { g.translate(x, y); g.rotate(o.rot); g.translate(-x, -y); }
    rr(g, x - w / 2 + 4, y - h / 2 + 8, w, h, h * .2); g.fillStyle = 'rgba(0,0,0,.4)'; g.fill();
    rr(g, x - w / 2, y - h / 2, w, h, h * .2); g.fillStyle = bg; g.fill();
    if (o.edge !== false) { g.lineWidth = Math.max(3, px * .07); g.strokeStyle = o.edge || 'rgba(0,0,0,.35)'; g.stroke(); }
    T2(g, s, x, y, px, { col: fg }); g.restore(); return w;
  }
  function disc(g, x, y, r, c) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = c; g.fill(); }
  function sticker(g, s, x, y, px, k, o) {
    if (k <= 0) return; o = o || {}; var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= clamp(k * 3, 0, 1);
    g.translate(x, y); var s2 = lerp(1.35, 1, eo(k)) * (o.knock != null ? kn(o.t, o.knock, .1) : 1); g.scale(s2, s2);
    chip(g, s, 0, 0, px, o.bg || CREAM, o.fg || INK, { rot: o.rot == null ? -.03 : o.rot }); g.restore(); NOREC = nr;
  }
  function stamp(g, s, x, y, px, t, a, bg, fg, rot) {
    var k = seg(t, a, a + .18); if (k <= 0) return; var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.translate(x, y); var sc = lerp(1.7, 1, eo(k)) * kn(t, a + .18, .12); g.scale(sc, sc); g.globalAlpha *= clamp(k * 3, 0, 1); chip(g, s, 0, 0, px, bg, fg, { rot: rot == null ? -.05 : rot }); g.restore(); NOREC = nr;
  }

  /* =====================================================================================================
     THE SET: one long paper road map on an ink table (USA | Atlantic | Britain), drawn by us from rough coastlines.
     World units: the US spans wx 20-1018, Britain wx 1900-2330, paper wy 830-1390. A camera pans, zooms and folds it.
     ===================================================================================================== */
  var US = [[-124.7, 48.4], [-124.0, 46.3], [-124.4, 42.8], [-124.2, 40.4], [-122.4, 37.8], [-120.6, 34.6], [-118.4, 34.0], [-117.1, 32.5], [-114.7, 32.7], [-111, 31.3], [-108.2, 31.3], [-106.5, 31.8], [-104.5, 29.6], [-103, 29], [-101.4, 29.8], [-99.5, 27.5], [-97.4, 26], [-97.3, 27.8], [-95, 29.3], [-93.8, 29.7], [-90, 29.1], [-89.3, 30.3], [-87.5, 30.3], [-85.0, 29.6], [-83.6, 29.9], [-82.7, 28.0], [-81.7, 25.9], [-80.4, 25.2], [-80.0, 26.8], [-80.6, 28.5], [-81.4, 30.7], [-80.8, 32.1], [-79.0, 33.5], [-77.9, 33.9], [-75.5, 35.3], [-76.0, 36.9], [-75.0, 38.8], [-74.0, 40.5], [-72.0, 41.1], [-70.0, 41.8], [-70.7, 42.7], [-70.2, 43.7], [-67.0, 44.8], [-67.8, 47.1], [-69.2, 47.4], [-71.5, 45.0], [-75.0, 45.0], [-79.0, 43.4], [-83.0, 42.0], [-82.4, 43.0], [-84.5, 46.5], [-88.0, 48.0], [-95.2, 49.0], [-123.0, 49.0]];
  var GB = [[-5.7, 50.05], [-4.2, 50.35], [-3.0, 50.7], [-1.3, 50.75], [0.3, 50.8], [1.4, 51.15], [0.9, 51.5], [1.75, 52.6], [1.3, 52.95], [0.3, 52.85], [0.1, 53.5], [-0.1, 54.1], [-1.2, 54.6], [-1.6, 55.6], [-2.1, 55.9], [-2.6, 56.05], [-2.8, 56.3], [-2.5, 56.6], [-2.0, 57.15], [-1.8, 57.6], [-3.0, 57.7], [-4.0, 57.6], [-3.1, 58.6], [-5.0, 58.62], [-5.8, 57.9], [-5.6, 57.0], [-6.0, 56.6], [-5.5, 55.8], [-5.7, 55.3], [-4.9, 54.7], [-3.4, 54.9], [-3.5, 54.4], [-3.0, 53.9], [-3.0, 53.35], [-4.6, 53.3], [-4.2, 52.9], [-4.1, 52.3], [-5.2, 51.8], [-4.0, 51.6], [-3.0, 51.5], [-3.6, 51.2], [-4.2, 51.2], [-5.0, 50.6]];
  var IE = [[-10.0, 51.5], [-8.3, 51.7], [-6.2, 52.2], [-6.0, 53.9], [-5.5, 54.6], [-6.2, 55.2], [-7.3, 55.3], [-8.5, 55.0], [-8.6, 54.3], [-10.0, 54.2], [-9.8, 53.2], [-10.3, 52.2]];
  function usP(p) { return [(p[0] + 124.7) * .79 * 21.9 + 20, (49.4 - p[1]) * 21.9 + 845]; }
  function gbP(p) { return [(p[0] + 6) * .59 * 60 + 2050, (58.7 - p[1]) * 60 + 850]; }
  var DUNDEE = gbP([-2.97, 56.46]), LONDON = gbP([-0.12, 51.5]);
  var MAP = { x0: -500, x1: 2950, y0: 830, y1: 1390, s: 2 }, MAPC = null, BG = null, NOISE = null;
  function poly(g, pts, f) { g.beginPath(); pts.forEach(function (p, i) { var q = f(p); if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); }); g.closePath(); }
  function buildMap() {
    var c = mk((MAP.x1 - MAP.x0) * MAP.s, (MAP.y1 - MAP.y0) * MAP.s), g = c.getContext('2d'), r = mulberry(1969);
    g.scale(MAP.s, MAP.s); g.translate(-MAP.x0, -MAP.y0);
    g.fillStyle = SEA; g.fillRect(MAP.x0, MAP.y0, MAP.x1 - MAP.x0, MAP.y1 - MAP.y0);
    /* graticule */
    g.strokeStyle = 'rgba(43,47,56,.10)'; g.lineWidth = 2;
    for (var x = MAP.x0 + 40; x < MAP.x1; x += 150) { g.beginPath(); g.moveTo(x, MAP.y0); g.lineTo(x, MAP.y1); g.stroke(); }
    for (var y = MAP.y0 + 60; y < MAP.y1; y += 120) { g.beginPath(); g.moveTo(MAP.x0, y); g.lineTo(MAP.x1, y); g.stroke(); }
    /* waves in the open sea */
    g.strokeStyle = SEA2; g.lineWidth = 3; g.lineCap = 'round';
    for (var k = 0; k < 220; k++) {
      var wx = MAP.x0 + r() * (MAP.x1 - MAP.x0), wy = MAP.y0 + 20 + r() * (MAP.y1 - MAP.y0 - 40);
      if (wx > -40 && wx < 1060 && wy < 1340) continue; if (wx > 1860 && wx < 2360) continue;
      g.beginPath(); g.arc(wx, wy, 9, Math.PI * 1.1, Math.PI * 1.9); g.arc(wx + 17, wy, 9, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
    }
    /* land: offset shadow, fill, coast hatch, outline */
    [[US, usP], [GB, gbP], [IE, gbP]].forEach(function (L) {
      g.save(); g.translate(6, 8); poly(g, L[0], L[1]); g.fillStyle = 'rgba(43,47,56,.18)'; g.fill(); g.restore();
      poly(g, L[0], L[1]); g.fillStyle = LAND; g.fill();
      g.save(); poly(g, L[0], L[1]); g.lineWidth = 14; g.strokeStyle = 'rgba(31,158,146,.18)'; g.stroke(); g.restore();
      poly(g, L[0], L[1]); g.lineWidth = 4; g.lineJoin = 'round'; g.strokeStyle = LINE; g.stroke();
    });
    /* a few state-ish lines inside the US, hand-ruled */
    g.save(); poly(g, US, usP); g.clip(); g.strokeStyle = 'rgba(43,47,56,.16)'; g.lineWidth = 2.5; g.setLineDash([10, 8]);
    [[280, 830, 260, 1400], [470, 830, 480, 1400], [700, 830, 690, 1400], [0, 1080, 1100, 1060], [0, 1230, 1100, 1250]].forEach(function (l) { g.beginPath(); g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3]); g.stroke(); });
    g.restore();
    /* map lettering (art, large) */
    g.save(); g.fillStyle = 'rgba(43,47,56,.22)'; cond(g, 'condensed'); font(g, 150, 900); ls(g, 30); g.textAlign = 'center'; g.textBaseline = 'middle';
    font(g, 44, 900); ls(g, 4); g.fillStyle = 'rgba(43,47,56,.55)'; g.textAlign = 'left'; g.fillText('LONDON', LONDON[0] + 22, LONDON[1] + 44); unst(g); ls(g, 0); g.restore();
    /* paper fibres and fold creases */
    for (var n = 0; n < 26000; n++) { g.fillStyle = r() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(60,40,10,.045)'; g.fillRect(MAP.x0 + r() * (MAP.x1 - MAP.x0), MAP.y0 + r() * (MAP.y1 - MAP.y0), 1 + r() * 2, 1 + r() * 2); }
    for (var fx = MAP.x0 + 345; fx < MAP.x1; fx += 345) { var gr = g.createLinearGradient(fx - 26, 0, fx + 26, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.5, 'rgba(40,30,10,.13)'); gr.addColorStop(.52, 'rgba(255,255,255,.22)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(fx - 26, MAP.y0, 52, MAP.y1 - MAP.y0); }
    return c;
  }
  /* r4: the open sea past the band, so the map bleeds to the whole frame (one tile, graticule in phase with the band) */
  var SEAT = null;
  function buildSea() {
    var tw0 = 300, th0 = 240, c = mk(tw0 * MAP.s, th0 * MAP.s), g = c.getContext('2d'), r = mulberry(1961);
    g.scale(MAP.s, MAP.s); g.fillStyle = SEA; g.fillRect(0, 0, tw0, th0);
    g.strokeStyle = 'rgba(43,47,56,.10)'; g.lineWidth = 2;
    [140, 290].forEach(function (x) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, th0); g.stroke(); });
    [50, 170].forEach(function (y) { g.beginPath(); g.moveTo(0, y); g.lineTo(tw0, y); g.stroke(); });
    g.strokeStyle = SEA2; g.lineWidth = 3; g.lineCap = 'round';
    for (var k = 0; k < 5; k++) { var wx = 20 + r() * 240, wy = 20 + r() * 200; g.beginPath(); g.arc(wx, wy, 9, Math.PI * 1.1, Math.PI * 1.9); g.arc(wx + 17, wy, 9, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
    for (var n = 0; n < 1300; n++) { g.fillStyle = r() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(60,40,10,.045)'; g.fillRect(r() * tw0, r() * th0, 1 + r() * 2, 1 + r() * 2); }
    return c;
  }
  function outerSea(g, C) {
    var wx0 = C.cx - 560 / C.z, wx1 = C.cx + 560 / C.z, wy0 = C.cy - (C.sy + 40) / C.z, wy1 = C.cy + (H - C.sy + 40) / C.z;
    var pat = g.createPattern(SEAT, 'repeat'); pat.setTransform(new DOMMatrix([1 / MAP.s, 0, 0, 1 / MAP.s, 0, 0]));
    g.fillStyle = pat;
    if (wy0 < MAP.y0) g.fillRect(wx0, wy0, wx1 - wx0, MAP.y0 - wy0 + 1);
    if (wy1 > MAP.y1) g.fillRect(wx0, MAP.y1 - 1, wx1 - wx0, wy1 - MAP.y1 + 1);
    for (var fx = MAP.x0 + 345; fx < MAP.x1; fx += 345) {
      if (fx < wx0 - 30 || fx > wx1 + 30) continue;
      var gr = g.createLinearGradient(fx - 26, 0, fx + 26, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.5, 'rgba(40,30,10,.13)'); gr.addColorStop(.52, 'rgba(255,255,255,.22)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr;
      if (wy0 < MAP.y0) g.fillRect(fx - 26, wy0, 52, MAP.y0 - wy0); if (wy1 > MAP.y1) g.fillRect(fx - 26, MAP.y1, 52, wy1 - MAP.y1);
    }
  }
  function buildBG() {
    var c = mk(W, H), g = c.getContext('2d'), r = mulberry(61);
    var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#1a1f29'); gr.addColorStop(1, '#0d1016'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    for (var k = 0; k < 9000; k++) { g.fillStyle = r() < .5 ? 'rgba(255,255,255,.02)' : 'rgba(0,0,0,.08)'; g.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2); }
    /* wood-grain lines of the table */
    g.strokeStyle = 'rgba(255,255,255,.025)'; g.lineWidth = 2;
    for (var y = 20; y < H; y += 34) { g.beginPath(); g.moveTo(0, y); for (var x = 0; x <= W; x += 60) g.lineTo(x, y + 6 * Math.sin(x / 170 + y)); g.stroke(); }
    var vg = g.createRadialGradient(540, 960, 300, 540, 960, 1300); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    return c;
  }

  /* ---------- camera over the map: centre (cx, cy) in world units, zoom z, screen anchor y sy; fold f (1 open) ---------- */
  var CAMK = [], FOLDK = [];
  function camAt(t) {
    var a = CAMK[0], b = null;
    for (var i = 0; i < CAMK.length; i++) { if (CAMK[i][0] <= t) a = CAMK[i]; else { b = CAMK[i]; break; } }
    if (!b || a[0] === b[0]) return { cx: a[1], cy: a[2], z: a[3], sy: a[4] };
    var k = a[5] === 'cut' ? 0 : eio(seg(t, a[0], b[0]));
    return { cx: lerp(a[1], b[1], k), cy: lerp(a[2], b[2], k), z: lerp(a[3], b[3], k), sy: lerp(a[4], b[4], k) };
  }
  function foldAt(t) { var f = 1; FOLDK.forEach(function (k) { if (t >= k.t) f = k.open ? eio(seg(t, k.t, k.t + k.d)) : 1 - eio(seg(t, k.t, k.t + k.d)); }); return f; }
  function w2s(C, wx, wy) { return [(wx - C.cx) * C.z + 540, (wy - C.cy) * C.z + C.sy]; }

  /* ---------- props drawn in world units ---------- */
  /* our double-decker, side view; (x, y) = ground under the middle; dir 1 faces right; sx squashes for the turn */
  function bus(g, x, y, s, dir, sx, spin, t) {
    g.save(); g.translate(x, y); g.scale(s, s);
    g.beginPath(); g.ellipse(0, 4, 175, 16, 0, 0, TAU); g.fillStyle = 'rgba(20,20,30,.28)'; g.fill();
    var bob = 1.6 * Math.sin(t * 19);
    g.save(); g.scale(dir * sx, 1);
    g.translate(0, bob);
    var L = 330, Hh = 214, x0 = -L / 2, top = -Hh - 26;
    /* body */
    g.beginPath(); g.moveTo(x0 + 10, -26); g.lineTo(x0 + 10, top + 34); g.quadraticCurveTo(x0 + 10, top, x0 + 46, top); g.lineTo(L / 2 - 40, top); g.quadraticCurveTo(L / 2, top, L / 2, top + 40); g.lineTo(L / 2, -26); g.closePath();
    g.fillStyle = BUS; g.fill(); g.lineWidth = 5; g.strokeStyle = BUSD; g.stroke();
    /* skirt + deck band */
    g.fillStyle = BUSD; g.fillRect(x0 + 10, -40, L - 10, 14);
    g.fillStyle = CREAM; g.fillRect(x0 + 10, top + 104, L - 10, 14);
    /* windows: upper deck 5, lower deck 4 + driver */
    g.fillStyle = NAVY;
    for (var i = 0; i < 5; i++) { rr(g, x0 + 26 + i * 58, top + 26, 48, 62, 9); g.fill(); }
    for (var j = 0; j < 4; j++) { rr(g, x0 + 62 + j * 52, top + 132, 42, 56, 7); g.fill(); }
    rr(g, L / 2 - 46, top + 132, 36, 56, 8); g.fill();
    /* rear platform */
    g.fillStyle = '#7a1912'; g.fillRect(x0 + 12, top + 126, 36, 114);
    g.fillStyle = CREAM; g.fillRect(x0 + 28, top + 126, 4, 114);
    /* glints */
    g.fillStyle = 'rgba(255,255,255,.28)';
    for (var q = 0; q < 5; q++) { g.beginPath(); g.moveTo(x0 + 32 + q * 58, top + 82); g.lineTo(x0 + 50 + q * 58, top + 30); g.lineTo(x0 + 58 + q * 58, top + 30); g.lineTo(x0 + 40 + q * 58, top + 82); g.fill(); }
    /* destination blind */
    rr(g, L / 2 - 112, top + 4, 92, 18, 4); g.fillStyle = '#111'; g.fill();
    g.fillStyle = GOLD; g.fillRect(L / 2 - 106, top + 9, 80, 8);
    /* headlamp */
    disc(g, L / 2 - 6, -54, 9, '#ffe9a8');
    /* wheels */
    [-98, 104].forEach(function (wx) {
      disc(g, wx, -26, 34, '#15171c'); disc(g, wx, -26, 17, '#8e96a3');
      g.save(); g.translate(wx, -26); g.rotate(spin * dir); g.strokeStyle = '#2b2f38'; g.lineWidth = 5;
      for (var s2 = 0; s2 < 3; s2++) { g.rotate(TAU / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 16); g.stroke(); }
      g.restore();
    });
    g.restore(); g.restore();
  }
  /* pop-up London skyline (paper cut-outs folding up from the map): the clock tower with Parliament to its left, 0.7x */
  function skyline(g, x, y, k, t) {
    if (k <= 0) return; g.save(); g.translate(x, y); g.scale(.7, .7 * eo(k)); g.transform(1, 0, -.12 * (1 - k), 1, 0, 0);
    function piece(fn) { g.save(); g.translate(5, 6); g.globalAlpha *= .3; fn('#000'); g.restore(); fn(null); }
    /* Parliament, a long gothic block with pinnacles */
    piece(function (c) { g.fillStyle = c || SAND2; g.fillRect(-250, -96, 214, 96); for (var i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-240 + i * 36, -96); g.lineTo(-230 + i * 36, -124); g.lineTo(-220 + i * 36, -96); g.fill(); } if (!c) { g.strokeStyle = LINE; g.lineWidth = 3; g.strokeRect(-250, -96, 214, 96); g.fillStyle = 'rgba(43,47,56,.35)'; for (var w2 = 0; w2 < 9; w2++) g.fillRect(-238 + w2 * 22, -70, 8, 30); } });
    /* the clock tower */
    piece(function (c) {
      g.fillStyle = c || SAND; g.fillRect(-26, -250, 52, 250); g.fillRect(-34, -300, 68, 64);
      g.beginPath(); g.moveTo(-34, -300); g.lineTo(0, -372); g.lineTo(34, -300); g.closePath(); g.fill();
      if (!c) {
        g.strokeStyle = LINE; g.lineWidth = 3; g.strokeRect(-26, -250, 52, 250); g.strokeRect(-34, -300, 68, 64);
        g.beginPath(); g.moveTo(-34, -300); g.lineTo(0, -372); g.lineTo(34, -300); g.stroke();
        disc(g, 0, -268, 24, CREAM); g.beginPath(); g.arc(0, -268, 24, 0, TAU); g.stroke();
        g.save(); g.translate(0, -268); g.lineCap = 'round';
        g.rotate(TAU * t / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -19); g.lineWidth = 3; g.stroke(); g.rotate(-TAU * t / 6 + TAU * t / 72); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -12); g.lineWidth = 5; g.stroke(); g.restore();
        g.fillStyle = 'rgba(43,47,56,.35)'; for (var s2 = 0; s2 < 6; s2++) g.fillRect(-12, -220 + s2 * 34, 24, 6);
      }
    });
    g.restore();
  }
  function pin(g, x, y, k, col) {
    if (k <= 0) return; var drop = (1 - eo(k)) * 260;
    g.save(); g.translate(x, y);
    g.beginPath(); g.ellipse(10, 2, 16 * eo(k), 6, 0, 0, TAU); g.fillStyle = 'rgba(0,0,0,.3)'; g.fill();
    g.translate(0, -drop); g.strokeStyle = '#555c66'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -52); g.stroke();
    disc(g, 0, -64, 26, col); disc(g, -8, -72, 8, 'rgba(255,255,255,.55)');
    g.restore();
  }

  /* ---------- screen props ---------- */
  /* the GTA: LONDON card (our ticket); year digit flips 1969 -> 1961 */
  function londonCard(g, t, x, y, k, rip) {
    if (k <= 0) return; var nr = NOREC; NOREC = nr || k < .999 || rip > 0;
    var w = 780, h = 250, fl = seg(t, T.flip, T.flip + .26);
    function body(side) {
      g.save();
      g.beginPath(); if (side < 0) { g.moveTo(-w / 2, -h / 2); for (var j = 0; j <= 8; j++) g.lineTo(j % 2 ? -14 : 12, -h / 2 + j * h / 8); g.lineTo(-w / 2, h / 2); } else if (side > 0) { g.moveTo(w / 2, -h / 2); for (var j2 = 0; j2 <= 8; j2++) g.lineTo(j2 % 2 ? -14 : 12, -h / 2 + j2 * h / 8); g.lineTo(w / 2, h / 2); } else g.rect(-w / 2 - 20, -h / 2 - 20, w + 40, h + 40);
      g.closePath(); g.clip();
      rr(g, -w / 2 + 8, -h / 2 + 14, w, h, 18); g.fillStyle = 'rgba(0,0,0,.45)'; g.fill();
      rr(g, -w / 2, -h / 2, w, h, 18); g.fillStyle = CREAM; g.fill(); g.lineWidth = 10; g.strokeStyle = CORAL; g.stroke();
      g.setLineDash([12, 10]); g.lineWidth = 4; g.strokeStyle = 'rgba(17,20,27,.35)'; g.beginPath(); g.moveTo(-w / 2 + 150, -h / 2 + 18); g.lineTo(-w / 2 + 150, h / 2 - 18); g.stroke(); g.setLineDash([]);
      /* the stub: our top-down street grid with a moving dot (first GTA's overhead view, drawn by us) */
      g.save(); rr(g, -w / 2 + 22, -h / 2 + 22, 110, h - 44, 10); g.clip(); g.fillStyle = '#c8bfa6'; g.fillRect(-w / 2, -h / 2, 160, h);
      g.fillStyle = '#6d7480'; for (var a = 0; a < 3; a++) { g.fillRect(-w / 2 + 22 + 8 + a * 38, -h / 2, 12, h); g.fillRect(-w / 2, -h / 2 + 40 + a * 62, 160, 12); }
      var p = (t * .55) % 1, dx = -w / 2 + 36 + 38 * (Math.floor(p * 3) % 3), dy = -h / 2 + 22 + (p * 3 % 1) * (h - 44); g.fillStyle = BUS; g.fillRect(dx, dy - 10, 12, 22);
      g.restore();
      T2(g, 'GTA: LONDON', 70, -52, 92, { col: INK, max: 600 });
      /* year with a split-flap last digit */
      var yx = 70, yy = 60, px = 118;
      g.save(); cond(g, 'condensed'); font(g, px, 900); ls(g, 4); var wy = g.measureText('196').width, wd = g.measureText('9').width; unst(g); ls(g, 0); g.restore();
      var tot = wy + wd + 8, x0 = yx - tot / 2;
      T2(g, '196', x0, yy, px, { col: CORAL, align: 'left', ls: 4 });
      var dxx = x0 + wy + 4, cw = wd + 16, ch = px * .98;
      rr(g, dxx - 6, yy - ch / 2, cw, ch, 10); g.fillStyle = INK; g.fill();
      var dig = fl < .5 ? '9' : '1', sq = fl < .5 ? 1 - fl * 2 : (fl - .5) * 2;
      g.save(); g.translate(dxx + wd / 2 + 2, yy); g.scale(1, fl > 0 && fl < 1 ? Math.max(.05, sq) : 1); T2(g, dig, 0, 0, px, { col: CREAM, ls: 0 }); g.restore();
      g.fillStyle = 'rgba(243,234,214,.4)'; g.fillRect(dxx - 6, yy - 2, cw, 4);
      g.restore();
    }
    g.save(); g.translate(x, y + (1 - eo(k)) * -420); g.rotate(-.025 + .01 * Math.sin(t * 1.7));
    if (rip <= 0) body(0);
    else {
      var e = eio(rip);
      g.save(); g.translate(-e * 180, e * 700); g.rotate(-e * .5); body(-1); g.restore();
      g.save(); g.translate(e * 200, e * 760); g.rotate(e * .55); body(1); g.restore();
    }
    g.restore(); NOREC = nr;
  }
  /* manila price tag on a string, swinging */
  function tag(g, t, ax, ay, k, gone) {
    if (k <= 0) return; var nr = NOREC; NOREC = nr || k < .999 || gone > 0;
    var th = .32 * Math.exp(-(t - T.freeW) * 2.2) * Math.cos((t - T.freeW) * 7) + .04 * Math.sin(t * 2.3);
    g.save(); g.translate(ax, ay + gone * gone * 900); g.rotate(th + gone * .8); g.globalAlpha *= clamp(k * 3, 0, 1);
    var L = 120 * eo(k);
    g.strokeStyle = '#efe6cf'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, L); g.stroke();
    g.translate(0, L);
    var w = 380, h = 240;
    g.beginPath(); g.moveTo(-50, 0); g.lineTo(50, 0); g.lineTo(w / 2, 50); g.lineTo(w / 2, h); g.lineTo(-w / 2, h); g.lineTo(-w / 2, 50); g.closePath();
    g.save(); g.translate(6, 10); g.fillStyle = 'rgba(0,0,0,.4)'; g.fill(); g.restore();
    g.fillStyle = '#e9c98a'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#a77d3a'; g.stroke();
    disc(g, 0, 24, 12, '#5b4220'); g.beginPath(); g.arc(0, 24, 18, 0, TAU); g.lineWidth = 4; g.strokeStyle = '#c9a463'; g.stroke();
    T2(g, 'FREE', 0, 118, 120, { col: INK });
    T2(g, 'PC · 1999', 0, 200, 46, { col: '#5b4220' });
    g.restore(); NOREC = nr;
  }
  /* jewel case with the first GTA disc (our drawing, no box art) */
  function cdCase(g, t, x, y, k) {
    if (k <= 0) return; var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.translate(x - (1 - eo(k)) * 600, y); g.rotate(-.08 + .03 * Math.sin(t * 1.3)); g.globalAlpha *= clamp(k * 3, 0, 1);
    var s = 300, out = eo(seg(t, T.skyOut + .3, T.skyOut + .8)) * 120;
    /* disc sliding out to the right, spinning */
    g.save(); g.translate(out, 0); g.rotate(t * 2.2);
    var gr = g.createLinearGradient(-130, -130, 130, 130); gr.addColorStop(0, '#d9dde3'); gr.addColorStop(.45, '#f4f6f8'); gr.addColorStop(.55, '#b9c0c9'); gr.addColorStop(1, '#e7eaee');
    disc(g, 0, 0, 132, gr); disc(g, 0, 0, 92, CREAM); disc(g, 0, 0, 22, '#9aa2ad'); disc(g, 0, 0, 12, INK);
    g.restore();
    g.save(); g.translate(out, 0);
    T2(g, 'GTA', 0, -48, 64, { col: INK, st: 'normal' }); g.restore();
    /* the case (clear plastic, over the disc's left half) */
    rr(g, -s / 2 + 8, -s / 2 + 12, s, s, 10); g.fillStyle = 'rgba(0,0,0,.35)'; g.fill();
    rr(g, -s / 2, -s / 2, s, s, 10); g.fillStyle = 'rgba(205,220,230,.5)'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#e8eef3'; g.stroke();
    g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(-s / 2 + 20, -s / 2 + 20); g.lineTo(-s / 2 + 90, -s / 2 + 20); g.lineTo(-s / 2 + 20, s / 2 - 120); g.fill();
    g.fillStyle = '#20242c'; g.fillRect(-s / 2 - 2, -s / 2 + 6, 26, s - 12);
    g.restore(); NOREC = nr;
  }
  /* name badge on a lanyard clip (720 wide) */
  function badge(g, t, x, y, k, nameK, sc) {
    if (k <= 0) return; var nr = NOREC; NOREC = nr || k < .999 || nameK < .999 || Math.abs(sc - 1) > .001 && Math.abs(sc - .75) > .001;
    g.save(); g.translate(x, y); g.rotate(-.03 + .025 * Math.sin((t - T.badge) * 3.1) * Math.exp(-(t - T.badge) * .6)); var bs = sc * lerp(.3, 1, eo(k)) * kn(t, T.badge + .25, .06); g.scale(bs, bs); g.globalAlpha *= clamp(k * 3, 0, 1);
    var w = 720, h = 250;
    g.fillStyle = '#8e96a3'; rr(g, -40, -h / 2 - 46, 80, 60, 12); g.fill(); g.fillStyle = '#c7ccd3'; rr(g, -28, -h / 2 - 38, 56, 30, 8); g.fill();
    rr(g, -w / 2 + 8, -h / 2 + 14, w, h, 22); g.fillStyle = 'rgba(0,0,0,.45)'; g.fill();
    rr(g, -w / 2, -h / 2, w, h, 22); g.fillStyle = '#fbf7ee'; g.fill();
    g.save(); rr(g, -w / 2, -h / 2, w, h, 22); g.clip(); g.fillStyle = CORAL; g.fillRect(-w / 2, -h / 2, w, 82); g.restore();
    T2(g, 'ROCKSTAR CO-FOUNDER', 0, -h / 2 + 42, 50, { col: CREAM });
    if (nameK > 0) { g.save(); g.globalAlpha *= clamp(nameK * 2, 0, 1); g.translate(0, 40); var s = lerp(1.3, 1, eo(nameK)); g.scale(s, s); T2(g, 'DAN HOUSER', 0, 0, 120, { col: INK, max: 640 }); g.restore(); }
    g.restore(); NOREC = nr;
  }
  /* the quote card: Houser's own words, verbatim substrings, left-aligned under the badge */
  var Q1 = ['“…IT JUST FELT LIKE', 'THE GAME WAS SO MUCH', 'ABOUT AMERICA,'], Q2 = ['POSSIBLY FROM AN', 'OUTSIDER’S PERSPECTIVE.”'];
  function quoteCard(g, t, k, k2, out) {
    if (k <= 0 || out >= 1) return; var nr = NOREC; NOREC = nr || k < .999 || out > 0;
    var px = 64, lh = 76, n = Q1.length + Q2.length * eio(k2), h = 56 + n * lh, w = 760, x = CX - 10, y0 = 470;
    g.save(); g.translate(-eio(out) * 1100 + (1 - eo(k)) * -900, 0); g.rotate(-.012);
    rr(g, x - w / 2 + 8, y0 + 14, w, h, 14); g.fillStyle = 'rgba(0,0,0,.5)'; g.fill();
    rr(g, x - w / 2, y0, w, h, 14); g.fillStyle = CREAM; g.fill();
    g.fillStyle = CORAL; g.fillRect(x - w / 2, y0, 14, h);
    g.save(); rr(g, x - w / 2, y0, w, h, 14); g.clip();
    Q1.forEach(function (s, i) { var a = clamp((k - .2 - i * .15) * 4, 0, 1); T2(g, s, x - w / 2 + 46, y0 + 66 + i * lh, px, { col: INK, align: 'left', a: a, max: w - 90 }); });
    if (k2 > 0) Q2.forEach(function (s, i) { var a = clamp((k2 - .25 - i * .2) * 4, 0, 1); T2(g, s, x - w / 2 + 46, y0 + 66 + (Q1.length + i) * lh, px, { col: INK, align: 'left', a: a, max: w - 90 }); });
    g.restore();
    chip(g, 'LEX FRIDMAN PODCAST · 2025', x + 60, y0 + h + 36, 38, INK, CREAM, { rot: .015, edge: 'rgba(243,234,214,.35)' });
    g.restore(); NOREC = nr;
  }
  /* podcast microphone on a boom arm from the left; rings pulse while the voice speaks */
  function mic(g, t, x, y, k) {
    if (k <= 0) return;
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1); g.translate(x, y + (1 - eo(k)) * 600); g.rotate(.06 * Math.sin(t * 1.1));
    g.strokeStyle = '#3a404b'; g.lineWidth = 22; g.lineCap = 'round'; g.beginPath(); g.moveTo(-500, 230); g.lineTo(-200, 110); g.lineTo(0, 150); g.stroke();
    g.strokeStyle = '#555c66'; g.lineWidth = 8; g.beginPath(); g.moveTo(-500, 230); g.lineTo(-200, 110); g.lineTo(0, 150); g.stroke();
    if (voiced(t)) { for (var i = 0; i < 3; i++) { var p = ((t * 2.2) + i / 3) % 1; g.globalAlpha = (1 - p) * .8 * clamp(k * 2, 0, 1); g.strokeStyle = CORAL; g.lineWidth = 8; g.beginPath(); g.arc(0, -40, 120 + p * 70, -Math.PI * .85, -Math.PI * .15); g.stroke(); } g.globalAlpha = clamp(k * 2, 0, 1); }
    rr(g, -24, 90, 48, 80, 10); g.fillStyle = '#2a2f38'; g.fill();
    rr(g, -95, -170, 190, 270, 95); g.fillStyle = '#20242c'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#8e96a3'; g.stroke();
    g.save(); rr(g, -95, -170, 190, 270, 95); g.clip(); g.strokeStyle = 'rgba(200,205,214,.35)'; g.lineWidth = 3;
    for (var a = -180; a < 120; a += 16) { g.beginPath(); g.moveTo(-100, a); g.lineTo(100, a + 30); g.stroke(); g.beginPath(); g.moveTo(-100, a + 30); g.lineTo(100, a); g.stroke(); }
    g.restore();
    g.fillStyle = CORAL; g.fillRect(-97, -20, 194, 22);
    g.restore();
  }
  /* the British spyglass: its lens is a window onto GTA V's America (official trailer, our ring and tube) */
  var LENS = { x: 380, y: 1215, r: 206 };
  function spyLens(g, t, k, ext, out) {
    if (k <= 0 || out >= 1) return;
    var u = U.lens, nr = NOREC; NOREC = nr || k < .999 || out > 0;
    g.save(); g.translate(out * -900, (1 - eo(k)) * 700); g.globalAlpha *= clamp(k * 2, 0, 1);
    var sw = .05 * Math.sin((t - T.out0) * 1.4), lx = LENS.x + 30 * Math.sin((t - T.out0) * .9), ly = LENS.y;
    /* tube from the eyepiece (right) to the lens, telescoping on "outsider's" */
    g.save(); g.translate(905, ly - 40); g.rotate(sw + .07);
    var L = (905 - lx - LENS.r + 30), segs = [[0, 70, '#8a5d1d'], [.36, 60, GOLD], [.66, 52, '#f6c768']];
    for (var i = segs.length - 1; i >= 0; i--) {
      var s0 = segs[i][0] * L * lerp(.55, 1, ext), len = L * .36 + 30, hh = segs[i][1];
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-s0 - len + 6, -hh / 2 + 10, len, hh);
      g.fillStyle = segs[i][2]; g.fillRect(-s0 - len, -hh / 2, len, hh);
      g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(-s0 - len, -hh / 2 + 6, len, 7);
      g.fillStyle = '#5b4220'; g.fillRect(-s0 - len, -hh / 2 - 3, 12, hh + 6);
    }
    g.restore();
    /* the lens: footage inside a brass ring */
    var R = LENS.r * lerp(.85, 1, ext);
    disc(g, lx + 8, ly + 14, R + 26, 'rgba(0,0,0,.45)'); disc(g, lx, ly, R + 26, '#b07c2a'); disc(g, lx, ly, R + 14, GOLD);
    g.save(); g.beginPath(); g.arc(lx, ly, R, 0, TAU); g.clip(); g.fillStyle = '#05070a'; g.fillRect(lx - R, ly - R, 2 * R, 2 * R);
    g.filter = 'brightness(.92) saturate(.95)'; CLIP.draw(g, Math.min(t, u.t1 - 1e-3), lx - R, ly - R, 2 * R, 2 * R, u); g.filter = 'none';
    var gl = g.createRadialGradient(lx - R * .4, ly - R * .4, 10, lx, ly, R); gl.addColorStop(0, 'rgba(255,255,255,.18)'); gl.addColorStop(.5, 'rgba(255,255,255,0)'); gl.addColorStop(1, 'rgba(0,0,0,.45)'); g.fillStyle = gl; g.fillRect(lx - R, ly - R, 2 * R, 2 * R);
    g.restore();
    g.restore(); NOREC = nr;
  }
  /* postcard from Vice City, USA (our drawing; Rockstar's words "Vice City, USA"), 780 x 510 */
  function postcard(g, t, x, y, k) {
    if (k <= 0) return; var nr = NOREC; NOREC = nr || k < .999;
    var w = 760, h = 510;
    g.save(); g.translate(x, y + (1 - eo(k)) * 1000); g.rotate(-.05 + .015 * Math.sin(t * 1.4)); var ks = kn(t, T.usaW, .05); g.scale(ks, ks);
    rr(g, -w / 2 + 10, -h / 2 + 16, w, h, 16); g.fillStyle = 'rgba(0,0,0,.5)'; g.fill();
    rr(g, -w / 2, -h / 2, w, h, 16); g.fillStyle = '#fbf3e1'; g.fill();
    g.lineWidth = 6; g.strokeStyle = TEAL; rr(g, -w / 2 + 20, -h / 2 + 20, w - 40, h - 40, 10); g.stroke();
    g.save(); rr(g, -w / 2 + 38, -h / 2 + 120, 470, 290, 12); g.clip();
    var sg = g.createLinearGradient(0, -h / 2 + 120, 0, -h / 2 + 410); sg.addColorStop(0, '#ff8a5b'); sg.addColorStop(1, '#ffcf7a'); g.fillStyle = sg; g.fillRect(-w / 2, -h / 2, w, h);
    disc(g, -110, 80, 100, '#fff0b8');
    g.fillStyle = TEAL; for (var s = 0; s < 4; s++) g.fillRect(-w / 2 + 38, 60 + s * 24, 470, 9);
    g.restore();
    chip(g, 'GTA 6', -w / 2 + 110, -h / 2 + 70, 50, CORAL, CREAM, { rot: -.04 });
    var vk = seg(t, T.viceIn, T.viceIn + .2), uk = seg(t, T.viceIn + .15, T.viceIn + .3);
    if (vk > 0) { g.save(); g.globalAlpha *= clamp(vk * 3, 0, 1); g.translate(-w / 2 + 273, -h / 2 + 205); var sc = lerp(1.4, 1, eo(vk)); g.scale(sc, sc); T2(g, 'VICE CITY,', 0, 0, 104, { col: INK, max: 440 }); g.restore(); }
    if (uk > 0) { g.save(); g.globalAlpha *= clamp(uk * 3, 0, 1); g.translate(-w / 2 + 273, -h / 2 + 335); var sc2 = lerp(1.5, 1, eo(uk)) * kn(t, T.usaW, .14); g.scale(sc2, sc2); T2(g, 'USA', 0, 0, 140, { col: TEAL, ls: 12 }); g.restore(); }
    g.save(); g.translate(w / 2 - 130, -h / 2 + 135); g.rotate(.05);
    g.fillStyle = '#fff'; g.fillRect(-75, -90, 150, 180); for (var p = 0; p < 8; p++) { disc(g, -75 + p * 21, -90, 6, '#fbf3e1'); disc(g, -75 + p * 21, 90, 6, '#fbf3e1'); }
    g.fillStyle = TEAL; g.fillRect(-62, -76, 124, 152); disc(g, 28, -38, 24, '#ffcf7a');
    g.strokeStyle = '#0d3b37'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(-20, 72); g.quadraticCurveTo(-10, 10, 4, -20); g.stroke();
    g.lineWidth = 6; [[-48, -10], [48, -5], [-34, -46], [32, -48]].forEach(function (f) { g.beginPath(); g.moveTo(4, -20); g.quadraticCurveTo((4 + f[0]) / 2, f[1] - 22, f[0], f[1]); g.stroke(); });
    g.restore();
    g.save(); g.translate(w / 2 - 225, -h / 2 + 195); g.rotate(-.2); g.strokeStyle = 'rgba(17,20,27,.55)'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 66, 0, TAU); g.stroke(); g.beginPath(); g.arc(0, 0, 51, 0, TAU); g.stroke();
    T2(g, '2026', 0, 0, 38, { col: 'rgba(17,20,27,.7)' });
    g.restore();
    g.restore(); NOREC = nr;
  }
  /* big question mark, off-centre to the right */
  function qmark(g, t, k, out) {
    if (k <= 0 || out >= 1) return; var nr = NOREC; NOREC = true;
    g.save(); g.globalAlpha *= clamp(k * 3, 0, 1) * (1 - out); g.translate(680, 1000); var s = .78 * lerp(1.8, 1, eo(k)) * kn(t, T.whyW + .2, .1) * (1 + .03 * Math.sin(t * 4)); g.scale(s, s); g.rotate(.08 + .06 * Math.sin(t * 2));
    cond(g, 'normal'); font(g, 620, 900); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 26; g.strokeStyle = CREAM; g.lineJoin = 'round'; g.strokeText('?', 0, 30); g.fillStyle = CORAL; g.fillText('?', 0, 30); unst(g);
    g.restore(); NOREC = nr;
  }

  /* credit for the Rockstar footage showing now */
  var CREDIT = { v5: 'CLIP · ROCKSTAR · GTA V TRAILER (2011)', el: 'CLIP · ROCKSTAR · GTA VI: AN EXTENDED LOOK' };
  function credit(g, t) {
    var u = CLIP.activePlate(t), x = CX;
    if (u && MASK[u.clip] && (t < 1.0 || t > DUR - .35)) u = null;
    if (!u) { u = CLIP.active(t); x = 670; }
    if (!u) return;
    var src = CLIP.manifest().clips[u.clip].src, k = seg(t, Math.max(u.t0, u === U.hookP ? 1.0 : 0), Math.max(u.t0, u === U.hookP ? 1.0 : 0) + .2) * (1 - seg(t, u.t1 - .1, u.t1));
    if (k <= 0) return; var nr = NOREC; NOREC = nr || k < .999;
    var s = u === U.lens ? 'CLIP · ROCKSTAR · GTA V (2011)' : CREDIT[src];
    g.save(); g.globalAlpha *= k; chip(g, s, x, 1398, 36, 'rgba(17,20,27,.88)', CREAM, { edge: 'rgba(243,234,214,.3)' }); g.restore(); NOREC = nr;
  }

  /* ---------- the map layer: paper, route, bus, pins, pop-ups; folded by f ---------- */
  function busAt(t) {
    var x, y = 1370, dir = 1, sx = 1, spin;
    if (t < T.whip0) { x = 930 + 170 * t; y = 1205; }
    else if (t < T.whip1) { var k = eio(seg(t, T.whip0, T.whip1)); x = lerp(930 + 170 * T.whip0, 2405, k); y = lerp(1205, 1370, k); }
    else if (t < T.drive0) { x = 2405; y = 1370; if (t >= T.turn0) { var tk = seg(t, T.turn0, T.drive0); dir = tk < .5 ? 1 : -1; sx = Math.max(.02, Math.abs(Math.cos(Math.PI * tk))); } }
    else if (t < T.drive1) { var dk = eio(seg(t, T.drive0, T.drive1)); x = lerp(2405, 845, dk); y = lerp(1370, 1205, dk); dir = -1; }
    else if (t < T.turnE) { x = 845; y = 1205; dir = -1; }
    else if (t < DUR - .5) { x = 845; y = 1205; var ek = seg(t, T.turnE, T.turnE + .3); dir = ek < .5 ? -1 : 1; sx = Math.max(.02, Math.abs(Math.cos(Math.PI * ek))); }
    else { x = 845 + 170 * (t - (DUR - .5)); y = 1205; }
    spin = x / 34;
    return { x: x, y: y, dir: dir, sx: sx, spin: spin };
  }
  function route(g, t) {
    var k = seg(t, T.whip0, T.whip1); if (k <= 0) return;
    g.save(); g.strokeStyle = CORAL; g.lineWidth = 8; g.setLineDash([22, 18]); g.lineDashOffset = -t * 60; g.lineCap = 'round';
    var x0 = 1000, y0 = 1210, x1 = 2300, y1 = 1360; g.beginPath(); g.moveTo(x0, y0);
    var N = 40; for (var i = 1; i <= N * k; i++) { var u = i / N; g.lineTo(lerp(x0, x1, u), lerp(y0, y1, u) - Math.sin(Math.PI * u) * 140); }
    g.stroke(); g.restore();
  }
  function usPlate(g, t) {
    var u = CLIP.activePlate(t); if (!u || !MASK[u.clip]) return;
    var k = t < 1 ? 1 : seg(t, u.t0, u.t0 + .15) * (1 - seg(t, u.t1 - .2, u.t1)); if (t > DUR - .3) k = 1;
    g.save(); poly(g, US, usP); g.clip(); g.globalAlpha *= k; CLIP.plate(g, t, 20, 845, 1000, 540, { dim: .35 }); g.restore();
    g.save(); poly(g, US, usP); g.lineWidth = 6; g.lineJoin = 'round'; g.strokeStyle = LINE; g.stroke(); g.restore();
  }
  function mapLayer(g, t, C, f) {
    if (f <= .002) return;
    var my = (1110 - C.cy) * C.z + C.sy;
    g.save(); g.translate(0, my); g.scale(1, f); g.translate(0, -my);
    g.translate(540, C.sy); g.scale(C.z, C.z); g.translate(-C.cx, -C.cy);
    outerSea(g, C);
    g.drawImage(MAPC, MAP.x0, MAP.y0, MAP.x1 - MAP.x0, MAP.y1 - MAP.y0);
    usPlate(g, t);
    route(g, t);
    pin(g, DUNDEE[0], DUNDEE[1], seg(t, T.madeW - .05, T.madeW + .3), CORAL);
    var dl = seg(t, T.madeW + .1, T.madeW + .3) * (1 - seg(t, T.g60 - .1, T.g60 + .1));
    if (dl > 0) { g.save(); g.globalAlpha *= dl; cond(g, 'condensed'); font(g, 44, 900); ls(g, 4); g.fillStyle = 'rgba(43,47,56,.7)'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('DUNDEE', DUNDEE[0] + 30, DUNDEE[1] + 6); unst(g); ls(g, 0); g.restore(); }
    pin(g, LONDON[0], LONDON[1], seg(t, T.pinL, T.pinL + .3), GOLD);
    var p1 = seg(t, T.whip1 - .15, T.whip1 + .35) * (1 - seg(t, T.drive0 - .1, T.drive0 + .25));
    var p2 = seg(t, T.hou0 + .05, T.hou0 + .45) * (1 - seg(t, T.skyOut, T.skyOut + .3));
    skyline(g, LONDON[0] - 20, LONDON[1] + 16, t < T.hou0 ? p1 : p2, t);
    var b = busAt(t);
    var bsc = t < T.whip0 || t >= T.drive1 ? 1 : t < T.whip1 ? lerp(1, .8, eio(seg(t, T.whip0, T.whip1))) : t < T.drive0 ? .8 : lerp(.8, 1, eio(seg(t, T.drive0, T.drive1)));
    if (t < T.hou0 || t >= T.end0) bus(g, b.x, b.y, bsc, b.dir, b.sx, b.spin, t);
    if (t < T.hou0 || t >= T.end0) for (var i = 0; i < 3; i++) { var p = ((t * 1.6) + i / 3) % 1; g.globalAlpha = (1 - p) * .35; disc(g, b.x - b.dir * (175 + p * 70), b.y - 40 - p * 50, 10 + p * 18, '#9aa2ad'); }
    g.globalAlpha = 1;
    g.restore();
  }
  function speedLines(g, t) {
    var k = bump(t, T.whip0, T.whip1 - T.whip0); if (k <= 0) return;
    g.save(); g.globalAlpha = k * .8; var r = mulberry(5);
    for (var i = 0; i < 16; i++) { var y = 760 + r() * 600, len = 200 + r() * 500, x = ((r() * 1600 - t * 3000) % 1600 + 1600) % 1600 - 300; g.fillStyle = i % 3 ? 'rgba(243,234,214,.55)' : 'rgba(255,91,69,.7)'; g.fillRect(x, y, len, 6); }
    g.restore();
  }

  /* ---------- screen layers per beat ---------- */
  /* r4: a title line on its own ink tape with a coral underline, kept inside x 90-930 */
  function tapeLine(g, s, y, px, col) {
    var p = px, max = 720; while (tw(s, p) > max && p > 36) p -= 2;
    var w = tw(s, p), x0 = CX - w / 2 - 26, x1 = CX + w / 2 + 26, yt = y - p * .58, yb = y + p * .56;
    g.save(); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 14; g.shadowOffsetY = 8; g.fillStyle = INK; rr(g, x0, yt, x1 - x0, yb - yt, 8); g.fill(); g.restore();
    g.fillStyle = CORAL; g.fillRect(x0, yb - 7, x1 - x0, 7);
    T2(g, s, CX, y, p, { col: col || CREAM, max: max });
  }
  function hookTitle(g, t, k, lines) {
    if (k <= 0) return; var nr = NOREC; NOREC = nr || k < .999;
    lines = lines || ['GTA WENT TO', 'LONDON ONCE'];
    g.save(); g.translate(0, -560 * (1 - k));
    tapeLine(g, lines[0], 420, 150); tapeLine(g, lines[1], 590, 150);
    g.restore(); NOREC = nr;
  }
  function onceLine(g, t) {
    var k = eo(seg(t, .05, .55)); if (k <= 0 || t > T.whip0 + .1) return;
    var x0 = 640, x1 = 905, y = 690;
    g.save(); g.globalAlpha *= 1 - seg(t, T.whip0 - .05, T.whip0 + .1); g.strokeStyle = CORAL; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y);
    for (var i = 1; i <= 20 * k; i++) { var u = i / 20; g.lineTo(lerp(x0, x1, u), y + 8 * Math.sin(u * 9)); }
    g.stroke(); g.restore();
  }
  function endBoard(g, t) {
    var k = seg(t, T.endIn, T.endIn + .3); if (k <= 0) return;
    var out = seg(t, T.seam, T.seam + .2), nr = NOREC; NOREC = nr || k < .999 || out > 0;
    if (out < 1) {
      g.save(); g.globalAlpha *= (1 - out);
      g.translate(0, -560 * (1 - eo(k)));
      tapeLine(g, 'BACK TO', 420, 150); tapeLine(g, 'LONDON?', 590, 150, GOLD);
      g.restore();
      var pk = seg(t, T.endIn + .25, T.endIn + .5) * (1 - out);
      if (pk > 0) {
        var bb = lerp(.5, 1, eo(pk)) * (1 + .03 * Math.sin(TAU * (t - T.endIn) / 1.0));
        [[370, 'YES', -.03], [710, 'NO', .03]].forEach(function (p) { g.save(); g.globalAlpha *= clamp(pk * 3, 0, 1); g.translate(p[0], 760); g.scale(bb, bb); chip(g, p[1], 0, 0, 80, CREAM, INK, { rot: p[2], edge: CORAL }); g.restore(); });
      }
    }
    NOREC = nr;
  }
  function beats(g, t, C) {
    /* hook + london + free: the card and the tag */
    var ck = seg(t, T.card, T.card + .12), rip = seg(t, T.rip, T.rip + .65);
    if (t < T.rip + .7) londonCard(g, t, CX - 20, 625, ck, rip);
    if (t >= T.card && t < T.free0 + .1) {
      sticker(g, 'MISSION PACK', 690, 790, 50, seg(t, T.y69, T.y69 + .2) * (1 - seg(t, T.free0 - .1, T.free0 + .1)), { bg: INK, fg: CREAM, rot: .03 });
      sticker(g, '1999 · PC + PS1', 300, 1385, 50, seg(t, T.y69 + .1, T.y69 + .3) * (1 - seg(t, T.free0 - .1, T.free0 + .1)), { bg: CREAM, fg: INK, rot: -.03 });
    }
    if (t >= T.freeW - .05 && t < T.rip + .9) tag(g, t, 330, 740, seg(t, T.freeW - .05, T.freeW + .25), seg(t, T.rip, T.rip + .7));
    if (t >= T.flip - .1 && t < T.rip) sticker(g, 'ADD-ON', 760, 790, 46, seg(t, T.addW, T.addW + .2), { bg: GOLD, fg: INK, rot: .04 });
    /* why: the scope chip low on the left, the question big on the right */
    if (t >= T.mainW - .05 && t < T.am0 + .3) { g.save(); g.globalAlpha *= 1 - seg(t, T.am0 - .1, T.am0 + .2); stamp(g, 'MAIN SERIES', 380, 1330, 72, t, T.mainW, CORAL, CREAM, -.06); g.restore(); }
    qmark(g, t, seg(t, T.whyW, T.whyW + .2), seg(t, T.am0 - .15, T.am0 + .05));
    /* america: the badge drops in, then shrinks to the top as the quote's byline; mic low right */
    if (t >= T.badge - .05 && t < T.hou0 + .3) {
      var up = eio(seg(t, T.saidW - .25, T.saidW + .15)), bo = seg(t, T.hou0 - .15, T.hou0 + .15);
      g.save(); g.globalAlpha *= 1 - bo; badge(g, t, CX, lerp(640, 372, up), seg(t, T.badge, T.badge + .25), seg(t, T.badge + .1, T.badge + .35), lerp(1, .75, up)); g.restore();
    }
    if (t >= T.saidW - .1 && t < T.hou0 + .3) quoteCard(g, t, seg(t, T.saidW, T.saidW + .6), seg(t, T.q2, T.q2 + .5), seg(t, T.hou0 - .05, T.hou0 + .25));
    if (t >= T.am0 && t < T.out0 + .3) { var mo = seg(t, T.out0 - .2, T.out0 + .2); g.save(); g.translate(mo * 800, 0); mic(g, t, 720, 1190, seg(t, T.am0 + .1, T.am0 + .5)); g.restore(); }
    /* outsider: the spyglass, America in its lens */
    if (t >= T.out0 - .1 && t < T.hou0 + .4) spyLens(g, t, seg(t, T.out0, T.out0 + .4), eio(seg(t, T.outW - .1, T.outW + .4)), seg(t, T.hou0, T.hou0 + .35));
    /* houser: his name and London on one frame */
    if (t >= T.pinL && t < T.grewOut + .2) {
      var hk = seg(t, T.pinL + .1, T.pinL + .3) * (1 - seg(t, T.grewOut, T.grewOut + .15)), lp = w2s(C, LONDON[0], LONDON[1]);
      if (hk > 0) {
        var hs = 'HOUSER GREW UP HERE', hw = tw(hs, 50) + 45, hx = Math.min(640, 915 - hw / 2), hy = 800;
        g.save(); g.globalAlpha *= clamp(hk * 3, 0, 1); g.strokeStyle = INK; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(hx - hw / 2 + 30, hy + 30); g.lineTo(lp[0] + 14, lp[1] - 100); g.stroke(); g.restore();
        sticker(g, hs, hx, hy, 50, hk, { bg: CORAL, fg: CREAM, rot: -.025, knock: T.pinL + .3, t: t });
      }
    }
    /* scotland: the first GTA's disc, the Dundee pin label */
    if (t >= T.scot0 && t < T.g60 + .3) {
      var gone = seg(t, T.g60 - .1, T.g60 + .2);
      var nrc = NOREC; NOREC = nrc || gone > 0; g.save(); g.translate(-gone * 700, 0); cdCase(g, t, 270, 1150, seg(t, T.skyOut + .05, T.skyOut + .4)); g.restore(); NOREC = nrc;
      var d = w2s(C, DUNDEE[0], DUNDEE[1]);
      var dgo = seg(t, T.g60 - .42, T.g60 - .22), lk = seg(t, T.firstW - .45, T.firstW - .25) * (1 - dgo), pk2 = seg(t, T.madeW + .2, T.madeW + .4) * (1 - dgo);
      if (pk2 > 0) { g.save(); g.globalAlpha *= clamp(pk2 * 3, 0, 1); g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(d[0] + 20, d[1] - 60); g.lineTo(440, 1350); g.stroke(); g.restore(); }
      sticker(g, 'DMA · SCOTLAND', 262, 1372, 50, lk, { bg: CORAL, fg: CREAM, rot: -.03, knock: T.madeW + .2, t: t });
    }
    /* gta6: postcard */
    if (t >= T.g60 - .1 && t < T.end0 + .4) {
      var po = seg(t, T.end0 - .1, T.end0 + .3), nrp = NOREC; NOREC = nrp || po > 0;
      g.save(); g.translate(po * 1100, 0); postcard(g, t, CX - 18, 1010, seg(t, T.g60, T.g60 + .4)); g.restore(); NOREC = nrp;
    }
  }

  /* CAPTIONS: cream tape near the top, phrase by phrase; hook, london, america, outsider and end carry their own boards */
  var SKIPCAP = { hook: 1, london: 1, america: 1, outsider: 1, houser: 1, end: 1 };
  var CAPS = (function () {
    var outc = [];
    VO.lines.forEach(function (l) {
      if (SKIPCAP[l.id]) return;
      var cur = [], ws = l.words;
      ws.forEach(function (w, i) { cur.push(w); if (/[.?!]["”]?$/.test(w.w) && i < ws.length - 1) { cur.id = l.id; outc.push(cur); cur = []; } });
      if (cur.length) { cur.id = l.id; outc.push(cur); }
    });
    return outc.map(function (ws) { return { id: ws.id, t0: ws[0].t0, t1: ws[ws.length - 1].t1, s: ws[0].t0 - .04, words: ws }; });
  })();
  var STRESS = [], CAPY = 390;
  function stressed(w) { for (var i = 0; i < STRESS.length; i++) if (Math.abs(STRESS[i] - w.t0) < .02) return true; return false; }
  function tq(t) { return (Math.floor(t * 30) + .5) / 30; }
  function captions(g, t) {
    t = tq(t);
    var c0 = null, ci = -1;
    CAPS.forEach(function (c, i) { if (t >= c.s) { c0 = c; ci = i; } });
    if (!c0) return;
    var nx = CAPS[ci + 1], ns = nx ? nx.s - .02 : T.endIn;
    var lim = { free: T.rip - .05, why: T.am0 - .05, houser: T.scot0 - .05, scotland: T.g60 - .05, gta6: T.endIn - .1 }[c0.id] || 1e9;
    var end = Math.min(c0.t1 + .6, ns, lim);
    var s0 = c0.s;
    if (t < s0 || t >= end) return;
    var k = cd(t, s0, 16), ko = 1 - seg(t, end - .06, end);
    g.save(); g.globalAlpha *= ko; cond(g, 'condensed'); var cpx = 66; font(g, cpx, 900); ls(g, 1); g.textBaseline = 'alphabetic';
    var words = c0.words, up = words.map(function (w) { return w.w.toUpperCase(); }), ws, gap, lines, lw, maxw = 760;
    function meas() { ws = up.map(function (u) { return g.measureText(u).width; }); gap = cpx * .26; }
    function lay() {
      lines = [[]]; var cw = 0;
      words.forEach(function (w, i) { var L = lines[lines.length - 1]; if (L.length && cw + ws[i] > maxw) { lines.push([]); L = lines[lines.length - 1]; cw = 0; } L.push(i); cw += ws[i] + gap; });
      lw = lines.map(function (ln) { var w = 0; ln.forEach(function (i) { w += ws[i] + gap; }); return w; });
    }
    meas(); lay();
    var lh = cpx * 1.28, y0 = CAPY - (lines.length - 1) * lh / 2 + cpx * .36;
    lines.forEach(function (ln, li) {
      var tw0 = lw[li] - gap, x = CX - tw0 / 2, y = y0 + li * lh + (1 - k) * 26, r = mulberry(Math.round(c0.t0 * 100) + li * 7);
      var x0 = x - 22, x1 = x + tw0 + 22, yt = y - cpx * .86, yb = y + cpx * .24, rot = (r() - .5) * .025;
      g.save(); g.translate(CX, y); g.rotate(rot); g.translate(-CX, -y);
      g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 10; g.shadowOffsetX = 3; g.shadowOffsetY = 6; g.fillStyle = INK; rr(g, x0, yt, x1 - x0, yb - yt, 6); g.fill(); g.restore();
      g.fillStyle = CORAL; g.fillRect(x0, yb - 5, x1 - x0, 5);
      ln.forEach(function (i) {
        var w = words[i], nw = words[i + 1], cur = stressed(w) && t >= w.t0 - .03 && t < Math.min(w.t1 + .05, nw ? nw.t0 - .03 : 1e9) + .25;
        if (cur) { g.save(); g.fillStyle = GOLD; g.fillRect(x - 6, y - cpx * .78, ws[i] + 12, cpx * .98); g.restore(); }
        g.fillStyle = cur ? INK : CREAM; g.fillText(up[i], x, y); x += ws[i] + gap;
      });
      g.restore();
    });
    g.restore(); unst(g); ls(g, 0);
  }

  /* =====================================================================================================
     FRAME
     ===================================================================================================== */
  var POSTERMODE = false, STAGEC = '#0d1016';
  function stage(g) { g.fillStyle = STAGEC; g.fillRect(0, 0, W, H); }
  function railClip(g) { g.beginPath(); if (LIVE2.clip) g.rect(-40, 0, W + 80, BY1 + 20); else g.rect(-500, -500, 2080, BY1 + 520); g.clip(); }
  var U = {}, MASK = { vliquor: 1, vcar: 1 };
  function plateLayer(g, t) {
    var u = CLIP.activePlate(t); if (!u || MASK[u.clip]) return;
    var k = seg(t, u.t0, u.t0 + .15) * (1 - seg(t, u.t1 - .15, u.t1));
    var gta6 = u.clip === 'eneon' || u.clip === 'ecarpet';
    g.save(); g.globalAlpha = k; CLIP.plate(g, t, 0, 0, W, H, { dim: gta6 ? .4 : .55, blur: gta6 ? 2 : 3 }); g.restore();
  }
  function frame(g, t) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    stage(g);
    if (LIVE2.bg && !window.PROPSONLY) { g.drawImage(BG, 0, 0); plateLayer(g, t); }
    var C = camAt(t), f = foldAt(t);
    if (!window.PROPSONLY && f > .002) { var Cs = camAt(t), mys = (1110 - Cs.cy) * Cs.z + Cs.sy; g.save(); g.translate(0, mys); g.scale(1, f); g.translate(0, -mys); g.translate(540, Cs.sy); g.scale(Cs.z, Cs.z); g.translate(-Cs.cx, -Cs.cy); outerSea(g, Cs); g.drawImage(MAPC, MAP.x0, MAP.y0, MAP.x1 - MAP.x0, MAP.y1 - MAP.y0); g.restore(); }
    g.save(); railClip(g);
    var dx = 3 * osc(t, 13, .3), dy = 3 * osc(t, 11, 2.1);
    g.translate(dx, dy);
    if (!window.PROPSONLY) mapLayer(g, t, C, f);
    speedLines(g, t);
    beats(g, t, C);
    if (POSTERMODE) hookTitle(g, t, 1);
    else {
      if (t < T.seam) hookTitle(g, t, 1 - eio(seg(t, T.whip0, T.whip0 + .25)));
      else hookTitle(g, t, eio(seg(t, T.seam + .05, T.seam + .3)));
      onceLine(g, t); endBoard(g, t);
    }
    credit(g, t);
    g.restore();
    if (!POSTERMODE && LIVE.text) captions(g, t);
    if (LIVE.grain && NOISE && LIVE2.bg) { g.globalAlpha = .05; g.globalCompositeOperation = 'overlay'; var o = Math.floor(t * 24) * 37 % 256; g.fillStyle = g.createPattern(NOISE, 'repeat'); g.translate(-o, -o); g.fillRect(o, o, W, H); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  }
  function TEXTS(t) {
    var o = [];
    function Tx(id, text, a, b) { if (t >= a && t < b) o.push({ id: id, text: text, x0: 0, y0: 0, x1: 0, y1: 0 }); }
    Tx('title', 'GTA WENT TO LONDON ONCE', 0, T.whip0 + .14); Tx('title', 'GTA WENT TO LONDON ONCE', T.seam + .15, DUR + 1);
    Tx('card', 'GTA: LONDON 1969', T.card + .1, T.flip + .13); Tx('card61', 'LONDON 1961', T.flip + .13, T.rip);
    Tx('pack', 'MISSION PACK', T.y69 + .1, T.free0); Tx('pcps', '1999 · PC + PS1', T.y69 + .2, T.free0);
    Tx('free', 'FREE PC · 1999', T.freeW + .1, T.rip + .1); Tx('addon', 'ADD-ON', T.addW + .1, T.rip);
    Tx('main', 'MAIN SERIES', T.mainW + .1, T.am0 + .05);
    Tx('cofo', 'ROCKSTAR CO-FOUNDER', T.badge + .1, T.hou0); Tx('dan', 'DAN HOUSER', T.badge + .3, T.hou0);
    Tx('q1', Q1.join(' '), T.saidW + .3, T.hou0 + .05); Tx('q2', Q2.join(' '), T.q2 + .35, T.hou0 + .05); Tx('src', 'LEX FRIDMAN PODCAST · 2025', T.saidW + .3, T.hou0 + .05);
    Tx('dma', 'DMA · SCOTLAND', T.firstW - .32, T.g60 - .24); Tx('grew', 'HOUSER GREW UP HERE', T.pinL + .25, T.grewOut + .05);
    Tx('vcusa', 'VICE CITY, USA', T.viceIn + .2, T.end0 + .1);
    Tx('vote', 'BACK TO LONDON?', T.endIn + .1, T.seam); Tx('yn', 'YES NO', T.endIn + .35, T.seam);
    return o;
  }

  /* ---------- times, clips and sound events, all from the voice ---------- */
  function initTimes() {
    T.whip0 = 1.8; T.whip1 = T.whip0 + .6; T.card = 1.86;
    T.y69 = start('london') - .05;
    T.free0 = at('free', 'free'); T.freeW = at('free', 'free'); T.addW = at('free', 'add'); T.flip = at('free', 'london') - .05;
    T.rip = at('why', 'no') - .05; T.turn0 = start('why') + .05; T.drive0 = T.turn0 + .3; T.drive1 = T.drive0 + .9;
    T.mainW = at('why', 'main'); T.whyW = at('why', 'why') - .05; T.whyQ = T.whyW + .1;
    T.am0 = start('america') - .3; T.badge = at('america', 'rockstar') - .05; T.danW = at('america', 'dan'); T.saidW = at('america', 'said');
    T.out0 = start('outsider') - .2; T.possW = at('outsider', 'possibly'); T.outW = at('outsider', 'outsider');
    T.hou0 = start('houser') - .25; T.lonW = at('houser', 'london'); T.q2 = T.saidW + .2; T.pinL = T.hou0 + .12;
    T.scot0 = start('scotland') - .1; T.firstW = at('scotland', 'first'); T.madeW = at('scotland', 'made'); T.scotW = at('scotland', 'scotland'); T.grewOut = Math.max(T.pinL + 2.8, T.firstW + .3); T.skyOut = T.grewOut - .05; T.camD = T.grewOut;
    T.g60 = start('gta6') - .3; T.viceIn = at('gta6', '6') + .35; T.viceW = at('gta6', 'vice'); T.usaW = at('gta6', 'usa');
    T.end0 = start('end') - .3; T.endIn = T.end0 - .15; T.turnE = at('end', 'back');
    T.seam = DUR - 1.0;
    var C0 = [800, 1110, 1.3, 1060];
    CAMK = [
      [0].concat(C0), [T.whip0, 1106, 1110, 1.3, 1060], [T.whip1, 2300, 1110, 1.6, 1000], [T.turn0, 2290, 1105, 1.62, 1000],
      [T.drive0, 2290, 1105, 1.62, 1000], [T.drive1 + .05, 800, 1110, 1.3, 1060], [T.whyQ, 790, 1110, 1.31, 1060, 'cut'],
      [T.hou0 - .05, 2300, 1110, 1.6, 1000], [T.camD, 2300, 1110, 1.6, 1000], [Math.max(T.camD + .4, T.madeW - .05), 2160, 1000, 1.7, 1060], [T.g60, 2165, 995, 1.72, 1060, 'cut'],
      [T.end0 - .05].concat(C0), [DUR].concat(C0)];
    FOLDK = [{ t: T.whyQ, d: .3, open: false }, { t: T.hou0, d: .35, open: true }, { t: T.g60, d: .3, open: false }, { t: T.end0, d: .35, open: true }];
    CLIP.reset();
    function plate(name, t0, t1, o) { return CLIP.use(name, t0, t1, { plate: true, from: o.from || 0, speed: o.speed, zoom: o.zoom || [1.12, 1.0], focus: o.focus || [.5, .5], note: o.note }); }
    U.hookP = plate('vliquor', 0, T.whip0 + .45, { speed: Math.min(1, 1.5 / (T.whip0 + .45)), zoom: [1.0, 1.06], note: 'PLATE inside our US outline, dimmed 35 %: GTA V Trailer (2011) sunset street, under GTA WENT TO LONDON ONCE (credit from 1.0 s, frame 0 keeps the 5-word cap)' });
    plate('vcar', T.seam, DUR, { speed: 1, zoom: [1.06, 1.0], note: 'PLATE inside our US outline, dimmed 35 %: GTA V Trailer (2011) street with a red convertible, the loop seam back to frame 0' });
    var vp0 = T.whyQ - .05, vp1 = T.am0 + .5;
    plate('vpark', vp0, vp1, { speed: Math.min(1, 1.45 / (vp1 - vp0)), note: 'PLATE, dimmed 55 % + blur: GTA V Trailer (2011) park with a city skyline behind the big "?" on "Why?"' });
    plate('vpalm', vp1, T.out0 + .1, { speed: 1.4 / (T.out0 + .15 - vp1), focus: [.5, .4], note: 'PLATE, dimmed 55 % + blur: GTA V Trailer (2011) palm-lined pier behind Houser\'s badge, quote card and our podcast mic' });
    U.lens = CLIP.use('vstreet', T.out0, T.hou0 + .35, { speed: Math.min(1, 2.6 / (T.hou0 + .35 - T.out0)), zoom: [1.5, 1.6], focus: [.5, .55], note: 'GTA V Trailer (2011) city street seen inside the lens of our drawn British spyglass on "an outsider\'s perspective": America through a British eye; brass ring, tube and credit are ours' });
    var mid = T.g60 + .3 + (T.end0 + .35 - T.g60 - .3) / 2;
    plate('eneon', T.g60 + .3, mid, { speed: 1, note: 'PLATE, dimmed 40 % + light blur: GTA VI An Extended Look (2026) neon sidewalk behind our VICE CITY, USA postcard' });
    plate('ecarpet', mid, T.end0 + .35, { speed: 1, note: 'PLATE, dimmed 40 % + light blur: GTA VI An Extended Look (2026) red-carpet steps behind our VICE CITY, USA postcard' });
    /* sound (hits in pauses kept well under the voice) */
    G('hornA', .02, 'horn', .1, .5);
    G('whip', T.whip0, 'whip', .3, 1); G('card', T.card, 'thud', .25, .8);
    G('y69', T.y69 + .1, 'tick', .3, .6);
    G('tag', T.freeW, 'pop', .35, .8); G('flip', T.flip, 'flap', .35, .8);
    G('rip', T.rip, 'rip', .3, .8); G('drive', T.drive0, 'whip', .3, .7);
    G('main', T.mainW, 'thud', .35, .8); G('q', T.whyW, 'thud', .35, .8);
    G('foldA', T.whyQ, 'fold', .3, .6);
    G('badge', T.badge, 'thud', .35, .7); G('quote', T.saidW, 'tick', .3, .6);
    G('lens', T.out0, 'whip', .3, .6); G('glass', T.outW, 'flap', .4, .6);
    G('unfoldH', T.hou0, 'fold', .3, .6); G('pinL', T.lonW, 'pop', .35, .8);
    G('cd', T.skyOut + .05, 'whip', .35, .5); G('pinD', T.madeW, 'pop', .35, .8);
    G('usa', T.usaW, 'thud', .35, .9);
    G('unfoldE', T.end0, 'fold', .3, .6); G('turn', T.turnE, 'horn', .4, .5); G('seam', T.seam + .05, 'whip', .25, .5);
    /* r4 (JURY-r3 fix 2): every prop that lands gets a hit in a real voice gap */
    G('tagSlap', 3.9, 'pop', .35, 1.2, .15); G('lensX', lastw('america') + .5, 'whip', .45, 1, .15);
    G('wipe', T.hou0, 'fold', .3, 1, .15); G('chipH', lastw('houser') + .3, 'pop', .4, 1.2, .15);
    G('post', T.g60 - .05, 'thud', .35, 1, .15); G('vice', lastw('gta6') - .9, 'thud', .5, 1, .15);
    G('pills', T.endIn + .3, 'pop', .4, 1.2, .15); G('rev', lastw('end') + .35, 'rev', .4, 1, .15);
    STRESS = [at('free', 'free'), at('why', 'main'), at('houser', 'london'), at('scotland', 'scotland'), at('gta6', 'vice')];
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
    function thud(t, g) { var o = osc2('sine', 150, t, t + .22, [[t, 0], [t + .004, .45 * g], [t + .18, 0]]); o.frequency.exponentialRampToValueAtTime(52, t + .16); nband(t, t + .06, 1200, 600, .12 * g, .01 * g, .8); }
    function whip(t, g) { nband(t, t + .32, 500, 3200, .02 * g, .09 * g, 1.4); nband(t + .05, t + .3, 1200, 5000, .01 * g, .05 * g, 2); }
    function pop(t, g) { var o = osc2('sine', 520, t, t + .1, [[t, 0], [t + .003, .3 * g], [t + .08, 0]]); o.frequency.exponentialRampToValueAtTime(980, t + .06); tick(t, .5 * g, 2600); }
    function rip(t, g) { for (var k = 0; k < 9; k++) { var tt = t + k * .028 + rnd() * .01; nband(tt, tt + .03, 2500 + rnd() * 2500, 1500, .14 * g, .02 * g, 1.5); } nband(t, t + .28, 3000, 1200, .05 * g, .01 * g, .8, 0, 'highpass'); }
    function flap(t, g) { for (var k = 0; k < 4; k++) tick(t + k * .04, (k === 3 ? 1.1 : .6) * g, 2200); }
    function fold(t, g) { nband(t, t + .24, 900, 2400, .06 * g, .02 * g, .9); tick(t + .2, .5 * g, 1800); }
    function horn(t, g) { [[0, 392], [.13, 494]].forEach(function (h) { var a = t + h[0], lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1400; var o = ac.createOscillator(), og = ac.createGain(); og.gain.value = 0; o.type = 'square'; o.frequency.value = h[1]; o.connect(lp); lp.connect(og); og.connect(bus(1)); env(og.gain, [[a, 0], [a + .01, .05 * g], [a + .1, .045 * g], [a + .12, 0]]); o.start(a); o.stop(a + .14); }); }
    /* bus engine rev under the loop seam: two detuned saws through a lowpass, pitch rising (the native move's own sound) */
    function rev(t, g) { var lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(500, t); lp.frequency.linearRampToValueAtTime(1800, t + .5); var og = ac.createGain(); og.gain.value = 0; lp.connect(og); og.connect(bus(1)); env(og.gain, [[t, 0], [t + .06, .14 * g], [t + .5, .12 * g], [t + .7, 0]]);
      [[0, 1], [1.5, .7]].forEach(function (d) { var o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(58 + d[0], t); o.frequency.exponentialRampToValueAtTime(118 + d[0], t + .55); o.connect(lp); o.start(t); o.stop(t + .72); });
      nband(t, t + .6, 1200, 2600, .03 * g, .05 * g, 1.2); }
    var LEVEL = { thud: 3, whip: 2, tick: 2, pop: 2, rip: 2.5, flap: 2, fold: 2.5, horn: 2, rev: 2 };
    var TRIM = window.SFX_TRIM || {};
    var TYPE_DB = { thud: -12, whip: -7, tick: -9, pop: -8, rip: -9, flap: -9, fold: -7, horn: -11, rev: -8 };
    EV.forEach(function (e) {
      var g = (e.g == null ? 1 : e.g) * (LEVEL[e.type] || 1) * Math.pow(10, ((TRIM[e.id] || 0) + (TYPE_DB[e.type] || 0)) / 20);
      ({ thud: thud, whip: whip, tick: tick, pop: pop, rip: rip, flap: flap, fold: fold, horn: horn, rev: rev })[e.type](e.t, g);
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
      BG = buildBG(); MAPC = buildMap(); SEAT = buildSea(); EV.length = 0; initTimes();
      window.FILM.POSTER = 0;
      window.FILM.SHOTS = [
        { id: 'hook', name: 'GTA went to London once', t0: 0, t1: start('london') },
        { id: 'london', name: 'London, 1969', t0: start('london'), t1: start('free') },
        { id: 'free', name: 'Free add-on: London 1961', t0: start('free'), t1: start('why') },
        { id: 'why', name: 'No main GTA left America. Why?', t0: start('why'), t1: start('america') },
        { id: 'america', name: 'So much about America', t0: start('america'), t1: start('outsider') },
        { id: 'outsider', name: 'An outsider\'s perspective', t0: start('outsider'), t1: start('houser') },
        { id: 'houser', name: 'He grew up in London', t0: start('houser'), t1: start('scotland') },
        { id: 'scotland', name: 'First GTA made in Scotland', t0: start('scotland'), t1: start('gta6') },
        { id: 'gta6', name: 'What about GTA 6? Vice City, USA', t0: start('gta6'), t1: start('end') },
        { id: 'end', name: 'Back to London?', t0: start('end'), t1: DUR }];
      window.READY = true;
    });
  }
  window.FILM = { bare: function () { ctx.setTransform(1, 0, 0, 1, 0, 0); stage(ctx); }, W: W, H: H, DUR: DUR, POSTER: 0, SLUG: 'gta-london', SHOTS: [], init: init, render: render, frame: frame, LIVE: LIVE, LIVE2: LIVE2, T: {}, GT: GT };
  var T = window.FILM.T;
  window.BOUNDS_RUN = function (step) {
    BOUNDS = []; var o = {};
    for (var t = 0; t <= DUR + 1e-6; t += step || 1 / 15) { CURT = t; POSTERMODE = false; frame(ctx, t); }
    BOUNDS.forEach(function (b) { var r = o[b.text] || (o[b.text] = { text: b.text, from: b.t, to: b.t, x0: b.x0, x1: b.x1, y1: b.y1, n: 0 }); r.to = b.t; r.n++; r.x0 = Math.min(r.x0, b.x0); r.x1 = Math.max(r.x1, b.x1); r.y1 = Math.max(r.y1, b.y1); });
    BOUNDS = null; return Object.keys(o).map(function (k) { return o[k]; });
  };
  window.DUR = DUR; window.EV = EV; window.TEXTS = TEXTS; window.SCORE = SCORE; window.READY = false;
  window.render = function (t, s, sh, fps) { render(t, s, sh, fps); };
})();
