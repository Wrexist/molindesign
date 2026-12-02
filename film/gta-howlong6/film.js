/* "How long is GTA 6? Guess.": Delta, slug gta-howlong6. Sources in BRIEF.md.
   HowLongToBeat players' averages (read 2026-12-02): GTA VI Main Story 51½ Hours (65 polled), GTA V 32 Hours (3,415 polled),
   Red Dead Redemption 2 50½ Hours (2,501 polled). Crowd-sourced, not Rockstar's. Derived: 51½ − 32 = 19½ ("about 20").
   Set: a workshop pegboard; three tape measures, one per game, on one honest hours scale (10.5 px per hour).
   Native move: the tape. A blade runs out of its case to the number and the case's display rolls; at the end every
   blade snaps back and the GTA 6 case grows back into frame 0.
   Muted official Rockstar clips (An Extended Look, GTA V Gameplay Video) on our own cards, each use under 5 s.
   Contract: window.FILM, DUR, render(t), READY, EV, TEXTS(t), SCORE(ctx). Engine from gta-knock; set, look and move new. */
(function () {
  'use strict';
  var W = 1080, H = 1920, VO = window.VO, DUR = VO.dur, CX = 510;
  var INK = '#121416', CREAM = '#f4ecd8', CORAL = '#ff5b45', BOARD = '#23272b';
  var Y6 = '#ffcc2e', T5 = '#7fd1c3', RD = '#d9553b', STEEL = '#aab2b8', LCDC = '#c9d9a8', LCDI = '#1d2a1a';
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
  function bump(t, a, d) { return Math.sin(Math.PI * seg(t, a, a + d)); }
  function osc(t, k, ph) { return Math.sin(TAU * k * t / DUR + (ph || 0)); }
  function tq(t) { return (Math.floor(t * 30) + .5) / 30; }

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
  var BODY = { zip: .3, snap: .35, click: .08, thud: .2, tick: .05, stamp: .2, pop: .1 };
  function nearGap(t, type, m) {
    var bd = BODY[type] || .12, best = null;
    free(m || .15).forEach(function (f) { var lo = f[0], hi = f[1] - bd; if (hi < lo) return; var c = clamp(t, lo, hi); if (best === null || Math.abs(c - t) < Math.abs(best - t)) best = c; });
    return best;
  }
  var GT = {}, EV = [];
  function G(id, t, type, tol, gain) {
    var n = nearGap(t, type);
    if (n !== null && Math.abs(n - t) <= (tol == null ? .3 : tol)) { GT[id] = n; EV.push({ t: n, type: type, g: gain == null ? 1 : gain, id: id }); }
    else GT[id] = t;
    return GT[id];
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
    if (d > BY1 + 20) return;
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
    g.textAlign = o.align || 'left'; g.textBaseline = 'middle'; g.fillStyle = o.col || CREAM; if (o.a != null) g.globalAlpha *= clamp(o.a, 0, 1); g.fillText(s, x, y); var w = g.measureText(s).width; g.restore(); return w;
  }
  function tw(s, px, st, wt) { var m = mk(4, 4).getContext('2d'); cond(m, st || 'condensed'); font(m, px, wt || 900); ls(m, 1); var w = m.measureText(s).width; unst(m); return w; }
  /* a label: a strip of cloth tape with a dark edge (this film's chip) */
  function chip(g, s, x, y, px, bg, fg, o) {
    o = o || {}; var w = tw(s, px) + px * .9, h = px * 1.32;
    g.save(); if (o.rot) { g.translate(x, y); g.rotate(o.rot); g.translate(-x, -y); }
    rr(g, x - w / 2 + 4, y - h / 2 + 8, w, h, 6); g.fillStyle = 'rgba(0,0,0,.45)'; g.fill();
    rr(g, x - w / 2, y - h / 2, w, h, 6); g.fillStyle = bg; g.fill();
    g.lineWidth = Math.max(3, px * .06); g.strokeStyle = 'rgba(0,0,0,.3)'; g.stroke();
    T2(g, s, x, y, px, { col: fg }); g.restore(); return w;
  }
  function disc(g, x, y, r, c) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = c; g.fill(); }
  function sticker(g, s, x, y, px, k, o) {
    if (k <= 0) return; o = o || {}; var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= clamp(k * 3, 0, 1);
    g.translate(x, y); var s2 = lerp(1.3, 1, eo(k)) * (o.knock ? kn(o.t, o.knock, .1) : 1); g.scale(s2, s2); chip(g, s, 0, 0, px, o.bg || CREAM, o.fg || INK, { rot: o.rot == null ? -.03 : o.rot }); g.restore(); NOREC = nr;
  }
  function stamp(g, s, x, y, px, t, a, bg, fg, rot) {
    var k = seg(t, a, a + .2); if (k <= 0) return; var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.translate(x, y); var sc = lerp(1.6, 1, eo(k)) * kn(t, a + .2, .12); g.scale(sc, sc); g.globalAlpha *= clamp(k * 3, 0, 1); chip(g, s, 0, 0, px, bg, fg, { rot: rot == null ? -.03 : rot }); g.restore(); NOREC = nr;
  }

  /* =====================================================================================================
     THE SET: a dark workshop pegboard. Three tape measures, one per game, on one hours scale.
     ===================================================================================================== */
  var CASEW = 172, CASEH = 120, X0 = 272, PX = 10.2;           /* blade zero at x 272; 60 h reaches x 902 */
  var CARD = { x: 100, y: 470, w: 820, h: 462 };
  var T = {}, U = {}, BG, NOISE;
  var HRS = { g6: 51.5, g5: 32, rd: 50.5 }, LBL = { g6: '51½', g5: '32', rd: '50½' };
  var NAME = { g6: 'GTA 6', g5: 'GTA 5', rd: 'RED DEAD 2' }, COL = { g6: Y6, g5: T5, rd: RD };

  function buildBG() {
    var c = mk(W, H), g = c.getContext('2d'), r = mulberry(51);
    var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#2a2f33'); gr.addColorStop(1, '#16191b'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    /* pegboard holes */
    for (var y = 30; y < H; y += 60) for (var x = 30; x < W; x += 60) { disc(g, x + 1, y + 2, 7, 'rgba(255,255,255,.05)'); disc(g, x, y, 7, 'rgba(0,0,0,.55)'); }
    for (var k = 0; k < 9000; k++) { g.fillStyle = r() < .5 ? 'rgba(255,255,255,.02)' : 'rgba(0,0,0,.08)'; g.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2); }
    /* a workbench edge under the tapes */
    g.fillStyle = '#3a2a1c'; g.fillRect(0, 1480, W, H - 1480); g.fillStyle = 'rgba(255,220,170,.12)'; g.fillRect(0, 1480, W, 6);
    var lamp = g.createRadialGradient(540, 300, 40, 540, 300, 1300); lamp.addColorStop(0, 'rgba(255,236,190,.12)'); lamp.addColorStop(1, 'rgba(255,236,190,0)'); g.fillStyle = lamp; g.fillRect(0, 0, W, H);
    var vg = g.createRadialGradient(510, 900, 300, 510, 900, 1250); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    return c;
  }

  /* ---------- the tape measure: case with a display, blade with hour ticks, metal hook ---------- */
  function blade(g, x0, y, hrs, h, col, name, o) {
    o = o || {}; var len = hrs * PX; if (len <= 1) return;
    g.save();
    g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x0, y - h / 2 + 8, len, h);
    var gr = g.createLinearGradient(0, y - h / 2, 0, y + h / 2); gr.addColorStop(0, col); gr.addColorStop(.5, col); gr.addColorStop(1, shade(col, -.18));
    g.fillStyle = gr; g.fillRect(x0, y - h / 2, len, h);
    g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(x0, y - h / 2, len, 3);
    g.fillStyle = INK;
    for (var i = 1; i <= Math.floor(hrs + 1e-6); i++) {
      var x = x0 + i * PX, l = i % 10 === 0 ? h * .5 : i % 5 === 0 ? h * .34 : h * .18, wd = i % 10 === 0 ? 4 : 2;
      g.fillRect(x - wd / 2, y - h / 2, wd, l);
    }
    if (o.half) g.fillRect(x0 + Math.floor(hrs) * PX + PX * .5 - 1, y - h / 2, 2, h * .26);
    /* the hook at the tip */
    var tx = x0 + len;
    g.fillStyle = '#5b6268'; g.fillRect(tx - 2, y - h / 2 - 6, 12, h + 18); g.fillStyle = STEEL; g.fillRect(tx, y - h / 2 - 4, 8, h + 14);
    if (name && len > 150) { var nr = NOREC; T2(g, name, x0 + 14, y + h * .24, Math.min(44, h * .46), { col: INK, align: 'left', wt: 900 }); NOREC = nr; }
    g.restore();
  }
  function shade(hex, k) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, gg = n >> 8 & 255, b = n & 255;
    function f(v) { return Math.round(clamp(k < 0 ? v * (1 + k) : v + (255 - v) * k, 0, 255)); }
    return 'rgb(' + f(r) + ',' + f(gg) + ',' + f(b) + ')';
  }
  /* case: x,y is the blade mouth (right edge, blade centre); s scales the case; lcd: string shown, or null for blank */
  function tapeCase(g, x, y, s, col, lcd, o) {
    o = o || {}; var w = CASEW * s, h = CASEH * s, x0 = x - w, y0 = y - h / 2;
    g.save();
    rr(g, x0 + 8 * s, y0 + 14 * s, w, h, 26 * s); g.fillStyle = 'rgba(0,0,0,.5)'; g.fill();
    rr(g, x0, y0, w, h, 26 * s); g.fillStyle = '#1b1d20'; g.fill();
    rr(g, x0, y0, w, h * .26, 26 * s); g.fillStyle = col; g.fill(); g.fillStyle = '#1b1d20'; g.fillRect(x0, y0 + h * .2, w, h * .08);
    g.lineWidth = 4 * s; g.strokeStyle = 'rgba(255,255,255,.12)'; rr(g, x0, y0, w, h, 26 * s); g.stroke();
    /* mouth */
    g.fillStyle = '#0a0b0c'; g.fillRect(x - 8 * s, y - 30 * s, 10 * s, 60 * s);
    /* lock button */
    rr(g, x0 + w * .62, y0 - 10 * s, w * .22, 16 * s, 5 * s); g.fillStyle = o.lock ? CORAL : '#3b3f44'; g.fill();
    /* display */
    var lx = x0 + 14 * s, ly = y0 + h * .34, lw = w - 34 * s, lh = h * .54;
    rr(g, lx - 4 * s, ly - 4 * s, lw + 8 * s, lh + 8 * s, 8 * s); g.fillStyle = '#0d0e10'; g.fill();
    rr(g, lx, ly, lw, lh, 6 * s); g.fillStyle = LCDC; g.fill();
    g.fillStyle = 'rgba(0,0,0,.06)'; for (var k = 0; k < 4; k++) g.fillRect(lx, ly + lh * (k + .5) / 4, lw, 1.5 * s);
    if (lcd != null) {
      var nr = NOREC; NOREC = nr || !!o.rolling;
      g.save(); g.beginPath(); g.rect(lx, ly, lw, lh); g.clip();
      if (lcd === '?') T2(g, '?', lx + lw / 2, ly + lh / 2, 56 * s, { col: LCDI, st: 'normal', wt: 900 });
      else { var px = Math.max(36, 46 * s); var ww = T2(g, lcd, lx + lw - 40 * s, ly + lh / 2, px, { col: LCDI, align: 'right', st: 'normal', wt: 800 }); T2(g, 'H', lx + lw - 6 * s, ly + lh / 2 + 4 * s, Math.max(36, 30 * s), { col: LCDI, align: 'right', st: 'condensed', wt: 800 }); }
      g.restore(); NOREC = nr;
    }
    g.restore();
  }
  /* a whole tape row: case at the left, blade out by hrs */
  function row(g, t, key, y, hrs, o) {
    o = o || {}; var landed = Math.abs(hrs - HRS[key]) < 1e-3, h = o.h || 84;
    blade(g, X0, y, hrs, h, COL[key], NAME[key], { half: landed && key !== 'g5' });
    var lcd = landed ? LBL[key] : hrs <= .05 ? '0' : '';
    tapeCase(g, X0 + 4, y, 1, COL[key], o.lcd === undefined ? lcd : o.lcd, { rolling: !landed, lock: landed });
  }

  /* the blade's value over time: runs out between a and b (ease out), lands on the number; snaps back at sb */
  function runOut(t, key, a, b, sb) {
    var v = HRS[key] * eio(seg(tq(t), a, b));
    if (sb != null && t > sb) v *= 1 - eio(seg(t, sb, sb + .35));
    return v;
  }

  /* ---------- the footage card: a tape-edged frame ---------- */
  function srcAt(u, t) { var l = t - u.t0; if (u.freeze != null) l = Math.min(l, u.freeze); return u.from + l * u.speed; }
  function absAt(u, t) { return CLIP.manifest().clips[u.clip].in + srcAt(u, t); }
  function mmss(s) { var m = Math.floor(s / 60), ss = Math.floor(s % 60); return m + ':' + String(ss).padStart(2, '0'); }
  function cardFrame(g, box, edge) {
    var X = box.x, Y = box.y, w = box.w, h = box.h;
    rr(g, X + 8, Y + 16, w, h, 12); g.fillStyle = 'rgba(0,0,0,.55)'; g.fill();
    rr(g, X - 8, Y - 8, w + 16, h + 16, 14); g.fillStyle = edge || CREAM; g.fill();
  }
  function card(g, box, t, u, o) {
    o = o || {};
    var X = box.x, Y = box.y, w = box.w, h = box.h;
    g.save(); cardFrame(g, box, o.edge);
    g.save(); rr(g, X, Y, w, h, 8); g.clip(); g.fillStyle = '#050505'; g.fillRect(X, Y, w, h);
    var tt = Math.min(t, u.t1 - 1e-3);
    g.filter = 'brightness(' + (o.br || 1.08) + ') contrast(1.04) saturate(1.06)'; CLIP.draw(g, tt, X, Y, w, h, u); g.filter = 'none';
    if (o.after) o.after(g, X, Y, w, h, tt);
    if (!o.noCredit) CLIP.credit(g, u, X + 22, Y + h - 22, '700 30px "Geist Mono", monospace');
    g.restore();
    if (o.tc) { var str = mmss(absAt(u, tt)); g.save(); g.translate(X + w - 110, Y + 44); rr(g, -90, -30, 180, 60, 10); g.fillStyle = INK; g.fill(); disc(g, -62, 0, 8, CORAL); M2(g, str, 14, 2, 34, { col: CREAM, align: 'center', ls: 1 }); g.restore(); }
    if (o.game) sticker(g, o.game, X + 110, Y + 50, 56, o.gk == null ? 1 : o.gk, { bg: o.gameBg || Y6, fg: INK, rot: -.04 });
    g.restore();
  }

  /* ---------- hook title: HOW LONG / IS GTA 6? ---------- */
  function hookTitle(g, t, k) {
    if (k <= 0) return;
    var nr = NOREC; NOREC = nr || k < .999; var dy = -420 * (1 - k);
    g.save(); g.translate(0, dy);
    T2(g, 'HOW LONG', CX, 250, 150, { col: CREAM, max: 820 });
    g.save(); var tw0 = tw('IS GTA 6?', 150), x = CX - tw0 / 2;
    T2(g, 'IS ', x, 400, 150, { col: CREAM, align: 'left' });
    var gx = x + tw('IS ', 150); rr(g, gx - 14, 400 - 80, tw('GTA 6?', 150) + 28, 160, 10); g.fillStyle = Y6; g.fill();
    T2(g, 'GTA 6?', gx, 400, 150, { col: INK, align: 'left' });
    g.restore();
    g.restore(); NOREC = nr;
  }

  /* ---------- the tape layer: frame-0 big case, then rows ---------- */
  function rowsY(t) {
    /* phase B: the GTA 6 tape alone, low and centred; phase C: three rows */
    var k = eio(seg(t, T.fiveCut - .35, T.fiveCut + .05));
    return { g6: lerp(1160, 1085, k), g5: 1205, rd: 1322, head: lerp(1068, 1010, k), src: lerp(1262, 1416, k), h6: lerp(110, 90, k) };
  }
  function scaleHead(g, t, y, a) {
    if (a <= 0) return; var nr = NOREC; NOREC = nr || a < .999;
    g.save(); g.globalAlpha *= a;
    for (var hh = 0; hh <= 60; hh += 10) { var x = X0 + hh * PX; g.fillStyle = 'rgba(244,236,216,.55)'; g.fillRect(x - 1, y + 22, 2, 14); M2(g, String(hh), x, y, 36, { col: CREAM, align: 'center', ls: 0 }); }
    M2(g, 'HOURS', X0 - 16, y, 36, { col: CREAM, align: 'right', ls: 1 });
    g.restore(); NOREC = nr;
  }
  function tapes(g, t) {
    var R = rowsY(t), sb = T.snapIn;
    R.g6 -= 16 * (bump(t, T.bnc[0], .3) + bump(t, T.bnc[1], .3) + bump(t, T.bnc[2], .3));
    /* the big GTA 6 case: frame 0 and the seam */
    var big = t < T.shrink1 ? 1 - eio(seg(t, T.shrink0, T.shrink1)) : t >= T.grow0 ? eio(seg(t, T.grow0, T.grow1)) : 0;
    var g6 = runOut(t, 'g6', T.run6a, T.run6b, sb);
    var hk = seg(t, T.shrink1 - .05, T.shrink1 + .3) * (1 - seg(t, sb + .1, sb + .3));
    scaleHead(g, t, R.head, hk);
    if (t >= T.fiveCut - .4 && t < DUR) {
      var a5 = eo(seg(t, T.fiveCut - .4, T.fiveCut)) * (1 - eio(seg(t, sb + .35, sb + .65)));
      if (a5 > 0) { g.save(); g.translate(-420 * (1 - a5), 0); row(g, t, 'g5', R.g5, runOut(t, 'g5', T.run5a, T.run5b, sb), { h: 80 }); g.restore(); }
      var ar = eo(seg(t, T.rdIn - .35, T.rdIn)) * (1 - eio(seg(t, sb + .35, sb + .65)));
      if (ar > 0) { g.save(); g.translate(-420 * (1 - ar), 0); row(g, t, 'rd', R.rd, runOut(t, 'rd', T.runRa, T.runRb, sb), { h: 80 }); g.restore(); }
    }
    /* the gap bracket on the GTA 6 blade: 32 -> 51½ */
    if (t >= T.gapIn && t < sb + .1) {
      var gk = eo(seg(t, T.gapIn, T.gapIn + .45)), x1 = X0 + 32 * PX, x2 = X0 + 51.5 * PX, yb = R.g6 + R.h6 / 2 + 18;
      g.save(); g.globalAlpha *= 1 - seg(t, sb - .1, sb + .1);
      g.fillStyle = 'rgba(255,91,69,.42)'; g.fillRect(x1, R.g6 - R.h6 / 2, (x2 - x1) * gk, R.h6);
      g.strokeStyle = CORAL; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(x1, yb - 14); g.lineTo(x1, yb); g.lineTo(x1 + (x2 - x1) * gk, yb); if (gk > .98) g.lineTo(x2, yb - 14); g.stroke();
      g.restore();
    }
    if (big > 0) {
      /* frame 0: the case big and centred, the blade tugged out a little, ? on the display */
      var tug = t < T.shrink0 ? 1.6 + 2.2 * Math.abs(Math.sin(TAU * (t + .25) / 1.3)) : t >= T.grow0 ? 1.6 + 2.2 * Math.abs(Math.sin(TAU * (t - DUR + .25) / 1.3)) * seg(t, T.grow0, T.grow1) : 1.6 * (1 - seg(t, T.shrink0, T.shrink1));
      var s = lerp(1, 2.9, big), cx = lerp(X0 + 4, 600, big), cy = lerp(R.g6, 1225, big), wob = .02 * Math.sin(TAU * t / 1.9) * big;
      g.save(); g.translate(cx, cy); g.rotate(wob); g.scale(s, s);
      blade(g, 0, 0, tug, lerp(R.h6, 50, big), Y6, null, {});
      tapeCase(g, 4, 0, 1, Y6, '?', {});
      g.restore();
    } else {
      row(g, t, 'g6', R.g6, g6, { h: R.h6 });
    }
    /* source line: in the same frame as every hour number */
    var sa = seg(t, T.run6b - .2, T.run6b + .1) * (1 - seg(t, sb + .2, sb + .4));
    if (sa > 0) { var nr = NOREC; NOREC = nr || sa < .999; g.save(); g.globalAlpha *= sa; rr(g, 120, R.src - 26, 780, 52, 8); g.fillStyle = 'rgba(18,20,22,.88)'; g.fill(); M2(g, "PLAYERS' AVERAGE · HOWLONGTOBEAT", CX, R.src, 36, { col: CREAM, align: 'center', ls: 1 }); g.restore(); NOREC = nr; }
    /* GTA 6's count, under its tape (phase B only) */
    var ea = seg(t, T.countW, T.countW + .2) * (1 - seg(t, T.fiveCut - .5, T.fiveCut - .3));
    if (t >= T.twentyW && t < T.simW) stamp(g, '+19½ HOURS', 745, R.g5, 52, t, T.twentyW, CORAL, CREAM, -.03);
    if (t >= T.simW && t < T.snapIn + .1) stamp(g, 'GTA 6 ≈ RED DEAD 2', 700, R.g5, 50, t, T.simW, CORAL, CREAM, -.03);
  }

  /* ---------- card beats ---------- */
  function hookCard(g, t, seam) {
    var u = seam ? U.seam : U.hook; if (!u) return;
    card(g, CARD, t, u, { noCredit: !seam && t < 1.0 || seam, game: !seam && t >= T.gameChip ? 'GTA 6' : null, gk: seg(t, T.gameChip, T.gameChip + .15) });
  }
  function walkCard(g, t) {
    var u = U.walk; if (t < u.t0 - .02 || t >= u.t1) return;
    card(g, CARD, t, u, { tc: true, game: 'GTA 6' });
  }
  /* the answer card: 51½ HOURS on cream paper */
  function answerCard(g, t) {
    if (t < T.ansIn || t >= T.earlyCut) return;
    var k = eo(seg(t, T.ansIn, T.ansIn + .25)), nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.translate(CX, CARD.y + CARD.h / 2); var s = lerp(.85, 1, k) * kn(t, T.ansIn + .25, .05) * kn(t, T.numW, .04) * (1 + .012 * Math.sin(TAU * (t - T.ansIn) / 1.6)); g.scale(s, s); g.translate(-CX, -(CARD.y + CARD.h / 2)); g.globalAlpha *= clamp(k * 3, 0, 1);
    cardFrame(g, CARD, Y6); rr(g, CARD.x, CARD.y, CARD.w, CARD.h, 8); g.fillStyle = CREAM; g.fill();
    /* ruler edge along the top of the card */
    var off = ((t - T.ansIn) * 41) % 10.25; g.fillStyle = INK; for (var i = 0; i <= 79; i++) g.fillRect(CARD.x + 10 + i * 10.25 + off, CARD.y, 2, i % 10 === 0 ? 34 : i % 5 === 0 ? 22 : 12);
    T2(g, 'GTA 6 · THE STORY', CX, CARD.y + 100, 56, { col: INK });
    T2(g, '51½ HOURS', CX, CARD.y + 250, 196, { col: INK, max: 760 });
    M2(g, "PLAYERS' AVERAGE · SO FAR", CX, CARD.y + 400, 36, { col: INK, align: 'center', ls: 1 });
    g.restore(); NOREC = nr;
  }
  /* early: 65 player tokens fill a board; HOWLONGTOBEAT; SO FAR */
  function earlyCard(g, t) {
    if (t < T.earlyCut || t >= T.fiveCut) return;
    var k = eo(seg(t, T.earlyCut, T.earlyCut + .25)), nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= clamp(k * 3, 0, 1); g.translate(0, 60 * (1 - k));
    cardFrame(g, CARD, CREAM); rr(g, CARD.x, CARD.y, CARD.w, CARD.h, 8); g.fillStyle = 'rgba(18,20,22,.93)'; g.fill();
    g.restore(); NOREC = nr;
    sticker(g, 'HOWLONGTOBEAT', CX, CARD.y + 58, 64, 1, { bg: CREAM, fg: INK, rot: -.02, knock: T.hltbW, t: t });
    /* 65 tokens, 13 x 5, popping in from "from 65" */
    var n = Math.floor(65 * seg(tq(t), T.tok0, T.tok1)), cw = 58, x0 = CX - 6 * cw, y0 = CARD.y + 150;
    for (var i = 0; i < 65; i++) {
      var c = i % 13, r = Math.floor(i / 13), x = x0 + c * cw, y = y0 + r * 52, ki = i < n ? 1 : 0;
      if (!ki) { disc(g, x, y, 8, 'rgba(244,236,216,.12)'); continue; }
      var pi = seg(t, T.tok0 + (T.tok1 - T.tok0) * (i / 65), T.tok0 + (T.tok1 - T.tok0) * (i / 65) + .12), sc = lerp(1.5, 1, eo(pi));
      g.save(); g.translate(x, y); g.scale(sc, sc);
      disc(g, 0, -10, 9, Y6); rr(g, -14, 2, 28, 18, 9); g.fillStyle = Y6; g.fill();
      g.restore();
    }
    stamp(g, '65 PLAYERS', 330, CARD.y + 418, 66, t, T.tok1, Y6, INK, -.03);
    stamp(g, 'SO FAR', 720, CARD.y + 418, 66, t, T.tok1 + .25, CORAL, CREAM, .04);
  }
  /* five: GTA V card (two official clips) */
  function fiveCard(g, t) {
    if (t < T.fiveCut || t >= T.longCut) return;
    var u = t < U.v5b.t0 ? U.v5a : U.v5b;
    if (true) card(g, CARD, t, u, { tc: true, game: 'GTA 5', gameBg: T5, edge: T5 });
    else {
      var k = eo(seg(t, U.v5b.t1, U.v5b.t1 + .2)), nr = NOREC; NOREC = nr || k < .999;
      g.save(); g.translate(CX, CARD.y + CARD.h / 2); var sc = lerp(.85, 1, k) * kn(t, U.v5b.t1 + .2, .05); g.scale(sc, sc); g.translate(-CX, -(CARD.y + CARD.h / 2)); g.globalAlpha *= clamp(k * 3, 0, 1);
      cardFrame(g, CARD, T5); rr(g, CARD.x, CARD.y, CARD.w, CARD.h, 8); g.fillStyle = CREAM; g.fill();
      g.fillStyle = INK; for (var i = 0; i <= 80; i++) g.fillRect(CARD.x + 10 + i * 10.25, CARD.y, 2, i % 10 === 0 ? 34 : i % 5 === 0 ? 22 : 12);
      T2(g, 'GTA 5 · JUST THE STORY', CX, CARD.y + 100, 56, { col: INK });
      T2(g, '32 HOURS', CX, CARD.y + 250, 196, { col: INK, max: 760 });
      M2(g, "PLAYERS' AVERAGE · 3,415 PLAYERS", CX, CARD.y + 400, 36, { col: INK, align: 'center', ls: 1 });
      g.restore(); NOREC = nr; return;
    }
    sticker(g, '3,415 PLAYERS', 720, CARD.y + CARD.h - 60, 52, seg(t, T.fiveCut + .15, T.fiveCut + .35), { bg: INK, fg: CREAM, rot: .03 });
  }
  /* longer: GTA 6 bar clip, +19½ HOURS stamp */
  function longCard(g, t) {
    if (t < T.longCut || t >= T.rdCut) return;
    var u = U.bar;
    if (t >= u.t0) card(g, CARD, t, u, { tc: true, game: 'GTA 6' });
    else {
      var k = eo(seg(t, T.longCut, T.longCut + .2)), nr = NOREC; NOREC = nr || k < .999;
      g.save(); g.globalAlpha *= clamp(k * 3, 0, 1); cardFrame(g, CARD, CORAL); rr(g, CARD.x, CARD.y, CARD.w, CARD.h, 8); g.fillStyle = CREAM; g.fill();
      T2(g, '51½ − 32', CX, CARD.y + 120, 96, { col: INK });
      T2(g, '= 19½ HOURS', CX, CARD.y + 270, 130, { col: CORAL, max: 760 });
      M2(g, 'GTA 6 MINUS GTA 5 · STORY', CX, CARD.y + 400, 36, { col: INK, align: 'center', ls: 1 });
      g.restore(); NOREC = nr;
    }
  }
  /* rdr: a magnifier on the blade ends, 46-56 hours */
  function rdCard(g, t) {
    if (t < T.rdCut || t >= T.endCut) return;
    var k = eo(seg(t, T.rdCut, T.rdCut + .25)), nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= clamp(k * 3, 0, 1); g.translate(0, 50 * (1 - k));
    cardFrame(g, CARD, RD); rr(g, CARD.x, CARD.y, CARD.w, CARD.h, 8); g.fillStyle = '#1a1c1f'; g.fill();
    M2(g, 'ZOOM · 46 TO 53 HOURS', CARD.x + 30, CARD.y + 52, 36, { col: CREAM, ls: 1 });
    var zx0 = 150, zp = 100; /* 46 h at x 150, 100 px per hour */
    function zb(y, hrs, col, name, val, kk) {
      var len = (hrs - 46) * zp * eio(kk); if (len <= 0) return;
      g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(CARD.x, y - 45 + 8, zx0 - CARD.x + len, 90);
      g.fillStyle = col; g.fillRect(CARD.x, y - 45, zx0 - CARD.x + len, 90);
      g.fillStyle = INK; for (var hh = 46; hh <= hrs + 1e-6; hh += .5) { var x = zx0 + (hh - 46) * zp; if (x > zx0 + len) break; g.fillRect(x - 2, y - 45, 4, hh % 1 === 0 ? 34 : 20); if (hh % 1 === 0 && hh > 46 && x < zx0 + len - 30) M2(g, String(hh), x + 6, y + 22, 30, { col: INK, ls: 0 }); }
      var tx = zx0 + len; g.fillStyle = STEEL; g.fillRect(tx, y - 52, 12, 104);
      if (kk >= 1) { var nn = NOREC; T2(g, val, tx + 34, y, 64, { col: CREAM, align: 'left' }); NOREC = nn; }
      var n3 = NOREC; NOREC = n3 || kk < .999; g.save(); g.globalAlpha *= clamp(kk * 3, 0, 1); T2(g, name, CARD.x + 16, y - 80, 48, { col: col, align: 'left' }); g.restore(); NOREC = n3;
    }
    zb(CARD.y + 185, 51.5, Y6, 'GTA 6', '51½ H', seg(t, T.rdCut + .1, T.rdCut + .5));
    zb(CARD.y + 345, 50.5, RD, 'RED DEAD 2', '50½ H', seg(t, T.redW - .3, T.redW + .1));
    var bk = seg(t, T.storyW, T.storyW + .3);
    if (bk > 0) {
      var xa = zx0 + 4.5 * zp, xb = zx0 + 5.5 * zp, yb = CARD.y + 420;
      g.strokeStyle = CREAM; g.lineWidth = 6; g.beginPath(); g.moveTo(xa, yb - 14); g.lineTo(xa, yb); g.lineTo(xa + (xb - xa) * eo(bk), yb); if (bk >= 1) g.lineTo(xb, yb - 14); g.stroke();
      if (bk >= 1) { var n2 = NOREC; T2(g, 'UNDER 1 HOUR APART', xa - 26, yb - 4, 44, { col: CORAL, align: 'right' }); NOREC = n2; }
    }
    g.restore(); NOREC = nr;
    sticker(g, '2,501 PLAYERS', 520, CARD.y + 262, 40, seg(t, T.redW - .5, T.redW - .3) * (1 - seg(t, T.endCut - .2, T.endCut)), { bg: RD, fg: CREAM, rot: .03 });
  }
  /* end: two identical buttons */
  function endCard(g, t) {
    if (t < T.endCut || t >= T.seamIn) return;
    var k = eo(seg(t, T.endCut, T.endCut + .25)), nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= clamp(k * 3, 0, 1) * (1 - seg(t, T.snapIn + .5, T.snapIn + .8));
    function btn(s, y, pk, ph) {
      g.save(); g.translate(CX, y); var sc = lerp(.6, 1, k) * (1 + .03 * Math.sin(TAU * (t - T.endCut) / 1.1 + ph)) * (1 - .07 * pk); g.scale(sc, sc);
      rr(g, -330, -82 + 12, 660, 164, 30); g.fillStyle = 'rgba(0,0,0,.55)'; g.fill();
      rr(g, -330, -82 + pk * 8, 660, 164, 30); g.fillStyle = Y6; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
      T2(g, s, 0, pk * 8, 110, { col: INK, max: 600 }); g.restore();
    }
    var pickP = bump(t, T.pickW, .3);
    btn('STORY FIRST', 600, Math.max(bump(t, T.storyE, .3), pickP), 0);
    T2(g, 'OR', CX, 715, 72, { col: CREAM, a: k });
    btn('100%', 830, Math.max(bump(t, T.hundredE, .3), pickP), Math.PI);
    g.restore(); NOREC = nr;
  }

  function props(g, t) {
    if (t < U.hook.t1) hookCard(g, t, false);
    answerCard(g, t); earlyCard(g, t); fiveCard(g, t); longCard(g, t); rdCard(g, t); endCard(g, t);
    if (t >= T.seamIn - .02) hookCard(g, t, true);
    tapes(g, t);
    if (POSTERMODE) { hookTitle(g, t, 1); return; }
    if (t < T.seamIn) hookTitle(g, t, 1 - eio(seg(t, T.titleOut, T.titleOut + .2)));
    else hookTitle(g, t, eio(seg(t, T.seamIn - .05, T.seamIn + .2)));
  }

  /* CAPTIONS: cloth tape at the top, phrase by phrase (the hook has its own title) */
  var BREAK = {}, SPLIT = {}, SHOW = { '51.5': '51½' };
  var CAPS = (function () {
    var outc = [];
    VO.lines.forEach(function (l) {
      if (l.id === 'hook') return;
      var cur = [], ws = l.words;
      ws.forEach(function (w, i) { cur.push(w); if ((/[.?!]["”]?$/.test(w.w) || (SPLIT[l.id] || []).indexOf(w.w.toLowerCase()) >= 0) && i < ws.length - 1) { cur.id = l.id; outc.push(cur); cur = []; } });
      if (cur.length) { cur.id = l.id; outc.push(cur); }
    });
    return outc.map(function (ws) { return { id: ws.id, t0: ws[0].t0, t1: ws[ws.length - 1].t1, s: ws[0].t0 - .04, words: ws }; });
  })();
  var STRESS = [], CAPY = 360;
  function stressed(w) { for (var i = 0; i < STRESS.length; i++) if (Math.abs(STRESS[i] - w.t0) < .02) return true; return false; }
  function captions(g, t) {
    t = tq(t);
    var c0 = null, ci = -1;
    CAPS.forEach(function (c, i) { if (t >= c.s) { c0 = c; ci = i; } });
    if (!c0) return;
    var nx = CAPS[ci + 1], ns = nx ? nx.s : DUR;
    var end = Math.min(c0.t1 + .55, ns - .04, T.seamIn - .3);
    var s0 = Math.max(c0.s, T.titleOut + .2);
    if (t < s0 || t >= end) return;
    var k = cd(t, s0, 16), ko = 1 - seg(t, end - .06, end);
    g.save(); g.globalAlpha *= ko; cond(g, 'condensed'); var cpx = 72; font(g, cpx, 900); ls(g, 1); g.textBaseline = 'alphabetic';
    var words = c0.words, up = words.map(function (w) { var s = SHOW[w.w.replace(/[^\w.]/g, '').replace(/\.$/, '')]; return (s ? w.w.replace(/51\.5/, s) : w.w).toUpperCase(); }), ws, gap, lines, lw, maxw = 820, br = BREAK[c0.id] || [];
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
    var lh = cpx * 1.3, y0 = CAPY - (lines.length - 1) * lh + cpx * .36;
    lines.forEach(function (ln, li) {
      var tw0 = lw[li] - gap, x = CX - tw0 / 2, y = y0 + li * lh + (1 - k) * 26, r = mulberry(Math.round(c0.t0 * 100) + li * 7);
      var x0 = x - 22, x1 = x + tw0 + 22, yt = y - cpx * .86, yb = y + cpx * .24, rot = (r() - .5) * .025;
      g.save(); g.translate(CX, y); g.rotate(rot); g.translate(-CX, -y);
      g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 10; g.shadowOffsetX = 3; g.shadowOffsetY = 6; g.fillStyle = INK; rr(g, x0, yt, x1 - x0, yb - yt, 6); g.fill(); g.restore();
      g.fillStyle = Y6; g.fillRect(x0, yb - 5, x1 - x0, 5);
      ln.forEach(function (i) {
        var w = words[i], nw = words[i + 1], cur = stressed(w) && t >= w.t0 - .03 && t < Math.min(w.t1 + .05, nw ? nw.t0 - .03 : 1e9) + .25;
        if (cur) { g.save(); g.fillStyle = Y6; g.fillRect(x - 6, y - cpx * .78, ws[i] + 12, cpx * .98); g.restore(); }
        g.fillStyle = cur ? INK : CREAM; g.fillText(up[i], x, y); x += ws[i] + gap;
      });
      g.restore();
    });
    g.restore(); unst(g); ls(g, 0);
  }

  /* =====================================================================================================
     FRAME
     ===================================================================================================== */
  var POSTERMODE = false, STAGEC = '#16191b';
  function stage(g) { g.fillStyle = STAGEC; g.fillRect(0, 0, W, H); }
  function plateLayer(g, t) {
    var u = CLIP.activePlate(t);
    if (!u) return;
    var k = seg(t, u.t0, u.t0 + .2) * (1 - seg(t, u.t1 - .2, u.t1));
    g.save(); g.globalAlpha = k; CLIP.plate(g, t, 0, 0, W, 1480, { dim: .62, blur: 5 }); g.restore();
  }
  function push(t) { if (t < 1.6) return 1 + .03 * (1 - eio(seg(t, 0, 1.6))); if (t >= T.seamIn) return 1 + .03 * eio(seg(t, T.seamIn, DUR)); return 1 + .01 * Math.sin(TAU * t / 3.3); }
  var PUNCH = [];
  function punch(t) { for (var i = 0; i < PUNCH.length; i++) if (t >= PUNCH[i] && t < PUNCH[i] + .3) return 1 + .045 * (1 - eo(seg(t, PUNCH[i], PUNCH[i] + .3))); return 1; }
  function frame(g, t) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    stage(g);
    if (LIVE2.bg) { g.drawImage(BG, 0, 0); plateLayer(g, t); }
    var dw = seg(t, 0, .6) * (1 - seg(t, DUR - .6, DUR - .05));
    var ddx = 2.5 * osc(t, 13, .3) * dw, ddy = 2.5 * osc(t, 11, 2.1) * dw, ps = push(t) * punch(t);
    g.save(); g.translate(510 + ddx, 900 + ddy); g.scale(ps, ps); g.translate(-510, -900);
    props(g, t); g.restore();
    if (!POSTERMODE && LIVE.text) captions(g, t);
    if (LIVE.grain && NOISE && LIVE2.bg) { g.globalAlpha = .05; g.globalCompositeOperation = 'overlay'; var o = Math.floor(t * 24) * 37 % 256; g.fillStyle = g.createPattern(NOISE, 'repeat'); g.translate(-o, -o); g.fillRect(o, o, W, H); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  }
  function TEXTS(t) {
    var o = [];
    function Tx(id, text, a, b) { if (t >= a && t < b) o.push({ id: id, text: text, x0: 0, y0: 0, x1: 0, y1: 0 }); }
    Tx('title', 'HOW LONG IS GTA 6?', 0, T.titleOut + .2); Tx('title', 'HOW LONG IS GTA 6?', T.seamIn + .1, DUR + 1);
    Tx('src', "PLAYERS' AVERAGE · HOWLONGTOBEAT", T.run6b + .1, T.snapIn + .2);
    Tx('ans', 'GTA 6 · THE STORY 51½ HOURS', T.ansIn + .2, T.earlyCut);
    Tx('hltb', 'HOWLONGTOBEAT', T.hltbW + .1, T.fiveCut);
    Tx('p65', '65 PLAYERS', T.tok1 + .2, T.fiveCut); Tx('far', 'SO FAR', T.tok1 + .45, T.fiveCut);
    Tx('p5', '3,415 PLAYERS', T.fiveCut + .35, T.longCut);
    Tx('gap', '+19½ HOURS', T.twentyW + .2, T.simW); Tx('sim', 'GTA 6 ≈ RED DEAD 2', T.simW + .2, T.snapIn);
    Tx('sum', '51½ − 32 = 19½ HOURS', T.longCut + .2, T.sumEnd);
    Tx('apart', 'UNDER 1 HOUR APART', T.storyW + .3, T.endCut);
    Tx('prd', '2,501 PLAYERS', T.redW - .3, T.endCut - .2);
    Tx('pick', 'STORY FIRST OR 100%', T.endCut + .25, T.seamIn);
    return o;
  }

  /* ---------- times, clips and sound events, all from the voice ---------- */
  function initTimes() {
    T.guessW = at('hook', 'guess');
    T.mainIn = start('main'); T.titleOut = T.mainIn - .15;
    T.shrink0 = .3; T.shrink1 = .6;                                   /* the big case drops into its row */
    T.run6a = .6; T.run6b = 1.9;                                      /* the GTA 6 blade runs out over "GTA 6? Guess." and lands by 1.9 s (jury r1 fix 1) */
    T.gameChip = 99;
    T.numW = at('main', '51'); T.ansIn = 1.78;
    T.bnc = [at('main', 'players') - .1, T.numW + .05, lastw('main') + .1];
    T.earlyCut = Math.max(T.ansIn + 3.25, lastw('main') - .4); T.hltbW = at('early', 'howlongtobeat'); T.tok0 = T.earlyCut - .3; T.tok1 = at('early', 'from'); T.farW = at('early', 'far');
    T.countW = T.tok1 + .05;
    T.fiveCut = start('five') - .1; T.g5W = at('five', '5'); T.run5a = at('five', 'players') - .1; T.run5b = at('five', '32') + .02;
    T.longCut = start('longer') - .15; T.sumEnd = T.longCut + 2.75; T.twentyW = at('longer', '20'); T.gapIn = T.twentyW - .2;
    T.rdCut = start('rdr') - .15; T.rdIn = lastw('longer') + .25; T.runRa = T.rdIn; T.runRb = start('rdr') + .05;
    T.redW = at('rdr', 'red'); T.storyW = at('rdr', 'about'); T.simW = lastw('rdr') + .12;
    T.endCut = start('end') - .15; T.storyE = at('end', 'story'); T.hundredE = at('end', '100'); T.pickW = at('end', 'pick');
    T.snapIn = lastw('end') + .05; T.seamIn = DUR - .4; T.grow0 = T.snapIn + .4; T.grow1 = DUR - .15;
    CLIP.reset();
    U.hook = CLIP.use('sky', 0, T.ansIn, { from: 0, speed: 1.75 / T.ansIn, zoom: [1.12, 1.0], focus: [.5, .5], note: 'hook: An Extended Look 9:31-9:33, a rooftop over Vice City, slowed; HOW LONG IS GTA 6? over it, the tape case with ? beside it runs out to 51½ by 1.9 s' });
    U.walk = CLIP.use('walk', T.ansIn, T.earlyCut, { plate: true, from: .2, speed: 1, zoom: [1.1, 1.0], focus: [.5, .5], note: 'background plate' });
    U.v5a = CLIP.use('v5ski', T.fiveCut, T.fiveCut + 2.1, { from: 0, speed: 1.3 / 2.1, zoom: [1.0, 1.08], focus: [.5, .5], note: 'GTA V Gameplay Video 0:32-0:34: a lake at sunset; GTA 5 chip, source clock, the GTA 5 tape runs out under it' });
    U.v5b = CLIP.use('v5sun', T.fiveCut + 2.1, T.longCut, { from: 0, speed: 1.3 / (T.longCut - T.fiveCut - 2.1), zoom: [1.0, 1.06], focus: [.55, .5], note: 'GTA V Gameplay Video 2:47-2:49: a man raises his arms at sunset; GTA 5 chip, 3,415 PLAYERS, the GTA 5 tape lands on 32' });
    U.bar = CLIP.use('bar', T.sumEnd, T.rdCut, { from: 0, speed: 1, zoom: [1.0, 1.06], focus: [.5, .5], note: 'An Extended Look 10:09-10:12: a rooftop bar; GTA 6 chip, source clock, +19½ HOURS bracket on the tapes' });
    U.seam = CLIP.use('sky', T.seamIn, DUR + .02, { from: 0, freeze: 0, zoom: [1.12, 1.12], focus: [.5, .5], note: 'loop seam: the frame-0 layout returns (first frame of the hook clip)' });
    function plate(name, t0, t1, o) { o = o || {}; return CLIP.use(name, t0, t1, { plate: true, from: o.from || 0, speed: o.speed || 1, zoom: o.zoom || [1.1, 1.0], focus: o.focus || [.5, .5], note: 'background plate' }); }
    var pm = (T.earlyCut + T.fiveCut) / 2; plate('pwide', T.earlyCut, pm); plate('pwide2', pm, T.fiveCut);
    plate('ptable', T.endCut, Math.min(T.seamIn, T.endCut + 4.3));
    /* sound */
    G('tug0', .05, 'click', .05, .7);
    G('zip6', T.run6a + .05, 'zip', .3, 1); G('lock6', T.run6b, 'click', .25, 1.1);
    G('ans', T.ansIn, 'thud', .3, .9);
    G('cutE', T.earlyCut, 'thud', .3, .7); G('hltb', T.hltbW, 'pop', .4, .8);
    G('tok', T.tok1, 'pop', .3, .8); G('far', T.tok1 + .25, 'stamp', .5, 1);
    G('cut5', T.fiveCut - .45, 'thud', .3, .8); G('zip5', T.run5a, 'zip', .4, .9); G('lock5', T.run5b, 'click', .5, 1);
    G('cutL', T.longCut, 'thud', .3, .8); G('cutB', T.sumEnd, 'thud', .3, .7); G('gap', T.twentyW, 'stamp', .6, 1);
    G('zipR', T.runRa, 'zip', .3, .9); G('lockR', T.runRb, 'click', .3, 1);
    G('apart', T.storyW + .3, 'pop', .4, .8); G('sim', T.simW, 'stamp', .3, 1);
    G('cutEnd', T.endCut, 'thud', .3, .8); G('pick', T.pickW, 'click', .4, 1);
    G('snap', T.snapIn, 'snap', .3, 1.2); G('seam', T.seamIn, 'click', .3, .8);
    PUNCH = [T.mainIn - .05, T.ansIn, T.earlyCut, T.fiveCut, T.longCut, T.sumEnd, T.rdCut, T.endCut];
    STRESS = [at('main', '51'), at('early', '65'), at('five', '32'), at('longer', '20'), at('rdr', 'red'), at('rdr', 'dead')];
    EV.sort(function (a, b) { return a.t - b.t; });
  }

  function render(t, samples, shutter, fps) {
    t = clamp(t, 0, DUR); samples = samples || 1;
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
    /* a steel blade running out: a ratchet of ticks over a metallic hiss */
    function zip(t, g) { nband(t, t + .28, 2600, 5200, .05 * g, .03 * g, 3); for (var k = 0; k < 9; k++) tick(t + k * .03, .5 * g, 3800); }
    function snap(t, g) { nband(t, t + .3, 5200, 2200, .07 * g, .03 * g, 3); for (var k = 0; k < 10; k++) tick(t + k * .025, .5 * g, 3600); click(t + .3, 1.3 * g); }
    function click(t, g) { tick(t, 1.0 * g, 2600); var o = osc2('sine', 900, t, t + .06, [[t, 0], [t + .002, .14 * g], [t + .05, 0]]); o.frequency.exponentialRampToValueAtTime(500, t + .05); }
    function pop(t, g) { var o = osc2('sine', 520, t, t + .09, [[t, 0], [t + .003, .25 * g], [t + .08, 0]]); o.frequency.exponentialRampToValueAtTime(260, t + .08); }
    function stampS(t, g) { thud(t, 1.2 * g); nband(t, t + .05, 3000, 1500, .1 * g, .01 * g, 1); }
    var LEVEL = { zip: 2.5, snap: 2.5, click: 2.5, thud: 3, tick: 2, pop: 2.5, stamp: 3 };
    var TRIM = window.SFX_TRIM || {};
    var TYPE_DB = { zip: -10, snap: -8, click: -10, thud: -12, tick: -12, pop: -12, stamp: -9 };
    EV.forEach(function (e) {
      var g = (e.g == null ? 1 : e.g) * (LEVEL[e.type] || 1) * Math.pow(10, ((TRIM[e.id] || 0) + (TYPE_DB[e.type] || 0)) / 20);
      ({ zip: zip, snap: snap, click: click, thud: thud, tick: tick, pop: pop, stamp: stampS })[e.type](e.t, g);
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
    return Promise.all([CLIP.load('clips.json')].concat(fonts.map(function (f) { return document.fonts.load(f, 'Aa0?½−·\''); }))).then(function () { return document.fonts.ready; }).then(function () {
      BG = buildBG(); EV.length = 0; initTimes();
      window.FILM.POSTER = 5.6 + 1 / 120; /* the answer card and the landed GTA 6 tape, with the hook title on top */
      window.FILM.SHOTS = [
        { id: 'hook', name: 'How long is GTA 6?', t0: 0, t1: start('main') },
        { id: 'main', name: '51½ hours', t0: start('main'), t1: start('early') },
        { id: 'early', name: '65 players so far', t0: start('early'), t1: start('five') },
        { id: 'five', name: 'GTA 5: 32 hours', t0: start('five'), t1: start('longer') },
        { id: 'longer', name: 'About 20 hours longer', t0: start('longer'), t1: start('rdr') },
        { id: 'rdr', name: 'Red Dead 2', t0: start('rdr'), t1: start('end') },
        { id: 'end', name: 'Story first or 100%?', t0: start('end'), t1: DUR }];
      window.READY = true;
    });
  }
  window.FILM = { bare: function () { ctx.setTransform(1, 0, 0, 1, 0, 0); stage(ctx); }, W: W, H: H, DUR: DUR, POSTER: 0, SLUG: 'gta-howlong6', SHOTS: [], init: init, render: render, frame: frame, LIVE: LIVE, LIVE2: LIVE2, T: T, GT: GT };
  window.BOUNDS_RUN = function (step) {
    BOUNDS = []; var o = {};
    for (var t = 0; t <= DUR + 1e-6; t += step || 1 / 15) { CURT = t; POSTERMODE = false; frame(ctx, t); }
    BOUNDS.forEach(function (b) { var r = o[b.text] || (o[b.text] = { text: b.text, from: b.t, to: b.t, x0: b.x0, x1: b.x1, y1: b.y1, n: 0 }); r.to = b.t; r.n++; r.x0 = Math.min(r.x0, b.x0); r.x1 = Math.max(r.x1, b.x1); r.y1 = Math.max(r.y1, b.y1); });
    BOUNDS = null; return Object.keys(o).map(function (k) { return o[k]; });
  };
  window.DUR = DUR; window.EV = EV; window.TEXTS = TEXTS; window.SCORE = SCORE; window.READY = false;
  window.render = function (t, s, sh, fps) { render(t, s, sh, fps); };
})();
