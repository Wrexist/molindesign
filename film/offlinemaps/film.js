/* "No signal? Your map still works." — Factory #50 (offlinemaps) on Tech, explained, after ../laptopcharger/ (#49).
   A vertical explainer written in code, narrated first and cut to the voice: every visual beat is keyed to a word time
   from vo/vo.js (window.VO, written by tools/voiceover.py) with at(id, word). Pure function of t.
   Contract: window.FILM, DUR, render(t), READY, EV, TEXTS(t), SCORE(ctx).
   All cut paper, no people (no hands, no faces, no figures: walking is a pair of footprints): an example paper town map
   with a dashed download box and a coral route, a generic phone (round punch-hole, no logo) with re-created Google Maps
   screens, mode tiles, a paper car, Google Maps Help's own words on a clipping.
   The native move: the box. The dashed download box is on frame 0 already drawn; it draws itself as a marquee at "own
   map", pulses at "fit", and at "edge" the route's part past its line goes grey under a loupe; at "end" the route lifts
   away and the box is blank. Scene changes are a torn paper strip sweeping one axis.
   Props stay whole inside x 92–928, y 302–1428. */
(function () {
  'use strict';
  var W = 1080, H = 1920, VO = window.VO, DUR = VO.dur, CX = 510;
  var BG = '#121821', CREAM = '#f4ede0', HOT = '#ff5b3d';
  var PAPER = '#f3ecdf', INK = '#211d26', SLATE = '#3a4452', SLATE2 = '#2e3744';
  var KRAFT = '#c9a46a', KRAFT2 = '#9c7a48', HL = '#f3d58c', GREY = '#8f877b';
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
     THE SOURCE'S STRINGS (one block, so a correction is one edit). BRIEF.md §3a, read 2026-12-06 (curl, HTTP 200):
       G / Gi = Google Maps Help 6291838 "Download areas & navigate offline in Google Maps" (Android and iPhone versions).
     Every string the picture quotes is here, word for word (upper-cased for the paper type; line breaks only where the
     paper wraps). "…" marks each cut. The app's own button names (G3) keep Google's spelling. Our own labels are in OURS.
     ===================================================================================================== */
  var SRC = {
    scope: ['IF YOU SAVED', 'THE AREA'], help: 'GOOGLE MAPS HELP',                                 /* G1 + G4, the condition */
    g6: 'NOT AVAILABLE IN SOME COUNTRIES · GOOGLE',                                                /* G6, fine print */
    guide: ['CAN GUIDE YOU'],                                                                       /* G4 "…can guide you…" */
    unav: ['UNAVAILABLE OFFLINE'], unavSub: 'WALKING · BIKING · TRANSIT · GOOGLE',                  /* G5 */
    cant: ['CAN’T GET', 'OFFLINE'],                                                                          /* G5 "you can't get traffic info or alternate routes" */
    traffic: 'TRAFFIC', alt: 'ALTERNATE ROUTES',
    g4: ['“…AS LONG AS THE ENTIRE ROUTE', 'IS WITHIN THE OFFLINE MAP.”'],                            /* G4, cut at the front */
    ui: { offline: 'Offline maps', select: 'Select your own map', download: 'Download' }            /* G3, the app's own names */
  };
  var OURS = {
    head: ['WILL THIS', 'ROUTE WORK?'], query: ['DOES GOOGLE MAPS', 'WORK OFFLINE?'], recreated: 'RE-CREATED', example: 'EXAMPLE',
    tonight: 'TONIGHT, ONLINE', road: ['ON THE', 'ROAD,', 'NO BARS'], hero: 'NO PROMISE\nPAST THE EDGE'
  };

  var K = {
    hook: start('hook'), signal: at('hook', 'signal?'), works: at('hook', 'works.'), hookEnd: lend('hook'),
    yes: start('yes'), offline: at('yes', 'offline,'), saved: at('yes', 'save'), area: at('yes', 'first.'), yesEnd: lend('yes'),
    ask: start('ask'), would: at('ask', 'would'), route: at('ask', 'route'), work: at('ask', 'work?'), askEnd: lend('ask'),
    tap: start('tap'), tapW: at('tap', 'tap'), profile: at('tap', 'profile'), then: at('tap', 'then'), offl: at('tap', 'Offline'), tapEnd: lend('tap'),
    pick: start('pick'), own: at('pick', 'own'), mapW: at('pick', 'map.'), download: at('pick', 'Download.'), pickEnd: lend('pick'),
    guide: start('guide'), guideW: at('guide', 'guide'), noW: at('guide', 'no'), guideEnd: lend('guide'),
    walk: start('walk'), biking: at('walk', 'biking'), transit: at('walk', 'transit'), unav: at('walk', 'unavailable.'), walkEnd: lend('walk'),
    drive: start('drive'), gets: at('drive', 'gets'), noD: at('drive', 'no'), traffic: at('drive', 'traffic'), alt: at('drive', 'alternate'), driveEnd: lend('drive'),
    catch: start('catch'), entire: at('catch', 'entire'), fit: at('catch', 'fit'), mapC: at('catch', 'map.'), catchEnd: lend('catch'),
    edge: start('edge'), edgeW: at('edge', 'edge,'), promise: at('edge', 'promise'), edgeEnd: lend('edge'),
    look: start('look'), back: at('look', 'back'), lookEnd: lend('look'),
    answer: start('answer'), runs: at('answer', 'runs'), past: at('answer', 'past'), answerEnd: lend('answer'),
    end: start('end'), trip: at('end', 'trip'), endEnd: lend('end')
  };
  /* the hits: each one sits in a voice gap and lands on a visible beat */
  (function () {
    placeV('f0', 'tick', .02, 0, K.hook - .02);                                    /* frame 0: the phone starts up */
    placeV('sl', 'slap', K.hookEnd + .1, K.hookEnd, K.yes + .04);                 /* the search bar lands */
    placeV('qk', 'knock', K.askEnd + .12, K.askEnd, K.tap - .3);                  /* the ? lands on the tip */
    place('om', 'tick', K.tapEnd + .1, .17, K.tapEnd, K.pick + .04);   /* dropped when Whisper's word edges leave no room */                 /* the Offline maps page opens */
    placeV('dl', 'click', K.pickEnd + .12, K.pickEnd, K.guide + .04);             /* the download bar completes */
    placeV('gd', 'pop', K.guideEnd + .1, K.guideEnd, K.walk - .3);                /* the car arrow reaches the pin */
    placeV('wk', 'slap', K.walkEnd + .1, K.walkEnd, K.drive + .04);               /* the three tiles settle grey */
    place('dr', 'tick', K.driveEnd + .1, .17, K.driveEnd, K.catch - .3);              /* the Google credit lands under the slots */
    placeV('ct', 'click', K.catchEnd + .1, K.catchEnd, K.edge + .04);             /* the box pulses */
    place('th', 'tick', K.edgeEnd + .24, .145, K.edgeEnd, K.look - .1);               /* the loupe opens on the edge */
    placeV('lk', 'tick', K.lookEnd + .1, K.lookEnd, K.answer + .04);              /* the dot stops at the box line */
    placeV('an', 'thump', K.answerEnd + .12, K.answerEnd, K.end + .02);           /* the hero stamp */
    placeV('en', 'tick', K.endEnd + .1, K.endEnd, DUR - .06);                     /* frame 0 again */
  })();
  function gt(n, d) { return GT[n] != null ? GT[n] : d; }
  K.F0 = gt('f0', .02); K.SL = gt('sl', K.hookEnd + .1); K.QK = gt('qk', K.askEnd + .12); K.OM = gt('om', K.tapEnd + .06);
  K.DL = gt('dl', K.pickEnd + .12); K.GD = gt('gd', K.guideEnd + .1); K.WK = gt('wk', K.walkEnd + .1); K.DR = gt('dr', K.driveEnd + .1);
  K.CT = gt('ct', K.catchEnd + .1); K.TH = gt('th', K.edgeEnd + .14); K.LK = gt('lk', K.lookEnd + .1); K.AN = gt('an', K.answerEnd + .12); K.EN = gt('en', K.endEnd + .1);
  var TEND = Math.round(DUR * 30) / 30;                      /* frame 0 of the next loop sits at TEND */
  var SC = [
    { id: 'test', fn: 'testScene', name: 'The test', t0: 0 },
    { id: 'phone', fn: 'phoneScene', name: 'Save the area', t0: K.tap - .02, tw: .36 },
    { id: 'modes', fn: 'modesScene', name: 'Offline limits', t0: K.walk - .02, tw: .36, dir: -1 },
    { id: 'edge', fn: 'edgeScene', name: 'The edge', t0: K.catch + .2, tw: .001 }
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
    var px = 700 + 26 * Math.sin(ph), rot = -.18 + .03 * Math.sin(ph);
    g.save(); g.translate(px, 1640); g.rotate(rot);
    g.fillStyle = 'rgba(0,0,0,.3)'; rr(g, -150 + 6, -12 + 9, 300, 24, 4); g.fill();
    g.fillStyle = '#d9a441'; g.fillRect(-150, -12, 260, 24);
    g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(-150, 2, 260, 10);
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
     THE MAP (ours: an EXAMPLE town, no real place, no road names). Design coordinates 0..760 × 0..800; the big map sits
     at MO (130, 610) at scale 1, the phone's maps reuse the same design scaled. Blocks, roads, a river, two parks; the
     dashed download box (the native move); the coral route whose last 15 % runs past the box's right edge to the pin.
     ===================================================================================================== */
  var MO = { x: 130, y: 610 }, MW = 760, MH = 800;
  var RV = [130, 340, 450, 670], RH = [110, 270, 450, 640];
  var BOXD = { x0: 45, y0: 40, x1: 510, y1: 500 };
  var RT = [[130, 470], [130, 450], [340, 450], [340, 270], [450, 270], [450, 110], [650, 110]];
  var RT2 = [[130, 470], [130, 450], [340, 450], [340, 270], [450, 270], [450, 150]];
  function cum(P) { var L = [0]; for (var i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return L; }
  var RTL = cum(RT), RT2L = cum(RT2), RLEN = RTL[RTL.length - 1], R2LEN = RT2L[RT2L.length - 1];
  var DCROSS = RTL[5] + (BOXD.x1 - 450);   /* where the route crosses the box line: 85 % of the way */
  function ptAt(P, L, d) {
    d = clamp(d, 0, L[L.length - 1]);
    for (var i = 1; i < P.length; i++) if (d <= L[i] + 1e-9) { var k = (d - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]); return [lerp(P[i - 1][0], P[i][0], k), lerp(P[i - 1][1], P[i][1], k), Math.atan2(P[i][1] - P[i - 1][1], P[i][0] - P[i - 1][0])]; }
    var n = P.length - 1; return [P[n][0], P[n][1], 0];
  }
  function pathPart(g, P, L, d0, d1) {
    var a = ptAt(P, L, d0); g.beginPath(); g.moveTo(a[0], a[1]);
    for (var i = 1; i < P.length; i++) if (L[i] > d0 && L[i] < d1) g.lineTo(P[i][0], P[i][1]);
    var b = ptAt(P, L, d1); g.lineTo(b[0], b[1]);
  }
  var MAPBASE = '#ebe1ca', BLOCK = '#ddd0b3', PARK = '#b3c290', PARK2 = '#9fb07c', WATER = '#97b0b8', ROADC = '#fbf6ea', ROADE = '#c4b594', GREYR = '#8f877b';
  /* marching ants: a whole number of dash periods per loop, so the last frame flows into frame 0 */
  function antsOff(sp) { var n = Math.max(1, Math.round(TEND * (sp || 1))); return -38 * n * CURT / TEND; }
  function boxPath(g, k) {
    var B = BOXD, P = [[B.x0, B.y0], [B.x1, B.y0], [B.x1, B.y1], [B.x0, B.y1], [B.x0, B.y0]], L = cum(P);
    if (k == null || k >= 1) { g.beginPath(); g.rect(B.x0, B.y0, B.x1 - B.x0, B.y1 - B.y0); return; }
    pathPart(g, P, L, 0, L[4] * clamp(k, 0, 1));
  }
  function pin(g, x, y, col, s) {
    g.save(); g.translate(x, y); g.scale(s || 1, s || 1);
    g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.arc(4, -40, 24, Math.PI * .85, Math.PI * 2.15); g.lineTo(4, 4); g.closePath(); g.fill();
    g.fillStyle = col; g.beginPath(); g.arc(0, -44, 24, Math.PI * .85, Math.PI * 2.15); g.lineTo(0, 0); g.closePath(); g.fill();
    g.fillStyle = MAPBASE; el(g, 0, -44, 9, 9);
    g.restore();
  }
  /* the location dot (what Maps draws; unlabelled) */
  function locDot(g, x, y, s, a) {
    if (a <= 0) return;
    g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha *= a;
    var ph = (lp(CURT, Math.round(TEND / 1.2), 0) + 1) / 2;
    g.strokeStyle = 'rgba(63,116,120,' + (.55 * (1 - ph)) + ')'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 18 + 22 * ph, 0, 6.283); g.stroke();
    g.fillStyle = 'rgba(0,0,0,.3)'; el(g, 3, 4, 17, 17);
    g.fillStyle = CREAM; el(g, 0, 0, 17, 17); g.fillStyle = OUTB; el(g, 0, 0, 10, 10);
    g.restore();
  }
  /* the nav arrow (a car on the route, seen from above) */
  function navArrow(g, x, y, ang, s, gk) {
    g.save(); g.translate(x, y); g.rotate(ang + Math.PI / 2); g.scale(s, s);
    g.fillStyle = 'rgba(0,0,0,.3)'; poly(g, [[3, -24], [21, 22], [3, 12], [-15, 22]]); g.fill();
    g.fillStyle = gk > 0 ? mixc(hex(CREAM), hex('#a39b8e'), gk) : CREAM; poly(g, [[0, -28], [18, 18], [0, 8], [-18, 18]]); g.fill();
    g.strokeStyle = gk > 0 ? mixc(hex(OUTB), hex('#6f6a62'), gk) : OUTB; g.lineWidth = 5; g.lineJoin = 'round'; g.stroke();
    g.restore();
  }
  /* the whole map in design coordinates. o: base, box (alpha), shade, pulse, marq (0..1 draws the box as a marquee),
     route (0..1 drawn), grey (0..1 the part past the line goes grey and dotted), lift (0..1 the route lifts away),
     trace (distance highlighted under the route), dot (distance, the location dot), rt2 + car (the nav view), ls (line scale) */
  function drawMap(g, o) {
    o = o || {}; var ls2 = o.ls || 1;
    if (o.base) { g.fillStyle = MAPBASE; g.fillRect(-60, -60, MW + 120, MH + 120); }
    g.fillStyle = BLOCK;
    var xs = [-60].concat(RV, [MW + 60]), ys = [-60].concat(RH, [MH + 60]);
    for (var i = 0; i < xs.length - 1; i++) for (var j = 0; j < ys.length - 1; j++) {
      var bx0 = xs[i] + 24, bx1 = xs[i + 1] - 24, by0 = ys[j] + 24, by1 = ys[j + 1] - 24;
      if (bx1 - bx0 > 30 && by1 - by0 > 30) { rr(g, bx0, by0, bx1 - bx0, by1 - by0, 12); g.fill(); }
    }
    /* parks: one inside the box, one outside it to the right */
    g.fillStyle = PARK; rr(g, 154, 134, 162, 112, 16); g.fill(); rr(g, 474, 474, 172, 142, 16); g.fill();
    g.fillStyle = PARK2; [[200, 180], [260, 205], [230, 160], [520, 520], [600, 560], [560, 590]].forEach(function (p) { el(g, p[0], p[1], 15, 15); });
    /* the river along the bottom */
    g.strokeStyle = WATER; g.lineWidth = 64; g.lineCap = 'round'; g.beginPath(); g.moveTo(-60, 742); g.bezierCurveTo(200, 700, 420, 790, MW + 60, 712); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 4; g.setLineDash([30, 26]); g.lineDashOffset = antsOff(.5); g.beginPath(); g.moveTo(-60, 742); g.bezierCurveTo(200, 700, 420, 790, MW + 60, 712); g.stroke(); g.setLineDash([]);
    /* roads */
    g.lineCap = 'butt';
    [[ROADE, 34], [ROADC, 24]].forEach(function (L) {
      g.strokeStyle = L[0]; g.lineWidth = L[1]; g.beginPath();
      RV.forEach(function (x) { g.moveTo(x, -60); g.lineTo(x, MH + 60); }); RH.forEach(function (y) { g.moveTo(-60, y); g.lineTo(MW + 60, y); }); g.stroke();
    });
    /* the saved area: shade, then the dashed box */
    var B = BOXD, ba = o.box == null ? 1 : o.box;
    if (o.shade > 0 && ba > 0) { g.fillStyle = 'rgba(243,213,140,' + (.42 * clamp(o.shade, 0, 1) * ba) + ')'; g.fillRect(B.x0, B.y0, B.x1 - B.x0, B.y1 - B.y0); }
    if (ba > 0) {
      g.save(); g.globalAlpha *= ba; var pw = 1 + .7 * (o.pulse || 0);
      g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 9 * ls2 * pw; g.setLineDash([24 * ls2, 14 * ls2]); g.lineDashOffset = antsOff() * ls2; g.translate(3, 4); boxPath(g, o.marq); g.stroke(); g.translate(-3, -4);
      g.strokeStyle = INK; boxPath(g, o.marq); g.stroke(); g.setLineDash([]);
      if (o.pulse > 0) { g.save(); g.strokeStyle = 'rgba(243,213,140,' + (.8 * o.pulse) + ')'; g.lineWidth = 22 * ls2; g.globalAlpha *= .5; boxPath(g, 1); g.stroke(); g.restore(); }
      if (o.edgeHL > 0) { g.strokeStyle = 'rgba(243,213,140,' + (.9 * clamp(o.edgeHL, 0, 1)) + ')'; g.lineWidth = 30 * ls2; g.lineCap = 'round'; g.beginPath(); g.moveTo(B.x1, B.y0); g.lineTo(B.x1, B.y1); g.stroke(); g.strokeStyle = INK; g.lineWidth = 9 * ls2; g.setLineDash([24 * ls2, 14 * ls2]); g.lineDashOffset = antsOff() * ls2; g.stroke(); g.setLineDash([]); }
      g.restore();
    }
    /* the route */
    if (o.rt2) {
      var rw2 = 16 * ls2;
      g.lineJoin = 'round'; g.lineCap = 'round';
      g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = rw2 + 6; g.save(); g.translate(3, 4); pathPart(g, RT2, RT2L, 0, R2LEN); g.stroke(); g.restore();
      g.strokeStyle = HOT; g.lineWidth = rw2; pathPart(g, RT2, RT2L, 0, R2LEN); g.stroke();
      pin(g, RT2[RT2.length - 1][0], RT2[RT2.length - 1][1], HOT, ls2 * 1.1);
      if (o.car != null) { var cp = ptAt(RT2, RT2L, o.car); navArrow(g, cp[0], cp[1], cp[2], 1.3 * ls2); }
    }
    var rk = o.route == null ? 1 : o.route, lift = o.lift || 0;
    if (rk > 0 && lift < 1) {
      g.save(); g.translate(0, -90 * eio(lift)); g.globalAlpha *= 1 - eio(lift);
      var dEnd = RLEN * clamp(rk, 0, 1), rw = 18 * ls2, gr = clamp(o.grey || 0, 0, 1);
      g.lineJoin = 'round'; g.lineCap = 'round';
      if (o.trace > 0) { g.strokeStyle = 'rgba(243,213,140,.9)'; g.lineWidth = rw + 22; pathPart(g, RT, RTL, 0, Math.min(dEnd, o.trace)); g.stroke(); }
      g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = rw + 6; g.save(); g.translate(3, 4); pathPart(g, RT, RTL, 0, Math.min(dEnd, gr > 0 ? DCROSS : dEnd)); g.stroke(); g.restore();
      g.strokeStyle = HOT; g.lineWidth = rw; pathPart(g, RT, RTL, 0, Math.min(dEnd, DCROSS)); g.stroke();
      if (dEnd > DCROSS) {
        if (gr < 1) { g.save(); g.globalAlpha *= 1 - gr; g.strokeStyle = HOT; pathPart(g, RT, RTL, DCROSS, dEnd); g.stroke(); g.restore(); }
        if (gr > 0) { g.save(); g.globalAlpha *= gr; g.strokeStyle = GREYR; g.lineWidth = rw * .9; g.setLineDash([2, 26 * ls2]); pathPart(g, RT, RTL, DCROSS + 12, dEnd); g.stroke(); g.setLineDash([]); g.restore(); }
      }
      g.fillStyle = CREAM; el(g, RT[0][0], RT[0][1], 15 * ls2, 15 * ls2); g.strokeStyle = INK; g.lineWidth = 6 * ls2; g.beginPath(); g.arc(RT[0][0], RT[0][1], 15 * ls2, 0, 6.283); g.stroke();
      if (rk >= .999) pin(g, RT[RT.length - 1][0], RT[RT.length - 1][1], gr > 0 ? mixc(hex(HOT), hex(GREYR), gr) : HOT, ls2 * 1.15);
      g.restore();
    }
    if (o.arrow != null && (o.arrowA == null || o.arrowA > 0)) { var ap = ptAt(RT, RTL, o.arrow); g.save(); g.globalAlpha *= o.arrowA == null ? 1 : o.arrowA; navArrow(g, ap[0], ap[1], ap[2], 1.5 * ls2, o.arrowG || 0); g.restore(); }
    if (o.dot != null && lift < 1) { var dp = ptAt(RT, RTL, o.dot); locDot(g, dp[0], dp[1], ls2, (o.dotA == null ? 1 : o.dotA) * (1 - lift)); }
  }
  /* the big paper map: a torn sheet, the map on it; drawn at MO, scale 1 */
  function bigMap(g, o) {
    var mh = o.mh || MH;
    sheet(g, MO.x - 10, MO.y - 10, MO.x + MW + 10, MO.y + mh + 10, 7301, MAPBASE, 'map');
    g.save(); g.beginPath(); g.rect(MO.x, MO.y, MW, mh); g.clip(); g.translate(MO.x, MO.y); drawMap(g, o); g.restore();
  }
  function mapXY(x, y) { return [MO.x + x, MO.y + y]; }

  /* =====================================================================================================
     PROPS (all cut paper, no people, no hands, no logos)
     ===================================================================================================== */
  /* the phone: generic (a round punch-hole, no notch, no logo), local 360 × 720. o.screen(g, sx0, sy0, sw, sh) draws the
     screen; o.bars (0..4) filled signal bars, o.wifi 0..1 the Wi-Fi fan, o.flash 0..1 flashes the empty bars */
  var PW = 400, PH = 720;
  function phone(g, P, o) {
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
    /* the status bar: Wi-Fi fan and four signal bars, no digits */
    g.fillStyle = 'rgba(12,15,19,.78)'; g.fillRect(sx0, sy0, sw, 60);
    var fl = clamp(o.flash || 0, 0, 1), bc = fl > 0 ? mixc(hex(CREAM), hex(HL), fl) : CREAM;
    for (var i = 0; i < 4; i++) {
      var bx = 66 + i * 17, bh = 11 + i * 7, by = sy0 + 46;
      if (i < (o.bars || 0)) { g.fillStyle = CREAM; g.fillRect(bx, by - bh, 11, bh); }
      else { g.strokeStyle = bc; g.lineWidth = 3 + 2 * fl; g.strokeRect(bx + 1.5, by - bh + 1.5, 8, bh - 3); }
    }
    var wf = clamp(o.wifi || 0, 0, 1);
    if (wf > 0) { g.save(); g.globalAlpha *= wf; g.strokeStyle = CREAM; g.lineWidth = 5; g.lineCap = 'round'; [8, 16, 24].forEach(function (r) { g.beginPath(); g.arc(34, sy0 + 46, r, -2.36, -.785); g.stroke(); }); g.fillStyle = CREAM; el(g, 34, sy0 + 44, 4, 4); g.restore(); }
    g.restore();
    g.fillStyle = '#050608'; el(g, 0, -PH / 2 + 44, 13, 13);
    g.restore();
  }
  function scrMap(g, sx0, sy0, sw, sh, sc, cx, cy, o) {
    g.save(); g.translate(sx0 + sw / 2, sy0 + sh / 2 + 30); g.scale(sc, sc); g.translate(-cx, -cy); o.base = true; drawMap(g, o); g.restore();
  }
  /* the nav banner: a turn arrow on teal, no words */
  function navBanner(g, sx0, sy0, sw) {
    g.fillStyle = 'rgba(0,0,0,.3)'; rr(g, sx0 + 18, sy0 + 78, sw - 36, 96, 20); g.fill();
    g.fillStyle = OUTB; rr(g, sx0 + 14, sy0 + 72, sw - 28, 96, 20); g.fill();
    g.strokeStyle = CREAM; g.lineWidth = 9; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(sx0 + 64, sy0 + 150); g.lineTo(sx0 + 64, sy0 + 112); g.lineTo(sx0 + 98, sy0 + 112); g.stroke();
    g.fillStyle = CREAM; poly(g, [[sx0 + 96, sy0 + 98], [sx0 + 116, sy0 + 112], [sx0 + 96, sy0 + 126]]); g.fill();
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
  /* a pill button with the app's own words (RE-CREATED) */
  function pillBtn(g, text, cx, cy, w, h, filled, press, px) {
    var s = 1 + .15 * press;
    g.save(); g.translate(cx, cy); g.scale(s, s);
    g.fillStyle = 'rgba(0,0,0,.18)'; rr(g, -w / 2 + 3, -h / 2 + 5, w, h, h / 2); g.fill();
    var on = filled || press > .5;
    g.fillStyle = on ? OUTB : PAPER; rr(g, -w / 2, -h / 2, w, h, h / 2); g.fill();
    g.strokeStyle = OUTB; g.lineWidth = 4; rr(g, -w / 2, -h / 2, w, h, h / 2); g.stroke();
    txt(g, text, 0, 2, px || 32, on ? CREAM : OUTB, 'center', 800, DISP, w - 28, 1, 30, 'condensed');
    g.restore();
  }
  /* the offline-maps icon: a cloud with a down arrow (our drawing) */
  function cloudIcon(g, x, y, s, col) {
    g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = col; g.lineWidth = 6; g.lineJoin = 'round'; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-26, 14); g.arc(-18, 2, 13, Math.PI * .5, Math.PI * 1.4); g.arc(0, -8, 17, Math.PI * 1.1, Math.PI * 1.95); g.arc(20, 3, 12, Math.PI * 1.5, Math.PI * .5); g.closePath(); g.stroke();
    g.beginPath(); g.moveTo(0, -2); g.lineTo(0, 24); g.moveTo(-9, 15); g.lineTo(0, 25); g.lineTo(9, 15); g.stroke();
    g.restore();
  }
  /* ---------- the mode props, cut paper (no figures: walking is a pair of sneakers). gk 0..1 greys them ---------- */
  var GREYP = hex('#8d877d');
  function gcol(c, gk) { return gk > 0 ? mixc(hex(c), GREYP, .85 * gk) : c; }
  function sneakers(g, gk) {
    [[-34, -14, '#b98a52', .92], [26, 18, '#d4a466', 1]].forEach(function (S2, i) {
      g.save(); g.translate(S2[0], S2[1]); g.scale(S2[3], S2[3]);
      g.fillStyle = 'rgba(0,0,0,.3)'; rr(g, -88 + 6, 30 + 8, 186, 26, 12); g.fill();
      g.fillStyle = gcol('#f1e9da', gk); rr(g, -88, 28, 186, 28, 12); g.fill();                                   /* the sole */
      g.fillStyle = gcol(S2[2], gk); poly(g, [[-84, 30], [-80, -22], [-56, -40], [-20, -36], [4, -6], [60, 2], [92, 14], [98, 30]]); g.fill();
      g.fillStyle = gcol('#f1e9da', gk); poly(g, [[60, 2], [92, 14], [98, 30], [62, 30]]); g.fill();           /* toe cap */
      g.strokeStyle = gcol(INK, gk); g.lineWidth = 5; g.lineCap = 'round';
      for (var k = 0; k < 4; k++) { g.beginPath(); g.moveTo(-14 + k * 14, -24 + k * 7); g.lineTo(-2 + k * 14, -14 + k * 7); g.stroke(); }
      g.fillStyle = gcol(INK, gk); rr(g, -86, -36, 16, 34, 6); g.fill();                                          /* heel tab */
      g.beginPath(); g.rect(-90, -44, 192, 100); grainIn(g, -90, -44, 192, 100, 6500 + i, .8);
      g.restore();
    });
  }
  function bikeP(g, gk) {
    [[-66, 26], [70, 26]].forEach(function (wv) {
      g.save(); g.translate(wv[0], wv[1]); g.rotate(CURT * 1.2);
      g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 13; g.beginPath(); g.arc(4, 5, 50, 0, 6.283); g.stroke();
      g.strokeStyle = gcol(INK, gk); g.beginPath(); g.arc(0, 0, 50, 0, 6.283); g.stroke();
      g.strokeStyle = gcol('#d8cfbf', gk); g.lineWidth = 3; for (var k = 0; k < 6; k++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(k * 1.047) * 44, Math.sin(k * 1.047) * 44); g.stroke(); }
      g.fillStyle = gcol('#d8cfbf', gk); el(g, 0, 0, 8, 8);
      g.restore();
    });
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = gcol('#3f7478', gk); g.lineWidth = 15;
    g.beginPath(); g.moveTo(-66, 26); g.lineTo(-18, -36); g.lineTo(42, -36); g.lineTo(2, 26); g.closePath(); g.moveTo(42, -36); g.lineTo(70, 26); g.stroke();
    g.strokeStyle = gcol(INK, gk); g.lineWidth = 9; g.beginPath(); g.moveTo(-18, -36); g.lineTo(-26, -56); g.moveTo(42, -36); g.lineTo(36, -62); g.lineTo(56, -66); g.stroke();
    g.fillStyle = gcol(INK, gk); rr(g, -48, -66, 44, 14, 7); g.fill();
    g.fillStyle = gcol('#c96f5c', gk); el(g, 2, 26, 12, 12);
  }
  function busP(g, gk) {
    g.fillStyle = 'rgba(0,0,0,.32)'; rr(g, -104, -66, 220, 138, 20); g.fill();
    g.fillStyle = gcol('#e2b65a', gk); rr(g, -110, -74, 220, 134, 20); g.fill();
    g.beginPath(); g.rect(-110, -74, 220, 134); grainIn(g, -110, -74, 220, 134, 6601, .9);
    g.fillStyle = gcol('#f3ecdf', gk); for (var k = 0; k < 4; k++) { rr(g, -96 + k * 44, -58, 34, 38, 6); g.fill(); }
    rr(g, 84, -58, 16, 84, 5); g.fill();
    g.fillStyle = gcol(INK, gk); rr(g, -110, 6, 220, 8, 3); g.fill();
    el(g, -62, 62, 20, 20); el(g, 62, 62, 20, 20); g.fillStyle = gcol('#d8cfbf', gk); el(g, -62, 62, 7, 7); el(g, 62, 62, 7, 7);
    g.fillStyle = gcol(HL, gk); rr(g, 98, 26, 14, 12, 4); g.fill();
  }
  /* a mode prop: drops in on `a`; on `gk` it greys and a torn grey paper strip is slapped across it */
  function modeProp(g, kind, x, y, a, gk, seed) {
    if (a <= 0) return;
    var e = eout(clamp(a, 0, 1)), ex = EXITING; if (a < 1) EXITING = true;
    g.save(); g.translate(x, y - 320 * (1 - e) + 4 * lp(CURT, 9, seed * .1)); g.rotate((seed % 2 ? .03 : -.03) + .015 * lp(CURT, 7, seed * .2)); g.globalAlpha *= seg(e, 0, .5);
    var gk2 = clamp(gk || 0, 0, 1);
    g.scale(PSC, PSC);
    var PB2 = { feet: [-116, 125], bike: [-118, 122], bus: [-112, 114] }[kind];
    prop(g, 'prop ' + kind, PB2[0], -80, PB2[1], 80);
    if (kind === 'feet') sneakers(g, gk2); else if (kind === 'bike') bikeP(g, gk2); else busP(g, gk2);
    if (gk2 > 0) {
      var sk = eout(seg(gk2, 0, .7));
      g.save(); g.rotate(-.32); g.translate(-150 + 150 * sk, 0); g.globalAlpha *= seg(gk2, 0, .3);
      g.fillStyle = 'rgba(0,0,0,.35)'; cut(g, [[-130 + 6, -26 + 8], [130 + 6, -26 + 8], [130 + 6, 26 + 8], [-130 + 6, 26 + 8]], mulberry(6700 + seed), 7);
      g.fillStyle = '#6f6a62'; cut(g, [[-130, -26], [130, -26], [130, 26], [-130, 26]], mulberry(6700 + seed), 7);
      g.restore();
    }
    g.restore(); EXITING = ex;
  }
  /* the paper car, side view, wheels turning by distance travelled */
  function carSide(g, x, y, s, dist) {
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = 'rgba(0,0,0,.35)'; el(g, 6, 64, 150, 14);
    g.fillStyle = '#e9e1d2'; poly(g, [[-150, 30], [-138, -8], [-70, -20], [-36, -66], [52, -66], [92, -20], [146, -10], [152, 30], [140, 46], [-140, 46]]); g.fill();
    g.beginPath(); g.rect(-160, -70, 320, 120); grainIn(g, -160, -70, 320, 120, 6301, .8);
    prop(g, 'car', -152, -66, 152, 74);
    g.fillStyle = SLATE; poly(g, [[-62, -22], [-32, -58], [4, -58], [4, -22]]); g.fill(); poly(g, [[14, -22], [14, -58], [46, -58], [80, -22]]); g.fill();
    g.fillStyle = HL; rr(g, 128, -4, 20, 14, 5); g.fill(); g.fillStyle = '#c96f5c'; rr(g, -150, 0, 14, 14, 4); g.fill();
    g.strokeStyle = 'rgba(33,29,38,.35)'; g.lineWidth = 4; g.beginPath(); g.moveTo(8, -20); g.lineTo(8, 40); g.stroke();
    [-86, 90].forEach(function (wx) {
      g.save(); g.translate(wx, 44); g.rotate(dist / 30);
      g.fillStyle = INK; el(g, 0, 0, 30, 30); g.fillStyle = '#b9b1a3'; el(g, 0, 0, 12, 12);
      g.strokeStyle = '#b9b1a3'; g.lineWidth = 5; g.beginPath(); g.moveTo(-22, 0); g.lineTo(22, 0); g.moveTo(0, -22); g.lineTo(0, 22); g.stroke();
      g.restore();
    });
    g.restore();
  }
  /* an empty feature slot (TRAFFIC / ALTERNATE ROUTES): CAN’T GET / OFFLINE prints into it on its word */
  function slot(g, title, x, y, w, h, a, pk, seed) {
    if (a <= 0) return;
    var e = eout(clamp(a, 0, 1)), ex = EXITING; if (a < 1) EXITING = true;
    g.save(); g.translate(x, y + 240 * (1 - e) + 3 * lp(CURT, 8, seed * .13)); g.globalAlpha *= seg(e, 0, .4);
    g.fillStyle = 'rgba(0,0,0,.4)'; rr(g, -w / 2 + 7, -h / 2 + 10, w, h, 18); g.fill();
    g.fillStyle = INK; rr(g, -w / 2, -h / 2, w, h, 18); g.fill();
    g.strokeStyle = 'rgba(244,237,224,.5)'; g.lineWidth = 4; rr(g, -w / 2, -h / 2, w, h, 18); g.stroke();
    prop(g, 'slot', -w / 2, -h / 2, w / 2, h / 2);
    onprop(function () {
      txt(g, title, 0, -h / 2 + 42, 46, CREAM, 'center', 900, DISP, w - 30, 1, 40, 'condensed');
      g.strokeStyle = 'rgba(244,237,224,.35)'; g.lineWidth = 4; g.setLineDash([16, 12]); rr(g, -w / 2 + 22, -h / 2 + 78, w - 44, h - 98, 12); g.stroke(); g.setLineDash([]);
      if (pk > 0) {
        var k = eout(clamp(pk, 0, 1)), s2 = lerp(1.35, 1, k), nr = NOREC; if (pk < 1) NOREC = true;
        g.save(); g.translate(0, -h / 2 + 78 + (h - 98) / 2 + 4); g.rotate(-.04); g.scale(s2, s2); g.globalAlpha *= clamp(pk * 3, 0, 1);
        g.fillStyle = 'rgba(244,237,224,.1)'; rr(g, -150, -58, 300, 116, 12); g.fill();
        g.strokeStyle = '#c9c1b4'; g.lineWidth = 5; rr(g, -150, -58, 300, 116, 12); g.stroke();
        txt(g, SRC.cant[0], 0, -24, 48, '#e6dfd2', 'center', 900, DISP, 270, 1, 40, 'condensed');
        txt(g, SRC.cant[1], 0, 28, 48, '#e6dfd2', 'center', 900, DISP, 270, 1, 40, 'condensed');
        g.restore(); NOREC = nr;
      }
    });
    g.restore(); EXITING = ex;
  }
  /* the loupe: a paper ring that magnifies the map around (cx, cy) design coords, drawn at (x, y) screen */
  function loupe(g, x, y, r, k, mag, cx, cy, o) {
    if (k <= 0) return;
    var e = eout(clamp(k, 0, 1)), ex = EXITING; if (k < 1) EXITING = true;
    g.save(); g.translate(x, y); g.scale(lerp(.3, 1, e), lerp(.3, 1, e)); g.globalAlpha *= seg(e, 0, .4);
    g.fillStyle = 'rgba(0,0,0,.42)'; el(g, 10, 14, r + 14, r + 14);
    g.save(); g.beginPath(); g.arc(0, 0, r, 0, 6.283); g.clip(); g.scale(mag, mag); g.translate(-cx, -cy); o.base = true; o.ls = .7; drawMap(g, o); g.restore();
    g.strokeStyle = '#d8cfbf'; g.lineWidth = 18; g.beginPath(); g.arc(0, 0, r + 6, 0, 6.283); g.stroke();
    g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, r + 15, 0, 6.283); g.stroke();
    prop(g, 'loupe', -r - 15, -r - 15, r + 15, r + 15);
    g.restore(); EXITING = ex;
  }

  /* ---------- the grounds: one flat paper tone per act ---------- */
  var TS = [hex('#1f2a3a'), hex('#2b384b'), hex('#141b26')], TT = [hex('#1f3b31'), hex('#2a4d40'), hex('#142720')],
      TC = [hex('#3c2b3f'), hex('#4f3a53'), hex('#25192a')];
  var PAL = { test: TS, phone: TT, modes: TC, edge: TS };
  var STG = TS[2];

  /* the headline banner: WILL THIS ROUTE WORK? on one line (frame 0's only words) */
  function banner(g, a, out, drop) {
    if (a <= 0 || out >= 1) return;
    var w = 820, h = 128, ex = EXITING; if (out > 0 || a < 1 || drop > 0) EXITING = true;
    g.save(); g.translate(510, 530 - 80 * (drop || 0)); if (out > 0) { var eo = eio(out); g.rotate(-.1 * eo); g.translate(-120 * eo, -90 * eo); g.globalAlpha *= 1 - eo; }
    g.globalAlpha *= a; g.rotate(-.012);
    g.fillStyle = 'rgba(0,0,0,.4)'; rr(g, -w / 2 + 9, -h / 2 + 12, w, h, 10); g.fill();
    g.fillStyle = PAPER; rr(g, -w / 2, -h / 2, w, h, 10); g.fill(); rr(g, -w / 2, -h / 2, w, h, 10); grainIn(g, -w / 2, -h / 2, w, h, 9101, .8);
    prop(g, 'banner', -w / 2, -h / 2, w / 2, h / 2);
    onprop(function () {
      var bp = 108; font(g, bp, 900, DISP, 'extra-condensed'); var s1 = OURS.head[0], s2 = OURS.head[1];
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
      txt(g, L[0], -w / 2 + 88, -32, 54, INK, 'left', 900, DISP, w - 120, 1, 46, 'condensed');
      txt(g, L[1], -w / 2 + 88, 28, 54, INK, 'left', 900, DISP, w - 330, 1, 46, 'condensed');
    });
    if (Math.floor(t * 3) % 2) { font(g, 54, 900, DISP, 'condensed'); var cw = g.measureText(L[1]).width; g.fillStyle = INK; g.fillRect(-w / 2 + 94 + cw, 0, 5, 56); }
    EXITING = ex; g.restore();
  }
  /* the scope chip: IF YOU SAVED THE AREA · GOOGLE MAPS HELP (≥ 44 px from 0.8 s) */
  function scopeChip(g, x, y, a, sc, out) {
    if (a <= 0 || out >= 1) return;
    var ex = EXITING; if (a < 1 || out > 0) EXITING = true;
    g.save(); if (out > 0) peelT(g, x - 150, y + 80, eio(out));
    onprop(function () { chip2(g, SRC.scope, x, y, { px: 52, w: 400, sub: [SRC.help], subpx: 38, subst: 'condensed', bg: CREAM, line: INK, a: a, s: sc, rot: .02 }); });
    g.restore(); EXITING = ex;
  }

  /* =====================================================================================================
     ACT A: THE TEST (hook → ask). Frame 0: the paper map (cropped to 540 tall) with the saved box and the example route
     poking past it, WILL THIS ROUTE WORK? above, and a landscape phone (612 px wide) under it showing four empty bars.
     In the first 1.3 s the map settles from 1.05×, the phone glides 90 px into place; NO SIGNAL pops at 0.3 s.
     ===================================================================================================== */
  var PL = { x: 510, y: 1268, s: .85 }, MHA = 540;
  function f0k(t) { return eout(seg(t, 0, 1.3)); }
  function f0Phone(t) { var e = f0k(t); return { x: PL.x + 90 * (1 - e), y: PL.y + 6 * (1 - e), s: PL.s, rot: -.05 * (1 - e) }; }
  function f0Map(t) { return 1 + .05 * (1 - f0k(t)); }
  /* the landscape phone: body 720 × 360, screen 688 × 328; a nav map on the left, a turn panel on the right; the
     status bar carries NO SIGNAL (o.ns 0..1) and four hollow bars (o.flash) */
  function phoneL(g, P, o) {
    o = o || {};
    g.save(); g.translate(P.x, P.y); g.rotate(P.rot || 0); g.scale(P.s, P.s);
    g.fillStyle = 'rgba(0,0,0,.42)'; rr(g, -360 + 14, -180 + 16, 720, 360, 60); g.fill();
    g.fillStyle = '#2a2f38'; rr(g, -360, -180, 720, 360, 60); g.fill();
    rr(g, -360, -180, 720, 360, 60); grainIn(g, -360, -180, 720, 360, 9602, .8);
    g.strokeStyle = 'rgba(244,237,224,.35)'; g.lineWidth = 4; rr(g, -360, -180, 720, 360, 60); g.stroke();
    prop(g, 'phone', -360, -180, 360, 180);
    var sx0 = -344, sy0 = -164, sw = 688, sh = 328;
    g.fillStyle = '#0c0f13'; rr(g, sx0, sy0, sw, sh, 46); g.fill();
    g.save(); rr(g, sx0, sy0, sw, sh, 46); g.clip();
    onprop(function () {
      /* the nav map */
      g.save(); g.translate(sx0 + 210, sy0 + sh / 2 + 34); g.scale(.62, .62); g.translate(-470, -270);
      drawMap(g, { base: true, box: 1, route: 1, ls: 1.2 });
      var ap = ptAt(RT, RTL, o.arrow || 0); navArrow(g, ap[0], ap[1], ap[2], 1.7);
      g.restore();
      g.fillStyle = OUTB; g.fillRect(sx0 + 440, sy0, sw - 440, sh);
      g.strokeStyle = CREAM; g.lineWidth = 14; g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(sx0 + 520, sy0 + 270); g.lineTo(sx0 + 520, sy0 + 170); g.lineTo(sx0 + 600, sy0 + 170); g.stroke();
      g.fillStyle = CREAM; poly(g, [[sx0 + 596, sy0 + 140], [sx0 + 640, sy0 + 170], [sx0 + 596, sy0 + 200]]); g.fill();
      /* the status bar */
      g.fillStyle = 'rgba(12,15,19,.82)'; g.fillRect(sx0, sy0, sw, 96);
      var fl = clamp(o.flash || 0, 0, 1), bc = fl > 0 ? mixc(hex(CREAM), hex(HL), fl) : CREAM;
      for (var i = 0; i < 4; i++) { var bx = sx0 + sw - 176 + i * 34, bh = 26 + i * 16, by = sy0 + 86; g.strokeStyle = bc; g.lineWidth = 6 + 2 * fl; g.strokeRect(bx, by - bh, 22, bh); }
      /* the coral slash across the empty bars (frame 0's stake, no words) */
      g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.moveTo(sx0 + sw - 186 + 3, sy0 + 92 + 4); g.lineTo(sx0 + sw - 56 + 3, sy0 + 10 + 4); g.stroke();
      g.strokeStyle = HOT; g.beginPath(); g.moveTo(sx0 + sw - 186, sy0 + 92); g.lineTo(sx0 + sw - 56, sy0 + 10); g.stroke();
      if (o.ns > 0) {
        var k = eout(clamp(o.ns, 0, 1)), nr = NOREC; if (o.ns < 1) NOREC = true;
        chip(g, 'NO SIGNAL', sx0 + 150, sy0 + 48, { px: 58, wt: 900, st: 'condensed', bg: CREAM, fg: INK, r: 12, shadow: false, s: lerp(1.3, 1, k) * (1 + .06 * (o.nsp || 0)), a: clamp(o.ns * 3, 0, 1) });
        NOREC = nr;
      }
    });
    g.restore();
    g.fillStyle = '#050608'; el(g, -322, 0, 13, 13);
    g.restore();
  }
  function dotA(t) { return (DCROSS - 60) * eio(seg(t, 0, 5.4)); }
  /* the map at the frame-0 framing: the map scaled by `sc` about (510, 880) */
  function mapAt(g, sc, fn) { g.save(); g.translate(510, 880); g.scale(sc, sc); g.translate(-510, -880); fn(); g.restore(); }
  function testScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t, TS); return; }
    var shade = eio(seg(t, K.saved - .05, K.area + .1));
    var trace = RLEN * eio(seg(t, K.would - .05, K.work + .1)), tA = 1 - seg(t, K.QK + .3, K.QK + .8);
    quiet(function () {
      mapAt(g, f0Map(t), function () {
        bigMap(g, { shade: shade, route: 1, dot: dotA(t), trace: trace * tA, mh: MHA });
        onprop(function () {
          tag(g, 'SAVED AREA', 407, 650, seg(tq(t), .22, .3), -.01, 340, INK, 'rgba(243,213,140,.97)', 40);
          tag(g, OURS.example, 770, 1040, seg(tq(t), 1.0, 1.08), .01, 300, INK, 'rgba(236,230,218,.95)', 40);
        });
      });
    }, t < 1.35);
    quiet(function () { phoneL(g, f0Phone(t), { arrow: dotA(t), ns: seg(t, .2, .3), nsp: bump(t, K.signal - .02, .3), flash: bump(t, .2, .3) + bump(t, K.signal - .05, .3) }); }, t < 1.35);
    /* IF YOU SAVED THE AREA · GOOGLE MAPS HELP from 0.8 s, laid over the phone's right side */
    quiet(function () { scopeChip(g, 700 + 260 * Math.pow(1 - eout(seg(t, .5, .8)), 2), 1262, seg(tq(t), .5, .58), lerp(1.12, 1, eout(seg(t, .5, .68))) * (1 + .02 * Math.sin(t * 1.7)), seg(t, K.ask - .2, K.ask + .05)); }, t < .82);
    /* frame 0's headline; the search bar lands fully typed on "works"; the headline comes back on "would" */
    var back = seg(t, K.would - .14, K.would), SB = K.works - .1;
    banner(g, 1, seg(t, SB - .04, SB + .08) * (1 - back), back > 0 && back < 1 ? 1 - eout(back) : 0);
    searchCard(g, 510, 530, t, SB, seg(t, K.would - .2, K.would - .06), K.SL);
    var qa = seg(t, K.QK - .1, K.QK);
    if (qa > 0) qmark(g, 852, 820 + 5 * Math.sin(t * 3), 170, INK, qa, .1 + .04 * Math.sin(t * 2.2), lerp(1.4, 1, eout(seg(t, K.QK - .1, K.QK + .1))) * (1 + .1 * bump(t, K.QK, .26)));
  }

  /* =====================================================================================================
     ACT B: SAVE THE AREA (tap → guide). TONIGHT, ONLINE: the phone at full size, Wi-Fi on; the profile circle tapped,
     the Offline maps row, Select your own map, the marquee draws the box, Download fills. ON THE ROAD, NO BARS: Wi-Fi
     off, the car arrow drives a route inside the box. Every screen is RE-CREATED.
     ===================================================================================================== */
  var PB = { x: 600, y: 950, s: 1.2 };
  function scrHome(t) {
    return function (g, sx0, sy0, sw, sh) {
      scrMap(g, sx0, sy0, sw, sh, .9, 300 + 10 * lp(CURT, 3, .2), 420, { box: 0, route: 0, ls: 1 });
      g.fillStyle = 'rgba(0,0,0,.2)'; rr(g, sx0 + 22, sy0 + 80, sw - 40, 70, 35); g.fill();
      g.fillStyle = PAPER; rr(g, sx0 + 18, sy0 + 74, sw - 36, 70, 35); g.fill();
      g.strokeStyle = INK; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.arc(sx0 + 56, sy0 + 104, 11, 0, 6.283); g.stroke(); g.beginPath(); g.moveTo(sx0 + 64, sy0 + 112); g.lineTo(sx0 + 73, sy0 + 121); g.stroke();
      var px = sx0 + sw - 56, py = sy0 + 109;
      var pp = 1 + .15 * bump(t, K.profile - .02, .3); g.save(); g.translate(px, py); g.scale(pp, pp); g.translate(-px, -py);
      g.fillStyle = OUTB; el(g, px, py, 24, 24); g.strokeStyle = CREAM; g.lineWidth = 4; g.beginPath(); g.arc(px, py, 24, 0, 6.283); g.stroke();
      g.fillStyle = CREAM; el(g, px, py - 5, 8, 8); g.beginPath(); g.arc(px, py + 16, 13, Math.PI, 0); g.fill(); g.restore();
      tapRing(g, px, py, t, K.profile, K.offl - .1, 36);
      /* the menu sheet slides up on "then": one row, Offline maps */
      var mk2 = eout(seg(t, K.then - .2, K.then + .15));
      if (mk2 > 0) {
        var my = sy0 + sh - 190 * mk2;
        g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(sx0, sy0, sw, sh);
        g.fillStyle = PAPER; rr(g, sx0 + 8, my, sw - 16, 240, 26); g.fill();
        g.fillStyle = '#c9bfae'; rr(g, sx0 + sw / 2 - 30, my + 14, 60, 8, 4); g.fill();
        var hl = seg(t, K.offl - .02, K.offl + .1);
        if (hl > 0) { g.fillStyle = 'rgba(63,116,120,' + (.18 * hl) + ')'; rr(g, sx0 + 20, my + 44, sw - 40, 92, 16); g.fill(); }
        cloudIcon(g, sx0 + 62, my + 88, 1, INK);
        var nr = NOREC; if (mk2 < 1) NOREC = true;
        txt(g, SRC.ui.offline, sx0 + 108, my + 90, 36, INK, 'left', 800, DISP, sw - 130, 1, 30, 'condensed');
        NOREC = nr;
        tapRing(g, sx0 + 62, my + 88, t, K.offl, K.offl + .5, 40);
      }
    };
  }
  /* the Offline maps page: Select your own map; the marquee; Download and its bar */
  function scrOffline(t) {
    return function (g, sx0, sy0, sw, sh) {
      g.fillStyle = PAPER; g.fillRect(sx0, sy0, sw, sh);
      g.strokeStyle = INK; g.lineWidth = 6; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(sx0 + 46, sy0 + 92); g.lineTo(sx0 + 32, sy0 + 106); g.lineTo(sx0 + 46, sy0 + 120); g.stroke();
      txt(g, SRC.ui.offline, sx0 + 64, sy0 + 106, 40, INK, 'left', 900, DISP, sw - 90, 1, 30, 'condensed');
      pillBtn(g, SRC.ui.select, sx0 + sw / 2, sy0 + 184, sw - 36, 64, false, bump(t, K.pick - .02, .3), 31);
      tapRing(g, sx0 + sw - 44, sy0 + 184, t, K.pick, K.own - .1, 34);
      /* the mini map: the marquee draws itself on "own map", snaps shut, shades */
      var mx0 = sx0 + 18, my0 = sy0 + 236, mw = sw - 36, mh = 330, sc = mw / 640;
      g.save(); rr(g, mx0, my0, mw, mh, 14); g.clip();
      var mq = eio(seg(t, K.own - .1, K.mapW + .15)), snap = bump(t, K.mapW + .15, .22);
      g.translate(mx0 + mw / 2, my0 + mh / 2); g.scale(sc * (1 + .03 * snap), sc * (1 + .03 * snap)); g.translate(-300, -300);
      drawMap(g, { base: true, box: mq > 0 ? 1 : 0, marq: mq, shade: seg(t, K.mapW + .1, K.mapW + .3), route: 0, ls: 1.5 });
      g.restore();
      g.strokeStyle = 'rgba(33,29,38,.4)'; g.lineWidth = 3; rr(g, mx0, my0, mw, mh, 14); g.stroke();
      var dshow = seg(t, K.pick - .2, K.pick);
      if (dshow > 0) {
        g.save(); g.globalAlpha *= dshow;
        pillBtn(g, SRC.ui.download, sx0 + sw / 2, sy0 + 608, 230, 64, true, bump(t, K.download - .02, .3), 34);
        var pf = eio(seg(t, K.download + .1, K.DL));
        g.fillStyle = '#d3c9b6'; rr(g, sx0 + 34, sy0 + 660, sw - 68, 14, 7); g.fill();
        if (pf > 0) { g.fillStyle = OUTB; rr(g, sx0 + 34, sy0 + 660, (sw - 68) * pf, 14, 7); g.fill(); }
        g.restore();
        tapRing(g, sx0 + sw / 2 + 98, sy0 + 608, t, K.download, K.guide - .2, 34);
      }
    };
  }
  function scrNav(t) {
    return function (g, sx0, sy0, sw, sh) {
      var d = R2LEN * eio(seg(t, K.guide - .1, K.GD));
      scrMap(g, sx0, sy0, sw, sh, .66, 290, 300, { box: 1, shade: 1, route: 0, rt2: true, car: d, ls: 1.2 });
      navBanner(g, sx0, sy0, sw);
    };
  }
  function miniTest(g, x, y, a, sc, t) {
    var w = 200, h = 236;
    g.save(); g.translate(x - 260 * (1 - a), y); g.rotate(-.05 + .015 * lp(CURT, 5, .3)); g.scale(sc, sc); g.globalAlpha *= clamp(a * 2, 0, 1);
    g.fillStyle = 'rgba(0,0,0,.38)'; g.fillRect(-w / 2 + 8, -h / 2 + 11, w, h);
    g.fillStyle = PAPER; cut(g, [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], mulberry(7711), 1.3);
    prop(g, 'mini test', -w / 2, -h / 2, w / 2, h / 2);
    g.save(); g.beginPath(); g.rect(-w / 2 + 12, -h / 2 + 12, w - 24, h - 24); g.clip();
    g.translate(-w / 2 + 12, -h / 2 + 12); g.scale((w - 24) / 700, (w - 24) / 700); g.translate(10, -10);
    drawMap(g, { base: true, box: 1, shade: 1, route: 1, ls: 2.6 });
    g.restore();
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-w / 2 + 12, -h / 2 + 12, 1, 1);
    g.restore();
    var qa = seg(t, K.guide - .05, K.guide + .15) * a;
    if (qa > 0) qmark(g, x + 50 - 260 * (1 - a), y - 96, 120, HOT, qa, .12 + .04 * Math.sin(t * 2.4), sc * lerp(1.3, 1, eout(seg(t, K.guide - .05, K.guide + .2))));
  }
  function phoneScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t, TT); return; }
    var E0 = S('phone').t0, ex = EXITING; if (t < E0 + .05) EXITING = true;
    var pg = eio(seg(t, K.offl + .24, K.offl + .5)), nav = eio(seg(t, K.guide - .16, K.guide + .14));
    var push = 1 + .015 * eio(seg(t, K.own - .2, K.DL)) - .015 * nav, bob = 4 * Math.sin(t * 1.3);
    var P = { x: PB.x, y: PB.y + bob, s: PB.s * push };
    var wifi = 1 - seg(t, K.guide - .1, K.guide + .12);
    quiet(function () {
      phone(g, P, { bars: 0, wifi: wifi, flash: bump(t, K.noW - .02, .34) + bump(t, K.GD, .3), screen: function (g2, sx0, sy0, sw, sh) {
        var exS = EXITING; if ((pg > 0 && pg < 1) || (nav > 0 && nav < 1)) EXITING = true;
        if (nav < 1 && pg < 1) { g2.save(); g2.translate(-sw * pg, 0); scrHome(t)(g2, sx0, sy0, sw, sh); g2.restore(); }
        if (nav < 1 && pg > 0) { g2.save(); g2.translate(sw * (1 - pg), 0); var nr = NOREC; if (pg < 1) NOREC = true; scrOffline(t)(g2, sx0, sy0, sw, sh); NOREC = nr; g2.restore(); }
        if (nav > 0) { g2.save(); g2.translate(0, sh * (1 - nav)); var nr2 = NOREC; if (nav < 1) NOREC = true; scrNav(t)(g2, sx0, sy0, sw, sh); NOREC = nr2; g2.restore(); }
        EXITING = exS;
      } });
    }, t < E0 + .05);
    EXITING = ex;
    /* the time cards */
    var n1 = seg(tq(t), E0 - .3, E0 - .2), n1o = seg(t, K.guide - .14, K.guide);
    if (n1 > 0 && n1o < 1) quiet(function () { g.save(); peelT(g, 100, 680, eio(n1o)); note(g, OURS.tonight.split(' '), 225, 600, 1, -.04, 250); g.restore(); }, n1 < 1 || n1o > 0);
    var n2 = seg(tq(t), K.guide - .06, K.guide + .02);
    if (n2 > 0) quiet(function () { var k = eout(seg(t, K.guide - .06, K.guide + .12)); g.save(); g.translate(0, -40 * (1 - k)); note(g, OURS.road, 226, 620, n2, .03, 250); g.restore(); }, n2 < 1);
    onprop(function () { tag(g, OURS.recreated, 225, 760, seg(tq(t), E0 - .3, E0 - .2), .02, 280, CREAM, 'rgba(16,22,28,.92)', 38); });
    txt(g, SRC.g6, 510, 1414, 36, CREAM, 'center', 800, DISP, 820, seg(tq(t), E0 - .3, E0 - .2) * .95 + .05, 36, 'condensed');
    /* CAN GUIDE YOU · GOOGLE MAPS HELP, on "guide" */
    var ga = seg(tq(t), K.guide - .04, K.guide + .04);
    /* the re-hook: frame 0's test, small, pinned to the right — the box, the tip past it, a ? (no words) */
    var rk = seg(t, K.guide - .2, K.guide + .1), rko = seg(t, K.walk - .3, K.walk - .1);
    if (rk > 0 && rko < 1) quiet(function () { miniTest(g, 222, 1010, eout(rk) * (1 - rko), 1 + .08 * bump(t, K.GD - .02, .3) + .05 * bump(t, K.noW - .02, .3), t); }, rk < 1 || rko > 0);
    if (ga > 0) quiet(function () { onprop(function () { chip2(g, SRC.guide, 600, 1262, { px: 62, w: 520, sub: [SRC.help], subpx: 38, subst: 'condensed', bg: CREAM, line: INK, a: ga, s: lerp(1.2, 1, eout(seg(t, K.guide - .04, K.guide + .14))) * (1 + .05 * bump(t, K.GD - .02, .26)), rot: -.02 }); }); }, ga < 1);
  }

  /* =====================================================================================================
     ACT C: OFFLINE LIMITS (walk → drive). Cut-paper sneakers, bike and bus drop on their words; on "unavailable" each
     greys and a torn grey strip is slapped across it. The paper car rolls the paper road on "Driving"; TRAFFIC and
     ALTERNATE ROUTES sit low (y 1160–1370) and CAN'T GET / OFFLINE prints into them on "no" and "traffic".
     ===================================================================================================== */
  var TX = [234, 510, 788], TY = 625, PSC = 1.12;
  function modesScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t, TC); return; }
    var E0 = S('modes').t0, ex = EXITING; if (t < E0 + .05) EXITING = true;
    var lands = [E0 + .02, K.biking, K.transit];
    quiet(function () {
      ['feet', 'bike', 'bus'].forEach(function (kind, i) {
        var a = seg(t, lands[i] - .26, lands[i]), gk = eio(seg(t, K.unav - .05 + i * .07, K.unav + .14 + i * .07));
        var pulse = bump(t, K.WK - .02, .24);
        g.save(); g.translate(TX[i], TY); g.scale(1 + .03 * pulse, 1 + .03 * pulse); g.translate(-TX[i], -TY);
        modeProp(g, kind, TX[i], TY, a, gk, i + 1);
        g.restore();
      });
      /* the paper road and the car: parked, then rolling on "Driving" */
      sheet(g, 100, 985, 920, 1105, 6401, '#cfc3aa', 'road');
      g.save(); g.beginPath(); g.rect(100, 985, 820, 120); g.clip();
      g.strokeStyle = 'rgba(33,29,38,.55)'; g.lineWidth = 8; g.setLineDash([46, 34]); g.lineDashOffset = -80 * Math.round(TEND * 1.5) * CURT / TEND; g.beginPath(); g.moveTo(90, 1066); g.lineTo(930, 1066); g.stroke(); g.setLineDash([]);
      g.restore();
      var drv = eio(seg(t, K.drive - .05, K.driveEnd + .3)), cx = 270 + 400 * drv + 40 * seg(t, K.driveEnd + .3, K.catch + .2);
      carSide(g, cx, 990 + 2 * Math.sin(t * 9) * seg(t, K.drive - .1, K.drive + .2), .9, cx * 1.1);
    }, t < E0 + .05);
    EXITING = ex;
    /* UNAVAILABLE OFFLINE · GOOGLE MAPS HELP under the three */
    var ua = seg(tq(t), K.unav - .04, K.unav + .04);
    if (ua > 0) quiet(function () { chip2(g, SRC.unav, 510, 832, { px: 52, w: 560, sub: [SRC.help], subpx: 38, subst: 'condensed', bg: '#cfc8bb', line: INK, a: ua, s: lerp(1.2, 1, eout(seg(t, K.unav - .04, K.unav + .12))) * (1 + .04 * bump(t, K.WK - .02, .24)), rot: -.012 }); }, ua < 1);
    /* the two slots rise on "Driving"; CAN'T GET / OFFLINE prints on "no" and "traffic" */
    var sa = seg(t, K.drive - .1, K.drive + .25);
    quiet(function () {
      slot(g, SRC.traffic, 300, 1262, 380, 210, sa, seg(t, K.noD - .02, K.noD + .1), 1);
      slot(g, SRC.alt, 720, 1262, 380, 210, seg(t, K.drive - .02, K.drive + .33), seg(t, K.traffic - .02, K.traffic + .1), 2);
    }, sa < 1);
    var ca = seg(tq(t), K.traffic + .1, K.traffic + .18);
    if (ca > 0) quiet(function () { chip(g, SRC.help, 510, 1404, { px: 38, wt: 900, st: 'condensed', bg: CREAM, fg: INK, line: INK, lw: 3, r: 10, a: ca, s: 1 + .05 * bump(t, K.DR - .02, .24), maxw: 820 }); }, ca < 1);
  }

  /* =====================================================================================================
     ACT D: THE EDGE (catch → end). A hard cut back to the map, scaling up from 0.6×: Google's G4 words underlined as
     spoken; the box pulses; on "edge" its right side flares and a loupe opens on the crossing (the tip stays coral).
     "Look back": the clipping peels, the headline returns, a paper car arrow drives the route and stalls on the dashed
     line. "It runs past your saved map": the camera pushes 1.15× into the crossing, the tip greys, the coral ring, the
     stamp; the arrow greys on the thump. The stamp peels before "Does"; the route lifts, the box is blank; frame 0 returns.
     ===================================================================================================== */
  var PUSHC = [640, 720];
  function edgeScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t - TEND, TS); return; }
    var E0 = S('edge').t0, ex = EXITING;
    var back = eio(seg(t, TEND - .55, TEND - 1 / 60)), lift = eio(seg(t, K.end - .05, K.end + .35)) * (1 - back);
    var grey = back > 0 ? 0 : eio(seg(t, K.past - .1, K.past + .3)) * (1 - lift);
    var pulse = bump(t, K.fit - .05, .3) + bump(t, K.CT - .02, .3);
    var edgeHL = bump(t, K.edgeW - .08, .7) + .6 * bump(t, K.TH - .02, .3);
    /* the car arrow: parked at the start; drives on "look", reaches the line on the tick, stalls (a small shudder), greys on the thump */
    var drive = eio(seg(t, K.look - .05, K.LK)), stall = seg(t, K.LK, K.AN), arrowD = (DCROSS - 10) * drive + (stall > 0 && stall < 1 ? 3 * Math.sin(t * 52) * (1 - stall) : 0);
    var arrowG = eio(seg(t, K.AN - .03, K.AN + .12)), arrowA = (1 - lift) * (1 - back);
    var scIn = lerp(.6, 1, eout(seg(t, E0, E0 + .38)));
    var push = (1 + .06 * eio(seg(t, K.answer - .05, K.AN)) + .06 * eio(seg(t, K.AN, K.end - .3))) * (1 - eio(seg(t, K.end - .3, K.end + .3))) + eio(seg(t, K.end - .3, K.end + .3));
    var mh = lerp(MH, 690, eio(seg(t, K.look - .2, K.look + .4))), bk = 0;
    if (back > 0) { mh = lerp(690, MHA, back); bk = back; }
    var msc = lerp(1, f0Map(1 / 60), bk);
    var circ = eio(seg(t, K.runs - .05, K.past + .15));
    var moving = t < E0 + .4 || push > 1.0005 || lift > 0 || back > 0;
    g.save();
    g.translate(510, 1010); g.scale(scIn, scIn); g.translate(-510, -1010);
    g.translate(PUSHC[0], PUSHC[1]); g.scale(push, push); g.translate(-PUSHC[0], -PUSHC[1]);
    quiet(function () {
      mapAt(g, msc, function () {
        bigMap(g, { shade: 1 - back, pulse: pulse, edgeHL: edgeHL, route: 1, grey: grey, lift: lift, mh: mh, dot: back > 0 ? 0 : null, dotA: seg(t, TEND - .5, TEND - .2),
          arrow: back > 0 ? null : arrowD, arrowG: arrowG, arrowA: arrowA });
        /* the coral ring round the tip outside the box (lifts with the route) */
        if (circ > 0 && lift < 1 && back <= 0) {
          var c = mapXY(600, 85);
          g.save(); g.globalAlpha *= 1 - eio(lift); g.translate(0, -90 * eio(lift)); g.strokeStyle = HOT; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath();
          for (var q = 0; q <= 60 * circ; q++) { var a = -2.4 + q / 60 * 6.75, rx = 108 + 6 * Math.sin(q * .7), ry = 90 + 5 * Math.cos(q * .9); var px = c[0] + Math.cos(a) * rx, py = c[1] + Math.sin(a) * ry; if (q) g.lineTo(px, py); else g.moveTo(px, py); }
          g.stroke(); g.restore();
        }
        onprop(function () {
          var ta = seg(tq(t), E0 + .3, E0 + .38);
          tag(g, 'SAVED AREA', 407, 650, ta * (1 - seg(t, K.end - .1, K.end + .05)), -.01, 340, INK, 'rgba(243,213,140,.97)', 40);
          tag(g, OURS.example, 770, 1040, ta * (1 - seg(t, K.end - .02, K.end + .12)), .01, 300, INK, 'rgba(236,230,218,.95)', 40);
        });
      });
    }, moving);
    g.restore();
    EXITING = ex;
    /* the loupe on the crossing: opens on "edge", leaves on "look" (the tip in it stays coral) */
    var lk = seg(t, K.edgeW - .06, K.edgeW + .3) * (1 - seg(t, K.look - .2, K.look));
    if (lk > 0) {
      var cr = mapXY(BOXD.x1, 110), lx = 735, ly = 1000, lp2 = 1 + .05 * bump(t, K.TH - .02, .26);
      g.save(); g.globalAlpha *= seg(lk, 0, .3); g.strokeStyle = INK; g.lineWidth = 6; g.setLineDash([2, 14]); g.lineCap = 'round'; g.beginPath(); g.moveTo(cr[0] + 10, cr[1] + 18); g.lineTo(lerp(cr[0] + 10, lx - 40, eout(lk)), lerp(cr[1] + 18, ly - 120, eout(lk))); g.stroke(); g.setLineDash([]); g.restore();
      g.save(); g.translate(lx, ly); g.scale(lp2, lp2); g.translate(-lx, -ly);
      loupe(g, lx, ly, 132, lk, 2.1, BOXD.x1 + 30, 110, { shade: 1, route: 1, grey: 0, pulse: 0, edgeHL: edgeHL });
      g.restore();
    }
    /* Google's words: G4, cut at the front; "the entire route is within the offline map" underlined as spoken */
    var pin2 = seg(tq(t), E0 + .06, E0 + .14), pout = seg(t, K.look - .2, K.look);
    var ul0 = eio(seg(t, K.entire - .08, K.fit + .1)), ul1 = eio(seg(t, K.fit + .05, K.mapC + .2));
    quiet(function () { plateU(g, 130, 1180, 760, SRC.g4, 48, [SRC.help], 9804, pin2, pout, [[0, SRC.g4[0].indexOf('THE ENTIRE'), SRC.g4[0].length, ul0], [1, 0, SRC.g4[1].length - 2, ul1]]); }, pin2 < 1 || pout > 0);
    /* the headline comes back on "look", leaves on "Does", drops back for frame 0 */
    var hb = seg(t, K.look - .12, K.look + .02), ho = seg(t, K.end - .1, K.end + .06), bd = seg(t, TEND - .34, TEND - .12);
    if (bd > 0) banner(g, bd, 0, 1 - eout(bd));
    else banner(g, hb, ho, hb < 1 ? 1 - eout(hb) : 0);
    /* the hero stamp: on "It", pulses on the thump, peeled before "Does" so the end card is clean */
    var so = eio(seg(t, K.end - .15, K.end + .02));
    if (t >= K.answer && so < 1) quiet(function () {
      g.save(); peelT(g, 300, 1372, so); var sp = 1 + .05 * bump(t, K.AN - .02, .26); g.translate(470, 1290); g.scale(sp, sp); g.translate(-470, -1290);
      stamp(g, OURS.hero, 470, 1290, t, K.answer, 86, INK, -.05, .7, '#f6efe2'); g.restore();
    }, so > 0);
    /* the phone flies back into frame 0's place */
    var pk = seg(t, TEND - .55, TEND - 1 / 60);
    if (pk > 0) quiet(function () { var P = f0Phone(1 / 60), e = eout(pk); phoneL(g, { x: P.x, y: P.y + 420 * (1 - e), s: P.s, rot: P.rot - .08 * (1 - e) }, { arrow: dotA(1 / 60), ns: 0, flash: 0 }); }, true);
  }

  /* ---------- captions ---------- */
  var CAPGROUPS = { hook: [[2, 4]], yes: [[4], [3, 3]], ask: [[5]], tap: [[1, 4], [3]], pick: [[4, 1]], guide: [[4, 4]], walk: [[3, 2], [2]], drive: [[3, 4]], catch: [[4, 5]], edge: [[3], [2, 3]], look: [[3, 3]], answer: [[3, 3]], end: [[2, 2]] };
  var CAPS = [];
  VO.lines.forEach(function (l) {
    var G = CAPGROUPS[l.id]; if (!G) return; var i = 0;
    G.forEach(function (card0) { var n = card0.reduce(function (a, b) { return a + b; }, 0), ws = l.words.slice(i, i + n); i += n; CAPS.push({ id: l.id, t0: ws[0].t0, t1: ws[ws.length - 1].t1, words: ws, split: card0 }); });
    if (i !== l.words.length) throw new Error('caption groups for ' + l.id + ' cover ' + i + ' of ' + l.words.length + ' words');
  });
  var STRESS = [['hook', 'works.'], ['yes', 'save'], ['ask', 'route'], ['tap', 'Offline'], ['pick', 'Download.'], ['guide', 'signal.'], ['walk', 'unavailable.'], ['drive', 'traffic'], ['catch', 'entire'], ['edge', 'promise'], ['look', 'back'], ['answer', 'past'], ['end', 'fit?']]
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
    var o1 = !nx ? Math.min(card0.t1 + .2, TEND - .36) : keep ? ns - (nx.id === 'end' ? .2 : .04) : Math.min(card0.t1 + .5, ns - (nx.id === 'end' ? .2 : .04)), o0 = o1 - .1;
    SC.forEach(function (Sc) { var tr = Sc.t0 - (Sc.tw || 0); if (tr > s + .3 && tr < ns && tr + .06 < o1) { o1 = tr + .06; o0 = o1 - .1; } });
    var fi = seg(t, s, s + .08), out = 1 - seg(t, o0, o1);
    if (fi * out <= 0) return;
    var k = clamp(spring(t - s, 3.2, .8), 0, 1.04);
    var BIG = card0.id === 'end'; g.save(); var cpx = BIG ? 112 : CAPPX; font(g, cpx, 800, DISP, 'semi-expanded');
    g.textBaseline = 'alphabetic';
    var words = card0.words, maxw = 820;
    /* a forced two-line break (CAPGROUPS) shrinks the card's type until each line fits, rather than orphaning a word */
    for (var guard = 0; guard < 16; guard++) { var wsx = words.map(function (w) { return g.measureText(w.w).width; }), k0 = 0, over = false;
      card0.split.forEach(function (n) { var w2 = 0; for (var j = 0; j < n; j++) w2 += wsx[k0 + j] + (j ? cpx * .3 : 0); k0 += n; if (w2 > maxw) over = true; });
      if (!over || cpx <= (BIG ? 90 : 42)) break; cpx -= 1; font(g, cpx, 800, DISP, 'semi-expanded'); }
    var ws = words.map(function (w) { return g.measureText(w.w).width; }), gap = cpx * .3, lines = [], lw, wi = 0;
    card0.split.forEach(function (n) { var ln = [], w = 0; for (var j = 0; j < n; j++, wi++) { if (w + ws[wi] > maxw && ln.length) { lines.push(ln); ln = []; w = 0; } ln.push(wi); w += ws[wi] + gap; } lines.push(ln); });
    lw = lines.map(function (ln) { var w = 0; ln.forEach(function (i) { w += ws[i] + gap; }); return w; });
    var lh = cpx * 1.18, y0 = 308 + cpx * .9 + (BIG ? 20 : 0);
    g.globalAlpha = fi * out * (alpha == null ? 1 : alpha);
    if (BIG) { var bw = Math.max.apply(null, lw) + 40, bh = lines.length * lh + 30; g.fillStyle = 'rgba(16,22,28,.82)'; rr(g, CX - bw / 2, y0 - cpx * .95, bw, bh, 24); g.fill(); }
    NOREC = true;
    lines.forEach(function (ln, li) {
      var x = CX - (lw[li] - gap) / 2, y = y0 + li * lh + (1 - Math.min(1, k)) * 26;
      ln.forEach(function (i) {
        var w = words[i], nw = words[i + 1], tf = tq(t), cur = stressed(w) && tf >= w.t0 - .03 && tf < Math.min(w.t1 + .05, nw ? nw.t0 - .03 : 1e9) + .2;
        if (cur) { g.fillStyle = CREAM; g.beginPath(); g.roundRect(x - 12, y - cpx * .87, ws[i] + 24, cpx * 1.15, BIG ? 26 : 18); g.fill(); CAPMIN = Math.min(CAPMIN, y - cpx * .87); }
        g.fillStyle = cur ? BG : CREAM;
        g.fillText(w.w, x, y); x += ws[i] + gap;
        CAPMIN = Math.min(CAPMIN, y - cpx * .74);
      });
    });
    NOREC = false;
    g.restore();
  }
  /* ---------- the picture ---------- */
  var NOISE, SCENES = { testScene: testScene, phoneScene: phoneScene, modesScene: modesScene, edgeScene: edgeScene };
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
    STG = PAL[Sc.id][2];
    stage(g);
    var wk = Nx ? seg(te, Nx.t0 - (Nx.tw || .4), Nx.t0) : 0;
    if (wk > 0) {
      var dir = Nx.dir || 1, e = eio(wk), wy = dir > 0 ? lerp(H + 260, -260, e) : lerp(-260, H + 260, e), T0 = Nx.band || PAL[Sc.id];
      var STo = STG; STG = PAL[Nx.id][2];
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
    var a = 'No signal? Your map still works.', ap = fit(a, 62, 'semi-expanded', 800);
    g.fillStyle = CREAM; g.fillText(a, CX, 352);
    var b = 'Only if the whole route fits inside the map you saved.', bp = fit(b, 50, 'condensed', 800);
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
  var GAIN = { f0: 0.0163, sl: 0.00515, qk: 0.0088, om: 0.0228, dl: 0.0104, gd: 0.0089, wk: 0.00515, dr: 0.0228, ct: 0.0225, th: 0.0176, lk: 0.0228, an: 0.00546, en: 0.0134 };   /* relative only: render.mjs peak-normalizes the stem; voiceover.py sets the voice from duck.smr_db against the room bed. Levelled on the jury meter (r1/jmeter.py) */
  var TYPE = { f0: 'tick', sl: 'slap', qk: 'knock', om: 'tick', dl: 'click', gd: 'pop', wk: 'slap', dr: 'tick', ct: 'click', th: 'tick', lk: 'tick', an: 'thump', en: 'tick' };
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
      if (e.id === 'dl' || e.id === 'ct') osc('triangle', 210, e.t, e.t + .06, 1, [[e.t, 0], [e.t + .003, .55 * e.g], [e.t + .055, 0]], .03);   /* a switch / shackle's low body, inside its 0.06 s */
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
  var HOLD = { t0: K.AN, t1: K.end - .05 };
  SC.forEach(function (s, i) { s.t1 = i + 1 < SC.length ? SC[i + 1].t0 : DUR; });
  SHOTS = SC.map(function (s) { return { id: s.id, name: s.name, t0: s.t0, t1: s.t1 }; });
  window.FILM = { POSTERPX: function () { return POSTERPX; }, bare: function () { ctx.setTransform(1, 0, 0, 1, 0, 0); stage(ctx); }, W: W, H: H, DUR: DUR, TEND: TEND, POSTER: Math.round((K.AN + .3) * 30) / 30 + 1 / 60, SLUG: 'offlinemaps', SHOTS: SHOTS, init: init, render: render, frame: frame, LIVE: LIVE, K: K, GT: GT, HOLD: HOLD, SC: SC, CAPMIN: function () { return CAPMIN; } };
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
