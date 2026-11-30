/* "GTA 6. Last to second.": Delta, Extended Look deep dive (slug gta-afterdark), r3: one race film. Sources in BRIEF.md.
   Rockstar's An Extended Look ("Captured entirely from in-game footage on the PlayStation 5"): in the race shot at
   20:21 the HUD reads 6 / 6 at 00:04.79 and 2 / 6 at 00:08.26, PROGRESS 5% -> 10%. Footage (muted, each use under 5 s):
   race 1221.45-1225.58 (hook sped up ×3.1, labelled; the two HUD readings; the whole frame; the count; progress; the
   end; seam) and one plate, the skyline 1231.45-1232.75, under the source card. Nothing from 1235 s on.
   Pure function of t. Contract: window.FILM, DUR, render(t), READY, EV, TEXTS(t), SCORE(ctx). Engine from gta-fridge. */
(function () {
  'use strict';
  var W = 1080, H = 1920, VO = window.VO, DUR = VO.dur, CX = 510;
  var INK = '#0b0a1c', CREAM = '#f7f1e6', PINK = '#f67bb2', HOT = '#ff3d8b', CYAN = '#5fe3f0', SUN = '#ffb347', BOX = '#0e0d14', BOX2 = '#2b2a33';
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
  var BODY = { slap: .1, tock: .06, pop: .1, sweep: .25, beep: .08, ctick: .05, thump: .15, note: .09 };
  function nearGap(t, type, m) {
    var bd = BODY[type] || .12, best = null;
    free(m || .1).forEach(function (f) { var lo = f[0], hi = f[1] - bd; if (hi < lo) return; var c = clamp(t, lo, hi); if (best === null || Math.abs(c - t) < Math.abs(best - t)) best = c; });
    return best;
  }
  var GT = {}, EV = [];
  /* a hit snapped into the nearest pause within tol; `under: true` keeps it on the word (soft, under the voice) */
  /* tol < 0 forces the hit onto t (a low hit under the word); m narrows the margin around voice edges */
  function G(id, t, type, tol, gain, m) {
    if (tol != null && tol < 0) { GT[id] = t; EV.push({ t: t, type: type, g: gain == null ? 1 : gain, id: id }); return t; }
    var n = nearGap(t, type, m);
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
    rr(g, x - w / 2 + 5, y - h / 2 + 7, w, h, 10); g.fillStyle = 'rgba(0,0,0,.4)'; g.fill();
    rr(g, x - w / 2, y - h / 2, w, h, 10); g.fillStyle = bg; g.fill();
    T2(g, s, x, y, px, { col: fg }); g.restore(); return w;
  }
  function disc(g, x, y, r, c) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = c; g.fill(); }


  /* =====================================================================================================
     THE SET: Vice City at night. The race HUD's own look is our UI language: dark checkered boxes with a pink
     edge bar (#f67bb2, sampled from the HUD at 1225.4 s), white condensed numbers. The footage is the hero and
     bleeds full frame; the HUD itself is zoomed ×5.4 (Rockstar's pixels) so its numbers read big.
     Native move: the LEADERBOARD SWAP, our six-slot board where the player's row climbs one slot on each HUD
     place change and the passed car swings out of the stack. Scene changes: a checkered band sweeping across.
     ===================================================================================================== */
  var T = {}, U = {}, BG, NOISE, WIPES = [], FL = [], HF = [];
  var CARD_HUD = { x: 100, y: 470, w: 500, h: 400 }, LB = { x: 630, y: 470, w: 290, rh: 82, gap: 8 }, ZH = 5.4;
  var CARD_C = { x: 100, y: 455, w: 820, h: 461 }, CARD_CL = { x: 100, y: 965, w: 820, h: 455 };
  var HUD_POS = [.955, .88], HUD_ALL = [.92, .885], PROMPT = [.956, .918];
  /* the night run in the Extended Look, read frame by frame (BRIEF F5): label, in, out (s) */

  function buildBG() {
    var c = mk(W, H), g = c.getContext('2d'), r = mulberry(29);
    var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#171135'); gr.addColorStop(.5, '#0d0b22'); gr.addColorStop(1, '#07060f'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    var a = g.createRadialGradient(860, 300, 10, 860, 300, 760); a.addColorStop(0, 'rgba(246,123,178,.20)'); a.addColorStop(1, 'rgba(246,123,178,0)'); g.fillStyle = a; g.fillRect(0, 0, W, H);
    var b = g.createRadialGradient(160, 1500, 10, 160, 1500, 820); b.addColorStop(0, 'rgba(95,227,240,.13)'); b.addColorStop(1, 'rgba(95,227,240,0)'); g.fillStyle = b; g.fillRect(0, 0, W, H);
    for (var y = 0; y < H; y += 120) for (var x = (y / 120) % 2 ? 120 : 0; x < W; x += 240) { g.fillStyle = 'rgba(255,255,255,.018)'; g.fillRect(x, y, 120, 120); }
    for (var k = 0; k < 5000; k++) { g.fillStyle = r() < .5 ? 'rgba(255,255,255,.02)' : 'rgba(0,0,0,.07)'; g.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2); }
    var vg = g.createRadialGradient(510, 900, 300, 510, 900, 1250); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    return c;
  }

  /* ---------- the HUD box: dark checker, pink edge bar (our redraw of Rockstar's position box) ---------- */
  function hudBox(g, x, y, w, h, o) {
    o = o || {}; var cs = o.cell || h / 2;
    g.save(); rr(g, x + 8, y + 12, w, h, 6); g.fillStyle = 'rgba(0,0,0,.45)'; g.fill();
    rr(g, x, y, w, h, 6); g.clip(); g.fillStyle = BOX; g.fillRect(x, y, w, h);
    for (var j = 0; j * cs < h; j++) for (var i = 0; i * cs < w; i++) if ((i + j) % 2) { g.fillStyle = BOX2; g.globalAlpha = .55; g.fillRect(x + i * cs, y + j * cs, cs, cs); g.globalAlpha = 1; }
    g.restore();
    if (o.barW !== 0) { g.fillStyle = o.bar || PINK; g.fillRect(x + w - (o.barW || 12), y, o.barW || 12, h); }
  }
  function posBox(g, cx, cy, h, n, tot, kflip) {
    var w = h * 2.1, x = cx - w / 2, y = cy - h / 2;
    hudBox(g, x, y, w, h, { cell: h / 2.2, barW: Math.max(8, h * .07) });
    var s = 1 + .25 * (1 - eo(kflip == null ? 1 : kflip));
    g.save(); g.translate(cx - h * .1, cy); g.scale(s, s);
    T2(g, String(n), -h * .5, 0, h * .7, { col: '#fff' }); T2(g, '/', 0, 0, h * .62, { col: '#cfcfd6' }); T2(g, String(tot), h * .5, 0, h * .7, { col: '#d9d9de' });
    g.restore();
  }

  /* ---------- the footage card: a framed picture, the pink edge bar ---------- */
  function card(g, box, t, u, o) {
    o = o || {};
    var X = box.x, Y = box.y, w = box.w, h = box.h;
    g.save();
    rr(g, X + 10, Y + 16, w, h, 16); g.fillStyle = 'rgba(0,0,0,.55)'; g.fill();
    rr(g, X - 6, Y - 6, w + 12, h + 12, 18); g.fillStyle = '#1a1726'; g.fill();
    g.save(); rr(g, X, Y, w, h, 12); g.clip(); g.fillStyle = '#050309'; g.fillRect(X, Y, w, h);
    var tt = Math.min(t, u.t1 - 1e-3), uu = u;
    if (o.zoom) uu = Object.assign({}, u, { zoom: o.zoom, focus: o.focus || u.focus });
    g.filter = 'brightness(' + (o.bright || 1.12) + ') contrast(1.05) saturate(1.08)'; CLIP.draw(g, tt, X, Y, w, h, uu); g.filter = 'none';
    if (o.after) o.after(g, X, Y, w, h, tt, uu);
    if (!o.nocredit) CLIP.credit(g, u, X + 22, Y + h - 22, '700 36px "Geist Mono", monospace');
    g.restore();
    g.fillStyle = PINK; g.fillRect(X + w - 2, Y + 14, 8, h - 28);
    g.restore();
  }
  function ring(g, x, y, r, k, col, lw) {
    if (k <= 0) return; g.save(); g.strokeStyle = col || PINK; g.lineWidth = lw || 9; g.lineCap = 'round';
    g.beginPath(); g.arc(x, y, r * (1 + .25 * (1 - eo(k))), -Math.PI / 2, -Math.PI / 2 + TAU * eo(k)); g.stroke(); g.restore();
  }
  function boxRing(g, x, y, w, h, k, col) {
    if (k <= 0) return; var e = eo(k), P = 2 * (w + h);
    g.save(); g.strokeStyle = col || PINK; g.lineWidth = 8; g.lineCap = 'round'; g.setLineDash([P * e, P]); rr(g, x - w / 2, y - h / 2, w, h, 16); g.stroke(); g.restore();
  }
  function sticker(g, s, x, y, px, k, lx, ly, o) {
    if (k <= 0) return; o = o || {}; var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= clamp(k * 3, 0, 1);
    if (lx != null) { g.strokeStyle = o.bg || CREAM; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y); g.lineTo(lerp(x, lx, eo(k)), lerp(y, ly, eo(k))); g.stroke(); disc(g, lx, ly, 9 * eo(k), o.bg || CREAM); }
    g.translate(x, y); var s2 = lerp(1.3, 1, eo(k)) * (o.knock ? kn(o.t, o.knock, .1) : 1); g.scale(s2, s2); chip(g, s, 0, 0, px, o.bg || CREAM, o.fg || INK, { rot: o.rot == null ? -.03 : o.rot }); g.restore(); NOREC = nr;
  }
  /* a plain timecode chip: white, no checker (never read as a race position) */
  function tcChip(g, s, x, y, k) {
    if (k <= 0) return; var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= clamp(k * 3, 0, 1); g.translate(x, y); var sc = lerp(1.2, 1, eo(k)); g.scale(sc, sc);
    var w = M2w(s, 44) + 40; rr(g, -w / 2 + 5, -32, w, 64, 10); g.fillStyle = 'rgba(0,0,0,.45)'; g.fill(); rr(g, -w / 2, -37, w, 64, 10); g.fillStyle = '#fff'; g.fill();
    M2(g, s, 0, -4, 44, { align: 'center', col: INK, ls: 2 }); g.restore(); NOREC = nr;
  }
  function M2w(s, px) { var m = mk(4, 4).getContext('2d'); font(m, px, 700, MONO); ls(m, 2); return m.measureText(s).width; }

  /* ---------- the checkered sweep (scene change): old scene held under the band, new one live behind it ---------- */
  var HW = .16;
  function wipeAt(t) { for (var i = 0; i < WIPES.length; i++) if (t > WIPES[i] - HW && t < WIPES[i] + HW) return WIPES[i]; return null; }
  function band(g, ex) {
    var bw = 150;
    g.save(); g.beginPath(); g.rect(ex - bw, 0, bw, H); g.clip();
    var cs = 50; for (var j = 0; j * cs < H; j++) for (var i = 0; i * cs < bw + cs; i++) { g.fillStyle = (i + j) % 2 ? '#f4f1ea' : '#111018'; g.fillRect(ex - bw + i * cs, j * cs, cs, cs); }
    g.restore();
    g.fillStyle = PINK; g.fillRect(ex, 0, 14, H);
    var sh = g.createLinearGradient(ex - bw - 60, 0, ex - bw, 0); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.4)'); g.fillStyle = sh; g.fillRect(ex - bw - 60, 0, 60, H);
  }

  /* =====================================================================================================
     BEATS
     ===================================================================================================== */
  /* the hook title: GTA 6 chip, LAST -> ? (the ? flips to 2ND on "second") */
  function hookTitle(g, t, two) {
    chip(g, 'GTA 6', 230, 205, 60, HOT, '#fff', { rot: -.04 });
    var y = 365, wl = tw('LAST', 168), w2 = tw('2ND', 168), gap = 150, tot = wl + gap + w2, x0 = CX - tot / 2;
    g.save(); g.translate(CX, y); g.rotate(-.015); rr(g, -tot / 2 - 34, -96, tot + 68, 192, 12); g.fillStyle = 'rgba(8,7,18,.78)'; g.fill(); g.restore();
    T2(g, 'LAST', x0 + wl / 2, y, 168, { col: CREAM });
    g.save(); g.fillStyle = PINK; var ax = x0 + wl + 22, aw = gap - 44; g.fillRect(ax, y - 11, aw - 34, 22); g.beginPath(); g.moveTo(ax + aw, y); g.lineTo(ax + aw - 46, y - 40); g.lineTo(ax + aw - 46, y + 40); g.closePath(); g.fill(); g.restore();
    var cx2 = x0 + wl + gap + w2 / 2;
    if (!two) T2(g, '?', x0 + wl + gap + tw('?', 168) / 2 - 10, y, 168, { col: CREAM });
    else { var k = seg(t, T.hookB - .02, T.hookB + .12), nr = NOREC; NOREC = nr || k < .999; g.save(); g.translate(cx2, y); var s = lerp(1.5, 1, eo(k)) * kn(t, T.hookB + .12, .08); g.scale(s, s); T2(g, '2ND', 0, 0, 168, { col: PINK }); g.restore(); NOREC = nr; }
  }
  /* the real HUD, zoomed ×5.4 from the race shot; `mask` hides PROGRESS and the timer (frame 0 reads in 5 words) */
  function hudCard(g, t, u, o) {
    o = o || {};
    card(g, CARD_HUD, t, u, { zoom: [ZH, ZH], focus: HUD_ALL, nocredit: true, bright: 1.25, after: function (gg, x, y, w, h, tt, uu) {
      var q = CLIP.toScreen(uu, tt, HUD_POS[0], HUD_POS[1], x, y, w, h), m = o.mask || 0;
      if (m > 0) { gg.save(); gg.globalAlpha *= m * .84; gg.fillStyle = BOX; gg.fillRect(x, y, w, q[1] - 48 - y); gg.fillRect(x, q[1] + 46, w, y + h - q[1] - 46); gg.restore(); }
      boxRing(gg, q[0] - 4, q[1], 280, 116, o.kr == null ? 1 : o.kr, PINK);
    } });
    var kt = o.tag == null ? 1 : o.tag;
    if (kt > 0) { var nr = NOREC; NOREC = nr || kt < .999; g.save(); g.globalAlpha *= clamp(kt, 0, 1); chip(g, 'HUD · ZOOM ×' + ZH + (o.ff ? ' · ' + o.ff : ''), CARD_HUD.x + 20 + tw('HUD · ZOOM ×' + ZH + (o.ff ? ' · ' + o.ff : ''), 36) / 2 + 14, CARD_HUD.y + CARD_HUD.h + 4, 36, PINK, INK, { rot: -.02 }); g.restore(); NOREC = nr; }
  }
  /* the leaderboard: six fixed place cells, the cars' rows move; ours climbs one slot per flip, the passed car swings out */
  var ORDERS = (function () { var o = [['a', 'b', 'c', 'd', 'e', 'u']]; for (var i = 0; i < 4; i++) { var p = o[i].slice(), j = p.indexOf('u'); p[j] = p[j - 1]; p[j - 1] = 'u'; o.push(p); } return o; })();
  function carGlyph(g, x, y, col) { g.save(); g.fillStyle = col; rr(g, x - 46, y - 12, 92, 26, 10); g.fill(); rr(g, x - 26, y - 26, 50, 18, 8); g.fill(); disc(g, x - 26, y + 15, 9, col); disc(g, x + 26, y + 15, 9, col); g.restore(); }
  function board(g, t, fl, kin) {
    if (kin <= 0) return; var nr = NOREC; NOREC = nr || kin < .999;
    var n = 0; fl.forEach(function (f) { if (t >= f) n++; });
    var k = n ? eo(seg(t, fl[n - 1], fl[n - 1] + .24)) : 1, A = ORDERS[Math.max(0, n - 1)], B = ORDERS[n], step = LB.rh + LB.gap;
    g.save(); g.globalAlpha *= clamp(kin * 2, 0, 1); g.translate(lerp(420, 0, eo(kin)), 0);
    for (var i = 0; i < 6; i++) { var y = LB.y + i * step; hudBox(g, LB.x, y, 84, LB.rh, { cell: 20.5, barW: 0 }); T2(g, String(i + 1), LB.x + 42, y + LB.rh / 2, 52, { col: '#fff' }); }
    var bx = LB.x + 92, bw = LB.w - 92;
    ['a', 'b', 'c', 'd', 'e', 'u'].forEach(function (id) {
      var sA = A.indexOf(id), sB = B.indexOf(id), s = lerp(sA, sB, k), y = LB.y + s * step, dx = sB > sA ? 80 * Math.sin(Math.PI * k) : 0, me = id === 'u';
      g.save(); g.translate(dx, 0);
      rr(g, bx + 6, y + 8, bw, LB.rh, 8); g.fillStyle = 'rgba(0,0,0,.4)'; g.fill();
      rr(g, bx, y, bw, LB.rh, 8); g.fillStyle = me ? HOT : 'rgba(20,18,32,.9)'; g.fill();
      if (me) { T2(g, 'YOU', bx + 50, y + LB.rh / 2, 38, { col: '#fff' }); carGlyph(g, bx + 146, y + LB.rh / 2 + 2, '#fff'); }
      else carGlyph(g, bx + bw / 2, y + LB.rh / 2 + 2, 'rgba(255,255,255,.35)');
      g.restore();
    });
    g.restore(); NOREC = nr;
  }
  /* the hero stamp: 3.47 S over 4 PLACES */
  function stamp(g, t, x, y, t0) {
    var k = seg(t, t0 - .02, t0 + .14); if (k <= 0) return; var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.translate(x, y); var s = lerp(1.7, 1, eo(k)) * kn(t, t0 + .14, .06); g.scale(s, s); g.globalAlpha *= clamp(k * 3, 0, 1);
    chip(g, '3.47 S', 0, 0, 120, HOT, '#fff', { rot: -.05 }); chip(g, '4 PLACES', 0, 118, 56, CREAM, INK, { rot: -.03 });
    g.restore(); NOREC = nr;
  }
  function hookBeat(g, t) {
    var u = useAt(t), on = seg(t, .6, .8), pc = CARD_HUD.x + CARD_HUD.w / 2, pm = CARD_HUD.y + CARD_HUD.h / 2, pk = t >= T.hookB ? kn(t, T.hookB, .08) * (1 + .03 * eo(seg(t, T.hookB, T.hookB + .3))) : 1;
    g.save(); g.translate(pc, pm); g.scale(pk, pk); g.translate(-pc, -pm);
    hudCard(g, t, u, { mask: 1 - on, tag: seg(t, .45, .6), ff: '×' + T.spd.toFixed(1) + ' SPEED' });
    var fk = 1 - seg(t, T.hookB, T.hookB + 4 / 30); if (t >= T.hookB && fk > 0) { g.save(); g.globalAlpha *= .55 * fk; g.fillStyle = HOT; rr(g, CARD_HUD.x, CARD_HUD.y, CARD_HUD.w, CARD_HUD.h, 12); g.fill(); g.restore(); }
    g.restore();
    board(g, t, HF, seg(t, .35, .6));
    stamp(g, t, 330, 1010, T.hookB);
    hookTitle(g, t, t >= T.hookB);
  }
  function seamBeat(g, t) {
    hudCard(g, 0, U.seam, { mask: 1, tag: 0 });
    hookTitle(g, 0, false);
  }

  /* ---------- timer: the two real HUD readings (Rockstar's pixels) and the subtraction ---------- */
  var HC1 = { x: 100, y: 470, w: 400, h: 330 }, HC2 = { x: 520, y: 470, w: 400, h: 330 };
  function hudCrop(g, box, u, lab, k, lit) {
    if (k <= 0) return; var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1); g.translate(0, 40 * (1 - eo(k)));
    card(g, box, 0, u, { zoom: [4.2, 4.2], focus: [.915, .9], nocredit: true, bright: 1.3 });
    chip(g, lab, box.x + box.w / 2, box.y + box.h + 10, 44, lit ? HOT : CREAM, lit ? '#fff' : INK, { rot: -.02 });
    g.restore(); NOREC = nr;
  }
  function timerBeat(g, t) {
    hudCrop(g, HC1, U.tA, 'START · LAST', seg(t, T.cropIn, T.cropIn + .25), false);
    hudCrop(g, HC2, U.tB, '2ND', seg(t, T.cropIn + .05, T.cropIn + .3), true);
    var km = eo(seg(t, T.cropIn + .05, T.cropIn + .3)), y = 1010;
    g.save(); g.globalAlpha *= km; rr(g, 100, y - 80, 820, 160, 12); g.fillStyle = 'rgba(14,13,20,.9)'; g.fill(); g.fillStyle = PINK; g.fillRect(906, y - 80, 14, 160);
    M2(g, '8.26 − 4.79', CX - 8, y, 66, { align: 'center', col: '#fff', ls: 1 }); g.restore();
    g.save(); g.translate(CX, 1190); var s = kn(t, T.bigW, .08) * lerp(1.4, 1, eo(seg(t, T.bigW - .05, T.bigW + .15))); g.scale(s, s); g.globalAlpha *= seg(t, T.bigW - .05, T.bigW + .1);
    T2(g, '= 3.47 S', 0, 0, 170, { col: HOT }); g.restore();
    g.save(); g.globalAlpha *= km; chip(g, '6/6 → 2/6 · 4 PLACES', CX, 1300, 48, CREAM, INK, { rot: -.015 }); g.restore();
    M2(g, 'HUD TIMER', CX, 1380, 36, { align: 'center', col: '#cfcfd6', ls: 3 }); M2(g, 'VIDEO 20:21 → 20:25', CX, 1425, 30, { align: 'center', col: '#8f8ca6', ls: 1 });
  }

  /* ---------- race: Rockstar's own words on the source card, over a skyline plate from the same video ---------- */
  function raceBeat(g, t) {
    var X = 100, Y = 700, w = 820, h = 560;
    hudBox(g, X, Y, w, h, { cell: 70, barW: 14 });
    T2(g, 'AN EXTENDED LOOK', CX - 6, Y + 72, 84, { col: '#fff', max: 760 });
    M2(g, 'ROCKSTAR GAMES · AUG 27 2026', CX - 6, Y + 146, 36, { align: 'center', col: PINK, ls: 2 });
    var kc = seg(t, T.capW - .05, T.capW + .2);
    g.save(); rr(g, X + 40, Y + 190, w - 94, 170, 10); g.fillStyle = kc > .5 ? 'rgba(246,123,178,.22)' : 'rgba(255,255,255,.06)'; g.fill(); g.restore();
    T2(g, '“CAPTURED ENTIRELY', CX - 6, Y + 238, 62, { col: CREAM, wt: 800, max: 740 });
    T2(g, 'FROM IN-GAME FOOTAGE…”', CX - 6, Y + 312, 62, { col: CREAM, wt: 800, max: 740 });
    var sy0 = Y + 400, x0 = X + 40, x1 = X + w - 60, kp = eio(seg(t, T.elW - .3, T.elW + .5)), mx = lerp(x0, lerp(x0, x1, 1221.45 / 1608), kp);
    g.save(); g.fillStyle = 'rgba(255,255,255,.25)'; rr(g, x0, sy0 + 20, x1 - x0, 14, 7); g.fill();
    g.fillStyle = '#fff'; rr(g, x0, sy0 + 20, mx - x0, 14, 7); g.fill(); disc(g, mx, sy0 + 27, 22, '#fff'); g.restore();
    if (kp > .2) M2(g, '20:21', mx, sy0 - 22, 36, { col: PINK, ls: 1, align: 'center' });
    M2(g, '0:00', x0, sy0 + 92, 36, { col: '#cfcfd6', ls: 1 }); M2(g, '26:48', x1, sy0 + 92, 36, { col: '#cfcfd6', ls: 1, align: 'right' });
  }

  /* ---------- where the numbers live: our map of the 16:9 frame, the race HUD bottom right (all ours, no footage) ---------- */
  function wholeBeat(g, t) {
    var X = 100, Y = 520, w = 820, h = 461, k = eo(seg(t, T.wholeIn, T.wholeIn + .3));
    g.save(); g.globalAlpha *= k; g.translate(0, 40 * (1 - k));
    rr(g, X - 6, Y - 6, w + 12, h + 12, 18); g.fillStyle = '#1a1726'; g.fill();
    rr(g, X, Y, w, h, 12); g.fillStyle = '#100e1c'; g.fill();
    g.save(); rr(g, X, Y, w, h, 12); g.clip(); for (var j = 0; j < 8; j++) { g.strokeStyle = 'rgba(255,255,255,.05)'; g.lineWidth = 2; g.beginPath(); g.moveTo(X + j * w / 8, Y); g.lineTo(X + j * w / 8, Y + h); g.stroke(); }
    var vx = X + w / 2, vy = Y + h * .42; g.strokeStyle = 'rgba(246,123,178,.35)'; g.lineWidth = 3; [[X, Y + h], [X + w, Y + h], [X, Y + h * .7], [X + w, Y + h * .7]].forEach(function (p) { g.beginPath(); g.moveTo(vx, vy); g.lineTo(p[0], p[1]); g.stroke(); });
    carGlyph(g, vx, Y + h * .68, 'rgba(255,255,255,.55)'); g.restore();
    M2(g, 'WHOLE FRAME', X + 22, Y + 40, 36, { col: '#cfcfd6', ls: 2 });
    rr(g, X + 22, Y + h - 120, 140, 96, 8); g.fillStyle = 'rgba(255,255,255,.12)'; g.fill(); M2(g, 'MAP', X + 92, Y + h - 72, 36, { align: 'center', col: '#8f8ca6' });
    var hx = X + w - 200, hy = Y + h - 150;
    rr(g, hx, hy, 176, 128, 8); g.fillStyle = 'rgba(255,255,255,.14)'; g.fill();
    T2(g, '6/6', hx + 88, hy + 64, 64, { col: '#fff' });
    boxRing(g, hx + 88, hy + 64, 220, 170, seg(t, T.boxW - .05, T.boxW + .3), PINK);
    g.restore();
    var kz = seg(t, T.rightW - .05, T.rightW + .3);
    if (kz > 0) {
      var nr = NOREC; NOREC = nr || kz < .999;
      g.save(); g.strokeStyle = PINK; g.lineWidth = 7; g.beginPath(); g.moveTo(hx + 40, hy + 160); g.lineTo(lerp(hx + 40, 360, eo(kz)), lerp(hy + 160, 1170, eo(kz))); g.stroke(); g.restore();
      g.save(); g.globalAlpha *= clamp(kz * 2, 0, 1); chip(g, 'ZOOM ×' + ZH + ' NEXT', 360, 1200, 60, PINK, INK, { rot: -.03 }); g.restore(); NOREC = nr;
    }
  }

  /* ---------- the count: the HUD's position, place by place, and our board swapping on each beep ---------- */
  function countBeat(g, t) {
    hudCard(g, t, useAt(t), { kr: seg(t, T.countIn, T.countIn + .4), tag: 1 });
    board(g, t, FL, 1);
  }

  /* ---------- progress: 5% -> 10% ---------- */
  function progBeat(g, t) {
    var X = 100, Y = 860, w = 820;
    hudBox(g, X, Y, w, 300, { cell: 75, barW: 14 });
    T2(g, 'PROGRESS', X + 215, Y + 150, 96, { col: '#fff', max: 360 });
    var kt = seg(t, T.tenW - .04, T.tenW + .14), pct = t >= T.tenW ? 10 : 5;
    g.save(); g.translate(X + 610, Y + 150); var s = lerp(1.5, 1, eo(kt)) * kn(t, T.tenW + .14, .07); g.scale(s, s); T2(g, pct + '%', 0, 0, 160, { col: t >= T.tenW ? HOT : '#fff' }); g.restore();
    var tx0 = X + 30, tx1 = X + w - 50, ty = Y + 420, f = lerp(.05, .10, eio(seg(t, T.tenW - .1, T.tenW + .35)));
    g.save(); rr(g, tx0, ty - 40, tx1 - tx0, 80, 12); g.fillStyle = 'rgba(14,13,20,.85)'; g.fill();
    g.setLineDash([24, 18]); g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 4; g.beginPath(); g.moveTo(tx0 + 20, ty); g.lineTo(tx1 - 70, ty); g.stroke(); g.setLineDash([]);
    rr(g, tx0, ty - 40, (tx1 - tx0) * f, 80, 12); g.fillStyle = HOT; g.fill();
    for (var j = 0; j < 4; j++) for (var i = 0; i < 2; i++) { g.fillStyle = (i + j) % 2 ? '#111' : '#fff'; g.fillRect(tx1 - 60 + i * 30, ty - 40 + j * 20, 30, 20); }
    g.restore();
    var cx = tx0 + (tx1 - tx0) * f; g.save(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(cx + 36, ty); g.lineTo(cx - 6, ty - 30); g.lineTo(cx - 6, ty + 30); g.closePath(); g.fill(); g.restore();
    M2(g, '0', tx0, ty + 80, 36, { col: '#cfcfd6' }); M2(g, '100%', tx1, ty + 80, 36, { col: '#cfcfd6', align: 'right' });
    M2(g, 'START 5%', tx0 + (tx1 - tx0) * .05 - 10, ty - 78, 36, { col: '#cfcfd6', ls: 1 });
    var kb = eo(seg(t, T.progIn + .1, T.progIn + .4));
    g.save(); g.globalAlpha *= kb; T2(g, 'POSITION', X + 250, 640, 76, { col: '#fff' }); posBox(g, X + 600, 640, 150, 2, 6, kb); g.restore();
  }

  /* ---------- the end: the challenge over the race, the stamp ---------- */
  function endBeat(g, t) {
    var kq = eo(seg(t, T.endIn - .02, T.endIn + .22));
    g.save(); g.globalAlpha *= kq; g.translate(0, -60 * (1 - kq));
    g.save(); rr(g, 120, 430, 780, 250, 14); g.fillStyle = 'rgba(8,7,18,.8)'; g.fill(); g.restore();
    T2(g, 'LAST → 2ND', CX, 500, 96, { col: '#fff' }); T2(g, 'FASTER?', CX, 610, 120, { col: HOT });
    g.restore();
    stamp(g, t, CX, 900, T.endIn + .1);
    T2(g, 'COMMENT YOUR TIME ↓', CX, 1340, 56, { col: '#fff', a: seg(t, T.beatW + .3, T.beatW + .5) });
  }

  function propsAt(g, t) {
    if (t < T.timerIn) hookBeat(g, t);
    else if (t < T.raceIn) timerBeat(g, t);
    else if (t < T.wholeIn) raceBeat(g, t);
    else if (t < T.countIn) wholeBeat(g, t);
    else if (t < T.progIn) countBeat(g, t);
    else if (t < T.endIn) progBeat(g, t);
    else if (t < T.seamIn) endBeat(g, t);
    else seamBeat(g, t);
  }
  /* the foreground use on screen at t (the bleed and the HUD card share it) */
  function useAt(t) { return CLIP.active(t); }

  /* ---------- the back layer: footage full frame (bleed), blurred same-clip behind cards, or a plate ---------- */
  var PLATEOPT = { psky: { dim: .4, blur: 2 } };
  function fgBeat(t) { return t < T.timerIn || (t >= T.countIn && t < T.progIn) || t >= T.seamIn; }
  function backAt(g, t) {
    var p = CLIP.activePlate(t);
    if (p) { var k = seg(t, p.t0, p.t0 + .2) * (1 - seg(t, p.t1 - .2, p.t1)); g.save(); g.globalAlpha = k; CLIP.plate(g, t, 0, 0, W, H, PLATEOPT[p.clip] || { dim: .5, blur: 3 }); g.restore(); }
    var u = CLIP.active(t); if (!u || !fgBeat(t)) return;
    g.save();
    if (false) { g.filter = 'blur(30px) brightness(.38) saturate(1.2)'; CLIP.draw(g, t, -80, -80, W + 160, H + 160, u); }
    else { g.filter = 'brightness(1.05) contrast(1.05) saturate(1.1)'; CLIP.draw(g, t, 0, 0, W, H, u); }
    g.filter = 'none';
    var tg = g.createLinearGradient(0, 0, 0, 1050); tg.addColorStop(0, 'rgba(6,5,14,.62)'); tg.addColorStop(1, 'rgba(6,5,14,0)'); g.fillStyle = tg; g.fillRect(0, 0, W, 1050);
    g.restore();
    if (seg(t, .6, .8) > 0 && !(t >= T.seamIn)) { g.save(); g.globalAlpha *= t < T.timerIn ? seg(t, .6, .8) : 1; CLIP.credit(g, u, 110, 1430, '700 36px "Geist Mono", monospace'); g.restore(); }
  }

  /* =====================================================================================================
     CAPTIONS: a HUD box near the top of the safe box, white condensed type, the stressed word in pink
     ===================================================================================================== */
  var NOCAP = { hook: 1, end: 1 }, WHOLE = {};
  var CAPS = (function () {
    var outc = [];
    VO.lines.forEach(function (l) {
      if (NOCAP[l.id]) return;
      var cur = [], ws = l.words;
      ws.forEach(function (w, i) { cur.push(w); if (!WHOLE[l.id] && /[.?!]["”]?$/.test(w.w) && i < ws.length - 1) { cur.id = l.id; outc.push(cur); cur = []; } });
      if (cur.length) { cur.id = l.id; outc.push(cur); }
    });
    return outc.map(function (ws) { return { id: ws.id, t0: ws[0].t0, t1: ws[ws.length - 1].t1, s: ws[0].t0 - .04, words: ws }; });
  })();
  var STRESS = [], CAPY = 300;
  function stressed(w) { for (var i = 0; i < STRESS.length; i++) if (Math.abs(STRESS[i] - w.t0) < .02) return true; return false; }
  function tq(t) { return (Math.floor(t * 30) + .5) / 30; }
  function captions(g, t) {
    t = tq(t);
    var c0 = null, ci = -1;
    CAPS.forEach(function (c, i) { if (t >= c.s) { c0 = c; ci = i; } });
    if (!c0) return;
    var nx = CAPS[ci + 1], ns = nx ? nx.s : T.endIn;
    var end = Math.min(c0.t1 + .55, ns, T.endIn - .2);
    var s0 = c0.s; for (var bj = 0; bj < WIPES.length; bj++) if (WIPES[bj] > c0.s - .02 && WIPES[bj] < c0.s + .5) s0 = WIPES[bj] + HW;
    if (t < s0) return;
    for (var bi = 0; bi < WIPES.length; bi++) if (WIPES[bi] > s0 + .2) { end = Math.min(end, WIPES[bi] - HW); break; }
    if (t >= end) return;
    var k = cd(t, s0, 16), ko = 1 - seg(t, end - .06, end);
    g.save(); g.globalAlpha *= ko; cond(g, 'condensed'); var cpx = 72; font(g, cpx, 900); ls(g, 1); g.textBaseline = 'alphabetic';
    var words = c0.words, up = words.map(function (w) { return w.w.toUpperCase(); }), ws, gap, lines, lw, maxw = 760;
    function meas() { ws = up.map(function (u) { return g.measureText(u).width; }); gap = cpx * .26; }
    function lay() {
      lines = [[]]; var cw = 0;
      words.forEach(function (w, i) { var ww = ws[i] + gap; if (cw + ws[i] > maxw && lines[lines.length - 1].length) { lines.push([]); cw = 0; } lines[lines.length - 1].push(i); cw += ww; });
      lw = lines.map(function (ln) { var w = 0; ln.forEach(function (i) { w += ws[i] + gap; }); return w; });
    }
    meas(); lay();
    while (lines.length > 2 && cpx > 52) { cpx -= 4; font(g, cpx, 900); meas(); lay(); }
    var lh = cpx * 1.22, y0 = CAPY - (lines.length - 1) * lh / 2 + cpx * .36;
    var bwm = Math.max.apply(null, lw) - gap + 56, top = y0 - cpx * .9, bh = (lines.length - 1) * lh + cpx * 1.2;
    g.save(); g.translate(0, (1 - k) * 22); rr(g, CX - bwm / 2 + 6, top + 9, bwm, bh, 8); g.fillStyle = 'rgba(0,0,0,.45)'; g.fill(); rr(g, CX - bwm / 2, top, bwm, bh, 8); g.fillStyle = 'rgba(14,13,20,.92)'; g.fill(); g.fillStyle = PINK; g.fillRect(CX + bwm / 2 - 10, top, 10, bh); g.restore();
    lines.forEach(function (ln, li) {
      var tw0 = lw[li] - gap, x = CX - tw0 / 2, y = y0 + li * lh + (1 - k) * 22;
      ln.forEach(function (i) {
        var w = words[i], nw = words[i + 1], cur = stressed(w) && t >= w.t0 - .03 && t < Math.min(w.t1 + .05, nw ? nw.t0 - .03 : 1e9) + .25;
        if (cur) { g.save(); g.fillStyle = HOT; g.fillRect(x - 6, y - cpx * .8, ws[i] + 12, cpx * 1.0); g.restore(); }
        var isG = /^GTA$/.test(up[i]); g.fillStyle = isG ? PINK : '#fff'; g.fillText(up[i], x, y); x += ws[i] + gap;
      });
    });
    g.restore(); unst(g); ls(g, 0);
  }

  /* =====================================================================================================
     FRAME
     ===================================================================================================== */
  var POSTERMODE = false;
  function railClip(g) { g.beginPath(); if (LIVE2.clip) g.rect(BX0, 0, BX1 - BX0, BY1 + 20); else g.rect(-500, -500, 2080, BY1 + 520); g.clip(); }
  function scene(g, t) {
    g.drawImage(BG, 0, 0); backAt(g, t);
    var dw = seg(t, 0, .6) * (1 - seg(t, DUR - .6, DUR - .05));
    var ddx = 3 * osc(t, 13, .3) * dw, ddy = 3 * osc(t, 11, 2.1) * dw;
    var ps = 1 + .012 * Math.sin(TAU * t / 3.1) * dw;
    g.save(); railClip(g); g.translate(510 + ddx, 900 + ddy); g.scale(ps, ps); g.translate(-510, -900);
    propsAt(g, t); g.restore();
  }
  function frame(g, t) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = INK; g.fillRect(0, 0, W, H);
    var c = LIVE2.bg ? wipeAt(t) : null;
    if (c === null) scene(g, t);
    else {
      var ex = lerp(-20, W + 170, eio(seg(t, c - HW, c + HW)));
      g.save(); g.beginPath(); g.rect(ex, 0, W - ex + 10, H); g.clip(); scene(g, Math.min(t, c - 1e-3)); g.restore();
      g.save(); g.beginPath(); g.rect(0, 0, Math.max(0, ex), H); g.clip(); scene(g, Math.max(t, c)); g.restore();
      band(g, ex);
    }
    if (!POSTERMODE && LIVE.text) captions(g, t);
    if (LIVE.grain && NOISE && LIVE2.bg) { g.globalAlpha = .05; g.globalCompositeOperation = 'overlay'; var o = Math.floor(t * 24) * 37 % 256; g.fillStyle = g.createPattern(NOISE, 'repeat'); g.translate(-o, -o); g.fillRect(o, o, W, H); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  }
  function TEXTS(t) {
    var o = [];
    function Tx(id, text, a, b) { if (t >= a && t < b) o.push({ id: id, text: text, x0: 0, y0: 0, x1: 0, y1: 0 }); }
    Tx('gta6', 'GTA 6', 0, T.timerIn + .1); Tx('gta6', 'GTA 6', T.seamIn, DUR + 1);
    Tx('last', 'LAST', 0, T.timerIn + .1); Tx('last', 'LAST', T.seamIn, DUR + 1);
    Tx('2nd', '2ND', T.hookB, T.timerIn + .1); Tx('2nd', '2ND', T.cropIn + .1, T.raceIn);
    Tx('347', '3.47 S', T.hookB, T.timerIn + .1); Tx('places', '4 PLACES', T.hookB, T.timerIn + .1); Tx('places', '4 PLACES', T.cropIn + .2, T.raceIn); Tx('347', '3.47 S', T.bigW + .1, T.raceIn);
    Tx('zoom', 'HUD ZOOM 5.4', .5, T.timerIn); Tx('zoom', 'HUD ZOOM 5.4', T.countIn, T.progIn);
    Tx('start', 'START LAST', T.cropIn + .1, T.raceIn); Tx('sub', '8.26 − 4.79', T.cropIn + .12, T.raceIn); Tx('eq', '= 3.47 S', T.bigW + .1, T.raceIn);
    Tx('el', 'AN EXTENDED LOOK', T.raceIn, T.wholeIn);
    Tx('quote', 'CAPTURED ENTIRELY FROM IN-GAME FOOTAGE', T.raceIn, T.wholeIn + .1);
    Tx('whole', 'WHOLE FRAME', T.wholeIn + .05, T.countIn);
    Tx('prog', 'PROGRESS', T.progIn, T.endIn);
    Tx('10', '10%', T.tenW, T.endIn);
    Tx('pos', 'POSITION 2/6', T.progIn + .2, T.endIn);
    Tx('q', 'FASTER?', T.endIn, T.seamIn); Tx('q2', 'LAST → 2ND', T.endIn, T.seamIn);
    Tx('end347', '3.47 S', T.endIn + .2, T.seamIn);
    return o;
  }

  /* ---------- times, clips and sound events, all from the voice ---------- */
  function initTimes() {
    T.hookB = at('hook', '2nd') - .03;
    T.timerIn = 2.4; T.row2W = at('timer', 'under') + .3; T.bigW = at('timer', '3.5');
    T.raceIn = start('race') + .02; T.cropIn = T.timerIn + HW + .32; T.elW = at('race', 'extended'); T.capW = at('race', 'captured');
    T.wholeIn = start('hud') - .12; T.boxW = at('hud', 'box'); T.rightW = at('hud', 'right');
    T.countIn = start('c6') - .12;
    T.progIn = start('prog') - .15; T.tenW = at('prog', 'says');
    T.endIn = start('end') - .25; T.beatW = at('end', '3.47');
    T.seamIn = lastw('end') + .35;
    WIPES = [T.timerIn, T.raceIn, T.wholeIn, T.countIn, T.progIn, T.endIn, T.seamIn];
    CLIP.reset();
    /* hook: the race shot from its first frame (6/6, 00:04.79) to 2/6 (00:08.26), played about ×3.1 so all four place changes fit */
    var spd = T.spd = 4.01 / (T.hookB - .3), F = { foc: [.5, .62] };
    HF = [.3 + .52 / spd, .3 + 1.64 / spd, .3 + 2.24 / spd, T.hookB];
    U.hold = CLIP.use('race', 0, .3, { from: 0, speed: .001, zoom: [1, 1], focus: F.foc, note: 'hook: frame 0 holds the race at 6/6 (HUD zoomed and ringed), GTA 6 LAST -> ?' });
    U.hookA = CLIP.use('race', .3, T.hookB, { from: 0, speed: spd, zoom: [1, 1.03], focus: F.foc, note: 'hook: the race sped up (labelled on the HUD tag), HUD 6/6 -> 3/6, our board swaps on each place' });
    U.hookB = CLIP.use('race', T.hookB, T.timerIn + HW, { from: 4.01, speed: .1, zoom: [1.03, 1.04], focus: F.foc, note: 'hook payoff: HUD 2/6 (00:08.26), 2ND, stamp 3.47 S / 4 PLACES' });
    /* timer: the two real HUD readings, held (BRIEF F3: 1221.45 = 6/6 00:04.79, 1225.45 = 2/6 00:08.26, clip frame 121) */
    U.tA = CLIP.use('race', T.cropIn, T.raceIn + HW, { from: 0, speed: 0, freeze: 0, zoom: [4.2, 4.2], focus: [.915, .9], note: 'timer: real HUD crop, 6/6 at 00:04.79' });
    U.tB = CLIP.use('race', T.cropIn, T.raceIn + HW, { from: 4.01, speed: 0, freeze: 0, zoom: [4.2, 4.2], focus: [.915, .9], note: 'timer: real HUD crop, 2/6 at 00:08.26' });
    /* the source card over a skyline plate from the same video, a range no other beat uses (rule 11) */
    CLIP.use('psky', T.raceIn - HW, T.wholeIn - HW, { plate: true, from: 0, speed: Math.min(1, 1.25 / (T.wholeIn - T.raceIn)), zoom: [1.0, 1.08], focus: [.45, .45], note: 'plate: Vice City skyline at night, under the source card' });
    CLIP.use('psky', T.progIn - HW, T.endIn - HW, { plate: true, from: 1.4, speed: Math.min(1, 1.7 / (T.endIn - T.progIn)), zoom: [1.06, 1.0], focus: [.5, .4], note: 'plate: the lit tower after the skyline, under the progress card' });
    /* the count: a beep in each pause, the place flips on the beep, each use from the first frame that shows it (BRIEF F3) */
    var cl = ['c6', 'c5', 'c4', 'c3', 'c2'];
    for (var i = 0; i < 4; i++) { G('b' + i, (lastw(cl[i]) + start(cl[i + 1])) / 2, 'beep', .4, [1, 2.8, 2.8, 1][i], .03); FL.push(GT['b' + i]); }
    var src = [0, .52, 1.65, 2.25, 4.01], ed = [FL[0], FL[1], FL[2], FL[3], T.progIn + HW], st0 = [T.countIn - HW, FL[0], FL[1], FL[2], FL[3]];
    for (var j = 0; j < 5; j++) U['c' + (6 - j)] = CLIP.use('race', st0[j], ed[j], { from: src[j], speed: j === 4 ? .04 : .28, zoom: [1, 1.03], focus: F.foc, note: 'count: HUD ' + (6 - j) + '/6 zoomed and ringed, our board' });
    U.seam = CLIP.use('race', T.seamIn - HW, DUR + .02, { from: 0, speed: .001, zoom: [1, 1], focus: F.foc, note: 'loop seam: the frame-0 layout returns (race at 6/6, LAST -> ?)' });
    /* sound */
    G('f0', .02, 'slap', .05, .7);
    /* the climb is heard: the three hook flips are notes going up a scale, the fourth is the payoff hit */
    HF.slice(0, 3).forEach(function (x, i) { G('h' + i, x, 'note', .15, .9, .03); EV[EV.length - 1].f = [784, 988, 1175][i]; });
    G('flip0', T.hookB, 'thump', -1, .8); G('flipS', T.hookB, 'slap', -1, .45); G('pay', lastw('hook') + .05, 'slap', .3, .6, .03);
    WIPES.forEach(function (c, i) { G('w' + i, c - .1, 'sweep', .45, i === 0 ? .5 : c === T.seamIn ? 2 : 1.6); });
    G('r1', T.timerIn + .1, 'ctick', .3, .45); G('r2', T.row2W, 'ctick', .35, .9); G('big', T.bigW, 'slap', .35, .7);
    G('el', T.elW, 'ctick', .35, .8); G('cap', T.capW, 'tock', .35, .9);
    G('box', T.boxW, 'pop', .35, .9); G('zm', T.rightW, 'tock', .35, .9);
    G('ten', T.tenW, 'slap', .35, 1);
    G('beat', T.beatW, 'slap', .35, .9);
    STRESS = [at('timer', '3.5'), at('timer', 'seconds'), at('race', 'extended'), at('race', 'captured'), at('hud', 'box'), at('hud', 'right'), at('c6', 'six'), at('c5', 'five'), at('c4', 'four'), at('c3', 'three'), at('c2', 'two'), at('prog', 'ten')];
    EV.sort(function (a, b) { return a.t - b.t; });
  }
  function render(t, samples, shutter, fps) {
    t = clamp(t, 0, DUR); samples = samples || 1;
    if (wipeAt(t) !== null) samples = 1;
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
    /* a 1-3 kHz body so a hit reads on a phone speaker */
    function mid(t, g, d) { nband(t, t + (d || .08), 1400, 2600, .12 * g, .02 * g, 1.6); }
    function slap(t, g) { thump(t, .3 * g, 240); nband(t, t + .07, 2600, 1200, .14 * g, .01 * g, .9); tick(t, 1.1 * g, 2000); mid(t, .6 * g); }
    function tock(t, g) { tick(t, .7 * g, 2600); thump(t, .12 * g, 520); mid(t, .5 * g, .06); }
    function pop(t, g) { var o = osc2('sine', 520, t, t + .12, [[t, 0], [t + .004, .18 * g], [t + .1, 0]]); o.frequency.exponentialRampToValueAtTime(880, t + .08); tick(t, .5 * g, 3000); mid(t, .4 * g, .06); }
    /* the checkered band passing: an air sweep with a mid layer */
    function sweep(t, g) { nband(t, t + .24, 700, 3800, .1 * g, .02 * g, 1.1, -.3); nband(t + .02, t + .2, 1300, 2800, .09 * g, .02 * g, 1.5, .3); }
    /* the race HUD's place change: a short two-tone beep */
    function beep(t, g) { osc2('square', 988, t, t + .08, [[t, 0], [t + .004, .05 * g], [t + .07, 0]]); osc2('sine', 1976, t, t + .07, [[t, 0], [t + .004, .04 * g], [t + .06, 0]]); }
    function ctick(t, g) { tick(t, .5 * g, 4200); osc2('sine', 1250, t, t + .05, [[t, 0], [t + .003, .06 * g], [t + .04, 0]]); }
    function note(t, g, f) { osc2('triangle', f, t, t + .1, [[t, 0], [t + .004, .09 * g], [t + .09, 0]]); osc2('sine', f * 2, t, t + .07, [[t, 0], [t + .004, .03 * g], [t + .06, 0]]); tick(t, .3 * g, 3600); }
    function thumpH(t, g) { thump(t, .45 * g, 110); tick(t, .6 * g, 1800); mid(t, .5 * g); }
    var LEVEL = { tock: 2.5, slap: 3, pop: 2.5, sweep: 4, beep: 3, ctick: 2.5, thump: 3, note: 3 };
    var TRIM = window.SFX_TRIM || {};
    var TYPE_DB = { tock: -13, slap: -11, pop: -12, sweep: -11, beep: -9, ctick: -15, thump: -9, note: -9 };
    EV.forEach(function (e) {
      var g = (e.g == null ? 1 : e.g) * (LEVEL[e.type] || 1) * Math.pow(10, ((TRIM[e.id] || 0) + (TYPE_DB[e.type] || 0)) / 20);
      if (e.type === 'note') note(e.t, g, e.f || 988); else ({ slap: slap, tock: tock, pop: pop, sweep: sweep, beep: beep, ctick: ctick, thump: thumpH })[e.type](e.t, g);
    });
    /* no music: Isac adds a platform sound; the film ships voice + sound effects */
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
    return Promise.all([CLIP.load('clips.json')].concat(fonts.map(function (f) { return document.fonts.load(f, 'Aa0?“”…↓→×%:\''); }))).then(function () { return document.fonts.ready; }).then(function () {
      BG = buildBG(); EV.length = 0; FL.length = 0; initTimes();
      window.FILM.POSTER = 2.0 + 1 / 60; /* the payoff: LAST -> 2ND, the real HUD at 2 / 6, the board swapped, 3.47 S */
      window.FILM.SHOTS = [
        { id: 'hook', name: 'Last to 2nd', t0: 0, t1: T.timerIn },
        { id: 'timer', name: '08.26 − 04.79', t0: T.timerIn, t1: T.raceIn },
        { id: 'race', name: 'Extended Look', t0: T.raceIn, t1: T.wholeIn },
        { id: 'whole', name: 'The whole frame', t0: T.wholeIn, t1: T.countIn },
        { id: 'count', name: '6, 5, 4, 3, 2', t0: T.countIn, t1: T.progIn },
        { id: 'prog', name: 'Progress 10%', t0: T.progIn, t1: T.endIn },
        { id: 'end', name: 'Can you beat it?', t0: T.endIn, t1: DUR }];
      window.READY = true;
    });
  }
  window.FILM = { bare: function () { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = INK; ctx.fillRect(0, 0, W, H); }, W: W, H: H, DUR: DUR, POSTER: 0, SLUG: 'gta-afterdark', SHOTS: [], init: init, render: render, frame: frame, LIVE: LIVE, LIVE2: LIVE2, T: T, GT: GT };
  window.BOUNDS_RUN = function (step) {
    BOUNDS = []; var o = {};
    for (var t = 0; t <= DUR + 1e-6; t += step || 1 / 15) { CURT = t; POSTERMODE = false; frame(ctx, t); }
    BOUNDS.forEach(function (b) { var r = o[b.text] || (o[b.text] = { text: b.text, from: b.t, to: b.t, x0: b.x0, x1: b.x1, y1: b.y1, n: 0 }); r.to = b.t; r.n++; r.x0 = Math.min(r.x0, b.x0); r.x1 = Math.max(r.x1, b.x1); r.y1 = Math.max(r.y1, b.y1); });
    BOUNDS = null; return Object.keys(o).map(function (k) { return o[k]; });
  };
  window.DUR = DUR; window.EV = EV; window.TEXTS = TEXTS; window.SCORE = SCORE; window.READY = false;
  window.render = function (t, s, sh, fps) { render(t, s, sh, fps); };
})();
