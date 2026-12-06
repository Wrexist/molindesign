/* "This GTA 6 rooftop bar is named after a bad smell": Delta, VIDEO-PLAN format 5 on a format 7 find (an Extended Look detail, shown),
   slug gta-effluvia. Sources in BRIEF.md. In Rockstar's GTA VI: An Extended Look (10:12-10:45) Jason meets Brian at a sunny rooftop bar
   whose sign reads EFFLUVIA; Merriam-Webster: effluvium (plural effluvia) is "an invisible emanation; especially : an offensive
   exhalation or smell" and "a by-product especially in the form of waste". Rockstar hasn't said why; "the joke" is labelled our read.
   Never claimed: where the bar is, that you can visit it or buy drinks, what the job is, anything from 620-638.
   Pure function of t. Contract: window.FILM, DUR, render(t), READY, EV, TEXTS(t), SCORE(ctx). Engine from gta-calories;
   the set (a rooftop back bar), the menu-cover move, the menu page, dictionary card, loupe, napkin and glass are this film's own. */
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
     THE SET: a rooftop cocktail bar's back bar. Dark walnut panelling with copper art-deco arches, one copper shelf of flat
     bottles along the top, a white marble counter with grey veins and a copper edge, a teal fluted counter front. Flat, hand-built.
     Native move: THE MENU COVER. A full-height teal leather cocktail-menu cover (copper deco frame, arch emblem) swings shut from
     its spine on the left edge, covering the frame, and swings open again onto the next page. Three only.
     Hero objects, one per beat: the real EFFLUVIA sign (hook), our menu page (source), the real bar with "Efflu" and Brian (meet),
     our dictionary card with a loupe (word, waste), the real cocktails / rooftop / skyline (fancy), our napkin (why), our glass (end).
     ===================================================================================================== */
  var WALNUT = '#3a2418', COPPER = '#d08a5c', COPPER2 = '#8f5634', TEAL2 = '#3fb8a6', TEALD = '#13524d', LEATHER = '#164a47', MARBLE = '#ece6dc', PAPER = '#fbf3e2', GREEN = '#8fc94a', INKB = '#1b1510';
  function buildBG() {
    var c = mk(W, H), g = c.getContext('2d'), r = mulberry(1012);
    g.fillStyle = WALNUT; g.fillRect(0, 0, W, 1340);
    for (var k = 0; k < 320; k++) { var x = r() * W; g.fillStyle = r() < .5 ? 'rgba(255,200,150,.035)' : 'rgba(0,0,0,.09)'; g.fillRect(x, 0, 1 + r() * 3, 1340); }
    for (var p = 0; p < W; p += 180) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(p, 160, 4, 1180); }
    /* copper deco arches (three nested, three across), low on the wall */
    g.lineWidth = 6;
    for (var a = 0; a < 3; a++) {
      var cx = 180 + a * 360;
      for (var q = 0; q < 3; q++) { var rad = 150 - q * 38, top = 960 + q * 14; g.strokeStyle = q === 1 ? 'rgba(63,184,166,.45)' : 'rgba(208,138,92,.55)'; g.beginPath(); g.moveTo(cx - rad, 1340); g.lineTo(cx - rad, top); g.arc(cx, top, rad, Math.PI, 0); g.lineTo(cx + rad, 1340); g.stroke(); }
    }
    /* the bottle shelf along the top */
    var BOT = [TEAL2, '#e0a23a', '#d9576b', GREEN, '#cfe6ea', '#7d5bd0', '#e7c24a'];
    for (var bx = 14; bx < W; bx += 58 + Math.floor(r() * 14)) {
      var bh = 70 + r() * 50, bw = 30 + r() * 12, col = BOT[Math.floor(r() * BOT.length)];
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(bx + 6, 140 - bh + 6, bw, bh);
      g.fillStyle = col; rr(g, bx, 140 - bh, bw, bh, 7); g.fill();
      g.fillRect(bx + bw / 2 - 6, 140 - bh - 30, 12, 34); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(bx + bw / 2 - 7, 140 - bh - 34, 14, 8);
      g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(bx + 5, 140 - bh + 10, 5, bh - 20);
      g.fillStyle = PAPER; g.fillRect(bx + 4, 140 - bh * .55, bw - 8, bh * .25);
    }
    g.fillStyle = COPPER; g.fillRect(0, 140, W, 12); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(0, 152, W, 10);
    var sh = g.createLinearGradient(0, 160, 0, 1340); sh.addColorStop(0, 'rgba(0,0,0,.5)'); sh.addColorStop(.45, 'rgba(0,0,0,.15)'); sh.addColorStop(1, 'rgba(0,0,0,.45)'); g.fillStyle = sh; g.fillRect(0, 160, W, 1180);
    /* marble counter top */
    g.fillStyle = MARBLE; g.fillRect(0, 1340, W, 100);
    g.strokeStyle = 'rgba(120,120,130,.35)'; g.lineWidth = 2;
    for (var v = 0; v < 14; v++) { var x0 = r() * W, y0 = 1340 + r() * 100; g.beginPath(); g.moveTo(x0, y0); g.bezierCurveTo(x0 + 60, y0 + 30 * (r() - .5), x0 + 120, y0 + 30 * (r() - .5), x0 + 200, y0 + 20 * (r() - .5)); g.stroke(); }
    g.fillStyle = COPPER; g.fillRect(0, 1440, W, 14); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(0, 1442, W, 3);
    /* teal fluted counter front */
    g.fillStyle = TEALD; g.fillRect(0, 1454, W, H - 1454);
    for (var fx = 20; fx < W; fx += 54) { g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(fx, 1454, 10, H - 1454); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(fx + 10, 1454, 8, H - 1454); }
    var vg = g.createRadialGradient(510, 900, 420, 510, 900, 1300); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.5)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    return c;
  }
  /* ---------- the menu cover (native move): hinged on the left edge, wpx = how far across it reaches ---------- */
  function menuCover(g, wpx) {
    if (wpx <= 2) return;
    var sx = wpx / W;
    g.save();
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(wpx, -20, 34, H + 40);
    g.save(); g.scale(sx, 1);
    g.fillStyle = LEATHER; g.fillRect(0, -20, W, H + 40);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, -20, 46, H + 40);
    g.strokeStyle = COPPER; g.lineWidth = 10; g.strokeRect(90, 120, W - 160, H - 240);
    g.lineWidth = 4; g.strokeRect(116, 146, W - 212, H - 292);
    var cx = W / 2 + 20;
    for (var q = 0; q < 3; q++) { var rad = 200 - q * 56, top = 900 + q * 18; g.lineWidth = q === 1 ? 6 : 9; g.strokeStyle = q === 1 ? TEAL2 : COPPER; g.beginPath(); g.moveTo(cx - rad, 1240); g.lineTo(cx - rad, top); g.arc(cx, top, rad, Math.PI, 0); g.lineTo(cx + rad, 1240); g.stroke(); }
    g.fillStyle = COPPER; g.beginPath(); g.moveTo(cx, 520); g.lineTo(cx + 40, 580); g.lineTo(cx, 640); g.lineTo(cx - 40, 580); g.closePath(); g.fill();
    g.fillRect(cx - 220, 1290, 440, 8);
    g.restore();
    /* the turning edge darkens as the cover stands up */
    g.fillStyle = 'rgba(0,0,0,' + (.55 * (1 - sx)).toFixed(3) + ')'; g.fillRect(0, -20, wpx, H + 40);
    var hl = g.createLinearGradient(wpx - 60, 0, wpx, 0); hl.addColorStop(0, 'rgba(255,255,255,0)'); hl.addColorStop(1, 'rgba(255,255,255,' + (.12 * sx).toFixed(3) + ')'); g.fillStyle = hl; g.fillRect(Math.max(0, wpx - 60), -20, Math.min(60, wpx), H + 40);
    g.restore();
  }
  function menuPull(g, t) {
    for (var i = 0; i < WIPES.length; i++) {
      var c = WIPES[i].t, hold = WIPES[i].hold || 0;
      if (t < c - .24 || t >= c + .34 + hold) continue;
      var k = t < c ? eio(seg(t, c - .24, c - .02)) : 1 - eio(seg(t, c + .04 + hold, c + .32 + hold));
      menuCover(g, (W + 40) * k);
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
  var SCENE = { x: 60, y: 520, w: 960, h: 820 }, HOOKB = { x: 60, y: 520, w: 960, h: 880 }, FANCYB = { x: 60, y: 520, w: 960, h: 600 };
  var T = {}, U = {}, BG, NOISE, WIPES = [];
  /* where things are in the source frames (1920 x 1080), read off full-res frames (BRIEF F2-F4) */
  function signAt(s) { var k = clamp((s - 639.4) / 2.1, -.2, 1.4); return [lerp(1190, 1170, k), lerp(445, 432, k), lerp(660, 640, k), lerp(240, 200, k)]; }
  var EFFLU = [1765, 205, 300, 175];                                   /* "Efflu" on the back bar, 612.3-616.5 (static camera) */
  function jasonAt(s) { var k = clamp((s - 612.4) / 5.1, 0, 1); return [lerp(575, 560, k), lerp(190, 185, k)]; }
  function brianAt(s) { var k = clamp((s - 612.4) / 5.1, 0, 1); return [lerp(960, 1010, k), lerp(300, 310, k)]; }
  var CANNAME = [1395, 312, 250, 76], COCKS = [175, 860, 330, 330]; /* canopy 650.0: EFFLUVIA on the canopy, two cocktails */

  function mmss(s) { var m = Math.floor(s / 60), r = s - m * 60; return m + ':' + (r < 10 ? '0' : '') + r.toFixed(2); }
  function rate(u) { return u.speed.toFixed(2) + '× SLOW-MO'; }
  function fullCredit(g, u, y) { CLIP.credit(g, u, 112, y, '700 30px "Geist Mono", monospace'); }

  /* ---------- hook: the real EFFLUVIA sign, slowed; ringed, then = A BAD SMELL ---------- */
  function titleTop(g, t, k, words) {
    var nr = NOREC; words = words || ['WORST BAR', 'NAME?'];
    if (k > 0) {
      NOREC = nr || k < .999; g.save(); g.globalAlpha *= k; var sc = lerp(1.06, 1, eo(k));
      g.translate(CX, 262); g.scale(sc, sc); T2(g, words[0], 0, 0, 160, { col: CREAM, max: 820, stroke: 12, scol: '#121318' });
      g.translate(0, 150); T2(g, words[1], 0, 0, 160, { col: SUN, max: 820, stroke: 12, scol: '#121318' }); g.restore();
    }
    NOREC = nr;
  }
  function hookCard(g, t, k, o) {
    if (k <= 0) return; o = o || {}; var nr = NOREC; NOREC = nr || k < .999;
    var u = o.still ? U.seam : U.hook, p0 = o.still ? 0 : seg(t, 0, T.shownCut), p = 1 - (1 - p0) * (1 - p0);
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1);
    frameBox(g, HOOKB);
    /* the sign sits high in the card (jury r1): room under it for EFFLUVIA = A BAD SMELL and the dictionary credit */
    var map = crop(g, u, t, HOOKB, lerp(1150, 1185, p), lerp(620, 595, p), lerp(1000, 780, p), { br: 1.05, smooth: !o.still });
    if (!o.still) {
      /* ring only the letters the leaf leaves visible ("Efflu"), then name the whole word in a big chip pinned to them */
      var sa = signAt(srcAbs(u, t)), ef = [sa[0] - sa[2] * .21, sa[1], sa[2] * .62, sa[3]];
      var rg = ringE(g, map, ef, seg(t, T.ringS, T.ringS + .2), CORAL, 10, 18);
      var ck = seg(t, .35, .5);
      if (ck > 0) { g.save(); g.globalAlpha *= ck; fullCredit(g, u, HOOKB.y + 46); tag(g, rate(u), HOOKB.x + 30, HOOKB.y + HOOKB.h - 38, { col: SUN, px: 34 }); g.restore(); }
      sticker(g, 'GTA 6', 850, HOOKB.y + HOOKB.h - 52, 64, seg(t, .35, .55), { rot: .04, t: t });
      if (rg) {
        sticker(g, 'EFFLUVIA', CX, T.hookNameY, 120, seg(t, T.ringS + .04, T.ringS + .24), { lx: rg[0], ly: rg[1] + rg[3] / 2, rot: -.02, bg: CREAM, fg: INKB, line: CORAL, t: t, knock: T.bad });
        stamp(g, '= A BAD SMELL', CX, T.hookNameY + 140, 92, t, T.bad, CORAL, CREAM, -.04, T.smellW);
        var mk2 = seg(t, T.bad, T.bad + .15);
        if (mk2 > 0) { g.save(); g.globalAlpha *= mk2; tag(g, 'MERRIAM-WEBSTER', CX, T.hookNameY + 240, { align: 'center', px: 30, col: CREAM }); g.restore(); }
      }
    }
    g.restore(); NOREC = nr;
  }
  function hookBeat(g, t) {
    if (t >= T.shownCut) return;
    hookCard(g, t, 1);
  }

  /* ---------- shown: our menu page printed with the source; the real bar plays dimmed behind ---------- */
  function shownBeat(g, t) {
    if (t < T.shownCut || t >= T.signCut) return;
    var ls0 = t - T.shownCut, nr = NOREC, out = seg(t, T.signCut - .12, T.signCut); NOREC = nr || out > 0;
    var push = lerp(1, 1.04, eio(seg(t, T.shownCut, T.signCut)));
    var X = 150, Y = 510, w = 780, h = 830;
    g.save(); g.globalAlpha *= 1 - out;
    g.translate(CX, 920); g.scale(push, push); g.rotate(-.015 + .01 * Math.sin(TAU * ls0 / 2.2)); g.translate(-CX, -920);
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(X + 16, Y + 22, w, h);
    g.fillStyle = PAPER; g.fillRect(X, Y, w, h);
    g.strokeStyle = COPPER; g.lineWidth = 6; g.strokeRect(X + 24, Y + 24, w - 48, h - 48); g.lineWidth = 2; g.strokeRect(X + 38, Y + 38, w - 76, h - 76);
    for (var q = 0; q < 3; q++) { var rad = 70 - q * 20; g.strokeStyle = q === 1 ? TEAL2 : COPPER; g.lineWidth = 4; g.beginPath(); g.arc(CX, Y + h - 60, rad, Math.PI, 0); g.stroke(); }
    M2(g, 'ROCKSTAR', CX, Y + 110, 40, { col: COPPER2, align: 'center', ls: 6 });
    g.save(); g.translate(CX, Y + 250); var es = kn(t, T.extW, .1); g.scale(es, es);
    T2(g, 'AN EXTENDED', 0, 0, 104, { col: INKB, max: 680 }); T2(g, 'LOOK', 0, 118, 104, { col: INKB, max: 680 }); g.restore();
    g.fillStyle = COPPER; g.fillRect(CX - 200, Y + 470, 400, 6);
    g.save(); g.translate(CX, Y + 610); var s2 = kn(t, T.lookW, .12); g.scale(s2, s2); T2(g, '10:12', 0, 0, 210, { col: TEALD, st: 'normal' }); g.restore();
    g.restore(); NOREC = nr;
  }

  /* ---------- sign + meet: the real bar, "Efflu" on the back bar ringed; then the camera pans to Jason and Brian ---------- */
  var BARB = { x: 60, y: 520, w: 960, h: 640 };
  function barView(t) { var p = eio(seg(t, T.signCut, T.jasW + .3)); return { cx: lerp(1310, 1110, p), cy: lerp(470, 540, p), sw: lerp(1220, 1620, p) }; }
  function barBeat(g, t) {
    if (t < T.signCut || t >= WIPES[1].t + .02) return;
    var u = U.walk, k = eo(seg(t, T.signCut, T.signCut + .2)), nr = NOREC; NOREC = nr || k < .999;
    g.save(); var sc = lerp(.95, 1, k); g.translate(CX, 930); g.scale(sc, sc); g.translate(-CX, -930);
    frameBox(g, BARB);
    var v = barView(t), map = crop(g, u, t, BARB, v.cx, v.cy, v.sw, { br: 1.04 });
    var re = ringE(g, map, EFFLU, seg(t, T.signCut + .1, T.signCut + .3), CORAL, 9, 10);
    if (re) sticker(g, '= EFFLUVIA', 700, 1250, 76, seg(t, T.signCut + .15, T.signCut + .35), { lx: re[0] - re[2] * .1, ly: re[1] + re[3] / 2, rot: -.02, bg: TEAL2, fg: INK, t: t, knock: T.effW1 });
    var s = srcAbs(u, t), jp = map(jasonAt(s)[0], jasonAt(s)[1]), bp = map(brianAt(s)[0], brianAt(s)[1]);
    sticker(g, 'JASON', clamp(jp[0] + 10, 230, 850), jp[1] + 190, 64, seg(t, T.jasW, T.jasW + .2), { lx: jp[0] + 10, ly: jp[1] + 60, rot: -.03 });
    sticker(g, 'BRIAN', clamp(bp[0], 230, 850), bp[1] + 190, 64, seg(t, T.brW, T.brW + .2), { lx: bp[0], ly: bp[1] + 40, rot: .03, bg: CREAM });
    fullCredit(g, u, BARB.y + 46);
    tag(g, mmss(srcFrame(u, T.signCut)), BARB.x + 30, BARB.y + BARB.h - 38, { col: SUN, px: 34 });
    g.restore(); NOREC = nr;
  }

  /* ---------- word + waste: OUR dictionary card, Merriam-Webster's wording word for word, a loupe moving over it ---------- */
  var DX = 150, DFONT = 46;
  function dfont(g, px, wt) { unst(g); font(g, px, wt || 700); ls(g, 0); }
  function hlRun(g, s, x, y, px, k, col) {
    if (k <= 0) return; g.save(); dfont(g, px); var w = g.measureText(s).width;
    g.fillStyle = col || 'rgba(255,194,61,.85)'; g.fillRect(x - 6, y - px * .62, (w + 12) * eo(k), px * 1.04); g.restore();
  }
  function dline(g, parts, x, y, px, col) {
    /* parts: [[text, highlightK]], drawn left to right; returns nothing */
    g.save(); dfont(g, px); g.textAlign = 'left'; g.textBaseline = 'middle';
    parts.forEach(function (p) { var w = g.measureText(p[0]).width; if (p[1] > 0) { g.restore(); hlRun(g, p[0], x, y, px, p[1], p[2]); g.save(); dfont(g, px); g.textAlign = 'left'; g.textBaseline = 'middle'; } g.fillStyle = col || INKB; g.fillText(p[0], x, y); x += w; });
    g.restore();
  }
  var LOUPE;
  function dictBeat(g, t) {
    if (t < WIPES[1].t || t >= WIPES[2].t + .02) return;
    var nr = NOREC, ls0 = t - WIPES[1].t;
    tag(g, 'OUR CARD', 100, 470, { col: CREAM, px: 30 });
    tag(g, 'DICTIONARY · MERRIAM-WEBSTER', 930, 470, { align: 'right', px: 30, col: SUN });
    g.save(); g.translate(CX, 930); g.rotate(-.01 + .006 * Math.sin(TAU * ls0 / 3)); g.translate(-CX, -930);
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(126, 542, 860, 800);
    g.fillStyle = PAPER; g.fillRect(110, 520, 860, 800);
    /* jury r1: the card no longer holds one layout for 5.9 s. On "Or" the view pushes in on sense 2, on "waste" further in
       until "in the form of waste" fills the card (waste >= 90 px, red); the card stays put, its contents zoom inside it */
    var zA = eio(seg(t, T.orW - .1, T.orW + .45)), zB = eio(seg(t, T.wasteW - .3, T.wasteW + .15));
    g.save(); dfont(g, DFONT); var wl = g.measureText('in the form of waste').width; g.restore();
    var z2 = Math.min(2.05, 800 / wl), zz = lerp(lerp(1, 1.32, zA), z2, zB);
    var fx = lerp(lerp(CX, DX + 300, zA), DX + wl / 2, zB), fy = lerp(lerp(930, 1112, zA), 1145, zB);
    var ty = lerp(lerp(930, 960, zA), 975, zB);
    var zoomed = zz > 1.001, nrz = NOREC;
    if (zoomed) { g.save(); g.beginPath(); g.rect(110, 528, 860, 792); g.clip(); g.translate(lerp(CX, 510, zB), ty); g.scale(zz, zz); g.translate(-fx, -fy); }
    g.fillStyle = '#e9dfca'; g.fillRect(110, 520, 860, 8);
    /* headword, part of speech, plural */
    NOREC = nrz || zoomed; g.save(); dfont(g, 112, 900); g.fillStyle = INKB; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('ef·flu·vi·um', DX, 620); var hw = g.measureText('ef·flu·vi·um').width; g.restore();
    dline(g, [['noun · plural ', 0], ['effluvia', seg(t, T.effW2 - .05, T.effW2 + .25)]], DX, 720, 44, '#5a4a3c');
    g.fillStyle = 'rgba(27,21,16,.2)'; g.fillRect(DX, 770, 760, 3);
    var o1 = seg(t, T.offW - .05, T.offW + .3), o2 = seg(t, T.offW + .2, T.offW + .5), b1 = seg(t, T.byW - .05, T.byW + .25), w1 = seg(t, T.wasteW - .05, T.wasteW + .2);
    /* while zoomed, only the line in focus counts for the safe-area check (the rest is cropped context inside the card) */
    NOREC = nrz || zoomed;
    dline(g, [['1 : an invisible emanation;', 0]], DX, 840, DFONT);
    dline(g, [['especially : ', 0], ['an offensive', o1]], DX, 905, DFONT);
    dline(g, [['exhalation or smell', o2]], DX, 970, DFONT);
    NOREC = nrz || (zoomed && zB > 0);
    dline(g, [['2 : ', 0], ['a by-product', b1], [' especially', 0]], DX, 1080, DFONT);
    NOREC = nrz || (zoomed && zz < z2 - .01 && zB > 0);
    dline(g, [['in the form of ', 0], ['waste', w1, 'rgba(255,90,74,.85)']], DX, 1145, DFONT);
    NOREC = nrz || zoomed;
    /* stink lines rise off the headword once it means a smell */
    var sk = seg(t, T.offW, T.offW + .4);
    if (sk > 0) {
      g.save(); g.globalAlpha *= sk; g.strokeStyle = GREEN; g.lineWidth = 7; g.lineCap = 'round';
      for (var i = 0; i < 3; i++) { var bx = DX + hw + 40 + i * 38, ph = TAU * (t - T.offW) / .9 + i * 1.3; g.beginPath(); for (var yy = 0; yy <= 120; yy += 6) g.lineTo(bx + 10 * Math.sin(ph + yy / 18), 660 - yy - 18 * Math.sin(ph * .5)); g.stroke(); }
      g.restore();
    }
    g.fillStyle = 'rgba(27,21,16,.2)'; g.fillRect(DX, 1210, 760, 3);
    M2(g, 'EFFLUVIUM · MERRIAM-WEBSTER.COM', DX, 1265, 30, { col: '#7a6a58', ls: 1 });
    if (zoomed) g.restore();
    NOREC = nrz;
    g.restore();
    /* the loupe: glides to each word as it's said */
    var P = [[1060, 1000, -1], [760, 735, T.effW2 - .35], [800, 955, T.offW - .3], [840, 1080, T.byW - .3], [760, 1170, T.wasteW - .3]], lx = P[0][0], ly = P[0][1];
    for (var j = 1; j < P.length; j++) { var kk = eio(seg(t, P[j][2], P[j][2] + .45)); lx = lerp(lx, P[j][0], kk); ly = lerp(ly, P[j][1], kk); }
    var a0 = eio(seg(t, WIPES[1].t + .2, WIPES[1].t + .6)); lx = lerp(1160, lx, a0);
    lx += 6 * Math.sin(TAU * ls0 / 1.7); ly += 4 * Math.sin(TAU * ls0 / 1.3);
    g.save(); g.globalAlpha *= 1 - zA; g.translate(lx, ly); g.rotate(-.5);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(96, -14 + 10, 170, 30);
    g.fillStyle = '#2a1810'; rr(g, 96, -14, 170, 28, 12); g.fill();
    g.fillStyle = 'rgba(190,235,240,.18)'; g.beginPath(); g.arc(0, 0, 92, 0, TAU); g.fill();
    g.strokeStyle = COPPER; g.lineWidth = 14; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 66, 3.6, 4.4); g.stroke();
    g.restore();
    NOREC = nr;
  }

  /* ---------- fancy: the real cocktails, rooftop and skyline, ticked off a list ---------- */
  function fancyBeat(g, t) {
    if (t < WIPES[2].t || t >= T.whyCut) return;
    var nr = NOREC;
    g.save();
    frameBox(g, FANCYB);
    if (t < T.roofCut) {
      var q = eio(seg(t, WIPES[2].t, T.roofCut)), map = crop(g, U.can, t, FANCYB, lerp(790, 750, q), 560, lerp(1500, 1420, q), { br: 1.02, smooth: true });
      ringE(g, map, CANNAME, seg(t, WIPES[2].t + .3, WIPES[2].t + .5), TEAL2, 7, 10);
      var rc = ringE(g, map, COCKS, seg(t, T.cockW, T.cockW + .2), SUN, 9, 8);
      if (rc) sticker(g, 'COCKTAILS', 560, 1010, 64, seg(t, T.cockW + .02, T.cockW + .2), { lx: rc[0] + rc[2] * .4, ly: rc[1] - rc[3] * .1, rot: .03 });
      fullCredit(g, U.can, FANCYB.y + 46);
      tag(g, mmss(srcFrame(U.can, WIPES[2].t)), FANCYB.x + 30, FANCYB.y + FANCYB.h - 38, { col: SUN, px: 34 });
    } else if (t < T.skyCut) {
      var q2 = eio(seg(t, T.roofCut, T.skyCut));
      crop(g, U.view, t, FANCYB, lerp(1000, 980, q2), 520, lerp(1560, 1460, q2), { br: 1.1 });
      fullCredit(g, U.view, FANCYB.y + 46);
      tag(g, mmss(srcFrame(U.view, T.roofCut)), FANCYB.x + 30, FANCYB.y + FANCYB.h - 38, { col: SUN, px: 34 });
    } else {
      var q3 = eio(seg(t, T.skyCut, T.whyCut));
      crop(g, U.rail, t, FANCYB, lerp(940, 1000, q3), lerp(470, 440, q3), lerp(1560, 1400, q3), { br: 1.06 });
      fullCredit(g, U.rail, FANCYB.y + 46);
      tag(g, mmss(srcFrame(U.rail, T.skyCut)), FANCYB.x + 30, FANCYB.y + FANCYB.h - 38, { col: SUN, px: 34 });
    }
    g.restore(); NOREC = nr;
  }
  /* the ticked list under the footage: stays through the napkin */
  function tickList(g, t) {
    if (t < WIPES[2].t || t >= T.endPre) return;
    var o = 1 - seg(t, T.endPre - .15, T.endPre), nr = NOREC;
    g.save(); g.globalAlpha *= o;
    [['COCKTAILS', T.cockW], ['ROOFTOP', T.roofW], ['SKYLINE VIEW', T.skyW]].forEach(function (it, i) {
      var k = seg(t, it[1], it[1] + .18); if (k <= 0) return; NOREC = nr || k < .999;
      var y = 1176 + i * 68, x = 120 + (1 - eo(k)) * -60;
      g.save(); g.globalAlpha *= clamp(k * 3, 0, 1);
      rr(g, x, y - 32, 64, 64, 12); g.fillStyle = TEALD; g.fill(); g.lineWidth = 4; g.strokeStyle = TEAL2; g.stroke();
      g.strokeStyle = SUN; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + 14, y); g.lineTo(x + 28, y + 14); g.lineTo(lerp(x + 28, x + 52, eo(seg(t, it[1] + .05, it[1] + .25))), lerp(y + 14, y - 16, eo(seg(t, it[1] + .05, it[1] + .25)))); g.stroke();
      T2(g, it[0], x + 92, y, 66, { align: 'left', col: CREAM, stroke: 8, scol: '#121318' });
      g.restore(); NOREC = nr;
    });
    g.restore();
  }

  /* ---------- why: OUR cocktail napkin over the railing (real, dimmed): Rockstar hasn't said; our read ---------- */
  function napkin(g, X, Y, w, h) {
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(X + 16, Y + 22, w, h);
    g.fillStyle = '#fffaf0'; g.beginPath();
    var n = 14;
    for (var i = 0; i < n; i++) g.arc(X + (i + .5) * w / n, Y, w / n / 2, Math.PI, 0);
    for (var j = 0; j < n; j++) g.arc(X + w, Y + (j + .5) * h / n, h / n / 2, -Math.PI / 2, Math.PI / 2);
    for (var k = n - 1; k >= 0; k--) g.arc(X + (k + .5) * w / n, Y + h, w / n / 2, 0, Math.PI);
    for (var m = n - 1; m >= 0; m--) g.arc(X, Y + (m + .5) * h / n, h / n / 2, Math.PI / 2, Math.PI * 1.5);
    g.closePath(); g.fill();
    g.strokeStyle = TEAL2; g.lineWidth = 5; g.strokeRect(X + 34, Y + 34, w - 68, h - 68);
    g.strokeStyle = 'rgba(0,0,0,.06)'; g.lineWidth = 3; g.beginPath(); g.moveTo(X + w / 2, Y + 10); g.lineTo(X + w / 2, Y + h - 10); g.moveTo(X + 10, Y + h / 2); g.lineTo(X + w - 10, Y + h / 2); g.stroke();
  }
  function whyBeat(g, t) {
    if (t < T.whyCut || t >= T.endCut + .1) return;
    var k = eo(seg(t, T.whyCut, T.whyCut + .3)), out = seg(t, T.endCut - .2, T.endCut + .1), nr = NOREC; NOREC = nr || k < .999 || out > 0;
    var ls0 = t - T.whyCut, rot = -.025 + .03 * Math.exp(-ls0 / .4) * Math.sin(TAU * ls0 / .9);
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1) * (1 - out * out * out);
    g.translate(CX, 830 - (1 - k) * 200 - 1000 * eio(out)); g.rotate(rot - .06 * out); g.translate(-CX, -830);
    napkin(g, 150, 500, 780, 640);
    T2(g, 'WHY THIS NAME?', CX, 620, 84, { col: INKB, max: 640 });
    stamp(g, "ROCKSTAR HASN'T SAID", CX, 770, 60, t, T.saidW, CORAL, CREAM, -.04);
    var ok = seg(t, T.thinkW - .05, T.thinkW + .15);
    if (ok > 0) { g.save(); g.globalAlpha *= clamp(ok * 3, 0, 1); tag(g, 'OUR READ', CX, 905, { align: 'center', px: 34, col: TEALD, bg: '#e8f4f1', edge: TEAL2 }); g.restore(); }
    var jk = seg(t, T.jokeW - .05, T.jokeW + .15);
    if (jk > 0) { g.save(); g.globalAlpha *= clamp(jk * 3, 0, 1); g.translate(CX, 1020); var s = lerp(1.3, 1, eo(jk)) * kn(t, T.jokeW + .15, .06) * kn(t, T.jokeSay, .14); g.scale(s, s); g.rotate(-.07 * eo(seg(t, T.jokeSay, T.jokeSay + .12))); T2(g, "IT'S THE JOKE", 0, 0, 104, { col: TEALD, max: 640 }); g.restore(); }
    g.restore(); NOREC = nr;
  }

  /* ---------- end: OUR glass, a coaster with the name, the smell rising: would you drink here? ---------- */
  function glass(g, x, y, s, t) {
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(0, 6, 150, 22, 0, 0, TAU); g.fill();
    g.fillStyle = 'rgba(220,240,245,.55)'; g.beginPath(); g.ellipse(0, 0, 110, 16, 0, 0, TAU); g.fill();
    g.fillRect(-8, -230, 16, 230);
    var sl = 6 * Math.sin(TAU * t / 1.4);
    g.beginPath(); g.moveTo(-190, -430); g.lineTo(190, -430); g.lineTo(0, -230); g.closePath(); g.fillStyle = 'rgba(220,240,245,.35)'; g.fill();
    g.beginPath(); g.moveTo(-160, -400 + sl); g.lineTo(160, -400 - sl); g.lineTo(0, -240); g.closePath(); g.fillStyle = GREEN; g.fill();
    g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.moveTo(-150, -398 + sl); g.lineTo(-40, -399); g.lineTo(-60, -370); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(240,250,252,.9)'; g.lineWidth = 6; g.beginPath(); g.moveTo(-190, -430); g.lineTo(0, -230); g.lineTo(190, -430); g.stroke();
    /* a paper umbrella */
    g.save(); g.translate(110, -440); g.rotate(.5); g.strokeStyle = '#6b4a2e'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -120); g.stroke();
    g.fillStyle = '#d9576b'; g.beginPath(); g.moveTo(-80, -100); g.quadraticCurveTo(0, -190, 80, -100); g.closePath(); g.fill(); g.restore();
    g.restore();
  }
  function endBeat(g, t) {
    if (t < T.endPre || t >= DUR) return;
    var out = seg(t, T.seamIn, T.seamIn + .1), nr = NOREC; NOREC = nr || out > 0;
    g.save(); g.globalAlpha *= 1 - out;
    /* jury r1: the coaster and the martini are in place (under the napkin) before the napkin leaves, so the stage never empties */
    var tk = seg(t, T.endCut - .15, T.endCut + .05);
    if (tk > 0) { g.save(); g.globalAlpha *= tk; tag(g, 'OUR DRAWING', 100, 560, { col: CREAM, px: 30 }); g.restore(); }
    var dk = eo(seg(t, T.endPre, T.endPre + .4));
    g.globalAlpha *= clamp(dk * 2.5, 0, 1);
    /* coaster */
    g.save(); g.translate(CX, 1290 + (1 - dk) * 160);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(8, 14, 300, 60, 0, 0, TAU); g.fill();
    g.fillStyle = TEALD; g.beginPath(); g.ellipse(0, 0, 300, 60, 0, 0, TAU); g.fill(); g.strokeStyle = COPPER; g.lineWidth = 6; g.stroke();
    g.restore();
    var gy = 1270 + (1 - dk) * 260;
    glass(g, CX, gy, 1.25, t);
    var sk = seg(t, T.endCut + .35, T.endCut + .7);
    if (sk > 0) {
      g.save(); g.globalAlpha *= sk; g.strokeStyle = GREEN; g.lineWidth = 9; g.lineCap = 'round';
      for (var i = 0; i < 3; i++) { var bx = CX - 80 + i * 80, ph = TAU * (t - T.endCut) / 1.0 + i * 1.4; g.beginPath(); for (var yy = 0; yy <= 170; yy += 6) g.lineTo(bx + 14 * Math.sin(ph + yy / 22), gy - 560 - yy * sk); g.stroke(); }
      g.restore();
    }
    var qk = seg(t, T.endCut + .05, T.endCut + .2);
    if (qk > 0) titleTop(g, t, qk, ['WOULD YOU', 'DRINK HERE?']);
    g.restore(); NOREC = nr;
  }

  function props(g, t) {
    hookBeat(g, t); shownBeat(g, t); barBeat(g, t); dictBeat(g, t); fancyBeat(g, t); endBeat(g, t); whyBeat(g, t); tickList(g, t);
    var seamK = eio(seg(t, T.seamIn + .02, T.seamIn + .14));
    if (t >= T.seamIn) hookCard(g, t, seamK, { still: true });
    if (POSTERMODE || t < T.shownCut) { titleTop(g, t, 1); return; }
    if (t >= T.seamIn) titleTop(g, t, seamK);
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
  var POSTERMODE = false, STAGEC = '#1d1820';
  function stage(g) { g.fillStyle = STAGEC; g.fillRect(0, 0, W, H); }
  function railClip(g) { g.beginPath(); if (LIVE2.clip) g.rect(-40, 0, W + 80, BY1 + 20); else g.rect(-500, -500, 2080, BY1 + 520); g.clip(); }
  function plateLayer(g, t) {
    var u = CLIP.activePlate(t);
    if (!u) return;
    var k = seg(t, u.t0, u.t0 + .2) * (1 - seg(t, u.t1 - .2, u.t1));
    var dx = -50 * seg(t, u.t0, u.t1);
    g.save(); g.globalAlpha = k; g.translate(dx, 0); CLIP.plate(g, t, -30, 0, W + 110, H, { dim: .55, blur: 4 }); g.restore();
  }
  function frame(g, t) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    stage(g);
    if (LIVE2.bg) { g.drawImage(BG, 0, 0); plateLayer(g, t); }
    g.save(); railClip(g);
    props(g, t); g.restore();
    if (!POSTERMODE && LIVE.text) { captions(g, t); }
    if (LIVE2.bg) menuPull(g, t);
    if (LIVE.grain && NOISE && LIVE2.bg) { g.globalAlpha = .05; g.globalCompositeOperation = 'overlay'; var o = Math.floor(t * 24) * 37 % 256; g.fillStyle = g.createPattern(NOISE, 'repeat'); g.translate(-o, -o); g.fillRect(o, o, W, H); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  }
  function TEXTS(t) {
    var o = [];
    function Tx(id, text, a, b) { if (t >= a && t < b) o.push({ id: id, text: text, x0: 0, y0: 0, x1: 0, y1: 0 }); }
    var w1 = WIPES[1].t, w2 = WIPES[2].t;
    Tx('q1', 'WORST BAR', 0, T.shownCut); Tx('q2', 'NAME?', 0, T.shownCut);
    Tx('q1', 'WORST BAR', T.seamIn + .1, DUR + 1); Tx('q2', 'NAME?', T.seamIn + .1, DUR + 1);
    Tx('gta', 'GTA 6', .5, T.shownCut);
    Tx('tag', rate(U.hook), .5, T.shownCut);
    Tx('nm', 'EFFLUVIA', T.ringS + .2, T.shownCut);
    Tx('bad', '= A BAD SMELL', T.bad + .1, T.shownCut);
    Tx('mwh', 'MERRIAM-WEBSTER', T.bad + .08, T.shownCut);
    Tx('rs', 'ROCKSTAR', T.shownCut + .2, T.signCut - .1);
    Tx('el1', 'AN EXTENDED', T.shownCut + .2, T.signCut - .1); Tx('el2', 'LOOK', T.shownCut + .2, T.signCut - .1);
    Tx('tc', '10:12', T.shownCut + .2, T.signCut - .1);
    Tx('eff', '= EFFLUVIA', T.signCut + .3, w1);
    Tx('jas', 'JASON', T.jasW + .1, w1);
    Tx('bri', 'BRIAN', T.brW + .1, w1);
    Tx('ours', 'OUR CARD', w1 + .3, w2);
    Tx('mw', 'DICTIONARY · MERRIAM-WEBSTER', w1 + .3, w2);
    Tx('hw', 'ef·flu·vi·um', w1 + .3, w2);
    Tx('pl', 'noun · plural effluvia', w1 + .3, w2);
    Tx('d1a', '1 : an invisible emanation;', w1 + .3, w2); Tx('d1b', 'especially : an offensive', w1 + .3, w2); Tx('d1c', 'exhalation or smell', w1 + .3, w2);
    Tx('d2a', '2 : a by-product especially', w1 + .3, w2); Tx('d2b', 'in the form of waste', w1 + .3, w2);
    Tx('cock', 'COCKTAILS', T.cockW + .1, T.endPre - .1);
    Tx('roof', 'ROOFTOP', T.roofW + .1, T.endPre - .1);
    Tx('sky', 'SKYLINE VIEW', T.skyW + .1, T.endPre - .1);
    Tx('why', 'WHY THIS NAME?', T.whyCut + .2, T.endCut - .1);
    Tx('rsn', "ROCKSTAR HASN'T SAID", T.saidW + .1, T.endCut - .1);
    Tx('read', 'OUR READ', T.thinkW + .1, T.endCut - .1);
    Tx('joke', "IT'S THE JOKE", T.jokeW + .1, T.endCut - .1);
    Tx('fin1', 'WOULD YOU', T.endCut + .12, T.seamIn + .1); Tx('fin2', 'DRINK HERE?', T.endCut + .12, T.seamIn + .1);
    return o;
  }

  /* ---------- times, clips and sound events, all from the voice ---------- */
  /* the aligner's word starts can sit early; snap to the voice-activity onset nearest after */
  function vOn(t, win) { var best = t; if (window.VAD) for (var i = 0; i < window.VAD.length; i++) { var a = window.VAD[i][0]; if (a >= t - .05 && a <= t + (win || .6)) { best = a; break; } } return best; }
  /* a hit in a voice pause where there is one near, else quiet under the words */
  function GU(id, t, type, tol, gain, m, under) { G(id, t, type, tol, gain, m); if (!EV.some(function (e) { return e.id === id; })) U_(id, t, type, under == null ? .45 : under); return GT[id]; }
  function initTimes() {
    T.hookNameY = 1010; T.ringS = at('hook', '6'); T.bad = at('hook', 'rooftop') + .05; T.smellW = at('hook', 'bad');
    T.shownCut = start('shown') - .08; T.extW = at('shown', 'extended'); T.lookW = at('shown', 'look');
    T.signCut = at('shown', 'says') - .06; T.signW = at('shown', 'sign'); T.effW1 = vOn(at('shown', 'effluvia'), .3);
    T.jasW = at('meet', 'jason'); T.brW = at('meet', 'comes') - .05; T.panA = T.jasW - .35; T.panB = T.jasW + .45;
    var w1 = start('word') - .06, hold1 = .3;
    T.effW2 = vOn(at('word', 'effluvia'), .3); T.offW = at('word', 'offensive');
    T.orW = at('waste', 'or'); T.byW = at('waste', 'byproduct'); T.wasteW = at('waste', 'waste');
    var w2 = start('fancy') - .06, hold2 = .1;
    T.cockW = at('fancy', 'cocktails'); T.roofW = at('fancy', 'rooftop'); T.skyW = at('fancy', 'skyline');
    T.roofCut = T.roofW - .12; T.skyCut = T.skyW - .1;
    T.whyCut = start('why') - .08; T.saidW = vOn(at('why', 'rockstar'), .2) + .05; T.thinkW = at('why', 'said'); T.jokeW = at('why', 'said') - .05; T.jokeSay = at('why', 'joke');
    T.endCut = start('end') - .6; T.endPre = T.endCut - .6;
    T.seamIn = DUR - .3;
    var w0 = T.shownCut;
    WIPES = [{ t: w0, hold: 0 }, { t: w1, hold: hold1 }, { t: w2, hold: hold2 }];
    CLIP.reset();
    var hs = Math.floor(2.8 / T.shownCut * 100) / 100;
    U.hook = CLIP.use('sign', 0, T.shownCut, { from: .05, speed: hs, zoom: [1, 1], note: 'hook: An Extended Look 10:39.35 slowed (rate on the tag): the EFFLUVIA sign on the green wall; "Efflu" ringed and an EFFLUVIA chip on "GTA 6", EFFLUVIA = A BAD SMELL (MERRIAM-WEBSTER) by 2.0 s, under WORST BAR NAME?' });
    U.walk = CLIP.use('walkup', T.signCut, w1, { from: 0, speed: 1, zoom: [1, 1], note: 'sign + meet: Jason walks up to the bar (10:12.3); "Efflu" on the back bar ringed on "sign", then a pan to Jason and Brian, JASON / BRIAN chips by each on his name' });
    var canDur = T.roofCut - w2, cs = Math.min(1, .93 / canDur);
    U.can = CLIP.use('canopy', w2, T.roofCut, { from: 0, speed: Math.floor(cs * 100) / 100, zoom: [1, 1], note: 'fancy: Brian\'s table (10:49.6), the cocktails ringed on "cocktails", EFFLUVIA on the canopy behind ringed teal' });
    U.view = CLIP.use('view', T.roofCut, T.skyCut, { from: .5, speed: 1, zoom: [1, 1], note: 'fancy: the bar from behind the counter, the rooftop and ocean (10:42.8), ticked ROOFTOP on "rooftop"' });
    U.rail = CLIP.use('railing', T.skyCut, T.whyCut, { from: 0, speed: 1, zoom: [1, 1], note: 'fancy: Jason and Brian at the railing over the skyline (11:20.0), ticked SKYLINE VIEW on "skyline"' });
    U.seam = CLIP.use('sign', T.seamIn, DUR + .02, { from: .05, freeze: 0, zoom: [1, 1], note: 'loop seam: the frame-0 frame of the sign returns under WORST BAR NAME?' });
    CLIP.use('bar', T.shownCut, T.signCut, { plate: true, from: 0, speed: Math.min(1, 3.0 / (T.signCut - T.shownCut)), zoom: [1.08, 1.0], focus: [.6, .4], note: 'background plate: the bar (10:16.5), dimmed .55 under our menu page' });
    var rp = T.endCut - T.whyCut;
    CLIP.use('railing', T.whyCut, T.endCut, { plate: true, from: 1.6, speed: Math.min(1, 4.2 / rp), zoom: [1.08, 1.0], focus: [.5, .4], note: 'background plate: Jason and Brian smoke at the railing (11:21.6), dimmed .55 under our napkin' });
    /* sound: hits in the voice's pauses where there is one, else quiet under the words */
    G('h0', .02, 'thud', .1, .8, .02);
    U_('gta', .35, 'tick', .4);
    U_('ring', T.ringS, 'tick', .45);
    U_('bad', T.bad, 'stamp', .45);
    GU('c0', w0 - .02, 'slam', .25, .7, .02);
    U_('ext', T.extW, 'tick', .4);
    GU('look', T.lookW + .05, 'stamp', .3, .6, .02);
    GU('sc', T.signCut, 'thud', .2, .6, .02);
    U_('sign', T.signCut + .1, 'tick', .45);
    GU('eff', T.effW1 - .05, 'ding', .3, .6, .02);
    U_('jas', T.jasW, 'tick', .4); U_('bri', T.brW, 'tick', .4);
    GU('c1', w1 - .02, 'slam', .3, .7, .02);
    U_('hl1', T.effW2, 'pen', .35);
    U_('hl2', T.offW, 'pen', .4);
    U_('hl3', T.byW, 'pen', .35);
    U_('hl4', T.wasteW, 'pen', .4);
    GU('c2', w2 - .02, 'slam', .3, .7, .02);
    U_('ck1', T.cockW, 'tick', .45); U_('ck2', T.roofW, 'tick', .45); U_('ck3', T.skyW, 'tick', .45);
    GU('nap', T.whyCut + .05, 'thud', .25, .6, .02);
    GU('said', T.saidW, 'stamp', .3, .7, .02);
    GU('joke', T.jokeW + .1, 'ding', .3, .5, .02); U_('joke2', T.jokeSay, 'tick', .35);
    GU('ec', T.endCut, 'thud', .25, .7, .02);
    GU('glass', T.endCut + .35, 'ding', .3, .5, .02);
    GU('seam', T.seamIn, 'thud', .15, .6, .02);
    CUTS = [T.shownCut, T.signCut, w1, w2, T.roofCut, T.skyCut, T.whyCut, T.endCut];
    STRESS = [at('shown', 'extended'), at('shown', 'effluvia'), at('meet', 'jason'), at('meet', 'brian'), at('word', 'effluvia'), at('word', 'offensive'), at('waste', 'byproduct'), at('waste', 'waste'), at('fancy', 'cocktails'), at('fancy', 'rooftop'), at('fancy', 'skyline'), at('why', 'hasnt'), at('why', 'joke')];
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
    var TRIM = window.SFX_TRIM || {};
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
    var fonts = ['900 84px Archivo', '800 84px Archivo', '700 84px Archivo', '700 40px "Geist Mono"'];
    return Promise.all([CLIP.load('clips.json')].concat(fonts.map(function (f) { return document.fonts.load(f, 'Aa0?“…→+&\'×·–'); }))).then(function () { return document.fonts.ready; }).then(function () {
      BG = buildBG(); EV.length = 0; initTimes();
      window.FILM.POSTER = 1.95 + 1 / 120;
      window.FILM.SHOTS = [
        { id: 'hook', name: 'GTA 6: worst bar name?', t0: 0, t1: start('shown') },
        { id: 'shown', name: 'The sign says Effluvia', t0: start('shown'), t1: start('meet') },
        { id: 'meet', name: 'Jason meets Brian', t0: start('meet'), t1: start('word') },
        { id: 'word', name: 'Look it up', t0: start('word'), t1: start('waste') },
        { id: 'waste', name: 'Or waste', t0: start('waste'), t1: start('fancy') },
        { id: 'fancy', name: 'Cocktails, a rooftop, a view', t0: start('fancy'), t1: start('why') },
        { id: 'why', name: "Rockstar hasn't said", t0: start('why'), t1: start('end') },
        { id: 'end', name: 'Would you drink here?', t0: start('end'), t1: DUR }];
      window.READY = true;
    });
  }
  window.FILM = { bare: function () { ctx.setTransform(1, 0, 0, 1, 0, 0); stage(ctx); }, W: W, H: H, DUR: DUR, POSTER: 0, SLUG: 'gta-effluvia', SHOTS: [], init: init, render: render, frame: frame, LIVE: LIVE, LIVE2: LIVE2, T: T, GT: GT };
  window.BOUNDS_RUN = function (step) {
    BOUNDS = []; var o = {};
    for (var t = 0; t <= DUR + 1e-6; t += step || 1 / 15) { CURT = t; POSTERMODE = false; frame(ctx, t); }
    BOUNDS.forEach(function (b) { var r = o[b.text] || (o[b.text] = { text: b.text, from: b.t, to: b.t, x0: b.x0, x1: b.x1, y1: b.y1, n: 0 }); r.to = b.t; r.n++; r.x0 = Math.min(r.x0, b.x0); r.x1 = Math.max(r.x1, b.x1); r.y1 = Math.max(r.y1, b.y1); });
    BOUNDS = null; return Object.keys(o).map(function (k) { return o[k]; });
  };
  window.DUR = DUR; window.EV = EV; window.TEXTS = TEXTS; window.SCORE = SCORE; window.READY = false;
  window.render = function (t, s, sh, fps) { render(t, s, sh, fps); };
})();
