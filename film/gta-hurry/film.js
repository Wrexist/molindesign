/* "GTA 6 has a hurry button": Delta, VIDEO-PLAN format 5 + 7 (an Extended Look detail, shown), slug gta-hurry. Sources in BRIEF.md.
   In Rockstar's GTA VI: An Extended Look (Aug 27 2026), Lucia's apartment 6:23-7:10: Lucia holds up a mint and a black sequin
   dress (6:46) and a red one (6:58); Jason wears a white tank top at 6:27 and an open black shirt over a white undershirt at 6:52
   (in this cut), and while he waits by a door the HUD shows HURRY (circle) from 7:06.6 to 7:08.2, above LUCIA (L2). Rockstar
   hasn't said what either prompt does; the film never says what they do.
   Pure function of t. Contract: window.FILM, DUR, render(t), READY, EV, TEXTS(t), SCORE(ctx). Engine from gta-airport;
   set (a getting-ready room: vanity-mirror bulbs, pink curtains, our redrawn HUD prompts) and look are new. Round 2: two curtain
   wipes only (the pair reveal, the end card), never fully shut; the other turns are pushes and cuts. */
(function () {
  'use strict';
  var W = 1080, H = 1920, VO = window.VO, DUR = VO.dur, CX = 510;
  var INK = '#120a12', PLUM = '#1d1020', BOARD = '#241426', PINK = '#ff4fa3', PINK2 = '#ff8cc6', TEAL = '#2fc7b5', CREAM = '#fbf0e2', CORAL = '#ff5b45', GOLD = '#ffd166', BULB = '#fff6d8';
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
  var BODY = { swish: .3, tick: .05, thud: .2, stamp: .15, press: .12, tickrun: .06, bulbs: .35, slam: .2 };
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
     THE SET: a getting-ready room. Plum wallpaper, a vanity mirror ringed with bulbs, a clothes rail, pink curtains, and our own
     redraw of the game's button prompt (white condensed caps with a black outline, a ringed circle button). One hero per beat:
     the prompt, a footage card in a bulb frame, the two-frame pair, the HUD zoom, the stamp, the vote.
     Native move: THE CURTAIN WIPE. On the bigger turns two pink curtains swish shut over the frame and pull open on the next beat.
     ===================================================================================================== */
  var CARD = { x: 90, y: 470, w: 840, h: 472 }, HOOKP = { x: 90, y: 700, w: 840, h: 380 }, INS = { x: 330, y: 995, w: 588, h: 294 }, BIG = { x: 90, y: 470, w: 840, h: 472 };
  /* the HUD in source px (1920 x 1080), read off full-res crops at 427.4 s */
  var HUD = { hurry: [1773, 958, 1840, 980], hc: [1867, 970, 14], lucia: [1785, 1028, 1840, 1047], lc: [1867, 1037, 20], line: 1002 };
  var T = {}, U = {}, BG, NOISE, WIPES = [], PUNCH = [];

  function buildBG() {
    var c = mk(W, H), g = c.getContext('2d'), r = mulberry(706);
    var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#241226'); gr.addColorStop(.7, '#170c19'); gr.addColorStop(1, '#0d070e'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    /* wallpaper: soft vertical stripes and little leaf marks, very faint */
    for (var x = 0; x < W; x += 72) { g.fillStyle = 'rgba(255,79,163,.035)'; g.fillRect(x, 0, 36, H); }
    for (var k = 0; k < 140; k++) { var lx = r() * W, ly = r() * H, a = r() * TAU; g.save(); g.translate(lx, ly); g.rotate(a); g.fillStyle = r() < .5 ? 'rgba(47,199,181,.05)' : 'rgba(255,79,163,.05)'; g.beginPath(); g.ellipse(0, 0, 26, 9, 0, 0, TAU); g.fill(); g.restore(); }
    for (k = 0; k < 7000; k++) { g.fillStyle = r() < .5 ? 'rgba(255,255,255,.02)' : 'rgba(0,0,0,.08)'; g.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2); }
    var lamp = g.createRadialGradient(540, 300, 10, 540, 300, 1100); lamp.addColorStop(0, 'rgba(255,140,198,.12)'); lamp.addColorStop(1, 'rgba(255,140,198,0)'); g.fillStyle = lamp; g.fillRect(0, 0, W, H);
    var vg = g.createRadialGradient(510, 900, 300, 510, 900, 1250); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    return c;
  }
  function mmss(s, dec) { var m = Math.floor(s / 60), ss = s - m * 60; return m + ':' + (dec ? (ss < 10 ? '0' : '') + ss.toFixed(1) : String(Math.floor(ss)).padStart(2, '0')); }
  function srcAbs(u, t) { var l = t - u.t0; if (u.freeze != null) l = Math.min(l, u.freeze); return CLIP.manifest().clips[u.clip].in + u.from + l * u.speed; }

  /* ---------- our redraw of the prompt: white condensed caps, black outline, ringed button on the right ---------- */
  function promptW(label, px) { return tw(label, px, 'condensed', 900) + px * .3 + px * .9; }
  function hudPrompt(g, label, cx, y, px, kind, o) {
    o = o || {}; var w = promptW(label, px), x0 = cx - w / 2, r = px * .45;
    T2(g, label, x0, y, px, { align: 'left', col: '#ffffff', stroke: px * .16, scol: '#050305', ls: 2 });
    var bx = x0 + w - r, pr = o.press || 0;
    if (o.ripple > 0 && o.ripple < 1) { g.save(); g.globalAlpha *= 1 - o.ripple; g.strokeStyle = PINK; g.lineWidth = px * .08; g.beginPath(); g.arc(bx, y, r * (1 + 1.2 * eo(o.ripple)), 0, TAU); g.stroke(); g.restore(); }
    disc(g, bx, y, r + px * .05, '#050305');
    g.strokeStyle = '#ffffff'; g.lineWidth = px * .085; g.beginPath(); g.arc(bx, y, r * .86, 0, TAU); g.stroke();
    if (kind === 'circle') disc(g, bx, y, r * .42 * (1 - .35 * pr), pr > .01 ? PINK2 : '#ffffff');
    else { var s = r * 1.05; rr(g, bx - s / 2, y - s / 2, s, s, s * .16); g.fillStyle = '#d8d8d8'; g.fill(); T2(g, 'L2', bx, y, Math.max(36, px * .36), { col: '#222', st: 'normal', ls: 0 }); }
    return { x0: x0, x1: x0 + w, bx: bx, r: r };
  }

  /* ---------- footage: a card in a bulb frame, and a crop helper for the HUD zooms ---------- */
  function bulbs(g, x, y, w, h, t, o) {
    o = o || {}; var n = Math.max(3, Math.round(w / 110)), m = Math.max(2, Math.round(h / 110)), pts = [], i;
    for (i = 0; i <= n; i++) { pts.push([x + w * i / n, y]); pts.push([x + w * i / n, y + h]); }
    for (i = 1; i < m; i++) { pts.push([x, y + h * i / m]); pts.push([x + w, y + h * i / m]); }
    pts.forEach(function (p, j) {
      var lit = .55 + .45 * Math.max(0, Math.sin(TAU * (t * (o.speed || .9) - j / pts.length)));
      if (p[0] < 92 || p[0] > 928) return;
      var gl = g.createRadialGradient(p[0], p[1], 2, p[0], p[1], 26); gl.addColorStop(0, 'rgba(255,246,216,' + (.5 * lit) + ')'); gl.addColorStop(1, 'rgba(255,246,216,0)');
      g.fillStyle = gl; g.fillRect(p[0] - 26, p[1] - 26, 52, 52);
      disc(g, p[0], p[1], 11, 'rgba(255,246,216,' + (.45 + .55 * lit) + ')');
    });
  }
  function frameBox(g, box, t, o) {
    o = o || {}; var X = box.x, Y = box.y, w = box.w, h = box.h;
    rr(g, X + 8, Y + 16, w, h, 14); g.fillStyle = 'rgba(0,0,0,.55)'; g.fill();
    rr(g, X - 2, Y - 2, w + 4, h + 4, 14); g.fillStyle = BOARD; g.fill(); g.lineWidth = 5; g.strokeStyle = o.edge || PINK; g.stroke();
  }
  function card(g, box, t, u, o) {
    o = o || {};
    var X = box.x, Y = box.y, w = box.w, h = box.h;
    g.save();
    frameBox(g, box, t, o);
    g.save(); rr(g, X, Y, w, h, 10); g.clip(); g.fillStyle = '#050505'; g.fillRect(X, Y, w, h);
    var tt = Math.min(t, u.t1 - 1e-3);
    g.filter = 'brightness(' + (o.br || 1.1) + ') contrast(1.05) saturate(1.08)'; CLIP.draw(g, tt, X, Y, w, h, u); g.filter = 'none';
    if (o.after) o.after(g, X, Y, w, h, tt);
    if (!o.noCredit) CLIP.credit(g, u, X + 22, o.creditTop ? Y + 50 : Y + h - 22, '700 30px "Geist Mono", monospace');
    g.restore();
    if (o.bulbs !== false) bulbs(g, X - 2, Y - 2, w + 4, h + 4, t, o);
    g.restore();
  }
  /* draw source region (cx, cy, sw wide, box aspect) of use u at t into box; returns a source -> screen mapper */
  function crop(g, u, t, box, cx, cy, sw, o) {
    o = o || {}; var img = CLIP.frameAt(u, Math.min(t, u.t1 - 1e-3)).img, k = img.naturalWidth / 1920, sh = sw * box.h / box.w, sx = cx - sw / 2, sy = cy - sh / 2;
    g.save(); rr(g, box.x, box.y, box.w, box.h, 10); g.clip(); g.fillStyle = '#050505'; g.fillRect(box.x, box.y, box.w, box.h);
    g.filter = 'brightness(' + (o.br || 1.15) + ') contrast(1.08)'; g.drawImage(img, sx * k, sy * k, sw * k, sh * k, box.x, box.y, box.w, box.h); g.filter = 'none';
    g.restore();
    return function (px, py) { return [box.x + (px - sx) / sw * box.w, box.y + (py - sy) / sh * box.h]; };
  }
  function ringR(g, x0, y0, x1, y1, k, col, lw) {
    if (k <= 0) return; var p = 1 + .3 * (1 - eo(k)), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, w = (x1 - x0) * p, h = (y1 - y0) * p;
    g.save(); g.globalAlpha *= clamp(k * 3, 0, 1); g.strokeStyle = col || PINK; g.lineWidth = lw || 8; rr(g, cx - w / 2, cy - h / 2, w, h, Math.min(w, h) * .3); g.stroke(); g.restore();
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

  /* ---------- the curtain wipe (native move): two pink curtains swish shut, then pull open ---------- */
  function curtainPanel(g, x0, x1, side, t) {
    var w = x1 - x0; if (w <= 0) return;
    var gr = g.createLinearGradient(x0, 0, x1, 0), n = 7;
    for (var i = 0; i <= n; i++) { var c = i / n; gr.addColorStop(c, i % 2 ? '#c2186f' : '#ff4fa3'); }
    g.fillStyle = gr; g.fillRect(x0, 0, w, H);
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(side < 0 ? x1 - 18 : x0, 0, 18, H);
    g.fillStyle = GOLD; g.fillRect(x0, 0, w, 26);
  }
  function curtainWipe(g, t) {
    for (var i = 0; i < WIPES.length; i++) {
      var c = WIPES[i].t;
      if (t < c - .26 || t >= c + .34) continue;
      var k = t < c ? eio(seg(t, c - .26, c - .04)) : 1 - eio(seg(t, c + .04, c + .32));
      if (k <= 0) continue;
      var half = (W / 2 + 30) * k * .8;   /* never fully shut: the next object shows through the middle */
      g.save(); curtainPanel(g, 0, half, -1, t); curtainPanel(g, W - half, W, 1, t); g.restore();
    }
  }
  function wiping(t) { for (var i = 0; i < WIPES.length; i++) if (t > WIPES[i].t - .28 && t < WIPES[i].t + .36) return true; return false; }

  /* ---------- the waiting strip: a row of vanity bulbs and a loading bar that never finishes ---------- */
  function waitStrip(g, t, y, k) {
    if (k <= 0) return; g.save(); g.globalAlpha *= k;
    rr(g, 100, y - 70, 820, 200, 22); g.fillStyle = 'rgba(29,16,32,.92)'; g.fill(); g.lineWidth = 4; g.strokeStyle = 'rgba(255,79,163,.6)'; g.stroke();
    for (var i = 0; i < 9; i++) { var bx = 160 + i * 87.5, lit = .4 + .6 * Math.max(0, Math.sin(TAU * (t * 1.4 - i / 9))); var gl = g.createRadialGradient(bx, y - 20, 2, bx, y - 20, 30); gl.addColorStop(0, 'rgba(255,246,216,' + (.55 * lit) + ')'); gl.addColorStop(1, 'rgba(255,246,216,0)'); g.fillStyle = gl; g.fillRect(bx - 30, y - 50, 60, 60); disc(g, bx, y - 20, 14, 'rgba(255,246,216,' + (.4 + .6 * lit) + ')'); }
    var bx0 = 140, bx1 = 880, by = y + 62;
    rr(g, bx0, by - 20, bx1 - bx0, 40, 20); g.fillStyle = '#0b060b'; g.fill(); g.lineWidth = 3; g.strokeStyle = 'rgba(251,240,226,.35)'; g.stroke();
    g.save(); rr(g, bx0 + 4, by - 16, bx1 - bx0 - 8, 32, 16); g.clip();
    var p = ((t * 0.9) % 1.4) / 1.4, cx = lerp(bx0 - 200, bx1 + 200, p);
    rr(g, cx - 160, by - 16, 320, 32, 16); g.fillStyle = PINK; g.fill();
    g.fillStyle = 'rgba(255,255,255,.25)'; for (var s = -4; s < 4; s++) { g.beginPath(); g.moveTo(cx + s * 40, by - 16); g.lineTo(cx + s * 40 + 20, by - 16); g.lineTo(cx + s * 40, by + 16); g.lineTo(cx + s * 40 - 20, by + 16); g.closePath(); g.fill(); }
    g.restore(); g.restore();
  }

  /* ---------- HOOK: GTA 6 / our HURRY prompt (RE-DRAWN) / the real HUD, zoomed, and the waiting strip ---------- */
  function hookTop(g, t, k, title) {
    if (k <= 0) return; var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= k; g.translate(0, -200 * (1 - k));
    if (title) T2(g, 'PRESS IT?', CX, 175, 120, { col: CREAM, max: 800 });
    else chip(g, 'GTA 6', CX, 165, 88, PINK, INK, { rot: -.04 });
    g.restore(); NOREC = nr;
  }
  function heroPrompt(g, t, k, y) {
    if (k <= 0) return; var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= k;
    /* the button presses every 1.1 s (first press at 0.2 s): the dot sinks pink, a ring ripples out */
    /* round 3: no press loop; the button sits still (a slow bob) until the vote */
    var press = 0, rip = 0, bob = 6 * Math.sin(TAU * t / 1.7), s = 1;
    g.translate(CX, y + bob); g.scale(s, s);
    var p = hudPrompt(g, 'HURRY', 0, 0, 160, 'circle', { press: press, ripple: rip });
    tag(g, 'RE-DRAWN', p.x1 - 10, 118, { align: 'right' });
    g.restore(); NOREC = nr;
  }
  function realPanel(g, t, u, box, k, o) {
    if (k <= 0) return; o = o || {}; var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= k;
    frameBox(g, box, t, {});
    /* the real prompt at >= 90 px cap height (source cap ~18 px, crop ~5.2-5.4x) */
    var sw = lerp(162, 156, eio(seg(t - (o.t0 || 0), 0, 1.5))), cx = 1820 + 3 * Math.sin(TAU * t / 2.3), map = crop(g, u, t, box, cx, 952, sw);
    var a = map(HUD.hurry[0] - 16, HUD.hurry[1] - 12), b = map(HUD.hc[0] + HUD.hc[2] + 12, HUD.hurry[3] + 12);
    ringR(g, a[0], a[1], b[0], b[1], o.ringK == null ? seg(t, .05, .3) : o.ringK, PINK, 9);
    if (o.credit && t >= (o.creditFrom || 0) && t < (o.creditUntil || 1e9)) CLIP.credit(g, u, box.x + 22, box.y + 50, '700 30px "Geist Mono", monospace');
    bulbs(g, box.x - 2, box.y - 2, box.w + 4, box.h + 4, t, {});
    g.restore(); NOREC = nr;
  }
  /* frame 0 (round 3): a question in <= 5 words: GTA 6 · HURRY BUTTON? · the real HURRY in the crop */
  function hookQ(g, t, k) {
    if (k <= 0) return; var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= k; var bob = 4 * Math.sin(TAU * t / 1.7);
    T2(g, 'HURRY BUTTON?', CX, 385 + bob, 140, { col: CREAM, max: 820, stroke: 14, scol: '#050305' });
    g.restore(); NOREC = nr;
  }
  function hookBeat(g, t) {
    if (t >= T.payCut) return;
    realPanel(g, t, U.hook, HOOKP, 1, { credit: true, creditFrom: .35 });
  }
  /* payoff by 2.0 s: the real prompt on the footage, ringed, and docked under it the same prompt zoomed 6x (>= 90 px cap height) */
  var ZIN = { x: 90, y: 1010, w: 840, h: 320 };
  function payBeat(g, t) {
    if (t < T.payCut || t >= T.shownCut) return;
    var u = U.pay, R = CARD, ring = null;
    card(g, R, t, u, { creditTop: true, after: function (gg, x, y, w, h, tt) {
      var a = CLIP.toScreen(u, tt, (HUD.hurry[0] - 14) / 1920, (HUD.hurry[1] - 12) / 1080, x, y, w, h), b = CLIP.toScreen(u, tt, (HUD.hc[0] + 24) / 1920, (HUD.hurry[3] + 12) / 1080, x, y, w, h);
      ringR(gg, a[0], a[1], b[0], b[1], seg(t, T.payCut + .05, T.payCut + .25), PINK, 8); ring = [a, b];
    } });
    var zk = eo(seg(t, T.payCut + .08, T.payCut + .3)), nr = NOREC; NOREC = nr || zk < .999;
    if (zk > 0) {
      g.save(); g.globalAlpha *= clamp(zk * 2, 0, 1);
      /* leader from the ring on the footage down to the zoom */
      if (ring) { g.strokeStyle = PINK; g.lineWidth = 6; g.beginPath(); g.moveTo((ring[0][0] + ring[1][0]) / 2, ring[1][1]); g.lineTo(lerp((ring[0][0] + ring[1][0]) / 2, 700, eo(zk)), lerp(ring[1][1], ZIN.y, eo(zk))); g.stroke(); }
      g.translate(CX, ZIN.y + ZIN.h / 2); var zs = lerp(.6, 1, eo(zk)); g.scale(zs, zs); g.translate(-CX, -(ZIN.y + ZIN.h / 2));
      frameBox(g, ZIN, t, {});
      var map = crop(g, u, Math.min(t, u.t1 - 1e-3), ZIN, 1823, 969, 140 - 6 * seg(t, T.payCut, T.shownCut), { br: 1.2 });
      var p = map(HUD.hurry[0] - 12, HUD.hurry[1] - 8), q = map(HUD.hc[0] + HUD.hc[2] + 10, HUD.hurry[3] + 8);
      ringR(g, p[0], p[1], q[0], q[1], seg(t, T.payCut + .2, T.payCut + .4), PINK, 9);
      tag(g, 'ZOOM 6×', ZIN.x + 18, ZIN.y + 40, { px: 30 });
      bulbs(g, ZIN.x - 2, ZIN.y - 2, ZIN.w + 4, ZIN.h + 4, t, {});
      g.restore();
    }
    NOREC = nr;
  }

  /* shown: our drawn player card for Rockstar's video. The thumb runs to 26.5 % while the timecode ticks 0:00 -> 7:06, the real
     7:06.9 frame grows out of the thumb, pushes 1.1x onto the HUD corner, then folds back into the player on "seven oh six" */
  var SHOWR = { x: 100, y: 785, w: 820, h: 461 };
  function shownBeat(g, t) {
    if (t < T.shownCut || t >= T.readyCut) return;
    var k = eo(seg(t, T.shownCut, T.shownCut + .3)), nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1); g.translate(0, (1 - k) * 160);
    rr(g, 100, 500, 820, 900, 24); g.fillStyle = 'rgba(18,10,18,.94)'; g.fill(); g.lineWidth = 5; g.strokeStyle = PINK; g.stroke();
    M2(g, 'ROCKSTAR', CX, 580, 44, { align: 'center', ls: 6, col: PINK2 });
    g.save(); g.translate(CX, 690); T2(g, 'AN EXTENDED LOOK', 0, 0, 100, { col: CREAM, max: 760 }); g.restore();
    rr(g, 140, 790, 740, 400, 14); g.fillStyle = '#07040a'; g.fill(); g.lineWidth = 3; g.strokeStyle = 'rgba(251,240,226,.25)'; g.stroke();
    /* the run: playhead and timecode move together, quantized to the frame */
    var rk = 1;
    var bx0 = 150, bx1 = 870, by = 1320, mk0 = bx0 + (bx1 - bx0) * .265, hp = lerp(bx0, mk0, rk);
    var gk = eo(seg(t, T.growA, T.growB)), sz = gk;
    /* inside the screen: the ticking timecode until the frame grows, the spoken time once it has folded away */
    { var dk = eio(seg(t, T.growA, T.growB)); g.save(); g.translate(lerp(CX, mk0, dk), lerp(990, by + 72, dk)); var s3 = lerp(1, .42, dk) * kn(t, T.shownCut + .05, .1); g.scale(s3, s3); T2(g, '7:06', 0, 0, 230, { col: GOLD }); g.restore(); }
    rr(g, bx0, by - 7, bx1 - bx0, 14, 7); g.fillStyle = 'rgba(251,240,226,.25)'; g.fill();
    rr(g, bx0, by - 7, Math.max(14, hp - bx0), 14, 7); g.fillStyle = PINK; g.fill();
    if (rk >= 1) { g.fillStyle = GOLD; g.fillRect(mk0 - 3, by - 40, 6, 80); }
    disc(g, hp, by, 20, CREAM);
    g.restore(); NOREC = nr;
    /* the real frame, out of the thumb and back */
    if (sz > .005) {
      var u = U.shown, tt = clamp(t, u.t0, u.t1 - 1e-3), w = lerp(48, SHOWR.w, sz), h = w * SHOWR.h / SHOWR.w;
      var cx = lerp(hp, SHOWR.x + SHOWR.w / 2, sz), cy = lerp(by, SHOWR.y + SHOWR.h / 2, sz), R = { x: cx - w / 2, y: cy - h / 2, w: w, h: h };
      var pk = eio(seg(t, T.pushA, T.pushA + .35)), z = 1 + .1 * pk, P = [1812, 1003];
      var nr2 = NOREC; NOREC = nr2 || sz < .999;
      g.save(); g.translate(0, (1 - k) * 160);
      rr(g, R.x - 3, R.y - 3, R.w + 6, R.h + 6, 12); g.fillStyle = PINK; g.fill();
      var map = crop(g, u, tt, R, P[0] + (960 - P[0]) / z, P[1] + (540 - P[1]) / z, 1920 / z, { br: 1.15 });
      var a = map(HUD.hurry[0] - 14, HUD.hurry[1] - 12), b = map(HUD.hc[0] + HUD.hc[2] + 12, HUD.hurry[3] + 12);
      ringR(g, a[0], a[1], Math.min(b[0], R.x + R.w - 4), b[1], seg(t, T.growB - .05, T.growB + .2), PINK, 7);
      if (sz > .9) { g.save(); g.globalAlpha *= seg(sz, .9, 1); CLIP.credit(g, u, R.x + 22, R.y + 50, '700 30px "Geist Mono", monospace'); g.restore(); }
      g.restore(); NOREC = nr2;
    }
  }

  /* ready + picking: Rockstar's own shots of Lucia with her clothes, full width in a bulb frame (6:46 two dresses, 6:58 the red one) */
  var BOX2 = { x: 90, y: 565, w: 840, h: 680 };
  function shotBeat(g, t, u, t0, t1, label, stk) {
    if (t < t0 || t >= t1) return;
    var k = eo(seg(t, t0, t0 + .22)), out = seg(t, t1 - .12, t1), nr = NOREC;
    g.save(); g.globalAlpha *= 1 - out;
    var sc = lerp(.94, 1, k) * (1 - .05 * out) * (1 + .015 * seg(t, t0, t1));
    g.translate(CX, BOX2.y + BOX2.h / 2); g.scale(sc, sc); g.translate(-CX, -(BOX2.y + BOX2.h / 2));
    card(g, BOX2, t, u, { br: 1.3, creditTop: true });
    g.restore();
    NOREC = nr || out > 0;
    sticker(g, label, CX, 1320, 64, seg(t, t0 + .15, t0 + .35) * (1 - out), null, null, { bg: GOLD, fg: INK, rot: stk || -.02 });
    NOREC = nr;
  }
  function cutChip(g, t) {
    if (t < T.readyCut || t >= T.waitCut) return;
    var ck = seg(t, T.readyCut + .1, T.readyCut + .3) * (1 - seg(t, T.waitCut - .3, T.waitCut - .15)), nr = NOREC; NOREC = nr || ck < .999;
    g.save(); g.globalAlpha *= ck; chip(g, 'IN THIS CUT', CX, 505, 56, CREAM, INK, { rot: -.02 }); g.restore(); NOREC = nr;
  }
  function readyBeat(g, t) { shotBeat(g, t, U.hang, T.readyCut, T.hangOut, '6:46', -.02); }

  /* pair: two real frames, side by side: 6:27 tank top, 6:52 black shirt on top (a curtain opens on the second) */
  var PA = { x: 100, y: 590, w: 400, h: 700 }, PB = { x: 520, y: 590, w: 400, h: 700 };
  function pairBeat(g, t) {
    if (t < T.hangOut || t >= T.pickCut) return;
    var ka = eo(seg(t, T.pairIn, T.pairIn + .3)), nr = NOREC;
    g.save();
    NOREC = nr || ka < .999;
    /* the empty bulb frames wait under the curtain; the footage comes in on pairIn */
    if (t < T.pairIn) { var ek = eo(seg(t, T.hangOut, T.hangOut + .2)); g.save(); g.globalAlpha *= ek; frameBox(g, PA, t, {}); frameBox(g, PB, t, {}); g.restore(); }
    else {
      g.save(); g.translate(-300 * (1 - ka), 0); g.globalAlpha *= ka;
      card(g, PA, t, U.tank, { noCredit: true, bulbs: false, br: 1.12 });
      tag(g, '6:27', PA.x + 20, PA.y + 46, { col: GOLD });
      g.restore();
      g.save(); g.translate(300 * (1 - ka), 0); g.globalAlpha *= ka;
      card(g, PB, t, U.shirt, { noCredit: true, bulbs: false, br: 1.12 });
      tag(g, '6:52', PB.x + 20, PB.y + 46, { col: GOLD });
      g.restore();
      /* on "black": a pink ring pulses round the 6:52 frame */
      var kb = seg(t, T.blackW - .05, T.blackW + .5);
      if (kb > 0 && kb < 1) { g.save(); g.globalAlpha *= 1 - kb; g.strokeStyle = PINK; g.lineWidth = 12; var gr = 6 + 30 * eo(kb); rr(g, PB.x - gr, PB.y - gr, PB.w + 2 * gr, PB.h + 2 * gr, 16); g.stroke(); g.restore(); }
      var cu = t < U.tank.t1 ? U.tank : U.shirt; CLIP.credit(g, cu, 122, 1328, '700 30px "Geist Mono", monospace');
    }
    disc(g, CX, 940, 44, PINK); g.fillStyle = INK; g.beginPath(); g.moveTo(CX - 18, 918); g.lineTo(CX + 22, 940); g.lineTo(CX - 18, 962); g.closePath(); g.fill();
    NOREC = nr;
    var p1 = Math.min(60, 60 * 380 / chipW('TANK TOP', 60)), p2 = Math.min(60, 60 * 390 / chipW('BLACK SHIRT ON TOP', 60));
    sticker(g, 'TANK TOP', 300, 1385, p1, seg(t, T.pairIn + .1, T.pairIn + .3), null, null, { bg: CREAM, fg: INK, rot: -.03 });
    sticker(g, 'BLACK SHIRT ON TOP', 720, 1385, p2, seg(t, T.pairIn + .1, T.pairIn + .3), null, null, { bg: CREAM, fg: INK, rot: .03, t: t, knock: T.blackW });
    g.restore();
  }

  function pickBeat(g, t) { shotBeat(g, t, U.dress, T.pickCut, T.waitCut, '6:58', .02); }

  /* wait: our own drawn door (not Rockstar's) and the bulb strip whose bar never finishes; the camera pushes into the door
     and the real door shot takes over (the push replaces a curtain) */
  function boxCurtain(g, box, k) {
    if (k <= 0) return; g.save(); rr(g, box.x, box.y, box.w, box.h, 10); g.clip(); var cw = box.w / 2 * k + 2;
    curtainPanel(g, box.x, box.x + cw, -1, 0); curtainPanel(g, box.x + box.w - cw, box.x + box.w, 1, 0); g.restore();
  }
  function waitBeat(g, t) {
    if (t < T.waitCut || t >= T.doorCut) return;
    var k = eo(seg(t, T.waitCut, T.waitCut + .25)), pk = eio(seg(t, T.doorCut - .3, T.doorCut)), nr = NOREC; NOREC = nr || k < .999 || pk > 0;
    g.save(); g.globalAlpha *= clamp(k * 4, 0, 1) * (1 - .7 * pk);
    var sc = (1 + .06 * seg(t, T.waitCut, T.doorCut - .3)) * lerp(1, 1.5, pk);
    g.translate(CX, 820); g.scale(sc, sc); g.translate(-CX, -820);
    g.translate(0, 80 * (1 - k));
    /* frame, door, panels, knob */
    rr(g, CX - 230, 470, 460, 720, 10); g.fillStyle = '#f2d6b3'; g.fill();
    rr(g, CX - 200, 500, 400, 690, 6); g.fillStyle = '#3a1d3c'; g.fill(); g.lineWidth = 4; g.strokeStyle = 'rgba(0,0,0,.4)'; g.stroke();
    [[530, 270], [830, 330]].forEach(function (pn) { rr(g, CX - 160, pn[0], 320, pn[1], 8); g.lineWidth = 6; g.strokeStyle = 'rgba(255,140,198,.35)'; g.stroke(); });
    var jig = .25 * Math.sin(t * 9) * seg(t, T.doorW - .1, T.doorW + .1) * (1 - seg(t, T.doorW + .4, T.doorW + .7));
    g.save(); g.translate(CX + 150, 860); g.rotate(jig); disc(g, 0, 0, 22, GOLD); g.fillStyle = GOLD; rr(g, -8, -4, 52, 10, 5); g.fill(); g.restore();
    g.restore();
    waitStrip(g, t, 1290, clamp(k * 4, 0, 1) * (1 - pk));
    NOREC = nr;
  }

  /* door: the real shot, the HUD ringed, a 2x inset of the HUD while HURRY is up, then the camera pushes into the HUD corner
     (HURRY above LUCIA) and our redraw takes over on "Right under it" (no timer, no number beside LUCIA) */
  function doorBeat(g, t) {
    if (t < T.doorCut || t >= T.doorEnd) return;
    var u = t < U.door2.t0 ? U.door : U.door2, tt = clamp(t, u.t0, u.t1 - 1e-3), s = srcAbs(u, tt), on = s >= 426.6 && s < 428.2;
    var hold = t >= T.holdA && t < U.door2.t0;
    var k = eo(seg(t, T.doorCut, T.doorCut + .25)), pk = eio(seg(t, T.pushB0, T.doorEnd));
    var sw = 1920 * Math.pow(330 / 1920, pk), f = (1920 - sw) / (1920 - 330), cx = lerp(960, 1754, f), cy = lerp(540, 987, f);
    g.save();
    var sc = lerp(.82, 1, k); g.translate(CX, CARD.y + CARD.h / 2); g.scale(sc, sc); g.translate(-CX, -(CARD.y + CARD.h / 2));
    frameBox(g, CARD, t, {});
    var map = crop(g, u, tt, CARD, cx, cy, sw, { br: lerp(1.12, 1.2, pk) });
    var ra = map(1755, 945), rb = map(1900, 1070);
    if (pk < .4) ringR(g, ra[0], ra[1], Math.min(rb[0], CARD.x + CARD.w - 4), Math.min(rb[1], CARD.y + CARD.h - 4), seg(t, T.doorCut + .3, T.doorCut + .55) * (1 - seg(pk, .2, .4)), on ? PINK : 'rgba(251,240,226,.6)', 7);
    if (pk > .3) {
      var p = map(HUD.hurry[0] - 14, HUD.hurry[1] - 12), q = map(HUD.hc[0] + HUD.hc[2] + 12, HUD.hurry[3] + 12);
      ringR(g, p[0], p[1], Math.min(q[0], CARD.x + CARD.w - 6), q[1], seg(pk, .3, .6), PINK, 9);
      var a = map(HUD.lucia[0] - 18, HUD.lc[1] - HUD.lc[2] - 10), b = map(HUD.lc[0] + HUD.lc[2] + 14, HUD.lc[1] + HUD.lc[2] + 10);
      ringR(g, a[0], a[1], Math.min(b[0], CARD.x + CARD.w - 6), Math.min(b[1], CARD.y + CARD.h - 6), seg(pk, .6, .9), TEAL, 9);
    }
    CLIP.credit(g, u, CARD.x + 22, CARD.y + 50, '700 30px "Geist Mono", monospace');
    bulbs(g, CARD.x - 2, CARD.y - 2, CARD.w + 4, CARD.h + 4, t, {});
    g.restore();
    /* inset: the director's crop (HUD, 300 x 150 source px), zoomed 2x, while the camera is still wide */
    var ik = seg(t, T.doorCut + .35, T.doorCut + .6) * (1 - seg(t, T.pushB0 - .1, T.pushB0 + .15));
    if (ik > 0) {
      var nr = NOREC; NOREC = nr || ik < .999;
      g.save(); g.globalAlpha *= ik;
      var a2 = map(1830, 1072);
      g.strokeStyle = PINK; g.lineWidth = 6; g.beginPath(); g.moveTo(Math.min(a2[0], 900), Math.min(a2[1], CARD.y + CARD.h)); g.lineTo(INS.x + INS.w * .75, INS.y); g.stroke();
      frameBox(g, INS, t, {});
      var m2 = crop(g, u, tt, INS, 1770, 1005, 300, { br: 1.2 });
      if (on) { var p2 = m2(HUD.hurry[0] - 14, HUD.hurry[1] - 12), q2 = m2(HUD.hc[0] + HUD.hc[2] + 12, HUD.hurry[3] + 12); ringR(g, p2[0], p2[1], q2[0], q2[1], seg(s, 426.6, 426.85), PINK, 8); }
      /* the pop, held 0.4 s: a pink outline draws round both prompts (HURRY above LUCIA) */
      var ok = seg(t, T.holdA, T.holdA + .3) * (1 - seg(t, U.door2.t0 + .4, U.door2.t0 + .7));
      if (ok > 0) { var o1 = m2(HUD.hurry[0] - 22, HUD.hurry[1] - 18), o2 = m2(HUD.lc[0] + HUD.lc[2] + 14, HUD.lc[1] + HUD.lc[2] + 12); var ow = (Math.min(o2[0], INS.x + INS.w - 8) - o1[0]), oh = o2[1] - o1[1]; g.save(); g.strokeStyle = PINK; g.lineWidth = 8; g.setLineDash([ow * 2 + oh * 2, 4000]); g.lineDashOffset = (ow * 2 + oh * 2) * (1 - eo(ok)); rr(g, o1[0], o1[1], ow, oh, 12); g.stroke(); g.restore(); }
      if (hold) tag(g, 'FROZEN', INS.x + 18, INS.y + INS.h - 36, { px: 30, col: GOLD });
      tag(g, 'ZOOM 2×', INS.x + 18, INS.y + 40, { px: 30 });
      if (on) sticker(g, 'HURRY', 210, 1080, 60, Math.min(ik, seg(s, 426.6, 426.8)), null, null, { bg: PINK, fg: INK, rot: -.03 });
      g.restore(); NOREC = nr;
    }
  }

  /* l2: the HUD crop big and frozen; right under HURRY, LUCIA on L2; our L2 trigger below */
  function trigger(g, x, y, s, press) {
    g.save(); g.translate(x, y); g.rotate(-.06 + .12 * press); g.scale(s, s);
    g.fillStyle = 'rgba(0,0,0,.4)'; rr(g, -150, -70, 310, 170, 60); g.fill();
    var gr = g.createLinearGradient(0, -90, 0, 90); gr.addColorStop(0, '#f4f1ec'); gr.addColorStop(1, '#bdb8b0');
    g.fillStyle = gr; g.beginPath(); g.moveTo(-160, 60); g.quadraticCurveTo(-170, -60, -60, -86); g.lineTo(90, -86); g.quadraticCurveTo(170, -70, 160, 60); g.closePath(); g.fill();
    g.lineWidth = 5; g.strokeStyle = '#2a2a2a'; g.stroke();
    T2(g, 'L2', 0, -10, 110, { col: '#1b1b1b', st: 'normal', ls: 0 });
    g.restore();
  }
  function l2Beat(g, t) {
    if (t < T.doorEnd || t >= T.unkCut) return;
    /* the board takes the place of the pushed-in HUD frame: our redraw of the same corner, HURRY above LUCIA */
    var k = eo(seg(t, T.doorEnd, T.doorEnd + .18)), dr = .02 * seg(t, T.doorEnd, T.unkCut), nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.translate(CX, BIG.y + BIG.h / 2); g.scale(1 + dr, 1 + dr); g.translate(-CX, -(BIG.y + BIG.h / 2));
    frameBox(g, BIG, t, {});
    g.save(); g.globalAlpha *= k;
    var hy = 600, ly = 815, hx = 600, lx = 610;
    var hp = hudPrompt(g, 'HURRY', hx, hy, 118, 'circle', {});
    ringR(g, hp.x0 - 22, hy - 78, hp.x1 + 20, hy + 78, seg(t, T.doorEnd + .05, T.doorEnd + .25), PINK, 9);
    var lp = hudPrompt(g, 'LUCIA', lx, ly, 118, 'l2', {});
    ringR(g, lp.x0 - 22, ly - 78, lp.x1 + 20, ly + 78, seg(t, T.luciaW - .1, T.luciaW + .15), TEAL, 9);
    /* the arrow: from HURRY straight down to LUCIA, on "under" */
    var ak = eio(seg(t, T.underW - .1, T.underW + .25)), x0 = 215, y0 = hy - 20, y1 = ly + 10, ye = lerp(y0, y1, ak);
    if (ak > 0) { g.strokeStyle = GOLD; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0, ye); g.stroke(); g.fillStyle = GOLD; g.beginPath(); g.moveTo(x0 - 26, ye - 10); g.lineTo(x0 + 26, ye - 10); g.lineTo(x0, ye + 22); g.closePath(); g.fill(); }
    tag(g, 'RE-DRAWN', BIG.x + BIG.w - 20, BIG.y + BIG.h - 40, { align: 'right' });
    g.restore();
    bulbs(g, BIG.x - 2, BIG.y - 2, BIG.w + 4, BIG.h + 4, t, {});
    g.restore(); NOREC = nr;
    /* round 3: say plainly that the second prompt is not explained either */
    sticker(g, 'NOT SAID', CX, 1010, 52, seg(t, T.doorEnd + .45, T.doorEnd + .65), null, null, { bg: CREAM, fg: INK, rot: -.02 });
    /* our L2 trigger slams on "L2" */
    var tk = seg(t, T.l2W - .15, T.l2W + .05);
    if (tk > 0) { var nr2 = NOREC; NOREC = nr2 || tk < .999; g.save(); g.globalAlpha *= clamp(tk * 3, 0, 1); var pr = Math.max(0, 1 - Math.abs(t - T.l2W - .1) / .15); trigger(g, CX, 1200 - 120 * (1 - eo(tk)), .9 * kn(t, T.l2W, .08), pr); g.restore(); NOREC = nr2; }
  }

  /* unknown: both prompts, re-drawn big, and one NOT EXPLAINED stamp across both */
  function unkBeat(g, t) {
    if (t < T.unkCut - .02 || t >= T.endCut) return;
    var k = eo(seg(t, T.unkCut, T.unkCut + .3)), nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1);
    var shake = T.stampS && t > T.stampS ? 6 * Math.exp(-(t - T.stampS) * 14) * Math.sin((t - T.stampS) * 80) : 0;
    [[760, 'HURRY', 'circle', -1], [1070, 'LUCIA', 'l2', 1]].forEach(function (r, i) {
      var y = r[0] + shake, x = CX + r[3] * 240 * (1 - eo(seg(t, T.unkCut + i * .12, T.unkCut + .35 + i * .12)));
      rr(g, 140, y - 120, 740, 240, 26); g.fillStyle = 'rgba(18,10,18,.9)'; g.fill(); g.lineWidth = 5; g.strokeStyle = i ? TEAL : PINK; g.stroke();
      /* the drawn HURRY button takes a press in the voice gap: scale 0.94, the dot sinks pink, a ring pulses out */
      var pr = i === 0 ? Math.max(0, 1 - Math.abs(t - T.uPress - .04) / .1) : 0, rp = i === 0 && t >= T.uPress ? (t - T.uPress) / .6 : 0;
      g.save(); g.translate(x, y); g.scale(1 - .06 * pr, 1 - .06 * pr); hudPrompt(g, r[1], 0, 0, 130, r[2], { press: pr, ripple: rp }); g.restore();
      var qk = seg(t, T.whatW - .1 + i * .15, T.whatW + .1 + i * .15);
      if (qk > 0) { g.save(); g.globalAlpha *= qk; disc(g, 820, y - 90, 42 * eo(qk), GOLD); T2(g, '?', 820, y - 90, 60, { col: INK }); g.restore(); }
    });
    tag(g, 'RE-DRAWN', 880, 1240, { align: 'right' });
    /* the empty result slot: after the press, only a "?" prints in it */
    rr(g, 300, 1290, 420, 120, 18); g.setLineDash([16, 12]); g.lineWidth = 5; g.strokeStyle = 'rgba(251,240,226,.7)'; g.stroke(); g.setLineDash([]);
    M2(g, 'DOES', 160, 1350, 34, { col: CREAM, ls: 3 });
    var qk2 = seg(t, T.uPress + .08, T.uPress + .22);
    if (qk2 > 0) { g.save(); g.translate(CX, 1350); var qs = lerp(1.6, 1, eo(qk2)) * kn(t, T.uPress + .22, .1); g.scale(qs, qs); g.globalAlpha *= clamp(qk2 * 3, 0, 1); T2(g, '?', 0, 0, 110, { col: GOLD }); g.restore(); }
    var rk = seg(t, T.unkCut + .1, T.unkCut + .3);
    void rk;
    g.restore(); NOREC = nr;
    stamp(g, 'NOT EXPLAINED', CX - 10, 915, 104, t, T.stampS, CORAL, CREAM, -.035);
  }

  /* end: WOULD YOU PRESS IT? over our prompt in the frame-0 place; YES and WAIT the same size and colour */
  function endBeat(g, t) {
    var k = eo(seg(t, T.endCut, T.endCut + .25)); if (k <= 0 || t >= T.seamIn + .3) return;
    var out = 1 - seg(t, T.seamIn, T.seamIn + .25), nr = NOREC; NOREC = nr || k < .999 || out < .999;
    g.save(); g.globalAlpha *= out * clamp(k * 2, 0, 1);
    rr(g, 90, 700, 840, 380, 14); g.fillStyle = 'rgba(18,10,18,.9)'; g.fill(); g.lineWidth = 5; g.strokeStyle = PINK; g.stroke();
    bulbs(g, 88, 698, 844, 384, t, {});
    var b1 = 1 + .04 * Math.sin(TAU * (t - T.endCut) / 1.1), b2 = 1 + .04 * Math.sin(TAU * (t - T.endCut) / 1.1 + Math.PI);
    var yk = seg(t, T.yesS - .05, T.yesS + .12), wk = seg(t, T.waitS - .05, T.waitS + .12);
    if (yk > 0) { g.save(); g.globalAlpha *= clamp(yk * 3, 0, 1); g.translate(300, 890); var s1 = lerp(1.4, 1, eo(yk)) * b1; g.scale(s1, s1); chip(g, 'YES', 0, 0, 120, CREAM, INK, { rot: -.03 }); g.restore(); }
    if (wk > 0) { g.save(); g.globalAlpha *= clamp(wk * 3, 0, 1); g.translate(720, 890); var s2 = lerp(1.4, 1, eo(wk)) * b2; g.scale(s2, s2); chip(g, 'WAIT', 0, 0, 120, CREAM, INK, { rot: .03 }); g.restore(); }
    g.restore(); NOREC = nr;
  }

  function props(g, t) {
    var seamK = eio(seg(t, T.seamIn, T.seamIn + .25));
    cutChip(g, t); hookBeat(g, t); payBeat(g, t); shownBeat(g, t); readyBeat(g, t); pairBeat(g, t); pickBeat(g, t); waitBeat(g, t); doorBeat(g, t); l2Beat(g, t); unkBeat(g, t);
    if (t >= T.endCut) {
      endBeat(g, t);
      if (t >= T.seamIn) realPanel(g, t, U.seam, HOOKP, seamK, { ringK: seamK, credit: true, t0: DUR });
      heroPrompt(g, t, eo(seg(t, T.endCut, T.endCut + .3)) * (1 - seamK), 470);
      hookQ(g, t, seamK);
    }
    /* the top line: GTA 6 through the hook and payoff; the end question; GTA 6 again at the seam */
    if (POSTERMODE) { hookTop(g, t, 1, false); return; }
    if (t < T.shownCut) hookTop(g, t, 1, false);
    if (t < T.shownCut + .3) hookQ(g, t, 1 - seg(t, T.shownCut + .15, T.shownCut + .3));
    else if (t >= T.endCut) { hookTop(g, t, eo(seg(t, T.endCut, T.endCut + .3)) * (1 - seamK), true); hookTop(g, t, seamK, false); }
  }

  /* CAPTIONS: plum tape near the top of the safe box, phrase by phrase (hook and end have their own boards) */
  var BREAK = { shown: ['look,'], door: ['door,'] }, SPLIT = {};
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
      g.fillStyle = PINK; g.fillRect(x0, yb - 5, x1 - x0, 5);
      ln.forEach(function (i) {
        var w = words[i], nw = words[i + 1], cur = stressed(w) && t >= w.t0 - .03 && t < Math.min(w.t1 + .05, nw ? nw.t0 - .03 : 1e9) + .25;
        if (cur) { g.save(); g.fillStyle = PINK; g.fillRect(x - 6, y - cpx * .78, ws[i] + 12, cpx * .98); g.restore(); }
        g.fillStyle = cur ? INK : CREAM; g.fillText(up[i], x, y); x += ws[i] + gap;
      });
    });
    g.restore(); unst(g); ls(g, 0);
  }

  /* =====================================================================================================
     FRAME
     ===================================================================================================== */
  var POSTERMODE = false, STAGEC = '#0d070e';
  function stage(g) { g.fillStyle = STAGEC; g.fillRect(0, 0, W, H); }
  function railClip(g) { g.beginPath(); if (LIVE2.clip) g.rect(-40, 0, W + 80, BY1 + 20); else g.rect(-500, -500, 2080, BY1 + 520); g.clip(); }
  function plateLayer(g, t) {
    var u = CLIP.activePlate(t);
    if (!u) return;
    var k = seg(t, u.t0, u.t0 + .2) * (1 - seg(t, u.t1 - .2, u.t1));
    if (u.t0 <= 0) k = 1 - seg(t, u.t1 - .2, u.t1);
    if (u.t1 >= DUR) k = seg(t, u.t0, u.t0 + .2);
    var dx = t >= T.unkCut - .1 && t < T.endCut ? -60 * eio(seg(t, T.unkCut, T.endCut)) : 0;
    g.save(); g.globalAlpha = k; g.translate(dx, 0); CLIP.plate(g, t, -30, 0, W + 90, H, { dim: .55, blur: 3 }); g.restore();
  }
  function push(t) { if (t >= T.seamIn) return 1; return 1 + .012 * Math.sin(TAU * t / 3.1) * seg(t, 0, .5); }
  function punch(t) { for (var i = 0; i < PUNCH.length; i++) if (t >= PUNCH[i] && t < PUNCH[i] + .3) return 1 + .05 * (1 - eo(seg(t, PUNCH[i], PUNCH[i] + .3))); return 1; }
  function frame(g, t) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    stage(g);
    if (LIVE2.bg) { g.drawImage(BG, 0, 0); plateLayer(g, t); }
    var dw = seg(t, 0, .6) * (1 - seg(t, DUR - .6, DUR - .05));
    var ddx = 3 * osc(t, 13, .3) * dw, ddy = 3 * osc(t, 11, 2.1) * dw, ps = push(t) * punch(t);
    g.save(); railClip(g); g.translate(510 + ddx, 900 + ddy); g.scale(ps, ps); g.translate(-510, -900);
    props(g, t); g.restore();
    if (!POSTERMODE && LIVE.text) { captions(g, t); }
    if (LIVE2.bg) curtainWipe(g, t);
    if (LIVE.grain && NOISE && LIVE2.bg) { g.globalAlpha = .05; g.globalCompositeOperation = 'overlay'; var o = Math.floor(t * 24) * 37 % 256; g.fillStyle = g.createPattern(NOISE, 'repeat'); g.translate(-o, -o); g.fillRect(o, o, W, H); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  }
  function TEXTS(t) {
    var o = [];
    function Tx(id, text, a, b) { if (t >= a && t < b) o.push({ id: id, text: text, x0: 0, y0: 0, x1: 0, y1: 0 }); }
    Tx('gta', 'GTA 6', 0, T.shownCut); Tx('gta', 'GTA 6', T.seamIn + .2, DUR + 1);
    Tx('hq', 'HURRY BUTTON?', 0, T.shownCut + .2); Tx('hurry', 'HURRY RE-DRAWN', T.endCut + .02, T.seamIn); Tx('hq', 'HURRY BUTTON?', T.seamIn + .2, DUR + 1);
    Tx('el', 'EXTENDED LOOK', T.shownCut + .02, T.readyCut);
    Tx('time', '7:06', T.shownCut + .05, T.readyCut);
    Tx('cut', 'IN THIS CUT', T.readyCut + .3, T.waitCut - .12);
    Tx('tank', '6:27 TANK TOP', T.pairIn + .2, T.pickCut); Tx('black', 'BLACK SHIRT ON TOP', T.pairIn + .2, T.pickCut);
    Tx('lucia', 'LUCIA L2', T.doorEnd + .18, T.unkCut); Tx('ns', 'NOT SAID', T.doorEnd + .65, T.unkCut);
    Tx('ne', 'NOT EXPLAINED', T.stampS + .1, T.endCut);
    Tx('q', 'PRESS IT?', T.endCut + .2, T.seamIn + .15); Tx('yw', 'YES WAIT', T.waitS, T.seamIn + .15);
    return o;
  }

  /* ---------- times, clips and sound events, all from the voice ---------- */
  function initTimes() {
    T.hurry0 = at('hook', 'hurry'); T.payCut = 1.5;
    T.shownCut = 2.15; T.timeW = at('shown', '7');
    T.growA = 3.4; T.growB = 3.65; T.pushA = 3.7; T.foldB = start('ready') - .05;
    T.readyCut = start('ready') - .05; T.hangOut = T.readyCut + 1.1;
    T.pairCut = T.readyCut + 1.5; T.pairIn = T.pairCut + .1; T.blackW = at('changed', 'black');
    T.pickCut = T.readyCut + 4.35; T.stillW = at('picking', 'still');
    T.waitCut = T.readyCut + 5.05; T.doorW = at('door', 'door');
    T.doorCut = T.readyCut + 6.55; T.hurryW = at('door', 'hurry'); T.doorEnd = start('l2'); T.pushB0 = T.doorEnd - .53;
    T.holdA = T.doorCut + .62; T.holdB = T.holdA + .4;
    T.underW = at('l2', 'under'); T.luciaW = at('l2', 'lucia'); T.l2W = at('l2b', 'l2');
    T.unkCut = start('unknown') - .35; T.whatW = at('unknown', 'what');
    T.endCut = start('end') - .25;
    T.seamIn = DUR - .3;
    CLIP.reset();
    /* door clip: 424.8-429.9 s; HURRY is on screen 426.6-428.2 s (local 1.8-3.4) */
    U.hook = CLIP.use('door', 0, T.payCut, { from: 1.95, speed: .8, zoom: [1, 1], note: 'hook: An Extended Look 7:06.75-7:07.95 at 0.8x, the HUD cropped and zoomed about 5x on the HURRY prompt (LUCIA row kept out of frame 0), pink ring, credit in at 0.35 s (frame 0 stays at 5 words); next to our RE-DRAWN prompt' });
    U.pay = CLIP.use('door', T.payCut, T.shownCut, { from: 2.1, freeze: 0, zoom: [1.1, 1.35], focus: [.8, .75], note: 'payoff by 2.0 s: An Extended Look 7:06.9 held, Jason at the door, the HURRY prompt ringed, with a 6x zoom of the prompt docked under it' });
    U.shown = CLIP.use('door', T.growA, T.foldB, { from: 2.1, freeze: 0, zoom: [1, 1], note: 'attribution card: 7:06 on the card from its first frame; the same 7:06.9 frame grows out of the parked thumb at 26.5 % and pushes 1.1x onto the HUD (HURRY ringed) at 3.5 s' });
    U.hang = CLIP.use('hangers', T.readyCut, T.hangOut, { from: 1.0, speed: 1, zoom: [1.0, 1.04], focus: [.36, .45], note: 'ready: An Extended Look 6:46.0-6:47.1: Lucia holds up a mint dress and a black sequin dress, Jason in the black shirt at frame right; tagged 6:46 · IN THIS CUT under "Lucia is getting ready"' });
    U.tank = CLIP.use('tank', T.pairIn, T.pickCut, { from: 1.0, freeze: 0, zoom: [1.0, 1.06], focus: [.25, .42], note: 'pair, left: An Extended Look 6:27.5 held, Jason in a white tank top, tagged 6:27, TANK TOP, IN THIS CUT, beside the 6:52 frame' });
    U.shirt = CLIP.use('shirt', T.pairIn, T.pickCut, { from: .6, freeze: 0, zoom: [1.0, 1.06], focus: [.6, .42], note: 'pair, right: An Extended Look 6:52.6 held, Jason in an open black shirt over a white undershirt by the lit mirror, a pink ring on "black", tagged 6:52, BLACK SHIRT ON TOP' });
    U.dress = CLIP.use('dress', T.pickCut, T.waitCut, { from: 0, speed: 1, zoom: [1.0, 1.04], focus: [.5, .5], note: 'picking: An Extended Look 6:58.3-6:59.05: Lucia holds up a red dress, Jason in the black shirt in the foreground; tagged 6:58 under "She\'s still picking"' });
    U.door = CLIP.use('door', T.doorCut, T.holdB, { from: 1.3, speed: 1, freeze: .62, zoom: [1, 1], note: 'door: An Extended Look 7:06.1-7:06.72 at real speed, Jason at the door; HURRY pops at 7:06.6 in the 2x zoom with a click and the 7:06.72 frame holds 0.4 s (FROZEN) while a pink outline draws round HURRY above LUCIA (L2)' });
    U.door2 = CLIP.use('door', T.holdB, T.doorEnd, { from: 1.92, speed: 1, freeze: 1.23, zoom: [1, 1], note: 'door, cont.: 7:06.72-7:07.95 at real speed, then the camera pushes into the HUD corner on the held 7:07.95 frame: HURRY ringed above LUCIA (L2)' });
    U.seam = CLIP.use('door', T.seamIn, DUR + .02, { from: 1.95, freeze: 0, zoom: [1, 1], note: 'loop seam: the frame-0 HUD crop returns' });
    function plate(name, t0, t1, o) { o = o || {}; return CLIP.use(name, t0, t1, { plate: true, from: o.from || 0, speed: o.speed || 1, zoom: o.zoom || [1.1, 1.0], focus: o.focus || [.5, .5], note: 'background plate' }); }
    plate('hall', 0, T.payCut, { from: 0, focus: [.4, .5] });
    plate('bed', T.unkCut - .1, T.endCut, { from: .3, focus: [.5, .5] });
    plate('hall', T.endCut, DUR + .02, { from: 1.5, speed: .9, focus: [.5, .5] });
    /* two curtain wipes only (the pair reveal and into the end card); the other turns are pushes and cuts */
    WIPES = [{ t: T.pairCut }, { t: T.endCut }];
    WIPES.forEach(function (c, i) { if (G('wf' + i, c.t - .22, 'swish', .3, 1) === c.t - .22 && !EV.some(function (e) { return e.id === 'wf' + i; })) U_('wf' + i, c.t - .22, 'swish', .7); });
    PUNCH = [T.payCut, T.shownCut, T.readyCut, T.pickCut, T.waitCut, T.unkCut];
    G('pc0', T.payCut, 'thud', .2, .8); U_('pc0u', T.payCut, 'tick', .5);
    G('slam706', T.shownCut + .05, 'slam', .25, .8, .03); U_('grow', T.growA - .05, 'swish', .35);
    if (G('pc1', T.readyCut, 'thud', .2, .8) === T.readyCut && !EV.some(function (e) { return e.id === 'pc1'; })) U_('pc1', T.readyCut, 'thud', .6);
    G('pc2', T.pickCut, 'thud', .25, .8); G('pc3', T.waitCut, 'thud', .25, .8);
    U_('black', T.blackW - .05, 'tick', .5);
    U_('still', T.stillW, 'tick', .5);
    U_('dcut', T.doorCut, 'thud', .5);
    U_('hon', T.holdA, 'press', .7);
    G('push', T.pushB0 + .05, 'swish', .2, .8, .03);
    G('lucia', T.luciaW - .1, 'tick', .2, 1, .03); U_('l2', T.l2W, 'slam', .5);
    T.stampS = U_('stamp', start('unknown') + .02, 'stamp', .55);
    T.uPress = G('upress', lastw('unknown') - .1, 'press', .4, 1, .03);
    T.yesS = G('yes', T.endCut + .2, 'tick', .3, 1, .03); T.waitS = G('wait', T.yesS + .15, 'tick', .3, 1, .03);
    G('vote', lastw('end') + .1, 'press', .3, .8, .03);
    G('seam', T.seamIn - .05, 'press', .25, .8, .03);
    CUTS = [T.shownCut].concat(WIPES.map(function (w) { return w.t; }));
    STRESS = [at('changed', 'black'), at('picking', 'still'), at('door', 'hurry'), at('l2', 'lucia'), at('l2b', 'l2'), at('unknown', 'hasn')];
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
    /* a curtain swish: a fabric hiss sweeping up, a soft rail rattle at the end */
    function swish(t, g) { nband(t, t + .28, 900, 3500, .02 * g, .12 * g, 1.1); nband(t, t + .28, 300, 700, .05 * g, .01 * g, .8); for (var k = 0; k < 4; k++) tick(t + .22 + k * .018, .5 * g, 4000); }
    /* a controller button press: a plastic click and a little thock */
    function press(t, g) { tick(t, 1.2 * g, 2200); tick(t + .045, .8 * g, 2600); var o = osc2('sine', 420, t, t + .09, [[t, 0], [t + .003, .25 * g], [t + .08, 0]]); o.frequency.exponentialRampToValueAtTime(180, t + .08); }
    function tickrun(t, g) { for (var k = 0; k < 4; k++) tick(t + k * .016, g * (1 - k * .12), 2600 + k * 300); }
    function stampS(t, g) { thud(t, g * 1.1); nband(t, t + .05, 2500, 1500, .3 * g, .02 * g, 1.1); tick(t, g, 2000); }
    function slam(t, g) { thud(t, g); tick(t, g, 1800); nband(t, t + .04, 3000, 2000, .2 * g, .02 * g, 1); }
    var LEVEL = { swish: 3, thud: 3, tick: 2, stamp: 3, press: 2.5, tickrun: 2, slam: 3 };
    /* trims (dB), measured on the final mix against the neighbouring words (50 ms RMS peak): round 2 re-measured after the re-time
       (grow, black, push, hon sat 17-24 dB under; the 7:06 stamp 3.7 dB under). Target: every hit 6-14 dB under the words */
    var TRIM = window.SFX_TRIM || { press0: 7, pc0u: 23, run: 19, grow: 20, time: 3, black: 24, still: 22, wf0: 12, wf1: 10, dcut: 6, hon: 14, slam706: 6, push: 13, lucia: 18, upress: 2, yes: 16, wait: 16, pc1: 4, pc3: 2, vote: 2, seam: 2 };
    var TYPE_DB = { swish: -8, thud: -12, tick: -10, stamp: -6, press: -8, tickrun: -8, slam: -8 };
    EV.forEach(function (e) {
      var g = (e.g == null ? 1 : e.g) * (LEVEL[e.type] || 1) * Math.pow(10, ((TRIM[e.id] || 0) + (TYPE_DB[e.type] || 0)) / 20);
      ({ swish: swish, thud: thud, tick: tick, stamp: stampS, press: press, tickrun: tickrun, slam: slam })[e.type](e.t, g);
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
    return Promise.all([CLIP.load('clips.json')].concat(fonts.map(function (f) { return document.fonts.load(f, 'Aa0?“…→+&\'×'); }))).then(function () { return document.fonts.ready; }).then(function () {
      BG = buildBG(); EV.length = 0; initTimes();
      window.FILM.POSTER = 1.0 + 1 / 120;
      window.FILM.SHOTS = [
        { id: 'hook', name: 'GTA 6 has a hurry button', t0: 0, t1: start('shown') },
        { id: 'shown', name: 'Rockstar, 7:06', t0: start('shown'), t1: start('ready') },
        { id: 'ready', name: 'Getting ready', t0: start('ready'), t1: start('changed') },
        { id: 'changed', name: 'Black shirt on', t0: start('changed'), t1: start('picking') },
        { id: 'picking', name: 'Still picking', t0: start('picking'), t1: start('door') },
        { id: 'door', name: 'Hurry', t0: start('door'), t1: start('l2') },
        { id: 'l2', name: 'Right under it: Lucia', t0: start('l2'), t1: start('l2b') },
        { id: 'l2b', name: 'On L2', t0: start('l2b'), t1: start('unknown') },
        { id: 'unknown', name: 'Not explained', t0: start('unknown'), t1: start('end') },
        { id: 'end', name: 'Would you press it?', t0: start('end'), t1: DUR }];
      window.READY = true;
    });
  }
  window.FILM = { bare: function () { ctx.setTransform(1, 0, 0, 1, 0, 0); stage(ctx); }, W: W, H: H, DUR: DUR, POSTER: 0, SLUG: 'gta-hurry', SHOTS: [], init: init, render: render, frame: frame, LIVE: LIVE, LIVE2: LIVE2, T: T, GT: GT };
  window.BOUNDS_RUN = function (step) {
    BOUNDS = []; var o = {};
    for (var t = 0; t <= DUR + 1e-6; t += step || 1 / 15) { CURT = t; POSTERMODE = false; frame(ctx, t); }
    BOUNDS.forEach(function (b) { var r = o[b.text] || (o[b.text] = { text: b.text, from: b.t, to: b.t, x0: b.x0, x1: b.x1, y1: b.y1, n: 0 }); r.to = b.t; r.n++; r.x0 = Math.min(r.x0, b.x0); r.x1 = Math.max(r.x1, b.x1); r.y1 = Math.max(r.y1, b.y1); });
    BOUNDS = null; return Object.keys(o).map(function (k) { return o[k]; });
  };
  window.DUR = DUR; window.EV = EV; window.TEXTS = TEXTS; window.SCORE = SCORE; window.READY = false;
  window.render = function (t, s, sh, fps) { render(t, s, sh, fps); };
})();
