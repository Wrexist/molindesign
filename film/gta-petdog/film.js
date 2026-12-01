/* "Can you pet the dog in GTA 6?": Delta, VIDEO-PLAN format 7 (Extended Look deep dive), slug gta-petdog. Sources in BRIEF.md.
   In Rockstar's GTA VI: An Extended Look (Aug 27 2026, 1:55-2:04) Jason walks up to a dog; the HUD lists PRAISE, then SCOLD,
   PET, STUDY; the dog jumps up on him and he pets it; a smiley icon appears at the right edge and grows a halo. Rockstar
   hasn't explained the icon. Muted official clips, each use under 5 s, on our own cards. Pure function of t.
   Contract: window.FILM, DUR, render(t), READY, EV, TEXTS(t), SCORE(ctx). Engine from gta-tollbooth. */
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
     THE SET: one hallway, one dog, one icon. Warm kennel ink, cream paper type, sun yellow for rings, coral for the
     hero stamps, halo gold for the icon. One hero per beat: the footage card, the real HUD crop, or our own drawn icon.
     Native move: the BUTTON PRESS. Four paper button tiles (square, circle, triangle, R1: the shapes the real HUD shows)
     sit in a tray; on every cut one giant tile drops in over the frame, presses down and lifts away.
     ===================================================================================================== */
  var CORAL = '#ff5a3d', GOLD = '#ffd25a', DOGC = '#c98a4b', TRAY = '#241a14';
  var CARD = { x: 60, y: 520, w: 960, h: 540 }, WIDE = { x: 90, y: 520, w: 840, h: 473 };
  var T = {}, U = {}, BG, NOISE, WIPES = [];
  var FULL = { x: 0, y: 520, w: 1080, h: 608 };
  /* source points (seconds into the cut, x, y as 0..1 of the frame) */
  var DOG_PET = [[0, .50, .80], [.9, .44, .62], [1.8, .37, .42], [2.6, .40, .34]];
  var DOG_HALO = [[.6, .42, .40], [1.2, .42, .32], [1.9, .46, .55], [2.1, .505, .675], [2.4, .50, .69], [3.4, .49, .70]]; /* cut from 120.2 s */
  var DOG_WALK = [.53, .86], ICON = [.977, .394];
  var MENU_CROP = [.875, .765, .125, .22], ICON_CROP = [.96667, .375, .020833, .037037]; /* 40x40 source px around the icon (x 1856-1896, y 405-445) */
  var KINDS = ['sq', 'ci', 'tr', 'r1'], NAMES = { sq: 'PRAISE', ci: 'SCOLD', tr: 'PET', r1: 'STUDY' };

  function buildBG() {
    var c = mk(W, H), g = c.getContext('2d'), r = mulberry(41);
    var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#1d1611'); gr.addColorStop(.6, '#15100c'); gr.addColorStop(1, '#0b0907'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    var a = g.createRadialGradient(220, 320, 10, 220, 320, 820); a.addColorStop(0, 'rgba(255,210,90,.10)'); a.addColorStop(1, 'rgba(255,210,90,0)'); g.fillStyle = a; g.fillRect(0, 0, W, H);
    var b = g.createRadialGradient(860, 1480, 10, 860, 1480, 820); b.addColorStop(0, 'rgba(201,138,75,.12)'); b.addColorStop(1, 'rgba(201,138,75,0)'); g.fillStyle = b; g.fillRect(0, 0, W, H);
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
  function mmss(s) { var m = Math.floor(s / 60), ss = Math.floor(s % 60); return m + ':' + String(ss).padStart(2, '0'); }

  /* ---------- the footage card ---------- */
  function card(g, box, t, u, o) {
    o = o || {};
    var X = box.x, Y = box.y, w = box.w, h = box.h, col = o.col || CREAM;
    g.save();
    rr(g, X + 10, Y + 16, w, h, 22); g.fillStyle = 'rgba(0,0,0,.5)'; g.fill();
    rr(g, X - 8, Y - 8, w + 16, h + 16, 26); g.fillStyle = col; g.fill();
    g.save(); rr(g, X, Y, w, h, 18); g.clip(); g.fillStyle = '#050309'; g.fillRect(X, Y, w, h);
    var tt = Math.min(t, u.t1 - 1e-3);
    g.filter = 'brightness(' + (o.br || 1.55) + ') contrast(1.06) saturate(1.05)'; CLIP.draw(g, tt, X, Y, w, h, u); g.filter = 'none';
    if (o.after) o.after(g, X, Y, w, h, tt);
    if (!o.noCredit) CLIP.credit(g, u, Math.max(X + 22, 100), Y + h - 22, '700 30px "Geist Mono", monospace');
    g.restore();
    if (o.tc) { var c = CLIP.manifest().clips[u.clip], s = c.in + srcAt(u, tt), str = mmss(s); g.save(); g.translate(Math.min(X + w - 120, 820), Y + 44); rr(g, -96, -32, 192, 64, 12); g.fillStyle = INK; g.fill(); disc(g, -66, 0, 9, RED); M2(g, str, 14, 2, 36, { col: CREAM, align: 'center', ls: 1 }); g.restore(); }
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
  function stamp(g, s, x, y, px, t, a, bg, fg, rot) {
    var k = seg(t, a, a + .2); if (k <= 0) return; var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.translate(x, y); var sc = lerp(1.6, 1, eo(k)) * kn(t, a + .2, .12); g.scale(sc, sc); g.globalAlpha *= clamp(k * 3, 0, 1); chip(g, s, 0, 0, px, bg, fg, { rot: rot == null ? -.03 : rot }); g.restore(); NOREC = nr;
  }

  /* ---------- the button tiles (our own paper versions of the shapes the HUD shows) ---------- */
  function glyph(g, kind, s, col) {
    g.strokeStyle = col; g.fillStyle = col; g.lineWidth = s * .075; g.lineJoin = 'round'; g.lineCap = 'round';
    var r = s * .26;
    if (kind === 'sq') { g.strokeRect(-r * .85, -r * .85, r * 1.7, r * 1.7); }
    else if (kind === 'ci') { g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); }
    else if (kind === 'tr') { g.beginPath(); g.moveTo(0, -r * 1.05); g.lineTo(r * 1.05, r * .75); g.lineTo(-r * 1.05, r * .75); g.closePath(); g.stroke(); }
    else { var nr = NOREC; NOREC = true; g.save(); cond(g, 'condensed'); font(g, Math.round(s * .36), 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('R1', 0, s * .02); g.restore(); unst(g); NOREC = nr; }
  }
  /* a tile centred at x,y: paper face, ink border, the glyph; lit = sun face; press 0..1 sinks it */
  function tile(g, kind, x, y, s, o) {
    o = o || {}; var lit = o.lit || 0, press = o.press || 0, a = o.a == null ? 1 : o.a; if (a <= 0) return;
    g.save(); g.globalAlpha *= a; g.translate(x, y + press * s * .05); var sc = (o.sc || 1) * (1 - press * .06); g.scale(sc, sc); g.rotate(o.rot || 0);
    rr(g, -s / 2 + 6, -s / 2 + 12 - press * s * .05, s, s, s * .2); g.fillStyle = 'rgba(0,0,0,.45)'; g.fill();
    rr(g, -s / 2, -s / 2, s, s, s * .2); g.fillStyle = lit > 0 ? (lit >= 1 ? SUN : '#f3dc9c') : CREAM; g.fill();
    g.lineWidth = s * .035; g.strokeStyle = INK; g.stroke();
    glyph(g, kind, s, INK);
    g.restore();
  }
  /* the tray of four, with their real HUD words under them once each is named */
  function tray(g, t, y, s, gap, o) {
    o = o || {}; var n = KINDS.length, x0 = CX - (n - 1) * gap / 2;
    KINDS.forEach(function (kd, i) {
      var lit = o.lit ? o.lit(kd) : 0, la = o.label ? o.label(kd) : 0, bob = Math.sin(TAU * (t * .55 + i * .23)) * 6;
      var k = o.inK ? o.inK(i) : 1; if (k <= 0) return;
      tile(g, kd, x0 + i * gap, y + bob + (1 - eo(k)) * 160, s, { lit: lit, press: lit >= 1 && o.pressAt ? bump(t, o.pressAt(kd), .3) : 0, a: clamp(k * 3, 0, 1) });
      if (la > 0) { var nr = NOREC; NOREC = nr || la < .999; g.save(); g.globalAlpha *= clamp(la * 3, 0, 1); T2(g, NAMES[kd], x0 + i * gap, y + s / 2 + 44 + (1 - eo(la)) * 20, 44, { col: lit >= 1 ? SUN : CREAM }); g.restore(); NOREC = nr; }
    });
  }

  /* ---------- the press wipe (native move): a giant tile drops over the cut, presses, lifts ---------- */
  function pressWipe(g, t) {
    for (var i = 0; i < WIPES.length; i++) {
      var c = WIPES[i].t;
      if (t >= c - .2 && t < c + .3) {
        var k = t < c ? eio(seg(t, c - .2, c)) : 1 - eio(seg(t, c, c + .3));
        g.save(); g.fillStyle = 'rgba(12,9,7,' + (.93 * k) + ')'; g.fillRect(0, 0, W, H);
        var sc = t < c ? lerp(1.5, 1, eio(seg(t, c - .2, c))) : lerp(.94, 1.1, seg(t, c, c + .3));
        tile(g, WIPES[i].kind, CX, 900, 420, { sc: sc, a: k, lit: 1 });
        g.restore();
      }
    }
  }
  function wiping(t) { for (var i = 0; i < WIPES.length; i++) if (t > WIPES[i].t - .22 && t < WIPES[i].t + .32) return true; return false; }

  /* ---------- hook: GTA 6 / PET THE DOG?, the dog on a card, the tray; YES by 1.75 s ---------- */
  function hookTitle(g, t, k) {
    if (k <= 0) return;
    var nr = NOREC; NOREC = nr || k < .999; var dy = -520 * (1 - k);
    g.save(); g.translate(0, dy);
    chip(g, 'GTA 6', CX, 232, 92, CORAL, CREAM, { rot: -.04 });
    T2(g, 'PET THE DOG?', CX, 392, 140, { col: CREAM, align: 'center', max: 820 });
    g.restore(); NOREC = nr;
  }
  function hookBeat(g, t, seam) {
    var u = seam ? U.seam : U.hook;
    if (t < u.t1) card(g, CARD, t, u, { col: CREAM, br: 1.78, noCredit: seam || t < 1.0, after: function (gg, x, y, w, h, tt) {
      var p = track(u, tt, DOG_HALO), q = CLIP.toScreen(u, tt, p[0], p[1], x, y, w, h); ring(gg, q[0], q[1], 125, 1, SUN);
    } });
    if (!seam && t >= T.yesIn) return;
    tray(g, t, 1330, 150, 190, { inK: function () { return 1; }, lit: function (kd) { return !seam && kd === 'tr' ? seg(t, T.payW, T.payW + .05) : 0; }, pressAt: function () { return T.payW; } });
    if (!seam) stamp(g, 'YES', 290, 640, 150, t, T.payW, CORAL, CREAM, -.05);
  }

  /* yes: the YES holds; a paper ticket names Rockstar's video */
  function yesBeat(g, t) {
    if (t < T.yesIn - .02 || t >= T.walkIn + .2) return;
    var ky = 1 - seg(t, T.walkIn + .05, T.walkIn + .2);
    g.save(); g.globalAlpha *= ky;
    var yk = eio(seg(t, T.yesIn, T.yesIn + .35)); g.save(); g.translate(lerp(290, CX, yk), 650); chip(g, 'YES', 0, 0, lerp(150, 220, yk), CORAL, CREAM, { rot: -.05 }); g.restore();
    var k = seg(t, T.tickIn, T.tickIn + .3);
    if (k > 0) {
      var nr = NOREC; NOREC = nr || k < .999;
      g.save(); g.translate(CX, 1060 + (1 - eo(k)) * 300); g.rotate(.02); g.globalAlpha *= clamp(k * 3, 0, 1);
      var w = 800, h = 330; rr(g, -w / 2 + 8, -h / 2 + 14, w, h, 22); g.fillStyle = 'rgba(0,0,0,.45)'; g.fill();
      rr(g, -w / 2, -h / 2, w, h, 22); g.fillStyle = CREAM; g.fill();
      g.setLineDash([14, 12]); g.strokeStyle = 'rgba(16,20,26,.5)'; g.lineWidth = 4; g.beginPath(); g.moveTo(-w / 2 + 150, -h / 2 + 20); g.lineTo(-w / 2 + 150, h / 2 - 20); g.stroke(); g.setLineDash([]);
      disc(g, -w / 2 + 75, 0, 34, CORAL); g.fillStyle = CREAM; g.beginPath(); g.moveTo(-w / 2 + 64, -18); g.lineTo(-w / 2 + 64, 18); g.lineTo(-w / 2 + 94, 0); g.closePath(); g.fill();
      T2(g, 'AN EXTENDED LOOK', 75, -78, 78, { col: INK, max: 600 });
      M2(g, 'ROCKSTAR GAMES', 75, 6, 38, { col: INK, align: 'center', ls: 2 });
      M2(g, 'AUG 2026 · AT 1:55', 75, 76, 38, { col: '#7a4a2a', align: 'center', ls: 1 });
      g.restore(); NOREC = nr;
    }
    g.restore();
  }

  /* walk: Jason walks up; the dog comes into view */
  function walkBeat(g, t) {
    var u = U.walk; if (t < T.walkIn - .02 || t >= T.menuIn) return;
    sticker(g, 'AN EXTENDED LOOK · 1:55', CX, 1385, 48, 1, null, null, { bg: CREAM, fg: INK, rot: .015 });
    if (t >= u.t0 - .02 && t < u.t1) card(g, CARD, t, u, { col: CREAM, tc: true, after: function (gg, x, y, w, h, tt) {
      var q = CLIP.toScreen(u, tt, DOG_WALK[0], DOG_WALK[1], x, y, w, h); ring(gg, q[0], q[1], 90, seg(t, T.dogW - .1, T.dogW + .25), SUN);
    } });
    sticker(g, 'JASON', 300, 1215, 68, seg(t, T.jasonW - .15, T.jasonW), 380, 900, { bg: CREAM, fg: INK, rot: -.03 });
    sticker(g, 'THIS DOG', 720, 1215, 68, seg(t, T.thisIn, T.thisIn + .15), null, null, { bg: SUN, fg: INK, rot: .03, knock: T.dogW, t: t });
  }

  /* menu: the real HUD shows two menus; our tiles follow it in two stages (PRAISE, STUDY, then SCOLD, PET, STUDY) */
  function stageTiles(g, t, kinds, y, s, gap, inK, outK, litAt) {
    var n = kinds.length, x0 = CX - (n - 1) * gap / 2;
    kinds.forEach(function (kd, i) {
      var k = inK(i), ko = outK; if (k <= 0 || ko >= 1) return;
      var la = litAt[i], lit = la == null ? 0 : seg(t, la - .05, la), bob = Math.sin(TAU * (t * .55 + i * .23)) * 6;
      tile(g, kd, x0 + i * gap, y + bob + (1 - eo(k)) * 160 + eio(ko) * 260, s, { lit: lit, press: la == null ? 0 : bump(t, la, .3), a: clamp(k * 3, 0, 1) * (1 - ko) });
    });
  }
  function menuBeat(g, t) {
    if (t < T.menuIn - .02 || t >= T.petIn) return;
    var swap = T.swapT;
    stageTiles(g, t, ['sq', 'r1'], 1330, 180, 250, function (i) { return seg(t, T.menuIn + .1 + i * .09, T.menuIn + .4 + i * .09); }, seg(t, swap, swap + .3), [T.praiseW, T.study1W]);
    if (t >= swap) stageTiles(g, t, ['ci', 'tr', 'r1'], 1330, 180, 230, function (i) { return seg(t, swap + .15 + i * .08, swap + .45 + i * .08); }, 0, [T.scoldW, T.petW2, T.study2W]);
    var u = t < swap ? U.menuA : U.menuB;
    if (t < U.menuA.t0 - .02 || t >= U.menuB.t1) return;
    var f = CLIP.frameAt(u, Math.min(t, u.t1 - 1e-3)), img = f.img, iw = img.naturalWidth, ih = img.naturalHeight;
    var ki = seg(t, U.menuA.t0, U.menuA.t0 + .25) * (1 - seg(t, U.menuB.t1 - .15, U.menuB.t1)), B = { x: 270, y: 560, w: 540, h: 540 * (MENU_CROP[3] * ih) / (MENU_CROP[2] * iw) };
    var nr = NOREC; NOREC = nr || ki < .999;
    g.save(); g.globalAlpha *= clamp(ki * 3, 0, 1); g.translate(B.x + B.w / 2, B.y + B.h / 2); var sc = lerp(.8, 1, eo(ki)) * (t >= swap ? kn(t, swap, .05) : 1); g.scale(sc, sc); g.translate(-B.x - B.w / 2, -B.y - B.h / 2);
    rr(g, B.x + 8, B.y + 14, B.w, B.h, 18); g.fillStyle = 'rgba(0,0,0,.5)'; g.fill();
    rr(g, B.x - 8, B.y - 8, B.w + 16, B.h + 16, 22); g.fillStyle = CREAM; g.fill();
    g.save(); rr(g, B.x, B.y, B.w, B.h, 14); g.clip(); g.filter = 'brightness(1.3) contrast(1.1)'; g.drawImage(img, MENU_CROP[0] * iw, MENU_CROP[1] * ih, MENU_CROP[2] * iw, MENU_CROP[3] * ih, B.x, B.y, B.w, B.h); g.filter = 'none';
    g.restore();
    sticker(g, 'REAL HUD', CX, B.y - 4, 40, 1, null, null, { bg: INK, fg: CREAM, rot: .01 });
    CLIP.credit(g, u, 130, B.y + B.h + 46, '700 30px "Geist Mono", monospace');
    g.restore(); NOREC = nr;
  }

  /* pet: full-bleed; the dog jumps up on Jason; PET lit */
  function petBeat(g, t) {
    var u = U.pet; if (t < T.petIn - .02 || t >= T.butIn) return;
    tile(g, 'tr', 220, 1290, 160, { lit: 1, press: bump(t, T.petsW, .3), rot: -.04 });
    T2(g, 'PET', 220, 1408, 48, { col: SUN });
    sticker(g, 'IT JUMPS UP', 640, 1300, 88, seg(t, T.jumpIn, T.jumpIn + .15), null, null, { bg: CORAL, fg: CREAM, rot: .03, knock: T.jumpW, t: t });
    if (t < u.t0 - .02 || t >= u.t1) return;
    var R = FULL, tt = Math.min(t, u.t1 - 1e-3), k = eo(seg(t, u.t0, u.t0 + .2));
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1);
    g.fillStyle = SUN; g.fillRect(R.x, R.y - 10, R.w, R.h + 20);
    g.save(); g.beginPath(); g.rect(R.x, R.y, R.w, R.h); g.clip(); g.filter = 'brightness(1.55) contrast(1.06) saturate(1.05)'; CLIP.draw(g, tt, R.x, R.y, R.w, R.h, u); g.filter = 'none';
    var p = track(u, tt, DOG_PET), q = CLIP.toScreen(u, tt, p[0], p[1], R.x, R.y, R.w, R.h); ring(g, clamp(q[0], 230, 850), q[1], 120, seg(t, u.t0 + .05, u.t0 + .35), SUN);
    CLIP.credit(g, u, 100, R.y + R.h - 24, '700 30px "Geist Mono", monospace');
    g.restore(); g.restore();
  }

  /* but: the real footage, before the icon arrives; the right edge glows, an arrow sweeps to it */
  function butBeat(g, t) {
    if (t < T.butIn - .02 || t >= T.haloIn) return;
    var u = U.butc;
    if (t >= u.t0 - .02 && t < u.t1) card(g, WIDE, t, u, { col: GOLD, tc: true, after: function (gg, x, y, w, h, tt) {
      var ke = seg(t, T.rightW - .15, T.rightW + .15), pulse = .5 + .5 * Math.sin(TAU * (t - T.rightW) * 1.6);
      if (ke > 0) { gg.fillStyle = 'rgba(255,201,74,' + (.22 + .3 * pulse) * ke + ')'; gg.fillRect(x + w - 120 * eo(ke), y, 120, h); }
      var ka = seg(t, T.watchW - .05, T.watchW + .4), ax0 = x + 90, ax1 = lerp(ax0, x + w - 150, eio(ka)), ay = y + h * .394;
      if (ka > 0) { gg.strokeStyle = SUN; gg.lineWidth = 16; gg.lineCap = 'round'; gg.beginPath(); gg.moveTo(ax0, ay); gg.lineTo(ax1, ay); gg.stroke(); gg.fillStyle = SUN; gg.beginPath(); gg.moveTo(ax1 + 36, ay); gg.lineTo(ax1 - 8, ay - 36); gg.lineTo(ax1 - 8, ay + 36); gg.closePath(); gg.fill(); }
    } });
    stamp(g, 'RIGHT EDGE', CX, 1310, 120, t, T.edgeIn, SUN, INK, .03);
    sticker(g, 'WATCH', 640, 1120, 60, seg(t, T.watchW - .1, T.watchW + .05), null, null, { bg: INK, fg: CREAM, rot: -.02 });
  }

  /* halo: the clip, an arrow on the icon, the real icon cropped 10x with crisp pixels; held on the full halo (123.0 s) */
  function iconBox(g, t, img, k, B) {
    var iw = img.naturalWidth, ih = img.naturalHeight, nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= clamp(k * 3, 0, 1);
    g.translate(B.x + B.w / 2, B.y + B.h / 2); var sc = lerp(.6, 1, eo(k)) * kn(t, T.haloStamp, .06); g.scale(sc, sc); g.translate(-B.x - B.w / 2, -B.y - B.h / 2);
    rr(g, B.x + 8, B.y + 14, B.w, B.h, 18); g.fillStyle = 'rgba(0,0,0,.5)'; g.fill();
    rr(g, B.x - 10, B.y - 10, B.w + 20, B.h + 20, 22); g.fillStyle = GOLD; g.fill();
    g.save(); rr(g, B.x, B.y, B.w, B.h, 12); g.clip(); g.imageSmoothingEnabled = false; g.filter = 'brightness(1.2) contrast(1.08)';
    g.drawImage(img, ICON_CROP[0] * iw, ICON_CROP[1] * ih, ICON_CROP[2] * iw, ICON_CROP[3] * ih, B.x, B.y, B.w, B.h); g.filter = 'none'; g.imageSmoothingEnabled = true; g.restore();
    g.restore(); NOREC = nr;
  }
  var ICONB = { x: 510, y: 1028, w: 400, h: 400 };
  function haloBeat(g, t) {
    if (t < U.halo.t0 - .02 || t >= U.halo2.t1) return; var u = t < U.halo2.t0 ? U.halo : U.halo2, h0 = U.halo.t0;
    var tt = Math.min(t, u.t1 - 1e-3), ip = null;
    card(g, WIDE, t, u, { col: GOLD, tc: true, after: function (gg, x, y, w, h, t2) {
      ip = CLIP.toScreen(u, t2, ICON[0], ICON[1], x, y, w, h); var ka = eo(seg(t, h0 + .1, h0 + .4)), bx = ip[0] - 34 - 18 * Math.abs(Math.sin(TAU * (t - h0) * 1.2));
      if (ka > 0) { gg.save(); gg.globalAlpha *= ka; gg.strokeStyle = SUN; gg.lineWidth = 12; gg.lineCap = 'round'; gg.beginPath(); gg.moveTo(bx - 150 * ka, ip[1]); gg.lineTo(bx, ip[1]); gg.stroke(); gg.fillStyle = SUN; gg.beginPath(); gg.moveTo(bx + 14, ip[1]); gg.lineTo(bx - 22, ip[1] - 26); gg.lineTo(bx - 22, ip[1] + 26); gg.closePath(); gg.fill(); gg.restore(); }
    } });
    var ki = seg(t, T.smileyW - .15, T.smileyW + .1); if (ki <= 0 || !ip) return;
    /* the plain smiley until "then", the halo drawing on "grows a halo", held on 2:03.0 */
    var img = CLIP.frameAt(u, tt).img;
    g.save(); g.globalAlpha *= clamp(ki * 3, 0, 1); g.strokeStyle = SUN; g.lineWidth = 5; g.beginPath(); g.moveTo(ip[0] - 6, ip[1] + 30); g.lineTo(lerp(ip[0] - 6, ICONB.x + ICONB.w * .85, eo(ki)), lerp(ip[1] + 30, ICONB.y - 10, eo(ki))); g.stroke(); g.restore();
    iconBox(g, t, img, ki, ICONB);
    sticker(g, 'ZOOMED 10X', 280, 1370, 52, seg(t, T.smileyW, T.smileyW + .15), null, null, { bg: INK, fg: CREAM, rot: -.03 });
    stamp(g, 'HALO', 280, 1180, 130, t, T.haloStamp, GOLD, INK, .04);
  }

  /* means: our redraw flips from plain to halo on "good deed"; Rockstar hasn't explained it; one guide's word for it */
  function drawFace(g, x, y, r, halo, t) {
    g.save(); g.translate(x, y);
    disc(g, 0, 0, r, CREAM); g.lineWidth = r * .07; g.strokeStyle = INK; g.stroke();
    g.fillStyle = INK; g.lineCap = 'round';
    [-1, 1].forEach(function (s) { g.beginPath(); g.lineWidth = r * .1; g.strokeStyle = INK; g.arc(s * r * .36, -r * .12, r * .16, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); });
    g.beginPath(); g.moveTo(-r * .5, r * .12); g.quadraticCurveTo(0, r * .78, r * .5, r * .12); g.closePath(); g.fill();
    if (halo > 0) {
      var hy = -r * 1.32 + (1 - eo(halo)) * -140 + Math.sin(TAU * t * .7) * 5;
      g.save(); g.globalAlpha *= clamp(halo * 3, 0, 1); g.lineWidth = r * .13; g.strokeStyle = GOLD; g.beginPath(); g.ellipse(0, hy, r * .62, r * .2, 0, 0, TAU); g.stroke(); g.restore();
    }
    g.restore();
  }
  function meansBeat(g, t) {
    if (t < T.meansIn - .02 || t >= T.endIn) return;
    var k = eo(seg(t, T.meansIn, T.meansIn + .3)), nr = NOREC; NOREC = nr || k < .999;
    var tilt = .05 * Math.sin(TAU * (t - T.meansIn) / 2.4), hk = seg(t, T.flipW - .1, T.flipW + .25);
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1); g.translate(CX, 800); g.rotate(tilt); var s = lerp(.6, 1, k) * kn(t, T.goodW + .25, .08); g.scale(s, s);
    drawFace(g, 0, 0, 190, hk, t); g.restore();
    if (hk > 0) stamp(g, '+ HALO', 250, 1000, 52, t, T.flipW, GOLD, INK, -.04);
    sticker(g, 'OUR REDRAW', 790, 1000, 40, k, null, null, { bg: INK, fg: CREAM, rot: .04 });
        NOREC = nr;
    sticker(g, 'NOT EXPLAINED', CX, 1160, 76, seg(t, T.notIn, T.notIn + .12), null, null, { bg: CREAM, fg: INK, rot: -.02, knock: T.explW, t: t });
    sticker(g, 'BEEBOM: GOOD DEED', CX, 1300, 76, seg(t, T.goodIn, T.goodIn + .12), null, null, { bg: GOLD, fg: INK, rot: .02, knock: T.flipW, t: t });
  }

  /* end: the vote, two buttons, the haloed redraw above */
  function endBeat(g, t) {
    var k = eo(seg(t, T.endIn - .05, T.endIn + .25)); if (k <= 0 || t >= T.seamIn) return;
    var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.translate(0, 1200 * (1 - k));
    g.save(); g.translate(CX, 690); g.scale(.62, .62); drawFace(g, 0, 0, 190, 1, t); g.restore();
    function btn(x, kind, s, kk) {
      if (kk <= 0) return; var bob = 1 + .03 * Math.sin(TAU * (t - T.petE) / .9 + (x > CX ? Math.PI : 0));
      tile(g, kind, x, 1040, 240, { sc: lerp(.6, 1, eo(kk)) * bob, a: clamp(kk * 2, 0, 1), lit: 1, press: bump(t, x < CX ? T.petE : T.scoldE, .3) });
      T2(g, s, x, 1218, 64, { col: SUN, a: kk });
    }
    btn(300, 'tr', 'PET', seg(t, T.endIn + .1, T.endIn + .35));
    btn(720, 'ci', 'SCOLD', seg(t, T.endIn + .2, T.endIn + .45));
    chip(g, 'PET OR SCOLD?', CX, 1350, 92, CREAM, INK, { rot: -.02 });
    g.restore(); NOREC = nr;
  }

  function props(g, t) {
    if (t < T.yesIn + .02) hookBeat(g, t, false);
    yesBeat(g, t); walkBeat(g, t); menuBeat(g, t); petBeat(g, t); butBeat(g, t); haloBeat(g, t); meansBeat(g, t); endBeat(g, t);
    if (t >= T.seamIn - .02) hookBeat(g, t, true);
    if (POSTERMODE && t >= T.haloIn) { hookTitle(g, t, 1); return; }
    if (t < T.seamIn) hookTitle(g, t, 1 - eio(seg(t, T.titleOut, T.titleOut + .3)));
    else hookTitle(g, t, eio(seg(t, T.seamIn, T.seamIn + .2)));
  }

  /* CAPTIONS: cream tape near the top of the safe box, phrase by phrase (hook and end have their own boards) */
  var BREAK = {}, SPLIT = { t1: ['night,'], el: ['look.'], rise: ['rises.'] };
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
    var s0 = c0.s; for (var bj = 0; bj < CUTS.length; bj++) if (CUTS[bj] > c0.s - .3 && CUTS[bj] < c0.s + .6) s0 = Math.max(s0, CUTS[bj] + .3);
    if (t < s0) return;
    for (var bi = 0; bi < CUTS.length; bi++) if (CUTS[bi] > s0 + .2) { end = Math.min(end, CUTS[bi] - .3); break; }
    if (t >= end) return;
    var k = cd(t, s0, 16), ko = 1 - seg(t, end - .06, end);
    g.save(); g.globalAlpha *= ko; cond(g, 'condensed'); var cpx = 76; font(g, cpx, 900); ls(g, 1); g.textBaseline = 'alphabetic';
    var words = c0.words, up = words.map(function (w) { return w.w.toUpperCase(); }), ws, gap, lines, lw, maxw = 820, br = BREAK[c0.id] || [];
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
      var tw0 = lw[li] - gap, x = CX - tw0 / 2, y = y0 + li * lh + (1 - k) * 26, r = mulberry(Math.round(c0.t0 * 100) + li * 7);
      var x0 = x - 22, x1 = x + tw0 + 22, yt = y - cpx * .86, yb = y + cpx * .24, rot = (r() - .5) * .025;
      g.save(); g.translate(CX, y); g.rotate(rot); g.translate(-CX, -y);
      g.save(); g.shadowColor = 'rgba(0,4,20,.55)'; g.shadowBlur = 10; g.shadowOffsetX = 3; g.shadowOffsetY = 6; g.fillStyle = CREAM; rr(g, x0, yt, x1 - x0, yb - yt, 6); g.fill(); g.restore();
      ln.forEach(function (i) {
        var w = words[i], nw = words[i + 1], cur = stressed(w) && t >= w.t0 - .03 && t < Math.min(w.t1 + .05, nw ? nw.t0 - .03 : 1e9) + .25;
        if (cur) { g.save(); g.fillStyle = SUN; g.fillRect(x - 6, y - cpx * .78, ws[i] + 12, cpx * .98); g.restore(); }
        var isG = /^GTA$/.test(up[i]); g.fillStyle = isG ? CORAL : INK; g.fillText(up[i], x, y); x += ws[i] + gap;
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
  /* footage may run full width (x 0-1080); text stays inside x 90-930 (boundscheck); nothing below the Shorts UI line */
  function railClip(g) { g.beginPath(); if (LIVE2.clip) g.rect(-40, 0, W + 80, BY1 + 20); else g.rect(-500, -500, 2080, BY1 + 520); g.clip(); }
  function plateLayer(g, t) {
    var u = CLIP.activePlate(t);
    if (!u) return;
    var k = seg(t, u.t0, u.t0 + .2) * (1 - seg(t, u.t1 - .2, u.t1));
    g.save(); g.globalAlpha = k; CLIP.plate(g, t, 0, 0, W, H, { dim: .6, blur: 4 }); g.restore();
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
    if (!POSTERMODE && LIVE.text) { captions(g, t); }
    if (LIVE2.bg) pressWipe(g, t);
    if (LIVE.grain && NOISE && LIVE2.bg) { g.globalAlpha = .05; g.globalCompositeOperation = 'overlay'; var o = Math.floor(t * 24) * 37 % 256; g.fillStyle = g.createPattern(NOISE, 'repeat'); g.translate(-o, -o); g.fillRect(o, o, W, H); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  }
  function TEXTS(t) {
    var o = [];
    function Tx(id, text, a, b) { if (t >= a && t < b) o.push({ id: id, text: text, x0: 0, y0: 0, x1: 0, y1: 0 }); }
    Tx('title', 'GTA 6 PET THE DOG?', 0, T.titleOut + .15); Tx('title', 'GTA 6 PET THE DOG?', T.seamIn + .1, DUR + 1);
    Tx('yes', 'YES', T.payW + .05, T.walkIn);
    Tx('ticket', 'AN EXTENDED LOOK · 1:55', T.tickIn + .1, T.menuIn - .2);
    Tx('jason', 'JASON', T.jasonW - .08, T.menuIn - .05); Tx('thisdog', 'THIS DOG', T.thisIn + .08, T.menuIn - .05);
    Tx('hud', 'REAL HUD', U.menuA.t0 + .08, U.menuB.t1 - .15);
    Tx('pet', 'PET', T.petIn + .1, T.butIn - .05); Tx('jump', 'IT JUMPS UP', T.jumpIn + .08, T.butIn - .05);
    Tx('edge', 'RIGHT EDGE', T.edgeIn + .06, T.haloIn - .02); Tx('watch', 'WATCH', T.watchW, T.haloIn - .02);
    Tx('zoom', 'ZOOMED 10X', T.smileyW + .15, U.halo2.t1 - .02); Tx('halo', 'HALO', T.haloStamp + .1, U.halo2.t1 - .02);
    Tx('redraw', 'OUR REDRAW', T.meansIn + .3, T.endIn - .02); Tx('withhalo', '+ HALO', T.flipW + .1, T.endIn - .02);
    Tx('notexp', 'NOT EXPLAINED', T.notIn + .06, T.endIn - .02); Tx('good', 'BEEBOM: GOOD DEED', T.goodIn + .08, T.endIn - .02);
    Tx('petv', 'PET', T.endIn + .3, T.seamIn - .05); Tx('scoldv', 'SCOLD', T.endIn + .4, T.seamIn - .05);
    Tx('vote', 'PET OR SCOLD?', T.endIn + .1, T.seamIn - .05);
    return o;
  }

  /* ---------- times, clips and sound events, all from the voice ---------- */
  var HOLD = null;
  function initTimes() {
    T.payW = 1.75;
    T.yesIn = 2.1; T.titleOut = T.yesIn + .45; T.rockW = at('yes', 'rockstar');
    T.walkIn = start('walk') - .1; T.tickIn = start('yes') - .2; T.extW = at('walk', 'extended'); T.jasonW = at('walk', 'jason'); T.dogW = at('walk', 'dog'); T.thisIn = T.jasonW - .35;
    T.menuIn = start('menu') - .1; T.firstW = at('menu', 'first'); T.praiseW = at('menu', 'praise'); T.study1W = at('menu', 'study'); T.thenW = at('menu', 'then'); T.swapT = Math.min(T.thenW - .05, (find('menu', 'study').t1 + T.thenW) / 2);
    T.scoldW = at('menu', 'scold'); T.petW2 = at('menu', 'pet'); T.study2W = at('menu', 'study', 1);
    T.petIn = start('pet') - .1; T.petsW = at('pet', 'pets'); T.jumpW = at('pet', 'jumps'); T.jumpIn = T.petsW + .25;
    T.butIn = start('but') - .1; T.watchW = at('but', 'watch'); T.rightW = at('but', 'right'); T.edgeIn = T.butIn + .08;
    T.haloIn = start('halo') - .1; T.smileyW = at('halo', 'smiley'); T.thenH = at('halo', 'then'); T.haloW = at('halo', 'halo');
    T.meansIn = start('means') - .1; T.explW = at('means', 'explained'); T.notIn = T.meansIn + .1; T.goodW = at('means', 'good'); T.goodIn = T.meansIn + .95; T.flipW = at('means', 'one') - .15;
    T.endIn = start('end') - .1; T.petE = at('end', 'pet'); T.scoldE = at('end', 'scold');
    T.seamIn = DUR - .3;
    CLIP.reset();
    /* the halo clip is cut 120.2-123.6: the icon fades in at 0.7-0.9, the halo draws at 1.95-2.1, full halo at 2.8 (123.0 s) */
    U.hook = CLIP.use('halo', 0, 1.92, { from: 2.1, speed: .35, zoom: [2.3, 2.4], focus: [.48, .62], note: 'hook: An Extended Look 2:02, Jason bends to the dog, pushed in on the dog (HUD and icon out of frame); ring on its face, GTA 6 PET THE DOG?, YES at 1.75 s' });
    U.walk = CLIP.use('walk', T.jasonW - .2, T.menuIn - .55, { from: .2, speed: Math.min(1, 1.6 / (T.menuIn - .55 - (T.jasonW - .2))), zoom: [1.0, 1.06], focus: [.5, .7], note: 'An Extended Look 1:55-1:57, Jason walks up to the dog; JASON and THIS DOG labels, ring on the dog, source clock' });
    U.menuA = CLIP.use('menu', T.praiseW - .15, T.swapT, { from: .25, freeze: 0, zoom: [1, 1], focus: [.5, .5], note: 'An Extended Look 1:56.65 held: the real HUD menu PRAISE / STUDY / DOG cropped big; our square and R1 tiles light as they are named' });
    U.menuB = CLIP.use('menu', T.swapT, T.study2W + .35, { from: .75, freeze: 0, zoom: [1, 1], focus: [.5, .5], note: 'An Extended Look 1:57.15 held: the real HUD menu SCOLD / PET / STUDY / DOG cropped big; our circle, triangle and R1 tiles light as they are named' });
    U.pet = CLIP.use('pet', T.petIn + .4, T.butIn - .7, { from: .3, speed: Math.min(1, 2.25 / (T.butIn - T.petIn - 1)), zoom: [1.0, 1.04], focus: [.42, .45], note: 'An Extended Look 1:58-2:01 full width: the dog jumps up on Jason and he pets it; ring on the dog, our PET tile, IT JUMPS UP' });
    U.butc = CLIP.use('halo', T.butIn + .45, T.haloIn - .4, { from: .1, speed: .25, zoom: [1, 1], focus: [.5, .5], note: 'An Extended Look 2:00.3-2:00.8, the same shot before the icon appears; the right edge glows, an arrow sweeps to it, RIGHT EDGE' });
    var hs = T.haloIn + .3, he = T.meansIn - .04;
    /* plain smiley until "then" (2:01.0-2:02.1, slowed), then the halo draws on "grows a halo" (2:02.1-2:03.0 at 1.5x) and holds on 2:03.0 */
    U.halo = CLIP.use('halo', hs, T.thenH, { from: .8, speed: (1.9 - .8) / (T.thenH - hs), zoom: [1, 1], focus: [.5, .5], note: 'An Extended Look 2:01.0-2:02.1 slowed: the smiley icon fades in at the right edge; arrow on the icon, the real icon cropped 10x (40 px, crisp)' });
    U.halo2 = CLIP.use('halo', T.thenH, he, { from: 1.9, speed: 1.5, freeze: .6, zoom: [1, 1], focus: [.5, .5], note: 'An Extended Look 2:02.1-2:03.0: the halo draws over the icon on "grows a halo", then holds on 2:03.0 (full halo); HALO stamp + chime at the end of "halo"' });
    T.haloStamp = find('halo', 'halo', 0).t1 + .03;
    U.seam = CLIP.use('halo', T.seamIn, DUR + .02, { from: 2.1, speed: .35, zoom: [2.3, 2.3], focus: [.48, .62], note: 'loop seam: the frame-0 layout returns' });
    function plate(name, t0, t1, o) { o = o || {}; return CLIP.use(name, t0, t1, { plate: true, from: o.from || 0, speed: o.speed || 1, zoom: o.zoom || [1.1, 1.0], focus: o.focus || [.5, .5], note: 'background plate' }); }
    var mid = (T.meansIn + T.endIn) / 2;
    /* plates framed on the right-hand walls (focus .85) so no person sits behind the redraw (jury r2: a haloed smiley on Jason's head reads as a claim) */
    plate('pc', T.meansIn, T.endIn, { focus: [.86, .45] });
    plate('pd', T.endIn, Math.min(T.seamIn, T.endIn + 3.9), { focus: [.86, .45] });
    /* sound: hits sit in the voice's pauses */
    G('f0', 0, 'slap', .05, .78);
    G('yes0', T.yesIn + .06, 'crash', .3, .9); /* the YES stamp lands silent at 1.75 s (inside "6?"); its crash rides the press-wipe in the pause after the word */
    WIPES = [{ t: T.yesIn, kind: 'tr' }, { t: T.walkIn + .2, kind: 'sq' }, { t: T.menuIn, kind: 'ci' }, { t: T.petIn, kind: 'tr' }, { t: T.butIn, kind: 'r1' }, { t: T.haloIn, kind: 'tr' }, { t: T.meansIn, kind: 'ci' }, { t: T.endIn, kind: 'sq' }];
    WIPES.forEach(function (c, i) { G('cw' + i, c.t - .05, 'whip', .25, 1); G('ck' + i, c.t + .02, 'tock', .25, .9); });
    G('rock', T.rockW, 'slap', .35, .9); G('dog', T.dogW, 'pop', .35, 1);
    G('praise', T.praiseW, 'ctick', .35, 1); G('study1', T.study1W, 'ctick', .35, 1); G('swap', T.swapT, 'tock', .35, 1);
    G('scold', T.scoldW, 'ctick', .35, 1); G('petm', T.petW2, 'ctick', .35, 1); G('study2', T.study2W, 'ctick', .35, 1);
    G('pets', T.petsW, 'pop', .35, 1); G('jump', T.jumpIn + .1, 'slap', .35, 1);
    G('right', T.edgeIn, 'slap', .35, 1); G('smiley', T.smileyW, 'pop', .35, 1); G('halo', T.haloStamp, 'chime', .3, .6); /* with the HALO stamp, just after "halo." */ /* in the pause after "halo.", on the held full-halo frame */
    G('said', T.notIn + .12, 'slap', .35, .9); G('good', T.flipW, 'chime', .45, .8);
    G('petE', T.petE, 'pop', .5, 1); G('scoldE', T.scoldE, 'pop', .5, 1); G('seam', T.seamIn, 'slap', .2, .7);
    CUTS = WIPES.map(function (w) { return w.t; });
    STRESS = [at('walk', 'dog'), at('menu', 'first'), at('menu', 'then'), at('pet', 'pets'), at('but', 'right'), at('halo', 'halo'), at('means', 'good')];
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
    /* a button click: a short plastic tick */
    function ctick(t, g) { tick(t, .5 * g, 4200); osc2('sine', 1250, t, t + .05, [[t, 0], [t + .003, .06 * g], [t + .04, 0]]); }
    /* our own two-note chime for the halo (not the game's sound) */
    function chime(t, g) { osc2('sine', 1320, t, t + .5, [[t, 0], [t + .005, .09 * g], [t + .45, 0]]); osc2('sine', 1760, t + .09, t + .6, [[t + .09, 0], [t + .095, .08 * g], [t + .55, 0]]); }
    function crash(t, g) { thump(t, .45 * g, 110); nband(t, t + .35, 1400, 300, .16 * g, .02 * g, .7); tick(t + .02, .9 * g, 1800); }
    var LEVEL = { tock: 2, slap: 3, pop: 2, whip: 2.5, ctick: 2, chime: 3, crash: 3 };
    var TRIM = window.SFX_TRIM || {};
    var TYPE_DB = { tock: -23, slap: -18, pop: -10, whip: -23, ctick: -14, chime: 0, crash: -14 }; /* r2: wipes down ~5 dB, halo chime and pops up so the hero hits land near -10 dBFS */
    EV.forEach(function (e) {
      var g = (e.g == null ? 1 : e.g) * (LEVEL[e.type] || 1) * Math.pow(10, ((TRIM[e.id] || 0) + (TYPE_DB[e.type] || 0)) / 20);
      ({ slap: slap, tock: tock, pop: pop, whip: whip, ctick: ctick, chime: chime, crash: crash })[e.type](e.t, g);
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
      window.FILM.POSTER = Math.round((T.haloW + .45) * 60) / 60 + 1 / 120; /* the zoomed halo, held on 2:03.0, with the hook title on top */
      window.FILM.SHOTS = [
        { id: 'hook', name: 'GTA 6: pet the dog?', t0: 0, t1: start('yes') },
        { id: 'yes', name: 'Yes: Rockstar showed it', t0: start('yes'), t1: start('walk') },
        { id: 'walk', name: 'Jason walks up to the dog', t0: start('walk'), t1: start('menu') },
        { id: 'menu', name: 'Praise or study, then scold, pet or study', t0: start('menu'), t1: start('pet') },
        { id: 'pet', name: 'He pets it', t0: start('pet'), t1: start('but') },
        { id: 'but', name: 'The right edge', t0: start('but'), t1: start('halo') },
        { id: 'halo', name: 'The smiley grows a halo', t0: start('halo'), t1: start('means') },
        { id: 'means', name: 'Not explained; one guide: good deed', t0: start('means'), t1: start('end') },
        { id: 'end', name: 'Pet or scold?', t0: start('end'), t1: DUR }];
      window.READY = true;
    });
  }
  window.FILM = { bare: function () { ctx.setTransform(1, 0, 0, 1, 0, 0); stage(ctx); }, W: W, H: H, DUR: DUR, POSTER: 0, SLUG: 'gta-petdog', SHOTS: [], init: init, render: render, frame: frame, LIVE: LIVE, LIVE2: LIVE2, T: T, GT: GT };
  window.BOUNDS_RUN = function (step) {
    BOUNDS = []; var o = {};
    for (var t = 0; t <= DUR + 1e-6; t += step || 1 / 15) { CURT = t; POSTERMODE = false; frame(ctx, t); }
    BOUNDS.forEach(function (b) { var r = o[b.text] || (o[b.text] = { text: b.text, from: b.t, to: b.t, x0: b.x0, x1: b.x1, y1: b.y1, n: 0 }); r.to = b.t; r.n++; r.x0 = Math.min(r.x0, b.x0); r.x1 = Math.max(r.x1, b.x1); r.y1 = Math.max(r.y1, b.y1); });
    BOUNDS = null; return Object.keys(o).map(function (k) { return o[k]; });
  };
  window.DUR = DUR; window.EV = EV; window.TEXTS = TEXTS; window.SCORE = SCORE; window.READY = false;
  window.render = function (t, s, sh, fps) { render(t, s, sh, fps); };
})();
