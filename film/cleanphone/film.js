/* "Apple says alcohol wipes are fine." — Factory #54 (cleanphone) on Tech, explained, after ../deleteapp/ (#53).
   A vertical explainer written in code, narrated first and cut to the voice: every visual beat is keyed to a word time
   from vo/vo.js (window.VO, written by tools/voiceover.py) with at(id, word). Pure function of t.
   Contract: window.FILM, DUR, render(t), READY, EV, TEXTS(t), SCORE(ctx).
   All cut paper, no people (no hands, no faces): a paper 70% isopropyl alcohol wipe packet and its wipe, a paper spray
   bottle (no brand), a generic phone (round punch-hole, no logo), a paper gym bag, two paper bottles, a folded cloth, a
   cut-paper section of the screen, and Apple's own words on clippings (Apple Support 108765).
   The native move: the wipe pull. The wipe draws out of the torn corner and sweeps a clean band across the phone's back.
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
  var BODY = { rip: .2, thud: .16, print2: .2, thump: .3, knock: .14, slap: .1, pop: .12, tick: .05, click: .06, print: .3, snip: .08 };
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
     THE SOURCE'S STRINGS (one block, so a correction is one edit). BRIEF.md §3a, read 2026-12-23 (curl, HTTP 200):
       A = Apple Support 108765 "How to clean your iPhone", Published Date: October 28, 2026.
     Every string the picture quotes is here, word for word (upper-cased for the paper type; line breaks only where the
     paper wraps; "…" at every cut). A11 ("window cleaners… aerosol sprays", iPhone 6s and older) is never on screen.
     Our labels: OURS.
     ===================================================================================================== */
  var SRC = {
    a8: ['“DON’T USE CLEANING PRODUCTS', 'UNLESS FOLLOWING THE INSTRUCTIONS', 'FOR DISINFECTING YOUR iPHONE.”'],                 /* A8, the whole sentence (current models) */
    a1: ['“USING A 70 PERCENT ISOPROPYL', 'ALCOHOL WIPE, 75 PERCENT ETHYL', 'ALCOHOL WIPE, OR CLOROX DISINFECTING', 'WIPES, YOU MAY GENTLY WIPE THE', 'EXTERIOR SURFACES OF YOUR iPHONE.”'],   /* A1, the whole sentence */
    a34: ['“DON’T USE PRODUCTS CONTAINING', 'BLEACH OR HYDROGEN PEROXIDE.', 'AVOID GETTING MOISTURE IN', 'ANY OPENINGS…”'],      /* A3 and A4's first clause: Apple's next two sentences (cut: "…") */
    a10: ['“CLEANING PRODUCTS AND', 'ABRASIVE MATERIALS WILL', 'DIMINISH THE COATING', 'AND MIGHT SCRATCH', 'YOUR iPHONE.”'],   /* A10, its second sentence, whole */
    a5: ['“AFTER DISINFECTING,', 'WIPE WITH A SOFT,', 'SLIGHTLY DAMP (WITH', 'WATER), LINT-FREE', 'CLOTH.”'],   /* A5, whole: the page's own order (wipe, then cloth) */
    by: ['APPLE SUPPORT'],
    clean: 'AFTER', dis: 'DISINFECT'       /* the page's two sections (A6/A8 cleaning, A1 disinfecting) */
  };
  var OURS = {
    head: ['WHICH', 'ONE?'], query: ['CAN I CLEAN MY PHONE', 'WITH ALCOHOL WIPES'], recreated: 'RE-CREATED', example: 'EXAMPLE',
    scope: ['iPHONE'], scopeSub: ['APPLE SUPPORT'], gym: ['AFTER THE GYM', 'EXAMPLE'], glassQ: 'GLASS?', cleaner: ['GLASS', 'CLEANER'], spray: ['WINDOW', 'SPRAY'],
    ext: 'EXTERIOR SURFACES', coat: ['OIL-REPELLENT', 'COATING'], glass: 'GLASS', disp: 'DISPLAY',
    cloth: ['SOFT', 'SLIGHTLY DAMP', 'LINT-FREE'], wipeRule: ['GENTLY', 'OUTSIDE ONLY'], bleach: ['BLEACH'], perox: ['HYDROGEN', 'PEROXIDE'],
    hero: 'ON APPLE’S LIST', then: 'THEN'
  };

  var K = {
    hook: start('hook'), fineH: at('hook', 'fine.'), hookEnd: lend('hook'),
    ask: start('ask'), cleanA: at('ask', 'clean'), withA: at('ask', 'with?'), askEnd: lend('ask'),
    story: start('story'), phoneS: at('story', 'phone'), backS: at('story', 'back'), gym: at('story', 'gym.'), storyEnd: lend('story'),
    grab: start('grab'), glassG: at('grab', 'glass,'), grabW: at('grab', 'grab'), sprayG: at('grab', 'spray.'), grabEnd: lend('grab'),
    low: start('low'), appleL: at('low', 'Apple'), dont: at('low', "don't"), products: at('low', 'products.'), lowEnd: lend('low'),
    hero: start('hero'), seventy: at('hero', 'seventy'), alcoholH: at('hero', 'alcohol'), wipeH: at('hero', 'wipe.'), heroEnd: lend('hero'),
    gently: start('gently'), gentlyW: at('gently', 'gently,'), outside: at('gently', 'outside'), only: at('gently', 'only.'), gentlyEnd: lend('gently'),
    openings: start('openings'), moisture: at('openings', 'moisture'), outO: at('openings', 'out'), every: at('openings', 'every'), opening: at('openings', 'opening.'), openEnd: lend('openings'),
    bleach: start('bleach'), noB: at('bleach', 'no'), bleachW: at('bleach', 'bleach'), orB: at('bleach', 'or'), hydrogen: at('bleach', 'hydrogen'), peroxide: at('bleach', 'peroxide.'), bleachEnd: lend('bleach'),
    coating: start('coating'), cleaningC: at('coating', 'Cleaning'), abrasC: at('coating', 'abrasives'), wearC: at('coating', 'wear'), down: at('coating', 'down'), coatW: at('coating', 'coating.'), coatEnd: lend('coating'),
    cloth: start('cloth'), wipeC: at('cloth', 'Wipe'), disinfect: at('cloth', 'disinfect,'), thenC: at('cloth', 'then'), dampC: at('cloth', 'damp'), clothW: at('cloth', 'cloth.'), clothEnd: lend('cloth'),
    end: start('end'), sprayE: at('end', 'spray?'), endEnd: lend('end')
  };
  K.SWAP = Math.round(DUR * 30) / 30 - 2.5 / 30;   /* the end headline holds to the last frame but one; a one-frame swap to frame 0's banner */
  K.dontE = wend('low', "don't"); K.wipeHe = wend('hero', 'wipe.');
  /* the hits: each one sits in a voice gap and lands on a visible beat (≈ 0.45 s after the heard word end) */
  (function () {
    placeV('c1', 'click', K.hookEnd + .02, K.hookEnd + .0, K.ask - .25);          /* the search bar lands */
    placeV('c2', 'click', K.askEnd + .25, K.askEnd + .22, K.story - .3);           /* the ? drops between the two */
    placeV('kn', 'knock', K.lowEnd + .3, K.lowEnd + .26, K.hero - .5);             /* Apple's sentence is underlined */
    placeV('t1', 'tick', K.gentlyEnd, K.gentlyEnd - .2, K.openings - .5);   /* the packet starts to clear the stage */
    placeV('an', 'thump', K.heroEnd + .25, K.heroEnd + .22, K.gently - .6);        /* the hero stamp, held ≥ 1.05 s with a push */
  })();
  function gt(n, d) { return GT[n] != null ? GT[n] : d; }
  K.C1 = gt('c1', K.hookEnd + .2); K.C2 = gt('c2', K.askEnd + .2); K.KN = gt('kn', K.lowEnd + .3); K.AN = gt('an', K.heroEnd + .25); K.SL = K.coating - .65;   /* the bottles fall so they land on the coat wipe's slap (w3): no separate hit in that short gap (Whisper pulled "Even" onto it) */
  K.PEEL = K.only + .1;                                    /* the stamp peels here: held from K.AN */
  var TEND = Math.round(DUR * 30) / 30;                       /* frame 0 of the next loop sits at TEND */
  var WIPEH = ['w1', 'w2', 'w3', 'w4', 'w5'];
  var SC = [
    { id: 'test', fn: 'testScene', name: 'Which one?', t0: 0 },
    { id: 'gym', fn: 'gymScene', name: 'After the gym', t0: K.story - .02, tw: .36 },
    { id: 'list', fn: 'listScene', name: 'Apple’s list', t0: K.hero - .02, tw: .36, dir: -1 },
    { id: 'coat', fn: 'coatScene', name: 'The coating', t0: K.coating - .02, tw: .34 },
    { id: 'sort', fn: 'sortScene', name: 'Wipe, then cloth', t0: K.cloth + .2, tw: .3, dir: -1 },
    { id: 'endc', fn: 'endScene', name: 'Wipe or spray?', t0: K.end + .3, tw: .3 }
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
    if (ei < 1) { if (PLATEDROP) { g.translate(0, -620 * (1 - ei)); g.globalAlpha *= seg(ei, 0, .25); } else { g.translate(110 * (1 - ei), 0); g.globalAlpha *= seg(ei, 0, .7); } EXITING = true; }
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
  /* constant-speed life: a small loop-periodic orbit (k whole turns per loop), so a prop at rest is never still */
  function orb(t, A, B, k, ph) { var a = 6.2832 * (k * t / TEND + (ph || 0)); return [A * Math.cos(a), B * Math.sin(a)]; }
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
    if (ei < 1) { if (PLATEDROP) { g.translate(0, -620 * (1 - ei)); g.globalAlpha *= seg(ei, 0, .25); } else { g.translate(110 * (1 - ei), 0); g.globalAlpha *= seg(ei, 0, .7); } EXITING = true; }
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
    if (ei < 1) { if (PLATEDROP) { g.translate(0, -620 * (1 - ei)); g.globalAlpha *= seg(ei, 0, .25); } else { g.translate(110 * (1 - ei), 0); g.globalAlpha *= seg(ei, 0, .7); } EXITING = true; }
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
  var PLATEDROP = false;
  function plateU(g, x0, y0, w, lines, px, credit, seed, inn, out, uls) {
    var h = plate(g, x0, y0, w, lines, px, credit, seed, inn, out);
    if (!h || !uls) return h;
    var eo = eio(clamp(out, 0, 1)), ei = eout(clamp(inn, 0, 1)), lh = px * 1.12;
    g.save(); if (ei < 1) { if (PLATEDROP) { g.translate(0, -620 * (1 - ei)); g.globalAlpha *= seg(ei, 0, .25); } else { g.translate(110 * (1 - ei), 0); g.globalAlpha *= seg(ei, 0, .7); } } if (eo > 0) peelT(g, x0, y0 + h, eo);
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
     THE PROPS. All cut paper; seeded jitter; loop-periodic life only. No brand on anything.
     ===================================================================================================== */
  var PACK = '#5fa7b8', PACK2 = '#3f7f92', PACK3 = '#8fc6d2', WIPEC = '#f7f3ea', WIPE2 = '#ddd5c4';
  var BOTL = '#b9cdb8', BOTL2 = '#93ab92', HEAD = '#4b5563', HEAD2 = '#353c47', GLASS = '#1d2733', GLASS2 = '#2b3a4a';
  var BAGC = '#6d5a8c', BAGC2 = '#54446e', BAGC3 = '#8b78a8';
  /* the wipe packet: a sachet, local 620 × 440 centred, crimped top and bottom, its top-right corner torn open.
     o.label: 'front' (WIPE, frame 0 and the end card) or 'full' (70% ISOPROPYL ALCOHOL WIPE, Apple's words, BRIEF rule 10).
     o.pull 0..1 draws the wipe out of the torn corner (the native move); o.out hides the folded wipe once it has left. */
  var PKW = 620, PKH = 440;
  function pkpt(Pk, x, y) { var c = Math.cos(Pk.rot || 0), s = Math.sin(Pk.rot || 0); return [Pk.x + Pk.s * (x * c - y * s), Pk.y + Pk.s * (x * s + y * c)]; }
  function packetP(g, Pk, o) {
    o = o || {};
    g.save(); g.translate(Pk.x, Pk.y); g.rotate(Pk.rot || 0); g.scale(Pk.s, Pk.s);
    var w = PKW, h = PKH, tear = 70;
    prop(g, o.name || 'packet', -w / 2, -h / 2, w / 2, h / 2);
    /* the outline: crimp teeth top and bottom, the torn corner top right */
    var P = [], i, n = 28;
    for (i = 0; i <= n; i++) { var x = -w / 2 + w * i / n; if (x > w / 2 - tear) break; P.push([x, -h / 2 + (i % 2 ? 10 : 0)]); }
    var tr = mulberry(8101); for (i = 0; i <= 6; i++) P.push([w / 2 - tear + tear * i / 6 + (tr() - .5) * 8, -h / 2 + tear * i / 6 + (tr() - .5) * 10]);
    for (i = n; i >= 0; i--) P.push([-w / 2 + w * i / n, h / 2 - (i % 2 ? 10 : 0)]);
    g.save(); g.translate(12, 18); g.fillStyle = 'rgba(0,0,0,.42)'; poly(g, P); g.fill(); g.restore();
    /* the wipe still folded inside shows at the torn corner */
    if (!o.out) { g.fillStyle = WIPEC; poly(g, [[w / 2 - tear - 10, -h / 2 + 6], [w / 2 - 6, -h / 2 + tear - 6], [w / 2 - 30, -h / 2 + tear + 8], [w / 2 - tear - 26, -h / 2 + 22]]); g.fill(); }
    g.fillStyle = PACK; poly(g, P); g.fill();
    g.save(); poly(g, P); g.clip(); grainIn(g, -w / 2, -h / 2, w, h, 8102, 1);
    /* a darker band across the foot and a light seam under the crimp (cut-paper layers, no logo) */
    g.fillStyle = PACK2; g.fillRect(-w / 2, h / 2 - 96, w, 96);
    g.fillStyle = PACK3; g.fillRect(-w / 2, -h / 2 + 30, w, 10); g.fillRect(-w / 2, h / 2 - 40, w, 8);
    g.restore();
    /* the crimp lines */
    g.strokeStyle = 'rgba(16,40,48,.35)'; g.lineWidth = 3;
    for (i = 0; i < 26; i++) { var cx = -w / 2 + 14 + i * 23; if (cx < w / 2 - tear - 8) { g.beginPath(); g.moveTo(cx, -h / 2 + 4); g.lineTo(cx, -h / 2 + 26); g.stroke(); } g.beginPath(); g.moveTo(cx, h / 2 - 4); g.lineTo(cx, h / 2 - 30); g.stroke(); }
    onprop(function () {
      if (o.label === 'full') {
        txt(g, '70%', -w / 2 + 44, -88, 140, CREAM, 'left', 900, DISP, 0, 1, 60, 'extra-condensed');
        txt(g, 'ISOPROPYL', -w / 2 + 262, -118, 62, CREAM, 'left', 900, DISP, 310, 1, 40, 'condensed');
        txt(g, 'ALCOHOL', -w / 2 + 262, -56, 62, CREAM, 'left', 900, DISP, 310, 1, 40, 'condensed');
        txt(g, 'WIPE', -w / 2 + 44, 40, 104, CREAM, 'left', 900, DISP, 0, 1, 60, 'extra-condensed');
      } else if (o.label === 'front') {
        txt(g, 'WIPE', 0, -10, 230, CREAM, 'center', 900, DISP, w - 80, 1, 60, 'extra-condensed');
      }
    });
    g.restore();
  }
  /* the wipe sheet out of the packet: from the torn corner A to its free end B, a soft S of cream paper (w wide) */
  function wipeSheet(g, A, B, wd, k, seed) {
    if (k <= 0) return;
    var dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux, r = mulberry(seed || 8201);
    var P = [], Q = [], n = 14;
    for (var i = 0; i <= n; i++) {
      var f = i / n, s = L * f * k, wob = 14 * Math.sin(f * 5.2 + .6) * f, ww = lerp(wd * .45, wd, Math.min(1, f * 2.2));
      var cx = A[0] + ux * s + nx * wob, cy = A[1] + uy * s + ny * wob;
      P.push([cx + nx * ww / 2 + (r() - .5) * 4, cy + ny * ww / 2 + (r() - .5) * 4]); Q.unshift([cx - nx * ww / 2 + (r() - .5) * 4, cy - ny * ww / 2 + (r() - .5) * 4]);
    }
    var all = P.concat(Q);
    g.save(); g.translate(8, 12); g.fillStyle = 'rgba(0,0,0,.3)'; poly(g, all); g.fill(); g.restore();
    g.fillStyle = WIPEC; poly(g, all); g.fill();
    g.save(); poly(g, all); g.clip(); grainIn(g, Math.min(A[0], B[0]) - wd, Math.min(A[1], B[1]) - wd, Math.abs(dx) + 2 * wd, Math.abs(dy) + 2 * wd, 8202, .6);
    /* the quilted dimple pattern of a real wipe */
    g.fillStyle = 'rgba(160,150,130,.28)';
    for (var j = 1; j < n; j += 2) { var f2 = j / n, s2 = L * f2 * k; el(g, A[0] + ux * s2 + nx * 14 * Math.sin(f2 * 5.2 + .6) * f2, A[1] + uy * s2 + ny * 14 * Math.sin(f2 * 5.2 + .6) * f2, 7, 7); }
    g.restore();
    var x0 = Math.min.apply(null, all.map(function (p) { return p[0]; })), x1 = Math.max.apply(null, all.map(function (p) { return p[0]; })), y0 = Math.min.apply(null, all.map(function (p) { return p[1]; })), y1 = Math.max.apply(null, all.map(function (p) { return p[1]; }));
    prop(g, 'wipe', x0, y0, x1, y1);
  }
  /* a folded wipe pad (the wipe in use): a rounded cream square with quilting, centre (x, y), size sz, tilt */
  function wipePad(g, x, y, sz, rot, dirt) {
    g.save(); g.translate(x, y); g.rotate(rot || 0);
    prop(g, 'wipe', -sz / 2, -sz * .4, sz / 2, sz * .4);
    g.fillStyle = 'rgba(0,0,0,.34)'; rr(g, -sz / 2 + 8, -sz * .4 + 12, sz, sz * .8, 26); g.fill();
    piece(g, ptsRR(-sz / 2, -sz * .4, sz, sz * .8, 26), WIPEC, 8301, 3, 0);
    g.fillStyle = WIPE2; poly(g, [[-sz / 2 + 10, -sz * .4 + 8], [sz * .1, -sz * .4 + 8], [-sz / 2 + 10, sz * .1]]); g.fill();
    g.fillStyle = 'rgba(160,150,130,.3)';
    for (var i = 0; i < 4; i++) for (var j = 0; j < 3; j++) el(g, -sz * .32 + i * sz * .21, -sz * .22 + j * sz * .22, 6, 6);
    if (dirt > 0) { g.fillStyle = 'rgba(120,104,84,' + (.35 * dirt) + ')'; el(g, sz * .12, sz * .12, sz * .22, sz * .1, .3); }
    g.restore();
  }
  /* the spray bottle: local 300 × 700 centred (head up top, nozzle pointing left at NOZ); o.squeeze 0..1 pulls the
     trigger; o.label = [line, line] (paper label), o.tag = EXAMPLE under it; no brand, no blue liquid */
  var BTW = 300, BTH = 700, NOZ = [-150, -268];
  function bottleP(g, B, o) {
    o = o || {};
    g.save(); g.translate(B.x, B.y); g.rotate(B.rot || 0); g.scale(B.s, B.s);
    prop(g, o.name || 'bottle', -BTW / 2 - 10, -BTH / 2, BTW / 2, BTH / 2);
    /* body: shoulders into a neck */
    var body = [[-120, -130], [-120, 300], [-104, 340], [104, 340], [120, 300], [120, -130], [70, -170], [40, -190], [-40, -190], [-70, -170]];
    g.save(); g.translate(12, 18); g.fillStyle = 'rgba(0,0,0,.4)'; poly(g, body); g.fill(); g.restore();
    piece(g, body, BOTL, 8401, 2.5, 0);
    g.save(); poly(g, body); g.clip(); grainIn(g, -130, -200, 260, 560, 8402, .8);
    g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(-96, -120, 26, 420);   /* a highlight strip */
    g.fillStyle = BOTL2; g.fillRect(-130, 250, 260, 100);                  /* the liquid line, the same pale paper, darker */
    g.restore();
    /* the paper label */
    if (o.label) {
      g.fillStyle = 'rgba(0,0,0,.22)'; rr(g, -100 + 4, -70 + 6, 200, 250, 12); g.fill();
      g.fillStyle = PAPER; rr(g, -100, -70, 200, 250, 12); g.fill(); rr(g, -100, -70, 200, 250, 12); grainIn(g, -100, -70, 200, 250, 8403, .6);
      onprop(function () {
        var L = o.label, lp0 = o.lpx || 56;
        L.forEach(function (s, i) { txt(g, s, 0, (o.tag ? -20 : 18) + (i - (L.length - 1) / 2) * lp0 * 1.02, lp0, INK, 'center', 900, DISP, 176, 1, 36, 'extra-condensed'); });
        if (o.tag) tag(g, o.tag, 0, 128, 1, -.02, 190, INK, PAPER, 36);
      });
    }
    /* the trigger head: a cap on the neck, the head block, the nozzle, the trigger lever */
    var sq = clamp(o.squeeze || 0, 0, 1);
    g.fillStyle = HEAD2; rr(g, -52, -232, 104, 48, 10); g.fill();
    g.fillStyle = 'rgba(0,0,0,.35)'; poly(g, [[-134, -300], [40, -318], [70, -238], [-30, -226], [-134, -246]].map(function (p) { return [p[0] + 6, p[1] + 9]; })); g.fill();
    g.fillStyle = HEAD; poly(g, [[-134, -300], [40, -318], [70, -238], [-30, -226], [-134, -246]]); g.fill();
    g.fillStyle = HEAD2; rr(g, -156, -284, 30, 32, 6); g.fill();        /* the nozzle */
    g.fillStyle = '#11151b'; el(g, -150, -268, 6, 6);
    /* the trigger: pivots at (-40, -240), swings back toward the body as it is squeezed */
    g.save(); g.translate(-44, -236); g.rotate(-.42 * sq);
    g.fillStyle = HEAD2; poly(g, [[0, 0], [-30, 6], [-58, 96], [-36, 104], [-10, 30]]); g.fill();
    g.restore();
    g.restore();
  }
  function nozzleAt(B) { var c = Math.cos(B.rot || 0), s = Math.sin(B.rot || 0); return [B.x + B.s * (NOZ[0] * c - NOZ[1] * s), B.y + B.s * (NOZ[0] * s + NOZ[1] * c)]; }
  /* a hanging mist puff: soft cream dots that drift a little, never past xMin (the glass) */
  function mistP(g, x, y, k, t, xMin) {
    if (k <= 0) return;
    var r = mulberry(8501);
    g.save(); g.globalAlpha *= clamp(k, 0, 1);
    for (var i = 0; i < 26; i++) {
      var a = r() * 6.283, d = r() * 44 * k, px = x - 20 * k + Math.cos(a) * d + 3 * Math.sin(t * 2 + i), py = y + Math.sin(a) * d * .7 + 3 * Math.cos(t * 1.7 + i);
      if (px - 6 < xMin) continue;
      g.fillStyle = 'rgba(244,237,224,' + (.35 + .4 * r()) + ')'; el(g, px, py, 3 + r() * 5, 3 + r() * 5);
    }
    g.restore();
  }

  /* the phone (generic: round punch-hole, no notch, no logo). Local portrait PW × PH centred.
     front: dark glass with o.grime (0..1 smudges in) and a faint reflection; back: matte, a camera bump top left,
     o.band (0..1) the clean band the wipe leaves; o.rings (openings) are drawn by the scene. */
  var PW = 400, PH = 720;
  function phoneP(g, P, o) {
    o = o || {};
    g.save(); g.translate(P.x, P.y); g.rotate(P.rot || 0); g.scale(P.s, P.s);
    g.fillStyle = '#3a414c'; rr(g, PW / 2 - 6, -200, 16, 90, 6); g.fill();        /* side button */
    g.fillStyle = 'rgba(0,0,0,.42)'; rr(g, -PW / 2 + 12, -PH / 2 + 16, PW, PH, 56); g.fill();
    g.fillStyle = '#2a2f38'; rr(g, -PW / 2, -PH / 2, PW, PH, 56); g.fill();
    rr(g, -PW / 2, -PH / 2, PW, PH, 56); grainIn(g, -PW / 2, -PH / 2, PW, PH, 9601 + (o.seed || 0), .8);
    g.strokeStyle = 'rgba(244,237,224,.35)'; g.lineWidth = 4; rr(g, -PW / 2, -PH / 2, PW, PH, 56); g.stroke();
    prop(g, o.name || 'phone', -PW / 2, -PH / 2, PW / 2 + 10, PH / 2);
    if (!o.back) {
      var sx0 = -PW / 2 + 16, sy0 = -PH / 2 + 16, sw0 = PW - 32, sh0 = PH - 32;
      g.fillStyle = GLASS; rr(g, sx0, sy0, sw0, sh0, 42); g.fill();
      g.save(); rr(g, sx0, sy0, sw0, sh0, 42); g.clip();
      g.fillStyle = GLASS2; poly(g, [[sx0, sy0 + 420], [sx0 + 180, sy0 + 330], [sx0 + sw0, sy0 + 400], [sx0 + sw0, sy0 + sh0], [sx0, sy0 + sh0]]); g.fill();
      /* a slow reflection streak (loop-periodic) */
      var rx = (o.refl || 0) % 1; g.fillStyle = 'rgba(244,237,224,.07)'; poly(g, [[sx0 - 200 + rx * 700, sy0], [sx0 - 90 + rx * 700, sy0], [sx0 - 330 + rx * 700, sy0 + sh0], [sx0 - 440 + rx * 700, sy0 + sh0]]); g.fill();
      if (o.grime > 0) grime(g, o.grime, sx0, sy0, sw0, sh0);
      g.restore();
      g.fillStyle = '#050608'; el(g, 0, -PH / 2 + 40, 11, 11);
    } else {
      g.save(); rr(g, -PW / 2 + 6, -PH / 2 + 6, PW - 12, PH - 12, 50); g.clip();
      g.fillStyle = '#4a5260'; g.fillRect(-PW / 2, -PH / 2, PW, PH);
      if (o.smudge > 0) { g.fillStyle = 'rgba(150,140,120,' + (.3 * o.smudge) + ')'; [[-60, -40, 40, 26], [40, 60, 34, 22], [-30, 150, 46, 28], [60, -110, 30, 20]].forEach(function (s) { el(g, s[0], s[1], s[2], s[3], .4); }); }
      if (o.band > 0) {   /* the clean band: the wipe lifts the smudges it passes (opaque, a shade brighter, a soft sheen); it stops
                             well short of the camera bump (BRIEF rule 3) */
        var bx0 = -112, by0 = -100, bh = 380, bk = clamp(o.band, 0, 1), byt = lerp(by0 + bh, by0, bk);
        g.fillStyle = '#5d6676'; rr(g, bx0, byt, 224, bh * bk, 60); g.fill();
        g.save(); rr(g, bx0, byt, 224, bh * bk, 60); g.clip(); g.fillStyle = 'rgba(255,255,255,.13)'; poly(g, [[bx0, byt + 120], [bx0 + 224, byt + 40], [bx0 + 224, byt + 90], [bx0, byt + 170]]); g.fill(); g.restore();
      }
      g.restore();
      /* the camera bump, top left (the wipe never goes near it, BRIEF rule 3) */
      g.fillStyle = 'rgba(0,0,0,.35)'; rr(g, -PW / 2 + 26 + 4, -PH / 2 + 26 + 6, 150, 150, 40); g.fill();
      g.fillStyle = '#383f4a'; rr(g, -PW / 2 + 26, -PH / 2 + 26, 150, 150, 40); g.fill();
      g.fillStyle = '#11151b'; el(g, -PW / 2 + 70, -PH / 2 + 70, 30, 30); el(g, -PW / 2 + 70, -PH / 2 + 134, 30, 30);
      g.fillStyle = '#596375'; el(g, -PW / 2 + 70, -PH / 2 + 70, 14, 14); el(g, -PW / 2 + 70, -PH / 2 + 134, 14, 14);
      g.fillStyle = '#e8e2d6'; el(g, -PW / 2 + 136, -PH / 2 + 70, 9, 9);
    }
    g.restore();
  }
  /* gym grime: k 0..1 pops smudges one by one (fingerprints and dots), seeded */
  var GRIME = null;
  function grime(g, k, x0, y0, w, h) {
    if (!GRIME) { var r = mulberry(9701); GRIME = []; for (var i = 0; i < 7; i++) GRIME.push({ x: .18 + r() * .64, y: .12 + r() * .76, rx: 30 + r() * 18, ry: 40 + r() * 16, a: (r() - .5) * 1.2, drop: i % 3 === 1, s: r() }); }
    var n = k * GRIME.length;
    GRIME.forEach(function (s, i) {
      var a = clamp(n - i, 0, 1); if (a <= 0) return;
      var pop = lerp(1.3, 1, eout(a)), cx = x0 + s.x * w, cy = y0 + s.y * h;
      g.save(); g.translate(cx, cy); g.rotate(s.a); g.scale(pop, pop); g.globalAlpha *= a;
      /* a fingerprint: a soft oval pad and closed whorl rings, low-contrast cream */
      g.fillStyle = 'rgba(232,222,200,.10)'; el(g, 0, 0, s.rx, s.ry);
      g.strokeStyle = 'rgba(232,222,200,.35)'; g.lineWidth = 2.2;
      for (var j = 0; j < 6; j++) { var f = 1 - j / 6.5; g.beginPath(); g.ellipse(j * .8, -j * 1.2, s.rx * f, s.ry * f, 0, 0, 6.283); g.stroke(); }
      g.restore();
      if (s.drop) { g.save(); g.globalAlpha *= a * .75; dropP(g, cx + s.rx + 22, cy + 10, 15, 1); g.restore(); }
    });
  }
  /* the gym bag: a paper duffel, local 780 × 270 centred; two handles, a zip, end panels, a strap */
  function bagP(g, x, y, s, rot) {
    g.save(); g.translate(x, y); g.rotate(rot || 0); g.scale(s, s);
    var w = 780, h = 250;
    prop(g, 'gym bag', -w / 2, -h / 2 - 70, w / 2, h / 2);
    g.strokeStyle = BAGC2; g.lineWidth = 26; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-150, -h / 2 + 10); g.bezierCurveTo(-150, -h / 2 - 90, -40, -h / 2 - 90, -40, -h / 2 + 10); g.stroke();
    g.beginPath(); g.moveTo(40, -h / 2 + 10); g.bezierCurveTo(40, -h / 2 - 90, 150, -h / 2 - 90, 150, -h / 2 + 10); g.stroke();
    g.fillStyle = 'rgba(0,0,0,.42)'; rr(g, -w / 2 + 12, -h / 2 + 16, w, h, 110); g.fill();
    piece(g, ptsRR(-w / 2, -h / 2, w, h, 110), BAGC, 9801, 3, 0);
    rr(g, -w / 2, -h / 2, w, h, 110); g.save(); g.clip(); grainIn(g, -w / 2, -h / 2, w, h, 9802, .9);
    g.fillStyle = BAGC3; g.fillRect(-w / 2, -16, w, 30);
    g.fillStyle = BAGC2; el(g, -w / 2 + 40, 0, 90, 140); el(g, w / 2 - 40, 0, 90, 140);
    g.restore();
    g.strokeStyle = '#2d2440'; g.lineWidth = 5; g.setLineDash([12, 8]); g.beginPath(); g.moveTo(-w / 2 + 120, -h / 2 + 40); g.quadraticCurveTo(0, -h / 2 + 20, w / 2 - 120, -h / 2 + 40); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#d9cfbd'; rr(g, 196, -h / 2 + 22, 22, 40, 6); g.fill();
    g.restore();
  }
  /* a paper bottle for the bleach line: kind 'jug' (a handled jug) or 'brown' (a brown bottle); label lines; ✕ k */
  function chemP(g, x, y, s, rot, kind, L, xk, name) {
    g.save(); g.translate(x, y); g.rotate(rot || 0); g.scale(s, s);
    prop(g, name || 'chem bottle', -150, -260, 150, 260);
    var body = kind === 'jug' ? [[-140, -120], [-140, 250], [140, 250], [140, -60], [90, -150], [40, -170], [40, -230], [-40, -230], [-40, -170], [-100, -150]]
                              : [[-110, -100], [-110, 250], [110, 250], [110, -100], [60, -150], [34, -165], [34, -230], [-34, -230], [-34, -165], [-60, -150]];
    g.save(); g.translate(12, 18); g.fillStyle = 'rgba(0,0,0,.4)'; poly(g, body); g.fill(); g.restore();
    piece(g, body, kind === 'jug' ? '#e4e1d8' : '#8a5634', 8601 + (kind === 'jug' ? 0 : 1), 2.5, 0);
    g.save(); poly(g, body); g.clip(); grainIn(g, -150, -240, 300, 500, 8603, .8); g.restore();
    if (kind === 'jug') { g.strokeStyle = '#c8c3b6'; g.lineWidth = 22; g.beginPath(); g.moveTo(70, -120); g.quadraticCurveTo(150, -110, 132, 10); g.stroke(); }
    g.fillStyle = kind === 'jug' ? '#5d6c7e' : '#2b2f36'; rr(g, -46, -262, 92, 40, 8); g.fill();
    g.fillStyle = PAPER; rr(g, -100, -30, 200, 210, 12); g.fill();
    onprop(function () { L.forEach(function (sx, i) { txt(g, sx, 0, 75 + (i - (L.length - 1) / 2) * 54, L.length > 1 ? 44 : 60, INK, 'center', 900, DISP, 180, 1, 36, 'extra-condensed'); }); });
    /* the cream ✕ (no coral): two torn strips */
    if (xk > 0) {
      var e = eout(clamp(xk, 0, 1)), sc = lerp(1.4, 1, e);
      g.save(); g.translate(0, -96); g.scale(sc, sc); g.globalAlpha *= clamp(xk * 3, 0, 1);
      [[-1, 1], [1, 1]].forEach(function (d, j) { g.save(); g.rotate(d[0] * .785); g.fillStyle = 'rgba(0,0,0,.4)'; rr(g, -140 + 6, -18 + 9, 280, 36, 10); g.fill(); g.fillStyle = CREAM; rr(g, -140, -18, 280, 36, 10); g.fill(); g.restore(); });
      g.restore();
    }
    g.restore();
  }
  /* a big cream ✕ mark (for the openings: a drop crossed out) */
  function xMark(g, x, y, sz, k) {
    if (k <= 0) return; var e = eout(clamp(k, 0, 1)), sc = lerp(1.5, 1, e);
    g.save(); g.translate(x, y); g.scale(sc, sc); g.globalAlpha *= clamp(k * 3, 0, 1);
    [1, -1].forEach(function (d) { g.save(); g.rotate(d * .785); g.fillStyle = 'rgba(0,0,0,.4)'; rr(g, -sz / 2 + 4, -sz * .09 + 6, sz, sz * .18, 6); g.fill(); g.fillStyle = CREAM; rr(g, -sz / 2, -sz * .09, sz, sz * .18, 6); g.fill(); g.restore(); });
    g.restore();
  }
  /* a water drop shape (cut paper, pale blue-grey) */
  function dropP(g, x, y, sz, a) {
    if (a <= 0) return;
    g.save(); g.translate(x, y); g.globalAlpha *= a;
    g.beginPath(); g.moveTo(0, -sz); g.bezierCurveTo(sz * .2, -sz * .5, sz * .7, -sz * .1, sz * .7, sz * .3); g.arc(0, sz * .3, sz * .7, 0, Math.PI); g.bezierCurveTo(-sz * .7, -sz * .1, -sz * .2, -sz * .5, 0, -sz); g.closePath();
    g.fillStyle = '#b8d4e0'; g.fill();
    g.fillStyle = 'rgba(255,255,255,.5)'; el(g, -sz * .25, sz * .2, sz * .14, sz * .22, .3);
    g.restore();
  }
  /* the folded cloth: a soft square with a stitched hem and a fold, local 380 × 300 */
  function clothP(g, x, y, s, rot) {
    g.save(); g.translate(x, y); g.rotate(rot || 0); g.scale(s, s);
    prop(g, 'cloth', -190, -150, 190, 150);
    var P = [[-190, -130], [170, -150], [190, 130], [-170, 150]];
    g.save(); g.translate(10, 16); g.fillStyle = 'rgba(0,0,0,.4)'; poly(g, P); g.fill(); g.restore();
    piece(g, P, '#e6cf74', 8701, 3, 0);
    g.save(); poly(g, P); g.clip(); grainIn(g, -200, -160, 400, 320, 8702, 1);
    g.fillStyle = '#cdb65e'; poly(g, [[-190, 10], [190, -10], [190, 160], [-190, 160]]); g.fill();
    g.restore();
    g.strokeStyle = 'rgba(80,64,20,.45)'; g.lineWidth = 4; g.setLineDash([12, 9]);
    g.beginPath(); g.moveTo(-164, -108); g.lineTo(150, -126); g.lineTo(166, 108); g.lineTo(-148, 126); g.closePath(); g.stroke(); g.setLineDash([]);
    g.restore();
  }

  /* ---------- the grounds ---------- */
  var TS = [hex('#1f2a3a'), hex('#2b384b'), hex('#141b26')], TG = [hex('#2e2a3d'), hex('#403a55'), hex('#1b1826')],
      TL = [hex('#1f3b3a'), hex('#2a4d4b'), hex('#142726')], TC = [hex('#25303f'), hex('#334155'), hex('#161d27')],
      TO = [hex('#2f2a24'), hex('#463d33'), hex('#1c1915')];
  var PAL = { test: TS, gym: TG, list: TL, coat: TC, sort: TO, endc: TS };
  function palAt(id, t) { if (id === 'gym') return mixT(TG, [hex('#3a2630'), hex('#563643'), hex('#22161c')], eio(seg(t, K.low - .1, K.lowEnd))); return PAL[id]; }
  var STG = TS[2];

  /* the headline banner: WHICH ONE? on one line (frame 0's only headline) */
  var BY = 520;
  function banner(g, a, out) {
    if (a <= 0 || out >= 1) return;
    var w = 700, h = 128, ex = EXITING; if (out > 0 || a < 1) EXITING = true;
    g.save(); g.translate(510, BY); if (out > 0) { var eo = eio(out); g.rotate(-.1 * eo); g.translate(-120 * eo, -90 * eo); g.globalAlpha *= 1 - eo; }
    g.globalAlpha *= a; g.rotate(-.012);
    g.fillStyle = 'rgba(0,0,0,.4)'; rr(g, -w / 2 + 9, -h / 2 + 12, w, h, 10); g.fill();
    g.fillStyle = PAPER; rr(g, -w / 2, -h / 2, w, h, 10); g.fill(); rr(g, -w / 2, -h / 2, w, h, 10); grainIn(g, -w / 2, -h / 2, w, h, 9101, .8);
    prop(g, 'banner', -w / 2, -h / 2, w / 2, h / 2);
    onprop(function () {
      var bp = 118; font(g, bp, 900, DISP, 'extra-condensed'); var s1 = OURS.head[0], s2 = OURS.head[1];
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
    onprop(function () { tag(g, OURS.recreated, w / 2 - 150, h / 2 + 10, 1, .02, 240, INK, PAPER, 36); });
    var L = OURS.query;
    onprop(function () {
      txt(g, L[0], -w / 2 + 88, -32, 56, INK, 'left', 900, DISP, w - 120, 1, 46, 'condensed');
      txt(g, L[1], -w / 2 + 88, 28, 56, INK, 'left', 900, DISP, w - 130, 1, 44, 'condensed');
    });
    if (Math.floor(t * 3) % 2) { font(g, 56, 900, DISP, 'condensed'); var cw = Math.min(g.measureText(L[1]).width, w - 130); g.fillStyle = INK; g.fillRect(-w / 2 + 94 + cw, 2, 5, 56); }
    EXITING = ex; g.restore();
  }

  /* =====================================================================================================
     ACT A: WHICH ONE? (hook, ask). Frame 0: WHICH ONE?, the wipe packet left (WIPE), the window spray right
     (WINDOW SPRAY), the phone lying across the lower stage. All three glide in from rest (≥ 300 px between them).
     Scope chip iPHONE · APPLE SUPPORT from 0.8 s; the search bar (RE-CREATED) on the click after the hook; ? on "with?".
     ===================================================================================================== */
  /* e: 0 = frame 0's pose (packet low, phone right), 1 = rest. Act A glides 0 → 1 in the first 1.1 s; the end card
     glides back 1 → 0 by 33.6 s and only orbits after that, so the last frame is frame 0's pose */
  function poseA(t, e) {
    var o1 = orb(t, 4, 8, 20, .1), o2 = orb(t, 5, 7, 18, .55), o3 = orb(t, 6, 4, 22, .3);
    return {
      pk: { x: 346 + o1[0], y: 880 + 80 * (1 - e) + o1[1], s: .74, rot: -.05 - .05 * (1 - e) + .02 * lp(t, 13, .3) },
      bt: { x: 746 + o2[0], y: 940 + o2[1], s: .92, rot: .03 + .05 * (1 - e) + .02 * lp(t, 11, .5) },
      ph: { x: 520 + 100 * (1 - e) + o3[0], y: 1450 + o3[1], s: .78, rot: -1.5708 + .05 + .012 * lp(t, 15, .2) },
      refl: (.15 * e + .08 * (1 + lp(t, 2, .75))) % 1
    };
  }
  function eA(t) { return sio(seg(t, 0, 1.1)); }
  function eEnd(t) { return 1 - eio(seg(t, TEND - 1.3, TEND - .6)); }
  function endOff(t) { var E0 = S('endc').t0; return 220 * (1 - eout(seg(t, E0 + .03, E0 + .5))); }
  function drawA(g, p) {
    packetP(g, p.pk, { label: 'front' });
    bottleP(g, p.bt, { label: OURS.spray, lpx: 62 });
  }
  /* the dirty phone lies across the desk edge in act A and on the end card (drawn by the desk pass) */
  function deskPhoneA(g, p) { phoneP(g, p.ph, { refl: p.refl, seed: 1, grime: 1, name: 'desk phone' }); }
  function scopeChip(g, x, y, a, sc, out) {
    if (a <= 0 || out >= 1) return;
    var ex = EXITING; if (a < 1 || out > 0) EXITING = true;
    g.save(); if (out > 0) peelT(g, x - 150, y + 80, eio(out));
    onprop(function () { chip2(g, OURS.scope, x, y, { px: 50, w: 340, sub: OURS.scopeSub, subpx: 44, subst: 'condensed', bg: CREAM, line: INK, a: a, s: sc, rot: -.02 }); });
    prop(g, 'scope chip', x - 170, y - 70, x + 170, y + 70);
    g.restore(); EXITING = ex;
  }
  function testScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t, TS); return; }
    var p = poseA(t, eA(t)), pA = 1 + .02 * sio(seg(t, K.ask, K.story));
    g.save(); g.translate(520, 1110); g.scale(pA, pA); g.translate(-520, -1110);
    quiet(function () { drawA(g, p); }, t < 1.12);
    g.restore();
    quiet(function () { scopeChip(g, 330 - 160 * Math.pow(1 - eout(seg(t, .5, .8)), 2), 1172, seg(tq(t), .5, .58), lerp(1.12, 1, eout(seg(t, .5, .68))) * (1 + .02 * Math.sin(t * 1.7)), 0); }, t < .82);
    banner(g, 1, seg(t, K.C1 - .01, K.C1 + .07));
    searchCard(g, 510, 520, t, K.C1, 0);
    /* the ? between the two, from the click after "with?" */
    var qa = seg(t, K.C2 - .06, K.C2 + .06);
    if (qa > 0) qmark(g, 589, 1090, 130, CREAM, qa, .1 + .06 * Math.sin(t * 3), lerp(1.6, 1, eout(seg(t, K.C2 - .06, K.C2 + .14))));
  }

  /* =====================================================================================================
     ACT B: AFTER THE GYM (story, grab, low). A paper gym bag fills the lower stage; the phone drops onto it standing
     and gym grime pops onto its glass. GLASS? on "glass"; the spray bottle (GLASS CLEANER · EXAMPLE) slides in on "grab"
     and its trigger squeezes on "spray"; a mist puff hangs short of the glass. "But": the trigger stops, the bottle tips
     back, Apple's A8 lands in the clear top; it is underlined on the knock.
     ===================================================================================================== */
  var PB = { x: 330, y: 1074, s: .95, rot: -.015 }, BB = { x: 760, y: 1072, s: .95, rot: .02 };
  function gymPhone(t) {
    var f = eout(seg(t, K.phoneS - .12, K.phoneS + .26)), land = bump(t, K.phoneS + .26, .2);
    var o = orb(t, 9, 4, 21, .2);
    return { x: PB.x + o[0], y: lerp(PB.y - 760, PB.y, f) + 4 * land + o[1], s: PB.s, rot: PB.rot + .012 * lp(t, 13, .4) };
  }
  function gymBottle(t) {
    var inn = eout(seg(t, K.grabW - .14, K.grabW + .3)), tip = eio(seg(t, K.low - .02, K.low + .42));
    var o = orb(t, 3, 5, 19, .7);
    return { x: lerp(BB.x + 560, BB.x, inn) + o[0], y: BB.y + o[1], s: BB.s, rot: BB.rot + .04 * tip + .014 * lp(t, 12, .1) };
  }
  function gymScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t, palAt('gym', t)); return; }
    var E0 = S('gym').t0, ex = EXITING; if (t < E0 + .05) EXITING = true;
    var rise = eout(seg(t, E0 - .12, E0 + .45)), pk = 1 + .012 * sio(seg(t, K.low, K.hero)) * 0;
    g.save(); g.translate(510, 740); g.scale(pk, pk); g.translate(-510, -740);
    var P = gymPhone(t), land = bump(t, K.phoneS + .26, .2);
    quiet(function () {
      phoneP(g, P, { grime: seg(t, K.backS - .1, K.storyEnd + .3), refl: .3 + .05 * t, seed: 2 });
    }, t < E0 + .05 || seg(t, K.phoneS - .12, K.phoneS + .26) < 1);
    var bin = seg(t, K.grabW - .14, K.grabW + .3);
    if (bin > 0) quiet(function () {
      var B = gymBottle(t), sq = .7 * eio(seg(t, K.sprayG - .06, K.sprayG + .34));
      bottleP(g, B, { label: OURS.cleaner, tag: OURS.example, squeeze: sq, lpx: 58 });
      /* the mist hangs in the air short of the glass (BRIEF rule 6): it never reaches the phone */
      var nz = nozzleAt(B), mk = eout(seg(t, K.sprayG + .12, K.sprayG + .5)) * (1 - seg(t, K.lowEnd - .2, K.lowEnd + .2));
      mistP(g, nz[0] - 24, nz[1] + 4, mk, t, P.x + PW * P.s / 2 + 18);
    }, bin < 1 || (t > K.low - .02 && t < K.low + .45));
    g.restore();
    EXITING = ex;
    /* AFTER THE GYM · EXAMPLE (our example) from "Your"; GLASS? on "glass"; both peel on "But" */
    var na = seg(tq(t), K.story - .04, K.story + .04), nout = seg(t, K.low - .3, K.low - .12);
    if (na > 0 && nout < 1) quiet(function () { var k = eout(seg(t, K.story - .04, K.story + .2)); g.save(); peelT(g, 600, 640, eio(nout)); g.translate(0, -40 * (1 - k)); note(g, OURS.gym, 724, 560, 1, .04, 330); prop(g, 'gym note', 724 - 175, 560 - 85, 724 + 175, 560 + 85); g.restore(); }, na < 1 || nout > 0);
    var ga = seg(tq(t), K.glassG - .06, K.glassG + .02);
    if (ga > 0 && nout < 1) quiet(function () {
      var k = eout(seg(t, K.glassG - .06, K.glassG + .14)); g.save(); peelT(g, 140, 680, eio(nout));
      g.strokeStyle = CREAM; g.lineWidth = 5; g.lineCap = 'round'; g.globalAlpha *= ga; g.beginPath(); g.moveTo(250, 682); g.lineTo(280, 760); g.stroke(); g.globalAlpha /= ga;
      chip(g, OURS.glassQ, 232, 646, { px: 56, wt: 900, bg: CREAM, fg: INK, line: INK, lw: 4, r: 14, st: 'condensed', rot: -.04, s: lerp(1.25, 1, k), a: ga });
      prop(g, 'glass tag', 232 - 110, 646 - 40, 232 + 110, 646 + 40); g.restore();
    }, ga < 1 || nout > 0);
    /* Apple's A8 on "Apple", in the clear top of the stage; underlined on the knock in the pause */
    var ain = seg(t, K.low - .1, K.low + .16);
    PLATEDROP = true; quiet(function () { plateU(g, 100, 452, 820, SRC.a8, 46, SRC.by, 9851, ain, 0, [[0, 1, 28, eout(seg(t, K.KN - .02, K.KN + .2))]]); }, ain < 1); PLATEDROP = false;   /* Apple's sentence drops in like a shutter on "But" */
  }

  /* =====================================================================================================
     ACT C: APPLE'S LIST (hero, gently, openings, bleach). The packet takes the stage (720 px) with its full label; A1
     (the whole sentence) on "seventy"; the wipe pulls out of the torn corner on "alcohol wipe"; ON APPLE'S LIST stamps in
     the pause and pushes. "Wipe gently": the phone (its back, landscape) comes in and the wipe sweeps a clean band
     (EXTERIOR SURFACES). "Keep moisture out": the phone stands up, a loupe on its bottom edge, a drop crossed out on each
     opening (A4). "No bleach or hydrogen peroxide": two bottles rise, a cream ✕ each (A3); they fall onto the desk.
     ===================================================================================================== */
  var PKC = { x: 510, y: 1131, s: 1.15, rot: -.03 }, PKG = { x: 510, y: 940, s: .66, rot: -.02 }, HPX = 100;
  /* the packet: rises in, holds for the stamp, then shrinks into the top of the stage for "Wipe gently" (the stamp rides
     on it), and leaves left before the openings */
  function listPacket(t) {
    var E0 = S('list').t0, rise = eout(seg(t, E0 - .12, E0 + .5)), sh = eio(seg(t, K.gently + .35, K.gently + .75)), out = eio(seg(t, K.openings - .6, K.openings - .26));
    return { x: lerp(PKC.x, PKG.x, sh) - 760 * out + orb(t, 8, 8, 20, .3)[0], y: lerp(PKC.y + 440 * (1 - rise), PKG.y, sh) + orb(t, 8, 8, 20, .3)[1] * (1 - .8 * sh) , s: lerp(PKC.s * (1 + .10 * eout(seg(t, K.AN - .04, K.AN + 1.16))), PKG.s, sh), rot: lerp(PKC.rot, PKG.rot, sh) + .014 * lp(t, 12, .6) - .04 * out };
  }
  /* the phone: its back, landscape under the packet, then upright on the left for the openings, then out */
  function listPhone(t) {
    var inn = eout(seg(t, K.gently + .7, K.gently + 1.02)), tk = eio(seg(t, K.openings - .06, K.openings + .4)), out = eio(seg(t, K.bleach - .16, K.bleach + .2));
    return { x: lerp(lerp(510 + 760, 510, inn), 300, tk) - 640 * out + orb(t, 8, 7, 21, .8)[0], y: lerp(1254, 1086, tk) + orb(t, 8, lerp(5, 3, tk), 21, .8)[1], s: lerp(.76, .92, tk) - .16 * Math.sin(Math.PI * tk), rot: lerp(1.5708 - .03, -.02, tk) };
  }
  function sweepK(t) { return sio(seg(t, K.gently + 1.02, K.only + .25)); }
  var LP = [700, 1010], LR = 205;
  /* the openings on the loupe's magnified bottom edge (loupe-local x) and when each gets its drop and its ✕ */
  function openingsT() { return [{ x: -150, kind: 'mic', d: K.moisture - .04, x_: K.outO }, { x: 0, kind: 'port', d: K.outO, x_: K.every }, { x: 125, kind: 'spk', d: K.every - .06, x_: K.opening + .05 }]; }
  function loupeP(g, t, cx, cy, a, sc) {
    if (a <= 0) return;
    g.save(); g.translate(cx, cy); g.scale(sc, sc); g.globalAlpha *= clamp(a, 0, 1);
    prop(g, 'loupe', -LR - 14, -LR - 14, LR + 14, LR + 14);
    g.fillStyle = 'rgba(0,0,0,.4)'; el(g, 10, 14, LR + 14, LR + 14);
    g.fillStyle = '#c7ccd2'; el(g, 0, 0, LR + 14, LR + 14);
    g.save(); g.beginPath(); g.arc(0, 0, LR, 0, 6.283); g.clip();
    g.fillStyle = '#26303c'; g.fillRect(-LR, -LR, 2 * LR, 2 * LR);
    /* the phone's bottom edge, magnified: a dark rounded slab, its glass edge above */
    g.fillStyle = '#4a5260'; rr(g, -LR - 20, 20, 2 * LR + 40, 92, 30); g.fill();
    g.fillStyle = '#5b6474'; g.fillRect(-LR - 20, 20, 2 * LR + 40, 14);
    g.fillStyle = '#11151b'; rr(g, -44, 50, 88, 34, 17); g.fill();
    for (var i = 0; i < 5; i++) el(g, 92 + i * 17, 67, 6.5, 6.5);
    for (i = 0; i < 3; i++) el(g, -170 + i * 20, 67, 6, 6);
    openingsT().forEach(function (o) {
      var dk = seg(t, o.d - .04, o.d + .14), xk = seg(t, o.x_ - .04, o.x_ + .16), ox = o.x + (o.kind === 'spk' ? 34 : o.kind === 'mic' ? 20 : 0);
      if (dk > 0) {
        g.strokeStyle = CREAM; g.lineWidth = 6; g.beginPath(); g.arc(ox, 67, (o.kind === 'port' ? 66 : 50) * lerp(.6, 1, eout(dk)), 0, 6.283); g.stroke();
        dropP(g, ox, -50 - 14 * (1 - eout(dk)) + 4 * Math.sin(t * 3 + o.x), 40, dk);
        xMark(g, ox, -44, 96, xk);
      }
    });
    g.restore();
    g.strokeStyle = '#8b939d'; g.lineWidth = 10; g.beginPath(); g.arc(0, 0, LR + 4, 0, 6.283); g.stroke();
    g.restore();
  }
  function listScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t, TL); return; }
    var E0 = S('list').t0, ex = EXITING; if (t < E0 + .05) EXITING = true;
    /* the packet and its wipe; the stamp's push rides on the packet (heroStamp) */
    var Pk = listPacket(t), pull = eio(seg(t, K.wipeH - .25, K.wipeH + .35)), sfall = eio(seg(t, K.wipeHe + .18, K.wipeHe + .48)), pkOut = seg(t, K.openings - .6, K.openings - .26), sh = seg(t, K.gently + .35, K.gently + .75);
    if (pkOut < 1) quiet(function () {
      packetP(g, Pk, { label: 'full', out: pull > .05 });
      /* the native move: one long wipe sheet pulls out of the torn corner in an S along the packet's crimp, then drops
         to the desk before the stamp lands (it lies there with the discard pile) */
      if (sfall < 1) { var A = pkpt(Pk, 262, -196), B = pkpt(Pk, -200, -240), dy = 760 * sfall * sfall; g.save(); g.translate(0, dy); g.rotate(.0); wipeSheet(g, A, B, 84, pull, 8201); g.restore(); }
    }, t < E0 + .5 || pkOut > 0 || (pull > 0 && pull < 1) || (sfall > 0 && sfall < 1) || (sh > 0 && sh < 1));
    /* the phone: its back, landscape, the wipe sweeps a clean band; then it stands up for the openings, then leaves */
    var pin = seg(t, K.gently + .7, K.gently + 1.02), pout = seg(t, K.bleach - .16, K.bleach + .2);
    if ((pin > 0 || t >= K.gently) && pout < 1) quiet(function () {
      var P = listPhone(t), k = sweepK(t);
      phoneP(g, P, { back: true, band: k, smudge: 1, seed: 3 });
      /* the wipe pad: lifts off the packet, sweeps left → right in a slow arc over the middle of the back only */
      var padIn = eio(seg(t, K.gently + .55, K.gently + 1.0)), fall = eio(seg(t, K.openings - .08, K.openings + .26));
      if (fall < 1) {
        var src = [1180, 1020], px = lerp(src[0], P.x + P.s * lerp(-260, 18, k), padIn), py = lerp(src[1], P.y + 22 * Math.sin(k * 6.283), padIn);
        g.save(); g.globalAlpha *= seg(t, K.gently + .4, K.gently + .58); wipePad(g, px, py + 520 * fall * fall, 170, -.12 + .1 * Math.sin(k * 3.1) + .8 * fall, k); g.restore();
      }
    }, pin < 1 || pout > 0 || (t > K.openings - .08 && t < K.openings + .42));
    /* the loupe on the bottom edge */
    var la = seg(t, K.openings + .2, K.openings + .4), lout = eio(seg(t, K.bleach - .16, K.bleach + .2));
    if (la > 0 && lout < 1) quiet(function () {
      var P = listPhone(t);
      g.save(); g.globalAlpha *= la; g.strokeStyle = 'rgba(199,204,210,.7)'; g.lineWidth = 5; g.setLineDash([10, 8]);
      g.beginPath(); g.moveTo(P.x + 60, P.y + 320); g.lineTo(LP[0] + 600 * lout - 150, LP[1] + 140); g.stroke(); g.setLineDash([]); g.restore();
      loupeP(g, t, LP[0] + 600 * lout + orb(t, 7, 7, 19, .1)[0], LP[1] + orb(t, 7, 7, 19, .1)[1], la, lerp(.7, 1, eout(seg(t, K.openings + .2, K.openings + .5))));
    }, la < 1 || lout > 0);
    /* the two bottles rise together on "And", a cream ✕ on "bleach" and on "peroxide", they fall onto the desk on the slap */
    var jr = eout(seg(t, K.bleach - .12, K.bleach + .2)), fl = eio(seg(t, K.SL - .02, K.SL + .3));
    if (jr > 0 && fl < 1) quiet(function () {
      chemP(g, 300 - 40 * fl + orb(t, 8, 7, 20, .2)[0], 1136 + 520 * (1 - jr) + 560 * fl * fl + orb(t, 8, 7, 20, .2)[1], .95, -.02 - 1.3 * fl + .014 * lp(t, 13, .2), 'jug', OURS.bleach, seg(t, K.bleachW + .06, K.bleachW + .3), 'bleach bottle');
      chemP(g, 724 + 40 * fl + orb(t, 8, 7, 18, .65)[0], 1136 + 520 * (1 - jr) + 560 * fl * fl + orb(t, 8, 7, 18, .65)[1], .95, .02 + 1.3 * fl + .014 * lp(t, 11, .7), 'brown', OURS.perox, seg(t, K.peroxide + .1, K.peroxide + .34), 'peroxide bottle');
    }, jr < 1 || fl > 0);
    EXITING = ex;
    /* the plates: A8 carried over from the gym until "seventy" (the "unless…" that "Except a few" answers); A1 on "seventy"
       (GENTLY and EXTERIOR SURFACES underlined on the words); A3 + A4 (Apple's next two sentences, one clipping) from the
       turn to the openings, each underlined on its words */
    var a8out = seg(t, K.seventy - .2, K.seventy - .04);
    quiet(function () { plateU(g, 100, 452, 820, SRC.a8, 46, SRC.by, 9851, 1, a8out, [[0, 1, 28, 1]]); }, a8out > 0);
    var a1in = seg(t, K.seventy - .04, K.seventy + .2), a1out = seg(t, K.openings - .22, K.openings - .06);
    quiet(function () { plateU(g, 100, 452, 820, SRC.a1, 38, SRC.by, 9852, a1in, a1out, [[3, 15, 21, eout(seg(t, K.gentlyW - .02, K.gentlyW + .22))], [4, 0, 17, eout(seg(t, K.outside - .02, K.outside + .26))]]); }, a1in < 1 || a1out > 0);
    var a4in = seg(t, K.openings + .04, K.openings + .28);
    quiet(function () { plateU(g, 100, 446, 820, SRC.a34, 40, SRC.by, 9853, a4in, 0, [[2, 14, 25, eout(seg(t, K.moisture - .02, K.moisture + .22))], [3, 4, 12, eout(seg(t, K.opening - .02, K.opening + .22))], [1, 0, 6, eout(seg(t, K.bleachW - .02, K.bleachW + .2))], [1, 10, 27, eout(seg(t, K.hydrogen - .02, K.peroxide + .3))]]); }, a4in < 1);
  }
  /* the hero stamp: ON APPLE'S LIST across the packet's foot, inked in the pause, pushes 1.0 → 1.08 while the packet is
     full size, rides on the packet as it shrinks for "Wipe gently", and peels on "only" */
  function heroStamp(g, t) {
    if (t < K.AN || t >= K.PEEL + .2) return;
    var eo = eio(seg(t, K.PEEL, K.PEEL + .18));
    quiet(function () {
      var Pk = listPacket(t), sp = Pk.s / PKC.s, c = pkpt(Pk, 0, 160);
      g.save(); if (eo > 0) peelT(g, c[0] - 200, c[1] + 40, eo);
      g.translate(c[0], c[1]); g.scale(sp, sp); g.translate(-c[0], -c[1]);
      stamp(g, OURS.hero, c[0], c[1], t, K.AN, HPX, HOT, -.07, .7, '#f6efe2'); g.restore();
    }, t < K.AN + .1 || eo > 0);
  }

  /* =====================================================================================================
     ACT D: THE COATING (coating). A cut-paper section of the screen: the oil-repellent coating on the glass on the
     display. A10 (its second sentence, whole) on "cleaning"; the coating thins one notch on "down" (never to zero),
     a dashed line keeps where it was. No wipe and no bottle in this scene (BRIEF §5 risk 3).
     ===================================================================================================== */
  /* A10 on "Cleaning products" in the coat scene; it peels at the sort wipe (~28.9 s), before "Wipe to disinfect, then a damp cloth." (the rule it explains)
     and leaves with the end wipe */
  function a10(g, t, inn) { plateU(g, 100, 452, 820, SRC.a10, 40, SRC.by, 9855, inn, 0, [[0, 1, 18, eout(seg(t, K.cleaningC - .02, K.cleaningC + .3))], [1, 0, 18, eout(seg(t, K.abrasC - .02, K.abrasC + .3))], [2, 0, 8, eout(seg(t, K.down - .02, K.down + .24))]]); }
  function coatScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t, TC); return; }
    var E0 = S('coat').t0, ex = EXITING; if (t < E0 + .05) EXITING = true;
    var rise = eout(seg(t, E0 - .12, E0 + .45)), pk = 1 + .04 * sio(seg(t, E0, K.cloth + .2));
    var thin = .5 * eio(seg(t, K.wearC - .04, K.wearC + .22)) + .5 * eio(seg(t, K.down - .04, K.down + .22)), th = lerp(44, 24, thin), X0 = 120, X1 = 900, Y0 = 916;
    var oc = orb(t, 6, 5, 18, .4);
    g.save(); g.translate(510, 906); g.scale(pk, pk); g.translate(-510, -906); g.translate(oc[0], 420 * (1 - rise) + oc[1]); g.rotate(.004 * lp(t, 9, .3));
    quiet(function () {
      prop(g, 'glass section', X0, Y0 - 10, X1, 1400);
      g.fillStyle = 'rgba(0,0,0,.42)'; g.fillRect(X0 + 12, Y0 + 18, X1 - X0, 1400 - Y0 - 10);
      piece(g, [[X0, Y0 + 44], [X1, Y0 + 44], [X1, 1120], [X0, 1120]], '#9fc9cf', 8801, 2, 0);     /* the glass */
      g.save(); g.beginPath(); g.rect(X0, Y0 + 44, X1 - X0, 1120 - Y0 - 44); grainIn(g, X0, Y0 + 44, X1 - X0, 1120 - Y0 - 44, 8802, .8); g.restore();
      piece(g, [[X0, 1120], [X1, 1120], [X1, 1290], [X0, 1290]], '#1d2733', 8803, 2, 0);            /* the display */
      for (var i = 0; i < 26; i++) { g.fillStyle = ['#d68f7a', '#a9d6cf', '#8fb3d9'][i % 3]; g.fillRect(X0 + 20 + i * 29.5, 1150, 18, 26); }
      piece(g, [[X0, 1290], [X1, 1290], [X1, 1398], [X0, 1398]], '#4a5260', 8804, 2, 0);            /* the body */
      /* the coating: a cream band on the glass; it thins from the top on "down"; the dashed line is where it was */
      var ct = Y0 + 44 - th;
      g.fillStyle = '#f4ede0'; g.fillRect(X0, ct, X1 - X0, th);
      var gx = X0 + ((t * .32) % 1) * (X1 - X0 + 200) - 100;
      g.save(); g.beginPath(); g.rect(X0, ct, X1 - X0, th); g.clip(); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(gx, ct, 70, th); g.restore();
      { var dk = seg(t, E0 + .1, E0 + .5); g.strokeStyle = 'rgba(244,237,224,' + (.8 * dk) + ')'; g.lineWidth = 4; g.setLineDash([14, 10]); g.beginPath(); g.moveTo(X0, Y0 + 1); g.lineTo(X1, Y0 + 1); g.stroke(); g.setLineDash([]); }
      onprop(function () {
        txt(g, OURS.glass, X0 + 40, 1040, 48, INK, 'left', 900, DISP, 0, 1, 40, 'condensed');
        txt(g, OURS.disp, X0 + 40, 1236, 48, CREAM, 'left', 900, DISP, 0, 1, 40, 'condensed');
      });
    }, t < E0 + .5);
    g.restore();
    EXITING = ex;
    /* the label over the band, with a leader to it, once the section has settled */
    var la = seg(tq(t), E0 + .3, E0 + .38);
    if (la > 0) quiet(function () {
      g.save(); g.globalAlpha *= la; g.strokeStyle = CREAM; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(560, 872); g.lineTo(640, 916 + 22 * thin); g.stroke(); g.restore();
      chip2(g, OURS.coat, 400, 852, { px: 34, w: 300, bg: CREAM, line: INK, a: la, s: lerp(1.2, 1, eout(seg(t, E0 + .3, E0 + .5))) * (1 + .05 * bump(t, K.down, .3)), rot: -.012 });
    }, la < 1);
    a10(g, t, 1);
  }

  /* =====================================================================================================
     ACT E: CLEAN · DISINFECT (cloth). The page's two sections side by side: a folded cloth under CLEAN, the packet
     under DISINFECT; each section name inks on its word.
     ===================================================================================================== */
  function sortScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t, TO); return; }
    /* Apple's order (A5): the wipe disinfects, then a damp cloth. The whole act is laid out under the wipe (no
       entrances, so every label reads from the tear); the packet pulses on "Wipe", the arrow draws on "then", the cloth
       pulses on "damp cloth". A10 (the coating) never reaches this act. */
    var E0 = S('sort').t0, ex = EXITING; if (t < E0 + .05) EXITING = true;
    var pk = 1 + .03 * sio(seg(t, E0 - .3, K.end + .3));
    var hp = bump(t, K.wipeC - .04, .35) + bump(t, K.disinfect - .04, .35), hc = bump(t, K.dampC - .04, .35) + bump(t, K.clothW - .04, .35);
    g.save(); g.translate(510, 1100); g.scale(pk, pk); g.translate(-510, -1100);
    quiet(function () {
      var o1 = orb(t, 5, 6, 18, .6), o2 = orb(t, 5, 6, 20, .1);
      g.save(); g.translate(300, 1066); g.scale(1 + .04 * hp, 1 + .04 * hp); g.translate(-300, -1066); packetP(g, { x: 300 + o1[0], y: 1066 + o1[1], s: .56, rot: -.03 + .016 * lp(t, 11, .6) }, { label: 'full', name: 'packet' }); g.restore();
      g.save(); g.translate(722, 1066); g.scale(1 + .05 * hc, 1 + .05 * hc); g.translate(-722, -1066); clothP(g, 722 + o2[0], 1066 + o2[1], .86, .03 + .016 * lp(t, 12, .1)); g.restore();
      /* the arrow: packet → cloth, drawn on "then" */
      var ak = eout(seg(t, K.thenC - .06, K.thenC + .22));
      if (ak > 0) { var x0 = 480, x1 = lerp(480, 556, ak), y = 1066;
        g.save(); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x0 + 4, y - 9 + 6, x1 - x0, 18); g.fillStyle = CREAM; g.fillRect(x0, y - 9, x1 - x0, 18);
        poly(g, [[x1 - 6, y - 26], [x1 + 26, y], [x1 - 6, y + 26]]); g.fill(); g.restore(); }
    }, t < E0 + .05);
    g.restore();
    EXITING = ex;
    chip2(g, OURS.wipeRule, 300, 1318, { px: 44, w: 360, bg: CREAM, line: INK, a: 1, s: 1 + .04 * hp, rot: -.015 }); prop(g, 'wipe chip', 300 - 180, 1318 - 62, 300 + 180, 1318 + 62);
    chip2(g, OURS.cloth, 722, 1318, { px: 42, w: 360, bg: CREAM, line: INK, a: 1, s: 1 + .04 * hc, rot: .015 }); prop(g, 'cloth chip', 722 - 180, 1318 - 80, 722 + 180, 1318 + 80);
    card(g, SRC.dis, 300, 856, t, E0 - .5, null, 52, 380, K.disinfect, true);
    card(g, OURS.then, 722, 856, t, E0 - .5, null, 52, 300, K.thenC, true);
    plateU(g, 100, 452, 820, SRC.a5, 40, SRC.by, 9856, 1, 0, [[0, 7, 19, eout(seg(t, K.disinfect - .02, K.disinfect + .26))], [2, 0, 13, eout(seg(t, K.dampC - .02, K.dampC + .24))], [4, 1, 6, eout(seg(t, K.clothW - .02, K.clothW + .2))]]);
  }

  /* =====================================================================================================
     ACT F: THE END CARD (end). Frame 0's layout at rest (t = 0's pose), the end question as the big caption; the last
     frame but one swaps the question for frame 0's banner. No stamp, no chips.
     ===================================================================================================== */
  function endScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t - TEND, TS); return; }
    var E0 = S('endc').t0, ex = EXITING; if (t < E0 + .05) EXITING = true;
    quiet(function () { g.save(); g.translate(0, endOff(t)); drawA(g, poseA(t, eEnd(t))); g.restore(); }, t < E0 + .5);   /* rises in, glides back to frame 0's pose by 33.6 s, then only orbits */
    EXITING = ex;
    if (t >= K.SWAP) banner(g, 1, 0);
  }

  /* ---------- captions ---------- */
  var CAPGROUPS = { hook: [[3, 3]], ask: [[4, 4]], story: [[4, 4]], grab: [[2], [3, 3]], low: [[4, 3]], hero: [[3], [3, 3]], gently: [[2, 4]], openings: [[3, 3]], bleach: [[3, 3]], coating: [[2], [3, 3]], cloth: [[3], [4]], end: [[3, 2]] };
  var CAPS = [];
  VO.lines.forEach(function (l) {
    var G = CAPGROUPS[l.id]; if (!G) return; var i = 0;
    G.forEach(function (card0) { var n = card0.reduce(function (a, b) { return a + b; }, 0), ws = l.words.slice(i, i + n); i += n; CAPS.push({ id: l.id, t0: ws[0].t0, t1: ws[ws.length - 1].t1, words: ws, split: card0 }); });
    if (i !== l.words.length) throw new Error('caption groups for ' + l.id + ' cover ' + i + ' of ' + l.words.length + ' words');
  });
  var STRESS = [['hook', 'fine.'], ['ask', 'clean'], ['story', 'gym.'], ['grab', 'spray.'], ['low', "don't"], ['hero', 'wipe.'], ['gently', 'gently,'], ['openings', 'opening.'], ['bleach', 'bleach'], ['coating', 'down'], ['cloth', 'disinfect,'], ['cloth', 'cloth.']]
    .map(function (p) { return at(p[0], p[1]); });

  function stressed(w) { for (var i = 0; i < STRESS.length; i++) if (Math.abs(STRESS[i] - w.t0) < .02) return true; return false; }
  var CAPPX = 52, CAPMIN = 1e9;
  function capStart(c) { return c.id === 'end' ? Math.max(c.t0 - .04, S('endc').t0 - .1) : c.t0 - .04; }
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
  /* ---------- the desk, drawn over the wipes (so no wipe band is left on it), and its job: the discard pile. In act C
     whatever the page rules out falls off the stage onto the desk: the window spray as the packet comes in, the used
     wipe after the sweep, the bleach and the peroxide on the slap. No words on the desk (TikTok's caption sits there):
     the desk copies carry blank labels. ---------- */
  function fallK(t, a, d) { return eio(seg(t, a, a + (d || .32))); }
  function pileList(g, t) {
    var E0 = S('list').t0;
    var f1 = fallK(t, E0 - .02, .4);
    bottleP(g, { x: 360, y: lerp(1300, 1600, f1), s: .74, rot: lerp(.4, 1.48, f1) }, { name: 'desk bottle' });
    var f0 = fallK(t, K.wipeHe + .4, .24);
    var clr = eio(seg(t, K.SL - .5, K.SL - .1)), cx = 900 * clr;   /* the used wipe and pad are swept off the desk before the coat act */
    if (t > K.wipeHe + .4 && clr < 1) wipeSheet(g, [300 + cx, lerp(1380, 1508, f0)], [820 + cx, lerp(1400, 1528, f0)], 84, 1, 8203);
    var f2 = fallK(t, K.openings + .1, .3);
    if (t > K.openings + .1 && clr < 1) wipePad(g, 742 + cx, lerp(1380, 1540, f2), 190, lerp(.6, .22, f2), 1);
    var f3 = fallK(t, K.SL + .18, .26);
    if (t > K.SL + .18) {
      chemP(g, 600, lerp(1420, 1712, f3), .7, lerp(-1.1, -1.5, f3), 'jug', [], 0, 'desk jug');
      chemP(g, 750, lerp(1440, 1790, f3), .66, lerp(1.1, 1.52, f3), 'brown', [], 0, 'desk brown');
    }
  }
  /* a folded gym towel and a water bottle (no words) for the gym act's desk */
  function towelP(g, x, y, rot) {
    g.save(); g.translate(x, y); g.rotate(rot);
    g.fillStyle = 'rgba(0,0,0,.35)'; rr(g, -120 + 8, -62 + 12, 240, 124, 18); g.fill();
    piece(g, ptsRR(-120, -62, 240, 124, 18), '#e8e4da', 9901, 3, 0);
    g.fillStyle = '#5f9aa8'; g.fillRect(-120, -30, 240, 16); g.fillRect(-120, 18, 240, 16);
    g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 4; g.beginPath(); g.moveTo(-120, 0); g.lineTo(120, -4); g.stroke();
    g.restore();
  }
  function waterP(g, x, y, rot) {
    g.save(); g.translate(x, y); g.rotate(rot);
    g.fillStyle = 'rgba(0,0,0,.35)'; rr(g, -150 + 8, -46 + 12, 300, 92, 36); g.fill();
    piece(g, ptsRR(-150, -46, 300, 92, 36), '#a9c4d6', 9902, 2, 0);
    g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(-120, -30, 220, 12);
    g.fillStyle = '#e8e2d6'; g.fillRect(-40, -46, 70, 92);
    g.fillStyle = '#3c4654'; rr(g, 146, -26, 44, 52, 8); g.fill();
    g.restore();
  }
  function pileDraw(g, t, id) {
    /* act A and the end card: the dirty phone lies across the desk edge (frame 0's layout) */
    if (id === 'test') { deskPhoneA(g, poseA(t, eA(t))); return; }
    if (id === 'endc') { g.save(); g.translate(0, endOff(t)); deskPhoneA(g, poseA(t, eEnd(t))); g.restore(); return; }
    g.save(); g.beginPath(); g.rect(0, 1432, W, H); g.clip();
    if (id === 'gym') {
      /* the gym act: the bag, a towel and a water bottle on the desk */
      var ob = orb(t, 4, 3, 13, .4);
      waterP(g, 190, 1560, -.12);
      bagP(g, 520 + ob[0], 1600 + ob[1], .78, -.01 + .006 * lp(t, 9, .2));
      towelP(g, 846, 1540, .1);
    }
    else if (id === 'list') pileList(g, t);
    else if (id === 'coat' || id === 'sort') pileList(g, 1e4);   /* the discard pile stays on the desk */
    g.restore();
  }
  function deskPass(g, t, id) {
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    var ex = EXITING, nr = NOREC; EXITING = true; NOREC = true;
    g.save(); g.beginPath(); g.rect(0, 1400, W, H - 1400); g.clip();
    desk(g, t);
    g.save(); poly(g, FLOORP); g.clip(); g.drawImage(GRAIN, -150, -150); g.restore();
    g.restore();
    g.save(); g.beginPath(); g.rect(0, 1240, W, H); g.clip();
    if (WIPE) {
      /* the outgoing act's pile in its part of the frame, the incoming act's in the other */
      var oldBelow = WIPE.dir < 0;
      g.save(); g.beginPath(); if (oldBelow) g.rect(-10, WIPE.wy, W + 20, H); else g.rect(-10, -10, W + 20, WIPE.wy + 10); g.clip(); pileDraw(g, t, WIPE.from); g.restore();
      g.save(); g.beginPath(); if (oldBelow) g.rect(-10, -10, W + 20, WIPE.wy + 10); else g.rect(-10, WIPE.wy, W + 20, H); g.clip(); pileDraw(g, t, WIPE.id); g.restore();
    } else pileDraw(g, t, id);
    g.restore();
    EXITING = ex; NOREC = nr; g.restore();
  }
  /* ---------- the picture ---------- */
  var NOISE, SCENES = { testScene: testScene, gymScene: gymScene, listScene: listScene, coatScene: coatScene, sortScene: sortScene, endScene: endScene };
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
    var a = 'Apple says alcohol wipes are fine.', ap = fit(a, 62, 'semi-expanded', 800);
    g.fillStyle = CREAM; g.fillText(a, CX, 352);
    var b = 'Gently, on the outside only.', bp = fit(b, 50, 'condensed', 800);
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
  var GAIN = { t1: .0005, c1: .00074, c2: .0008, kn: .00062, an: .0007, w1: .00046, w2: .00049, w3: .00044, w4: .00044, w5: .00048 };   /* relative only: render.mjs peak-normalizes the stem; voiceover.py sets the voice from duck.smr_db against the room bed */
  var TYPE = { t1: 'tick', c1: 'click', c2: 'click', kn: 'knock', an: 'thump', w1: 'slap', w2: 'slap', w3: 'slap', w4: 'slap', w5: 'slap' };
  function initTimes() {
    /* each wipe gets a short paper slap as the tear starts (LESSONS #609: pushed directly, measured under the words) */
    /* on the tear's first frame, or just before it when the next line already speaks there (the meter reads the
       loudest 50 ms of the hit, voice included, so a wipe slap must never sit on a word) */
    WIPEH.forEach(function (n, i) { var Nx = SC[i + 1], h = Nx.t0 - Nx.tw + .01;
      VAD.forEach(function (v) { if (h + BODY.slap + .06 > v.t0 && h < v.t1 + .03) h = Math.min(h, v.t0 - BODY.slap - .07); });
      GT[n] = h; });   /* on the tear's first frame (the first two ride on the buzz that opens the same wipe) */
    Object.keys(TYPE).forEach(function (n) { if (GT[n] != null) EV.push({ t: +GT[n].toFixed(3), type: TYPE[n], g: GAIN[n], id: n, t1: +(GT[n] + BODY[TYPE[n]]).toFixed(3), under: WIPEH.indexOf(n) >= 0 || n === 'rp' || undefined }); });
    EV.sort(function (a, b) { return a.t - b.t; });
  }

  function render(t, samples, shutter, fps) {
    t = clamp(t, 0, DUR); samples = samples || 1;
    if (t > TEND - 1.5 / (fps || 30)) t = 0;   /* the last frame is frame 0 itself (the banner swap is already in): the loop seam is exact */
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
      /* its own sound, unlike every slap: a low wooden thunk that drops in pitch, then the ink press (a held, rubbery
         1.2–2.6 kHz squeeze with a slow attack) */
      var o = osc('sine', 120, t, t + .26, 1, [[t, 0], [t + .006, 1.6 * g], [t + .09, .9 * g], [t + .25, 0]], .05); o.frequency.exponentialRampToValueAtTime(52, t + .24);
      osc('triangle', 240, t, t + .12, 1, [[t, 0], [t + .004, .7 * g], [t + .1, 0]], .03);
      [[1250, .9, 1], [1800, 1.0, .9], [2600, 1.3, .55]].forEach(function (b) { bandEnv(t + .09, .2, b[0], b[1], [[0, 0], [.018, 4.4 * g * b[2]], [.12, 4.0 * g * b[2]], [.18, 0]], .04); });
    }
    /* the icon lands in the can: a paper thud (a soft low body, a dull 400–900 Hz board knock, a little paper) */
    function thudS(t, g) {
      var o = osc('sine', 150, t, t + .16, 1, [[t, 0], [t + .006, .9 * g], [t + .07, .45 * g], [t + .155, 0]], .03); o.frequency.exponentialRampToValueAtTime(75, t + .15);
      bandEnv(t, .15, 520, .9, [[0, 0], [.003, 7 * g], [.05, 3.5 * g], [.145, 0]], .03);
      bandEnv(t, .1, 900, 1.1, [[0, 0], [.002, 4 * g], [.04, 1.5 * g], [.09, 0]], .02);
      band(t + .002, .05, 1700, 1, 2.2 * g, .001, .02);
    }
    function paperHit(t, g) { band(t, .035, 1300, 1.1, 4.2 * g, .0008, .01); band(t + .004, .03, 2200, 1.3, 3.6 * g, .0008, .01); band(t + .009, .022, 2900, 1.6, 2.2 * g, .0008, .01); }
    function ripS(t, g) { g = g || 1; var tk = t; for (var k = 0; k < 7; k++) { band(tk, .022, 2400 + 600 * (k % 3), 1.4, 3.2 * g * (1 - k / 9), .0008, .01); tk += .024; } band(t, .18, 1500, .6, 1.4 * g, .02, .04); }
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
      else if (e.type === 'rip') ripS(e.t, e.g);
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
  var HOLD = { t0: K.AN, t1: K.PEEL };
  SC.forEach(function (s, i) { s.t1 = i + 1 < SC.length ? SC[i + 1].t0 : DUR; });
  SHOTS = SC.map(function (s) { return { id: s.id, name: s.name, t0: s.t0, t1: s.t1 }; });
  window.FILM = { POSTERPX: function () { return POSTERPX; }, bare: function () { ctx.setTransform(1, 0, 0, 1, 0, 0); stage(ctx); }, W: W, H: H, DUR: DUR, TEND: TEND, POSTER: Math.round((K.AN + .8) * 30) / 30 + 1 / 60, SLUG: 'cleanphone', SHOTS: SHOTS, init: init, render: render, frame: frame, LIVE: LIVE, K: K, GT: GT, HOLD: HOLD, SC: SC, CAPMIN: function () { return CAPMIN; } };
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

