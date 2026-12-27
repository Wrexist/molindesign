/* "Your phone isn't sparking gas pumps." — Factory #56 (gaspump) on Tech, explained, after ../sellphone/ (#55).
   A vertical explainer written in code, narrated first and cut to the voice: every visual beat is keyed to a word time
   from vo/vo.js (window.VO, written by tools/voiceover.py) with at(id, word). Pure function of t.
   Contract: window.FILM, DUR, render(t), READY, EV, TEXTS(t), SCORE(ctx).
   All cut paper, no faces: a paper phone, a paper car seat, a paper gas pump and car, a paper hand, amber static bolts,
   one coral spark and paper flame; PEI's December 1999 report re-created (RE-CREATED, PEI REPORT · DEC 1999), PEI's 2010
   tally, the Florida fire-code sign wording, Apple's and Google's safety guides on clippings. No logo, no brand.
   The native move: the charge. Bolts collect round whoever sits in the car, ride with the hand, and leave in one coral
   spark at the fill opening; at "metal" the same bolts drain down the car body with no spark.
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
  var BODY = { swish: .1, rip: .2, thud: .16, print2: .2, thump: .3, knock: .14, slap: .1, pop: .12, tick: .05, click: .06, print: .3, snip: .08 };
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
     THE SOURCES' STRINGS (one block, so a correction is one edit). BRIEF.md §3a, read 2026-12-26 (curl, HTTP 200):
       P = PEI "Stop Static Campaign"; R = PEI "Fires at Refueling Sites That Appear To Be Static Related – Summary",
       March 2010 (incident 3, "12-99"); F = the Florida Fire Prevention Code sign wording as Palm Beach County Fire
       Rescue prints it; A = Apple "Important safety information for iPhone"; G = Google Pixel 11 safety guide.
     Every quoted string is word for word (upper-cased for the paper type; line breaks only where the paper wraps;
     "…" at every cut). Our labels: OURS.
     ===================================================================================================== */
  var SRC = {
    r7: ['“STARTED FUELING.', 'RETURNED TO CAR', 'TO WRITE A CHECK.', '…WHEN SHE TOUCHED', 'THE NOZZLE…”'],   /* cut before "a flash fire followed" (the flame and the voice carry it), so the card can leave as the general static line starts */
    p3: ['“…DRAG YOUR FEET', 'ON THE CARPET…”'], p3by: 'PEI',   /* P3 cut: "…the same thing that shocks you after you drag your feet on the carpet…" */   /* R7, cut: "…" for "Returned to the fueling site to stop fueling at $7.00." */
    rtitle: ['“FIRES AT REFUELING', 'SITES THAT APPEAR', 'TO BE STATIC', 'RELATED”'],     /* R's title */
    rby: ['PEI REPORT · MARCH 2010'],
    f18: ['“DO NOT RE-ENTER YOUR', 'VEHICLE WHILE GASOLINE', 'IS PUMPING.”'],          /* F18, whole */
    f17: ['“…TOUCHING A METAL', 'SURFACE AWAY FROM', 'THE NOZZLE.”'],                  /* F17, cut */
    fby: ['FLORIDA FIRE CODE SIGN ·', 'PALM BEACH CO. FIRE RESCUE'],   /* only the source that printed these words */
    a20: ['“…OBEY ALL', 'SIGNS AND', 'INSTRUCTIONS.”'],                                  /* A20, its last sentence */
    aby: ['APPLE iPHONE', 'USER GUIDE'],
    g21: ['“DO NOT CHARGE,', 'USE, STORE, OR', 'TRANSPORT YOUR', 'DEVICE WHERE', 'FLAMMABLES OR', 'EXPLOSIVES ARE', 'STORED (E.G.,', 'IN GAS', 'STATIONS…)”'],   /* G21, its first sentence to the cut */
    gby: ['GOOGLE PIXEL 11', 'SAFETY GUIDE'],
    pei: 'PEI: NO PHONE FIRE DOCUMENTED', peiby: 'PETROLEUM EQUIPMENT INSTITUTE'   /* P1 as the BRIEF words it */
  };
  var OURS = {
    head: ['PHONE', 'OR YOU?'], query: ['CAN A CELL PHONE', 'CAUSE A FIRE AT', 'A GAS STATION'], recreated: 'RE-CREATED',
    phone: 'PHONE', you: 'YOU', note: ['PEI REPORT', 'DEC 1999'], rare: 'RARE · API',
    n87: '87 OF 176', fires: 'FIRES', scope: 'APPEAR STATIC-RELATED · PEI REPORT, 2010', tally: ['87 OF 176'], tallyby: 'PEI 2010', dec: 'DEC 1999', away: ['AWAY FROM', 'THE NOZZLE'], cond: ['GOT BACK IN, THEN', 'TOUCHED THE NOZZLE'], hero: 'DON’T GET\nBACK IN'
  };

  var K = {
    hook: start('hook'), sparkH: at('hook', 'sparking'), hookEnd: lend('hook'),
    ask: start('ask'), firesA: at('ask', 'fires?'), askEnd: lend('ask'),
    story: start('story'), dec: at('story', 'December'), woman: at('story', 'woman'), pumpsS: at('story', 'pumps'), storyEnd: lend('story'),
    back: start('back'), backB: at('back', 'back'), inB: at('back', 'in'), write: at('back', 'write'), check: at('back', 'check.'), backEnd: lend('back'),
    touch: start('touch'), walks: at('touch', 'walks'), touches: at('touch', 'touches'), nozzleT: at('touch', 'nozzle.'), touchEnd: lend('touch'),
    flash: start('flash'), flashW: at('flash', 'flash'), fire: at('flash', 'fire'), follows: at('flash', 'follows.'), flashEnd: lend('flash'),
    stat: start('static'), backS: at('static', 'back'), inS: at('static', 'in'), charge: at('static', 'charge'), staticW: at('static', 'static.'), staticEnd: lend('static'),
    half: start('half'), one: at('half', 'one'), report: at('half', 'report,'), nearly: at('half', 'nearly'), halfW: at('half', 'half'), went: at('half', 'went'), that: at('half', 'that.'), halfEnd: lend('half'),
    hero: start('hero'), dont: at('hero', "don't"), backH: at('hero', 'back'), inH: at('hero', 'in.'), heroEnd: lend('hero'),
    hero2: start('hero2'), notH: at('hero2', 'Not'), pumpsH: at('hero2', 'pumps.'), hero2End: lend('hero2'),
    metal: start('metal'), doW: at('metal', 'do,'), touchM: at('metal', 'touch'), metalW: at('metal', 'metal'), away: at('metal', 'away'), nozzleM: at('metal', 'nozzle.'), metalEnd: lend('metal'),
    signs: start('signs'), phoneS: at('signs', 'phone'), manuals: at('signs', 'manuals'), obey: at('signs', 'obey'), signsW: at('signs', 'signs.'), signsEnd: lend('signs'),
    end: start('end'), endEnd: lend('end')
  };
  K.SWAP = Math.round(DUR * 30) / 30 - 2.5 / 30;
  function vEnd(t) { var b = t; VAD.forEach(function (v) { if (v.t0 <= t + .05 && v.t1 > b) b = v.t1; }); return b; }   /* the heard end of the voiced span holding t */
  K.ZOUT = Math.max(K.went + 2.92, vEnd(K.heroEnd) + .1);  /* the forecourt grows back once the tally's condition has read (went + .14 + 2.57 s + margin) */
  (function () {
    placeV('c1', 'click', Math.max(K.hookEnd + .06, 2.33), Math.max(K.hookEnd + .06, 2.31), K.ask - .1);                 /* the search bar lands */
    placeV('t1', 'tick', vEnd(K.backEnd) + .05, vEnd(K.backEnd) + .04, K.touch - .1);      /* a bolt stacks while she writes */
    placeV('sp', 'snip', vEnd(K.touchEnd) + .05, vEnd(K.touchEnd) + .04, K.flash - .12);   /* the spark at the nozzle */
    placeV('th', 'thud', vEnd(K.flashEnd) + .05, vEnd(K.flashEnd) + .04, K.stat - .25);     /* the low point: the flame bursts */
    placeV('sw', 'swish', vEnd(K.staticEnd) + .05, vEnd(K.staticEnd) + .04, K.half - .12);  /* the forecourt shrinks to the tally */
    placeV('t2', 'tick', vEnd(K.halfEnd) + .13, vEnd(K.halfEnd) + .12, K.hero - .12);       /* the legend is underlined */
    placeV('an', 'thump', K.ZOUT + .31, K.ZOUT + .3, K.hero2 - .1);     /* the hero stamp, once the car is back, before "Not while it pumps" */
    placeV('t3', 'tick', vEnd(K.metalEnd) + .05, vEnd(K.metalEnd) + .04, K.signs - .12);    /* the charge reaches zero */
  })();
  function gt(n, d) { return GT[n] != null ? GT[n] : d; }
  K.SPK = gt('sp', K.touchEnd + .3); K.C1 = gt('c1', K.hookEnd + .4); K.T1 = gt('t1', K.backEnd + .3); K.TH = gt('th', K.flashEnd + .4); K.SW = gt('sw', K.staticEnd + .4);
  K.T2 = gt('t2', K.halfEnd + .3); K.AN = gt('an', K.heroEnd + .4); K.T3 = gt('t3', K.metalEnd + .4);
  K.PEEL = K.metal - .4;                                   /* the stamp peels here, gone before the metal caption */
  K.SB = Math.max(K.hookEnd + .04, 2.29);                                 /* the search bar lands as the hook's last word ends */
  K.ZIN = K.SW - .02;                                      /* the forecourt shrinks to the thumbnail (C) */
  K.EOUT = K.phoneS - .02;                                 /* the forecourt slides out, the phone slides in (E) */
  var TEND = Math.round(DUR * 30) / 30;
  var WIPEH = ['w1', 'w2'];
  var SC = [
    { id: 'test', fn: 'testScene', name: 'What sparks it?', t0: 0 },
    { id: 'court', fn: 'courtScene', name: 'December 1999', t0: K.story + .16, tw: .3 },
    { id: 'endc', fn: 'endScene', name: 'Phone or you?', t0: K.end + .1, tw: .26 }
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
    if (Math.abs(m.b) > .01) { for (var i = 0; i < 12; i++) PROPS.push({ name: name, sc: CURSC, b: xbox(g, lerp(x0, x1, i / 12), y0, lerp(x0, x1, (i + 1) / 12), y1) }); return; }
    PROPS.push({ name: name, sc: CURSC, b: xbox(g, x0, y0, x1, y1) });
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
  var PEELDIR = 1;
  function peelT(g, x0, y1, eo) { g.translate(x0, y1); g.rotate(-.08 * eo * PEELDIR); g.translate(-x0, -y1); g.translate(-70 * eo * PEELDIR, 50 * eo); g.globalAlpha *= 1 - eo; }
  function quiet(fn, cond) { var ex = EXITING; if (cond) EXITING = true; fn(); EXITING = ex; }

  /* ---------- the rubber stamp: worn ink (seeded speckle), slammed; condensed caps ---------- */
  var STEX = {};
  function stampTex(text, col, px, speck, fill, tall) {
    tall = tall || 0;
    speck = speck == null ? 1 : speck;
    var key = text + col + px + speck + (fill || '') + tall; if (STEX[key]) return STEX[key];
    var m = mk(4, 4).getContext('2d'); font(m, px, 900, DISP, 'extra-condensed'); ls(m, 2);
    var TL = text.split('\n'), lw = Math.max.apply(null, TL.map(function (s) { return m.measureText(s).width; })), pad = px * .3, h = px * (1.05 * TL.length + .2 + tall), w = lw + pad * 2, c = mk(Math.ceil(w + 16), Math.ceil(h + 16)), g = c.getContext('2d');
    g.translate(8, 8); g.strokeStyle = col; g.fillStyle = col;
    g.lineWidth = Math.max(4, px * .085); rr(g, 2, 2, w - 4, h - 4, px * .14); g.stroke();
    g.lineWidth = Math.max(2, px * .03); rr(g, px * .14, px * .14, w - px * .28, h - px * .28, px * .08); g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'middle'; font(g, px, 900, DISP, 'extra-condensed'); ls(g, 2); TL.forEach(function (s, i) { g.fillText(s, w / 2, h / 2 + px * .05 + (i - (TL.length - 1) / 2) * px * (1.02 + tall * .5)); });
    var r = mulberry(strHash(key)), n = Math.floor(w * h / 140 * speck);
    g.globalCompositeOperation = 'destination-out';
    for (var i = 0; i < n; i++) { g.globalAlpha = .3 + r() * .6; g.beginPath(); g.arc(r() * w, r() * h, .6 + r() * 1.7, 0, 6.283); g.fill(); }
    if (fill) { g.globalAlpha = 1; g.globalCompositeOperation = 'destination-over'; g.fillStyle = fill; rr(g, 2, 2, w - 4, h - 4, px * .14); g.fill(); }   /* opaque paper under the worn ink: a screenshot keeps it legible */
    c.w = w + 16; c.h = h + 16; c.lines = TL; c.px = px; STEX[key] = c; return c;
  }
  function stamp(g, text, x, y, t, t0, px, col, rot, speck, fill, tall) {
    if (t < t0) return;
    var c = stampTex(text, col, px, speck, fill, tall);
    var k = eout(seg(t, t0, t0 + .1)), s = lerp(1.3, 1, k);
    g.save(); g.translate(x, y); g.rotate(rot == null ? -.05 : rot); g.scale(s, s);
    var oldP = ONPROP; ONPROP = true;
    if (k >= 1) recBox(g, -c.w / 2, -c.h / 2, c.w / 2, c.h / 2, text.replace(/\n/g, ' '));
    c.lines.forEach(function (s2, i) { var ly = (i - (c.lines.length - 1) / 2) * c.px * (1.02 + (tall || 0) * .5); seen(g, s2.replace(/\s*≠\s*/g, ''), xbox(g, -c.w / 2, ly - c.px * .55, c.w / 2, ly + c.px * .55)); });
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
    if (ei < 1) { if (PLATEDROP) { g.translate(0, -620 * (1 - ei)); g.globalAlpha *= seg(ei, 0, .25); } else { g.translate(110 * PLATEDIR * (1 - ei), 0); g.globalAlpha *= seg(ei, 0, .7); } EXITING = true; }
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
    if (ei < 1) { if (PLATEDROP) { g.translate(0, -620 * (1 - ei)); g.globalAlpha *= seg(ei, 0, .25); } else { g.translate(110 * PLATEDIR * (1 - ei), 0); g.globalAlpha *= seg(ei, 0, .7); } EXITING = true; }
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
    if (ei < 1) { if (PLATEDROP) { g.translate(0, -620 * (1 - ei)); g.globalAlpha *= seg(ei, 0, .25); } else { g.translate(110 * PLATEDIR * (1 - ei), 0); g.globalAlpha *= seg(ei, 0, .7); } EXITING = true; }
    if (eo > 0) { EXITING = true; peelT(g, x0, y0 + h, eo); }
    sheet(g, x0, y0, x0 + w, y0 + h, seed, PAPER, 'plate');
    onprop(function () {
      lines.forEach(function (L, i) {
        var y = y0 + 22 + lh * (i + .5);
        txt(g, L, x0 + 24, y, px, INK, 'left', 900, DISP, w - 48, 1, px >= 48 ? 46 : Math.min(px, 30), 'condensed');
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
  var PLATEDROP = false, PLATEDIR = 1;
  function plateU(g, x0, y0, w, lines, px, credit, seed, inn, out, uls) {
    var h = plate(g, x0, y0, w, lines, px, credit, seed, inn, out);
    if (!h || !uls) return h;
    var eo = eio(clamp(out, 0, 1)), ei = eout(clamp(inn, 0, 1)), lh = px * 1.12;
    g.save(); if (ei < 1) { if (PLATEDROP) { g.translate(0, -620 * (1 - ei)); g.globalAlpha *= seg(ei, 0, .25); } else { g.translate(110 * PLATEDIR * (1 - ei), 0); g.globalAlpha *= seg(ei, 0, .7); } } if (eo > 0) peelT(g, x0, y0 + h, eo);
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
     THE PROPS. All cut paper; seeded jitter; loop-periodic life only. No brand or logo on anything, no faces.
     ===================================================================================================== */
  var AMBER = '#f3c34a', AMBER2 = '#b8861e', CARC = '#c9584a', CARC2 = '#9e3f35', GLASS = '#8fa9bd', TIRE = '#1c1f25';
  /* a plate with its own credit size (the long fire-code credit needs 34 px) and lines that can print one by one:
     lines = [{s, a}] or strings; credit = [lines]; returns its height */
  function plate2(g, x0, y0, w, lines, px, credit, cpx, seed, inn, out, uls, gapAt) {
    if (inn <= 0 || out >= 1) return 0;
    var ex0 = EXITING, lh = px * 1.12, nl = lines.length, gp = gapAt != null ? 16 : 0, th = credit.length * (cpx + 8) + 18, h = 22 + nl * lh + gp + 14 + th + 14;
    var ei = eout(clamp(inn, 0, 1)), eo = eio(clamp(out, 0, 1));
    g.save();
    if (ei < 1) { if (PLATEDROP) { g.translate(0, -620 * (1 - ei)); g.globalAlpha *= seg(ei, 0, .25); } else { g.translate(110 * PLATEDIR * (1 - ei), 0); g.globalAlpha *= seg(ei, 0, .7); } EXITING = true; }
    if (eo > 0) { EXITING = true; peelT(g, x0, y0 + h, eo); }
    sheet(g, x0, y0, x0 + w, y0 + h, seed, PAPER, 'plate');
    onprop(function () {
      lines.forEach(function (L, i) {
        var s = typeof L === 'string' ? L : L.s, a = typeof L === 'string' ? 1 : L.a; if (a <= 0) return;
        var y = y0 + 22 + lh * (i + .5) + (gapAt != null && i >= gapAt ? gp : 0);
        var ex1 = EXITING; if (a < 1) EXITING = true;
        txt(g, s, x0 + 24 + 14 * (1 - a), y, px, INK, 'left', 900, DISP, w - 48, a, Math.min(px, 30), 'condensed');
        EXITING = ex1;
        (uls || []).forEach(function (ul) {
          if (ul[0] !== i || ul[3] <= 0) return;
          font(g, px, 900, DISP, 'condensed'); var full = g.measureText(s).width, sc = Math.min(1, (w - 48) / full);
          var ux0 = x0 + 24 + g.measureText(s.slice(0, ul[1])).width * sc, ux1 = x0 + 24 + g.measureText(s.slice(0, ul[2])).width * sc;
          g.save(); g.strokeStyle = INK; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(ux0, y + px * .52); g.lineTo(lerp(ux0, ux1, clamp(ul[3], 0, 1)), y + px * .52 + 2); g.stroke(); g.restore();
        });
      });
      if (gapAt != null) { g.fillStyle = 'rgba(33,29,38,.3)'; g.fillRect(x0 + 24, y0 + 22 + lh * gapAt + 4, w - 48, 3); }
      if (credit.length) {
        var ty = y0 + h - 14 - th;
        g.fillStyle = INK; rr(g, x0 + 14, ty, w - 28, th, 10); g.fill();
        credit.forEach(function (c, i) { txt(g, c, x0 + w / 2, ty + 9 + (cpx + 8) * (i + .5) + 2, cpx, CREAM, 'center', 900, DISP, w - 52, 1, 30, 'condensed'); });
      }
    });
    EXITING = ex0; g.restore();
    return h;
  }
  function plate2H(nl, px, nc, cpx, gap) { return 22 + nl * px * 1.12 + (gap ? 16 : 0) + 14 + nc * (cpx + 8) + 18 + 14; }

  /* a static bolt: an amber zigzag (local length ~ 70 px), outlined */
  function bolt(g, x, y, s, rot, a, col) {
    if (a <= 0) return;
    g.save(); g.translate(x, y); g.rotate(rot || 0); g.scale(s, s); g.globalAlpha *= clamp(a, 0, 1);
    var P = [[-6, -36], [16, -36], [4, -8], [18, -8], [-12, 36], [-2, 4], [-16, 4]];
    g.fillStyle = 'rgba(0,0,0,.35)'; poly(g, P.map(function (p) { return [p[0] + 4, p[1] + 6]; })); g.fill();
    g.fillStyle = col || AMBER; poly(g, P); g.fill();
    g.strokeStyle = col === HOT ? PIN2 : AMBER2; g.lineWidth = 3; g.lineJoin = 'round'; poly(g, P); g.stroke();
    g.restore();
  }
  /* the generic paper phone (round punch-hole, no logo). mode 'bars': four signal bars cycling; 'manual': a paper page */
  var PW = 400, PH = 706;
  function phoneG(g, P, o) {
    o = o || {};
    g.save(); g.translate(P.x, P.y); g.rotate(P.rot || 0); g.scale(P.s, P.s);
    g.fillStyle = '#3a414c'; rr(g, PW / 2 - 6, -200, 16, 90, 6); g.fill();
    g.fillStyle = 'rgba(0,0,0,.42)'; rr(g, -PW / 2 + 12, -PH / 2 + 16, PW, PH, 56); g.fill();
    g.fillStyle = o.bright ? '#3c4350' : '#2a2f38'; rr(g, -PW / 2, -PH / 2, PW, PH, 56); g.fill();
    rr(g, -PW / 2, -PH / 2, PW, PH, 56); grainIn(g, -PW / 2, -PH / 2, PW, PH, 9601 + (o.seed || 0), .8);
    g.strokeStyle = 'rgba(244,237,224,.35)'; g.lineWidth = 4; rr(g, -PW / 2, -PH / 2, PW, PH, 56); g.stroke();
    if (!o.noprop) prop(g, o.name || 'phone', -PW / 2, -PH / 2, PW / 2 + 10, PH / 2);
    var sx0 = -PW / 2 + 16, sy0 = -PH / 2 + 16, sw0 = PW - 32, sh0 = PH - 32;
    g.fillStyle = o.bright ? '#2a3849' : '#1d2733'; rr(g, sx0, sy0, sw0, sh0, 42); g.fill();
    g.save(); rr(g, sx0, sy0, sw0, sh0, 42); g.clip();
    g.fillStyle = o.bright ? '#33475e' : '#243241'; poly(g, [[sx0, sy0 + 420], [sx0 + 180, sy0 + 330], [sx0 + sw0, sy0 + 400], [sx0 + sw0, sy0 + sh0], [sx0, sy0 + sh0]]); g.fill();
    var tt = o.tt == null ? CURT : o.tt;
    if (o.mode === 'arcs') {   /* frame 0: three coral signal arcs lighting in turn (same 1.2 s cycle as the seat's zigzag) */
      var cyA = ((tt / 1.2) % 1 + 1) % 1;
      g.lineCap = 'round';
      for (var ia = 0; ia < 3; ia++) { var on = Math.max(0, Math.sin(Math.PI * clamp(cyA * 1.6 - ia * .22, 0, 1))); g.strokeStyle = 'rgba(255,107,74,' + (.25 + .75 * on) + ')'; g.lineWidth = 26; g.beginPath(); g.arc(0, 90, 70 + ia * 62, -2.36, -.79); g.stroke(); }
      g.fillStyle = HOT; el(g, 0, 90, 22, 22);
    }
    if (o.mode === 'bars') {
      /* four signal bars that fill one by one, on a 1.2 s cycle (loop-periodic in tt) */
      var cyc = ((tt / 1.2) % 1 + 1) % 1, nb = o.still ? 3 : Math.floor(cyc * 5);
      for (var i = 0; i < 4; i++) { var bh = 50 + i * 46, bx = -105 + i * 70; g.fillStyle = i < nb ? CREAM : 'rgba(244,237,224,.2)'; rr(g, bx - 22, 60 - bh, 44, bh, 8); g.fill(); }
    }
    if (o.mode === 'manual' && o.man > 0) {
      var mk2 = eout(clamp(o.man, 0, 1));
      g.save(); g.translate(0, 300 * (1 - mk2)); g.globalAlpha *= clamp(o.man * 3, 0, 1);
      g.fillStyle = '#f5f1ea'; rr(g, sx0 + 26, sy0 + 70, sw0 - 52, sh0 - 120, 14); g.fill();
      for (var j = 0; j < 11; j++) { var yy = sy0 + 120 + j * 42; if (o.hl > 0 && (j === 4 || j === 5)) { g.fillStyle = 'rgba(169,214,207,' + (.9 * o.hl) + ')'; g.fillRect(sx0 + 44, yy - 14, (sw0 - 88) * (j === 5 ? .6 : 1) * clamp(o.hl * 1.5, 0, 1), 28); } scribble(g, sx0 + 50, yy, (sw0 - 110) * (j % 4 === 3 ? .55 : 1), 7100 + j, 4, '#7d756a'); }
      g.restore();
    }
    g.restore();
    g.fillStyle = '#050608'; el(g, 0, -PH / 2 + 38, 11, 11);
    if (o.label) onprop(function () { chip(g, o.label, 0, PH / 2 - 150, { px: 78, wt: 900, bg: CREAM, fg: INK, r: 14, st: 'extra-condensed', rot: -.02 }); });
    g.restore();
  }
  /* the car seat (frame 0's YOU): a paper bucket seat in side view, local about 380 × 620 centred; bolts crackle round it */
  function seatP(g, S, tt, o) {
    o = o || {};
    g.save(); g.translate(S.x, S.y); g.rotate(S.rot || 0); g.scale(S.s, S.s);
    prop(g, 'seat', -190, -310, 190, 310);
    var back = [[-150, -170], [-60, -200], [10, 120], [-90, 150]], head = ptsRR(-150, -300, 120, 100, 30), cush = ptsRR(-110, 110, 300, 90, 36), rail = [[-120, 220], [200, 220], [200, 250], [-120, 250]];
    g.save(); g.translate(-75, -10); g.rotate(-.24); g.translate(75, 10);
    piece(g, head.map(function (p) { return [p[0] + 30, p[1] + 20]; }), (o.bright ? '#8572ad' : '#6b5a8c'), 6401, 3, 6);
    g.fillStyle = (o.bright ? '#5d507c' : '#4a3f63'); g.fillRect(-90, -200, 14, 40); g.fillRect(-46, -200, 14, 40);
    piece(g, ptsRR(-160, -180, 170, 340, 50), (o.bright ? '#8572ad' : '#6b5a8c'), 6402, 3, 8);
    g.fillStyle = 'rgba(255,255,255,.12)'; rr(g, -140, -160, 34, 290, 16); g.fill();
    g.strokeStyle = 'rgba(30,24,44,.4)'; g.lineWidth = 5; for (var i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-150, -110 + i * 70); g.lineTo(0, -110 + i * 70); g.stroke(); }
    g.restore();
    piece(g, cush, (o.bright ? '#76649e' : '#5d4e7c'), 6403, 3, 8);
    g.fillStyle = 'rgba(255,255,255,.1)'; rr(g, -96, 118, 270, 18, 9); g.fill();
    piece(g, rail, (o.bright ? '#3c4350' : '#2a2f38'), 6404, 2, 4);
    g.fillStyle = (o.bright ? '#3c4350' : '#2a2f38'); g.fillRect(-80, 250, 18, 50); g.fillRect(150, 250, 18, 50);
    /* friction lines on the cushion and bolts round the seat, on loop-periodic cycles of tt */
    var B = [[-170, -250, -.3], [60, -170, .4], [130, -40, .2], [-200, 40, -.5], [170, 90, .5], [-30, -320, .1]];
    if (o.zig) {   /* frame 0: one coral zigzag on the seat back, pulsing on the phone arcs' cycle */
      var cyZ = ((tt / 1.2) % 1 + 1) % 1, kz = .6 + .4 * Math.sin(Math.PI * clamp(cyZ * 1.3, 0, 1));
      g.save(); g.translate(110, -150); g.rotate(.2); g.scale(2.2 * kz, 2.2 * kz); g.fillStyle = HOT; poly(g, [[-6, -36], [16, -36], [4, -8], [18, -8], [-12, 36], [-2, 4], [-16, 4]]); g.fill(); g.strokeStyle = PIN2; g.lineWidth = 2; g.stroke(); g.restore();
    }
    if (!o.calm) B.forEach(function (b, k) { var ph = ((tt / .9 + k * .37) % 1 + 1) % 1, a = Math.min(1, ph * 6, (1 - ph) * 3); bolt(g, b[0] + 6 * Math.sin(ph * 6.28), b[1] - 14 * ph, 1.1, b[2] + .2 * ph, a); });
    g.strokeStyle = 'rgba(244,237,224,.55)'; g.lineWidth = 4; g.lineCap = 'round';
    for (var j = 0; j < (o.calm ? 0 : 3); j++) { var ph2 = ((tt / .7 + j * .33) % 1 + 1) % 1, xx = -60 + 70 * j + 40 * ph2; g.globalAlpha = Math.sin(Math.PI * ph2); g.beginPath(); g.moveTo(xx, 100); g.lineTo(xx + 40, 100); g.stroke(); }
    g.globalAlpha = 1;
    if (o.label) onprop(function () { chip(g, o.label, -70, -30, { px: 96, wt: 900, bg: CREAM, fg: INK, r: 14, st: 'extra-condensed', rot: .03 }); });
    g.restore();
  }

  /* ---------- the forecourt: the pump (left) and the car (right); every position in frame coordinates at zoom 1 ---------- */
  var PX0 = 100, PY0 = 640, PWD = 330, PHT = 780;
  var CARO = [925, 1420];                                  /* the car is drawn from its bottom-right corner (the push anchor) */
  var HOSE0 = [PX0 + PWD - 4, 1010], HOLSTER = [PX0 + PWD - 18, 975];
  function L2G(p, ps) { return [CARO[0] + p[0] * ps, CARO[1] + p[1] * ps]; }
  var FILL = [-403, -283];                                  /* the fill opening, car-local */
  var DOORH = [-195, -50], ROOFP = [-232, -480], DOORP = [-122, -265];
  function pumpP(g, t, o) {
    o = o || {};
    var x0 = PX0, y0 = PY0, w = PWD, h = PHT;
    prop(g, 'pump', x0, y0, x0 + w, y0 + h);
    g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x0 + 12, y0 + 16, w, h - 16);
    piece(g, ptsRR(x0, y0, w, h, 22), '#4f6e8a', 6501, 2.5, 0);
    g.save(); rr(g, x0, y0, w, h, 22); grainIn(g, x0, y0, w, h, 6502, .8); g.restore();
    piece(g, ptsRR(x0 - 10, y0 - 6, w + 20, 70, 14), CREAM, 6503, 2, 0);
    g.fillStyle = '#c9584a'; g.fillRect(x0 - 10, y0 + 50, w + 20, 10);
    /* the display: dark glass, the dollar figure rolls while it pumps (decoration, not a read) */
    g.fillStyle = '#16202b'; rr(g, x0 + 34, y0 + 100, w - 68, 130, 14); g.fill();
    g.strokeStyle = 'rgba(244,237,224,.3)'; g.lineWidth = 3; rr(g, x0 + 34, y0 + 100, w - 68, 130, 14); g.stroke();
    var nr = NOREC; NOREC = true;
    onprop(function () {
      var v = o.amount || 0, s = '$' + v.toFixed(2);
      txt(g, s, x0 + w / 2, y0 + 168, 74, '#ffd98a', 'center', 800, MONO, w - 90, 1, 40);
    });
    NOREC = nr;
    /* the fine-print panel and the grade buttons */
    g.fillStyle = '#e9e1d2'; rr(g, x0 + 34, y0 + 262, w - 68, 200, 12); g.fill();
    for (var i = 0; i < 5; i++) scribble(g, x0 + 54, y0 + 296 + i * 34, (w - 120) * (i === 4 ? .6 : 1), 6510 + i, 4, '#8a8276');
    for (var j = 0; j < 3; j++) { g.fillStyle = ['#3f7478', '#7a6347', '#6b5a8c'][j]; rr(g, x0 + 44 + j * 86, y0 + 490, 70, 54, 10); g.fill(); g.fillStyle = 'rgba(255,255,255,.18)'; rr(g, x0 + 50 + j * 86, y0 + 494, 58, 14, 6); g.fill(); }
    /* the holster on the right side */
    g.fillStyle = '#2a2f38'; rr(g, x0 + w - 40, y0 + 300, 30, 80, 8); g.fill();
    g.fillStyle = '#39404b'; g.fillRect(x0, y0 + h - 70, w, 70);
    g.restore && 0;
  }
  /* the hose: a heavy dark curve from the pump's side to the nozzle's back */
  function hoseP(g, a, b, sag) {
    g.save(); g.lineCap = 'round';
    var c1 = [a[0] + 40, a[1] + sag], c2 = [b[0] - 60, b[1] + sag * .6];
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 22; g.beginPath(); g.moveTo(a[0] + 5, a[1] + 8); g.bezierCurveTo(c1[0] + 5, c1[1] + 8, c2[0] + 5, c2[1] + 8, b[0] + 5, b[1] + 8); g.stroke();
    g.strokeStyle = '#20242b'; g.lineWidth = 18; g.beginPath(); g.moveTo(a[0], a[1]); g.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], b[0], b[1]); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 4; g.beginPath(); g.moveTo(a[0], a[1] - 5); g.bezierCurveTo(c1[0], c1[1] - 5, c2[0], c2[1] - 5, b[0], b[1] - 5); g.stroke();
    g.restore();
  }
  /* the nozzle: spout tip at (x, y), handle behind it up-left; rot turns it */
  function nozzleP(g, x, y, rot, s) {
    g.save(); g.translate(x, y); g.rotate(rot || 0); g.scale(s || 1, s || 1);
    g.fillStyle = 'rgba(0,0,0,.35)'; poly(g, [[4, 6], [-36, -10], [-96, -42], [-104, -26], [-60, 4], [-40, 16]]); g.fill();
    g.fillStyle = '#8d99a6'; rr(g, -44, -10, 46, 16, 6); g.fill();
    piece(g, [[-40, -20], [-108, -52], [-122, -30], [-60, 10], [-40, 8]], '#2a2f38', 6601, 2, 0);
    g.strokeStyle = '#2a2f38'; g.lineWidth = 8; g.beginPath(); g.moveTo(-60, 10); g.quadraticCurveTo(-74, 34, -98, 20); g.stroke();
    g.fillStyle = '#c9584a'; rr(g, -112, -50, 26, 18, 5); g.fill();
    g.restore();
  }
  /* the paper hand with a slate sleeve: the sleeve runs from `from` (the door) to the hand at (x, y) */
  function handP(g, from, x, y, rot, flat, a) {
    if (a <= 0) return;
    g.save(); g.globalAlpha *= clamp(a, 0, 1);
    g.lineCap = 'round';
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 50; g.beginPath(); g.moveTo(from[0] + 5, from[1] + 8); g.lineTo(x + 5, y + 8); g.stroke();
    g.strokeStyle = '#3a4452'; g.lineWidth = 44; g.beginPath(); g.moveTo(from[0], from[1]); g.lineTo(x, y); g.stroke();
    g.translate(x, y); g.rotate(rot);
    g.fillStyle = '#2e3744'; rr(g, -26, -30, 22, 60, 8); g.fill();
    var skin = '#e6c39a';
    g.fillStyle = 'rgba(0,0,0,.3)'; el(g, 32, 6, 42, flat ? 22 : 34);
    g.fillStyle = skin; el(g, 28, 0, 42, flat ? 22 : 34);
    g.fillStyle = skin; g.save(); g.translate(14, flat ? -18 : -28); g.rotate(flat ? -.2 : -.7); el(g, 0, 0, 22, 11); g.restore();
    g.strokeStyle = 'rgba(120,80,50,.35)'; g.lineWidth = 3; for (var i = 0; i < 3; i++) { g.beginPath(); g.moveTo(46 + i * 6, -14 + i * 2); g.lineTo(62, -10 + i * 10); g.stroke(); }
    g.restore();
  }
  /* the coral flame at the fill opening: three paper tongues, k 0..1 its size */
  function flameP(g, x, y, k, t) {
    if (k <= 0) return;
    g.save(); g.translate(x, y); g.scale(k, k);
    [[HOT, 1, 0], ['#ff8a4d', .72, 1.7], [AMBER, .42, 3.1]].forEach(function (f) {
      var w = 70 * f[1], h = 200 * f[1], sw = 10 * Math.sin(t * 17 + f[2]), sw2 = 8 * Math.sin(t * 23 + f[2] * 1.3);
      g.fillStyle = f[0]; g.beginPath(); g.moveTo(-w, 0); g.quadraticCurveTo(-w * 1.1, -h * .45, -w * .2 + sw2, -h * .6);
      g.quadraticCurveTo(-w * .4 + sw, -h * .85, sw, -h); g.quadraticCurveTo(w * .7 + sw2, -h * .7, w * .5, -h * .45);
      g.quadraticCurveTo(w * 1.15, -h * .3, w, 0); g.closePath(); g.fill();
    });
    g.restore();
  }
  /* the spark: one coral zigzag from a to b and a small four-point star at b (a single shape, no particles) */
  function sparkP(g, a, b, k) {
    if (k <= 0) return;
    g.save(); g.globalAlpha *= clamp(k, 0, 1);
    var n = 6, P = [];
    for (var i = 0; i <= n; i++) { var f = i / n, px = lerp(a[0], b[0], f), py = lerp(a[1], b[1], f), off = (i % 2 ? 1 : -1) * (i && i < n ? 16 : 0); P.push([px + off * .6, py + off]); }
    g.strokeStyle = PIN2; g.lineWidth = 14; g.lineJoin = 'miter'; g.beginPath(); P.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.stroke();
    g.strokeStyle = HOT; g.lineWidth = 8; g.stroke();
    var r = 46 * k; g.fillStyle = HOT; poly(g, [[b[0], b[1] - r], [b[0] + r * .25, b[1] - r * .25], [b[0] + r, b[1]], [b[0] + r * .25, b[1] + r * .25], [b[0], b[1] + r], [b[0] - r * .25, b[1] + r * .25], [b[0] - r, b[1]], [b[0] - r * .25, b[1] - r * .25]]); g.fill();
    g.restore();
  }
  /* the car: side view, rear at left; local coordinates from its bottom-right corner. o.door 0..1 open; o.check 0..1 a
     check (and a pen writing) in the driver window; o.rub 0..1 friction lines in the window; o.tape 0..1 the tape latch */
  function carP(g, t, o) {
    o = o || {};
    var body = [[-470, -90], [-470, -270], [-455, -330], [-350, -342], [-310, -465], [-125, -470], [-45, -340], [-3, -320], [0, -90]];
    prop(g, 'car', -472, -342, 0, -6); prop(g, 'car', -332, -472, -3, -320);   /* body and cabin: the cabin starts at the rear pillar */
    g.fillStyle = 'rgba(0,0,0,.4)'; el(g, -235, -6, 250, 14);
    g.save(); g.translate(10, 14); g.fillStyle = 'rgba(0,0,0,.4)'; poly(g, body); g.fill(); g.restore();
    piece(g, body, CARC, 6701, 2.5, 0);
    g.save(); poly(g, body); g.clip(); grainIn(g, -480, -480, 490, 480, 6702, .8);
    g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(-470, -300, 470, 18);
    g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(-470, -150, 470, 60);
    g.restore();
    /* the windows (rear side, driver) */
    g.fillStyle = GLASS; poly(g, [[-300, -446], [-205, -446], [-205, -352], [-323, -352]]); g.fill();
    g.fillStyle = 'rgba(255,255,255,.25)'; poly(g, [[-290, -440], [-262, -440], [-300, -358], [-318, -358]]); g.fill();
    /* the wheels and arches */
    [[-370, -70], [-85, -70]].forEach(function (c) { g.fillStyle = '#5a2620'; el(g, c[0], c[1] - 4, 76, 76); g.fillStyle = TIRE; el(g, c[0], c[1], 64, 64); g.fillStyle = '#8d99a6'; el(g, c[0], c[1], 30, 30); g.fillStyle = '#5c6672'; el(g, c[0], c[1], 12, 12); });
    /* the fill door, open, and the fill opening */
    g.fillStyle = '#5a2620'; el(g, FILL[0], FILL[1], 20, 20);
    var fd = o.fdoor == null ? 1 : eio(clamp(o.fdoor, 0, 1));
    g.fillStyle = CARC2; poly(g, [[FILL[0] - 22 - 30 * fd, FILL[1] - 22], [FILL[0] - 22 + 44 * (1 - fd), FILL[1] - 22], [FILL[0] - 22 + 44 * (1 - fd), FILL[1] + 22], [FILL[0] - 22 - 30 * fd, FILL[1] + 22]]); g.fill();
    g.strokeStyle = 'rgba(40,14,10,.5)'; g.lineWidth = 3; g.strokeRect(FILL[0] - 22 - 30 * fd, FILL[1] - 22, 30 * fd + 44 * (1 - fd), 44);
    /* the door opening (seat inside), then the door panel over it */
    var k = eio(clamp(o.door || 0, 0, 1)), D0 = DOORH[0], D1 = DOORH[1];
    if (k > 0) {
      g.fillStyle = '#1b1f27'; poly(g, [[D0, -452], [-120, -455], [D1, -345], [D1, -112], [D0, -112]]); g.fill();
      g.save(); g.beginPath(); g.rect(D0, -455, D1 - D0, 343); g.clip();
      piece(g, [[-178, -360], [-140, -380], [-110, -180], [-150, -170]], '#6b5a8c', 6711, 2, 0);
      piece(g, [[-170, -200], [-60, -205], [-60, -160], [-170, -158]], '#5d4e7c', 6712, 2, 0);
      if (o.sit > 0) {   /* the driver, seated: slate coat, paper head, a shift on the seat while she rubs */
        var sh = o.rub > 0 ? 5 * Math.sin(t * 19) * o.rub : 0;
        g.save(); g.globalAlpha *= clamp(o.sit, 0, 1); g.translate(sh, 0);
        piece(g, [[-150, -222], [-66, -218], [-66, -186], [-150, -190]], '#3a4452', 6714, 1.5, 0);
        piece(g, [[-168, -326], [-120, -336], [-100, -206], [-162, -200]], '#3a4452', 6715, 1.5, 0);
        g.fillStyle = '#e6c39a'; el(g, -140, -366, 25, 28); g.fillStyle = '#4a3b2e'; el(g, -146, -382, 25, 16);
        g.restore();
      }
      if (o.rub > 0) { g.strokeStyle = 'rgba(255,246,223,' + (.85 * o.rub) + ')'; g.lineWidth = 6; g.lineCap = 'round'; for (var r = 0; r < 5; r++) { var ph = ((t / .32 + r * .27) % 1 + 1) % 1, xx = -186 + 70 * ph; g.globalAlpha = Math.sin(Math.PI * ph); g.beginPath(); g.moveTo(xx, -330 + r * 30); g.lineTo(xx + 44, -330 + r * 30); g.stroke(); } g.globalAlpha = 1; }
      g.restore();
    }
    var pw = (D1 - D0) * (1 - .8 * k), dx1 = D1 + 46 * k;
    var DP = [[D1 - pw, -452 + 8 * k], [lerp(-120, D1 - pw * .4, k), -455 + 6 * k], [dx1, -345 - 30 * k], [dx1, -112 + 20 * k], [D1 - pw, -112]];
    piece(g, DP, k > .05 ? '#b44b3f' : CARC, 6713, 2, k > .05 ? 4 : 0);
    g.strokeStyle = 'rgba(40,14,10,.45)'; g.lineWidth = 4; poly(g, DP); g.stroke();
    /* the door's window: glass when shut, what is behind it shows through */
    var GW = [[D1 - pw + 8, -444], [lerp(-124, D1 - pw * .4, k), -446], [lerp(-62, dx1 - 8, k), -352], [D1 - pw + 8, -352]];
    g.fillStyle = GLASS; poly(g, GW); g.fill();
    if (k < .2) {
      g.save(); poly(g, GW); g.clip();
      g.fillStyle = 'rgba(40,46,58,.55)'; g.fillRect(-200, -460, 160, 120);
      if (o.rub > 0) { g.strokeStyle = 'rgba(255,246,223,' + (.85 * o.rub) + ')'; g.lineWidth = 5; g.lineCap = 'round'; for (var r2 = 0; r2 < 3; r2++) { var ph2 = ((t / .3 + r2 * .33) % 1 + 1) % 1, x2 = -180 + 70 * ph2 + r2 * 16; g.beginPath(); g.moveTo(x2, -380 - r2 * 22); g.lineTo(x2 + 40, -380 - r2 * 22); g.stroke(); } }
      if (o.check > 0) {
        var ck = eout(clamp(o.check, 0, 1));
        g.save(); g.translate(-128, -390 + 70 * (1 - ck)); g.rotate(-.08);
        g.fillStyle = '#e8f0e4'; g.fillRect(-58, -26, 116, 52); g.strokeStyle = '#7a9a86'; g.lineWidth = 3; g.strokeRect(-52, -20, 104, 40);
        scribble(g, -44, -4, 60 * clamp((t - (o.checkT || 0)) / 1.2, 0, 1) + 4, 6720, 3, '#2e5a49');
        var pxp = -40 + 64 * clamp((t - (o.checkT || 0)) / 1.2, 0, 1), pyp = -6 + 4 * Math.sin(t * 22);
        g.strokeStyle = INK; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(pxp, pyp); g.lineTo(pxp + 34, pyp - 38); g.stroke();
        g.restore();
      }
      g.restore();
    }
    g.fillStyle = 'rgba(255,255,255,.22)'; poly(g, [GW[0], [GW[0][0] + 26, GW[0][1]], [GW[3][0] + 6, GW[3][1]], GW[3]]); g.fill();
    /* the handle */
    g.fillStyle = '#5a2620'; rr(g, lerp(-110, dx1 - 22, k), -320, k > .5 ? 14 : 44, 12, 5); g.fill();
    /* the tape latch: a kraft strip across the door's rear seam */
    if (o.tape > 0) { var tk = eout(clamp(o.tape, 0, 1)); g.save(); g.translate(D0, -250); g.rotate(-.5); g.globalAlpha *= clamp(o.tape * 4, 0, 1); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(-60 * tk + 4, -15 + 5, 120 * tk, 30); g.fillStyle = KRAFT; g.fillRect(-60 * tk, -15, 120 * tk, 30); g.restore(); }
    /* the headlight and tail light */
    g.fillStyle = '#ffe7a8'; rr(g, -14, -300, 12, 34, 4); g.fill();
    g.fillStyle = '#7a1f18'; rr(g, -470, -262, 12, 44, 4); g.fill();
  }

  /* ---------- the forecourt's state over time ---------- */
  function doorK(t) {
    var k = 0;
    k = Math.max(k, bump(t, K.backB - .1, K.inB + .22 - (K.backB - .1)));                      /* she gets in */
    if (t >= K.walks - .05 && t < K.ZIN + .4) k = eio(seg(t, K.walks - .05, K.walks + .15)) * (1 - eio(seg(t, K.ZIN + .1, K.ZIN + .4)));   /* out to the nozzle; open while she sits back in and charges */
    if (t >= K.went - .05 && t < K.ZOUT + .3) k = eio(seg(t, K.went - .05, K.went + .12)) * (1 - eio(seg(t, K.ZOUT + .05, K.ZOUT + .3)));
    k = Math.max(k, bump(t, K.metal - .02, K.doW + .2 - (K.metal - .02)));                     /* if you do (get back in) */
    return k;
  }
  /* the charge (number of bolts, 0..5, fractional = the newest one printing) */
  function chargeN(t) {
    if (t < K.write) return 0;
    if (t < K.flashW) return Math.min(5, (t - K.write) / .32 + .4);
    if (t < K.charge) return 0;
    if (t < K.ZIN) return Math.min(5, (t - K.charge) / .2);
    if (t < K.that + .02) return 5;
    if (t < K.metal + .3) return 0;
    if (t < K.metalW + .2) return Math.min(4, (t - K.doW) / .1);
    return Math.max(0, 4 * (1 - (t - K.metalW - .2) / (K.T3 - K.metalW - .2)));
  }
  var HANDM = [-85, -270];   /* the touch-metal hand: on the driver door (frame x 840, y 1150), 306 px from the nozzle tip */
  var SSLOT = [[-82, -190], [-82, -250], [-82, -310], [-82, -370], [-82, -430]];
  var BSLOT = [[-150, -500], [-60, -488], [-200, -505], [-20, -430], [-245, -470]];
  /* the hand: where it is (car-local), from the door; null when it is not out */
  function handAt(t) {
    var noz = [FILL[0] + 70, FILL[1] - 40];
    if (t >= K.walks && t < K.inS) {
      var f = eio(seg(t, K.walks + .05, K.touches + .12)), back = eio(seg(t, K.flashEnd - .1, K.inS - .15));
      var p = [lerp(DOORP[0], noz[0], f), lerp(DOORP[1], noz[1], f) - 40 * Math.sin(Math.PI * f)];
      p = [lerp(p[0], DOORP[0], back), lerp(p[1], DOORP[1], back)];
      return { p: p, rot: 3.14, flat: false, a: 1 - seg(back, .8, 1), recoil: bump(t, K.flashW, .3) };
    }
    if (t >= K.went && t < K.ZOUT + .2) {
      var f2 = eio(seg(t, K.went + .05, K.that)), b2 = eio(seg(t, K.ZOUT - .1, K.ZOUT + .15));
      var q = [lerp(DOORP[0], noz[0], f2), lerp(DOORP[1], noz[1], f2) - 40 * Math.sin(Math.PI * f2)];
      q = [lerp(q[0], DOORP[0], b2), lerp(q[1], DOORP[1], b2)];
      return { p: q, rot: 3.14, flat: false, a: 1 - seg(b2, .8, 1) };
    }
    if (t >= K.touchM) {   /* she is out: the arm reaches in from outside the car (right) and lands flat on the door, 300+ px from the nozzle */
      var f3 = eio(seg(t, K.touchM + .05, K.metalW + .16));
      return { p: [lerp(HANDM[0] + 150, HANDM[0], f3), lerp(HANDM[1] + 30, HANDM[1], f3) - 16 * Math.sin(Math.PI * f3)], rot: 3.14, flat: f3 > .6, a: seg(t, K.touchM, K.touchM + .08), from: [190, -210] };
    }
    return null;
  }
  function amountAt(t) {
    var a0 = S('court').t0 - .3;
    if (t < a0) return 0;
    if (t < K.ZOUT) return Math.min(7, (t - a0) / (K.touches - a0) * 7);
    if (t < K.AN) return 0;
    return (t - K.AN) * .62;
  }
  function nozzleState(t) {   /* 0 on the holster, 1 in the fill opening: already in when the story opens */
    return 1;
  }
  /* the push (hero): 1.00 → 1.15 from the car's bottom-right corner, held, eased back as the stamp peels */
  function pushK(t) { return 1 + .15 * sio(seg(t, K.AN - .04, K.PEEL)) * (1 - eio(seg(t, K.PEEL + .05, K.PEEL + .5))) + .05 * sio(seg(t, K.backB - .1, K.backB + .3)) * (1 - sio(seg(t, K.check, K.walks - .1))); }
  /* the forecourt at zoom: C shrinks it to a thumbnail top left */
  function zoomK(t) { return eio(seg(t, K.ZIN, K.ZIN + .32)) * (1 - eio(seg(t, K.ZOUT, K.ZOUT + .3))); }
  function slideE(t) { return eio(seg(t, K.EOUT, K.EOUT + .36)); }
  function dropC(t) { return eio(seg(t, K.signs - .02, K.signs + .22)); }
  function riseP(t) { return eout(seg(t, K.EOUT + .08, K.EOUT + .5)); }
  function forecourt(g, t, ox) {
    var z = zoomK(t), zs = lerp(1, .42, z), oy = lerp(0, -80, z), sE = slideE(t);
    var cs = pushK(t), dk = doorK(t), noz = nozzleState(t);
    g.save();
    g.translate(PX0 - 620 * sE + (ox || 0), PY0 + oy); g.scale(zs, zs); g.translate(-PX0, -PY0);
    var dC = dropC(t), arr = 0, moving = (z > 0 && z < 1) || sE > 0 || dC > 0 || arr > 0;
    quiet(function () {
      pumpP(g, t, { amount: amountAt(t) });
      if (z < .5) onprop(function () { tag(g, OURS.recreated, PX0 + PWD / 2, PY0 + PHT - 110, 1, -.02, 300, CREAM, 'rgba(16,22,28,.9)', 36); });
      else if (z >= .5) onprop(function () { g.save(); g.translate(PX0 + PWD / 2 + 230, PY0 + 70); g.scale(1 / zs, 1 / zs); tag(g, OURS.recreated, 0, 0, 1, -.02, 300, CREAM, 'rgba(16,22,28,.9)', 36); g.restore(); });
      /* the car (pushed about its corner); it drops out on "But" */
      if (dC >= 1) return;
      g.save(); g.translate(620 * sE + 560 * arr, 760 * dC);
      g.save(); g.translate(CARO[0], CARO[1]); g.scale(cs, cs);
      var tape = seg(t, K.ZOUT + .3, K.ZOUT + .5) * (1 - seg(t, K.metal - .1, K.metal + .05));
      carP(g, t, { fdoor: 1, door: dk, check: t > K.write - .05 && t < K.walks ? seg(t, K.write - .05, K.write + .2) * (1 - seg(t, K.walks - .2, K.walks)) : 0, checkT: K.write, rub: (t > K.charge - .1 && t < K.ZIN + .4 ? seg(t, K.charge - .1, K.charge + .1) : 0), sit: (t > K.inS - .2 && t < K.ZIN + .45 ? seg(t, K.inS - .2, K.inS + .05) : 0), tape: tape });
      /* the nozzle: from the holster into the fill opening; the hose follows */
      var nz = L2G(FILL, 1), nzL = [nz[0] - CARO[0], nz[1] - CARO[1]];
      var gox = 620 * sE + 560 * arr, goy = 760 * dC, hol = [(HOLSTER[0] - gox - CARO[0]) / cs, (HOLSTER[1] - goy - CARO[1]) / cs];
      var np = [lerp(hol[0], FILL[0] + 8, noz), lerp(hol[1], FILL[1], noz) - 60 * Math.sin(Math.PI * noz)], nrot = lerp(-1.3, .32, noz);
      g.restore();
      var hp = [CARO[0] + (np[0] - 108) * cs, CARO[1] + (np[1] - 40) * cs];
      hoseP(g, [HOSE0[0] - gox, HOSE0[1] - goy], hp, 120 - 40 * noz);
      g.save(); g.translate(CARO[0], CARO[1]); g.scale(cs, cs);
      nozzleP(g, np[0], np[1], nrot, 1);
      /* the hand */
      var H = handAt(t);
      if (H) handP(g, H.from || DOORP, H.p[0], H.p[1] + (H.recoil ? 14 * H.recoil : 0), H.rot, H.flat, H.a);
      /* the charge: bolts at the window, or round the hand when it is out */
      var n = chargeN(t);
      for (var i = 0; i < 5; i++) {
        var a = clamp(n - i, 0, 1); if (a <= 0) continue;
        var bs = BSLOT[i], jx = 5 * Math.sin(t * 9 + i * 2), jy = 4 * Math.cos(t * 11 + i);
        bs = SSLOT[i];   /* the charge stacks beside her at the driver door (in the open door while she sits and rubs), never over the roof */
        if (H && H.a > .5) { var ang = i / 5 * 6.283 + t * 2.4; bs = [H.p[0] + 30 + 62 * Math.cos(ang), H.p[1] + 52 * Math.sin(ang)]; }
        if (t > K.metalW + .2 && t < K.T3 + .1 && H) { var dr = seg(t, K.metalW + .2 + i * .18, K.metalW + .7 + i * .18); bs = [lerp(H.p[0] + 30 + 62 * Math.cos(i), -70 + 26 * (i - 2), dr), lerp(H.p[1] + 40 * Math.sin(i), -10, dr)]; }
        bolt(g, bs[0] + jx, bs[1] + jy, .9, .3 * Math.sin(i * 3 + t * 2), a);
      }
      /* the drain path: dashes down the body to the ground while the charge leaves (no spark) */
      if (t > K.metalW + .15 && t < K.T3 + .3) {
        var da = Math.min(seg(t, K.metalW + .15, K.metalW + .35), 1 - seg(t, K.T3, K.T3 + .3));
        g.save(); g.globalAlpha *= da; g.strokeStyle = AMBER; g.lineWidth = 7; g.lineCap = 'round'; g.setLineDash([14, 16]); g.lineDashOffset = -t * 160;
        g.beginPath(); g.moveTo(HANDM[0] + 20, HANDM[1] + 30); g.lineTo(-62, -150); g.lineTo(-70, -8); g.stroke(); g.setLineDash([]);
        g.fillStyle = AMBER; [[-110, -4], [-70, -4], [-30, -4]].forEach(function (p, i) { g.globalAlpha = da * (.4 + .6 * Math.abs(Math.sin(t * 6 + i))); g.fillRect(p[0] - 14, p[1], 28, 5); });
        g.restore();
      }
      /* away from the nozzle: a measured bracket from the nozzle tip to the hand (drawn from the hand), the label over its middle */
      var aw = eio(seg(t, K.away - .04, K.away + .12)), awO = seg(t, K.EOUT, K.EOUT + .1);
      if (aw > 0 && awO < 1 && H && t > K.metalW) {
        var Bh = H.p[0] + 6, Bn = np[0] + 4, By = Math.min(H.p[1], np[1]) - 74, Bx = lerp(Bh, Bn, aw);
        g.save(); g.globalAlpha *= 1 - awO; g.strokeStyle = CREAM; g.lineWidth = 6; g.lineCap = 'round';
        g.beginPath(); g.moveTo(Bh, H.p[1] - 26); g.lineTo(Bh, By); g.lineTo(Bx, By); g.stroke();
        if (aw >= 1) { g.beginPath(); g.moveTo(Bn, By); g.lineTo(Bn, np[1] - 20); g.stroke(); }
        g.restore();
        var la = t >= K.away + .1 ? 1 : 0;
        if (la > 0) quiet(function () { onprop(function () { chip2(g, OURS.away, (Bh + Bn) / 2, By - 58, { px: 36, w: 232, rot: -.02, bg: CREAM, fg: INK, line: INK, s: lerp(1.15, 1, eout(seg(t, K.away + .1, K.away + .22))), a: 1 - awO }); }); }, awO > 0);
      }
      /* flash: the spark from the hand to the opening on "flash", the flame on "fire", flaring on the thud, then out */
      var sp = Math.max(bump(t, K.SPK - .02, .32), t > K.SPK + .1 && t < K.TH ? .5 + .12 * Math.sin(t * 41) + .45 * bump(t, K.flashW - .02, .3) : 0);   /* the same spark crackles at the opening and flares on "flash" */
      if (sp > 0 && H) sparkP(g, [H.p[0] + 20, H.p[1]], [FILL[0], FILL[1]], sp);
      var fk = eout(seg(t, K.TH - .03, K.TH + .12)) * (1 + .3 * bump(t, K.TH + .05, .3)) * (1 - eio(seg(t, K.stat - .35, K.stat - .05)));
      flameP(g, FILL[0] + 8, FILL[1] + 16, .85 * fk, t);
      /* the thumbnail's replay: a small spark on "that" */
      g.restore(); g.restore();
    }, moving || t < S('court').t0 + .3 || Math.abs(cs - pushK(t - .02)) > 1e-5);
    g.restore();
  }

  /* ---------- the court scene (story → static, the tally, the rule, the manuals) ---------- */
  var RX = 455, RW2 = 470, RCX2 = RX + RW2 / 2;
  function lineA(t, t0) { return seg(t, t0 - .02, t0 + .14); }
  function courtScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t, palAt('court', t)); return; }
    var E0 = S('court').t0, ex = EXITING; if (t < E0 + .05) EXITING = true;
    PEELDIR = -1;
    forecourt(g, t);
    EXITING = ex;
    /* B: PEI REPORT / DEC 1999 on every frame of the story; the R7 card prints one line per beat */
    var nOut = seg(t, K.stat - .1, K.stat - .02);
    if (nOut < 1) quiet(function () { g.save(); if (nOut > 0) peelT(g, 140, 620, eio(nOut)); chip2(g, OURS.note, 265, 562, { px: 48, w: 300, rot: -.02, bg: INK, fg: CREAM, line: CREAM }); g.restore(); }, nOut > 0 || t < E0 + .05);
    var r7at = [K.pumpsS, K.backB, K.write, K.touches, K.nozzleT];
    var cin = seg(t, K.woman - .02, K.woman + .12);
    /* the DEC 1999 time card slaps in on "December" and hands over to the R7 card on "A woman" */
    var dIn = seg(t, K.dec, K.dec + .06), dOut = seg(t, K.woman - .08, K.woman + .04);
    if (dIn > 0 && dOut < 1) quiet(function () { g.save(); if (dOut > 0) peelT(g, RX + 60, 760, eio(dOut)); chip(g, OURS.dec, RCX2, 640 + 3 * lp(t, 21, .2), { px: 104, wt: 900, bg: INK, fg: CREAM, line: CREAM, lw: 5, r: 18, st: 'extra-condensed', rot: -.025, s: lerp(1.35, 1, eout(seg(t, K.dec, K.dec + .12))), shadow: true }); g.restore(); }, dIn < 1 || dOut > 0);
    var pIn = seg(t, K.stat - .1, K.stat), pOut = seg(t, K.ZIN + .31, K.ZIN + .36);
    if (pIn > 0 && pOut < 1) quiet(function () { g.save(); if (pOut > 0) peelT(g, RX + 60, 700, eio(pOut)); chip2(g, SRC.p3, RCX2, 598 + 3 * lp(t, 19, .5), { px: 50, w: 440, rot: .015, bg: CREAM, fg: INK, line: INK, sub: [SRC.p3by], subpx: 38, s: lerp(1.15, 1, eout(pIn)) }); g.restore(); }, pIn < 1 || pOut > 0);
    PLATEDIR = 1;
    quiet(function () {
      plate2(g, RX, 520, RW2, SRC.r7.map(function (s, i) { return { s: s, a: lineA(t, r7at[i]) }; }).filter(function (L) { return L.a > 0; }), 34, [], 34, 9701, cin, nOut, []);
    }, cin < 1 || nOut > 0);
    /* C: the report's title (right of the thumbnail) and the tally card below */
    var cIn = seg(t, K.ZIN + .36, K.ZIN + .54), cOut = seg(t, K.ZOUT - .13, K.ZOUT - .01);
    quiet(function () { plate2(g, 470, 548, 455, SRC.rtitle, 40, SRC.rby, 34, 9702, cIn, cOut); }, cIn < 1 || cOut > 0);
    var tIn = eout(seg(t, K.ZIN + .3, K.ZIN + .62));
    if (tIn > 0 && cOut < 1) quiet(function () { tally(g, t, tIn, cOut); }, tIn < 1 || cOut > 0);
    /* D: the fire-code sign card (F18 on the rule, F17 added on "touch"), RARE · API */
    var sIn = seg(t, K.notH + .03, K.notH + .21), sOut = seg(t, K.EOUT, K.EOUT + .16), f17 = lineA(t, K.touchM + .04);
    var L = SRC.f18.map(function (s) { return { s: s, a: 1 }; }); if (f17 > 0) L = L.concat(SRC.f17.map(function (s) { return { s: s, a: f17 }; }));
    quiet(function () { plate2(g, RX, 506, RW2, L, 34, SRC.fby, 32, 9703, sIn, sOut, [[0, 1, 16, eout(seg(t, K.notH + .15, K.notH + .45))], [3, 1, 18, eout(seg(t, K.metalW, K.metalW + .3))], [4, 0, 17, eout(seg(t, K.away, K.away + .3))]], f17 > 0 ? 3 : null); }, sIn < 1 || sOut > 0 || (f17 > 0 && f17 < 1));
    var rIn = seg(t, K.notH + .2, K.notH + .34);
    if (rIn > 0 && sOut < 1) quiet(function () { chip(g, OURS.rare, 262, 540 + 3 * lp(t, 19, .7), { px: 44, wt: 900, bg: CREAM, fg: INK, line: INK, lw: 3, r: 12, st: 'condensed', rot: -.015, a: rIn * (1 - sOut), s: lerp(1.2, 1, eout(rIn)) }); }, rIn < 1 || sOut > 0);
    /* E: the phone slides in to frame 0's place with a manual page; Apple's and Google's cards */
    var pIn = riseP(t);
    if (pIn > 0) quiet(function () { var P = poseA(t, 1).ph; phoneG(g, { x: P.x, y: P.y + 760 * (1 - pIn), s: P.s, rot: P.rot }, { seed: 5, mode: 'manual', man: seg(t, K.manuals - .1, K.manuals + .3), hl: seg(t, K.obey - .02, K.obey + .3), name: 'phone' }); }, pIn < 1);
    var aIn = seg(t, K.manuals - .02, K.manuals + .14), gIn = seg(t, K.manuals + .08, K.manuals + .24), mOut = seg(t, S('endc').t0 - S('endc').tw - .01, S('endc').t0);
    PLATEDIR = 1;
    quiet(function () { plate2(g, 512, 478, 413, SRC.a20, 50, SRC.aby, 34, 9704, aIn, 0, [[0, 2, 10, eout(seg(t, K.obey - .02, K.obey + .25))], [1, 0, 5, eout(seg(t, K.signsW - .02, K.signsW + .25))]]); }, aIn < 1);
    quiet(function () { plate2(g, 512, 478 + plate2H(3, 50, 2, 34) + 18, 413, SRC.g21, 36, SRC.gby, 34, 9705, gIn, 0, [[8, 3, 11, eout(seg(t, K.signsW + .1, K.signsW + .4))]]); }, gIn < 1);
    PEELDIR = 1;
  }
  /* the tally: 176 ticks (22 × 8), the first 87 turn coral in one sweep on "one report"; 87 OF 176 FIRES prints into its
     dashed slot on "nearly"; the condition under it is the legend */
  function tally(g, t, k, out) {
    var x0 = 100, y0 = 930, w = 825, h = 478, eo = eio(out);
    g.save(); g.translate(0, 560 * (1 - k)); if (eo > 0) peelT(g, x0, y0 + h, eo);
    sheet(g, x0, y0, x0 + w, y0 + h, 9710, PAPER, 'tally card');
    var gx = x0 + (w - 22 * 34) / 2 + 6, gy = y0 + 22;
    for (var i = 0; i < 176; i++) {
      var c = i % 22, r = Math.floor(i / 22), on = i < 87 && t >= lerp(K.one, K.nearly - .06, i / 87);
      g.fillStyle = on ? HOT : '#cfc5b3'; rr(g, gx + c * 34, gy + r * 24, 24, 17, 4); g.fill();
    }
    onprop(function () {
      var sy = y0 + 254, pa = seg(tq(t), K.nearly - .02, K.nearly + .06);
      if (pa < 1) { g.save(); g.strokeStyle = 'rgba(33,29,38,.4)'; g.lineWidth = 4; g.setLineDash([14, 10]); rr(g, x0 + 140, sy - 46, w - 280, 92, 14); g.stroke(); g.setLineDash([]); g.restore(); }
      if (pa > 0) {
        var ex = EXITING; if (pa < 1) EXITING = true;
        g.save(); var s = lerp(1.25, 1, eout(pa)); g.translate(x0 + w / 2, sy); g.scale(s, s); g.translate(-(x0 + w / 2), -sy);
        font(g, 92, 900, DISP, 'extra-condensed'); var w1 = g.measureText(OURS.n87 + ' ').width; font(g, 64, 900, DISP, 'extra-condensed'); var w2 = g.measureText(OURS.fires).width, xs = x0 + w / 2 - (w1 + w2) / 2;
        txt(g, OURS.n87, xs, sy, 92, PIN2, 'left', 900, DISP, 0, pa, 60, 'extra-condensed');
        txt(g, OURS.fires, xs + w1, sy + 6, 64, INK, 'left', 900, DISP, 0, pa, 48, 'extra-condensed');
        g.restore(); EXITING = ex;
      }
      /* the scope, on the card from its first frame ("In one report"); the condition prints on "went" */
      txt(g, OURS.scope, x0 + w / 2, y0 + 446, 48, '#3d3730', 'center', 900, DISP, w - 70, 1, 48, 'extra-condensed');
      var ly = y0 + 340, ca = lineA(t, K.went), cy = 30 * (1 - eout(ca));
      if (ca < 1) { g.save(); g.strokeStyle = 'rgba(33,29,38,.3)'; g.lineWidth = 3; g.setLineDash([10, 9]); rr(g, x0 + 50, ly - 42, w - 100, 104, 12); g.stroke(); g.setLineDash([]); g.restore(); }
      if (ca > 0) {
        var ex2 = EXITING; if (ca < 1) EXITING = true;
        g.save(); g.globalAlpha *= ca; g.translate(0, cy);
        txt(g, OURS.cond[0], x0 + w / 2 + 20, ly - 20, 44, INK, 'center', 900, DISP, w - 160, 1, 40, 'condensed');
        txt(g, OURS.cond[1], x0 + w / 2 + 20, ly + 28, 44, INK, 'center', 900, DISP, w - 160, 1, 40, 'condensed');
        g.restore(); EXITING = ex2;
      }
      var ul = eout(seg(t, K.T2 - .02, K.T2 + .22));
      if (ul > 0) { g.strokeStyle = PIN2; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0 + 170, ly + 56); g.lineTo(lerp(x0 + 170, x0 + w - 130, ul), ly + 58); g.stroke(); }
    });
    g.restore();
  }

  /* =====================================================================================================
     ACT A: WHAT SPARKS IT? (hook, ask). Frame 0: the phone (PHONE) left, the car seat (YOU) right, the same faint grey sparks on both (no
     answer on the loop seam); both glide in 16 px from frame 1. Loop-periodic in tt (t here, t − TEND on the end card).
     ===================================================================================================== */
  function poseA(t, e) {
    var o1 = orb(t, 5, 6, 20, .1), o2 = orb(t, 5, 4, 18, .55);
    return { ph: { x: 296 + 60 * (1 - e) + o1[0], y: 1084 - 210 * (1 - e) + o1[1], s: lerp(.8, .95, e), rot: .008 * lp(t, 13, .2) + .05 * (1 - e) }, seat: { x: 726 - 60 * (1 - e) + o2[0], y: 1104 - 210 * (1 - e) + o2[1], s: lerp(.82, .98, e), rot: .006 * lp(t, 11, .6) - .05 * (1 - e) } };
  }
  function eA(t) { return sio(seg(t, 0, 1.1)); }
  function eEnd(t) { return 1 - eio(seg(t, TEND - 1.25, TEND - .55)); }
  function endOff(t) { var E0 = S('endc').t0; return 200 * (1 - eout(seg(t, E0 + .03, E0 + .45))); }
  /* frame 0 and the end card ask, they never answer: the phone and the seat, unlabelled, lifted 20 % brighter, one coral sign of
     life each on the same cycle (signal arcs on the phone, a static zigzag on the seat) */
  function drawA(g, t, tt, p) {
    seatP(g, p.seat, tt, { calm: true, zig: true, bright: true });
    phoneG(g, p.ph, { seed: 1, mode: 'arcs', tt: tt, name: 'phone', bright: true });
  }
  var BY = 520;
  function banner(g, a, out) {
    if (a <= 0 || out >= 1) return;
    var h = 128, ex = EXITING; if (out > 0 || a < 1) EXITING = true;
    font(g, 108, 900, DISP, 'extra-condensed'); var s1 = OURS.head[0], s2 = OURS.head[1], w1 = g.measureText(s1 + ' ').width, w2 = g.measureText(s2).width, w = w1 + w2 + 64;
    g.save(); g.translate(510, BY); if (out > 0) { var eo = eio(out); g.rotate(-.1 * eo); g.translate(-120 * eo, -90 * eo); g.globalAlpha *= 1 - eo; }
    g.globalAlpha *= a; g.rotate(-.012);
    g.fillStyle = 'rgba(0,0,0,.4)'; rr(g, -w / 2 + 9, -h / 2 + 12, w, h, 10); g.fill();
    g.fillStyle = PAPER; rr(g, -w / 2, -h / 2, w, h, 10); g.fill(); rr(g, -w / 2, -h / 2, w, h, 10); grainIn(g, -w / 2, -h / 2, w, h, 9101, .8);
    prop(g, 'banner', -w / 2, -h / 2, w / 2, h / 2);
    onprop(function () { var x = -(w1 + w2) / 2; txt(g, s1, x, 6, 108, INK, 'left', 900, DISP, 0, 1, 60, 'extra-condensed'); txt(g, s2, x + w1, 6, 108, INK, 'left', 900, DISP, 0, 1, 60, 'extra-condensed'); });
    g.restore(); EXITING = ex;
  }
  function searchCard(g, x, y, t, t0, out, tp) {
    var a = seg(t, t0 - .1, t0); if (a <= 0 || out >= 1) return;
    var w = 820, h = 170, eo = eio(out), drop = 1.6 * (1 - eout(seg(t, t0 - .1, t0 + .04)));
    g.save(); var ex = EXITING; if (a < 1 || eo > 0 || drop > .15) EXITING = true;
    g.translate(x, y - 50 * drop); if (eo > 0) { g.translate(0, -70 * eo); g.globalAlpha *= 1 - eo; }
    var press = bump(t, tp == null ? t0 : tp, .2); g.scale(1 - .02 * press, 1 - .04 * press);
    g.globalAlpha *= a;
    g.fillStyle = 'rgba(0,0,0,.38)'; rr(g, -w / 2 + 8, -h / 2 + 11, w, h, 40); g.fill();
    g.fillStyle = PAPER; rr(g, -w / 2, -h / 2, w, h, 40); g.fill();
    rr(g, -w / 2, -h / 2, w, h, 40); grainIn(g, -w / 2, -h / 2, w, h, 9150, .7);
    prop(g, 'search bar', -w / 2, -h / 2, w / 2, h / 2);
    g.strokeStyle = INK; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.arc(-w / 2 + 46, -48, 15, 0, 6.283); g.stroke(); g.beginPath(); g.moveTo(-w / 2 + 56, -38); g.lineTo(-w / 2 + 68, -26); g.stroke();
    var L = OURS.query;
    onprop(function () {
      L.forEach(function (s, i) { txt(g, s, -w / 2 + 88, -48 + i * 48, 46, INK, 'left', 900, DISP, w - 130, 1, 40, 'condensed'); });
      tag(g, OURS.recreated, w / 2 - 150, 50, 1, .02, 240, INK, PAPER, 36);
    });
    if (Math.floor(t * 3) % 2) { font(g, 46, 900, DISP, 'condensed'); var cw = g.measureText(L[2]).width; g.fillStyle = INK; g.fillRect(-w / 2 + 94 + cw, 26, 5, 44); }
    EXITING = ex; g.restore();
  }
  function peiChips(g, t, a1, a2, sc) {
    quiet(function () {
      chip(g, SRC.pei, 510, 642, { px: 50, wt: 900, bg: INK, fg: CREAM, line: CREAM, lw: 3, r: 12, st: 'condensed', rot: .01, a: a1, s: sc, maxw: 820 });
      chip(g, SRC.peiby, 510, 710, { px: 36, wt: 900, bg: CREAM, fg: INK, line: INK, lw: 3, r: 10, st: 'condensed', rot: -.012, a: a2, s: sc, maxw: 820 });
    }, a1 < 1 || a2 < 1);
  }
  function testScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t, TS); return; }
    var p = poseA(t, eA(t));
    quiet(function () { drawA(g, t, t, p); }, t < 1.12);
    var ca = seg(tq(t), .78, .86), sc = lerp(1.14, 1, eout(seg(t, .78, .98)));
    peiChips(g, t, ca, seg(tq(t), .9, .98), sc);
    banner(g, 1, seg(t, K.SB - .01, K.SB + .07));
    searchCard(g, 510, 522, t, K.SB, 0, K.C1);
    var qa = seg(t, K.firesA - .06, K.firesA + .06);
    if (qa > 0) qmark(g, 506, 1010, 130, CREAM, qa, .08 + .06 * Math.sin(t * 3), lerp(1.6, 1, eout(seg(t, K.firesA - .06, K.firesA + .14))));
  }
  function endScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t - TEND, TS); return; }
    var E0 = S('endc').t0, ex = EXITING; if (t < E0 + .05) EXITING = true;
    quiet(function () { g.save(); g.translate(0, endOff(t)); drawA(g, t, t - TEND, poseA(t, eEnd(t))); g.restore(); }, t < E0 + .5);
    EXITING = ex;
    if (t >= K.SWAP) banner(g, 1, 0);
  }
  /* the hero stamp: DON'T GET BACK IN on the driver door, inked in the pause, rides the push, peels before "If" */
  var SCX = -182, SCY = -300, SPX = 64;   /* scaled to the driver door and its window (about 310 × 190 at the push); the car stays readable around it */
  function heroStamp(g, t) {
    if (t < K.AN || t >= K.PEEL + .2 || sceneAt(t) !== 1) return;
    var eo = eio(seg(t, K.PEEL, K.PEEL + .18)), cs = pushK(t), c = [CARO[0] + SCX * cs, CARO[1] + SCY * cs];
    quiet(function () {
      g.save(); if (eo > 0) peelT(g, c[0] - 120, c[1] + 60, eo);
      g.translate(c[0], c[1]); g.scale(cs, cs); g.translate(-c[0], -c[1]);
      stamp(g, OURS.hero, c[0], c[1], t, K.AN, SPX, HOT, -.105, .7, '#f6efe2', .3); g.restore();
    }, t < K.AN + .05 || eo > 0);
    /* the reason beside the rule: the tally as a corner chip, so one screenshot carries both */
    var ti = seg(t, K.AN + .04, K.AN + .1);
    if (ti > 0) quiet(function () { g.save(); if (eo > 0) peelT(g, 150, 1240, eo); onprop(function () { chip2(g, OURS.tally, 265, 1170 + 2 * lp(t, 17, .4), { px: 52, w: 250, rot: -.02, bg: CREAM, fg: INK, line: HOT, sub: [OURS.tallyby], subpx: 36, s: lerp(1.2, 1, eout(ti)) }); }); g.restore(); }, ti < 1 || eo > 0);
  }
  function fallPass() {}

  /* ---------- the grounds ---------- */
  var TS = [hex('#2b3a50'), hex('#3b4c64'), hex('#1c2635')], TB = [hex('#2a2a3d'), hex('#3d3a55'), hex('#191826')], TF = [hex('#3a2630'), hex('#563643'), hex('#22161c')], TD = [hex('#1f3633'), hex('#2a4a46'), hex('#142624')];
  var PAL = { test: TS, court: TB, endc: TS };
  function palAt(id, t) {
    if (id !== 'court') return PAL[id];
    var a = mixT(TB, TF, eio(seg(t, K.flashW - .1, K.flashW + .3)) * (1 - eio(seg(t, K.stat - .3, K.stat + .3))));
    a = mixT(a, TD, eio(seg(t, K.ZOUT - .2, K.ZOUT + .3)));
    return mixT(a, TS, eio(seg(t, K.EOUT, K.EOUT + .5)));
  }
  var STG = TS[2];

  /* ---------- the desk (y 1452 down, under TikTok's caption): no words, a job in every act ---------- */
  function fallK(t, a, d) { return eio(seg(t, a, a + (d || .32))); }
  function keysP(g, x, y, rot) {
    g.save(); g.translate(x, y); g.rotate(rot);
    g.strokeStyle = '#c9c2b4'; g.lineWidth = 8; g.beginPath(); g.arc(0, 0, 34, 0, 6.283); g.stroke();
    g.fillStyle = 'rgba(0,0,0,.35)'; rr(g, 30 + 5, -14 + 7, 110, 28, 8); g.fill();
    g.fillStyle = '#aab2bb'; rr(g, 30, -14, 110, 28, 8); g.fill(); g.fillStyle = '#8d99a6'; for (var i = 0; i < 4; i++) g.fillRect(70 + i * 16, 12, 9, 12);
    g.fillStyle = '#2a2f38'; rr(g, -110, -30, 80, 60, 18); g.fill(); g.fillStyle = '#5c6672'; el(g, -70, 0, 12, 12);
    g.restore();
  }
  function receiptP(g, x, y, rot, len) {
    g.save(); g.translate(x, y); g.rotate(rot);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-80 + 6, -len / 2 + 8, 160, len);
    g.fillStyle = '#f2ece0'; g.fillRect(-80, -len / 2, 160, len);
    for (var i = 0; i < Math.floor(len / 30) - 1; i++) scribble(g, -60, -len / 2 + 30 + i * 28, i % 3 === 2 ? 60 : 110, 7200 + i, 3, '#8a8276');
    g.restore();
  }
  function matP(g, x, y) {
    g.save(); g.translate(x, y);
    g.fillStyle = 'rgba(0,0,0,.35)'; rr(g, -190 + 6, -70 + 9, 380, 140, 14); g.fill();
    g.fillStyle = '#4b4f58'; rr(g, -190, -70, 380, 140, 14); g.fill();
    g.strokeStyle = '#3a3e46'; g.lineWidth = 8; for (var i = 0; i < 9; i++) { g.beginPath(); g.moveTo(-160 + i * 40, -54); g.lineTo(-160 + i * 40, 54); g.stroke(); }
    g.restore();
  }
  function slipperP(g, x, y, rot) {
    g.save(); g.translate(x, y); g.rotate(rot);
    g.fillStyle = 'rgba(0,0,0,.35)'; el(g, 6, 8, 110, 40);
    g.fillStyle = '#a9d6cf'; el(g, 0, 0, 110, 40); g.fillStyle = '#7fb3aa'; el(g, 40, -4, 60, 34);
    g.restore();
  }
  function checkbookP(g, x, y, rot) {
    g.save(); g.translate(x, y); g.rotate(rot);
    g.fillStyle = 'rgba(0,0,0,.35)'; rr(g, -150 + 6, -70 + 9, 300, 140, 10); g.fill();
    g.fillStyle = '#3f7478'; rr(g, -150, -70, 300, 140, 10); g.fill();
    g.fillStyle = '#e8f0e4'; g.fillRect(-130, -52, 260, 104); g.strokeStyle = '#7a9a86'; g.lineWidth = 3; g.strokeRect(-122, -44, 244, 88);
    scribble(g, -100, -10, 140, 7301, 3, '#2e5a49'); scribble(g, -100, 20, 90, 7302, 3, '#2e5a49');
    g.restore();
  }
  function reportsP(g, x, y) {
    for (var i = 0; i < 3; i++) { g.save(); g.translate(x + i * 70, y - i * 10); g.rotate(-.12 + i * .1); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-120 + 6, -150 + 9, 240, 300); g.fillStyle = '#f2ece0'; g.fillRect(-120, -150, 240, 300); for (var j = 0; j < 8; j++) scribble(g, -96, -120 + j * 30, j % 4 === 3 ? 90 : 180, 7400 + i * 10 + j, 3, '#8a8276'); g.restore(); }
  }
  function bookletP(g, x, y, t) {
    g.save(); g.translate(x, y);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-200 + 8, -110 + 10, 400, 220);
    g.fillStyle = '#ebe6dc'; g.fillRect(-200, -110, 200, 220); g.fillStyle = '#f5f1ea'; g.fillRect(0, -110, 200, 220);
    for (var j = 0; j < 6; j++) { scribble(g, -180, -80 + j * 30, 150, 7500 + j, 3, '#8a8276'); scribble(g, 20, -80 + j * 30, 150, 7510 + j, 3, '#8a8276'); }
    var f = ((t / 1.6) % 1 + 1) % 1, sx = Math.cos(Math.PI * f);
    g.fillStyle = sx > 0 ? '#f5f1ea' : '#e3ddd0'; g.fillRect(0, -110, 200 * sx, 220);
    g.restore();
  }
  function pileA(g, t) {
    var o = orb(t, 4, 3, 13, .4);
    keysP(g, 300 + o[0], 1640 + o[1], -.2 + .03 * lp(t, 9, .2));
    receiptP(g, 760 - o[0], 1650, .3 + .02 * lp(t, 11, .5), 240);
  }
  function pileCourt(g, t) {
    var o = orb(t, 4, 3, 13, .4), outB = fallK(t, K.ZIN, .4), inC = fallK(t, K.ZIN + .1, .4), outC = fallK(t, K.ZOUT, .4), inD = fallK(t, K.ZOUT + .1, .4), outD = fallK(t, K.EOUT, .4), inE = fallK(t, K.EOUT + .1, .4);
    if (outB < 1) { var sh = (t > K.charge - .2 && t < K.ZIN + .3) ? 70 * Math.sin((t - K.charge) * 14) * seg(t, K.charge - .2, K.charge) : 0;
      matP(g, 300 - 900 * outB + o[0], 1640); slipperP(g, 300 - 900 * outB + sh + o[0], 1630 + o[1], -.05 + .004 * sh);
      checkbookP(g, 780 + 900 * outB - o[0], 1650 + o[1], .12); }
    if (inC > 0 && outC < 1) reportsP(g, 380 + 900 * (1 - inC) - 900 * outC + o[0], 1660 + o[1]);
    if (inD > 0 && outD < 1) { keysP(g, 300 - 900 * (1 - inD) + 900 * outD + o[0], 1640 + o[1], -.2 + .03 * lp(t, 9, .2)); checkbookP(g, 780 + 900 * (1 - inD) + 900 * outD - o[0], 1650 + o[1], .12); }
    if (inE > 0) bookletP(g, 520 + 900 * (1 - inE) + o[0], 1660 + o[1], t);
  }
  function pileDraw(g, t, id) {
    g.save(); g.beginPath(); g.rect(0, 1432, W, H); g.clip();
    if (id === 'test' || id === 'endc') pileA(g, t);
    else if (id === 'court') pileCourt(g, t);
    g.restore();
  }

  /* ---------- captions ---------- */
  var CAPGROUPS = { hook: [[3, 3]], ask: [[3, 3]], story: [[2], [4]], back: [[4, 4]], touch: [[4, 3]], flash: [[2, 3]], static: [[3, 5]], half: [[3, 5]], hero: [[2, 3]], hero2: [[4]], metal: [[3], [3, 3]], signs: [[4, 4]], end: [[2, 2]] };
  var CAPS = [];
  VO.lines.forEach(function (l) {
    var G = CAPGROUPS[l.id]; if (!G) return; var i = 0;
    G.forEach(function (card0) { var n = card0.reduce(function (a, b) { return a + b; }, 0), ws = l.words.slice(i, i + n); i += n; CAPS.push({ id: l.id, t0: ws[0].t0, t1: ws[ws.length - 1].t1, words: ws, split: card0 }); });
    if (i !== l.words.length) throw new Error('caption groups for ' + l.id + ' cover ' + i + ' of ' + l.words.length + ' words');
  });
  var STRESS = [['hook', "isn't"], ['ask', 'fires?'], ['story', 'December'], ['back', 'back'], ['touch', 'touches'], ['flash', 'flash'], ['static', 'static.'], ['half', 'half'], ['hero', "don't"], ['hero2', 'Not'], ['metal', 'metal'], ['signs', 'obey']]
    .map(function (p) { return at(p[0], p[1]); });

  function stressed(w) { for (var i = 0; i < STRESS.length; i++) if (Math.abs(STRESS[i] - w.t0) < .02) return true; return false; }
  var CAPPX = 52, CAPMIN = 1e9;
  function capStart(c) { return c === CAPS[0] ? Math.max(.5, c.t0 - .04) : c.t0 - .04; }   /* frame 0 stays clean until 0.5 s */
  function captions(g, t, alpha) {
    var card0 = null, ci = -1;
    CAPS.forEach(function (c, i) { if (t >= capStart(c)) { card0 = c; ci = i; } });
    if (!card0) return;
    var s = capStart(card0), nx = CAPS[ci + 1], ns = nx ? capStart(nx) : 1e9;
    var keep = nx && ns - card0.t1 < 2.4;
    var o1 = !nx ? K.SWAP + .001 : card0.id === 'hero2' ? Math.min(K.PEEL + .18, ns - .04) : keep ? ns - (nx.id === 'end' ? .2 : .04) : Math.min(card0.t1 + .5, ns - (nx.id === 'end' ? .2 : .04)), o0 = o1 - .1;
    if (card0.id !== 'end') SC.forEach(function (Sc) { var tr = Sc.t0 - (Sc.tw || 0); if (tr > s + .3 && tr < ns && tr + .06 < o1) { o1 = tr + .06; o0 = o1 - .1; } });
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
  var NOISE, SCENES = { testScene: testScene, courtScene: courtScene, endScene: endScene };
  function S(id) { for (var i = 0; i < SC.length; i++) if (SC[i].id === id) return SC[i]; }
  function stage(g) {
    g.fillStyle = rgbs(STG); g.fillRect(0, 0, W, H);
    var vg = g.createRadialGradient(540, 1000, 200, 540, 1000, 1300); vg.addColorStop(0, 'rgba(255,228,196,.05)'); vg.addColorStop(1, 'rgba(0,0,0,.35)');
    g.fillStyle = vg; g.fillRect(0, 0, W, H);
  }
  function safeClip(g) { g.beginPath(); g.rect(SAFE_BOX.x0, SAFE_BOX.y0, SAFE_BOX.x1 - SAFE_BOX.x0, SAFE_BOX.y1 - SAFE_BOX.y0); g.clip(); }
  function sceneAt(t) { for (var i = SC.length - 1; i >= 0; i--) if (t >= SC[i].t0) return i; return 0; }
  var LAYER = 'fg';
  var CURSC = '';
  function drawScene(g, Sc, t, layer) { var o = LAYER, oc = CURSC; LAYER = layer || 'fg'; CURSC = Sc.id; g.save(); SCENES[Sc.fn](g, t); g.restore(); LAYER = o; CURSC = oc; }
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
    fallPass(g, t, Sc.id);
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
    var a = 'Your phone isn’t sparking gas pumps.', ap = fit(a, 62, 'semi-expanded', 800);
    g.fillStyle = CREAM; g.fillText(a, CX, 352);
    var b = 'Getting back in can charge you with static.', bp = fit(b, 50, 'condensed', 800);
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
  var GAIN = { sp: .0007, c1: .00052, t1: .00095, th: .00063, sw: .00054, t2: .00078, an: .00066, t3: .0008, w1: .00088, w2: .00052 };   /* w3 sits in the open pause before the end line (no duck): half the gain */   /* relative only: render.mjs peak-normalizes the stem; voiceover.py sets the voice from duck.smr_db against the room bed */
  var TYPE = { sp: 'snip', c1: 'click', t1: 'tick', th: 'thud', sw: 'swish', t2: 'tick', an: 'thump', t3: 'tick', w1: 'slap', w2: 'slap' };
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
    if (t < 1 / (fps || 30)) t = 0;           /* render.mjs samples frame centres: frame 0 (t = 1/60) is drawn as t = 0, the same state the last frame wraps to */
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
    /* the erase sheet's sweep: a paper swish, band-passed noise that rises 700 Hz → 2.8 kHz and falls away */
    function swishS(t, g) { var n = noise(t, .13), bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = .9; bp.frequency.setValueAtTime(700, t); bp.frequency.exponentialRampToValueAtTime(2800, t + .1); var ob = bus(1, .04); ob.gain.value = 0; n.connect(bp); bp.connect(ob); env(ob.gain, [[t, 0], [t + .035, 5.5 * g], [t + .07, 3.8 * g], [t + .1, 0]]); }
    EV.forEach(function (e) {
      /* every hit carries a 1-3 kHz paper layer so it reads on a phone speaker (jury r1) */
      if (e.type !== 'thump' && e.type !== 'thud' && e.type !== 'swish') { var lb = Math.min(.07, e.t1 - e.t); band(e.t, lb, 1800, .9, 4 * e.g, .001, .03); band(e.t + .004, lb - .008, 2600, 1.1, 3 * e.g, .001, .02); }
      if (e.type === 'swish') swishS(e.t, e.g);
      else if (e.type === 'pop') popS(e.t, e.g);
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
  window.FILM = { POSTERPX: function () { return POSTERPX; }, bare: function () { ctx.setTransform(1, 0, 0, 1, 0, 0); stage(ctx); }, W: W, H: H, DUR: DUR, TEND: TEND, POSTER: Math.round((K.AN + 1.3) * 30) / 30 + 1 / 60, SLUG: 'gaspump', SHOTS: SHOTS, init: init, render: render, frame: frame, LIVE: LIVE, K: K, GT: GT, HOLD: HOLD, SC: SC, CAPMIN: function () { return CAPMIN; } };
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
        if (over > 1) { var o = out[p.name] || (out[p.name] = { prop: p.name, from: t, to: t, over: 0, n: 0, b: b.map(Math.round) }); o.to = t; o.n++; if (over > o.over) { o.over = Math.round(over); o.b = b.map(Math.round); o.at = t; } }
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
      a.forEach(function (p) { b.forEach(function (q) { if (p.sc !== q.sc) return; var ox = Math.min(p.b[2], q.b[2]) - Math.max(p.b[0], q.b[0]), oy = Math.min(p.b[3], q.b[3]) - Math.max(p.b[1], q.b[1]); if (ox > 0 && oy > 0) out.push({ t: +t.toFixed(3), a: p.name, b: q.name, ox: Math.round(ox), oy: Math.round(oy) }); }); });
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


