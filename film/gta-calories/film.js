/* "GTA 6 has a 30,000-calorie burger": Delta, VIDEO-PLAN format 5 on a format 7 find (an Extended Look detail, shown), slug gta-calories.
   Sources in BRIEF.md. In Rockstar's GTA VI: An Extended Look (7:34-7:59) an in-game TV ad opens like a nature show (deer, rabbits,
   a river), stacks meat on a bun and ends on THE PRAIRIE SANDWICH BOX MEAL, ONLY 30,000 CALORIES. Fans say its field is a Red Dead
   Redemption 2 spot (VGC, Aug 28 2026; Rockstar hasn't said). FDA's 2,000-a-day guide makes it 15 days (our arithmetic).
   Never claimed: that you can buy or eat it, the restaurant's name (the card is cropped left of the fries box), how many slices,
   that the field IS Red Dead.
   Pure function of t. Contract: window.FILM, DUR, render(t), READY, EV, TEXTS(t), SCORE(ctx). Engine from gta-timebonus;
   the set (a diner counter), the order-ticket wipe, the TV cabinet, the paper sandwich, the label, postcard and plates are this film's own. */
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
  var BODY = { swish: .26, tick: .05, thud: .2, stamp: .15, slam: .2, pen: .45, ding: .28, zip: .27 };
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
     THE SET: a late-night diner counter. Dark green subway tiles, a chrome order rail with small paper tickets riding left,
     a cherry-red band, a red speckled laminate counter with a chrome edge, a dark ribbed counter front. Flat, hand-built.
     Native move: THE ORDER TICKET. A full-height paper order ticket (red header, ruled lines, scribbled order, torn edge)
     drops from the rail, covers the frame, and is ripped away to the left. Two only.
     Hero objects, one per beat: the real end card (hook), the order ticket (source), Jason's TV in the room (nature), the real stack,
     our paper sandwich, the real card freeze, our nutrition label, our postcard (fans' claim), 15 plates (our math).
     ===================================================================================================== */
  var TILE = [36, 66, 62], CHERRY = '#b3262e', CHROME = '#cfd4db', LAMI = '#a8232b', PAPER = '#fbf3e2', MEAT = '#e9a3a1', MEAT2 = '#c9706c', BUN = '#e0a456', CHEESE = '#ffcb3d', SKY = '#9fd0e6', GRASS = '#7fae55', WATER = '#4f9fc9';
  function buildBG() {
    var c = mk(W, H), g = c.getContext('2d'), r = mulberry(734);
    g.fillStyle = '#121a19'; g.fillRect(0, 0, W, H);
    for (var row = 0; row * 48 < 1150; row++) {
      var y = row * 48, off = row % 2 ? -48 : 0;
      for (var x = off; x < W; x += 98) {
        var v = (r() - .5) * 12; g.fillStyle = 'rgb(' + (TILE[0] + v) + ',' + (TILE[1] + v) + ',' + (TILE[2] + v) + ')';
        rr(g, x + 2, y + 2, 94, 44, 6); g.fill();
        g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(x + 8, y + 5, 80, 3);
      }
    }
    for (var k = 0; k < 4000; k++) { g.fillStyle = r() < .5 ? 'rgba(255,255,255,.03)' : 'rgba(0,0,0,.12)'; g.fillRect(r() * W, r() * 1150, 1 + r() * 2, 1 + r() * 2); }
    var sh = g.createLinearGradient(0, 0, 0, 1150); sh.addColorStop(0, 'rgba(0,0,0,.45)'); sh.addColorStop(.5, 'rgba(0,0,0,.2)'); sh.addColorStop(1, 'rgba(0,0,0,.5)'); g.fillStyle = sh; g.fillRect(0, 0, W, 1150);
    /* the order rail */
    g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(0, 190, W, 10); g.fillStyle = CHROME; g.fillRect(0, 178, W, 14); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(0, 180, W, 3);
    /* red band with chrome strips */
    g.fillStyle = CHERRY; g.fillRect(0, 1150, W, 56); g.fillStyle = CHROME; g.fillRect(0, 1144, W, 8); g.fillRect(0, 1204, W, 8);
    /* laminate counter top, speckled */
    g.fillStyle = LAMI; g.fillRect(0, 1212, W, 128);
    for (var s = 0; s < 900; s++) { g.fillStyle = r() < .5 ? 'rgba(255,220,200,.18)' : 'rgba(60,0,0,.25)'; var bx = r() * W, by = 1214 + r() * 122; g.fillRect(bx, by, 2 + r() * 6, 2); }
    g.fillStyle = CHROME; g.fillRect(0, 1340, W, 22); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(0, 1343, W, 4); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 1362, W, 10);
    /* counter front, ribbed */
    g.fillStyle = '#3a1316'; g.fillRect(0, 1372, W, H - 1372);
    for (var fx = 30; fx < W; fx += 60) { g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(fx, 1372, 8, H - 1372); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(fx + 8, 1372, 6, H - 1372); }
    var vg = g.createRadialGradient(510, 900, 420, 510, 900, 1300); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.5)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    return c;
  }
  /* scribbled "handwriting" lines (strokes, never text) */
  function scribble(g, x, y, w, seed, lw) {
    var r = mulberry(seed); g.save(); g.strokeStyle = 'rgba(40,30,40,.55)'; g.lineWidth = lw || 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y);
    for (var i = 1; i <= 14; i++) g.lineTo(x + w * i / 14, y + (r() - .5) * 12 * (i % 2 ? 1 : -1)); g.stroke(); g.restore();
  }
  function smallTicket(g, x, y, ang, seed) {
    g.save(); g.translate(x, y); g.rotate(ang);
    g.fillStyle = '#9ba0a8'; g.fillRect(-12, -6, 24, 14);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-40, 14, 86, 130);
    g.fillStyle = PAPER; g.beginPath(); g.moveTo(-44, 8); g.lineTo(44, 8); g.lineTo(44, 136);
    for (var z = 0; z < 8; z++) g.lineTo(44 - (z + .5) * 11, z % 2 ? 136 : 128); g.lineTo(-44, 136); g.closePath(); g.fill();
    g.fillStyle = CHERRY; g.fillRect(-44, 8, 88, 16);
    for (var l = 0; l < 4; l++) scribble(g, -32, 44 + l * 22, 56 + (l % 2) * 8, seed * 7 + l, 3);
    g.restore();
  }
  function rail(g, t) {
    var ra = (T.shownCut == null ? 0 : seg(t, T.shownCut, T.shownCut + .4)) * (1 - seg(t, T.endCut - .3, T.endCut));
    if (ra <= 0) return;
    g.save(); g.globalAlpha *= ra;
    var off = (t * 40) % 300;
    for (var x = W + 300 - off; x > -200; x -= 300) { var i = Math.round((x + off) / 300); smallTicket(g, x, 186, .05 * Math.sin(TAU * t / 2.1 + i * 1.7), 11 + ((i % 5) + 5) % 5); }
    g.restore();
  }
  /* ---------- the order ticket (native move) ---------- */
  function bigTicket(g, x0, y0, rot) {
    var w = W + 160, h = H + 120;
    g.save(); g.translate(x0 + w / 2, y0 + h / 2); g.rotate(rot || 0); g.translate(-w / 2, -h / 2);
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(-26, 20, 26, h);
    g.fillStyle = PAPER; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, h - 40);
    for (var z = 0; z < 24; z++) g.lineTo(w - (z + .5) * w / 24, z % 2 ? h - 40 : h); g.lineTo(0, h - 40); g.closePath(); g.fill();
    g.fillStyle = CHERRY; g.fillRect(0, 60, w, 150); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(0, 60, w, 8);
    g.strokeStyle = 'rgba(80,120,170,.35)'; g.lineWidth = 3;
    for (var l = 300; l < h - 120; l += 92) { g.beginPath(); g.moveTo(40, l); g.lineTo(w - 40, l); g.stroke(); }
    for (var s = 0; s < 9; s++) scribble(g, 150, 372 + s * 184, 520 + (s % 3) * 120, 90 + s, 9);
    disc(g, w / 2, 130, 26, '#7a1a20'); disc(g, w / 2, 130, 14, '#2a0b0e');
    g.restore();
  }
  function ticketPull(g, t) {
    for (var i = 0; i < WIPES.length; i++) {
      var c = WIPES[i].t, hold = WIPES[i].hold || 0;
      if (t < c - .24 || t >= c + .34 + hold) continue;
      if (t < c) bigTicket(g, -80, lerp(-H - 200, -40, eio(seg(t, c - .24, c - .02))), 0);
      else { var k = eio(seg(t, c + .04 + hold, c + .32 + hold)); bigTicket(g, lerp(-80, -(W + 400), k), -40 - 60 * k, -.12 * k); }
    }
  }
  function wiping(t) { for (var i = 0; i < WIPES.length; i++) if (t > WIPES[i].t - .26 && t < WIPES[i].t + .36 + (WIPES[i].hold || 0)) return true; return false; }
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
    g.filter = 'brightness(' + (o.br || 1.04) + ') contrast(1.05) saturate(1.04)'; g.drawImage(img, sx * k, sy * k, sw * k, sh * k, box.x, box.y, box.w, box.h);
    /* slow motion: blend the next source frame by the fractional position, so it doesn't stutter (LESSONS gta-switch) */
    if (o.smooth && u.speed < 1) {
      var fps = CLIP.manifest().clips[u.clip].fps, lt = Math.min(t, u.t1 - 1e-3) - u.t0; if (u.freeze != null) lt = Math.min(lt, u.freeze);
      var sf = (u.from + lt * u.speed) * fps, fr = sf - Math.floor(sf), nf = CLIP.manifest().clips[u.clip].frames;
      if (fr > .02 && Math.floor(sf) + 1 < nf && (u.freeze == null || lt < u.freeze)) {
        var nt = Math.min(t + (1 - fr + .01) / fps / u.speed, u.t1 - 1e-3), img2 = CLIP.frameAt(u, nt).img;
        if (img2 !== img) { g.globalAlpha *= fr; g.drawImage(img2, sx * k, sy * k, sw * k, sh * k, box.x, box.y, box.w, box.h); }
      }
    }
    g.filter = 'none';
    g.restore();
    return function (px, py) { return [box.x + (px - sx) / sw * box.w, box.y + (py - sy) / sh * box.h]; };
  }
  function srcAbs(u, t) { var l = t - u.t0; if (u.freeze != null) l = Math.min(l, u.freeze); return CLIP.manifest().clips[u.clip].in + u.from + l * u.speed; }
  /* the time of the source frame really on screen (clip frames sit on the source's 30 fps grid from floor(in x 30)):
     jump1 idx 6 = 1112.733 (00:33.69), idx 7 = 1112.767 (00:38.64), checked against src.mp4 frames n 33382 / 33383 */
  function srcFrame(u, t) {
    var c = CLIP.manifest().clips[u.clip], l = t - u.t0; if (u.freeze != null) l = Math.min(l, u.freeze);
    var i = clamp(Math.floor((u.from + l * u.speed) * c.fps + 1e-6), 0, c.frames - 1);
    return (Math.floor(c.in * c.fps + 1e-6) + i) / c.fps;
  }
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


  /* =====================================================================================================
     BEATS
     ===================================================================================================== */
  var SCENE = { x: 60, y: 520, w: 960, h: 820 }, HOOKB = { x: 60, y: 520, w: 960, h: 550 }, INSET = { x: 60, y: 1100, w: 960, h: 320 };
  var CARDB = { x: 140, y: 500, w: 800, h: 835 };
  var T = {}, U = {}, BG, NOISE, WIPES = [];
  /* where things are in the source frames (1920 x 1080), read off full-res frames (BRIEF F3-F5) */
  var CAL30 = [410, 664, 390, 80], BOXM = [393, 437, 400, 58];      /* end card: 30,000 and BOX MEAL (src 478.40) */
  var DEERH = [880, 420, 240, 260], RAB1 = [556, 330, 330, 360], RAB2 = [1300, 700, 250, 290];
  var STACKTOP = [945, 330];

  function mmss(s) { var m = Math.floor(s / 60), r = s - m * 60; return m + ':' + (r < 10 ? '0' : '') + r.toFixed(2); }
  function mmss0(s) { var m = Math.floor(s / 60), r = Math.floor(s - m * 60); return m + ':' + (r < 10 ? '0' : '') + r; }
  function rate(u) { return u.speed.toFixed(2) + '× SLOW-MO'; }
  function fullCredit(g, u, y) { CLIP.credit(g, u, 112, y, '700 30px "Geist Mono", monospace'); }

  /* ---------- hook: the stack at 0.70x (the lasso ties it), then the ad's own end card slides in under it ---------- */
  function titleTop(g, t, k, chipK, words) {
    var nr = NOREC;
    if (k > 0) {
      NOREC = nr || k < .999; g.save(); g.globalAlpha *= k; var sc = lerp(1.06, 1, eo(k));
      g.translate(CX, 262); g.scale(sc, sc); T2(g, words ? words[0] : '30,000', 0, 0, words ? 150 : 200, { col: words ? CREAM : SUN, max: 820, stroke: 12, scol: '#121318', st: words ? 'condensed' : 'normal' });
      g.translate(0, words ? 140 : 152); T2(g, words ? words[1] : 'CALORIES?', 0, 0, words ? 150 : 128, { col: words ? SUN : CREAM, max: 820, stroke: 12, scol: '#121318' }); g.restore();
    }
    NOREC = nr;
  }
  function hookCard(g, t, k, o) {
    if (k <= 0) return; o = o || {}; var nr = NOREC; NOREC = nr || k < .999;
    var u = o.still ? U.seam : U.hook, p = o.still ? 0 : eio(seg(t, 0, T.shownCut));
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1);
    frameBox(g, HOOKB);
    crop(g, u, t, HOOKB, 965, lerp(522, 496, p), lerp(1320, 1220, p), { br: 1.05, smooth: !o.still });
    if (!o.still) {
      var ck = seg(t, .35, .5);
      if (ck > 0) { g.save(); g.globalAlpha *= ck; fullCredit(g, u, HOOKB.y + 46); tag(g, rate(u), HOOKB.x + 30, HOOKB.y + HOOKB.h - 38, { col: SUN, px: 34 }); g.restore(); }
      sticker(g, 'GTA 6', 835, HOOKB.y + HOOKB.h - 56, 64, seg(t, .35, .55), { rot: .04, t: t, knock: T.pay });
      /* the end card, real freeze, slides in from the right on "thirty thousand" */
      var ik = seg(t, T.pay - .12, T.pay + .16);
      if (ik > 0) {
        var dx = (1 - eio(ik)) * (W + 40);
        g.save(); g.translate(dx, 0);
        frameBox(g, INSET, { edge: SUN });
        var mp = crop(g, U.inset, t, INSET, 380, 674, 740, { br: 1.0 });
        ringE(g, mp, CAL30, seg(t, T.ring30, T.ring30 + .2), CORAL, 9, 14);
        g.restore();
      }
    }
    g.restore(); NOREC = nr;
  }
  function hookBeat(g, t) {
    if (t >= T.shownCut) return;
    var out = seg(t, T.shownCut - .12, T.shownCut);
    g.save(); g.globalAlpha *= 1 - out; hookCard(g, t, 1); g.restore();
  }

  /* ---------- shown: an order ticket clipped to the rail, printed with the source; the living room plays dimmed behind ---------- */
  function shownBeat(g, t) {
    if (t < T.shownCut || t >= T.roomCut) return;
    var k = eo(seg(t, T.shownCut, T.shownCut + .3)), rip = eio(seg(t, T.roomCut - .28, T.roomCut)), out = 0, nr = NOREC; NOREC = nr || k < .999 || rip > 0;
    var ls0 = t - T.shownCut, X = 200, w = 640, h = 860, Y = 470 + 180 * (1 - k);
    var rot = .05 * Math.exp(-ls0 / .5) * Math.sin(TAU * ls0 / 1.0 + .5) + .012 * Math.sin(TAU * ls0 / 2.4) * seg(ls0, .4, 1.2);
    var push = lerp(1, 1.05, eio(seg(t, T.shownCut, T.roomCut)));
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1);
    /* ripped off the rail to the left on "TV": the native move, revealing Jason's TV */
    if (rip > 0) { g.translate(-(W + 300) * rip, -60 * rip); g.translate(CX, 186); g.rotate(-.14 * rip); g.translate(-CX, -186); }
    g.translate(CX, 900); g.scale(push, push); g.translate(-CX, -900);
    g.translate(CX, 186); g.rotate(rot); g.translate(-CX, -186);
    g.strokeStyle = '#9ba0a8'; g.lineWidth = 5; g.beginPath(); g.moveTo(CX, 186); g.lineTo(CX, Y); g.stroke();
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(X + 16, Y + 20, w, h);
    g.fillStyle = PAPER; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + w, Y); g.lineTo(X + w, Y + h);
    for (var z = 0; z < 14; z++) g.lineTo(X + w - (z + .5) * w / 14, Y + h - (z % 2 ? 0 : 18)); g.lineTo(X, Y + h); g.closePath(); g.fill();
    g.fillStyle = CHERRY; g.fillRect(X, Y, w, 70); g.fillStyle = '#9ba0a8'; g.fillRect(CX - 30, Y - 14, 60, 30);
    g.strokeStyle = 'rgba(80,120,170,.35)'; g.lineWidth = 3; for (var l = Y + 290; l < Y + h - 40; l += 70) { g.beginPath(); g.moveTo(X + 30, l); g.lineTo(X + w - 30, l); g.stroke(); }
    /* the order, scribbled: the source is on the footage credit, the ticket only carries the time it airs */
    g.strokeStyle = INK; scribble(g, X + 60, Y + 140, 420, 11, 6); scribble(g, X + 60, Y + 210, 300, 12, 6);
    g.fillStyle = INK; g.fillRect(X + 50, Y + 272, w - 100, 6);
    g.save(); g.translate(CX, Y + 470); var ss = kn(t, T.extW, .1); g.scale(ss, ss); T2(g, '7:34', 0, 0, 250, { col: CHERRY, st: 'normal' }); g.restore();
    stamp(g, 'TV AD', CX, Y + 700, 96, t, T.tvW, SUN, INK, -.05);
    g.restore(); NOREC = nr;
  }

  /* ---------- nature: Jason's real TV in his living room plays the ad's opening, then the screen grows into the deer and rabbits ---------- */
  /* Jason's TV in the room: card box (16:9), the TV screen's place in the source, and where the screen lands on the card at creCut */
  var ROOMB = { x: 60, y: 560, w: 960, h: 540 }, TVSRC = [325, 165, 1600, 882], RIVW = [960, 800, 1200, 150];
  function roomView(p) { return { cx: lerp(960, 962, p), cy: lerp(540, 522, p), sw: lerp(1916, 1480, p) }; }
  function natureBeat(g, t) {
    if (t < T.roomCut || t >= WIPES[0].t + .02) return;
    var k = eo(seg(t, T.roomCut, T.roomCut + .22)), nr = NOREC; NOREC = nr || k < .999;
    var gr = eio(seg(t, T.creCut - .05, T.creCut + .3));
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1);
    g.translate(CX, 900); var sc = lerp(.96, 1, k); g.scale(sc, sc); g.translate(-CX, -900);
    if (t < T.creCut) {
      var p = eio(seg(t, T.roomCut, T.creCut)), v = roomView(p);
      frameBox(g, ROOMB);
      crop(g, U.tv, t, ROOMB, v.cx, v.cy, v.sw, { br: 1.12 });
      fullCredit(g, U.tv, ROOMB.y + 46);
      tag(g, mmss(srcFrame(U.tv, T.roomCut)), ROOMB.x + 22, ROOMB.y + ROOMB.h - 36, { col: SUN, px: 34 });
      } else {
      /* the screen grows out of the room into the ad's deer and rabbits */
      var v1 = roomView(1), s1 = ROOMB.w / v1.sw, sx1 = v1.cx - v1.sw / 2, sy1 = v1.cy - v1.sw * ROOMB.h / ROOMB.w / 2;
      var scr = { x: ROOMB.x + (TVSRC[0] - sx1) * s1, y: ROOMB.y + (TVSRC[1] - sy1) * s1, w: (TVSRC[2] - TVSRC[0]) * s1, h: (TVSRC[3] - TVSRC[1]) * s1 };
      var box = { x: lerp(scr.x, SCENE.x, gr), y: lerp(scr.y, SCENE.y, gr), w: lerp(scr.w, SCENE.w, gr), h: lerp(scr.h, SCENE.h, gr) };
      frameBox(g, box);
      if (t < T.rivCut) {
        var q = eio(seg(t, T.creCut, T.rivCut)), map = crop(g, U.cre, t, box, lerp(960, 900, q), 560, lerp(1260, 1180, q), { br: 1.04 });
        if (gr > .999) {
          fullCredit(g, U.cre, SCENE.y + 46);
          tag(g, mmss(srcFrame(U.cre, T.creCut)), SCENE.x + 30, SCENE.y + SCENE.h - 38, { col: SUN, px: 34 });
          var dk = seg(t, T.deerW - .05, T.deerW + .15), dOut = 1, rd = ringE(g, map, DEERH, dk * dOut, SUN, 8, 12);
          if (dk > 0 && dOut > 0) { g.save(); g.globalAlpha *= dOut; sticker(g, 'DEER', 820, 640, 72, dk, { lx: rd ? rd[0] + rd[2] * .3 : null, ly: rd ? rd[1] - rd[3] * .3 : null, rot: .03 }); g.restore(); }
          var rk = seg(t, T.rabW, T.rabW + .2);
          var r1 = ringE(g, map, RAB1, rk, SUN, 8, 10); ringE(g, map, RAB2, rk, SUN, 8, 10);
          if (r1) sticker(g, 'RABBITS', clamp(r1[0] + 20, 240, 800), Math.min(r1[1] + r1[3] / 2 + 190, 1240), 72, seg(t, T.rabW + .05, T.rabW + .25), { lx: r1[0] + 20, ly: r1[1] + r1[3] / 2 - 6, rot: -.03 });
        }
      } else {
        /* "a river": cut to the river on Jason's TV, framed tall so the set and the stand stay in shot */
        var mr = crop(g, U.riv, t, box, 960, 540, 1262, { br: 1.1 });
        fullCredit(g, U.riv, SCENE.y + 46);
        tag(g, mmss(srcFrame(U.riv, T.rivCut)), SCENE.x + 30, SCENE.y + SCENE.h - 38, { col: SUN, px: 34 });
        var wk = seg(t, T.rivCut + .02, T.rivCut + .2), rw = ringE(g, mr, RIVW, wk, SUN, 8, 8);
        if (rw) sticker(g, 'RIVER', 300, rw[1] - rw[3] / 2 - 70, 72, wk, { lx: 330, ly: rw[1] - rw[3] / 2 + 4, rot: -.03 });
      }
    }
    if (t < T.creCut + .3) { g.save(); g.globalAlpha *= 1 - seg(t, T.creCut + .1, T.creCut + .3); sticker(g, "JASON'S TV", 770, 1172, 60, seg(t, T.roomCut - .02, T.roomCut + .18), { rot: .03, t: t }); g.restore(); }
    sticker(g, 'NATURE SHOW?', 330, 1392, 64, seg(t, T.natW, T.natW + .2) * (1 - seg(t, T.creCut - .1, T.creCut + .1)), { rot: -.03, t: t });
    g.restore(); NOREC = nr;
  }

  /* ---------- stack: the real slices dropping on, then our paper sandwich builds ---------- */
  function stackBeat(g, t) {
    if (t < WIPES[0].t || t >= T.cardCut) return;
    var nr = NOREC;
    if (t < T.cutW) {
      var u = U.stack, k = eo(seg(t, T.stackIn, T.stackIn + .2)), p = eio(seg(t, T.stackIn, T.cutW)); NOREC = nr || k < .999;
      g.save(); var sc = lerp(.95, 1, k); g.translate(CX, 930); g.scale(sc, sc); g.translate(-CX, -930);
      frameBox(g, SCENE);
      crop(g, u, t, SCENE, 950, lerp(600, 560, p), lerp(1150, 980, p), { br: 1.04 });
      fullCredit(g, u, SCENE.y + 46);
      tag(g, mmss(srcFrame(u, T.stackIn)), SCENE.x + 30, SCENE.y + SCENE.h - 38, { col: SUN, px: 34 });
      g.restore();
      slicePile(g, t);
      NOREC = nr; return;
    }
    /* OUR DRAWING: a paper horizon, a fence, and a paper sandwich building slice by slice */
    var a = eo(seg(t, T.cutW, T.cutW + .2)), out = seg(t, T.cardCut - .1, T.cardCut); NOREC = nr || a < .999 || out > 0;
    g.save(); g.globalAlpha *= a * (1 - out);
    rr(g, 70, 520, 940, 820, 26); g.fillStyle = SKY; g.fill();
    g.save(); rr(g, 70, 520, 940, 820, 26); g.clip();
    for (var cl = 0; cl < 3; cl++) { var cx0 = 140 + cl * 330 + (t - T.cutW) * 70, cy0 = 640 + cl * 50; g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(cx0, cy0, 90, 34, 0, 0, TAU); g.ellipse(cx0 + 60, cy0 - 20, 60, 34, 0, 0, TAU); g.fill(); }
    g.fillStyle = '#b8dcc0'; g.beginPath(); g.moveTo(60, 1000); g.quadraticCurveTo(300, 900, 560, 980); g.quadraticCurveTo(800, 1050, 1030, 950); g.lineTo(1030, 1340); g.lineTo(60, 1340); g.fill();
    g.fillStyle = GRASS; g.beginPath(); g.moveTo(60, 1100); g.quadraticCurveTo(500, 1040, 1030, 1110); g.lineTo(1030, 1340); g.lineTo(60, 1340); g.fill();
    var fo = (t - T.cutW) * 60;
    for (var fx = -fo % 130 + 40; fx < 1060; fx += 130) { g.fillStyle = '#8a5a34'; g.fillRect(fx, 1110, 16, 110); }
    g.fillStyle = '#8a5a34'; g.fillRect(60, 1135, 980, 12); g.fillRect(60, 1180, 980, 12);
    g.restore();
    paperSandwich(g, CX, 1250, 1.5, t, T.cutW + .08, .1, 6);
    g.restore(); slicePile(g, t); NOREC = nr;
  }
  /* the stressed words pile up like slices, and stay through the drawing */
  function slicePile(g, t) {
    var o = 1 - seg(t, T.cardCut - .1, T.cardCut);
    if (o <= 0) return;
    g.save(); g.globalAlpha *= o;
    [['SLICE', T.sl1], ['AFTER', T.sl2], ['SLICE', T.sl3]].forEach(function (s, i) {
      sticker(g, s[0], 812, 1240 - i * 92, 70, seg(t, s[1], s[1] + .16), { bg: i === 1 ? CREAM : MEAT, rot: [-.05, .03, -.02][i], t: t });
    });
    g.restore();
  }
  /* the paper sandwich: bottom bun, n slices slapped on from times t0 + i*dt, cheese, a top bun with a star */
  function paperSandwich(g, x, y, s, t, t0, dt, nMax) {
    var n = nMax || 7;
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(0, 10, 210, 26, 0, 0, TAU); g.fill();
    rr(g, -190, -50, 380, 60, 26); g.fillStyle = BUN; g.fill(); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(-170, -12, 340, 8);
    var top = -50;
    for (var i = 0; i < n; i++) {
      var ti = t0 + i * dt, k = seg(t, ti, ti + .12); if (k <= 0) break;
      var yy = top - 26 - (1 - eo(k)) * 260, wv = 200 + (i % 3) * 14;
      g.fillStyle = i % 2 ? MEAT2 : MEAT; g.beginPath(); g.moveTo(-wv, yy + 22);
      for (var q = 0; q <= 10; q++) g.lineTo(-wv + q * wv * .2, yy + 6 * Math.sin(q * 1.7 + i) + (q % 2 ? 0 : 4));
      g.lineTo(wv, yy + 22); g.lineTo(wv - 10, yy + 32); g.lineTo(-wv + 10, yy + 32); g.closePath(); g.fill();
      top -= 26;
    }
    var bk = seg(t, t0 + n * dt, t0 + n * dt + .14);
    if (bk > 0) {
      var by = top - (1 - eo(bk)) * 260;
      g.fillStyle = CHEESE; g.beginPath(); g.moveTo(-200, by); g.lineTo(200, by); g.lineTo(180, by + 18); g.lineTo(120, by + 34); g.lineTo(60, by + 14); g.lineTo(0, by + 40); g.lineTo(-70, by + 16); g.lineTo(-150, by + 30); g.closePath(); g.fill();
      g.fillStyle = BUN; g.beginPath(); g.moveTo(-200, by - 10); g.quadraticCurveTo(-190, by - 170, 0, by - 175); g.quadraticCurveTo(190, by - 170, 200, by - 10); g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.ellipse(-70, by - 120, 60, 22, -.3, 0, TAU); g.fill();
      g.strokeStyle = '#7a4a20'; g.lineWidth = 6; g.beginPath(); for (var st = 0; st < 10; st++) { var an = -Math.PI / 2 + st * Math.PI / 5, rad = st % 2 ? 14 : 32; g.lineTo(80 + rad * Math.cos(an), by - 100 + rad * Math.sin(an)); } g.closePath(); g.stroke();
    }
    g.restore();
  }

  /* ---------- card: the ad's end card, real, then FREEZE; then our nutrition label ---------- */
  function cardBeat(g, t) {
    if (t < T.cardCut || t >= T.rdrCut) return;
    var u = U.card, k = eo(seg(t, T.cardCut, T.cardCut + .2)), nr = NOREC; NOREC = nr || k < .999;
    var lk = seg(t, T.labelW, T.labelW + .3);
    if (lk < 1) {
      g.save(); var sc = lerp(.95, 1, k); g.translate(CX, 920); g.scale(sc, sc); g.translate(-CX, -920);
      frameBox(g, CARDB);
      var map = crop(g, u, t, CARDB, 400, 492, lerp(720, 680, eio(seg(t, T.cardCut, T.labelW))), { br: 1.0 });
      ringE(g, map, BOXM, seg(t, T.boxW, T.boxW + .2), CORAL, 8, 12);
      ringE(g, map, CAL30, seg(t, T.calW, T.calW + .2), CORAL, 10, 16);
      fullCredit(g, u, CARDB.y + 46);
      var fz = t >= u.t0 + u.freeze;
      tag(g, (fz ? 'FREEZE · ' : '') + mmss(srcFrame(u, t)), CARDB.x + 24, CARDB.y + CARDB.h - 38, { col: SUN, px: 34 });
      g.restore();
    }
    if (lk > 0) {
      var y0 = lerp(H + 40, 500, eio(lk)), nr2 = NOREC; NOREC = nr2 || lk < .999;
      g.save(); g.translate(0, y0 - 500);
      tag(g, 'OUR LABEL', 100, 470, { col: CREAM });
      g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(186, 536, 720, 800);
      g.fillStyle = '#ffffff'; g.fillRect(170, 520, 720, 800);
      g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(190, 540, 680, 760);
      T2(g, 'NUTRITION FACTS', 530, 620, 92, { col: INK, max: 640, align: 'center' });
      g.fillStyle = INK; g.fillRect(210, 680, 640, 6);
      M2(g, 'SERVING', 214, 728, 36, { col: INK, ls: 1 }); M2(g, '1 BOX MEAL', 846, 728, 36, { col: INK, ls: 1, align: 'right' });
      g.fillRect(210, 770, 640, 26);
      T2(g, 'CALORIES', 530, 860, 96, { col: INK, align: 'center' });
      g.save(); g.translate(530, 1060); var s2 = kn(t, T.labelW + .3, .1); g.scale(s2, s2); T2(g, '30,000', 0, 0, 230, { col: CHERRY, st: 'normal', max: 640 }); g.restore();
      g.fillRect(210, 1180, 640, 6);
      M2(g, 'PER THE AD', 530, 1240, 36, { col: INK, ls: 4, align: 'center' });
      g.restore(); NOREC = nr2;
      if (t < T.labelW + .36) tag(g, 'FREEZE · ' + mmss(srcFrame(u, t)), CARDB.x + 24, CARDB.y + CARDB.h - 38, { col: SUN, px: 34 });
    }
    NOREC = nr;
  }

  /* ---------- rdr: OUR postcard of the field fans matched (river bend, two rocks, a tree over the water); the real field dimmed behind ---------- */
  function postcard(g, t, X, Y, w, h) {
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(X + 16, Y + 20, w, h);
    g.fillStyle = PAPER; g.fillRect(X, Y, w, h);
    var ix = X + 26, iy = Y + 26, iw = w - 52, ih = h - 52;
    g.save(); g.beginPath(); g.rect(ix, iy, iw, ih); g.clip();
    g.fillStyle = SKY; g.fillRect(ix, iy, iw, ih);
    g.fillStyle = '#86b98d'; g.beginPath(); g.moveTo(ix, iy + 190); g.quadraticCurveTo(ix + 260, iy + 120, ix + 480, iy + 180); g.quadraticCurveTo(ix + 640, iy + 220, ix + iw, iy + 160); g.lineTo(ix + iw, iy + ih); g.lineTo(ix, iy + ih); g.fill();
    g.fillStyle = GRASS; g.fillRect(ix, iy + 230, iw, ih);
    /* the river bend */
    var sh = 6 * Math.sin(t * 3);
    g.fillStyle = WATER; g.beginPath(); g.moveTo(ix + iw, iy + 250); g.bezierCurveTo(ix + 420, iy + 250, ix + 620, iy + 420, ix + 200, iy + ih); g.lineTo(ix - 10, iy + ih); g.bezierCurveTo(ix + 420, iy + 380 + sh, ix + 260, iy + 290, ix + iw, iy + 300); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 4; g.beginPath(); g.moveTo(ix + 520 + sh, iy + 300); g.lineTo(ix + 600 + sh, iy + 300); g.moveTo(ix + 330 - sh, iy + 420); g.lineTo(ix + 400 - sh, iy + 420); g.stroke();
    /* two large rocks */
    g.fillStyle = '#8d8a84'; g.beginPath(); g.ellipse(ix + 170, iy + 330, 78, 52, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(ix + 280, iy + 350, 62, 44, 0, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.ellipse(ix + 150, iy + 305, 34, 14, -.2, 0, TAU); g.fill();
    /* the tree tilting over the river */
    g.save(); g.translate(ix + 610, iy + 330); g.rotate(-.5 + .02 * Math.sin(t * 2));
    g.fillStyle = '#6b4a2e'; g.fillRect(-12, -200, 24, 200);
    g.fillStyle = '#3f7a3c'; g.beginPath(); g.arc(0, -220, 74, 0, TAU); g.fill(); g.beginPath(); g.arc(-50, -180, 50, 0, TAU); g.fill(); g.beginPath(); g.arc(50, -185, 52, 0, TAU); g.fill();
    g.restore();
    g.restore();
    return { ix: ix, iy: iy };
  }
  function pin(g, x, y, n, k) {
    if (k <= 0) return; var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.translate(x, y - (1 - eo(k)) * 40); g.globalAlpha *= clamp(k * 3, 0, 1);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(4, 6, 30, 0, TAU); g.fill();
    disc(g, 0, 0, 30, CORAL); g.lineWidth = 4; g.strokeStyle = CREAM; g.stroke();
    T2(g, String(n), 0, 0, 40, { col: CREAM, st: 'normal' });
    g.restore(); NOREC = nr;
  }
  function rdrBeat(g, t) {
    if (t < T.rdrCut || t >= WIPES[1].t + .02) return;
    var k = eo(seg(t, T.rdrCut, T.rdrCut + .3)), nr = NOREC; NOREC = nr || k < .999;
    var ls0 = t - T.rdrCut, rot = -.03 + .03 * Math.exp(-ls0 / .4) * Math.sin(TAU * ls0 / .9);
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1);
    g.translate(CX, 800); g.rotate(rot); g.scale(lerp(.9, 1, k), lerp(.9, 1, k)); g.translate(-CX, -800);
    var pc = postcard(g, t, 110, 500, 800, 600);
    pin(g, pc.ix + 470, pc.iy + 330, 1, seg(t, T.fieldW, T.fieldW + .15));
    pin(g, pc.ix + 220, pc.iy + 260, 2, seg(t, T.fieldW + .15, T.fieldW + .3));
    pin(g, pc.ix + 640, pc.iy + 70, 3, seg(t, T.fieldW + .3, T.fieldW + .45));
    g.restore();
    tag(g, 'OUR DRAWING', 100, 470, { col: CREAM });
    sticker(g, 'FANS SAY', 250, 560, 66, seg(t, T.fansW, T.fansW + .2), { bg: CORAL, fg: CREAM, rot: -.06 });
    var lg = seg(t, T.fieldW + .3, T.fieldW + .45);
    if (lg > 0) { g.save(); g.globalAlpha *= lg; M2(g, '1 BEND · 2 ROCKS · 3 TREE', CX, 1150, 36, { align: 'center', ls: 0, col: CREAM }); g.restore(); }
    var rk = seg(t, T.redW, T.redW + .16);
    if (rk > 0) { var nr2 = NOREC; NOREC = nr2 || rk < .999; g.save(); g.globalAlpha *= clamp(rk * 3, 0, 1); g.translate(CX, 1255); var s = lerp(1.3, 1, eo(rk)) * kn(t, T.redW + .16, .06); g.scale(s, s); T2(g, 'RED DEAD 2?', 0, 0, 120, { col: SUN, stroke: 10, scol: '#121318', max: 800 }); g.restore(); NOREC = nr2; }
    stamp(g, "ROCKSTAR HASN'T SAID", CX, 1374, 58, t, T.rsW, CREAM, CHERRY, -.03);
    var sk = seg(t, T.fansW + .2, T.fansW + .4);
    if (sk > 0) { g.save(); g.globalAlpha *= sk; tag(g, 'VIA VGC · AUG 28 2026', 930, 470, { align: 'right', px: 30 }); g.restore(); }
    NOREC = nr;
  }

  /* ---------- math: 30,000 / 2,000 = 15 plates, one a day (OUR MATH, on FDA's 2,000 guide) ---------- */
  function plateAt(i) { return [170 + (i % 5) * 170, 830 + Math.floor(i / 5) * 160]; }
  function plate(g, x, y, r, n) {
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x + 5, y + 9, r, r * .96, 0, 0, TAU); g.fill();
    disc(g, x, y, r, '#f4f1ea'); g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,.15)'; g.beginPath(); g.arc(x, y, r * .72, 0, TAU); g.stroke();
    g.strokeStyle = CHERRY; g.lineWidth = 4; g.beginPath(); g.arc(x, y, r - 7, 0, TAU); g.stroke();
    if (n != null) T2(g, String(n), x, y, 48, { col: INK, st: 'normal' });
  }
  function daysBoard(g, x, y) {
    rr(g, x - 330, y - 84, 660, 168, 18); g.fillStyle = 'rgba(0,0,0,.4)'; g.fill();
    rr(g, x - 340, y - 92, 660, 168, 18); g.fillStyle = '#1b1416'; g.fill(); g.lineWidth = 5; g.strokeStyle = SUN; g.stroke();
    T2(g, '= 15 DAYS', x - 10, y - 8, 136, { col: SUN, max: 600 });
  }
  function mathBeat(g, t) {
    if (t < WIPES[1].t || t >= T.endCut) return;
    var nr = NOREC, out = seg(t, T.endCut - .15, T.endCut); NOREC = nr || out > 0;
    g.save(); g.globalAlpha *= 1 - out;
    tag(g, 'OUR MATH', 100, 470, { col: CREAM });
    g.save(); g.translate(CX, 590); var s0 = kn(t, T.twoW, .06); g.scale(s0, s0); T2(g, t < T.twoW ? '30,000' : '30,000 ÷ 2,000', 0, 0, 120, { col: CREAM, st: 'normal', stroke: 8, scol: '#121318', max: 820 }); g.restore();
    var fk = seg(t, T.twoW + .1, T.twoW + .3);
    if (fk > 0) {
      var fw = tw('30,000 ÷ 2,000', 120, 'normal'), ff = Math.min(1, 820 / fw), fx = CX + (fw / 2 - tw('2,000', 120, 'normal') / 2) * ff;
      g.save(); g.globalAlpha *= fk; g.strokeStyle = SUN; g.lineWidth = 5; g.beginPath(); g.moveTo(fx, 650); g.lineTo(fx, 672); g.stroke();
      tag(g, 'A DAY · FDA GUIDE', Math.min(fx + 220, 930), 704, { align: 'right', px: 40, col: CREAM, bg: '#0d1211', edge: SUN }); g.restore();
    }
    for (var i = 0; i < 15; i++) {
      var pk = seg(t, T.plate0 + i * T.plateDt, T.plate0 + i * T.plateDt + .12); if (pk <= 0) continue;
      var p = plateAt(i), s = lerp(.4, 1, eo(pk)) * kn(t, T.plate0 + i * T.plateDt + .12, .06);
      var bob = 3 * Math.sin(TAU * (t - T.plate0) / 1.3 + i);
      var nr3 = NOREC; NOREC = nr3 || pk < .999;
      g.save(); g.translate(p[0], p[1] + bob); g.scale(s, s); plate(g, 0, 0, 70, i + 1); g.restore(); NOREC = nr3;
    }
    g.restore();
    var dk = seg(t, T.fifW, T.fifW + .16);
    if (dk > 0) { var nr2 = NOREC; NOREC = nr2 || dk < .999; g.save(); g.globalAlpha *= clamp(dk * 3, 0, 1); g.translate(CX, 1335); var s2 = lerp(1.4, 1, eo(dk)) * kn(t, T.daysW, .06); g.scale(s2, s2); daysBoard(g, 0, 0); g.restore(); NOREC = nr2; }
    NOREC = nr;
  }

  /* ---------- end: the 15 plates stack back into one pile under our paper sandwich: could you finish it? ---------- */
  function endBeat(g, t) {
    if (t < T.endCut || t >= DUR) return;
    var out = seg(t, T.seamIn, T.seamIn + .2), nr = NOREC; NOREC = nr || out > 0;
    g.save(); g.globalAlpha *= 1 - out;
    for (var i = 0; i < 15; i++) {
      var p = plateAt(i), k = eio(seg(t, T.endCut + i * .02, T.endCut + .35 + i * .02));
      var x = lerp(p[0], CX, k), y = lerp(p[1], 1236 - i * 9, k), sy = lerp(1, .3, k);
      g.save(); g.translate(x, y); g.scale(lerp(1, 1.9, k), sy); plate(g, 0, 0, 70, k < .2 ? i + 1 : null); g.restore();
    }
    var dk = seg(t, T.endCut + .3, T.endCut + .5);
    if (dk > 0) {
      var wob = .03 * Math.sin(TAU * (t - T.endCut) / 1.1);
      g.save(); g.translate(CX, 1108); g.rotate(wob); g.translate(-CX, -1108); g.translate(0, -(1 - eo(dk)) * 500);
      paperSandwich(g, CX, 1108, 1.2, t, -10, 0);
      /* a fork stuck in the top bun */
      g.save(); g.translate(CX + 106, 726); g.rotate(.35 + wob * 2); g.fillStyle = '#d7dbe1'; g.fillRect(-8, -40, 16, 220); g.fillRect(-30, -110, 60, 74); g.fillStyle = '#121a19'; g.fillRect(-16, -110, 8, 50); g.fillRect(8, -110, 8, 50); g.restore();
      g.restore();
    }
    daysBoard(g, CX, 1335);
    var qk = seg(t, T.endCut + .05, T.endCut + .2);
    if (qk > 0) titleTop(g, t, qk, 0, ['COULD YOU', 'FINISH IT?']);
    g.restore(); NOREC = nr;
  }

  function props(g, t) {
    hookBeat(g, t); shownBeat(g, t); natureBeat(g, t); stackBeat(g, t); cardBeat(g, t); rdrBeat(g, t); mathBeat(g, t); endBeat(g, t);
    var seamK = eio(seg(t, T.seamIn, T.seamIn + .2));
    if (t >= T.seamIn) hookCard(g, t, seamK, { still: true });
    if (POSTERMODE || t < T.shownCut) { var o = POSTERMODE ? 0 : seg(t, T.shownCut - .12, T.shownCut); titleTop(g, t, 1 - o, 0); return; }
    if (t >= T.seamIn) titleTop(g, t, seamK, 0);
  }
  /* CAPTIONS: navy tape near the top of the safe box, phrase by phrase (hook and end have their own boards) */
  var BREAK = { shown: ["rockstar's"] }, SPLIT = {};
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
  var STRESS = [], CAPY = 335, CUTS = [];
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
     ===================================================================================================== */
  var POSTERMODE = false, STAGEC = '#121a19';
  function stage(g) { g.fillStyle = STAGEC; g.fillRect(0, 0, W, H); }
  function railClip(g) { g.beginPath(); if (LIVE2.clip) g.rect(-40, 0, W + 80, BY1 + 20); else g.rect(-500, -500, 2080, BY1 + 520); g.clip(); }
  function plateLayer(g, t) {
    var u = CLIP.activePlate(t);
    if (!u) return;
    var k = seg(t, u.t0, u.t0 + .2) * (1 - seg(t, u.t1 - .2, u.t1));
    var dx = -50 * seg(t, u.t0, u.t1);
    g.save(); g.globalAlpha = k; g.translate(dx, 0); CLIP.plate(g, t, -30, 0, W + 110, H, { dim: u.clip === 'home' ? .42 : .64, blur: u.clip === 'home' ? 3 : 5 }); g.restore();
  }
  function frame(g, t) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    stage(g);
    if (LIVE2.bg) { g.drawImage(BG, 0, 0); plateLayer(g, t); rail(g, t); }
    g.save(); railClip(g);
    props(g, t); g.restore();
    if (!POSTERMODE && LIVE.text) { captions(g, t); }
    if (LIVE2.bg) ticketPull(g, t);
    if (LIVE.grain && NOISE && LIVE2.bg) { g.globalAlpha = .05; g.globalCompositeOperation = 'overlay'; var o = Math.floor(t * 24) * 37 % 256; g.fillStyle = g.createPattern(NOISE, 'repeat'); g.translate(-o, -o); g.fillRect(o, o, W, H); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  }
  function TEXTS(t) {
    var o = [];
    function Tx(id, text, a, b) { if (t >= a && t < b) o.push({ id: id, text: text, x0: 0, y0: 0, x1: 0, y1: 0 }); }
    var w0 = WIPES[0].t, w1 = WIPES[1].t;
    Tx('q', '30,000 CALORIES?', 0, T.shownCut); Tx('q', '30,000 CALORIES?', T.seamIn + .1, DUR + 1);
    Tx('gta', 'GTA 6', .5, T.shownCut);
    Tx('tag', rate(U.hook), .5, T.shownCut);
    Tx('tc', '7:34', T.shownCut + .1, T.roomCut - .15);
    Tx('tvad', 'TV AD', T.tvW + .06, T.roomCut - .15);
    Tx('jas', "JASON'S TV", T.roomCut + .05, T.creCut + .15);
    Tx('nat', 'NATURE SHOW?', T.natW + .1, w0 - .15);
    /* DEER / RABBITS / RIVER: one-word chips on the spoken (and caption-highlighted) word, each beside its subject; the three
       words come 0.6-0.8 s apart, so none can hold readcheck's 1.8 s by its subject: left out on purpose (jury r1 fix 2) */
    Tx('sl', 'SLICE', T.sl1 + .1, T.cardCut - .1); Tx('af', 'AFTER', T.sl2 + .1, T.cardCut - .1);
    Tx('frz', 'FREEZE', T.cardCut + .73, T.labelW + .36);
    Tx('lab1', 'CALORIES', T.labelW + .2, T.rdrCut); Tx('lab2', '30,000', T.labelW + .2, T.rdrCut);
    Tx('ours2', 'OUR DRAWING', T.rdrCut + .2, w1 - .02);
    Tx('fans', 'FANS SAY', T.fansW + .1, w1 - .02);
    Tx('leg', '1 BEND · 2 ROCKS · 3 TREE', T.fieldW + .4, w1 - .02);
    Tx('rd', 'RED DEAD 2?', T.redW + .1, w1 - .02);
    Tx('vgc', 'VIA VGC · AUG 28 2026', T.fansW + .3, w1 - .02);
    Tx('rsn1', 'ROCKSTAR', T.rsW + .1, w1 - .02); Tx('rsn2', "HASN'T SAID", T.rsW + .1, w1 - .02);
    Tx('om', 'OUR MATH', w1 + .2, T.endCut - .15);
    Tx('div', '30,000 ÷ 2,000', T.twoW + .1, T.endCut - .15);
    Tx('fda', 'A DAY · FDA GUIDE', T.twoW + .3, T.endCut - .15);
    Tx('days', '= 15 DAYS', T.fifW + .1, T.seamIn);
    Tx('fin1', 'COULD YOU', T.endCut + .12, T.seamIn + .1); Tx('fin2', 'FINISH IT?', T.endCut + .12, T.seamIn + .1);
    return o;
  }

  /* ---------- times, clips and sound events, all from the voice ---------- */
  /* the aligner's word starts can sit early; snap to the voice-activity onset nearest after */
  function vOn(t, win) { var best = t; if (window.VAD) for (var i = 0; i < window.VAD.length; i++) { var a = window.VAD[i][0]; if (a >= t - .05 && a <= t + (win || .6)) { best = a; break; } } return best; }
  function initTimes() {
    T.pay = at('hook', '30000'); T.ring30 = T.pay + .3;
    T.shownCut = start('shown') - .08; T.tvW = at('shown', 'ad'); T.extW = at('shown', 'playing'); T.jasW = at('shown', 'jasons');
    T.natCut = start('nature') - .08; T.natW = at('nature', 'nature');
    /* the ticket is ripped off Jason's TV on "TV"; no earlier, so the footage run room -> creatures -> river stays under 5 s */
    T.roomCut = Math.max(lastw('shown') + .3, start('stack') - .08 - 4.96);
    T.deerW = vOn(at('nature', 'deer'), .7); T.creCut = T.deerW - .32; T.rabW = vOn(at('nature', 'rabbits'), .2); T.rivW = at('nature', 'river'); T.rivCut = at('nature', 'a', 1) - .02;
    var w0 = start('stack') - .06, hold0 = .38;
    T.stackIn = w0 + .04 + hold0; T.sl1 = vOn(at('stack', 'slice'), .2); T.sl2 = at('stack', 'after'); T.sl3 = at('stack', 'slice', 1); T.cutW = at('stack', 'open');
    T.cardCut = start('card') - .08; T.boxW = at('card', 'box'); T.calW = at('card', '30000'); T.labelW = T.calW + .05;
    T.rdrCut = start('rdr') - .03; T.fansW = vOn(at('rdr', 'fans'), .2); T.fieldW = at('rdr', 'field'); T.redW = at('rdr', 'red'); T.rsW = at('rdr', 'rockstar') - .3;
    var w1 = start('math') - .06, hold1 = .1;
    T.twoW = at('math', '2000'); T.fifW = at('math', 'fifteen'); T.daysW = at('math', 'days'); T.plate0 = T.twoW + .5; T.plateDt = (T.fifW - .1 - T.plate0) / 15;
    T.endCut = start('end') - .62; T.finW = at('end', 'finish');
    T.seamIn = DUR - .3;
    WIPES = [{ t: w0, hold: hold0 }, { t: w1, hold: hold1 }];
    CLIP.reset();
    var hs = Math.floor(2.1 / T.shownCut * 100) / 100;
    U.hook = CLIP.use('lasso', 0, T.shownCut, { from: 0, speed: hs, zoom: [1, 1], note: 'hook: An Extended Look 7:55.00-7:57.1 slowed (rate on the tag): the finished stack, a lasso ties it; under 30,000 CALORIES? with GTA 6 chip' });
    U.inset = CLIP.use('card', T.pay - .12, T.shownCut, { from: .9, freeze: 0, zoom: [1, 1], note: "hook payoff: the ad's real end card frozen at 7:58.40, cropped to ONLY 30,000 CALORIES, the 30,000 ringed, tagged AD END CARD" });
    U.tv = CLIP.use('tvnature', T.roomCut, T.creCut, { from: 0, speed: 1, zoom: [1, 1], note: "Jason's TV in his living room (wallpaper, lamp, vase in frame) as the ad starts, 7:34.2: the nature-show opening on the in-game TV; JASON'S TV and NATURE SHOW? chips, push toward the screen" });
    U.cre = CLIP.use('creatures', T.creCut, T.rivCut, { from: .33, speed: 1, zoom: [1, 1], note: 'nature: deer and rabbits close up (7:47.9), DEER ringed + chip on "deer", both rabbits ringed + RABBITS chip on "rabbits"' });
    U.riv = CLIP.use('river', T.rivCut, w0 - .02, { from: .05, speed: 1, zoom: [1, 1], note: 'nature: "a river": the river on Jason\'s TV, out of the ad\'s order (7:41.5), water ringed, RIVER chip' });
    U.stack = CLIP.use('stack', T.stackIn, T.cutW, { from: .35, speed: 1, zoom: [1, 1], note: 'stack: meat slices drop onto the bun (7:51.35); SLICE / AFTER / SLICE chips pile up on the stressed words' });
    U.card = CLIP.use('card', T.cardCut, T.labelW + .3, { from: 0, freeze: .72, zoom: [1, 1], note: "card: the ad's end card building (7:57.50), FREEZE at 7:58.22; BOX MEAL and 30,000 ringed; cropped left of the fries box" });
    U.seam = CLIP.use('lasso', T.seamIn, DUR + .02, { from: 0, freeze: 0, zoom: [1, 1], note: 'loop seam: the frame-0 frame of the stack returns under 30,000 CALORIES?' });
    CLIP.use('home', T.shownCut, T.roomCut + .2, { plate: true, from: 0, speed: Math.min(1, 1.65 / (T.roomCut + .2 - T.shownCut)), zoom: [1.08, 1.0], focus: [.3, .5], note: 'background plate: Jason walks into his living room toward the TV (7:23.6), lightly dimmed under our order ticket' });
    CLIP.use('watch', T.rdrCut, w1 - .02, { plate: true, from: 0, speed: Math.min(1, 4.1 / (w1 - .02 - T.rdrCut)), zoom: [1.08, 1.0], focus: [.1, .5], note: "background plate: Jason's living room, lamp, flamingo wallpaper and the edge of his TV before the ad (7:30), dimmed under our postcard" });
    /* sound: hits in the voice's pauses where there is one, else quiet under the words (measured on the mix) */
    G('h0', .02, 'thud', .1, .8, .02);
    U_('gta', .35, 'tick', .4);
    U_('inz', T.pay - .14, 'zip', .4);
    U_('bell', T.ring30, 'ding', .6);
    G('sc', T.shownCut, 'thud', .2, .6, .02);
    U_('tv', T.tvW, 'stamp', .45);
    U_('ext', T.extW, 'tick', .4);
    G('rip', T.roomCut - .24, 'zip', .2, .6, .02); G('room', T.roomCut + .02, 'thud', .15, .55, .02);
    U_('nat', T.natW, 'tick', .4);
    G('cre', T.creCut, 'zip', .25, .6, .02);
    U_('deer', T.deerW, 'tick', .45); U_('rab', T.rabW, 'tick', .45); U_('riv', T.rivCut, 'tick', .4);
    U_('w0', w0 - .22, 'zip', .5);
    G('si', T.stackIn, 'thud', .2, .5, .02);
    U_('sl1', T.sl1, 'thud', .4); U_('sl2', T.sl2, 'thud', .4); U_('sl3', T.sl3, 'thud', .4);
    for (var i = 0; i < 7; i++) { var ts = T.cutW + .08 + i * .1 + .1; if (ts < T.cardCut - .05) U_('slap' + i, ts, 'tick', .35); }
    G('cc', T.cardCut, 'thud', .2, .7, .02);
    U_('box', T.boxW, 'tick', .4);
    U_('cal', T.calW, 'ding', .55);
    U_('lab', T.labelW + .3, 'stamp', .45);
    G('rc', T.rdrCut, 'thud', .2, .7, .02);
    U_('fans', T.fansW, 'stamp', .4);
    U_('pin1', T.fieldW, 'tick', .35); U_('pin2', T.fieldW + .15, 'tick', .35); U_('pin3', T.fieldW + .3, 'tick', .35);
    U_('red', T.redW, 'slam', .45);
    G('rs', T.rsW, 'stamp', .3, .8, .02);
    G('w1', w1 - .22, 'zip', .25, .8, .02);
    U_('two', T.twoW, 'tick', .4);
    for (var j = 0; j < 15; j += 2) U_('pl' + j, T.plate0 + j * T.plateDt, 'tick', .3);
    U_('fif', T.fifW, 'slam', .45);
    G('ec', T.endCut, 'thud', .2, .7, .02);
    U_('drop', T.endCut + .5, 'thud', .4);
    G('seam', T.seamIn, 'thud', .15, .6, .02);
    CUTS = [T.shownCut, T.roomCut, w0, T.cardCut, T.rdrCut, w1, T.endCut];
    STRESS = [at('shown', 'ad'), at('shown', 'tv'), at('nature', 'nature'), at('nature', 'deer'), at('nature', 'rabbits'), at('stack', 'meat'), at('stack', 'slice'), at('card', 'prairie'), at('card', '30000'), at('rdr', 'fans'), at('rdr', 'red'), at('rdr', 'hasnt'), at('math', 'fifteen')];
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
    /* the time bonus: a small two-tone bell, short */
    function ding(t, g) { osc2('sine', 1568, t, t + .3, [[t, 0], [t + .003, .16 * g], [t + .26, 0]], .1); osc2('sine', 2349, t + .045, t + .3, [[t + .045, 0], [t + .048, .12 * g], [t + .28, 0]], -.1); tick(t, g * .6, 4200); }
    /* the target pull: a trolley zipping along the wire, then a paper flap */
    function zip(t, g) { nband(t, t + .24, 900, 3400, .02 * g, .12 * g, 3, 0); nband(t + .2, t + .26, 500, 300, .14 * g, .01 * g, .9); }
    function pen(t, g) { for (var k = 0; k < 9; k++) nband(t + k * .05, t + k * .05 + .04, 2400 + 300 * Math.sin(k), 3200, .05 * g, .02 * g, 2.5); }
    function stampS(t, g) { thud(t, g * 1.1); nband(t, t + .05, 2500, 1500, .3 * g, .02 * g, 1.1); tick(t, g, 2000); }
    function slam(t, g) { thud(t, g); tick(t, g, 1800); nband(t, t + .04, 3000, 2000, .2 * g, .02 * g, 1); }
    var LEVEL = { zip: 6, thud: 3, tick: 2, stamp: 3, slam: 3, pen: 2, ding: 3 };
    /* trims (dB), measured on the final mix against the neighbouring words (50 ms RMS peak); target every hit 6-14 dB under the words */
    var TRIM = window.SFX_TRIM || {gta: 7, ext: 7, nat: 7, deer: 7, rab: 7, riv: 7, box: 7, pin1: 7, pin2: 7, pin3: 7, two: 7, slap0: 7, slap1: 7, slap2: 7, slap3: 7, slap4: 7, slap5: 7, slap6: 7, pl0: 7, pl2: 7, pl4: 7, pl6: 7, pl8: 7, pl10: 7, pl12: 7, pl14: 7, inz: 4, w0: 10, bell: -7, cal: -8, tv: -14, lab: -15, fans: -15, red: -13, rs: -20, sl1: -9, sl2: -9, sl3: -9, drop: -10, sc: -1, nc: -3, cc: -6, rc: -7, ec: -5, seam: -8, fif: -10};
    var TYPE_DB = { zip: -8, thud: -12, tick: -10, stamp: -6, slam: -8, pen: -10, ding: -8 };
    EV.forEach(function (e) {
      var g = (e.g == null ? 1 : e.g) * (LEVEL[e.type] || 1) * Math.pow(10, ((TRIM[e.id] || 0) + (TYPE_DB[e.type] || 0)) / 20);
      ({ zip: zip, thud: thud, tick: tick, stamp: stampS, slam: slam, pen: pen, ding: ding })[e.type](e.t, g);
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
    return Promise.all([CLIP.load('clips.json')].concat(fonts.map(function (f) { return document.fonts.load(f, 'Aa0?“…→+&\'×·–'); }))).then(function () { return document.fonts.ready; }).then(function () {
      BG = buildBG(); EV.length = 0; initTimes();
      window.FILM.POSTER = 1.85 + 1 / 120;
      window.FILM.SHOTS = [
        { id: 'hook', name: 'GTA 6: 30,000 calories?', t0: 0, t1: start('shown') },
        { id: 'shown', name: 'A TV ad, 7:34', t0: start('shown'), t1: start('nature') },
        { id: 'nature', name: 'A nature show', t0: start('nature'), t1: start('stack') },
        { id: 'stack', name: 'Slice after slice', t0: start('stack'), t1: start('card') },
        { id: 'card', name: 'The end card', t0: start('card'), t1: start('rdr') },
        { id: 'rdr', name: 'Fans say: Red Dead 2', t0: start('rdr'), t1: start('math') },
        { id: 'math', name: '15 days of food', t0: start('math'), t1: start('end') },
        { id: 'end', name: 'Could you finish it?', t0: start('end'), t1: DUR }];
      window.READY = true;
    });
  }
  window.FILM = { bare: function () { ctx.setTransform(1, 0, 0, 1, 0, 0); stage(ctx); }, W: W, H: H, DUR: DUR, POSTER: 0, SLUG: 'gta-calories', SHOTS: [], init: init, render: render, frame: frame, LIVE: LIVE, LIVE2: LIVE2, T: T, GT: GT };
  window.BOUNDS_RUN = function (step) {
    BOUNDS = []; var o = {};
    for (var t = 0; t <= DUR + 1e-6; t += step || 1 / 15) { CURT = t; POSTERMODE = false; frame(ctx, t); }
    BOUNDS.forEach(function (b) { var r = o[b.text] || (o[b.text] = { text: b.text, from: b.t, to: b.t, x0: b.x0, x1: b.x1, y1: b.y1, n: 0 }); r.to = b.t; r.n++; r.x0 = Math.min(r.x0, b.x0); r.x1 = Math.max(r.x1, b.x1); r.y1 = Math.max(r.y1, b.y1); });
    BOUNDS = null; return Object.keys(o).map(function (k) { return o[k]; });
  };
  window.DUR = DUR; window.EV = EV; window.TEXTS = TEXTS; window.SCORE = SCORE; window.READY = false;
  window.render = function (t, s, sh, fps) { render(t, s, sh, fps); };
})();
