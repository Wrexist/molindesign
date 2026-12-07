/* "Low Power Mode turns itself off." — Factory #51 (lowpowermode) on Tech, explained, after ../offlinemaps/ (#50).
   A vertical explainer written in code, narrated first and cut to the voice: every visual beat is keyed to a word time
   from vo/vo.js (window.VO, written by tools/voiceover.py) with at(id, word). Pure function of t.
   Contract: window.FILM, DUR, render(t), READY, EV, TEXTS(t), SCORE(ctx).
   All cut paper, no people (no hands, no faces): one giant paper battery icon, a generic phone (round punch-hole, no logo)
   with re-created Control Center and Settings rows, a paper cable, Apple Support's own words on clippings.
   The native move: the yellow. Yellow is used only on battery-icon fills (the claim is the colour). The giant icon is
   yellow on frame 0, stands up as a gauge, and at 80% the yellow peels off its fill in one strip; below 20% (with
   Adaptive Power on) it re-inks; the end card is the same icon with no fill.
   Props stay whole inside x 92–928, y 302–1428. */
(function () {
  'use strict';
  var W = 1080, H = 1920, VO = window.VO, DUR = VO.dur, CX = 510;
  var BG = '#121821', CREAM = '#f4ede0', HOT = '#ff5b3d';
  var PAPER = '#f3ecdf', INK = '#211d26', SLATE = '#3a4452', SLATE2 = '#2e3744';
  var KRAFT = '#c9a46a', KRAFT2 = '#9c7a48', HL = '#a9d6cf', GREY = '#8f877b';
  var LINK = '#3a3340', LINKP = '#f7f2e8', SCREEN = '#161b23', BUBBLE = '#f3ecdf';
  var PIN = '#ff5b3d', PIN2 = '#c8432c';   /* coral: the pin and its string only (and the one hero stamp) */
  var OUTB = '#3f7478';                     /* the outgoing bubble and send button: a muted teal, no brand colour */
  var DISP = 'Archivo', MONO = '"Geist Mono"';
  var SAFE_BOX = { x0: 92, y0: 302, x1: 928, y1: 1428 };

  /* ---------- math ---------- */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function eio(k) { return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }
  function eout(k) { return 1 - Math.pow(1 - k, 3); }
  function sio(k) { return .5 - .5 * Math.cos(Math.PI * clamp(k, 0, 1)); }
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function spring(dt, f, z) {
    if (dt <= 0) return 0;
    var w = 2 * Math.PI * f, wd = w * Math.sqrt(1 - z * z);
    return 1 - Math.exp(-z * w * dt) * (Math.cos(wd * dt) + z * w / wd * Math.sin(wd * dt));
  }
  function strHash(s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h; }
  function tq(t) { return (Math.floor(t * 30) + .5) / 30; }   /* a displayed state follows the frame the renderer samples */
  function bump(t, a, d) { return Math.sin(Math.PI * seg(t, a, a + (d || .18))); }

  /* ---------- the voice is the timeline ---------- */
  var VAD = (window.VOICED || []).map(function (v) { return { t0: v.t0, t1: v.t1 }; });
  function snap(t, key) { var best = t, bd = .3; VAD.forEach(function (v) { var d = Math.abs(v[key] - t); if (d < bd) { bd = d; best = v[key]; } }); return best; }
  var LINE = {}; VO.lines.forEach(function (l) {
    var ws = l.words.map(function (w) { return { w: w.w, t0: w.t0, t1: w.t1 }; });
    ws.forEach(function (w, i) {
      if (i === 0 || /[.,?:!;]$/.test(ws[i - 1].w)) w.t0 = snap(w.t0, 't0');
      if (i === ws.length - 1 || /[.,?:!;]$/.test(w.w)) w.t1 = Math.max(w.t0 + .06, snap(w.t1, 't1'));
    });
    l.words = ws; l.t0 = ws[0].t0; LINE[l.id] = l;
  });
  function norm(w) { return w.toLowerCase().replace(/[^a-z0-9%]/g, ''); }
  function find(id, word, nth) {
    var l = LINE[id], n = nth || 0; if (typeof word === 'number') return l.words[word];
    for (var i = 0; i < l.words.length; i++) if (norm(l.words[i].w) === norm(word) && n-- === 0) return l.words[i];
    throw new Error('no word "' + word + '" in line ' + id);
  }
  function at(id, word, nth) { return find(id, word, nth).t0; }
  function wend(id, word, nth) { return find(id, word, nth).t1; }
  function start(id) { return LINE[id].t0; }
  function lend(id) { var ws = LINE[id].words; return ws[ws.length - 1].t1; }

  /* the hits are placed from the heard words before anything is timed off them (see the SFX gate below) */
  var EDGES = (window.HEARD_EDGES || []).slice(), VOICED = VAD.map(function (v) { return { t0: v.t0, t1: v.t1 }; });
  var lastE = EDGES.length ? Math.max.apply(null, EDGES) : -1;
  VO.lines.forEach(function (l) { if (l.t0 > lastE + .3) l.words.forEach(function (w) { VOICED.push({ t0: w.t0, t1: w.t1 + .15 }); EDGES.push(w.t0, w.t1 + .15); }); });
  var BODY = { thump: .2, knock: .14, slap: .1, pop: .12, tick: .05, click: .06 };
  var GT = {};
  /* for a hit that must land inside a short breath: only the heard voice (VAD) blocks, ±0.04 s */
  function placeV(name, type, want, lo, hi) {
    var body = BODY[type], best = null, V = VAD.map(function (v) { return [v.t0 - .04, v.t1 + .04]; }).sort(function (a, b) { return a[0] - b[0]; }), p0 = 0;
    V.concat([[DUR + 9, DUR + 9]]).forEach(function (b) { var a0 = Math.max(p0, lo), b0 = Math.min(b[0], hi) - body; if (b0 >= a0) { var c = clamp(want, a0, b0); if (best === null || Math.abs(c - want) < Math.abs(best - want)) best = c; } p0 = Math.max(p0, b[1]); });
    GT[name] = best;
  }
  function place(name, type, want, m, lo, hi) {
    var s = nearGap(want, type, m);
    GT[name] = (s === null || (lo != null && s < lo) || (hi != null && s + BODY[type] > hi)) ? null : s;
  }

  /* =====================================================================================================
     THE SOURCE'S STRINGS (one block, so a correction is one edit). BRIEF.md §3a, read 2026-12-07 (curl, HTTP 200):
       A = Apple Support 101604 "Use Low Power Mode to save battery life on your iPhone or iPad", Published Date:
       September 21, 2026. Every string the picture quotes is here, word for word (upper-cased for the paper type; line
       breaks only where the paper wraps). The list items (A5) are printed whole, without quote marks. Our labels: OURS.
     ===================================================================================================== */
  var SRC = {
    scope: ['WHEN YOU CHARGE', 'TO 80%+'], apple: 'APPLE SUPPORT',                                   /* A7, the condition of the hook */
    a6: ['“WHEN LOW POWER MODE IS ACTIVE,', 'THE BATTERY ICON IN THE STATUS', 'BAR TURNS YELLOW.”'],       /* A6 */
    title: ['Use Low Power Mode to save', 'battery life on your iPhone or iPad'], date: 'Published Date: September 21, 2026',
    dims: ['REDUCES', 'DISPLAY', 'BRIGHTNESS'], auto: ['SETS AUTO-LOCK', 'TO 30 SECONDS'],                 /* A5 items */
    email: ['TURNS OFF', 'EMAIL FETCH'], bar: ['TURNS OFF', 'BACKGROUND', 'APP REFRESH'],                  /* A5 items */
    a7: ['“WHEN YOU CHARGE THE DEVICE', 'TO 80% OR HIGHER, LOW POWER', 'MODE TURNS OFF.”'],               /* A7 */
    a4: ['“IF YOUR DEVICE SUPPORTS ADAPTIVE', 'POWER AND IT’S TURNED ON, LOW POWER', 'MODE TURNS ON WHEN YOUR BATTERY', 'GOES BELOW 20%.”'],   /* A4 */
    ui: { auto: 'Auto-Lock', secs: '30 seconds', email: 'Email fetch', bar: ['Background', 'App Refresh'] }
  };
  var OURS = {
    head: ['IS YOURS', 'YELLOW?'], query: ['LOW POWER MODE', 'TURNS OFF AT 80'], recreated: 'RE-CREATED', example15: ['EXAMPLE', '15%'],
    offwhen: 'OFF WHEN?', later: ['LATER', 'PLUGGED IN'], unplugged: ['UNPLUGGED', '90%'], lpm: ['LOW POWER', 'MODE OFF'], lpmOn: ['LOW POWER', 'MODE ON'], later19: ['LATER', '19%'], example: 'EXAMPLE',
    cond: ['ON · IF ADAPTIVE', 'POWER IS ON'], hero: 'OFF AT\n80%+'
  };

  var K = {
    hook: start('hook'), itself: at('hook', 'itself'), off0: at('hook', 'off.'), hookEnd: lend('hook'),
    check: start('check'), battery: at('check', 'battery'), icon: wend('check', 'icon.'), yellow: at('check', 'Yellow'), checkEnd: lend('check'),
    ask: start('ask'), page: at('ask', 'page'), exactly: at('ask', 'exactly'), askEnd: lend('ask'),
    story: start('story'), onW: at('story', 'on'), fifteen: at('story', 'fifteen'), storyEnd: lend('story'),
    dims: start('dims'), dimsW: at('dims', 'dims.'), dimsWe: wend('dims', 'dims.'), auto: at('dims', 'Auto-Lock'), thirty: at('dims', 'thirty'), dimsEnd: lend('dims'),
    fetch: start('fetch'), fetchW: at('fetch', 'fetch'), refresh: at('fetch', 'Refresh'), turn: at('fetch', 'turn'), fetchEnd: lend('fetch'),
    plug: start('plug'), plugW: at('plug', 'plug'), plugEnd: lend('plug'),
    hero: start('hero'), eighty: at('hero', 'eighty'), offH: at('hero', 'off.'), heroEnd: lend('hero'),
    gone: start('gone'), yel2: at('gone', 'yellow'), goneEnd: lend('gone'),
    low: start('low'), ninety: at('low', 'ninety,'), unplug: at('low', 'unplug,'), still: at('low', 'still'), lowEnd: lend('low'),
    twist: start('twist'), onT: at('twist', 'on,'), twistEnd: lend('twist'),
    cond: start('cond'), adaptive: at('cond', 'Adaptive'), starts: at('cond', 'starts'), twenty: at('cond', 'twenty'), condEnd: lend('cond'),
    end: start('end'), yellowE: at('end', 'yellow'), endEnd: lend('end')
  };
  /* the hits: each one sits in a voice gap and lands on a visible beat */
  (function () {
    placeV('f0', 'tick', .02, 0, K.hook - .02);                                  /* frame 0: the icon starts to slide */
    place('sl', 'slap', K.hookEnd + .1, .19, K.hookEnd, K.check + .04);             /* the search bar's press */
    place('pq', 'pop', K.icon + .06, .19, K.icon, K.yellow + .04);                  /* the phone's icon pops before "Yellow" */
    place('fl', 'pop', K.askEnd + .08, .15, K.askEnd, K.story + .02);              /* the ? lands on the flap */
    place('qc', 'pop', K.storyEnd + .1, .19, K.storyEnd, K.dims + .04);             /* OFF WHEN? */
    place('dm', 'tick', K.dimsWe + .06, .19, K.dimsWe, K.auto + .04);               /* the brightness settles */
    place('rh', 'click', K.fetchEnd + .08, .15, K.fetchEnd, K.plug + .02);          /* OFF WHEN? pulses before the cut */
    place('pl', 'click', K.plugEnd + .1, .17, K.plugEnd, K.hero + .04);             /* the cable seats */
    place('an', 'thump', K.heroEnd + .12, .19, K.heroEnd, K.gone - .1);             /* the hero stamp */
    place('gn', 'tick', K.goneEnd + .1, .19, K.goneEnd, K.low + .04);               /* the phone's cream icon pulses */
    place('dr', 'knock', K.lowEnd + .1, .19, K.lowEnd, K.twist + .04);              /* the phones drop, the gauge comes back */
    place('cp', 'slap', K.twistEnd + .06, .19, K.twistEnd, K.cond + .04);           /* Apple's condition */
    place('ri', 'pop', K.condEnd + .1, .19, K.condEnd, K.end + .04);                /* the gauge turns back */
    place('en', 'tick', K.endEnd + .1, .19, K.endEnd, DUR - .06);                   /* frame 0 again */
  })();
  function gt(n, d) { return GT[n] != null ? GT[n] : d; }
  K.F0 = gt('f0', .02); K.SL = gt('sl', K.hookEnd + .1); K.PQ = gt('pq', K.icon + .06); K.FL = gt('fl', K.askEnd + .08); K.QC = gt('qc', K.storyEnd + .1);
  K.DM = gt('dm', K.dimsWe + .06); K.RH = gt('rh', K.fetchEnd + .08); K.PL = gt('pl', K.plugEnd + .1); K.AN = gt('an', K.heroEnd + .12); K.GN = gt('gn', K.goneEnd + .1);
  K.DR = gt('dr', K.lowEnd + .1); K.TW = K.twist + .26; K.CP = gt('cp', K.twistEnd + .06); K.RI = gt('ri', K.condEnd + .1); K.EN = gt('en', K.endEnd + .1);
  var TEND = Math.round(DUR * 30) / 30;                      /* frame 0 of the next loop sits at TEND */
  var SC = [
    { id: 'test', fn: 'testScene', name: 'The test', t0: 0 },
    { id: 'phone', fn: 'phoneScene', name: 'What it limits', t0: K.story - .02, tw: .36 },
    { id: 'gauge', fn: 'gaugeScene', name: 'Off at 80', t0: K.plug - .02, tw: .36, dir: -1 }
  ];

  var SHOTS;

  /* ---------- canvas ---------- */
  var cv, ctx, tmp, tctx, acc, actx, LIVE = { grain: true, text: true };
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

  /* ---------- measuring: the safe area (BOUNDS_RUN), what is readable (TEXTS → readcheck) and labels vs props (LABELS_RUN) ---------- */
  var OVER = null, BOUNDS = null, REC = null, PROPS = null, LBL = null, CURT = 0, NOREC = false, EXITING = false, ONPROP = false, CHIPBOX = null;
  var SAFE = { x0: 95, x1: 925, y1: 1450 };
  function xbox(g, x0, y0, x1, y1) {
    var m = g.getTransform(), xs = [], ys = [];
    [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].forEach(function (p) { xs.push(m.a * p[0] + m.c * p[1] + m.e); ys.push(m.b * p[0] + m.d * p[1] + m.f); });
    return [Math.min.apply(null, xs), Math.min.apply(null, ys), Math.max.apply(null, xs), Math.max.apply(null, ys)];
  }
  function recBound(g, b, text) {
    if (!BOUNDS || EXITING || (g !== ctx && g !== tctx) || g.globalAlpha < .05) return;
    if (b[2] < SAFE_BOX.x0 || b[0] > SAFE_BOX.x1 || b[1] > SAFE_BOX.y1 || b[3] < SAFE_BOX.y0) return;
    if (b[0] < SAFE.x0 - .5 || b[2] > SAFE.x1 + .5 || b[3] > SAFE.y1 + .5) BOUNDS.push({ t: CURT, text: text, x0: Math.round(b[0]), x1: Math.round(b[2]), y1: Math.round(b[3]) });
  }
  function recBox(g, x0, y0, x1, y1, text) { if (BOUNDS) recBound(g, xbox(g, x0, y0, x1, y1), text); }
  var NOMEASURE = { floor: 1 };
  function prop(g, name, x0, y0, x1, y1) {
    if (!PROPS || EXITING || (g !== ctx && g !== tctx) || NOMEASURE[name] || g.globalAlpha < .05) return;
    var m = g.getTransform();
    if (Math.abs(m.b) > .01) { for (var i = 0; i < 12; i++) PROPS.push({ name: name, b: xbox(g, lerp(x0, x1, i / 12), y0, lerp(x0, x1, (i + 1) / 12), y1) }); return; }
    PROPS.push({ name: name, b: xbox(g, x0, y0, x1, y1) });
  }
  function seen(g, text, b) {
    var vis = !NOREC && !EXITING && g.globalAlpha >= .95 && (g === ctx || g === tctx) && b[3] > SAFE_BOX.y0 && b[1] < SAFE_BOX.y1;
    if (REC && vis) REC[text] = 1;
    if (LBL && vis && !ONPROP) LBL.push({ text: text, b: CHIPBOX || b });
  }
  function watch(g) {
    var orig = g.fillText;
    g.fillText = function (str, x, y) {
      if (BOUNDS || REC || LBL) {
        var mm = this.measureText(str), b = xbox(this, x - mm.actualBoundingBoxLeft, y - mm.actualBoundingBoxAscent, x + mm.actualBoundingBoxRight, y + mm.actualBoundingBoxDescent);
        recBound(this, b, str); seen(this, str, b);
      }
      return orig.apply(this, arguments);
    };
  }

  /* ---------- primitives ---------- */
  function font(g, px, wt, fam, st) { g.font = (wt || 800) + ' ' + px + 'px ' + (fam || DISP); try { g.fontStretch = st || 'normal'; } catch (e) {} }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); }
  function ls(g, px) { try { g.letterSpacing = px + 'px'; } catch (e) {} }
  function poly(g, P) { g.beginPath(); P.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.closePath(); }
  function el(g, x, y, rx, ry, rot) { g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, 6.283); g.fill(); }
  function cut(g, pts, r, amp) {
    g.beginPath();
    for (var i = 0; i < pts.length; i++) {
      var a = pts[i], b = pts[(i + 1) % pts.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 22));
      for (var k = 0; k < n; k++) { var f = k / n; g.lineTo(lerp(a[0], b[0], f) + (r() - .5) * amp, lerp(a[1], b[1], f) + (r() - .5) * amp); }
    }
    g.closePath(); g.fill();
  }
  function chip(g, text, x, y, o) {
    o = o || {}; var px = o.px || 64, a = o.a == null ? 1 : o.a, s = o.s == null ? 1 : o.s;
    if (a <= 0 || s <= 0) return 0;
    font(g, px, o.wt, o.fam, o.st); ls(g, o.ls || 0);
    var tw0 = g.measureText(text).width, pad = o.pad == null ? px * .32 : o.pad;
    while (o.maxw && tw0 + pad * 2 > o.maxw && px > 36) { px -= 2; font(g, px, o.wt, o.fam, o.st); tw0 = g.measureText(text).width; pad = o.pad == null ? px * .32 : o.pad; }
    var w = o.w || tw0 + pad * 2, h = o.h || px * 1.28;
    g.save(); g.globalAlpha *= clamp(a, 0, 1); g.translate(x, y); if (o.rot) g.rotate(o.rot); g.scale(s, s);
    if (o.bg || o.line) recBox(g, -w / 2, -h / 2, w / 2, h / 2, '[chip] ' + text);
    if (o.bg) { if (o.shadow !== false) { rr(g, -w / 2 + 6, -h / 2 + 9, w, h, o.r == null ? h * .26 : o.r); g.fillStyle = 'rgba(0,0,0,.35)'; g.fill(); } rr(g, -w / 2, -h / 2, w, h, o.r == null ? h * .26 : o.r); g.fillStyle = o.bg; g.fill(); }
    if (o.line) { rr(g, -w / 2, -h / 2, w, h, o.r == null ? h * .26 : o.r); g.strokeStyle = o.line; g.lineWidth = o.lw || 3; g.stroke(); }
    g.fillStyle = o.fg || (o.bg ? BG : CREAM); g.textAlign = 'center'; g.textBaseline = 'middle';
    font(g, px, o.wt, o.fam, o.st);
    CHIPBOX = (o.bg || o.line) && LBL ? xbox(g, -w / 2, -h / 2, w / 2, h / 2) : null;
    g.fillText(text, 0, px * .04); CHIPBOX = null; g.restore(); ls(g, 0);
    return w;
  }
  function txt(g, text, x, y, px, col, align, wt, fam, maxw, a, minpx, st) {
    a = a == null ? 1 : a; if (a <= 0) return;
    g.save(); g.globalAlpha *= clamp(a, 0, 1); font(g, px, wt || 900, fam, st); ls(g, 0);
    while (maxw && g.measureText(text).width > maxw && px > (minpx || 36)) { px -= 2; font(g, px, wt || 900, fam, st); }
    if (OVER && !EXITING && g.globalAlpha >= .05) { var ow = g.measureText(text).width; if (maxw && ow > maxw + 1) OVER.push({ t: CURT, text: text, why: 'wider than its box ' + Math.round(ow) + ' > ' + Math.round(maxw) }); }
    g.fillStyle = col || CREAM; g.textAlign = align || 'center'; g.textBaseline = 'middle';
    g.fillText(text, x, y); g.restore();
  }
  function tw(g, text, px, wt, st, fam) { font(g, px, wt || 900, fam || DISP, st || 'condensed'); return g.measureText(text).width; }
  /* quiet tags (RE-CREATED, FICTIONAL BANK, MADE-UP ADDRESSES): an outline, never coral, ≥ 36 px */
  function tag(g, text, x, y, a, rot, maxw, col, bg, px) { chip(g, text, x, y, { px: px || 36, wt: 700, fam: MONO, line: col || CREAM, lw: 3, fg: col || CREAM, a: a, rot: rot == null ? .01 : rot, shadow: false, bg: bg || 'rgba(16,22,28,.9)', maxw: maxw || 820 }); }
  function onprop(fn) { var o = ONPROP; ONPROP = true; fn(); ONPROP = o; }
  function peelT(g, x0, y1, eo) { g.translate(x0, y1); g.rotate(-.08 * eo); g.translate(-x0, -y1); g.translate(-70 * eo, 50 * eo); g.globalAlpha *= 1 - eo; }
  function quiet(fn, cond) { var ex = EXITING; if (cond) EXITING = true; fn(); EXITING = ex; }

  /* ---------- the rubber stamp: worn ink (seeded speckle), slammed; condensed caps ---------- */
  var STEX = {};
  function stampTex(text, col, px, speck, fill) {
    speck = speck == null ? 1 : speck;
    var key = text + col + px + speck + (fill || ''); if (STEX[key]) return STEX[key];
    var m = mk(4, 4).getContext('2d'); font(m, px, 900, DISP, 'extra-condensed'); ls(m, 2);
    var TL = text.split('\n'), lw = Math.max.apply(null, TL.map(function (s) { return m.measureText(s).width; })), pad = px * .3, h = px * (1.05 * TL.length + .2), w = lw + pad * 2, c = mk(Math.ceil(w + 16), Math.ceil(h + 16)), g = c.getContext('2d');
    g.translate(8, 8); g.strokeStyle = col; g.fillStyle = col;
    g.lineWidth = Math.max(4, px * .085); rr(g, 2, 2, w - 4, h - 4, px * .14); g.stroke();
    g.lineWidth = Math.max(2, px * .03); rr(g, px * .14, px * .14, w - px * .28, h - px * .28, px * .08); g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'middle'; font(g, px, 900, DISP, 'extra-condensed'); ls(g, 2); TL.forEach(function (s, i) { g.fillText(s, w / 2, h / 2 + px * .05 + (i - (TL.length - 1) / 2) * px * 1.02); });
    var r = mulberry(strHash(key)), n = Math.floor(w * h / 140 * speck);
    g.globalCompositeOperation = 'destination-out';
    for (var i = 0; i < n; i++) { g.globalAlpha = .3 + r() * .6; g.beginPath(); g.arc(r() * w, r() * h, .6 + r() * 1.7, 0, 6.283); g.fill(); }
    if (fill) { g.globalAlpha = 1; g.globalCompositeOperation = 'destination-over'; g.fillStyle = fill; rr(g, 2, 2, w - 4, h - 4, px * .14); g.fill(); }   /* opaque paper under the worn ink: a screenshot keeps it legible */
    c.w = w + 16; c.h = h + 16; c.lines = TL; c.px = px; STEX[key] = c; return c;
  }
  function stamp(g, text, x, y, t, t0, px, col, rot, speck, fill) {
    if (t < t0) return;
    var c = stampTex(text, col, px, speck, fill);
    var k = eout(seg(t, t0, t0 + .1)), s = lerp(1.3, 1, k);
    g.save(); g.translate(x, y); g.rotate(rot == null ? -.05 : rot); g.scale(s, s);
    var oldP = ONPROP; ONPROP = true;
    if (k >= 1) recBox(g, -c.w / 2, -c.h / 2, c.w / 2, c.h / 2, text.replace(/\n/g, ' '));
    c.lines.forEach(function (s2, i) { var ly = (i - (c.lines.length - 1) / 2) * c.px * 1.02; seen(g, s2, xbox(g, -c.w / 2, ly - c.px * .55, c.w / 2, ly + c.px * .55)); });
    g.drawImage(c, -c.w / 2, -c.h / 2); ONPROP = oldP; g.restore();
  }

  /* =====================================================================================================
     PAPER
     ===================================================================================================== */
  function grainIn(g, x0, y0, w, h, seed, k) {
    var r = mulberry(seed), n = Math.floor(w * h / 160);
    g.save(); g.clip();
    for (var i = 0; i < n; i++) { g.fillStyle = r() < .5 ? 'rgba(0,0,0,' + (.09 * (k || 1)) + ')' : 'rgba(255,255,255,' + (.10 * (k || 1)) + ')'; g.fillRect(x0 + r() * w, y0 + r() * h, 1.6 + r() * 1.8, 1.6 + r() * 1.8); }
    g.restore();
  }
  function sheet(g, x0, y0, x1, y1, seed, col, name) {
    g.fillStyle = 'rgba(0,0,0,.38)'; g.fillRect(x0 + 8, y0 + 11, x1 - x0 - 8, y1 - y0 - 11);
    g.fillStyle = col || PAPER; cut(g, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], mulberry(seed), 1.3);
    g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); grainIn(g, x0, y0, x1 - x0, y1 - y0, seed + 1, .9);
    prop(g, name || 'sheet', x0, y0, x1, y1);
  }
  /* a clipping of a source page: opaque paper, the quote line by line, the credit, RE-CREATED; `inn` slides it in from the
     right, `out` peels it off to the left (it lifts, tilts and drops) */
  function qplate(g, x0, y0, w, lines, px, credit, seed, inn, out, lineA) {
    if (inn <= 0 || out >= 1) return 0;
    var ex0 = EXITING, lh = px * 1.12, h = 26 + lines.length * lh + 58;
    var ei = eout(clamp(inn, 0, 1)), eo = eio(clamp(out, 0, 1));
    g.save();
    if (ei < 1) { g.translate(110 * (1 - ei), 0); g.globalAlpha *= seg(ei, 0, .7); EXITING = true; }
    if (eo > 0) { EXITING = true; g.translate(x0, y0 + h); g.rotate(-.08 * eo); g.translate(-x0, -(y0 + h)); g.translate(-60 * eo, 50 * eo); g.globalAlpha *= 1 - eo; }
    sheet(g, x0, y0, x0 + w, y0 + h, seed, PAPER, 'clipping');
    onprop(function () {
      lines.forEach(function (L, i) { txt(g, L, x0 + 28, y0 + 20 + lh * (i + .5), px, INK, 'left', 900, DISP, w - 56, lineA == null ? 1 : lineA, 40, 'condensed'); });
      txt(g, credit, x0 + 28, y0 + h - 32, 36, '#5d564c', 'left', 800, DISP, w - 300, 1, 36, 'condensed');
    });
    EXITING = ex0; g.restore();
    return h;
  }
  function slapCard(g, text, x, y, t, t0, px, maxw, dark) {
    if (t < t0 - .08) return;
    var k = eout(seg(t, t0 - .08, t0)), sc = lerp(1.3, 1, k), ex = EXITING; if (k < 1) EXITING = true;
    chip(g, text, x, y - 20 * (1 - k), { px: px || 52, wt: 900, bg: dark ? INK : CREAM, fg: dark ? CREAM : INK, line: dark ? CREAM : null, lw: 4, r: 16, st: 'condensed', rot: .015, s: sc, a: seg(t, t0 - .08, t0 - .05), maxw: maxw || 820 });
    EXITING = ex;
  }
  /* a slapped card that peels off later and pulses on a hit */
  function card(g, text, x, y, t, t0, t1, px, maxw, hit, dark) {
    if (t < t0 - .08) return;
    var eo = t1 == null ? 0 : eio(seg(t, t1, t1 + .16)); if (eo >= 1) return;
    var ex = EXITING; if (eo > 0) EXITING = true;
    g.save(); peelT(g, x - 150, y + 40, eo);
    if (hit != null) { var pk = .05 * Math.sin(Math.PI * seg(t, hit - .02, hit + .16)); g.translate(x, y); g.scale(1 + pk, 1 + pk); g.translate(-x, -y); }
    slapCard(g, text, x, y, t, t0, px, maxw, dark);
    g.restore(); EXITING = ex;
  }
  function mixc(a, b, k) { return 'rgb(' + [0, 1, 2].map(function (i) { return Math.round(lerp(a[i], b[i], clamp(k, 0, 1))); }).join(',') + ')'; }
  function hex(c) { return [parseInt(c.substr(1, 2), 16), parseInt(c.substr(3, 2), 16), parseInt(c.substr(5, 2), 16)]; }
  function mixT(A, B, k) { return A.map(function (a, i) { return a.map(function (v, j) { return lerp(v, B[i][j], clamp(k, 0, 1)); }); }); }
  function rgbs(a) { return 'rgb(' + a.map(Math.round).join(',') + ')'; }
  var GRAIN = null, SHEETS = null;
  function mkGrain() {
    var c = mk(W + 300, H + 300), g = c.getContext('2d'), r = mulberry(613);
    g.beginPath(); g.rect(0, 0, c.width, c.height); grainIn(g, 0, 0, c.width, c.height, 612, .7);
    g.lineCap = 'round'; g.lineWidth = 1.5;
    for (var i = 0; i < 520; i++) { var x = r() * c.width, y = r() * c.height, a = r() * 6.283, l = 10 + r() * 26; g.strokeStyle = r() < .5 ? 'rgba(255,240,220,.05)' : 'rgba(0,0,0,.07)'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + .5) * l * .5, y + Math.sin(a + .5) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    GRAIN = c;
    function torn(pts, seed) {
      var r2 = mulberry(seed), out = [];
      for (var i = 0; i < pts.length; i++) { var p = pts[i], q = pts[(i + 1) % pts.length], n = Math.max(2, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 22)); for (var j = 0; j < n; j++) out.push([lerp(p[0], q[0], j / n) + (r2() - .5) * 8, lerp(p[1], q[1], j / n) + (r2() - .5) * 8]); }
      return out;
    }
    SHEETS = [
      { p: torn([[-200, 1300], [420, 1370], [1300, 1260], [1300, 2300], [-200, 2300]], 621), d: [14, .13, 0] },
      { p: torn([[-200, -100], [200, -100], [110, 860], [-200, 980]], 622), d: [10, .17, 1.3] },
      { p: torn([[1300, 100], [900, 220], [960, 1040], [1300, 1120]], 623), d: [12, .11, 2.4] }
    ];
  }
  /* loop-periodic life (period = the film): k whole cycles per loop, so the last frame flows into frame 0 */
  function lp(t, k, ph) { return Math.sin(6.2832 * (k * t / TEND + (ph || 0))); }
  /* paper scraps drifting in the ground (texture, no words), each on its own whole-number cycle */
  var SCRAPS = null;
  function scraps(g, T) {
    if (!SCRAPS) { var r = mulberry(77); SCRAPS = []; for (var i = 0; i < 9; i++) SCRAPS.push({ x: 60 + r() * 960, y: 380 + r() * 1300, w: 50 + r() * 70, h: 30 + r() * 40, kx: 1 + (i % 3), ky: 2 + (i % 2), ph: r(), ax: 90 + r() * 80, ay: 110 + r() * 90, seed: 7700 + i, light: r() < .5 }); }
    var t = CURT;
    SCRAPS.forEach(function (sc) {
      var x = sc.x + sc.ax * lp(t, sc.kx, sc.ph), y = sc.y + sc.ay * lp(t, sc.ky, sc.ph + .3), a = .5 * lp(t, sc.kx + 1, sc.ph + .6);
      g.save(); g.translate(x, y); g.rotate(a);
      g.fillStyle = 'rgba(0,0,0,.22)'; rr(g, -sc.w / 2 + 5, -sc.h / 2 + 8, sc.w, sc.h, 4); g.fill();
      g.fillStyle = rgbs(T[1].map(function (v) { return Math.min(255, v * (sc.light ? 1.45 : 1.2) + 10); })); cut(g, [[-sc.w / 2, -sc.h / 2], [sc.w / 2, -sc.h / 2], [sc.w / 2, sc.h / 2], [-sc.w / 2, sc.h / 2]], mulberry(sc.seed), 3);
      g.restore();
    });
  }
  function paperBg(g, ct, T) {
    if (!GRAIN) mkGrain();
    g.fillStyle = rgbs(T[0]); g.fillRect(-400, -300, W + 800, H + 600);
    SHEETS.forEach(function (sh) {
      g.save(); g.translate(sh.d[0] * Math.sin(ct * sh.d[1] + sh.d[2]), sh.d[0] * .6 * Math.cos(ct * sh.d[1] * .8 + sh.d[2]));
      g.save(); g.translate(5, 9); g.fillStyle = 'rgba(0,0,0,.22)'; poly(g, sh.p); g.fill(); g.restore();
      g.fillStyle = rgbs(T[1]); poly(g, sh.p); g.fill();
      g.restore();
    });
    /* a quiet floor under the safe box (y 1452 down, where TikTok's caption sits): a darker torn paper band, faint lines */
    scraps(g, T);
    desk(g, ct);
    g.drawImage(GRAIN, -150, -150);
  }
  var FLOORP = null;
  /* the desk under the stage (y 1452 down, under TikTok's caption): kraft board, wood lines, a pencil rolling, all
     loop-periodic in ct so the seam and the wipes stay continuous */
  function desk(g, ct) {
    var ph = 6.2832 * ct / TEND;
    if (!FLOORP) { var fr = mulberry(41); FLOORP = [[-60, H + 60]]; for (var fx = -60; fx <= W + 60; fx += 30) FLOORP.push([fx, 1452 + (fr() - .5) * 10]); FLOORP.push([W + 60, H + 60]); }
    g.save();
    g.save(); g.translate(0, -8); g.fillStyle = 'rgba(0,0,0,.35)'; poly(g, FLOORP); g.fill(); g.restore();
    g.fillStyle = '#7a6347'; poly(g, FLOORP); g.fill();
    g.save(); poly(g, FLOORP); g.clip();
    var r = mulberry(4242);
    for (var i = 0; i < 16; i++) { var y = 1480 + i * 28 + r() * 10, amp = 3 + r() * 5, k = .004 + r() * .006, o = r() * 6;
      g.strokeStyle = i % 3 ? 'rgba(52,38,24,.28)' : 'rgba(210,180,140,.16)'; g.lineWidth = 2 + r() * 3; g.beginPath();
      for (var x = -20; x <= W + 20; x += 30) { var yy = y + amp * Math.sin(x * k + o + .3 * Math.sin(ph + i)); if (x < -10) g.moveTo(x, yy); else g.lineTo(x, yy); } g.stroke(); }
    g.beginPath(); g.rect(0, 1452, W, H - 1452); grainIn(g, 0, 1452, W, H - 1452, 4343, 1.1);
    /* a pencil, rolling a little on the desk */
    var px = 640 + 150 * Math.sin(3 * ph), rot = -.16 + .04 * Math.sin(3 * ph), py = 1640 + 30 * Math.sin(3 * ph + .8);
    g.save(); g.translate(px, py); g.rotate(rot);
    g.fillStyle = 'rgba(0,0,0,.3)'; rr(g, -150 + 6, -12 + 9, 300, 24, 4); g.fill();
    g.fillStyle = '#5f8f8a'; g.fillRect(-150, -12, 260, 24);
    /* the facets roll with it */
    g.save(); g.beginPath(); g.rect(-150, -12, 260, 24); g.clip();
    for (var fk = 0; fk < 3; fk++) { var fy = -12 + (((fk * 8 + px * .35) % 24) + 24) % 24; g.fillStyle = fk === 1 ? 'rgba(255,255,255,.14)' : 'rgba(0,0,0,.16)'; g.fillRect(-150, fy, 260, 5); }
    g.restore();
    g.fillStyle = '#e8d3b0'; poly(g, [[110, -12], [150, 0], [110, 12]]); g.fill();
    g.fillStyle = INK; poly(g, [[140, -4], [152, 0], [140, 4]]); g.fill();
    g.fillStyle = '#b9b1a3'; g.fillRect(-170, -12, 22, 24); g.fillStyle = '#c96f5c'; g.fillRect(-190, -12, 22, 24);
    g.restore();
    g.restore(); g.restore();
  }

  /* a clipping with per-line alpha, bullets and underlines: L = [{s, a, ind, dot, ul: [from, to, k]}]; `inn`/`out` like qplate */
  function clip2(g, x0, y0, w, L, px, credit, seed, inn, out, hk) {
    if (inn <= 0 || out >= 1) return 0;
    var ex0 = EXITING, lh = px * 1.12, n = hk == null ? L.length : hk, h = 26 + n * lh + 58;
    var ei = eout(clamp(inn, 0, 1)), eo = eio(clamp(out, 0, 1));
    g.save();
    if (ei < 1) { g.translate(110 * (1 - ei), 0); g.globalAlpha *= seg(ei, 0, .7); EXITING = true; }
    if (eo > 0) { EXITING = true; g.translate(x0, y0 + h); g.rotate(-.08 * eo); g.translate(-x0, -(y0 + h)); g.translate(-60 * eo, 50 * eo); g.globalAlpha *= 1 - eo; }
    sheet(g, x0, y0, x0 + w, y0 + h, seed, PAPER, 'clipping');
    g.save(); g.beginPath(); g.rect(x0, y0, w, h - 50); g.clip();
    onprop(function () {
      L.forEach(function (Ln, i) {
        var a = Ln.a == null ? 1 : Ln.a; if (a <= 0) return;
        var y = y0 + 20 + lh * (i + .5), x = x0 + 28 + (Ln.ind || 0);
        if (Ln.dot) { g.save(); g.globalAlpha *= a; g.fillStyle = INK; el(g, x0 + 34, y, 7, 7); g.restore(); }
        if (Ln.hl > 0) { font(g, px, 900, DISP, 'condensed'); var hw = g.measureText(Ln.s).width; g.save(); g.globalAlpha *= a * Ln.hl; g.fillStyle = HL; rr(g, x - 8, y - px * .62, hw + 16, px * 1.18, 8); g.fill(); g.restore(); }
        txt(g, Ln.s, x, y, px, INK, 'left', 900, DISP, w - 56 - (Ln.ind || 0), a, 36, 'condensed');
        if (Ln.ul && Ln.ul[2] > 0) {
          font(g, px, 900, DISP, 'condensed'); var full = g.measureText(Ln.s).width, sc = Math.min(1, (w - 56 - (Ln.ind || 0)) / full);
          var ux0 = x + g.measureText(Ln.s.slice(0, Ln.ul[0])).width * sc, ux1 = x + g.measureText(Ln.s.slice(0, Ln.ul[1])).width * sc;
          g.save(); g.globalAlpha *= a; g.strokeStyle = INK; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(ux0, y + px * .52); g.lineTo(lerp(ux0, ux1, clamp(Ln.ul[2], 0, 1)), y + px * .52 + 2); g.stroke(); g.restore();
        }
      });
    });
    g.restore();
    onprop(function () { txt(g, credit, x0 + 28, y0 + h - 32, 34, '#5d564c', 'left', 800, DISP, w - 300, 1, 34, 'condensed'); });
    EXITING = ex0; g.restore();
    return h;
  }
  function jpath(g, P, seed, amp) {
    var r = mulberry(seed); g.beginPath();
    P.forEach(function (p, i) { var x = p[0] + (r() - .5) * amp, y = p[1] + (r() - .5) * amp; if (i) g.lineTo(x, y); else g.moveTo(x, y); });
    g.closePath();
  }
  function ptsEl(cx, cy, rx, ry, rot) { var P = [], n = Math.max(14, Math.round((rx + ry) / 5)), c = Math.cos(rot || 0), sn = Math.sin(rot || 0); for (var i = 0; i < n; i++) { var a = i / n * 6.2832, x = rx * Math.cos(a), y = ry * Math.sin(a); P.push([cx + x * c - y * sn, cy + x * sn + y * c]); } return P; }
  function ptsRR(x, y, w, h, rad) {
    rad = Math.min(rad, w / 2, h / 2); var P = [], C = [[x + w - rad, y + rad, -1.5708], [x + w - rad, y + h - rad, 0], [x + rad, y + h - rad, 1.5708], [x + rad, y + rad, 3.1416]];
    C.forEach(function (c) { for (var i = 0; i <= 4; i++) { var a = c[2] + i / 4 * 1.5708; P.push([c[0] + rad * Math.cos(a), c[1] + rad * Math.sin(a)]); } });
    var Q = []; P.forEach(function (p, i) { var q = P[(i + 1) % P.length], n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 16)); for (var k = 0; k < n; k++) Q.push([lerp(p[0], q[0], k / n), lerp(p[1], q[1], k / n)]); });
    return Q;
  }
  function piece(g, P, col, seed, amp, sh) {
    if (sh !== 0) { g.save(); g.translate(sh == null ? 3 : sh, (sh == null ? 3 : sh) * 1.5); g.fillStyle = 'rgba(20,14,10,.32)'; jpath(g, P, seed, amp == null ? 3 : amp); g.fill(); g.restore(); }
    g.fillStyle = col; jpath(g, P, seed, amp == null ? 3 : amp); g.fill();
  }
  /* a source clipping: opaque paper, the quote line by line, the credit on its own ink tab (≥ 40 px); `inn` slides it
     in from the right, `out` peels it; ul = [line, fromChar, toChar, k] inks an underline */
  function plate(g, x0, y0, w, lines, px, credit, seed, inn, out, ul) {
    if (inn <= 0 || out >= 1) return 0;
    var ex0 = EXITING, lh = px * 1.12, th = credit.length * 46 + 20, h = 22 + lines.length * lh + 14 + th + 14;
    var ei = eout(clamp(inn, 0, 1)), eo = eio(clamp(out, 0, 1));
    g.save();
    if (ei < 1) { g.translate(110 * (1 - ei), 0); g.globalAlpha *= seg(ei, 0, .7); EXITING = true; }
    if (eo > 0) { EXITING = true; peelT(g, x0, y0 + h, eo); }
    sheet(g, x0, y0, x0 + w, y0 + h, seed, PAPER, 'plate');
    onprop(function () {
      lines.forEach(function (L, i) {
        var y = y0 + 22 + lh * (i + .5);
        txt(g, L, x0 + 24, y, px, INK, 'left', 900, DISP, w - 48, 1, px >= 48 ? 46 : 36, 'condensed');
        if (ul && ul[0] === i && ul[3] > 0) {
          font(g, px, 900, DISP, 'condensed'); var full = g.measureText(L).width, sc = Math.min(1, (w - 48) / full);
          var ux0 = x0 + 24 + g.measureText(L.slice(0, ul[1])).width * sc, ux1 = x0 + 24 + g.measureText(L.slice(0, ul[2])).width * sc;
          g.save(); g.strokeStyle = INK; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(ux0, y + px * .52); g.lineTo(lerp(ux0, ux1, clamp(ul[3], 0, 1)), y + px * .52 + 2); g.stroke(); g.restore();
        }
      });
      var ty = y0 + h - 14 - th;
      g.fillStyle = INK; rr(g, x0 + 14, ty, w - 28, th, 10); g.fill();
      credit.forEach(function (c, i) { txt(g, c, x0 + w / 2, ty + 33 + i * 46, 40, CREAM, 'center', 900, DISP, w - 60, 1, 40, 'condensed'); });
    });
    EXITING = ex0; g.restore();
    return h;
  }
  /* a plate whose underlines can run over several lines: ul = [[line, fromChar, toChar, k], …] */
  function plateU(g, x0, y0, w, lines, px, credit, seed, inn, out, uls) {
    var h = plate(g, x0, y0, w, lines, px, credit, seed, inn, out);
    if (!h || !uls) return h;
    var eo = eio(clamp(out, 0, 1)), ei = eout(clamp(inn, 0, 1)), lh = px * 1.12;
    g.save(); if (ei < 1) { g.translate(110 * (1 - ei), 0); g.globalAlpha *= seg(ei, 0, .7); } if (eo > 0) peelT(g, x0, y0 + h, eo);
    uls.forEach(function (ul) {
      if (ul[3] <= 0) return;
      var L = lines[ul[0]], y = y0 + 22 + lh * (ul[0] + .5);
      font(g, px, 900, DISP, 'condensed'); var full = g.measureText(L).width, sc = Math.min(1, (w - 48) / full);
      var ux0 = x0 + 24 + g.measureText(L.slice(0, ul[1])).width * sc, ux1 = x0 + 24 + g.measureText(L.slice(0, ul[2])).width * sc;
      g.strokeStyle = INK; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(ux0, y + px * .52); g.lineTo(lerp(ux0, ux1, clamp(ul[3], 0, 1)), y + px * .52 + 2); g.stroke();
    });
    g.restore();
    return h;
  }
  function plateH(n, px, nc) { return 22 + n * px * 1.12 + 14 + nc * 46 + 20 + 14; }
  /* a dark sticky note with one or two lines (time cards) */
  function note(g, L, x, y, a, rot, w) {
    if (a <= 0) return;
    w = w || 250; var h = 40 + L.length * 54;
    g.save(); g.translate(x, y); g.rotate(rot || .04); g.globalAlpha *= a;
    g.fillStyle = 'rgba(0,0,0,.4)'; rr(g, -w / 2 + 7, -h / 2 + 9, w, h, 10); g.fill();
    g.fillStyle = INK; rr(g, -w / 2, -h / 2, w, h, 10); g.fill();
    onprop(function () { L.forEach(function (s, i) { txt(g, s, 0, -h / 2 + 46 + i * 54, 50, i === L.length - 1 ? HL : CREAM, 'center', 900, DISP, w - 30, 1, 40, 'condensed'); }); });
    g.restore();
  }
  /* a two-line cream chip (our tags), centre (x, y) */
  function chip2(g, L, x, y, o) {
    o = o || {}; var px = o.px || 46, w = o.w || 250, SB = o.sub ? [].concat(o.sub) : [], sp = o.subpx || 36, sh = sp + 4, h = 22 + L.length * px * 1.08 + (SB.length ? 14 + sh * SB.length : 0), a = o.a == null ? 1 : o.a; if (a <= 0) return;
    g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); if (o.s) g.scale(o.s, o.s); g.globalAlpha *= a;
    recBox(g, -w / 2, -h / 2, w / 2, h / 2, '[chip2] ' + L.join(' '));
    g.fillStyle = 'rgba(0,0,0,.35)'; rr(g, -w / 2 + 6, -h / 2 + 9, w, h, 14); g.fill();
    g.fillStyle = o.bg || CREAM; rr(g, -w / 2, -h / 2, w, h, 14); g.fill();
    if (o.line) { g.strokeStyle = o.line; g.lineWidth = 4; rr(g, -w / 2, -h / 2, w, h, 14); g.stroke(); }
    var cb = LBL ? xbox(g, -w / 2, -h / 2, w / 2, h / 2) : null;
    L.forEach(function (s, i) { CHIPBOX = cb; txt(g, s, 0, -h / 2 + 11 + px * 1.08 * (i + .5), px, o.fg || INK, 'center', 900, DISP, w - 24, 1, 36, o.st || 'condensed'); CHIPBOX = null; });
    if (SB.length) { var sy = h / 2 - 12 - sh * SB.length; g.fillStyle = 'rgba(33,29,38,.25)'; g.fillRect(-w / 2 + 14, sy - 4, w - 28, 3); SB.forEach(function (s2, j) { CHIPBOX = cb; txt(g, s2, 0, sy + sh / 2 + 2 + sh * j, sp, o.fg || INK, 'center', 900, DISP, w - 20, 1, 36, o.subst || 'extra-condensed'); CHIPBOX = null; }); }
    g.restore();
  }
  /* a hand scribble that reads as fine print (never fake words) */
  function scribble(g, x0, y, w, seed, lw, col) {
    var r = mulberry(seed), x = x0;
    g.strokeStyle = col || '#8f877b'; g.lineWidth = lw || 3; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x, y);
    while (x < x0 + w) { var st = 6 + r() * 6; x += st; g.lineTo(x, y + (r() - .5) * 9 - (r() < .2 ? 5 : 0)); if (r() < .08) { x += 10 + r() * 14; g.moveTo(x, y); } }
    g.stroke();
  }
  /* a "?" drawn as a glyph shape: a mark, not a read (kept out of readcheck) */
  function qmark(g, x, y, px, col, a, rot, sc) {
    if (a <= 0) return;
    var nr = NOREC; NOREC = true;
    g.save(); g.translate(x, y); g.rotate(rot || 0); g.scale(sc || 1, sc || 1); g.globalAlpha *= clamp(a, 0, 1);
    onprop(function () { txt(g, '?', 7, 9, px, 'rgba(0,0,0,.38)', 'center', 900, DISP, 0, 1, 40, 'condensed'); txt(g, '?', 0, 0, px, col, 'center', 900, DISP, 0, 1, 40, 'condensed'); });
    g.restore(); NOREC = nr;
  }
  /* =====================================================================================================
     THE BATTERY ICON (the native move). Local coords: body w × h centred at 0,0, the nub on the right (+x). o.level 0..1
     fill length; o.ink 0..1 how much of the fill is yellow (left to right); o.peel 0..1 the yellow strip lifts and falls
     along o.pv = [dx, dy, rot] (local); o.fa fill alpha; o.bolt 0..1 a charging bolt; o.rim the paper outline colour.
     ===================================================================================================== */
  var YEL = '#ffc927', FILLC = '#e9e1d2';
  function batt(g, w, h, o) {
    o = o || {};
    var r = h * .26, th = Math.max(5, h * .085), gap = Math.max(4, h * .06), nw = Math.max(6, h * .13), nh = h * .38, nx = w / 2 + Math.max(3, h * .05);
    g.fillStyle = 'rgba(0,0,0,.4)'; rr(g, -w / 2 + h * .03, -h / 2 + h * .045, w, h, r); g.fill(); rr(g, nx + h * .03, -nh / 2 + h * .045, nw, nh, nw * .45); g.fill();
    g.fillStyle = o.rim || CREAM; rr(g, -w / 2, -h / 2, w, h, r); g.fill();
    if (h > 120) { rr(g, -w / 2, -h / 2, w, h, r); grainIn(g, -w / 2, -h / 2, w, h, 9701, .7); }
    g.fillStyle = o.rim || CREAM; rr(g, nx, -nh / 2, nw, nh, nw * .45); g.fill();
    g.fillStyle = o.inner || '#141a23'; rr(g, -w / 2 + th, -h / 2 + th, w - 2 * th, h - 2 * th, r - th * .8); g.fill();
    var fx0 = -w / 2 + th + gap, fw = w - 2 * (th + gap), fh = h - 2 * (th + gap), fy0 = -h / 2 + th + gap, L = clamp(o.level || 0, 0, 1), rf = Math.max(2, r - th - gap * .6);
    var fa = o.fa == null ? 1 : o.fa;
    if (L > 0 && fa > 0) {
      g.save(); g.globalAlpha *= fa;
      g.fillStyle = FILLC; rr(g, fx0, fy0, Math.max(fw * L, rf * 1.2), fh, rf); g.fill();
      var ink = clamp(o.ink || 0, 0, 1), pe = clamp(o.peel || 0, 0, 1);
      if (ink > 0 && pe < 1) {
        var yw = Math.max(fw * L * ink, Math.min(fw * L, rf * 1.2));
        g.save();
        var lip = 0;
        if (pe > 0) {
          /* like tape: the free end curls up and back about the far end (0..45 %), then the strip lets go and drops along pv */
          var pv = o.pv || [0, 300, .5], e1 = eio(clamp(pe / .45, 0, 1)), e2 = clamp((pe - .45) / .55, 0, 1), e2e = e2 * e2;
          g.translate(fx0 + pv[0] * e2e, pv[1] * e2e - 40 * Math.sin(Math.PI * e2)); g.rotate(-.3 * e1 + pv[2] * e2); g.scale(1 - .12 * e1, 1 - .16 * e1); g.translate(-fx0, 0);
          lip = Math.min(yw * .4, 90 * (h / 390) * e1 * (1 - .4 * e2));
          g.fillStyle = 'rgba(0,0,0,' + (.4 * Math.sin(Math.PI * clamp(pe * 1.2, 0, 1))) + ')'; rr(g, fx0 + 10, fy0 + 18, yw, fh, rf); g.fill();
        }
        g.fillStyle = YEL; rr(g, fx0, fy0, yw - lip * .5, fh, rf); g.fill();
        if (h > 120) { rr(g, fx0, fy0, yw - lip * .5, fh, rf); grainIn(g, fx0, fy0, yw, fh, 9702, .6); }
        if (lip > 1) { g.fillStyle = '#c99a12'; rr(g, fx0 + yw - lip, fy0 - 6, lip, fh + 12, Math.min(rf, lip / 2)); g.fill(); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(fx0 + yw - lip * .55, fy0 - 6, Math.max(2, lip * .12), fh + 12); }
        g.restore();
      }
      g.restore();
    }
    if (o.bolt > 0) {
      g.save(); g.globalAlpha *= clamp(o.bolt, 0, 1); var bs = h / 100;
      g.fillStyle = 'rgba(0,0,0,.35)'; poly(g, [[6 * bs + 3, -34 * bs + 4], [-14 * bs + 3, 6 * bs + 4], [0 + 3, 6 * bs + 4], [-6 * bs + 3, 34 * bs + 4], [14 * bs + 3, -6 * bs + 4], [0 + 3, -6 * bs + 4]]); g.fill();
      g.fillStyle = o.boltc || INK; poly(g, [[6 * bs, -34 * bs], [-14 * bs, 6 * bs], [0, 6 * bs], [-6 * bs, 34 * bs], [14 * bs, -6 * bs], [0, -6 * bs]]); g.fill();
      g.restore();
    }
  }
  /* the fill's local geometry (for ticks and digits): [x0, length] along the body */
  function fillGeo(w, h) { var th = Math.max(5, h * .085), gap = Math.max(4, h * .06); return [-w / 2 + th + gap, w - 2 * (th + gap)]; }

  /* =====================================================================================================
     PROPS (cut paper, no people, no hands, no logos)
     ===================================================================================================== */
  /* the portrait phone: generic (round punch-hole, no notch, no logo), local 400 × 720. o.screen draws the screen;
     o.batt = {level, ink, bolt} for the status-bar icon; o.pct the status-bar number; o.dim 0..1 darkens the screen */
  var PW = 400, PH = 720;
  function phoneP(g, P, o) {
    o = o || {};
    g.save(); g.translate(P.x, P.y); g.rotate(P.rot || 0); g.scale(P.s, P.s);
    g.fillStyle = 'rgba(0,0,0,.42)'; rr(g, -PW / 2 + 12, -PH / 2 + 16, PW, PH, 60); g.fill();
    g.fillStyle = '#2a2f38'; rr(g, -PW / 2, -PH / 2, PW, PH, 60); g.fill();
    rr(g, -PW / 2, -PH / 2, PW, PH, 60); grainIn(g, -PW / 2, -PH / 2, PW, PH, 9601, .8);
    g.strokeStyle = 'rgba(244,237,224,.35)'; g.lineWidth = 4; rr(g, -PW / 2, -PH / 2, PW, PH, 60); g.stroke();
    prop(g, o.name || 'phone', -PW / 2, -PH / 2, PW / 2, PH / 2);
    var sx0 = -PW / 2 + 16, sy0 = -PH / 2 + 16, sw = PW - 32, sh = PH - 32;
    g.fillStyle = '#0c0f13'; rr(g, sx0, sy0, sw, sh, 46); g.fill();
    g.save(); rr(g, sx0, sy0, sw, sh, 46); g.clip();
    if (o.screen) onprop(function () { o.screen(g, sx0, sy0, sw, sh); });
    if (o.dim > 0) { g.fillStyle = 'rgba(0,0,0,' + (.42 * clamp(o.dim, 0, 1)) + ')'; g.fillRect(sx0, sy0, sw, sh); }
    /* the status bar: the battery icon and its number, nothing else */
    g.fillStyle = 'rgba(12,15,19,.8)'; g.fillRect(sx0, sy0, sw, 64);
    var B = o.batt || { level: .5 };
    g.save(); g.translate(sx0 + sw - 62, sy0 + 36); g.scale(1 + .25 * (o.bp || 0), 1 + .25 * (o.bp || 0)); batt(g, 64, 30, { level: B.level, ink: B.ink, fa: B.fa, bolt: B.bolt, boltc: INK }); g.restore();
    if (o.pct) onprop(function () { txt(g, o.pct, sx0 + sw - 106, sy0 + 37, 32, CREAM, 'right', 800, DISP, 0, 1, 30, 'condensed'); });
    g.restore();
    g.fillStyle = '#050608'; el(g, 0, -PH / 2 + 46, 12, 12);
    g.restore();
  }
  /* the landscape phone of frame 0 and the end card: body 720 × 360, a paper wallpaper and a big status icon on the
     right of its status bar (no numbers: frame 0 keeps its four words) */
  var PL = { x: 510, y: 1268, s: .85 }, GL = { x: 262, y: -118, w: 124, h: 56 };
  function phoneL(g, P, o) {
    o = o || {};
    g.save(); g.translate(P.x, P.y); g.rotate(P.rot || 0); g.scale(P.s, P.s);
    g.fillStyle = 'rgba(0,0,0,.42)'; rr(g, -360 + 14, -180 + 16, 720, 360, 60); g.fill();
    g.fillStyle = '#2a2f38'; rr(g, -360, -180, 720, 360, 60); g.fill();
    rr(g, -360, -180, 720, 360, 60); grainIn(g, -360, -180, 720, 360, 9602, .8);
    g.strokeStyle = 'rgba(244,237,224,.35)'; g.lineWidth = 4; rr(g, -360, -180, 720, 360, 60); g.stroke();
    prop(g, 'phone', -360, -180, 360, 180);
    var sx0 = -344, sy0 = -164, sw = 688, sh = 328;
    g.fillStyle = '#25384a'; rr(g, sx0, sy0, sw, sh, 46); g.fill();
    g.save(); rr(g, sx0, sy0, sw, sh, 46); g.clip();
    /* the wallpaper: torn paper hills, loop-periodic drift */
    var dr = 10 * lp(CURT, 2, .1);
    g.fillStyle = '#35566a'; poly(g, [[sx0, sy0 + 200], [sx0 + 180 + dr, sy0 + 130], [sx0 + 380, sy0 + 190], [sx0 + 560 - dr, sy0 + 120], [sx0 + sw, sy0 + 170], [sx0 + sw, sy0 + sh], [sx0, sy0 + sh]]); g.fill();
    g.fillStyle = '#4f7a7c'; poly(g, [[sx0, sy0 + 260], [sx0 + 240 - dr, sy0 + 210], [sx0 + 470, sy0 + 268], [sx0 + sw, sy0 + 222], [sx0 + sw, sy0 + sh], [sx0, sy0 + sh]]); g.fill();
    g.fillStyle = 'rgba(244,237,224,.85)'; el(g, sx0 + 560 + dr, sy0 + 150, 26, 26);
    g.fillStyle = 'rgba(12,15,19,.82)'; g.fillRect(sx0, sy0, sw, 96);
    g.save(); g.translate(GL.x, GL.y); var bp = 1 + .2 * (o.bp || 0); g.scale(bp, bp);
    batt(g, GL.w, GL.h, { level: o.level, ink: o.ink, fa: o.fa });
    g.restore();
    g.restore();
    g.fillStyle = '#050608'; el(g, -322, 0, 13, 13);
    g.restore();
  }
  /* a point in the landscape phone's local coords, on screen */
  function lpt(P, x, y) { var c = Math.cos(P.rot || 0), s = Math.sin(P.rot || 0); return [P.x + P.s * (x * c - y * s), P.y + P.s * (x * s + y * c)]; }
  function ipt(P, x, y) { var c = Math.cos(P.rot || 0), s = Math.sin(P.rot || 0); return [P.x + P.s * (x * c - y * s), P.y + P.s * (x * s + y * c)]; }
  /* the big icon at P (x, y, s, rot), body IW × IH */
  function bigIcon(g, P, w, h, o) {
    g.save(); g.translate(P.x, P.y); g.rotate(P.rot || 0); g.scale(P.s, P.s);
    prop(g, 'icon', -w / 2, -h / 2, w / 2 + h * .2, h / 2);
    batt(g, w, h, o);
    g.restore();
  }
  /* the magnifier cone: from the phone's status icon up to the big icon's lower corners (dashed cream edges, a faint
     yellow wash only while the icon is yellow) */
  function cone(g, Pp, Pi, w, h, a, fl, wash) {
    if (a <= 0) return;
    var g0 = lpt(Pp, GL.x - GL.w / 2, GL.y - GL.h / 2), g1 = lpt(Pp, GL.x + GL.w / 2, GL.y - GL.h / 2);
    var c0 = ipt(Pi, -w / 2, h / 2), c1 = ipt(Pi, w / 2, h / 2);
    g.save(); g.globalAlpha *= a;
    if (wash > 0) { g.fillStyle = 'rgba(255,201,39,' + (.08 * wash) + ')'; poly(g, [g0, g1, c1, c0]); g.fill(); }
    g.strokeStyle = 'rgba(244,237,224,' + (.55 + .45 * clamp(fl, 0, 1)) + ')'; g.lineWidth = 5 + 4 * clamp(fl, 0, 1); g.setLineDash([16, 14]); g.lineDashOffset = -30 * Math.round(TEND) * CURT / TEND; g.lineCap = 'round';
    g.beginPath(); g.moveTo(g0[0], g0[1]); g.lineTo(c0[0], c0[1]); g.moveTo(g1[0], g1[1]); g.lineTo(c1[0], c1[1]); g.stroke(); g.setLineDash([]);
    g.restore();
  }
  /* a coral tap ring: grows and settles on t0, fades by t1 */
  function tapRing(g, x, y, t, t0, t1, r) {
    var k = seg(t, t0 - .04, t0 + .3); if (k <= 0) return; var a = 1 - seg(t, t1, t1 + .15); if (a <= 0) return;
    r = r || 34;
    g.save(); g.globalAlpha *= a;
    var e = eout(k); g.strokeStyle = HOT; g.lineWidth = 7; g.beginPath(); g.arc(x, y, r * lerp(.6, 1, e), 0, 6.283); g.stroke();
    g.globalAlpha *= 1 - k; g.lineWidth = 4; g.beginPath(); g.arc(x, y, r * lerp(1, 1.9, e), 0, 6.283); g.stroke();
    g.restore();
  }
  /* a settings toggle: k 1 = on (teal, knob right), 0 = off (grey, knob left) */
  function toggle(g, x, y, k) {
    var w = 84, h = 48, e = eio(clamp(k, 0, 1));
    g.fillStyle = mixc(hex('#b9b1a3'), hex(OUTB), e); rr(g, x - w / 2, y - h / 2, w, h, h / 2); g.fill();
    g.fillStyle = 'rgba(0,0,0,.2)'; el(g, lerp(x - w / 2 + h / 2, x + w / 2 - h / 2, e) + 2, y + 3, h / 2 - 5, h / 2 - 5);
    g.fillStyle = '#fbf6ea'; el(g, lerp(x - w / 2 + h / 2, x + w / 2 - h / 2, e), y, h / 2 - 5, h / 2 - 5);
  }

  /* ---------- the grounds: one flat paper tone per act ---------- */
  var TS = [hex('#1f2a3a'), hex('#2b384b'), hex('#141b26')], TT = [hex('#1f3b31'), hex('#2a4d40'), hex('#142720')],
      TC = [hex('#3c2b3f'), hex('#4f3a53'), hex('#25192a')];
  var PAL = { test: TS, phone: TT, gauge: TC };
  function palAt(id, t) { return id === 'gauge' ? mixT(TC, TS, eio(seg(t, K.RI - .1, K.RI + .5))) : PAL[id]; }
  var STG = TS[2];

  /* the headline banner: IS YOURS YELLOW? on one line (frame 0's only words) */
  var BY = 575;
  function banner(g, a, out, drop) {
    if (a <= 0 || out >= 1) return;
    var w = 820, h = 128, ex = EXITING; if (out > 0 || a < 1 || drop > 0) EXITING = true;
    g.save(); g.translate(510, BY - 80 * (drop || 0)); if (out > 0) { var eo = eio(out); g.rotate(-.1 * eo); g.translate(-120 * eo, -90 * eo); g.globalAlpha *= 1 - eo; }
    g.globalAlpha *= a; g.rotate(-.012);
    g.fillStyle = 'rgba(0,0,0,.4)'; rr(g, -w / 2 + 9, -h / 2 + 12, w, h, 10); g.fill();
    g.fillStyle = PAPER; rr(g, -w / 2, -h / 2, w, h, 10); g.fill(); rr(g, -w / 2, -h / 2, w, h, 10); grainIn(g, -w / 2, -h / 2, w, h, 9101, .8);
    prop(g, 'banner', -w / 2, -h / 2, w / 2, h / 2);
    onprop(function () {
      var bp = 112; font(g, bp, 900, DISP, 'extra-condensed'); var s1 = OURS.head[0], s2 = OURS.head[1];
      while (g.measureText(s1 + ' ' + s2).width > w - 60 && bp > 60) { bp -= 2; font(g, bp, 900, DISP, 'extra-condensed'); }
      var w1 = g.measureText(s1 + ' ').width, w2 = g.measureText(s2).width, x = -(w1 + w2) / 2;
      txt(g, s1, x, 6, bp, INK, 'left', 900, DISP, 0, 1, 60, 'extra-condensed'); txt(g, s2, x + w1, 6, bp, INK, 'left', 900, DISP, 0, 1, 60, 'extra-condensed');
    });
    g.restore(); EXITING = ex;
  }
  /* the re-created search bar: two lines, from t0 */
  function searchCard(g, x, y, t, t0, out, tp) {
    var a = seg(t, t0 - .12, t0); if (a <= 0 || out >= 1) return;
    var w = 820, h = 150, eo = eio(out), drop = 2.4 * (1 - eout(seg(t, t0 - .12, t0 + .05)));
    g.save(); var ex = EXITING; if (a < 1 || eo > 0 || drop > 0) EXITING = true;
    g.translate(x, y - 50 * drop); if (eo > 0) { g.translate(0, -70 * eo); g.globalAlpha *= 1 - eo; }
    var press = bump(t, t0, .2) + (tp ? .8 * bump(t, tp - .02, .24) : 0); g.scale(1 - .02 * press, 1 - .04 * press);
    g.globalAlpha *= a;
    g.fillStyle = 'rgba(0,0,0,.38)'; rr(g, -w / 2 + 8, -h / 2 + 11, w, h, 40); g.fill();
    g.fillStyle = PAPER; rr(g, -w / 2, -h / 2, w, h, 40); g.fill();
    rr(g, -w / 2, -h / 2, w, h, 40); grainIn(g, -w / 2, -h / 2, w, h, 9150, .7);
    prop(g, 'search bar', -w / 2, -h / 2, w / 2, h / 2);
    g.strokeStyle = INK; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.arc(-w / 2 + 46, -32, 15, 0, 6.283); g.stroke(); g.beginPath(); g.moveTo(-w / 2 + 56, -22); g.lineTo(-w / 2 + 68, -10); g.stroke();
    onprop(function () { tag(g, OURS.recreated, w / 2 - 136, h / 2 + 2, 1, .02, 240, INK, PAPER, 36); });
    var L = OURS.query;
    onprop(function () {
      txt(g, L[0], -w / 2 + 88, -32, 56, INK, 'left', 900, DISP, w - 120, 1, 46, 'condensed');
      txt(g, L[1], -w / 2 + 88, 30, 56, INK, 'left', 900, DISP, w - 330, 1, 46, 'condensed');
    });
    if (Math.floor(t * 3) % 2) { font(g, 56, 900, DISP, 'condensed'); var cw = g.measureText(L[1]).width; g.fillStyle = INK; g.fillRect(-w / 2 + 94 + cw, 2, 5, 56); }
    EXITING = ex; g.restore();
  }
  /* the scope chip: WHEN YOU CHARGE TO 80%+ · APPLE (≥ 44 px from 0.8 s) */
  function scopeChip(g, x, y, a, sc, out) {
    if (a <= 0 || out >= 1) return;
    var ex = EXITING; if (a < 1 || out > 0) EXITING = true;
    g.save(); if (out > 0) peelT(g, x - 150, y + 80, eio(out));
    onprop(function () { chip2(g, SRC.scope, x, y, { px: 50, w: 380, sub: [SRC.apple], subpx: 38, subst: 'condensed', bg: CREAM, line: INK, a: a, s: sc, rot: .02 }); });
    g.restore(); EXITING = ex;
  }

  /* =====================================================================================================
     ACT A: THE TEST (hook → ask). Frame 0: IS YOURS YELLOW?, the giant yellow icon (700 × 330) sliding in from the right
     and settling from 1.1×, the landscape phone under it with its own yellow icon, a dashed magnifier cone between them.
     ===================================================================================================== */
  var IC = { x: 495, y: 885 }, IW = 700, IH = 330, F0L = .55;
  function f0k(t) { return eout(seg(t, 0, 1.1)); }
  function icon0(t) { var e = f0k(t); return { x: IC.x - 40 * (1 - e), y: IC.y + 10 * (1 - e), s: 1 - .1 * (1 - e), rot: -.03 * (1 - e) }; }
  function f0Phone(t) { var e = f0k(t); return { x: PL.x - 70 * (1 - e), y: PL.y - 20 * (1 - e), s: PL.s, rot: -.02 * (1 - e) }; }
  /* the support page (RE-CREATED): Apple's title, the published date, a kraft flap with a ? over the "when" line */
  function supportPage(g, x0, y0, w, inn, out, t) {
    if (inn <= 0 || out >= 1) return;
    var h = 470, ei = eout(clamp(inn, 0, 1)), eo = eio(clamp(out, 0, 1)), ex = EXITING;
    g.save();
    if (ei < 1) { g.translate(0, -160 * (1 - ei)); g.globalAlpha *= seg(ei, 0, .6); EXITING = true; }
    if (eo > 0) { EXITING = true; peelT(g, x0, y0 + h, eo); }
    sheet(g, x0, y0, x0 + w, y0 + h, 9811, PAPER, 'page');
    onprop(function () {
      txt(g, SRC.title[0], x0 + 30, y0 + 46, 46, INK, 'left', 900, DISP, w - 60, 1, 40, 'condensed');
      txt(g, SRC.title[1], x0 + 30, y0 + 96, 46, INK, 'left', 900, DISP, w - 60, 1, 40, 'condensed');
      txt(g, SRC.date, x0 + 30, y0 + 142, 34, '#5d564c', 'left', 800, DISP, w - 60, 1, 34, 'condensed');
      /* A6, Apple's yellow sentence, on a cream band */
      g.fillStyle = '#fbf6ea'; rr(g, x0 + 18, y0 + 168, w - 36, 150, 10); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; rr(g, x0 + 18, y0 + 168, w - 36, 150, 10); g.stroke();
      SRC.a6.forEach(function (L, i) { txt(g, L, x0 + 34, y0 + 197 + i * 46, 42, INK, 'left', 900, DISP, w - 70, 1, 36, 'condensed'); });
      /* the flap over the line that says when */
      var fl = seg(t, K.FL - .1, K.FL), fk = eout(seg(t, K.FL - .1, K.FL + .1)), fp = bump(t, K.exactly - .02, .3) + bump(t, K.FL, .26) + .6 * bump(t, K.page - .02, .3);
      g.save(); g.translate(x0 + w / 2, y0 + 370); g.rotate(-.025 + .012 * fp); g.scale(1 + .03 * fp, 1 + .03 * fp);
      g.fillStyle = 'rgba(0,0,0,.35)'; rr(g, -w / 2 + 36, -32, w - 60, 72, 8); g.fill();
      g.fillStyle = KRAFT; cut(g, [[-w / 2 + 28, -38], [w / 2 - 28, -38], [w / 2 - 28, 34], [-w / 2 + 28, 34]], mulberry(9814), 2.2);
      g.fillStyle = KRAFT2; poly(g, [[w / 2 - 28, -38], [w / 2 - 70, -38], [w / 2 - 28, -6]]); g.fill();
      g.restore();
      if (fl > 0) qmark(g, x0 + w / 2, y0 + 372, 84, INK, fl, .06, lerp(1.5, 1, fk) * (1 + .08 * fp));
      txt(g, SRC.apple, x0 + 30, y0 + h - 34, 36, '#5d564c', 'left', 800, DISP, 300, 1, 36, 'condensed');
      tag(g, OURS.recreated, x0 + w - 140, y0 + h - 36, 1, .02, 240, INK, PAPER, 36);
    });
    EXITING = ex; g.restore();
  }
  function testScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t, TS); return; }
    var lift = 0, cam = 1 + .02 * sio(seg(t, 2.1, 8.3));   /* a slow push through the act (frame 0 untouched) */
    g.save(); g.translate(510, 1062); g.scale(cam, cam); g.translate(-510 - 14 * sio(seg(t, 4.4, 8.3)), -1062);
    var pIc = icon0(t), pPh = f0Phone(t);
    var flash = bump(t, K.battery - .04, .4) + .7 * bump(t, K.yellow - .04, .36) + .9 * bump(t, K.itself - .04, .5);
    var pulse = 1 + .03 * bump(t, K.yellow - .03, .3) + .02 * bump(t, K.exactly - .03, .3) + .035 * bump(t, K.itself - .03, .4);
    quiet(function () {
      phoneL(g, pPh, { level: F0L, ink: 1, bp: bump(t, K.battery - .04, .36) + bump(t, K.PQ - .02, .3) });
      cone(g, pPh, pIc, IW * pIc.s, IH * pIc.s, 1, flash, 1);
      var P2 = { x: pIc.x, y: pIc.y + lift, s: pIc.s * pulse, rot: pIc.rot };
      bigIcon(g, P2, IW, IH, { level: F0L, ink: 1 });
    }, t < 1.15);
    /* WHEN YOU CHARGE TO 80%+ · APPLE from 0.8 s, on the phone's left side; peels before "Apple's" */
    quiet(function () { scopeChip(g, 318 - 240 * Math.pow(1 - eout(seg(t, .5, .8)), 2), 1268, seg(tq(t), .5, .58), lerp(1.12, 1, eout(seg(t, .5, .68))) * (1 + .02 * Math.sin(t * 1.7)), seg(t, K.ask - .25, K.ask - .02)); }, t < .82);
    /* frame 0's headline; the search bar lands fully typed on "off."; Apple's A6 sentence on "Yellow"; the page on "Apple's" */
    var SB = 2.0;
    banner(g, 1, seg(t, SB - .06, SB + .08), 0);
    searchCard(g, 510, BY, t, SB, seg(t, K.yellow + .32, K.yellow + .48), K.SL);
    var pin = seg(t, K.yellow + .02, K.yellow + .3);
    if (pin > 0) { g.save(); g.translate(0, 6 * Math.sin(t * 2.1) * seg(t, K.yellow + .4, K.yellow + .8)); supportPage(g, 130, 452, 760, pin, 0, t); g.restore(); }
    g.restore();
  }

  /* =====================================================================================================
     ACT B: THE PHONE (story → fetch). EXAMPLE · 15%: Control Center (RE-CREATED), the battery tile tapped on "on", both
     icons ink yellow; the screen dims; the Auto-Lock row; the two toggles flip off. Apple's own words in the left column.
     ===================================================================================================== */
  var PB = { x: 640, y: 1054, s: 1 };
  function scrCC(t) {
    return function (g, sx0, sy0, sw, sh) {
      g.fillStyle = '#222a36'; g.fillRect(sx0, sy0, sw, sh);
      g.fillStyle = 'rgba(79,122,124,.35)'; el(g, sx0 + 80, sy0 + 590, 160, 120); g.fillStyle = 'rgba(120,90,130,.3)'; el(g, sx0 + 300, sy0 + 650, 150, 110);
      var T = 'rgba(244,237,224,.16)';
      /* brightness (drops on "dims"): the only other control left */
      var bl = lerp(.78, .3, eio(seg(t, K.dimsW - .12, K.dimsW + .3)));
      g.fillStyle = T; rr(g, sx0 + 22, sy0 + 150, 82, 300, 34); g.fill();
      g.save(); rr(g, sx0 + 22, sy0 + 150, 82, 300, 34); g.clip(); g.fillStyle = CREAM; g.fillRect(sx0 + 22, sy0 + 450 - 300 * bl, 82, 300 * bl); g.restore();
      g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.arc(sx0 + 63, sy0 + 412, 10, 0, 6.283); g.stroke();
      for (var k = 0; k < 8; k++) { var a = k * .785; g.beginPath(); g.moveTo(sx0 + 63 + Math.cos(a) * 15, sy0 + 412 + Math.sin(a) * 15); g.lineTo(sx0 + 63 + Math.cos(a) * 21, sy0 + 412 + Math.sin(a) * 21); g.stroke(); }
      /* the Low Power Mode tile at 2×: its battery icon inks yellow on the tap */
      var on = eio(seg(t, K.onW - .02, K.onW + .3)), tp = bump(t, K.onW - .04, .3);
      g.save(); g.translate(sx0 + 240, sy0 + 300); g.scale(1 + .1 * tp, 1 + .1 * tp);
      g.fillStyle = on > 0 ? mixc([62, 70, 84], [244, 237, 224], .25 * on) : T; rr(g, -110, -150, 220, 300, 44); g.fill();
      batt(g, 150, 70, { level: .15, ink: on });
      g.restore();
      tapRing(g, sx0 + 240, sy0 + 300, t, K.onW, K.dims - .2, 80);
    };
  }
  function scrAuto(t) {
    return function (g, sx0, sy0, sw, sh) {
      g.fillStyle = PAPER; g.fillRect(sx0, sy0, sw, sh);
      g.strokeStyle = INK; g.lineWidth = 6; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(sx0 + 46, sy0 + 92); g.lineTo(sx0 + 32, sy0 + 106); g.lineTo(sx0 + 46, sy0 + 120); g.stroke();
      [178, 262, 432, 516].forEach(function (y, i) { g.fillStyle = '#e8dfcf'; rr(g, sx0 + 16, sy0 + y - 34, sw - 32, 68, 14); g.fill(); scribble(g, sx0 + 34, sy0 + y, 130 + 30 * (i % 2), 9830 + i, 4, '#a39b8e'); });
      var hl = seg(t, K.thirty - .06, K.thirty + .12), hp = bump(t, K.thirty - .04, .3);
      g.save(); g.translate(sx0 + sw / 2, sy0 + 346); g.scale(1 + .06 * hp, 1 + .06 * hp);
      g.fillStyle = 'rgba(0,0,0,.18)'; rr(g, -sw / 2 + 18, -40, sw - 32, 84, 16); g.fill();
      g.fillStyle = hl > 0 ? mixc(hex('#fbf6ea'), hex('#cfe2dc'), hl) : '#fbf6ea'; rr(g, -sw / 2 + 14, -44, sw - 28, 84, 16); g.fill();
      g.strokeStyle = OUTB; g.lineWidth = 4; rr(g, -sw / 2 + 14, -44, sw - 28, 84, 16); g.stroke();
      txt(g, SRC.ui.auto, -sw / 2 + 26, -2, 34, INK, 'left', 900, DISP, 134, 1, 30, 'condensed');
      txt(g, SRC.ui.secs, sw / 2 - 40, -2, 32, OUTB, 'right', 900, DISP, 142, 1, 30, 'condensed');
      g.strokeStyle = OUTB; g.lineWidth = 5; g.beginPath(); g.moveTo(sw / 2 - 30, -12); g.lineTo(sw / 2 - 21, -2); g.lineTo(sw / 2 - 30, 8); g.stroke();
      g.restore();
    };
  }
  function scrFetch(t) {
    return function (g, sx0, sy0, sw, sh) {
      g.fillStyle = PAPER; g.fillRect(sx0, sy0, sw, sh);
      g.strokeStyle = INK; g.lineWidth = 6; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(sx0 + 46, sy0 + 92); g.lineTo(sx0 + 32, sy0 + 106); g.lineTo(sx0 + 46, sy0 + 120); g.stroke();
      [[180, SRC.ui.email, null, K.fetchW], [330, SRC.ui.bar[0], SRC.ui.bar[1], K.turn]].forEach(function (R, i) {
        var y = sy0 + R[0], k = 1 - seg(t, R[3] - .04, R[3] + .2), pp = bump(t, R[3] - .04, .3);
        g.save(); g.translate(sx0 + sw / 2, y); g.scale(1 + .05 * pp, 1 + .05 * pp);
        g.fillStyle = 'rgba(0,0,0,.16)'; rr(g, -sw / 2 + 18, -54, sw - 32, 116, 16); g.fill();
        g.fillStyle = '#fbf6ea'; rr(g, -sw / 2 + 14, -58, sw - 28, 116, 16); g.fill();
        if (R[2]) { txt(g, R[1], -sw / 2 + 32, -20, 38, INK, 'left', 900, DISP, 210, 1, 30, 'condensed'); txt(g, R[2], -sw / 2 + 32, 22, 38, INK, 'left', 900, DISP, 210, 1, 30, 'condensed'); }
        else txt(g, R[1], -sw / 2 + 32, 0, 38, INK, 'left', 900, DISP, 210, 1, 30, 'condensed');
        toggle(g, sw / 2 - 72, 0, k);
        g.restore();
      });
      [500, 590].forEach(function (y, i) { g.fillStyle = '#e8dfcf'; rr(g, sx0 + 16, sy0 + y - 34, sw - 32, 68, 14); g.fill(); scribble(g, sx0 + 34, sy0 + y, 150, 9840 + i, 4, '#a39b8e'); });
    };
  }
  function miniIcon(g, x, y, t, ink, a) {
    var sp = 1 + .06 * bump(t, K.fifteen - .03, .3) + .05 * bump(t, K.onW - .03, .3);
    g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(-.02 + .01 * lp(CURT, 3, .2)); g.scale(sp, sp);
    prop(g, 'state icon', -180, -85, 214, 85);
    batt(g, 360, 170, { level: .15, ink: ink });
    g.restore();
  }
  function phoneScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t, TT); return; }
    var E0 = S('phone').t0, ex = EXITING; if (t < E0 + .05) EXITING = true;
    var ink = eio(seg(t, K.onW - .02, K.onW + .3));
    var pg1 = eio(seg(t, K.auto - .32, K.auto - .02)), pg2 = eio(seg(t, K.fetch - .34, K.fetch - .04));
    var dim = eio(seg(t, K.dimsW - .12, K.dimsW + .3)) * lerp(1, .6, pg1);
    var bob = 4 * Math.sin(t * 1.3), push = 1 + .03 * sio(seg(t, K.story, K.plug));
    var P = { x: PB.x - 40 * sio(seg(t, K.turn + .1, K.plug)), y: PB.y + bob, s: PB.s * push };
    quiet(function () {
      miniIcon(g, 368, 575, t, ink, 1);
      phoneP(g, P, { batt: { level: .15, ink: ink }, pct: '15%', bp: bump(t, K.onW + .05, .3), dim: dim, screen: function (g2, sx0, sy0, sw, sh) {
        var exS = EXITING; if ((pg1 > 0 && pg1 < 1) || (pg2 > 0 && pg2 < 1)) EXITING = true;
        if (pg1 < 1) { g2.save(); g2.translate(-sw * pg1, 0); scrCC(t)(g2, sx0, sy0, sw, sh); g2.restore(); }
        if (pg1 > 0 && pg2 < 1) { g2.save(); g2.translate(sw * (1 - pg1) - sw * pg2, 0); var nr = NOREC; if (pg1 < 1 || pg2 > 0) NOREC = true; scrAuto(t)(g2, sx0, sy0, sw, sh); NOREC = nr; g2.restore(); }
        if (pg2 > 0) { g2.save(); g2.translate(sw * (1 - pg2), 0); var nr2 = NOREC; if (pg2 < 1) NOREC = true; scrFetch(t)(g2, sx0, sy0, sw, sh); NOREC = nr2; g2.restore(); }
        EXITING = exS;
      } });
    }, t < E0 + .05);
    EXITING = ex;
    /* the left column: EXAMPLE · 15%, RE-CREATED, Apple's words */
    var n1 = seg(tq(t), E0 - .3, E0 - .2);
    if (n1 > 0) quiet(function () { note(g, OURS.example15, 248, 772, 1, -.04, 250); }, n1 < 1);
    onprop(function () { tag(g, OURS.recreated, 248, 918, seg(tq(t), E0 - .3, E0 - .2), .02, 280, CREAM, 'rgba(16,22,28,.92)', 38); });
    function colChip(L, y, t0, t1, hit) {
      var a = seg(tq(t), t0 - .04, t0 + .04), o = t1 == null ? 0 : seg(t, t1, t1 + .16); if (a <= 0 || o >= 1) return;
      quiet(function () { g.save(); if (o > 0) peelT(g, 100, y + 100, eio(o)); onprop(function () { chip2(g, L, 254, y, { px: 44, w: 292, sub: [SRC.apple], subpx: 36, subst: 'condensed', bg: CREAM, line: INK, a: a, s: lerp(1.2, 1, eout(seg(t, t0 - .04, t0 + .14))) * (1 + .05 * (hit != null ? bump(t, hit - .02, .26) : 0)), rot: -.02 }); }); g.restore(); }, a < 1 || o > 0);
    }
    colChip(SRC.dims, 1062, K.dimsW - .02, K.fetch - .12, K.DM);
    colChip(SRC.auto, 1272, K.auto + .02, at('fetch', 'and') - .24);
    colChip(SRC.email, 1050, K.fetch + .02, null);
    colChip(SRC.bar, 1262, at('fetch', 'and') - .12, null);
    /* the re-hook: our question, beside the state icon */
    var qa = seg(tq(t), K.QC - .1, K.QC);
    if (qa > 0) quiet(function () { chip(g, OURS.offwhen, 760, 575, { px: 62, wt: 900, st: 'condensed', bg: CREAM, fg: INK, line: INK, lw: 4, r: 16, rot: .03, a: qa, s: lerp(1.3, 1, eout(seg(t, K.QC - .1, K.QC + .1))) * (1 + .07 * bump(t, K.QC, .26) + .09 * bump(t, K.RH - .02, .28)), maxw: 300 }); }, qa < 1);
  }

  /* =====================================================================================================
     ACT C: THE GAUGE (plug → end). The icon stands up big (390 × 720, nub on top), digits inside it, ticks at 80 (and 20
     on the return), a small phone inset on the right with a paper cable from the right edge. On "eighty" the camera pushes
     1.14× into the 80 tick; on "off." the yellow peels like tape and drops out of frame; the stamp holds under the hero
     line's caption. On `low` the gauge slides out and two phones rise: 15 % · LOW POWER MODE ON beside 90 % · LOW POWER
     MODE OFF, Apple's A7 above them. On the knock the gauge comes back smaller under A4: it drains to 19 (LATER · 19%),
     the yellow re-inks below 20. On the pop after `cond` it turns back into frame 0's icon; the last 0.45 s ink it yellow.
     ===================================================================================================== */
  var GG = { x: 300, y: 990 }, GW = 720, GH = 390, PC = { x: 800, y: 1200, s: .42 }, PV = { x: 130, y: 900 }, GB = { x: 300, y: 1150, s: .8 };
  function levelAt(t) {
    var L = .15;
    L = lerp(L, .80, eio(seg(t, K.plugW + .05, K.eighty + .06)));
    L = lerp(L, .90, sio(seg(t, K.offH + .5, K.low - .3)));
    L = lerp(L, .19, eio(seg(t, K.adaptive - .15, K.adaptive + .65)));
    return L;
  }
  /* the gauge group: out (slides left on `low`), back (returns at GB.s on the knock), drift (a slow push while it is back) */
  function gOut(t) { return eio(seg(t, K.low - .2, K.low + .2)); }
  function gBack(t) { return eout(seg(t, K.TW + .06, K.TW + .46)); }
  function exTag(g, x, y, a) { if (a > 0) onprop(function () { tag(g, OURS.example, x, y, a, -.02, 240, CREAM, 'rgba(16,22,28,.92)', 38); }); }
  /* the peeled strip, once it lets go: it falls out of the gauge onto the desk and lies there until the morph, when it
     slides off left. Drawn outside the safe clip (the desk is below it); no text, no prop */
  var PEEL0 = -.45, PEEL1 = 1.25, PD = .6;
  function peelAt(t) { return seg(t, K.offH + PEEL0, K.offH + PEEL1); }
  function stripOver(g, t) {
    var p = peelAt(t); if (p < PD) return;
    var lv = eio(seg(t, K.RI - .05, K.RI + .5)); if (lv >= 1) return;
    var f = (p - PD) / (1 - PD), td = K.offH + PEEL0 + PD * (PEEL1 - PEEL0);
    /* the pose at the moment it lets go: the same chain as the gauge plus the curl's end transform */
    var w = GW, h = GH, th = Math.max(5, h * .085), gap = Math.max(4, h * .06), fx0 = -w / 2 + th + gap, fw = w - 2 * (th + gap), fh = h - 2 * (th + gap), r = h * .26, rf = Math.max(2, r - th - gap * .6);
    var yw = fw * levelAt(td), pu = 1 + .15 * sio(seg(td, K.eighty - .12, K.eighty + .75)), s3 = 1 + bump(td, K.eighty - .03, .3) * .02 + bump(td, K.AN - .02, .3) * .02;
    g.save(); var base = g.getTransform();
    g.translate(PV.x, PV.y); g.scale(pu, pu); g.translate(-PV.x, -PV.y); g.translate(GG.x, GG.y); g.rotate(-Math.PI / 2); g.scale(s3, s3);
    g.translate(fx0, 0); g.rotate(-.3); g.scale(.88, .84); g.translate(-fx0, 0); g.translate(fx0 + yw / 2, 0);
    var m = base.inverse().multiply(g.getTransform()); g.restore();
    var P0 = { x: m.e, y: m.f, a: Math.atan2(m.b, m.a), sx: Math.hypot(m.a, m.b), sy: Math.hypot(m.c, m.d) };
    var LD = { x: 300, y: 1606, a: -Math.PI - .07, sx: .7, sy: .36 };
    var fe = f * f, ea = eio(f), land = bump(t, K.offH + PEEL1, .3);
    var x = lerp(P0.x, LD.x, f) - 900 * lv, y = lerp(P0.y, LD.y, fe) - 70 * Math.sin(Math.PI * f) * (1 - f), a = lerp(P0.a, LD.a, ea) + .15 * Math.sin(Math.PI * f), sx = lerp(P0.sx, LD.sx, ea), sy = lerp(P0.sy, LD.sy, ea) * (1 - .12 * land);
    g.save(); g.translate(x, y);
    g.fillStyle = 'rgba(0,0,0,' + (.22 + .18 * f) + ')'; g.save(); g.translate(10, 14 + 10 * f); g.rotate(a); g.scale(sx, sy); rr(g, -yw / 2, -fh / 2, yw, fh, rf); g.fill(); g.restore();
    g.rotate(a); g.scale(sx, sy);
    g.fillStyle = YEL; rr(g, -yw / 2, -fh / 2, yw, fh, rf); g.fill(); rr(g, -yw / 2, -fh / 2, yw, fh, rf); grainIn(g, -yw / 2, -fh / 2, yw, fh, 9702, .6);
    g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(-yw / 2, fh / 2 - 26, yw, 26);
    g.restore();
  }
  function gaugeScene(g, t) {
    if (LAYER === 'over') { stripOver(g, t); return; }
    if (LAYER === 'bg') { paperBg(g, t - TEND, palAt('gauge', t)); return; }
    var E0 = S('gauge').t0;
    var L = levelAt(tq(t)), ROLL = Math.abs(levelAt(t + .12) - levelAt(t - .12)) > .003;
    var peel = peelAt(t), reink = eio(seg(t, K.adaptive + .6, K.adaptive + .9));
    var ink = peel < PD ? 1 : reink;
    /* the morph back to frame 0: mk 0..1 over the pop after `cond`; then the last 0.45 s */
    var mk = eio(seg(t, K.RI - .05, K.RI + .55)), back = eio(seg(t, TEND - .45, TEND - 1 / 60));
    var fa = 1 - seg(t, K.RI - .05, K.RI + .25);
    var P0 = icon0(1 / 60), Pend = { x: IC.x, y: IC.y, s: 1, rot: 0 };
    var gx = lerp(GG.x, Pend.x, mk), gy = lerp(GG.y, Pend.y, mk), grot = lerp(-Math.PI / 2, 0, mk), gw = lerp(GW, IW, mk), gh = lerp(GH, IH, mk);
    if (back > 0) { gx = lerp(Pend.x, P0.x, back); gy = lerp(Pend.y, P0.y, back); grot = lerp(0, P0.rot, back); }
    var gsc = back > 0 ? lerp(1, P0.s, back) : 1;
    var go = gOut(t), gb = gBack(t), away = go >= 1 && gb <= 0;
    /* the hero push: 1.0 → 1.14 into the 80 tick on "eighty", held through the stamp */
    var push = gb > 0 ? 1 : 1 + .15 * sio(seg(t, K.eighty - .12, K.eighty + .75));
    var gp = bump(t, K.eighty - .03, .3) * .02 + bump(t, K.AN - .02, .3) * .02 + bump(t, K.twenty - .03, .3) * .02;
    var moving = t < E0 + .1 || mk > 0 || (go > 0 && go < 1) || (gb > 0 && gb < 1);
    /* the group transform: slide out, come back small with a slow push, unwind to identity on the morph */
    var gs = gb > 0 ? lerp(GB.s * (1 + .04 * sio(seg(t, K.TW + .4, K.RI))), 1, mk) : 1, gdx = gb > 0 ? 900 * (1 - gb) : -900 * go, gpy = gb > 0 ? GB.y : PV.y, gpx = gb > 0 ? GB.x : PV.x;
    function grp(g) { g.translate(gdx, 0); g.translate(gpx, gpy); g.scale(gs * push, gs * push); g.translate(-gpx, -gpy); }
    var ex = EXITING; if (go > 0 && gb <= 0) EXITING = true; if (gb > 0 && gb < 1) EXITING = true;
    if (!away) {
      g.save(); grp(g);
      quiet(function () {
        var o = back > 0 ? { level: lerp(0, F0L, eio(seg(t, TEND - .42, TEND - .05))), ink: 1, fa: 1 } : { level: L, ink: ink, peel: peel < PD ? .45 * peel / PD : 0, pv: [0, 0, 0], fa: fa, bolt: 0 };
        if (peel >= PD && back <= 0) o.ink = reink;
        g.save(); g.translate(gx, gy); g.rotate(grot); var s3 = gsc * (1 + gp); g.scale(s3, s3);
        prop(g, 'gauge', -gw / 2, -gh / 2, gw / 2 + gh * .2, gh / 2);
        batt(g, gw, gh, o);
        g.restore();
      }, moving || back > 0 || (peel > 0 && peel < PD));
      /* ticks and digits (fold away on the morph) */
      var ta = (1 - seg(t, K.RI + .05, K.RI + .4)) * seg(t, E0 + .1, E0 + .3), fg = fillGeo(GW, GH);
      var ly = function (l) { return GG.y - (fg[0] + fg[1] * l); };
      if (ta > 0) quiet(function () {
        g.save(); g.globalAlpha *= ta;
        [[.8, 1], [.2, gb > 0 ? eout(seg(t, K.TW + .2, K.TW + .5)) : 0]].forEach(function (T2, i) {
          if (T2[1] <= 0) return; var y = ly(T2[0]), k = T2[1], tp = i ? bump(t, K.TW + .2, .3) + bump(t, K.twenty - .03, .3) : bump(t, K.eighty - .03, .3) + bump(t, K.offH - .03, .3);
          g.strokeStyle = CREAM; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(GG.x + GH / 2 + 10, y); g.lineTo(GG.x + GH / 2 + 10 + 38 * k, y); g.stroke();
          g.save(); g.translate(GG.x + GH / 2 + 58, y); g.scale(1 + .1 * tp, 1 + .1 * tp); g.globalAlpha *= k;
          txt(g, i ? '20%' : '80%', 0, 0, 64, CREAM, 'left', 900, DISP, 150, 1, 48, 'condensed');
          if (!i) { var la = seg(tq(t), K.offH - .02, K.offH + .06) * (1 - seg(t, K.low - .3, K.low - .14)); if (la > 0 && gb <= 0) { txt(g, OURS.lpm[0], 2, 54, 40, CREAM, 'left', 900, DISP, 210, la, 38, 'condensed'); txt(g, OURS.lpm[1], 2, 96, 40, CREAM, 'left', 900, DISP, 210, la, 38, 'condensed'); } }
          g.restore();
        });
        /* the level digits inside the gauge, ink on the fill, cream above it */
        var pct = Math.round(L * 100) + '%', dy = GG.y - 30, ftop = ly(L);
        var nrD = NOREC; if (ROLL) NOREC = true; onprop(function () {
        g.save(); g.beginPath(); g.rect(GG.x - 160, ftop, 320, 500); g.clip(); txt(g, pct, GG.x, dy, 120, INK, 'center', 900, DISP, 270, 1, 80, 'condensed'); g.restore();
        g.save(); g.beginPath(); g.rect(GG.x - 160, ftop - 500, 320, 500); g.clip(); txt(g, pct, GG.x, dy, 120, CREAM, 'center', 900, DISP, 270, 1, 80, 'condensed'); g.restore();
        }); NOREC = nrD;
        g.restore();
      }, ta < 1 || moving);
      g.restore();
    }
    /* the hero stamp: thumps in the pause after "off.", holds under the hero caption, peels before `low` (never on the end card) */
    var so = eio(seg(t, K.low - .3, K.low - .1));
    if (t >= K.AN && so < 1) quiet(function () {
      g.save(); g.translate(PV.x, PV.y); g.scale(push, push); g.translate(-PV.x, -PV.y); peelT(g, 160, 1300, so);
      var sp = 1 + .05 * bump(t, K.GN - .02, .26); g.translate(300, 1190); g.scale(sp, sp); g.translate(-300, -1190);
      stamp(g, OURS.hero, 300, 1190, t, K.AN, 88, HOT, -.08, .7, '#f6efe2'); g.restore();
    }, so > 0);
    EXITING = ex;
    /* "The yellow is gone." as a label beside the cream fill (the hero caption stays on top) */
    var gl = seg(tq(t), K.gone - .14, K.gone - .04) * (1 - seg(t, K.low - .24, K.low - .1));
    if (gl > 0) quiet(function () { var k = eout(seg(t, K.gone - .14, K.gone + .08)); g.save(); g.translate(30 * (1 - k), 0); txt(g, 'YELLOW', 596, 956, 52, CREAM, 'left', 900, DISP, 220, gl, 46, 'condensed'); txt(g, 'GONE', 596, 1008, 52, HL, 'left', 900, DISP, 220, gl, 46, 'condensed'); g.restore(); }, gl < 1);
    /* the inset phone: charging, then out with the gauge on `low` */
    var po = eio(seg(t, K.RI - .05, K.RI + .45)), pso = eio(seg(t, K.low - .3, K.low + .1));
    var pp = bump(t, K.yel2 - .03, .34) + bump(t, K.GN - .02, .26), phInk = peel < .2 ? 1 : 0;
    if (pso < 1) quiet(function () {
      var P = { x: PC.x + 420 * pso, y: PC.y + 4 * Math.sin(t * 1.4) + 60 * pso, s: PC.s * (1 + .03 * pp), rot: .2 * pso };
      var plugged = seg(t, K.plugW - .1, K.PL);
      var nrP = NOREC; if (ROLL) NOREC = true;
      phoneP(g, P, { name: 'inset phone', batt: { level: L, ink: phInk, bolt: plugged > .9 ? 1 : 0 }, bp: pp, screen: function (g2, sx0, sy0, sw, sh) {
        g2.fillStyle = '#25384a'; g2.fillRect(sx0, sy0, sw, sh);
        g2.fillStyle = '#35566a'; poly(g2, [[sx0, sy0 + 470], [sx0 + 160, sy0 + 420], [sx0 + sw, sy0 + 480], [sx0 + sw, sy0 + sh], [sx0, sy0 + sh]]); g2.fill();
        g2.save(); g2.translate(0, -60); var bs = 1 + .1 * pp; g2.scale(bs, bs); batt(g2, 230, 108, { level: L, ink: phInk, bolt: plugged > .9 ? 1 : 0 }); g2.restore();
        txt(g2, Math.round(L * 100) + '%', 0, 90, 100, CREAM, 'center', 900, DISP, 320, 1, 80, 'condensed');
      } });
      NOREC = nrP;
      /* the cable: from the right edge into the bottom port; seats on the click */
      var app = 1 - eout(seg(t, K.plugW - .1, K.PL));
      var cy = P.y + PH * P.s / 2 + 60 * app, cx = P.x;
      g.save(); NOMEASURE.cable = 1;
      g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx + 4, cy + 46); g.bezierCurveTo(cx + 4, cy + 160, 900, 1330, 1010 + 420 * pso, 1300); g.stroke();
      g.strokeStyle = '#e9e1d2'; g.lineWidth = 12; g.beginPath(); g.moveTo(cx, cy + 40); g.bezierCurveTo(cx, cy + 156, 896, 1326, 1006 + 420 * pso, 1296); g.stroke();
      g.fillStyle = '#d6cdbd'; rr(g, cx - 16, cy, 32, 46, 8); g.fill(); g.fillStyle = '#9b9385'; g.fillRect(cx - 9, cy - 9, 18, 10);
      g.restore();
    }, pso > 0 || t < E0 + .1);
    /* the two-phone frame on `low`: 15 % · ON beside 90 % · OFF (EXAMPLE on each), Apple's A7 above them */
    var tin = seg(t, K.low - .25, K.low + .3), tout = eio(seg(t, K.TW - .2, K.TW + .12));
    if (tin > 0 && tout < 1) {
      [[302, .15, 1, '15%', OURS.lpmOn, 0], [718, .9, 0, '90%', OURS.lpm, .08]].forEach(function (D) {
        var e = eout(seg(t, K.low - .25 + D[5], K.low + .25 + D[5])), un = D[2] ? 0 : seg(t, K.unplug - .04, K.unplug + .1);
        var hp = (D[2] ? bump(t, K.low + .27, .3) : bump(t, K.ninety - .03, .3) + bump(t, K.still - .03, .3)) + bump(t, K.DR - .02, .3);
        var P = { x: D[0], y: 1068 + 760 * (1 - e) + 900 * tout * tout + 4 * Math.sin(t * 1.3 + D[0]), s: .95 * (1 + .02 * hp), rot: (D[2] ? -.012 : .012) * (1 + Math.sin(t * .9 + D[0])) + .1 * (1 - e) * (D[2] ? -1 : 1) };
        quiet(function () {
          phoneP(g, P, { name: D[2] ? 'phone 15' : 'phone 90', batt: { level: D[1], ink: D[2], bolt: 1 - un }, pct: D[3], bp: hp, screen: function (g2, sx0, sy0, sw, sh) {
            g2.fillStyle = '#25384a'; g2.fillRect(sx0, sy0, sw, sh);
            g2.fillStyle = '#35566a'; poly(g2, [[sx0, sy0 + 560], [sx0 + 200, sy0 + 520], [sx0 + sw, sy0 + 575], [sx0 + sw, sy0 + sh], [sx0, sy0 + sh]]); g2.fill();
            exTag(g2, 0, sy0 + 122, 1);
            g2.save(); g2.translate(0, sy0 + 262); var bs = 1 + .12 * hp; g2.scale(bs, bs); batt(g2, 240, 112, { level: D[1], ink: D[2], bolt: 1 - un }); g2.restore();
            txt(g2, D[3], 0, sy0 + 430, 130, CREAM, 'center', 900, DISP, 320, 1, 90, 'condensed');
            txt(g2, D[4][0], 0, sy0 + 540, 46, CREAM, 'center', 900, DISP, 320, 1, 40, 'condensed');
            txt(g2, D[4][1], 0, sy0 + 592, 46, CREAM, 'center', 900, DISP, 320, 1, 40, 'condensed');
          } });
        }, e < 1 || tout > 0);
      });
    }
    /* frame 0's phone rises back into place on the morph and settles into frame 0's offset at the end */
    if (po > 0) quiet(function () {
      var Pf = f0Phone(1 / 60), Pe = { x: PL.x, y: PL.y, s: PL.s, rot: 0 }, e = eout(po);
      var P2 = back > 0 ? { x: lerp(Pe.x, Pf.x, back), y: lerp(Pe.y, Pf.y, back), s: PL.s, rot: lerp(0, Pf.rot, back) } : { x: Pe.x, y: Pe.y + 380 * (1 - e), s: PL.s, rot: -.06 * (1 - e) };
      phoneL(g, P2, back > 0 ? { level: lerp(0, F0L, eio(seg(t, TEND - .42, TEND - .05))), ink: 1 } : { level: 0, ink: 0 });
      if (back > 0) cone(g, P2, { x: gx, y: gy, s: gsc, rot: grot }, IW * gsc, IH * gsc, back, 0, back);
    }, true);
    /* Apple's words on top: A7 over the two phones (80% OR HIGHER underlined), A4 with its full condition from the knock */
    var a7in = seg(t, K.low - .2, K.low + .15), a7out = seg(t, K.TW - .08, K.TW + .08), ul = eio(seg(t, K.low + .1, K.ninety + .3));
    quiet(function () { plateU(g, 130, 455, 760, SRC.a7, 46, [SRC.apple], 9851, a7in, a7out, [[1, 0, SRC.a7[1].indexOf(','), ul]]); }, a7in < 1 || a7out > 0);
    var a4in = seg(t, K.TW, K.TW + .25), a4out = seg(t, K.RI - .05, K.RI + .15);
    quiet(function () { plate(g, 130, 455, 760, SRC.a4, 42, [SRC.apple], 9852, a4in, a4out); }, a4in < 1 || a4out > 0);
    /* the right column: LATER · PLUGGED IN (EXAMPLE) at the start; on the return the condition, LATER · 19% and EXAMPLE */
    var n1 = seg(tq(t), E0 - .3, E0 - .2), n1o = seg(t, K.offH - .3, K.offH - .14);
    if (n1 > 0 && n1o < 1) quiet(function () { g.save(); peelT(g, 640, 700, eio(n1o)); note(g, OURS.later, 750, 650, 1, .04, 290); g.restore(); }, n1 < 1 || n1o > 0);
    var xa = seg(tq(t), E0 - .3, E0 - .2) * (1 - seg(t, K.low - .3, K.low - .14));
    if (xa > 0) quiet(function () { exTag(g, 750, 525, xa); }, xa < 1);
    var ca = seg(tq(t), K.TW + .3, K.TW + .4), co = seg(t, K.RI - .08, K.RI + .1);
    if (ca > 0 && co < 1) quiet(function () { g.save(); if (co > 0) peelT(g, 640, 1060, eio(co)); onprop(function () { chip2(g, OURS.cond, 756, 1000, { px: 42, w: 310, bg: CREAM, line: INK, a: ca, s: lerp(1.08, 1, eout(seg(t, K.TW + .3, K.TW + .46))) * (1 + .05 * bump(t, K.CP - .02, .26)), rot: .02 }); }); g.restore(); }, ca < 1 || co > 0);
    var n3 = seg(tq(t), K.adaptive - .2, K.adaptive - .1), n3o = seg(t, K.RI - .08, K.RI + .1);
    if (n3 > 0 && n3o < 1) quiet(function () { var k = eout(seg(t, K.adaptive - .2, K.adaptive + .05)); g.save(); if (n3o > 0) peelT(g, 640, 1230, eio(n3o)); g.translate(0, 40 * (1 - k)); note(g, OURS.later19, 762, 1170, 1, -.03, 290); g.restore(); }, n3 < 1 || n3o > 0);
    var xb = seg(tq(t), K.TW + .3, K.TW + .4) * (1 - seg(t, K.RI - .08, K.RI + .06));
    if (xb > 0) quiet(function () { exTag(g, 762, 1330, xb); }, xb < 1);
    /* frame 0's headline drops back in */
    var bd = seg(t, TEND - .34, TEND - .12);
    if (bd > 0) banner(g, bd, 0, 1 - eout(bd));
  }

  /* ---------- captions ---------- */
  var CAPGROUPS = { hook: [[3, 3]], check: [[5], [4]], ask: [[3, 3]], story: [[5, 3]], dims: [[3], [3, 2]], fetch: [[3], [3, 2]], plug: [[5]], hero: [[5, 4]], gone: [[4]], low: [[2, 2], [4]], twist: [[3, 3]], cond: [[4], [3, 2]], end: [[3, 2]] };
  var CAPS = [];
  VO.lines.forEach(function (l) {
    var G = CAPGROUPS[l.id]; if (!G) return; var i = 0;
    /* the hero hold keeps the hero line's card under the stamp: `gone` is heard, not captioned */
    G.forEach(function (card0) { var n = card0.reduce(function (a, b) { return a + b; }, 0), ws = l.words.slice(i, i + n); i += n; if (l.id !== 'gone') CAPS.push({ id: l.id, t0: ws[0].t0, t1: ws[ws.length - 1].t1, words: ws, split: card0 }); });
    if (i !== l.words.length) throw new Error('caption groups for ' + l.id + ' cover ' + i + ' of ' + l.words.length + ' words');
  });
  var STRESS = [['hook', 'off.'], ['check', 'Yellow'], ['ask', 'exactly'], ['story', 'fifteen'], ['dims', 'thirty'], ['fetch', 'off.'], ['plug', 'plug'], ['hero', 'eighty'], ['hero', 'higher,'], ['gone', 'gone.'], ['low', 'still'], ['twist', 'on,'], ['cond', 'twenty'], ['end', 'yellow']]
    .map(function (p) { return at(p[0], p[1]); });

  function stressed(w) { for (var i = 0; i < STRESS.length; i++) if (Math.abs(STRESS[i] - w.t0) < .02) return true; return false; }
  var CAPPX = 52, CAPMIN = 1e9;
  function capStart(c) { return c.t0 - .04; }
  function captions(g, t, alpha) {
    var card0 = null, ci = -1;
    CAPS.forEach(function (c, i) { if (t >= capStart(c)) { card0 = c; ci = i; } });
    if (!card0) return;
    var s = capStart(card0), nx = CAPS[ci + 1], ns = nx ? capStart(nx) : 1e9;
    var keep = nx && ns - card0.t1 < 2.4;
    var o1 = !nx ? Math.min(card0.t1 + .2, TEND - .36) : (keep || card0.id === 'hero') ? ns - (nx.id === 'end' ? .2 : .04) : Math.min(card0.t1 + .5, ns - (nx.id === 'end' ? .2 : .04)), o0 = o1 - .1;
    SC.forEach(function (Sc) { var tr = Sc.t0 - (Sc.tw || 0); if (tr > s + .3 && tr < ns && tr + .06 < o1) { o1 = tr + .06; o0 = o1 - .1; } });
    var fi = seg(t, s, s + .08), out = 1 - seg(t, o0, o1);
    if (fi * out <= 0) return;
    var k = clamp(spring(t - s, 3.2, .8), 0, 1.04);
    var BIG = card0.id === 'end'; g.save(); var cpx = BIG ? 120 : CAPPX, CW = BIG ? 900 : 800, CST = BIG ? 'extra-condensed' : 'semi-expanded'; font(g, cpx, CW, DISP, CST);
    g.textBaseline = 'alphabetic';
    var words = BIG ? card0.words.map(function (w) { return Object.assign({}, w, { w: w.w.toUpperCase() }); }) : card0.words, maxw = 820;
    /* a forced two-line break (CAPGROUPS) shrinks the card's type until each line fits, rather than orphaning a word */
    for (var guard = 0; guard < 16; guard++) { var wsx = words.map(function (w) { return g.measureText(w.w).width; }), k0 = 0, over = false;
      card0.split.forEach(function (n) { var w2 = 0; for (var j = 0; j < n; j++) w2 += wsx[k0 + j] + (j ? cpx * .3 : 0); k0 += n; if (w2 > maxw) over = true; });
      if (!over || cpx <= (BIG ? 90 : 42)) break; cpx -= 1; font(g, cpx, CW, DISP, CST); }
    var ws = words.map(function (w) { return g.measureText(w.w).width; }), gap = cpx * .3, lines = [], lw, wi = 0;
    card0.split.forEach(function (n) { var ln = [], w = 0; for (var j = 0; j < n; j++, wi++) { if (w + ws[wi] > maxw && ln.length) { lines.push(ln); ln = []; w = 0; } ln.push(wi); w += ws[wi] + gap; } lines.push(ln); });
    lw = lines.map(function (ln) { var w = 0; ln.forEach(function (i) { w += ws[i] + gap; }); return w; });
    var lh = cpx * 1.18, y0 = 308 + cpx * .9 + (BIG ? 20 : 0);
    g.globalAlpha = fi * out * (alpha == null ? 1 : alpha);
    if (BIG) { var bw = Math.max.apply(null, lw) + 40, bh = lines.length * lh + 30; g.save(); g.translate(CX, y0 - cpx * .95 + bh / 2); g.rotate(-.012); g.fillStyle = 'rgba(0,0,0,.4)'; rr(g, -bw / 2 + 9, -bh / 2 + 12, bw, bh, 10); g.fill(); g.fillStyle = PAPER; rr(g, -bw / 2, -bh / 2, bw, bh, 10); g.fill(); g.restore(); }
    NOREC = true;
    lines.forEach(function (ln, li) {
      var x = CX - (lw[li] - gap) / 2, y = y0 + li * lh + (1 - Math.min(1, k)) * 26;
      ln.forEach(function (i) {
        var w = words[i], nw = words[i + 1], tf = tq(t), cur = stressed(w) && tf >= w.t0 - .03 && tf < Math.min(w.t1 + .05, nw ? nw.t0 - .03 : 1e9) + .2;
        if (cur) { g.fillStyle = BIG ? INK : CREAM; g.beginPath(); g.roundRect(x - 12, y - cpx * .87, ws[i] + 24, cpx * 1.15, BIG ? 26 : 18); g.fill(); CAPMIN = Math.min(CAPMIN, y - cpx * .87); }
        g.fillStyle = BIG ? (cur ? PAPER : INK) : (cur ? BG : CREAM);
        g.fillText(w.w, x, y); x += ws[i] + gap;
        CAPMIN = Math.min(CAPMIN, y - cpx * .74);
      });
    });
    NOREC = false;
    g.restore();
  }
  /* ---------- the picture ---------- */
  var NOISE, SCENES = { testScene: testScene, phoneScene: phoneScene, gaugeScene: gaugeScene };
  function S(id) { for (var i = 0; i < SC.length; i++) if (SC[i].id === id) return SC[i]; }
  function stage(g) {
    g.fillStyle = rgbs(STG); g.fillRect(0, 0, W, H);
    var vg = g.createRadialGradient(540, 1000, 200, 540, 1000, 1300); vg.addColorStop(0, 'rgba(255,228,196,.05)'); vg.addColorStop(1, 'rgba(0,0,0,.35)');
    g.fillStyle = vg; g.fillRect(0, 0, W, H);
  }
  function safeClip(g) { g.beginPath(); g.rect(SAFE_BOX.x0, SAFE_BOX.y0, SAFE_BOX.x1 - SAFE_BOX.x0, SAFE_BOX.y1 - SAFE_BOX.y0); g.clip(); }
  function sceneAt(t) { for (var i = SC.length - 1; i >= 0; i--) if (t >= SC[i].t0) return i; return 0; }
  var LAYER = 'fg';
  function drawScene(g, Sc, t, layer) { var o = LAYER; LAYER = layer || 'fg'; g.save(); SCENES[Sc.fn](g, t); g.restore(); LAYER = o; }
  var LCV = null, LCTX = null, FADE = null;
  function bgLayer(g, fn) {
    if (!LCV) { LCV = mk(W, H); LCTX = LCV.getContext('2d'); FADE = LCTX.createLinearGradient(0, 296, 0, 372); FADE.addColorStop(0, 'rgba(0,0,0,0)'); FADE.addColorStop(1, 'rgba(0,0,0,1)'); }
    var l = LCTX; l.setTransform(1, 0, 0, 1, 0, 0); l.globalAlpha = 1; l.globalCompositeOperation = 'source-over'; l.clearRect(0, 0, W, H);
    fn(l);
    l.setTransform(1, 0, 0, 1, 0, 0); l.globalAlpha = 1; l.globalCompositeOperation = 'destination-in'; l.fillStyle = FADE; l.fillRect(0, 0, W, H); l.globalCompositeOperation = 'source-over';
    g.drawImage(LCV, 0, 0);
  }
  function fullScene(g, Sc, t) {
    bgLayer(g, function (l) { drawScene(l, Sc, t, 'bg'); });
    g.save(); safeClip(g); drawScene(g, Sc, t, 'fg'); g.restore();
    drawScene(g, Sc, t, 'over');
  }
  /* the native move: a torn paper strip sweeps the frame (one axis only); its crest is the link's blue underline. The band
     below the crest is the outgoing act's paper, lightened; `dir` 1 rises (the next act under it) */
  function stripBand(g, wy, t, T, dir) {
    var n = 46, P = [], bh = 230, r = mulberry(8807);
    for (var i = 0; i <= n; i++) { var x = -40 + (W + 80) * i / n; P.push([x, wy + 7 * Math.sin(x * .021 + 1.3) + (r() - .5) * 10]); }
    var y2 = dir > 0 ? bh : -bh;
    function body(off) { g.beginPath(); P.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1] + off); else g.moveTo(p[0], p[1] + off); }); for (var k = P.length - 1; k >= 0; k--) g.lineTo(P[k][0], wy + y2 + off); g.closePath(); }
    g.fillStyle = 'rgba(0,0,0,.4)'; body(dir > 0 ? -18 : 18); g.fill();
    g.fillStyle = LINKP; body(0); g.fill();
    g.fillStyle = rgbs(T[0].map(function (v) { return Math.min(255, v * 1.35 + 18); })); body(dir > 0 ? 26 : -26); g.fill();
    body(0); g.save(); g.clip(); grainIn(g, 0, Math.min(wy, wy + y2) - 20, W, bh + 40, 4402, 1.3); g.restore();
    g.strokeStyle = LINK; g.lineWidth = 8; g.lineJoin = 'round'; g.beginPath(); P.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1] + 14); else g.moveTo(p[0], p[1] + 14); }); g.stroke();
  }
  function frame(g, t) {
    CURT = t;
    g.setTransform(1, 0, 0, 1, 0, 0);
    var te = EDGE_T == null ? t : EDGE_T;
    var si = sceneAt(te), Sc = SC[si], Nx = SC[si + 1];
    STG = palAt(Sc.id, te)[2];
    stage(g);
    var wk = Nx ? seg(te, Nx.t0 - (Nx.tw || .4), Nx.t0) : 0;
    if (wk > 0) {
      var dir = Nx.dir || 1, e = eio(wk), wy = dir > 0 ? lerp(H + 260, -260, e) : lerp(-260, H + 260, e), T0 = Nx.band || palAt(Sc.id, t);
      var STo = STG; STG = palAt(Nx.id, t)[2];
      var nr = NOREC; NOREC = wk < .4; stage(g); fullScene(g, Nx, t); NOREC = nr; STG = STo;
      g.save(); EXITING = true; NOREC = true;
      g.beginPath(); if (dir > 0) g.rect(-10, -10, W + 20, wy + 10); else g.rect(-10, wy, W + 20, H - wy + 10); g.clip();
      stage(g); fullScene(g, Sc, t);
      g.restore();
      bgLayer(g, function (l) { stripBand(l, wy, t, T0, dir); });
      EXITING = false; NOREC = nr;
    } else fullScene(g, Sc, t);
    if (POSTERMODE) posterTitle(g);
    else if (LIVE.text) captions(g, t, 1);
    if (LIVE.grain && NOISE) { g.globalAlpha = .05; g.globalCompositeOperation = 'overlay'; var o = Math.floor((t > TEND - 1 / 30 ? t - TEND + 1 / 30 : t) * 24) * 37 % 256; g.fillStyle = g.createPattern(NOISE, 'repeat'); g.translate(-o, -o); g.fillRect(o, o, W, H); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  }
  var POSTERMODE = false, EDGE_T = null;
  var POSTERPX = [];
  /* the poster: the answer frame (the coral ring round the tip past the box, NO PROMISE PAST THE EDGE), the hook above */
  function posterTitle(g) {
    g.save(); g.textBaseline = 'alphabetic'; g.textAlign = 'center';
    function fit(str, px, wst, maxw) { font(g, px, 800, DISP, wst); while (g.measureText(str).width > maxw && px > 34) { px -= 1; font(g, px, 800, DISP, wst); } return px; }
    var a = 'Low Power Mode turns itself off.', ap = fit(a, 62, 'semi-expanded', 800);
    g.fillStyle = CREAM; g.fillText(a, CX, 352);
    var b = 'Charge to 80% or higher and it switches off, Apple says.', bp = fit(b, 50, 'condensed', 800);
    font(g, bp, 800, DISP, 'condensed'); var wb = g.measureText(b).width;
    g.fillStyle = CREAM; g.beginPath(); g.roundRect(CX - wb / 2 - 14, 420 - bp * .9, wb + 28, bp * 1.2, 14); g.fill();
    g.fillStyle = BG; g.fillText(b, CX, 420);
    POSTERPX = [ap, bp];
    g.restore();
  }
  function TEXTS(t) {
    REC = {}; frame(tctx, t); var r = REC; REC = null;
    return Object.keys(r).map(function (k) { return { id: k, text: k, x0: 0, y0: 0, x1: 0, y1: 0 }; });
  }
  /* ---------- events: hits sit between words, never on them ---------- */
  var EV = [];
  function blocked(m) {
    var B = [], Mg = [];
    EDGES.forEach(function (e) { B.push([e - m, e + m]); });
    VOICED.forEach(function (v) { B.push([v.t0 - .03, v.t1 + .03]); });
    B.sort(function (x, y) { return x[0] - y[0]; });
    B.forEach(function (b) { var L = Mg[Mg.length - 1]; if (L && b[0] <= L[1]) L[1] = Math.max(L[1], b[1]); else Mg.push(b.slice()); });
    return Mg;
  }
  function free(m) {
    var Mg = blocked(m), F = [], p = 0;
    Mg.forEach(function (b) { if (b[0] > p) F.push([p, b[0]]); p = Math.max(p, b[1]); });
    F.push([p, DUR + 9]); return F;
  }
  function nearGap(t, type, m) {
    var body = BODY[type] || .12, best = null;
    free(m || .19).forEach(function (f) {
      var lo = f[0], hi = f[1] - body; if (hi < lo) return;
      var c = clamp(t, lo, hi); if (best === null || Math.abs(c - t) < Math.abs(best - t)) best = c;
    });
    return best;
  }
  var GAIN = { f0: 0.0163, sl: 0.00515, pq: 0.019, fl: 0.007, qc: 0.019, dm: 0.0228, rh: 0.0225, pl: 0.0082, an: 0.0037, gn: 0.009, dr: 0.0088, cp: 0.012, ri: 0.019, en: 0.0105 };   /* relative only: render.mjs peak-normalizes the stem; voiceover.py sets the voice from duck.smr_db against the room bed. Levelled on the jury meter (r1/jmeter.py) */
  var TYPE = { f0: 'tick', sl: 'slap', pq: 'pop', fl: 'pop', qc: 'pop', dm: 'tick', rh: 'click', pl: 'click', an: 'thump', gn: 'tick', dr: 'knock', cp: 'slap', en: 'tick' };   /* ri (the morph) stays silent: no Whisper gap that clears 0.14 s */
  function initTimes() {
    Object.keys(TYPE).forEach(function (n) { if (GT[n] != null) EV.push({ t: +GT[n].toFixed(3), type: TYPE[n], g: GAIN[n], id: n, t1: +(GT[n] + BODY[TYPE[n]]).toFixed(3) }); });
    EV.sort(function (a, b) { return a.t - b.t; });
  }

  function render(t, samples, shutter, fps) {
    t = clamp(t, 0, DUR); samples = samples || 1;
    if (t < 2 / (fps || 30) - 1e-6 || t > TEND - .2) samples = 1;   /* frame 0 and the frames into the loop: sharp */
    if (samples === 1) { POSTERMODE = t === window.FILM.POSTER; frame(ctx, t); POSTERMODE = false; return; }
    var span = (shutter || .5) / (fps || 30); EDGE_T = t;
    for (var k = 0; k < samples; k++) {
      frame(tctx, clamp(t - span / 2 + span * (k + .5) / samples, 0, DUR));
      actx.globalAlpha = k === 0 ? 1 : 1 / (k + 1); actx.drawImage(tmp, 0, 0);
    }
    EDGE_T = null; ctx.globalAlpha = 1; ctx.drawImage(acc, 0, 0);
  }

  /* ---------- sound: foley cut to the word times; no music (Isac adds a TikTok sound) ---------- */
  function SCORE(ac) {
    var sr = ac.sampleRate, rnd = mulberry(7);
    var master = ac.createGain(); master.gain.value = .9;
    var hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 32;
    var comp = ac.createDynamicsCompressor(); comp.threshold.value = -3; comp.ratio.value = 2; comp.attack.value = .004; comp.release.value = .15;
    master.connect(hp); hp.connect(comp); comp.connect(ac.destination);
    var verb = ac.createConvolver(), irl = Math.floor(sr * .9), ir = ac.createBuffer(2, irl, sr);
    for (var ch = 0; ch < 2; ch++) { var d = ir.getChannelData(ch); for (var i = 0; i < irl; i++) d[i] = (rnd() * 2 - 1) * Math.pow(1 - i / irl, 5); }
    verb.buffer = ir; var vret = ac.createGain(); vret.gain.value = .1; verb.connect(vret); vret.connect(master);
    var nb = ac.createBuffer(1, sr * 3, sr), nd = nb.getChannelData(0); for (i = 0; i < nd.length; i++) nd[i] = rnd() * 2 - 1;
    function bus(g, send, pan) { var o = ac.createGain(); o.gain.value = g; var p = ac.createStereoPanner(); p.pan.value = pan || 0; o.connect(p); p.connect(master); if (send) { var s = ac.createGain(); s.gain.value = send; p.connect(s); s.connect(verb); } return o; }
    /* gains start at 0: a GainNode defaults to 1, and the source's first sample at t slipped through unscaled (a full-scale click that set the stem's peak) */
    function env(pm, pts) { pm.setValueAtTime(pts[0][1], Math.max(0, pts[0][0])); for (var k = 1; k < pts.length; k++) pm.linearRampToValueAtTime(pts[k][1], Math.max(0, pts[k][0])); }
    function noise(t0, dur) { var s = ac.createBufferSource(); s.buffer = nb; s.loop = true; s.start(Math.max(0, t0), rnd() * 2, dur); return s; }
    function osc(type, f, t0, t1, g, pts, send, pan) { var o = ac.createOscillator(), og = ac.createGain(); og.gain.value = 0; o.type = type; o.frequency.setValueAtTime(f, Math.max(0, t0)); o.connect(og); og.connect(bus(1, send || 0, pan)); env(og.gain, pts); o.start(Math.max(0, t0)); o.stop(Math.max(0, t1)); return o; }
    function band(t, dur, f, q, peak, att, send, pan) { var n = noise(t, dur), bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q; var ob = bus(1, send || 0, pan); ob.gain.value = 0; n.connect(bp); bp.connect(ob); env(ob.gain, [[t, 0], [t + (att || .002), peak], [t + dur, 0]]); }
    function stampThump(t, g, lb) {
      g = g || 1; lb = lb == null ? 1 : lb;
      var o = osc('sine', 230, t, t + .2, 1, [[t, 0], [t + .012, .3 * g * lb], [t + .12, .26 * g * lb], [t + .19, 0]], .05); o.frequency.exponentialRampToValueAtTime(160, t + .18);
      osc('triangle', 330, t, t + .14, 1, [[t, 0], [t + .004, .22 * g * Math.sqrt(lb)], [t + .06, .15 * g * Math.sqrt(lb)], [t + .13, 0]], .03);
      band(t, .16, 1500, .8, 5.2 * g, .006, .05);
      band(t, .11, 2400, 1.0, 3.6 * g, .004, .03);
      band(t + .001, .18, 1900, .6, 5.0 * g, .008, .04);
      band(t + .012, .07, 2900, 1.4, 2.2 * g, .002, .02);
    }
    function paperHit(t, g) { band(t, .035, 1300, 1.1, 4.2 * g, .0008, .01); band(t + .004, .03, 2200, 1.3, 3.6 * g, .0008, .01); band(t + .009, .022, 2900, 1.6, 2.2 * g, .0008, .01); }
    function slapS(t, g) { g = g || 1; band(t, .06, 1600, .7, 5.5 * g, .001, .04); band(t, .03, 2800, 1.2, 3 * g, .001, .02); paperHit(t, g * 1.2); }
    function knockS(t, g) {
      g = g || 1;
      osc('triangle', 300, t, t + .13, 1, [[t, 0], [t + .003, .5 * g], [t + .05, .25 * g], [t + .12, 0]], .03);
      osc('sine', 2400, t, t + .07, 1, [[t, 0], [t + .002, .3 * g], [t + .06, 0]], .02);
      band(t, .05, 1700, 1.2, 3.2 * g, .001, .03);
      band(t, .025, 2600, 1.4, 2.4 * g, .001, .02);
      paperHit(t, g);
    }
    function clickS(t, g) { g = g || 1; band(t, .018, 2300, 2, 5 * g, .0008, .01); band(t + .03, .02, 1700, 2, 3 * g, .0008, .01); osc('sine', 3100, t, t + .04, 1, [[t, 0], [t + .001, .25 * g], [t + .035, 0]], .01); }
    function tickS(t, g) { g = g || 1; band(t, .03, 3000, 1.6, 3.5 * g, .001, .02); band(t, .04, 1400, 1.5, 1.2 * g, .001, .02); }
    function popS(t, g) { g = g || 1; var o = osc('sine', 520, t, t + .1, 1, [[t, 0], [t + .003, .4 * g], [t + .09, 0]], .02); o.frequency.exponentialRampToValueAtTime(260, t + .09); paperHit(t, g * .9); }
    EV.forEach(function (e) {
      /* every hit carries a 1-3 kHz paper layer so it reads on a phone speaker (jury r1) */
      var lb = Math.min(.07, e.t1 - e.t); band(e.t, lb, 1800, .9, 4 * e.g, .001, .03); band(e.t + .004, lb - .008, 2600, 1.1, 3 * e.g, .001, .02);
      if (e.id === 'pl' || e.id === 'rh') osc('triangle', 210, e.t, e.t + .06, 1, [[e.t, 0], [e.t + .003, .55 * e.g], [e.t + .055, 0]], .03);   /* a switch / shackle's low body, inside its 0.06 s */
      if (e.type === 'pop') popS(e.t, e.g);
      else if (e.type === 'thump') { stampThump(e.t, e.g, .2); slapS(e.t, e.g * .9); }
      else if (e.type === 'slap') slapS(e.t, e.g);
      else if (e.type === 'knock') knockS(e.t, e.g);
      else if (e.type === 'click') clickS(e.t, e.g);
      else if (e.type === 'tick') tickS(e.t, e.g);
    });
    /* no music: Isac adds a trending TikTok sound on the platform; the film ships voice + sound effects */
    var MUSIC = false;
    if (MUSIC) { /* intentionally empty */ }
    (function () { var o = bus(1, 0), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.Q.value = .5;
      var n = noise(0, DUR); n.connect(lp); lp.connect(o);
      env(o.gain, [[0, ROOM], [DUR, ROOM]]); })();
  }
  var ROOM = .00057;   /* the room bed is the voice's reference (duck.smr_db): the thump loudest (about −18.5 dB on the jury meter), slaps/knocks/pops near −20, ticks/clicks near −22, all ≥ 3 dB under the voice */

  /* ---------- boot ---------- */
  function init(canvas, opts) {
    cv = canvas; ctx = cv.getContext('2d'); cv.width = W; cv.height = H;
    tmp = mk(W, H); tctx = tmp.getContext('2d'); acc = mk(W, H); actx = acc.getContext('2d');
    watch(ctx); watch(tctx);
    if (opts && opts.grain === false) LIVE.grain = false;
    NOISE = mk(256, 256); var ng = NOISE.getContext('2d'), id = ng.createImageData(256, 256), r = mulberry(3);
    for (var i = 0; i < id.data.length; i += 4) { var v = 120 + r() * 135; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
    ng.putImageData(id, 0, 0);
    var fonts = ['800 semi-expanded 84px Archivo', '900 expanded 84px Archivo', '800 expanded 84px Archivo', '900 condensed 84px Archivo', '800 condensed 84px Archivo', '700 condensed 84px Archivo', '900 extra-condensed 84px Archivo', '900 84px Archivo', '800 84px Archivo', '700 46px Archivo', '600 46px Archivo', '700 30px "Geist Mono"'];
    return Promise.all(fonts.map(function (f) { return document.fonts.load(f, 'Aa0%°º×−≈≠µ“”‘’·→…#?‹›✓✕–@!>$(),:§+/=½~↓_'); })).then(function () { return document.fonts.ready; }).then(function () {
      STEX = {}; mkGrain();
      window.READY = true;
    });
  }
  initTimes();
  var HOLD = { t0: K.AN, t1: K.low - .3 };
  SC.forEach(function (s, i) { s.t1 = i + 1 < SC.length ? SC[i + 1].t0 : DUR; });
  SHOTS = SC.map(function (s) { return { id: s.id, name: s.name, t0: s.t0, t1: s.t1 }; });
  window.FILM = { POSTERPX: function () { return POSTERPX; }, bare: function () { ctx.setTransform(1, 0, 0, 1, 0, 0); stage(ctx); }, W: W, H: H, DUR: DUR, TEND: TEND, POSTER: Math.round((K.AN + .3) * 30) / 30 + 1 / 60, SLUG: 'lowpowermode', SHOTS: SHOTS, init: init, render: render, frame: frame, LIVE: LIVE, K: K, GT: GT, HOLD: HOLD, SC: SC, CAPMIN: function () { return CAPMIN; } };
  window.BOUNDS_RUN = function (step) {
    BOUNDS = []; var out = {};
    for (var t = 0; t <= DUR + 1e-6; t += step || 1 / 15) { CURT = t; POSTERMODE = false; frame(ctx, t); }
    BOUNDS.forEach(function (b) { var o = out[b.text] || (out[b.text] = { text: b.text, from: b.t, to: b.t, x0: b.x0, x1: b.x1, y1: b.y1, n: 0 }); o.to = b.t; o.n++; o.x0 = Math.min(o.x0, b.x0); o.x1 = Math.max(o.x1, b.x1); o.y1 = Math.max(o.y1, b.y1); });
    BOUNDS = null; return Object.keys(out).map(function (k) { return out[k]; });
  };
  /* text that would not fit its box at its smallest size (a clipped label): OVER_RUN lists it */
  window.OVER_RUN = function (step) {
    OVER = []; var out = {};
    for (var t = 0; t <= DUR + 1e-6; t += step || 1 / 15) { CURT = t; frame(ctx, t); }
    OVER.forEach(function (b) { var o = out[b.text] || (out[b.text] = { text: b.text, why: b.why, from: b.t, to: b.t }); o.to = b.t; });
    OVER = null; return Object.keys(out).map(function (k) { return out[k]; });
  };
  function times(step) { if (Array.isArray(step)) return step; var a = []; for (var t = 0; t <= DUR + 1e-6; t += step || 1 / 15) a.push(t); return a; }
  window.CLIP_RUN = function (step) {
    var out = {};
    times(step).forEach(function (t) {
      PROPS = []; CURT = t; frame(ctx, t);
      PROPS.forEach(function (p) {
        var b = p.b, over = Math.max(SAFE_BOX.x0 - b[0], b[2] - SAFE_BOX.x1, SAFE_BOX.y0 - b[1], b[3] - SAFE_BOX.y1);
        if (over > 1) { var o = out[p.name] || (out[p.name] = { prop: p.name, from: t, to: t, over: 0, n: 0 }); o.to = t; o.n++; o.over = Math.max(o.over, Math.round(over)); }
      });
      PROPS = null;
    });
    return Object.keys(out).map(function (k) { return out[k]; });
  };
  window.LABELS_RUN = function (step) {
    var out = {};
    times(step).forEach(function (t) {
      PROPS = []; LBL = []; CURT = t; frame(ctx, t);
      LBL.forEach(function (l) {
        PROPS.forEach(function (p) {
          var ox = Math.min(l.b[2], p.b[2]) - Math.max(l.b[0], p.b[0]), oy = Math.min(l.b[3], p.b[3]) - Math.max(l.b[1], p.b[1]);
          if (ox > 1 && oy > 1) { var key = l.text + ' × ' + p.name, o = out[key] || (out[key] = { label: l.text, prop: p.name, from: t, to: t, area: 0 }); o.to = t; o.area = Math.max(o.area, Math.round(ox * oy)); }
        });
      });
      PROPS = null; LBL = null;
    });
    return Object.keys(out).map(function (k) { return out[k]; });
  };
  window.DUR = DUR; window.EV = EV; window.TEXTS = TEXTS; window.SCORE = SCORE; window.READY = false;
  window.render = function (t, s, sh, fps) { render(t, s, sh, fps); };
})();

