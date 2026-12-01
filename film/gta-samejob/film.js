/* "GTA 5 vs GTA 6: same job, 13 years apart": Delta, format 1 comparison Short (slug gta-samejob). Sources in BRIEF.md.
   The same activity in two official Rockstar gameplay videos: a masked crew robbing a jewelry store in the GTA V Gameplay
   Video (July 9 2013, 4:07-4:15) and in GTA VI: An Extended Look (Aug 27 2026, 17:58-18:03). Muted clips, each use under 5 s,
   on our own cards. Pure function of t. Contract: window.FILM, DUR, render(t), READY, EV, TEXTS(t), SCORE(ctx).
   Engine from gta-throughwall. */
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
  var BODY = { slap: .1, tock: .06, pop: .1, whip: .3, ctick: .05, tick2: .1, crash: .35 };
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
     THE SET: two years on one seam. GTA 5 (2013) wears money green, GTA 6 (2026) wears sunset pink; cream type on
     ink. One hero per beat: the footage card, or our own year card, button pair or tally. Native move: the SPLIT
     SLIDE, two halves (green from the left, pink from the right) slam together on the seam and part again.
     ===================================================================================================== */
  var COPR = RED, V5C = '#4fbf86', V6C = '#ff5aa5';
  var CARDV = { x: 100, y: 472, w: 820, h: 500 }, CARDS = { x: 100, y: 1000, w: 820, h: 500 }, CARDF = { x: 0, y: 470, w: 1080, h: 900 }, CARDB = { x: 100, y: 560, w: 820, h: 720 };
  var T = {}, U = {}, BG, NOISE, WIPES = [];
  var ASH = '#14110f';

  function buildBG() {
    var c = mk(W, H), g = c.getContext('2d'), r = mulberry(31);
    var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#16191d'); gr.addColorStop(.6, '#111316'); gr.addColorStop(1, '#0a0b0d'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    var a = g.createRadialGradient(200, 300, 10, 200, 300, 800); a.addColorStop(0, 'rgba(79,191,134,.10)'); a.addColorStop(1, 'rgba(79,191,134,0)'); g.fillStyle = a; g.fillRect(0, 0, W, H);
    var b = g.createRadialGradient(880, 1500, 10, 880, 1500, 800); b.addColorStop(0, 'rgba(255,90,165,.10)'); b.addColorStop(1, 'rgba(255,90,165,0)'); g.fillStyle = b; g.fillRect(0, 0, W, H);
    for (var k = 0; k < 6000; k++) { g.fillStyle = r() < .5 ? 'rgba(255,255,255,.025)' : 'rgba(0,0,0,.08)'; g.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2); }
    var vg = g.createRadialGradient(510, 900, 300, 510, 900, 1250); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    return c;
  }
  function disc(g, x, y, r, c) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = c; g.fill(); }
  function srcAt(u, t) { var l = t - u.t0; if (u.freeze != null) l = Math.min(l, u.freeze); return u.from + l * u.speed; }
  function track(u, t, pts) {
    var s = srcAt(u, t), i = 0; while (i < pts.length - 2 && s > pts[i + 1][0]) i++;
    var a = pts[i], b = pts[Math.min(i + 1, pts.length - 1)], k = b[0] === a[0] ? 0 : clamp((s - a[0]) / (b[0] - a[0]), 0, 1);
    return [lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
  }
  /* source points (seconds into the clip, x, y as 0..1 of the frame) */
  var MASKP = [[0, .37, .45], [1.0, .41, .5], [1.33, .5, .37], [1.6, .56, .37], [1.75, .58, .37]];
  var SMASHP = [[1.07, .44, .12], [1.33, .33, .2], [1.6, .27, .12], [1.87, .18, .19], [2.1, .18, .2]];
  function mmss(s) { var m = Math.floor(s / 60), ss = Math.floor(s % 60); return m + ':' + String(ss).padStart(2, '0'); }

  /* ---------- the footage card: framed picture, year chip top-left, Rockstar's clock top-right, credit bottom-left ---------- */
  function card(g, box, t, u, o) {
    o = o || {};
    var X = box.x, Y = box.y, w = box.w, h = box.h, col = o.col || CREAM;
    g.save(); if (o.rot) { g.translate(X + w / 2, Y + h / 2); g.rotate(o.rot); g.translate(-X - w / 2, -Y - h / 2); }
    if (o.dy) g.translate(0, o.dy);
    rr(g, X + 10, Y + 16, w, h, 22); g.fillStyle = 'rgba(0,0,0,.5)'; g.fill();
    rr(g, X - 8, Y - 8, w + 16, h + 16, 26); g.fillStyle = col; g.fill();
    g.save(); rr(g, X, Y, w, h, 18); g.clip(); g.fillStyle = '#050309'; g.fillRect(X, Y, w, h);
    var tt = Math.min(t, u.t1 - 1e-3);
    g.filter = 'brightness(1.1) contrast(1.06) saturate(1.05)'; CLIP.draw(g, tt, X, Y, w, h, u); g.filter = 'none';
    if (o.after) o.after(g, X, Y, w, h, tt);
    if (!o.noCredit) CLIP.credit(g, u, X + 22, o.creditTop ? Y + 116 : Y + h - 22, '700 30px "Geist Mono", monospace');
    g.restore();
    if (o.year) { var yw = tw(o.year, 50) + 40; chip(g, o.year, X + 20 + yw / 2, Y + 44, 50, col, INK, { rot: -.02 }); if (o.game) chip(g, o.game, X + 40 + yw + (tw(o.game, 50) + 40) / 2, Y + 44, 50, CREAM, INK, { rot: .02 }); }
    if (o.tc) { var c = CLIP.manifest().clips[u.clip], s = c.in + srcAt(u, tt), str = mmss(s); g.save(); g.translate(X + w - 120, Y + 44); rr(g, -96, -32, 192, 64, 12); g.fillStyle = INK; g.fill(); disc(g, -66, 0, 9, RED); M2(g, str, 14, 2, 36, { col: CREAM, align: 'center', ls: 1 }); g.restore(); }
    g.restore();
  }
  function ring(g, x, y, r, k, col) {
    if (k <= 0) return; g.save(); g.strokeStyle = col || SUN; g.lineWidth = 9; g.lineCap = 'round';
    g.beginPath(); g.arc(x, y, r * (1 + .25 * (1 - eo(k))), -Math.PI / 2, -Math.PI / 2 + TAU * eo(k)); g.stroke(); g.restore();
  }
  function sticker(g, s, x, y, px, k, lx, ly, o) {
    if (k <= 0) return; o = o || {}; var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= clamp(k * 3, 0, 1);
    if (lx != null) { g.strokeStyle = CREAM; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y); g.lineTo(lerp(x, lx, eo(k)), lerp(y, ly, eo(k))); g.stroke(); disc(g, lx, ly, 9 * eo(k), CREAM); }
    g.translate(x, y); var s2 = lerp(1.3, 1, eo(k)) * (o.knock ? kn(o.t, o.knock, .1) : 1); g.scale(s2, s2); chip(g, s, 0, 0, px, o.bg || CREAM, o.fg || INK, { rot: o.rot == null ? -.03 : o.rot }); g.restore(); NOREC = nr;
  }
  /* a quote card: Rockstar's own line, in quotes, with where it is in the video */
  function quote(g, s, where, x, y, k, col) {
    if (k <= 0) return; var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= clamp(k * 3, 0, 1); g.translate(x, y + 30 * (1 - eo(k))); g.rotate(-.015);
    var px = 52, w = Math.min(840, Math.max(tw(s, px) + 60, 620)), h = 150;
    rr(g, -w / 2 + 6, -h / 2 + 9, w, h, 14); g.fillStyle = 'rgba(0,0,0,.45)'; g.fill();
    rr(g, -w / 2, -h / 2, w, h, 14); g.fillStyle = CREAM; g.fill();
    g.fillStyle = col; g.fillRect(-w / 2, -h / 2, 14, h);
    T2(g, s, 6, -18, px, { col: INK, max: w - 50 });
    M2(g, where, 6, 40, 30, { col: 'rgba(16,20,26,.7)', align: 'center', ls: 1 });
    g.restore(); NOREC = nr;
  }

  /* ---------- the split slide (native move) ---------- */
  function splitWipe(g, t) {
    for (var i = 0; i < WIPES.length; i++) {
      var c = WIPES[i];
      if (t >= c - .22 && t < c + .3) {
        var k = t < c ? eio(seg(t, c - .22, c)) : 1 - eio(seg(t, c, c + .3));
        g.save(); g.fillStyle = V5C; g.fillRect(-W / 2 + W / 2 * k - 2, 0, W / 2 + 2, H);
        g.fillStyle = V6C; g.fillRect(W - W / 2 * k, 0, W / 2 + 2, H);
        if (k > .6) { g.globalAlpha = (k - .6) / .4; T2(g, 'VS', W / 2, 960, 140, { col: INK }); }
        g.restore();
      }
    }
  }
  function wiping(t) { for (var i = 0; i < WIPES.length; i++) if (t > WIPES[i] - .24 && t < WIPES[i] + .32) return true; return false; }

  /* ---------- frame 0 / seam: the hook, both stores stacked ---------- */
  function hookTitle(g, t, k) {
    if (k <= 0) return;
    var nr = NOREC; NOREC = nr || k < .999; var dy = -520 * (1 - k);
    g.save(); g.translate(0, dy);
    chip(g, 'GTA 5', 270, 385, 104, V5C, INK, { rot: -.04 });
    T2(g, 'VS', 510, 392, 80, { col: CREAM });
    chip(g, 'GTA 6', 750, 385, 104, V6C, INK, { rot: .04 });
    g.restore(); NOREC = nr;
  }
  function hookBeat(g, t, seam) {
    var a = seam ? U.seamV : U.hookV, b = seam ? U.seamS : U.hookS, k = seam ? 1 : 1;
    card(g, CARDV, t, a, { col: V5C, year: '2013', noCredit: seam || t < 2.0, rot: -.008 });
    card(g, CARDS, t, b, { col: V6C, year: '2026', noCredit: seam || t < 2.0, creditTop: true, rot: .008 });
    var ks = seam ? 1 : seg(t, T.payW, T.payW + .2);
    if (ks > 0) { var nr = NOREC; NOREC = nr || ks < .999; g.save(); g.translate(CX, 986); var sc = lerp(1.6, 1, eo(ks)) * kn(t, T.payW + .2, .12); g.scale(sc, sc); g.globalAlpha *= clamp(ks * 3, 0, 1); chip(g, 'SAME JOB?', 0, 0, 96, CREAM, INK, { rot: -.03 }); chip(g, 'LOOKS LIKE', -150, -92, 44, SUN, INK, { rot: -.05 }); g.restore(); NOREC = nr; }
  }

  /* ---------- own: the two official videos, as two players, 13 years apart ---------- */
  function player(g, x, y, w, h, col, title, sub, target, end, mark, k0, t) {
    rr(g, x + 10, y + 16, w, h, 26); g.fillStyle = 'rgba(0,0,0,.5)'; g.fill();
    rr(g, x, y, w, h, 26); g.fillStyle = ASH; g.fill(); g.strokeStyle = col; g.lineWidth = 5; g.stroke();
    g.fillStyle = col; g.beginPath(); g.moveTo(x + 60, y + 60); g.lineTo(x + 60, y + 124); g.lineTo(x + 114, y + 92); g.closePath(); g.fill();
    T2(g, title, x + 140, y + 80, 60, { align: 'left', col: CREAM, max: w - 180 });
    M2(g, sub, x + 142, y + 142, 30, { col: 'rgba(251,243,228,.7)', ls: 1 });
    var bx0 = x + 60, bx1 = x + w - 60, by = y + 248, kp = eio(seg(t, k0, k0 + 1.3)), px = lerp(bx0, lerp(bx0, bx1, target), kp);
    g.strokeStyle = 'rgba(251,243,228,.25)'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(bx0, by); g.lineTo(bx1, by); g.stroke();
    g.strokeStyle = col; g.beginPath(); g.moveTo(bx0, by); g.lineTo(px, by); g.stroke(); disc(g, px, by, 26, col); disc(g, px, by, 15, CREAM);
    M2(g, '0:00', bx0, by + 44, 30, { col: 'rgba(251,243,228,.6)', align: 'center', ls: 1 });
    M2(g, end, bx1, by + 44, 30, { col: 'rgba(251,243,228,.6)', align: 'center', ls: 1 });
    var km = seg(t, k0 + 1.2, k0 + 1.4);
    if (km > 0) { g.save(); g.globalAlpha *= clamp(km * 3, 0, 1); var sc = lerp(1.4, 1, eo(km)); g.translate(px, by - 50); g.scale(sc, sc); chip(g, mark, 0, 0, 40, col, INK, { rot: 0 }); g.restore(); }
  }
  function ownBeat(g, t) {
    if (t < T.ownIn - .02 || t >= T.v5In) return;
    var k = eo(seg(t, T.ownIn, T.ownIn + .35)), nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1);
    g.save(); g.translate(-200 * (1 - k), 0); player(g, 100, 540, 820, 320, V5C, 'GTA V · GAMEPLAY VIDEO', 'ROCKSTAR GAMES · JUL 9 2013', 247 / 290, '4:50', '4:07', T.ownIn + .1, t); g.restore();
    g.save(); g.translate(200 * (1 - k), 0); player(g, 100, 1060, 820, 320, V6C, 'GTA VI · AN EXTENDED LOOK', 'ROCKSTAR GAMES · AUG 27 2026', 1078 / 1608, '26:48', '17:58', T.ownIn + .3, t); g.restore();
    g.restore();
    sticker(g, '13 YEARS APART', CX, 960, 64, seg(t, T.ownIn + .1, T.ownIn + .3), null, null, { bg: CREAM, fg: INK, rot: -.02, knock: T.ownIn + .3, t: t });
    sticker(g, 'OFFICIAL', 760, 1380, 44, seg(t, T.rockW - .05, T.rockW + .15), null, null, { bg: SUN, fg: INK, rot: .03, knock: T.rockW + .15, t: t });
    NOREC = nr;
  }
  /* the year card: a huge year, the game under it */
  function yearCard(g, t, t0, t1, yr, game, col) {
    if (t < t0 - .02 || t >= t1) return;
    var k = eo(seg(t, t0, t0 + .3)), nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.translate(CX, 880); var sc = lerp(1.5, 1, k) * kn(t, t0 + .3, .08); g.scale(sc, sc); g.globalAlpha *= clamp(k * 2, 0, 1);
    chip(g, yr, 0, 0, 240, col, INK, { rot: -.03 });
    g.restore();
    sticker(g, game, CX, 1110, 72, seg(t, t0 + .25, t0 + .45), null, null, { bg: CREAM, fg: INK, rot: .02, knock: t0 + .45, t: t });
    NOREC = nr;
  }
  function v5Beat(g, t) {
    yearCard(g, t, T.v5In, T.smashIn, '2013', 'GTA 5', V5C);
    var u = U.smash; if (t < u.t0 - .02 || t >= u.t1) return;
    card(g, CARDB, t, u, { col: V5C, year: '2013', game: 'GTA 5', tc: true, after: function (gg, x, y, w, h, tt) {
      var p = track(u, tt, SMASHP), q = CLIP.toScreen(u, tt, p[0], p[1], x, y, w, h); ring(gg, q[0], q[1], 100, seg(t, T.smashIn + .3, T.smashIn + .6), SUN);
    } });
    sticker(g, 'MASKS', 300, 1200, 64, seg(t, T.smashIn + .35, T.smashIn + .5), null, null, { bg: SUN, fg: INK, rot: -.03, knock: T.masksW + .12, t: t });
    sticker(g, 'JEWELRY STORE', 640, 1290, 64, seg(t, T.smashIn, T.smashIn + .15), null, null, { bg: CREAM, fg: INK, rot: .02, knock: T.jewelW + .12, t: t });
  }
  /* two ways in: our button pair, then the loud crew */
  function waysBeat(g, t) {
    if (t >= T.v5bIn - .02 && t < T.loudIn) {
      var k = eo(seg(t, T.v5bIn, T.v5bIn + .3)), nr = NOREC; NOREC = nr || k < .999;
      g.save(); g.globalAlpha *= clamp(k * 2, 0, 1);
      chip(g, '2 WAYS IN', CX, 640, 96, CREAM, INK, { rot: -.02 });
      function btn(x, s, kk, col, fg) {
        if (kk <= 0) return; g.save(); g.translate(x, 900); var sc = lerp(.6, 1, eo(kk)) * (1 + .03 * Math.sin(TAU * (t - T.v5bIn) / .9 + (x > CX ? Math.PI : 0))); g.scale(sc, sc); g.globalAlpha *= clamp(kk * 2, 0, 1);
        rr(g, -180 + 8, -120 + 10, 360, 240, 30); g.fillStyle = 'rgba(0,0,0,.45)'; g.fill(); rr(g, -180, -120, 360, 240, 30); g.fillStyle = col; g.fill();
        T2(g, s, 0, 0, 104, { col: fg, max: 320 }); g.restore();
      }
      btn(300, 'SMART', seg(t, T.smartW - .1, T.smartW + .15), V5C, INK);
      btn(720, 'LOUD', seg(t, T.loudW - .15, T.loudW + .1), RED, CREAM);
            g.restore(); NOREC = nr;
    }
    var qo = 1 - seg(t, T.loudIn - .3, T.loudIn - .05);
    if (t >= T.v5bIn + .25 && t < T.loudIn) quote(g, '"WE GO IN SMART."', 'GTA V GAMEPLAY VIDEO · 4:04', CX, 1200, Math.min(qo, seg(t, T.v5bIn + .25, T.v5bIn + .45)), V5C);
    if (t >= T.loudQ && t < T.loudIn) quote(g, '"LOUD AND DUMB."', 'GTA V GAMEPLAY VIDEO · 4:09', CX, 1350, Math.min(qo, seg(t, T.loudQ, T.loudQ + .2)), RED);
  }
  function v6Beat(g, t) {
    yearCard(g, t, T.v6In, T.maskIn, '2026', 'GTA 6', V6C);
    var u = U.mask; if (t < u.t0 - .02 || t >= u.t1) return;
    card(g, CARDB, t, u, { col: V6C, year: '2026', game: 'GTA 6', tc: true, after: function (gg, x, y, w, h, tt) {
      var p = track(u, tt, MASKP), q = CLIP.toScreen(u, tt, p[0], p[1], x, y, w, h); ring(gg, q[0], q[1], 100, seg(t, T.bandW - .15, T.bandW + .2), SUN);
    } });
    sticker(g, 'BANDANA UP', 330, 680, 64, seg(t, T.bandW - .05, T.bandW + .12), null, null, { bg: SUN, fg: INK, rot: -.03, knock: T.bandW + .12, t: t });
    quote(g, '"LET\'S TRY TO KEEP IT CLEAN."', 'AN EXTENDED LOOK · 17:58', CX, 1200, seg(t, u.t0 + .1, u.t0 + .3), V6C);
  }
  /* next shot: a cut on Rockstar's own clock */
  function nextBeat(g, t) {
    if (t < T.v6bIn - .02 || t >= T.storeIn) return;
    var k = eo(seg(t, T.v6bIn, T.v6bIn + .3)), nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1);
    chip(g, 'NEXT SHOT', CX, 760, 150, V6C, INK, { rot: -.03 });
    var kk = eio(seg(t, T.v6bIn + .2, T.v6bIn + .8));
    M2(g, '17:59', 300, 1000, 72, { col: CREAM, align: 'center' }); M2(g, '→', CX, 1000, 72, { col: V6C, align: 'center' });
    g.globalAlpha *= clamp(kk * 2, 0, 1); M2(g, '18:00', 720, 1000, 72, { col: CREAM, align: 'center' });
    g.restore(); NOREC = nr;
  }
  function storeBeat(g, t) {
    var u = U.store; if (t < u.t0 - .02 || t >= u.t1) return;
    card(g, CARDB, t, u, { col: V6C, year: '2026', game: 'GTA 6', tc: true, after: function (gg, x, y, w, h, tt) {
      var s = srcAt(u, tt);
      var a = CLIP.toScreen(u, tt, .6, .2, x, y, w, h), b = CLIP.toScreen(u, tt, .77, .2, x, y, w, h);
      var kg = seg(t, T.storeIn + .25, T.storeIn + .55); ring(gg, a[0], a[1], 80, kg, SUN); ring(gg, b[0], b[1], 80, kg, SUN);
      if (s > 2.2) { var m = CLIP.toScreen(u, tt, .55, .8, x, y, w, h); ring(gg, m[0], m[1], 130, seg(t, T.storeIn + 2.2, T.storeIn + 2.5), RED); }
    } });
    chip(g, 'NEXT SHOT', CX, 548, 40, V6C, INK, { rot: .01 });
    sticker(g, 'JEWELRY STORE', CX, 1220, 64, seg(t, T.jewel6W - .05, T.jewel6W + .12), null, null, { bg: CREAM, fg: INK, rot: .02, knock: T.jewel6W + .12, t: t });
    sticker(g, 'GUNS OUT', 300, 1330, 64, seg(t, T.storeIn + .3, T.storeIn + .45), null, null, { bg: SUN, fg: INK, rot: -.03, knock: T.gunsW + .12, t: t });
    sticker(g, 'MAN DOWN', 720, 1330, 64, seg(t, T.storeIn + 2.05, T.storeIn + 2.2), null, null, { bg: RED, fg: CREAM, rot: .03, knock: T.manW + .12, t: t });
  }
  /* the payoff, full width: the man on the floor, held ~1 s */
  function holdBeat(g, t) {
    var u = U.hold; if (!u || t < u.t0 - .02 || t >= u.t1) return;
    var k = eo(seg(t, u.t0, u.t0 + .2)), B = CARDF, X = B.x, Y = B.y + 40 * (1 - k);
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1);
    g.fillStyle = V6C; g.fillRect(0, Y - 10, W, B.h + 20);
    g.save(); g.beginPath(); g.rect(0, Y, W, B.h); g.clip(); g.fillStyle = '#050309'; g.fillRect(0, Y, W, B.h);
    var tt = Math.min(t, u.t1 - 1e-3); g.filter = 'brightness(1.1) contrast(1.06) saturate(1.05)'; CLIP.draw(g, tt, X, Y, W, B.h, u); g.filter = 'none';
    var m = CLIP.toScreen(u, tt, .55, .82, X, Y, W, B.h); ring(g, m[0], m[1], 170, seg(t, u.t0 + .05, u.t0 + .35), RED);
    CLIP.credit(g, u, 240, Y + B.h - 30, '700 30px "Geist Mono", monospace');
    g.restore();
    chip(g, '2026', 170, Y + B.h - 60, 50, V6C, INK, { rot: -.02 });
    g.restore();
    sticker(g, 'MAN DOWN', CX, 600, 96, 1, null, null, { bg: RED, fg: CREAM, rot: -.03, knock: u.t0, t: t });
  }

  /* the end: the tally, then the vote */
  function endBeat(g, t) {
    var k = eo(seg(t, T.endIn - .05, T.endIn + .25)); if (k <= 0 || t >= T.seamIn) return;
    var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.translate(0, 1200 * (1 - k));
    var vote = t >= T.whichW - .15;
    if (!vote) {
      chip(g, 'SAME JOB?', CX, 600, 120, CREAM, INK, { rot: -.02 });
      chip(g, '2013', 620, 780, 60, V5C, INK, { rot: 0 }); chip(g, '2026', 820, 780, 60, V6C, INK, { rot: 0 });
      var rows = [['MASKS', T.masksE], ['GUNS', T.gunsE], ['DISPLAY CASES', T.jewelE]];
      rows.forEach(function (r, i) {
        var y = 920 + i * 150, kr = seg(t, r[1] - .1, r[1] + .15); if (kr <= 0) return;
        g.save(); g.globalAlpha *= clamp(kr * 3, 0, 1);
        rr(g, 110, y - 60, 800, 120, 16); g.fillStyle = 'rgba(20,17,15,.88)'; g.fill();
        T2(g, r[0], 150, y, 64, { align: 'left', col: CREAM, max: 400 });
        [620, 820].forEach(function (x, j) { var kc = eo(seg(t, r[1] + j * .12, r[1] + j * .12 + .2)); g.save(); g.translate(x, y); g.scale(kc, kc); disc(g, 0, 0, 44, j ? V6C : V5C); g.strokeStyle = INK; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(-18, 2); g.lineTo(-4, 16); g.lineTo(20, -14); g.stroke(); g.restore(); });
        g.restore();
      });
    } else {
      var kv = eo(seg(t, T.whichW - .15, T.whichW + .1)); g.save(); g.globalAlpha *= kv;
      chip(g, 'SAME JOB?', CX, 540, 72, CREAM, INK, { rot: -.02 });
      chip(g, 'WHICH ONE WINS?', CX, 720, 96, CREAM, INK, { rot: -.015 });
      function btn(x, s1, s2, kk, col) {
        if (kk <= 0) return; g.save(); g.translate(x, 1040); var on = t >= T.sixW + .2 ? (Math.floor((t - T.sixW - .2) / .45) % 2 === 0) === (x < CX) : (x < CX ? t >= T.fiveW - .1 && t < T.sixW - .1 : t >= T.sixW - .1), sc = lerp(.6, 1, kk) * (on ? 1.1 : .96); g.scale(sc, sc); g.globalAlpha *= clamp(kk * 2, 0, 1);
        rr(g, -180 + 8, -160 + 10, 360, 320, 30); g.fillStyle = 'rgba(0,0,0,.45)'; g.fill(); rr(g, -180, -160, 360, 320, 30); g.fillStyle = col; g.fill();
        T2(g, s1, 0, -30, 130, { col: INK, max: 320 }); M2(g, s2, 0, 90, 36, { col: INK, align: 'center' }); g.restore();
      }
      btn(300, 'GTA 5', '2013', eo(seg(t, T.whichW - .1, T.whichW + .15)), V5C);
      btn(720, 'GTA 6', '2026', eo(seg(t, T.whichW, T.whichW + .25)), V6C);
      g.restore();
    }
    g.restore(); NOREC = nr;
  }

  function props(g, t) {
    if (t < T.ownIn + .02) hookBeat(g, t, false);
    ownBeat(g, t); v5Beat(g, t); waysBeat(g, t); v6Beat(g, t); nextBeat(g, t); storeBeat(g, t); endBeat(g, t);
    if (t >= T.seamIn - .02) hookBeat(g, t, true);
    if (t < T.seamIn) hookTitle(g, t, 1 - eio(seg(t, T.titleOut, T.titleOut + .3)));
    else hookTitle(g, t, eio(seg(t, T.seamIn, T.seamIn + .2)));
  }

  /* CAPTIONS: cream tape near the top of the safe box, phrase by phrase (hook and end have their own boards) */
  var BREAK = {}, SPLIT = { own: ['apart,'], v6b: ['shot:', 'store,'] };
  var CAPS = (function () {
    var outc = [];
    VO.lines.forEach(function (l) {
      if (l.id === 'hook' || l.id === 'end' || l.id === 'loop') return;
      var cur = [], ws = l.words;
      ws.forEach(function (w, i) { cur.push(w); if ((/[.?!]["”]?$/.test(w.w) || (SPLIT[l.id] || []).indexOf(w.w.toLowerCase()) >= 0) && i < ws.length - 1) { cur.id = l.id; outc.push(cur); cur = []; } });
      if (cur.length) { cur.id = l.id; outc.push(cur); }
    });
    return outc.map(function (ws) { return { id: ws.id, t0: ws[0].t0, t1: ws[ws.length - 1].t1, s: ws[0].t0 - .04, words: ws }; });
  })();
  var STRESS = [], CAPY = 395, CUTS = [];
  function stressed(w) { for (var i = 0; i < STRESS.length; i++) if (Math.abs(STRESS[i] - w.t0) < .02) return true; return false; }
  function tq(t) { return (Math.floor(t * 30) + .5) / 30; }
  function captions(g, t) {
    t = tq(t);
    var c0 = null, ci = -1;
    CAPS.forEach(function (c, i) { if (t >= c.s) { c0 = c; ci = i; } });
    if (!c0) return;
    var nx = CAPS[ci + 1], ns = nx ? nx.s : T.endIn;
    var end = Math.min(c0.t1 + .55, ns, T.endIn - .2);
    /* a caption that starts just before a door wipe comes in after it (the walk line starts 0.3 s before the 2.5 s wipe) */
    var s0 = c0.s; for (var bj = 0; bj < CUTS.length; bj++) if (CUTS[bj] > c0.s && CUTS[bj] < c0.s + .6) s0 = CUTS[bj] + .3;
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
        var isG = /^GTA$/.test(up[i]); g.fillStyle = isG ? COPR : INK; g.fillText(up[i], x, y); x += ws[i] + gap;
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
  function plateLayer(g, t) {
    var u = CLIP.activePlate(t);
    if (!u) return;
    var k = seg(t, u.t0, u.t0 + .2) * (1 - seg(t, u.t1 - .2, u.t1));
    g.save(); g.globalAlpha = k; CLIP.plate(g, t, 0, 0, W, H, { dim: .55, blur: 3 }); g.restore();
  }
  function push(t) { if (t < 1.4) return 1 + .035 * (1 - eio(seg(t, .3, 1.4))); if (t >= T.seamIn) return 1 + .035 * eio(seg(t, T.seamIn + .1, DUR)); return 1 + .012 * Math.sin(TAU * t / 3.1); }
  function frame(g, t) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    stage(g);
    if (LIVE2.bg) { g.drawImage(BG, 0, 0); plateLayer(g, t); }
    var dw = seg(t, 0, .6) * (1 - seg(t, DUR - .6, DUR - .05));
    var ddx = 3 * osc(t, 13, .3) * dw, ddy = 3 * osc(t, 11, 2.1) * dw, ps = push(t);
    g.save(); railClip(g); g.translate(510 + ddx, 900 + ddy); g.scale(ps, ps); g.translate(-510, -900);
    props(g, t); g.restore();
    holdBeat(g, t);
    if (!POSTERMODE && LIVE.text) { captions(g, t); }
    if (LIVE2.bg) splitWipe(g, t);
    if (LIVE.grain && NOISE && LIVE2.bg) { g.globalAlpha = .05; g.globalCompositeOperation = 'overlay'; var o = Math.floor(t * 24) * 37 % 256; g.fillStyle = g.createPattern(NOISE, 'repeat'); g.translate(-o, -o); g.fillRect(o, o, W, H); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  }
  function TEXTS(t) {
    var o = [];
    function Tx(id, text, a, b) { if (t >= a && t < b) o.push({ id: id, text: text, x0: 0, y0: 0, x1: 0, y1: 0 }); }
    Tx('title', 'GTA 5 VS GTA 6', 0, T.titleOut + .15); Tx('title', 'GTA 5 VS GTA 6', T.seamIn + .1, DUR + 1);
    Tx('same', 'SAME JOB?', T.payW + .05, T.ownIn - .02); Tx('looks', 'LOOKS LIKE', T.payW + .05, T.ownIn - .02);
    Tx('apart', '13 YEARS APART', T.ownIn + .2, T.v5In - .02);
    Tx('p5', 'GTA V · GAMEPLAY VIDEO', T.ownIn + .05, T.v5In - .02);
    Tx('p6', 'GTA VI · AN EXTENDED LOOK', T.ownIn + .05, T.v5In - .02);
    Tx('y5', '2013', T.v5In + .1, T.v5bIn - .02); Tx('g5', 'GTA 5', T.v5In + .35, T.v5bIn - .02);
    Tx('masks', 'MASKS', T.smashIn + .45, U.smash.t1 - .02);
    Tx('jewel', 'JEWELRY STORE', T.smashIn + .05, U.smash.t1 - .02);
    Tx('ways', '2 WAYS IN', T.v5bIn + .05, T.loudIn - .02);
    Tx('smart', 'WE GO IN SMART.', T.v5bIn + .3, T.loudIn - .2);
    Tx('loud', 'LOUD AND DUMB.', T.loudQ + .1, T.loudIn - .2);
    Tx('y6', '2026', T.v6In + .1, U.mask.t1 - .02); Tx('g6', 'GTA 6', T.v6In + .35, U.mask.t1 - .02);
    Tx('band', 'BANDANA UP', T.bandW + .05, U.mask.t1 - .02);
    Tx('clean', "LET'S TRY TO KEEP IT CLEAN.", U.mask.t0 + .2, U.mask.t1 - .02);
    Tx('next', 'NEXT SHOT', T.v6bIn + .1, U.store.t1 - .02);
    Tx('j6', 'JEWELRY STORE', T.jewel6W + .05, U.store.t1 - .02);
    Tx('guns', 'GUNS OUT', T.storeIn + .4, U.store.t1 - .02);
    Tx('man', 'MAN DOWN', T.storeIn + 2.15, U.hold.t1 - .02);
    Tx('samejob', 'SAME JOB?', T.endIn + .2, T.seamIn - .1);
    Tx('which', 'WHICH ONE WINS?', T.whichW + .05, T.seamIn - .1);
    return o;
  }

  /* ---------- times, clips and sound events, all from the voice ---------- */
  function initTimes() {
    T.payW = .95;
    T.ownIn = start('own') - .15; T.titleOut = T.ownIn - .32; T.rockW = at('own', 'rockstar');
    T.v5In = start('v5') - .15; T.masksW = at('v5', 'masks'); T.jewelW = at('v5', 'jewelry'); T.smashIn = start('v5') + .7;
    T.v5bIn = lastw('v5') + .05; T.smartW = at('v5b', 'smart'); T.loudQ = T.v5bIn + .6; T.loudW = at('v5b', 'loud');
    T.v6In = start('v6') - .15; T.maskIn = T.v6In + 1.0; T.loudIn = T.v6In; T.bandW = at('v6', 'bandana'); T.someW = at('v6', 'someone');
    T.v6bIn = start('v6b') - .15; T.storeIn = at('v6b', 'jewelry') - .15; T.jewel6W = at('v6b', 'jewelry'); T.gunsW = at('v6b', 'guns'); T.manW = at('v6b', 'man'); T.holdIn = T.storeIn + 2.6;
    T.endIn = start('end') - .15; T.masksE = at('end', 'masks'); T.gunsE = at('end', 'guns'); T.jewelE = at('end', 'jewelry'); T.whichW = at('end', 'which'); T.fiveW = at('end', '5'); T.sixW = at('end', '6');
    T.seamIn = DUR - .45;
    CLIP.reset();
    U.hookV = CLIP.use('loud', 0, T.ownIn, { from: 1.0, speed: .5, zoom: [1.15, 1.25], focus: [.5, .5], note: 'hook top: GTA V 2013, masked crew in the jewelry store, customers panic (4:11); chip 2013, SAME JOB stamp' });
    U.hookS = CLIP.use('store', 0, T.ownIn, { from: 1.6, speed: .45, zoom: [1.1, 1.2], focus: [.5, .55], note: 'hook bottom: GTA VI 2026, jewelry store, guns out, a man goes down (18:01); chip 2026, SAME JOB stamp' });
    U.smash = CLIP.use('smash', T.smashIn, T.v5bIn, { from: .9, speed: Math.min(1, 1.15 / (T.v5bIn - T.smashIn)), zoom: [1.05, 1.12], focus: [.35, .3], note: 'GTA V 4:07 masked crew in red suits grabbing from the cases; ring + MASKS + JEWELRY STORE, timecode' });
    U.mask = CLIP.use('mask', T.maskIn, T.v6bIn, { from: .1, speed: Math.min(1, 1.6 / (T.v6bIn - T.maskIn)), zoom: [1.1, 1.18], focus: [.48, .42], note: 'GTA VI 17:58 a woman pulls her bandana up; ring + BANDANA UP + quote "Let\'s try to keep it clean."' });
    U.store = CLIP.use('store', T.storeIn, T.holdIn, { from: 0, speed: 1, zoom: [1.0, 1.08], focus: [.55, .5], note: 'GTA VI 18:00 jewelry store, guns out at the doors, customers crouching, a man goes down; rings + GUNS OUT + MAN DOWN' });
    U.hold = CLIP.use('store', T.holdIn, T.endIn, { from: 2.62, speed: .25, zoom: [1.12, 1.16], focus: [.55, .72], note: 'GTA VI 18:03 full-width hold on the man on the floor, ring + MAN DOWN' });
    U.seamV = CLIP.use('loud', T.seamIn, DUR + .02, { from: 1.0, speed: .5, zoom: [1.15, 1.15], focus: [.5, .5], note: 'loop seam: the frame-0 layout returns' });
    U.seamS = CLIP.use('store', T.seamIn, DUR + .02, { from: 1.6, speed: .45, zoom: [1.1, 1.1], focus: [.5, .55], note: 'loop seam: the frame-0 layout returns' });
    function plate(name, t0, t1, from) { return CLIP.use(name, t0, t1, { plate: true, from: from || 0, speed: 1, zoom: [1.1, 1.0], focus: [.5, .5], note: 'background plate' }); }
    plate('pvan', T.ownIn, Math.min(T.v5In, T.ownIn + 1.5), 0);
    plate('case', T.v5In, Math.min(T.smashIn, T.v5In + 1.1), 0);
    plate('pguard', T.v5bIn, Math.min(T.loudIn, T.v5bIn + 2.85), 0);
    plate('pmall', T.v6In, T.maskIn, 0);
    plate('pmall', T.endIn, T.endIn + 2.0, 1.9);
    /* sound: hits sit in the voice's pauses */
    G('f0', 0, 'slap', .05, .78);
    G('same0', T.payW, 'crash', .35, .8);
    WIPES = [T.ownIn, T.v5In, T.v5bIn, T.v6In, T.v6bIn, T.endIn, T.seamIn];
    WIPES.forEach(function (c, i) { G('cw' + i, c - .05, 'whip', .25, 1); G('ck' + i, c + .02, 'tock', .25, .8); });
    G('rock', T.rockW, 'pop', .35, .9);
    G('masks', T.masksW, 'slap', .35, 1); G('jewel', T.jewelW, 'ctick', .35, 1);
    G('smart', T.smartW, 'pop', .35, 1); G('loud', T.loudW, 'crash', .35, .8);
    G('band', T.bandW, 'slap', .35, 1); G('clean', T.someW, 'ctick', .35, 1);
    G('next', T.v6bIn + .5, 'tick2', .35, 1);
    G('guns', T.gunsW, 'slap', .35, 1); G('man', T.manW, 'crash', .35, .8);
    G('r1', T.masksE, 'tock', .35, 1); G('r2', T.gunsE, 'tock', .35, 1); G('r3', T.jewelE, 'tock', .35, 1);
    G('five', T.fiveW, 'pop', .35, .9); G('six', T.sixW, 'pop', .35, .9);
    CUTS = WIPES.concat([T.smashIn, T.maskIn, T.storeIn]).sort(function (a, b) { return a - b; });
    STRESS = [at('own', 'rockstar'), at('v5', 'masks'), at('v5', 'jewelry'), at('v5b', 'smart'), at('v5b', 'loud'), at('v6', 'bandana'), at('v6', 'clean'), at('v6b', 'jewelry'), at('v6b', 'guns'), at('v6b', 'floor')];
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
    /* the clock sweep: an airy whoosh */
    function whip(t, g) { nband(t, t + .28, 600, 3200, .12 * g, .02 * g, .9); }
    function ctick(t, g) { tick(t, .5 * g, 4200); osc2('sine', 1250, t, t + .05, [[t, 0], [t + .003, .06 * g], [t + .04, 0]]); }
    /* a stopwatch tick when the clock jumps */
    function tick2(t, g) { tick(t, .8 * g, 5200); tick(t + .06, .5 * g, 4600); }
    /* the truck: a low metal crunch */
    function crash(t, g) { thump(t, .45 * g, 110); nband(t, t + .35, 1400, 300, .16 * g, .02 * g, .7); tick(t + .02, .9 * g, 1800); }
    var LEVEL = { tock: 2, slap: 3, pop: 2, whip: 2.5, ctick: 2, tick2: 2, crash: 3 };
    var TRIM = window.SFX_TRIM || {};
    var TYPE_DB = { tock: -18, slap: -14, pop: -16, whip: -17, ctick: -21, tick2: -9, crash: -14 };
    EV.forEach(function (e) {
      var g = (e.g == null ? 1 : e.g) * (LEVEL[e.type] || 1) * Math.pow(10, ((TRIM[e.id] || 0) + (TYPE_DB[e.type] || 0)) / 20);
      ({ slap: slap, tock: tock, pop: pop, whip: whip, ctick: ctick, tick2: tick2, crash: crash })[e.type](e.t, g);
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
    return Promise.all([CLIP.load('clips.json')].concat(fonts.map(function (f) { return document.fonts.load(f, 'Aa0?“…→+&\''); }))).then(function () { return document.fonts.ready; }).then(function () {
      BG = buildBG(); EV.length = 0; initTimes();
      window.FILM.POSTER = 1.6 + 1 / 60; /* the hook: both stores stacked, GTA 5 VS GTA 6, SAME JOB */
      window.FILM.SHOTS = [
        { id: 'hook', name: 'GTA 5 vs GTA 6, same job', t0: 0, t1: start('own') },
        { id: 'own', name: 'Two official videos, 13 years apart', t0: start('own'), t1: start('v5') },
        { id: 'v5', name: '2013: masks, jewelry store', t0: start('v5'), t1: start('v5b') },
        { id: 'v5b', name: 'Smart or loud and dumb', t0: start('v5b'), t1: start('v6') },
        { id: 'v6', name: '2026: bandana up, keep it clean', t0: start('v6'), t1: start('v6b') },
        { id: 'v6b', name: 'Next shot: guns out, man down', t0: start('v6b'), t1: start('end') },
        { id: 'end', name: 'Which one wins?', t0: start('end'), t1: DUR }];
      window.READY = true;
    });
  }
  window.FILM = { bare: function () { ctx.setTransform(1, 0, 0, 1, 0, 0); stage(ctx); }, W: W, H: H, DUR: DUR, POSTER: 0, SLUG: 'gta-samejob', SHOTS: [], init: init, render: render, frame: frame, LIVE: LIVE, LIVE2: LIVE2, T: T, GT: GT };
  window.BOUNDS_RUN = function (step) {
    BOUNDS = []; var o = {};
    for (var t = 0; t <= DUR + 1e-6; t += step || 1 / 15) { CURT = t; POSTERMODE = false; frame(ctx, t); }
    BOUNDS.forEach(function (b) { var r = o[b.text] || (o[b.text] = { text: b.text, from: b.t, to: b.t, x0: b.x0, x1: b.x1, y1: b.y1, n: 0 }); r.to = b.t; r.n++; r.x0 = Math.min(r.x0, b.x0); r.x1 = Math.max(r.x1, b.x1); r.y1 = Math.max(r.y1, b.y1); });
    BOUNDS = null; return Object.keys(o).map(function (k) { return o[k]; });
  };
  window.DUR = DUR; window.EV = EV; window.TEXTS = TEXTS; window.SCORE = SCORE; window.READY = false;
  window.render = function (t, s, sh, fps) { render(t, s, sh, fps); };
})();
