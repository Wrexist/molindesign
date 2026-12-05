/* "GTA 6: slim jim or smash?": Delta, VIDEO-PLAN format 5 on a format 7 find (an Extended Look detail, shown), slug gta-slimjim.
   Sources in BRIEF.md. In Rockstar's GTA VI: An Extended Look (Aug 27 2026), 6:05-6:09: Jason stands at a red car and the HUD
   shows two prompts, SLIM JIM and SMASH WINDOW (6:05.0-6:06.4); he works at the top edge of the driver's window (6:06.6-6:07.6)
   and the door opens with the glass whole (6:08.6-6:09.0). A slim jim is a thin metal strip that opens a car door without a key.
   Jury r1 fixes: at 6:06.4 (366.38, BRIEF F2b) the SLIM JIM line greys out while SMASH WINDOW stays white; we show that one frame
   and say only GREYS OUT.
   Never claimed: that the player pressed a button, what the R ring means, what SMASH WINDOW does, that every car has both.
   Pure function of t. Contract: window.FILM, DUR, render(t), READY, EV, TEXTS(t), SCORE(ctx). Engine from gta-roof;
   the set (a locksmith's pegboard over a parking lot), the key tags, OUR DRAWING and the steel wipe are this film's own. */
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
  var BODY = { swish: .26, tick: .05, thud: .2, stamp: .15, slam: .2, pen: .45 };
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
     THE SET: a locksmith's pegboard over a sunny parking lot. A brown perforated board with key blanks swinging on hooks
     (brass and steel), a yellow-striped curb stop, and asphalt with white bay lines like the lot in the source, drifting left.
     Flat, hand-built; no sky, no sun, no palms, no road.
     Native move: THE STEEL WIPE. A brushed-steel panel, cut at its bottom edge like the hook of a lockout tool, slides down over
     the frame and back up; a slot in it always shows the beat underneath. Two only.
     OUR DRAWING (fact beat only): a generic car door in cross-section and a thin metal strip, labelled as ours, never placed in
     the footage. Nothing on screen animates a button press or says what the R ring means.
     ===================================================================================================== */
  var BOARD_C = '#3d2d21', BRASS = '#c9a24a', STEEL = '#a3a9b1', GLASS = 'rgba(150,200,235,.28)';
  function buildBG() {
    var c = mk(W, H), g = c.getContext('2d'), r = mulberry(605);
    var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#17130f'); gr.addColorStop(1, '#1d1a18'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    /* the pegboard */
    g.fillStyle = BOARD_C; g.fillRect(0, 0, W, 1150);
    for (var y = 26; y < 1150; y += 44) for (var x = 22; x < W; x += 44) disc(g, x, y, 5.5, '#160f0a');
    for (var px = 0; px < W; px += 540) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(px, 0, 4, 1150); }
    var sh = g.createLinearGradient(0, 0, 0, 1150); sh.addColorStop(0, 'rgba(0,0,0,.15)'); sh.addColorStop(.7, 'rgba(0,0,0,.3)'); sh.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = sh; g.fillRect(0, 0, W, 1150);
    /* the hook rail */
    g.fillStyle = '#6e7178'; g.fillRect(0, 118, W, 14); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0, 118, W, 3);
    /* curb stop: yellow with ink stripes */
    g.fillStyle = SUN; g.fillRect(0, 1150, W, 46);
    g.save(); g.beginPath(); g.rect(0, 1150, W, 46); g.clip(); g.fillStyle = INK;
    for (var sx = -60; sx < W + 60; sx += 90) { g.beginPath(); g.moveTo(sx, 1196); g.lineTo(sx + 36, 1196); g.lineTo(sx + 82, 1150); g.lineTo(sx + 46, 1150); g.closePath(); g.fill(); }
    g.restore();
    g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(0, 1196, W, 12);
    /* the asphalt */
    g.fillStyle = '#2a2b2f'; g.fillRect(0, 1208, W, H - 1208);
    for (var k = 0; k < 7000; k++) { var yy = 1208 + r() * (H - 1208); g.fillStyle = r() < .5 ? 'rgba(255,255,255,.04)' : 'rgba(0,0,0,.18)'; g.fillRect(r() * W, yy, 1 + r() * 2, 1 + r() * 2); }
    for (var k2 = 0; k2 < 2500; k2++) { g.fillStyle = 'rgba(255,255,255,.02)'; g.fillRect(r() * W, r() * 1150, 1 + r() * 2, 1 + r() * 2); }
    var vg = g.createRadialGradient(510, 900, 420, 510, 900, 1300); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.45)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    return c;
  }
  /* a key blank: ring, bow, blade with cuts. Brass or steel */
  function keyBlank(g, x, y, ang, col, s) {
    g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, s);
    g.strokeStyle = '#8b8e95'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -24); g.lineTo(0, 0); g.stroke();
    g.beginPath(); g.arc(0, 10, 10, 0, TAU); g.lineWidth = 4; g.strokeStyle = '#b9bdc4'; g.stroke();
    g.fillStyle = col; g.beginPath(); g.arc(0, 44, 24, 0, TAU); g.fill();
    disc(g, 0, 36, 6, '#1a120c');
    g.fillRect(-7, 62, 14, 78);
    g.beginPath(); g.moveTo(7, 76); g.lineTo(17, 82); g.lineTo(7, 90); g.lineTo(17, 98); g.lineTo(17, 108); g.lineTo(7, 114); g.lineTo(15, 124); g.lineTo(7, 140); g.closePath(); g.fill();
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-3, 66, 3, 72);
    g.restore();
  }
  function shop(g, t) {
    for (var i = 0; i < 7; i++) {
      var x = 85 + i * 152, ph = i * 1.7, ang = .09 * Math.sin(TAU * (t / 2.6) + ph) + .04 * Math.sin(TAU * (t / 1.1) + ph * 2);
      keyBlank(g, x, 140, ang, i % 2 ? STEEL : BRASS, .95);
    }
    var off = (t * 70) % 300;
    g.save(); g.beginPath(); g.rect(0, 1208, W, H - 1208); g.clip();
    for (var bx = -300 - off; bx < W + 400; bx += 300) {
      g.fillStyle = 'rgba(255,248,236,.8)'; g.beginPath(); g.moveTo(bx, 1208); g.lineTo(bx + 16, 1208); g.lineTo(bx + 196, H); g.lineTo(bx + 180, H); g.closePath(); g.fill();
      g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(bx + 160, 1600, 60, 20, 0, 0, TAU); g.fill();
    }
    g.restore();
  }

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
  function stamp(g, s, x, y, px, t, a, bg, fg, rot) {
    var k = seg(t, a, a + .2); if (k <= 0) return; var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.translate(x, y); var sc = lerp(1.25, 1, eo(k)) * kn(t, a + .2, .08); g.scale(sc, sc); g.globalAlpha *= clamp(k * 3, 0, 1); chip(g, s, 0, 0, px, bg, fg, { rot: rot == null ? -.03 : rot }); g.restore(); NOREC = nr;
  }

  /* ---------- the steel wipe (native move): a brushed-steel panel with a hooked bottom edge slides down and back up;
     a slot in it always shows the beat underneath ---------- */
  function steelWipe(g, t) {
    for (var i = 0; i < WIPES.length; i++) {
      var c = WIPES[i].t, hold = WIPES[i].hold || 0, solid = !!WIPES[i].solid;
      if (t < c - .24 || t >= c + .34 + hold) continue;
      var k = t < c ? eio(seg(t, c - .24, c - .02)) : 1 - eio(seg(t, c + .04 + hold, c + .32 + hold));
      if (k <= 0) continue;
      var bot = 1500 * k, top = bot - 1520;
      g.save();
      g.beginPath(); g.moveTo(0, top); g.lineTo(W, top); g.lineTo(W, bot);
      /* the hook: a notch cut into the bottom edge, like the end of a lockout tool */
      g.lineTo(700, bot); g.lineTo(700, bot - 90); g.lineTo(640, bot - 90); g.lineTo(640, bot - 40); g.lineTo(560, bot - 40); g.lineTo(560, bot); g.lineTo(0, bot); g.closePath();
      var wy = bot - 620, wh = 300; if (!solid) { g.moveTo(200, wy); g.lineTo(200, wy + wh); g.lineTo(840, wy + wh); g.lineTo(840, wy); g.closePath(); }
      var sg = g.createLinearGradient(0, 0, W, 0); sg.addColorStop(0, '#6f757d'); sg.addColorStop(.35, '#c3c8ce'); sg.addColorStop(.6, '#8e949c'); sg.addColorStop(1, '#5f646b');
      g.fillStyle = sg; g.fill('evenodd');
      g.clip('evenodd');
      var drift = (t * 90) % 52;
      for (var s = -2; s < 60; s++) { g.fillStyle = s % 2 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.06)'; g.fillRect(0, top + s * 26 + drift, W, 3); }
      if (solid) {
        /* a lockout tool engraved into the plate: a long thin strip with a hooked tip, groove + highlight */
        [['rgba(30,33,38,.55)', 0], ['rgba(255,255,255,.35)', 3]].forEach(function (st) {
          g.strokeStyle = st[0]; g.lineWidth = 10; g.lineJoin = 'round'; g.beginPath();
          var ex = 300 + st[1], ey = bot - 1260 + st[1];
          g.arc(ex, ey - 34, 30, Math.PI * .5, Math.PI * 2.5); g.moveTo(ex, ey); g.lineTo(ex + 330, ey + 980); g.lineTo(ex + 392, ey + 958); g.lineTo(ex + 380, ey + 922); g.stroke();
        });
      }
      g.restore();
      g.save(); g.lineWidth = 8; g.strokeStyle = '#2b2e33'; if (!solid) g.strokeRect(200, wy, 640, wh); g.fillStyle = SUN; g.fillRect(0, bot - 8, 560, 8); g.fillRect(700, bot - 8, W - 700, 8); g.restore();
    }
  }
  function wiping(t) { for (var i = 0; i < WIPES.length; i++) if (t > WIPES[i].t - .26 && t < WIPES[i].t + .36 + (WIPES[i].hold || 0)) return true; return false; }

  /* =====================================================================================================
     BEATS
     ===================================================================================================== */
  var HOOKB = { x: 50, y: 545, w: 980, h: 880 }, BIG = { x: 40, y: 470, w: 1000, h: 960 };
  var T = {}, U = {}, BG, NOISE, WIPES = [];
  /* where things are in the source frames (1920 x 1080), read off full-res frames with a 100 px grid */
  var P1 = [696, 758, 130, 30], P2 = [732, 800, 200, 30], PR = [730, 780, 230, 90];   /* the two HUD prompts, 365.0-365.45 */
  var P1G = [700, 758, 150, 34];                                                              /* the greyed SLIM JIM line at 366.38 (icon + words) */
  var HANDS = { fz1: [725, 570, 90, 90], fz2: [755, 575, 90, 90] }, EDGE = { fz1: [640, 618], fz2: [650, 622] };
  var HOOKV = [[0, 700, 690, 920], [1, 735, 785, 430]];                                  /* hook framing: wide -> the prompts */

  function titleTop(g, t, k, chipK) {
    var nr = NOREC;
    if (chipK > 0) { NOREC = nr || chipK < .999; g.save(); g.globalAlpha *= chipK; chip(g, 'GTA 6', CX, 160, 80, SUN, INK, { rot: -.04 }); g.restore(); }
    if (k > 0) {
      NOREC = nr || k < .999; g.save(); g.globalAlpha *= k; var sc = lerp(1.06, 1, eo(k));
      g.translate(CX, 300); g.scale(sc, sc); T2(g, 'SLIM JIM', 0, 0, 136, { col: CREAM, max: 820, stroke: 12, scol: '#121318' });
      g.translate(0, 128); T2(g, 'OR SMASH?', 0, 0, 136, { col: SUN, max: 820, stroke: 12, scol: '#121318' }); g.restore();
    }
    NOREC = nr;
  }
  function hookView(t) {
    var z = eio(seg(t, T.zoomA, T.zoomB)), drift = seg(t, 0, T.zoomA);
    var a = HOOKV[0], b = HOOKV[1], sw0 = a[3] - 90 * drift;
    return [lerp(a[1], b[1], z), lerp(a[2], b[2], z), lerp(sw0, b[3], z)];
  }
  /* hook: the real prompt frame, 0.25x, the camera pushes in until the two prompts fill the card */
  function hookCard(g, t, u, k, o) {
    if (k <= 0) return; o = o || {}; var nr = NOREC; NOREC = nr || k < .999;
    var v = o.view || hookView(t), B = HOOKB;
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1); var sc = lerp(.94, 1, eo(k)); g.translate(CX, B.y + B.h / 2); g.scale(sc, sc); g.translate(-CX, -(B.y + B.h / 2));
    frameBox(g, B);
    var map = crop(g, u, t, B, v[0], v[1], v[2], { br: 1.06, smooth: true });
    if (o.ring) ringE(g, map, PR, o.ring, SUN, 9, 22);
    if (o.credit) {
      g.save(); g.globalAlpha *= o.credit; CLIP.credit(g, u, 112, B.y + 52, '700 30px "Geist Mono", monospace');
      tag(g, '6:05 · ' + U.hook.speed.toFixed(2) + '× SLOW-MO', B.x + 50, B.y + B.h - 44, { col: SUN }); g.restore();
    }
    g.restore(); NOREC = nr;
  }
  function hookBeat(g, t) {
    if (t >= T.shownCut) return;
    var out = seg(t, T.shownCut - .12, T.shownCut);
    g.save(); g.globalAlpha *= 1 - out; hookCard(g, t, U.hook, 1, { credit: seg(t, .35, .5), ring: seg(t, T.zoomB - .05, T.zoomB + .2) }); g.restore();
  }

  /* shown: a locksmith's key tag for Rockstar's video; 6:05 is on it from its first frame, static (no rolling counter) */
  function keyTagShape(g, x, y, w, h) {
    g.beginPath(); g.moveTo(x + 90, y); g.lineTo(x + w - 90, y); g.lineTo(x + w, y + 90); g.lineTo(x + w, y + h - 24); g.quadraticCurveTo(x + w, y + h, x + w - 24, y + h);
    g.lineTo(x + 24, y + h); g.quadraticCurveTo(x, y + h, x, y + h - 24); g.lineTo(x, y + 90); g.closePath();
  }
  function shownBeat(g, t) {
    if (t < T.shownCut || t >= T.choiceCut) return;
    var k = eo(seg(t, T.shownCut, T.shownCut + .3)), nr = NOREC; NOREC = nr || k < .999;
    var X = 130, Y = 520 + 160 * (1 - k), w = 760, h = 820, sw = .035 * Math.sin(TAU * (t - T.shownCut) / 2.4) + .05 * (1 - k);
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1);
    g.translate(CX, Y - 120); g.rotate(sw); g.translate(-CX, -(Y - 120));
    g.strokeStyle = '#d8cdb8'; g.lineWidth = 5; g.beginPath(); g.moveTo(CX, Y - 120); g.lineTo(CX, Y + 70); g.stroke();
    keyTagShape(g, X + 10, Y + 16, w, h); g.fillStyle = 'rgba(0,0,0,.45)'; g.fill();
    keyTagShape(g, X, Y, w, h); g.fillStyle = CREAM; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    disc(g, CX, Y + 70, 30, '#2b2e33'); disc(g, CX, Y + 70, 20, BOARD_C);
    g.beginPath(); g.arc(CX, Y + 70, 38, 0, TAU); g.lineWidth = 6; g.strokeStyle = STEEL; g.stroke();
    M2(g, 'ROCKSTAR GAMES', CX, Y + 170, 40, { align: 'center', ls: 6, col: INK });
    T2(g, 'AN EXTENDED LOOK', CX, Y + 265, 92, { col: INK, max: 680 });
    g.fillStyle = INK; g.fillRect(X + 60, Y + 335, w - 120, 6);
    var sk = seg(t, T.tcW, T.tcW + .14);
    if (sk > 0) { var nr3 = NOREC; NOREC = nr3 || sk < .999; g.save(); g.globalAlpha *= clamp(sk * 3, 0, 1); g.translate(CX, Y + 520); var ss = lerp(1.6, 1, eo(sk)) * kn(t, T.tcW + .2, .1); g.scale(ss, ss); T2(g, '6:05', 0, 0, 250, { col: RED, st: 'normal' }); g.restore(); NOREC = nr3; }
    var ik = seg(t, T.tcW + .25, T.tcW + .45);
    if (ik > 0) { g.save(); g.globalAlpha *= ik; M2(g, 'AUG 27, 2026', CX, Y + 720, 40, { align: 'center', ls: 3, col: INK }); g.restore(); }
    g.restore(); NOREC = nr;
  }

  /* choice: FREEZE 6:06.4, one frame (366.38, BRIEF F2b): the SLIM JIM line has greyed out, SMASH WINDOW is still white.
     We ring the grey line and say only that it greys out; nothing says or shows that a button was pressed. */
  function choiceView(t) { var p = seg(t, T.choiceCut, T.gapIn); return [712, 772, lerp(600, 530, eio(p))]; }
  function choiceBeat(g, t) {
    if (t < T.choiceCut || t >= T.gapIn + .02) return;
    var B = BIG, u = U.choice, k = eo(seg(t, T.choiceCut, T.choiceCut + .12)), nr = NOREC, v = choiceView(t);
    NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1); var sc = lerp(1.08, 1, k); g.translate(CX, B.y + B.h / 2); g.scale(sc, sc); g.translate(-CX, -(B.y + B.h / 2));
    frameBox(g, B);
    var map = crop(g, u, Math.min(t, u.t1 - 1e-3), B, v[0], v[1], v[2], { br: 1.06 });
    var pulse = t >= T.slimW && t < T.slimW + .35 ? 1 - seg(t, T.slimW, T.slimW + .35) : 0;
    var gr = ringE(g, map, P1G, seg(t, T.greyIn, T.greyIn + .25), pulse > 0 ? CREAM : SUN, 8 + 5 * pulse, 16 + 10 * pulse);
    CLIP.credit(g, u, 112, B.y + 52, '700 30px "Geist Mono", monospace');
    tag(g, 'FREEZE · 6:06.4', B.x + 60, B.y + B.h - 50, { col: SUN });
    g.restore(); NOREC = nr;
    if (k < .999) return;
    var a1 = map(P1[0] - P1[2] / 2 - 26, P1[1]), a2 = map(P2[0] - P2[2] / 2 - 26, P2[1]);
    sticker(g, 'SLIM JIM', 290, 690, 92, seg(t, T.slimIn, T.slimIn + .2), { lx: a1[0], ly: a1[1], rot: -.04, t: t, knock: T.slimW });
    sticker(g, 'SMASH WINDOW', 510, 1200, 84, seg(t, T.smashIn, T.smashIn + .2), { lx: a2[0], ly: a2[1], rot: .03, t: t, knock: T.smashW });
    if (gr) sticker(g, 'GREYS OUT', 700, 740, 72, seg(t, T.greyIn, T.greyIn + .2), { lx: gr[0] + gr[2] * .22, ly: gr[1] - gr[3] * .45, rot: .03, t: t, knock: T.slimW, bg: '#c4c7cc', fg: INK, line: '#c4c7cc' });
  }
  /* edge: two single-frame freezes, 6:06.9 and 6:07.3: his hands at the top edge of the driver's window. The crop stops at
     x 915 so the R icon (6:06.8-6:07.8) stays out of frame: we don't say what it means */
  function edgeBeat(g, t) {
    if (t < T.edgeCut || t >= T.doorCut) return;
    var B = BIG, u = t < T.fz2Cut ? U.fz1 : U.fz2, key = u === U.fz1 ? 'fz1' : 'fz2', nr = NOREC;
    /* the card is already in place under the steel wipe (no entrance); FREEZE 6:07.3 pushes 1.0 -> 1.15x toward the hands,
       keeping the crop's right edge at x 915 */
    var k = 1, p = eio(seg(t, u.t0, u.t1)), sw = key === 'fz1' ? lerp(560, 540, p) : lerp(560, 560 / 1.15, p), cx = 915 - sw / 2, cy = key === 'fz1' ? 600 : lerp(600, 585, p);
    var bump = key === 'fz2' ? kn(t, u.t0, .05) : 1;
    NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1); var sc = lerp(1.08, 1, k) * bump; g.translate(CX, B.y + B.h / 2); g.scale(sc, sc); g.translate(-CX, -(B.y + B.h / 2));
    frameBox(g, B);
    var map = crop(g, u, t, B, cx, cy, sw, { br: 1.08 });
    var pulse = t >= T.edgeW && t < T.edgeW + .35 ? 1 - seg(t, T.edgeW, T.edgeW + .35) : 0;
    ringE(g, map, HANDS[key], key === 'fz1' ? 1 : seg(t, u.t0 + .1, u.t0 + .3), pulse > 0 ? CREAM : SUN, 8 + 6 * pulse, 22 + 12 * pulse);
    CLIP.credit(g, u, 112, B.y + 52, '700 30px "Geist Mono", monospace');
    chip(g, 'FREEZE', B.x + 200, B.y + B.h - 60, 64, CORAL, CREAM, { rot: -.03 });
    tag(g, key === 'fz1' ? '6:06.9' : '6:07.3', B.x + 340, B.y + B.h - 60, { col: SUN, px: 44 });
    var e = map(EDGE[key][0], EDGE[key][1]);
    g.restore();
    var ek = seg(t, T.edgeIn, T.edgeIn + .2);
    if (ek > 0) { var ex = e[0], ey = e[1]; sticker(g, 'WINDOW EDGE', 390, 680, 76, ek, { lx: ex, ly: ey, rot: -.04, t: t, knock: T.edgeW }); }
    NOREC = nr;
  }
  /* door: 6:08.6-6:09.0 at 0.2x (labelled, frames blended): he opens the door, the glass is whole */
  var DOORWIN = [500, 655, 300, 150], DOOREDGE = [660, 800], DOORRATE = '';
  function doorBeat(g, t) {
    if (t < T.doorCut || t >= T.factCut) return;
    var B = BIG, u = U.door, tt = clamp(t, u.t0, u.t1 - 1e-3), k = eo(seg(t, T.doorCut, T.doorCut + .2)), out = seg(t, T.factCut - .12, T.factCut), nr = NOREC;
    NOREC = nr || k < .999 || out > 0;
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1) * (1 - out); var sc = lerp(.92, 1, k); g.translate(CX, B.y + B.h / 2); g.scale(sc, sc); g.translate(-CX, -(B.y + B.h / 2));
    frameBox(g, B);
    var map = crop(g, u, tt, B, 560, 690, lerp(900, 840, seg(t, T.doorCut, T.factCut)), { br: 1.06, smooth: true });
    var nbOut = 1 - seg(t, T.opensW - .15, T.opensW + .05), gr = ringE(g, map, DOORWIN, seg(t, T.glassW, T.glassW + .25) * nbOut, SUN, 8, 18);
    CLIP.credit(g, u, 112, B.y + 52, '700 30px "Geist Mono", monospace');
    tag(g, '6:08.6–6:09.0', B.x + 60, B.y + B.h - 50, { col: SUN });
    var sk = seg(t, T.doorCut, T.doorCut + .05);
    if (sk > 0) { g.save(); g.globalAlpha *= clamp(sk * 3, 0, 1); chip(g, DOORRATE, 700, B.y + B.h - 50, 56, CORAL, CREAM, { rot: .03 }); g.restore(); }
    var de = map(DOOREDGE[0], DOOREDGE[1]);
    g.restore();
    var nbk = seg(t, T.nbIn, T.nbIn + .2) * (1 - out);
    if (gr && nbOut > .02) sticker(g, 'NOT BROKEN', 330, 640, 80, nbk, { lx: gr[0], ly: gr[1] - gr[3] / 2, rot: -.04, t: t, knock: T.brokeS });
    else sticker(g, 'NOT BROKEN', 330, 640, 80, nbk, { rot: -.04, t: t, knock: T.brokeS });
    NOREC = nr;
  }

  /* fact: OUR DRAWING. A car door seen from the side, in the red of the source car (not that car: no badge, no plate): the
     window with its chrome frame and the B-pillar, a chrome pull handle, the belt seal under the glass. A thin steel strip
     (9 px band) slides down into the seal on "slim jim" and again on "strip", 300 px of it still in view; then a padlock icon
     opens and a key is crossed out. */
  var CARRED = '#b8282b', CARDARK = '#6e1416', CHROME = '#d3d8de';
  function door2(g, x, y, w, h) {
    var bx = x + w - 120, seal = y + 380;
    /* the roof edge (the source car has a dark top) */
    g.beginPath(); g.moveTo(x + 150, y + 36); g.quadraticCurveTo(x + 230, y - 14, x + 330, y - 14); g.lineTo(x + w - 20, y - 14); g.lineTo(x + w - 20, y + 36); g.closePath();
    g.fillStyle = '#2a2522'; g.fill();
    /* glass */
    g.beginPath(); g.moveTo(x + 40, seal - 4); g.lineTo(x + 205, y + 50); g.lineTo(bx - 4, y + 50); g.lineTo(bx - 4, seal - 4); g.closePath();
    g.fillStyle = GLASS; g.fill(); g.lineWidth = 12; g.strokeStyle = CHROME; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 7; g.beginPath(); g.moveTo(x + 330, y + 90); g.lineTo(x + 230, y + 300); g.stroke(); g.beginPath(); g.moveTo(x + 390, y + 90); g.lineTo(x + 320, y + 230); g.stroke();
    /* B-pillar */
    g.fillStyle = '#1b1c20'; g.fillRect(bx, y + 30, 54, seal - y - 30); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(bx + 6, y + 30, 5, seal - y - 30);
    /* door skin, red, darker toward the sill */
    var rg = g.createLinearGradient(0, seal, 0, y + h); rg.addColorStop(0, CARRED); rg.addColorStop(.55, '#a32226'); rg.addColorStop(1, CARDARK);
    g.beginPath(); g.moveTo(x + 10, seal); g.lineTo(x + w, seal); g.lineTo(x + w, y + h - 40); g.quadraticCurveTo(x + w, y + h, x + w - 40, y + h);
    g.lineTo(x + 70, y + h); g.quadraticCurveTo(x, y + h - 10, x + 4, y + h - 120); g.closePath(); g.fillStyle = rg; g.fill();
    /* the door's cut line (rear seam) and a body crease */
    g.strokeStyle = '#3a0c0e'; g.lineWidth = 5; g.beginPath(); g.moveTo(bx + 54, seal); g.lineTo(bx + 54, y + h - 8); g.stroke();
    g.strokeStyle = 'rgba(255,190,180,.35)'; g.lineWidth = 4; g.beginPath(); g.moveTo(x + 20, seal + 150); g.lineTo(x + w - 4, seal + 140); g.stroke();
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.moveTo(x + 20, seal + 156); g.lineTo(x + w - 4, seal + 146); g.stroke();
    /* belt chrome and the seal gap the strip goes into */
    g.fillStyle = CHROME; g.fillRect(x + 14, seal - 6, bx + 54 - x - 14, 12); g.fillStyle = '#111215'; g.fillRect(x + 14, seal + 6, bx + 54 - x - 14, 5);
    /* side mirror */
    g.beginPath(); g.ellipse(x + 78, seal - 40, 46, 26, -.15, 0, TAU); g.fillStyle = CHROME; g.fill(); g.lineWidth = 4; g.strokeStyle = '#7d838b'; g.stroke();
    /* chrome pull handle near the rear of the door, as in the footage, and its recess */
    rr(g, bx - 230, seal + 62, 170, 34, 12); g.fillStyle = '#3d0e10'; g.fill();
    rr(g, bx - 236, seal + 52, 182, 26, 12); g.fillStyle = CHROME; g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(bx - 226, seal + 56, 160, 4);
    return seal;
  }
  /* the slim jim: a thin steel band, a small bent loop at the top and a notched hook at the tip */
  function slimJim(g, x, y, len) {
    g.save();
    g.strokeStyle = '#c9ced5'; g.lineWidth = 7; g.beginPath(); g.arc(x, y - 22, 20, Math.PI * .5, Math.PI * 2.5); g.stroke();
    var sg = g.createLinearGradient(x - 5, 0, x + 5, 0); sg.addColorStop(0, '#8a9098'); sg.addColorStop(.5, '#f1f3f6'); sg.addColorStop(1, '#8a9098');
    g.fillStyle = sg; g.fillRect(x - 4.5, y, 9, len);
    g.fillRect(x - 4.5, y + len - 9, 34, 9); g.fillRect(x + 20.5, y + len - 30, 9, 30);
    g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 2; g.strokeRect(x - 4.5, y, 9, len);
    g.restore();
  }
  var DOORB = { x: 130, y: 580, w: 780, h: 740 };
  function factBeat(g, t) {
    if (t < T.factCut || t >= T.endCut) return;
    var k = eo(seg(t, T.factCut, T.factCut + .3)), nr = NOREC; NOREC = nr || k < .999;
    var D = DOORB, bob = 5 * Math.sin(TAU * (t - T.factCut) / 2.2), off = 120 * (1 - k) + bob, seal;
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1);
    tag(g, 'OUR DRAWING', 100, 500 + bob, { col: CREAM });
    g.translate(0, off); seal = door2(g, D.x, D.y, D.w, D.h) + off;
    g.restore();
    /* the strip slides down into the seal, on "slim jim" and again on "strip"; below the seal it is inside the door (not drawn) */
    var sx = 520, len = 500, drop = eio(seg(t, T.sjW, T.sjW + .45)) * 120 + eio(seg(t, T.stripW, T.stripW + .4)) * 80, sy = seal - len + drop;
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1);
    g.beginPath(); g.rect(0, 0, W, seal); g.clip(); slimJim(g, sx, sy, len);
    g.restore();
    sticker(g, 'THIN METAL STRIP', 370, 1098 + bob, 62, seg(t, T.thinW, T.thinW + .2), { lx: sx - 8, ly: seal - 60, rot: -.04, t: t, knock: T.thinW + .2 });
    /* opens: a padlock icon, its shackle lifts on "opens" */
    var ok = seg(t, T.opensF - .1, T.opensF + .1), lift = eio(seg(t, T.opensF, T.opensF + .25)), lx = 770, ly = 1205 + bob;
    if (ok > 0) {
      g.save(); g.globalAlpha *= clamp(ok * 3, 0, 1);
      g.lineWidth = 14; g.strokeStyle = CREAM; g.beginPath(); g.arc(lx, ly - 40 - 30 * lift, 38, Math.PI, 0); g.lineTo(lx + 38, ly - 40 - 30 * lift + (lift > .5 ? 0 : 40)); g.moveTo(lx - 38, ly - 40 - 30 * lift); g.lineTo(lx - 38, ly - 10); g.stroke();
      rr(g, lx - 60, ly - 20, 120, 100, 14); g.fillStyle = SUN; g.fill(); disc(g, lx, ly + 22, 10, INK);
      g.restore();
    }
    /* without a key: a key crossed out */
    var kk = seg(t, T.keyIn, T.keyIn + .2);
    if (kk > 0) {
      var nr2 = NOREC; NOREC = nr2 || kk < .999;
      g.save(); g.globalAlpha *= clamp(kk * 3, 0, 1); g.translate(330, 1250 + bob); var s2 = lerp(1.3, 1, eo(kk)) * kn(t, T.keyW, .12); g.scale(s2, s2);
      rr(g, -170, -70, 340, 140, 20); g.fillStyle = PANEL; g.fill(); g.lineWidth = 5; g.strokeStyle = CREAM; g.stroke();
      keyBlank(g, -100, -40, -Math.PI / 2, BRASS, .8);
      T2(g, 'NO KEY', 50, 0, 64, { col: CREAM });
      g.strokeStyle = CORAL; g.lineWidth = 12; g.beginPath(); g.moveTo(-150, 50); g.lineTo(-30, -50); g.stroke();
      g.restore(); NOREC = nr2;
    }
    var sk = seg(t, T.factCut + .35, T.factCut + .55);
    if (sk > 0) { g.save(); g.globalAlpha *= sk; tag(g, 'SOURCE: WIKIPEDIA · SLIM JIM', CX, 1392, { align: 'center', col: CREAM, px: 36 }); g.restore(); }
    NOREC = nr;
  }
  /* end: two key tags of the same size and colour, side by side; nothing points at either */
  function endBeat(g, t) {
    if (t < T.endCut - .02 || t >= DUR) return;
    var k = eo(seg(t, T.endCut, T.endCut + .3)), out = seg(t, T.seamIn, T.seamIn + .2), nr = NOREC; NOREC = nr || k < .999 || out > 0;
    g.save(); g.globalAlpha *= (1 - out) * clamp(k * 2, 0, 1);
    [['SLIM', 'JIM', 100], ['SMASH', 'WINDOW', 520]].forEach(function (p, i) {
      var X = p[2], Y = 640 + 120 * (1 - k), w = 400, h = 640, rot = .035 * Math.sin(TAU * (t - T.endCut) / 2 + i * Math.PI);
      g.save(); g.translate(X + w / 2, Y - 100); g.rotate(rot); g.translate(-(X + w / 2), -(Y - 100));
      g.strokeStyle = '#d8cdb8'; g.lineWidth = 5; g.beginPath(); g.moveTo(X + w / 2, Y - 100); g.lineTo(X + w / 2, Y + 60); g.stroke();
      keyTagShape(g, X + 8, Y + 14, w, h); g.fillStyle = 'rgba(0,0,0,.45)'; g.fill();
      keyTagShape(g, X, Y, w, h); g.fillStyle = CREAM; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
      disc(g, X + w / 2, Y + 60, 24, '#2b2e33');
      T2(g, p[0], X + w / 2, Y + 270, 104, { col: INK, max: w - 70 });
      T2(g, p[1], X + w / 2, Y + 400, 104, { col: INK, max: w - 70 });
      g.restore();
    });
    g.restore(); NOREC = nr;
  }

  function props(g, t) {
    hookBeat(g, t); shownBeat(g, t); choiceBeat(g, t); edgeBeat(g, t); doorBeat(g, t); factBeat(g, t); endBeat(g, t);
    var seamK = eio(seg(t, T.seamIn, T.seamIn + .2));
    if (t >= T.seamIn) hookCard(g, t, U.seam, seamK, { view: hookView(0), credit: 0 });
    /* the top line: GTA 6 + SLIM JIM OR SMASH? in the hook, again on the vote, and at the seam */
    if (POSTERMODE || t < T.shownCut) { var o = POSTERMODE ? 0 : seg(t, T.shownCut - .12, T.shownCut); titleTop(g, t, 1 - o, 1 - o); return; }
    if (t >= T.endCut) { var ek = seg(t, T.endCut, T.endCut + .25); titleTop(g, t, ek, ek); }
  }
  /* CAPTIONS: navy tape near the top of the safe box, phrase by phrase (hook and end have their own boards) */
  var BREAK = {}, SPLIT = {};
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
  var POSTERMODE = false, STAGEC = '#17130f';
  function stage(g) { g.fillStyle = STAGEC; g.fillRect(0, 0, W, H); }
  function railClip(g) { g.beginPath(); if (LIVE2.clip) g.rect(-40, 0, W + 80, BY1 + 20); else g.rect(-500, -500, 2080, BY1 + 520); g.clip(); }
  function plateLayer(g, t) {
    var u = CLIP.activePlate(t);
    if (!u) return;
    var k = seg(t, u.t0, u.t0 + .2) * (1 - seg(t, u.t1 - .2, u.t1));
    if (u.t1 >= DUR) k = seg(t, u.t0, u.t0 + .2);
    var dx = -50 * seg(t, u.t0, u.t1);
    g.save(); g.globalAlpha = k; g.translate(dx, 0); CLIP.plate(g, t, -30, 0, W + 110, H, { dim: .62, blur: 4 }); g.restore();
  }
  function frame(g, t) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    stage(g);
    if (LIVE2.bg) { g.drawImage(BG, 0, 0); shop(g, t); plateLayer(g, t); }
    g.save(); railClip(g);
    props(g, t); g.restore();
    if (!POSTERMODE && LIVE.text) { captions(g, t); }
    if (LIVE2.bg) steelWipe(g, t);
    if (LIVE.grain && NOISE && LIVE2.bg) { g.globalAlpha = .05; g.globalCompositeOperation = 'overlay'; var o = Math.floor(t * 24) * 37 % 256; g.fillStyle = g.createPattern(NOISE, 'repeat'); g.translate(-o, -o); g.fillRect(o, o, W, H); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  }
  function TEXTS(t) {
    var o = [];
    function Tx(id, text, a, b) { if (t >= a && t < b) o.push({ id: id, text: text, x0: 0, y0: 0, x1: 0, y1: 0 }); }
    Tx('gta', 'GTA 6', 0, T.shownCut); Tx('gta', 'GTA 6', T.endCut + .1, DUR + 1);
    Tx('q', 'SLIM JIM OR SMASH?', 0, T.shownCut); Tx('q', 'SLIM JIM OR SMASH?', T.endCut + .1, DUR + 1);
    Tx('rs', 'ROCKSTAR GAMES', T.shownCut + .05, T.choiceCut - .02); Tx('el', 'AN EXTENDED LOOK', T.shownCut + .05, T.choiceCut - .02);
    Tx('tc', '6:05', T.tcW + .05, T.choiceCut - .05);
    /* chips count until the steel panel's edge passes their centre */
    Tx('slim', 'SLIM JIM', T.slimIn + .1, T.wipeA - .13); Tx('smash', 'SMASH WINDOW', T.smashIn + .1, T.wipeA - .12); Tx('grey', 'GREYS OUT', T.greyIn + .1, T.wipeA - .1);
    Tx('fz', 'FREEZE', T.edgeCut + .1, T.doorCut); Tx('edge', 'WINDOW EDGE', T.edgeCut + .1, T.doorCut);
    Tx('slow', DOORRATE, T.doorCut + .02, T.factCut); Tx('nb', 'NOT BROKEN', T.nbIn + .1, T.factCut - .05);
    Tx('ours', 'OUR DRAWING', T.factCut + .3, T.endCut); Tx('thin', 'THIN METAL STRIP', T.thinW + .1, T.endCut); Tx('nokey', 'NO KEY', T.keyIn + .1, T.endCut);
    Tx('tags', 'SLIM JIM SMASH WINDOW', T.endCut + .05, T.seamIn + .05);
    return o;
  }

  /* ---------- times, clips and sound events, all from the voice ---------- */
  function initTimes() {
    T.zoomA = .3; T.zoomB = at('hook', 'take') + .05;
    T.shownCut = lastw('hook') + .02;
    T.tcW = T.shownCut + .03;
    T.choiceCut = start('choice') - .05; T.promptsW = at('choice', 'options'); T.slimW = at('choice', 'slim'); T.smashW = at('choice', 'smash');
    T.slimIn = T.choiceCut + .12; T.smashIn = T.slimIn + .01; T.greyIn = T.promptsW;
    /* the steel wipe closes over FREEZE 6:06.4, holds shut (all ours) and opens on FREEZE 6:06.9, already in place */
    T.edgeCut = start('edge') - .02; T.wipeHold = .28;
    T.wipeA = T.edgeCut - .04 - T.wipeHold; T.gapIn = T.wipeA - .02;
    T.edgeW = at('edge', 'edge'); T.edgeIn = T.edgeCut - .2; T.fz2Cut = T.edgeW - .08;
    T.doorCut = start('door') - .22; T.glassW = at('door', 'glass'); T.brokeS = at('door', 'breaks'); T.opensW = at('door', 'opens');
    /* the door shot runs 6:08.6-6:09.0 (0.4 s of source) and ends as "opens" ends: the rate is what that takes */
    T.factCut = lastw('door') + .03; T.nbIn = T.doorCut + .05;
    var doorRate = .4 / (T.factCut - T.doorCut); DOORRATE = doorRate.toFixed(2) + '× SLOW-MO';
    T.sjW = at('fact', 'slim'); T.thinW = at('fact', 'thin'); T.stripW = at('fact', 'strip'); T.opensF = at('fact', 'opens'); T.keyW = at('fact', 'key'); T.keyIn = at('fact', 'strip') + .5;
    T.endCut = lastw('fact') + .1;
    T.seamIn = DUR - .25;
    CLIP.reset();
    var M = CLIP.manifest().clips;
    /* hook: the 14 frames of 6:05.0-6:05.43 spread over the whole hook card, so the tag's rate is the real one (no hidden freeze) */
    U.hook = CLIP.use('prompts', 0, T.shownCut, { from: 0, speed: Math.floor(.43 / T.shownCut * 100) / 100, zoom: [1, 1], note: 'hook: An Extended Look 6:05.0-6:05.43 in slow motion (rate printed on the tag, no freeze), 980 px wide: Jason at the red car with the two real HUD prompts, SLIM JIM and SMASH WINDOW; the camera pushes in from 0.3 s until the prompts fill the card and a ring lands on them on "take"; under SLIM JIM OR SMASH? and the GTA 6 chip; credit and time tag in at 0.35 s' });
    U.choice = CLIP.use('lit', T.choiceCut, T.gapIn, { from: 0, freeze: 0, zoom: [1, 1], note: 'choice: FREEZE 6:06.4 (one frame, 366.38, BRIEF F2b), full width: the SLIM JIM line has greyed out while SMASH WINDOW stays white; ring and GREYS OUT on the grey line, our SLIM JIM and SMASH WINDOW chips with leaders to each real prompt line; nothing says a button was pressed' });
    U.fz1 = CLIP.use('fz1', T.edgeCut, T.fz2Cut, { from: 0, freeze: 0, zoom: [1, 1], note: 'edge: FREEZE 6:06.9 (one frame), full width, uncovered by the steel wipe with ring and WINDOW EDGE already in: his hands at the top edge of the driver window; cropped so the R icon stays out' });
    U.fz2 = CLIP.use('fz2', T.fz2Cut, T.doorCut, { from: 0, freeze: 0, zoom: [1, 1], note: 'edge: FREEZE 6:07.3 (one frame), full width, slow push 1.0-1.15x toward the hands, ringed, WINDOW EDGE chip on "edge"; cropped so the R icon stays out' });
    U.door = CLIP.use('door', T.doorCut, T.factCut, { from: .05, speed: doorRate, zoom: [1, 1], note: 'door: An Extended Look 6:08.6-6:09.0 in slow motion (rate printed on the chip, frames blended), full width: the door swings open with the window glass whole; NOT BROKEN on the glass' });
    U.seam = CLIP.use('prompts', T.seamIn, DUR + .02, { from: 0, freeze: 0, zoom: [1, 1], note: 'loop seam: the frame-0 prompt frame (6:05.0) returns under SLIM JIM OR SMASH?' });
    function plate(name, t0, t1, from) { return CLIP.use(name, t0, t1, { plate: true, from: from, speed: 1, zoom: [1.08, 1.0], focus: [.5, .5], note: 'background plate' }); }
    var pe = Math.min(T.choiceCut, T.shownCut + 2.75);
    plate('pc', T.shownCut, pe, 0);
    plate('pb', T.endCut, Math.min(DUR, T.endCut + 2.58), 0);
    WIPES = [{ t: T.wipeA, hold: T.wipeHold, solid: true }, { t: T.endCut }];
    G('h0', .02, 'tick', .1, 1, .02);
    G('zoom', T.zoomA + .1, 'swish', .3, .8, .03);
    G('ring', T.zoomB, 'tick', .3, 1, .03);
    G('sc', T.shownCut - .05, 'thud', .15, .6, .02);
    U_('tc', T.tcW + .03, 'slam', .45);
    G('cc', T.choiceCut, 'tick', .2, 1, .03);
    U_('pops', T.slimIn, 'tick', .45);
    U_('slim', T.slimW, 'tick', .4);
    U_('smash', T.smashW, 'tick', .45);
    G('w0', WIPES[0].t - .22, 'swish', .2, 1, .02); U_('w1', WIPES[1].t - .22, 'swish', .45);
    G('fz1', T.edgeCut, 'stamp', .15, .8, .02);
    U_('fz2', T.fz2Cut, 'tick', .45);
    G('dc', T.doorCut, 'tick', .2, 1, .03);
    U_('glass', T.glassW, 'tick', .4);
    U_('broke', T.nbIn, 'tick', .45);
    U_('opens', T.opensW, 'tick', .45);
    G('fc', T.factCut, 'thud', .2, .5, .03);
    U_('sj', T.sjW, 'swish', .35);
    G('strip', T.stripW + .4, 'stamp', .4, .8, .03);
    U_('lock', T.opensF, 'tick', .45);
    U_('nokey', T.keyIn, 'tick', .45);
    U_('key', T.keyW, 'stamp', .4);
    G('seam', T.seamIn, 'thud', .15, .7, .02);
    CUTS = [T.shownCut, T.choiceCut, T.edgeCut, T.doorCut, T.factCut];
    STRESS = [at('shown', '6:'), at('choice', 'slim'), at('choice', 'smash'), at('edge', 'edge'), at('door', 'glass'), at('door', 'opens'), at('fact', 'thin'), at('fact', 'key')];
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
    /* the steel wipe: a soft metal whoosh */
    function swish(t, g) { nband(t, t + .26, 700, 2600, .03 * g, .13 * g, 1.0); nband(t, t + .26, 220, 500, .06 * g, .01 * g, .8); }
    /* a marker on paper for the trace drawing itself */
    function pen(t, g) { for (var k = 0; k < 9; k++) nband(t + k * .05, t + k * .05 + .04, 2400 + 300 * Math.sin(k), 3200, .05 * g, .02 * g, 2.5); }
    function stampS(t, g) { thud(t, g * 1.1); nband(t, t + .05, 2500, 1500, .3 * g, .02 * g, 1.1); tick(t, g, 2000); }
    function slam(t, g) { thud(t, g); tick(t, g, 1800); nband(t, t + .04, 3000, 2000, .2 * g, .02 * g, 1); }
    var LEVEL = { swish: 6, thud: 3, tick: 2, stamp: 3, slam: 3, pen: 2 };
    /* trims (dB), measured on the final mix against the neighbouring words (50 ms RMS peak); target every hit 6-14 dB under the words */
    var TRIM = window.SFX_TRIM || { h0: 14, zoom: 0, ring: 4, sc: 4, tc: 2, cc: 4, slim: 6, smash: 6, w0: 12, w1: 0, fz1: 0, fz2: 12, dc: 20, glass: 6, broke: 6, pops: 6, nokey: 10, opens: 6, fc: 6, sj: 4, strip: 0, lock: 6, key: -4, seam: 0 };
    var TYPE_DB = { swish: -8, thud: -12, tick: -10, stamp: -6, slam: -8, pen: -10 };
    EV.forEach(function (e) {
      var g = (e.g == null ? 1 : e.g) * (LEVEL[e.type] || 1) * Math.pow(10, ((TRIM[e.id] || 0) + (TYPE_DB[e.type] || 0)) / 20);
      ({ swish: swish, thud: thud, tick: tick, stamp: stampS, slam: slam, pen: pen })[e.type](e.t, g);
    });
    /* no music: Isac adds a platform sound; the film ships voice + sound effects. No button-press sound anywhere: we don't say what was pressed */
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
      window.FILM.POSTER = 2.0 + 1 / 120;
      window.FILM.SHOTS = [
        { id: 'hook', name: 'GTA 6: slim jim or smash?', t0: 0, t1: start('shown') },
        { id: 'shown', name: 'Extended Look, 6:05', t0: start('shown'), t1: start('choice') },
        { id: 'choice', name: 'Two prompts', t0: start('choice'), t1: start('edge') },
        { id: 'edge', name: 'The window edge', t0: start('edge'), t1: start('door') },
        { id: 'door', name: 'The door opens', t0: start('door'), t1: start('fact') },
        { id: 'fact', name: 'What a slim jim is', t0: start('fact'), t1: start('end') },
        { id: 'end', name: 'Which one?', t0: start('end'), t1: DUR }];
      window.READY = true;
    });
  }
  window.FILM = { bare: function () { ctx.setTransform(1, 0, 0, 1, 0, 0); stage(ctx); }, W: W, H: H, DUR: DUR, POSTER: 0, SLUG: 'gta-slimjim', SHOTS: [], init: init, render: render, frame: frame, LIVE: LIVE, LIVE2: LIVE2, T: T, GT: GT };
  window.BOUNDS_RUN = function (step) {
    BOUNDS = []; var o = {};
    for (var t = 0; t <= DUR + 1e-6; t += step || 1 / 15) { CURT = t; POSTERMODE = false; frame(ctx, t); }
    BOUNDS.forEach(function (b) { var r = o[b.text] || (o[b.text] = { text: b.text, from: b.t, to: b.t, x0: b.x0, x1: b.x1, y1: b.y1, n: 0 }); r.to = b.t; r.n++; r.x0 = Math.min(r.x0, b.x0); r.x1 = Math.max(r.x1, b.x1); r.y1 = Math.max(r.y1, b.y1); });
    BOUNDS = null; return Object.keys(o).map(function (k) { return o[k]; });
  };
  window.DUR = DUR; window.EV = EV; window.TEXTS = TEXTS; window.SCORE = SCORE; window.READY = false;
  window.render = function (t, s, sh, fps) { render(t, s, sh, fps); };
})();
