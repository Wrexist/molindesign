/* "In GTA 6, you can knock": Delta, VIDEO-PLAN format 7 (Extended Look deep dive), slug gta-knock. Sources in BRIEF.md.
   In Rockstar's GTA VI: An Extended Look (Aug 27 2026, 2:12-2:33) Jason walks up to a red door with Lucia; a KNOCK prompt
   (triangle) shows; he knocks; the door is 907; a slot slides open and a man stares out for about ten seconds; the slot
   shuts and the door starts to open. What is behind the door is never shown or described (footage stops at 152.9 s).
   Muted official clips, each use under 5 s, on our own cards. Pure function of t.
   Contract: window.FILM, DUR, render(t), READY, EV, TEXTS(t), SCORE(ctx). Engine from gta-petdog; set, look and native move new. */
(function () {
  'use strict';
  var W = 1080, H = 1920, VO = window.VO, DUR = VO.dur, CX = 510;
  var INK = '#0f1211', CREAM = '#f3ead6', OX = '#6e1a1f', DOOR = '#8e2328', BRASS = '#e0a93f', BRASS2 = '#ffd36b', CORAL = '#ff5b45', MOSS = '#1b2420';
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
  var BODY = { knock: .12, slide: .3, clack: .1, whip: .3, tick: .05, thud: .2, creak: .5 };
  function nearGap(t, type, m) {
    var bd = BODY[type] || .12, best = null;
    free(m || .12).forEach(function (f) { var lo = f[0], hi = f[1] - bd; if (hi < lo) return; var c = clamp(t, lo, hi); if (best === null || Math.abs(c - t) < Math.abs(best - t)) best = c; });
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
  /* a brass-edged plaque chip: our label style for this film */
  function chip(g, s, x, y, px, bg, fg, o) {
    o = o || {}; var w = tw(s, px) + px * .9, h = px * 1.32;
    g.save(); if (o.rot) { g.translate(x, y); g.rotate(o.rot); g.translate(-x, -y); }
    rr(g, x - w / 2 + 4, y - h / 2 + 8, w, h, h * .22); g.fillStyle = 'rgba(0,0,0,.45)'; g.fill();
    rr(g, x - w / 2, y - h / 2, w, h, h * .22); g.fillStyle = bg; g.fill();
    if (o.edge !== false) { g.lineWidth = Math.max(3, px * .07); g.strokeStyle = o.edge || 'rgba(0,0,0,.35)'; g.stroke(); }
    T2(g, s, x, y, px, { col: fg }); g.restore(); return w;
  }
  function disc(g, x, y, r, c) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = c; g.fill(); }

  /* =====================================================================================================
     THE SET: one hallway, one red door, one slot. Moss-dark hallway, oxblood door panels, brass hardware, cream type,
     coral for the hero stamps. One hero per beat: the footage card, the real HUD crop, the slot zoom or our drawn door.
     Native move: THE SLOT. On every cut two oxblood door panels slide shut over the frame until only a brass slot is
     left, the slot cover slaps shut (our knock), then the panels part on the next beat.
     ===================================================================================================== */
  var CARD = { x: 60, y: 520, w: 960, h: 540 }, HOOKC = { x: 40, y: 480, w: 1000, h: 800 }, STAREB = { x: 0, y: 540, w: 1080, h: 700 }, WIDE = { x: 90, y: 540, w: 840, h: 473 }, FULL = { x: 0, y: 520, w: 1080, h: 608 };
  var T = {}, U = {}, BG, NOISE, WIPES = [];
  /* where the door slot is in the source frame (absolute source second, x, y as 0..1), read off full-res frames */
  var SLOTP = [[139.5, .62, .39], [140.3, .62, .37], [141.4, .60, .38], [143.4, .54, .38], [145.4, .52, .38], [147.4, .53, .39], [149.4, .55, .40], [150.6, .52, .37], [152.0, .54, .40], [152.8, .54, .38]];
  var JASON_W = [[132.3, .40, .45], [133.3, .43, .48], [134.5, .45, .48]];
  var LUCIA_W = [[132.3, .46, .92], [132.8, .38, .92], [133.4, .25, .9], [134.5, .14, .88]];
  var LUCIA_K = [[134.8, .10, .62], [135.6, .12, .62], [136.4, .14, .63], [137.0, .15, .64]];
  var DOOR_K = [[134.8, .58, .45], [136.0, .58, .45], [137.0, .56, .45]];
  var PLAQ = [[137.1, .70, .47], [137.5, .76, .48], [137.8, .82, .50], [137.9, .87, .51], [138.0, .91, .56]];
  var PROMPT_CROP = [990 / 1920, 455 / 1080, 190 / 1920, 60 / 1080]; /* the real KNOCK prompt at 2:13.2 (x 990-1180, y 455-515) */

  function buildBG() {
    var c = mk(W, H), g = c.getContext('2d'), r = mulberry(907);
    var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#1c2421'); gr.addColorStop(.62, '#141a17'); gr.addColorStop(.63, '#3a1114'); gr.addColorStop(1, '#1d080a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    /* the hallway's two-tone wall: plaster above, oxblood wainscot below, a scuffed rail between */
    g.fillStyle = 'rgba(224,169,63,.18)'; g.fillRect(0, 1205, W, 8);
    for (var k = 0; k < 9000; k++) { g.fillStyle = r() < .5 ? 'rgba(255,255,255,.022)' : 'rgba(0,0,0,.09)'; g.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2); }
    for (var s = 0; s < 14; s++) { g.fillStyle = 'rgba(0,0,0,' + (.05 + r() * .07) + ')'; g.beginPath(); g.ellipse(r() * W, 200 + r() * 950, 40 + r() * 120, 12 + r() * 40, r() * 3, 0, TAU); g.fill(); }
    var lamp = g.createRadialGradient(540, -80, 10, 540, -80, 1100); lamp.addColorStop(0, 'rgba(255,230,170,.16)'); lamp.addColorStop(1, 'rgba(255,230,170,0)'); g.fillStyle = lamp; g.fillRect(0, 0, W, H);
    var vg = g.createRadialGradient(510, 900, 300, 510, 900, 1250); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    return c;
  }
  function srcAt(u, t) { var l = t - u.t0; if (u.freeze != null) l = Math.min(l, u.freeze); return u.from + l * u.speed; }
  function absAt(u, t) { return CLIP.manifest().clips[u.clip].in + srcAt(u, t); }
  function trackAbs(u, t, pts) {
    var s = absAt(u, t), i = 0; while (i < pts.length - 2 && s > pts[i + 1][0]) i++;
    var a = pts[i], b = pts[Math.min(i + 1, pts.length - 1)], k = b[0] === a[0] ? 0 : clamp((s - a[0]) / (b[0] - a[0]), 0, 1);
    return [lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
  }
  function mmss(s) { var m = Math.floor(s / 60), ss = Math.floor(s % 60); return m + ':' + String(ss).padStart(2, '0'); }

  /* ---------- the footage card: a brass frame like a door plate ---------- */
  function card(g, box, t, u, o) {
    o = o || {};
    var X = box.x, Y = box.y, w = box.w, h = box.h, col = o.col || BRASS;
    g.save();
    rr(g, X + 10, Y + 18, w, h, 14); g.fillStyle = 'rgba(0,0,0,.55)'; g.fill();
    rr(g, X - 10, Y - 10, w + 20, h + 20, 18); g.fillStyle = col; g.fill();
    g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,.35)'; g.stroke();
    [[X - 2, Y - 2], [X + w + 2, Y - 2], [X - 2, Y + h + 2], [X + w + 2, Y + h + 2]].forEach(function (p) { disc(g, p[0], p[1], 5, 'rgba(0,0,0,.45)'); });
    g.save(); rr(g, X, Y, w, h, 10); g.clip(); g.fillStyle = '#050505'; g.fillRect(X, Y, w, h);
    var tt = Math.min(t, u.t1 - 1e-3);
    g.filter = 'brightness(' + (o.br || 1.7) + ') contrast(1.06) saturate(1.05)'; CLIP.draw(g, tt, X, Y, w, h, u); g.filter = 'none';
    if (o.after) o.after(g, X, Y, w, h, tt);
    if (!o.noCredit) CLIP.credit(g, u, Math.max(X + 22, 124), Y + h - 22, '700 30px "Geist Mono", monospace');
    g.restore();
    if (o.tc) { var str = mmss(absAt(u, tt)); g.save(); g.translate(Math.min(X + w - 120, 820), Y + 44); rr(g, -96, -32, 192, 64, 12); g.fillStyle = INK; g.fill(); disc(g, -66, 0, 9, CORAL); M2(g, str, 14, 2, 36, { col: CREAM, align: 'center', ls: 1 }); g.restore(); }
    g.restore();
  }
  function ring(g, x, y, rx, ry, k, col) {
    if (k <= 0) return; g.save(); g.strokeStyle = col || BRASS2; g.lineWidth = 9; g.lineCap = 'round';
    var s = 1 + .25 * (1 - eo(k)); g.beginPath(); g.ellipse(x, y, rx * s, ry * s, 0, -Math.PI / 2, -Math.PI / 2 + TAU * eo(k)); g.stroke(); g.restore();
  }
  function sticker(g, s, x, y, px, k, lx, ly, o) {
    if (k <= 0) return; o = o || {}; var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= clamp(k * 3, 0, 1);
    if (lx != null) { g.strokeStyle = CREAM; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y); g.lineTo(lerp(x, lx, eo(k)), lerp(y, ly, eo(k))); g.stroke(); disc(g, lx, ly, 10 * eo(k), CREAM); }
    g.translate(x, y); var s2 = lerp(1.3, 1, eo(k)) * (o.knock ? kn(o.t, o.knock, .1) : 1); g.scale(s2, s2); chip(g, s, 0, 0, px, o.bg || CREAM, o.fg || INK, { rot: o.rot == null ? -.03 : o.rot }); g.restore(); NOREC = nr;
  }
  function stamp(g, s, x, y, px, t, a, bg, fg, rot) {
    var k = seg(t, a, a + .2); if (k <= 0) return; var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.translate(x, y); var sc = lerp(1.6, 1, eo(k)) * kn(t, a + .2, .12); g.scale(sc, sc); g.globalAlpha *= clamp(k * 3, 0, 1); chip(g, s, 0, 0, px, bg, fg, { rot: rot == null ? -.03 : rot }); g.restore(); NOREC = nr;
  }

  /* ---------- our redraw of the prompt: a dark pill, a white disc with a triangle, a word ---------- */
  function promptPill(g, x, y, s, o) {
    o = o || {}; var a = o.a == null ? 1 : o.a; if (a <= 0) return; var wk = o.word == null ? 1 : o.word, press = o.press || 0, lit = o.lit || 0;
    g.save(); g.globalAlpha *= a; g.translate(x, y + press * s * .06); var sc = (o.sc || 1) * (1 - press * .05); g.scale(sc, sc);
    var r = s / 2, ww = wk > 0 ? tw('KNOCK', s * .62) * eo(wk) + s * .45 : 0, w = s + ww + s * .3;
    rr(g, -w / 2 + 5, -s * .62 + 10, w, s * 1.24, s * .62); g.fillStyle = 'rgba(0,0,0,.5)'; g.fill();
    rr(g, -w / 2, -s * .62, w, s * 1.24, s * .62); g.fillStyle = lit ? 'rgba(20,14,12,.96)' : 'rgba(15,18,17,.92)'; g.fill();
    g.lineWidth = s * .05; g.strokeStyle = lit ? BRASS2 : 'rgba(243,234,214,.35)'; g.stroke();
    var cx = -w / 2 + s * .62 + s * .02;
    disc(g, cx, 0, r * .92, lit ? BRASS2 : CREAM);
    g.beginPath(); g.moveTo(cx, -r * .5); g.lineTo(cx + r * .52, r * .38); g.lineTo(cx - r * .52, r * .38); g.closePath(); g.lineWidth = s * .085; g.lineJoin = 'round'; g.strokeStyle = INK; g.stroke();
    if (wk > 0) { var nr = NOREC; NOREC = nr || wk < .999; g.save(); g.globalAlpha *= clamp(wk * 2, 0, 1); T2(g, 'KNOCK', cx + r + s * .2, 0, s * .62, { col: lit ? BRASS2 : CREAM, align: 'left' }); g.restore(); NOREC = nr; }
    g.restore();
  }

  /* ---------- the slot wipe (native move): door panels close to a brass slot, the cover slaps shut, panels part ---------- */
  function doorPanel(g, x, y, w, h) {
    g.fillStyle = DOOR; g.fillRect(x, y, w, h);
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 10;
    g.strokeRect(x + 120, y + 90, w / 2 - 180, h - 180); g.strokeRect(x + w / 2 + 60, y + 90, w / 2 - 180, h - 180);
    g.strokeStyle = 'rgba(255,255,255,.06)'; g.lineWidth = 4;
    g.strokeRect(x + 128, y + 98, w / 2 - 196, h - 196); g.strokeRect(x + w / 2 + 68, y + 98, w / 2 - 196, h - 196);
  }
  function slotWipe(g, t) {
    for (var i = 0; i < WIPES.length; i++) {
      var c = WIPES[i].t;
      if (t >= c - .22 && t < c + .3) {
        var k = t < c ? eio(seg(t, c - .22, c)) : 1 - eio(seg(t, c + .05, c + .3));
        var half = (H / 2) * k, cy = 900;
        g.save();
        g.save(); g.beginPath(); g.rect(0, 0, W, half); g.clip(); doorPanel(g, 0, half - cy, W, cy); g.restore();
        g.save(); g.beginPath(); g.rect(0, H - half, W, half); g.clip(); doorPanel(g, 0, H - half, W, H - cy); g.restore();
        if (k > .6) {
          var pa = seg(k, .6, 1), sw = 560, sh = 150, open = t < c ? 1 - seg(t, c - .06, c) : seg(t, c + .12, c + .26);
          g.globalAlpha = pa;
          rr(g, CX - sw / 2 - 18, cy - sh / 2 - 18, sw + 36, sh + 36, 16); g.fillStyle = BRASS; g.fill(); g.lineWidth = 4; g.strokeStyle = 'rgba(0,0,0,.4)'; g.stroke();
          g.fillStyle = '#070606'; g.fillRect(CX - sw / 2, cy - sh / 2, sw, sh);
          g.fillStyle = '#c48f33'; g.fillRect(CX - sw / 2, cy - sh / 2, sw * (1 - open), sh);
          g.fillStyle = 'rgba(0,0,0,.35)'; for (var s = 0; s < 3; s++) g.fillRect(CX - sw / 2 + 12, cy - sh / 2 + 30 + s * 40, sw * (1 - open) - 24, 4);
          [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (p) { disc(g, CX + p[0] * (sw / 2 + 4), cy + p[1] * (sh / 2 + 4), 6, 'rgba(0,0,0,.5)'); });
        }
        g.restore();
      }
    }
  }
  function wiping(t) { for (var i = 0; i < WIPES.length; i++) if (t > WIPES[i].t - .24 && t < WIPES[i].t + .32) return true; return false; }

  /* ---------- hook: GTA 6 / YOU CAN KNOCK; the closed slot opens on a pair of eyes; WHO'S THERE? by 1.7 s ---------- */
  function hookTitle(g, t, k) {
    if (k <= 0) return;
    var nr = NOREC; NOREC = nr || k < .999; var dy = -520 * (1 - k);
    g.save(); g.translate(0, dy);
    chip(g, 'GTA 6', CX, 232, 92, BRASS, INK, { rot: -.04 });
    T2(g, 'YOU CAN KNOCK', CX, 392, 136, { col: CREAM, align: 'center', max: 790 });
    g.restore(); NOREC = nr;
  }
  /* our drawn slot in a door panel (no eyes: the slot is black); cover 0 = open, 1 = shut */
  function drawnSlot(g, B, cover, o) {
    o = o || {}; g.save();
    rr(g, B.x + 10, B.y + 18, B.w, B.h, 14); g.fillStyle = 'rgba(0,0,0,.55)'; g.fill();
    rr(g, B.x - 10, B.y - 10, B.w + 20, B.h + 20, 18); g.fillStyle = o.col || BRASS; g.fill();
    rr(g, B.x, B.y, B.w, B.h, 10); g.fillStyle = DOOR; g.fill();
    g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 8; g.strokeRect(B.x + 40, B.y + 40, B.w - 80, B.h - 80);
    var sw = B.w * .62, sh = Math.min(B.h * .3, sw * .32), sx = B.x + (B.w - sw) / 2, sy = B.y + B.h * .42 - sh / 2;
    rr(g, sx - 18, sy - 18, sw + 36, sh + 36, 14); g.fillStyle = BRASS; g.fill(); g.lineWidth = 4; g.strokeStyle = 'rgba(0,0,0,.4)'; g.stroke();
    g.fillStyle = '#050404'; g.fillRect(sx, sy, sw, sh);
    var cv2 = clamp(cover, 0, 1); g.fillStyle = '#c48f33'; g.fillRect(sx, sy, sw * cv2, sh);
    g.fillStyle = 'rgba(0,0,0,.35)'; for (var k = 0; k < 3; k++) g.fillRect(sx + 12, sy + sh * (.25 + k * .25) - 2, Math.max(0, sw * cv2 - 24), 4);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (p) { disc(g, sx + sw / 2 + p[0] * (sw / 2 + 4), sy + sh / 2 + p[1] * (sh / 2 + 4), 6, 'rgba(0,0,0,.5)'); });
    g.restore();
  }
  function hookBeat(g, t, seam) {
    var u = seam ? U.seam : U.hook;
    if (!seam && t >= u.t1) drawnSlot(g, HOOKC, eio(seg(t, u.t1 + .05, u.t1 + .25)));
    if (t < u.t1) card(g, HOOKC, t, u, { br: 3.0, noCredit: seam || t < 1.0, after: function (gg, x, y, w, h, tt) {
      var p = trackAbs(u, tt, SLOTP), q = CLIP.toScreen(u, tt, p[0] + .045, p[1] - .01, x, y, w, h); ring(gg, q[0], q[1], 300, 200, 1, BRASS2);
    } });
    if (!seam && t >= T.shownIn) return;
    var pk = seam ? 0 : bump(t, T.knock0, .14) + bump(t, T.knock1, .14);
    promptPill(g, CX, 1340, 150, { word: seam ? 0 : eo(seg(t, .3, .55)), press: pk, lit: !seam && t >= T.knock0 ? 1 : 0, a: 1 });
    if (!seam) stamp(g, "WHO'S THERE?", 560, 1170, 100, t, T.payW, CORAL, CREAM, -.04);
  }

  /* shown: a brass door-number plaque that reads 2:12, Rockstar's video named around it */
  function plaque(g, x, y, w, h, s, px) {
    g.save(); g.translate(x, y);
    g.beginPath(); g.ellipse(6, 12, w / 2, h / 2, 0, 0, TAU); g.fillStyle = 'rgba(0,0,0,.5)'; g.fill();
    g.beginPath(); g.ellipse(0, 0, w / 2, h / 2, 0, 0, TAU); g.fillStyle = CREAM; g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
    g.beginPath(); g.ellipse(0, 0, w / 2 - 22, h / 2 - 18, 0, 0, TAU); g.lineWidth = 4; g.stroke();
    T2(g, s, 0, 0, px, { col: INK, st: 'normal', wt: 800 });
    g.restore();
  }
  function shownBeat(g, t) {
    if (t < T.shownIn - .02 || t >= T.walkCut) return;
    var k = eo(seg(t, T.shownIn + .05, T.shownIn + .4)), nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.globalAlpha *= clamp(k * 2, 0, 1);
    sticker(g, "WHO'S THERE?", 560, 560, 80, 1 - seg(t, T.extW + .1, T.extW + .25), null, null, { bg: CORAL, fg: CREAM, rot: -.04 });
    sticker(g, 'ROCKSTAR GAMES', CX, 720, 64, seg(t, T.rockW - .1, T.rockW + .1), null, null, { bg: CREAM, fg: INK, rot: -.02 });
    g.save(); g.translate(CX, 960); g.rotate(.025 * Math.sin(TAU * (t - T.shownIn) / 2.6)); var s = lerp(.5, 1, k) * kn(t, T.rockW, .05); g.scale(s, s); plaque(g, 0, 0, 640, 300, 'AT ' + mmss(132 * eo(seg(t, T.shownIn + .3, T.shownIn + .8))), 150); g.restore();
    sticker(g, 'AN EXTENDED LOOK', CX, 1210, 84, seg(t, T.shownIn + .2, T.shownIn + .35), null, null, { bg: BRASS, fg: INK, rot: .02, knock: T.extW, t: t });
    M2(g, 'AUG 27, 2026 · IN-GAME FOOTAGE', CX, 1340, 36, { col: CREAM, align: 'center', ls: 1 });
    g.restore(); NOREC = nr;
  }

  /* walk: Jason walks up to the red door, Lucia behind him */
  function walkBeat(g, t) {
    if (t < T.walkCut || t >= T.promptCut) return;
    var u = U.walk;
    if (t >= u.t1) { var wd = eo(seg(t, u.t1, u.t1 + .25)); g.save(); g.globalAlpha *= wd; g.translate(CX, 900); g.scale(lerp(.8, 1, wd), lerp(.8, 1, wd)); g.translate(-CX, -900); drawnDoor(g, 330, 600, 420, 600, 0); ring(g, 540, 900, 270, 360, wd, CORAL); g.restore(); }
    if (t >= u.t0 - .02 && t < u.t1) card(g, CARD, t, u, { tc: true, after: function (gg, x, y, w, h, tt) {
      var d = CLIP.toScreen(u, tt, .56, .45, x, y, w, h); ring(gg, d[0], d[1], 90, 200, seg(t, T.redW - .1, T.redW + .25), CORAL);
    } });
    sticker(g, 'RED DOOR', CX, 1325, 80, seg(t, T.redW - .1, T.redW + .1), null, null, { bg: CORAL, fg: CREAM, rot: -.02, knock: T.redW, t: t });
    if (t >= u.t1 + .15) return; var la = 1 - seg(t, u.t1 - .05, u.t1 + .1); g.save(); g.globalAlpha *= la;
    var jp = trackAbs(u, Math.min(t, u.t1 - 1e-3), JASON_W), jq = CLIP.toScreen(u, Math.min(t, u.t1 - 1e-3), jp[0], jp[1], CARD.x, CARD.y, CARD.w, CARD.h);
    var lp = trackAbs(u, Math.min(t, u.t1 - 1e-3), LUCIA_W), lq = CLIP.toScreen(u, Math.min(t, u.t1 - 1e-3), lp[0], lp[1], CARD.x, CARD.y, CARD.w, CARD.h);
    sticker(g, 'JASON', 260, 1190, 72, seg(t, T.jasonW - .15, T.jasonW), clamp(jq[0], 100, 980), clamp(jq[1], CARD.y + 40, CARD.y + CARD.h - 40), { bg: CREAM, fg: INK, rot: -.03 });
    sticker(g, 'LUCIA', 720, 1200, 72, seg(t, T.jasonW + .25, T.jasonW + .4), clamp(lq[0], 100, 980), clamp(lq[1], CARD.y + 40, CARD.y + CARD.h - 30), { bg: CREAM, fg: INK, rot: .03 });
    g.restore();
  }

  /* prompt: the real HUD prompt cropped big, our redraw lights under it on "Knock" */
  function promptBeat(g, t) {
    if (t < T.promptCut || t >= T.knockCut) return;
    var u = U.prompt;
    if (t >= u.t0 - .02 && t < u.t1) {
      var f = CLIP.frameAt(u, Math.min(t, u.t1 - 1e-3)), img = f.img, iw = img.naturalWidth, ih = img.naturalHeight;
      var ki = seg(t, u.t0, u.t0 + .25) * (1 - seg(t, u.t1 - .12, u.t1)), B = { x: 120, y: 620, w: 780, h: 780 * (PROMPT_CROP[3] * ih) / (PROMPT_CROP[2] * iw) };
      var nr = NOREC; NOREC = nr || ki < .999;
      g.save(); g.globalAlpha *= clamp(ki * 3, 0, 1); g.translate(B.x + B.w / 2, B.y + B.h / 2); var sc = lerp(.8, 1, eo(ki)) * kn(t, T.knockWord, .05); g.scale(sc, sc); g.translate(-B.x - B.w / 2, -B.y - B.h / 2);
      rr(g, B.x + 8, B.y + 14, B.w, B.h, 14); g.fillStyle = 'rgba(0,0,0,.5)'; g.fill();
      rr(g, B.x - 10, B.y - 10, B.w + 20, B.h + 20, 18); g.fillStyle = BRASS; g.fill();
      g.save(); rr(g, B.x, B.y, B.w, B.h, 10); g.clip(); g.filter = 'brightness(1.6) contrast(1.1)'; g.drawImage(img, PROMPT_CROP[0] * iw, PROMPT_CROP[1] * ih, PROMPT_CROP[2] * iw, PROMPT_CROP[3] * ih, B.x, B.y, B.w, B.h); g.filter = 'none'; g.restore();
      g.save(); g.translate(B.x + B.w - 110, B.y - 50); rr(g, -96, -32, 192, 64, 12); g.fillStyle = INK; g.fill(); disc(g, -66, 0, 9, CORAL); M2(g, '2:13', 14, 2, 36, { col: CREAM, align: 'center', ls: 1 }); g.restore();
      CLIP.credit(g, u, 130, B.y + B.h + 56, '700 30px "Geist Mono", monospace');
      g.restore(); NOREC = nr;
    }
    var pk = seg(t, T.promptCut + .02, T.promptCut + .3);
    var dn = eio(seg(t, u.t0 - .1, u.t0 + .2));
    promptPill(g, CX, lerp(880, 1270, dn), 170, { a: clamp(pk * 3, 0, 1), sc: lerp(.7, 1, eo(pk)) * lerp(1.5, 1, dn), word: 1, lit: t >= T.knockWord - .03 ? 1 : 0, press: bump(t, T.knockWord, .3) });
    sticker(g, 'OUR REDRAW', CX, lerp(1060, 1395, dn), 40, clamp(pk * 1.6, 0, 1), null, null, { bg: INK, fg: CREAM, rot: -.01 });
  }

  /* knock: full width; our knock sound; KNOCK words pop off the door */
  function knockBeat(g, t) {
    if (t < T.knockCut || t >= T.doorCut) return;
    promptPill(g, CX, 1195, 110, { a: seg(t, T.knockCut, T.knockCut + .08), word: 1, lit: 1, press: T.knocks.reduce(function (m, a) { return Math.max(m, bump(t, a, .14)); }, 0) });
    var u = U.knock;
    if (t >= u.t1) { var dd = eo(seg(t, u.t1, u.t1 + .2)), sh = T.knocks.reduce(function (m, a) { return Math.max(m, bump(t, a, .1)); }, 0); g.save(); g.globalAlpha *= dd; g.translate(CX + 8 * sh * Math.sin(t * 90), 880); g.scale(lerp(.85, 1, dd), lerp(.85, 1, dd)); g.translate(-CX, -880); drawnDoor(g, 330, 560, 420, 600, 0); g.restore(); }
    if (t >= u.t0 - .02 && t < u.t1) {
      var R = FULL, tt = Math.min(t, u.t1 - 1e-3), k = eo(seg(t, u.t0, u.t0 + .2));
      g.save(); g.globalAlpha *= clamp(k * 2, 0, 1);
      g.fillStyle = BRASS; g.fillRect(R.x, R.y - 10, R.w, R.h + 20);
      g.save(); g.beginPath(); g.rect(R.x, R.y, R.w, R.h); g.clip(); g.filter = 'brightness(1.8) contrast(1.06) saturate(1.05)'; CLIP.draw(g, tt, R.x, R.y, R.w, R.h, u); g.filter = 'none';
      var lp = trackAbs(u, tt, LUCIA_K), lq = CLIP.toScreen(u, tt, lp[0], lp[1], R.x, R.y, R.w, R.h);
      CLIP.credit(g, u, 124, R.y + R.h - 24, '700 30px "Geist Mono", monospace');
      g.restore();
      sticker(g, 'LUCIA', 190, 1190, 60, seg(t, u.t0 + .2, u.t0 + .4), clamp(lq[0], 110, 900), clamp(lq[1], R.y + 60, R.y + R.h - 60), { bg: CREAM, fg: INK, rot: -.03 });
      g.restore();
    }
    for (var i = 0; i < T.knocks.length; i++) {
      var a = T.knocks[i], kk = seg(t, a, a + .12); if (kk <= 0) continue;
      var x = [400, 760, 580][i], y = [1315, 1335, 1395][i], nr = NOREC; NOREC = nr || kk < .999;
      g.save(); g.translate(x, y); g.rotate([-.08, .06, -.03][i]); var s = lerp(1.8, 1, eo(kk)); g.scale(s, s); g.globalAlpha *= clamp(kk * 3, 0, 1);
      chip(g, 'KNOCK', 0, 0, 68, i === 2 ? CORAL : CREAM, i === 2 ? CREAM : INK, {}); g.restore(); NOREC = nr;
    }
  }

  /* door: the number on the wall, then our big plaque */
  function doorBeat(g, t) {
    if (t < T.doorCut || t >= T.slotIn) return;
    var u = U.door;
    if (t >= u.t0 - .02 && t < u.t1) card(g, CARD, t, u, { tc: true, after: function (gg, x, y, w, h, tt) {
      var p = trackAbs(u, tt, PLAQ), q = CLIP.toScreen(u, tt, p[0], p[1], x, y, w, h); ring(gg, q[0], q[1], 110, 70, seg(t, T.numW - .2, T.numW + .1), BRASS2);
    } });
    var k = seg(t, T.numW, T.numW + .25), nr = NOREC; NOREC = nr || k < .999;
    if (k > 0) { var up = eio(seg(t, u.t1 - .1, u.t1 + .25)); g.save(); g.globalAlpha *= clamp(k * 3, 0, 1); g.translate(CX, lerp(1250, 830, up)); var s = lerp(1.5, 1, eo(k)) * kn(t, T.numW + .25, .06) * lerp(1, 1.6, up) * (1 + .02 * Math.sin(TAU * t / 1.3) * up); g.scale(s, s); g.rotate(-.03 + .03 * Math.sin(TAU * t / 2.1) * up); plaque(g, 0, 0, 470, 210, '907', 140); g.restore(); }
    NOREC = nr;
  }

  /* slot: the slot slides open; an arrow; THE SLOT */
  function slotBeat(g, t) {
    if (t < T.slotIn - .02 || t >= T.eyesCut) return;
    var u = U.slot;
    if (t >= u.t0 - .02 && t < u.t1) card(g, CARD, t, u, { tc: true, br: 2.3, after: function (gg, x, y, w, h, tt) {
      var p = trackAbs(u, tt, SLOTP), q = CLIP.toScreen(u, tt, p[0], p[1], x, y, w, h), ka = seg(t, u.t0 + .1, u.t0 + .4);
      ring(gg, q[0], q[1], 150, 90, ka, BRASS2);
      if (ka > 0) { var ay = q[1] + 210 - 18 * Math.abs(Math.sin(TAU * (t - u.t0) * 1.3)); gg.save(); gg.globalAlpha *= ka; gg.strokeStyle = BRASS2; gg.lineWidth = 14; gg.lineCap = 'round'; gg.beginPath(); gg.moveTo(q[0], ay + 120 * ka); gg.lineTo(q[0], ay); gg.stroke(); gg.fillStyle = BRASS2; gg.beginPath(); gg.moveTo(q[0], ay - 34); gg.lineTo(q[0] - 30, ay + 6); gg.lineTo(q[0] + 30, ay + 6); gg.closePath(); gg.fill(); gg.restore(); }
    } });
    if (t >= u.t1) drawnSlot(g, STAREB, 0);
    sticker(g, 'THE SLOT', 300, 1290, 84, seg(t, T.slotIn + .25, T.slotIn + .4), null, null, { bg: BRASS, fg: INK, rot: -.03, knock: T.slotW, t: t });
    g.save(); g.translate(740, 1300); g.rotate(.03); plaque(g, 0, 0, 280, 124, '907', 76); g.restore();
  }

  /* eyes + ten: the slot full width (the hero). Real speed first (REAL SPEED), then a labelled jump (SPED UP nX) to the end
     of Rockstar's ten seconds; a stopwatch runs on the source clock. After the footage, our drawn slot under the stopwatch. */
  function eyesBeat(g, t) {
    if (t < T.eyesCut || t >= T.shutIn) return;
    var E1 = U.eye1, E2 = U.eye2, B1 = U.stareB, C = U.stareC, B = STAREB;
    var u = t < E2.t0 ? E1 : t < B1.t0 ? E2 : t < C.t0 ? B1 : C, tt = Math.min(t, C.t1 - 1e-3);
    if (t < C.t1) {
      var f = CLIP.frameAt(u, tt), img = f.img, iw = img.naturalWidth, ih = img.naturalHeight, p = trackAbs(u, tt, SLOTP);
      var pz = 1 + .15 * eio(seg(t, E1.t0, B1.t0)), cw = .3 / pz, chh = cw * iw * (B.h / B.w) / ih;
      var fx = lerp(.015, .045, seg(t, E1.t0, B1.t0)), sx = clamp(p[0] + fx - cw / 2, 0, 1 - cw), sy = clamp(p[1] + .035 - chh / 2, 0, 1 - chh);
      g.save();
      g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(B.x, B.y + 6, B.w, B.h + 30);
      g.fillStyle = BRASS; g.fillRect(B.x, B.y - 12, B.w, B.h + 24);
      g.save(); g.beginPath(); g.rect(B.x, B.y, B.w, B.h); g.clip(); g.filter = 'brightness(2.9) contrast(1.15) saturate(1.05)';
      g.drawImage(img, sx * iw, sy * ih, cw * iw, chh * ih, B.x, B.y, B.w, B.h); g.filter = 'none';
      if (u === B1 || u === C) { g.fillStyle = 'rgba(224,169,63,.10)'; for (var sl = 0; sl < 6; sl++) g.fillRect(B.x, B.y + ((sl * 131 + Math.floor(t * 60) * 47) % B.h), B.w, 6); }
      CLIP.credit(g, u, 124, B.y + B.h - 24, '700 30px "Geist Mono", monospace');
      g.restore(); g.restore();
    } else drawnSlot(g, B, 0);
    sticker(g, 'A MAN STARES OUT', 340, 610, 56, seg(t, T.manW - .1, T.manW + .1), null, null, { bg: CREAM, fg: INK, rot: -.02, knock: T.staresW, t: t });
    sticker(g, 'REAL TIME', 790, 610, 48, seg(t, E1.t0 + .05, E1.t0 + .2) * (1 - seg(t, B1.t0 - .05, B1.t0)), null, null, { bg: INK, fg: CREAM, rot: .03 });
    sticker(g, T.SPLBL, 790, 610, 48, seg(t, B1.t0, B1.t0 + .12), null, null, { bg: CORAL, fg: CREAM, rot: .03 });
    /* the stopwatch: seconds since the eyes appeared (2:20.3), read from the source clock */
    var el = clamp(absAt(u, tt) - 140.3, 0, 10), wk = seg(t, T.staresW, T.staresW + .25);
    if (wk > 0) {
      var nr2 = NOREC; NOREC = nr2 || wk < .999;
      g.save(); g.globalAlpha *= clamp(wk * 3, 0, 1); g.translate(CX, t >= C.t1 ? lerp(1320, 880, eio(seg(t, C.t1, C.t1 + .3))) : 1320); var s2 = lerp(.7, 1, eo(wk)) * kn(t, T.tenW, .07) * (t >= C.t1 ? lerp(1, 1.25, eio(seg(t, C.t1, C.t1 + .3))) : 1); g.scale(s2, s2);
      rr(g, -330, -78, 660, 156, 30); g.fillStyle = INK; g.fill(); g.lineWidth = 6; g.strokeStyle = BRASS; g.stroke();
      disc(g, -250, 0, 50, CREAM); g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(-250, 0); var ang = -Math.PI / 2 + TAU * el / 10; g.lineTo(-250 + 38 * Math.cos(ang), 38 * Math.sin(ang)); g.stroke();
      T2(g, el.toFixed(1) + ' S', 60, 0, 120, { col: el >= 9.95 ? BRASS2 : CREAM, st: 'normal', wt: 800 });
      g.restore(); NOREC = nr2;
    }
  }

  /* shut: the slot snaps shut on the real clip, then our door swings open on black (nothing inside is shown) */
  function shutBeat(g, t) {
    if (t < T.shutIn - .02 || t >= T.endCut) return;
    var u = U.shut;
    if (t >= u.t0 - .02 && t < u.t1) card(g, CARD, t, u, { tc: true, br: 2.3, after: function (gg, x, y, w, h, tt) {
      var p = trackAbs(u, tt, SLOTP), q = CLIP.toScreen(u, tt, p[0], p[1], x, y, w, h); ring(gg, q[0], q[1], 150, 90, seg(t, u.t0 + .05, u.t0 + .3), BRASS2);
    } });
    var dk = seg(t, T.doorOpenIn, T.doorOpenIn + .25);
    if (t < T.doorOpenIn + .1) stamp(g, 'SHUT', 720, 1230, 110, t, T.shutsW, CORAL, CREAM, -.04);
    if (dk <= 0) return;
    /* our door, after the clip: swings open a crack on black */
    var op = eio(seg(t, T.opensW - .05, T.opensW + .7)), nr = NOREC; NOREC = nr || dk < .999;
    g.save(); g.globalAlpha *= clamp(dk * 3, 0, 1); g.translate(0, (1 - eo(dk)) * 200);
    drawnDoor(g, 300, 560, 420, 760, op);
    g.restore(); NOREC = nr;
    stamp(g, 'SHUT', 800, 1180, 80, t, T.doorOpenIn + .05, CORAL, CREAM, .05);
    sticker(g, 'THE DOOR OPENS', CX, 1390, 72, seg(t, T.doorOpenIn + .05, T.doorOpenIn + .2), null, null, { bg: BRASS, fg: INK, rot: .02 });
    sticker(g, 'OUR DRAWING', 790, 520, 40, dk, null, null, { bg: INK, fg: CREAM, rot: .03 });
  }

  /* our drawn door: frame, black doorway, the door swung open by op (0 shut), slot cover, knob, 907 plaque */
  function drawnDoor(g, dx, dy, dw, dh, op) {
    g.fillStyle = '#2a2420'; g.fillRect(dx - 30, dy - 30, dw + 60, dh + 30);
    g.fillStyle = '#000'; g.fillRect(dx, dy, dw, dh);
    var vw = dw * (1 - .38 * op), sc = dh / 760;
    g.fillStyle = DOOR; g.beginPath(); g.moveTo(dx, dy); g.lineTo(dx + vw, dy + 26 * op); g.lineTo(dx + vw, dy + dh - 26 * op); g.lineTo(dx, dy + dh); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 8;
    g.strokeRect(dx + vw * .14, dy + 230 * sc, vw * .72, 220 * sc); g.strokeRect(dx + vw * .14, dy + 480 * sc, vw * .72, 220 * sc);
    g.fillStyle = BRASS; g.fillRect(dx + vw * .2, dy + 110 * sc, vw * .6, 70 * sc); g.fillStyle = '#5a4214'; g.fillRect(dx + vw * .24, dy + 128 * sc, vw * .52, 34 * sc);
    disc(g, dx + vw * .86, dy + 420 * sc, 18, BRASS);
    plaque(g, dx + dw + 120, dy + 200, 170, 84, '907', 50);
  }

  /* end: the vote */
  function endBeat(g, t) {
    var k = eo(seg(t, T.endCut, T.endCut + .18)); if (k <= 0 || t >= T.seamIn) return;
    var nr = NOREC; NOREC = nr || k < .999;
    g.save(); g.translate(0, 1200 * (1 - k));
    var k1 = seg(t, T.endCut + .05, T.endCut + .3), k2 = seg(t, T.endCut + .1, T.endCut + .35), b1 = 1 + .025 * Math.sin(TAU * (t - T.endIn) / 1.1), b2 = 1 + .025 * Math.sin(TAU * (t - T.endIn) / 1.1 + Math.PI);
    promptPill(g, CX, 720, 210, { a: clamp(k1 * 2, 0, 1), sc: lerp(.6, 1, eo(k1)) * b1, word: 1, lit: 1, press: Math.max(bump(t, T.knockE, .3), bump(t, T.knockE + 1.4, .14), bump(t, T.knockE + 1.58, .14)) });
    T2(g, 'OR', CX, 905, 72, { col: CREAM, a: k2 });
    if (k2 > 0) {
      g.save(); g.globalAlpha *= clamp(k2 * 2, 0, 1); g.translate(CX, 1090); var s = lerp(.6, 1, eo(k2)) * b2 * (1 + .1 * bump(t, T.walkE, .3)); g.scale(s, s);
      rr(g, -370, -115, 740, 230, 115); g.fillStyle = 'rgba(15,18,17,.94)'; g.fill(); g.lineWidth = 9; g.strokeStyle = CREAM; g.stroke();
      var ax = -270 + 30 * eio(seg((t - T.endIn) % 1.4, 0, .7)) * (1 - seg((t - T.endIn) % 1.4, .7, 1.4));
      g.strokeStyle = CREAM; g.lineWidth = 16; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(ax - 40, 0); g.lineTo(ax + 40, 0); g.stroke(); g.beginPath(); g.moveTo(ax + 6, -32); g.lineTo(ax + 42, 0); g.lineTo(ax + 6, 32); g.stroke();
      T2(g, 'WALK AWAY', -185, 0, 100, { col: CREAM, align: 'left', max: 520 }); g.restore();
    }
    chip(g, 'KNOCK OR WALK?', CX, 1330, 100, BRASS, INK, { rot: -.02 });
    g.restore(); NOREC = nr;
  }

  /* lower band on the footage beats: where in Rockstar's video we are (2:12 to 2:33), a brass marker on our ruler */
  function srcRuler(g, t) {
    var on = (t >= T.walkCut && t < T.eyesCut) || (t >= T.shutIn && t < T.doorOpenIn); if (!on) return;
    var us = [U.walk, U.prompt, U.knock, U.door, U.slot, U.shut], u = null;
    for (var i = 0; i < us.length; i++) if (us[i].t0 <= t) u = us[i];
    if (!u) return;
    var a = absAt(u, Math.min(t, u.t1 - 1e-3)), k = clamp((a - 132) / 21, 0, 1);
    var ka = seg(t, T.walkCut, T.walkCut + .3) * (t >= T.shutIn ? seg(t, T.shutIn + .2, T.shutIn + .4) : 1), nr = NOREC; NOREC = nr || ka < .999;
    var x0 = 240, x1 = 790, y = 1402;
    g.save(); g.globalAlpha *= ka;
    rr(g, x0 - 120, y - 28, x1 - x0 + 240, 56, 28); g.fillStyle = 'rgba(15,18,17,.85)'; g.fill();
    g.fillStyle = 'rgba(243,234,214,.25)'; g.fillRect(x0, y - 3, x1 - x0, 6);
    for (var s2 = 0; s2 <= 21; s2++) g.fillRect(x0 + (x1 - x0) * s2 / 21 - 1, y - (s2 % 5 === 0 ? 12 : 7), 2, s2 % 5 === 0 ? 24 : 14);
    g.fillStyle = BRASS; g.fillRect(x0, y - 3, (x1 - x0) * k, 6);
    disc(g, x0 + (x1 - x0) * k, y, 13, BRASS2);
    M2(g, '2:12', x0 - 64, y, 36, { col: CREAM, align: 'center', ls: 1 }); M2(g, '2:33', x1 + 64, y, 36, { col: CREAM, align: 'center', ls: 1 });
    g.restore(); NOREC = nr;
  }
  function props(g, t) {
    if (t < T.shownIn + .02) hookBeat(g, t, false);
    srcRuler(g, t); shownBeat(g, t); walkBeat(g, t); promptBeat(g, t); knockBeat(g, t); doorBeat(g, t); slotBeat(g, t); eyesBeat(g, t); shutBeat(g, t); endBeat(g, t);
    if (t >= T.seamIn - .02) hookBeat(g, t, true);
    if (POSTERMODE) { hookTitle(g, t, 1); return; }
    if (t < T.seamIn) hookTitle(g, t, 1 - eio(seg(t, T.titleOut, T.titleOut + .15)));
    else hookTitle(g, t, eio(seg(t, T.seamIn, T.seamIn + .2)));
  }

  /* CAPTIONS: oxblood tape near the top of the safe box, phrase by phrase (hook and end have their own boards) */
  var BREAK = { shown: ['it'] }, SPLIT = {};
  var CAPS = (function () {
    var outc = [];
    VO.lines.forEach(function (l) {
      if (l.id === 'hook' || l.id === 'end') return;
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
    var s0 = c0.s; for (var bj = 0; bj < CUTS.length; bj++) if (CUTS[bj] > c0.s - .3 && CUTS[bj] < c0.s + .6) s0 = Math.max(s0, CUTS[bj] + .3);
    if (c0.id === 'shown') s0 = Math.max(s0, T.titleOut + .27);
    if (t < s0) return;
    for (var bi = 0; bi < CUTS.length; bi++) if (CUTS[bi] > s0 + .2) { end = Math.min(end, CUTS[bi] - .3); break; }
    if (t >= end) return;
    var k = cd(t, s0, 16), ko = 1 - seg(t, end - .06, end);
    g.save(); g.globalAlpha *= ko; cond(g, 'condensed'); var cpx = 68; font(g, cpx, 900); ls(g, 1); g.textBaseline = 'alphabetic';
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
      g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 10; g.shadowOffsetX = 3; g.shadowOffsetY = 6; g.fillStyle = OX; rr(g, x0, yt, x1 - x0, yb - yt, 6); g.fill(); g.restore();
      g.fillStyle = BRASS; g.fillRect(x0, yb - 5, x1 - x0, 5);
      ln.forEach(function (i) {
        var w = words[i], nw = words[i + 1], cur = stressed(w) && t >= w.t0 - .03 && t < Math.min(w.t1 + .05, nw ? nw.t0 - .03 : 1e9) + .25;
        if (cur) { g.save(); g.fillStyle = BRASS2; g.fillRect(x - 6, y - cpx * .78, ws[i] + 12, cpx * .98); g.restore(); }
        g.fillStyle = cur ? INK : CREAM; g.fillText(up[i], x, y); x += ws[i] + gap;
      });
      g.restore();
    });
    g.restore(); unst(g); ls(g, 0);
  }

  /* =====================================================================================================
     FRAME
     ===================================================================================================== */
  var POSTERMODE = false, STAGEC = '#0b0d0c';
  function stage(g) { g.fillStyle = STAGEC; g.fillRect(0, 0, W, H); }
  function railClip(g) { g.beginPath(); if (LIVE2.clip) g.rect(-40, 0, W + 80, BY1 + 20); else g.rect(-500, -500, 2080, BY1 + 520); g.clip(); }
  function plateLayer(g, t) {
    var u = CLIP.activePlate(t);
    if (!u) return;
    var k = seg(t, u.t0, u.t0 + .2) * (1 - seg(t, u.t1 - .2, u.t1));
    g.save(); g.globalAlpha = k; CLIP.plate(g, t, 0, 0, W, H, { dim: .6, blur: 4 }); g.restore();
  }
  function push(t) { if (t < 1.4) return 1 + .035 * (1 - eio(seg(t, .2, 1.4))); if (t >= T.seamIn) return 1 + .035 * eio(seg(t, T.seamIn + .1, DUR)); return 1 + .012 * Math.sin(TAU * t / 3.1); }
  /* plain cuts get a small punch-in (1.06 to 1.00); only three beat changes use the slot wipe */
  var PUNCH = [];
  function punch(t) { for (var i = 0; i < PUNCH.length; i++) if (t >= PUNCH[i] && t < PUNCH[i] + .3) return 1 + .06 * (1 - eo(seg(t, PUNCH[i], PUNCH[i] + .3))); return 1; }
  function frame(g, t) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    stage(g);
    if (LIVE2.bg) { g.drawImage(BG, 0, 0); plateLayer(g, t); }
    var dw = seg(t, 0, .6) * (1 - seg(t, DUR - .6, DUR - .05));
    var ddx = 3 * osc(t, 13, .3) * dw, ddy = 3 * osc(t, 11, 2.1) * dw, ps = push(t) * punch(t);
    g.save(); railClip(g); g.translate(510 + ddx, 900 + ddy); g.scale(ps, ps); g.translate(-510, -900);
    props(g, t); g.restore();
    if (!POSTERMODE && LIVE.text) { captions(g, t); }
    if (LIVE2.bg) slotWipe(g, t);
    if (LIVE.grain && NOISE && LIVE2.bg) { g.globalAlpha = .05; g.globalCompositeOperation = 'overlay'; var o = Math.floor(t * 24) * 37 % 256; g.fillStyle = g.createPattern(NOISE, 'repeat'); g.translate(-o, -o); g.fillRect(o, o, W, H); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  }
  function TEXTS(t) {
    var o = [];
    function Tx(id, text, a, b) { if (t >= a && t < b) o.push({ id: id, text: text, x0: 0, y0: 0, x1: 0, y1: 0 }); }
    Tx('title', 'GTA 6 YOU CAN KNOCK', 0, T.titleOut + .15); Tx('title', 'GTA 6 YOU CAN KNOCK', T.seamIn + .1, DUR + 1);
    Tx('who', "WHO'S THERE?", T.payW + .1, T.extW + .1);
    Tx('rock', 'ROCKSTAR GAMES', T.rockW, T.walkCut); Tx('el', 'AN EXTENDED LOOK', T.shownIn + .3, T.walkCut); Tx('plaque', 'AT 2:12', T.shownIn + .8, T.walkCut);
    Tx('jason', 'JASON', T.jasonW, U.walk.t1 + .05); Tx('lucia', 'LUCIA', T.jasonW + .35, U.walk.t1 + .05); Tx('red', 'RED DOOR', T.redW, T.promptCut);
    Tx('redraw', 'OUR REDRAW', T.promptCut + .1, T.knockCut);
    Tx('k3', 'KNOCK', T.knockCut + .05, T.doorCut);
    Tx('907', '907', T.numW + .2, T.eyesCut - .05);
    Tx('slot', 'THE SLOT', T.slotIn + .35, T.eyesCut - .05);
    Tx('real', 'REAL TIME', U.eye1.t0 + .15, U.stareB.t0); Tx('sped', T.SPLBL, U.stareB.t0 + .05, T.shutIn - .05);
    Tx('man', 'A MAN STARES OUT', T.manW + .1, T.shutIn - .05); Tx('sec', '10.0 S', T.staresW + .25, T.shutIn - .05);
    Tx('shut', 'SHUT', T.shutsW + .1, T.endCut - .05); Tx('opens', 'THE DOOR OPENS', T.doorOpenIn + .1, T.endCut);
    Tx('vote', 'KNOCK OR WALK?', T.endCut + .04, T.seamIn - .05); Tx('walkaway', 'WALK AWAY', T.endCut + .3, T.seamIn - .05);
    return o;
  }

  /* ---------- times, clips and sound events, all from the voice ---------- */
  function initTimes() {
    T.payW = 1.32; T.knock0 = .3; T.knock1 = .52;
    T.shownIn = start('shown') - .1; T.titleOut = T.shownIn + .15; T.rockW = at('shown', 'rockstar'); T.extW = at('shown', 'extended');
    T.walkIn = start('walk') - .1; T.jasonW = at('walk', 'jason'); T.redW = at('walk', 'red'); T.luciaW = at('walk', 'lucia');
    T.promptIn = start('prompt') - .1; T.knockWord = at('prompt', 'knock');
    T.knockIn = start('knock') - .1; T.knocksW = at('knock', 'knocks'); var ke = lastw('knock');
    T.doorIn = start('door') - .1; T.numW = at('door', '907');
    T.slotIn = start('slot') - .1; T.slotW = at('slot', 'slot'); T.openW = at('slot', 'open');
    T.eyesIn = start('eyes') - .1; T.manW = at('eyes', 'man'); T.staresW = at('eyes', 'stares');
    T.tenIn = start('ten') - .1; T.tenW = at('ten', 'ten');
    T.shutIn = start('shut') - .1; T.shutsW = at('shut', 'shuts'); T.opensW = at('shut', 'opens'); T.doorOpenIn = at('shut', 'and') - .1;
    T.endIn = start('end') - .1; T.knockE = at('end', 'knock'); T.walkE = at('end', 'walk');
    T.seamIn = DUR - .25;
    /* plain cuts (a punch-in each); the slot wipe only at shown, slot and shut */
    T.walkCut = T.walkIn + .25; T.promptCut = T.promptIn + .1; T.knockCut = T.knockIn + .25; T.doorCut = T.doorIn + .3; T.eyesCut = T.eyesIn - .15; T.endCut = T.endIn + .25;
    CLIP.reset();
    /* slot clip is cut 139.5-141.4: the cover slides 0.4-0.7, eyes from 0.8 (2:20.3) */
    var a0 = T.eyesCut, e2 = a0 + 1.1, jIn = T.tenIn - .45, jOut = jIn + .7;
    U.hook = CLIP.use('stare2', 0, 1.75, { from: 2.9, speed: 1, freeze: 1.15, zoom: [2.3, 2.6], focus: [.58, .38], note: 'hook: An Extended Look 2:29.1-2:30.2 at real speed (last frame held 0.6 s), pushed in on the door slot: the man\'s face front-on, eyes look out; ring on the slot, GTA 6 YOU CAN KNOCK, WHO\'S THERE? at 1.3 s' });
    U.walk = CLIP.use('walk', T.walkCut + .05, T.walkCut + 2.2, { from: 0, speed: 1.0 / 2.2, zoom: [1.0, 1.06], focus: [.5, .55], note: 'An Extended Look 2:12.3-2:13.3: Jason walks up to the red door, Lucia behind; JASON, LUCIA, RED DOOR labels, ring on the door, source clock' });
    U.prompt = CLIP.use('walk', T.knockWord - .6, T.knockWord + .3, { from: .9, freeze: 0, zoom: [1, 1], focus: [.5, .5], note: 'An Extended Look 2:13.2 held: the real KNOCK prompt with its triangle icon, cropped big; our redraw lights on "Knock"' });
    U.knock = CLIP.use('knock', T.knockCut, T.knockCut + 1.05, { from: .2, speed: 1, zoom: [1.0, 1.05], focus: [.45, .5], note: 'An Extended Look 2:15.0-2:16.1 full width: Jason knocks, Lucia beside him; LUCIA label, KNOCK words on our own knock sound' });
    U.door = CLIP.use('door', T.doorCut, Math.min(T.slotIn - .5, T.doorCut + .9), { from: .5, speed: .5, freeze: .45, zoom: [1.0, 1.0], focus: [.6, .5], note: 'An Extended Look 2:17.6-2:17.9: the door number 907 on the wall; ring on the plaque, our 907 plaque' });
    U.slot = CLIP.use('slot', T.slotW - .25, T.eyesIn - .4, { from: .1, speed: .75 / (T.openW + .15 - T.slotW + .25), zoom: [1.4, 1.5], focus: [.6, .4], note: 'An Extended Look 2:19.6-2:20.4: the slot in the door slides open; ring and arrow on the slot, THE SLOT' });
    U.eye1 = CLIP.use('slot', a0, e2, { from: .8, speed: 1, zoom: [1, 1], focus: [.5, .5], note: 'An Extended Look 2:20.3-2:21.4 at real speed, full width: the eyes appear in the slot; REAL SPEED chip, stopwatch from 0.0 S' });
    U.eye2 = CLIP.use('stare', e2, jIn, { from: 0, speed: 1, zoom: [1, 1], focus: [.5, .5], note: 'An Extended Look from 2:21.4 at real speed: the man stares out; A MAN STARES OUT, stopwatch on the source clock' });
    var fromB = jIn - e2, restA = 4.8 - fromB; /* the rest of "stare", then all of "stare2" (to 2:30.3), in one labelled jump */
    var spB = (restA + 4.1) / (jOut - jIn);
    U.stareB = CLIP.use('stare', jIn, jIn + restA / spB, { from: fromB, speed: spB, zoom: [1, 1], focus: [.5, .5], note: 'An Extended Look to 2:26.2, sped up (SPED UP chip): the eyes stay; stopwatch on the source clock' });
    U.stareC = CLIP.use('stare2', jIn + restA / spB, jOut, { from: 0, speed: spB, zoom: [1, 1], focus: [.5, .5], note: 'An Extended Look 2:26.2-2:30.3, sped up: the eyes stay until 2:30.3; stopwatch reaches 10.0 S' });
    U.shut = CLIP.use('shut', T.shutIn + .15, T.doorOpenIn, { from: 0, speed: Math.min(1, 1.0 / (T.doorOpenIn - T.shutIn - .15)), zoom: [1.4, 1.45], focus: [.55, .4], note: 'An Extended Look 2:30.3-2:31.3: the slot slides shut; ring on the slot, SHUT (the clip stops before the door opens)' });
    U.seam = CLIP.use('stare2', T.seamIn, DUR + .02, { from: 2.9 - (DUR + .02 - T.seamIn), speed: 1, zoom: [2.3, 2.3], focus: [.58, .38], note: 'loop seam: the frame-0 layout returns' });
    T.SPB = spB; T.SPLBL = Math.round(spB) + 'X SPEED';
    function plate(name, t0, t1, o) { o = o || {}; return CLIP.use(name, t0, t1, { plate: true, from: o.from || 0, speed: o.speed || 1, zoom: o.zoom || [1.1, 1.0], focus: o.focus || [.5, .5], note: 'background plate' }); }
    plate('p1', T.shownIn + .1, T.walkCut, { focus: [.5, .45] });
    plate('p2', T.doorOpenIn - .05, T.endCut, { focus: [.5, .5] });
    plate('p3', T.endCut, Math.min(T.seamIn - .3, T.endCut + 2.6), { focus: [.5, .5] });
    /* sound: our own knocks, slides and clacks, in the voice's pauses */
    G('k0', T.knock0, 'knock', .1, .9); G('k1', T.knock1, 'knock', .1, .9);
    WIPES = [{ t: T.shownIn }, { t: T.slotIn }, { t: T.shutIn }];
    WIPES.forEach(function (c, i) { G('ws' + i, c.t - .2, 'slide', .25, .8); G('wc' + i, c.t, 'clack', .25, .8); });
    PUNCH = [T.walkCut, T.promptCut, T.knockCut, T.doorCut, T.eyesCut, T.endCut];
    PUNCH.forEach(function (c, i) { G('pc' + i, c, 'thud', .2, .7); });
    G('hs', U.hook.t1 + .05, 'slide', .15, .7); G('hc', U.hook.t1 + .25, 'clack', .15, .8);
    G('jump', U.stareB.t0, 'slide', .2, 1); G('kE2', T.knockE + 1.4, 'knock', .15, .7); G('kE3', T.knockE + 1.58, 'knock', .15, .7);
    /* the knock beat: three knocks in the pause after "knocks." */
    T.knocks = []; var kt = ke + .12;
    for (var i = 0; i < 3; i++) { T.knocks.push(G('kk' + i, kt + i * .18, 'knock', .2, 1.3)); }
    G('who', T.payW, 'tick', .2, .8);
    G('red', T.redW, 'tick', .35, 1); G('lucia', T.luciaW, 'tick', .35, 1);
    G('kw', T.knockWord, 'tick', .35, 1);
    G('num', T.numW + .1, 'thud', .35, 1);
    G('slot', T.slotW, 'tick', .35, 1); G('open', T.openW, 'slide', .4, 1);
    G('man', T.manW, 'thud', .35, .8); G('ten', T.tenW, 'tick', .35, 1);
    G('shut', T.shutsW, 'clack', .35, 1.2); G('creak', T.opensW, 'creak', .45, 1);
    G('kE', T.knockE, 'knock', .4, 1); G('wE', T.walkE, 'tick', .4, 1); G('seam', T.seamIn, 'clack', .2, .7);
    CUTS = WIPES.map(function (w) { return w.t; });
    STRESS = [at('walk', 'red'), at('prompt', 'knock'), at('knock', 'knocks'), at('slot', 'slot'), at('eyes', 'man'), at('ten', 'ten'), at('shut', 'shuts')];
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
    /* our knuckle-on-wood knock: a damped low body (two modes) plus a short knuckle click */
    function knock(t, g) {
      var o1 = osc2('sine', 190, t, t + .16, [[t, 0], [t + .002, .5 * g], [t + .03, .18 * g], [t + .14, 0]]); o1.frequency.exponentialRampToValueAtTime(120, t + .12);
      osc2('sine', 410, t, t + .08, [[t, 0], [t + .002, .22 * g], [t + .05, 0]]);
      nband(t, t + .045, 900, 500, .35 * g, .02 * g, 1.2);
      tick(t, .6 * g, 2200);
    }
    function thud(t, g) { var o = osc2('sine', 140, t, t + .22, [[t, 0], [t + .004, .4 * g], [t + .18, 0]]); o.frequency.exponentialRampToValueAtTime(55, t + .16); nband(t, t + .06, 1200, 600, .12 * g, .01 * g, .8); }
    /* metal slot cover: a gritty slide and a clack */
    function slide(t, g) { nband(t, t + .26, 1800, 4200, .07 * g, .03 * g, 2.5); nband(t, t + .26, 700, 1100, .05 * g, .02 * g, 1.5); }
    function clack(t, g) { tick(t, 1.0 * g, 2600); osc2('triangle', 980, t, t + .08, [[t, 0], [t + .002, .12 * g], [t + .06, 0]]); var o = osc2('sine', 260, t, t + .12, [[t, 0], [t + .003, .25 * g], [t + .1, 0]]); o.frequency.exponentialRampToValueAtTime(140, t + .1); }
    function creak(t, g) { var o = osc2('sawtooth', 210, t, t + .55, [[t, 0], [t + .08, .025 * g], [t + .45, .02 * g], [t + .55, 0]]); o.frequency.linearRampToValueAtTime(150, t + .5); nband(t, t + .5, 500, 380, .04 * g, .02 * g, 6); }
    var LEVEL = { knock: 3, thud: 3, slide: 2.5, clack: 2.5, tick: 2, creak: 3, whip: 2 };
    var TRIM = window.SFX_TRIM || {};
    var TYPE_DB = { knock: -4, thud: -12, slide: -16, clack: -12, tick: -12, creak: -8 };
    EV.forEach(function (e) {
      var g = (e.g == null ? 1 : e.g) * (LEVEL[e.type] || 1) * Math.pow(10, ((TRIM[e.id] || 0) + (TYPE_DB[e.type] || 0)) / 20);
      ({ knock: knock, thud: thud, slide: slide, clack: clack, tick: tick, creak: creak })[e.type](e.t, g);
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
    return Promise.all([CLIP.load('clips.json')].concat(fonts.map(function (f) { return document.fonts.load(f, 'Aa0?“…→+&\''); }))).then(function () { return document.fonts.ready; }).then(function () {
      BG = buildBG(); EV.length = 0; initTimes();
      window.FILM.POSTER = .6 + 1 / 120; /* the front-on face in the slot (2:29.7), with the hook title on top */
      window.FILM.SHOTS = [
        { id: 'hook', name: 'GTA 6: you can knock', t0: 0, t1: start('shown') },
        { id: 'shown', name: 'Rockstar showed it', t0: start('shown'), t1: start('walk') },
        { id: 'walk', name: 'The red door', t0: start('walk'), t1: start('prompt') },
        { id: 'prompt', name: 'The KNOCK prompt', t0: start('prompt'), t1: start('knock') },
        { id: 'knock', name: 'He knocks', t0: start('knock'), t1: start('door') },
        { id: 'door', name: 'Door 907', t0: start('door'), t1: start('slot') },
        { id: 'slot', name: 'The slot slides open', t0: start('slot'), t1: start('eyes') },
        { id: 'eyes', name: 'A man stares out', t0: start('eyes'), t1: start('shut') },
        { id: 'shut', name: 'The slot shuts, the door opens', t0: start('shut'), t1: start('end') },
        { id: 'end', name: 'Knock or walk away?', t0: start('end'), t1: DUR }];
      window.READY = true;
    });
  }
  window.FILM = { bare: function () { ctx.setTransform(1, 0, 0, 1, 0, 0); stage(ctx); }, W: W, H: H, DUR: DUR, POSTER: 0, SLUG: 'gta-knock', SHOTS: [], init: init, render: render, frame: frame, LIVE: LIVE, LIVE2: LIVE2, T: T, GT: GT };
  window.BOUNDS_RUN = function (step) {
    BOUNDS = []; var o = {};
    for (var t = 0; t <= DUR + 1e-6; t += step || 1 / 15) { CURT = t; POSTERMODE = false; frame(ctx, t); }
    BOUNDS.forEach(function (b) { var r = o[b.text] || (o[b.text] = { text: b.text, from: b.t, to: b.t, x0: b.x0, x1: b.x1, y1: b.y1, n: 0 }); r.to = b.t; r.n++; r.x0 = Math.min(r.x0, b.x0); r.x1 = Math.max(r.x1, b.x1); r.y1 = Math.max(r.y1, b.y1); });
    BOUNDS = null; return Object.keys(o).map(function (k) { return o[k]; });
  };
  window.DUR = DUR; window.EV = EV; window.TEXTS = TEXTS; window.SCORE = SCORE; window.READY = false;
  window.render = function (t, s, sh, fps) { render(t, s, sh, fps); };
})();
