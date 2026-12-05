/* "GTA 6, Trailer 2. Half of it was gameplay.": Delta, slug gta-halfgameplay. Sources in BRIEF.md.
   One fact: Rockstar's post on X (May 7, 2025): "Grand Theft Auto VI Trailer 2 was captured entirely in-game from a
   PlayStation 5, comprised of equal parts gameplay and cutscenes." The post never says which shot is which, so no shot in
   this film is labelled gameplay or cutscene. Footage labels say only what is true of the footage: GTA 6 · TRAILER 2.
   Hero footage: one Trailer 2 shot (2:22.15-2:23.55, a man on a motorcycle as a seaplane swoops over), nobody named.
   Pure function of t. Contract: window.FILM, DUR, render(t), READY, EV, TEXTS(t), SCORE(ctx). Engine from gta-airport;
   the set (a brass coin, a paper quote card, a brass balance) and the native move (the coin flip) are new. */
(function () {
  'use strict';
  var W = 1080, H = 1920, VO = window.VO, DUR = VO.dur, CX = 510;
  var INK = '#0d0f14', CREAM = '#f3ead6', PAPER = '#efe6d2', CORAL = '#ff5b45', GOLD = '#e7b54a', GOLD2 = '#f7d98a', GOLD3 = '#a9771f', BRASS = '#c99a3c', NAVY = '#141a26', TEAL = '#4fd1c5';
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
  var BODY = { flick: .15, tick: .05, thud: .2, whoosh: .35, stamp: .15, ding: .4, flip: .3, card: .2, creak: .3 };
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
  function stamp(g, s, x, y, px, t, a, bg, fg, rot) {
    var k = seg(t, a, a + .2); if (k <= 0) return; var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.translate(x, y); var sc = lerp(1.6, 1, eo(k)) * kn(t, a + .2, .12); g.scale(sc, sc); g.globalAlpha *= clamp(k * 3, 0, 1); chip(g, s, 0, 0, px, bg, fg, { rot: rot == null ? -.03 : rot }); g.restore(); NOREC = nr;
  }
  function sticker(g, s, x, y, px, k, o) {
    if (k <= 0) return; o = o || {}; var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= clamp(k * 3, 0, 1); g.translate(x, y); var s2 = lerp(1.3, 1, eo(k)) * (o.knock ? kn(o.t, o.knock, .1) : 1); g.scale(s2, s2);
    chip(g, s, 0, 0, px, o.bg || CREAM, o.fg || INK, { rot: o.rot == null ? -.03 : o.rot }); g.restore(); NOREC = nr;
  }

  /* =====================================================================================================
     THE SET: a coin toss. Ink-navy stage, a big brass coin (GAMEPLAY with a drawn pad on one face, CUTSCENE with a drawn
     clapper on the other, same brass on both: neither side is favoured), a paper quote card taped to the stage, and a brass
     balance for "equal parts". Footage sits full width, y 300-1180, under our own chips.
     Native move: THE COIN FLIP. Between beats the coin spins edge-on across the frame and wipes to the next set.
     ===================================================================================================== */
  var HERO = { x: 0, y: 300, w: 1080, h: 880 };
  var T = {}, U = {}, BG, NOISE, FLIPS = [];

  function buildBG() {
    var c = mk(W, H), g = c.getContext('2d'), r = mulberry(2025);
    var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#171d2b'); gr.addColorStop(.6, '#10141e'); gr.addColorStop(1, '#0a0c12'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    /* felt texture: fine fibres */
    for (var k = 0; k < 9000; k++) { g.fillStyle = r() < .5 ? 'rgba(255,255,255,.022)' : 'rgba(0,0,0,.09)'; var x = r() * W, y = r() * H; g.fillRect(x, y, 1 + r() * 3, 1); }
    var lamp = g.createRadialGradient(540, 700, 40, 540, 700, 1100); lamp.addColorStop(0, 'rgba(255,214,140,.10)'); lamp.addColorStop(1, 'rgba(255,214,140,0)'); g.fillStyle = lamp; g.fillRect(0, 0, W, H);
    var vg = g.createRadialGradient(540, 860, 300, 540, 860, 1250); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    return c;
  }

  /* footage, slowed with a blend to the next source frame so 0.13-0.4x never stutters (gta-switch lesson) */
  function drawSmooth(g, t, x, y, w, h, u) {
    var c = CLIP.manifest().clips[u.clip], local = t - u.t0; if (u.freeze != null) local = Math.min(local, u.freeze);
    var s = u.from + local * u.speed, f = s * c.fps, fr = f - Math.floor(f);
    CLIP.draw(g, t, x, y, w, h, u);
    if (fr > .02 && Math.floor(f) + 1 < c.frames) {
      var u2 = {}; for (var k in u) u2[k] = u[k]; u2.from = u.from + 1 / c.fps;
      g.save(); g.globalAlpha *= fr; CLIP.draw(g, t, x, y, w, h, u2); g.restore();
    }
  }
  function footage(g, t, u, box, o) {
    o = o || {}; var tt = Math.min(t, u.t1 - 1e-3);
    g.save();
    g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(box.x, box.y + 14, box.w, box.h);
    g.beginPath(); g.rect(box.x, box.y, box.w, box.h); g.clip();
    g.filter = 'brightness(1.04) contrast(1.05) saturate(1.06)'; drawSmooth(g, tt, box.x, box.y, box.w, box.h, u); g.filter = 'none';
    /* a thin brass frame line top and bottom: the footage is a strip on the felt */
    g.fillStyle = BRASS; g.fillRect(box.x, box.y, box.w, 6); g.fillRect(box.x, box.y + box.h - 6, box.w, 6);
    if (o.chip) sticker(g, 'GTA 6 · TRAILER 2', 300, box.y + 70, 48, o.chipK == null ? 1 : o.chipK, { bg: CREAM, fg: INK, rot: -.02 });
    if (o.credit) CLIP.credit(g, u, 124, box.y + box.h - 34, '700 30px "Geist Mono", monospace');
    g.restore();
  }
  function plateLayer(g, t) {
    var u = CLIP.activePlate(t); if (!u) return;
    var k = seg(t, u.t0, u.t0 + .2) * (1 - seg(t, u.t1 - .2, u.t1));
    g.save(); g.globalAlpha = k; CLIP.plate(g, t, 0, 0, W, H, { dim: .62, blur: 3 }); g.restore();
  }

  /* ---------- the coin: ang is the flip angle (0 = GAMEPLAY face, PI = CUTSCENE face) ---------- */
  function pad(g, s) {
    g.save(); g.scale(s, s); g.fillStyle = GOLD3;
    g.beginPath(); g.moveTo(-95, -30); g.quadraticCurveTo(-95, -55, -65, -55); g.lineTo(65, -55); g.quadraticCurveTo(95, -55, 95, -30);
    g.lineTo(110, 40); g.quadraticCurveTo(115, 70, 85, 70); g.quadraticCurveTo(65, 70, 50, 40); g.lineTo(-50, 40); g.quadraticCurveTo(-65, 70, -85, 70); g.quadraticCurveTo(-115, 70, -110, 40); g.closePath(); g.fill();
    g.fillStyle = GOLD2; g.fillRect(-72, -18, 44, 14); g.fillRect(-57, -33, 14, 44);
    disc(g, 50, -22, 9, GOLD2); disc(g, 70, -2, 9, GOLD2); disc(g, 30, -2, 9, GOLD2); disc(g, 50, 18, 9, GOLD2);
    g.restore();
  }
  function clapper(g, s) {
    g.save(); g.scale(s, s); g.fillStyle = GOLD3;
    rr(g, -95, -20, 190, 100, 8); g.fill();
    g.save(); g.translate(-95, -24); g.rotate(-.22); rr(g, 0, -34, 190, 34, 6); g.fill(); g.restore();
    g.fillStyle = GOLD2; for (var i = 0; i < 4; i++) { g.save(); g.translate(-95, -24); g.rotate(-.22); g.beginPath(); g.moveTo(14 + i * 46, -34); g.lineTo(38 + i * 46, -34); g.lineTo(24 + i * 46, 0); g.lineTo(0 + i * 46, 0); g.closePath(); g.fill(); g.restore(); }
    g.fillRect(-75, 10, 150, 10); g.fillRect(-75, 36, 100, 10);
    g.restore();
  }
  function coin(g, x, y, r, ang, o) {
    o = o || {}; var c = Math.cos(ang), sy = Math.abs(c), front = c >= 0, th = r * .09;
    g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot);
    /* shadow */
    g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(14, r * 1.08 + (o.lift || 0), r * .9, r * .12, 0, 0, TAU); g.fill();
    /* edge: the rim seen when the coin tilts */
    var edge = th * Math.sqrt(1 - c * c) + 2;
    g.fillStyle = GOLD3; g.beginPath(); g.ellipse(0, edge / 2, r, r * sy + .01, 0, 0, TAU); g.fill();
    g.fillRect(-r, -edge / 2 + 0, 2 * r, edge);
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2; for (var q = -r + 8; q < r; q += 10) { g.beginPath(); g.moveTo(q, -edge / 2 + 1); g.lineTo(q, edge / 2 - 1); g.stroke(); }
    g.translate(0, -edge / 2); g.scale(1, Math.max(sy, .02));
    var fg = g.createRadialGradient(-r * .35, -r * .4, r * .1, 0, 0, r); fg.addColorStop(0, GOLD2); fg.addColorStop(.6, GOLD); fg.addColorStop(1, BRASS);
    disc(g, 0, 0, r, fg);
    g.strokeStyle = GOLD3; g.lineWidth = r * .045; g.beginPath(); g.arc(0, 0, r * .86, 0, TAU); g.stroke();
    g.strokeStyle = 'rgba(169,119,31,.6)'; g.lineWidth = 3; for (var i = 0; i < 60; i++) { var a = i / 60 * TAU; g.beginPath(); g.moveTo(Math.cos(a) * r * .9, Math.sin(a) * r * .9); g.lineTo(Math.cos(a) * r * .98, Math.sin(a) * r * .98); g.stroke(); }
    if (sy > .25 && !o.blank) {
      var nr = NOREC; NOREC = nr || sy < .97;
      if (front) { pad(g, r / 260); T2(g, 'GAMEPLAY', 0, r * .42, Math.max(36, r * .22), { col: GOLD3, max: r * 1.4 }); }
      else { g.save(); g.translate(0, -r * .1); clapper(g, r / 270); g.restore(); T2(g, 'CUTSCENE', 0, r * .42, Math.max(36, r * .22), { col: GOLD3, max: r * 1.4 }); }
      NOREC = nr;
    }
    /* shine sweep */
    g.save(); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.clip(); g.globalAlpha *= .25 * sy; g.fillStyle = '#fff'; g.rotate(-.6); g.fillRect(-r * 1.2 + (ang * 40 % (r * 2.4)), -r * 1.2, r * .18, r * 2.4); g.restore();
    g.restore();
  }
  /* a spin that slows and lands on a face at tLand (face 0 = GAMEPLAY, 1 = CUTSCENE) */
  function spinAng(t, t0, tLand, face, turns) {
    var k = seg(t, t0, tLand), e = 1 - Math.pow(1 - k, 3);
    return (face ? Math.PI : 0) + (1 - e) * (turns || 4) * TAU;
  }

  /* ---------- the coin-flip wipe (native move): the coin crosses the frame edge-on, spinning, a dark band in its wake ---------- */
  function coinWipe(g, t) {
    for (var i = 0; i < FLIPS.length; i++) {
      var c = FLIPS[i].t; if (t < c - .25 || t >= c + .25) continue;
      var k = seg(t, c - .25, c + .25), x = lerp(-260, W + 260, eio(k)), y = lerp(1180, 520, eio(k)) - 260 * Math.sin(Math.PI * k);
      g.save();
      /* the wake: a navy slab that covers the cut for 0.16 s */
      var cov = Math.sin(Math.PI * seg(t, c - .16, c + .16));
      if (cov > 0) { g.globalAlpha = cov; g.fillStyle = NAVY; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
      coin(g, x, y, 230, t * 34, { rot: -.3 + k * .6, blank: true });   /* neutral: no face is ever shown beside a shot under test */
      g.restore();
    }
  }
  function wiping(t) { for (var i = 0; i < FLIPS.length; i++) if (t > FLIPS[i].t - .27 && t < FLIPS[i].t + .27) return true; return false; }

  /* ---------- hook: the hero shot, TRAILER 2: HOW MUCH GAMEPLAY? under it, HALF slams in at 1.78 s ---------- */
  function hookBeat(g, t, seam) {
    var u = seam ? U.seam : U.hook;
    if (!seam && t >= T.coinCut) return;
    var k = seam ? eo(seg(t, T.seamIn, T.seamIn + .1)) : 1;
    g.save(); g.globalAlpha *= k;
    footage(g, t, u, HERO, { chip: !seam, chipK: seg(t, T.chipIn, T.chipIn + .15), credit: !seam && t >= 1.0 });
    var nr = NOREC; NOREC = nr || k < .999;
    T2(g, 'TRAILER 2: HOW MUCH', 112, 1250, 96, { col: CREAM, align: 'left', max: 790 });
    T2(g, 'GAMEPLAY?', 112, 1368, T.gpPx, { col: GOLD2, align: 'left', max: 790 });
    NOREC = nr;
    g.restore();
    if (!seam) stamp(g, 'HALF', T.halfX, 1366, 92, t, T.halfS, CORAL, CREAM, -.06);
  }

  /* the quote card: Rockstar's sentence (its second half, word for word, with the ellipsis), on paper taped to the felt;
     the coin spins slowly under it until the balance takes its place */
  var QUOTE = ['“…captured entirely in-game', 'from a PlayStation 5,', 'comprised of equal parts', 'gameplay and cutscenes.”'];
  var CARD = { x: 110, y: 340, w: 800, h: 480 }, HL = {};
  function cardBeat(g, t) {
    if (t < T.cardIn - .05 || t >= T.dipIn) return;
    var k = eo(seg(t, T.cardIn, T.cardIn + .35)), nr = NOREC; NOREC = nr || k < .999;
    var X = CARD.x, Y = CARD.y, Wd = CARD.w, Hd = CARD.h;
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1);
    g.translate(0, (1 - k) * 700);
    /* "Equal parts": the card steps back (0.85x, up 60 px) so the balance has room, and the four words get an ink marker */
    var sk = eio(seg(t, T.scaleIn, T.scaleIn + .35));
    g.translate(CX, Y + Hd / 2 - 60 * sk); g.scale(1 - .15 * sk, 1 - .15 * sk); g.rotate(-.02 + .005 * Math.sin(TAU * t / 3.3)); g.translate(-CX, -(Y + Hd / 2));
    rr(g, X + 12, Y + 22, Wd, Hd, 10); g.fillStyle = 'rgba(0,0,0,.5)'; g.fill();
    rr(g, X, Y, Wd, Hd, 10); g.fillStyle = PAPER; g.fill();
    g.fillStyle = 'rgba(231,181,74,.75)'; g.save(); g.translate(X + 70, Y + 4); g.rotate(-.5); g.fillRect(-70, -20, 140, 40); g.restore();
    g.save(); g.translate(X + Wd - 70, Y + 4); g.rotate(.5); g.fillRect(-70, -20, 140, 40); g.restore();
    M2(g, 'ROCKSTAR GAMES ON GTA VI TRAILER 2', X + 44, Y + 62, 36, { col: 'rgba(13,15,20,.8)', ls: 0 });
    M2(g, 'POST ON X · MAY 7, 2025', X + 44, Y + 112, 36, { col: '#c8392b', ls: 1 });
    g.fillStyle = 'rgba(13,15,20,.2)'; g.fillRect(X + 44, Y + 146, Wd - 88, 4);
    QUOTE.forEach(function (q, i) {
      var qy = Y + 212 + i * 74, qo = { col: INK, align: 'left', max: Wd - 88, st: 'condensed' };
      T2(g, q, X + 44, qy, 62, qo);
      var hl = HL[i]; if (!hl) return;
      var hk = eio(seg(t, hl.a, hl.b)); if (hk <= 0) return;
      /* the same size T2 settled on for this line, so the marker sits exactly on the words */
      g.save(); cond(g, 'condensed'); var px = 62; font(g, px, 900); ls(g, 1);
      while (g.measureText(q).width > Wd - 88 && px > 36) { px -= 2; font(g, px, 900); }
      var x0 = X + 44 + (hl.pre ? g.measureText(hl.pre).width : 0), wsub = g.measureText(hl.sub).width; unst(g); g.restore();
      var rx = x0 - 8, ry = qy - px * .56, rw = (wsub + 10) * hk, rh = px * 1.12;
      g.save(); rr(g, rx, ry, rw, rh, 6); g.fillStyle = INK; g.fill(); g.clip();
      T2(g, q, X + 44, qy, 62, { col: PAPER, align: 'left', max: Wd - 88, st: 'condensed' }); g.restore();
    });
    g.restore(); NOREC = nr;
    /* the coin under the card, slow spin, until the balance arrives */
    var ck = seg(t, T.cardIn + .3, T.cardIn + .6) * (1 - seg(t, T.scaleIn - .2, T.scaleIn + .05));
    if (ck > 0) { nr = NOREC; NOREC = nr || ck < .999; g.save(); g.globalAlpha *= ck; coin(g, CX, 1080 - 120 * seg(t, T.scaleIn - .2, T.scaleIn + .05), 190, (t - T.cardIn) * TAU * .45, { lift: 20 }); g.restore(); NOREC = nr; }
  }

  /* equal parts: a brass balance under the card swings and settles level, GAMEPLAY and CUTSCENES on the pans */
  function scaleBeat(g, t) {
    if (t < T.scaleIn - .02 || t >= T.dipIn) return;
    var k = eo(seg(t, T.scaleIn, T.scaleIn + .3)), nr = NOREC; NOREC = nr || k < .999;
    var u = t - T.scaleIn, tilt = .28 * Math.exp(-u * 1.8) * Math.cos(u * 6.5);
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1); g.translate(0, (1 - k) * 300);
    var px = CX, py = 930;
    g.fillStyle = BRASS; rr(g, px - 12, py, 24, 300, 8); g.fill();
    g.fillStyle = GOLD3; rr(g, px - 150, py + 290, 300, 34, 12); g.fill();
    disc(g, px, py, 26, GOLD);
    g.save(); g.translate(px, py); g.rotate(tilt); g.fillStyle = GOLD; rr(g, -290, -11, 580, 22, 10); g.fill(); g.restore();
    [-1, 1].forEach(function (sd) {
      var ex = px + sd * 280 * Math.cos(tilt), ey = py + sd * 280 * Math.sin(tilt);
      g.strokeStyle = GOLD3; g.lineWidth = 4; g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex - 95, ey + 190); g.moveTo(ex, ey); g.lineTo(ex + 95, ey + 190); g.stroke();
      g.fillStyle = GOLD; g.beginPath(); g.moveTo(ex - 115, ey + 190); g.lineTo(ex + 115, ey + 190); g.quadraticCurveTo(ex + 95, ey + 250, ex, ey + 250); g.quadraticCurveTo(ex - 95, ey + 250, ex - 115, ey + 190); g.closePath(); g.fill();
      sticker(g, sd < 0 ? 'GAMEPLAY' : 'CUTSCENES', sd < 0 ? 250 : 770, ey + 150, 48, seg(t, T.scaleIn + .05, T.scaleIn + .2), { bg: CREAM, fg: INK, rot: sd * .03 });
    });
    g.restore(); NOREC = nr;
  }

  /* dip: the coin goes up and never lands; WHICH IS WHICH? */
  function dipBeat(g, t) {
    if (t < T.dipIn - .02 || t >= T.heroIn) return;
    var u = t - T.dipIn, k = eo(seg(t, T.dipIn, T.dipIn + .3)), nr = NOREC;
    /* tossed from where the wipe coin crosses (y ~600) and up, so it clears WHICH IS by 100+ px; its shadow stays on the felt above the words */
    var y = 600 - 180 * Math.sin(Math.min(u, 1.2) / 1.2 * Math.PI / 2) + 18 * Math.sin(u * 5);
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1);
    coin(g, CX, y, 260, u * TAU * 1.6, { lift: 930 - y - 260 * 1.08, rot: .1 * Math.sin(u * 2) });
    NOREC = nr || seg(t, T.dipIn - .05, T.dipIn + .1) < .999;
    var wk = seg(t, T.dipIn - .05, T.dipIn + .1);
    if (wk > 0) { g.save(); g.globalAlpha *= wk; T2(g, 'WHICH IS', CX, 1050, 110, { col: CREAM }); T2(g, 'WHICH?', CX, 1165, 110, { col: CORAL }); g.restore(); }
    NOREC = nr;
    g.restore();
  }

  /* hero: the shot, slowed; the question under it; at the end GAMEPLAY / CUTSCENE tiles, both alike */
  function heroBeat(g, t) {
    if (t < T.heroIn - .02 || t >= T.endCut) return;
    var u = U.hero;
    footage(g, t, u, HERO, { chip: true, chipK: seg(t, T.heroIn + .1, T.heroIn + .25), credit: true });
  }
  function tiles(g, t, y, ta) {
    var ka = seg(t, ta, ta + .2), kb = seg(t, ta + .15, ta + .35);
    /* each tile knocks when the voice says its word: equal treatment, no winner */
    sticker(g, 'GAMEPLAY', 262, y, 62, ka, { bg: GOLD, fg: INK, rot: -.03, knock: T.gpEndW, t: t });
    sticker(g, 'CUTSCENE', 760, y, 62, kb, { bg: GOLD, fg: INK, rot: .03, knock: T.csEndW, t: t });
    if (ka > 0) T2(g, 'OR', CX, y, 54, { col: CREAM, a: ka });
  }
  /* end: the question under the shot, then the coin big, still spinning, the two tiles equal */
  /* the end overlaps the last spoken lines instead of adding silence after them (jury 2026-12-05): THE POST NEVER SAYS WHICH
     lands above the shot on "controller", the two tiles on "here?", the coin takes the frame on "Gameplay, or cutscene?" */
  function endBeat(g, t) {
    if (t < T.neverIn - .05) return;
    if (t >= T.seamIn + .1) return;
    var out = 1 - seg(t, T.seamIn - .06, T.seamIn + .04), nr = NOREC; NOREC = nr || out < .999;
    g.save(); g.globalAlpha *= out;
    if (t >= T.endCut) {
      var k = eo(seg(t, T.endCut, T.endCut + .3));
      g.save(); g.globalAlpha *= k; coin(g, CX, 760, 300 * lerp(.6, 1, k), (t - T.endCut) * TAU * .8, { lift: 40 }); g.restore();
    }
    var nk = seg(t, T.neverIn, T.neverIn + .15), nr2 = NOREC; NOREC = nr2 || nk < .999;
    if (nk > 0) T2(g, 'THE POST NEVER SAYS WHICH', CX, 232 - (1 - eo(nk)) * 24, 64, { col: CREAM, max: 830, a: nk });
    NOREC = nr2;
    tiles(g, t, lerp(1290, 1260, eo(seg(t, T.endCut, T.endCut + .3))), T.tilesIn);
    g.restore(); NOREC = nr;
  }

  function props(g, t) {
    if (t < T.coinCut + .02) hookBeat(g, t, false);
    cardBeat(g, t); scaleBeat(g, t); dipBeat(g, t); heroBeat(g, t); endBeat(g, t);
    if (t >= T.seamIn - .02) hookBeat(g, t, true);
  }

  /* CAPTIONS: one band under the picture, y ~1300-1420; hook, half and end draw their own words */
  var CAPS = (function () {
    var outc = [];
    VO.lines.forEach(function (l) {
      if (l.id === 'hook' || l.id === 'half' || l.id === 'end') return;
      var cur = [], ws = l.words;
      ws.forEach(function (w, i) { cur.push(w); if ((/[.?!]["”]?$/.test(w.w) || (l.id === 'quote' && /,$/.test(w.w))) && i < ws.length - 1) { cur.id = l.id; outc.push(cur); cur = []; } });
      if (cur.length) { cur.id = l.id; outc.push(cur); }
    });
    return outc.map(function (ws) { return { id: ws.id, t0: ws[0].t0, t1: ws[ws.length - 1].t1, s: ws[0].t0 - .04, words: ws }; });
  })();
  var STRESS = [], CAPY = 1345, CUTS = [];
  function stressed(w) { for (var i = 0; i < STRESS.length; i++) if (Math.abs(STRESS[i] - w.t0) < .02) return true; return false; }
  function tq(t) { return (Math.floor(t * 30) + .5) / 30; }
  function captions(g, t) {
    t = tq(t);
    var c0 = null, ci = -1;
    CAPS.forEach(function (c, i) { if (t >= c.s) { c0 = c; ci = i; } });
    if (!c0) return;
    var nx = CAPS[ci + 1], ns = nx ? nx.s : T.tilesIn;
    var end = Math.min(c0.t1 + .55, ns, T.tilesIn - .04);
    var s0 = c0.s; for (var bj = 0; bj < CUTS.length; bj++) if (CUTS[bj] > c0.s - .3 && CUTS[bj] < c0.s + .3) s0 = Math.max(s0, CUTS[bj] + .27);
    if (t < s0) return;
    for (var bi = 0; bi < CUTS.length; bi++) if (CUTS[bi] > s0 + .2) { end = Math.min(end, CUTS[bi] - .27); break; }
    if (t >= end) return;
    var k = cd(t, s0, 16), ko = 1 - seg(t, end - .06, end);
    g.save(); g.globalAlpha *= ko; cond(g, 'condensed'); var cpx = 64; font(g, cpx, 900); ls(g, 1); g.textBaseline = 'alphabetic';
    var words = c0.words, up = words.map(function (w) { return w.w.toUpperCase(); }), ws, gap, lines, lw, maxw = 800;
    function meas() { ws = up.map(function (u) { return g.measureText(u).width; }); gap = cpx * .26; }
    function lay() {
      lines = [[]]; var cw = 0;
      words.forEach(function (w, i) { var L = lines[lines.length - 1]; if (L.length && cw + ws[i] > maxw) { lines.push([]); L = lines[lines.length - 1]; cw = 0; } L.push(i); cw += ws[i] + gap; });
      lw = lines.map(function (ln) { var w = 0; ln.forEach(function (i) { w += ws[i] + gap; }); return w; });
    }
    meas(); lay();
    while (Math.max.apply(null, lw) - gap > maxw && cpx > 56) { cpx -= 4; font(g, cpx, 900); meas(); lay(); }
    var lh = cpx * 1.25, y0 = Math.min(CAPY - (lines.length - 1) * lh / 2 + cpx * .36, 1418 - (lines.length - 1) * lh);
    lines.forEach(function (ln, li) {
      var tw0 = lw[li] - gap, x = CX - tw0 / 2, y = y0 + li * lh - (1 - k) * 24;
      var x0 = x - 20, x1 = x + tw0 + 20, yt = y - cpx * .86, yb = y + cpx * .24;
      g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 10; g.shadowOffsetY = 6; g.fillStyle = INK; rr(g, x0, yt, x1 - x0, yb - yt, 8); g.fill(); g.restore();
      g.fillStyle = GOLD; g.fillRect(x0, yb - 5, x1 - x0, 5);
      ln.forEach(function (i) {
        var w = words[i], nw = words[i + 1], cur = stressed(w) && t >= w.t0 - .03 && t < Math.min(w.t1 + .05, nw ? nw.t0 - .03 : 1e9) + .25;
        if (cur) { g.save(); g.fillStyle = GOLD; g.fillRect(x - 6, y - cpx * .78, ws[i] + 12, cpx * .98); g.restore(); }
        g.fillStyle = cur ? INK : CREAM; g.fillText(up[i], x, y); x += ws[i] + gap;
      });
    });
    g.restore(); unst(g); ls(g, 0);
  }

  /* =====================================================================================================
     FRAME
     ===================================================================================================== */
  var POSTERMODE = false, STAGEC = '#0d0f14';
  function stage(g) { g.fillStyle = STAGEC; g.fillRect(0, 0, W, H); }
  function railClip(g) { g.beginPath(); if (LIVE2.clip) g.rect(-40, 0, W + 80, BY1 + 20); else g.rect(-500, -500, 2080, BY1 + 520); g.clip(); }
  function push(t) { if (t < 1.4) return 1 + .03 * (1 - eio(seg(t, .1, 1.4))); return 1 + .01 * Math.sin(TAU * t / 3.1); }
  var PUNCH = [];
  function punch(t) { for (var i = 0; i < PUNCH.length; i++) if (t >= PUNCH[i] && t < PUNCH[i] + .3) return 1 + .04 * (1 - eo(seg(t, PUNCH[i], PUNCH[i] + .3))); return 1; }
  function frame(g, t) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    stage(g);
    if (LIVE2.bg) { g.drawImage(BG, 0, 0); plateLayer(g, t); }
    var dw = seg(t, 0, .6) * (1 - seg(t, DUR - .6, DUR - .05));
    var ddx = 2 * osc(t, 13, .3) * dw, ddy = 2 * osc(t, 11, 2.1) * dw, ps = push(t) * punch(t);
    g.save(); railClip(g); g.translate(540 + ddx, 860 + ddy); g.scale(ps, ps); g.translate(-540, -860);
    props(g, t); g.restore();
    if (!POSTERMODE && LIVE.text) captions(g, t);
    if (LIVE2.bg) coinWipe(g, t);
    if (LIVE.grain && NOISE && LIVE2.bg) { g.globalAlpha = .05; g.globalCompositeOperation = 'overlay'; var o = Math.floor(t * 24) * 37 % 256; g.fillStyle = g.createPattern(NOISE, 'repeat'); g.translate(-o, -o); g.fillRect(o, o, W, H); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  }
  function TEXTS(t) {
    var o = [];
    function Tx(id, text, a, b) { if (t >= a && t < b) o.push({ id: id, text: text, x0: 0, y0: 0, x1: 0, y1: 0 }); }
    var c0 = T.cardIn - .16;   /* the flip wipe covers the frame from here */
    Tx('q', 'TRAILER 2: HOW MUCH GAMEPLAY?', 0, c0); Tx('q', 'TRAILER 2: HOW MUCH GAMEPLAY?', T.seamIn + .1, DUR + 1);
    Tx('chip', 'GTA 6 · TRAILER 2', T.chipIn + .15, c0);
    Tx('half', 'HALF', T.halfS + .2, c0);
    Tx('src', 'ROCKSTAR GAMES ON GTA VI TRAILER 2 · POST ON X · MAY 7, 2025', T.cardIn + .3, T.dipIn - .16);
    Tx('quote', QUOTE.join(' '), T.cardIn + .3, T.dipIn - .16);
    Tx('gp', 'GAMEPLAY', T.scaleIn + .2, T.dipIn - .16); Tx('cs', 'CUTSCENES', T.scaleIn + .2, T.dipIn - .16);
    Tx('which', 'WHICH IS WHICH?', T.dipIn + .16, T.heroIn - .16);
    Tx('chip2', 'GTA 6 · TRAILER 2', T.heroIn + .25, T.endCut);
    Tx('tiles', 'GAMEPLAY OR CUTSCENE', T.tilesIn + .3, T.seamIn - .06);
    Tx('never', 'THE POST NEVER SAYS WHICH', T.neverIn + .15, T.seamIn - .06);
    return o;
  }

  /* ---------- times, clips and sound events, all from the voice ---------- */
  function initTimes() {
    T.chipIn = .35; T.halfS = 1.55;
    /* GAMEPLAY? as big as it can be with the HALF stamp beside it, not on it */
    var hw = tw('HALF', 92) + 92 * .9; T.gpPx = 124; while (112 + tw('GAMEPLAY?', T.gpPx) + 28 + hw > 900 && T.gpPx > 84) T.gpPx -= 2;
    T.halfX = 112 + tw('GAMEPLAY?', T.gpPx) + 28 + hw / 2;
    T.coinCut = T.cardIn = 3.75; T.psW = at('quote', 'playstation');
    T.scaleIn = 9.2; T.gp2W = at('equal', 'gameplay'); T.csW = at('equal', 'cutscenes');
    HL = { 2: { pre: 'comprised of ', sub: 'equal parts', a: at('equal', 'equal') - .04, b: find('equal', 'parts').t1 },
           3: { pre: '', sub: 'gameplay and cutscenes', a: T.gp2W - .02, b: find('equal', 'cutscenes').t1 } };
    T.dipIn = 11.75; T.whichW = at('dip', 'which');
    T.heroIn = 14.45; T.ctrlW = at('ctrl', 'controller');
    T.neverIn = T.ctrlW - .02; T.tilesIn = at('ctrl', 'here') - .15; T.endCut = lastw('ctrl') + .12;
    T.gpEndW = at('end', 'gameplay'); T.csEndW = at('end', 'cutscene');
    T.seamIn = DUR - .1;
    CLIP.reset();
    U.hook = CLIP.use('bikeA', 0, T.coinCut, { from: 0, speed: .66 / T.coinCut, zoom: [1.24, 1.02], focus: [.5, .42], note: 'hook: Trailer 2 2:22.15-2:22.81 slowed: a man on a motorcycle, a seaplane coming in; under it TRAILER 2: HOW MUCH GAMEPLAY?, GTA 6 · TRAILER 2 chip, HALF stamp' });
    U.hero = CLIP.use('bikeB', T.heroIn, T.endCut, { from: 0, speed: .62 / (T.endCut - T.heroIn), zoom: [1.04, 1.14], focus: [.5, .38], note: 'the test shot: Trailer 2 2:22.90-2:23.52 slowed: the seaplane swoops over him; IS A PLAYER HOLDING THE CONTROLLER HERE?, then GAMEPLAY OR CUTSCENE tiles; no label on the shot says which' });
    U.seam = CLIP.use('bikeA', T.seamIn, DUR + .02, { from: 0, speed: .05, zoom: [1.24, 1.24], focus: [.5, .42], note: 'loop seam: the frame-0 layout returns' });
    function plate(name, t0, t1, o) { o = o || {}; return CLIP.use(name, t0, t1, { plate: true, from: o.from || 0, speed: o.speed || 1, zoom: o.zoom || [1.12, 1.0], focus: o.focus || [.5, .5], note: 'background plate, dimmed under our coin / card / balance' }); }
    plate('porch', T.cardIn, T.cardIn + 3.2, { focus: [.55, .45] });
    plate('tower', T.cardIn + 3.2, T.cardIn + 3.2 + 2.9, { speed: .5 });
    plate('boat', T.cardIn + 6.1, T.dipIn, { speed: .72 / (T.dipIn - T.cardIn - 6.1) });
    FLIPS = [{ t: T.cardIn }, { t: T.dipIn }, { t: T.heroIn }];
    /* a short metallic coin flick on each wipe, quiet (it may touch a word's edge: 3.75 s sits just before "That's") */
    FLIPS.forEach(function (c, i) { EV.push({ t: c.t - .12, type: 'flick', g: i ? .8 : .55, id: 'fl' + i, under: true }); });
    PUNCH = [T.scaleIn];
    /* HALF lands at 1.75 s inside "Trailer 2": no voice gap there, so its stamp sits under the words on purpose, quiet (measured on the mix) */
    EV.push({ t: T.halfS + .18, type: 'stamp', g: .5, id: 'half', under: true });
    G('chip', T.chipIn + .05, 'tick', .2, .8);
    G('card', T.cardIn + .15, 'card', .3, 1);
    G('scale', T.scaleIn + .1, 'creak', .4, 1);
    G('toss', T.dipIn + .1, 'ding', .4, 1);
    G('which', T.dipIn + .2, 'tick', .4, 1);
    G('ctrl', T.ctrlW + .3, 'tick', .5, 1);
    G('end', T.endCut, 'thud', .3, .8);
    G('seam', T.seamIn - .3, 'flip', .1, .6);
    CUTS = [T.cardIn, T.dipIn, T.heroIn, T.endCut];
    STRESS = [at('post', 'own'), at('quote', 'entirely'), at('equal', 'equal'), at('dip', 'never'), at('shot', 'this'), at('ctrl', 'controller')];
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
    /* a coin: a thumb flick, then a bright metallic ring (inharmonic partials) */
    function ding(t, g) { tick(t, g * 1.2, 2400); [2093, 3389, 5023, 6712].forEach(function (f, i) { osc2('sine', f, t + .01, t + .4, [[t + .01, 0], [t + .014, .07 * g / (1 + i * .6)], [t + .38, 0]], (i % 2 ? .2 : -.2)); }); }
    /* the flip: a whirr of small ticks speeding past, then a soft air swish */
    function flip(t, g) { for (var k = 0; k < 8; k++) tick(t + k * .028, g * (.5 + .5 * Math.sin(Math.PI * k / 7)), 2800 + k * 150); nband(t, t + .28, 500, 2200, .03 * g, .08 * g, 1.1); }
    /* the wipe's coin flick: a thumbnail click and a short bright ring, much shorter than ding */
    function flick(t, g) { tick(t, g * .9, 3000); [2637, 4310, 6120].forEach(function (f, i) { osc2('sine', f, t + .006, t + .2, [[t + .006, 0], [t + .009, .05 * g / (1 + i * .7)], [t + .18, 0]], (i % 2 ? .25 : -.25)); }); }
    function card(t, g) { nband(t, t + .16, 900, 2600, .14 * g, .02 * g, .9); thud(t + .1, g * .5); }
    function creak(t, g) { for (var k = 0; k < 3; k++) tick(t + k * .07, g * .8, 1500 + k * 200); osc2('triangle', 520, t, t + .25, [[t, 0], [t + .01, .03 * g], [t + .22, 0]]); }
    function stampS(t, g) { thud(t, g * 1.1); nband(t, t + .05, 2500, 1500, .3 * g, .02 * g, 1.1); tick(t, g, 2000); }
    var LEVEL = { flick: 2.2, flip: 2.5, thud: 3, tick: 2, stamp: 3, ding: 2.2, card: 2.2, creak: 2.4 };
    var TRIM = window.SFX_TRIM || {};
    var TYPE_DB = { flick: -9, flip: -10, thud: -12, tick: -10, stamp: -6, ding: -8, card: -8, creak: -8 };
    EV.forEach(function (e) {
      var g = (e.g == null ? 1 : e.g) * (LEVEL[e.type] || 1) * Math.pow(10, ((TRIM[e.id] || 0) + (TYPE_DB[e.type] || 0)) / 20);
      ({ flick: flick, flip: flip, thud: thud, tick: tick, stamp: stampS, ding: ding, card: card, creak: creak })[e.type](e.t, g);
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
    return Promise.all([CLIP.load('clips.json')].concat(fonts.map(function (f) { return document.fonts.load(f, 'Aa0?“…→·&\''); }))).then(function () { return document.fonts.ready; }).then(function () {
      BG = buildBG(); EV.length = 0; initTimes();
      window.FILM.POSTER = 2.0 + 1 / 120;
      window.FILM.SHOTS = [
        { id: 'hook', name: 'How much was gameplay?', t0: 0, t1: T.coinCut },
        { id: 'post', name: "Rockstar's post", t0: T.cardIn, t1: T.scaleIn },
        { id: 'equal', name: 'Equal parts', t0: T.scaleIn, t1: T.dipIn },
        { id: 'dip', name: 'Which is which?', t0: T.dipIn, t1: T.heroIn },
        { id: 'shot', name: 'This shot', t0: T.heroIn, t1: T.endCut },
        { id: 'end', name: 'Gameplay or cutscene?', t0: T.endCut, t1: DUR }];
      window.READY = true;
    });
  }
  window.FILM = { bare: function () { ctx.setTransform(1, 0, 0, 1, 0, 0); stage(ctx); }, W: W, H: H, DUR: DUR, POSTER: 0, SLUG: 'gta-halfgameplay', SHOTS: [], init: init, render: render, frame: frame, LIVE: LIVE, LIVE2: LIVE2, T: T, GT: GT };
  window.BOUNDS_RUN = function (step) {
    BOUNDS = []; var o = {};
    for (var t = 0; t <= DUR + 1e-6; t += step || 1 / 15) { CURT = t; POSTERMODE = false; frame(ctx, t); }
    BOUNDS.forEach(function (b) { var r = o[b.text] || (o[b.text] = { text: b.text, from: b.t, to: b.t, x0: b.x0, x1: b.x1, y1: b.y1, n: 0 }); r.to = b.t; r.n++; r.x0 = Math.min(r.x0, b.x0); r.x1 = Math.max(r.x1, b.x1); r.y1 = Math.max(r.y1, b.y1); });
    BOUNDS = null; return Object.keys(o).map(function (k) { return o[k]; });
  };
  window.DUR = DUR; window.EV = EV; window.TEXTS = TEXTS; window.SCORE = SCORE; window.READY = false;
  window.render = function (t, s, sh, fps) { render(t, s, sh, fps); };
})();
