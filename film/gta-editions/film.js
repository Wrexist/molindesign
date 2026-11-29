/* "Five GTA 6 shops cost $20": GTA 6, Delta #11 revival (2026-11-28, post-launch). A vertical film written in code,
   narrated first and cut to the voice: every visual beat is keyed to a word time from vo/vo.js (window.VO) with
   at(id, word). Pure function of t. Contract: window.FILM, DUR, render(t), READY, EV, TEXTS(t), SCORE(ctx).
   Hero prop (kept from the held cut, the jury's "best Delta prop yet"): two hand-built cardboard price tags on a brass
   rail, STANDARD $79.99 and ULTIMATE $99.99, the Ultimate tag longer by a perforated stub. Under them, five shut
   roller shutters on one shop row. Native move: the stub takes a +$20 stamp, tears off, flies into a coin box under an
   ULTIMATE EDITION ONLY plate, and the five shutters roll up one by one. Each shop then gets its beat: a 3% push on its
   storefront, Rockstar's name card (which lands as the shop's sign) and a short muted Rockstar clip of what the line is
   about, labeled only with what the shot shows. The stub comes back out as the Xbox upgrade and clips onto Standard;
   the row drops away for WORTH IT? and the frame dissolves home into frame 0.
   Footage: official Rockstar video only (An Extended Look): background plates (rule 11, dimmed) and four foreground
   clips under 5 s each (rules 3 and 7). No logos or key art, no music. */
(function () {
  'use strict';
  var W = 1080, H = 1920, VO = window.VO, DUR = VO.dur, CX = 510;
  var BG = '#0b0820', CREAM = '#fbf0ea';
  var HOT = '#ff4fa3', TEAL = '#19d3c5', ORG = '#ff8a3d';
  var PURP2 = '#160b36', WALL = '#1c1042', PAPER = '#f2e5cd', INK = '#1d1233';
  var DISP = 'Archivo';
  /* the rail: everything we draw lives inside x 90-930, y 240-1450 */
  var RX0 = 90, RX1 = 930, RY0 = 240, RY1 = 1450;
  var RAILY = 560, TSC = .42, STR = 64, TAGW = 320, BODYH = 520, STUBH = 150, PX = [270, 750];
  /* the shop row: a fascia (Rockstar's line sits on it) over five tall roller shutters, the frame-0 hero */
  var FAS0 = 950, ROWT = 1100, ROWB = 1440, SW = 160, SX0 = 96, SSTEP = 168;
  var BOX = { x: 510, y: 905, w: 110, h: 56 };          /* the coin box between the tags: slit on its top face at y - h/2 */
  var PLATEY = 764;                                      /* the ULTIMATE EDITION ONLY plate, hung between the tags over the box */
  var CAMY = (1.6 * ROWB - 1450) / .6;                   /* camera push pivot: the row's bottom stays on the rail at 1.6x */

  /* ---------- math ---------- */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function eo(k) { return k >= 1 ? 1 : 1 - Math.pow(2, -10 * k); }
  function eio(k) { return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }
  function ein(k) { return k * k * k; }
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  /* critically damped settle: 0 -> 1, never overshoots */
  function cd(t, a, w) { if (t <= a) return 0; var u = (t - a) * (w || 14); return 1 - (1 + u) * Math.exp(-u); }
  function fin(t, a, d) { return seg(t, a, a + (d || .14)); }
  function out(t, a, d) { return 1 - seg(t, a - (d || .25), a); }
  /* a monotonic knock: rises fast, decays, never goes under 1 */
  function kn(t, a, amt) { if (t < a) return 1; var u = t - a; return 1 + (amt || .08) * (1 - Math.exp(-u * 40)) * Math.exp(-u * 7); }
  function strHash(s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h; }

  /* ---------- the voice is the timeline ---------- */
  var LINE = {}, ORDER = []; VO.lines.forEach(function (l) { LINE[l.id] = l; ORDER.push(l.id); });
  function norm(w) { return w.toLowerCase().replace(/[^a-z0-9%]/g, ''); }
  function find(id, word, nth) {
    var l = LINE[id], n = nth || 0; if (typeof word === 'number') return l.words[word];
    for (var i = 0; i < l.words.length; i++) if (norm(l.words[i].w) === norm(word) && n-- === 0) return l.words[i];
    throw new Error('no word "' + word + '" in line ' + id);
  }
  function at(id, word, nth) { return find(id, word, nth).t0; }
  function end(id) { return LINE[id].t1; }
  function start(id) { return LINE[id].t0; }

  /* ---------- the SFX gate: hits sit in pauses, clear of where the voice really sounds (vo/vad.js) ---------- */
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
  var BODY = { rattle: .2, tick: .03, stamp: .16, rip: .24, coin: .18, roll: .3, snap: .08, flip: .06, swish: .26, paper: .2, slam: .16 };
  function nearGap(t, type, m, body) {
    var bd = body || BODY[type] || .12, best = null;
    free(m || .1).forEach(function (f) {
      var lo = f[0], hi = f[1] - bd; if (hi < lo) return;
      var c = clamp(t, lo, hi); if (best === null || Math.abs(c - t) < Math.abs(best - t)) best = c;
    });
    return best;
  }
  var GT = {}, EV = [];
  function G(id, t, type, tol, gain, extra) {
    var n = nearGap(t, type, extra && extra.m, extra && extra.dur);
    if (n !== null && Math.abs(n - t) <= (tol == null ? .35 : tol)) { GT[id] = n; var e = { t: n, type: type, g: gain == null ? 1 : gain, id: id }; if (extra) for (var k in extra) e[k] = extra[k]; EV.push(e); }
    else GT[id] = t;
    return GT[id];
  }

  /* ---------- canvas + safe-area check ---------- */
  var cv, ctx, tmp, tctx, acc, actx, LIVE = { grain: true, text: true };
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  var BOUNDS = null, NOREC = false, MUTE = false, CURT = 0, SAFE = { x0: 90, x1: 930, y1: 1450 };
  function recBox(g, x0, y0, x1, y1, text) {
    if (!BOUNDS || NOREC || MUTE || (g !== ctx && g !== tctx) || g.globalAlpha < .05) return;
    var m = g.getTransform(), xs = [], ys = [];
    [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].forEach(function (p) { xs.push(m.a * p[0] + m.c * p[1] + m.e); ys.push(m.b * p[0] + m.d * p[1] + m.f); });
    var a = Math.min.apply(null, xs), b = Math.max.apply(null, xs), c = Math.max.apply(null, ys);
    if (a < SAFE.x0 - .5 || b > SAFE.x1 + .5 || c > SAFE.y1 + .5) BOUNDS.push({ t: CURT, text: text, x0: Math.round(a), x1: Math.round(b), y1: Math.round(c) });
  }
  function watch(g) {
    var orig = g.fillText;
    g.fillText = function (str, x, y) {
      if (BOUNDS) { var mm = this.measureText(str); recBox(this, x - mm.actualBoundingBoxLeft, y - mm.actualBoundingBoxAscent, x + mm.actualBoundingBoxRight, y + mm.actualBoundingBoxDescent, str); }
      return orig.apply(this, arguments);
    };
  }

  /* ---------- primitives (setting ctx.font resets fontStretch: font() re-applies it) ---------- */
  function font(g, px, wt, fam) { g.font = (wt || 800) + ' ' + px + 'px ' + (fam || DISP); if (g.__st) try { g.fontStretch = g.__st; } catch (e) {} }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); }
  function ls(g, px) { try { g.letterSpacing = px + 'px'; } catch (e) {} }
  function wide(g) { try { g.fontStretch = 'expanded'; } catch (e) {} }
  function cond(g) { g.__st = 'extra-condensed'; try { g.fontStretch = 'extra-condensed'; } catch (e) {} }
  function unst(g) { g.__st = null; try { g.fontStretch = 'normal'; } catch (e) {} }
  /* a text label, never under 36 px on screen */
  function txt(g, text, x, y, o) {
    o = o || {}; var a = o.a == null ? 1 : o.a; if (a <= 0) return;
    var px = Math.max(36, o.px || 40);
    g.save(); g.globalAlpha *= clamp(a, 0, 1); if (o.cond !== false) cond(g); font(g, px, o.wt || 900); ls(g, o.ls == null ? 1 : o.ls);
    g.textAlign = o.align || 'left'; g.textBaseline = 'middle'; g.fillStyle = o.col || CREAM;
    if (o.s && o.s !== 1) { g.translate(x, y); g.scale(o.s, o.s); g.translate(-x, -y); }
    g.fillText(text, x, y); g.restore(); unst(g);
  }
  function measure(g, text, px, o) { o = o || {}; g.save(); if (o.cond !== false) cond(g); font(g, px, 900); ls(g, o.ls == null ? 1 : o.ls); var w = g.measureText(text).width; g.restore(); unst(g); return w; }
  function shadowOn(g, d) { g.shadowColor = 'rgba(4,2,14,.55)'; g.shadowBlur = 16; g.shadowOffsetX = 9 * (d || 1); g.shadowOffsetY = 14 * (d || 1); }
  function shadowOff(g) { g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetX = 0; g.shadowOffsetY = 0; }
  function clipRail(g) { g.beginPath(); g.rect(RX0, RY0, RX1 - RX0, RY1 - RY0); g.clip(); }

  /* ---------- paper: seeded grain, fibres, edge wear, torn edges (built once, at 2x) ---------- */
  var TS = 2, TX = {};
  function jag(seed, w) { var r = mulberry(seed), p = []; for (var x = 0; x <= w; x += 9) p.push([x, 5 * Math.sin(x * .09 + 1.3) + (r() - .5) * 9]); p[p.length - 1][0] = w; return p; }
  var JAG = null;
  function tagPath(g, w, h, o) {
    var c = o.chamfer ? 46 : 0, i;
    g.beginPath();
    if (o.tornTop) { g.moveTo(0, JAG[0][1] + 6); for (i = 0; i < JAG.length; i++) g.lineTo(JAG[i][0], JAG[i][1] + 6); }
    else { g.moveTo(c, 0); g.lineTo(w - c, 0); g.lineTo(w, c); }
    if (o.tornBottom) { g.lineTo(w, h + JAG[JAG.length - 1][1] - 6); for (i = JAG.length - 1; i >= 0; i--) g.lineTo(JAG[i][0], h + JAG[i][1] - 6); }
    else { g.lineTo(w, h - 10); g.quadraticCurveTo(w, h, w - 10, h); g.lineTo(10, h); g.quadraticCurveTo(0, h, 0, h - 10); }
    if (!o.tornTop) { g.lineTo(0, c); g.closePath(); } else g.closePath();
  }
  function paperTex(w, h, seed, o) {
    var c = mk(Math.ceil(w * TS), Math.ceil(h * TS) + 24), g = c.getContext('2d'), r = mulberry(seed), i;
    g.scale(TS, TS);
    g.save(); tagPath(g, w, h, o); g.clip();
    g.fillStyle = o.tone || PAPER; g.fillRect(0, -10, w, h + 20);
    for (i = 0; i < w * h / 26; i++) { var d = r(); g.fillStyle = d < .6 ? 'rgba(120,86,46,' + (.03 + r() * .07).toFixed(3) + ')' : 'rgba(255,255,255,' + (.10 + r() * .2).toFixed(3) + ')'; g.fillRect(r() * w, r() * h, .6 + r() * 1.3, .6 + r() * 1.3); }
    g.lineWidth = .7;
    for (i = 0; i < w * h / 900; i++) { var x = r() * w, y = r() * h, a = r() * 6.28, L = 6 + r() * 14; g.strokeStyle = 'rgba(130,98,60,' + (.06 + r() * .08).toFixed(3) + ')'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + .6) * L * .5, y + Math.sin(a + .6) * L * .5, x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }
    var cy = h * (.55 + r() * .2);
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, cy); g.lineTo(w, cy - 18); g.stroke();
    g.strokeStyle = 'rgba(80,50,20,.07)'; g.beginPath(); g.moveTo(0, cy + 2); g.lineTo(w, cy - 16); g.stroke();
    tagPath(g, w, h, o); g.strokeStyle = 'rgba(140,96,48,.16)'; g.lineWidth = 12; g.stroke();
    tagPath(g, w, h, o); g.strokeStyle = 'rgba(140,96,48,.12)'; g.lineWidth = 4; g.stroke();
    g.restore();
    g.lineWidth = 2.4; g.strokeStyle = 'rgba(255,252,240,.95)';
    if (o.tornBottom) { g.beginPath(); for (i = 0; i < JAG.length; i++) g.lineTo(JAG[i][0], h + JAG[i][1] - 7.5); g.stroke(); }
    if (o.tornTop) { g.beginPath(); for (i = 0; i < JAG.length; i++) g.lineTo(JAG[i][0], JAG[i][1] + 7.5); g.stroke(); }
    g.setTransform(1, 0, 0, 1, 0, 0);
    c.w = w; c.h = h; return c;
  }
  /* ink: text drawn, then speckled out, so it reads printed by a worn stamp or a marker */
  function inkText(g, text, x, y, px, col, seed, o) {
    o = o || {};
    var m = mk(4, 4).getContext('2d'); if (o.cond !== false) cond(m); font(m, px, 900); ls(m, o.ls || 0);
    var tw = m.measureText(text).width, cw = Math.ceil(tw + px), ch = Math.ceil(px * 1.5), c = mk(cw * TS, ch * TS), q = c.getContext('2d');
    q.scale(TS, TS); if (o.cond !== false) cond(q); font(q, px, 900); ls(q, o.ls || 0); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = col;
    q.fillText(text, cw / 2, ch / 2 + px * .04); unst(q);
    var r = mulberry(seed || strHash(text)); q.globalCompositeOperation = 'destination-out';
    for (var i = 0; i < cw * ch / (o.dense || 55); i++) { q.globalAlpha = .25 + r() * .7; q.beginPath(); q.arc(r() * cw, r() * ch, .35 + r() * (o.big || 1.4), 0, 6.283); q.fill(); }
    q.globalAlpha = 1; q.globalCompositeOperation = 'source-over';
    g.drawImage(c, x - cw / 2, y - ch / 2, cw, ch);
    return tw;
  }
  function buildTag(name, band, price, seed, o) {
    var w = TAGW, h = BODYH, c = paperTex(w, h, seed, { chamfer: true, tornBottom: o.torn }), g = c.getContext('2d');
    g.save(); g.scale(TS, TS);
    g.save(); tagPath(g, w, h, { chamfer: true, tornBottom: o.torn }); g.clip();
    g.fillStyle = band; g.fillRect(-4, 78, w + 8, 82);
    g.globalAlpha = .18; g.fillStyle = '#fff'; var r = mulberry(seed + 5); for (var i = 0; i < 600; i++) g.fillRect(r() * w, 78 + r() * 82, 1 + r() * 2, 1); g.globalAlpha = 1;
    g.restore();
    if (name) inkText(g, name, w / 2, 121, 62, INK, seed + 1, { ls: 3, dense: 70 });
    var m = mk(4, 4).getContext('2d'); cond(m); font(m, 150, 900); var dw = m.measureText(price[0]).width; font(m, 74, 900); var cw = m.measureText(price[1]).width;
    var tot = dw + cw + 4, k = Math.min(1, 280 / tot), x0 = w / 2 - tot * k / 2;
    g.save(); g.translate(x0, 0); g.scale(k, k); g.rotate(-.02);
    inkText(g, price[0], dw / 2, 248, 150, INK, seed + 2, { dense: 60, big: 1.8 });
    inkText(g, price[1], dw + 4 + cw / 2, 212, 74, INK, seed + 3, { dense: 60 });
    g.restore();
    var rb = mulberry(seed + 9), bx = w / 2 - 104; g.fillStyle = INK;
    while (bx < w / 2 + 100) { var bw = 1.5 + rb() * 4.5; g.globalAlpha = .82 + rb() * .18; g.fillRect(bx, 412, bw, 52); bx += bw + 1.6 + rb() * 4; }
    g.globalAlpha = 1;
    g.restore();
    g.save(); g.scale(TS, TS);
    g.fillStyle = band; g.beginPath(); g.arc(w / 2, 44, 25, 0, 6.283); g.fill();
    g.strokeStyle = 'rgba(29,18,51,.35)'; g.lineWidth = 1.5; g.stroke();
    g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(w / 2, 44, 13, 0, 6.283); g.fill();
    g.restore();
    return c;
  }
  function buildStub(seed, torn) {
    var w = TAGW, h = STUBH, c = paperTex(w, h, seed, { tornTop: torn, tone: '#efe0c4' }), g = c.getContext('2d');
    g.save(); g.scale(TS, TS);
    g.setLineDash([10, 8]); g.strokeStyle = 'rgba(29,18,51,.22)'; g.lineWidth = 2; rr(g, 16, 24, w - 32, h - 40, 10); g.stroke(); g.setLineDash([]);
    g.restore(); return c;
  }
  var INK20 = null;
  function buildInk() {
    var m = mk(4, 4).getContext('2d'); cond(m); font(m, 150, 900); var w = Math.ceil(m.measureText('+$20').width + 60), h = 190, cc = mk(w * TS, h * TS), q = cc.getContext('2d');
    q.scale(TS, TS); inkText(q, '+$20', w / 2, h / 2, 150, ORG, 2020, { dense: 34, big: 2.2 }); cc.w = w; cc.h = h; INK20 = cc;
  }
  function buildTextures() {
    JAG = jag(77, TAGW);
    TX.std = buildTag('STANDARD', TEAL, ['$79', '.99'], 11, {});
    TX.ult = buildTag('ULTIMATE', HOT, ['$99', '.99'], 23, {});
    TX.ultT = buildTag('ULTIMATE', HOT, ['$99', '.99'], 23, { torn: true });
    TX.std0 = buildTag('', TEAL, ['$79', '.99'], 11, {}); TX.ult0 = buildTag('', HOT, ['$99', '.99'], 23, {});
    TX.stub = buildStub(31, false); TX.stubT = buildStub(31, true);
    /* the wall, full bleed: plaster tooth and faint wallpaper stripes */
    var c = mk(W, H), g = c.getContext('2d'), r = mulberry(5), i;
    g.fillStyle = WALL; g.fillRect(0, 0, W, H);
    for (i = 0; i < 18; i++) { g.fillStyle = 'rgba(25,211,197,.035)'; g.fillRect(i * 62 + 12, 0, 22, H); }
    for (i = 0; i < W * H / 40; i++) { g.fillStyle = r() < .5 ? 'rgba(0,0,0,' + (.05 + r() * .12).toFixed(3) + ')' : 'rgba(255,220,255,' + (.015 + r() * .04).toFixed(3) + ')'; g.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2); }
    var gr = g.createRadialGradient(CX, 900, 40, CX, 900, 760); gr.addColorStop(0, 'rgba(255,138,61,.16)'); gr.addColorStop(1, 'rgba(255,138,61,0)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    TX.wall = c;
  }

  /* =====================================================================================================
     THE TAGS
     ===================================================================================================== */
  var T = {};
  var KICKS = [[], []];
  function theta(side, t) {
    var th = side ? .011 * Math.sin(t * 2.33 + 1.9) : .012 * Math.sin(t * 2.71 + .4);
    KICKS[side].forEach(function (k) { if (t > k[0]) { var u = t - k[0]; th += k[1] * Math.exp(-u * 2.4) * Math.sin(u * 6.2); } });
    return clamp(th, -.045, .045);
  }
  function popS(side, t) { var s = 1; (T.pops[side] || []).forEach(function (p) { if (t > p) { var u = t - p; s += .045 * (1 - Math.exp(-u * 30)) * Math.exp(-u * 3.2); } }); return s; }
  function drawTex(g, c, x, y) { g.drawImage(c, x, y, c.width / TS, c.height / TS); }
  function rail(g) {
    [124, 896].forEach(function (x) { rr(g, x - 16, RAILY - 34, 32, 68, 8); g.fillStyle = '#3a2470'; g.fill(); g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.arc(x, RAILY - 20, 4, 0, 6.283); g.arc(x, RAILY + 20, 4, 0, 6.283); g.fill(); });
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(124, RAILY + 10, 772, 8);
    var gr = g.createLinearGradient(0, RAILY - 8, 0, RAILY + 8); gr.addColorStop(0, '#ffd2a8'); gr.addColorStop(.45, '#e0803e'); gr.addColorStop(1, '#8a3f1c');
    rr(g, 120, RAILY - 8, 780, 16, 8); g.fillStyle = gr; g.fill();
  }
  /* the marker ring around a price (tag-local px), drawn on in 0.32 s */
  function ring(g, t, t0, col) {
    var k = seg(t, t0, t0 + .32); if (k <= 0) return;
    var r = mulberry(t0 * 1000 | 0), n = 40, wob = [];
    for (var i = 0; i <= n; i++) wob.push((r() - .5) * 5);
    g.save(); g.strokeStyle = col; g.lineWidth = 9; g.lineCap = 'round'; g.globalAlpha *= .92; g.beginPath();
    for (i = 0; i <= n * k * 1.06; i++) { var a = -2.2 + i / n * 6.283, rx = 146 + wob[Math.min(n, i)] + i * .2, ry = 62 + wob[Math.min(n, i)] * .6; var x = Math.cos(a) * rx, y = 240 + Math.sin(a) * ry; if (i === 0) g.moveTo(x, y); else g.lineTo(x, y); }
    g.stroke(); g.restore();
  }
  /* +$20 ink on a stub (stub-local, centred) */
  function inkOn(g, inked) {
    if (inked <= 0) return;
    var k = cd(inked, 0, 30), st = lerp(1.14, 1, k);
    g.save(); g.globalAlpha *= clamp(inked * 12, 0, 1); g.scale(st, st);
    g.drawImage(INK20, -INK20.w * .42, -INK20.h * .42, INK20.w * .84, INK20.h * .84);
    g.restore();
  }
  /* one tag. home: the frame-0 state (stub on, unstamped) */
  function tag(g, t, side, home) {
    var torn = !home && side === 1 && t >= T.tear, tex = side ? (torn ? TX.ultT : TX.ult) : TX.std;
    g.save(); g.translate(PX[side], RAILY); g.rotate(theta(side, t)); var s = popS(side, t) * TSC; g.scale(s, s);
    g.strokeStyle = '#e9d6bd'; g.lineWidth = 4; g.beginPath(); g.ellipse(0, -2, 11, 13, 0, 0, 6.283); g.stroke();
    g.beginPath(); g.moveTo(-6, 8); g.lineTo(-2, STR + 44); g.moveTo(6, 8); g.lineTo(2, STR + 44); g.stroke();
    g.translate(0, STR);
    /* frame 0: colour-only headers (frame 0 stays at 5 words); each name prints when the voice says it */
    var nk = home ? 0 : fin(t, T.named[side], .12);
    shadowOn(g);
    if (nk < 1) { drawTex(g, side ? TX.ult0 : TX.std0, -TAGW / 2, 0); shadowOff(g); }
    if (nk > 0) { g.save(); g.globalAlpha *= nk; drawTex(g, tex, -TAGW / 2, 0); g.restore(); }
    shadowOn(g);
    var stubOn = side === 1 && (home || t < T.tear);
    var tug = 0;
    if (stubOn) {
      tug = home ? 0 : Math.max(0, Math.sin(Math.PI * seg(t, .15, .5))) * 10 + Math.max(0, Math.sin(Math.PI * seg(t, T.tug1, T.tug1 + .25))) * 8 + Math.max(0, Math.sin(Math.PI * seg(t, T.tug2, T.tug2 + .25))) * 10 + Math.max(0, Math.sin(t * 3.1 - 1)) * 3;
      drawTex(g, TX.stub, -TAGW / 2, BODYH + tug);
    }
    shadowOff(g);
    if (stubOn) {
      g.fillStyle = WALL; for (var x = -150; x <= 150; x += 15) { g.beginPath(); g.arc(x, BODYH + 1, 3.6, 0, 6.283); g.fill(); }
      if (!home) {
        g.save(); g.translate(0, BODYH + STUBH / 2 + tug);
        if (t >= T.pencil && t < T.stamp + .05) { g.save(); g.globalAlpha *= fin(t, T.pencil, .2) * (.3 + .14 * Math.sin((t - T.pencil) * 7.5)); g.rotate(-.05); g.drawImage(INK20, -INK20.w * .42, -INK20.h * .42, INK20.w * .84, INK20.h * .84); g.restore(); }
        inkOn(g, t >= T.stamp ? t - T.stamp : 0); g.restore();
      }
    }
    g.strokeStyle = '#e9d6bd'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -4); g.quadraticCurveTo(3, 20, 0, 40); g.stroke();
    if (!home) {
      ring(g, t, side ? T.ring2 : T.ring1, ORG);
      /* the upgrade: the stamped stub, clipped under STANDARD */
      if (side === 0 && t >= T.upOn) {
        g.save(); g.translate(0, BODYH + STUBH / 2 + 6);
        shadowOn(g, .8); drawTex(g, TX.stubT, -TAGW / 2, -STUBH / 2); shadowOff(g);
        inkOn(g, 1);
        [-110, 110].forEach(function (cx0) { rr(g, cx0 - 20, -STUBH / 2 - 16, 40, 30, 5); g.fillStyle = '#120a2c'; g.fill(); g.strokeStyle = '#8d8aa0'; g.lineWidth = 3; g.stroke(); });
        g.restore();
      }
    }
    g.restore();
  }
  /* where the stub's centre sits on screen while it hangs on the Ultimate tag */
  function stubHome(t) {
    var th = theta(1, t), ly = (STR + BODYH + STUBH / 2) * TSC * popS(1, t);
    return { x: PX[1] - Math.sin(th) * ly, y: RAILY + Math.cos(th) * ly, rot: th };
  }
  function stubAt(g, P, inked) {
    g.save(); g.translate(P.x, P.y); g.rotate(P.rot); g.scale(P.s, P.s);
    shadowOn(g, 1.2); drawTex(g, TX.stubT, -TAGW / 2, -STUBH / 2); shadowOff(g);
    inkOn(g, inked);
    g.restore();
  }
  /* the flying stub: torn off, arcs over, turns on edge and drops into the coin box slit */
  function stubFly(g, t) {
    if (t < T.tear || t > T.coin + .05) return;
    var h0 = stubHome(T.tear), above = { x: BOX.x, y: BOX.y - BOX.h / 2 - 70 };
    var P;
    if (t < T.over) {
      var k = eio(seg(t, T.tear + .04, T.over));
      P = { x: lerp(h0.x, above.x, k), y: lerp(h0.y, above.y, k) - Math.sin(Math.PI * k) * 150, rot: lerp(h0.rot, Math.PI / 2, k) + Math.sin(Math.PI * k) * .4, s: lerp(TSC, .4, k) };
      if (t < T.tear + .04) { P.y = h0.y + seg(t, T.tear, T.tear + .04) * 8; }
    } else {
      var d = ein(seg(t, T.over, T.coin));
      P = { x: above.x, y: above.y + d * 140, rot: Math.PI / 2, s: .4 };
    }
    g.save();
    if (t >= T.over) { g.beginPath(); g.rect(0, 0, W, BOX.y - BOX.h / 2 + 2); g.clip(); }
    stubAt(g, P, 1);
    g.restore();
  }
  /* the upgrade: the coin box returns the stub, which flies up and clips under STANDARD */
  function stubBack(g, t) {
    if (t < T.upPop || t >= T.upOn) return;
    var th0 = theta(0, t), ps0 = popS(0, t) * TSC, ly0 = (STR + BODYH + STUBH / 2 + 6) * ps0;
    var tx = PX[0] - Math.sin(th0) * ly0, ty = RAILY + Math.cos(th0) * ly0;
    var k = eio(seg(t, T.upPop, T.upOn));
    var P = { x: lerp(BOX.x, tx, k), y: lerp(BOX.y - BOX.h / 2 - 20, ty, k) - Math.sin(Math.PI * k) * 160, rot: lerp(Math.PI / 2, th0, k), s: lerp(.4, ps0, k) };
    NOREC = true; stubAt(g, P, 1); NOREC = false;
  }

  /* =====================================================================================================
     THE SHOP ROW: five storefronts behind roller shutters, a fascia with the plate and the coin box
     ===================================================================================================== */
  var SHOPS = [
    { n: ['RIDEOUT', 'CUSTOMS'], c: ORG, f: '#3a1650', icon: 'ramp' },
    { n: ['ONE-EYED', "WILLIE'S"], c: TEAL, f: '#1f2a5c', icon: 'tires' },
    { n: ["SARA'S", 'UNISEX', 'SALON'], c: HOT, f: '#2a1660', icon: 'chair' },
    { n: ['STOCK', '305'], c: TEAL, f: '#1f2a5c', icon: 'tee' },
    { n: ['ELECTRIC', 'FANG', 'TATTOO'], c: HOT, f: '#2a1660', icon: 'flash' }
  ];
  function shopX(i) { return SX0 + i * SSTEP + SW / 2; }
  /* each window's contents, drawn by hand in flat shapes */
  function vitrine(g, kind, cx, y0, lit) {
    var ink = lit ? INK : 'rgba(251,240,234,.16)', paper = lit ? '#fbf3e4' : 'rgba(251,240,234,.10)';
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
    if (kind === 'flash') {
      [[-36, 0, -.06], [30, 6, .05]].forEach(function (f) { g.save(); g.translate(cx + f[0], y0 + 56 + f[1]); g.rotate(f[2]); g.fillStyle = paper; g.fillRect(-30, -42, 60, 84); g.restore(); });
      g.fillStyle = lit ? HOT : ink; g.beginPath(); g.moveTo(cx - 36, y0 + 52); g.bezierCurveTo(cx - 60, y0 + 30, cx - 50, y0 + 18, cx - 36, y0 + 32); g.bezierCurveTo(cx - 22, y0 + 18, cx - 12, y0 + 30, cx - 36, y0 + 52); g.fill();
      g.fillStyle = lit ? TEAL : ink; g.fillRect(cx - 56, y0 + 54, 40, 10);
      g.strokeStyle = ink; g.lineWidth = 3; g.beginPath(); g.moveTo(cx + 30, y0 + 24); g.lineTo(cx + 30, y0 + 84); g.moveTo(cx + 20, y0 + 40); g.lineTo(cx + 40, y0 + 40); g.stroke();
      g.fillStyle = lit ? ORG : ink; g.beginPath(); for (var k = 0; k < 10; k++) { var r = k % 2 ? 6 : 13, an = -Math.PI / 2 + k * Math.PI / 5; g.lineTo(cx - 34 + Math.cos(an) * r, y0 + 82 + Math.sin(an) * r); } g.fill();
    } else if (kind === 'chair') {
      g.strokeStyle = lit ? '#b8a7a0' : ink; g.lineWidth = 4; g.beginPath(); g.arc(cx, y0 + 34, 24, 0, 6.283); g.stroke();
      g.fillStyle = lit ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.04)'; g.fill();
      g.fillStyle = lit ? TEAL : ink; rr(g, cx - 26, y0 + 56, 52, 14, 5); g.fill(); rr(g, cx - 22, y0 + 44, 14, 26, 4); g.fill();
      g.fillStyle = ink; g.fillRect(cx - 3, y0 + 70, 6, 24); rr(g, cx - 20, y0 + 92, 40, 7, 3); g.fill();
      rr(g, cx + 18, y0 + 52, 16, 6, 3); g.fill();
    } else if (kind === 'ramp') {
      g.fillStyle = lit ? 'rgba(29,18,51,.35)' : ink; g.beginPath(); g.moveTo(cx - 58, y0 + 100); g.lineTo(cx + 58, y0 + 100); g.lineTo(cx + 58, y0 + 86); g.closePath(); g.fill();
      g.save(); g.translate(cx, y0 + 62); g.rotate(-.12);
      g.fillStyle = lit ? ORG : ink; rr(g, -40, -18, 80, 22, 6); g.fill();
      g.strokeStyle = ink; g.lineWidth = 3; g.beginPath(); g.moveTo(-20, -18); g.lineTo(-10, -36); g.lineTo(18, -36); g.lineTo(26, -18); g.stroke();
      g.fillStyle = ink; g.beginPath(); g.arc(-26, 14, 19, 0, 6.283); g.arc(28, 14, 19, 0, 6.283); g.fill();
      g.fillStyle = paper; g.beginPath(); g.arc(-26, 14, 8, 0, 6.283); g.arc(28, 14, 8, 0, 6.283); g.fill();
      g.restore();
    } else if (kind === 'tires') {
      for (var q = 0; q < 3; q++) { g.fillStyle = ink; g.beginPath(); g.ellipse(cx - 20, y0 + 92 - q * 20, 28, 11, 0, 0, 6.283); g.fill(); g.fillStyle = lit ? '#5b4a7a' : 'rgba(0,0,0,0)'; g.beginPath(); g.ellipse(cx - 20, y0 + 90 - q * 20, 12, 4, 0, 0, 6.283); g.fill(); }
      g.fillStyle = lit ? 'rgba(29,18,51,.25)' : ink; g.fillRect(cx + 14, y0 + 16, 40, 64);
      g.strokeStyle = lit ? TEAL : ink; g.lineWidth = 4; for (var w2 = 0; w2 < 3; w2++) { g.beginPath(); g.moveTo(cx + 22 + w2 * 12, y0 + 24); g.lineTo(cx + 22 + w2 * 12, y0 + 70 - w2 * 8); g.stroke(); }
    } else if (kind === 'tee') {
      g.fillStyle = ink; g.beginPath(); g.arc(cx, y0 + 18, 9, 0, 6.283); g.fill(); g.fillRect(cx - 2, y0 + 80, 4, 18); rr(g, cx - 16, y0 + 96, 32, 6, 3); g.fill();
      g.fillStyle = lit ? HOT : ink; g.beginPath(); g.moveTo(cx - 12, y0 + 30); g.lineTo(cx - 34, y0 + 42); g.lineTo(cx - 26, y0 + 56); g.lineTo(cx - 18, y0 + 52); g.lineTo(cx - 18, y0 + 82); g.lineTo(cx + 18, y0 + 82); g.lineTo(cx + 18, y0 + 52); g.lineTo(cx + 26, y0 + 56); g.lineTo(cx + 34, y0 + 42); g.lineTo(cx + 12, y0 + 30); g.quadraticCurveTo(cx, y0 + 40, cx - 12, y0 + 30); g.fill();
      g.fillStyle = lit ? CREAM : ink; g.fillRect(cx - 10, y0 + 56, 20, 6);
    }
    g.restore();
  }
  /* the shop's sign board: the name card lands here at the end of its beat and stays */
  function signLines(g, S0, cx, y0, a) {
    if (a <= 0) return;
    var nl = S0.n.length, lh = 38, top = y0 + 8;
    g.save(); g.globalAlpha *= a;
    rr(g, cx - SW / 2 + 6, top, SW - 12, nl * lh + 14, 6); g.fillStyle = PAPER; g.fill();
    g.fillStyle = S0.c; g.fillRect(cx - SW / 2 + 6, top, SW - 12, 6);
    S0.n.forEach(function (L, j) { txt(g, L, cx, top + 26 + j * lh, { px: 36, align: 'center', col: INK, ls: 0 }); });
    g.restore();
  }
  function storefront(g, i, t, home) {
    var S0 = SHOPS[i], x0 = SX0 + i * SSTEP, cx = x0 + SW / 2;
    var litK = home ? 0 : seg(t, T.roll[i] + .1, T.roll[i] + .4);
    var foc = home ? 0 : focusK(i, t);
    /* the interior */
    g.fillStyle = S0.f; g.fillRect(x0, ROWT, SW, ROWB - ROWT);
    if (litK > 0) { var gr = g.createLinearGradient(0, ROWT, 0, ROWB); gr.addColorStop(0, 'rgba(255,190,120,' + (.75 * litK) + ')'); gr.addColorStop(1, 'rgba(255,79,163,' + (.45 * litK) + ')'); g.fillStyle = gr; g.fillRect(x0, ROWT, SW, ROWB - ROWT); }
    if (foc > 0) { g.fillStyle = 'rgba(255,240,210,' + (.25 * foc) + ')'; g.fillRect(x0, ROWT, SW, ROWB - ROWT); }
    /* the street lights up shop by shop: on "FAILE" and again on "upgrade" */
    if (!home) T.waves.forEach(function (w0) { var u = t - (w0 + i * .15); if (u > 0 && u < 1.2) { var wa = Math.min(1, u / .08) * Math.exp(-u * 3); g.fillStyle = 'rgba(255,236,200,' + (.5 * wa) + ')'; g.fillRect(x0, ROWT, SW, ROWB - ROWT); } });
    var sa = home ? 0 : seg(t, T.sign[i], T.sign[i] + .1);
    var nl = S0.n.length, vy = sa > 0 ? ROWT + nl * 38 + 22 : ROWT + 80;
    vitrine(g, S0.icon, cx, Math.min(vy + 14, ROWB - 112), litK > .5);
    if (sa > 0) {
      /* the sign drops onto the storefront on the shop's spoken name */
      var dk = cd(t, T.sign[i], 16);
      g.save(); g.translate(cx, ROWT); g.scale(lerp(1.4, 1, dk), lerp(1.4, 1, dk)); g.translate(-cx, -ROWT + (1 - dk) * -40);
      NOREC = dk < .985; signLines(g, S0, cx, ROWT, sa); NOREC = false;
      g.restore();
    }
    g.strokeStyle = 'rgba(251,240,234,.25)'; g.lineWidth = 3; g.strokeRect(x0 + 2, ROWT + 2, SW - 4, ROWB - ROWT - 4);
    /* the roller shutter: corrugated slats over the whole front, rolling up into the fascia on the shop's name */
    var rk = home ? 0 : eio(seg(t, T.roll[i], T.roll[i] + .34)), rat = home ? 0 : shutterRattle(i, t);
    var yb = lerp(ROWB, ROWT + 6, rk) + rat;
    if (yb > ROWT + 7) {
      g.save(); g.beginPath(); g.rect(x0, ROWT, SW, yb - ROWT); g.clip();
      g.fillStyle = '#8c86a6'; g.fillRect(x0, ROWT, SW, yb - ROWT);
      for (var y = yb; y > ROWT; y -= 14) { g.fillStyle = 'rgba(40,30,70,.45)'; g.fillRect(x0, y - 3, SW, 3); g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(x0, y - 13, SW, 2); }
      g.fillStyle = 'rgba(20,10,40,.25)'; g.fillRect(x0, ROWT, 6, yb - ROWT); g.fillRect(x0 + SW - 6, ROWT, 6, yb - ROWT);
      g.restore();
      g.fillStyle = '#5a5478'; g.fillRect(x0, yb - 16, SW, 16);
    }
    /* the padlock on the bottom bar: one swings from frame 0; all five spring open and fall when the stub goes in */
    var ul = home ? -1 : t - T.unlock[i];
    if (ul < .9 && rk < .05) {
      var tt = home ? t - DUR : t, sw = i === 2 ? .42 * Math.cos(tt * 5.4) * Math.exp(-Math.max(0, tt) / 2.6) : .05 * Math.sin((t + i) * 2);
      if (i === 0 && !home && t > T.beat1) sw += .5 * Math.exp(-(t - T.beat1) * 4) * Math.sin((t - T.beat1) * 16);
      var fy = 0, fr = 0, fa = 1, open = 0;
      if (ul > 0) { open = seg(ul, 0, .08); var u2 = Math.max(0, ul - .1); fy = 1400 * u2 * u2; fr = (i % 2 ? 1 : -1) * 3 * u2; fa = 1 - seg(ul, .45, .7); }
      g.save(); g.globalAlpha *= fa; g.translate(cx, yb - 50 + fy); g.rotate(sw + fr); g.scale(1.45, 1.45);
      g.strokeStyle = '#d9d2c4'; g.lineWidth = 6; g.beginPath(); g.arc(open * 9, -6 - open * 10, 12, Math.PI, 0); g.stroke();
      g.translate(0, 10);
      rr(g, -17, -6, 34, 28, 5); g.fillStyle = ul > 0 ? '#6ff0a0' : ORG; g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(0, 6, 4, 0, 6.283); g.fill();
      g.restore();
    }
  }
  /* the shutters jolt when the voice says "shops" and "these five" (a staggered knock down the row) */
  function shutterRattle(i, t) {
    var v = 0;
    T.rattles.forEach(function (r0) { var a = r0 + i * .06; if (t > a) { var u = t - a; v += 6 * Math.exp(-u * 9) * Math.sin(u * 40); } });
    if (i === 0 && t > T.beat1) { var u1 = t - T.beat1; v += 8 * Math.exp(-u1 * 7) * Math.sin(u1 * 38); }
    return v;
  }
  /* the camera push: on each shop's name the whole set pushes ~1.6x onto that storefront for 0.6 s, then pulls back */
  function pushK(b, t) { return eio(seg(t, b.t - .12, b.t + .18)) * (1 - eio(seg(t, b.t + .78, b.t + 1.08))); }
  function focusK(i, t) {
    var f = 0; T.push.forEach(function (b) { if (b.shops.indexOf(i) >= 0) f = Math.max(f, pushK(b, t)); });
    return f;
  }
  function cam(t) {
    var best = null, bk = 0;
    T.push.forEach(function (b) { var k = pushK(b, t); if (k > bk) { bk = k; best = b; } });
    if (!best) return { fx: CX, s: 1 };
    var bx = 0; best.shops.forEach(function (i) { bx += shopX(i); }); bx /= best.shops.length;
    return { fx: lerp(CX, bx, bk), s: lerp(1, best.s, bk) };
  }
  function coinBox(g, t, home) {
    var k = home ? 1 : kn(t, T.coin, .1);
    g.save(); g.translate(BOX.x, BOX.y); g.scale(k, k);
    shadowOn(g, .6); rr(g, -BOX.w / 2, -BOX.h / 2, BOX.w, BOX.h, 10); g.fillStyle = '#3b2585'; g.fill(); shadowOff(g);
    rr(g, -BOX.w / 2, -BOX.h / 2, BOX.w, 12, 6); g.fillStyle = '#5a3fb0'; g.fill();
    rr(g, -40, -BOX.h / 2 + 2, 80, 7, 3); g.fillStyle = '#05030f'; g.fill();
    /* the light: dark until the stub is in, then green */
    var on = !home && t >= T.coin;
    g.fillStyle = on ? '#6ff0a0' : '#2a1d4a'; g.beginPath(); g.arc(0, 8, 11, 0, 6.283); g.fill();
    if (on) { g.fillStyle = 'rgba(111,240,160,' + (.35 * Math.exp(-(t - T.coin) * 3)) + ')'; g.beginPath(); g.arc(0, 8, 26, 0, 6.283); g.fill(); }
    g.restore();
  }
  /* ULTIMATE EDITION ONLY: hung between the tags, right over the coin box's slot; drops in on "shut" */
  function plate(g, t, home) {
    if (home || t < T.plate - .02) return;
    var k = cd(t, T.plate, 13), y = lerp(PLATEY - 90, PLATEY, k), s = kn(t, T.coin + .05, .05), w = 264, h = 104;
    g.save(); g.globalAlpha *= fin(t, T.plate - .02, .06); g.translate(CX, y); g.scale(s, s);
    g.strokeStyle = '#e9d6bd'; g.lineWidth = 3; g.beginPath(); g.moveTo(-90, -h / 2); g.lineTo(-60, RAILY - y); g.moveTo(90, -h / 2); g.lineTo(60, RAILY - y); g.stroke();
    shadowOn(g, .6); rr(g, -w / 2, -h / 2, w, h, 9); g.fillStyle = HOT; g.fill(); shadowOff(g);
    rr(g, -w / 2 + 6, -h / 2 + 6, w - 12, h - 12, 6); g.strokeStyle = 'rgba(251,240,234,.7)'; g.lineWidth = 2.5; g.stroke();
    NOREC = k < .985; txt(g, 'ULTIMATE', 0, -14, { px: 40, align: 'center', col: INK, ls: 2 }); txt(g, 'EDITION ONLY', 0, 30, { px: 40, align: 'center', col: INK, ls: 2 }); NOREC = false;
    g.restore();
  }
  function shopRow(g, t, home) {
    var drop = home ? 0 : eio(seg(t, T.rowOut, T.rowOut + .4)) * 520;
    if (drop >= 500) return;
    MUTE = MUTE || drop > 0;
    g.save(); g.translate(0, drop);
    /* the fascia band and the pavement edge */
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(RX0, FAS0 - 8, RX1 - RX0, 8);
    g.fillStyle = '#120a2c'; g.fillRect(RX0, FAS0, RX1 - RX0, ROWT - FAS0);
    g.fillStyle = 'rgba(255,214,150,.18)'; g.fillRect(RX0, FAS0, RX1 - RX0, 3);
    for (var i = 0; i < 5; i++) { g.fillStyle = SHOPS[i].c; g.globalAlpha = .55; g.fillRect(SX0 + i * SSTEP, ROWT - 10, SW, 10); g.globalAlpha = 1; }
    g.fillStyle = '#0a0620'; g.fillRect(RX0, ROWT, RX1 - RX0, ROWB - ROWT + 20);
    for (i = 0; i < 5; i++) storefront(g, i, t, home);
    if (!home) {
      quoteChip(g, t, ['“ONLY OPEN FOR BUSINESS', 'WITH THE ULTIMATE EDITION.”'], 'ROCKSTARGAMES.COM/VI · ON ALL FIVE', T.quote, T.quoteOut);
      upChip(g, t);
    }
    g.restore();
    if (drop > 0) MUTE = false;
  }

  /* a Rockstar words strip (exact, unhighlighted), pasted on the fascia over the five shutters */
  var QA = 1;
  function quoteChip(g, t, lines, src, tIn, tOut) {
    if (t < tIn || t > tOut + .3) return;
    var k = cd(t, tIn, 12), ko = eio(seg(t, tOut, tOut + .3)), h = 150, w = 830, y = (FAS0 + ROWT) / 2 - 4;
    if (QA <= 0) return;
    g.save(); g.globalAlpha *= QA; g.translate(lerp(1400, CX, k) - ko * 1200, y); g.rotate(-.006);
    shadowOn(g, .7); rr(g, -w / 2, -h / 2, w, h, 8); g.fillStyle = PAPER; g.fill(); shadowOff(g);
    g.fillStyle = TEAL; g.fillRect(-w / 2, -h / 2, 12, h);
    NOREC = NOREC || k < .985 || ko > 0;
    lines.forEach(function (L, j) { txt(g, L, 6, -h / 2 + 36 + j * 44, { px: 40, align: 'center', col: INK, ls: 1 }); });
    txt(g, src, 6, h / 2 - 22, { px: 36, align: 'center', col: '#5d4f7a', ls: 1 });
    NOREC = false;
    g.restore();
  }
  /* the upgrade, on the same fascia: what $20 buys on Xbox, and that the $20 buys more than the five shops */
  function upChip(g, t) {
    if (t < T.upChip) return;
    var k = cd(t, T.upChip, 12), w = 830, h = 150, y = (FAS0 + ROWT) / 2 - 4;
    g.save(); g.translate(lerp(-400, CX, k), y); g.rotate(.006);
    shadowOn(g, .7); rr(g, -w / 2, -h / 2, w, h, 8); g.fillStyle = PAPER; g.fill(); shadowOff(g);
    g.fillStyle = HOT; g.fillRect(-w / 2, -h / 2, w, 10);
    NOREC = NOREC || k < .985;
    txt(g, 'ULTIMATE UPGRADE', -w / 2 + 28, -h / 2 + 34, { px: 44, col: INK, ls: 2 });
    txt(g, '28 NOV 2026', w / 2 - 28, -h / 2 + 34, { px: 36, align: 'right', col: '#5d4f7a', ls: 2 });
    txt(g, '$20.00 · XBOX STORE', -w / 2 + 28, -h / 2 + 76, { px: 40, col: '#c24a12', ls: 1 });
    var ak = fin(t, T.alsoIn, .1);
    if (ak > 0) { g.save(); g.globalAlpha *= ak; txt(g, 'ALSO VEHICLES, WEAPONS, APPAREL', -w / 2 + 28, -h / 2 + 117, { px: 40, col: INK, ls: 1 }); g.restore(); }
    NOREC = false;
    g.restore();
  }
  /* the frame-0 headline, back at the end: "5 SHOPS. $20." and then "WORTH IT?" */
  function headline(g, t, home) {
    var y = 405, a, s;
    if (home) { drawHead(g, '5 SHOPS.', '$20.', y, 1, 1); return; }
    a = 1 - seg(t, T.headOut, T.headOut + .2);
    if (a > 0) drawHead(g, '5 SHOPS.', '$20.', y, a, kn(t, at('hook', 'shops'), .05) * kn(t, at('hook', '20'), .06));
    if (t >= T.worth) { s = lerp(1.25, 1, cd(t, T.worth, 18)); drawHead(g, 'WORTH IT?', '', y, fin(t, T.worth, .06), s); }
  }
  function drawHead(g, a1, a2, y, a, s) {
    if (a <= 0) return;
    g.save(); g.globalAlpha *= a; g.translate(CX, y); g.scale(s, s);
    cond(g); font(g, 150, 900); ls(g, 2); g.textBaseline = 'middle';
    var w1 = g.measureText(a1).width, w2 = a2 ? g.measureText(' ' + a2).width : 0, x = -(w1 + w2) / 2;
    g.fillStyle = 'rgba(5,2,15,.6)'; g.textAlign = 'left'; g.fillText(a1, x + 6, 8); if (a2) g.fillText(' ' + a2, x + w1 + 6, 8);
    g.fillStyle = CREAM; g.fillText(a1, x, 0); if (a2) { g.fillStyle = ORG; g.fillText(' ' + a2, x + w1, 0); }
    g.restore(); unst(g);
  }
  function pill(g, t, home) {
    if (home) t = 0;
    var a = home ? 1 : 1 - seg(t, T.worth - .14, T.worth - .07);
    if (a <= 0) return;
    var k = cd(t, T.pillIn, 14);
    g.save(); g.globalAlpha *= a; g.translate(lerp(40, 0, k), 0);
    rr(g, 96, 252, 156, 58, 12); g.fillStyle = HOT; g.fill();
    txt(g, 'GTA 6', 174, 282, { px: 44, align: 'center', col: INK, ls: 2 });
    g.restore();
  }

  /* ---------- the plate layer: official gameplay behind everything, dimmed, tinted to the film's ink ---------- */
  function plateLayer(g, t, home) {
    if (!window.CLIP || !CLIP.manifest()) return false;
    var tt = home ? 0 : t, u = CLIP.activePlate(tt); if (!u) return false;
    var k = Math.min(u.t0 <= .001 ? 1 : seg(tt, u.t0, u.t0 + .3), 1 - seg(tt, u.t1 - .3, u.t1));
    g.save(); g.globalAlpha = k; CLIP.plate(g, tt, 0, 0, W, H, { dim: u.dim || .55, blur: u.blur || 1.5 }); g.restore();
    g.fillStyle = 'rgba(28,16,66,' + (.38 * k) + ')'; g.fillRect(0, 0, W, H);
    return true;
  }

  /* =====================================================================================================
     THE FRAME
     ===================================================================================================== */
  function scene(g, t, home) {
    g.drawImage(TX.wall, 0, 0);
    plateLayer(g, t, home);
    g.save(); clipRail(g);
    /* the camera: a push onto the named storefront (row bottom stays on the rail) */
    var C = home ? { fx: CX, s: 1 } : cam(t);
    if (C.s > 1.0005) { MUTE = true; g.translate(CX, CAMY); g.scale(C.s, C.s); g.translate(-C.fx, -CAMY); }
    /* while the camera is pushed in, everything above the row fades so the storefront has the frame alone */
    var up = 1 - clamp((C.s - 1) / .25, 0, 1); QA = 1 - clamp((C.s - 1) / .08, 0, 1); var drop = home ? 0 : eio(seg(t, T.rowOut, T.rowOut + .4)) * 520;
    g.save(); g.globalAlpha *= up;
    rail(g);
    tag(g, t, 0, home); tag(g, t, 1, home);
    if (drop < 500) { g.save(); g.translate(0, drop); if (drop > 0) MUTE = true; plate(g, t, home); coinBox(g, t, home); if (drop > 0 && C.s <= 1.0005) MUTE = false; g.restore(); }
    g.restore();
    shopRow(g, t, home);
    if (!home) { stubFly(g, t); stubBack(g, t); }
    g.save(); g.globalAlpha *= up;
    headline(g, t, home);
    pill(g, t, home);
    g.restore();
    MUTE = false;
    g.restore();
  }

  /* ---------- captions (the voice, phrase by phrase; hook and end are carried by the headline) ---------- */
  var CAPS = (function () {
    var outc = [];
    VO.lines.forEach(function (l) {
      if (l.id === 'hook') return;
      var cur = [], ws = l.id === 'end' ? l.words.filter(function (w) { return norm(w.w) !== 'worth' && norm(w.w) !== 'it'; }) : l.words.slice();
      ws.forEach(function (w, i) {
        cur.push(w);
        if (/[.?!:]$/.test(w.w) && i < ws.length - 1) { outc.push(cur); cur = []; }
      });
      if (cur.length) outc.push(cur);
    });
    outc = outc.reduce(function (acc, ws) {
      var j = -1; ws.forEach(function (w, i) { if (i > 1 && norm(w.w) === 'with') j = i; });
      if (ws.length > 7 && j > 0) { acc.push(ws.slice(0, j)); acc.push(ws.slice(j)); } else acc.push(ws);
      return acc;
    }, []);
    return outc.map(function (ws) { return { t0: ws[0].t0, t1: ws[ws.length - 1].t1, words: ws }; });
  })();
  var STRESS = [];
  function stressed(w) { for (var i = 0; i < STRESS.length; i++) if (Math.abs(STRESS[i] - w.t0) < .02) return true; return false; }
  var GLUE = { the: 1, a: 1, an: 1, your: 1, its: 1, of: 1, at: 1, to: 1, and: 1, in: 1, with: 1, on: 1, by: 1, so: 1, for: 1, own: 1, how: 1, that: 1, if: 1, is: 1 };
  function captions(g, t, alpha) {
    var card0 = null, ci = -1;
    CAPS.forEach(function (c, i) { if (t >= c.t0 - .04) { card0 = c; ci = i; } });
    if (!card0) return;
    var nx = CAPS[ci + 1], ns = nx ? nx.t0 - .04 : 1e9, o1 = Math.min(card0.t1 + .5, ns - .12), o0 = Math.min(card0.t1 + .35, o1 - .12);
    var fi = seg(t, card0.t0 - .04, card0.t0 + .06), outk = 1 - seg(t, o0, o1);
    if (fi * outk <= 0) return;
    var k = cd(t, card0.t0 - .04, 16);
    g.save(); g.font = '800 72px Archivo'; wide(g);
    g.textBaseline = 'alphabetic';
    var words = card0.words, ws = words.map(function (w) { return g.measureText(w.w).width; }), gap = 20;
    var lines, lw, maxw = 740, cpx = 72;
    function lay() { lines = [[]]; lw = [0]; words.forEach(function (w, i) { var L = lines.length - 1; if (lw[L] + ws[i] > maxw && lines[L].length) { lines.push([]); lw.push(0); L++; } lines[L].push(i); lw[L] += ws[i] + gap; }); }
    function fixLines() {
      for (var L = 0; L < lines.length - 1; L++) {
        var last = lines[L][lines[L].length - 1];
        while (lines[L].length > 1 && GLUE[norm(words[last].w)]) { lines[L].pop(); lines[L + 1].unshift(last); last = lines[L][lines[L].length - 1]; }
      }
      var n = lines.length; if (n > 1 && lines[n - 1].length === 1 && lines[n - 2].length > 2) lines[n - 1].unshift(lines[n - 2].pop());
      lw = lines.map(function (ln) { var w = 0; ln.forEach(function (i) { w += ws[i] + gap; }); return w; });
    }
    lay(); fixLines();
    function widest() { return Math.max.apply(null, lw) - gap; }
    while ((lines.length > 2 || widest() > maxw) && cpx > 52) { cpx -= 4; g.font = '800 ' + cpx + 'px Archivo'; wide(g); ws = words.map(function (w) { return g.measureText(w.w).width; }); gap = cpx * .28; lay(); fixLines(); }
    var lh = cpx * 1.16, y0 = 398 - (lines.length - 1) * lh / 2 + 24;
    g.globalAlpha = fi * outk * (alpha == null ? 1 : alpha);
    lines.forEach(function (ln, li) {
      var x = CX - (lw[li] - gap) / 2, y = y0 + li * lh + (1 - k) * 30;
      ln.forEach(function (i) {
        var w = words[i], nw = words[i + 1], cur = stressed(w) && t >= w.t0 - .03 && t < Math.min(w.t1 + .05, nw ? nw.t0 - .03 : 1e9) + .15;
        if (cur) { g.fillStyle = HOT; g.beginPath(); g.roundRect(x - 12, y - cpx * .87, ws[i] + 24, cpx * 1.15, 18); g.fill(); }
        g.fillStyle = 'rgba(5,2,15,.6)'; if (!cur) g.fillText(w.w, x + 3, y + 4);
        g.fillStyle = cur ? BG : CREAM;
        g.fillText(w.w, x, y); x += ws[i] + gap;
      });
    });
    g.restore();
  }

  var NOISE, HOME, POSTERMODE = false;
  function frame(g, t) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = BG; g.fillRect(0, 0, W, H);
    scene(g, t, false);
    var back = eio(seg(t, HOME, HOME + .35));
    if (back > 0) { g.save(); g.globalAlpha = back; scene(g, t, true); g.restore(); }
    if (LIVE.text && !POSTERMODE) captions(g, t, (1 - back) * (1 - seg(t, T.worth - .14, T.worth - .04)));
    if (!POSTERMODE) {
      g.fillStyle = 'rgba(251,240,234,.12)'; g.fillRect(90, 222, 840, 6);
      g.fillStyle = HOT; g.fillRect(90, 222, 840 * (back > 0 ? 1 - back : t / DUR), 6);
    }
    if (LIVE.grain && NOISE) { g.globalAlpha = .05; g.globalCompositeOperation = 'overlay'; var o = Math.floor(t * 24) * 37 % 256; g.fillStyle = g.createPattern(NOISE, 'repeat'); g.translate(-o, -o); g.fillRect(o, o, W, H); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  }
  function TEXTS(t) {
    var o = [];
    function Tx(id, text, a, b) { if (t >= a && t < b) o.push({ id: id, text: text, x0: 0, y0: 0, x1: 0, y1: 0 }); }
    Tx('head', '5 SHOPS. $20.', 0, T.headOut); Tx('head', '5 SHOPS. $20.', HOME + .2, DUR + 1);
    Tx('std', 'STANDARD $79.99', T.named[0] + .1, HOME + .2); Tx('ult', 'ULTIMATE $99.99', T.named[1] + .1, HOME + .2);
    Tx('pill', 'GTA 6', 0, T.worth - .1); Tx('pill', 'GTA 6', HOME + .2, DUR + 1);
    Tx('stub', '+$20', T.stamp + .1, T.tear + .4); Tx('stub', '+$20', T.upOn, DUR - .1);
    Tx('plate', 'ULTIMATE EDITION ONLY', T.plate + .25, T.rowOut);
    Tx('quote', '“ONLY OPEN FOR BUSINESS WITH THE ULTIMATE EDITION.”', T.quote + .3, T.quoteOut);
    Tx('qsrc', 'ROCKSTARGAMES.COM/VI · ON ALL FIVE', T.quote + .3, T.quoteOut);
    for (var i = 0; i < 5; i++) Tx('shop' + i, SHOPS[i].n.join(' '), T.sign[i] + .1, T.rowOut);
    Tx('up1', 'ULTIMATE UPGRADE', T.upChip + .25, T.rowOut);
    Tx('up2', '$20.00 · XBOX STORE', T.upChip + .25, T.rowOut);
    Tx('up3', '28 NOV 2026', T.upChip + .25, T.rowOut);
    Tx('up4', 'ALSO VEHICLES, WEAPONS, APPAREL', T.alsoIn + .1, T.rowOut);
    Tx('worth', 'WORTH IT?', T.worth + .06, HOME + .2);
    return o;
  }

  /* ---------- times: every beat keyed to the voice; hits placed in real pauses (vo/vad.js) ---------- */
  function initTimes() {
    HOME = DUR - .45;
    T.pops = [[], []];
    T.rattles = [];
    /* frame 0: the tags already swing; the stub tugs from 0.15 s; the plate fades in under them */
    G('on', .05, 'tick', .06, .15);
    KICKS[0].push([-.4, .022]); KICKS[1].push([-.2, -.018]); KICKS[0].push([.04, .02]);
    T.tug1 = at('hook', '20'); T.tug2 = at('pair', '99.99');
    T.pillIn = -1;
    T.named = [at('pair', 'standard'), at('pair', 'ultimate')];
    T.beat1 = .8; T.pencil = 1.8;
    EV.push({ t: T.beat1, type: 'clank', g: 1, id: 'beat1' });
    T.rattles.push(at('hook', 'shops'));
    /* a rattle down the row in the pause after the hook; the headline hands over to the captions */
    T.r2 = G('rattle1', end('hook') + .05, 'rattle', .4, .9); T.rattles.push(T.r2); KICKS[0].push([T.r2, .02]); KICKS[1].push([T.r2 + .04, -.02]);
    T.headOut = start('pair') - .15;
    /* pair: each tag pops on its name, a marker ring on its price */
    T.pops[0].push(at('pair', 'standard')); T.pops[1].push(at('pair', 'ultimate'));
    KICKS[0].push([at('pair', 'standard'), .02]); KICKS[1].push([at('pair', 'ultimate'), -.02]);
    T.ring1 = at('pair', '79.99'); T.ring2 = at('pair', '99.99');
    G('tick2', (end('pair') + start('shut')) / 2, 'tick', .2, .8);
    /* the +$20 ink lands on the stub at the end of "ninety-nine ninety-nine" */
    T.stamp = G('stamp', end('pair') - .02, 'stamp', .25, 1, { heavy: true });
    /* shut: Standard kicks on its name; the shutters knock on "five"; the plate drops on "shut"; Rockstar's line */
    T.pops[0].push(at('shut', 'standard')); KICKS[0].push([at('shut', 'standard'), .03]);
    T.rattles.push(at('shut', 'five'));
    T.quote = at('shut', 'these') - .05;
    T.plate = at('shut', 'shut') - .02;
    /* the hero, in the pause after "shut.": rip, the flight into the coin box, clunk, all five padlocks spring and fall */
    T.tear = G('rip', end('shut') - .25, 'rip', .2, 1);
    KICKS[1].push([T.tear, .035]);
    T.over = T.tear + .3; T.coin = T.over + .12;
    G('coin', T.coin, 'coin', .2, 1);
    T.unlock = []; for (var i = 0; i < 5; i++) T.unlock[i] = T.coin + .08 + i * .07;
    G('unlock', T.unlock[0], 'unlock', .25, 1);
    /* each shop on its name: the shutter rolls up, the sign drops onto the storefront, the camera pushes in 1.6x */
    var nm = [at('mods', 'two'), at('mods', 'shops'), at('salon', 'salon'), at('stock', 'streetwear'), at('fang', 'tattoo')];
    T.roll = []; T.sign = [];
    nm[1] = nm[0] + .12;
    for (i = 0; i < 5; i++) { T.roll[i] = nm[i] - .06; T.sign[i] = nm[i] + .12; }
    T.push = [
      { shops: [0, 1], t: at('mods', 'two'), s: 1.35 },
      { shops: [0], t: at('mods', 'donks') - .05, s: 1.6 },
      { shops: [2], t: nm[2], s: 1.6 },
      { shops: [3], t: nm[3], s: 1.6 },
      { shops: [4], t: nm[4], s: 1.6 }
    ];
    /* each roll-up's ratchet and its sign's clack: no pause follows a shop's name (vo/vad.js), so they sit under the word, far under the voice */
    for (i = 0; i < 5; i++) { EV.push({ t: T.roll[i], type: 'roll', g: 1, dur: .25, id: 'roll' + i, under: 1 }); EV.push({ t: T.sign[i] + .04, type: 'clack', g: 1, id: 'clack' + i, under: 1 }); }
    /* upgrade: Rockstar's line peels off; the chip slides onto the fascia on "Xbox"; the box returns the stub, it clips onto Standard */
    T.quoteOut = start('upgrade') - .3;
    T.upChip = at('upgrade', 'xbox') - .05;
    T.waves = [at('fang', 'faile') - .05, at('fang', 'faile') + .55, at('upgrade', 'upgrade') - .05];
    T.alsoIn = T.upChip + .4;
    T.upPop = at('upgrade', '20') - .05; T.upOn = G('snap', end('upgrade') + .1, 'snap', .35, 1);
    KICKS[0].push([T.upOn, .03]); T.pops[0].push(T.upOn);
    /* end: WORTH IT? slams in the pause before "Five", the row drops away on "Worth", then home to frame 0 */
    T.worth = G('slam', at('end', 'more') + .3, 'slam', .4, 1, { m: .03, dur: .08 });
    T.rowOut = at('end', 'worth') - .1;
    KICKS[0].push([at('end', 'worth'), .02]); KICKS[1].push([at('end', 'worth') + .05, -.02]);
    G('home', HOME - .02, 'swish', .2, .7);
    STRESS = [['shut', 'shut'], ['mods', 'donks'], ['salon', 'lucia'], ['stock', 'stockyard'], ['fang', 'faile'], ['upgrade', 'xbox']].map(function (p) { return at(p[0], p[1]); });
    EV.sort(function (a, b) { return a.t - b.t; });
  }
  /* footage: official Rockstar video only (An Extended Look), as background plates only (rule 11): dimmed, tinted, blurred,
     under our drawn row. No foreground clips: nothing real may read as one of the five shops (jury r1, Truth) */
  function clipUses() {
    CLIP.reset();
    function fit(name, t0, t1) { var c = CLIP.manifest().clips[name]; return Math.min(1, (c.frames / 30 - .05) / (t1 - t0)); }
    function plate(name, t0, t1, o) { var u = CLIP.use(name, t0, t1, { plate: true, speed: fit(name, t0, t1), zoom: [1.1, 1.0], focus: [.5, .5], note: 'background plate, dimmed, under the drawn row: ' + o.what }); u.dim = o.dim; u.blur = o.blur; return u; }
    plate('ptarmac', 0, 4.3, { dim: .5, blur: 1.5, what: 'a private jet on a night runway' });
    plate('paerial', 4.3, start('shut') - .05, { dim: .55, blur: 1.5, what: 'aerial view of Vice City' });
    plate('pnight', start('stock') - .3, start('stock') + 3.6, { dim: .6, blur: 2, what: 'two people by a car at night' });
    plate('pcar', start('upgrade') - .3, start('upgrade') + 2.0, { dim: .55, blur: 1.5, what: 'a red car driving' });
    plate('pmotel', start('upgrade') + 2.0, Math.min(start('upgrade') + 4.85, at('end', 'worth') - .1), { dim: .55, blur: 1.5, what: 'a motel lot' });
  }

  function render(t, samples, shutter, fps) {
    t = clamp(t, 0, DUR); samples = samples || 1;
    if (samples === 1) { POSTERMODE = t === window.FILM.POSTER; frame(ctx, t); POSTERMODE = false; return; }
    var span = (shutter || .5) / (fps || 30);
    for (var k = 0; k < samples; k++) {
      frame(tctx, clamp(t - span / 2 + span * (k + .5) / samples, 0, DUR));
      actx.globalAlpha = k === 0 ? 1 : 1 / (k + 1); actx.drawImage(tmp, 0, 0);
    }
    ctx.globalAlpha = 1; ctx.drawImage(acc, 0, 0);
  }

  /* ---------- sound: paper, shutter and coin foley, written into the pauses; no music (Isac adds a TikTok sound) ---------- */
  function SCORE(ac) {
    var sr = ac.sampleRate, rnd = mulberry(7);
    var master = ac.createGain(); master.gain.value = .8;
    var hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 38;
    var comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3; comp.attack.value = .004; comp.release.value = .15;
    master.connect(hp); hp.connect(comp); comp.connect(ac.destination);
    var nb = ac.createBuffer(1, sr * 3, sr), nd = nb.getChannelData(0); for (var i = 0; i < nd.length; i++) nd[i] = rnd() * 2 - 1;
    function bus(g, pan) { var o = ac.createGain(); o.gain.value = g; var p = ac.createStereoPanner(); p.pan.value = pan || 0; o.connect(p); p.connect(master); return o; }
    /* start every envelope at its first value: a gain left at its default 1 until the first automation event let one
       sample of highpassed noise through (single-sample clicks at -3 dBFS after peak normalisation) */
    function env(pm, pts) { pm.value = pts[0][1]; pm.setValueAtTime(pts[0][1], Math.max(0, pts[0][0])); for (var k = 1; k < pts.length; k++) pm.linearRampToValueAtTime(pts[k][1], Math.max(0, pts[k][0])); }
    function noise(t0, dur) { var s = ac.createBufferSource(); s.buffer = nb; s.loop = true; s.start(Math.max(0, t0), rnd() * 2, dur); return s; }
    function osc(type, f, t0, t1, pts, pan) { var o = ac.createOscillator(), og = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, Math.max(0, t0)); o.connect(og); og.connect(bus(1, pan)); env(og.gain, pts); o.start(Math.max(0, t0)); o.stop(Math.max(0, t1)); return o; }
    function band(t0, t1, f0, f1, g0, g1, q, pan) { var o = bus(1, pan), bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = q || .7; var n = noise(t0, t1 - t0 + .1); n.connect(bp); bp.connect(o); env(bp.frequency, [[t0, f0], [t1, f1]]); env(o.gain, [[t0, 0], [t0 + (t1 - t0) * .4, g0], [t1 - .02, g1], [t1, 0]]); }
    function tick(t, g) { var n = noise(t, .03), bp = ac.createBiquadFilter(); bp.type = 'highpass'; bp.frequency.value = 3200; var o = bus(1, (rnd() - .5) * .3); n.connect(bp); bp.connect(o); env(o.gain, [[t, 0], [t + .003, .16 * (g || 1)], [t + .024, 0]]); }
    function thump(t, g, f) { var o = osc('sine', f || 150, t, t + .2, [[t, 0], [t + .004, g || .4], [t + .14, 0]]); o.frequency.exponentialRampToValueAtTime(50, t + .12); }
    function stamp(t, g, heavy) { thump(t, .7 * g); if (heavy) thump(t + .01, .45 * g, 90); var sn = noise(t, .12), sl = ac.createBiquadFilter(); sl.type = 'lowpass'; sl.frequency.value = 1500; var so = bus(1); sn.connect(sl); sl.connect(so); env(so.gain, [[t, 0], [t + .004, .32 * g], [t + .1, 0]]); }
    function rip(t, g) { band(t, t + .22, 1200, 4200, .09 * g, .05 * g, 1.2); for (var j = 0; j < 9; j++) tick(t + .01 + j * .023 + rnd() * .008, (.25 + rnd() * .3) * g); thump(t + .2, .12 * g, 220); }
    /* a coin-box clunk: metal ping pair over a low knock */
    function coin(t, g) { osc('sine', 2350, t, t + .25, [[t, 0], [t + .002, .1 * g], [t + .2, 0]]); osc('sine', 3120, t + .012, t + .2, [[t + .012, 0], [t + .014, .06 * g], [t + .16, 0]]); thump(t, .45 * g, 130); tick(t + .004, .8 * g); }
    /* roller shutters going up: a ratcheting metal run */
    function roll(t, d, g) { for (var tt = t; tt < t + d; tt += .028) tick(tt, (.4 + rnd() * .3) * g); band(t, t + d, 600, 1600, .06 * g, .03 * g, 2.5); thump(t + d - .02, .15 * g, 180); }
    function rattle(t, g) { for (var j = 0; j < 7; j++) tick(t + j * .025 + rnd() * .01, (.5 + rnd() * .4) * g); band(t, t + .18, 700, 1400, .06 * g, .02 * g, 2.5); thump(t + .02, .12 * g, 200); }
    function snap(t, g) { tick(t, 1.2 * g); tick(t + .012, .8 * g); thump(t, .1 * g, 400); }
    function flip(t, g) { tick(t, .7 * g); band(t, t + .05, 1800, 900, .05 * g, .0, 2); thump(t + .01, .06 * g, 260); }
    function clank(t, g) { tick(t, .6 * g); thump(t + .003, .1 * g, 340); }
    function clack(t, g) { tick(t, .7 * g); thump(t + .002, .12 * g, 260); }
    function unlock(t, g) { for (var j = 0; j < 5; j++) { tick(t + j * .07, .9 * g); thump(t + j * .07 + .004, .08 * g, 520); } }
    function slam(t, g) { thump(t, .6 * g, 120); var sn = noise(t, .12), sl = ac.createBiquadFilter(); sl.type = 'lowpass'; sl.frequency.value = 1100; var so = bus(1); sn.connect(sl); sl.connect(so); env(so.gain, [[t, 0], [t + .004, .28 * g], [t + .1, 0]]); tick(t + .01, .5 * g); }
    var LEVEL = { tick: 2, stamp: .6, rip: .92, coin: .24, unlock: .43, roll: .3, clank: .5, clack: .5, rattle: .6, snap: .48, flip: 2.2, swish: 4.5, slam: .45 };
    var TRIM = {};
    EV.forEach(function (e) {
      var g = (e.g == null ? 1 : e.g) * (LEVEL[e.type] || 1) * Math.pow(10, (TRIM[e.id] || 0) / 20);
      if (e.type === 'tick') { tick(e.t, .9 * g); thump(e.t, .08 * g); }
      else if (e.type === 'stamp') stamp(e.t, g, e.heavy);
      else if (e.type === 'rip') rip(e.t, g);
      else if (e.type === 'coin') coin(e.t, g);
      else if (e.type === 'roll') roll(e.t, e.dur || .5, g);
      else if (e.type === 'rattle') rattle(e.t, g);
      else if (e.type === 'snap') snap(e.t, g);
      else if (e.type === 'flip') flip(e.t, g);
      else if (e.type === 'slam') slam(e.t, g);
      else if (e.type === 'unlock') unlock(e.t, g);
      else if (e.type === 'clank') clank(e.t, g);
      else if (e.type === 'clack') clack(e.t, g);
      else if (e.type === 'swish') band(e.t, e.t + .24, 900, 5200, .1 * g, .02, 1.6);
    });
    /* no music: Isac adds a trending sound on the platform; the film ships voice + sound effects */
    var MUSIC = false;
    if (MUSIC) { /* intentionally empty */ }
    env(master.gain, [[0, .8], [DUR - .3, .8], [DUR, .55]]);
    /* room tone, so the loop seam is never digital zero */
    (function () { var o = bus(1), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.Q.value = .5;
      var n = noise(0, DUR); n.connect(lp); lp.connect(o); o.gain.value = window.ROOM_GAIN || .048; })();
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
    var fonts = ['900 84px Archivo', '800 84px Archivo', '700 46px Archivo', '700 30px "Geist Mono"', '800 58px "Geist Mono"'];
    return Promise.all([CLIP.load('clips.json')].concat(fonts.map(function (f) { return document.fonts.load(f, 'Aa0%°×−≈≠µ“”’·→…#?‹|~$+'); }))).then(function () { return document.fonts.ready; }).then(function () {
      buildTextures(); buildInk(); clipUses();
      window.READY = true;
    });
  }

  initTimes();
  var POSTER_T = 2.7;
  window.FILM = { bare: function () { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H); }, W: W, H: H, DUR: DUR, POSTER: POSTER_T, SLUG: 'gta-editions',
    SHOTS: [{ id: 'tags', name: 'Five shops, $20', t0: 0, t1: start('mods') }, { id: 'shops', name: 'The five', t0: start('mods'), t1: start('upgrade') }, { id: 'end', name: 'Worth it?', t0: start('upgrade'), t1: DUR }],
    init: init, render: render, frame: frame, LIVE: LIVE, T: T, GT: GT };
  window.BOUNDS_RUN = function (step) {
    BOUNDS = []; var o = {};
    for (var t = 0; t <= DUR + 1e-6; t += step || 1 / 15) { CURT = t; POSTERMODE = false; frame(ctx, t); }
    BOUNDS.forEach(function (b) { var r = o[b.text] || (o[b.text] = { text: b.text, from: b.t, to: b.t, x0: b.x0, x1: b.x1, y1: b.y1, n: 0 }); r.to = b.t; r.n++; r.x0 = Math.min(r.x0, b.x0); r.x1 = Math.max(r.x1, b.x1); r.y1 = Math.max(r.y1, b.y1); });
    BOUNDS = null; return Object.keys(o).map(function (k) { return o[k]; });
  };
  window.DUR = DUR; window.EV = EV; window.TEXTS = TEXTS; window.SCORE = SCORE; window.READY = false;
  window.render = function (t, s, sh, fps) { render(t, s, sh, fps); };
})();
