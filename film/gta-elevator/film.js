/* "In GTA 6, the whole party gets off. He stays on.": Delta, VIDEO-PLAN format 5 + 7 (an Extended Look detail, shown), slug gta-elevator.
   In Rockstar's GTA VI: An Extended Look (Aug 27 2026), one unbroken shot from 21:32.0: an elevator of party guests empties,
   the man in the dark suit stays on, presses a button himself (21:39.2), the doors close (21:43.2), stay shut about 7.9 s,
   and open on a dark, empty floor (21:51.1). Our edit skips 21:45.9-21:50.1 (another Delta film used it) and says so.
   Nobody is named; no mission, floor number, playability or loading is claimed. Muted official clips, each use under 5 s.
   Pure function of t. Contract: window.FILM, DUR, render(t), READY, EV, TEXTS(t), SCORE(ctx). Engine from gta-airport;
   set (a hotel elevator: steel doors, LED floor indicator, call buttons), look and native move (the door wipe) are new. */
(function () {
  'use strict';
  var W = 1080, H = 1920, VO = window.VO, DUR = VO.dur, CX = 510;
  var INK = '#0d0e10', BOARD = '#16181b', LED = '#ff9f1c', AMBER = LED, CREAM = '#f3ead6', CORAL = '#ff5b45', STEEL2 = '#b9c1c6';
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
  function free(m) {
    var B = [], M = [], F = [], p = 0;
    EDGES.forEach(function (e) { B.push([e - m, e + m]); });
    VOICED.forEach(function (v) { B.push([v.t0 - .03, v.t1 + .03]); });
    B.sort(function (x, y) { return x[0] - y[0]; });
    B.forEach(function (b) { var L = M[M.length - 1]; if (L && b[0] <= L[1]) L[1] = Math.max(L[1], b[1]); else M.push(b.slice()); });
    M.forEach(function (b) { if (b[0] > p) F.push([p, b[0]]); p = Math.max(p, b[1]); });
    F.push([p, DUR + 9]); return F;
  }
  var BODY = { slide: .45, tick: .05, thud: .2, stamp: .15, ding: .3, tickrun: .06, click: .06 };
  function nearGap(t, type, m) {
    var bd = BODY[type] || .12, best = null;
    free(m || .12).forEach(function (f) { var lo = f[0], hi = f[1] - bd; if (hi < lo) return; var c = clamp(t, lo, hi); if (best === null || Math.abs(c - t) < Math.abs(best - t)) best = c; });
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
  /* =====================================================================================================
     THE SET: a hotel elevator. Brushed-steel doors and panels, a black floor indicator with amber LED type, round call
     buttons with an amber ring when lit. One hero per beat: the footage card, the indicator, the doors or the one-shot ruler.
     Native move: THE DOOR WIPE. On a cut, two steel doors slide in from the sides and meet in the middle, then part again.
     ===================================================================================================== */
  var HOOKC = { x: 30, y: 340, w: 1020, h: 1080 }, FULL = { x: 0, y: 500, w: 1080, h: 900 };
  var T = {}, U = {}, BG, NOISE, WIPES = [], SHOWN = [];
  /* the man in the dark suit, centre of his back, in the source frame (absolute second, x, y as 0..1), read off full-res frames */
  var SUIT = [[1292.1, .45, .62], [1292.6, .52, .62], [1293.1, .53, .62], [1293.6, .55, .62], [1294.1, .55, .62], [1294.6, .58, .62], [1295.1, .58, .62], [1295.6, .60, .62], [1296.1, .55, .62], [1296.95, .58, .62], [1297.6, .58, .62]];
  var PANEL = [[1298.3, .84, .36], [1298.8, .80, .42], [1299.3, .73, .40], [1299.8, .75, .37], [1300.3, .80, .42], [1300.8, .83, .45], [1301.2, .82, .45]];
  var HAND = [[1299.15, .70, .52], [1299.4, .71, .50], [1299.8, .705, .52], [1299.95, .72, .55]];

  function buildBG() {
    var c = mk(W, H), g = c.getContext('2d'), r = mulberry(1288);
    var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#1b1d21'); gr.addColorStop(.7, '#121417'); gr.addColorStop(1, '#0a0b0d'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    /* brushed steel: fine vertical streaks */
    for (var k = 0; k < 2600; k++) { var x = r() * W; g.fillStyle = r() < .5 ? 'rgba(255,255,255,.018)' : 'rgba(0,0,0,.05)'; g.fillRect(x, r() * H, 1, 40 + r() * 260); }
    /* the door seam down the middle, faint */
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(W / 2 - 2, 0, 4, H);
    var lamp = g.createRadialGradient(540, -80, 10, 540, -80, 1100); lamp.addColorStop(0, 'rgba(255,190,110,.13)'); lamp.addColorStop(1, 'rgba(255,190,110,0)'); g.fillStyle = lamp; g.fillRect(0, 0, W, H);
    var vg = g.createRadialGradient(510, 900, 300, 510, 900, 1250); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    return c;
  }
  function srcAt(u, t) { var l = t - u.t0; if (u.freeze != null) l = Math.min(l, u.freeze); return u.from + l * u.speed; }
  function absAt(u, t) { return CLIP.manifest().clips[u.clip].in + srcAt(u, t); }
  function trackS(s, pts) {
    var i = 0; while (i < pts.length - 2 && s > pts[i + 1][0]) i++;
    var a = pts[i], b = pts[Math.min(i + 1, pts.length - 1)], k = b[0] === a[0] ? 0 : clamp((s - a[0]) / (b[0] - a[0]), 0, 1);
    return [lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
  }
  function trackAbs(u, t, pts) { return trackS(absAt(u, t), pts); }
  function mmss(s, dec) { var m = Math.floor(s / 60), ss = s - m * 60; return m + ':' + (dec ? (ss < 10 ? '0' : '') + ss.toFixed(1) : String(Math.floor(ss)).padStart(2, '0')); }

  /* steel panel with screws */
  function panel(g, x, y, w, h, o) {
    o = o || {}; rr(g, x + 10, y + 18, w, h, 16); g.fillStyle = 'rgba(0,0,0,.55)'; g.fill();
    var sg = g.createLinearGradient(x, y, x + w, y + h); sg.addColorStop(0, '#3a3f45'); sg.addColorStop(.5, '#2a2e33'); sg.addColorStop(1, '#202327'); rr(g, x, y, w, h, 16); g.fillStyle = sg; g.fill();
    g.lineWidth = 4; g.strokeStyle = o.edge || 'rgba(185,193,198,.55)'; g.stroke();
    [[x + 20, y + 20], [x + w - 20, y + 20], [x + 20, y + h - 20], [x + w - 20, y + h - 20]].forEach(function (p) { disc(g, p[0], p[1], 7, 'rgba(255,255,255,.22)'); g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(p[0] - 5, p[1]); g.lineTo(p[0] + 5, p[1]); g.stroke(); });
  }
  /* the floor indicator: black glass, amber LED text */
  function led(g, s, x, y, px, o) {
    o = o || {}; var w = (o.w || tw(s, px, 'normal', 800) + px * 1.1), h = px * 1.5;
    g.save(); rr(g, x - w / 2, y - h / 2, w, h, 12); g.fillStyle = '#060607'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#4a4f55'; g.stroke();
    g.shadowColor = 'rgba(255,159,28,.7)'; g.shadowBlur = px * .35;
    M2(g, s, x, y + 2, px, { col: o.col || LED, align: 'center', ls: o.ls == null ? 3 : o.ls, wt: 700 });
    g.restore(); return w;
  }
  /* a round call button */
  function button(g, x, y, r, lit, label, o) {
    o = o || {};
    g.save(); disc(g, x + 4, y + 8, r + 10, 'rgba(0,0,0,.45)'); disc(g, x, y, r + 10, '#9aa2a8'); disc(g, x, y, r + 4, '#2b2f34');
    var bg = g.createRadialGradient(x - r * .3, y - r * .3, 2, x, y, r); bg.addColorStop(0, lit ? '#ffe2b0' : '#d9dee2'); bg.addColorStop(1, lit ? '#ffb347' : '#8c949a'); disc(g, x, y, r, bg);
    if (lit) { g.lineWidth = 8; g.strokeStyle = LED; g.shadowColor = LED; g.shadowBlur = 24; g.beginPath(); g.arc(x, y, r + 4, 0, TAU); g.stroke(); }
    g.restore();
    if (label) T2(g, label, x, y + r + 58, o.px || 48, { col: o.col || CREAM });
  }
  /* the footage card: a steel frame */
  function card(g, box, t, u, o) {
    o = o || {};
    var X = box.x, Y = box.y, w = box.w, h = box.h;
    g.save();
    rr(g, X + 10, Y + 18, w, h, 14); g.fillStyle = 'rgba(0,0,0,.55)'; g.fill();
    rr(g, X - 12, Y - 12, w + 24, h + 24, 16); g.fillStyle = '#2a2e33'; g.fill();
    g.lineWidth = 4; g.strokeStyle = o.edge || STEEL2; g.stroke();
    g.save(); rr(g, X, Y, w, h, 8); g.clip(); g.fillStyle = '#050505'; g.fillRect(X, Y, w, h);
    var tt = Math.min(t, u.t1 - 1e-3);
    g.filter = 'brightness(' + (o.br || 1.1) + ') contrast(1.05) saturate(1.05)'; CLIP.draw(g, tt, X, Y, w, h, u); g.filter = 'none';
    if (o.after) o.after(g, X, Y, w, h, tt);
    if (!o.noCredit) CLIP.credit(g, u, Math.max(X + 22, 124), Y + h - 22, '700 30px "Geist Mono", monospace');
    g.restore();
    if (o.tc) { var str = mmss(absAt(u, tt), o.tcDec); g.save(); g.translate(Math.min(X + w - 150, 790), Y + 50); led(g, str, 0, 0, 40, { w: o.tcDec ? 250 : 200 }); g.restore(); }
    g.restore();
  }
  function ring(g, x, y, rx, ry, k, col, lw) {
    if (k <= 0) return; g.save(); g.strokeStyle = col || LED; g.lineWidth = lw || 9; g.lineCap = 'round';
    var s = 1 + .25 * (1 - eo(k)); g.beginPath(); g.ellipse(x, y, rx * s, ry * s, 0, -Math.PI / 2, -Math.PI / 2 + TAU * eo(k)); g.stroke(); g.restore();
  }
  function sticker(g, s, x, y, px, k, lx, ly, o) {
    if (k <= 0) return; o = o || {}; var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= clamp(k * 3, 0, 1);
    if (lx != null) { g.strokeStyle = o.line || CREAM; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y); g.lineTo(lerp(x, lx, eo(k)), lerp(y, ly, eo(k))); g.stroke(); disc(g, lx, ly, 10 * eo(k), o.line || CREAM); }
    g.translate(x, y); var s2 = lerp(1.3, 1, eo(k)) * (o.knock ? kn(o.t, o.knock, .1) : 1); g.scale(s2, s2); chip(g, s, 0, 0, px, o.bg || CREAM, o.fg || INK, { rot: o.rot == null ? -.03 : o.rot }); g.restore(); NOREC = nr;
  }
  function stamp(g, s, x, y, px, t, a, bg, fg, rot) {
    var k = seg(t, a, a + .2); if (k <= 0) return; var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.translate(x, y); var sc = lerp(1.6, 1, eo(k)) * kn(t, a + .2, .12); g.scale(sc, sc); g.globalAlpha *= clamp(k * 3, 0, 1); chip(g, s, 0, 0, px, bg, fg, { rot: rot == null ? -.03 : rot }); g.restore(); NOREC = nr;
  }

  /* ---------- the door wipe (native move): two steel doors slide in, meet, part ---------- */
  function doorPair(g, k, o) {
    o = o || {}; if (k <= 0) return; var hw = W / 2 * eio(clamp(k, 0, 1));
    [[0, 1], [W, -1]].forEach(function (d) {
      var x0 = d[1] > 0 ? 0 : W - hw;
      var sg = g.createLinearGradient(x0, 0, x0 + hw, 0); sg.addColorStop(0, '#5d646b'); sg.addColorStop(.5, '#8b939a'); sg.addColorStop(1, '#4b5157');
      g.fillStyle = sg; g.fillRect(x0, 0, hw + 1, H);
      g.fillStyle = 'rgba(255,255,255,.05)'; for (var i = 0; i < 18; i++) g.fillRect(x0 + (i * 53 % Math.max(1, hw)), 0, 2, H);
      g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(d[1] > 0 ? hw - 4 : W - hw, 0, 4, H);
    });
  }
  function doorWipe(g, t) {
    for (var i = 0; i < WIPES.length; i++) {
      var c = WIPES[i].t;
      if (t < c - .24 || t >= c + .26) continue;
      var k = t < c ? seg(t, c - .24, c - .04) : 1 - seg(t, c + .04, c + .24);
      g.save(); doorPair(g, k); g.restore();
    }
  }
  function wiping(t) { for (var i = 0; i < WIPES.length; i++) if (t > WIPES[i].t - .26 && t < WIPES[i].t + .28) return true; return false; }

  /* ---------- hook: GTA 6 / HE STAYS ON over the elevator emptying ---------- */
  function hookTitle(g, t, k) {
    if (k <= 0) return;
    var nr = NOREC; NOREC = nr || k < .999; var dy = -520 * (1 - k);
    g.save(); g.translate(0, dy);
    chip(g, 'GTA 6', CX, 150, 80, LED, INK, { rot: -.04 });
    T2(g, 'HE STAYS ON', CX, 268, 110, { col: CREAM, align: 'center', max: 800 });
    g.restore(); NOREC = nr;
  }
  function hookBeat(g, t, seam) {
    var u = seam ? U.seam : U.hook, k = seam ? eo(seg(t, T.seamIn, T.seamIn + .2)) : 1;
    if (!seam && t >= u.t1) return;
    g.save(); g.globalAlpha *= k;
    var Q = null;
    card(g, HOOKC, t, u, { br: 1.12, noCredit: seam || t < 1.0, after: function (gg, x, y, w, h, tt) {
      var p = trackAbs(u, tt, SUIT); Q = CLIP.toScreen(u, tt, p[0], p[1], x, y, w, h);
      ring(gg, Q[0], Q[1] - 60, 170, 280, 1, LED, 10);
    } });
    /* the party leaves: an arrow out of the car, toward the left; he stays: the ring */
    sticker(g, '← PARTY: OFF', 270, 1330, 60, 1, null, null, { bg: CREAM, fg: INK, rot: -.03 });
    if (!seam) stamp(g, 'HE STAYS', 720, 1340, 70, t, T.staysS, LED, INK, .03); else sticker(g, 'HE STAYS', 720, 1340, 70, 1, null, null, { bg: LED, fg: INK, rot: .03 });
    g.restore();
  }

  /* shown: the floor indicator becomes Rockstar's clock: 21:32, AN EXTENDED LOOK */
  function shownBeat(g, t) {
    if (t < T.shownIn - .02 || t >= T.pressCut) return;
    var k = eo(seg(t, T.shownIn + .02, T.shownIn + .3)), nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1); g.translate(0, (1 - k) * 200);
    panel(g, 90, 560, 840, 820);
    M2(g, 'ROCKSTAR GAMES', CX, 640, 40, { col: CREAM, align: 'center', ls: 4 });
    T2(g, 'AN EXTENDED LOOK', CX, 720, 76, { col: CREAM, max: 760 });
    M2(g, 'AUG 27, 2026 · IN-GAME FOOTAGE', CX, 800, 32, { col: 'rgba(243,234,214,.75)', align: 'center', ls: 2 });
    /* the indicator counts up to 21:32 on the spoken time */
    var str = t >= T.slamT ? '21:32' : '';
    g.save(); g.translate(CX, 960); var ps = kn(t, T.slamT, .1); g.scale(ps, ps); led(g, str, 0, 0, 150, { w: 640, ls: 6 }); g.restore();
    M2(g, '▲ ONE TAKE STARTS HERE ▼', CX, 1100, 34, { col: CREAM, align: 'center', ls: 3 });
    /* two call buttons, the top one lights on "showed" */
    button(g, 380, 1240, 60, t >= T.showW, null); button(g, 640, 1240, 60, false, null);
    g.restore(); NOREC = nr;
  }

  /* press + shut: one real take at real speed (21:38.6-21:42.7): his hand on the panel lands on "button", the doors close on him */
  function rideBeat(g, t) {
    if (t < T.pressCut || t >= T.waitIn) return;
    var u = U.ride, Qp = null;
    if (t < u.t1) card(g, FULL, t, u, { tc: true, after: function (gg, x, y, w, h, tt) {
      var hs = absAt(u, tt);
      if (hs < 1300.6) { var p = trackAbs(u, tt, PANEL); Qp = CLIP.toScreen(u, tt, p[0], p[1], x, y, w, h); ring(gg, Qp[0], Qp[1], 110, 170, seg(t, T.pressCut + .1, T.pressCut + .4) * (1 - seg(hs, 1300.3, 1300.6)), LED, 9); }
    } });
    stamp(g, 'HIS OWN HAND', 330, 1270, 64, t, T.handS, LED, INK, -.03);
    stamp(g, 'DOORS CLOSE', 700, 1385, 64, t, T.closeS, CREAM, INK, .03);
  }

  /* wait: our shut doors, big; the indicator counts the seconds they stay shut on Rockstar's clock (21:43.2 to 21:51.1) */
  function waitBeat(g, t) {
    if (t < T.waitIn - .02 || t >= T.nocutIn) return;
    var k = eo(seg(t, T.waitIn + .02, T.waitIn + .3)), nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1);
    var X = 150, Y = 640, Wd = 720, Hd = 760;
    led(g, 'SHUT · ABOUT 8 S', CX, Y - 80, 64, { w: 760 });
    var ak = seg(t, T.waitIn + .15, T.waitIn + .35); if (ak > 0) { g.save(); g.globalAlpha *= ak; chip(g, 'ALONE', CX + 250, Y + 120, 72, LED, INK, { rot: .04 }); g.restore(); }
    /* our frame around the real shut doors behind (plate): the seam and the jambs */
    g.strokeStyle = STEEL2; g.lineWidth = 6; g.strokeRect(X, Y, Wd, Hd); g.fillStyle = 'rgba(185,193,198,.6)'; g.fillRect(CX - 3, Y, 6, Hd);
    M2(g, '21:43 → 21:51', CX, Y + Hd + 110, 36, { col: CREAM, align: 'center', ls: 2 });
    var fk = seg(t, T.waitIn + .2, T.eightW + .2);
    for (var i = 0; i < 8; i++) { var on = fk * 8 > i + .5; rr(g, X + 10 + i * (Wd - 20) / 8 + 6, Y + Hd + 30, (Wd - 20) / 8 - 12, 34, 6); g.fillStyle = on ? LED : 'rgba(255,255,255,.12)'; g.fill(); }
    g.restore(); NOREC = nr;
  }

  /* nocut: one ruler for Rockstar's shot, 21:32 to 21:58: what happens where, and the 4 s our edit skips */
  function nocutBeat(g, t) {
    if (t < T.nocutIn - .02 || t >= T.openCut) return;
    var k = eo(seg(t, T.nocutIn + .02, T.nocutIn + .3)), nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1); g.translate(0, (1 - k) * 200);
    panel(g, 70, 600, 880, 780);
    M2(g, "ROCKSTAR'S SHOT", CX, 670, 40, { col: CREAM, align: 'center', ls: 4 });
    T2(g, 'ONE TAKE', CX, 760, 110, { col: LED });
    var x0 = 140, x1 = 880, y = 960, s0 = 1292, s1 = 1318, sx = function (s) { return lerp(x0, x1, (s - s0) / (s1 - s0)); };
    var dk = eio(seg(t, T.nocutIn + .2, T.nocutIn + 1.0));
    /* hatched = the whole shot; solid amber = what our cut shows in the foreground (computed from the clip uses) */
    g.save(); g.beginPath(); g.rect(x0, y - 22, (x1 - x0) * dk, 44); g.clip(); g.fillStyle = 'rgba(255,91,69,.25)'; g.fillRect(x0, y - 22, x1 - x0, 44); g.strokeStyle = CORAL; g.lineWidth = 4; for (var hx = x0 - 60; hx < x1 + 60; hx += 18) { g.beginPath(); g.moveTo(hx, y + 22); g.lineTo(hx + 30, y - 22); g.stroke(); }
    SHOWN.forEach(function (r) { g.fillStyle = LED; g.fillRect(sx(Math.max(s0, r[0])), y - 22, sx(Math.min(s1, r[1])) - sx(Math.max(s0, r[0])), 44); });
    g.restore();
    [[1294.5, 'OFF', -1], [1299.3, 'PRESS', 1], [1303.2, 'SHUT', -1], [1311.1, 'OPEN', 1]].forEach(function (m, i) {
      var mk2 = seg(t, T.nocutIn + .3 + i * .15, T.nocutIn + .45 + i * .15); if (mk2 <= 0) return;
      var mx = sx(m[0]); g.save(); g.globalAlpha *= mk2; g.fillStyle = CREAM; g.fillRect(mx - 3, y - 40, 6, 80);
      T2(g, m[1], clamp(mx, 170, 850), y + m[2] * 90, 48, { col: CREAM }); g.restore();
    });
    M2(g, '21:32', x0, y + 170, 32, { col: CREAM, align: 'left' }); M2(g, '21:58', x1, y + 170, 32, { col: CREAM, align: 'right' });
    sticker(g, T.showStr, CX, 1270, 60, seg(t, T.nocutIn + .15, T.nocutIn + .3), null, null, { bg: LED, fg: INK, rot: -.02 });
    g.restore(); NOREC = nr;
  }

  /* open: the real doors part on a dark floor; he walks out */
  function openBeat(g, t) {
    if (t < T.openCut || t >= T.endCut) return;
    var u = U.open;
    if (t < u.t1) card(g, FULL, t, u, { tc: true, br: 1.15 });
    stamp(g, 'SAME TAKE · NEW FLOOR', CX, 450, 56, t, T.dingT, CREAM, INK, -.02);
    sticker(g, 'DIFFERENT FLOOR', CX, 1270, 66, seg(t, T.floorW - .45, T.floorW - .25), null, null, { bg: CREAM, fg: INK, rot: -.02 });
    stamp(g, 'DARK · EMPTY', CX, 1390, 72, t, T.darkS, LED, INK, .03);
  }

  /* end: two call buttons, PARTY or DARK, both the same size */
  function endBeat(g, t) {
    var k = eo(seg(t, T.endCut, T.endCut + .12)); if (k <= 0 || t >= T.seamIn + .2) return;
    var out = 1 - seg(t, T.seamIn - .05, T.seamIn + .15), nr = NOREC; NOREC = nr || k < .999 || out < .999;
    g.save(); g.globalAlpha *= out; g.translate(0, 900 * (1 - k));
    panel(g, 110, 580, 800, 820);
    T2(g, 'PARTY OR DARK?', CX, 720, 100, { col: CREAM, max: 720 });
    var b1 = 1 + .04 * Math.sin(TAU * (t - T.endIn) / 1.2), b2 = 1 + .04 * Math.sin(TAU * (t - T.endIn) / 1.2 + Math.PI);
    var p1 = t >= T.partyW, p2 = t >= T.darkW2;
    g.save(); g.translate(330, 960); g.scale(b1, b1); button(g, 0, 0, 110, p1 && !p2 || ((t * 1.25) % 2 < 1 && p2), 'PARTY', { px: 64 }); g.restore();
    g.save(); g.translate(690, 960); g.scale(b2, b2); button(g, 0, 0, 110, p2 && ((t * 1.25) % 2 >= 1), 'DARK', { px: 64 }); g.restore();
    T2(g, 'OR', CX, 960, 56, { col: CREAM });
    g.restore(); NOREC = nr;
  }

  function props(g, t) {
    if (t < T.shownIn + .02) hookBeat(g, t, false);
    shownBeat(g, t); rideBeat(g, t); waitBeat(g, t); nocutBeat(g, t); openBeat(g, t); endBeat(g, t);
    if (t >= T.seamIn - .02) hookBeat(g, t, true);
    if (POSTERMODE) { hookTitle(g, t, 1); return; }
    if (t < T.seamIn) hookTitle(g, t, 1 - eio(seg(t, T.titleOut, T.titleOut + .15)));
    else hookTitle(g, t, eio(seg(t, T.seamIn, T.seamIn + .2)));
  }

  /* CAPTIONS: steel tape near the top of the safe box, phrase by phrase (hook and end have their own boards) */
  var BREAK = { shown: ['look,'] }, SPLIT = {};
  var CAPS = (function () {
    var outc = [];
    VO.lines.forEach(function (l) {
      if (l.id === 'hook' || l.id === 'end') return;
      var cur = [], ws = l.words;
      ws.forEach(function (w, i) { cur.push(w); if ((/[.?!]["”]?$/.test(w.w) || (SPLIT[l.id] || []).indexOf(w.w.toLowerCase()) >= 0) && i < ws.length - 1) { cur.id = l.id; outc.push(cur); cur = []; } });
      if (cur.length) { cur.id = l.id; outc.push(cur); }
    });
    outc = outc.map(function (ws) { var o = []; ws.forEach(function (w) { var L = o[o.length - 1]; if (L && /:$/.test(L.w)) o[o.length - 1] = { w: L.w + w.w, t0: L.t0, t1: w.t1 }; else o.push(w); }); o.id = ws.id; return o; });
    return outc.map(function (ws) { return { id: ws.id, t0: ws[0].t0, t1: ws[ws.length - 1].t1, s: ws[0].t0 - .04, words: ws }; });
  })();
  var STRESS = [], CAPY = 380, CUTS = [];
  function stressed(w) { for (var i = 0; i < STRESS.length; i++) if (Math.abs(STRESS[i] - w.t0) < .02) return true; return false; }
  function tq(t) { return (Math.floor(t * 30) + .5) / 30; }
  function captions(g, t) {
    t = tq(t);
    var c0 = null, ci = -1;
    CAPS.forEach(function (c, i) { if (t >= c.s) { c0 = c; ci = i; } });
    if (!c0) return;
    var nx = CAPS[ci + 1], ns = nx ? nx.s : T.endIn;
    var end = Math.min(c0.t1 + .55, ns, T.endIn - .2);
    var s0 = c0.s; for (var bj = 0; bj < CUTS.length; bj++) if (CUTS[bj] > c0.s - .3 && CUTS[bj] < c0.s + .6) s0 = Math.max(s0, CUTS[bj] + .3);
    if (c0.id === 'shown') s0 = Math.max(s0, T.shownIn + .3);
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
      g.fillStyle = AMBER; g.fillRect(x0, yb - 5, x1 - x0, 5);
      ln.forEach(function (i) {
        var w = words[i], nw = words[i + 1], cur = stressed(w) && t >= w.t0 - .03 && t < Math.min(w.t1 + .05, nw ? nw.t0 - .03 : 1e9) + .25;
        if (cur) { g.save(); g.fillStyle = AMBER; g.fillRect(x - 6, y - cpx * .78, ws[i] + 12, cpx * .98); g.restore(); }
        g.fillStyle = cur ? INK : CREAM; g.fillText(up[i], x, y); x += ws[i] + gap;
      });
    });
    g.restore(); unst(g); ls(g, 0);
  }

  function render(t, samples, shutter, fps) {
    t = clamp(t, 0, DUR); samples = samples || 1;
    if (wiping(t)) samples = 1;
    if (samples === 1) { POSTERMODE = t === window.FILM.POSTER; frame(ctx, t); POSTERMODE = false; return; }
    var span = (shutter || .5) / (fps || 30);
    for (var k = 0; k < samples; k++) { frame(tctx, clamp(t - span / 2 + span * (k + .5) / samples, 0, DUR)); actx.globalAlpha = k === 0 ? 1 : 1 / (k + 1); actx.drawImage(tmp, 0, 0); }
    ctx.globalAlpha = 1; ctx.drawImage(acc, 0, 0);
  }

  /* =====================================================================================================
     FRAME
     ===================================================================================================== */
  var POSTERMODE = false, STAGEC = '#0b0c0e';
  function stage(g) { g.fillStyle = STAGEC; g.fillRect(0, 0, W, H); }
  function railClip(g) { g.beginPath(); if (LIVE2.clip) g.rect(-40, 0, W + 80, BY1 + 20); else g.rect(-500, -500, 2080, BY1 + 520); g.clip(); }
  function plateLayer(g, t) {
    var u = CLIP.activePlate(t);
    if (!u) return;
    var k = seg(t, u.t0, u.t0 + .2) * (1 - seg(t, u.t1 - .2, u.t1));
    g.save(); g.globalAlpha = k; CLIP.plate(g, t, 0, 0, W, H, { dim: .45, blur: 2, bright: 1.25 }); g.restore();
  }
  function push(t) { if (t < 1.4) return 1 + .035 * (1 - eio(seg(t, .2, 1.4))); if (t >= T.seamIn) return 1 + .035 * eio(seg(t, T.seamIn + .1, DUR)); return 1 + .012 * Math.sin(TAU * t / 3.1); }
  var PUNCH = [];
  function punch(t) { for (var i = 0; i < PUNCH.length; i++) if (t >= PUNCH[i] && t < PUNCH[i] + .3) return 1 + .06 * (1 - eo(seg(t, PUNCH[i], PUNCH[i] + .3))); return 1; }
  function frame(g, t) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    stage(g);
    if (LIVE2.bg) { g.drawImage(BG, 0, 0); plateLayer(g, t); }
    var dw = seg(t, 0, .6) * (1 - seg(t, DUR - .6, DUR - .05));
    var ddx = 3 * osc(t, 13, .3) * dw, ddy = 3 * osc(t, 11, 2.1) * dw, ps = push(t) * punch(t);
    g.save(); railClip(g); g.translate(510 + ddx, 900 + ddy); g.scale(ps, ps); g.translate(-510, -900);
    props(g, t); g.restore();
    if (!POSTERMODE && LIVE.text) { captions(g, t); }
    if (LIVE2.bg) doorWipe(g, t);
    if (LIVE.grain && NOISE && LIVE2.bg) { g.globalAlpha = .05; g.globalCompositeOperation = 'overlay'; var o = Math.floor(t * 24) * 37 % 256; g.fillStyle = g.createPattern(NOISE, 'repeat'); g.translate(-o, -o); g.fillRect(o, o, W, H); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  }
  function TEXTS(t) {
    var o = [];
    function Tx(id, text, a, b) { if (t >= a && t < b) o.push({ id: id, text: text, x0: 0, y0: 0, x1: 0, y1: 0 }); }
    Tx('title', 'GTA 6 HE STAYS ON', 0, T.titleOut + .15); Tx('title', 'GTA 6 HE STAYS ON', T.seamIn + .1, DUR + 1);
    Tx('party', 'PARTY: OFF', 0, T.shownIn); Tx('stays', 'HE STAYS', T.staysS + .2, T.shownIn);
    Tx('el', 'AN EXTENDED LOOK', T.shownIn + .3, T.pressCut); Tx('time', '21:32', T.slamT + .1, T.pressCut); Tx('one', 'ONE TAKE STARTS HERE', T.shownIn + .3, T.pressCut);
    Tx('hand', 'HIS OWN HAND', T.handS + .2, T.waitIn); Tx('close', 'DOORS CLOSE', T.closeS + .08, T.waitIn);
    Tx('shut', 'SHUT · ABOUT 8 S', T.waitIn + .3, T.nocutIn); Tx('alone', 'ALONE', T.waitIn + .35, T.nocutIn);
    Tx('take', 'ONE TAKE', T.nocutIn + .3, T.openCut); Tx('skip', T.showStr, T.nocutIn + .3, T.openCut); Tx('clock', '21:43 → 21:51', T.waitIn + .3, T.nocutIn); Tx('same', 'SAME TAKE · NEW FLOOR', T.dingT + .1, T.endCut);
    Tx('floor', 'DIFFERENT FLOOR', T.floorW - .25, T.endCut); Tx('dark', 'DARK · EMPTY', T.darkS + .12, T.endCut);
    Tx('which', 'PARTY OR DARK?', T.endCut + .1, T.seamIn + .02);
    return o;
  }

  /* ---------- times, clips and sound events, all from the voice ---------- */
  function initTimes() {
    T.titleOut = start('shown') - .3;
    T.stayW = at('hook', 'stays');
    T.shownIn = start('shown') - .15; T.showW = at('shown', 'showed'); T.timeW = at('shown', '21');
    T.pressCut = start('press') - .1; T.buttonW = at('press', 'button');
    T.closeW = at('shut', 'close');
    T.waitIn = start('wait') - .1; T.eightW = at('wait', 'eight');
    T.nocutIn = start('nocut') - .1;
    T.openCut = start('open') - .1; T.floorW = at('open', 'floor'); T.darkW = at('open', 'dark'); T.emptyW = at('open', 'empty');
    T.endIn = start('end') - .1; T.endCut = start('end') - .15; T.partyW = at('end', 'party'); T.darkW2 = at('end', 'dark');
    T.seamIn = DUR - .3;
    CLIP.reset();
    var hl = T.shownIn + .02;
    U.hook = CLIP.use('off', 0, hl, { from: 0, speed: 1, zoom: [1.12, 1.12], focus: [.55, .5], note: 'hook: An Extended Look 21:33.8-21:37.4 at real speed: guests stream off the elevator past the man in the dark suit, who stays on; ring on him from frame 0, PARTY: OFF, HE STAYS' });
    var rd = T.waitIn - .3 - T.pressCut, rf = clamp(1299.4 - 1298.3 - (T.buttonW - T.pressCut), 0, 5.05 - rd);
    U.ride = CLIP.use('ride', T.pressCut, T.waitIn - .3, { from: rf, speed: 1, zoom: [1.12, 1.05], focus: [.6, .42], note: 'An Extended Look 21:38.3-21:43.4, one take: he presses a button on the panel himself, then the doors close in front of him; HIS OWN HAND, DOORS CLOSE' });
    var od = Math.min(T.endCut - T.openCut, 4.8);
    U.open = CLIP.use('open', T.openCut, T.openCut + od, { from: 4.8 - od, speed: 1, zoom: [1.1, 1.0], focus: [.45, .45], note: 'An Extended Look 21:51.0-21:54.9: the doors open on a dark, empty floor and he steps out; SAME TAKE · NEW FLOOR, DARK · EMPTY' });
    U.seam = CLIP.use('off', T.seamIn, DUR + .02, { from: 0, speed: 0, freeze: 0, zoom: [1.12, 1.12], focus: [.55, .5], note: 'loop seam: the frame-0 layout returns' });
    SHOWN = [U.hook, U.ride, U.open].map(function (u) { var c = CLIP.manifest().clips[u.clip]; return [c.in + u.from, c.in + u.from + (u.t1 - u.t0) * u.speed]; });
    var tot = 0; SHOWN.forEach(function (r) { tot += r[1] - r[0]; }); T.showStr = 'WE SHOW ' + Math.round(tot) + ' S OF 26';
    function plate(name, t0, t1, o) { o = o || {}; return CLIP.use(name, t0, t1, { plate: true, from: o.from || 0, speed: o.speed || 1, zoom: o.zoom || [1.1, 1.0], focus: o.focus || [.5, .5], note: 'background plate' }); }
    plate('shut', T.waitIn - .1, Math.min(T.nocutIn, T.waitIn - .1 + 2.4), { from: 2.3, zoom: [1.0, 1.04], focus: [.45, .45] });
    /* the door wipe on the bigger turns; plain cuts get a punch-in */
    WIPES = [{ t: T.shownIn }, { t: T.waitIn }, { t: T.openCut }, { t: T.endCut }];
    WIPES.forEach(function (c, i) { G('wf' + i, c.t - .2, 'slide', .3, 1); });
    PUNCH = [T.pressCut, T.nocutIn];
    PUNCH.forEach(function (c, i) { G('pc' + i, c, 'thud', .25, .8); });
    T.staysS = G('stays', 1.42, 'stamp', .3, 1);
    T.slamT = G('time', T.shownIn + .45, 'stamp', .3, 1);
    T.handS = G('hand', T.buttonW + .3, 'click', .4, 1.2);
    T.closeS = G('close', 8.95, 'stamp', .2, 1);
    G('eight', lastw('wait') + .05, 'tickrun', .4, 1);
    T.darkS = T.floorW + .25;   /* visual only: no voice gap there for a stamp (the doors' ding carries the beat) */
    T.dingT = G('ding', T.openCut + .15, 'ding', .35, 1);
    G('pb', lastw('end') + .15, 'click', .3, .8);
    G('seam', T.seamIn - .1, 'slide', .25, .7);
    CUTS = WIPES.map(function (w) { return w.t; }).concat(PUNCH);
    STRESS = [at('hook', 'stays'), at('press', 'himself'), at('shut', 'alone'), at('wait', 'eight'), at('nocut', 'never'), at('open', 'different'), at('open', 'empty')];
    EV.sort(function (a, b) { return a.t - b.t; });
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
    /* steel doors sliding: a short rolling hiss ending in a soft bump */
    function slide(t, g) { nband(t, t + .22, 600, 1800, .03 * g, .1 * g, 1.1); thud(t + .2, g * .6); }
    /* a button: a plastic click with a small body */
    function click(t, g) { tick(t, g * 1.4, 2400); osc2('square', 900, t, t + .03, [[t, 0], [t + .002, .05 * g], [t + .025, 0]]); thud(t + .005, g * .3); }
    /* the arrival chime: two soft bell tones */
    function ding(t, g) { [[0, 1046.5], [.22, 830.6]].forEach(function (p) { var a = t + p[0]; osc2('sine', p[1], a, a + 1.0, [[a, 0], [a + .006, .22 * g], [a + .9, 0]]); osc2('sine', p[1] * 2.01, a, a + .5, [[a, 0], [a + .004, .05 * g], [a + .4, 0]]); }); }
    function tickrun(t, g) { for (var k = 0; k < 4; k++) tick(t + k * .016, g * (1 - k * .12), 2600 + k * 300); }
    function stampS(t, g) { thud(t, g * 1.1); nband(t, t + .05, 2500, 1500, .3 * g, .02 * g, 1.1); tick(t, g, 2000); }
    var LEVEL = { slide: 2.5, thud: 3, tick: 2, stamp: 3, tickrun: 2, click: 2.5, ding: 2 };
    var TRIM = window.SFX_TRIM || { wf0: 14, wf1: 14, wf2: 14, wf3: 14, seam: 12, time: 14, eight: 14, pb: 10 };
    var TYPE_DB = { slide: -12, thud: -12, tick: -10, stamp: -6, tickrun: -8, click: -6, ding: -4 };
    EV.forEach(function (e) {
      var g = (e.g == null ? 1 : e.g) * (LEVEL[e.type] || 1) * Math.pow(10, ((TRIM[e.id] || 0) + (TYPE_DB[e.type] || 0)) / 20);
      ({ slide: slide, thud: thud, tick: tick, stamp: stampS, tickrun: tickrun, click: click, ding: ding })[e.type](e.t, g);
    });
    /* no music: Isac adds a platform sound; the film ships voice + sound effects */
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
    return Promise.all([CLIP.load('clips.json')].concat(fonts.map(function (f) { return document.fonts.load(f, 'Aa0?“…→+&\'▲▼'); }))).then(function () { return document.fonts.ready; }).then(function () {
      BG = buildBG(); EV.length = 0; initTimes();
      window.FILM.POSTER = Math.min(T.staysS + .5, T.shownIn - .3) + 1 / 120;
      window.FILM.SHOTS = [
        { id: 'hook', name: 'GTA 6: he stays on', t0: 0, t1: start('shown') },
        { id: 'shown', name: 'Rockstar, 21:32', t0: start('shown'), t1: start('press') },
        { id: 'press', name: 'He presses a button', t0: start('press'), t1: start('shut') },
        { id: 'shut', name: 'The doors close', t0: start('shut'), t1: start('wait') },
        { id: 'wait', name: 'About eight seconds', t0: start('wait'), t1: start('nocut') },
        { id: 'nocut', name: 'One take', t0: start('nocut'), t1: start('open') },
        { id: 'open', name: 'A different floor', t0: start('open'), t1: start('end') },
        { id: 'end', name: 'Which floor?', t0: start('end'), t1: DUR }];
      window.READY = true;
    });
  }
  window.FILM = { bare: function () { ctx.setTransform(1, 0, 0, 1, 0, 0); stage(ctx); }, W: W, H: H, DUR: DUR, POSTER: 0, SLUG: 'gta-elevator', SHOTS: [], init: init, render: render, frame: frame, LIVE: LIVE, LIVE2: LIVE2, T: T, GT: GT };
  window.BOUNDS_RUN = function (step) {
    BOUNDS = []; var o = {};
    for (var t = 0; t <= DUR + 1e-6; t += step || 1 / 15) { CURT = t; POSTERMODE = false; frame(ctx, t); }
    BOUNDS.forEach(function (b) { var r = o[b.text] || (o[b.text] = { text: b.text, from: b.t, to: b.t, x0: b.x0, x1: b.x1, y1: b.y1, n: 0 }); r.to = b.t; r.n++; r.x0 = Math.min(r.x0, b.x0); r.x1 = Math.max(r.x1, b.x1); r.y1 = Math.max(r.y1, b.y1); });
    BOUNDS = null; return Object.keys(o).map(function (k) { return o[k]; });
  };
  window.DUR = DUR; window.EV = EV; window.TEXTS = TEXTS; window.SCORE = SCORE; window.READY = false;
  window.render = function (t, s, sh, fps) { render(t, s, sh, fps); };
})();
