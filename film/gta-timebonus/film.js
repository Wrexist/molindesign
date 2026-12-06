/* "GTA 6: the clock went up?": Delta, VIDEO-PLAN format 5 on a format 7 find (an Extended Look detail, shown), slug gta-timebonus.
   Sources in BRIEF.md. In Rockstar's GTA VI: An Extended Look, 18:31.3-18:34.7, a target course HUD reads TARGETS REMAINING over a
   countdown clock. The clock runs down (35.12 -> 33.69), then on HIT / TIME BONUS it jumps up about 5 s, three times
   (33.69 -> 38.64, 38.15 -> 43.12, 42.02 -> 46.98); after 3.3 s of play (99 frames) it shows 46.82, more than at the start.
   Never claimed: that every hit adds time, that it is exactly 5 s, what INSTANT KNOCKDOWN or 00:30.000 mean, who the player is,
   the place's or activity's name, what happens at 00:00.
   Pure function of t. Contract: window.FILM, DUR, render(t), READY, EV, TEXTS(t), SCORE(ctx). Engine from gta-slimjim;
   the set (a firing-range back wall), the target pull, the HUD zoom panel, the tally and the time tape are this film's own. */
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
     THE SET: a firing-range back wall. Painted cinder blocks (range blue-grey) under a timber baffle, a carrier wire with
     small paper silhouette targets riding left on trolleys, a row of sandbags and a packed-sand floor with a yellow firing
     line. Flat, hand-built; echoes the course in the source (sandbags, paper targets) without copying its houses.
     Native move: THE TARGET PULL. A full-height paper target sheet (manila, black silhouette, score rings, three punched
     holes) zips in on the carrier from the right, covers the frame, and zips off to the left. Two only.
     OUR DRAWING (tick, result, end): the time tape, a strip of paper whose length is the time on the clock (30-50 s ruler);
     the real HUD values only, slammed, never rolled.
     ===================================================================================================== */
  var BLOCK = '#3a4656', MORTAR = '#222a35', TIMBER = '#6b4a2e', SAND = '#7a674b', BAG = '#9a8866', MANILA = '#ead9ad', SIL = '#1c1b1f', TAPE = '#f3e6c4';
  function buildBG() {
    var c = mk(W, H), g = c.getContext('2d'), r = mulberry(1831);
    g.fillStyle = '#151a21'; g.fillRect(0, 0, W, H);
    /* cinder blocks, 120 x 60, staggered */
    for (var row = 0; row * 62 < 1160; row++) {
      var y = row * 62 + 4, off = row % 2 ? -60 : 0;
      for (var x = off; x < W; x += 122) {
        var v = (r() - .5) * 14; g.fillStyle = 'rgb(' + (58 + v) + ',' + (70 + v) + ',' + (86 + v) + ')';
        g.fillRect(x, y, 120, 60);
        g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(x, y, 120, 3);
        g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x, y + 56, 120, 4);
      }
    }
    for (var k = 0; k < 5000; k++) { g.fillStyle = r() < .5 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.12)'; g.fillRect(r() * W, r() * 1160, 1 + r() * 2, 1 + r() * 2); }
    var sh = g.createLinearGradient(0, 0, 0, 1160); sh.addColorStop(0, 'rgba(0,0,0,.35)'); sh.addColorStop(.5, 'rgba(0,0,0,.2)'); sh.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = sh; g.fillRect(0, 0, W, 1160);
    /* timber baffle with bolts */
    g.fillStyle = TIMBER; g.fillRect(0, 70, W, 70); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(0, 70, W, 4); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(0, 136, W, 8);
    for (var gx = 0; gx < W; gx += 7) { g.fillStyle = 'rgba(0,0,0,' + (.05 + r() * .08) + ')'; g.fillRect(gx, 74, 2, 62); }
    for (var bx = 40; bx < W; bx += 180) { disc(g, bx, 105, 8, '#3b2c1e'); disc(g, bx, 105, 4, '#9b9ea3'); }
    /* sandbags along the foot of the wall */
    g.fillStyle = MORTAR; g.fillRect(0, 1160, W, 30);
    for (var s = 0; s < 2; s++) for (var sx = -40 + s * 60; sx < W + 60; sx += 120) {
      var sy = 1150 - s * 44; rr(g, sx, sy, 116, 50, 22); g.fillStyle = s ? '#a8967a' : BAG; g.fill();
      g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 3; g.stroke(); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(sx + 12, sy + 36, 92, 6);
    }
    /* packed-sand floor and the firing line */
    g.fillStyle = SAND; g.fillRect(0, 1200, W, H - 1200);
    for (var k2 = 0; k2 < 6000; k2++) { var yy = 1200 + r() * (H - 1200); g.fillStyle = r() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.16)'; g.fillRect(r() * W, yy, 1 + r() * 2, 1 + r() * 2); }
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 1200, W, 14);
    g.fillStyle = SUN; g.fillRect(0, 1560, W, 14); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 1574, W, 5);
    var vg = g.createRadialGradient(510, 900, 420, 510, 900, 1300); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.45)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    return c;
  }
  /* a small paper silhouette target on a trolley clip */
  function paperTarget(g, x, y, s, ang) {
    g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, s);
    g.fillStyle = '#9b9ea3'; g.fillRect(-14, -8, 28, 14); g.fillStyle = '#5e6168'; g.fillRect(-3, 6, 6, 14);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-46, 26, 100, 140);
    g.fillStyle = MANILA; g.fillRect(-50, 20, 100, 140);
    g.fillStyle = SIL; g.beginPath(); g.arc(0, 58, 16, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(-36, 150); g.quadraticCurveTo(-34, 82, 0, 78); g.quadraticCurveTo(34, 82, 36, 150); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(234,217,173,.5)'; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 112, 14, 20, 0, 0, TAU); g.stroke();
    g.restore();
  }
  function range(g, t) {
    /* the carrier wire and its targets, riding left */
    g.strokeStyle = '#8c9097'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 196); g.lineTo(W, 196); g.stroke();
    /* the targets stay off the hook's headline: they ride in after the hook and leave before the seam */
    var ra = T.shownCut == null ? 0 : seg(t, T.shownCut, T.shownCut + .4) * (1 - seg(t, T.seamIn - .3, T.seamIn));
    if (ra <= 0) return;
    g.save(); g.globalAlpha *= ra;
    var off = (t * 46) % 330;
    for (var x = W + 330 - off; x > -200; x -= 330) {
      var i = Math.round((x + off) / 330), ang = .05 * Math.sin(TAU * t / 1.9 + i * 1.3);
      paperTarget(g, x, 196, .9, ang);
    }
    g.restore();
  }

  /* ---------- the target pull (native move): a full-height paper target zips in on the carrier from the right, covers,
     zips off to the left ---------- */
  function bigTarget(g, x0, t) {
    var w = W + 120, top = -10, h = H + 20;
    g.save(); g.translate(x0, 0);
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(-26, top, 26, h);
    g.fillStyle = MANILA; g.fillRect(0, top, w, h);
    /* score rings and a big silhouette */
    var cx = w / 2, cy = 980;
    g.fillStyle = SIL; g.beginPath(); g.arc(cx, 640, 170, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(cx - 470, H); g.quadraticCurveTo(cx - 450, 900, cx, 860); g.quadraticCurveTo(cx + 450, 900, cx + 470, H); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(234,217,173,.55)'; g.lineWidth = 6;
    [90, 180, 270, 360].forEach(function (rr0) { g.beginPath(); g.ellipse(cx, cy + 120, rr0 * .8, rr0, 0, 0, TAU); g.stroke(); });
    /* three punched holes, torn paper edge */
    [[cx - 40, 1060], [cx + 70, 1150], [cx - 10, 1230]].forEach(function (p) { disc(g, p[0], p[1], 17, '#d9c18a'); disc(g, p[0], p[1], 12, '#0d0c0e'); });
    /* the trolley clip at the top */
    g.fillStyle = '#9b9ea3'; g.fillRect(cx - 60, 0, 120, 40); g.fillStyle = '#5e6168'; g.fillRect(cx - 12, 40, 24, 30);
    g.restore();
  }
  function targetPull(g, t) {
    for (var i = 0; i < WIPES.length; i++) {
      var c = WIPES[i].t, hold = WIPES[i].hold || 0;
      if (t < c - .24 || t >= c + .34 + hold) continue;
      var x0 = t < c ? lerp(W + 40, 0, eio(seg(t, c - .24, c - .02))) - 60 : lerp(-60, -(W + 260), eio(seg(t, c + .04 + hold, c + .32 + hold)));
      bigTarget(g, x0, t);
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
  var SCENE = { x: 50, y: 490, w: 980, h: 540 }, CLOCKB = { x: 50, y: 1066, w: 980, h: 330 };
  var T = {}, U = {}, BG, NOISE, WIPES = [], COURSE_GAP = null;
  /* where things are in the source frames (1920 x 1080), read off full-res frames (BRIEF F2-F6) */
  var CLK = [1826, 973, 122, 40];                          /* the countdown clock, 00:SS.hh */
  var CNT = [1838, 922, 104, 38], N12 = [1862, 922, 36, 30]; /* the "8 / 12" box and its 12 */
  var HIT1 = [1050, 478, 46, 24], TB1 = [1088, 540, 118, 26]; /* jump1: HIT and TIME BONUS beside the target */
  var TB2 = [1131, 548, 206, 52], TB3 = [1132, 518, 206, 48]; /* jump2 / jump3: TIME BONUS / INSTANT KNOCKDOWN */
  var TGT = [[963, 530, 70, 84], [1209, 537, 44, 60], [1305, 517, 64, 78]];  /* paper targets in the first shot */
  var CLOCKV = [1825, 973, 210], HUDV = [1702, 930, 400]   /* two rows: TARGETS REMAINING + the clock; 00:30.000 stays out, never half-cut (jury r1) */;

  function mmss(s) { var m = Math.floor(s / 60), r = s - m * 60; return m + ':' + (r < 10 ? '0' : '') + r.toFixed(2).replace(/0$/, ''); }
  function rate(u) { return u.speed.toFixed(2) + '× SLOW-MO'; }
  /* a crop that may run past the source edge (the HUD sits in the corner); the rest is HUD-dark */
  function cropFree(g, u, t, box, cx, cy, sw) {
    var img = CLIP.frameAt(u, Math.min(t, u.t1 - 1e-3)).img, k = img.naturalWidth / 1920, sh = sw * box.h / box.w, sx = cx - sw / 2, sy = cy - sh / 2;
    g.save(); rr(g, box.x, box.y, box.w, box.h, 14); g.clip(); g.fillStyle = '#1b1d22'; g.fillRect(box.x, box.y, box.w, box.h);
    var vx = Math.max(0, sx), vy = Math.max(0, sy), vw = Math.min(1920, sx + sw) - vx, vh = Math.min(1080, sy + sh) - vy;
    g.filter = 'brightness(1.05) contrast(1.06)';
    g.drawImage(img, vx * k, vy * k, vw * k, vh * k, box.x + (vx - sx) / sw * box.w, box.y + (vy - sy) / sh * box.h, vw / sw * box.w, vh / sh * box.h);
    g.filter = 'none'; g.restore();
    return function (px, py) { return [box.x + (px - sx) / sw * box.w, box.y + (py - sy) / sh * box.h]; };
  }
  /* a magnifier mark on the clock panel's corner: says "zoomed", without words */
  function loupeMark(g, x, y) {
    g.save(); g.lineWidth = 7; g.strokeStyle = SUN; g.beginPath(); g.arc(x, y, 20, 0, TAU); g.stroke();
    g.lineCap = 'round'; g.lineWidth = 9; g.beginPath(); g.moveTo(x + 15, y + 15); g.lineTo(x + 32, y + 32); g.stroke();
    g.lineWidth = 4; g.beginPath(); g.moveTo(x - 9, y); g.lineTo(x + 9, y); g.moveTo(x, y - 9); g.lineTo(x, y + 9); g.stroke(); g.restore();
  }
  function clockPanel(g, u, t, sw, o) {
    o = o || {}; var B = o.box || CLOCKB;
    frameBox(g, B, { edge: SUN });
    var map = cropFree(g, u, t, B, o.cx || CLOCKV[0], CLOCKV[1], sw || CLOCKV[2]);
    loupeMark(g, B.x + 50, B.y + 48);
    return map;
  }
  function tally(g, t, n, x, y) {
    for (var i = 0; i < 3; i++) {
      var bx = x + i * 66, k = n[i] == null ? 0 : seg(t, n[i], n[i] + .15);
      rr(g, bx, y, 52, 52, 8); g.fillStyle = 'rgba(18,19,24,.85)'; g.fill(); g.lineWidth = 4; g.strokeStyle = CREAM; g.stroke();
      if (k > 0) {
        g.save(); g.strokeStyle = SUN; g.lineWidth = 9; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
        var p = eo(k); g.moveTo(bx + 11, y + 27); g.lineTo(bx + 11 + 11 * Math.min(1, p * 2), y + 27 + 12 * Math.min(1, p * 2));
        if (p > .5) g.lineTo(bx + 22 + 20 * (p - .5) * 2, y + 39 - 28 * (p - .5) * 2);
        g.stroke(); g.restore();
      }
    }
  }

  function titleTop(g, t, k, chipK) {
    var nr = NOREC;
    if (chipK > 0) { NOREC = nr || chipK < .999; g.save(); g.globalAlpha *= chipK; chip(g, 'GTA 6', CX, 134, 70, SUN, INK, { rot: -.04 }); g.restore(); }
    if (k > 0) {
      NOREC = nr || k < .999; g.save(); g.globalAlpha *= k; var sc = lerp(1.06, 1, eo(k));
      g.translate(CX, 290); g.scale(sc, sc); T2(g, 'THE CLOCK', 0, 0, 132, { col: CREAM, max: 820, stroke: 12, scol: '#121318' });
      g.translate(0, 122); T2(g, 'WENT UP?', 0, 0, 132, { col: SUN, max: 820, stroke: 12, scol: '#121318' }); g.restore();
    }
    NOREC = nr;
  }
  /* hook: the real shot at 0.10x, scene above, the clock zoomed below; the clock ticks 33.77 -> 33.69, then jumps to 38.64 */
  function hookCard(g, t, u, k, o) {
    if (k <= 0) return; o = o || {}; var nr = NOREC; NOREC = nr || k < .999;
    var p = o.still ? 0 : eio(seg(t, 0, 2.6));
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1);
    frameBox(g, SCENE);
    /* jury r1: a tight crop on the action (target, hit marker, HIT, TIME BONUS) so the game's own labels read */
    var map = crop(g, u, t, SCENE, lerp(990, 1010, p), lerp(590, 575, p), lerp(660, 560, p), { br: 1.06, smooth: true });
    /* the flip punches the HUD card: 1.08x in 4 frames, back over 0.3 s */
    var pk = o.still ? 0 : t < T.flipH ? 0 : t < T.flipH + 4 / 30 ? eo(seg(t, T.flipH, T.flipH + 4 / 30)) : 1 - eio(seg(t, T.flipH + 4 / 30, T.flipH + .43));
    var pcx = CLOCKB.x + CLOCKB.w / 2, pcy = CLOCKB.y + CLOCKB.h / 2;
    g.save(); g.translate(pcx, pcy); g.scale(1 + .08 * pk, 1 + .08 * pk); g.translate(-pcx, -pcy);
    var mapC = clockPanel(g, u, t, lerp(210, 196, p));
    if (!o.still) ringE(g, mapC, CLK, seg(t, T.flipH, T.flipH + .2), SUN, 10, 26);
    g.restore();
    if (!o.still) {
      ringE(g, map, TB1, seg(t, T.flipH + .12, T.flipH + .32), SUN, 8, 16);
      stamp(g, '+4.95 S', 770, CLOCKB.y + 52, 58, t, T.flipH + .04, SUN, INK, .03);
    }
    if (o.credit) {
      g.save(); g.globalAlpha *= o.credit; CLIP.credit(g, u, 112, SCENE.y + 46, '700 30px "Geist Mono", monospace');
      tag(g, rate(u), SCENE.x + 52, SCENE.y + SCENE.h - 40, { col: SUN, px: 34 }); g.restore();
    }
    g.restore(); NOREC = nr;
  }
  function hookBeat(g, t) {
    if (t >= T.shownCut) return;
    var out = seg(t, T.shownCut - .12, T.shownCut);
    g.save(); g.globalAlpha *= 1 - out; hookCard(g, t, U.hook, 1, { credit: seg(t, .4, .55) }); g.restore();
  }

  /* shown: a paper target sheet hung on the carrier, printed with the source; 18:31 is on it from its first frame */
  function shownBeat(g, t) {
    if (t < T.shownCut || t >= T.courseCut) return;
    var k = eo(seg(t, T.shownCut, T.shownCut + .3)), out = seg(t, T.courseCut - .12, T.courseCut), nr = NOREC; NOREC = nr || k < .999 || out > 0;
    /* jury r1: the sheet swings on its clips (+-3 deg, damped over 1.2 s, then a slow sway) while the frame pushes 1.0 -> 1.06 */
    var ls0 = t - T.shownCut, X = 180, w = 720, h = 880, Y = 500 + 160 * (1 - k);
    var rot = .052 * Math.exp(-ls0 / .45) * Math.sin(TAU * ls0 / .95 + .6) + .012 * Math.sin(TAU * ls0 / 2.3) * seg(ls0, .4, 1.2);
    var push = lerp(1, 1.06, eio(seg(t, T.shownCut, T.courseCut)));
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1) * (1 - out);
    g.translate(CX, 900); g.scale(push, push); g.translate(-CX, -900);
    g.translate(CX, 196); g.rotate(rot); g.translate(-CX, -196);
    g.strokeStyle = '#8c9097'; g.lineWidth = 4; g.beginPath(); g.moveTo(X + 150, 196); g.lineTo(X + 150, Y); g.moveTo(X + w - 150, 196); g.lineTo(X + w - 150, Y); g.stroke();
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(X + 14, Y + 18, w, h);
    g.fillStyle = MANILA; g.fillRect(X, Y, w, h);
    [X + 150, X + w - 150].forEach(function (cx) { g.fillStyle = '#9b9ea3'; g.fillRect(cx - 26, Y - 12, 52, 30); });
    g.save(); g.beginPath(); g.rect(X, Y, w, h); g.clip();
    g.globalAlpha *= .16; g.fillStyle = SIL; g.beginPath(); g.arc(CX, Y + 430, 110, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(CX - 320, Y + h); g.quadraticCurveTo(CX - 300, Y + 600, CX, Y + 570); g.quadraticCurveTo(CX + 300, Y + 600, CX + 320, Y + h); g.closePath(); g.fill();
    g.restore();
    g.strokeStyle = 'rgba(28,27,31,.35)'; g.lineWidth = 4; [120, 220, 320].forEach(function (r0) { g.beginPath(); g.arc(CX, Y + 560, r0, 0, TAU); g.stroke(); });
    M2(g, 'ROCKSTAR', CX, Y + 92, 44, { align: 'center', ls: 8, col: INK });
    T2(g, 'EXTENDED LOOK', CX, Y + 190, 100, { col: INK, max: 640 });
    g.fillStyle = INK; g.fillRect(X + 60, Y + 262, w - 120, 6);
    g.save(); g.translate(CX, Y + 540); var ss = kn(t, T.tcW, .1); g.scale(ss, ss); T2(g, '18:31', 0, 0, 250, { col: RED, st: 'normal' }); g.restore();
    /* a punched hole lands beside the time on "in" */
    var hk = seg(t, T.inW, T.inW + .08);
    if (hk > 0) { disc(g, X + w - 120, Y + 760, 22 * eo(hk), '#d9c18a'); disc(g, X + w - 120, Y + 760, 15 * eo(hk), '#0d0c0e'); }
    g.restore(); NOREC = nr;
  }

  /* course: the first frames of the shot, 18:31.3 on, slowed (rate on the tag): the paper targets ringed, the HUD's 12, the clock */
  function courseBeat(g, t) {
    if (t < T.courseCut || t >= WIPES[0].t + .02) return;
    var u = U.course, k = eo(seg(t, T.courseCut, T.courseCut + .2)), p = eio(seg(t, T.courseCut, WIPES[0].t)), nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1); var sc = lerp(.94, 1, k); g.translate(CX, 960); g.scale(sc, sc); g.translate(-CX, -960);
    frameBox(g, SCENE);
    var map = crop(g, u, t, SCENE, lerp(1150, 1190, p), 560, lerp(1100, 1000, p), { br: 1.06, smooth: true });
    TGT.forEach(function (r, i) { ringE(g, map, r, seg(t, T.tgtW + i * .07, T.tgtW + i * .07 + .2), SUN, 6, 10); });
    CLIP.credit(g, u, 112, SCENE.y + 46, '700 30px "Geist Mono", monospace');
    var tagW = tag(g, mmss(srcFrame(u, T.courseCut)) + ' · ' + rate(u), SCENE.x + 52, SCENE.y + SCENE.h - 40, { col: SUN, px: 34 });
    frameBox(g, CLOCKB, { edge: SUN });
    var mapC = cropFree(g, u, t, CLOCKB, HUDV[0], HUDV[1], HUDV[2]); loupeMark(g, CLOCKB.x + 50, CLOCKB.y + 48);
    var pulse12 = t >= T.twelveW && t < T.twelveW + .35 ? 1 - seg(t, T.twelveW, T.twelveW + .35) : 0;
    var r12 = ringE(g, mapC, N12, seg(t, T.tgtIn, T.tgtIn + .2), pulse12 > 0 ? CREAM : SUN, 7 + 4 * pulse12, 10 + 8 * pulse12);
    var pc = t >= T.cdW && t < T.cdW + .35 ? 1 - seg(t, T.cdW, T.cdW + .35) : 0;
    ringE(g, mapC, CLK, seg(t, T.cdW - .05, T.cdW + .15), pc > 0 ? CREAM : SUN, 8 + 4 * pc, 16 + 8 * pc);
    g.restore();
    /* the chip sits at the right, above the 8 / 12 box, clear of the rate tag (>= 16 px), a short leader down to the ring */
    if (r12 && k > .999) { var cw12 = 290, cx12 = 775; COURSE_GAP = cx12 - cw12 / 2 - (SCENE.x + 52 + tagW);
      sticker(g, '12 TARGETS', cx12, 1068, 52, seg(t, T.tgtIn, T.tgtIn + .2), { lx: r12[0], ly: r12[1] - r12[3] / 2, rot: -.02, t: t, knock: T.twelveW }); }
    NOREC = nr;
  }

  /* ---------- the time tape (OUR DRAWING): paper whose length is the time on the clock; a ruler from 30 s ---------- */
  var TP = { x0: 130, x1: 890, v0: 30, v1: 50, y: 1230, h: 104 }   /* jury r1: lowered 150 px so the tape fills the lower band */, PPS = (TP.x1 - TP.x0) / (TP.v1 - TP.v0);
  var START = 35.12, VALS = [35.12, 33.69, 38.64, 38.15, 43.12, 42.02, 46.98, 46.82];
  function tx(v, pan) { return TP.x0 + (v - TP.v0 - (pan || 0)) * PPS; }
  function edgeA(x) { return clamp(Math.min(x - 110, 910 - x) / 40, 0, 1); }
  function drawTape(g, t, v, segs, pan, o) {
    o = o || {}; var y = TP.y, h = TP.h, ex = tx(v, pan);
    /* the ruler track */
    g.fillStyle = '#2b3038'; g.fillRect(0, y + h + 14, W, 56); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(0, y + h + 14, W, 3);
    for (var s = Math.floor(TP.v0 + pan) - 1; s <= TP.v1 + pan + 1; s++) {
      var x = tx(s, pan); if (x < -10 || x > W + 10) continue;
      g.fillStyle = CREAM; g.fillRect(x - 1.5, y + h + 14, 3, s % 5 === 0 ? 30 : 14);
      if (s % 5 === 0 && s >= 30) { var a = edgeA(x); if (a > 0) { g.save(); g.globalAlpha *= a; M2(g, String(s), x, y + h + 62, 30, { align: 'center', ls: 0, col: CREAM }); g.restore(); } }
    }
    /* the tape: from off-frame left to the time on the clock */
    g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(-20, y + 10, ex + 20, h);
    g.fillStyle = TAPE; g.fillRect(-20, y, ex + 20, h);
    g.fillStyle = RED; g.fillRect(-20, y + 8, ex + 20, 6); g.fillRect(-20, y + h - 14, ex + 20, 6);
    (segs || []).forEach(function (sg) {
      var a = tx(sg[0], pan), b = Math.min(tx(sg[1], pan), ex); if (b <= a) return;
      g.save(); g.beginPath(); g.rect(a, y, b - a, h); g.clip(); g.fillStyle = SUN; g.fillRect(a, y, b - a, h);
      g.strokeStyle = 'rgba(18,19,24,.25)'; g.lineWidth = 6; for (var hx = a - h; hx < b; hx += 22) { g.beginPath(); g.moveTo(hx, y + h); g.lineTo(hx + h, y); g.stroke(); }
      g.restore(); g.fillStyle = INK; g.fillRect(a - 2, y, 4, h);
    });
    /* the torn end and the NOW needle */
    g.fillStyle = INK; g.beginPath(); g.moveTo(ex, y - 26); g.lineTo(ex, y + h + 30); g.lineWidth = 6; g.strokeStyle = CORAL; g.stroke();
    g.fillStyle = CORAL; g.beginPath(); g.moveTo(ex - 18, y - 46); g.lineTo(ex + 18, y - 46); g.lineTo(ex, y - 22); g.closePath(); g.fill();
    /* START: dashed line at 35.12 */
    var sx = tx(START, pan);
    if (sx > 100 && sx < 920) {
      g.save(); g.setLineDash([14, 10]); g.lineWidth = 5; g.strokeStyle = CREAM; g.beginPath(); g.moveTo(sx, y - 70); g.lineTo(sx, y + h + 12); g.stroke(); g.restore();
      var sp = o.startPulse || 0, sa = clamp((sx - 170) / 40, 0, 1);
      g.save(); g.globalAlpha *= sa; g.translate(sx, y - 98); g.scale(1 + .15 * sp, 1 + .15 * sp); tag(g, 'START', 0, 0, { align: 'center', px: 34, col: CREAM }); g.restore();
    }
    return ex;
  }
  /* tick: the tape at 35.12 shortens to 33.69; the big number swaps on the spoken value, never rolls */
  function tickBeat(g, t) {
    if (t < WIPES[0].t || t >= T.jumpCut) return;
    var v = lerp(START, 33.69, eio(seg(t, T.runW, T.numW))), nr = NOREC;
    tag(g, 'OUR DRAWING', 100, 500, { col: CREAM });
    drawTape(g, t, v, [], 0);
    var big = t < T.numW ? '35.12' : '33.69', s = t < T.numW ? 1 : lerp(1.4, 1, eo(seg(t, T.numW, T.numW + .14))) * kn(t, T.numW + .14, .08);
    g.save(); g.translate(CX, 900); g.scale(s, s); T2(g, big, 0, 0, 245, { col: t < T.numW ? CREAM : SUN, st: 'normal', stroke: 10, scol: '#121318' }); g.restore();
    M2(g, 'ON THE CLOCK', CX, 715, 40, { align: 'center', ls: 6, col: CREAM });
    NOREC = nr;
  }

  /* jump: FREEZE on 33.69 with HIT ringed; on "time" the next frame: 38.64 and TIME BONUS; then the shot creeps on (rate on the tag) */
  function jumpBeat(g, t) {
    if (t < T.jumpCut || t >= WIPES[1].t + .02) return;
    var u = t < T.flipJ ? U.j1a : U.j1b, k = eo(seg(t, T.jumpCut, T.jumpCut + .2)), p = eio(seg(t, T.jumpCut, WIPES[1].t)), nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1); var sc = lerp(.94, 1, k) * (u === U.j1b ? kn(t, T.flipJ, .03) : 1); g.translate(CX, 960); g.scale(sc, sc); g.translate(-CX, -960);
    frameBox(g, SCENE);
    var map = crop(g, u, t, SCENE, lerp(1000, 1020, p), lerp(585, 560, p), lerp(620, 520, p), { br: 1.07, smooth: u === U.j1b });
    var ph = t >= T.hitW && t < T.hitW + .35 ? 1 - seg(t, T.hitW, T.hitW + .35) : 0;
    ringE(g, map, HIT1, seg(t, T.hitW - .05, T.hitW + .15) * (1 - seg(t, T.flipJ, T.flipJ + .15)), ph > 0 ? CREAM : SUN, 8 + 4 * ph, 12 + 8 * ph);
    ringE(g, map, TB1, seg(t, T.flipJ, T.flipJ + .2), SUN, 8, 14);
    CLIP.credit(g, u, 112, SCENE.y + 46, '700 30px "Geist Mono", monospace');
    tag(g, u === U.j1a ? 'FREEZE · ' + mmss(srcFrame(u, t)) : mmss(srcFrame(u, T.flipJ)) + ' · ' + rate(u), SCENE.x + 52, SCENE.y + SCENE.h - 40, { col: SUN, px: 34 });
    tally(g, t, [T.flipJ, null, null], 760, SCENE.y + SCENE.h - 72);
    /* jury r1: on "five" the clock card shortens, a mini time tape (ours) slides in under it and the +4.95 S piece
       travels down onto it as a yellow length: the lower band gets a moving landing */
    var sh = eio(seg(t, T.fiveW - .45, T.fiveW - .2)), cb = { x: CLOCKB.x, y: CLOCKB.y, w: CLOCKB.w, h: CLOCKB.h - 84 * sh };
    var swC = lerp(210, 200, p) * (1 + .3 * sh), mapC = clockPanel(g, u, t, swC, { box: cb, cx: CLOCKV[0] - 30 * sh });
    ringE(g, mapC, CLK, seg(t, T.flipJ, T.flipJ + .2), SUN, 10, 26 - 6 * sh);
    var fly0 = T.fiveW - .08, fly1 = T.fiveW + .27, fk = seg(t, fly0, fly1);
    if (sh > 0) miniTape(g, t, sh, eo(seg(t, fly1 - .04, fly1 + .2)));
    if (t < fly0) stamp(g, '+4.95 S', 770, CLOCKB.y + 52, 58, t, T.flipJ + .04, SUN, INK, .03);
    else {
      var e = eio(fk), tx0 = MT.x0 + (38.64 - 30) * MT.pps + chipW('+4.95 S', 58) * .8 / 2 + 22,   /* lands just past the new length */ fx = lerp(770, tx0, e), fy = lerp(CLOCKB.y + 52, MT.y + MT.h / 2, e);
      var fs = lerp(1, .8, e) * kn(t, fly1, .1);
      g.save(); g.translate(fx, fy); g.scale(fs, fs); chip(g, '+4.95 S', 0, 0, 58, SUN, INK, { rot: lerp(.03, 0, e) }); g.restore();
    }
    var wk = seg(t, T.flipJ + .04, T.flipJ + .24);
    if (wk > 0) {
      var nr2 = NOREC; NOREC = nr2 || wk < .999;
      g.save(); g.globalAlpha *= clamp(wk * 3, 0, 1); g.translate(250, CLOCKB.y + 52); var s2 = lerp(1.25, 1, eo(wk)); g.scale(s2, s2);
      var cw = chip(g, 'WAS 33.69', 0, 0, 50, CREAM, INK, { rot: -.03 });
      g.strokeStyle = CORAL; g.lineWidth = 6; g.beginPath(); g.moveTo(-cw / 2 + 60, 4); g.lineTo(cw / 2 - 14, -2); g.stroke();
      g.restore(); NOREC = nr2;
    }
    g.restore(); NOREC = nr;
  }
  /* the mini tape under the jump card (OUR DRAWING, 30-50 s): 33.69 of paper, then the +4.95 length lands */
  var MT = { x0: 130, x1: 890, y: 1334, h: 64 }; MT.pps = (MT.x1 - MT.x0) / 20;
  function miniTape(g, t, k, land) {
    var y = MT.y, h = MT.h, off = (1 - k) * -(W + 40), a = MT.x0 + (33.69 - 30) * MT.pps, b = MT.x0 + (38.64 - 30) * MT.pps;
    g.save(); g.translate(off, 0);
    g.fillStyle = '#2b3038'; g.fillRect(0, y + h + 8, W, 26); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(0, y + h + 8, W, 3);
    for (var s = 30; s <= 50; s++) { var x = MT.x0 + (s - 30) * MT.pps; g.fillStyle = CREAM; g.fillRect(x - 1.5, y + h + 8, 3, s % 5 === 0 ? 20 : 10); }
    var ex = lerp(a, b, land);
    g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(-20, y + 8, ex + 20, h);
    g.fillStyle = TAPE; g.fillRect(-20, y, a + 20, h);
    g.fillStyle = RED; g.fillRect(-20, y + 6, a + 20, 5); g.fillRect(-20, y + h - 11, a + 20, 5);
    if (land > 0) {
      g.save(); g.beginPath(); g.rect(a, y, ex - a, h); g.clip(); g.fillStyle = SUN; g.fillRect(a, y, ex - a, h);
      g.strokeStyle = 'rgba(18,19,24,.25)'; g.lineWidth = 6; for (var hx = a - h; hx < ex; hx += 22) { g.beginPath(); g.moveTo(hx, y + h); g.lineTo(hx + h, y); g.stroke(); }
      g.restore(); g.fillStyle = INK; g.fillRect(a - 2, y, 4, h);
    }
    g.lineWidth = 6; g.strokeStyle = CORAL; g.beginPath(); g.moveTo(ex, y - 18); g.lineTo(ex, y + h + 18); g.stroke();
    g.restore();
  }
  /* again: jump 2 (38.15 -> 43.12) and jump 3 (42.02 -> 46.98), each ringed as it flips; the tally fills */
  function againBeat(g, t) {
    if (t < T.againIn || t >= T.resultCut) return;
    var u = t < T.j3Cut ? U.j2 : U.j3, two = u === U.j2, flip = two ? T.flip2 : T.flip3, k = 1, nr = NOREC;
    var p = eio(seg(t, u.t0, u.t1));
    frameBox(g, SCENE);
    var map = crop(g, u, t, SCENE, lerp(1080, 1110, p), 560, lerp(940, 860, p), { br: 1.07, smooth: true });
    ringE(g, map, two ? TB2 : TB3, seg(t, flip + .1, flip + .3), SUN, 8, 12);
    CLIP.credit(g, u, 112, SCENE.y + 46, '700 30px "Geist Mono", monospace');
    tag(g, mmss(srcFrame(u, u.t0)) + ' · ' + rate(u), SCENE.x + 52, SCENE.y + SCENE.h - 40, { col: SUN, px: 34 });
    tally(g, t, [T.flipJ, T.flip2, T.flip3], 760, SCENE.y + SCENE.h - 72);
    var mapC = clockPanel(g, u, t, lerp(210, 200, p));
    var pc = t >= flip && t < flip + .35 ? 1 - seg(t, flip, flip + .35) : 0;
    ringE(g, mapC, CLK, seg(t, flip, flip + .15), pc > 0 ? CREAM : SUN, 10 + 4 * pc, 26 + 8 * pc);
    NOREC = nr;
  }
  /* result: OUR DRAWING replays the shot on the tape (shorten, +5, shorten, +5, shorten, +5, shorten), then the two real readings */
  function tapeState(t) {
    var v = START, segs = [], dt = T.rpDt;
    for (var i = 0; i < VALS.length - 1; i++) {
      var a = VALS[i], b = VALS[i + 1], t0 = T.rp0 + i * dt, kk = seg(t, t0, t0 + dt);
      if (t < t0) break;
      if (b > a) { segs.push([a, b]); v = lerp(a, b, eo(clamp(kk * 1.6, 0, 1))); }
      else v = lerp(a, b, kk);
    }
    return { v: v, segs: segs };
  }
  function resultBeat(g, t) {
    if (t < T.resultCut || t >= DUR) return;
    var px = seg(t, T.endCut + .2, T.seamIn + .2), st = tapeState(t), pan = 8 * (px < .2 ? px * px / .4 : px - .1) / .9,   /* jury r1: keeps sliding into the seam */
       out = seg(t, T.seamIn, T.seamIn + .2), nr = NOREC;
    var k = eo(seg(t, T.resultCut, T.resultCut + .25));
    g.save(); g.globalAlpha *= (1 - out) * k;
    g.save(); g.globalAlpha *= 1 - seg(t, T.seamIn - .3, T.seamIn - .2); tag(g, 'OUR DRAWING', 100, 500, { col: CREAM }); g.restore();   /* gone before the seam crossfade */
    var sp = t >= T.from35 && t < T.from35 + .4 ? 1 - seg(t, T.from35, T.from35 + .4) : 0;
    var ex = drawTape(g, t, st.v, st.segs, pan, { startPulse: sp });
    /* the extra length past START, bracketed */
    var bk = seg(t, T.rpEnd + .15, T.rpEnd + .45) * (1 - seg(t, T.endCut, T.endCut + .2));
    if (bk > 0) {
      var a = tx(START, pan), b = a + (ex - a) * eo(bk), yb = TP.y - 34;
      g.strokeStyle = SUN; g.lineWidth = 7; g.beginPath(); g.moveTo(a, yb + 14); g.lineTo(a, yb); g.lineTo(b, yb); g.lineTo(b, yb + 14); g.stroke();
    }
    /* the end pieces: dashed, with a question mark each, slid on in the end beat */
    if (t >= T.endCut) for (var j = 0; j < 4; j++) {
      var pk = seg(t, T.endCut + .2 + j * .3, T.endCut + .4 + j * .3); if (pk <= 0) continue;
      var x0 = tx(46.82 + 5 * j, pan), x1 = tx(46.82 + 5 * (j + 1), pan), yy = TP.y - 30 * (1 - eo(pk)) + 7 * Math.sin(TAU * (t - T.endCut) / .9 + j * 1.4) * eo(pk);
      g.save(); g.globalAlpha *= clamp(pk * 3, 0, 1); g.setLineDash([16, 10]); g.lineWidth = 5; g.strokeStyle = SUN; g.strokeRect(x0 + 4, yy + 4, x1 - x0 - 8, TP.h - 8); g.restore();
      var qa = edgeA((x0 + x1) / 2) * clamp(pk * 3, 0, 1);
      if (qa > .05) { g.save(); g.globalAlpha *= qa; T2(g, '?', (x0 + x1) / 2, yy + TP.h / 2, 72, { col: SUN }); g.restore(); }
    }
    /* the two real readings, then the question */
    var rk = 1 - seg(t, T.endCut - .1, T.endCut + .1);
    if (rk > 0) {
      g.save(); g.globalAlpha *= rk;
      var s1 = kn(t, T.from35, .1);
      g.save(); g.translate(270, 900); g.scale(s1, s1); T2(g, '35.12', 0, 0, 112, { col: CREAM, st: 'normal', stroke: 8, scol: '#121318' }); g.restore();
      M2(g, 'START', 270, 785, 40, { align: 'center', ls: 6, col: CREAM });
      var ak = seg(t, T.rpEnd, T.rpEnd + .14);
      if (ak > 0) {
        var nr3 = NOREC; NOREC = nr3 || ak < .999;
        g.save(); g.globalAlpha *= clamp(ak * 3, 0, 1);
        g.strokeStyle = SUN; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(460, 900); g.lineTo(550, 900); g.moveTo(526, 876); g.lineTo(552, 900); g.lineTo(526, 924); g.stroke();
        g.translate(738, 900); var s2 = lerp(1.4, 1, eo(ak)) * kn(t, T.to47, .1); g.scale(s2, s2); T2(g, '46.82', 0, 0, 112, { col: SUN, st: 'normal', stroke: 8, scol: '#121318' });
        g.restore();
        g.save(); g.globalAlpha *= clamp(ak * 3, 0, 1); M2(g, 'AFTER 3.3 S', 738, 785, 40, { align: 'center', ls: 4, col: SUN }); g.restore();
        NOREC = nr3;
      }
      g.restore();
    }
    var hk = seg(t, T.endCut + .05, T.endCut + .2);
    if (hk > 0) {
      var nr4 = NOREC; NOREC = nr4 || hk < .999;
      g.save(); g.globalAlpha *= clamp(hk * 3, 0, 1); g.translate(CX, 900); var s4 = lerp(1.3, 1, eo(hk)) * kn(t, T.keepW, .06); g.scale(s4, s4);
      T2(g, 'HOW LONG?', 0, 0, 210, { col: SUN, max: 800, stroke: 10, scol: '#121318' }); g.restore(); NOREC = nr4;
    }
    g.restore(); NOREC = nr;
  }

  function props(g, t) {
    hookBeat(g, t); shownBeat(g, t); courseBeat(g, t); tickBeat(g, t); jumpBeat(g, t); againBeat(g, t); resultBeat(g, t);
    var seamK = eio(seg(t, T.seamIn, T.seamIn + .2));
    if (t >= T.seamIn) hookCard(g, t, U.seam, seamK, { still: true, credit: 0 });
    if (POSTERMODE || t < T.shownCut) { var o = POSTERMODE ? 0 : seg(t, T.shownCut - .12, T.shownCut); titleTop(g, t, 1 - o, (1 - o) * seg(t, .35, .5)); return; }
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
  var POSTERMODE = false, STAGEC = '#151a21';
  function stage(g) { g.fillStyle = STAGEC; g.fillRect(0, 0, W, H); }
  function railClip(g) { g.beginPath(); if (LIVE2.clip) g.rect(-40, 0, W + 80, BY1 + 20); else g.rect(-500, -500, 2080, BY1 + 520); g.clip(); }
  function plateLayer(g, t) {
    var u = CLIP.activePlate(t);
    if (!u) return;
    var k = seg(t, u.t0, u.t0 + .2) * (1 - seg(t, u.t1 - .2, u.t1));
    var dx = -50 * seg(t, u.t0, u.t1);
    var bch = u.clip === 'beach';   /* jury r1: the beach plate a further 15 % down so its sign text stops reading behind the caption */
    g.save(); g.globalAlpha = k; g.translate(dx, 0); CLIP.plate(g, t, -30, 0, W + 110, H, { dim: bch ? .77 : .62, blur: bch ? 7 : 4 }); g.restore();
  }
  function frame(g, t) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    stage(g);
    if (LIVE2.bg) { g.drawImage(BG, 0, 0); range(g, t); plateLayer(g, t); }
    g.save(); railClip(g);
    props(g, t); g.restore();
    if (!POSTERMODE && LIVE.text) { captions(g, t); }
    if (LIVE2.bg) targetPull(g, t);
    if (LIVE.grain && NOISE && LIVE2.bg) { g.globalAlpha = .05; g.globalCompositeOperation = 'overlay'; var o = Math.floor(t * 24) * 37 % 256; g.fillStyle = g.createPattern(NOISE, 'repeat'); g.translate(-o, -o); g.fillRect(o, o, W, H); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  }
  function TEXTS(t) {
    var o = [];
    function Tx(id, text, a, b) { if (t >= a && t < b) o.push({ id: id, text: text, x0: 0, y0: 0, x1: 0, y1: 0 }); }
    var w0 = WIPES[0].t, w1 = WIPES[1].t;
    Tx('q', 'THE CLOCK WENT UP?', 0, T.shownCut); Tx('q', 'THE CLOCK WENT UP?', T.seamIn + .1, DUR + 1);
    Tx('gta', 'GTA 6', .45, T.shownCut);
    Tx('tag', '0.10× SLOW-MO', .45, T.shownCut); Tx('tag', 'FREEZE · ' + mmss(srcFrame(U.j1a, T.jumpCut)), T.jumpCut + .1, T.flipJ); Tx('tag', mmss(srcFrame(U.j1b, T.flipJ)) + ' · ' + rate(U.j1b), T.flipJ, w1 - .15); Tx('tag', '0.10× SLOW-MO', T.againIn + .25, T.resultCut);
    Tx('tag2', mmss(srcFrame(U.course, T.courseCut)) + ' · ' + rate(U.course), T.courseCut + .1, w0 - .15);
    Tx('up', '+4.95 S', T.flipH + .1, T.shownCut); Tx('up', '+4.95 S', T.flipJ + .1, w1 - .15);
    Tx('was', 'WAS 33.69', T.flipJ + .1, w1 - .15);
    Tx('rs', 'ROCKSTAR', T.shownCut + .1, T.courseCut - .05); Tx('el', 'EXTENDED LOOK', T.shownCut + .05, T.courseCut - .01); Tx('tc', '18:31', T.shownCut + .1, T.courseCut - .05);
    Tx('tgt', '12 TARGETS', T.tgtIn + .1, w0 - .15);
    Tx('ours', 'OUR DRAWING', w0 + .2, T.jumpCut); Tx('ours', 'OUR DRAWING', T.resultCut + .2, T.seamIn - .2);
    Tx('otc', 'ON THE CLOCK', w0 + .2, T.jumpCut);
    Tx('clk', '35.12 33.69', w0 + .2, T.jumpCut);
    Tx('start', 'START', w0 + .2, T.jumpCut); Tx('start', 'START', T.resultCut + .2, T.seamIn);
    Tx('ruler', '30 35 40 45 50', w0 + .2, T.jumpCut); Tx('ruler', '30 35 40 45 50', T.resultCut + .2, T.seamIn);
    Tx('s35', '35.12', T.resultCut + .2, T.endCut);
    Tx('s47', '46.82 AFTER 3.3 S', T.rpEnd + .1, T.endCut);
    Tx('how', 'HOW LONG?', T.endCut + .1, T.seamIn);
    Tx('qq', '?', T.endCut + .3, T.seamIn);
    return o;
  }

  /* ---------- times, clips and sound events, all from the voice ---------- */
  function initTimes() {
    var F1 = 1 / 30;
    /* hook: jump-1 frames from index 3.2 at 0.10x: 33.77, 33.74, 33.71, 33.69, then 38.64 (index 7) at FLIP */
    T.hookFrom = 3.2 * F1; T.hookRate = .1; T.flipH = (7 * F1 - T.hookFrom) / T.hookRate;
    T.shownCut = start('shown') - .08; T.tcW = at('shown', 'extended'); T.inW = at('shown', 'clock');
    T.courseCut = start('course') - .08; T.tgtW = at('course', 'targets'); T.tgtIn = T.tgtW; T.twelveW = at('course', 'twelve'); T.cdW = at('course', 'countdown');
    var w0 = start('tick') - .06;
    T.runW = at('tick', 'runs'); T.numW = at('tick', '33');
    T.jumpCut = start('jump') - .07; T.hitW = at('jump', 'hit'); T.flipJ = at('jump', 'time'); T.fiveW = at('jump', 'five');
    var w1 = lastw('jump') + .2, hold1 = .34;
    T.againIn = w1 + hold1; T.flip2 = at('again', 'times'); T.flip3 = at('again', 'seconds'); T.j3Cut = at('again', 'two') - .12;
    T.resultCut = start('result') - .12; T.rp0 = at('result', 'about') + .05; T.rpDt = .22; T.rpEnd = T.rp0 + 7 * T.rpDt;
    T.from35 = at('result', '35'); T.to47 = at('result', '47');
    T.endCut = start('end') - .05; T.keepW = at('end', 'keep');
    T.seamIn = DUR - .3;
    WIPES = [{ t: w0, hold: .1 }, { t: w1, hold: hold1 }];
    CLIP.reset();
    U.hook = CLIP.use('jump1', 0, T.shownCut, { from: T.hookFrom, speed: T.hookRate, zoom: [1, 1], note: 'hook: An Extended Look 18:32.66-18:32.92 at 0.10x (rate on the tag): the scene above, the HUD clock zoomed below; the clock ticks 33.77 -> 33.69, then jumps to 38.64 as HIT / TIME BONUS show by the target; under THE CLOCK WENT UP?; ring on the clock and on TIME BONUS, +4.95 S stamp' });
    var cDur = w0 - T.courseCut;
    U.course = CLIP.use('start', T.courseCut, w0, { from: 0, speed: Math.floor(.55 / cDur * 100) / 100, zoom: [1, 1], note: 'course: 18:31.30-18:31.85 slowed (rate on the tag): the mock street with paper targets (ringed on "targets"); HUD zoom below with TARGETS REMAINING 8 / 12 (ring + 12 TARGETS chip on the 12) and the countdown 35.12 -> 34.6 (ring on "countdown")' });
    U.j1a = CLIP.use('jump1', T.jumpCut, T.flipJ, { from: 6.5 * F1, freeze: 0, zoom: [1, 1], note: 'jump: FREEZE 18:32.73 (one frame, 00:33.69): HIT ringed on "hit"; the clock zoomed below' });
    var jDur = w1 - T.flipJ;
    U.j1b = CLIP.use('jump1', T.flipJ, w1, { from: 7 * F1, speed: Math.floor(4.9 * F1 / jDur * 1000) / 1000, zoom: [1, 1], note: 'jump: the next frame on "time" (00:38.64, TIME BONUS ringed), then the shot creeps on slowed (rate on the tag); WAS 33.69 and +4.95 S beside the zoomed clock; tally box 1 checked' });
    U.j2 = CLIP.use('jump2', T.againIn, T.j3Cut, { from: 1.5 * F1, speed: Math.floor(1.5 * F1 / (T.flip2 - T.againIn) * 100) / 100, zoom: [1, 1], note: 'again: jump 2 slowed (rate on the tag), the clock flips 38.15 -> 43.12 on "times", TIME BONUS / INSTANT KNOCKDOWN ringed, tally box 2' });
    U.j3 = CLIP.use('jump3', T.j3Cut, T.resultCut, { from: 2.5 * F1, speed: Math.floor(1.5 * F1 / (T.flip3 - T.j3Cut) * 100) / 100, zoom: [1, 1], note: 'again: jump 3 slowed (rate on the tag), the clock flips 42.02 -> 46.98 on "seconds", TIME BONUS / INSTANT KNOCKDOWN ringed, tally box 3' });
    T.flip2 = T.againIn + (3 * F1 - U.j2.from) / U.j2.speed; T.flip3 = T.j3Cut + (4 * F1 - U.j3.from) / U.j3.speed;
    U.seam = CLIP.use('jump1', T.seamIn, DUR + .02, { from: T.hookFrom, freeze: 0, zoom: [1, 1], note: 'loop seam: the frame-0 frame (00:33.77) returns under THE CLOCK WENT UP?' });
    function plate(name, t0, t1, from) { return CLIP.use(name, t0, t1, { plate: true, from: from, speed: 1, zoom: [1.08, 1.0], focus: [.5, .5], note: 'background plate' }); }
    plate('beach', T.shownCut, T.courseCut, 0);
    plate('drive', w0, T.jumpCut, 0);
    plate('lounge', T.resultCut, Math.min(T.endCut, T.resultCut + 3.2), 0);
    /* sound: hits in the voice's pauses where there is one, else quiet under the words (measured on the mix) */
    G('h0', .02, 'tick', .1, 1, .02);
    U_('flipH', T.flipH, 'ding', .5); U_('flipT', T.flipH, 'tick', .7);
    U_('sc', T.shownCut - .02, 'thud', .5);
    U_('tc', T.tcW, 'slam', .45);
    U_('hole', T.inW, 'tick', .4);
    G('cc', T.courseCut, 'tick', .2, 1, .02);
    U_('tgt', T.tgtW, 'tick', .4); U_('n12', T.twelveW, 'tick', .4); U_('cd', T.cdW, 'tick', .4);
    U_('w0', w0 - .22, 'zip', .5);
    U_('run', T.runW, 'pen', .35);
    U_('num', T.numW, 'slam', .45);
    G('jc', T.jumpCut, 'thud', .2, .6, .02);
    U_('hit', T.hitW, 'tick', .45);
    U_('flipJ', T.flipJ, 'ding', .5);
    U_('five', T.fiveW + .27, 'stamp', .4);
    U_('w1', w1 - .22, 'zip', .5);
    U_('flip2', T.flip2, 'ding', .45); U_('flip3', T.flip3, 'ding', .45);
    G('rc', T.resultCut, 'tick', .2, 1, .02);
    for (var i = 1; i < 7; i += 2) U_('slap' + i, T.rp0 + i * T.rpDt, 'tick', .35);
    G('rpEnd', T.rpEnd, 'slam', .3, .8, .02);
    U_('s35', T.from35, 'tick', .4); U_('s47', T.to47, 'stamp', .4);
    U_('ec', T.endCut, 'thud', .5);
    G('seam', T.seamIn, 'thud', .15, .7, .02);
    CUTS = [T.shownCut, T.courseCut, w0, T.jumpCut, w1, T.resultCut, T.endCut];
    STRESS = [at('shown', 'clock'), at('course', 'twelve'), at('course', 'countdown'), at('tick', '33'), at('jump', 'hit'), at('jump', 'bonus'), at('jump', 'five'), at('again', 'three'), at('result', '35'), at('result', '47')];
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
    var TRIM = window.SFX_TRIM || { h0: 14, flipH: 5, flipT: 17, flipJ: 2, w0: 6, w1: 6, run: 22, tc: -7, hole: 15, cc: 9, tgt: 16, n12: 16, cd: 16, num: -7, jc: -5, hit: 15, rc: 9, slap1: 17, slap3: 17, slap5: 17, rpEnd: -12, s35: 16, s47: -8, seam: -6, five: -9 };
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
      window.FILM.POSTER = 1.75 + 1 / 120;
      window.FILM.SHOTS = [
        { id: 'hook', name: 'GTA 6: the clock went up?', t0: 0, t1: start('shown') },
        { id: 'shown', name: 'Extended Look, 18:31', t0: start('shown'), t1: start('course') },
        { id: 'course', name: 'Paper targets', t0: start('course'), t1: start('tick') },
        { id: 'tick', name: 'The clock runs down', t0: start('tick'), t1: start('jump') },
        { id: 'jump', name: 'Time bonus', t0: start('jump'), t1: start('again') },
        { id: 'again', name: 'Three times', t0: start('again'), t1: start('result') },
        { id: 'result', name: '35 to almost 47', t0: start('result'), t1: start('end') },
        { id: 'end', name: 'How long?', t0: start('end'), t1: DUR }];
      window.READY = true;
    });
  }
  window.FILM = { bare: function () { ctx.setTransform(1, 0, 0, 1, 0, 0); stage(ctx); }, W: W, H: H, DUR: DUR, POSTER: 0, SLUG: 'gta-timebonus', SHOTS: [], init: init, render: render, frame: frame, LIVE: LIVE, LIVE2: LIVE2, T: T, GT: GT, gap: function () { return COURSE_GAP; } };
  window.BOUNDS_RUN = function (step) {
    BOUNDS = []; var o = {};
    for (var t = 0; t <= DUR + 1e-6; t += step || 1 / 15) { CURT = t; POSTERMODE = false; frame(ctx, t); }
    BOUNDS.forEach(function (b) { var r = o[b.text] || (o[b.text] = { text: b.text, from: b.t, to: b.t, x0: b.x0, x1: b.x1, y1: b.y1, n: 0 }); r.to = b.t; r.n++; r.x0 = Math.min(r.x0, b.x0); r.x1 = Math.max(r.x1, b.x1); r.y1 = Math.max(r.y1, b.y1); });
    BOUNDS = null; return Object.keys(o).map(function (k) { return o[k]; });
  };
  window.DUR = DUR; window.EV = EV; window.TEXTS = TEXTS; window.SCORE = SCORE; window.READY = false;
  window.render = function (t, s, sh, fps) { render(t, s, sh, fps); };
})();
