/* "GTA 6 kept this from 5": Delta, VIDEO-PLAN format 1 (GTA 5 vs GTA 6, same thing side by side), slug gta-switch. Sources in BRIEF.md.
   The GTA V character-switch sky trip in Rockstar's GTA V Gameplay Video (July 9 2013, 2:22-2:28) next to the same camera
   trip in GTA VI: An Extended Look (Aug 27 2026, 18:58-19:04), then Rockstar North's words (Famitsu, translated): you can
   switch between Jason and Lucia, and like GTA V the story can restrict it. Nobody in the footage is named. Muted official
   clips, each use under 5 s, on our own cards. Pure function of t. Contract: window.FILM, DUR, render(t), READY, EV, TEXTS(t),
   SCORE(ctx). Engine from gta-samejob; set (a drawn city map from the sky), look and native move (the sky lift) are new. */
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
  var BODY = { slap: .1, tock: .06, pop: .1, whip: .3, ctick: .05, rise: .4, fall: .4, flash: .3, clunk: .2 };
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
     THE SET: a drawn city map seen from the sky. Ink map, cream type; GTA 5 (2013) wears sea green, GTA 6 (2026)
     wears sunset pink. One hero per beat: a footage card, our switch diagram, the ? tile, the name tiles or the
     padlock. Native move: THE SKY LIFT. Every footage card carries a reticle and an altitude tape that climbs and
     drops with the camera, the map behind zooms out and in with the same altitude, and cuts are cream lift wipes
     that travel up on a climb and down on a drop. A trip log of chips builds under each trip.
     ===================================================================================================== */
  var V5C = '#4fbf86', V6C = '#ff5aa5', MAPC = '#1b2530', SEA = '#14202b';
  var ETOP = { x: 100, y: 560, w: 820, h: 340 }, EBOT = { x: 100, y: 1050, w: 820, h: 340 }, CARDB = { x: 100, y: 600, w: 820, h: 560 }, CTOP0 = { x: 100, y: 560, w: 820, h: 390 }, CBOT0 = { x: 100, y: 1000, w: 820, h: 390 }, HOOKC = { x: 0, y: 540, w: 1080, h: 880 };
  /* round 2: footage cards run full width (LESSONS: no small window over flat ink) */
  var WIDE = { x: 0, y: 300, w: 1080, h: 1000 }, LOCKT = { x: 0, y: 300, w: 1080, h: 500 }, LOCKB = { x: 0, y: 830, w: 1080, h: 500 }, ENDT = { x: 0, y: 300, w: 1080, h: 540 }, ENDB = { x: 0, y: 860, w: 1080, h: 540 }, LOGY = 1380;
  var T = {}, U = {}, BG, MAP, NOISE, WIPES = [], ALTK = [];
  var ASH = '#14110f';

  function disc(g, x, y, r, c) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = c; g.fill(); }
  function buildBG() {
    var c = mk(W, H), g = c.getContext('2d'), r = mulberry(31);
    var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#121820'); gr.addColorStop(.6, '#0e1318'); gr.addColorStop(1, '#090b0e'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    for (var k = 0; k < 5000; k++) { g.fillStyle = r() < .5 ? 'rgba(255,255,255,.02)' : 'rgba(0,0,0,.08)'; g.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2); }
    return c;
  }
  /* our own map: irregular blocks, a river, a coast, pools. Drawn once, zoomed by the altitude */
  function buildMap() {
    var S = 2400, c = mk(S, S), g = c.getContext('2d'), r = mulberry(77);
    g.fillStyle = '#16202a'; g.fillRect(0, 0, S, S);
    /* sea on the right with a wavy coast */
    g.fillStyle = SEA; g.beginPath(); g.moveTo(1650, 0); for (var y = 0; y <= S; y += 60) g.lineTo(1650 + 90 * Math.sin(y / 260) + 40 * Math.sin(y / 90), y); g.lineTo(S, S); g.lineTo(S, 0); g.closePath(); g.fill();
    /* sand strip */
    g.strokeStyle = '#3a3428'; g.lineWidth = 34; g.beginPath(); for (var y2 = 0; y2 <= S; y2 += 60) { var xx = 1630 + 90 * Math.sin(y2 / 260) + 40 * Math.sin(y2 / 90); if (y2) g.lineTo(xx, y2); else g.moveTo(xx, y2); } g.stroke();
    /* a river */
    g.strokeStyle = SEA; g.lineWidth = 70; g.lineCap = 'round'; g.beginPath(); g.moveTo(-50, 700); g.bezierCurveTo(500, 600, 700, 1300, 1200, 1250); g.bezierCurveTo(1450, 1230, 1550, 1500, 1700, 1480); g.stroke();
    /* blocks between roads */
    for (var bx = 0; bx < 1600; bx += 120) for (var by = 0; by < S; by += 110) {
      var ox = bx + r() * 20, oy = by + r() * 18, w = 70 + r() * 30, h = 60 + r() * 28;
      g.save(); g.translate(ox + w / 2, oy + h / 2); g.rotate((r() - .5) * .08);
      g.fillStyle = r() < .12 ? '#22342a' : (r() < .5 ? '#243040' : '#28323c'); g.fillRect(-w / 2, -h / 2, w, h);
      if (r() < .3) { g.fillStyle = '#2e3c4a'; g.fillRect(-w / 2 + 8, -h / 2 + 8, w * .4, h * .4); }
      if (r() < .14) { g.fillStyle = '#2f6f86'; g.fillRect(w * .1, h * .05, w * .3, h * .3); }
      g.restore();
    }
    /* a few main roads */
    g.strokeStyle = '#33404c'; g.lineWidth = 16; g.lineCap = 'butt';
    [[0, 1100, 1640, 1050], [600, 0, 680, S], [1100, 0, 1050, S], [0, 1900, 1640, 1960]].forEach(function (l) { g.beginPath(); g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3]); g.stroke(); });
    return c;
  }
  function srcAt(u, t) { var l = t - u.t0; if (u.freeze != null) l = Math.min(l, u.freeze); return u.from + l * u.speed; }
  function mmss(s) { var m = Math.floor(s / 60), ss = Math.floor(s % 60); return m + ':' + String(ss).padStart(2, '0'); }

  /* ---------- altitude: one curve drives the tapes, the map and the trip ---------- */
  function ALT(t) {
    if (!ALTK.length) return 0;
    if (t <= ALTK[0][0]) return ALTK[0][1];
    for (var i = 1; i < ALTK.length; i++) if (t < ALTK[i][0]) { var a = ALTK[i - 1], b = ALTK[i]; return lerp(a[1], b[1], eio(seg(t, a[0], b[0]))); }
    return ALTK[ALTK.length - 1][1];
  }
  function dALT(t) { return ALT(t + .06) - ALT(t - .06); }

  /* ---------- the reticle: four corner brackets and the altitude tape on the right edge ---------- */
  function reticle(g, x, y, w, h, t, col, o) {
    o = o || {}; var a = ALT(t), d = dALT(t), L = Math.min(70, w * .12);
    g.save(); g.strokeStyle = col || CREAM; g.lineWidth = 7; g.lineCap = 'square';
    var m = 22;
    [[x + m, y + m, 1, 1], [x + w - m, y + m, -1, 1], [x + m, y + h - m, 1, -1], [x + w - m, y + h - m, -1, -1]].forEach(function (p) { g.beginPath(); g.moveTo(p[0], p[1] + p[3] * L); g.lineTo(p[0], p[1]); g.lineTo(p[0] + p[2] * L, p[1]); g.stroke(); });
    /* tape */
    var tx = x + w - 70, ty0 = y + 70, ty1 = y + h - 70, th = ty1 - ty0;
    g.fillStyle = 'rgba(16,20,26,.72)'; rr(g, tx - 24, ty0 - 10, 48, th + 20, 10); g.fill();
    g.save(); rr(g, tx - 24, ty0 - 10, 48, th + 20, 10); g.clip();
    var off = (a * 900) % 60;
    g.strokeStyle = 'rgba(251,243,228,.75)'; g.lineWidth = 3;
    for (var yy = ty0 - 60 + off; yy < ty1 + 60; yy += 30) { var big = Math.round((yy - off) / 30) % 2 === 0; g.beginPath(); g.moveTo(tx - (big ? 14 : 7), yy); g.lineTo(tx + (big ? 14 : 7), yy); g.stroke(); }
    g.restore();
    /* the marker: where the camera is between ground (bottom) and sky (top) */
    var my = lerp(ty1 - 10, ty0 + 10, a);
    g.fillStyle = col || CREAM; g.beginPath(); g.moveTo(tx - 34, my); g.lineTo(tx - 58, my - 16); g.lineTo(tx - 58, my + 16); g.closePath(); g.fill();
    if (!o.noLabel && Math.abs(d) > .004) {
      var up = d > 0, k = clamp(Math.abs(d) * 30, 0, 1), nr = NOREC; NOREC = true;
      g.globalAlpha *= k; chip(g, up ? 'UP ▲' : 'DOWN ▼', tx - 120, my, 40, col || CREAM, INK, { rot: 0 }); NOREC = nr;
    }
    g.restore();
  }

  /* ---------- the footage card: framed picture, reticle, year chip, Rockstar's clock, credit ---------- */
  function card(g, box, t, u, o) {
    o = o || {};
    var X = box.x, Y = box.y, w = box.w, h = box.h, col = o.col || CREAM;
    g.save();
    if (!o.bleed) { rr(g, X + 10, Y + 16, w, h, 18); g.fillStyle = 'rgba(0,0,0,.5)'; g.fill(); rr(g, X - 8, Y - 8, w + 16, h + 16, 22); g.fillStyle = col; g.fill(); }
    g.save(); if (o.bleed) { g.beginPath(); g.rect(X, Y, w, h); } else rr(g, X, Y, w, h, 14); g.clip(); g.fillStyle = '#050309'; g.fillRect(X, Y, w, h);
    var tt = Math.min(t, u.t1 - 1e-3);
    g.filter = 'brightness(' + (o.br || 1.05) + ') contrast(1.05) saturate(1.05)'; CLIP.draw(g, tt, X, Y, w, h, u); g.filter = 'none';
    /* the flash frames are near white: a soft ink veil keeps our marks readable on them */
    if (o.veil) { g.fillStyle = 'rgba(10,12,16,' + o.veil + ')'; g.fillRect(X, Y, w, h); }
    if (o.after) o.after(g, X, Y, w, h, tt);
    if (!o.noCredit) CLIP.credit(g, u, X + 34, Y + h - 30, '700 30px "Geist Mono", monospace');
    g.restore();
    if (!o.noRet) reticle(g, o.bleed ? Math.max(X, 100) : X, Y, o.bleed ? Math.min(w, 820) : w, h, t, col, { noLabel: o.noLabel });
    if (o.year) { var yw = tw(o.year, 50) + 40; chip(g, o.year, X + 40 + yw / 2, Y + 50, 50, col, INK, { rot: -.02 }); if (o.game) chip(g, o.game, X + 60 + yw + (tw(o.game, 50) + 40) / 2, Y + 50, 50, CREAM, INK, { rot: .02 }); }
    if (o.tc) { var c = CLIP.manifest().clips[u.clip], s = c.in + srcAt(u, tt), str = mmss(s); g.save(); g.translate(X + w - 210, Y + 50); rr(g, -96, -32, 192, 64, 12); g.fillStyle = INK; g.fill(); disc(g, -66, 0, 9, RED); M2(g, str, 14, 2, 36, { col: CREAM, align: 'center', ls: 1 }); g.restore(); }
    g.restore();
  }
  /* the source header sits on the wide card's top edge: title, date, Rockstar's clock */
  function headStrip(g, hd, Y, col, u, tt, k) {
    if (k <= 0) return; var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1);
    g.fillStyle = 'rgba(12,15,20,.9)'; g.fillRect(0, Y, W, 92); g.fillStyle = col; g.fillRect(0, Y, W, 8);
    disc(g, 116, Y + 38, 13, col);
    T2(g, hd[0], 140, Y + 36, 44, { align: 'left', col: CREAM, max: 600 });
    M2(g, hd[1], 142, Y + 72, 30, { col: 'rgba(251,243,228,.8)', ls: 1 });
    if (u) { var c = CLIP.manifest().clips[u.clip], s = c.in + srcAt(u, tt), str = mmss(s); g.save(); g.translate(838, Y + 48); rr(g, -92, -30, 184, 60, 12); g.fillStyle = INK; g.fill(); disc(g, -64, 0, 9, RED); M2(g, str, 14, 2, 36, { col: CREAM, align: 'center', ls: 1 }); g.restore(); }
    g.restore(); NOREC = nr;
  }
  /* a full-width footage card: picture, optional frame blend for slowed clips, reticle on the safe box, header, year tag */
  function wideCard(g, box, t, u, o) {
    o = o || {};
    var X = box.x, Y = box.y, w = box.w, h = box.h, col = o.col || CREAM, hh = o.head ? 92 : 0, tt = Math.min(t, u.t1 - 1e-3);
    g.save(); g.beginPath(); g.rect(X, Y, w, h); g.clip(); g.fillStyle = '#050309'; g.fillRect(X, Y, w, h);
    g.filter = 'brightness(' + (o.br || 1.05) + ') contrast(1.05) saturate(1.05)'; CLIP.draw(g, tt, X, Y, w, h, u);
    if (o.smooth) { var fps = CLIP.manifest().clips[u.clip].fps, sf = srcAt(u, tt) * fps, fr = sf - Math.floor(sf); if (fr > .02 && u.speed > 0) { g.save(); g.globalAlpha *= fr; CLIP.draw(g, Math.min(tt + 1 / fps / u.speed, u.t1 - 1e-3), X, Y, w, h, u); g.restore(); } }
    g.filter = 'none';
    if (o.veil) { g.fillStyle = 'rgba(10,12,16,' + o.veil + ')'; g.fillRect(X, Y, w, h); }
    if (o.after) o.after(g, X, Y, w, h, tt);
    g.restore();
    g.fillStyle = col; g.fillRect(X, Y + h - 8, w, 8);
    if (!o.noCredit) CLIP.credit(g, u, 130, Y + h - 34, '700 30px "Geist Mono", monospace');
    if (!o.noRet) reticle(g, 100, Y + hh, 820, h - hh, t, col, { noLabel: o.noLabel });
    if (o.head) headStrip(g, o.head, Y, col, o.tc ? u : null, tt, o.headK == null ? 1 : o.headK);
    var nr = NOREC; NOREC = true;
    if (o.year) { var yw = tw(o.year, 50) + 40; chip(g, o.year, 110 + yw / 2, Y + h - (o.noCredit ? 60 : 110), 50, col, INK, { rot: -.02 }); }
    if (o.tag) { var gw = tw(o.tag, 44) + 35; chip(g, o.tag, 110 + gw / 2, Y + (o.tagY || 52), 44, col, INK, { rot: -.02 }); }
    NOREC = nr;
  }
  function ring(g, x, y, rx, ry, k, col) {
    if (k <= 0) return; g.save(); g.strokeStyle = col || SUN; g.lineWidth = 9; g.lineCap = 'round';
    var s = 1 + .25 * (1 - eo(k)); g.beginPath(); g.ellipse(x, y, rx * s, ry * s, 0, -Math.PI / 2, -Math.PI / 2 + TAU * eo(k)); g.stroke(); g.restore();
  }
  function stamp(g, s, x, y, px, t, a, bg, fg, rot) {
    var k = seg(t, a, a + .2); if (k <= 0) return; var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.translate(x, y); var sc = lerp(1.6, 1, eo(k)) * kn(t, a + .2, .12); g.scale(sc, sc); g.globalAlpha *= clamp(k * 3, 0, 1); chip(g, s, 0, 0, px, bg, fg, { rot: rot == null ? -.03 : rot }); g.restore(); NOREC = nr;
  }
  /* the trip log: chips that build left to right, joined by arrows (▲ up, ▼ down) */
  function tripLog(g, items, t, cx, y, px, col) {
    var ws = items.map(function (it) { return tw(it[0], px) + px * .8; }), gap = 64, tot = ws.reduce(function (a, b) { return a + b; }, 0) + gap * (items.length - 1), x = cx - tot / 2;
    items.forEach(function (it, i) {
      var k = seg(t, it[1], it[1] + .18); if (k <= 0) { x += ws[i] + gap; return; }
      var nr = NOREC; NOREC = nr || k < .999;
      if (i) { g.save(); g.globalAlpha *= k; T2(g, it[2] || '→', x - gap / 2, y, 44, { col: col }); g.restore(); }
      g.save(); g.translate(x + ws[i] / 2, y); var s = lerp(1.35, 1, eo(k)) * kn(t, it[1] + .18, .1); g.scale(s, s); g.globalAlpha *= clamp(k * 3, 0, 1);
      chip(g, it[0], 0, 0, px, i === items.length - 1 && it[3] ? col : CREAM, INK, { rot: i % 2 ? .02 : -.02 }); g.restore();
      NOREC = nr; x += ws[i] + gap;
    });
  }
  /* a source header above a footage card: the video's title and date */
  function header(g, title, sub, col, y, k) {
    if (k <= 0) return; var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1); g.translate(0, -20 * (1 - eo(k)));
    disc(g, 122, y, 14, col);
    T2(g, title, 148, y, 46, { align: 'left', col: CREAM, max: 780 });
    M2(g, sub, 150, y + 46, 30, { col: 'rgba(251,243,228,.8)', ls: 1 });
    g.restore(); NOREC = nr;
  }

  /* ---------- our map tile (the satellite view we draw ourselves) ---------- */
  function mapTile(g, x, y, w, h, z, o) {
    o = o || {};
    var sw = w / z, sh = h / z, cx = (o.fx || .4) * 2400, cy = (o.fy || .45) * 2400;
    g.save(); rr(g, x, y, w, h, 14); g.clip();
    g.drawImage(MAP, cx - sw / 2, cy - sh / 2, sw, sh, x, y, w, h);
    g.restore();
  }

  /* ---------- the lift wipe (native move) ---------- */
  function liftWipe(g, t) {
    for (var i = 0; i < WIPES.length; i++) {
      var c = WIPES[i].t, dir = WIPES[i].dir;
      if (t < c - .24 || t >= c + .3) continue;
      var p = t < c ? eio(seg(t, c - .24, c)) : 1 + eio(seg(t, c, c + .3)), bh = H + 200;
      var y = dir > 0 ? lerp(H, -bh, p / 2) : lerp(-bh, H, p / 2);
      g.save(); g.fillStyle = CREAM; g.fillRect(0, y, W, bh);
      if (dir > 0) { g.fillStyle = V5C; g.fillRect(0, y, W, 40); g.fillStyle = V6C; g.fillRect(0, y + 40, W, 40); }
      else { g.fillStyle = V6C; g.fillRect(0, y + bh - 80, W, 40); g.fillStyle = V5C; g.fillRect(0, y + bh - 40, W, 40); }
      if (p > .7 && p < 1.3) { var nr = NOREC; NOREC = true; g.globalAlpha = 1 - Math.abs(p - 1) / .3; T2(g, dir > 0 ? '▲' : '▼', 510, 960, 220, { col: INK }); NOREC = nr; }
      g.restore();
    }
  }
  function wiping(t) { for (var i = 0; i < WIPES.length; i++) if (t > WIPES[i].t - .26 && t < WIPES[i].t + .32) return true; return false; }

  /* =====================================================================================================
     BEATS
     ===================================================================================================== */
  /* frame 0 / seam: GTA V's camera already rising, full width, reticle climbing */
  function hookTitle(g, t, k) {
    if (k <= 0) return;
    var nr = NOREC; NOREC = nr || k < .999; var dy = -520 * (1 - k);
    g.save(); g.translate(0, dy);
    chip(g, 'GTA 6', 280, 410, 120, V6C, INK, { rot: -.04 });
    T2(g, 'KEPT THIS', 690, 412, 130, { col: CREAM, max: 440 });
    g.restore(); NOREC = nr;
  }
  function hookFull(g, t, u, kk) {
    if (kk <= 0) return;
    g.save(); g.globalAlpha *= kk;
    card(g, HOOKC, t, u, { bleed: true, col: CREAM, noCredit: true, noLabel: false, br: 1.0 });
    /* the footage is GTA 5's: say so on it, so GTA 6 above never labels it */
    var nr = NOREC; NOREC = true; var gw = tw('2013 · GTA 5', 46) + 37; chip(g, '2013 · GTA 5', 112 + gw / 2, HOOKC.y + 76, 46, V5C, INK, { rot: -.02 }); NOREC = nr;
    g.restore();
  }
  function hookSplit(g, t, a, b, k, o) {
    if (k <= 0) return; o = o || {}; var CTOP = o.top || CTOP0, CBOT = o.bot || CBOT0;
    var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1);
    g.save(); g.translate(-260 * (1 - eo(k)), 0); card(g, CTOP, t, a, { col: V5C, year: '2013', game: 'GTA 5', noCredit: !o.credit, veil: .12, after: o.afterA }); g.restore();
    g.save(); g.translate(260 * (1 - eo(k)), 0); card(g, CBOT, t, b, { col: V6C, year: '2026', game: 'GTA 6', noCredit: !o.credit, veil: .12, after: o.afterB }); g.restore();
    g.restore(); NOREC = nr;
  }
  function hookBeat(g, t) {
    if (t >= T.nameCut) return;
    hookSplit(g, t, U.hookA, U.hookB, seg(t, T.payW - .05, T.payW + .25));
    stamp(g, 'CHARACTER SWITCH', CX, (CTOP0.y + CTOP0.h + CBOT0.y) / 2, 64, t, T.payW - .02, CREAM, INK, -.02);
  }
  function seamBeat(g, t) {
    if (t < T.seamIn - .02) return;
    hookFull(g, t, U.seam, eo(seg(t, T.seamIn, T.seamIn + .22)));
  }

  /* our diagram of the switch: three tokens, a dot that climbs to a satellite tile and drops onto another one */
  function token(g, x, y, col, s, on) {
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(6, 92, 74, 16, 0, 0, TAU); g.fill();
    g.fillStyle = col; rr(g, -62, 10, 124, 84, 40); g.fill(); disc(g, 0, -28, 40, col);
    if (on) { g.strokeStyle = CREAM; g.lineWidth = 8; g.beginPath(); g.arc(0, 20, 100, 0, TAU); g.stroke(); }
    g.restore();
  }
  function diagram(g, t, t0, cx, cy, sc, k, o) {
    if (k <= 0) return; o = o || {};
    var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1); g.translate(cx, cy); g.scale(sc, sc); g.translate(-CX, -1040);
    /* the tile in the sky */
    var ty = 800, tz = 1 + .4 * (1 - ALT(t));
    g.save(); g.translate(CX, ty); g.rotate(-.02);
    rr(g, -176, -126, 352, 252, 18); g.fillStyle = CREAM; g.fill();
    mapTile(g, -160, -110, 320, 220, .55 * tz, { fx: .42, fy: .5 });
    g.restore();
    /* path: token A → up → tile → down → token B */
    var A = [250, 1250], B = [770, 1250], C = [CX, 1300], P0 = [CX - 90, ty + 120], P1 = [CX + 90, ty + 120];
    var pk = o.loop ? ((t - t0) / 2.2) % 1 : seg(t, t0 + .15, t0 + 1.35);
    g.strokeStyle = 'rgba(251,243,228,.55)'; g.lineWidth = 8; g.setLineDash([22, 16]); g.lineDashOffset = -t * 80;
    g.beginPath(); g.moveTo(A[0], A[1] - 120); g.quadraticCurveTo(A[0], P0[1], P0[0], P0[1]); g.stroke();
    g.beginPath(); g.moveTo(P1[0], P1[1]); g.quadraticCurveTo(B[0], P1[1], B[0], B[1] - 120); g.stroke(); g.setLineDash([]);
    T2(g, '▲', A[0] - 50, 1000, 60, { col: V5C }); T2(g, '▼', B[0] + 50, 1000, 60, { col: V5C });
    token(g, A[0], A[1], V5C, 1, pk < .5); token(g, C[0], C[1] + 30, 'rgba(251,243,228,.55)', .8, false); token(g, B[0], B[1], SUN, 1, pk >= .98);
    /* the dot */
    var p; if (pk < .5) { var u = eio(pk / .5); p = [lerp(A[0], P0[0], u * u), lerp(A[1] - 120, P0[1] - 40, Math.sqrt(u))]; } else { var v = eio((pk - .5) / .5); p = [lerp(P1[0], B[0], Math.sqrt(v)), lerp(P1[1] - 40, B[1] - 120, v * v)]; }
    disc(g, p[0], p[1], 26, CREAM); disc(g, p[0], p[1], 14, V6C);
    g.restore(); NOREC = nr;
  }
  function nameBeat(g, t) {
    if (t < T.nameCut - .02 || t >= T.v5Cut) return;
    var k = eo(seg(t, T.nameCut, T.nameCut + .3));
    stamp(g, 'CHARACTER SWITCH', CX, 560, 84, t, T.nameCut + .08, CREAM, INK, -.025);
    diagram(g, t, T.nameCut, CX, 1040, 1, k);
    var kt = seg(t, T.threeW, T.threeW + .2), nr = NOREC; NOREC = nr || kt < .999;
    if (kt > 0) { g.save(); g.globalAlpha *= kt; chip(g, '3 CHARACTERS', CX, 1400, 44, V5C, INK, { rot: .015 }); g.restore(); }
    NOREC = nr;
  }

  /* source points in the clips (x, y as 0..1 of the frame) */
  var MANP = [.6, .56], PICKP = [.5, .6], JUMPP = [.5, .62], COUCHP = [.5, .55];
  var H5 = ['GTA V · GAMEPLAY VIDEO', 'ROCKSTAR GAMES · JUL 9 2013'], H6 = ['GTA VI · AN EXTENDED LOOK', 'ROCKSTAR GAMES · AUG 27 2026'];
  function inUse(u, t) { return u && t >= u.t0 && t < u.t1; }
  /* between two cuts: the wide card holds with our cream flash inside */
  function wideFlash(g, box, t, col, head, hk) {
    g.fillStyle = CREAM; g.fillRect(box.x, box.y, box.w, box.h); g.fillStyle = col; g.fillRect(box.x, box.y + box.h - 8, box.w, 8);
    reticle(g, 100, box.y + (head ? 92 : 0), 820, box.h - (head ? 92 : 0), t, INK, {});
    if (head) headStrip(g, head, box.y, col, null, null, hk == null ? 1 : hk);
  }

  /* GTA V, 2013: driveway → sky → chase, full width */
  function v5Wide(g, t) {
    if (t < T.v5Cut - .02 || t >= T.askCut) return;
    var kh = seg(t, T.v5Cut, T.v5Cut + .3), u = inUse(U.v5, t) ? U.v5 : inUse(U.v5b1, t) ? U.v5b1 : inUse(U.v5b2, t) ? U.v5b2 : null;
    if (!u) { wideFlash(g, WIDE, t, V5C, H5, kh); return; }
    wideCard(g, WIDE, t, u, { col: V5C, head: H5, headK: kh, tc: true, year: '2013', veil: u === U.v5b1 ? .1 : 0, after: function (gg, x, y, w, h, tt) {
      if (u === U.v5) { var s = srcAt(u, tt); if (s < 1.0) { var q = CLIP.toScreen(u, tt, MANP[0], MANP[1], x, y, w, h); ring(gg, q[0], q[1], 120, 170, seg(t, T.driveW - .35, T.driveW - .05), SUN); } }
      if (u === U.v5b2) { var q2 = CLIP.toScreen(u, tt, PICKP[0] - .04 * seg(tt, u.t0, u.t1), PICKP[1], x, y, w, h); ring(gg, q2[0], q2[1], 230, 150, seg(t, u.t0 + .1, u.t0 + .4), SUN); }
    } });
  }
  function v5Beat(g, t) {
    if (t < T.v5Cut - .02 || t >= T.askCut) return;
    tripLog(g, [['DRIVEWAY', T.driveW - .05], ['SKY', T.satW - .05, '▲'], ['CHASE', T.chaseW - .05, '▼', true]], t, CX, LOGY, 52, V5C);
  }
  /* ask: our own satellite tile with a huge ?, GTA 6; the tile pushes in 1.0 → 1.25 */
  function askBeat(g, t) {
    if (t < T.askCut - .02 || t >= T.factCut) return;
    var k = eo(seg(t, T.askCut, T.askCut + .3)), nr = NOREC; NOREC = true;
    var zk = eio(seg(t, T.askCut + .1, T.factCut)), sc = lerp(1, 1.25, zk) * kn(t, T.sixW, .05);
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1);
    var w = 660, h = 560, X = -w / 2, Y = -h / 2, z = .7 + .5 * zk;
    g.translate(CX, 990); g.scale(sc, sc);
    rr(g, X + 10, Y + 16, w, h, 18); g.fillStyle = 'rgba(0,0,0,.5)'; g.fill();
    rr(g, X - 8, Y - 8, w + 16, h + 16, 22); g.fillStyle = V6C; g.fill();
    mapTile(g, X, Y, w, h, z, { fx: .55 + .04 * zk, fy: .4 });
    g.fillStyle = 'rgba(10,12,16,.35)'; rr(g, X, Y, w, h, 14); g.fill();
    reticle(g, X, Y, w, h, t, V6C, { noLabel: true });
    var qs = lerp(1.6, 1, eo(seg(t, T.askCut + .1, T.askCut + .35))) * kn(t, T.sixW, .12), qr = .06 * Math.sin(TAU * (t - T.askCut) / 1.6);
    g.save(); g.translate(-30, 20); g.rotate(qr); g.scale(qs, qs); T2(g, '?', 0, 0, 380, { col: CREAM }); g.restore();
    g.restore(); NOREC = nr;
    stamp(g, 'GTA 6', CX, 640, 96, t, T.askCut + .15, V6C, INK, .03);
  }
  /* fact: Rockstar's words answer the question. Two name tiles, a YOU pin hops between them through the sky */
  function nameTile(g, s, x, y, col, k, t, w) {
    if (k <= 0) return; var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.translate(x, y); var sc = lerp(.6, 1, eo(k)) * kn(t, w, .08); g.scale(sc, sc); g.globalAlpha *= clamp(k * 2, 0, 1);
    rr(g, -160 + 8, -110 + 12, 320, 220, 26); g.fillStyle = 'rgba(0,0,0,.45)'; g.fill();
    rr(g, -160, -110, 320, 220, 26); g.fillStyle = CREAM; g.fill(); g.fillStyle = col; g.fillRect(-160, 70, 320, 40);
    T2(g, s, 0, -14, 92, { col: INK, max: 280 });
    g.restore(); NOREC = nr;
  }
  function pinAt(t) {
    /* the YOU pin: on JASON, hops to LUCIA on "switch", back on "Lucia"; in the lock beat it tries and falls back */
    var J = [270, 1000], L = [750, 1000];
    function hop(a, b, k, h) { return [lerp(a[0], b[0], eio(k)), lerp(a[1], b[1], k) - (h || 260) * Math.sin(Math.PI * k)]; }
    if (t < T.hop1) return J;
    if (t < T.hop1 + .7) return hop(J, L, seg(t, T.hop1, T.hop1 + .7), 90);
    if (t < T.hop2) return L;
    if (t < T.hop2 + .7) return hop(L, J, seg(t, T.hop2, T.hop2 + .7), 90);
    if (t < T.tryIn) return J;
    var k = seg(t, T.tryIn, T.tryIn + .8); /* tries the hop, hits the lock at mid, falls back */
    if (k < .45) return hop(J, L, k * .9, 40);
    var b = hop(J, L, .405, 40); return [lerp(b[0], J[0], eio((k - .45) / .55)), lerp(b[1], J[1], eio((k - .45) / .55))];
  }
  function pin(g, p, k) {
    if (k <= 0) return; var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1); g.translate(p[0], p[1] - 160);
    g.fillStyle = V6C; g.beginPath(); g.moveTo(-18, 30); g.lineTo(0, 62); g.lineTo(18, 30); g.closePath(); g.fill();
    chip(g, 'YOU', 0, 0, 52, V6C, INK, { rot: 0 });
    g.restore(); NOREC = nr;
  }
  function padlock(g, x, y, s, closed) {
    g.save(); g.translate(x, y); g.scale(s, s);
    g.strokeStyle = '#c9ced6'; g.lineWidth = 26; g.lineCap = 'butt'; g.beginPath(); g.arc(0, -40 - (closed ? 0 : 26), 58, Math.PI, 0); g.lineTo(58, -40 + (closed ? 0 : -26) + 10); g.stroke();
    g.beginPath(); g.moveTo(-58, -40 - (closed ? 0 : 26)); g.lineTo(-58, -30); g.stroke();
    rr(g, -95, -40, 190, 150, 22); g.fillStyle = SUN; g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
    disc(g, 0, 20, 18, INK); g.fillStyle = INK; g.fillRect(-7, 20, 14, 46);
    g.restore();
  }
  function arrows(g, t, k, spin) {
    if (k <= 0) return; var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= k; g.translate(CX, 1000); g.rotate(spin); T2(g, '⇄', 0, 0, 110, { col: CREAM }); g.restore(); NOREC = nr;
  }
  function source(g, k) {
    if (k <= 0) return; var ns = NOREC; NOREC = ns || k < .999; g.save(); g.globalAlpha *= k;
    rr(g, 110, 1250, 800, 150, 16); g.fillStyle = 'rgba(16,20,26,.88)'; g.fill();
    T2(g, 'ROB NELSON · ROCKSTAR NORTH', CX, 1295, 48, { col: CREAM, max: 760 });
    M2(g, 'FAMITSU · AUG 2026 · TRANSLATED', CX, 1360, 32, { col: 'rgba(251,243,228,.8)', align: 'center', ls: 1 });
    g.restore(); NOREC = ns;
  }
  function factBeat(g, t) {
    if (t < T.factCut - .02 || t >= T.v6Cut) return;
    stamp(g, 'YOU CAN SWITCH', CX, 660, 96, t, T.factCut + .1, CREAM, INK, -.02);
    nameTile(g, 'JASON', 270, 1000, V6C, seg(t, T.factCut + .1, T.factCut + .35), t, T.jasonW);
    nameTile(g, 'LUCIA', 750, 1000, V6C, seg(t, T.factCut + .2, T.factCut + .45), t, T.luciaW);
    arrows(g, t, seg(t, T.factCut + .3, T.factCut + .55), TAU * eio(seg(t, T.hop1, T.hop1 + .7)) * .5 + TAU * eio(seg(t, T.hop2, T.hop2 + .7)) * .5);
    pin(g, pinAt(t), seg(t, T.factCut + .4, T.factCut + .6));
    source(g, seg(t, T.factCut + .3, T.factCut + .5));
  }
  /* dip: "But just like GTA 5, the story can lock you in." Rockstar North's words land on "just", the chip on "story",
     the padlock drops onto the switch on "lock"; the YOU pin tries the hop and bounces off */
  function dipBeat(g, t) {
    if (t < T.lockCut - .02 || t >= T.endCut) return;
    nameTile(g, 'JASON', 270, 1000, V6C, seg(t, T.lockCut + .05, T.lockCut + .3), t, T.lockCut + .3);
    nameTile(g, 'LUCIA', 750, 1000, V6C, seg(t, T.lockCut + .12, T.lockCut + .37), t, T.lockCut + .37);
    arrows(g, t, seg(t, T.lockCut + .2, T.lockCut + .45), TAU * .5 * eio(seg(t, T.lockCut + .2, T.lockCut + .9)));
    if (t >= T.lockW - .35) {
      var fk = eo(seg(t, T.lockW - .35, T.lockLand)), ly = lerp(780, 1010, fk), sq = kn(t, T.lockLand, .1);
      g.save(); g.globalAlpha *= clamp(fk * 4, 0, 1); padlock(g, CX, ly, .75 * sq, t >= T.lockLand); g.restore();
    }
    pin(g, pinAt(t), seg(t, T.lockCut + .3, T.lockCut + .5));
    stamp(g, 'STORY CAN LOCK IT', CX, 1185, 70, t, T.storyW - .75, SUN, INK, -.02);
    var qk = seg(t, T.quoteIn, T.quoteIn + .25);
    if (qk > 0) {
      var nq = NOREC; NOREC = nq || qk < .999;
      g.save(); g.globalAlpha *= clamp(qk * 3, 0, 1); g.translate(CX, 698 + 30 * (1 - eo(qk))); g.rotate(-.012);
      rr(g, -410 + 6, -115 + 9, 820, 230, 16); g.fillStyle = 'rgba(0,0,0,.45)'; g.fill();
      rr(g, -410, -115, 820, 230, 16); g.fillStyle = CREAM; g.fill(); g.fillStyle = V5C; g.fillRect(-410, -115, 16, 230);
      T2(g, '"LIKE GTA V …', 6, -46, 80, { col: INK, max: 740 });
      T2(g, 'WE RESTRICT SWITCHING."', 6, 46, 80, { col: INK, max: 740 });
      g.restore(); NOREC = nq;
    }
    source(g, seg(t, T.quoteIn + .1, T.quoteIn + .3));
  }
  /* GTA VI, 2026: Rockstar's 18:58 for 0.6 s, then the parachute, our flash, the satellite view, full width */
  function v6Wide(g, t) {
    if (t < T.chuteIn - .02 || t >= T.lockIn) return;
    var kh = seg(t, T.chuteIn, T.chuteIn + .25);
    if (inUse(U.c1, t)) wideCard(g, WIDE, t, U.c1, { col: V6C, head: H6, headK: kh, tc: true, year: '2026', smooth: true, after: function (gg, x, y, w, h, tt) {
      var q = CLIP.toScreen(U.c1, tt, JUMPP[0], JUMPP[1], x, y, w, h); ring(gg, q[0], q[1], 110, 160, seg(t, T.chuteW - .3, T.chuteW), SUN);
    } });
    else if (inUse(U.c2, t)) wideCard(g, WIDE, t, U.c2, { col: V6C, head: H6, tc: true, year: '2026', veil: .16 });
    else wideFlash(g, WIDE, t, V6C, H6, 1);
  }
  function v6Beat(g, t) {
    if (t < T.v6Cut - .02 || t >= T.lockIn) return;
    if (t < T.chuteIn) {
      /* Rockstar's own timeline: 0:00 to 26:48 (BRIEF F10), the head runs to 18:58, in 0.6 s */
      var k = eo(seg(t, T.v6Cut, T.v6Cut + .2)), nr = NOREC; NOREC = true;
      g.save(); g.globalAlpha *= clamp(k * 2, 0, 1);
      header(g, H6[0], H6[1], V6C, 560, 1);
      g.save(); g.translate(CX, 840); var sc = lerp(1.5, 1, k) * kn(t, T.v6Cut + .2, .08); g.scale(sc, sc); chip(g, '2026', 0, 0, 230, V6C, INK, { rot: -.03 }); g.restore();
      var x0 = 160, x1 = 860, by = 1160, kp = eio(seg(t, T.v6Cut + .05, T.v6Cut + .4)), px = lerp(x0, lerp(x0, x1, 1138 / 1608), kp);
      rr(g, 110, 1050, 800, 300, 24); g.fillStyle = ASH; g.fill(); g.strokeStyle = V6C; g.lineWidth = 5; g.stroke();
      g.strokeStyle = 'rgba(251,243,228,.25)'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, by); g.lineTo(x1, by); g.stroke();
      g.strokeStyle = V6C; g.beginPath(); g.moveTo(x0, by); g.lineTo(px, by); g.stroke(); disc(g, px, by, 28, V6C); disc(g, px, by, 15, CREAM);
      M2(g, '0:00', x0, by + 70, 34, { col: 'rgba(251,243,228,.7)', align: 'center', ls: 1 });
      M2(g, '26:48', x1, by + 70, 34, { col: 'rgba(251,243,228,.7)', align: 'center', ls: 1 });
      var km = seg(t, T.v6Cut + .3, T.v6Cut + .45); if (km > 0) { g.save(); g.globalAlpha *= clamp(km * 3, 0, 1); g.translate(px, by - 70); var s2 = lerp(1.4, 1, eo(km)); g.scale(s2, s2); chip(g, '18:58', 0, 0, 52, V6C, INK, { rot: 0 }); g.restore(); }
      g.restore(); NOREC = nr;
      return;
    }
    tripLog(g, [['PARACHUTE', T.chuteW - .05], ['SKY', T.sat6W - .05, '▲']], t, CX, LOGY, 52, V6C);
  }
  /* the wow: both trips in lockstep, 2013 over 2026, the tapes falling together, one shared flash on the landing */
  function lockWide(g, t) {
    if (t < T.lockIn - .02 || t >= T.lockOut) return;
    var k = eo(seg(t, T.lockIn, T.lockIn + .22));
    g.save(); g.translate(0, -60 * (1 - k));
    wideCard(g, LOCKT, t, inUse(U.lk5a, t) ? U.lk5a : U.lk5b, { col: V5C, tag: '2013 · GTA 5', noCredit: true, veil: .08 });
    g.restore();
    g.save(); g.translate(0, 60 * (1 - k));
    var B = LOCKB;
    if (t < T.couchIn) {
      var z = lerp(.9, 2.6, eio(seg(t, T.lockIn, T.couchIn)));
      g.save(); g.beginPath(); g.rect(B.x, B.y, B.w, B.h); g.clip(); mapTile(g, B.x, B.y, B.w, B.h, z, { fx: .45, fy: .42 }); g.restore();
      g.fillStyle = V6C; g.fillRect(B.x, B.y + B.h - 8, B.w, 8);
      T.steps.forEach(function (s) { var f = bump(t, s - .06, .22); if (f > 0) { g.save(); g.globalAlpha *= f; g.fillStyle = CREAM; g.fillRect(B.x, B.y, B.w, B.h); g.restore(); } });
      reticle(g, 100, B.y, 820, B.h, t, V6C, {});
      var nr = NOREC; NOREC = true; chip(g, '2026 · GTA 6', 100 + (tw('2026 · GTA 6', 44) + 35) / 2 + 10, B.y + 52, 44, V6C, INK, { rot: -.02 }); chip(g, 'OUR DRAWING', 750, B.y + B.h - 52, 36, CREAM, INK, { rot: .02 }); NOREC = nr;
    } else {
      wideCard(g, B, t, U.lkc, { col: V6C, tag: '2026 · GTA 6', noCredit: true });
    }
    /* the shared flash on the landing, over both */
    var f = bump(t, T.couchIn - .08, .3);
    if (f > 0) { g.save(); g.globalAlpha *= .85 * f; g.fillStyle = CREAM; g.fillRect(0, LOCKT.y, W, LOCKB.y + LOCKB.h - LOCKT.y); g.restore(); }
    g.restore();
  }
  function lockBeat(g, t) {
    if (t < T.lockIn - .02 || t >= T.lockOut) return;
    var kc = seg(t, T.lockIn + .15, T.lockIn + .35), nr = NOREC; NOREC = nr || kc < .999;
    NOREC = nr;
    tripLog(g, [['PARACHUTE', -1], ['SKY', -1, '▲'], ['COUCH', T.couchW - .05, '▼', true]], t, CX, LOGY, 52, V6C);
  }
  /* the landing, full width: SAME CAMERA TRIP */
  function couchWide(g, t) {
    if (t < T.lockOut - .02 || t >= T.lockCut) return;
    wideCard(g, WIDE, t, U.couch, { col: V6C, head: H6, tc: true, year: '2026', after: function (gg, x, y, ww, hh, tt) {
      var q = CLIP.toScreen(U.couch, tt, COUCHP[0], COUCHP[1], x, y, ww, hh); ring(gg, q[0], q[1], 420, 260, seg(t, T.lockOut, T.lockOut + .3), SUN);
    } });
  }
  function couchBeat(g, t) {
    if (t < T.lockOut - .02 || t >= T.lockCut) return;
    stamp(g, 'SAME CAMERA TRIP', CX, 820, 86, t, T.sameS, CREAM, INK, -.03);
    tripLog(g, [['PARACHUTE', -1], ['SKY', -1, '▲'], ['COUCH', -1, '▼', true]], t, CX, LOGY, 52, V6C);
  }
  /* end: the split again, both cards full width, 13 YEARS APART on the seam */
  function endWide(g, t) {
    if (t < T.endCut - .02 || t >= T.spotCut) return;
    var k = eo(seg(t, T.endCut, T.endCut + .3));
    g.save(); g.translate(-300 * (1 - k), 0); wideCard(g, ENDT, t, U.endA, { col: V5C, tag: '2013 · GTA 5', noCredit: true, noLabel: true, veil: .12 }); g.restore();
    g.save(); g.translate(300 * (1 - k), 0); wideCard(g, ENDB, t, U.endB, { col: V6C, tag: '2026 · GTA 6', tagY: ENDB.h - 60, noCredit: true, noLabel: true, veil: .12 }); g.restore();
  }
  function endBeat(g, t) {
    if (t < T.endCut - .02 || t >= T.spotCut) return;
    var k = seg(t, T.endCut + .1, T.endCut + .35), nr = NOREC; NOREC = true;
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1);
    tripLog(g, [['DRIVEWAY', -1], ['SKY', -1, '▲'], ['CHASE', -1, '▼', true]], t, CX, ENDT.y + 130, 42, V5C);
    tripLog(g, [['PARACHUTE', -1], ['SKY', -1, '▲'], ['COUCH', -1, '▼', true]], t, CX, ENDB.y + 130, 42, V6C);
    g.restore(); NOREC = nr;
    var sy = (ENDT.y + ENDT.h + ENDB.y) / 2;
    stamp(g, 'SAME CAMERA TRIP', CX, sy, 80, t, T.sameE, CREAM, INK, -.03);
    stamp(g, '13 YEARS APART', CX, ENDB.y + ENDB.h / 2 + 20, 104, t, T.apartW - .05, SUN, INK, .02);
  }
  /* the closing question, about the viewer's own game; our diagram's dot keeps climbing */
  function spotBeat(g, t) {
    if (t < T.spotCut - .02 || t >= DUR) return;
    var k = eo(seg(t, T.spotCut, T.spotCut + .3)), out = 1 - seg(t, T.seamIn - .25, T.seamIn - .02), nr = NOREC; NOREC = nr || k < .999 || out < .999;
    g.save(); g.globalAlpha *= out;
    stamp(g, 'SEEN IT', CX, 600, 150, t, T.spotCut + .05, CREAM, INK, -.03);
    stamp(g, 'IN YOUR GAME?', CX, 790, 110, t, T.spotCut + .2, V6C, INK, .02);
    /* 13 YEARS APART carries over from the split, up top, until the loop */
    var ak = 1 - seg(t, T.seamIn - .2, T.seamIn - .02); if (ak > 0) { g.save(); g.globalAlpha *= ak; stamp(g, '13 YEARS APART', CX, 425, 70, t, T.spotCut + .02, SUN, INK, .02); g.restore(); }
    diagram(g, t, T.spotCut, CX, 1170, .62, k, { loop: true });
    g.restore(); NOREC = nr;
  }

  function wideLayer(g, t) { v5Wide(g, t); v6Wide(g, t); lockWide(g, t); couchWide(g, t); endWide(g, t); }
  function props(g, t) {
    hookBeat(g, t); nameBeat(g, t); v5Beat(g, t); askBeat(g, t); factBeat(g, t); v6Beat(g, t); lockBeat(g, t); couchBeat(g, t); dipBeat(g, t); endBeat(g, t); spotBeat(g, t);
  }

  /* CAPTIONS: cream tape near the top of the safe box, phrase by phrase (hook, name, end and spot have their own type) */
  var BREAK = {}, SPLIT = { v5: ['2013:'], v6: ['look:'], dip: ['5,'] };
  var CAPS = (function () {
    var outc = [];
    VO.lines.forEach(function (l) {
      if (l.id === 'hook' || l.id === 'name' || l.id === 'end' || l.id === 'spot') return;
      var cur = [], ws = l.words;
      ws.forEach(function (w, i) { cur.push(w); if ((/[.?!]["”]?$/.test(w.w) || (SPLIT[l.id] || []).indexOf(w.w.toLowerCase()) >= 0) && i < ws.length - 1) { cur.id = l.id; outc.push(cur); cur = []; } });
      if (cur.length) { cur.id = l.id; outc.push(cur); }
    });
    return outc.map(function (ws) { return { id: ws.id, t0: ws[0].t0, t1: ws[ws.length - 1].t1, s: ws[0].t0 - .04, words: ws }; });
  })();
  var STRESS = [], CAPY = 480, CUTS = [];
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
    g.save(); g.globalAlpha *= ko; cond(g, 'condensed'); var cpx = 64; font(g, cpx, 900); ls(g, 1); g.textBaseline = 'alphabetic';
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
        var isG = /^GTA$/.test(up[i]); g.fillStyle = isG ? RED : INK; g.fillText(up[i], x, y); x += ws[i] + gap;
      });
      g.restore();
    });
    g.restore(); unst(g); ls(g, 0);
  }

  /* =====================================================================================================
     FRAME
     ===================================================================================================== */
  var POSTERMODE = false, STAGEC = '#0a0b0d';
  function stage(g) { g.fillStyle = STAGEC; g.fillRect(0, 0, W, H); }
  function railClip(g) { g.beginPath(); if (LIVE2.clip) g.rect(BX0, 0, BX1 - BX0, BY1 + 20); else g.rect(-500, -500, 2080, BY1 + 520); g.clip(); }
  function mapLayer(g, t) {
    var a = ALT(t), s = lerp(1.5, .9, a);
    g.save(); g.globalAlpha = .55;
    var cx = 1000 + 60 * Math.sin(TAU * t / DUR), cy = 1200 + 40 * Math.cos(TAU * t / DUR);
    g.translate(W / 2, H / 2); g.scale(s, s); g.drawImage(MAP, -cx, -cy); g.restore();
    g.fillStyle = 'rgba(8,10,13,.45)'; g.fillRect(0, 0, W, H);
    var vg = g.createRadialGradient(510, 900, 300, 510, 900, 1250); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  }
  function plateLayer(g, t) {
    var u = CLIP.activePlate(t);
    if (!u) return;
    var k = seg(t, u.t0, u.t0 + .2) * (1 - seg(t, u.t1 - .2, u.t1));
    g.save(); g.globalAlpha = k; CLIP.plate(g, t, 0, 0, W, H, { dim: .58, blur: 3 }); g.restore();
  }
  function push(t) { if (t < 1.4) return 1 + .035 * (1 - eio(seg(t, .05, 1.4))); if (t >= T.seamIn) return 1 + .035 * eio(seg(t, T.seamIn + .05, DUR)); return 1 + .012 * Math.sin(TAU * t / 3.1); }
  function frame(g, t) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    stage(g);
    if (LIVE2.bg) { g.drawImage(BG, 0, 0); mapLayer(g, t); plateLayer(g, t); }
    /* the full-width hook card bleeds past the rail (a background band); everything else stays inside it */
    hookOuter(g, t);
    wideLayer(g, t);
    var dw = seg(t, 0, .6) * (1 - seg(t, DUR - .6, DUR - .05));
    var ddx = 3 * osc(t, 13, .3) * dw, ddy = 3 * osc(t, 11, 2.1) * dw, ps = push(t);
    g.save(); railClip(g); g.translate(510 + ddx, 900 + ddy); g.scale(ps, ps); g.translate(-510, -900);
    props(g, t); g.restore();
    g.save(); railClip(g);
    if (POSTERMODE) hookTitle(g, t, 1);
    else if (t < T.seamIn) hookTitle(g, t, 1 - eio(seg(t, T.titleOut, T.titleOut + .25)));
    else hookTitle(g, t, eio(seg(t, T.seamIn, T.seamIn + .25)));
    g.restore();
    if (!POSTERMODE && LIVE.text) { captions(g, t); }
    if (LIVE2.bg) liftWipe(g, t);
    if (LIVE.grain && NOISE && LIVE2.bg) { g.globalAlpha = .05; g.globalCompositeOperation = 'overlay'; var o = Math.floor(t * 24) * 37 % 256; g.fillStyle = g.createPattern(NOISE, 'repeat'); g.translate(-o, -o); g.fillRect(o, o, W, H); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  }
  /* frame 0 and the seam: the hook card is a full-width band drawn under the props (it is the frame's background) */
  function hookOuter(g, t) {
    if (t < T.payW + .2) hookFull(g, t, U.hook, t < T.payW ? 1 : 1 - seg(t, T.payW, T.payW + .15));
    seamBeat(g, t);
  }
  function TEXTS(t) {
    var o = [];
    function Tx(id, text, a, b) { if (t >= a && t < b) o.push({ id: id, text: text, x0: 0, y0: 0, x1: 0, y1: 0 }); }
    Tx('title', 'GTA 6 KEPT THIS', 0, T.titleOut + .15); Tx('title', 'GTA 6 KEPT THIS', T.seamIn + .15, DUR + 1);
    Tx('y5', '2013 · GTA 5', 0, T.payW + .1); Tx('y5', '2013 · GTA 5', T.seamIn + .15, DUR + 1);
    Tx('y5', '2013 · GTA 5', T.payW + .1, T.nameCut - .02); Tx('y5', '2013 · GTA 5', T.endCut + .3, T.spotCut - .02);
    Tx('y6', '2026 · GTA 6', T.payW + .1, T.nameCut - .02); Tx('y6', '2026 · GTA 6', T.endCut + .3, T.spotCut - .02);
    Tx('cs', 'CHARACTER SWITCH', T.payW + .2, T.nameCut - .02);
    Tx('cs', 'CHARACTER SWITCH', T.nameCut + .15, T.v5Cut - .02);
    Tx('three', '3 CHARACTERS', T.threeW + .03, T.v5Cut - .02);
    Tx('p5', 'GTA V · GAMEPLAY VIDEO', T.v5Cut + .15, T.askCut - .02);
    Tx('d5', 'ROCKSTAR GAMES · JUL 9 2013', T.v5Cut + .15, T.askCut - .02);
    Tx('drive', 'DRIVEWAY', T.driveW + .1, T.askCut - .02); Tx('drive', 'DRIVEWAY', T.endCut + .3, T.spotCut - .02);
    Tx('chase', 'CHASE', T.chaseW + .1, T.askCut - .02); Tx('chase', 'CHASE', T.endCut + .3, T.spotCut - .02);
    Tx('ask6', 'GTA 6', T.askCut + .3, T.factCut - .02);
    Tx('ycs', 'YOU CAN SWITCH', T.factCut + .25, T.v6Cut - .02);
    Tx('jl', 'JASON LUCIA', T.factCut + .4, T.v6Cut - .02); Tx('jl', 'JASON LUCIA', T.lockCut + .35, T.endCut - .02);
    Tx('src', 'ROB NELSON · ROCKSTAR NORTH', T.factCut + .45, T.v6Cut - .02); Tx('src', 'ROB NELSON · ROCKSTAR NORTH', T.quoteIn + .25, T.endCut - .02);
    Tx('src2', 'FAMITSU · AUG 2026 · TRANSLATED', T.factCut + .45, T.v6Cut - .02); Tx('src2', 'FAMITSU · AUG 2026 · TRANSLATED', T.quoteIn + .25, T.endCut - .02);
    Tx('y2026', '2026', T.v6Cut + .15, T.lockIn - .02); Tx('y2026', '2026', T.lockOut + .05, T.lockCut - .02);
    Tx('p6', 'GTA VI · AN EXTENDED LOOK', T.chuteIn + .15, T.lockIn - .02); Tx('p6', 'GTA VI · AN EXTENDED LOOK', T.lockOut + .05, T.lockCut - .02);
    Tx('d6', 'ROCKSTAR GAMES · AUG 27 2026', T.chuteIn + .15, T.lockIn - .02); Tx('d6', 'ROCKSTAR GAMES · AUG 27 2026', T.lockOut + .05, T.lockCut - .02);
    Tx('chute', 'PARACHUTE', T.chuteW + .1, T.lockCut - .02); Tx('chute', 'PARACHUTE', T.endCut + .3, T.spotCut - .02);
    Tx('y5', '2013 · GTA 5', T.lockIn + .1, T.lockOut - .02); Tx('y6', '2026 · GTA 6', T.lockIn + .1, T.lockOut - .02);
    Tx('couch', 'COUCH', T.couchW + .1, T.lockCut - .02); Tx('couch', 'COUCH', T.endCut + .3, T.spotCut - .02);
    Tx('same', 'SAME CAMERA TRIP', T.sameS + .08, T.lockCut - .02); Tx('same', 'SAME CAMERA TRIP', T.sameE + .08, T.spotCut - .02);
    Tx('lockc', 'STORY CAN LOCK IT', T.storyW - .6, T.endCut - .02);
    Tx('quote', '"LIKE GTA V … WE RESTRICT SWITCHING."', T.quoteIn + .09, T.endCut);
    Tx('apart', '13 YEARS APART', T.apartW + .05, T.seamIn - .15);
    Tx('spot', 'SEEN IT', T.spotCut + .15, T.seamIn - .15); Tx('spot2', 'IN YOUR GAME?', T.spotCut + .3, T.seamIn - .15);
    return o;
  }

  /* ---------- times, clips and sound events, all from the voice ---------- */
  function initTimes() {
    T.payW = 1.4;
    T.nameCut = start('name') - .15; T.titleOut = T.nameCut - .3; T.threeW = start('name') - .05;
    T.v5Cut = start('v5') + .55; T.v5Clip = T.v5Cut + .3; T.driveW = at('v5', 'driveway'); T.satW = at('v5', 'satellite');
    T.v5bIn = start('v5b') - .25; T.chaseW = at('v5b', 'car'); T.chaseCut = T.chaseW - .09;
    T.askCut = start('ask') - .14; T.sixW = at('ask', '6');
    /* round 2: Rockstar's words answer the question before the Extended Look trip */
    T.factCut = start('fact') - .02;
    T.switchW = at('fact', 'switch'); T.hop1 = T.switchW - .1; T.jasonW = at('fact', 'jason'); T.luciaW = at('fact', 'lucia'); T.hop2 = T.luciaW + .25;
    T.v6Cut = start('v6') - .14; T.chuteIn = T.v6Cut + .62; T.chuteW = at('v6', 'parachute');
    T.flashW = at('v6b', 'flash'); T.flashCut = T.flashW - .1; T.c2In = T.flashCut + .36; T.sat6W = at('v6b', 'satellite');
    T.lockIn = T.sat6W + .62; T.couchW = at('v6b', 'couch'); T.couchIn = T.couchW - .1; T.lockOut = T.couchIn + .65;
    T.steps = [T.lockIn + .25, T.lockIn + .55]; T.sameS = T.lockOut;
    T.lockCut = start('dip') - .05; T.quoteIn = at('dip', 'just') - .05; T.storyW = at('dip', 'story'); T.lockW = at('dip', 'lock'); T.lockLand = lastw('dip') + .15; T.tryIn = T.lockLand + .15;
    T.endCut = start('end') - .17; T.sameE = start('end') - .1; T.apartW = at('end', 'thirteen');
    T.spotCut = lastw('end') + .05; T.gameW = at('spot', 'in'); T.seamIn = DUR - .3;
    ALTK = [[0, 0], [T.payW, 1], [T.nameCut, 1], [T.nameCut + .15, 0], [T.nameCut + .75, 1], [T.nameCut + 1.35, 0],
      [T.v5Cut, 0], [T.v5Clip + .74, .05], [T.satW + .2, 1], [T.v5bIn, 1], [T.chaseCut, .45], [T.chaseCut + .05, 0], [T.askCut, 0],
      [T.hop1, 0], [T.hop1 + .35, .5], [T.hop1 + .7, 0], [T.hop2, 0], [T.hop2 + .35, .5], [T.hop2 + .7, 0],
      [T.v6Cut, .1], [T.chuteIn, .3], [T.flashCut + .1, .3], [T.sat6W, 1], [T.lockIn, 1], [T.steps[0], .66], [T.steps[1], .33], [T.couchIn, 0],
      [T.endCut, .6], [T.endCut + 1.2, 1], [T.spotCut, 1], [T.seamIn - .1, 0], [DUR, 0]];
    CLIP.reset();
    U.hook = CLIP.use('v5up', 0, T.payW + .2, { from: 1.4, speed: .9, zoom: [1.7, 1.0], focus: [.5, .5], note: 'frame 0: GTA V Gameplay Video 2:23, the camera rises out of the driveway toward the satellite view; tagged 2013 · GTA 5, reticle + altitude tape climbing under GTA 6 KEPT THIS' });
    U.hookA = CLIP.use('v5up', T.payW, T.nameCut, { from: 3.42, speed: .24, zoom: [1.35, 1.1], focus: [.5, .5], note: 'hook split top: GTA V 2013 satellite view (2:25, after the flash), chips 2013 GTA 5, tape UP, CHARACTER SWITCH on the seam' });
    U.hookB = CLIP.use('elchute', T.payW, T.nameCut, { from: 1.0, speed: .2, zoom: [1.35, 1.1], focus: [.5, .5], note: 'hook split bottom: GTA VI 2026 satellite view (18:59), chips 2026 GTA 6, tape UP' });
    U.v5 = CLIP.use('v5up', T.v5Clip, start('v5b') - .25, { from: .3, speed: .95, zoom: [1.0, 1.12], focus: [.6, .5], note: 'GTA V 2:22 driveway, then the camera climbs to the satellite view; full width, ring on the man, log DRIVEWAY → SKY, clock' });
    U.v5b1 = CLIP.use('v5down', T.v5bIn + .35, T.chaseCut, { from: .6, speed: 1.0, zoom: [1.1, 1.0], focus: [.5, .5], note: 'GTA V 2:26 the satellite view drops toward the desert; tape DOWN' });
    U.v5b2 = CLIP.use('v5down', T.chaseCut + .05, T.askCut, { from: 2.35, speed: Math.min(.95, (3.28 - 2.35) / (T.askCut - T.chaseCut - .05)), zoom: [1.0, 1.08], focus: [.5, .6], note: 'GTA V 2:28 the pickup and police on the desert road; ring + log CHASE' });
    U.c1 = CLIP.use('elchute', T.chuteIn, T.flashCut, { from: 0, speed: .4 / (T.flashCut - T.chuteIn), zoom: [1.0, 1.3], focus: [.5, .55], note: 'GTA VI 18:58 a parachutist over the city, slowed with a frame blend; full width, ring on the jumper, log PARACHUTE, clock' });
    U.c2 = CLIP.use('elchute', T.c2In, T.lockIn, { from: .72, speed: (1.33 - .72) / (T.lockIn - T.c2In), zoom: [1.15, 1.0], focus: [.5, .5], note: 'GTA VI 18:58 out of the flash into the satellite view; tape UP, log SKY' });
    U.lk5a = CLIP.use('v5down', T.lockIn, T.couchIn, { from: 0, speed: 1.0 / (T.couchIn - T.lockIn), zoom: [1.0, 1.04], focus: [.5, .5], note: 'the wow, top: GTA V 2:25-2:26 steps down in lockstep with GTA VI below; its flash lands with the GTA VI landing' });
    U.lk5b = CLIP.use('v5down', T.couchIn, T.lockOut, { from: 1.0, speed: 1, zoom: [1.04, 1.08], focus: [.5, .5], note: 'the wow, top: GTA V 2:26 after the shared flash, the lower satellite view' });
    U.lkc = CLIP.use('elcouch', T.couchIn, T.lockOut, { from: 0, speed: 1, zoom: [1.0, 1.04], focus: [.5, .55], note: 'the wow, bottom: GTA VI 19:03 lands on the couch on the same beat as GTA V above (nobody named)' });
    U.couch = CLIP.use('elcouch', T.lockOut, T.lockCut, { from: T.lockOut - T.couchIn, speed: 1, zoom: [1.04, 1.1], focus: [.5, .55], note: 'GTA VI 19:04 the couch, full width; stamp SAME CAMERA TRIP, log COUCH' });
    U.endA = CLIP.use('v5up', T.endCut, T.spotCut, { from: 2.7, speed: Math.min(.2, .4 / (T.spotCut - T.endCut)), zoom: [1.25, 1.1], focus: [.5, .5], note: 'end split top: GTA V 2013 satellite view (2:24), full width, trip log, 13 YEARS APART' });
    U.endB = CLIP.use('elchute', T.endCut, T.spotCut, { from: 1.05, speed: Math.min(.14, .27 / (T.spotCut - T.endCut)), zoom: [1.25, 1.1], focus: [.5, .5], note: 'end split bottom: GTA VI 2026 satellite view, full width, trip log' });
    U.seam = CLIP.use('v5up', T.seamIn, DUR + .02, { from: 1.4 - (DUR - T.seamIn) * .9, speed: .9, zoom: [1.75, 1.7], focus: [.5, .5], note: 'loop seam: the frame-0 layout returns, tagged 2013 · GTA 5' });
    function plate(name, t0, t1, from, note, zoom) { return CLIP.use(name, t0, t1, { plate: true, from: from || 0, speed: 1, zoom: zoom || [1.1, 1.0], focus: [.5, .5], note: 'background plate, dimmed, under our cards: ' + note }); }
    plate('t2house', T.askCut, T.factCut, 0, 'Trailer 2, a room; pushes in under the ? tile', [1.0, 1.25]);
    plate('t2heli', T.factCut, T.factCut + 1.9, 0, 'Trailer 2, a helicopter over the swamp');
    plate('eltower', T.factCut + 1.9, T.v6Cut, 0, 'An Extended Look, a tower at night');
    plate('lgym', T.lockCut, T.lockCut + 2.1, 0, 'Launch Trailer');
    plate('v5plate', T.lockCut + 2.1, T.endCut, 0, 'GTA V Gameplay Video, a mission');
    /* sound: hits sit in the voice's pauses */
    G('f0', .02, 'tock', .05, .8);
    EV.push({ t: T.payW, type: 'whip', g: .5, id: 'pay' });
    WIPES = [{ t: T.nameCut, dir: 1 }, { t: T.v5Cut, dir: -1 }, { t: T.v5bIn + .15, dir: -1 }, { t: T.askCut, dir: 1 }, { t: T.factCut, dir: 1 }, { t: T.v6Cut, dir: -1 }, { t: T.lockCut, dir: 1 }, { t: T.endCut, dir: 1 }, { t: T.spotCut, dir: -1 }];
    WIPES.forEach(function (w, i) { G('lw' + i, w.t - .1, w.dir > 0 ? 'rise' : 'fall', .3, 1); });
    G('cs', T.nameCut + .1, 'slap', .3, 1);
    G('ask6', T.askCut + .17, 'slap', .3, .9);
    G('ycs', T.factCut + .1, 'slap', .3, .9);
    G('yr26', T.v6Cut + .2, 'pop', .3, 1);
    G('chute', T.chuteIn, 'tock', .3, .8);
    G('flash', T.flashCut, 'flash', .3, 1);
    G('step', T.steps[0], 'tock', .3, .7);
    /* the shared landing flash sits under "couch" on purpose (one breath), kept low */
    EV.push({ t: T.couchIn - .02, type: 'flash', g: .55, id: 'land' });
    G('same', T.sameS, 'slap', .35, 1);
    G('lock', T.lockLand, 'clunk', .35, 1);
    G('apart', T.apartW - .05, 'pop', .3, 1);
    G('spot', T.spotCut + .05, 'slap', .3, .9);
    CUTS = WIPES.map(function (w) { return w.t; }).concat([T.chuteIn, T.lockIn]).sort(function (a, b) { return a - b; });
    STRESS = [at('v5', 'driveway'), at('v5', 'satellite'), at('v5b', 'desert'), at('v5b', 'chase'), at('fact', 'switch'), at('v6', 'parachute'), at('v6b', 'flash'), at('v6b', 'couch'), at('dip', 'lock')];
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
    function whip(t, g) { nband(t, t + .28, 600, 3200, .12 * g, .02 * g, .9); }
    function ctick(t, g) { tick(t, .5 * g, 4200); osc2('sine', 1250, t, t + .05, [[t, 0], [t + .003, .06 * g], [t + .04, 0]]); }
    /* the sky lift: an airy sweep that climbs, or falls */
    function rise(t, g) { nband(t, t + .38, 500, 4200, .13 * g, .02 * g, 1.1); var o = osc2('sine', 300, t, t + .38, [[t, 0], [t + .05, .05 * g], [t + .36, 0]]); o.frequency.exponentialRampToValueAtTime(900, t + .36); }
    function fall(t, g) { nband(t, t + .38, 4200, 500, .13 * g, .02 * g, 1.1); var o = osc2('sine', 900, t, t + .38, [[t, 0], [t + .05, .05 * g], [t + .36, 0]]); o.frequency.exponentialRampToValueAtTime(260, t + .36); }
    /* the satellite flash: a bright burst with a soft thump */
    function flash(t, g) { nband(t, t + .25, 6000, 2500, .16 * g, .01 * g, .6); tick(t, 1.2 * g, 3000); thump(t, .25 * g, 180); }
    /* the padlock: a metal clunk */
    function clunk(t, g) { thump(t, .45 * g, 130); tick(t, 1.3 * g, 2200); tick(t + .05, .9 * g, 3400); osc2('triangle', 1650, t, t + .12, [[t, 0], [t + .003, .05 * g], [t + .1, 0]]); }
    var LEVEL = { tock: 2, slap: 3, pop: 2, whip: 2.5, ctick: 2, rise: 2.5, fall: 2.5, flash: 2.5, clunk: 3 };
    var TRIM = window.SFX_TRIM || {};
    var TYPE_DB = { tock: -18, slap: -14, pop: -16, whip: -17, ctick: -21, rise: -15, fall: -15, flash: -14, clunk: -13 };
    EV.forEach(function (e) {
      var g = (e.g == null ? 1 : e.g) * (LEVEL[e.type] || 1) * Math.pow(10, ((TRIM[e.id] || 0) + (TYPE_DB[e.type] || 0)) / 20);
      ({ slap: slap, tock: tock, pop: pop, whip: whip, ctick: ctick, rise: rise, fall: fall, flash: flash, clunk: clunk })[e.type](e.t, g);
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
    return Promise.all([CLIP.load('clips.json')].concat(fonts.map(function (f) { return document.fonts.load(f, 'Aa0?“…→▲▼⇄·+&\''); }))).then(function () { return document.fonts.ready; }).then(function () {
      BG = buildBG(); MAP = buildMap(); EV.length = 0; initTimes();
      window.FILM.POSTER = 2.2 + 1 / 60; /* the payoff split under GTA 6 KEPT THIS */
      window.FILM.SHOTS = [
        { id: 'hook', name: 'GTA 6 kept this', t0: 0, t1: start('name') },
        { id: 'name', name: 'The character switch', t0: start('name'), t1: start('v5') },
        { id: 'v5', name: '2013: driveway to satellite', t0: start('v5'), t1: start('v5b') },
        { id: 'v5b', name: 'Down onto a car chase', t0: start('v5b'), t1: start('ask') },
        { id: 'ask', name: 'Is it in GTA 6?', t0: start('ask'), t1: start('fact') },
        { id: 'fact', name: 'Switch between Jason and Lucia', t0: start('fact'), t1: start('v6') },
        { id: 'v6', name: '2026: a parachute', t0: start('v6'), t1: start('v6b') },
        { id: 'v6b', name: 'Flash, satellite, couch (lockstep)', t0: start('v6b'), t1: start('dip') },
        { id: 'dip', name: 'Just like GTA 5, the story can lock you in', t0: start('dip'), t1: start('end') },
        { id: 'end', name: 'Same camera trip, 13 years apart', t0: start('end'), t1: DUR }];
      window.READY = true;
    });
  }
  window.FILM = { bare: function () { ctx.setTransform(1, 0, 0, 1, 0, 0); stage(ctx); }, W: W, H: H, DUR: DUR, POSTER: 0, SLUG: 'gta-switch', SHOTS: [], init: init, render: render, frame: frame, LIVE: LIVE, LIVE2: LIVE2, T: T, GT: GT };
  window.BOUNDS_RUN = function (step) {
    BOUNDS = []; var o = {};
    for (var t = 0; t <= DUR + 1e-6; t += step || 1 / 15) { CURT = t; POSTERMODE = false; frame(ctx, t); }
    BOUNDS.forEach(function (b) { var r = o[b.text] || (o[b.text] = { text: b.text, from: b.t, to: b.t, x0: b.x0, x1: b.x1, y1: b.y1, n: 0 }); r.to = b.t; r.n++; r.x0 = Math.min(r.x0, b.x0); r.x1 = Math.max(r.x1, b.x1); r.y1 = Math.max(r.y1, b.y1); });
    BOUNDS = null; return Object.keys(o).map(function (k) { return o[k]; });
  };
  window.DUR = DUR; window.EV = EV; window.TEXTS = TEXTS; window.SCORE = SCORE; window.READY = false;
  window.render = function (t, s, sh, fps) { render(t, s, sh, fps); };
})();
