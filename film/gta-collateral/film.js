/* "A stranger just got in your car in GTA 6": Delta, VIDEO-PLAN format 5 (one thing shown + one outside fact), slug gta-collateral.
   Sources in BRIEF.md. A random NPC in a dark suit gets into Jason's car (creator clip @Testyment, commentary mode, SAFE-EDIT rule 10),
   says "Jason. I need to borrow you for a bit.", orders a red light run, sends him to Harborside Park in Vice Beach and tells him to
   ignore Lucia's call; outlets call it a nod to Collateral (2004, Michael Mann: Tom Cruise's hitman, Jamie Foxx's cab driver, one night
   in L.A.). Rockstar hasn't said. Never shown or said: what happens at the park, any violence, the NPC's fan name, Tom Cruise in the game.
   Pure function of t. Contract: window.FILM, DUR, render(t), READY, EV, TEXTS(t), SCORE(ctx). Engine from gta-effluvia;
   the set (a night cab from the back seat), the wiper move, the quote card, traffic light, map, phone, drawn cab, match board and the
   end drawing are this film's own. */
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
  var BODY = { wipe: .42, buzz: .4, tick: .05, thud: .2, stamp: .15, slam: .2, ding: .28 };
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
    T2(g, s, x, y, px, { col: fg }); g.restore(); return w;
  }
  function chipW(s, px) { return tw(s, px) + px * .9; }
  function disc(g, x, y, r, c) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = c; g.fill(); }
  /* a small mono tag: RE-DRAWN, timecodes */
  function tag(g, s, x, y, o) {
    o = o || {}; var px = Math.max(36, o.px || 36); g.save(); font(g, px, 700, MONO); ls(g, 2); var w = g.measureText(s).width + 28, h = px + 18;
    var x0 = o.align === 'right' ? x - w : o.align === 'center' ? x - w / 2 : x;
    rr(g, x0, y - h / 2, w, h, 8); g.fillStyle = o.bg || 'rgba(18,10,18,.88)'; g.fill(); g.lineWidth = 3; g.strokeStyle = o.edge || 'rgba(251,240,226,.55)'; g.stroke();
    g.fillStyle = o.col || CREAM; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x0 + w / 2, y + 1); g.restore(); return w;
  }
  /* =====================================================================================================
     THE SET: a night cab, seen from the back seat. Dark windshield glass with streetlights sliding past overhead, black
     A-pillars down both sides, a rear-view mirror with a pine-tree air freshener that keeps swinging, and a dashboard
     across the bottom with an amber trip meter (three dots, never counts). Flat, hand-built.
     Native move: THE WIPER. A long black wiper arm pivots at the bottom-left, sweeps up across the whole windshield and
     the next scene is behind the blade (the swept wedge reveals it). Four only: hook > borrow, red > where, lucia > movie,
     nod > end.
     Hero objects, one per beat: the real door clip (hook), our quote card under the real clip (borrow, red), our map
     (where), our phone (lucia), our movie card with a drawn cab (movie, plot), our match board (nod), our drawing of the
     open passenger door (end).
     ===================================================================================================== */
  var GLASS = '#121a2c', DASH = '#15161b', DASH2 = '#22242c', PILLAR = '#0a0b0f', AMBER = '#ffb347', SILVER = '#c9ccd3', SUIT = '#1d2333', GREEN = '#4cc46a', INKB = '#15120e', PAPER = '#fbf3e2', MAPL = '#efe2c4', SEA = '#7cc3cf', COAL = '#2c2f38';
  var DASHY = 1418, PIV = [70, 1440];
  function buildBG() {
    var c = mk(W, H), g = c.getContext('2d'), r = mulberry(1213);
    var sk = g.createLinearGradient(0, 0, 0, DASHY); sk.addColorStop(0, '#0b1020'); sk.addColorStop(.6, '#141b30'); sk.addColorStop(1, '#1c2238'); g.fillStyle = sk; g.fillRect(0, 0, W, DASHY);
    /* a far skyline low in the glass, mostly behind the cards; lit windows */
    var x = -20;
    while (x < W) { var bw = 70 + r() * 110, bh = 120 + r() * 300; g.fillStyle = r() < .5 ? '#0d1222' : '#10162a'; g.fillRect(x, DASHY - bh, bw, bh);
      for (var wy = DASHY - bh + 16; wy < DASHY - 20; wy += 26) for (var wx = x + 10; wx < x + bw - 14; wx += 22) if (r() < .22) { g.fillStyle = r() < .7 ? 'rgba(255,190,90,.55)' : 'rgba(170,210,255,.4)'; g.fillRect(wx, wy, 10, 12); }
      x += bw + 6; }
    /* a soft diagonal sheen on the glass (static) */
    g.save(); g.globalAlpha = .05; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(620, 0); g.lineTo(860, 0); g.lineTo(380, DASHY); g.lineTo(140, DASHY); g.closePath(); g.fill(); g.restore();
    return c;
  }
  /* the foreground of the set: pillars, mirror, freshener, dashboard (drawn over the props) */
  function setFG(g, t) {
    /* A-pillars */
    g.fillStyle = PILLAR; g.beginPath(); g.moveTo(0, 0); g.lineTo(46, 0); g.lineTo(76, DASHY); g.lineTo(0, DASHY); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(W, 0); g.lineTo(W - 46, 0); g.lineTo(W - 76, DASHY); g.lineTo(W, DASHY); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,.06)'; g.beginPath(); g.moveTo(46, 0); g.lineTo(52, 0); g.lineTo(82, DASHY); g.lineTo(76, DASHY); g.closePath(); g.fill();
    /* headliner strip */
    g.fillStyle = PILLAR; g.fillRect(0, 0, W, 22);
    /* rear-view mirror on its stem, top right of centre */
    g.fillStyle = '#07080b'; g.fillRect(884, 0, 22, 44);
    rr(g, 760, 34, 300, 86, 26); g.fillStyle = '#0b0c10'; g.fill();
    g.save(); g.translate(910, 77); mirrorFace(g, t, mirrorMan(t)); g.restore();
    /* the pine-tree air freshener: always swinging (loop-periodic) */
    var sw = .2 * Math.sin(TAU * 13 * t / DUR) + .06 * Math.sin(TAU * 31 * t / DUR + 1);
    g.save(); g.translate(905, 118); g.rotate(sw);
    g.strokeStyle = '#d8d2c4'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 46); g.stroke();
    g.fillStyle = '#2f8f4e'; g.beginPath(); g.moveTo(0, 44); g.lineTo(-26, 78); g.lineTo(-12, 78); g.lineTo(-32, 108); g.lineTo(-14, 108); g.lineTo(-36, 140); g.lineTo(36, 140); g.lineTo(14, 108); g.lineTo(32, 108); g.lineTo(12, 78); g.lineTo(26, 78); g.closePath(); g.fill();
    g.fillStyle = '#6b4a2e'; g.fillRect(-6, 140, 12, 14);
    g.restore();
    /* dashboard */
    g.fillStyle = DASH; g.beginPath(); g.moveTo(0, DASHY + 30); g.quadraticCurveTo(W / 2, DASHY - 34, W, DASHY + 30); g.lineTo(W, H); g.lineTo(0, H); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, DASHY + 34); g.quadraticCurveTo(W / 2, DASHY - 30, W, DASHY + 34); g.stroke();
    g.fillStyle = DASH2; g.fillRect(0, 1560, W, 6); g.fillRect(0, 1700, W, 4);
    /* vents */
    for (var v = 0; v < 2; v++) { rr(g, 110 + v * 680, 1600, 180, 70, 14); g.fillStyle = '#0d0e12'; g.fill(); for (var s = 0; s < 5; s++) { g.fillStyle = '#2a2c34'; g.fillRect(122 + v * 680, 1612 + s * 12, 156, 4); } }
    /* the trip meter: an amber box with three dots, it never counts */
    rr(g, 390, 1500, 300, 96, 14); g.fillStyle = '#0a0a0c'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#33343c'; g.stroke();
    for (var d = 0; d < 3; d++) disc(g, 480 + d * 60, 1548, 11, 'rgba(255,179,71,' + (.55 + .35 * Math.max(0, Math.sin(TAU * 7 * t / DUR - d * .9))).toFixed(3) + ')');
    var hk = .5 + .5 * Math.sin(TAU * 5 * t / DUR); rr(g, 470, 1470, 140, 26, 8); g.fillStyle = 'rgba(255,90,74,' + (.55 + .3 * hk).toFixed(3) + ')'; g.fill();
  }
  /* the rear-view mirror's glass, in local units (276 x 66 centred on 0,0). man: 0..1, the stranger in the back seat */
  function mirrorFace(g, t, man) {
    rr(g, -138, -33, 276, 66, 20); g.fillStyle = '#26304a'; g.fill();
    g.save(); rr(g, -138, -33, 276, 66, 20); g.clip();
    for (var i = 0; i < 3; i++) { var lx = 140 - ((t / DUR * 22 + i / 3) % 1) * 300; disc(g, lx, 3, 9, 'rgba(255,179,71,.7)'); }
    if (man > 0) {
      g.save(); g.globalAlpha *= man; g.translate(-34, 6);
      /* head and shoulders, cut by the mirror: short dark hair, sunglasses, a white collar */
      g.fillStyle = SUIT; g.beginPath(); g.ellipse(0, 62, 70, 26, 0, 0, TAU); g.fill();
      g.fillStyle = '#e9e6df'; g.beginPath(); g.moveTo(-12, 38); g.lineTo(12, 38); g.lineTo(0, 52); g.closePath(); g.fill();
      g.fillStyle = '#a36d4e'; g.beginPath(); g.ellipse(0, 4, 24, 34, 0, 0, TAU); g.fill();
      g.fillStyle = '#1a1714'; g.beginPath(); g.ellipse(0, -18, 25, 15, 0, Math.PI, TAU); g.fill(); g.fillRect(-25, -20, 50, 7);
      g.fillStyle = '#07080b'; rr(g, -22, -7, 19, 11, 4); g.fill(); rr(g, 3, -7, 19, 11, 4); g.fill(); g.fillRect(-4, -5, 8, 3);
      g.fillStyle = 'rgba(255,241,220,.55)'; g.fillRect(-18, -5, 7, 2); g.fillRect(7, -5, 7, 2);
      g.fillStyle = 'rgba(80,40,30,.6)'; g.fillRect(-7, 20, 14, 3);
      g.restore();
    }
    g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(-138, -33, 276, 14); g.restore();
  }
  function mirrorMan(t) { return T.mArr == null ? 0 : seg(t, T.mArr - .06, T.mArr) * (1 - seg(t, WIPES[3] - .25, WIPES[3] - .05)); }
  /* the borrow beat opens on a close-up of that mirror (the stranger's eyes behind sunglasses), then it flies up into the set's mirror */
  function bigMirror(g, t) {
    var a = WIPES[0], f = eio(seg(t, T.bClip - .12, T.mArr)), k = seg(t, a - WIPE_A, a + .05);
    if (k <= 0 || t >= T.mArr) return;
    var nr = NOREC; NOREC = true;
    var x = lerp(CX, 910, f), y = lerp(745, 77, f), sc = lerp(3.15, 1, f);
    g.save(); g.translate(x, y + 4 * Math.sin(TAU * t / 1.3) * (1 - f)); g.scale(sc, sc); g.rotate(-.025 * (1 - f));
    g.fillStyle = '#07080b'; g.fillRect(-11, -58, 22, 26);
    rr(g, -150, -43, 300, 86, 26); g.fillStyle = '#0b0c10'; g.fill();
    mirrorFace(g, t, 1);
    g.restore(); NOREC = nr;
  }
  /* "A MOVIE NOD?": a small sticker on the inside of the glass (the wiper passes outside it) from 2 s; it pays off on "Sound familiar?" */
  var NODS = 'A TOM CRUISE NOD?';
  function nodTag(g, t) {
    var a = T.tagIn, k = seg(t, a, a + .2), out = seg(t, WIPES[2] - .05, WIPES[2] + .2);
    if (k <= 0 || out >= 1) return;
    var nr = NOREC; NOREC = nr || k < .999 || out > 0;
    g.save(); g.globalAlpha *= clamp(k * 3, 0, 1) * (1 - out);
    /* jury r2: big (68 px) on the hook glass under the man from 1.95 s, then the first wiper carries it up to the top-left corner (64 px) */
    var cw = chipW(NODS, 64), up = eio(seg(t, WIPES[0] - WIPE_A, WIPES[0] + WIPE_A));
    var hx = CX + 40, hy = 1392, tx = 90 + 86 + cw / 2, ty = 128;
    g.translate(lerp(hx, tx, up), lerp(hy, ty, up) + 60 * eio(out)); var s = lerp(1.35, 1, eo(k)) * lerp(68 / 64, 1, up) * kn(t, a + .2, .08) * kn(t, T.famW, .16); g.scale(s, s); g.rotate(-.035);
    /* the clapperboard: its stick snaps shut as the sticker lands */
    g.save(); g.translate(-cw / 2 - 44, 4);
    rr(g, -40, -14, 80, 52, 6); g.fillStyle = '#15161b'; g.fill(); g.lineWidth = 3; g.strokeStyle = CREAM; g.stroke();
    g.fillStyle = CREAM; g.fillRect(-30, 4, 60, 4); g.fillRect(-30, 16, 40, 4);
    var ang = -.6 * (1 - eo(seg(t, a + .04, a + .2)));
    g.save(); g.translate(-40, -14); g.rotate(ang); rr(g, 0, -15, 80, 15, 3); g.fillStyle = '#15161b'; g.fill(); g.strokeStyle = CREAM; g.lineWidth = 3; g.stroke();
    g.save(); rr(g, 0, -15, 80, 15, 3); g.clip(); g.fillStyle = CREAM; for (var i = 0; i < 5; i++) { g.beginPath(); g.moveTo(4 + i * 18, 0); g.lineTo(14 + i * 18, 0); g.lineTo(24 + i * 18, -15); g.lineTo(14 + i * 18, -15); g.closePath(); g.fill(); } g.restore();
    g.restore(); g.restore();
    chip(g, NODS, 0, 0, 64, CREAM, INKB, { rot: 0 });
    g.restore(); NOREC = nr;
  }
  /* streetlights overhead, sliding past (loop-periodic; they stay above the headline box) */
  function glassLife(g, t) {
    for (var i = 0; i < 4; i++) {
      var p = (t / DUR * 17 + i / 4) % 1, x = W + 120 - p * (W + 240), y = 70 + 40 * Math.sin(i * 2.1);
      g.fillStyle = 'rgba(255,179,71,.10)'; g.beginPath(); g.arc(x, y, 46, 0, TAU); g.fill();
      disc(g, x, y, 14, 'rgba(255,200,120,.85)');
    }
  }
  /* ---------- the wiper (native move) ---------- */
  var WIPES = [], WIPE_A = .23;
  function wipeAng(t, c) { return -(Math.PI / 2 + .08) * eio(seg(t, c - WIPE_A, c + WIPE_A)); }
  function wiperArm(g, ang) {
    g.save(); g.translate(PIV[0], PIV[1]); g.rotate(ang);
    /* jury r2: one solid 32 px blade with a 10 px rubber strip, drawn once per frame (no motion-blur samples) */
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 18, 1900, 12);
    g.fillStyle = '#16171c'; rr(g, 0, -16, 1900, 32, 8); g.fill();
    g.fillStyle = '#5a5e69'; g.fillRect(40, -16, 1860, 3);
    g.fillStyle = '#000'; g.fillRect(300, 16, 1600, 10);
    disc(g, 0, 0, 36, '#23252c'); disc(g, 0, 0, 16, '#6a6e79');
    g.restore();
    /* a wet arc trailing the blade */
    g.save(); g.globalAlpha = .08; g.strokeStyle = '#cfe3ff'; g.lineWidth = 60; g.beginPath(); g.arc(PIV[0], PIV[1], 1100, ang + .02, ang + .14); g.stroke(); g.restore();
  }
  function activeWipe(t) { for (var i = 0; i < WIPES.length; i++) if (t > WIPES[i] - WIPE_A - .01 && t < WIPES[i] + WIPE_A + .01) return WIPES[i]; return null; }
  function wiping(t) { return activeWipe(t) !== null; }

  /* ---------- footage cards (frames are clip-pixel coordinates: creator 1280 x 1002, plates 1280 x 720) ---------- */
  function frameBox(g, box, o) {
    o = o || {}; var X = box.x, Y = box.y, w = box.w, h = box.h;
    rr(g, X + 10, Y + 18, w, h, 18); g.fillStyle = 'rgba(0,0,0,.5)'; g.fill();
    rr(g, X - 6, Y - 6, w + 12, h + 12, 20); g.fillStyle = o.edge || CREAM; g.fill();
  }
  function crop(g, u, t, box, cx, cy, sw, o) {
    o = o || {}; var img = CLIP.frameAt(u, Math.min(t, u.t1 - 1e-3)).img, IW = img.naturalWidth, IH = img.naturalHeight, sh = sw * box.h / box.w;
    var sx = clamp(cx - sw / 2, 0, Math.max(0, IW - sw)), sy = clamp(cy - sh / 2, 0, Math.max(0, IH - sh));
    g.save(); rr(g, box.x, box.y, box.w, box.h, 14); g.clip(); g.fillStyle = '#06070f'; g.fillRect(box.x, box.y, box.w, box.h);
    g.filter = 'brightness(' + (o.br || 1.04) + ') contrast(' + (o.ct || 1.05) + ') saturate(' + (o.sat || 1.04) + ')'; g.drawImage(img, sx, sy, sw, sh, box.x, box.y, box.w, box.h);
    if (o.smooth && u.speed < 1) {
      var c = CLIP.manifest().clips[u.clip], fps = c.fps, lt = Math.min(t, u.t1 - 1e-3) - u.t0; if (u.freeze != null) lt = Math.min(lt, u.freeze);
      var sf = (u.from + lt * u.speed) * fps, fr = sf - Math.floor(sf);
      if (fr > .02 && Math.floor(sf) + 1 < c.frames && (u.freeze == null || lt < u.freeze)) {
        var nt = Math.min(t + (1 - fr + .01) / fps / u.speed, u.t1 - 1e-3), img2 = CLIP.frameAt(u, nt).img;
        if (img2 !== img) { g.globalAlpha *= fr; g.drawImage(img2, sx, sy, sw, sh, box.x, box.y, box.w, box.h); }
      }
    }
    g.filter = 'none'; g.restore();
    return function (px, py) { return [box.x + (px - sx) / sw * box.w, box.y + (py - sy) / sh * box.h]; };
  }
  function srcIdx(u, t) { var l = t - u.t0; if (u.freeze != null) l = Math.min(l, u.freeze); return (u.from + l * u.speed) * 30; }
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

  /* =====================================================================================================
     BEATS
     ===================================================================================================== */
  var HOOKB = { x: 60, y: 520, w: 960, h: 880 }, CLIPB = { x: 90, y: 470, w: 900, h: 560 }, QB = { x: 90, y: 1068, w: 900, h: 330 };
  var T = {}, U = {}, BG, NOISE;
  /* the stranger in the door clip, read off full frames (1280 x 1002, index at 30 fps from 4.05 s) */
  function manAt(i) { if (i < 20) { var k = clamp((i - 13) / 7, 0, 1); return [600, lerp(622, 680, k)]; } var k2 = clamp((i - 20) / 18, 0, 1); return [lerp(600, 618, k2), lerp(680, 692, k2)]; }

  /* ---------- headline: two big lines at the top (frame 0 and the end) ---------- */
  function titleTop(g, t, k, words) {
    var nr = NOREC; words = words || ['WHO JUST', 'GOT IN?'];
    if (k > 0) {
      NOREC = nr || k < .999; g.save(); g.globalAlpha *= k; var sc = lerp(1.06, 1, eo(k));
      g.translate(CX, 268); g.scale(sc, sc); T2(g, words[0], 0, 0, 160, { col: CREAM, max: 820, stroke: 12, scol: '#0b0d14' });
      g.translate(0, 150); T2(g, words[1], 0, 0, 160, { col: SUN, max: 820, stroke: 12, scol: '#0b0d14' }); g.restore();
    }
    NOREC = nr;
  }
  /* ---------- hook: the real door clip, slowed; the stranger ringed, A STRANGER. IN A SUIT. pinned to him ---------- */
  function hookCard(g, t, k, o) {
    if (k <= 0) return; o = o || {}; var nr = NOREC; NOREC = nr || k < .999;
    var u = o.still ? U.seam : U.hook, p0 = o.still ? 0 : seg(t, 0, WIPES[0]), p = 1 - (1 - p0) * (1 - p0);
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1);
    frameBox(g, HOOKB);
    /* push 1.0 -> 1.26x toward the man; the source's bottom edge stays at y <= 850 so the game subtitle band ("...ell?") never shows */
    var sw = lerp(780, 620, p), sh = sw * HOOKB.h / HOOKB.w;
    var map = crop(g, u, t, HOOKB, lerp(690, 640, p), 850 - sh / 2, sw, { br: 1.42, ct: 1.12, sat: 1.12, smooth: !o.still });
    if (!o.still) {
      var m = manAt(srcIdx(u, t));
      var rg = ringE(g, map, [m[0], m[1] - 10, 120, 250], seg(t, T.ringS, T.ringS + .2), CORAL, 10, 16);
      sticker(g, 'GTA 6', 840, HOOKB.y + 64, 64, seg(t, .35, .55), { rot: .04, t: t });
      if (rg) {
        /* the labels sit above him, on the street, never over the man himself */
        sticker(g, 'A STRANGER.', 430, 700, 100, seg(t, T.strW, T.strW + .2), { lx: rg[0] - rg[2] * .1, ly: rg[1] - rg[3] * .5, rot: -.03, bg: CREAM, fg: INKB, line: CORAL, t: t, knock: T.suitW });
        stamp(g, 'IN A SUIT.', 470, 822, 92, t, T.suitW, CORAL, CREAM, .03, T.carW);
      }
    }
    g.restore(); NOREC = nr;
  }
  function hookBeat(g, t) { hookCard(g, t, 1); }

  /* ---------- quote card: the stranger's game subtitle, re-typed word for word, big; words light as they are quoted ---------- */
  function wrapQ(words, px, maxw, br) {
    var m = mk(4, 4).getContext('2d'); cond(m, 'condensed'); font(m, px, 900); ls(m, 1);
    var sp = px * .26, lines = [[]], cw = 0;
    words.forEach(function (w, i) { var ww = m.measureText(w).width; var L = lines[lines.length - 1]; if (L.length && (cw + ww > maxw || (br && br.indexOf(i) >= 0))) { lines.push([]); L = lines[lines.length - 1]; cw = 0; } L.push({ i: i, w: ww }); cw += ww + sp; });
    unst(m); return { lines: lines, sp: sp };
  }
  function quoteCard(g, t, box, words, lit, px, k, o) {
    if (k <= 0) return; o = o || {}; var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1);
    var dy = (1 - eo(k)) * 60; g.translate(0, dy);
    rr(g, box.x + 10, box.y + 16, box.w, box.h, 18); g.fillStyle = 'rgba(0,0,0,.5)'; g.fill();
    rr(g, box.x, box.y, box.w, box.h, 18); g.fillStyle = PAPER; g.fill();
    g.fillStyle = CORAL; g.fillRect(box.x, box.y, 14, box.h);
    /* a big serif quotation mark */
    g.save(); g.font = '400 220px "Instrument Serif", Georgia, serif'; g.fillStyle = 'rgba(255,90,74,.25)'; g.textBaseline = 'top'; NOREC = true; g.fillText('“', box.x + 30, box.y - 20); NOREC = nr || k < .999; g.restore();
    var wq = wrapQ(words, px, box.w - 120, o.br), lh = px * 1.12, y0 = box.y + box.h / 2 - (wq.lines.length - 1) * lh / 2 + (o.dy || 0);
    wq.lines.forEach(function (L, li) {
      var tw0 = 0; L.forEach(function (it) { tw0 += it.w; }); tw0 += wq.sp * (L.length - 1);
      var x = box.x + 60 + (box.w - 120 - tw0) / 2, y = y0 + li * lh;
      L.forEach(function (it) {
        var lk = lit[it.i] == null ? 0 : seg(t, lit[it.i] - .03, lit[it.i] + .12);
        if (lk > 0) { g.fillStyle = o.hl || SUN; g.fillRect(x - 6, y - px * .56, (it.w + 12) * eo(lk), px * 1.02); }
        T2(g, words[it.i], x, y, px, { align: 'left', col: INKB, ls: 1 });
        x += it.w + wq.sp;
      });
    });
    g.restore(); NOREC = nr;
  }
  function slotCard(g, t, l1, l2, a) {
    rr(g, CLIPB.x + 10, CLIPB.y + 16, CLIPB.w, CLIPB.h, 18); g.fillStyle = 'rgba(0,0,0,.45)'; g.fill();
    rr(g, CLIPB.x, CLIPB.y, CLIPB.w, CLIPB.h, 18); g.fillStyle = '#1b2133'; g.fill(); g.lineWidth = 5; g.strokeStyle = 'rgba(255,241,220,.3)'; g.stroke();
    /* streetlights crossing the dark slot, so it is a window, never an empty frame */
    g.save(); rr(g, CLIPB.x, CLIPB.y, CLIPB.w, CLIPB.h, 18); g.clip();
    for (var i = 0; i < 3; i++) { var p = ((t - a) * .45 + i / 3) % 1, lx = CLIPB.x + CLIPB.w + 80 - p * (CLIPB.w + 160); g.fillStyle = 'rgba(255,179,71,.12)'; g.beginPath(); g.arc(lx, CLIPB.y + 120 + 60 * i, 60, 0, TAU); g.fill(); disc(g, lx, CLIPB.y + 120 + 60 * i, 16, 'rgba(255,200,120,.8)'); }
    g.restore();
  }
  function subTag(g, k) { fadeTag(g, 'OUR CARD · GAME SUBTITLE', QB.x + 20, QB.y - 2, k, { col: CREAM, bg: '#3a1714', edge: CORAL }); }

  /* ---------- borrow: HE SAYS, the real clip (subtitle ringed small), our card re-types it big ---------- */
  var BQ = ['JASON.', 'I', 'NEED', 'TO', 'BORROW', 'YOU', 'FOR', 'A', 'BIT.'];
  function borrowBeat(g, t) {
    var a = WIPES[0], kin = eo(seg(t, a - WIPE_A, a + .1)), out = seg(t, T.redCut - .15, T.redCut);
    /* the header instead of a caption */
    var hk = seg(t, a - WIPE_A, a + .1);
    if (hk > 0) { var nr = NOREC; NOREC = nr || hk < .999 || out > 0; g.save(); g.globalAlpha *= hk * (1 - out); g.translate(CX, 335); var s = kn(t, T.saysW, .08); g.scale(s, s); T2(g, 'HE SAYS:', 0, 0, 130, { col: SUN, stroke: 12, scol: '#0b0d14' }); g.restore(); NOREC = nr; }
    /* the clip card: the car pulls away with him in it */
    var ck = seg(t, T.bClip, T.bClip + .25) * (1 - out);
    if (ck > 0) {
      var nr2 = NOREC; NOREC = nr2 || ck < .999;
      g.save(); g.globalAlpha *= clamp(ck * 2, 0, 1); var sc = lerp(.94, 1, eo(ck)); g.translate(CX, 750); g.scale(sc, sc); g.translate(-CX, -750);
      frameBox(g, CLIPB);
      var q = eio(seg(t, T.bClip, T.redCut)), map = crop(g, U.borrow, t, CLIPB, lerp(660, 700, q), 610, lerp(1280, 1150, q), { br: 1.06 });
      ringE(g, map, [890, 896, 560, 40], seg(t, T.jasonW, T.jasonW + .2), SUN, 6, 10);
      g.restore(); NOREC = nr2;
    } else if (t < T.bClip) {
      /* before the clip: an empty slot that the clip drops into */
      var ek = eo(seg(t, a - WIPE_A, a + .1));
      g.save(); g.globalAlpha *= ek; slotCard(g, t, '', '', a); g.restore();
    }
    bigMirror(g, t);
    var lit = BQ.map(function (w, i) { return w === 'BORROW' ? at('borrow', 'borrow') : null; });
    quoteCard(g, t, QB, BQ, lit, 84, kin * (1 - out), { br: [4, 6] });
    subTag(g, kin * (1 - out));
  }

  /* ---------- red: ORDER 1, our traffic light turns red; the real clips, each game line re-typed big ---------- */
  var RQ = ['PICK', 'A', 'RED', 'LIGHT', 'AND', 'RUN', 'IT.', 'NOW.'];
  function trafficLight(g, x, y, s, t, redK) {
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = '#0a0b0f'; g.fillRect(-8, -150, 16, 60);
    rr(g, -62, -96, 124, 330, 22); g.fillStyle = '#1b1d24'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#3a3d48'; g.stroke();
    var cols = [[255, 70, 60], [255, 190, 60], [70, 210, 110]], on = [redK, (1 - redK) * 0, 1 - redK];
    for (var i = 0; i < 3; i++) {
      var cy = -40 + i * 104, c = cols[i], a = .18 + .82 * on[i];
      if (on[i] > .05) { g.fillStyle = 'rgba(' + c.join(',') + ',' + (.25 * on[i]).toFixed(3) + ')'; g.beginPath(); g.arc(0, cy, 66, 0, TAU); g.fill(); }
      disc(g, 0, cy, 40, 'rgba(' + c.join(',') + ',' + a.toFixed(3) + ')');
      g.fillStyle = '#1b1d24'; g.fillRect(-52, cy - 50, 104, 12);
    }
    g.restore();
  }
  function redBeat(g, t) {
    var a = T.redCut, out = seg(t, WIPES[1] + WIPE_A - .02, WIPES[1] + WIPE_A + .01), nr = NOREC;
    var ok = seg(t, a, a + .2);
    /* the clip card: red, then runit */
    g.save(); g.globalAlpha *= 1 - out;
    var ck = seg(t, T.rClip, T.rClip + .2);
    if (t < T.rClip + .2) { var sk2 = seg(t, a - .15, a); if (sk2 > 0) { NOREC = nr || sk2 < .999; g.save(); g.globalAlpha *= sk2; slotCard(g, t, '', '', a - .15); g.restore(); NOREC = nr; } }
    if (ck > 0) {
      NOREC = nr || ck < .999; g.save(); g.globalAlpha *= clamp(ck * 2, 0, 1);
      frameBox(g, CLIPB);
      var q2 = eio(seg(t, T.rClip, WIPES[1])); var map2 = crop(g, U.run, t, CLIPB, 680, 620, lerp(1280, 1180, q2), { br: 1.06 }); ringE(g, map2, [860, 896, 840, 40], seg(t, T.rClip + .1, T.rClip + .3), SUN, 6, 8);
      g.restore(); NOREC = nr;
    }
    /* ORDER 1 chip + our traffic light, hanging off the card's top-right corner */
    if (false) sticker(g, 'HIS TEST', 250, CLIPB.y + 2, 60, seg(t, T.testW - .05, T.testW + .15), { rot: -.04, bg: SUN, fg: INK, t: t, knock: T.runW });
    var lk = seg(t, a - .15, a + .15), redK = eo(seg(t, T.redW - .05, T.redW + .1)), fly = eio(seg(t, T.rClip - .05, T.rClip + .3));
    if (lk > 0) { g.save(); g.globalAlpha *= clamp(lk * 3, 0, 1); trafficLight(g, lerp(CX, 880, fly), lerp(735, 600, fly) - (1 - eo(lk)) * 80 + 4 * Math.sin(TAU * t / 1.7), lerp(1.3, .85, fly) * kn(t, T.testW, .06) * kn(t, T.redW, .06), t, redK); g.restore(); }
    /* quote cards */
    var k2 = seg(t, a - .15, a + .1);
    quoteCard(g, t, QB, RQ, [null, null, T.redW, T.redW + .08, null, null, null, T.nowW], 92, k2, { hl: SUN, br: [4] });
    subTag(g, k2);
    g.restore();
  }

  /* ---------- where: ORDER 2, OUR map (not the game map); the route draws to a pin, HARBORSIDE PARK / VICE BEACH ---------- */
  var MAPB = { x: 110, y: 520, w: 860, h: 820 };
  function routePts() { return [[300, 1250], [300, 1080], [470, 1080], [470, 900], [600, 900], [700, 820], [800, 820], [800, 740]]; }
  function polyPart(g, pts, k) {
    var L = 0, segs = []; for (var i = 1; i < pts.length; i++) { var d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(d); L += d; }
    var want = L * k, acc = 0; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); var end = pts[0];
    for (var j = 1; j < pts.length; j++) { if (acc + segs[j - 1] <= want) { g.lineTo(pts[j][0], pts[j][1]); acc += segs[j - 1]; end = pts[j]; } else { var f = (want - acc) / segs[j - 1]; end = [lerp(pts[j - 1][0], pts[j][0], f), lerp(pts[j - 1][1], pts[j][1], f)]; g.lineTo(end[0], end[1]); break; } }
    g.stroke(); return end;
  }
  function whereBeat(g, t) {
    var a = WIPES[1], k = eo(seg(t, a - WIPE_A, a + .15)), out = seg(t, T.luciaCut, T.luciaCut + .2), nr = NOREC; NOREC = nr || k < .999 || out > 0;
    var ls0 = t - a;
    g.save(); g.globalAlpha *= 1 - out; g.translate(0, -500 * eio(out));
    g.translate(CX, 930); g.rotate(-.012 + .006 * Math.sin(TAU * ls0 / 2.4)); g.translate(-CX, -930);
    var X = MAPB.x, Y = MAPB.y, w = MAPB.w, h = MAPB.h;
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(X + 14, Y + 20, w, h);
    g.save(); g.beginPath(); g.rect(X, Y, w, h); g.clip();
    g.fillStyle = MAPL; g.fillRect(X, Y, w, h);
    /* the bay and the ocean on the right, a long beach island between them */
    g.fillStyle = SEA; g.beginPath(); g.moveTo(X + 640, Y); g.bezierCurveTo(X + 600, Y + 300, X + 690, Y + 520, X + 620, Y + h); g.lineTo(X + w, Y + h); g.lineTo(X + w, Y); g.closePath(); g.fill();
    g.fillStyle = MAPL; g.beginPath(); g.moveTo(X + 720, Y - 10); g.bezierCurveTo(X + 690, Y + 300, X + 760, Y + 520, X + 720, Y + h + 10); g.lineTo(X + 790, Y + h + 10); g.bezierCurveTo(X + 830, Y + 520, X + 760, Y + 300, X + 790, Y - 10); g.closePath(); g.fill();
    g.fillStyle = '#e9d29a'; g.fillRect(X + 780, Y, 6, h);
    /* a few streets and a park patch on the island */
    g.strokeStyle = '#ffffff'; g.lineWidth = 8;
    [[X + 40, 1080, X + 600, 1080], [X + 40, 900, X + 560, 900], [300, Y + 30, 300, Y + h - 20], [470, Y + 30, 470, Y + h - 20], [X + 40, 720, X + 560, 720]].forEach(function (s) { g.beginPath(); g.moveTo(s[0], s[1]); g.lineTo(s[2], s[3]); g.stroke(); });
    g.strokeStyle = '#d9c9a5'; g.lineWidth = 14; g.beginPath(); g.moveTo(600, 900); g.lineTo(700, 820); g.lineTo(780, 820); g.stroke();
    rr(g, 770, 690, 70, 120, 12); g.fillStyle = '#9fd48a'; g.fill();
    g.restore();
    g.strokeStyle = 'rgba(27,21,16,.25)'; g.lineWidth = 4; g.strokeRect(X + 16, Y + 16, w - 32, h - 32);
    /* the route */
    var rk = eio(seg(t, T.sendsW - .1, T.harbW + .35));
    g.save(); g.strokeStyle = CORAL; g.lineWidth = 14; g.lineCap = 'round'; g.lineJoin = 'round'; g.setLineDash([26, 18]); g.lineDashOffset = -ls0 * 60;
    var end = polyPart(g, routePts(), rk); g.restore();
    /* our car marker at the head of the route */
    g.save(); g.translate(end[0], end[1]); rr(g, -26, -26, 52, 52, 14); g.fillStyle = INKB; g.fill(); disc(g, 0, 0, 12, SUN); g.restore();
    /* the pin */
    var pk = seg(t, T.harbW + .3, T.harbW + .5);
    if (pk > 0) { var py = 740 - 90 * (1 - eo(pk)); g.save(); g.globalAlpha *= clamp(pk * 3, 0, 1); g.translate(800, py); var ps = kn(t, T.harbW + .5, .15); g.scale(ps, ps);
      g.fillStyle = CORAL; g.beginPath(); g.arc(0, -70, 42, Math.PI * .8, Math.PI * 2.2); g.lineTo(0, 0); g.closePath(); g.fill(); disc(g, 0, -70, 16, CREAM); g.restore(); }
    sticker(g, 'HARBORSIDE PARK', 460, 640, 72, seg(t, T.harbW - .05, T.harbW + .15), { lx: 780, ly: 690, rot: -.02, bg: CREAM, fg: INKB, line: CORAL, t: t });
    sticker(g, 'VICE BEACH', 560, 1230, 80, seg(t, a - WIPE_A, a + .1), { lx: 760, ly: 1150, rot: .03, bg: TEAL, fg: INKB, line: TEAL, t: t, knock: T.viceW });
    g.restore();
    NOREC = nr || k < .999 || out > 0;
    g.save(); g.globalAlpha *= (1 - out) * clamp(k * 2, 0, 1);
    sticker(g, 'THEN', 200, MAPB.y - 10, 60, seg(t, a + .05, a + .25), { rot: -.04, bg: SUN, fg: INK, t: t, knock: T.harbW });
    tag(g, 'OUR DRAWING', 930, MAPB.y + MAPB.h - 46, { align: 'right', col: INKB, bg: 'rgba(251,243,226,.95)', edge: 'rgba(27,21,16,.4)' });
    g.restore(); NOREC = nr;
  }

  /* ---------- lucia: ORDER 3, OUR phone: LUCIA calling; on "ignore" DECLINE is pressed once ---------- */
  function phone(g, t) {
    var X = 300, Y = 520, w = 420, h = 820, ringing = t >= T.callsW - .2 && t < T.ignW, decl = seg(t, T.ignW, T.ignW + .25);
    var vib = ringing ? 7 * Math.sin(TAU * t * 22) * (Math.sin(TAU * (t - T.callsW) / .9) > -.2 ? 1 : 0) : 0;
    g.save(); g.translate(vib, 0);
    rr(g, X + 14, Y + 20, w, h, 64); g.fillStyle = 'rgba(0,0,0,.5)'; g.fill();
    rr(g, X, Y, w, h, 64); g.fillStyle = '#0c0d12'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#3b3e48'; g.stroke();
    rr(g, X + 18, Y + 18, w - 36, h - 36, 48); g.fillStyle = '#1a2133'; g.fill();
    rr(g, X + w / 2 - 60, Y + 30, 120, 30, 15); g.fillStyle = '#0c0d12'; g.fill();
    var dim = seg(t, T.ignW + .25, T.ignW + .45);
    /* ring arcs around the avatar */
    if (ringing) for (var i = 0; i < 3; i++) { var p = ((t - T.callsW) / .9 + i / 3) % 1; if (p < 0) p += 1; g.strokeStyle = 'rgba(76,196,106,' + (.6 * (1 - p)).toFixed(3) + ')'; g.lineWidth = 5; g.beginPath(); g.arc(X + w / 2, Y + 290, 90 + p * 70, 0, TAU); g.stroke(); }
    disc(g, X + w / 2, Y + 290, 90, '#c86f8c'); T2(g, 'L', X + w / 2, Y + 290, 110, { col: CREAM });
    T2(g, 'LUCIA', X + w / 2, Y + 460, 104, { col: CREAM, max: 360 });
    /* buttons */
    var bs = 1 - .14 * Math.sin(Math.PI * decl);
    g.save(); g.translate(X + 110, Y + 660); g.scale(bs, bs); disc(g, 0, 0, 62, '#e2332c'); if (decl > 0) { g.strokeStyle = 'rgba(255,255,255,' + (.9 * decl).toFixed(3) + ')'; g.lineWidth = 8; g.beginPath(); g.arc(0, 0, 74, -Math.PI / 2, -Math.PI / 2 + TAU * eo(decl)); g.stroke(); }
    g.rotate(2.36); rr(g, -30, -11, 60, 22, 11); g.fillStyle = CREAM; g.fill(); g.restore();
    g.save(); g.globalAlpha *= 1 - .6 * dim; g.translate(X + w - 110, Y + 660); disc(g, 0, 0, 62, GREEN); rr(g, -30, -11, 60, 22, 11); g.fillStyle = CREAM; g.fill(); g.restore();
    M2(g, 'DECLINE', X + 110, Y + 760, 36, { align: 'center', col: CREAM, ls: 0 });
    g.save(); g.globalAlpha *= 1 - .6 * dim; M2(g, 'ACCEPT', X + w - 110, Y + 760, 36, { align: 'center', col: CREAM, ls: 0 }); g.restore();
    g.restore();
  }
  function luciaBeat(g, t) {
    var a = T.luciaCut, k = eo(seg(t, a - .05, a + .3)), nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.translate(0, (1 - k) * 700); g.globalAlpha *= clamp(k * 2, 0, 1); g.rotate(0);
    g.translate(CX, 930); g.rotate(-.02 * (1 - seg(t, T.ignW, T.ignW + .3)) + .02 * eo(seg(t, T.ignW + .3, T.ignW + .6))); g.translate(-CX, -930);
    phone(g, t); g.restore(); NOREC = nr;
    sticker(g, 'NEXT', 200, 560, 60, seg(t, a + .1, a + .3), { rot: -.04, bg: SUN, fg: INK, t: t, knock: T.ignW });
    stamp(g, 'IGNORE HER', CX, 820, 96, t, T.tellsW, CORAL, CREAM, -.06, T.ignW);
  }

  /* ---------- movie + plot: OUR movie card. Our drawing of a cab at night (no stills, poster, logo or likeness) ---------- */
  var MB = { x: 90, y: 690, w: 900, h: 650 }, MOVF = [480, 1150];
  function cabScene(g, t) {
    var X = MB.x, Y = MB.y, w = MB.w, h = MB.h, r = mulberry(77);
    g.save(); rr(g, X, Y, w, h, 18); g.clip();
    g.fillStyle = '#0c1230'; g.fillRect(X, Y, w, h);
    /* far amber streetlight discs (the windshield's own lights), drifting left, then one low dark block of buildings */
    for (var fi = 0; fi < 9; fi++) { var fx = ((fi * 173 + 40 - t * 60) % 1080 + 1080) % 1080 - 90, fy = Y + 120 + (fi * 67) % 200, fr = 6 + (fi % 3) * 4;
      g.fillStyle = 'rgba(255,179,71,.10)'; g.beginPath(); g.arc(X + fx, fy, fr * 3.2, 0, TAU); g.fill(); disc(g, X + fx, fy, fr, 'rgba(255,200,120,.75)'); }
    var off = (t * 50) % 1400, rr2 = mulberry(31);
    g.fillStyle = '#141a36';
    for (var bx = -off; bx < w + 200; ) { var bw = 120 + rr2() * 160, bh = 90 + rr2() * 120; g.fillRect(X + bx, Y + h - 130 - bh, bw, bh); bx += bw + 4; if (bx > 1400) break; }
    /* road + lane dashes */
    g.fillStyle = '#16161e'; g.fillRect(X, Y + h - 130, w, 130);
    g.fillStyle = 'rgba(255,220,140,.7)'; var lo = (t * 520) % 160; for (var lx = -lo; lx < w; lx += 160) g.fillRect(X + lx, Y + h - 58, 80, 8);
    /* streetlights passing */
    var so = (t * 300) % 450; for (var sx = -so; sx < w + 100; sx += 450) { g.fillStyle = '#2b2f3c'; g.fillRect(X + sx, Y + 170, 10, h - 300); g.fillRect(X + sx, Y + 170, 70, 8); g.fillStyle = 'rgba(255,190,90,.18)'; g.beginPath(); g.moveTo(X + sx + 60, Y + 178); g.lineTo(X + sx + 10, Y + h - 130); g.lineTo(X + sx + 150, Y + h - 130); g.closePath(); g.fill(); disc(g, X + sx + 62, Y + 180, 12, '#ffd28a'); }
    /* the cab, facing right */
    var cx = X + w / 2, by = Y + h - 92, bob = 2 * Math.sin(TAU * t * 3.1);
    g.save(); g.translate(cx, by + bob);
    g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.ellipse(0, 70, 300, 18, 0, 0, TAU); g.fill();
    g.fillStyle = '#d9b24a'; g.beginPath(); g.moveTo(-290, 40); g.lineTo(-290, -40); g.lineTo(-170, -50); g.lineTo(-110, -140); g.lineTo(120, -140); g.lineTo(190, -50); g.lineTo(300, -36); g.lineTo(300, 40); g.closePath(); g.fill();
    g.fillStyle = '#2a3550'; g.beginPath(); g.moveTo(-150, -56); g.lineTo(-100, -126); g.lineTo(0, -126); g.lineTo(0, -56); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(14, -56); g.lineTo(14, -126); g.lineTo(110, -126); g.lineTo(168, -56); g.closePath(); g.fill();
    /* silhouettes: the passenger in back (grey suit, grey hair), the driver in front */
    g.fillStyle = '#9aa0ab'; g.beginPath(); g.arc(-60, -92, 24, 0, TAU); g.fill(); g.fillStyle = '#5f6572'; g.fillRect(-92, -70, 64, 16);
    g.fillStyle = '#0b0c10'; g.beginPath(); g.arc(-58, -88, 21, 0, TAU); g.fill();
    g.fillStyle = '#0b0c10'; g.beginPath(); g.arc(78, -90, 22, 0, TAU); g.fill(); g.fillRect(48, -70, 62, 16);
    g.fillStyle = '#b8912f'; g.fillRect(-290, 0, 590, 8);
    g.fillStyle = '#ffe9a8'; g.fillRect(286, -26, 14, 18); g.fillStyle = '#e2332c'; g.fillRect(-290, -30, 10, 20);
    /* roof sign */
    rr(g, -60, -186, 120, 46, 8); g.fillStyle = '#f3e6c2'; g.fill(); NOREC = true; T2(g, 'TAXI', 0, -163, 36, { col: INKB }); NOREC = false;
    for (var wh = 0; wh < 2; wh++) { g.save(); g.translate(wh ? 190 : -180, 40); disc(g, 0, 0, 46, '#0d0d10'); disc(g, 0, 0, 22, '#8b8f99'); g.rotate(t * 9); g.strokeStyle = '#0d0d10'; g.lineWidth = 6; g.beginPath(); g.moveTo(-22, 0); g.lineTo(22, 0); g.moveTo(0, -22); g.lineTo(0, 22); g.stroke(); g.restore(); }
    g.restore();
    g.restore();
    return { back: [cx - 60, by - 92], front: [cx + 78, by - 90] };
  }
  function movieBeat(g, t) {
    var a = WIPES[2], k = eo(seg(t, a - WIPE_A, a + .2)), out = seg(t, T.nodCut, T.nodCut + .2), nr = NOREC; NOREC = nr || k < .999 || out > 0;
    g.save(); g.globalAlpha *= 1 - out; g.translate(0, -60 * eio(out));
    if (t < T.nodCut) {
      frameBox(g, MB, { edge: '#2d3550' });
      var z = 1 + .2 * eio(seg(t, T.hitW - .15, T.hitW + .5)) * (1 - eio(seg(t, T.nightW, T.nodCut - .1))), F = MOVF;
      g.save(); rr(g, MB.x, MB.y, MB.w, MB.h, 18); g.clip(); g.translate(F[0], F[1]); g.scale(z, z); g.translate(-F[0], -F[1]);
      var pos = cabScene(g, t); g.restore();
      pos.back = [F[0] + (pos.back[0] - F[0]) * z, F[1] + (pos.back[1] - F[1]) * z]; pos.front = [F[0] + (pos.front[0] - F[0]) * z, F[1] + (pos.front[1] - F[1]) * z];
    } else var pos = { back: [480, 1156], front: [618, 1158] };
    NOREC = nr || k < .999 || out > 0;
    fadeTag(g, 'OUR CARD · MOVIE', 100, 466, k, { col: CREAM });
    fadeTag(g, 'OUR DRAWING', 930, 466, k, { align: 'right', col: SUN });
    /* the title only on "Collateral" (no answer before the question) */
    var tk = seg(t, T.collW - .04, T.collW + .16);
    if (tk > 0) { var n2 = NOREC; NOREC = n2 || tk < .999; g.save(); g.globalAlpha *= clamp(tk * 3, 0, 1); g.translate(CX, 568); var s = lerp(1.25, 1, eo(tk)) * kn(t, T.collW + .16, .06); g.scale(s, s); T2(g, 'COLLATERAL', 0, 0, 150, { col: CREAM, max: 820, stroke: 10, scol: '#0b0d14' }); g.restore(); NOREC = n2; }
    var yk = seg(t, T.y2004 - .04, T.y2004 + .14);
    if (yk > 0) { var n3 = NOREC; NOREC = n3 || yk < .999; g.save(); g.globalAlpha *= clamp(yk * 3, 0, 1); M2(g, '2004 · DIR. MICHAEL MANN', CX, 652, 38, { align: 'center', col: SUN, ls: 1 }); g.restore(); NOREC = n3; }
    /* cast chips on the silhouettes */
    var b = pos.back, f = pos.front;
    sticker(g, 'TOM CRUISE', 300, 790, 66, seg(t, T.tomW, T.tomW + .2), { lx: b[0], ly: b[1] - 30, rot: -.03, bg: CREAM, fg: INKB, line: CREAM, t: t, knock: T.hitW });
    stamp(g, '= HITMAN', 300, 880, 60, t, T.hitW - .02, CORAL, CREAM, .03);
    sticker(g, 'CAB DRIVER', 730, 790, 66, seg(t, T.cabW, T.cabW + .2), { lx: f[0], ly: f[1] - 30, rot: .03, bg: SUN, fg: INKB, line: SUN, t: t });
    fadeTag(g, 'JAMIE FOXX', 730, 878, seg(t, T.cabW + .1, T.cabW + .3), { align: 'center', col: CREAM });
    stamp(g, 'ONE NIGHT · L.A.', CX, 1290, 64, t, T.y2004 + .3, TEAL, INKB, -.02, T.nightW);
    g.restore(); NOREC = nr;
  }

  /* ---------- nod: OUR match board over the Jason + Lucia plate: what outlets compare; Rockstar hasn't said ---------- */
  function arrowLR(g, x, y, w) { g.strokeStyle = CREAM; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x + w / 2, y); g.moveTo(x - w / 2 + 16, y - 14); g.lineTo(x - w / 2, y); g.lineTo(x - w / 2 + 16, y + 14); g.moveTo(x + w / 2 - 16, y - 14); g.lineTo(x + w / 2, y); g.lineTo(x + w / 2 - 16, y + 14); g.stroke(); }
  var PL = { x: 90, y: 466, w: 405, h: 690 }, PR = { x: 585, y: 466, w: 405, h: 690 };
  function inner(P) { return { x: P.x + 12, y: P.y + 84, w: P.w - 24, h: 372 }; }
  function lerpBox(A, B, k) { return { x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k), w: lerp(A.w, B.w, k), h: lerp(A.h, B.h, k) }; }
  /* draw fn (which paints in src-box coordinates) cover-fitted into box B, clipped */
  function inBox(g, B, src, fn) {
    var sc = Math.max(B.w / src.w, B.h / src.h);
    g.save(); rr(g, B.x, B.y, B.w, B.h, 14); g.clip(); g.fillStyle = '#06070f'; g.fillRect(B.x, B.y, B.w, B.h);
    g.translate(B.x + B.w / 2, B.y + B.h / 2); g.scale(sc, sc); g.translate(-(src.x + src.w / 2), -(src.y + src.h / 2));
    var r = fn(); g.restore();
    return function (p) { return [B.x + B.w / 2 + (p[0] - src.x - src.w / 2) * sc, B.y + B.h / 2 + (p[1] - src.y - src.h / 2) * sc]; };
  }
  function panelCard(g, P, head, col, hk) {
    rr(g, P.x + 12, P.y + 16, P.w, P.h, 22); g.fillStyle = 'rgba(0,0,0,.45)'; g.fill();
    rr(g, P.x, P.y, P.w, P.h, 22); g.fillStyle = 'rgba(16,18,28,.96)'; g.fill(); g.lineWidth = 4; g.strokeStyle = 'rgba(255,241,220,.35)'; g.stroke();
    g.fillStyle = col; g.fillRect(P.x + 24, P.y + 74, P.w - 48, 4);
    if (hk > 0) { var nr = NOREC; NOREC = nr || hk < .999; T2(g, head, P.x + P.w / 2, P.y + 42, 54, { col: CREAM, max: Math.min(P.w - 40, 2 * (925 - P.x - P.w / 2)), a: hk }); NOREC = nr; }
  }
  function nodBeat(g, t) {
    var a = T.nodCut, mk = eio(seg(t, a, a + .5)), out = seg(t, WIPES[3] + WIPE_A - .02, WIPES[3] + WIPE_A + .01), nr = NOREC; NOREC = nr || mk < .999;
    g.save(); g.globalAlpha *= 1 - out;
    /* left: the movie card itself shrinks into the MOVIE panel, so the board is never empty */
    var lk = seg(t, a + .2, a + .45);
    if (lk > 0) { g.save(); g.globalAlpha *= lk; panelCard(g, PL, 'COLLATERAL (2004)', CORAL, seg(t, a + .35, a + .5)); g.restore(); }
    var LB = lerpBox(MB, inner(PL), mk);
    frameBox(g, LB, { edge: '#2d3550' });
    var mapL = inBox(g, LB, lerpBox(MB, { x: MB.x + 140, y: MB.y + 30, w: 620, h: 620 }, mk), function () { return cabScene(g, t); });
    fadeTag(g, 'OUR DRAWING', PL.x + 24, inner(PL).y + inner(PL).h - 34, seg(t, a + .45, a + .6), { col: CREAM, bg: 'rgba(16,18,28,.9)' });
    /* right: the GAME panel slides in with our drawing of the stranger at Jason's sedan */
    var rk = eo(seg(t, a + .05, a + .5));
    g.save(); g.translate((1 - rk) * 640, 0);
    panelCard(g, PR, 'GAME · GTA 6', SUN, seg(t, a + .5, a + .65));
    var RB = inner(PR); frameBox(g, RB, { edge: '#2d3550' });
    inBox(g, RB, { x: 340, y: 600, w: 680, h: 664 }, function () { endDrawing(g, t, 1, { panel: true }); });
    fadeTag(g, 'OUR DRAWING', PR.x + 24, RB.y + RB.h - 34, seg(t, a + .5, a + .65), { col: CREAM, bg: 'rgba(16,18,28,.9)' });
    g.restore();
    /* the pairs, landing after the panels settle */
    var r1 = seg(t, a + .5, a + .7), r2 = seg(t, a + .75, a + .95);
    if (r1 > 0) { g.save(); g.globalAlpha *= clamp(r1 * 3, 0, 1); arrowLR(g, 540, 1012, 64); g.restore(); }
    sticker(g, 'HITMAN', 292, 1012, 58, r1, { rot: -.02, bg: CORAL, fg: CREAM, t: t });
    sticker(g, 'STRANGER', 787, 1012, 58, r1, { rot: .02, bg: CREAM, fg: INKB, t: t });
    if (r2 > 0) { g.save(); g.globalAlpha *= clamp(r2 * 3, 0, 1); arrowLR(g, 540, 1100, 64); g.restore(); }
    sticker(g, 'CAB DRIVER', 292, 1100, 58, r2, { rot: -.02, bg: SUN, fg: INKB, t: t });
    sticker(g, 'JASON', 787, 1100, 58, r2, { rot: .02, bg: CREAM, fg: INKB, t: t });
    fadeTag(g, 'OUTLETS CALL IT "A NOD"', CX, 1214, seg(t, a + .3, a + .5) , { align: 'center', col: CREAM, bg: 'rgba(16,18,28,.94)', edge: TEAL });
    stamp(g, "ROCKSTAR HASN'T SAID", CX, 1318, 68, t, a + .6, CORAL, CREAM, .02, T.rsW);
    g.restore(); NOREC = nr;
  }

  /* ---------- end: OUR DRAWING of frame 0: the silver sedan, the passenger door open, a man in a suit at it ---------- */
  function endDrawing(g, t, k, o) {
    var B = HOOKB; o = o || {};
    g.save(); g.globalAlpha *= k;
    if (!o.panel) frameBox(g, B);
    g.save(); rr(g, B.x, B.y, B.w, B.h, 14); g.clip();
    /* a street in profile: wall, sidewalk, curb, road */
    g.fillStyle = '#3d4250'; g.fillRect(B.x, B.y, B.w, 1030 - B.y);
    for (var wi = 0; wi < 5; wi++) { rr(g, B.x + 40 + wi * 190, B.y + 60, 120, 170, 6); g.fillStyle = wi === 2 ? '#7a6440' : '#2c303b'; g.fill(); rr(g, B.x + 40 + wi * 190, B.y + 300, 120, 170, 6); g.fillStyle = '#2c303b'; g.fill(); }
    g.fillStyle = '#666a73'; g.fillRect(B.x, 1030, B.w, 60); g.fillStyle = '#7a7e87'; g.fillRect(B.x, 1088, B.w, 8);
    g.fillStyle = '#4a4e57'; g.fillRect(B.x, 1096, B.w, B.y + B.h - 1096);
    /* Jason's silver sedan in profile, facing right, its rear door swung open toward us */
    var cy = 2 * Math.sin(TAU * t / 1.6);
    g.save(); g.translate(0, cy);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(740, 1194, 300, 18, 0, 0, TAU); g.fill();
    g.fillStyle = SILVER; g.beginPath(); g.moveTo(470, 1150); g.lineTo(470, 1072); g.lineTo(500, 1050); g.lineTo(565, 1044); g.lineTo(615, 962); g.lineTo(830, 958); g.lineTo(892, 1040); g.lineTo(988, 1058); g.lineTo(1010, 1098); g.lineTo(1006, 1150); g.closePath(); g.fill();
    g.fillStyle = '#9ea2ab'; g.fillRect(470, 1112, 536, 8);
    /* the door opening: the dark back seat inside */
    g.fillStyle = '#15161b'; g.beginPath(); g.moveTo(574, 1046); g.lineTo(618, 972); g.lineTo(704, 970); g.lineTo(704, 1146); g.lineTo(574, 1146); g.closePath(); g.fill();
    rr(g, 590, 1060, 100, 60, 10); g.fillStyle = '#2a2c34'; g.fill();
    g.fillStyle = '#2b3240'; g.beginPath(); g.moveTo(716, 970); g.lineTo(824, 968); g.lineTo(876, 1040); g.lineTo(716, 1042); g.closePath(); g.fill();
    g.strokeStyle = '#8d919a'; g.lineWidth = 3; g.beginPath(); g.moveTo(712, 966); g.lineTo(712, 1148); g.moveTo(880, 1044); g.lineTo(880, 1148); g.stroke();
    g.fillStyle = '#e2332c'; g.fillRect(470, 1068, 14, 30); g.fillStyle = '#f1e9c8'; g.fillRect(994, 1072, 14, 20);
    [530, 905].forEach(function (wx) { disc(g, wx, 1150, 46, '#0d0d10'); disc(g, wx, 1150, 20, '#8b8f99'); });
    /* the open rear door: hinged at its front edge, swung out toward the viewer (it reads wider at the free edge) */
    var dk = 1 + .03 * Math.sin(TAU * t / 2.3);
    g.save(); g.translate(704, 0); g.scale(dk, 1);
    g.fillStyle = '#b3b7c0'; g.beginPath(); g.moveTo(0, 968); g.lineTo(0, 1150); g.lineTo(-128, 1196); g.lineTo(-128, 926); g.closePath(); g.fill();
    g.fillStyle = '#2b3240'; g.beginPath(); g.moveTo(-6, 976); g.lineTo(-6, 1040); g.lineTo(-120, 1046); g.lineTo(-120, 940); g.closePath(); g.fill();
    g.fillStyle = '#7d818a'; g.fillRect(-100, 1068, 34, 8);
    g.restore();
    g.restore();
    /* the man in the suit at the door */
    var mx = 420, my = 980, st = 6 * Math.sin(TAU * t / 2.3);
    g.save(); g.translate(mx, 1192); g.scale(.82, .82); g.translate(-mx, -1192);
    g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(mx, my + 206, 90, 16, 0, 0, TAU); g.fill();
    /* legs mid-step, shoes */
    g.strokeStyle = '#161b28'; g.lineWidth = 34; g.lineCap = 'round';
    g.beginPath(); g.moveTo(mx - 24, my + 50); g.lineTo(mx - 34 - st, my + 192); g.stroke();
    g.beginPath(); g.moveTo(mx + 24, my + 50); g.lineTo(mx + 40 + st, my + 188); g.stroke();
    g.fillStyle = '#07080b'; rr(g, mx - 66 - st, my + 186, 52, 18, 8); g.fill(); rr(g, mx + 26 + st, my + 182, 52, 18, 8); g.fill();
    /* jacket with lapels, white shirt, dark tie */
    g.fillStyle = SUIT; g.beginPath(); g.moveTo(mx - 58, my - 104); g.quadraticCurveTo(mx, my - 122, mx + 58, my - 104); g.lineTo(mx + 66, my + 70); g.lineTo(mx - 66, my + 70); g.closePath(); g.fill();
    g.fillStyle = '#e9e6df'; g.beginPath(); g.moveTo(mx - 18, my - 112); g.lineTo(mx + 18, my - 112); g.lineTo(mx, my - 40); g.closePath(); g.fill();
    g.fillStyle = '#0d0f16'; g.beginPath(); g.moveTo(mx - 5, my - 106); g.lineTo(mx + 5, my - 106); g.lineTo(mx + 8, my - 52); g.lineTo(mx, my - 42); g.lineTo(mx - 8, my - 52); g.closePath(); g.fill();
    g.strokeStyle = '#2c3448'; g.lineWidth = 5; g.beginPath(); g.moveTo(mx - 20, my - 110); g.lineTo(mx - 6, my - 20); g.moveTo(mx + 20, my - 110); g.lineTo(mx + 6, my - 20); g.stroke();
    /* the arm reaching to the open door's edge */
    g.strokeStyle = SUIT; g.lineWidth = 28; g.lineCap = 'round'; g.beginPath(); g.moveTo(mx + 44, my - 86); g.quadraticCurveTo(mx + 120, my - 44, mx + 176, my - 54); g.stroke();
    disc(g, mx + 186, my - 54, 14, '#a36d4e');
    /* head: skin, short dark hair, sunglasses with a glint */
    g.fillStyle = '#a36d4e'; g.fillRect(mx - 12, my - 132, 24, 22);
    g.beginPath(); g.ellipse(mx, my - 160, 34, 42, 0, 0, TAU); g.fill();
    g.fillStyle = '#1a1714'; g.beginPath(); g.ellipse(mx, my - 182, 36, 26, 0, Math.PI, TAU); g.fill(); g.fillRect(mx - 36, my - 186, 72, 10);
    g.fillStyle = '#07080b'; rr(g, mx - 30, my - 170, 27, 16, 6); g.fill(); rr(g, mx + 3, my - 170, 27, 16, 6); g.fill(); g.fillRect(mx - 5, my - 166, 10, 4);
    g.fillStyle = 'rgba(255,241,220,.6)'; g.fillRect(mx - 24, my - 166, 10, 3); g.fillRect(mx + 9, my - 166, 10, 3);
    g.restore();
    g.restore();
    g.restore();
  }
  function endBeat(g, t) {
    var a = WIPES[3], k = eo(seg(t, a - WIPE_A, a + .2)), nr = NOREC; NOREC = nr || k < .999;
    var out = seg(t, T.seamIn, T.seamIn + .12);
    g.save(); g.globalAlpha *= 1 - out;
    endDrawing(g, t, k);
    fadeTag(g, 'OUR DRAWING', HOOKB.x + 40, HOOKB.y + HOOKB.h - 46, k, { col: CREAM });
    titleTop(g, t, seg(t, a - .2, a), ['STAY IN', 'THE CAR?']);
    g.restore(); NOREC = nr;
  }

  /* beats by time range: [from, to, fn]; in a wiper window the old range and the new range both draw */
  var BEATS = [];
  function props(g, t, ts) {
    for (var i = 0; i < BEATS.length; i++) { var b = BEATS[i]; if (ts >= b[0] && ts < b[1]) b[2](g, t); }
    if (ts >= T.seamIn) { var sk = eio(seg(t, T.seamIn + .02, T.seamIn + .14)); hookCard(g, t, sk, { still: true }); titleTop(g, t, sk); }
    if (ts < WIPES[0]) titleTop(g, t, 1);
  }

  /* CAPTIONS: navy tape near the top of the safe box, phrase by phrase (hook, borrow and end have their own boards) */
  var BREAK = {}, SPLIT = { plot: ['hitman', 'driver'], where: ['park,'] };
  var CAPS = (function () {
    var outc = [];
    VO.lines.forEach(function (l) {
      if (l.id === 'hook' || l.id === 'end' || l.id === 'borrow') return;
      var cur = [], ws = l.words;
      ws.forEach(function (w, i) { cur.push(w); if ((/[.?!]["”]?$/.test(w.w) || (SPLIT[l.id] || []).indexOf(w.w.toLowerCase()) >= 0) && i < ws.length - 1) { cur.id = l.id; outc.push(cur); cur = []; } });
      if (cur.length) { cur.id = l.id; outc.push(cur); }
    });
    outc = outc.filter(function (ws) { return !(ws.id === 'red' && ws.length === 1 && /^now/i.test(ws[0].w)); });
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
    var nx = CAPS[ci + 1], ns = nx ? nx.s : WIPES[3];
    var end = Math.min(c0.t1 + .55, ns, WIPES[3] - .25);
    var s0 = c0.s; for (var bj = 0; bj < CUTS.length; bj++) if (CUTS[bj] > c0.s - .3 && CUTS[bj] < c0.s + .3) s0 = Math.max(s0, CUTS[bj] + .25);
    if (t < s0) return;
    for (var bi = 0; bi < CUTS.length; bi++) if (CUTS[bi] > s0 + .2) { end = Math.min(end, CUTS[bi] - .25); break; }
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
     ===================================================================================================== */
  var POSTERMODE = false, STAGEC = '#0b0d14';
  function stage(g) { g.fillStyle = STAGEC; g.fillRect(0, 0, W, H); }
  function railClip(g) { g.beginPath(); if (LIVE2.clip) g.rect(-40, 0, W + 80, BY1 + 20); else g.rect(-500, -500, 2080, BY1 + 520); g.clip(); }
  function plateLayer(g, t, ts) {
    var u = CLIP.activePlate(ts);
    if (!u) return;
    var k = seg(ts, u.t0, u.t0 + .2) * (1 - seg(ts, u.t1 - .2, u.t1));
    var dx = -50 * seg(ts, u.t0, u.t1);
    g.save(); g.globalAlpha = k; g.translate(dx, 0); CLIP.plate(g, ts, -30, 0, W + 110, DASHY + 40, { dim: .55, blur: 3 }); g.restore();
  }
  function scene(g, t, ts) {
    if (LIVE2.bg) { g.drawImage(BG, 0, 0); glassLife(g, t); plateLayer(g, t, ts); }
    g.save(); railClip(g); props(g, t, ts); g.restore();
  }
  function frame(g, t) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    stage(g);
    var c = activeWipe(t);
    if (c === null || !LIVE2.bg) scene(g, t, t);
    else {
      scene(g, t, c - .001);
      var ang = wipeAng(t, c);
      if (ang < -.001) {
        g.save(); g.beginPath(); g.moveTo(PIV[0], PIV[1]); g.arc(PIV[0], PIV[1], 2600, ang, 0.02); g.closePath(); g.clip();
        var nr = NOREC; NOREC = true; stage(g); scene(g, t, c + .001); NOREC = nr; g.restore();
      }
    }
    if (!POSTERMODE && LIVE.text) { captions(g, t); }
    if (LIVE2.bg) { if (c !== null) wiperArm(g, wipeAng(t, c)); setFG(g, t); nodTag(g, t); }
    if (POSTERMODE) posterHead(g);
    if (LIVE.grain && NOISE && LIVE2.bg) { g.globalAlpha = .05; g.globalCompositeOperation = 'overlay'; var o = Math.floor(t * 24) * 37 % 256; g.fillStyle = g.createPattern(NOISE, 'repeat'); g.translate(-o, -o); g.fillRect(o, o, W, H); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  }
  /* poster: TOM CRUISE'S *COLLATERAL* / IN GTA 6? (Collateral slanted: Archivo has no italic loaded, so a 12° skew) */
  function posterHead(g) {
    var p1 = "TOM CRUISE'S ", p2 = 'COLLATERAL', px = 104, w1, w2;
    for (;;) { w1 = tw(p1, px); w2 = tw(p2, px); if (w1 + w2 <= 770 || px <= 60) break; px -= 2; }
    var x0 = 100, y = 196;
    T2(g, p1, x0, y, px, { align: 'left', col: CREAM, stroke: 10, scol: '#0b0d14' });
    g.save(); g.translate(x0 + w1, y); g.transform(1, 0, -.21, 1, 0, 0); T2(g, p2, 0, 0, px, { align: 'left', col: CORAL, stroke: 10, scol: '#0b0d14' }); g.restore();
    T2(g, 'IN GTA 6?', CX, y + 128, 124, { col: SUN, max: 820, stroke: 10, scol: '#0b0d14' });
  }
  function TEXTS(t) {
    var o = [];
    function Tx(id, text, a, b) { if (t >= a && t < b) o.push({ id: id, text: text, x0: 0, y0: 0, x1: 0, y1: 0 }); }
    var w0 = WIPES[0], w1 = WIPES[1], w2 = WIPES[2], w3 = WIPES[3], e = .12;
    Tx('q1', 'WHO JUST', 0, w0); Tx('q2', 'GOT IN?', 0, w0);
    Tx('q1', 'WHO JUST', T.seamIn + .1, DUR + 1); Tx('q2', 'GOT IN?', T.seamIn + .1, DUR + 1);
    Tx('gta', 'GTA 6', .5, w0);
    Tx('str', 'A STRANGER.', T.strW + .15, w0);
    Tx('suit', 'IN A SUIT.', T.suitW + .02, w0 + .05);
    Tx('says', 'HE SAYS:', w0, T.redCut);
    Tx('bq', 'JASON. I NEED TO BORROW YOU FOR A BIT.', w0 - .15, T.redCut);
    Tx('sub', 'OUR CARD · GAME SUBTITLE', w0, w1 + e);
    Tx('mv', 'A TOM CRUISE NOD?', T.tagIn + .1, w2 + .1);
    Tx('rq', 'PICK A RED LIGHT AND RUN IT. NOW.', T.redCut - .1, w1 + e);
    Tx('o2', 'THEN', w1 + .15, T.luciaCut + .1);
    Tx('hp', 'HARBORSIDE PARK', T.harbW + .05, T.luciaCut + .1);
    Tx('vb', 'VICE BEACH', w1, T.luciaCut + .1);
    Tx('ourmap', 'OUR DRAWING', w1 + .1, T.luciaCut + .1);
    Tx('o3', 'NEXT', T.luciaCut + .2, w2 + e);
    Tx('lucia', 'LUCIA', T.luciaCut + .2, w2 + e);
    Tx('btn', 'DECLINE   ACCEPT', T.luciaCut + .2, w2 + e);
    Tx('ign', 'IGNORE HER', T.tellsW + .05, w2 + e);
    Tx('ourc', 'OUR CARD · MOVIE   OUR DRAWING', w2 + .1, T.nodCut + .1);
    Tx('coll', 'COLLATERAL', T.collW + .1, T.nodCut + .1);
    Tx('yr', '2004 · DIR. MICHAEL MANN', T.y2004 + .1, T.nodCut + .1);
    Tx('ngt', 'ONE NIGHT · L.A.', T.y2004 + .4, T.nodCut + .1);
    Tx('tom', 'TOM CRUISE', T.tomW + .1, T.nodCut + .1);
    Tx('hit', '= HITMAN', T.hitW + .1, T.nodCut + .1);
    Tx('cab', 'CAB DRIVER', T.cabW + .1, T.nodCut + .1);
    Tx('jf', 'JAMIE FOXX', T.cabW + .15, T.nodCut + .1);
    Tx('cmp', 'COLLATERAL (2004)', T.nodCut + .4, w3 + e); Tx('cmp2', 'GAME · GTA 6', T.nodCut + .6, w3 + e);
    Tx('ourb', 'OUR DRAWING', T.nodCut + .6, w3 + e);
    Tx('r1', 'HITMAN ↔ STRANGER', T.nodCut + .6, w3 + e);
    Tx('r2', 'CAB DRIVER ↔ JASON', T.nodCut + .85, w3 + e);
    Tx('nod', 'OUTLETS CALL IT "A NOD"', T.nodCut + .4, w3 + e);
    Tx('rs', "ROCKSTAR HASN'T SAID", T.nodCut + .65, w3 + e);
    Tx('fin1', 'STAY IN', w3 - .1, T.seamIn + .1); Tx('fin2', 'THE CAR?', w3 - .1, T.seamIn + .1);
    Tx('ourd', 'OUR DRAWING', w3 - .1, T.seamIn + .1);
    return o;
  }

  /* ---------- times, clips and sound events, all from the voice ---------- */
  function vOn(t, win) { var best = t; if (window.VAD) for (var i = 0; i < window.VAD.length; i++) { var a = window.VAD[i][0]; if (a >= t - .05 && a <= t + (win || .6)) { best = a; break; } } return best; }
  function GU(id, t, type, tol, gain, m, under) { G(id, t, type, tol, gain, m); if (!EV.some(function (e) { return e.id === id; })) U_(id, t, type, under == null ? .45 : under); return GT[id]; }
  function initTimes() {
    T.ringS = at('hook', 'stranger'); T.strW = at('hook', 'just'); T.suitW = at('hook', 'got'); T.carW = at('hook', 'car');
    WIPES = [start('borrow') - .4, start('where'), start('movie') + .3, start('end') - .3];
    T.saysW = at('borrow', 'says'); T.jasonW = vOn(at('borrow', 'jason'), .3);
    T.bClip = WIPES[0] + WIPE_A + .48; T.redCut = start('red') - .25;
    T.rClip = T.redCut + .5; T.runW = at('red', 'run'); T.redW = vOn(at('red', 'red'), .15); T.nowW = vOn(at('red', 'now'), .15); T.runCut = at('red', 'light') + .05;
    T.sendsW = at('where', 'sends'); T.harbW = at('where', 'harborside'); T.parkW = at('where', 'park'); T.viceW = at('where', 'vice'); T.beachW = at('where', 'beach');
    T.luciaCut = start('lucia') + .1; T.callsW = at('lucia', 'calls'); T.ignW = at('lucia', 'ignore'); T.tellsW = at('lucia', 'tells'); T.herW = at('lucia', 'her');
    T.collW = at('movie', 'collateral'); T.y2004 = at('movie', '2004');
    T.tomW = at('plot', 'tom'); T.hitW = at('plot', 'hitman'); T.cabW = at('plot', 'cab'); T.nightW = at('plot', 'night');
    T.nodCut = start('nod') - .15; T.nodW = at('nod', 'nod'); T.rsW = vOn(at('nod', 'rockstar'), .2); T.saidW = at('nod', 'said');
    T.stayW = at('end', 'stay'); T.carW2 = at('end', 'car');
    T.seamIn = DUR - .3;
    T.tagIn = 1.95; T.famW = at('movie', 'familiar'); T.testW = at('red', 'test'); T.mArr = T.bClip + .26;
    BEATS = [[0, WIPES[0], hookBeat], [WIPES[0], T.redCut, borrowBeat], [T.redCut - .15, WIPES[1], redBeat], [WIPES[1], T.luciaCut + .2, whereBeat],
      [T.luciaCut, WIPES[2], luciaBeat], [WIPES[2], T.nodCut + .2, movieBeat], [T.nodCut, WIPES[3], nodBeat], [WIPES[3], T.seamIn + .15, endBeat]];
    CLIP.reset();
    var hEnd = WIPES[0] + WIPE_A, hs = Math.floor((1.26 - .5) / hEnd * 100) / 100;
    U.hook = CLIP.use('door', 0, hEnd, { from: .5, speed: hs, zoom: [1, 1], note: 'hook: @Testyment 4.48 s, slowed: the man in the dark suit opens Jason\'s passenger door; ringed on "stranger", A STRANGER. IN A SUIT. pinned to him by 1.1 s, under WHO JUST GOT IN?' });
    U.borrow = CLIP.use('borrow', T.bClip, T.redCut, { from: 0, speed: 1, zoom: [1, 1], note: 'borrow: the car pulls away with him (17.15 s); the game subtitle ringed small, our card re-types "Jason. I need to borrow you for a bit." word for word' });
    U.run = CLIP.use('runit', T.rClip, WIPES[1] + WIPE_A, { from: 0, speed: Math.min(1, Math.floor(2.66 / (WIPES[1] + WIPE_A - T.rClip) * 100) / 100), zoom: [1, 1], note: 'red: ORDER 1; the game subtitle ringed, our card re-types "Pick a red light and run it. Now." big; our traffic light turns red on "red"' });
    U.seam = CLIP.use('door', T.seamIn, DUR + .02, { from: .5, freeze: 0, zoom: [1, 1], note: 'loop seam: the frame-0 frame of the door clip returns under WHO JUST GOT IN?' });
    CLIP.use('p3drive', WIPES[1], T.luciaCut, { plate: true, from: 0, speed: 1, zoom: [1.08, 1.0], focus: [.55, .45], note: 'background plate: Lucia drives (13:36), dimmed .55 under our map' });
    CLIP.use('p2car', T.luciaCut, WIPES[2], { plate: true, from: .3, speed: 1, zoom: [1.06, 1.0], focus: [.6, .4], note: 'background plate: Jason and Lucia in the car (13:21), dimmed .55 under our phone' });
    CLIP.use('p1car', T.nodCut, WIPES[3] + WIPE_A, { plate: true, from: 0, speed: 1, zoom: [1.06, 1.0], focus: [.4, .4], note: 'background plate: Jason and Lucia in the car (13:17), dimmed .55 under our match board' });
    /* sound: hits in the voice's pauses where there is one, else quiet under the words */
    G('h0', .02, 'thud', .1, .8, .02);
    U_('gta', .35, 'tick', .4);
    U_('ring', T.ringS, 'tick', .45);
    U_('str', T.strW, 'stamp', .4);
    U_('suit', T.suitW, 'stamp', .25);
    U_('clap', T.tagIn + .2, 'tick', .4);
    U_('mir', T.mArr, 'tick', .35);
    U_('test', T.testW, 'tick', .4);
    WIPES.forEach(function (c, i) { GU('w' + i, c - WIPE_A + .02, 'wipe', .25, .8, .02, .5); });
    GU('says', T.saysW, 'tick', .2, .5, .02);
    GU('bclip', T.bClip, 'thud', .25, .6, .02);
    U_('jas', T.jasonW, 'tick', .35);
    GU('o1', T.redCut + .02, 'stamp', .25, .6, .02);
    GU('rclip', T.rClip, 'tick', .25, .5, .02);
    U_('light', T.redW, 'ding', .45);
    GU('now', T.nowW + .02, 'tick', .3, .6, .02);
    U_('o2', WIPES[1] + .1, 'stamp', .4);
    U_('pin', T.harbW + .3, 'thud', .45);
    U_('park', T.parkW, 'tick', .4); U_('vice', T.viceW, 'tick', .4);
    GU('ph', T.luciaCut + .05, 'thud', .25, .6, .02);
    GU('buzz1', T.callsW + .3, 'buzz', .35, .7, .02);
    U_('buzz2', T.callsW + 1.2, 'buzz', .4);
    U_('decl', T.ignW, 'tick', .45);
    GU('ign', T.tellsW, 'stamp', .3, .6, .02);
    U_('coll', T.collW, 'slam', .5);
    U_('yr', T.y2004, 'tick', .4);
    U_('tom', T.tomW, 'tick', .4); U_('hit', T.hitW, 'stamp', .4); U_('cabw', T.cabW, 'tick', .4); U_('night', T.nightW, 'stamp', .4);
    GU('board', T.nodCut + .05, 'thud', .25, .6, .02);
    U_('nodw', T.nodW, 'stamp', .25);
    GU('rs', T.rsW, 'stamp', .3, .6, .02);
    U_('stay', T.stayW, 'tick', .4);
    GU('seam', T.seamIn, 'thud', .15, .6, .02);
    CUTS = [WIPES[0], T.redCut, WIPES[1], T.luciaCut, WIPES[2], T.nodCut, WIPES[3]];
    STRESS = [at('red', 'test'), at('red', 'run'), at('red', 'red'), at('red', 'now'), at('where', 'harborside'), at('where', 'vice'), at('lucia', 'ignore'), at('movie', 'collateral'), at('movie', '2004'), at('plot', 'hitman'), at('plot', 'cab'), at('plot', 'night'), at('nod', 'nod'), at('nod', 'hasnt')];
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
    function thud(t, g) { var o = osc2('sine', 140, t, t + .22, [[t, 0], [t + .004, .4 * g], [t + .18, 0]]); o.frequency.exponentialRampToValueAtTime(55, t + .16); nband(t, t + .06, 1200, 600, .12 * g, .01 * g, .8); }
    function ding(t, g) { osc2('sine', 1175, t, t + .3, [[t, 0], [t + .003, .16 * g], [t + .26, 0]], .1); osc2('sine', 1760, t + .045, t + .3, [[t + .045, 0], [t + .048, .12 * g], [t + .28, 0]], -.1); tick(t, g * .6, 4200); }
    /* the wiper: a rubber blade dragging across glass, a squeak at the turn */
    function wipe(t, g) { nband(t, t + .4, 500, 1700, .05 * g, .09 * g, 3.5, -.2); var o = osc2('triangle', 1250, t + .28, t + .44, [[t + .28, 0], [t + .3, .05 * g], [t + .42, 0]], .2); o.frequency.linearRampToValueAtTime(1650, t + .42); }
    /* the phone on vibrate: two low buzzes */
    function buzz(t, g) { for (var b = 0; b < 2; b++) { var t0 = t + b * .22; var o = osc2('sawtooth', 150, t0, t0 + .16, [[t0, 0], [t0 + .01, .08 * g], [t0 + .14, .06 * g], [t0 + .16, 0]]); } }
    function stampS(t, g) { thud(t, g * 1.1); nband(t, t + .05, 2500, 1500, .3 * g, .02 * g, 1.1); tick(t, g, 2000); }
    function slam(t, g) { thud(t, g); tick(t, g, 1800); nband(t, t + .04, 3000, 2000, .2 * g, .02 * g, 1); }
    var LEVEL = { wipe: 5, thud: 3, tick: 2, stamp: 3, slam: 3, ding: 3, buzz: 4 };
    var TRIM = window.SFX_TRIM || {};
    var TYPE_DB = { wipe: -6, thud: -12, tick: -10, stamp: -6, slam: -8, ding: -8, buzz: -8 };
    EV.forEach(function (e) {
      /* hits under a word sit 9 dB lower (measured on the mix, jury r1: they were within 3 dB of the voice) */
      var g = (e.g == null ? 1 : e.g) * (LEVEL[e.type] || 1) * Math.pow(10, ((TRIM[e.id] || 0) + (TYPE_DB[e.type] || 0) + (e.under ? -9 : 0)) / 20);
      ({ wipe: wipe, thud: thud, tick: tick, stamp: stampS, slam: slam, ding: ding, buzz: buzz })[e.type](e.t, g);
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
    var fonts = ['900 84px Archivo', '800 84px Archivo', '700 84px Archivo', '700 40px "Geist Mono"', '400 220px "Instrument Serif"'];
    return Promise.all([CLIP.load('clips.json')].concat(fonts.map(function (f) { return document.fonts.load(f, 'Aa0?“…→+&\'×·–'); }))).then(function () { return document.fonts.ready; }).then(function () {
      BG = buildBG(); EV.length = 0; initTimes();
      window.FILM.POSTER = Math.round((WIPES[3] - .55) * 120) / 120 + 1 / 120;
      window.FILM.SHOTS = [
        { id: 'hook', name: 'GTA 6: who just got in?', t0: 0, t1: start('borrow') },
        { id: 'borrow', name: 'I need to borrow you', t0: start('borrow'), t1: start('red') },
        { id: 'red', name: 'Run a red light', t0: start('red'), t1: start('where') },
        { id: 'where', name: 'Harborside Park', t0: start('where'), t1: start('lucia') },
        { id: 'lucia', name: 'Ignore Lucia', t0: start('lucia'), t1: start('movie') },
        { id: 'movie', name: 'Collateral (2004)', t0: start('movie'), t1: start('plot') },
        { id: 'plot', name: 'A hitman and a cab driver', t0: start('plot'), t1: start('nod') },
        { id: 'nod', name: "Rockstar hasn't said", t0: start('nod'), t1: start('end') },
        { id: 'end', name: 'Would you stay in the car?', t0: start('end'), t1: DUR }];
      window.READY = true;
    });
  }
  window.FILM = { bare: function () { ctx.setTransform(1, 0, 0, 1, 0, 0); stage(ctx); }, W: W, H: H, DUR: DUR, POSTER: 0, SLUG: 'gta-collateral', SHOTS: [], init: init, render: render, frame: frame, LIVE: LIVE, LIVE2: LIVE2, T: T, GT: GT };
  window.BOUNDS_RUN = function (step) {
    BOUNDS = []; var o = {};
    for (var t = 0; t <= DUR + 1e-6; t += step || 1 / 15) { CURT = t; POSTERMODE = false; frame(ctx, t); }
    BOUNDS.forEach(function (b) { var r = o[b.text] || (o[b.text] = { text: b.text, from: b.t, to: b.t, x0: b.x0, x1: b.x1, y1: b.y1, n: 0 }); r.to = b.t; r.n++; r.x0 = Math.min(r.x0, b.x0); r.x1 = Math.max(r.x1, b.x1); r.y1 = Math.max(r.y1, b.y1); });
    BOUNDS = null; return Object.keys(o).map(function (k) { return o[k]; });
  };
  window.DUR = DUR; window.EV = EV; window.TEXTS = TEXTS; window.SCORE = SCORE; window.READY = false;
  window.render = function (t, s, sh, fps) { render(t, s, sh, fps); };
})();
