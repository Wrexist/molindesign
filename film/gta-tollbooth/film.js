/* "GTA 6 Trailer 1 vs gameplay: the toll booth": Delta, format 2 Trailer vs Reality Short (slug gta-tollbooth). Sources in BRIEF.md.
   GTA VI Trailer 1 (Dec 2023, 0:31.0-0:32.5) flies over a lit toll plaza at night for about 1.5 s; in GTA VI: An Extended
   Look (Aug 27 2026, 16:27-16:36) a van drives through the same plaza in gameplay, then the camera rises to the trailer's
   angle. Muted official clips, each use under 5 s, on our own cards. Pure function of t.
   Contract: window.FILM, DUR, render(t), READY, EV, TEXTS(t), SCORE(ctx). Engine from gta-samejob. */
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
     THE SET: one toll plaza, two cameras. Trailer 1 (2023) wears night blue, the Extended Look gameplay (2026) wears
     toll-sign green; cream type on ink, coral only for the hero stamp. One hero per beat: the footage card, or our own
     timeline, sign board or vote. Native move: the TOLL ARM, a striped barrier that swings down across the frame on
     every cut and lifts again (the van never stops for it).
     ===================================================================================================== */
  var COPR = RED, TRC = '#6f9bff', GPC = '#38c28a', ARMR = '#e0303a';
  /* frame 0: two big cards that fill y 445-1445; the van card; the t1 player's screen; the real sign strip; the match cut */
  var CARDV = { x: 60, y: 445, w: 960, h: 490 }, CARDS = { x: 60, y: 955, w: 960, h: 490 }, CARDB = { x: 60, y: 600, w: 960, h: 540 };
  var SCREEN = { x: 120, y: 640, w: 780, h: 439 }, SIGNR = { x: 0, y: 640, w: 1080, h: 420 }, MATCH = { x: 0, y: 600, w: 1080, h: 608 };
  var T = {}, U = {}, BG, NOISE, WIPES = [];
  var ASH = '#14110f';

  function buildBG() {
    var c = mk(W, H), g = c.getContext('2d'), r = mulberry(41);
    var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#141a22'); gr.addColorStop(.6, '#101318'); gr.addColorStop(1, '#0a0b0d'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    var a = g.createRadialGradient(200, 300, 10, 200, 300, 800); a.addColorStop(0, 'rgba(111,155,255,.12)'); a.addColorStop(1, 'rgba(111,155,255,0)'); g.fillStyle = a; g.fillRect(0, 0, W, H);
    var b = g.createRadialGradient(880, 1500, 10, 880, 1500, 800); b.addColorStop(0, 'rgba(56,194,138,.10)'); b.addColorStop(1, 'rgba(56,194,138,0)'); g.fillStyle = b; g.fillRect(0, 0, W, H);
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
  /* source points (seconds into the cut, x, y as 0..1 of the frame) */
  var SKY_BOOTH = [.52, .71];
  var RISE_BOOTH = [[0, .54, .52], [1.3, .56, .64], [2.6, .58, .80]], RISE_COURT = [[0, .24, .57], [1.3, .22, .68], [2.6, .20, .80]];
  var APP_BOOTH = [[0, .63, .34], [1.9, .58, .36], [3.7, .52, .50]];
  var STARS = [.948, .05], HUD = [.885, 0, .115, .1];
  var DNS_SIGNS = [[.427, .329], [.575, .329]];

  /* ---------- the footage card: framed picture, label chips, Rockstar's clock ---------- */
  function card(g, box, t, u, o) {
    o = o || {};
    var X = box.x, Y = box.y, w = box.w, h = box.h, col = o.col || CREAM;
    g.save(); if (o.rot) { g.translate(X + w / 2, Y + h / 2); g.rotate(o.rot); g.translate(-X - w / 2, -Y - h / 2); }
    rr(g, X + 10, Y + 16, w, h, 22); g.fillStyle = 'rgba(0,0,0,.5)'; g.fill();
    rr(g, X - 8, Y - 8, w + 16, h + 16, 26); g.fillStyle = col; g.fill();
    g.save(); rr(g, X, Y, w, h, 18); g.clip(); g.fillStyle = '#050309'; g.fillRect(X, Y, w, h);
    var tt = Math.min(t, u.t1 - 1e-3);
    g.filter = o.night ? 'brightness(1.45) contrast(1.05) saturate(1.1)' : 'brightness(1.08) contrast(1.05)'; CLIP.draw(g, tt, X, Y, w, h, u); g.filter = 'none';
    if (o.after) o.after(g, X, Y, w, h, tt);
    if (!o.noCredit) CLIP.credit(g, u, Math.max(X + 22, 100), o.creditTop ? Y + 116 : Y + h - 22, '700 30px "Geist Mono", monospace');
    g.restore();
    if (o.label && (o.labelK == null || o.labelK > 0)) { var lk = o.labelK == null ? 1 : o.labelK, lw = tw(o.label, 46) + 37; g.save(); g.globalAlpha *= clamp(lk * 3, 0, 1); chip(g, o.label, o.labelBottom ? Math.min(X + w - 18, 922) - lw / 2 : Math.max(X + 18, 98) + lw / 2, o.labelBottom ? Y + h - 42 : Y + 42, 46, col, INK, { rot: -.02 }); g.restore(); }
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
  /* a big stamp that drops in and knocks */
  function stamp(g, s, x, y, px, t, a, bg, fg, rot) {
    var k = seg(t, a, a + .2); if (k <= 0) return; var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.translate(x, y); var sc = lerp(1.6, 1, eo(k)) * kn(t, a + .2, .12); g.scale(sc, sc); g.globalAlpha *= clamp(k * 3, 0, 1); chip(g, s, 0, 0, px, bg, fg, { rot: rot == null ? -.03 : rot }); g.restore(); NOREC = nr;
  }

  /* ---------- the toll arm (native move): a striped barrier swings down over the cut and lifts again ---------- */
  function bar(g, len) {
    rr(g, -10, -26, len, 52, 26); g.fillStyle = CREAM; g.fill();
    g.save(); rr(g, -10, -26, len, 52, 26); g.clip(); g.fillStyle = ARMR; for (var x = 30; x < len; x += 120) { g.beginPath(); g.moveTo(x, -30); g.lineTo(x + 60, -30); g.lineTo(x + 20, 30); g.lineTo(x - 40, 30); g.closePath(); g.fill(); } g.restore();
  }
  function arm(g, ang, y) {
    g.save(); g.translate(96, y); g.rotate(ang); bar(g, 1100); g.restore();
    rr(g, 50, y - 70, 92, 700, 14); g.fillStyle = '#2a2f37'; g.fill(); disc(g, 96, y, 34, SUN); disc(g, 96, y, 14, INK);
  }
  function armWipe(g, t) {
    for (var i = 0; i < WIPES.length; i++) {
      var c = WIPES[i];
      if (t >= c - .2 && t < c + .3) {
        var k = t < c ? eio(seg(t, c - .2, c)) : 1 - eio(seg(t, c, c + .3));
        g.save(); g.fillStyle = 'rgba(10,11,13,' + (.92 * k) + ')'; g.fillRect(0, 0, W, H);
        arm(g, lerp(-1.45, 0, k), 960); g.restore();
      }
    }
  }
  function wiping(t) { for (var i = 0; i < WIPES.length; i++) if (t > WIPES[i] - .22 && t < WIPES[i] + .32) return true; return false; }

  /* ---------- frame 0 / seam: the hook, trailer over gameplay, big ---------- */
  function hookTitle(g, t, k) {
    if (k <= 0) return;
    var nr = NOREC; NOREC = nr || k < .999; var dy = -520 * (1 - k);
    g.save(); g.translate(0, dy);
    chip(g, 'GTA 6', 250, 318, 100, COPR, CREAM, { rot: -.04 });
    T2(g, 'TRAILER', 640, 284, 88, { col: TRC, align: 'center' });
    T2(g, 'VS GAMEPLAY', 640, 372, 78, { col: GPC, align: 'center' });
    g.restore(); NOREC = nr;
  }
  function hookBeat(g, t, seam) {
    var a = seam ? U.seamT : U.hookT, b = seam ? U.seamG : U.hookG;
    if (t >= a.t1) return;
    var kl = seam ? 1 : seg(t, .1, .3), kr = 1;
    card(g, CARDV, t, a, { col: TRC, night: true, label: 'TRAILER 1 · 2023', labelK: kl, noCredit: seam || t < 1.0, creditTop: true, after: function (gg, x, y, w, h, tt) {
      var q = CLIP.toScreen(a, tt, SKY_BOOTH[0], SKY_BOOTH[1], x, y, w, h); ring(gg, q[0], q[1], 110, kr, SUN);
    } });
    card(g, CARDS, t, b, { col: GPC, label: 'GAMEPLAY · 2026', labelK: kl, labelBottom: true, noCredit: seam || t < 1.0, creditTop: true, after: function (gg, x, y, w, h, tt) {
      var p = track(b, tt, RISE_BOOTH), q = CLIP.toScreen(b, tt, p[0], p[1], x, y, w, h); ring(gg, q[0], q[1], 110, kr, SUN);
    } });
    if (seam) { stamp(g, 'SAME BOOTH?', CX, 945, 96, 99, -1, COPR, CREAM); return; }
    stamp(g, 'SAME BOOTH?', CX, 945, 96, t, T.payW, COPR, CREAM);
  }

  /* ---------- t1: Rockstar's Trailer 1 in a player; the night shot plays for its real 1.5 s ---------- */
  function t1Beat(g, t) {
    if (t < T.t1In - .02 || t >= T.qIn) return;
    var k = eo(seg(t, T.t1In, T.t1In + .35)), nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1);
    var x = 100, y = 500, w = 820, h = 780, u = U.t1f;
    rr(g, x + 10, y + 16, w, h, 26); g.fillStyle = 'rgba(0,0,0,.5)'; g.fill();
    rr(g, x, y, w, h, 26); g.fillStyle = ASH; g.fill(); g.strokeStyle = TRC; g.lineWidth = 5; g.stroke();
    g.fillStyle = TRC; g.beginPath(); g.moveTo(x + 40, y + 36); g.lineTo(x + 40, y + 100); g.lineTo(x + 94, y + 68); g.closePath(); g.fill();
    T2(g, 'GTA VI · TRAILER 1', x + 122, y + 54, 60, { align: 'left', col: CREAM, max: w - 160 });
    M2(g, 'ROCKSTAR GAMES · DEC 2023', x + 124, y + 108, 30, { col: 'rgba(251,243,228,.7)', ls: 1 });
    /* the screen: black until the shot, the shot for 1.5 s, black again */
    var S = SCREEN; rr(g, S.x, S.y, S.w, S.h, 12); g.fillStyle = '#030406'; g.fill();
    if (t >= u.t0 && t < u.t1) {
      g.save(); rr(g, S.x, S.y, S.w, S.h, 12); g.clip(); g.filter = 'brightness(1.45) contrast(1.05) saturate(1.1)'; CLIP.draw(g, t, S.x, S.y, S.w, S.h, u); g.filter = 'none';
      var q = CLIP.toScreen(u, t, SKY_BOOTH[0], SKY_BOOTH[1], S.x, S.y, S.w, S.h); ring(g, q[0], q[1], 70, seg(t, u.t0 + .15, u.t0 + .45), SUN);
      CLIP.credit(g, u, S.x + 20, S.y + S.h - 22, '700 30px "Geist Mono", monospace');
      g.save(); g.font = '700 32px "Geist Mono", monospace'; var lw2 = g.measureText('FRAME 0:32.4').width; g.restore();
      g.fillStyle = SUN; rr(g, S.x + 14, S.y + 14, lw2 + 28, 48, 8); g.fill(); M2(g, 'FRAME 0:32.4', S.x + 28, S.y + 40, 32, { col: INK, ls: 0 }); g.restore();
    }
    /* the bar: scrub to 0:31, zoom in on the slice, the playhead crosses it while the shot is up */
    var kz = eio(seg(t, T.t1In + .9, T.t1In + 1.5));
    var bx0 = x + 60, bx1 = x + w - 60, by = 1160, a0 = 31.0, a1 = 32.5;
    var v0 = lerp(0, 29.5, kz), v1 = lerp(90, 34.0, kz);
    function X(s) { return bx0 + (bx1 - bx0) * (s - v0) / (v1 - v0); }
    var pp = t < T.sliceA ? lerp(0, a0, eio(seg(t, T.t1In + .1, T.t1In + 1.0))) : lerp(a0, a1, seg(t, T.sliceA, T.sliceA + 1.5));
    g.save(); rr(g, bx0 - 6, by - 40, bx1 - bx0 + 12, 80, 14); g.clip();
    g.fillStyle = 'rgba(251,243,228,.2)'; g.fillRect(bx0, by - 10, bx1 - bx0, 20);
    var kh = seg(t, T.t1In + .9, T.t1In + 1.2);
    if (kh > 0) { g.save(); g.globalAlpha *= clamp(kh * 2, 0, 1) * .55; g.fillStyle = SUN; g.fillRect(X(a0), by - 30, X(a1) - X(a0), 60); g.restore(); }
    g.fillStyle = TRC; g.fillRect(bx0, by - 10, Math.max(0, X(pp) - bx0), 20);
    g.restore();
    disc(g, clamp(X(pp), bx0, bx1), by, 16, CREAM);
    M2(g, mmss(v0), bx0, by + 70, 30, { col: 'rgba(251,243,228,.6)', align: 'center', ls: 1 });
    M2(g, v1 >= 89 ? '1:30' : mmss(v1), bx1, by + 70, 30, { col: 'rgba(251,243,228,.6)', align: 'center', ls: 1 });
    if (kh > 0) { var xm = (X(a0) + X(a1)) / 2; M2(g, kz > .5 ? '0:31.0 → 0:32.5' : '0:31', clamp(xm, x + 200, x + w - 200), by - 64, 34, { col: SUN, align: 'center', ls: 1 }); }
    g.restore();
    stamp(g, 'ON SCREEN 1.5 S', CX, 1372, 92, t, T.t1In + 1.0, SUN, INK, -.025);
    NOREC = nr;
  }
  /* q: the barrier is down. Can you drive through it? */
  function qBeat(g, t) {
    if (t < T.qIn - .02 || t >= T.elIn) return;
    arm(g, -.07 * (1 - eio(seg(t, T.qIn + .05, T.qIn + .55))) - .012 * Math.sin(TAU * (t - T.qIn) / 1.6), 1120);
    stamp(g, '?', CX, 760, 300, t, T.qIn + .2, COPR, CREAM, -.05);
  }
  /* el: the date card, then the van in gameplay, with the HUD's wanted stars blown up */
  function elBeat(g, t) {
    if (t >= T.elIn - .02 && t < T.appIn) {
      var k = eo(seg(t, T.elIn, T.elIn + .3)), nr = NOREC; NOREC = nr || k < .999;
      g.save(); g.translate(CX, 820); var sc = lerp(1.15, 1, k) * kn(t, T.elIn + .3, .08); g.scale(sc, sc); g.globalAlpha *= clamp(k * 2, 0, 1);
      chip(g, 'AUG 2026', 0, 0, 180, GPC, INK, { rot: -.03 }); g.restore();
      sticker(g, 'AN EXTENDED LOOK', CX, 1060, 80, seg(t, T.elIn + .25, T.elIn + .45), null, null, { bg: CREAM, fg: INK, rot: .02, knock: T.extW, t: t });
      NOREC = nr;
    }
    var u = U.app; if (t < u.t0 - .02 || t >= u.t1) return;
    var tt = Math.min(t, u.t1 - 1e-3), sp = null;
    card(g, CARDB, t, u, { col: GPC, label: 'AN EXTENDED LOOK', tc: true, after: function (gg, x, y, w, h, t2) {
      var p = track(u, t2, APP_BOOTH), q = CLIP.toScreen(u, t2, p[0], p[1], x, y, w, h); ring(gg, q[0], q[1], 100, seg(t, T.appIn + .05, T.appIn + .35), SUN);
      sp = CLIP.toScreen(u, t2, STARS[0], STARS[1], x, y, w, h); ring(gg, sp[0], sp[1], 52, seg(t, T.wantS - .1, T.wantS + .2), RED);
    } });
    /* the inset: the HUD's top-right corner at about 3x */
    var ki = seg(t, T.wantS, T.wantS + .25);
    if (ki > 0 && sp) {
      var f = CLIP.frameAt(u, tt), img = f.img, iw = img.naturalWidth, ih = img.naturalHeight;
      var I = { x: 580, y: 1190, w: 330, h: 340 * (HUD[3] * ih) / (HUD[2] * iw) };
      g.save(); g.globalAlpha *= clamp(ki * 3, 0, 1);
      g.strokeStyle = RED; g.lineWidth = 5; g.beginPath(); g.moveTo(sp[0], sp[1] + 52); g.lineTo(lerp(sp[0], I.x + I.w * .55, eo(ki)), lerp(sp[1] + 52, I.y, eo(ki))); g.stroke();
      g.translate(I.x + I.w / 2, I.y + I.h / 2); var sc2 = lerp(.7, 1, eo(ki)); g.scale(sc2, sc2); g.translate(-I.x - I.w / 2, -I.y - I.h / 2);
      rr(g, I.x - 8, I.y - 8, I.w + 16, I.h + 16, 16); g.fillStyle = RED; g.fill();
      g.save(); rr(g, I.x, I.y, I.w, I.h, 10); g.clip(); g.filter = 'brightness(1.15) contrast(1.1)'; g.drawImage(img, HUD[0] * iw, HUD[1] * ih, HUD[2] * iw, HUD[3] * ih, I.x, I.y, I.w, I.h); g.filter = 'none'; g.restore();
      g.restore();
    }
    sticker(g, 'WANTED STARS', 322, 1272, 60, seg(t, T.wantS - .05, T.wantS + .12), 572, 1272, { bg: RED, fg: CREAM, rot: .02, knock: T.wantW, t: t });
  }
  /* sign: the real signs on the plaza, then the van rolls under them */
  function signBeat(g, t) {
    var s = U.sgn, d = U.dns; if (t < s.t0 - .02 || t >= d.t1) return;
    var u = t < d.t0 ? s : d, tt = Math.min(t, u.t1 - 1e-3), R = SIGNR, k = eo(seg(t, s.t0, s.t0 + .25));
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1);
    g.fillStyle = GPC; g.fillRect(R.x, R.y - 8, R.w, R.h + 16);
    g.save(); g.beginPath(); g.rect(R.x, R.y, R.w, R.h); g.clip(); g.filter = 'brightness(1.1) contrast(1.06)'; CLIP.draw(g, tt, R.x, R.y, R.w, R.h, u); g.filter = 'none';
    if (u === s) DNS_SIGNS.forEach(function (p, i) { var q = CLIP.toScreen(u, tt, p[0], p[1], R.x, R.y, R.w, R.h); ring(g, q[0], q[1], 62, seg(t, T.dnsW - .15 + i * .08, T.dnsW + .15 + i * .08), RED); });
    CLIP.credit(g, u, 100, R.y + R.h - 22, '700 30px "Geist Mono", monospace');
    g.restore(); g.restore();
    sticker(g, 'TOLL BY PLATE', CX, 578, 64, seg(t, T.signIn + .3, T.signIn + .45), null, null, { bg: CREAM, fg: INK, rot: -.02 });
  }
  function dnsStamp(g, t) { if (t >= T.signIn + .3 && t < T.dayIn) stamp(g, 'DO NOT STOP', CX, 1190, 110, t, T.dnsW, CREAM, INK, .02); }
  /* the stamp in the pause after "It doesn't!", kept until the aerial lands */
  function didntStamp(g, t) {
    if (t < T.didW - .02 || t >= T.nOn + .2) return;
    var ko = 1 - seg(t, T.nOn, T.nOn + .2); g.save(); g.globalAlpha *= ko; stamp(g, "DIDN'T STOP", CX, 1345, 104, t, T.didW, RED, CREAM, -.03); g.restore();
  }
  /* the match: the Extended Look aerial full width; the toll arm sweeps Trailer 1's night shot over it and back */
  function nightAng(t) {
    if (t < T.nOn || t >= T.nOff + .6) return null;
    var k = t < T.nOff ? eio(seg(t, T.nOn, T.nOn + .6)) : 1 - eio(seg(t, T.nOff, T.nOff + .6));
    return -Math.PI / 2 + Math.PI / 2 * k;
  }
  function matchBeat(g, t) {
    var d = U.day, n = U.night; if (t < d.t0 - .02 || t >= T.endIn) return;
    var R = MATCH, k = eo(seg(t, d.t0, d.t0 + .25)), ko = 1 - seg(t, d.t1 - .15, d.t1), a = nightAng(t), PX = R.x, PY = R.y + R.h;
    if (t < d.t1) {
      g.save(); g.globalAlpha *= clamp(k * 2, 0, 1) * ko;
      var night = a !== null && a > -.5;
      g.fillStyle = night ? TRC : GPC; g.fillRect(R.x, R.y - 8, R.w, R.h + 16);
      g.save(); g.beginPath(); g.rect(R.x, R.y, R.w, R.h); g.clip();
      var pz = lerp(1, 1.06, seg(t, d.t0, d.t1)); g.translate(R.x + R.w / 2, R.y + R.h / 2); g.scale(pz, pz); g.translate(-R.x - R.w / 2, -R.y - R.h / 2);
      var tt = Math.min(t, d.t1 - 1e-3); g.filter = 'brightness(1.08) contrast(1.05)'; CLIP.draw(g, tt, R.x, R.y, R.w, R.h, d); g.filter = 'none';
      if (a !== null) { g.save(); g.beginPath(); g.moveTo(PX, PY); g.arc(PX, PY, 1500, -Math.PI / 2, a); g.closePath(); g.clip(); g.filter = 'brightness(1.45) contrast(1.05) saturate(1.1)'; CLIP.draw(g, Math.min(t, n.t1 - 1e-3), R.x, R.y, R.w, R.h, n); g.filter = 'none'; g.restore(); }
      var pb = track(d, tt, RISE_BOOTH), qb = CLIP.toScreen(d, tt, pb[0], pb[1], R.x, R.y, R.w, R.h), pc = track(d, tt, RISE_COURT), qc = CLIP.toScreen(d, tt, pc[0], pc[1], R.x, R.y, R.w, R.h);
      ring(g, qb[0], qb[1], 90, seg(t, T.riseW - .1, T.riseW + .2), SUN); ring(g, qc[0], qc[1], 110, seg(t, T.riseW + .05, T.riseW + .35), SUN);
      g.restore();
      CLIP.credit(g, night ? n : d, 100, R.y + 50, '700 30px "Geist Mono", monospace');
      if (a !== null && a > -Math.PI / 2 + .01) { g.save(); g.beginPath(); g.rect(R.x, R.y - 30, R.w, R.h + 60); g.clip(); g.translate(PX + 30, PY - 30); g.rotate(a); bar(g, 1500); g.restore(); disc(g, PX + 30, PY - 30, 30, SUN); disc(g, PX + 30, PY - 30, 12, INK); }
      g.restore();
    }
    stamp(g, 'SAME PLACE', CX, 1330, 112, t, T.sameW, SUN, INK, -.02);
  }
  /* the end: the vote, over the night shot */
  function endBeat(g, t) {
    var k = eo(seg(t, T.endIn - .05, T.endIn + .25)); if (k <= 0 || t >= T.seamIn) return;
    var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.translate(0, 1200 * (1 - k));
    arm(g, -.12 * (1 - eio(seg(t, T.endIn + .1, T.endIn + .6))) - .02 * Math.sin(TAU * (t - T.endIn) / 1.7) * (1 - seg(t, T.seamIn - .9, T.seamIn - .5)), 520);
    chip(g, 'WOULD YOU HAVE', CX, 690, 100, CREAM, INK, { rot: -.02 });
    chip(g, 'RUN IT TOO?', CX, 830, 110, CREAM, INK, { rot: .015 });
    function btn(x, s, kk, col) {
      if (kk <= 0) return; g.save(); g.translate(x, 1040); var sc = lerp(.6, 1, eo(kk)) * (1 + .03 * Math.sin(TAU * (t - T.yesW) / .9 + (x > CX ? Math.PI : 0))); g.scale(sc, sc); g.globalAlpha *= clamp(kk * 2, 0, 1);
      rr(g, -170 + 8, -110 + 10, 340, 220, 30); g.fillStyle = 'rgba(0,0,0,.45)'; g.fill(); rr(g, -170, -110, 340, 220, 30); g.fillStyle = col; g.fill();
      T2(g, s, 0, 0, 120, { col: INK, max: 300 }); g.restore();
    }
    btn(300, 'YES', seg(t, T.yesW - .1, T.yesW + .15), CREAM);
    btn(720, 'NO', seg(t, T.noW - .1, T.noW + .15), CREAM);
    g.restore(); NOREC = nr;
  }

  function props(g, t) {
    if (t < T.t1In + .02) hookBeat(g, t, false);
    t1Beat(g, t); qBeat(g, t); elBeat(g, t); signBeat(g, t); dnsStamp(g, t); matchBeat(g, t); endBeat(g, t);
    if (t >= T.seamIn - .02) hookBeat(g, t, true);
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
    if (LIVE2.bg) armWipe(g, t);
    if (!POSTERMODE) didntStamp(g, t);
    if (LIVE.grain && NOISE && LIVE2.bg) { g.globalAlpha = .05; g.globalCompositeOperation = 'overlay'; var o = Math.floor(t * 24) * 37 % 256; g.fillStyle = g.createPattern(NOISE, 'repeat'); g.translate(-o, -o); g.fillRect(o, o, W, H); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  }
  function TEXTS(t) {
    var o = [];
    function Tx(id, text, a, b) { if (t >= a && t < b) o.push({ id: id, text: text, x0: 0, y0: 0, x1: 0, y1: 0 }); }
    Tx('title', 'GTA 6 TRAILER VS GAMEPLAY', 0, T.titleOut + .15); Tx('title', 'GTA 6 TRAILER VS GAMEPLAY', T.seamIn + .1, DUR + 1);
    Tx('lab1', 'TRAILER 1 · 2023', .2, U.hookT.t1 - .02); Tx('lab2', 'GAMEPLAY · 2026', .2, U.hookT.t1 - .02);
    Tx('same', 'SAME BOOTH?', T.payW + .02, U.hookT.t1 - .02);
    Tx('player', 'GTA VI · TRAILER 1', T.t1In + .1, T.qIn - .02);
    Tx('one', 'ON SCREEN 1.5 S', T.t1In + 1.1, T.qIn - .02); Tx('frame', 'FRAME 0:32.4', U.t1f.t0, U.t1f.t1 - .02);
    Tx('qm', '?', T.qIn + .25, T.elIn - .02);
    Tx('aug', 'AUG 2026', T.elIn + .1, T.appIn - .02); Tx('ext', 'AN EXTENDED LOOK', T.elIn + .35, U.app.t1 - .02);
    Tx('want', 'WANTED STARS', T.wantS + .1, U.app.t1 - .02);
    Tx('toll', 'TOLL BY PLATE', T.signIn + .4, U.dns.t1 - .02); Tx('dns', 'DO NOT STOP', T.dnsW + .1, T.dayIn - .02);
    Tx('didnt', "DIDN'T STOP", T.didW + .1, T.nOn + .1);
    Tx('place', 'SAME PLACE', T.sameW + .1, T.endIn - .02);
    Tx('vote', 'WOULD YOU HAVE RUN IT TOO?', T.endIn + .1, T.seamIn - .05);
    return o;
  }

  /* ---------- times, clips and sound events, all from the voice ---------- */
  function initTimes() {
    T.payW = .4;
    T.t1In = start('t1') - .15; T.titleOut = T.t1In - .32; T.nightW = at('t1', 'night'); T.skyW = at('t1', 'sky'); T.oneW = at('t1', 'one');
    T.qIn = start('q') - .15; T.driveQ = at('q', 'drive');
    T.elIn = start('el') - .15; T.extW = at('el', 'extended'); T.vanW = at('el', 'van'); T.appIn = at('el', 'right') - .05; T.wantS = T.appIn + .05;
    T.wantW = at('sign', 'wanted'); T.signIn = at('sign', 'sign') - .35; T.dnsW = at('sign', 'do');
    T.doesntW = at('doesnt', 'doesn'); T.didW = lastw('doesnt') - .1;
    T.riseW = at('rise', 'rises'); T.dayIn = T.riseW - .1;
    T.nOn = at('pay', 'that') - .15; T.nOff = at('pay', 'road') - .45; T.sameW = T.nOn + .5; T.driveW = at('pay', 'drive');
    T.endIn = start('end') - .35; T.yesW = at('end', 'yes'); T.noW = at('end', 'no');
    T.seamIn = DUR - .5; T.sliceA = T.skyW - .05;
    CLIP.reset();
    U.hookT = CLIP.use('sky', 0, T.t1In - .35, { from: 0, speed: .07, zoom: [2.2, 2.35], focus: [SKY_BOOTH[0], SKY_BOOTH[1] - .03], note: 'hook top: GTA VI Trailer 1 (Dec 2023) 0:32, night aerial with the lit toll plaza, cropped onto the plaza; ring on the booth, TRAILER 1 · 2023, SAME BOOTH?' });
    U.hookG = CLIP.use('rise', 0, T.t1In - .35, { from: 0, speed: .35, zoom: [1.95, 2.05], focus: [.54, .56], note: 'hook bottom: An Extended Look (2026) 16:32, the same toll plaza by day, cropped onto the plaza; ring on the booth, GAMEPLAY · 2026, SAME BOOTH?' });
    U.t1f = CLIP.use('sky', T.nightW - .1, T.skyW + 1.45, { from: .1, freeze: 0, zoom: [1.0, 1.08], focus: [SKY_BOOTH[0], SKY_BOOTH[1]], note: 'Trailer 1 0:32.4 night aerial held in our player, labelled FRAME FROM 0:32.4, while the playhead crosses 0:31.0-0:32.5 in its real 1.5 s; ring on the booth, ON SCREEN 1.5 S' });
    U.app = CLIP.use('app', T.appIn, T.signIn - .2, { from: Math.max(0, 3.7 - (T.signIn - .2 - T.appIn)), speed: 1, zoom: [1.0, 1.0], focus: [.5, .5], note: 'An Extended Look 16:27-16:30: the van drives at the toll plaza in gameplay; rings on the booth and the wanted stars, HUD inset at about 3x, WANTED STARS' });
    T.dnsIn = start('doesnt') - .05;
    U.sgn = CLIP.use('arch', T.signIn + .12, lastw('sign') + .17, { from: .9, freeze: 0, zoom: [2.2, 2.35], focus: [.5625, .29], note: 'An Extended Look 16:31 held: the real OR TOLL BY PLATE and DO NOT STOP signs on the plaza, ringed; DO NOT STOP stamp' });
    U.dns = CLIP.use('arch', T.dnsIn, T.dnsIn + .5, { from: .9, speed: .75, zoom: [1.0, 1.0], focus: [.5, .56], note: 'An Extended Look 16:31: the van rolls on under the signs; DIDN\'T STOP' });
    U.day = CLIP.use('rise', T.dayIn, lastw('pay'), { from: 0, speed: .3, zoom: [1.1, 1.1], focus: [.548, .566], note: 'An Extended Look 16:32: the aerial over the plaza, full width; rings on the plaza and the court; SAME PLACE' });
    U.night = CLIP.use('sky', T.nOn, T.nOff + .6, { from: .1, freeze: 0, zoom: [2.05, 2.05], focus: [SKY_BOOTH[0], SKY_BOOTH[1]], note: 'Trailer 1 0:32 night aerial swept over the day aerial by the toll arm, aligned on the plaza and the court; SAME PLACE' });
    U.seamT = CLIP.use('sky', T.seamIn, DUR + .02, { from: 0, speed: .07, zoom: [2.2, 2.2], focus: [SKY_BOOTH[0], SKY_BOOTH[1] - .03], note: 'loop seam: the frame-0 layout returns' });
    U.seamG = CLIP.use('rise', T.seamIn, DUR + .02, { from: 0, speed: .35, zoom: [1.95, 1.95], focus: [.54, .56], note: 'loop seam: the frame-0 layout returns' });
    function plate(name, t0, t1, o) { o = o || {}; return CLIP.use(name, t0, t1, { plate: true, from: o.from || 0, speed: o.speed || 1, freeze: o.freeze, zoom: o.zoom || [1.1, 1.0], focus: o.focus || [.5, .5], note: 'background plate' }); }
    plate('pvan', T.qIn, T.elIn);
    plate('pdr2', T.elIn, T.appIn);
    plate('arch', U.dns.t1, T.dayIn, { from: U.dns.srcTo, speed: Math.min(1, (1.88 - U.dns.srcTo) / (T.dayIn - U.dns.t1)), zoom: [1.1, 1.15], focus: [.5, .55] });
    plate('rise', lastw('pay'), T.endIn, { from: 1.4, focus: [.55, .6] });
    U.endP = plate('sky', T.endIn, T.endIn + 1.8, { from: .1, freeze: 0, zoom: [1.0, 1.04], focus: [SKY_BOOTH[0], SKY_BOOTH[1]] });
    /* sound: hits sit in the voice's pauses */
    G('f0', 0, 'slap', .05, .78);
    G('same0', T.payW, 'crash', .35, .8);
    WIPES = [T.t1In, T.qIn, T.elIn, T.signIn, T.endIn];
    WIPES.forEach(function (c, i) { G('cw' + i, c - .05, 'whip', .25, 1); G('ck' + i, c + .02, 'tock', .25, .8); });
    G('shot', U.t1f.t0, 'pop', .35, .9); G('slice', T.sliceA, 'ctick', .35, 1); G('cut', U.t1f.t1, 'tick2', .35, 1); G('one', T.t1In + 1.0, 'slap', .35, .9);
    G('qm', T.qIn + .2, 'crash', .35, .7);
    G('ext', T.extW, 'slap', .35, 1); G('van', T.appIn, 'ctick', .35, 1); G('seam', T.seamIn, 'slap', .2, .7);
    G('want', T.wantS, 'slap', .35, 1); G('dns', T.dnsW, 'crash', .35, .8);
    G('didnt', T.didW, 'crash', .3, .9); G('rise', T.riseW, 'tock', .35, 1);
    G('night', T.nOn, 'whip', .35, 1); G('same', T.sameW, 'crash', .35, .8); G('day', T.nOff, 'whip', .35, .9);
    G('yes', T.yesW, 'pop', .35, .9); G('no', T.noW, 'pop', .35, .9);
    CUTS = WIPES.concat([T.appIn]).sort(function (a, b) { return a - b; });
    STRESS = [at('t1', 'one'), at('q', 'drive'), at('el', 'extended'), at('sign', 'wanted'), at('sign', 'stop'), at('doesnt', 'doesn'), at('pay', 'drive')];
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
      window.FILM.POSTER = 1.9 + 1 / 60; /* the hook: trailer over gameplay, SAME BOOTH */
      window.FILM.SHOTS = [
        { id: 'hook', name: 'Trailer vs gameplay: same booth?', t0: 0, t1: start('t1') },
        { id: 't1', name: 'Trailer 1: the night shot, 1.5 s', t0: start('t1'), t1: start('q') },
        { id: 'q', name: 'Can you drive through it?', t0: start('q'), t1: start('el') },
        { id: 'el', name: 'Extended Look: the van, the wanted stars', t0: start('el'), t1: start('sign') },
        { id: 'sign', name: 'The real DO NOT STOP signs', t0: start('sign'), t1: start('doesnt') },
        { id: 'doesnt', name: "It doesn't stop", t0: start('doesnt'), t1: start('rise') },
        { id: 'match', name: 'Day aerial, night sweep: same place', t0: start('rise'), t1: start('end') },
        { id: 'end', name: 'Would you have run it too?', t0: start('end'), t1: DUR }];
      window.READY = true;
    });
  }
  window.FILM = { bare: function () { ctx.setTransform(1, 0, 0, 1, 0, 0); stage(ctx); }, W: W, H: H, DUR: DUR, POSTER: 0, SLUG: 'gta-tollbooth', SHOTS: [], init: init, render: render, frame: frame, LIVE: LIVE, LIVE2: LIVE2, T: T, GT: GT };
  window.BOUNDS_RUN = function (step) {
    BOUNDS = []; var o = {};
    for (var t = 0; t <= DUR + 1e-6; t += step || 1 / 15) { CURT = t; POSTERMODE = false; frame(ctx, t); }
    BOUNDS.forEach(function (b) { var r = o[b.text] || (o[b.text] = { text: b.text, from: b.t, to: b.t, x0: b.x0, x1: b.x1, y1: b.y1, n: 0 }); r.to = b.t; r.n++; r.x0 = Math.min(r.x0, b.x0); r.x1 = Math.max(r.x1, b.x1); r.y1 = Math.max(r.y1, b.y1); });
    BOUNDS = null; return Object.keys(o).map(function (k) { return o[k]; });
  };
  window.DUR = DUR; window.EV = EV; window.TEXTS = TEXTS; window.SCORE = SCORE; window.READY = false;
  window.render = function (t, s, sh, fps) { render(t, s, sh, fps); };
})();
