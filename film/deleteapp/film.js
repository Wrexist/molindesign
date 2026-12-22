/* "Deleting the app won't cancel it." — Factory #53 (deleteapp) on Tech, explained, after ../silentalarm/ (#52).
   A vertical explainer written in code, narrated first and cut to the voice: every visual beat is keyed to a word time
   from vo/vo.js (window.VO, written by tools/voiceover.py) with at(id, word). Pure function of t.
   Contract: window.FILM, DUR, render(t), READY, EV, TEXTS(t), SCORE(ctx).
   All cut paper, no people (no hands, no faces): one big paper credit card (no bank, no network logo) with a receipt
   tape, a generic app icon (a camera glyph, our EXAMPLE) on a paper string, a paper trash can, two generic phones (round
   punch-hole, no logo) with re-created store screens, paper scissors, Apple's and Google's own words on clippings.
   The native move: the tape prints. A row feeds out of the card's slot with a dry chatter; from the example on, each row
   prints $9.99 with its own EXAMPLE. The icon goes in the trash, the string and the tape stay. Scissors cut the tape on
   the cancel. The end card is frame 0.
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
  var BODY = { thud: .16, print2: .2, thump: .2, knock: .14, slap: .1, pop: .12, tick: .05, click: .06, print: .3, snip: .08 };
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
     THE SOURCES' STRINGS (one block, so a correction is one edit). BRIEF.md §3a, read 2026-12-22 (curl, HTTP 200):
       A = Apple Support 101550 "Delete apps on your iPhone or iPad", Published Date: September 14, 2026.
       G = Google Play Help 7018481 "Cancel, pause, or change a subscription on Google Play" (Android).
       C = Apple Support 118428 "Cancel a subscription from Apple", Published Date: September 29, 2026.
     Every string the picture quotes is here, word for word (upper-cased for the paper type; line breaks only where the
     paper wraps). Re-created UI words are each page's own names (C7: Settings, your name, Subscriptions, Cancel
     Subscription; G4: subscriptions in Google Play, Cancel subscription). Our labels: OURS.
     ===================================================================================================== */
  var SRC = {
    a1: ['“IF YOU DELETE AN APP, IT', 'DOESN’T AUTOMATICALLY CANCEL', 'IN-APP SUBSCRIPTIONS.”'],                 /* A1, its second sentence */
    a1by: ['APPLE SUPPORT'],
    g2: ['“IMPORTANT: WHEN YOU', 'UNINSTALL THE APP, YOUR', 'SUBSCRIPTION WON’T CANCEL.”'],                       /* G2 */
    g2by: ['GOOGLE PLAY HELP'],
    a1h: ['“IF YOU DELETE AN', 'APP, IT DOESN’T', 'AUTOMATICALLY', 'CANCEL IN-APP', 'SUBSCRIPTIONS.”'],           /* A1 again, wrapped for the hero's 400 px clipping */
    g2h: ['“IMPORTANT: WHEN', 'YOU UNINSTALL', 'THE APP, YOUR', 'SUBSCRIPTION', 'WON’T CANCEL.”'],                         /* G2 again, wrapped */
    g5: ['“WHEN YOU CANCEL', 'A SUBSCRIPTION', 'YOU’LL STILL BE', 'ABLE TO USE YOUR', 'SUBSCRIPTION', 'FOR THE TIME', 'YOU’VE ALREADY', 'PAID.”'],   /* G5 */
    ios: { settings: 'Settings', name: 'Your Name', general: 'General', battery: 'Battery', pay: 'Payment & Shipping', subs: 'Subscriptions', cancel: 'Cancel Subscription' },
    and: { play: 'Google Play', subs: 'Subscriptions', cancel: 'Cancel subscription' },
    iphone: 'iPHONE', apple: 'APPLE', android: 'ANDROID', gplay: 'GOOGLE PLAY'
  };
  var OURS = {
    head: ['STILL PAYING', 'FOR IT?'], query: ['DOES DELETING AN APP', 'CANCEL THE SUBSCRIPTION'], recreated: 'RE-CREATED', example: 'EXAMPLE',
    scope: ['BILLED BY APPLE', 'OR GOOGLE PLAY'], sub: 'SUBSCRIPTION', canceled: 'CANCELED', price: '$9.99/MO', row: '$9.99', app: 'PHOTO APP',
    day1: ['DAY 1', 'EXAMPLE'], m1: ['EVERY MONTH', 'EXAMPLE'], paid: ['PAID TIME', 'EXAMPLE'],
    hero: 'DELETED ≠\nCANCELED'
  };

  var K = {
    hook: start('hook'), cancelH: at('hook', 'cancel'), hookEnd: lend('hook'),
    both: start('both'), subsB: at('both', 'subscription'), going: at('both', 'going.'), appleB: at('both', 'Apple'), googleB: at('both', 'Google'), bothEnd: lend('both'),
    ask: start('ask'), stopA: at('ask', 'stop'), askEnd: lend('ask'),
    story: start('story'), photo: at('story', 'photo'), nine: at('story', '$9.99'), ninety: at('story', '$9.99'), monthS: at('story', 'month.'), storyEnd: lend('story'),
    del: start('delete'), stopD: at('delete', 'stop'), delW: at('delete', 'delete'), delEnd: lend('delete'),
    later: start('later'), monthL: at('later', 'month'), charge: at('later', 'charge'), anyway: at('later', 'anyway.'), laterEnd: lend('later'),
    low: start('low'), monthW: at('low', 'month'), after: at('low', 'after'), lowEnd: lend('low'),
    ios: start('ios'), iphone: at('ios', 'iPhone,'), settings: at('ios', 'Settings,'), yourN: at('ios', 'your'), name: at('ios', 'name,'), subsI: at('ios', 'Subscriptions.'), iosEnd: lend('ios'),
    android: start('android'), androidW: at('android', 'Android,'), google: at('android', 'Google'), play: at('android', 'Play,'), subsA: at('android', 'Subscriptions.'), androidEnd: lend('android'),
    tap: start('tap'), itW: at('tap', 'it,'), cancelT: at('tap', 'Cancel'), tapEnd: lend('tap'),
    keep: start('keep'), googleK: at('keep', 'Google'), keepW: at('keep', 'keep'), paid: at('keep', 'paid'), keepEnd: lend('keep'),
    end: start('end'), deleted: at('end', 'deleted?'), endEnd: lend('end')
  };
  K.SWAP = Math.round(DUR * 30) / 30 - 2.5 / 30;   /* the end headline holds to the last frame but one; a one-frame swap to frame 0's banner (jury r2 fix 1) */
  K.subsIe = wend('ios', 'Subscriptions.'); K.subsAe = wend('android', 'Subscriptions.'); K.namee = wend('ios', 'name,'); K.playe = wend('android', 'Play,');
  /* the hits: each one sits in a voice gap and lands on a visible beat */
  (function () {
    placeV('c1', 'click', K.hookEnd + .42, K.hookEnd + .42, K.both - .2);         /* the search bar lands (by 2 s, jury r1 fix 6) */
    placeV('c2', 'click', K.askEnd + .2, K.askEnd + .12, K.story - .14);            /* the ? on the string's knot */
    placeV('th', 'thud', K.delEnd + .44, K.delEnd + .42, K.later - .1);           /* the icon hits the bottom of the can: a paper thud (jury r2 fix 4) */
    placeV('p2', 'print', K.laterEnd + .17, K.laterEnd + .12, K.low - .14);         /* the tape chatters: month 2 */
    placeV('p3', 'print2', GT.p2 + .32, GT.p2 + .32, K.low - .14);                 /* and again, before "And the month after" (jury r2 fix 4) */
    placeV('an', 'thump', K.lowEnd + .36, K.lowEnd + .36, K.ios - .3);              /* the hero stamp inks right after "that." so it holds ≥ 1.05 s (jury r2 fix 2) */
    placeV('c3', 'click', K.iosEnd + .12, K.iosEnd + .08, K.android - .1);          /* the iPhone list lands */
    placeV('sn', 'snip', K.tapEnd + .22, K.tapEnd + .14, K.keep - .16);             /* the scissors cut the tape */
    placeV('c4', 'click', K.keepEnd + .2, K.keepEnd + .12, K.end - .14);            /* the paid days shade in */
  })();
  function gt(n, d) { return GT[n] != null ? GT[n] : d; }
  K.C1 = gt('c1', K.hookEnd + .15); K.C2 = gt('c2', K.askEnd + .15); K.TH = gt('th', K.delEnd + .12); K.P2 = gt('p2', K.laterEnd + .15);
  K.AN = gt('an', K.lowEnd + .04); K.P3 = gt('p3', K.P2 + .32); K.C3 = gt('c3', K.iosEnd + .1); K.SN = gt('sn', K.tapEnd + .2); K.C4 = gt('c4', K.keepEnd + .15);
  var TEND = Math.round(DUR * 30) / 30;                      /* frame 0 of the next loop sits at TEND */
  var WIPEH = ['w1', 'w2', 'w3'];
  var SC = [
    { id: 'test', fn: 'testScene', name: 'The test', t0: 0 },
    { id: 'trash', fn: 'trashScene', name: 'The trash', t0: K.del - .02, tw: .36 },
    { id: 'store', fn: 'storeScene', name: 'The store', t0: K.ios + .32, tw: .26, dir: -1 },
    { id: 'endc', fn: 'endScene', name: 'Still paying?', t0: K.end - .02, tw: .3 }
  ];
  var SHOTS;

  /* ---------- canvas ---------- */
  var cv, ctx, tmp, tctx, acc, actx, LIVE = { grain: true, text: true };
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

  /* ---------- measuring: the safe area (BOUNDS_RUN), what is readable (TEXTS → readcheck) and labels vs props (LABELS_RUN) ---------- */
  var OVER = null, BOUNDS = null, REC = null, PROPS = null, LBL = null, CURT = 0, NOREC = false, EXITING = false, ONPROP = false, CHIPBOX = null;
  var SAFE = { x0: 95, x1: 925, y1: 1450 }, PROBE = false;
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
    if (!PROPS || (EXITING && !PROBE) || (g !== ctx && g !== tctx) || NOMEASURE[name] || g.globalAlpha < (PROBE ? .004 : .05)) return;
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
    c.lines.forEach(function (s2, i) { var ly = (i - (c.lines.length - 1) / 2) * c.px * 1.02; seen(g, s2.replace(/\s*≠\s*/g, ''), xbox(g, -c.w / 2, ly - c.px * .55, c.w / 2, ly + c.px * .55)); });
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
     THE PROPS. All cut paper; seeded jitter; loop-periodic life only.
     ===================================================================================================== */
  var CARDC = '#e9bb57', CARD2 = '#c08f35', CARD3 = '#f4d48c', BRASS = '#d9b77f', BRASS2 = '#a8854f', ICONC = '#9fd0c8', CAN = '#5d6c7e', CAN2 = '#46525f', BLADE = '#dfe3e6';
  /* the card: local 740 × 460 centred; the slot on its bottom edge at local x SLOTX; the string's eyelet at EYE */
  var CW_ = 740, CH_ = 460, SLOTX = 190, EYE = [-150, 172];
  function cpt(C, x, y) { var c = Math.cos(C.rot || 0), s = Math.sin(C.rot || 0); return [C.x + C.s * (x * c - y * s), C.y + C.s * (x * s + y * c)]; }
  function cardP(g, C, o) {
    o = o || {};
    g.save(); g.translate(C.x, C.y); g.rotate(C.rot || 0); g.scale(C.s, C.s);
    var w = CW_, h = CH_;
    prop(g, o.name || 'card', -w / 2, -h / 2, w / 2, h / 2);
    g.fillStyle = 'rgba(0,0,0,.42)'; rr(g, -w / 2 + 12, -h / 2 + 18, w, h, 38); g.fill();
    g.fillStyle = CARDC; piece(g, ptsRR(-w / 2, -h / 2, w, h, 38), CARDC, 7101, 2.2, 0);
    rr(g, -w / 2, -h / 2, w, h, 38); g.save(); g.clip(); grainIn(g, -w / 2, -h / 2, w, h, 7102, .9);
    /* a lighter wave across the paper (cut-paper layer, no logo) */
    g.fillStyle = CARD3; g.beginPath(); g.moveTo(-w / 2, 40); g.bezierCurveTo(-120, -40, 120, 140, w / 2, 20); g.lineTo(w / 2, h / 2); g.lineTo(-w / 2, h / 2); g.closePath(); g.globalAlpha *= .45; g.fill(); g.globalAlpha /= .45;
    g.restore();
    /* the chip */
    g.save(); g.translate(-230, -40);
    g.fillStyle = 'rgba(0,0,0,.25)'; rr(g, -66 + 4, -50 + 6, 132, 100, 16); g.fill();
    g.fillStyle = BRASS; rr(g, -66, -50, 132, 100, 16); g.fill();
    g.strokeStyle = BRASS2; g.lineWidth = 5; g.beginPath(); g.moveTo(-66, -12); g.lineTo(-22, -12); g.lineTo(-22, 50); g.moveTo(66, -12); g.lineTo(22, -12); g.lineTo(22, 50); g.moveTo(-22, 18); g.lineTo(22, 18); g.moveTo(0, -50); g.lineTo(0, -12); g.stroke();
    g.restore();
    /* contactless arcs */
    g.strokeStyle = 'rgba(33,29,38,.55)'; g.lineWidth = 7; g.lineCap = 'round';
    for (var i = 0; i < 3; i++) { g.beginPath(); g.arc(-110, -40, 22 + i * 18, -.7, .7); g.stroke(); }
    /* the number as four groups of dots (never digits) and a name line as a scribble */
    g.fillStyle = 'rgba(33,29,38,.72)';
    for (var gI = 0; gI < 4; gI++) for (var d = 0; d < 4; d++) el(g, -300 + gI * 160 + d * 30, 80, 9, 9);
    scribble(g, -300, 150, 250, 7103, 7, 'rgba(33,29,38,.55)');
    /* a plain cut-paper hologram square, top right (no network mark, jury r2 fix 9) */
    g.fillStyle = 'rgba(0,0,0,.22)'; rr(g, 228 + 4, -188 + 6, 92, 72, 12); g.fill();
    g.fillStyle = '#e8e2d6'; rr(g, 228, -188, 92, 72, 12); g.fill();
    g.save(); rr(g, 228, -188, 92, 72, 12); g.clip(); g.strokeStyle = 'rgba(169,214,207,.9)'; g.lineWidth = 9;
    for (var hq = 0; hq < 4; hq++) { g.beginPath(); g.moveTo(200 + hq * 34, -110); g.lineTo(250 + hq * 34, -200); g.stroke(); } g.restore();
    /* the slot on the bottom edge (the tape comes out of it) */
    var sw = o.slotW || 250;
    g.fillStyle = '#1a1714'; rr(g, SLOTX - sw / 2, h / 2 - 22, sw, 16, 8); g.fill();
    /* the eyelet for the string */
    g.fillStyle = 'rgba(0,0,0,.35)'; el(g, EYE[0] + 2, EYE[1] + 3, 17, 17); g.fillStyle = BRASS2; el(g, EYE[0], EYE[1], 16, 16); g.fillStyle = '#1a1714'; el(g, EYE[0], EYE[1], 8, 8);
    g.restore();
  }
  /* the receipt tape: hangs straight down from (x, y0) to y1, width w; F is how far it has fed (px); row n sits at
     [y0 + F - (n + 1)P, y0 + F - nP]; rows from EXROW on print $9.99 · EXAMPLE, earlier rows are scribble */
  var P = 150, EXROW = 3;
  function tapeP(g, x, y0, y1, w, F, o) {
    o = o || {};
    if (y1 <= y0) return;
    g.save();
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - w / 2 + 8, y0, w, y1 - y0 + 12);
    g.fillStyle = PAPER; g.beginPath(); g.moveTo(x - w / 2, y0);
    var r = mulberry(7301); g.lineTo(x + w / 2, y0);
    for (var yy = y0; yy <= y1; yy += 26) g.lineTo(x + w / 2 + (r() - .5) * 3, yy);
    g.lineTo(x + w / 2, y1); for (var k = 0; k < 9; k++) g.lineTo(x + w / 2 - w * k / 8, y1 + (k % 2 ? 8 : 0));
    for (yy = y1; yy >= y0; yy -= 26) g.lineTo(x - w / 2 + (r() - .5) * 3, yy);
    g.closePath(); g.fill();
    prop(g, o.name || 'tape', x - w / 2, y0, x + w / 2, Math.min(y1, 1428));
    g.save(); g.beginPath(); g.rect(x - w / 2, y0, w, y1 - y0 + 10); g.clip();
    grainIn(g, x - w / 2, y0, w, y1 - y0, 7302, .7);
    var nTop = Math.floor(F / P) - 1, nBot = nTop - Math.ceil((y1 - y0) / P) - 1;
    for (var n = nTop; n >= nBot; n--) {
      var ry = y0 + F - (n + 1) * P;
      if (ry > y1 || ry + P < y0) continue;
      /* perforation at the row's foot */
      g.strokeStyle = 'rgba(33,29,38,.28)'; g.lineWidth = 3; g.setLineDash([10, 9]); g.beginPath(); g.moveTo(x - w / 2 + 10, ry + P - 2); g.lineTo(x + w / 2 - 10, ry + P - 2); g.stroke(); g.setLineDash([]);
      if (n >= EXROW && !o.plain) {
        var hit = o.hot && o.hot(n) || 0;
        onprop(function () {
          var tx0 = x + (o.tx || 0), tw0 = w - 30 - 2 * (o.tx || 0);
          txt(g, OURS.row, tx0, ry + 54, 66 * (1 + .08 * hit), INK, 'center', 900, DISP, tw0, 1, 46, 'condensed');
          txt(g, OURS.example, tx0, ry + 108, 36, '#5d564c', 'center', 800, MONO, tw0, 1, 30);
        });
      } else {
        scribble(g, x - w / 2 + 24, ry + 46, w * .62, 7310 + ((n % 7) + 7) % 7, 5, 'rgba(33,29,38,.45)');
        scribble(g, x - w / 2 + 24, ry + 92, w * .4, 7320 + ((n % 5) + 5) % 5, 5, 'rgba(33,29,38,.35)');
        g.fillStyle = 'rgba(33,29,38,.4)'; rr(g, x + w / 2 - 74, ry + 80, 46, 22, 6); g.fill();
      }
    }
    g.restore();
    /* the newest edge: a soft shadow where it leaves the slot */
    var sg = g.createLinearGradient(0, y0, 0, y0 + 26); sg.addColorStop(0, 'rgba(0,0,0,.35)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sg; g.fillRect(x - w / 2, y0, w, 26);
    g.restore();
  }
  /* the global feed: two rows from rest on frame 0 (the glide), then one row on each charge */
  function feedAt(t) {
    var F = 2 * P * eio(seg(t, 0, 1.15)) + P * eio(seg(t, 1.15, 2.4));
    F += P * eio(seg(t, K.ninety - .06, K.ninety + .3));
    F += P * eio(seg(t, K.P2 - .01, K.P2 + .28));   /* row 2 prints in the breath after 'anyway.', with its printer chatter */
    F += P * eio(seg(t, K.P3 - .01, K.P3 + .2));
    return F;
  }
  function rowHot(t) { return function (n) { var tt = n === 3 ? K.ninety : n === 4 ? K.P2 + .1 : n === 5 ? K.P3 + .05 : null; return tt == null ? 0 : bump(t, tt + .2, .35); }; }
  /* the app icon: a rounded square with a generic camera glyph (our EXAMPLE, never a real app) */
  function iconP(g, x, y, sz, rot, o) {
    o = o || {};
    g.save(); g.translate(x, y); g.rotate(rot || 0); var s = sz / 230; g.scale(s, s);
    prop(g, o.name || 'icon', -115, -115, 115, 115);
    g.fillStyle = 'rgba(0,0,0,.4)'; rr(g, -115 + 8, -115 + 12, 230, 230, 58); g.fill();
    piece(g, ptsRR(-115, -115, 230, 230, 58), ICONC, 7401, 2, 0);
    rr(g, -115, -115, 230, 230, 58); g.save(); g.clip(); grainIn(g, -115, -115, 230, 230, 7402, .8); g.restore();
    g.fillStyle = INK; rr(g, -70, -40, 140, 100, 20); g.fill(); rr(g, -30, -58, 60, 26, 8); g.fill();
    g.fillStyle = ICONC; el(g, 0, 10, 34, 34); g.fillStyle = INK; el(g, 0, 10, 20, 20); g.fillStyle = ICONC; el(g, 44, -22, 7, 7);
    g.restore();
  }
  /* the paper string: a sagging curve; `glow` brightens it */
  function stringP(g, a, b, sag, glow) {
    var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + sag;
    g.save(); g.lineCap = 'round';
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 7; g.beginPath(); g.moveTo(a[0] + 4, a[1] + 6); g.quadraticCurveTo(mx + 4, my + 6, b[0] + 4, b[1] + 6); g.stroke();
    g.strokeStyle = glow > 0 ? mixc(hex('#cfc4b0'), hex('#fffaf0'), glow) : '#cfc4b0'; g.lineWidth = 6 + 4 * (glow || 0); g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(mx, my, b[0], b[1]); g.stroke();
    g.restore();
    return [mx * .5 + (a[0] + b[0]) * .25, my * .5 + (a[1] + b[1]) * .25];   /* the curve's midpoint */
  }
  /* the price tag hung on the string at (x, y): kraft card, a hole, one or two lines; flip scales x through 0 */
  function tagP(g, x, y, L, rot, flipK, a) {
    if (a != null && a <= 0) return;
    var w = 290, h = L.length > 1 ? 132 : 84;
    g.save(); g.translate(x, y); g.rotate(rot || 0); g.scale(Math.max(.02, Math.abs(flipK == null ? 1 : flipK)), 1);
    g.strokeStyle = '#cfc4b0'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 24); g.stroke();
    g.translate(0, 24 + h / 2);
    prop(g, 'price tag', -w / 2, -h / 2, w / 2, h / 2);
    g.fillStyle = 'rgba(0,0,0,.38)'; poly(g, [[-w / 2 + 6, -h / 2 + 40], [-w / 2 + 46, -h / 2 + 9], [w / 2 + 6, -h / 2 + 9], [w / 2 + 6, h / 2 + 9], [-w / 2 + 6, h / 2 + 9]]); g.fill();
    g.fillStyle = '#d8b47a'; poly(g, [[-w / 2, -h / 2 + 30], [-w / 2 + 40, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]); g.fill();
    g.fillStyle = '#1a1714'; el(g, -w / 2 + 30, -h / 2 + 30, 7, 7);
    if (L.length) onprop(function () { L.forEach(function (s, i) { txt(g, s, 14, (i - (L.length - 1) / 2) * 50 + 2, i ? 38 : 40, i ? '#4d3b22' : INK, 'center', 900, DISP, w - 36, a == null ? 1 : a, 36, 'condensed'); }); });
    g.restore();
  }
  /* the trash can: back (dark mouth) and front drawn apart, so whatever falls in sits between them */
  function canBack(g, x, y, w) { g.fillStyle = '#1b2027'; el(g, x, y, w / 2 - 8, 26); }
  function canFront(g, x, y, w, h) {
    var b = w * .8;
    g.fillStyle = 'rgba(0,0,0,.4)'; poly(g, [[x - w / 2 + 10, y + 14], [x + w / 2 + 10, y + 14], [x + b / 2 + 10, y + h + 12], [x - b / 2 + 10, y + h + 12]]); g.fill();
    piece(g, [[x - w / 2, y], [x + w / 2, y], [x + b / 2, y + h], [x - b / 2, y + h]], CAN, 7501, 2.5, 0);
    g.save(); poly(g, [[x - w / 2, y], [x + w / 2, y], [x + b / 2, y + h], [x - b / 2, y + h]]); g.clip(); grainIn(g, x - w / 2, y, w, h, 7502, .9);
    g.strokeStyle = CAN2; g.lineWidth = 10; g.lineCap = 'round';
    for (var i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(x + i * w * .17, y + 40); g.lineTo(x + i * b * .17, y + h - 30); g.stroke(); }
    g.restore();
    g.fillStyle = '#7d8c9c'; rr(g, x - w / 2 - 10, y - 14, w + 20, 30, 14); g.fill();
    prop(g, 'trash can', x - w / 2 - 10, y - 30, x + w / 2 + 10, y + h);
  }
  /* paper scissors, pivot at (x, y), pointing +x; op 0 closed .. 1 open */
  function scissorsP(g, x, y, s, op, rot) {
    g.save(); g.translate(x, y); g.rotate(rot || 0); g.scale(s, s);
    var a = .262 * clamp(op, 0, 1);   /* ±15°: 30° open */
    [-1, 1].forEach(function (sd) {
      g.save(); g.rotate(sd * a);
      g.fillStyle = 'rgba(0,0,0,.35)'; poly(g, [[6, 6 + sd * 4], [170, 8], [6, 8 + sd * 26]]); g.fill();
      g.fillStyle = BLADE; poly(g, [[0, sd * 2], [168, 0], [0, sd * 24]]); g.fill();
      g.strokeStyle = 'rgba(33,29,38,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, sd * 2); g.lineTo(168, 0); g.stroke();
      g.strokeStyle = OUTB; g.lineWidth = 14; g.beginPath(); g.moveTo(0, 0); g.lineTo(-60, sd * 34); g.stroke();
      g.beginPath(); g.ellipse(-92, sd * 46, 34, 24, sd * .5, 0, 6.283); g.stroke();
      g.restore();
    });
    g.fillStyle = INK; el(g, 0, 0, 9, 9);
    g.restore();
  }
  /* the calendar strip: one example month, the days still paid shade in */
  function calP(g, x, y, k, a) {
    if (a <= 0) return;
    var w = 360, h = 420, x0 = x - w / 2, y0 = y - h / 2;
    g.save(); g.globalAlpha *= a;
    sheet(g, x0, y0, x0 + w, y0 + h, 7601, PAPER, 'calendar');
    g.fillStyle = INK; g.fillRect(x0, y0, w, 74);
    onprop(function () { txt(g, OURS.paid[0], x, y0 + 38, 46, CREAM, 'center', 900, DISP, w - 40, 1, 36, 'condensed'); });
    var cw = (w - 40) / 7, ch = 50, today = 17;
    for (var d = 0; d < 30; d++) {
      var cx = x0 + 20 + (d % 7) * cw, cy = y0 + 92 + Math.floor(d / 7) * ch, paid = d >= today;
      var sh = paid ? clamp(k * 14 - (d - today), 0, 1) : 0;
      g.fillStyle = d < today ? 'rgba(33,29,38,.16)' : 'rgba(33,29,38,.08)'; rr(g, cx + 3, cy + 3, cw - 6, ch - 6, 6); g.fill();
      if (sh > 0) { g.fillStyle = 'rgba(169,214,207,' + sh + ')'; rr(g, cx + 3, cy + 3, cw - 6, ch - 6, 6); g.fill(); }
      if (d < today) { g.strokeStyle = 'rgba(33,29,38,.45)'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx + 12, cy + ch - 14); g.lineTo(cx + cw - 12, cy + 12); g.stroke(); }
    }
    onprop(function () { tag(g, OURS.paid[1], x, y0 + h - 34, 1, -.02, 240, INK, PAPER, 36); });
    g.restore();
  }

  /* ---------- the phones (generic: round punch-hole, no notch, no logo) ---------- */
  var PW = 400, PH = 720;
  function phoneG(g, P, o) {
    o = o || {};
    g.save(); g.translate(P.x, P.y); g.rotate(P.rot || 0); g.scale(P.s, P.s);
    g.fillStyle = '#3a414c'; rr(g, PW / 2 - 6, -200, 16, 90, 6); g.fill();
    g.fillStyle = 'rgba(0,0,0,.42)'; rr(g, -PW / 2 + 12, -PH / 2 + 16, PW, PH, 56); g.fill();
    g.fillStyle = '#2a2f38'; rr(g, -PW / 2, -PH / 2, PW, PH, 56); g.fill();
    rr(g, -PW / 2, -PH / 2, PW, PH, 56); grainIn(g, -PW / 2, -PH / 2, PW, PH, 9601 + (o.seed || 0), .8);
    g.strokeStyle = 'rgba(244,237,224,.35)'; g.lineWidth = 4; rr(g, -PW / 2, -PH / 2, PW, PH, 56); g.stroke();
    prop(g, o.name || 'phone', -PW / 2, -PH / 2, PW / 2 + 10, PH / 2);
    var sx0 = -PW / 2 + 16, sy0 = -PH / 2 + 16, sw0 = PW - 32, sh0 = PH - 32;
    g.fillStyle = PAPER; rr(g, sx0, sy0, sw0, sh0, 42); g.fill();
    g.save(); rr(g, sx0, sy0, sw0, sh0, 42); g.clip();
    if (o.screen) onprop(function () { o.screen(g, sx0, sy0, sw0, sh0); });
    if (o.dim > 0) { g.fillStyle = 'rgba(14,18,24,' + (.55 * o.dim) + ')'; g.fillRect(sx0, sy0, sw0, sh0); }
    g.restore();
    g.fillStyle = '#050608'; el(g, 0, -PH / 2 + 40, 11, 11);
    g.restore();
  }
  function ppt(P, x, y) { var c = Math.cos(P.rot || 0), s = Math.sin(P.rot || 0); return [P.x + P.s * (x * c - y * s), P.y + P.s * (x * s + y * c)]; }
  /* a coral tap ring: grows and settles on t0, fades by t1 */
  function tapRing(g, x, y, t, t0, t1, r) {
    var k = seg(t, t0 - .04, t0 + .3); if (k <= 0) return; var a = 1 - seg(t, t1, t1 + .15); if (a <= 0) return;
    r = r || 34;
    g.save(); g.globalAlpha *= a;
    var e = eout(k); g.strokeStyle = HOT; g.lineWidth = 8; g.beginPath(); g.arc(x, y, r * lerp(.6, 1, e), 0, 6.283); g.stroke();
    g.globalAlpha *= 1 - k; g.lineWidth = 4; g.beginPath(); g.arc(x, y, r * lerp(1, 1.9, e), 0, 6.283); g.stroke();
    g.restore();
  }
  /* screen pages. Screen-local: (sx0, sy0) top left, sw × sh (368 × 688). Each page is a function (g, x0, y0, sw, sh, t). */
  var ROWH = 92;
  function chev(g, x, y) { g.strokeStyle = '#8f877b'; g.lineWidth = 6; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - 7, y - 13); g.lineTo(x + 7, y); g.lineTo(x - 7, y + 13); g.stroke(); }
  function back(g, x, y) { g.strokeStyle = INK; g.lineWidth = 6; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x + 8, y - 14); g.lineTo(x - 6, y); g.lineTo(x + 8, y + 14); g.stroke(); }
  function title(g, s, x0, y0, sw) { var nr0 = NOREC; if (s !== SRC.ios.subs) NOREC = true; txt(g, s, x0 + 26, y0 + 112, 52, INK, 'left', 900, DISP, sw - 52, 1, 36, 'condensed'); NOREC = nr0; }
  function row(g, s, x0, y, sw, hl, o) {
    o = o || {};
    if (hl > 0) { g.fillStyle = 'rgba(169,214,207,' + (.9 * hl) + ')'; rr(g, x0 + 10, y - ROWH / 2 + 6, sw - 20, ROWH - 12, 16); g.fill(); }
    g.fillStyle = 'rgba(33,29,38,.14)'; g.fillRect(x0 + 24, y + ROWH / 2 - 2, sw - 48, 3);
    var tx = x0 + 26;
    if (o.avatar) { g.fillStyle = '#b9c3cf'; el(g, x0 + 58, y, 30, 30); g.fillStyle = '#8796a8'; el(g, x0 + 58, y - 8, 11, 11); g.beginPath(); g.ellipse(x0 + 58, y + 18, 18, 11, 0, Math.PI, 0); g.fill(); tx = x0 + 102; }
    if (o.icon) { g.save(); g.translate(x0 + 52, y); iconP(g, 0, 0, 52, 0, { name: 'row icon' }); g.restore(); tx = x0 + 92; }
    var nr0 = NOREC; if (!o.sub) NOREC = true;
    txt(g, s, tx, y + (o.sub ? -14 : 2), o.px || 40, INK, 'left', 800, DISP, sw - (tx - x0) - 50, 1, 30, 'normal');
    if (o.sub) txt(g, o.sub, tx, y + 24, 32, '#5d564c', 'left', 800, MONO, sw - (tx - x0) - 50, 1, 30);
    NOREC = nr0;
    chev(g, x0 + sw - 32, y);
  }
  function homeP(label) {
    return function (g, x0, y0, sw, sh, t, ring) {
      g.fillStyle = '#26344a'; g.fillRect(x0, y0, sw, sh);
      g.fillStyle = '#2f4260'; poly(g, [[x0, y0 + 430], [x0 + 140, y0 + 380], [x0 + 260, y0 + 420], [x0 + sw, y0 + 370], [x0 + sw, y0 + sh], [x0, y0 + sh]]); g.fill();
      var cols = ['#c9a46a', '#8fb3d9', '#b9c3cf', '#d68f7a', '#a9d6cf', '#c5b6d8', '#e0c97a', '#9aa5b1', '#b5d39a'];
      for (var i = 0; i < 9; i++) {
        var cx = x0 + 70 + (i % 3) * 114, cy = y0 + 130 + Math.floor(i / 3) * 128, me = i === 4;
        g.fillStyle = 'rgba(0,0,0,.3)'; rr(g, cx - 38 + 3, cy - 38 + 5, 76, 76, 20); g.fill();
        g.fillStyle = me ? '#eef0f2' : cols[i]; rr(g, cx - 38, cy - 38, 76, 76, 20); g.fill();
        if (me && label === SRC.ios.settings) { g.strokeStyle = '#5b6470'; g.lineWidth = 7; g.beginPath(); g.arc(cx, cy, 20, 0, 6.283); g.stroke(); for (var k = 0; k < 8; k++) { var a = k * .785; g.beginPath(); g.moveTo(cx + Math.cos(a) * 22, cy + Math.sin(a) * 22); g.lineTo(cx + Math.cos(a) * 30, cy + Math.sin(a) * 30); g.stroke(); } }
        if (me && label !== SRC.ios.settings) { g.fillStyle = '#5b6470'; rr(g, cx - 22, cy - 12, 44, 36, 6); g.fill(); g.strokeStyle = '#5b6470'; g.lineWidth = 5; g.beginPath(); g.arc(cx, cy - 12, 12, Math.PI, 0); g.stroke(); }
      }
      var mx = x0 + 70 + 114, my = y0 + 130 + 128;
      var nr0 = NOREC; NOREC = true; txt(g, label, mx, my + 64, 34, CREAM, 'center', 800, DISP, 200, 1, 30, 'condensed'); NOREC = nr0;
      if (ring) ring(mx, my);
    };
  }
  /* the iPhone path (Apple 118428: Settings › your name › Subscriptions › the subscription › Cancel Subscription) */
  var IOSP = [
    homeP(SRC.ios.settings),
    function (g, x0, y0, sw, sh, t, ring, hl) { title(g, SRC.ios.settings, x0, y0, sw); row(g, SRC.ios.name, x0, y0 + 230, sw, hl, { avatar: 1, px: 42 }); row(g, SRC.ios.general, x0, y0 + 360, sw, 0); row(g, SRC.ios.battery, x0, y0 + 452, sw, 0); if (ring) ring(x0 + sw / 2, y0 + 230); },
    function (g, x0, y0, sw, sh, t, ring, hl) { back(g, x0 + 30, y0 + 52); title(g, SRC.ios.name, x0, y0, sw); row(g, SRC.ios.pay, x0, y0 + 230, sw, 0, { px: 30 }); row(g, SRC.ios.subs, x0, y0 + 322, sw, hl); if (ring) ring(x0 + sw / 2, y0 + 322); },
    function (g, x0, y0, sw, sh, t, ring, hl) { back(g, x0 + 30, y0 + 52); title(g, SRC.ios.subs, x0, y0, sw); row(g, OURS.app, x0, y0 + 236, sw, hl, { icon: 1, sub: OURS.price }); exInScreen(g, x0, y0, sw); if (ring) ring(x0 + sw / 2, y0 + 236); },
    function (g, x0, y0, sw, sh, t, ring, hl) { back(g, x0 + 30, y0 + 52); detail(g, x0, y0, sw, SRC.ios.cancel, hl); if (ring) ring(x0 + sw / 2, y0 + 470); }
  ];
  /* the Android path (Google 7018481: subscriptions in Google Play › the subscription › Cancel subscription) */
  var ANDP = [
    homeP(SRC.and.play),
    function (g, x0, y0, sw, sh, t, ring, hl) { title(g, SRC.and.play, x0, y0, sw); g.fillStyle = 'rgba(33,29,38,.1)'; rr(g, x0 + 24, y0 + 160, sw - 48, 60, 30); g.fill(); row(g, SRC.and.subs, x0, y0 + 300, sw, hl); if (ring) ring(x0 + sw / 2, y0 + 300); },
    function (g, x0, y0, sw, sh, t, ring, hl) { back(g, x0 + 30, y0 + 52); title(g, SRC.and.subs, x0, y0, sw); row(g, OURS.app, x0, y0 + 236, sw, hl, { icon: 1, sub: OURS.price }); exInScreen(g, x0, y0, sw); if (ring) ring(x0 + sw / 2, y0 + 236); },
    function (g, x0, y0, sw, sh, t, ring, hl) { back(g, x0 + 30, y0 + 52); detail(g, x0, y0, sw, SRC.and.cancel, hl); if (ring) ring(x0 + sw / 2, y0 + 470); }
  ];
  function exInScreen(g, x0, y0, sw) { tag(g, OURS.example, x0 + sw / 2, y0 + 340, 1, -.02, 240, INK, PAPER, 36); }
  function detail(g, x0, y0, sw, label, hl) {
    iconP(g, x0 + sw / 2, y0 + 170, 120, 0, { name: 'row icon' });
    txt(g, OURS.app, x0 + sw / 2, y0 + 270, 44, INK, 'center', 900, DISP, sw - 40, 1, 36, 'condensed');
    txt(g, OURS.price, x0 + sw / 2, y0 + 318, 34, '#5d564c', 'center', 800, MONO, sw - 40, 1, 30);
    tag(g, OURS.example, x0 + sw / 2, y0 + 376, 1, -.02, 240, INK, PAPER, 36);
    var bw = sw - 44, bh = 84, bx = x0 + 22, by = y0 + 470 - bh / 2, pr = clamp(hl, 0, 1);
    g.fillStyle = 'rgba(0,0,0,.2)'; rr(g, bx + 3, by + 5, bw, bh, 22); g.fill();
    g.fillStyle = mixc(hex('#e4dccd'), hex('#211d26'), pr); rr(g, bx, by, bw, bh, 22); g.fill();
    txt(g, label, x0 + sw / 2, y0 + 472, 40, pr > .5 ? CREAM : INK, 'center', 900, DISP, bw - 30, 1, 32, 'condensed');
  }
  /* draws page p (a float: 1.4 is 40 % of the slide from page 1 to page 2) */
  function pages(PG, p, ringAt, hlAt, t) {
    return function (g, x0, y0, sw, sh) {
      var i = Math.floor(p), f = p - i, e = eio(f);
      [[i, -sw * e], [i + 1, sw * (1 - e)]].forEach(function (Q) {
        if (Q[0] >= PG.length || (Q[0] === i + 1 && f <= 0)) return;
        g.save(); g.translate(Q[1], 0); var ex = EXITING; if (f > 0) EXITING = true;
        g.fillStyle = PAPER; g.fillRect(x0, y0, sw, sh);
        PG[Q[0]](g, x0, y0, sw, sh, t, f > 0 ? null : function (x, y) { ringAt(Q[0], x, y); }, f > 0 ? (Q[0] === i ? hlAt(i) : 0) : hlAt(Q[0]));
        EXITING = ex; g.restore();
      });
      g.fillStyle = 'rgba(0,0,0,.25)'; rr(g, x0 + sw / 2 - 60, y0 + sh - 22, 120, 7, 4); g.fill();
      tag(g, OURS.recreated, x0 + sw / 2, y0 + sh - 64, 1, .02, 260, CREAM, 'rgba(16,22,28,.92)', 36);
    };
  }

  /* ---------- the grounds ---------- */
  var TS = [hex('#1f2a3a'), hex('#2b384b'), hex('#141b26')], TB = [hex('#2e2a3d'), hex('#403a55'), hex('#1b1826')],
      TC = [hex('#1f3b31'), hex('#2a4d40'), hex('#142720')];
  var PAL = { test: TS, trash: TB, store: TC, endc: TS };
  function palAt(id, t) { if (id === 'trash') return mixT(TB, [hex('#3a2630'), hex('#563643'), hex('#22161c')], eio(seg(t, K.monthW - .2, K.AN))); return PAL[id]; }
  var STG = TS[2];

  /* the headline banner: STILL PAYING FOR IT? on one line (frame 0's only words) */
  var BY = 530;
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
  function searchCard(g, x, y, t, t0, out) {
    var a = seg(t, t0 - .1, t0); if (a <= 0 || out >= 1) return;
    var w = 820, h = 150, eo = eio(out), drop = 1.6 * (1 - eout(seg(t, t0 - .1, t0 + .04)));
    g.save(); var ex = EXITING; if (a < 1 || eo > 0 || drop > .15) EXITING = true;
    g.translate(x, y - 50 * drop); if (eo > 0) { g.translate(0, -70 * eo); g.globalAlpha *= 1 - eo; }
    var press = bump(t, t0, .2); g.scale(1 - .02 * press, 1 - .04 * press);
    g.globalAlpha *= a;
    g.fillStyle = 'rgba(0,0,0,.38)'; rr(g, -w / 2 + 8, -h / 2 + 11, w, h, 40); g.fill();
    g.fillStyle = PAPER; rr(g, -w / 2, -h / 2, w, h, 40); g.fill();
    rr(g, -w / 2, -h / 2, w, h, 40); grainIn(g, -w / 2, -h / 2, w, h, 9150, .7);
    prop(g, 'search bar', -w / 2, -h / 2, w / 2, h / 2);
    g.strokeStyle = INK; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.arc(-w / 2 + 46, -32, 15, 0, 6.283); g.stroke(); g.beginPath(); g.moveTo(-w / 2 + 56, -22); g.lineTo(-w / 2 + 68, -10); g.stroke();
    onprop(function () { tag(g, OURS.recreated, w / 2 - 136, h / 2 + 14, 1, .02, 240, INK, PAPER, 36); });
    var L = OURS.query;
    onprop(function () {
      txt(g, L[0], -w / 2 + 88, -32, 56, INK, 'left', 900, DISP, w - 120, 1, 46, 'condensed');
      txt(g, L[1], -w / 2 + 88, 28, 56, INK, 'left', 900, DISP, w - 130, 1, 44, 'condensed');
    });
    if (Math.floor(t * 3) % 2) { font(g, 56, 900, DISP, 'condensed'); var cw = Math.min(g.measureText(L[1]).width, w - 130); g.fillStyle = INK; g.fillRect(-w / 2 + 94 + cw, 2, 5, 56); }
    EXITING = ex; g.restore();
  }
  /* the scope chip: BILLED BY APPLE OR GOOGLE PLAY (≥ 44 px from 0.8 s) */
  function scopeChip(g, x, y, a, sc, out) {
    if (a <= 0 || out >= 1) return;
    var ex = EXITING; if (a < 1 || out > 0) EXITING = true;
    g.save(); if (out > 0) peelT(g, x - 150, y + 80, eio(out));
    onprop(function () { chip2(g, OURS.scope, x, y, { px: 46, w: 400, bg: CREAM, line: INK, a: a, s: sc, rot: .02 }); });
    g.restore(); EXITING = ex;
  }

  /* =====================================================================================================
     ACT A: THE TEST (hook → story). Frame 0: STILL PAYING FOR IT?, the card, its tape (feeding two rows from rest: the
     ≥ 300 px glide), the icon lower left on its string; the price tag's word lands at 0.3 s; the scope chip at 0.8 s.
     The search bar lands in the hook's gap; Apple's A1 on "Apple", Google's G2 on "Google"; both peel on "So"; ? on the
     knot. `story`: DAY 1 · EXAMPLE, PHOTO APP · EXAMPLE under the icon, the tag flips to $9.99/MO · EXAMPLE, row 1 prints.
     ===================================================================================================== */
  var CA = { x: 530, y: 860, s: 1, rot: -.03 }, IA = { x: 228, y: 1176, sz: 230 }, TAGA = [461, 1112];
  function f0k(t) { return eio(seg(t, 0, 1.15)); }   /* starts from rest, so the loop seam (which arrives at rest) has no jump */
  function cardA(t) { var e = f0k(t); return { x: CA.x + 18 * (1 - e), y: CA.y - 10 * (1 - e), s: CA.s * (.93 + .07 * e), rot: CA.rot + .03 * (1 - e) }; }
  /* the card, its tape, the string, the icon and the tag in layout A at time t (tagL = the tag's lines) */
  function rigA(g, t, C, F, o) {
    o = o || {};
    var sl = cpt(C, SLOTX, CH_ / 2 - 14);
    tapeP(g, sl[0], sl[1], 1450, 220, F, { hot: rowHot(t) });
    cardP(g, C, {});
    var eye = cpt(C, EYE[0], EYE[1]), ic = [IA.x + (o.ix || 0), IA.y + (o.iy || 0)], sw = o.sway || 0;
    var m = stringP(g, [ic[0] + 70, ic[1] - 90], eye, 60 + 8 * sw, o.glow || 0);
    iconP(g, ic[0], ic[1], IA.sz, .03 * sw + (o.irot || 0), {});
    tagP(g, TAGA[0] + 8 * sw, TAGA[1], o.tagL || [], .05 * sw - .03, o.flip, o.tagA);
    return m;
  }
  function testScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t, TS); return; }
    var C = cardA(t), bob = seg(t, .5, 1.3) * (1 - .55 * seg(t, 3.2, 4.2)), F = feedAt(t), fl = seg(t, K.nine - .12, K.nine + .16), flip = Math.cos(Math.PI * fl);
    var tagL = fl < .5 ? [OURS.sub] : [OURS.price, OURS.example];
    var sway = (.6 + .9 * (1 - seg(t, 2.6, 3.4))) * lp(t, 3, .1) * seg(t, .2, 1.4) + bump(t, K.C2 - .02, .5) * 1.2 + bump(t, K.C1 - .02, .4) * .9;
    var glow = seg(t, K.ask, K.stopA) * (1 - seg(t, K.story - .1, K.story + .2));
    C = { x: C.x + 9 * bob * Math.sin(t * 5.1), y: C.y + 12 * bob * Math.sin(t * 7.3), s: C.s, rot: C.rot + .022 * bob * Math.sin(t * 6.2 + .7) };
    var pA = 1 + .035 * sio(seg(t, K.going - .3, K.story + .3)) * (1 - sio(seg(t, K.story + .3, K.del)));
    g.save(); g.translate(560, 1300); g.scale(pA, pA); g.translate(-560, -1300);
    quiet(function () { rigA(g, t, C, F, { tagL: tagL, flip: flip, tagA: 1, sway: sway, glow: glow }); }, t < 1.2);
    g.restore();
    /* PHOTO APP · EXAMPLE under the icon from "photo" */
    var la = seg(tq(t), K.photo - .08, K.photo);
    if (la > 0) quiet(function () { onprop(function () { chip2(g, [OURS.app], IA.x + 12, 1364, { px: 44, w: 250, sub: [OURS.example], subpx: 36, bg: CREAM, line: INK, a: la, s: lerp(1.2, 1, eout(seg(t, K.photo - .08, K.photo + .12))), rot: -.02 }); }); }, la < 1);
    /* the scope chip from 0.8 s, bottom left; it peels before the example */
    quiet(function () { scopeChip(g, 306 - 200 * Math.pow(1 - eout(seg(t, .5, .8)), 2), 1364, seg(tq(t), .5, .58), lerp(1.12, 1, eout(seg(t, .5, .68))) * (1 + .02 * Math.sin(t * 1.7)), seg(t, K.story - .3, K.story - .1)); }, t < .82 || t > K.story - .3);
    /* frame 0's headline; the search bar lands with the click after the hook; it lifts before the example */
    g.save(); g.translate(0, 7 * bob * Math.sin(t * 4.4)); banner(g, 1, seg(t, K.C1 - .01, K.C1 + .07), 0); g.restore();
    searchCard(g, 510, 530, t, K.C1, seg(t, wend('both', 'say') + .12, wend('both', 'say') + .26));
    /* Apple's A1 on "Apple", Google's G2 on "Google"; both peel on "So" (before the question turns to where to stop it) */
    var ain = seg(t, K.appleB - .08, K.appleB + .2), gin = seg(t, K.googleB - .06, K.googleB + .2), pout = seg(t, K.askEnd - .12, K.askEnd + .06);
    /* the clippings float a little while they are read (no frozen stretch in 3.5–6.5 s) */
    var fl1 = 7 * Math.sin((t - K.appleB) * 2.6) * seg(t, K.appleB + .2, K.appleB + .6), fl2 = 7 * Math.sin((t - K.googleB) * 2.3 + 1.2) * seg(t, K.googleB + .2, K.googleB + .6);
    g.save(); g.translate(0, fl1); g.rotate(.004 * fl1 / 7); quiet(function () { plate(g, 100, 636, 400, SRC.a1h, 36, SRC.a1by, 9851, ain, pout); }, ain < 1 || pout > 0); g.restore();
    g.save(); g.translate(0, fl2); g.rotate(-.004 * fl2 / 7); quiet(function () { plate(g, 520, 636, 400, SRC.g2h, 36, SRC.g2by, 9852, gin, pout); }, gin < 1 || pout > 0); g.restore();
    /* the ? on the string's knot (above the tag) */
    var qa = seg(t, K.C2 - .06, K.C2 + .06) * (1 - seg(t, K.story - .1, K.story + .1));
    if (qa > 0) qmark(g, TAGA[0] + 6, 990, 140, CREAM, qa, .1 + .04 * Math.sin(t * 3), lerp(1.6, 1, eout(seg(t, K.C2 - .06, K.C2 + .14))));
    /* DAY 1 · EXAMPLE where the search bar was */
    var da = seg(tq(t), K.story - .04, K.story + .04);
    if (da > 0) quiet(function () { var k = eout(seg(t, K.story - .04, K.story + .2)); g.save(); g.translate(0, -40 * (1 - k)); note(g, OURS.day1, 300, 540, 1, .04, 300); g.restore(); }, da < 1);
  }

  /* =====================================================================================================
     ACT B: THE TRASH (delete → low). The card smaller, top right, its tape down the right side; a paper trash can rises
     in the lower left; the icon (still on its string) drops in on "delete"; the string runs out of the can to the card.
     1 MONTH LATER · EXAMPLE: row 2 prints on "charge". 2 MONTHS LATER · EXAMPLE: row 3 on "month". In the pause the
     hero stamp DELETED ≠ CANCELED thumps, with A1 and G2 above it: the screenshot frame (slow push).
     ===================================================================================================== */
  var CBp = { x: 630, y: 660, s: .72, rot: .03 }, CANP = { x: 292, y: 1090, w: 320, h: 300 }, TAGB = [470, 930];
  /* the hero frame (jury r2 fix 3): both clippings side by side in y 446–764, the card small top right with three $9.99 rows
     under it, the can lower left, the stamp across the can and the tape's margin. The card glides there during "that." */
  var HC = { x: 748, y: 880, s: .46, rot: .03 }, HS = [418, 1160], HPX = 124, HO = [112, 1160];   /* HO: the push grows from the stamp's left edge, so it never covers the $9.99 rows */
  function heroK(t) { return eio(seg(t, K.monthW + .35, K.lowEnd - .1)); }
  function trashCard(t) { var k = heroK(t); return { x: lerp(CBp.x, HC.x, k), y: lerp(CBp.y, HC.y, k) + 4 * Math.sin(t * 1.1) * (1 - k), s: lerp(CBp.s, HC.s, k), rot: CBp.rot }; }
  function trashTape(t) { var C = trashCard(t), sl = cpt(C, SLOTX, CH_ / 2 - 14); return { x: sl[0], y: sl[1], w: lerp(210, 176, heroK(t)) }; }
  /* the stamp's push: 1.0 → 1.10 over the hold, visible (jury r2 fix 2) */
  function heroPush(t) { return 1 + .1 * sio(seg(t, K.AN + .08, K.AN + 1.1)); }
  function trashScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t, palAt('trash', t)); return; }
    var E0 = S('trash').t0, ex = EXITING; if (t < E0 + .05) EXITING = true;
    var hk = heroK(t), push = 1 + .01 * sio(seg(t, E0, K.later)) * (1 - hk) + .012 * sio(seg(t, K.AN, K.AN + 1.1));
    g.save(); g.translate(520, 1000); g.scale(push, push); g.translate(-520, -1000);
    var rise = eout(seg(t, E0 - .1, E0 + .55)), cy = CANP.y + 360 * (1 - rise) + 28 * hk, F = feedAt(t);
    /* the icon: hovers over the can, lifts on "stop", hops on "delete", then falls in and lands on the thud (K.TH) */
    var lift = eio(seg(t, K.stopD - .1, K.stopD + .3)) + .6 * bump(t, K.delW - .04, .3), drop = seg(t, K.TH - .34, K.TH), dk = drop * drop;
    var ix = lerp(300, CANP.x, eio(drop)), iy = lerp(930 - 40 * lift + 6 * Math.sin(t * 2.1), CANP.y + 70, dk), irot = lerp(-.05, .12, dk) + .02 * Math.sin(t * 1.7) * (1 - drop);
    var land = bump(t, K.TH, .25);
    quiet(function () {
      var C = trashCard(t), tp = trashTape(t);
      tapeP(g, tp.x, tp.y, 1450, tp.w, F, { hot: rowHot(t), tx: 8 * hk });
      cardP(g, C, { slotW: 300 });
      canBack(g, CANP.x, cy, CANP.w);
      var eye = cpt(C, EYE[0], EYE[1]);
      stringP(g, [ix + 50, iy - 80], eye, 40, 0);
      iconP(g, ix, iy, 210, irot, {});
      g.save(); g.translate(CANP.x, cy + CANP.h); g.scale(1 + .04 * land, 1 - .05 * land); g.translate(-CANP.x, -(cy + CANP.h)); canFront(g, CANP.x, cy, CANP.w, CANP.h);
      /* DELETED, stamped in ink on a paper label on the can as the icon lands (our label for the action; the hero stamp completes it) */
      if (t >= K.TH) stamp(g, 'DELETED', CANP.x, cy + 150, t, K.TH, 62, INK, -.04, .5, PAPER);
      g.restore();
      /* the tag swings on "charge"; it tucks away as the card glides to the hero place */
      var ta = 1 - seg(t, K.monthW + .3, K.monthW + .5);
      if (ta > 0) { g.save(); g.translate(0, -60 * (1 - ta)); tagP(g, TAGB[0] + 6 * lp(t, 4, .2), TAGB[1], [OURS.price, OURS.example], -.04 + .03 * lp(t, 5, .5) + .22 * bump(t, K.charge - .02, .45), 1, ta); g.restore(); }
    }, t < E0 + .05 || (hk > 0 && hk < 1));
    g.restore();
    EXITING = ex;
    /* the month card: EVERY MONTH · EXAMPLE on "month"; it peels before the clippings come in */
    var c1 = seg(tq(t), K.monthL - .1, K.monthL - .02), c1o = seg(t, K.monthW + .3, K.monthW + .46);
    if (c1 > 0 && c1o < 1) quiet(function () { var k = eout(seg(t, K.monthL - .1, K.monthL + .1)), pu = 1 + .12 * bump(t, K.monthW - .04, .3); g.save(); peelT(g, 140, 680, eio(c1o)); g.translate(0, -40 * (1 - k)); g.translate(252, 600); g.scale(pu, pu); g.translate(-252, -600); note(g, OURS.m1, 252, 600, 1, .04 * (1 + .3 * bump(t, K.P2 - .02, .3)) - .07 * bump(t, K.monthW - .04, .3), 300); g.restore(); }, c1 < 1 || c1o > 0);
    /* A1 and G2 come back during "that.", side by side, 400 px wide each in y 446–764 (jury r2 fix 3); they float a little */
    var pa = seg(t, K.lowEnd - .48, K.lowEnd - .26), pg = seg(t, K.lowEnd - .36, K.lowEnd - .14);
    var f1 = 5 * Math.sin((t - K.AN) * 2.4) * seg(t, K.AN, K.AN + .4), f2 = 5 * Math.sin((t - K.AN) * 2.1 + 1.3) * seg(t, K.AN, K.AN + .4);
    g.save(); g.translate(0, f1); quiet(function () { plate(g, 100, 446, 400, SRC.a1h, 36, SRC.a1by, 9853, pa, 0); }, pa < 1); g.restore();
    g.save(); g.translate(0, f2); quiet(function () { plate(g, 520, 446, 400, SRC.g2h, 36, SRC.g2by, 9854, pg, 0); }, pg < 1); g.restore();
  }
  /* the hero stamp: a sticker over the can and the tape's margin, ≈ 620 px wide, 6° tilt; it inks right after "that.",
     pushes 1.0 → 1.10 and is torn off by the store wipe (it rides in the outgoing act's part of the frame) */
  function heroStamp(g, t) {
    if (t < K.AN || t >= S('store').t0) return;
    var wiping = WIPE && WIPE.id === 'store';
    quiet(function () {
      var sp = heroPush(t);
      g.save(); if (wiping) { g.beginPath(); g.rect(-10, WIPE.wy, W + 20, H); g.clip(); }
      g.translate(HO[0], HO[1]); g.scale(sp, sp); g.translate(-HO[0], -HO[1]);
      stamp(g, OURS.hero, HS[0], HS[1], t, K.AN, HPX, HOT, -.105, .7, '#f6efe2'); g.restore();
    }, t < K.AN + .1 || wiping);
  }

  /* =====================================================================================================
     ACT C: THE STORE (ios → keep). Two generic phones, 380 px wide, in the lower stage; the tape still feeds down the gap
     between them. Each screen steps one page per word, with a coral tap ring. `tap`: the PHOTO APP rows, then the two
     cancel buttons; scissors cut the tape in the pause and it stops. `keep`: the iPhone slides out, Google's G5 above,
     a paper calendar PAID TIME · EXAMPLE shades the days still paid.
     ===================================================================================================== */
  var PL = { x: 296, y: 1062, s: .95 }, PR = { x: 714, y: 1062, s: .95 }, GAPX = 510, CUTY = 600, TAPEW = 64;
  function iosPage(t) { return seg(t, K.settings + .1, K.settings + .42) + seg(t, K.namee + .02, K.namee + .34) + seg(t, K.subsIe + .02, K.subsIe + .34) + seg(t, K.tap - .02, K.tap + .16); }
  function andPage(t) { return seg(t, K.play + .1, K.play + .42) + seg(t, K.subsAe + .02, K.subsAe + .34) + seg(t, K.itW + .02, K.itW + .3); }
  /* the snip beat: a 1.1 push onto the cut, from the end of "Subscription." to just after the cut, eased back before "Google" */
  function snipPush(t) { return 1 + .1 * sio(seg(t, K.tapEnd - .35, K.SN)) * (1 - sio(seg(t, K.SN + .2, K.googleK + .1))); }
  /* the iPhone leaves left right after the cut and is off the stage before "Google" (jury r1 fix 1) */
  function iosOut(t) { return eio(seg(t, K.googleK + .02, K.googleK + .18)); }
  function storeScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t, TC); return; }
    var E0 = S('store').t0, ex = EXITING; if (t < E0 + .05) EXITING = true;
    var pk = 1 + .035 * sio(seg(t, K.keep - .2, K.end + .6)), sp = snipPush(t);
    g.save(); g.translate(520, 1390); g.scale(pk, pk); g.translate(-520, -1390);
    g.save(); g.translate(GAPX, CUTY); g.scale(sp, sp); g.translate(-GAPX, -CUTY);
    /* the tape in the gap: it creeps until the scissors close, then the cut piece drops 300 px with a 12° tilt */
    var cr = Math.min(t, K.SN) - E0, Fg = 60 * cr, fall = eio(seg(t, K.SN, K.SN + .45));
    quiet(function () {
      g.save(); g.beginPath(); g.rect(GAPX - TAPEW / 2 - 12, 462, TAPEW + 24, 1300); g.clip();
      tapeP(g, GAPX, 470, CUTY, TAPEW, Fg, { plain: true, name: 'gap tape' });
      g.save(); g.translate(GAPX, CUTY); g.rotate(.21 * fall); g.translate(-GAPX, -CUTY); g.translate(0, 300 * fall);
      tapeP(g, GAPX, CUTY + 6, 1450, TAPEW, Fg - (CUTY + 6 - 470), { plain: true, name: 'gap tape' }); g.restore();
      g.restore();
      g.fillStyle = 'rgba(0,0,0,.35)'; rr(g, GAPX - 56 + 4, 456 + 6, 112, 22, 11); g.fill(); g.fillStyle = CARD2; rr(g, GAPX - 56, 456, 112, 22, 11); g.fill(); g.fillStyle = '#1a1714'; rr(g, GAPX - 36, 466, 72, 6, 3); g.fill();
    }, t < E0 + .05 || fall > 0);
    /* the phones */
    var out = iosOut(t), act = seg(t, K.android - .1, K.android + .1) * (1 - seg(t, K.tap - .4, K.tap - .18));
    var hlI = function (i) { return i === 1 ? seg(t, K.yourN - .05, K.yourN + .1) : i === 2 ? seg(t, K.subsI - .05, K.subsI + .1) : i === 3 ? seg(t, K.tap - .16, K.tap - .04) : i === 4 ? seg(t, K.cancelT - .03, K.cancelT + .12) : 0; };
    var hlA = function (i) { return i === 1 ? seg(t, K.subsA - .05, K.subsA + .1) : i === 2 ? seg(t, K.itW - .05, K.itW + .1) : i === 3 ? seg(t, K.cancelT - .03, K.cancelT + .12) : 0; };
    var ringsI = [K.settings, K.yourN, K.subsI, K.tap - .14, K.cancelT], ringsA = [K.play - .05, K.subsA, K.itW, K.cancelT];
    var pI = iosPage(t), pA = andPage(t);
    if (out < 1) quiet(function () {
      var P = { x: PL.x - 620 * out, y: PL.y + 3 * Math.sin(t * 1.3), s: PL.s, rot: -.012 - .1 * out };
      phoneG(g, P, { name: 'iphone', seed: 1, dim: act, screen: pages(IOSP, pI, function (i, x, y) { tapRing(g, x, y, t, ringsI[i], ringsI[i] + .5, 46); }, hlI, t) });
    }, out > 0 || t < E0 + .05);
    quiet(function () {
      var P = { x: PR.x, y: PR.y + 3 * Math.sin(t * 1.3 + 1), s: PR.s, rot: .012 };
      phoneG(g, P, { name: 'android', seed: 2, dim: (1 - seg(t, K.android - .1, K.android + .1)) * .8, screen: pages(ANDP, pA, function (i, x, y) { tapRing(g, x, y, t, ringsA[i], ringsA[i] + .5, 46); }, hlA, t) });
    }, t < E0 + .05);
    EXITING = ex;
    /* the platform chips: iPHONE · APPLE on "iPhone", ANDROID · GOOGLE PLAY on "Android"; both peel as "Subscription." ends,
       before the scissors come in (the iPhone chip leaves before its phone does) */
    var ia = seg(tq(t), K.iphone - .08, K.iphone), aa = seg(tq(t), K.androidW - .08, K.androidW), up = eio(seg(t, K.tapEnd - .4, K.tapEnd - .14));
    var cyy = lerp(640, 492, up), csc = lerp(1, .85, up), ox = -620 * out;
    /* iPHONE · APPLE rides out with its phone; ANDROID · GOOGLE PLAY stays on through "keep" (jury r2 fix 5). They lift to the
       top of the stage as the scissors come in, so the CANCELED tag has room on the tape */
    if (ia > 0 && out < 1) quiet(function () { g.save(); g.translate(ox, 0); onprop(function () { chip2(g, [SRC.iphone], PL.x, cyy, { px: 48, w: 300, sub: [SRC.apple], subpx: 38, subst: 'condensed', bg: CREAM, line: INK, a: ia, s: csc * lerp(1.2, 1, eout(seg(t, K.iphone - .08, K.iphone + .12))), rot: -.02 }); }); prop(g, 'iphone chip', PL.x - 150 * csc, cyy - 65 * csc, PL.x + 150 * csc, cyy + 65 * csc); g.restore(); }, ia < 1 || out > 0 || (up > 0 && up < 1));
    if (aa > 0) quiet(function () { var ax = lerp(PR.x, 740, up); onprop(function () { chip2(g, [SRC.android], ax, cyy, { px: 48, w: 300, sub: [SRC.gplay], subpx: 38, subst: 'condensed', bg: CREAM, line: INK, a: aa, s: csc * lerp(1.2, 1, eout(seg(t, K.androidW - .08, K.androidW + .12))), rot: .02 }); }); prop(g, 'android chip', ax - 150 * csc, cyy - 65 * csc, ax + 150 * csc, cyy + 65 * csc); }, aa < 1 || (up > 0 && up < 1));
    /* the scissors (≥ 220 px): in from the left, open 30°, the blades close on the tape over 4 frames ending on the snip, then back out left */
    var sin_ = eout(seg(t, K.tapEnd - .32, K.SN - .16)), sout = eio(seg(t, K.SN + .1, K.SN + .42)), cls = seg(t, K.SN - 4 / 30, K.SN);
    if (sin_ > 0 && sout < 1) quiet(function () { scissorsP(g, lerp(-260, GAPX - 150, sin_) - 560 * sout, CUTY + 6 * Math.sin(t * 9) * (1 - cls) - 30 * sout, 1.3, 1 - cls, -.02 - .15 * sout); }, true);
    /* CANCELED · EXAMPLE, cream, on the stopped tape (our example), from the snip */
    var ck = seg(t, K.SN + .04, K.SN + .1);
    if (ck > 0) quiet(function () {
      var k = eout(seg(t, K.SN + .04, K.SN + .2)), tx = 680, ty = CUTY + 42;
      g.save(); g.strokeStyle = '#cfc4b0'; g.lineWidth = 5; g.lineCap = 'round'; g.globalAlpha *= ck; g.beginPath(); g.moveTo(GAPX + 6, CUTY - 24); g.quadraticCurveTo(GAPX + 40, CUTY + 10, tx - 140, ty); g.stroke(); g.restore();
      onprop(function () { chip2(g, [OURS.canceled], tx, ty, { px: 50, w: 290, sub: [OURS.example], subpx: 36, bg: CREAM, line: INK, a: ck, s: lerp(1.25, 1, k), rot: .03 + .015 * Math.sin(t * 2.3) }); });
      prop(g, 'canceled tag', tx - 145, ty - 66, tx + 145, ty + 66);
    }, ck < 1);
    g.restore();
    /* keep: G5 lands on "Google" over the empty left of the stage; the calendar comes in under it */
    var gin = seg(t, K.googleK + .19, K.googleK + .27);   /* on "Google", after the iPhone is off the stage */
    /* it slides in from the left (from the side the iPhone left by), so no entrance frame touches the Android phone or the tag */
    if (gin > 0) { g.save(); g.translate(-220 * (1 - eout(gin)), 0); quiet(function () { plate(g, 106, 432, 400, SRC.g5, 42, SRC.g2by, 9855, gin, 0); }, gin < 1); g.restore(); }
    var ca = seg(t, K.keepW - .45, K.keepW - .15);
    if (ca > 0) quiet(function () { g.save(); g.translate(-300 * (1 - eout(ca)), 8 * Math.sin(t * 1.6)); calP(g, 292, 1150, seg(t, K.paid - .6, K.C4 + .05), ca); g.restore(); }, ca < 1);
    g.restore();
  }

  /* =====================================================================================================
     ACT D: THE END CARD (end). Frame 0's layout: the card, the tape at rest (no example rows), the icon on its string,
     the empty tag, the scope chip; the end question is the big caption. The last 0.4 s bring the banner back.
     ===================================================================================================== */
  function endScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t - TEND, TS); return; }
    var E0 = S('endc').t0, ex = EXITING; if (t < E0 + .05) EXITING = true;
    var rise = eout(seg(t, E0 - .1, E0 + .45)), sw = 1.4 * (1 - rise) * Math.cos(9 * (t - E0)) * (1 - seg(t, E0 + .3, TEND - .6));
    var C = cardA(0);
    quiet(function () {
      g.save(); g.translate(0, 90 * (1 - rise));
      rigA(g, 0, { x: C.x, y: C.y, s: C.s, rot: C.rot }, 0, { tagL: [OURS.sub], flip: 1, sway: sw, tagA: 1 });   /* SUBSCRIPTION stays on the tag, as on frame 0 (jury r1 fix 9) */
      g.restore();
    }, t < E0 + .5);
    EXITING = ex;
    /* frame 0's layout only: no scope chip, no stamp (the question stays a question, jury r2 fix 1); the last frame swaps the
       end headline for frame 0's banner in one frame */
    if (t >= K.SWAP) banner(g, 1, 0, 0);
  }

  /* ---------- captions ---------- */
  var CAPGROUPS = { hook: [[3, 3]], both: [[2, 2], [3, 3]], ask: [[4, 3]], story: [[4, 4]], delete: [[4, 4]], later: [[4, 4]], low: [[3, 2]], ios: [[2, 2], [3, 2]], android: [[2], [3, 2]], tap: [[2], [2, 2]], keep: [[2, 2], [3, 2]], end: [[3, 4]] };
  var CAPS = [];
  VO.lines.forEach(function (l) {
    var G = CAPGROUPS[l.id]; if (!G) return; var i = 0;
    G.forEach(function (card0) { var n = card0.reduce(function (a, b) { return a + b; }, 0), ws = l.words.slice(i, i + n); i += n; CAPS.push({ id: l.id, t0: ws[0].t0, t1: ws[ws.length - 1].t1, words: ws, split: card0 }); });
    if (i !== l.words.length) throw new Error('caption groups for ' + l.id + ' cover ' + i + ' of ' + l.words.length + ' words');
  });
  var STRESS = [['hook', 'cancel'], ['both', 'going.'], ['ask', 'stop'], ['story', '$9.99'], ['delete', 'delete'], ['later', 'anyway.'], ['low', 'after'], ['ios', 'Subscriptions.'], ['android', 'Subscriptions.'], ['tap', 'Cancel'], ['keep', 'keep'], ['end', 'deleted?']]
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
    var o1 = !nx ? K.SWAP + .001 : (keep || card0.id === 'low') ? ns - (nx.id === 'end' ? .2 : .04) : Math.min(card0.t1 + .5, ns - (nx.id === 'end' ? .2 : .04)), o0 = o1 - .1;
    SC.forEach(function (Sc) { var tr = Sc.t0 - (Sc.tw || 0); if (tr > s + .3 && tr < ns && tr + .06 < o1) { o1 = tr + .06; o0 = o1 - .1; } });
    if (!nx) o0 = o1 - .001;   /* the end card cuts, it never ghosts into the banner */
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
  /* ---------- the desk, drawn over the wipes (so no wipe band is left on it), and its job: the receipt tape piles up there
     (jury r2 fix 6). The tape runs past the stage's foot and folds onto the desk, one fold per month, and the cut end
     lands on the pile after the snip. No words on the desk (TikTok's caption sits there). ---------- */
  var PILEX = 690, PILEB = 1652, FOLDH = 30, FOLDW = 186;
  function foldK(t) { return [K.P2 + .05, K.P3 + .05, K.SN + .32].map(function (a) { return eout(seg(t, a, a + .24)); }); }
  function pileDraw(g, t, id) {
    if (id !== 'trash' && id !== 'store') return;
    var segx = null, segw = 0;
    if (id === 'trash') { var tp = trashTape(t); segx = tp.x; segw = tp.w; }
    else if (id === 'store' && t < K.SN) { segx = GAPX; segw = TAPEW; }
    var F = foldK(t), n = 0; F.forEach(function (k) { if (k > 0) n++; });
    var top = PILEB - FOLDH * F.reduce(function (a, k) { return a + (k > 0 ? 1 : 0); }, 0) - 6;
    /* the tape from the stage's foot down to the pile (a ribbon that bends onto the desk) */
    if (segx != null) {
      var y0 = 1420, ex2 = PILEX + (segx > PILEX ? 60 : -60), ey = top + 8;
      g.save(); g.lineCap = 'butt';
      g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = segw; g.beginPath(); g.moveTo(segx + 8, y0); g.quadraticCurveTo(segx + 8, ey + 20, ex2 + 8, ey + 14); g.stroke();
      g.strokeStyle = PAPER; g.lineWidth = segw; g.beginPath(); g.moveTo(segx, y0); g.quadraticCurveTo(segx, ey + 6, ex2, ey); g.stroke();
      g.strokeStyle = 'rgba(33,29,38,.25)'; g.lineWidth = 3; g.setLineDash([10, 9]); g.beginPath(); g.moveTo(segx - segw / 2 + 10, 1500); g.lineTo(segx + segw / 2 - 10, 1500); g.stroke(); g.setLineDash([]);
      g.restore();
    }
    /* the folds: alternating offsets, the fold's round end on the alternate side; each drops in as its row prints */
    var y = PILEB;
    F.forEach(function (k, i) {
      if (k <= 0) return;
      var off = (i % 2 ? 1 : -1) * 16, yy = y - FOLDH - 90 * (1 - k), x0 = PILEX - FOLDW / 2 + off;
      g.save(); g.globalAlpha *= clamp(k * 3, 0, 1);
      g.fillStyle = 'rgba(0,0,0,.35)'; rr(g, x0 + 6, yy + 8, FOLDW, FOLDH, 6); g.fill();
      g.fillStyle = PAPER; rr(g, x0, yy, FOLDW, FOLDH, 6); g.fill();
      g.fillStyle = '#e2d9c8'; var ex3 = i % 2 ? x0 + FOLDW - 8 : x0 - 8; rr(g, ex3, yy + 2, 16, FOLDH - 4, 8); g.fill();
      g.strokeStyle = 'rgba(33,29,38,.28)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x0 + 22, yy + FOLDH / 2); g.lineTo(x0 + FOLDW * .55, yy + FOLDH / 2 + 1); g.stroke();
      g.restore();
      y -= FOLDH * k;
    });
  }
  function deskPass(g, t, id) {
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    var ex = EXITING, nr = NOREC; EXITING = true; NOREC = true;
    g.save(); g.beginPath(); g.rect(0, 1400, W, H - 1400); g.clip();
    desk(g, t);
    g.save(); poly(g, FLOORP); g.clip(); g.drawImage(GRAIN, -150, -150); g.restore();
    g.restore();
    if (WIPE) {
      /* the outgoing act's pile in its part of the frame, the incoming act's in the other */
      var oldBelow = WIPE.dir < 0;
      g.save(); g.beginPath(); if (oldBelow) g.rect(-10, WIPE.wy, W + 20, H); else g.rect(-10, -10, W + 20, WIPE.wy + 10); g.clip(); pileDraw(g, t, WIPE.from); g.restore();
      g.save(); g.beginPath(); if (oldBelow) g.rect(-10, -10, W + 20, WIPE.wy + 10); else g.rect(-10, WIPE.wy, W + 20, H); g.clip(); pileDraw(g, t, WIPE.id); g.restore();
    } else pileDraw(g, t, id);
    EXITING = ex; NOREC = nr; g.restore();
  }
  /* ---------- the picture ---------- */
  var NOISE, SCENES = { testScene: testScene, trashScene: trashScene, storeScene: storeScene, endScene: endScene };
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
    WIPE = null;
    if (wk > 0) {
      var dir = Nx.dir || 1, e = eio(wk), wy = dir > 0 ? lerp(H + 260, -260, e) : lerp(-260, H + 260, e), T0 = Nx.band || palAt(Sc.id, t);
      WIPE = { id: Nx.id, from: Sc.id, wy: wy, dir: dir };
      var STo = STG; STG = palAt(Nx.id, t)[2];
      var nr = NOREC; NOREC = wk < .4; stage(g); fullScene(g, Nx, t); NOREC = nr; STG = STo;
      g.save(); EXITING = true; NOREC = true;
      g.beginPath(); if (dir > 0) g.rect(-10, -10, W + 20, wy + 10); else g.rect(-10, wy, W + 20, H - wy + 10); g.clip();
      stage(g); fullScene(g, Sc, t);
      g.restore();
      bgLayer(g, function (l) { stripBand(l, wy, t, T0, dir); });
      EXITING = false; NOREC = nr;
    } else fullScene(g, Sc, t);
    deskPass(g, t, Sc.id);
    heroStamp(g, t);
    if (POSTERMODE) posterTitle(g);
    else if (LIVE.text) captions(g, t, 1);
    if (LIVE.grain && NOISE) { g.globalAlpha = .05; g.globalCompositeOperation = 'overlay'; var o = Math.floor((t > TEND - 1 / 30 ? t - TEND + 1 / 30 : t) * 24) * 37 % 256; g.fillStyle = g.createPattern(NOISE, 'repeat'); g.translate(-o, -o); g.fillRect(o, o, W, H); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  }
  var POSTERMODE = false, EDGE_T = null, WIPE = null;
  var POSTERPX = [];
  /* the poster: the screenshot frame (the edit sheet, Sound: None ringed, SOUND ≠ NONE), the hook above */
  function posterTitle(g) {
    g.save(); g.textBaseline = 'alphabetic'; g.textAlign = 'center';
    function fit(str, px, wst, maxw) { font(g, px, 800, DISP, wst); while (g.measureText(str).width > maxw && px > 34) { px -= 1; font(g, px, 800, DISP, wst); } return px; }
    var a = 'Deleting the app won\u2019t cancel it.', ap = fit(a, 62, 'semi-expanded', 800);
    g.fillStyle = CREAM; g.fillText(a, CX, 352);
    var b = 'Cancel in Settings or Google Play \u203a Subscriptions.', bp = fit(b, 50, 'condensed', 800);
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
  var GAIN = { c1: .0019, c2: .0025, th: .0017, p2: .0021, p3: .0019, an: .00128, c3: .005, sn: .0019, c4: .002, w1: .0025, w2: .0014, w3: .00045 };   /* relative only: render.mjs peak-normalizes the stem; voiceover.py sets the voice from duck.smr_db against the room bed */
  var TYPE = { c1: 'click', c2: 'click', th: 'thud', p2: 'print', p3: 'print2', an: 'thump', c3: 'click', sn: 'snip', c4: 'click', w1: 'slap', w3: 'slap' };   /* no slap on the store wipe: it starts with "On" (the stamp's own hit carries that beat) */
  function initTimes() {
    /* each wipe gets a short paper slap as the tear starts (LESSONS #609: pushed directly, measured under the words) */
    WIPEH.forEach(function (n, i) { var Nx = SC[i + 1]; GT[n] = Nx.t0 - Nx.tw + .01; });   /* on the tear's first frame (the first two ride on the buzz that opens the same wipe) */
    Object.keys(TYPE).forEach(function (n) { if (GT[n] != null) EV.push({ t: +GT[n].toFixed(3), type: TYPE[n], g: GAIN[n], id: n, t1: +(GT[n] + BODY[TYPE[n]]).toFixed(3), under: WIPEH.indexOf(n) >= 0 || undefined }); });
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
    function bandEnv(t, dur, f, q, pts, send) { var n = noise(t, dur), bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q; var ob = bus(1, send || 0); ob.gain.value = 0; n.connect(bp); bp.connect(ob); env(ob.gain, pts.map(function (p) { return [t + p[0], p[1]]; })); }
    /* the hero stamp: a held 1–3 kHz paper slap (flat for 0.13 s, so it is the loudest hit by energy, not by a spike) over a short low body */
    function heroS(t, g) {
      stampThump(t, g * .4, .25);
      [[1300, .7, 1], [2000, .8, .9], [2800, 1.1, .6]].forEach(function (b) { bandEnv(t, .2, b[0], b[1], [[0, 0], [.004, 4.6 * g * b[2]], [.03, 4.2 * g * b[2]], [.15, 4.0 * g * b[2]], [.195, 0]], .04); });
      paperHit(t, g * .8);
    }
    /* the icon lands in the can: a paper thud (a soft low body, a dull 400–900 Hz board knock, a little paper) */
    function thudS(t, g) {
      var o = osc('sine', 150, t, t + .16, 1, [[t, 0], [t + .006, .9 * g], [t + .07, .45 * g], [t + .155, 0]], .03); o.frequency.exponentialRampToValueAtTime(75, t + .15);
      bandEnv(t, .15, 520, .9, [[0, 0], [.003, 7 * g], [.05, 3.5 * g], [.145, 0]], .03);
      bandEnv(t, .1, 900, 1.1, [[0, 0], [.002, 4 * g], [.04, 1.5 * g], [.09, 0]], .02);
      band(t + .002, .05, 1700, 1, 2.2 * g, .001, .02);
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
    /* the receipt printer: three dry paper ticks inside 0.08 s, a low rasp under them (no ka-ching, no ring-out) */
    function printS(t, g, nk) { g = g || 1; nk = nk || 10; var tk = t; for (var k = 0; k < nk; k++) { var gk = g * (k < 8 ? 1 : .6); band(tk, .018, 2900, 1.8, 4 * gk, .0008, .01); band(tk, .02, 900, 1.2, 2.2 * gk, .001, 0); tk += .024 + rnd() * .008; } band(t, nk * .028, 600, .7, 1.2 * g, .02, 0); }   /* a 0.3 s chatter per new row */
    /* paper scissors: two short metal clicks */
    function snipS(t, g) { g = g || 1; band(t, .02, 4200, 2, 4.5 * g, .0006, .01); osc('sine', 3400, t, t + .03, 1, [[t, 0], [t + .001, .22 * g], [t + .028, 0]], .01); band(t + .045, .025, 3100, 2, 3.5 * g, .0006, .01); paperHit(t + .045, g * .6); }
    function popS(t, g) { g = g || 1; var o = osc('sine', 520, t, t + .1, 1, [[t, 0], [t + .003, .4 * g], [t + .09, 0]], .02); o.frequency.exponentialRampToValueAtTime(260, t + .09); paperHit(t, g * .9); }
    EV.forEach(function (e) {
      /* every hit carries a 1-3 kHz paper layer so it reads on a phone speaker (jury r1) */
      if (e.type !== 'thump' && e.type !== 'thud') { var lb = Math.min(.07, e.t1 - e.t); band(e.t, lb, 1800, .9, 4 * e.g, .001, .03); band(e.t + .004, lb - .008, 2600, 1.1, 3 * e.g, .001, .02); }
      if (e.type === 'pop') popS(e.t, e.g);
      else if (e.type === 'thump') heroS(e.t, e.g);   /* the hero: the loudest hit (jury r2 fix 4) */
      else if (e.type === 'thud') thudS(e.t, e.g);
      else if (e.type === 'print2') printS(e.t, e.g, 7);
      else if (e.type === 'slap') slapS(e.t, e.g);
      else if (e.type === 'knock') knockS(e.t, e.g);
      else if (e.type === 'click') clickS(e.t, e.g);
      else if (e.type === 'tick') tickS(e.t, e.g);
      else if (e.type === 'print') printS(e.t, e.g);
      else if (e.type === 'snip') snipS(e.t, e.g);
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
  var HOLD = { t0: K.AN, t1: S('store').t0 - .4 };
  SC.forEach(function (s, i) { s.t1 = i + 1 < SC.length ? SC[i + 1].t0 : DUR; });
  SHOTS = SC.map(function (s) { return { id: s.id, name: s.name, t0: s.t0, t1: s.t1 }; });
  window.FILM = { POSTERPX: function () { return POSTERPX; }, bare: function () { ctx.setTransform(1, 0, 0, 1, 0, 0); stage(ctx); }, W: W, H: H, DUR: DUR, TEND: TEND, POSTER: Math.round((K.AN + .8) * 30) / 30 + 1 / 60, SLUG: 'deleteapp', SHOTS: SHOTS, init: init, render: render, frame: frame, LIVE: LIVE, K: K, GT: GT, HOLD: HOLD, SC: SC, CAPMIN: function () { return CAPMIN; } };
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
  /* every frame in [from, to] where a prop named in A overlaps one named in B, fade-in and exit frames included */
  window.OVERLAP_RUN = function (A, B, from, to, step) {
    var out = [];
    for (var t = from; t <= to + 1e-9; t += step || 1 / 30) {
      PROPS = []; PROBE = true; CURT = t; frame(ctx, t); PROBE = false;
      var a = PROPS.filter(function (p) { return A.indexOf(p.name) >= 0; }), b = PROPS.filter(function (p) { return B.indexOf(p.name) >= 0; });
      a.forEach(function (p) { b.forEach(function (q) { var ox = Math.min(p.b[2], q.b[2]) - Math.max(p.b[0], q.b[0]), oy = Math.min(p.b[3], q.b[3]) - Math.max(p.b[1], q.b[1]); if (ox > 0 && oy > 0) out.push({ t: +t.toFixed(3), a: p.name, b: q.name, ox: Math.round(ox), oy: Math.round(oy) }); }); });
      PROPS = null;
    }
    return out;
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

