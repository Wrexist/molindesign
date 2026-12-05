/* "Your laptop charger works on iPhone." — Factory #49 (laptopcharger) on Tech, explained, after ../smarttv/ (#48).
   A vertical explainer written in code, narrated first and cut to the voice: every visual beat is keyed to a word time
   from vo/vo.js (window.VO, written by tools/voiceover.py) with at(id, word). Pure function of t.
   Contract: window.FILM, DUR, render(t), READY, EV, TEXTS(t), SCORE(ctx).
   All cut paper, no people (no hands, no faces): a generic laptop charger brick (no logo, no brand), a generic phone
   (round punch-hole, no logo), a white USB-C cable, a paper laptop, two paper dials (our illustration), a watt ruler,
   re-created search bar, Apple's and USB-IF's own words on clippings.
   The native move: the flip. The brick turns over like a coin to show the watts printed on it; frame 0 teases it and
   the end turns it back to a blank face. Scene changes are a torn paper strip sweeping one axis.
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
     THE SOURCES' STRINGS (one block, so a correction is one edit). BRIEF.md §3a, read 2026-12-05 (all curl, HTTP 200):
       A = Apple Support 105099 "Charge and connect with the USB-C connector on your iPhone" (Oct 22 2026);
       B = Apple Support 102574 "Fast charge your iPhone" (Oct 22 2026); U = USB-IF "USB Charger (USB Power Delivery)".
     Every string the picture quotes is here, word for word (upper-cased for the paper type; line breaks only where the
     paper wraps). "…" marks each cut. Apple's own em dashes stay inside Apple's quote. Our own labels are in OURS.
     ===================================================================================================== */
  var SRC = {
    scope: ['USB-C STANDARD', 'CHARGERS'], apple: 'APPLE',                                   /* A2 scope (brief §3b rule 1) */
    a3: ['“IF YOU HAVE A 20W USB-C POWER', 'ADAPTER OR HIGHER-WATTAGE USB-C', 'POWER ADAPTER—LIKE THE ONE THAT', 'CAME WITH YOUR MAC LAPTOP—YOU', 'CAN USE IT WITH YOUR IPHONE', 'FOR FASTER CHARGING.”'],   /* A3, the whole sentence */
    sup: 'APPLE SUPPORT',
    i15: 'IPHONE 15 AND LATER · APPLE',                                                     /* A1 */
    early: ['EARLIER IPHONES: USB-C TO LIGHTNING', 'CABLE, 18W+ · APPLE'],                         /* B7 */
    faster: 'FASTER\nCHARGING',                                                              /* A3's own words */
    u9: ['“…ALLOWING EACH DEVICE TO', 'TAKE ONLY THE POWER IT', 'REQUIRES…”'], usbif: 'USB-IF · USB POWER DELIVERY',   /* U9, two cuts */
    a2: ['“…A POWER ADAPTER THAT', 'COMPLIES WITH THE USB-C', 'STANDARD.”'],                 /* A2, cut at the front */
    a5: ['“DEVICES AND CABLES THAT', 'AREN\'T COMPLIANT WITH THE', 'USB-C STANDARD MIGHT NOT', 'WORK AS EXPECTED.”'],   /* A5, the whole sentence */
    notc: 'NOT USB-C COMPLIANT',                                                             /* A5's own term, on the unmarked brick */
    b6: ['APPLE ADAPTERS:', 'TOP OR BOTTOM'],                                                /* B6 "…check the wattage on the top or bottom of the adapter…" */
    twenty: '20W+ · FASTER CHARGING · APPLE'                                                  /* A3 */
  };
  var OURS = {
    head: 'LAPTOP CHARGER, IPHONE?', query: ['CAN I CHARGE MY IPHONE', 'WITH A MACBOOK CHARGER?'], recreated: 'RE-CREATED',
    w96: '96W', example: 'EXAMPLE', ourex: 'OUR EXAMPLE', illus: 'OUR ILLUSTRATION', offers: ['CHARGER OFFERS', 'UP TO 96W'], takes: ['PHONE TAKES', 'WHAT IT NEEDS'],
    badge: 'USB-C STANDARD', desk: 'YOUR DESK', how: ['HOW MANY', 'WATTS?']
  };

  var K = {
    hook: start('hook'), works: at('hook', 'works'), hookEnd: lend('hook'),
    fear: start('fear'), macbook: at('fear', 'MacBook'), fry: at('fear', 'fry'), fearEnd: lend('fear'),
    ask: start('ask'), extra: at('ask', 'extra'), go: at('ask', 'go?'), askEnd: lend('ask'),
    apple: start('apple'), use: at('apple', 'use'), higher: at('apple', 'higher-watt'), adapter: at('apple', 'adapter,'), appleEnd: lend('apple'),
    mac: start('mac'), like: at('mac', 'like'), macW: at('mac', 'Mac.'), macEnd: lend('mac'),
    faster: start('faster'), charge: at('faster', 'charge'), fasterW: at('faster', 'faster.'), fasterEnd: lend('faster'),
    why: start('why'), phoneW: at('why', 'phone'), only: at('why', 'only'), power: at('why', 'power'), needs: at('why', 'needs.'), whyEnd: lend('why'),
    catch: start('catch'), built: at('catch', 'built'), standard: at('catch', 'standard.'), catchEnd: lend('catch'),
    offstd: start('offstd'), others: at('offstd', 'others'), might: at('offstd', 'might'), expected: at('offstd', 'expected.'), offEnd: lend('offstd'),
    flip: start('flip'), flipW: at('flip', 'flip'), over: at('flip', 'over.'), flipEnd: lend('flip'),
    watts: start('watts'), printed: at('watts', 'printed'), top: at('watts', 'top'), bottom: at('watts', 'bottom.'), wattsEnd: lend('watts'),
    twenty: start('twenty'), twentyW: at('twenty', 'twenty'), more: at('twenty', 'more.'), twentyEnd: lend('twenty'),
    end: start('end'), many: at('end', 'many'), yours: at('end', 'yours?'), endEnd: lend('end')
  };
  /* the hits: each one sits in a voice gap and lands on a visible beat */
  (function () {
    placeV('f0', 'tick', .02, 0, K.hook - .02);                                    /* frame 0: the plug starts up */
    placeV('sl', 'slap', K.fear - .1, K.hookEnd, K.fear + .04);               /* the search bar lands */
    placeV('qp', 'pop', K.fearEnd + .1, K.fearEnd, K.ask + .04);                  /* the coral ? over the plug */
    placeV('qk', 'knock', K.askEnd + .12, K.askEnd, K.apple - .3);                /* the big ? on the phone */
    placeV('lp', 'tick', K.macEnd + .1, K.macEnd, K.faster + .04);                /* the laptop seats */
    placeV('st', 'slap', K.fasterEnd + .1, K.fasterEnd, K.why - .2);             /* the battery jumps, FASTER CHARGING underlined */
    placeV('nd', 'pop', K.whyEnd + .12, K.whyEnd, K.catch + .04);                 /* the phone's needle stops */
    placeV('bd', 'click', K.catchEnd + .1, K.catchEnd, K.offstd - .3);            /* the USB-C STANDARD badge clips on */
    place('th', 'thump', K.offEnd + .12, .2, K.offEnd, K.flip - .45);             /* the grey ? + the push */
    placeV('fl', 'slap', K.flipEnd + .1, K.flipEnd, K.watts + .04);               /* the brick lands face down */
    placeV('cr', 'tick', K.wattsEnd + .1, K.wattsEnd, K.twenty + .04);            /* the circle closes round 96W */
    placeV('tw', 'pop', K.twentyEnd + .1, K.twentyEnd, K.end + .04);              /* the marker passes 20 */
    placeV('en', 'tick', K.endEnd + .1, K.endEnd, DUR - .06);                     /* frame 0 again */
  })();
  function gt(n, d) { return GT[n] != null ? GT[n] : d; }
  K.F0 = gt('f0', .02); K.SL = gt('sl', K.hookEnd + .12); K.QP = gt('qp', K.fearEnd + .1); K.QK = gt('qk', K.askEnd + .12);
  K.LP = gt('lp', K.macEnd + .1); K.ST = gt('st', K.fasterEnd + .12); K.ND = gt('nd', K.whyEnd + .12); K.BD = gt('bd', K.catchEnd + .1);
  K.TH = gt('th', K.offEnd + .12); K.FL = gt('fl', K.flipEnd + .1); K.CR = gt('cr', K.wattsEnd + .1); K.TW = gt('tw', K.twentyEnd + .1); K.EN = gt('en', K.endEnd + .1);
  var TEND = Math.round(DUR * 30) / 30;                      /* frame 0 of the next loop sits at TEND */
  var SC = [
    { id: 'desk', fn: 'deskScene', name: 'The desk', t0: 0 },
    { id: 'apple', fn: 'appleScene', name: 'Apple says', t0: K.apple - .02, tw: .36 },
    { id: 'off', fn: 'offScene', name: 'Not the standard', t0: K.offstd - .02, tw: .34, dir: -1 },
    { id: 'flip', fn: 'flipScene', name: 'Flip it', t0: K.flip - .04, tw: .36 }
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
    if (!FLOORP) { var fr = mulberry(41); FLOORP = [[-60, H + 60]]; for (var fx = -60; fx <= W + 60; fx += 36) FLOORP.push([fx, 1456 + (fr() - .5) * 12]); FLOORP.push([W + 60, H + 60]); }
    g.save(); g.translate(4 * Math.sin(ct * .35), 0); g.fillStyle = 'rgba(0,0,0,.15)'; poly(g, FLOORP); g.fill();
    g.strokeStyle = 'rgba(244,237,224,.06)'; g.lineWidth = 4;
    for (var fl = 0; fl < 3; fl++) { var fy = 1560 + fl * 118, fo = (ct * (14 + fl * 5) + fl * 211) % 360; g.beginPath(); for (var lx = -360 + fo; lx < W + 40; lx += 360) { g.moveTo(lx, fy); g.lineTo(lx + 210, fy); } g.stroke(); }
    g.restore();
    scraps(g, T);
    g.drawImage(GRAIN, -150, -150);
  }
  var FLOORP = null;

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
  /* a paper envelope; `flapK` 0 open (flap up) .. 1 shut; `inner` draws what is inside (clipped to the pocket) */
  function envelope(g, cx, cy, w, h, flapK, inner, front) {
    var x0 = cx - w / 2, y0 = cy - h / 2;
    g.fillStyle = 'rgba(0,0,0,.38)'; rr(g, x0 + 8, y0 + 12, w, h, 8); g.fill();
    g.fillStyle = '#b8945c'; rr(g, x0, y0, w, h, 8); g.fill();                               /* back */
    var fk = clamp(flapK, 0, 1);
    if (fk < .5) { var fy = lerp(-h * .62, 0, fk * 2); g.fillStyle = '#c9a46a'; poly(g, [[x0, y0], [cx, y0 + fy], [x0 + w, y0]]); g.fill(); }   /* the open flap, up behind */
    if (inner) { g.save(); g.beginPath(); g.rect(x0 - 200, y0 - 600, w + 400, 600 + h * .96); g.clip(); inner(g); g.restore(); }
    g.fillStyle = '#d8b77e'; poly(g, [[x0, y0 + h * .22], [cx, y0 + h * .66], [x0 + w, y0 + h * .22], [x0 + w, y0 + h], [x0, y0 + h]]); g.fill();   /* front pocket */
    g.strokeStyle = 'rgba(80,58,30,.45)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y0 + h); g.lineTo(cx, y0 + h * .58); g.lineTo(x0 + w, y0 + h); g.stroke();
    g.beginPath(); g.rect(x0, y0, w, h); grainIn(g, x0, y0, w, h, 9401, .8);
    if (fk >= .5) { var fy2 = lerp(0, h * .6, (fk - .5) * 2); g.fillStyle = '#c9a46a'; poly(g, [[x0, y0], [cx, y0 + fy2], [x0 + w, y0]]); g.fill(); g.strokeStyle = 'rgba(80,58,30,.45)'; g.stroke(); }
    prop(g, 'envelope', x0, y0 - (fk < .5 ? h * .62 * (1 - fk * 2) : 0), x0 + w, y0 + h);
    if (front) front(g);
  }

  /* =====================================================================================================
     PROPS (all cut paper, no people, no hands, no logos, no brand on any brick)
     ===================================================================================================== */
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
  /* the brick: a generic laptop charger, local 410 × 460 about its centre, port on the right edge.
     o.flip: 0 = top face, 1 = bottom face, 2 = top again (it turns over about the horizontal axis, like a coin);
     o.label 0..1 inks 96W on the top face (o.lp scales it); o.badge 0..1 clips the USB-C STANDARD tag on; o.grey = the
     unmarked brick; o.cursor 0..1 = the end card's coral underline where a number would go; o.circle 0..1 rings 96W
     on the bottom face */
  var BW = 410, BH = 460;
  function brickPort(B) { var r = B.rot || 0, lx = BW / 2 * B.s, ly = 80 * B.s; return { x: B.x + Math.cos(r) * lx - Math.sin(r) * ly, y: B.y + Math.sin(r) * lx + Math.cos(r) * ly, r: r }; }
  function brick(g, B, o) {
    o = o || {};
    var fl = o.flip || 0, c = Math.cos(Math.PI * fl), sy = Math.max(.03, Math.abs(c)), back = c < 0, lift = Math.sin(Math.PI * (fl % 1));
    var body = o.grey ? '#a9a49b' : '#ece6da', edge = o.grey ? '#7e7971' : '#c9c1b2', seed = o.grey ? 9502 : 9501;
    g.save(); g.translate(B.x, B.y + 5 * lp(CURT, 11, o.grey ? .5 : 0)); g.rotate((B.rot || 0) + .014 * lp(CURT, 7, o.grey ? .3 : .1)); g.scale(B.s, B.s);
    g.fillStyle = 'rgba(0,0,0,.42)'; rr(g, -BW / 2 + 14 + 30 * lift, -BH / 2 * sy + 20 + 40 * lift, BW, BH * sy, 56 * sy); g.fill();
    g.save(); g.scale(1, sy);
    g.fillStyle = edge; rr(g, -BW / 2, -BH / 2 + (back ? -12 : 12), BW, BH, 56); g.fill();          /* the brick's thickness, seen as it turns */
    g.fillStyle = body; rr(g, -BW / 2, -BH / 2, BW, BH, 56); g.fill();
    rr(g, -BW / 2, -BH / 2, BW, BH, 56); grainIn(g, -BW / 2, -BH / 2, BW, BH, seed, .8);
    var gr = g.createLinearGradient(-BW / 2, -BH / 2, BW / 2, BH / 2); gr.addColorStop(0, 'rgba(255,255,255,.22)'); gr.addColorStop(.55, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,.12)');
    g.fillStyle = gr; rr(g, -BW / 2, -BH / 2, BW, BH, 56); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.10)'; g.lineWidth = 4; rr(g, -BW / 2 + 22, -BH / 2 + 22, BW - 44, BH - 44, 40); g.stroke();
    prop(g, o.name || 'brick', -BW / 2, -BH / 2, BW / 2, BH / 2 + 12);
    /* the USB-C port on the right edge */
    g.fillStyle = '#2a2d33'; rr(g, BW / 2 - 16, 52, 12, 56, 6); g.fill();
    if (!back) {
      if (o.label > 0) onprop(function () {
        var k = eout(clamp(o.label, 0, 1)), ls2 = lerp(1.35, 1, k) * (o.lp || 1);
        g.save(); g.translate(0, -20); g.scale(ls2, ls2); g.globalAlpha *= clamp(o.label * 3, 0, 1);
        var nr = NOREC; if (o.label < 1) NOREC = true;
        txt(g, OURS.w96, 0, 0, 212, INK, 'center', 900, DISP, 0, 1, 100, 'extra-condensed');
        NOREC = nr; g.restore();
        if (o.ex > 0) tag(g, OURS.example, 0, 146, o.ex, -.01, 300, INK, 'rgba(236,230,218,.95)', 44);
      });
      if (o.cursor > 0) { g.save(); g.globalAlpha *= clamp(o.cursor, 0, 1) * (Math.floor((o.ct || 0) * 4) % 2 ? .35 : 1); g.fillStyle = HOT; rr(g, -120, 40, 240, 18, 9); g.fill(); g.restore(); }
    } else {
      /* the bottom: folded prongs and the printed label (scribbles read as fine print, never fake words) */
      g.fillStyle = '#d8d0c1'; rr(g, -70, -BH / 2 + 34, 140, 54, 14); g.fill();
      g.fillStyle = '#3a3a3e'; g.fillRect(-46, -BH / 2 + 48, 16, 30); g.fillRect(30, -BH / 2 + 48, 16, 30);
      g.fillStyle = 'rgba(0,0,0,.06)'; rr(g, -172, -118, 344, 300, 18); g.fill();
      g.strokeStyle = 'rgba(33,29,38,.5)'; g.lineWidth = 4; rr(g, -172, -118, 344, 300, 18); g.stroke();
      for (var i = 0; i < 3; i++) scribble(g, -148, -88 + i * 26, i === 2 ? 180 : 296, 9520 + i, 4, '#6a6256');
      for (var j = 0; j < 3; j++) scribble(g, -148, 112 + j * 24, j === 2 ? 150 : 296, 9530 + j, 4, '#6a6256');
      onprop(function () { txt(g, OURS.w96, 0, 18, 132, INK, 'center', 900, DISP, 0, 1, 100, 'extra-condensed'); if (o.ex > 0) tag(g, OURS.example, 0, 146, o.ex, -.01, 300, INK, 'rgba(236,230,218,.97)', 44); });
      if (o.circle > 0) {
        var ck = clamp(o.circle, 0, 1);
        g.save(); g.strokeStyle = HOT; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath();
        for (var q = 0; q <= 48 * ck; q++) { var a = -2.2 + q / 48 * 6.6, rx = 128 + 6 * Math.sin(q * .7), ry = 84 + 5 * Math.cos(q * .9); var px = Math.cos(a) * rx, py = 16 + Math.sin(a) * ry; if (q) g.lineTo(px, py); else g.moveTo(px, py); }
        g.stroke(); g.restore();
      }
    }
    g.restore();
    /* the USB-C STANDARD tag, clipped to the top-right corner (it rides the turn) */
    if (o.badge > 0 && !back) {
      var bk = eout(clamp(o.badge, 0, 1));
      g.save(); g.scale(1, sy); g.translate(96, -BH / 2 + 30 - 60 * (1 - bk)); g.rotate(.07); g.scale(lerp(1.3, 1, bk), lerp(1.3, 1, bk)); g.globalAlpha *= clamp(o.badge * 3, 0, 1);
      var nr2 = NOREC; if (o.badge < 1 || sy < .95) NOREC = true;
      g.fillStyle = 'rgba(0,0,0,.35)'; rr(g, -150 + 7, -40 + 9, 300, 150, 16); g.fill();
      g.fillStyle = CREAM; rr(g, -150, -40, 300, 150, 16); g.fill(); g.strokeStyle = INK; g.lineWidth = 6; rr(g, -150, -40, 300, 150, 16); g.stroke();
      g.fillStyle = '#9aa3ad'; rr(g, -40, -64, 80, 40, 12); g.fill(); g.fillStyle = '#6b737d'; rr(g, -26, -54, 52, 20, 8); g.fill();   /* the clip */
      onprop(function () { txt(g, 'USB-C', 0, 4, 70, INK, 'center', 900, DISP, 270, 1, 60, 'extra-condensed'); txt(g, 'STANDARD', 0, 72, 70, INK, 'center', 900, DISP, 270, 1, 60, 'extra-condensed'); });
      NOREC = nr2; g.restore();
    }
    g.restore();
  }
  /* the phone: generic (a round punch-hole, no notch, no logo), local 360 × 720, port at the bottom centre.
     o.on 0..1 lights the screen; o.batt 0..1 the battery level; o.bolt 0..1 the charging bolt; o.q the big coral ? */
  var PW = 360, PH = 720;
  function phonePort(P) { return { x: P.x, y: P.y + PH / 2 * P.s }; }
  function phone(g, P, o) {
    o = o || {};
    g.save(); g.translate(P.x, P.y); g.rotate(P.rot || 0); g.scale(P.s, P.s);
    g.fillStyle = 'rgba(0,0,0,.42)'; rr(g, -PW / 2 + 12, -PH / 2 + 16, PW, PH, 60); g.fill();
    g.fillStyle = '#2a2f38'; rr(g, -PW / 2, -PH / 2, PW, PH, 60); g.fill();
    rr(g, -PW / 2, -PH / 2, PW, PH, 60); grainIn(g, -PW / 2, -PH / 2, PW, PH, 9601, .8);
    g.strokeStyle = 'rgba(244,237,224,.35)'; g.lineWidth = 4; rr(g, -PW / 2, -PH / 2, PW, PH, 60); g.stroke();
    prop(g, o.name || 'phone', -PW / 2, -PH / 2, PW / 2, PH / 2);
    var sx0 = -PW / 2 + 16, sy0 = -PH / 2 + 16, sw = PW - 32, sh = PH - 32, on = clamp(o.on || 0, 0, 1);
    g.fillStyle = '#0c0f13'; rr(g, sx0, sy0, sw, sh, 46); g.fill();
    if (on > 0) {
      g.save(); g.globalAlpha *= on * (1 - .45 * (o.dim || 0)); rr(g, sx0, sy0, sw, sh, 46); g.clip();
      var wg = g.createLinearGradient(0, sy0, 0, sy0 + sh); wg.addColorStop(0, '#2f5d61'); wg.addColorStop(1, '#16252c'); g.fillStyle = wg; g.fillRect(sx0, sy0, sw, sh);
      g.fillStyle = 'rgba(243,213,140,.16)'; el(g, 60 + 50 * lp(CURT, 5, 0), -150 + 60 * lp(CURT, 6, .2), 190, 150); g.fillStyle = 'rgba(244,237,224,.07)'; el(g, -90 + 60 * lp(CURT, 4, .5), 220 + 40 * lp(CURT, 7, .1), 220, 120);
      /* the battery */
      var bx = -86, by = -10, bw2 = 172, bh2 = 86, lv = clamp(o.batt || 0, 0, 1);
      g.fillStyle = 'rgba(0,0,0,.25)'; rr(g, bx + 4, by + 6, bw2, bh2, 18); g.fill();
      g.strokeStyle = CREAM; g.lineWidth = 9; rr(g, bx, by, bw2, bh2, 18); g.stroke(); g.fillStyle = CREAM; rr(g, bx + bw2 + 6, by + 26, 12, 34, 5); g.fill();
      g.fillStyle = '#8fc480'; rr(g, bx + 12, by + 12, (bw2 - 24) * lv, bh2 - 24, 8); g.fill();
      if (o.bolt > 0) { g.save(); g.globalAlpha *= clamp(o.bolt, 0, 1); g.translate(0, by + bh2 / 2); g.fillStyle = INK; poly(g, [[8, -40], [-26, 6], [-2, 6], [-10, 40], [26, -8], [2, -8]]); g.fill(); g.restore(); }
      g.restore();
    }
    g.fillStyle = '#050608'; el(g, 0, -PH / 2 + 44, 14, 14);
    g.fillStyle = '#14171c'; rr(g, -34, PH / 2 - 10, 68, 10, 5); g.fill();
    if (o.q > 0) qmark(g, 0, -196, 210, HOT, clamp(o.q * 4, 0, 1), .05, lerp(1.5, 1, eout(clamp(o.q, 0, 1))) * (1 + .06 * (o.qp || 0)));
    g.restore();
  }
  /* the cable: white USB-C, from the brick's port (B) to a plug under the phone's port (P), the plug `off` px below it */
  function cable(g, B, P, off, sag, k) {
    if (k <= 0) return;
    var a = brickPort(B), b = phonePort(P), ps = P.s, plugH = 74 * ps, py = b.y + off * ps;
    var p0 = [a.x + Math.cos(a.r) * 30 * B.s, a.y + Math.sin(a.r) * 30 * B.s], p3 = [b.x, py + plugH];
    var c1 = [p0[0] + 150 * B.s, p0[1] + 40 + 30 * lp(CURT, 9, .1)], c2 = [p3[0] + 26 * lp(CURT, 7, .4), p3[1] + (sag || 160) + 30 * lp(CURT, 8, 0)];
    function pt(f) { var u = 1 - f; return [u * u * u * p0[0] + 3 * u * u * f * c1[0] + 3 * u * f * f * c2[0] + f * f * f * p3[0], u * u * u * p0[1] + 3 * u * u * f * c1[1] + 3 * u * f * f * c2[1] + f * f * f * p3[1]]; }
    var n = 40, m = Math.round(n * clamp(k, 0, 1));
    [['rgba(0,0,0,.32)', 22 * Math.max(.6, ps), 7], ['#d9d2c4', 18 * Math.max(.6, ps), 0], ['#f4efe5', 9 * Math.max(.6, ps), -3]].forEach(function (L) {
      g.save(); g.strokeStyle = L[0]; g.lineWidth = L[1]; g.lineCap = 'round'; g.translate(0, L[2]); g.beginPath();
      for (var i = 0; i <= m; i++) { var p = pt(i / n); if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); } g.stroke(); g.restore();
    });
    /* the brick-end plug */
    g.save(); g.translate(a.x, a.y); g.rotate(a.r); g.fillStyle = '#e8e2d6'; rr(g, -2, -18 * B.s - 6, 46 * B.s + 6, 36 * B.s + 12, 10); g.fill(); g.restore();
    if (k >= 1) {   /* the phone-end plug: a white boot with a metal tip */
      g.save(); g.translate(b.x, py);
      g.fillStyle = 'rgba(0,0,0,.3)'; rr(g, -22 * ps + 5, 6, 44 * ps, plugH, 12 * ps); g.fill();
      g.fillStyle = '#efe9de'; rr(g, -22 * ps, 0, 44 * ps, plugH, 12 * ps); g.fill();
      g.fillStyle = '#9aa3ad'; rr(g, -15 * ps, -16 * ps, 30 * ps, 18 * ps, 5 * ps); g.fill();
      g.restore();
    }
  }
  /* a paper dial: a half disc, ticks, an arc filled to `fill`, a needle at `k` (0..1) */
  function dial(g, cx, cy, r, k, fill, name, seed) {
    g.save();
    g.fillStyle = 'rgba(0,0,0,.38)'; g.beginPath(); g.arc(cx + 8, cy + 10, r + 16, Math.PI, 0); g.closePath(); g.fill();
    g.fillStyle = PAPER; g.beginPath(); g.arc(cx, cy, r + 16, Math.PI, 0); g.closePath(); g.fill();
    g.beginPath(); g.arc(cx, cy, r + 16, Math.PI, 0); g.closePath(); grainIn(g, cx - r - 16, cy - r - 16, 2 * r + 32, r + 16, seed, .7);
    prop(g, name, cx - r - 16, cy - r - 16, cx + r + 16, cy + 18);
    if (fill > 0) { g.strokeStyle = HL; g.lineWidth = 26; g.beginPath(); g.arc(cx, cy, r - 22, Math.PI, Math.PI + Math.PI * clamp(fill, 0, 1)); g.stroke(); }
    g.strokeStyle = INK; g.lineCap = 'round';
    for (var i = 0; i <= 10; i++) { var a = Math.PI + Math.PI * i / 10, l = i % 5 === 0 ? 26 : 14; g.lineWidth = i % 5 === 0 ? 6 : 4; g.beginPath(); g.moveTo(cx + Math.cos(a) * (r + 2), cy + Math.sin(a) * (r + 2)); g.lineTo(cx + Math.cos(a) * (r + 2 - l), cy + Math.sin(a) * (r + 2 - l)); g.stroke(); }
    var na = Math.PI + Math.PI * clamp(k, 0, 1);
    g.lineWidth = 10; g.strokeStyle = INK; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(na) * (r - 14), cy + Math.sin(na) * (r - 14)); g.stroke();
    g.fillStyle = INK; el(g, cx, cy, 18, 18); g.fillStyle = KRAFT; el(g, cx, cy, 7, 7);
    g.restore();
  }
  /* a paper laptop seen from the front: lid (screen) and base, no logo */
  function laptop(g, cx, cy, s) {
    g.save(); g.translate(cx, cy); g.scale(s, s);
    g.fillStyle = 'rgba(0,0,0,.4)'; rr(g, -210 + 10, -150 + 14, 420, 290, 18); g.fill();
    g.fillStyle = '#9aa1aa'; rr(g, -210, -150, 420, 280, 18); g.fill();
    g.fillStyle = '#1c2229'; rr(g, -190, -132, 380, 240, 8); g.fill();
    g.fillStyle = 'rgba(244,237,224,.08)'; poly(g, [[-190, -132], [-40, -132], [-150, 108], [-190, 108]]); g.fill();
    g.fillStyle = '#b4bbc3'; poly(g, [[-240, 128], [240, 128], [222, 152], [-222, 152]]); g.fill();
    g.fillStyle = '#8a9099'; rr(g, -40, 128, 80, 8, 4); g.fill();
    g.beginPath(); g.rect(-240, -150, 480, 302); grainIn(g, -240, -150, 480, 302, 9701, .7);
    prop(g, 'laptop', -240, -150, 240, 152);
    g.restore();
  }
  /* the watt ruler: 0..100 W, a marker at v (W) */
  function ruler(g, x0, y, w, v, hl, a) {
    if (a <= 0) return;
    var h = 104;
    g.save(); g.globalAlpha *= clamp(a, 0, 1);
    sheet(g, x0, y - h / 2, x0 + w, y + h / 2, 9711, '#e9dcbc', 'ruler');
    var X = function (wv) { return x0 + 30 + (w - 60) * wv / 100; };
    if (hl > 0) { g.fillStyle = 'rgba(243,213,140,.85)'; g.fillRect(X(20), y - h / 2 + 6, (X(100) - X(20)) * clamp(hl, 0, 1), 30); }
    g.strokeStyle = INK; g.lineCap = 'round';
    for (var i = 0; i <= 20; i++) { var x = X(i * 5), big = i % 4 === 0; g.lineWidth = big ? 5 : 3; g.beginPath(); g.moveTo(x, y - h / 2 + 4); g.lineTo(x, y - h / 2 + (big ? 40 : 24)); g.stroke(); }
    onprop(function () { [0, 20, 40, 60, 80, 100].forEach(function (n) { txt(g, String(n), X(n), y + 26, 36, n === 20 ? INK : '#5d564c', 'center', 900, DISP, 0, 1, 36, 'condensed'); }); });
    /* the marker */
    var mx = X(clamp(v, 0, 100));
    g.fillStyle = INK; poly(g, [[mx, y - h / 2 + 2], [mx - 16, y - h / 2 - 26], [mx + 16, y - h / 2 - 26]]); g.fill();
    g.restore();
  }

  /* ---------- the grounds: one flat paper tone per act ---------- */
  var TS = [hex('#1f2a3a'), hex('#2b384b'), hex('#141b26')], TT = [hex('#1f3b31'), hex('#2a4d40'), hex('#142720')],
      TC = [hex('#3c2b3f'), hex('#4f3a53'), hex('#25192a')];
  var PAL = { desk: TS, apple: TT, off: TC, flip: TS };
  var STG = TS[2];

  /* =====================================================================================================
     ACT A: THE DESK (hook → ask). Frame 0: the brick (tilted, a blank face) and the phone (screen off), the plug 300 px
     under the phone's port, LAPTOP CHARGER ON IPHONE? above. In the first second the plug rides 300 px up into the
     port, the brick settles, the screen wakes and charges, 96W inks on the brick.
     ===================================================================================================== */
  var BA = { x: 306, y: 1150, s: 1, rot: -.12 }, PA = { x: 735, y: 1006, s: 1 };
  function plugOff(t) { return 300 * (1 - eout(seg(t, 1 / 30, .85))); }
  /* the frame-0 set at progress u (0 = frame 0 exactly), the brick at pose B */
  function f0Set(g, t, u, B, o) {
    o = o || {};
    var P = o.P || PA;
    cable(g, B, P, o.off == null ? plugOff(t) : o.off, 190, 1);
    phone(g, P, { on: o.on == null ? seg(t, .8, .98) : o.on, batt: o.batt == null ? .32 : o.batt, bolt: o.bolt == null ? seg(t, .9, 1.05) : o.bolt, dim: o.dim, q: o.q, qp: o.qp });
    brick(g, B, { flip: o.flip, label: o.label == null ? 1 : o.label, ex: o.ex == null ? 1 : o.ex, lp: o.lp, cursor: o.cursor, ct: t });
  }
  function banner(g, a, out, drop) {
    if (a <= 0 || out >= 1) return;
    var w = 820, h = 128, ex = EXITING; if (out > 0 || a < 1 || drop > 0) EXITING = true;
    g.save(); g.translate(510, 530 - 80 * (drop || 0)); if (out > 0) { var eo = eio(out); g.rotate(-.1 * eo); g.translate(-120 * eo, -90 * eo); g.globalAlpha *= 1 - eo; }
    g.globalAlpha *= a; g.rotate(-.012);
    g.fillStyle = 'rgba(0,0,0,.4)'; rr(g, -w / 2 + 9, -h / 2 + 12, w, h, 10); g.fill();
    g.fillStyle = PAPER; rr(g, -w / 2, -h / 2, w, h, 10); g.fill(); rr(g, -w / 2, -h / 2, w, h, 10); grainIn(g, -w / 2, -h / 2, w, h, 9101, .8);
    prop(g, 'banner', -w / 2, -h / 2, w / 2, h / 2);
    onprop(function () {
      var bp = 104; font(g, bp, 900, DISP, 'extra-condensed'); var s1 = 'LAPTOP CHARGER,', s2 = 'IPHONE?';
      while (g.measureText(s1 + ' ' + s2).width > w - 60 && bp > 60) { bp -= 2; font(g, bp, 900, DISP, 'extra-condensed'); }
      var w1 = g.measureText(s1 + ' ').width, w2 = g.measureText(s2).width, x = -(w1 + w2) / 2;
      txt(g, s1, x, 6, bp, INK, 'left', 900, DISP, 0, 1, 60, 'extra-condensed'); txt(g, s2, x + w1, 6, bp, INK, 'left', 900, DISP, 0, 1, 60, 'extra-condensed');
    });
    g.restore(); EXITING = ex;
  }
  var HOT2 = '#c8432c';
  function scopeChip(g, x, y, a, sc, out) {
    if (a <= 0 || out >= 1) return;
    var w = 380, h = 196, ex = EXITING; if (a < 1 || out > 0) EXITING = true;
    g.save(); g.translate(x, y); g.scale(sc || 1, sc || 1); if (out > 0) { var eo = eio(out); g.rotate(-.08 * eo); g.translate(-60 * eo, 50 * eo); g.globalAlpha *= 1 - eo; }
    g.globalAlpha *= a; g.rotate(.02);
    g.fillStyle = 'rgba(0,0,0,.4)'; rr(g, -w / 2 + 8, -h / 2 + 11, w, h, 16); g.fill();
    g.fillStyle = CREAM; rr(g, -w / 2, -h / 2, w, h, 16); g.fill(); g.strokeStyle = INK; g.lineWidth = 4; rr(g, -w / 2, -h / 2, w, h, 16); g.stroke();
    prop(g, 'scope chip', -w / 2, -h / 2, w / 2, h / 2);
    onprop(function () {
      txt(g, SRC.scope[0], 0, -h / 2 + 42, 50, INK, 'center', 900, DISP, w - 40, 1, 44, 'extra-condensed');
      txt(g, SRC.scope[1], 0, -h / 2 + 94, 50, INK, 'center', 900, DISP, w - 40, 1, 44, 'extra-condensed');
      chip(g, SRC.apple, 0, h / 2 - 40, { px: 42, wt: 900, st: 'condensed', bg: INK, fg: CREAM, r: 10, shadow: false });
    });
    EXITING = ex; g.restore();
  }
  /* the re-created search bar: two lines, typed in from t0 */
  function searchCard(g, x, y, t, t0, out) {
    var a = seg(t, t0 - .12, t0); if (a <= 0 || out >= 1) return;
    var w = 820, h = 150, eo = eio(out), drop = 2.4 * (1 - eout(seg(t, t0 - .12, t0 + .05)));
    g.save(); var ex = EXITING; if (a < 1 || eo > 0 || drop > 0) EXITING = true;
    g.translate(x, y - 50 * drop); if (eo > 0) { g.translate(0, -70 * eo); g.globalAlpha *= 1 - eo; }
    var press = bump(t, t0, .2); g.scale(1 - .02 * press, 1 - .04 * press);
    g.globalAlpha *= a;
    g.fillStyle = 'rgba(0,0,0,.38)'; rr(g, -w / 2 + 8, -h / 2 + 11, w, h, 40); g.fill();
    g.fillStyle = PAPER; rr(g, -w / 2, -h / 2, w, h, 40); g.fill();
    rr(g, -w / 2, -h / 2, w, h, 40); grainIn(g, -w / 2, -h / 2, w, h, 9150, .7);
    prop(g, 'search bar', -w / 2, -h / 2, w / 2, h / 2);
    g.strokeStyle = INK; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.arc(-w / 2 + 46, -32, 15, 0, 6.283); g.stroke(); g.beginPath(); g.moveTo(-w / 2 + 56, -22); g.lineTo(-w / 2 + 68, -10); g.stroke();
    onprop(function () { tag(g, OURS.recreated, w / 2 - 136, h / 2 + 2, 1, .02, 240, INK, PAPER, 36); });
    var L = OURS.query, all = L[0].length + L[1].length, n = all, nr = NOREC;
    var n0 = Math.min(n, L[0].length), n1 = Math.max(0, n - L[0].length);
    NOREC = n < all || nr;
    onprop(function () {
      if (n0 > 0) txt(g, L[0].slice(0, n0), -w / 2 + 88, -32, 50, INK, 'left', 900, DISP, w - 120, 1, 46, 'condensed');
      if (n1 > 0) txt(g, L[1].slice(0, n1), -w / 2 + 88, 26, 50, INK, 'left', 900, DISP, w - 120, 1, 46, 'condensed');
    });
    NOREC = nr;
    if (n < all || Math.floor(t * 3) % 2) { font(g, 50, 900, DISP, 'condensed'); var li = n0 < L[0].length ? 0 : 1, cw = g.measureText(li ? L[1].slice(0, n1) : L[0].slice(0, n0)).width; g.fillStyle = INK; g.fillRect(-w / 2 + 92 + Math.min(cw, w - 120), (li ? 26 : -32) - 26, 5, 52); }
    EXITING = ex; g.restore();
  }
  function deskScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t, TS); return; }
    /* the brick glides 250 px up into place over the first second, with a quarter-turn tease that shows its edge */
    var rot = lerp(BA.rot, 0, eio(seg(t, 1 / 30, 1.8))), B = { x: BA.x + 40 * Math.sin(Math.PI * seg(t, 1 / 30, 1.2)), y: lerp(BA.y, 900, eout(seg(t, 1 / 30, 1.05))) + 3 * Math.sin(t * 1.3) * seg(t, 1, 2), s: BA.s, rot: rot };
    var tease = .3 * Math.sin(Math.PI * eio(seg(t, .5, 1.6)));
    var inflate = 1 + .08 * eio(seg(t, K.extra - .05, K.askEnd)) * (1 - .5 * eio(seg(t, K.askEnd, K.askEnd + .5)));
    var qOn = seg(t, K.QK - .1, K.QK), qp = bump(t, K.QK - .02, .3);
    quiet(function () { f0Set(g, t, 0, B, { flip: tease, lp: inflate, q: qOn, qp: qp, batt: .32 + .14 * eio(seg(t, 1.0, 3.2)) + .12 * eio(seg(t, K.go - .2, K.QK)) }); }, t < 1.85);
    /* frame 0's headline; the search bar slaps it off */
    banner(g, 1, seg(t, K.SL - .04, K.SL + .08));
    searchCard(g, 510, 530, t, K.SL, 0);
    /* the scope chip from 0.8 s */
    scopeChip(g, 296, 1306, seg(t, .78, .86), lerp(1.12, 1, eout(seg(t, .78, .95))) * (1 + .03 * Math.sin(t * 1.7)), 0);
    /* the coral ? over the plug: on "fry", pops in the gap, leaves when the question turns to the phone */
    var qa = seg(t, K.fry - .05, K.fry + .05) * (1 - seg(t, K.QK - .3, K.QK - .1));
    if (qa > 0) qmark(g, 552, 1214 + 6 * Math.sin(t * 3), 150, HOT, qa, .12 * Math.sin(t * 2.4), lerp(1.3, 1, eout(seg(t, K.fry - .05, K.fry + .12))) * (1 + .12 * bump(t, K.QP - .02, .24)));
  }

  /* =====================================================================================================
     ACT B: APPLE SAYS (apple → catch). Apple's sentence on top; the brick, a laptop and the phone below; FASTER
     CHARGING stamped in the gap; then the two dials (OUR ILLUSTRATION) under USB-IF's words; the USB-C STANDARD tag
     clips onto the brick under Apple's A2 words.
     ===================================================================================================== */
  var BB = { x: 280, y: 1225, s: .8, rot: 0 }, PB = { x: 760, y: 1225, s: .5 };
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
  function appleScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t, TT); return; }
    var E0 = S('apple').t0, ex = EXITING; if (t < E0 + .05) EXITING = true;
    /* the brick and the phone leave downwards on "Because" (the dials take the frame); the brick alone comes back big on
       "built" for the USB-C STANDARD tag */
    var gone = eio(seg(t, K.why - .35, K.why + .05)), back = eout(seg(t, K.built - .25, K.built + .2));
    /* on "like … Mac" the phone slides out right and a laptop slides in (the brick came with it); on "faster" they swap back */
    var lin = eout(seg(t, K.like - .1, K.like + .45)), lout = eio(seg(t, K.faster - .1, K.faster + .3)), lap = lin * (1 - lout);
    var big = eio(seg(t, K.faster - .2, K.faster + .25));
    var bob = 3 * Math.sin(t * 1.4), B = { x: lerp(BB.x, 360, big), y: lerp(BB.y, 1000, big) + bob + 900 * gone, s: lerp(BB.s, 1.28, big), rot: 0 };
    var P = { x: lerp(PB.x, 772, big) + 520 * lap, y: lerp(PB.y, 1000, big) + 900 * gone, s: lerp(PB.s, .84, big) };
    if (lap > 0) quiet(function () { laptop(g, lerp(1320, 676, lap), 1205 + 6 * bump(t, K.LP, .2), 1.0); }, lap < 1);
    var batt = .46 + .1 * eio(seg(t, K.charge - .05, K.fasterW - .05)) + .2 * eout(seg(t, K.fasterW - .04, K.fasterW + .08)) + .08 * eout(seg(t, K.ST - .04, K.ST + .08)), bolt = 1;
    if (gone < 1) quiet(function () {
      if (lap < 1) cable(g, B, P, 0, lerp(150, 50, big), 1 - lap);
      if (lap < 1) phone(g, P, { on: 1, batt: batt, bolt: bolt });
      brick(g, B, { label: 1, ex: 1 });
    }, t < E0 + .05 || gone > 0 || (lap > 0 && lap < 1) || (big > 0 && big < 1));
    if (back > 0) quiet(function () { brick(g, { x: 510, y: 1180 + 500 * (1 - back) + bob, s: .98, rot: -.02 }, { label: 1, ex: 1, badge: seg(t, K.BD - .14, K.BD) }); }, back < 1);
    EXITING = ex;
    /* Apple's sentence; Mac laptop underlined on "like … Mac", FASTER CHARGING on "faster" */
    var ulA = eio(seg(t, K.like, K.macW - .1)), ulB = eio(seg(t, K.macW - .25, K.macW + .2)), ulC = eio(seg(t, K.charge, K.fasterW + .2));
    plateU(g, 100, 462, 820, SRC.a3, 42, [SRC.sup], 9801, 1, seg(t, K.faster - .25, K.faster), [[2, SRC.a3[2].indexOf('LIKE'), SRC.a3[2].length, ulA], [3, 0, SRC.a3[3].indexOf('—'), ulB], [5, SRC.a3[5].indexOf('FASTER'), SRC.a3[5].length - 2, ulC]]);
    var ca = seg(tq(t), K.use - .06, K.use), cOut = seg(t, K.faster - .25, K.faster);
    if (ca > 0 && cOut < 1) quiet(function () { g.save(); peelT(g, 300, 930, eio(cOut)); chip(g, SRC.i15, 510, 902, { px: 46, wt: 900, st: 'condensed', bg: CREAM, fg: INK, line: INK, lw: 4, r: 10, rot: -.01, a: ca, s: lerp(1.2, 1, eout(seg(t, K.use - .06, K.use + .1))), maxw: 820 }); g.restore(); }, ca < 1 || cOut > 0);
    var fa = seg(tq(t), K.higher - .1, K.higher);
    if (fa > 0 && cOut < 1) quiet(function () { g.save(); peelT(g, 300, 1000, eio(cOut)); txt(g, SRC.early[0], 510, 958, 44, CREAM, 'center', 800, DISP, 820, fa, 40, 'condensed'); txt(g, SRC.early[1], 510, 1004, 44, CREAM, 'center', 800, DISP, 820, fa, 40, 'condensed'); g.restore(); }, fa < 1 || cOut > 0);
    /* USB-IF's words, then Apple's A2 */
    plate(g, 100, 462, 820, SRC.u9, 50, [SRC.usbif], 9802, seg(t, K.why - .2, K.why - .06), seg(t, K.catch - .04, K.catch + .12));
    plate(g, 100, 462, 820, SRC.a2, 50, [SRC.sup], 9803, seg(t, K.catch + .04, K.catch + .16), 0);
    /* the dials are the hero (OUR ILLUSTRATION): they rise on "Because"; the charger's needle sweeps to 96, the phone's
       climbs on "only" and stops on "needs" with a tick and a push; they drop out after "But" */
    var di = eout(seg(t, K.why - .1, K.why + .3)), dOut = eio(seg(t, K.catch + .15, K.built - .1));
    var ia = seg(tq(t), K.why - .06, K.why) * (1 - dOut);
    if (ia > 0) onprop(function () { tag(g, OURS.illus, 510, 780, ia, -.01, 520, CREAM, 'rgba(16,22,28,.92)', 40); });
    if (di > 0 && dOut < 1) quiet(function () {
      var push = (1 + .06 * eio(seg(t, K.ND - .06, K.ND + .5))) * (1 + .025 * bump(t, K.ND - .02, .25)), dy = 300 * (1 - di) + 900 * dOut;
      g.save(); g.translate(0, dy);
      g.save(); g.translate(510, 1060); g.scale(push, push); g.translate(-510, -1060);
      var ck = .96 * eio(seg(t, K.why - .05, K.only)) + .006 * Math.sin(t * 9) * seg(t, K.only, K.only + .2);
      g.save(); g.globalAlpha *= 1 - .4 * eio(seg(t, K.ND - .04, K.ND + .2)); dial(g, 340, 1050, 198, ck, ck, 'dial charger', 9811); g.restore();
      var nk = .42 * eio(seg(t, K.only, K.ND));
      dial(g, 680, 1290, 198, nk, nk, 'dial phone', 9812);
      g.restore();
      txt(g, OURS.offers[0], 735, 910, 46, CREAM, 'center', 900, DISP, 320, di, 40, 'condensed'); txt(g, OURS.offers[1], 735, 960, 46, CREAM, 'center', 900, DISP, 320, di, 40, 'condensed');
      onprop(function () { tag(g, OURS.example, 735, 1016, di, .01, 300, CREAM, 'rgba(16,22,28,.92)', 40); });
      var la = seg(tq(t), K.only - .06, K.only);
      if (la > 0) { txt(g, OURS.takes[0], 290, 1190, 46, CREAM, 'center', 900, DISP, 320, la, 40, 'condensed'); txt(g, OURS.takes[1], 290, 1240, 46, CREAM, 'center', 900, DISP, 320, la, 40, 'condensed'); }
      g.restore();
    }, di < 1 || dOut > 0);
  }

  /* =====================================================================================================
     ACT C: NOT THE STANDARD (offstd). Apple's A5 sentence; the brick with its tag left, an unmarked grey brick slides in
     right; a grey ? on "might", slammed bigger on the thump; the lower group pushes in through the pause.
     ===================================================================================================== */
  function offScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t, TC); return; }
    var E0 = S('off').t0, ex = EXITING; if (t < E0 + .05) EXITING = true;
    var push = 1 + .08 * eio(seg(t, K.TH - .1, K.TH + .7)), PX = 510, PY = 1120;
    var ui = eout(seg(t, K.others - .25, K.others + .15)), bob = 3 * Math.sin(t * 1.5);
    g.save(); g.translate(PX, PY); g.scale(push, push); g.translate(-PX, -PY);
    quiet(function () {
      brick(g, { x: 290, y: 1040 + bob, s: .68, rot: -.03 }, { label: 1, ex: 1, badge: 1, name: 'brick' });
      if (ui > 0) quiet(function () { brick(g, { x: lerp(1300, 730, ui), y: 1040 - bob, s: .68, rot: .04 }, { grey: true, name: 'grey brick' }); }, ui < 1);
      var qa = seg(t, K.might - .05, K.might + .08);
      if (qa > 0) qmark(g, 730, 1018 - bob, 230, '#cfc8bb', qa, .06, lerp(1.25, 1, eout(seg(t, K.might - .05, K.might + .15))) * (1 + .18 * bump(t, K.TH - .02, .26)));
      var na = seg(tq(t), K.others + .08, K.others + .16);
      if (na > 0) chip2(g, ['NOT USB-C', 'COMPLIANT'], 720, 1316, { px: 44, w: 320, sub: [OURS.ourex], subpx: 44, subst: 'condensed', bg: '#cfc8bb', line: INK, a: na, s: lerp(1.2, 1, eout(seg(t, K.others + .08, K.others + .25))), rot: -.015 });
    }, t < E0 + .05);
    g.restore();
    EXITING = ex;
    var ulA = eio(seg(t, K.might - .05, K.expected - .1)), ulB = eio(seg(t, K.expected - .35, K.expected + .15));
    plateU(g, 100, 462, 820, SRC.a5, 48, [SRC.sup], 9804, 1, 0, [[2, SRC.a5[2].indexOf('MIGHT'), SRC.a5[2].length, ulA], [3, 0, SRC.a5[3].length - 2, ulB]]);
  }

  /* =====================================================================================================
     ACT D: FLIP IT (flip → end). YOUR DESK; the brick turns over like a coin and lands face down; its label fills the
     frame and a coral ring closes round 96W (the screenshot frame); 20W OR MORE and the ruler; then it turns back to a
     blank face under HOW MANY WATTS?, and the frame-0 set slides back together.
     ===================================================================================================== */
  /* YOUR DESK: a kraft desk top with a pencil and a mug ring (texture, no words) */
  function desk(g, t, a) {
    g.save(); g.globalAlpha *= a; g.translate(0, 160 * (1 - a));
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-20, 1196, W + 40, 16);
    g.fillStyle = KRAFT2; g.fillRect(-20, 1208, W + 40, 400); g.fillStyle = KRAFT; g.fillRect(-20, 1200, W + 40, 18);
    g.beginPath(); g.rect(0, 1200, W, 400); grainIn(g, 0, 1200, W, 400, 9901, 1);
    g.strokeStyle = 'rgba(60,40,20,.25)'; g.lineWidth = 3; for (var i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-20, 1250 + i * 40); g.bezierCurveTo(300, 1240 + i * 42, 700, 1262 + i * 38, W + 20, 1248 + i * 41); g.stroke(); }
    g.strokeStyle = 'rgba(60,35,15,.35)'; g.lineWidth = 8; g.beginPath(); g.ellipse(800, 1340, 74, 30, 0, 0, 6.283); g.stroke();
    g.save(); g.translate(250 + 6 * Math.sin(t * .8), 1380); g.rotate(-.18); g.fillStyle = 'rgba(0,0,0,.3)'; rr(g, -150 + 5, -13 + 7, 300, 26, 6); g.fill();
    g.fillStyle = HL; rr(g, -150, -13, 260, 26, 4); g.fill(); g.fillStyle = '#e9dcbc'; poly(g, [[110, -13], [150, 0], [110, 13]]); g.fill(); g.fillStyle = INK; poly(g, [[138, -4], [150, 0], [138, 4]]); g.fill(); g.fillStyle = '#d98b7a'; g.fillRect(-150, -13, 24, 26); g.restore();
    g.restore();
  }
  function zOut(t) { return eio(seg(t, TEND - .55, TEND - .1)); }   /* lands 3 frames early: the last frames hold frame 0 exactly */
  function flipScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, Math.min(t, TEND - .1) - TEND + .1, TS); var dk0 = 1 - zOut(t); if (dk0 > 0) desk(g, t, dk0); return; }
    var E0 = S('flip').t0, ex = EXITING; if (t < E0 + .05) EXITING = true;
    var f1 = eio(seg(t, K.flipW - .02, K.FL)), f2 = eio(seg(t, K.end - .05, K.many + .3)), fl = f1 + f2;
    var zw = eio(seg(t, K.watts, K.printed + .25)), zt = eio(seg(t, K.twenty - .3, K.twenty + .1)), zk = zOut(t);
    var s = 1.1 + .41 * zw - .51 * zt, y = 900 - 36 * zw - 44 * zt;
    var lift = Math.sin(Math.PI * clamp(f1, 0, 1)) + Math.sin(Math.PI * clamp(f2, 0, 1));
    s *= 1 + .1 * lift; y -= 60 * lift;
    var B = { x: lerp(510, BA.x, zk), y: lerp(y + 4 * Math.sin(t * 1.3) * (1 - zk), BA.y, zk), s: lerp(s, BA.s, zk), rot: lerp(.02 * Math.sin(t * .9), BA.rot, zk) };
    var circ = eio(seg(t, K.printed, K.bottom + .05)) * (1 - seg(t, K.twentyW - .1, K.twentyW + .1)) + 0;
    var cur = seg(t, K.many + .2, K.many + .35) * (1 - seg(t, TEND - .5, TEND - .4));
    /* the phone and cable come back for frame 0 */
    var pin = eout(seg(t, TEND - .55, TEND - .12)), P = { x: lerp(1320, PA.x, pin), y: PA.y, s: PA.s };
    quiet(function () {
      if (pin > 0) { cable(g, B, P, 300, 190, 1); phone(g, P, { on: 0 }); }
      brick(g, B, { flip: fl, label: fl < 1.5 ? 1 : seg(t, TEND - .46, TEND - .3), ex: 1, circle: circ, cursor: cur, ct: t, lp: 1 });
    }, t < E0 + .05 || lift > .01 || (zw > 0 && zw < 1) || (zt > 0 && zt < 1) || zk > 0);
    /* the circle pulses on the tick */
    EXITING = ex;
    /* YOUR DESK: the time card */
    var na = seg(tq(t), E0 - .3, E0 - .2), nOut = seg(t, K.watts - .05, K.watts + .12);
    if (na > 0 && nOut < 1) quiet(function () { g.save(); peelT(g, 160, 560, eio(nOut)); g.translate(250, 520); note(g, [OURS.desk], 0, 0, 1, -.05, 300); g.restore(); }, na < 1 || nOut > 0);
    /* Apple's scope for the label: APPLE ADAPTERS: TOP OR BOTTOM */
    var ba = seg(tq(t), K.watts - .2, K.watts - .14), bOut = seg(t, K.twenty - .1, K.twenty + .04);
    if (ba > 0 && bOut < 1) quiet(function () { g.save(); peelT(g, 300, 1400, eio(bOut)); chip2(g, SRC.b6, 306, 1334 + 1.5 * Math.sin(t * 2), { px: 44, w: 400, bg: CREAM, line: INK, sub: [SRC.apple], s: lerp(1.05, 1, eout(seg(t, K.watts - .2, K.watts - .02))) * (1 + .04 * bump(t, K.CR - .02, .24)), rot: .012 }); g.restore(); }, ba < 1 || bOut > 0);
    /* 20W OR MORE · FASTER CHARGING · APPLE, and the ruler: the marker runs 0 → 96 past the 20 line */
    var ta = seg(tq(t), K.bottom + .3, K.bottom + .38), tOut = seg(t, K.end - .16, K.end - .04);
    if (ta > 0 && tOut < 1) quiet(function () { g.save(); peelT(g, 300, 1410, eio(tOut)); chip2(g, ['20W OR MORE', 'FASTER CHARGING'], 724, 1326, { px: 44, w: 400, bg: CREAM, line: INK, sub: [SRC.apple], s: lerp(1.06, 1, eout(seg(t, K.bottom + .3, K.bottom + .5))), rot: -.01 }); g.restore(); }, ta < 1 || tOut > 0);
    var ra = seg(t, K.twenty + .02, K.twenty + .16), rOut = seg(t, K.many - .02, K.many + .14), mv = 96 * eio(seg(t, K.twentyW, K.TW));
    if (ra > 0 && rOut < 1) quiet(function () {
      g.save(); g.translate(0, 120 * (1 - eout(ra)) + 160 * eio(rOut)); g.globalAlpha *= 1 - rOut;
      ruler(g, 110, 1150, 800, mv, seg(mv, 18, 24) + 0, 1);
      g.restore();
    }, ra < 1 || rOut > 0);
    /* HOW MANY WATTS?: from "more", on one line; it lifts as frame 0's headline drops back */
    var qa = seg(tq(t), K.end - .02, K.end + .06), qo = seg(t, TEND - .46, TEND - .32);
    if (false && qa > 0 && qo < 1) quiet(function () {
      g.save(); g.translate(510, 520 - 60 * eio(qo)); var s2 = lerp(1.15, 1, eout(seg(t, K.end - .02, K.end + .18))) * (1 + .05 * bump(t, K.yours - .02, .3)); g.scale(s2, s2); g.globalAlpha *= qa * (1 - qo);
      font(g, 98, 900, DISP, 'extra-condensed'); var w1 = g.measureText(OURS.how[0] + ' ').width, w2 = g.measureText(OURS.how[1]).width, x = -(w1 + w2) / 2;
      txt(g, OURS.how[0], x + 4, 6, 98, 'rgba(0,0,0,.4)', 'left', 900, DISP, 0, 1, 100, 'extra-condensed'); txt(g, OURS.how[1], x + w1 + 4, 6, 98, 'rgba(0,0,0,.4)', 'left', 900, DISP, 0, 1, 100, 'extra-condensed');
      txt(g, OURS.how[0], x, 0, 98, CREAM, 'left', 900, DISP, 0, 1, 100, 'extra-condensed'); txt(g, OURS.how[1], x + w1, 0, 98, CREAM, 'left', 900, DISP, 0, 1, 100, 'extra-condensed');
      g.restore();
    }, qa < 1 || qo > 0);
    var bd = seg(t, TEND - .34, TEND - .12);
    if (bd > 0) banner(g, bd, 0, 1 - eout(bd));
  }
  /* ---------- captions ---------- */
  var CAPGROUPS = { hook: [[3, 3]], fear: [[3, 4]], ask: [[3, 4]], apple: [[2, 3], [3]], mac: [[3, 5]], faster: [[3, 2]], why: [[3], [2, 4]], catch: [[4], [2, 3]], offstd: [[3], [2, 3]], flip: [[2, 3]], watts: [[3], [2, 4]], twenty: [[3, 3]], end: [[3, 2]] };
  var CAPS = [];
  VO.lines.forEach(function (l) {
    var G = CAPGROUPS[l.id]; if (!G) return; var i = 0;
    G.forEach(function (card0) { var n = card0.reduce(function (a, b) { return a + b; }, 0), ws = l.words.slice(i, i + n); i += n; CAPS.push({ t0: ws[0].t0, t1: ws[ws.length - 1].t1, words: ws, split: card0 }); });
    if (i !== l.words.length) throw new Error('caption groups for ' + l.id + ' cover ' + i + ' of ' + l.words.length + ' words');
  });
  var STRESS = [['hook', 'works'], ['fear', 'fry'], ['ask', 'go?'], ['apple', 'higher-watt'], ['mac', 'Mac.'], ['faster', 'faster.'], ['why', 'needs.'], ['catch', 'standard.'], ['offstd', 'might'], ['flip', 'flip'], ['watts', 'bottom.'], ['twenty', 'twenty'], ['end', 'yours?']]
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
    var o1 = !nx ? Math.min(card0.t1 + .25, TEND - .2) : keep ? ns - .04 : Math.min(card0.t1 + .5, ns - .04), o0 = o1 - .1;
    SC.forEach(function (Sc) { var tr = Sc.t0 - (Sc.tw || 0); if (tr > s + .3 && tr < ns && tr + .06 < o1) { o1 = tr + .06; o0 = o1 - .1; } });
    var fi = seg(t, s, s + .08), out = 1 - seg(t, o0, o1);
    if (fi * out <= 0) return;
    var k = clamp(spring(t - s, 3.2, .8), 0, 1.04);
    g.save(); var cpx = CAPPX; font(g, cpx, 800, DISP, 'semi-expanded');
    g.textBaseline = 'alphabetic';
    var words = card0.words, maxw = 820;
    /* a forced two-line break (CAPGROUPS) shrinks the card's type until each line fits, rather than orphaning a word */
    for (var guard = 0; guard < 16; guard++) { var wsx = words.map(function (w) { return g.measureText(w.w).width; }), k0 = 0, over = false;
      card0.split.forEach(function (n) { var w2 = 0; for (var j = 0; j < n; j++) w2 += wsx[k0 + j] + (j ? cpx * .3 : 0); k0 += n; if (w2 > maxw) over = true; });
      if (!over || cpx <= 42) break; cpx -= 1; font(g, cpx, 800, DISP, 'semi-expanded'); }
    var ws = words.map(function (w) { return g.measureText(w.w).width; }), gap = cpx * .3, lines = [], lw, wi = 0;
    card0.split.forEach(function (n) { var ln = [], w = 0; for (var j = 0; j < n; j++, wi++) { if (w + ws[wi] > maxw && ln.length) { lines.push(ln); ln = []; w = 0; } ln.push(wi); w += ws[wi] + gap; } lines.push(ln); });
    lw = lines.map(function (ln) { var w = 0; ln.forEach(function (i) { w += ws[i] + gap; }); return w; });
    var lh = cpx * 1.18, y0 = 308 + cpx * .9;
    g.globalAlpha = fi * out * (alpha == null ? 1 : alpha);
    NOREC = true;
    lines.forEach(function (ln, li) {
      var x = CX - (lw[li] - gap) / 2, y = y0 + li * lh + (1 - Math.min(1, k)) * 26;
      ln.forEach(function (i) {
        var w = words[i], nw = words[i + 1], tf = tq(t), cur = stressed(w) && tf >= w.t0 - .03 && tf < Math.min(w.t1 + .05, nw ? nw.t0 - .03 : 1e9) + .2;
        if (cur) { g.fillStyle = CREAM; g.beginPath(); g.roundRect(x - 12, y - cpx * .87, ws[i] + 24, cpx * 1.15, 18); g.fill(); CAPMIN = Math.min(CAPMIN, y - cpx * .87); }
        g.fillStyle = cur ? BG : CREAM;
        g.fillText(w.w, x, y); x += ws[i] + gap;
        CAPMIN = Math.min(CAPMIN, y - cpx * .74);
      });
    });
    NOREC = false;
    g.restore();
  }
  /* ---------- the picture ---------- */
  var NOISE, SCENES = { deskScene: deskScene, appleScene: appleScene, offScene: offScene, flipScene: flipScene };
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
  /* the poster: the flipped brick with 96W ringed (the screenshot frame), the hook above it */
  function posterTitle(g) {
    g.save(); g.textBaseline = 'alphabetic'; g.textAlign = 'center';
    function fit(str, px, wst, maxw) { font(g, px, 800, DISP, wst); while (g.measureText(str).width > maxw && px > 34) { px -= 1; font(g, px, 800, DISP, wst); } return px; }
    var a = 'Your laptop charger works on iPhone.', ap = fit(a, 60, 'semi-expanded', 800);
    g.fillStyle = CREAM; g.fillText(a, CX, 352);
    var b = 'Flip it over: the watts are printed on it.', bp = fit(b, 56, 'condensed', 800);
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
  var GAIN = { f0: 0.0163, sl: 0.0103, qp: 0.0184, qk: 0.0176, lp: 0.0228, st: 0.0055, nd: 0.0077, bd: 0.0104, th: 0.0039, fl: 0.0137, cr: 0.0099, tw: 0.0178, en: 0.0134 };   /* relative only: render.mjs peak-normalizes the stem; voiceover.py sets the voice from duck.smr_db against the room bed. Levelled on the jury meter (r1/jmeter.py) */
  var TYPE = { f0: 'tick', sl: 'slap', qp: 'pop', qk: 'knock', lp: 'tick', st: 'slap', nd: 'pop', bd: 'click', th: 'thump', fl: 'slap', cr: 'tick', tw: 'pop', en: 'tick' };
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
      if (e.id === 'bd') osc('triangle', 210, e.t, e.t + .06, 1, [[e.t, 0], [e.t + .003, .55 * e.g], [e.t + .055, 0]], .03);   /* a switch / shackle's low body, inside its 0.06 s */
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
  var HOLD = { t0: K.bottom + .05, t1: K.twentyW - .1 };
  SC.forEach(function (s, i) { s.t1 = i + 1 < SC.length ? SC[i + 1].t0 : DUR; });
  SHOTS = SC.map(function (s) { return { id: s.id, name: s.name, t0: s.t0, t1: s.t1 }; });
  window.FILM = { POSTERPX: function () { return POSTERPX; }, bare: function () { ctx.setTransform(1, 0, 0, 1, 0, 0); stage(ctx); }, W: W, H: H, DUR: DUR, TEND: TEND, POSTER: Math.round((K.bottom + .2) * 30) / 30 + 1 / 60, SLUG: 'laptopcharger', SHOTS: SHOTS, init: init, render: render, frame: frame, LIVE: LIVE, K: K, GT: GT, HOLD: HOLD, SC: SC, CAPMIN: function () { return CAPMIN; } };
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
