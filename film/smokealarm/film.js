/* "Your smoke alarm expires." — Factory #57 (smokealarm) on Tech, explained, after ../gaspump/ (#56).
   A vertical explainer written in code, narrated first and cut to the voice: every visual beat is keyed to a word time
   from vo/vo.js (window.VO, written by tools/voiceover.py) with at(id, word). Pure function of t.
   Contract: window.FILM, DUR, render(t), READY, EV, TEXTS(t), SCORE(ctx).
   All cut paper, no people: one paper smoke alarm (its back label, its face, its inside), a 9-volt battery, a paper
   ceiling, a month strip, a calendar card, a loupe. USFA's and First Alert's own words on clippings, each with its own
   credit. No logo, no brand, no real model number. Every made-up year carries EXAMPLE.
   The native move: the flip. The alarm turns over (face → back) on "flip"; the cover peels off the same way at the low point.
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
  var BODY = { beep: .15, swish: .1, rip: .2, thud: .16, print2: .2, thump: .3, knock: .14, slap: .1, pop: .12, tick: .05, click: .06, print: .3, snip: .08 };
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
     THE SOURCES' STRINGS (one block, so a correction is one edit). BRIEF.md §3a, read 2026-12-27 (curl, HTTP 200):
       U = U.S. Fire Administration (FEMA) "Smoke alarms"; F = First Alert "Do Smoke Alarms Expire?" (maker's support page).
     Every quoted string is word for word (upper-cased for the paper type; line breaks only where the paper wraps;
     "…" at every cut). One credit per source, never merged. Our labels: OURS.
     ===================================================================================================== */
  var SRC = {
    u3: ['“WHEN YOU HEAR A SMOKE ALARM, YOU MAY', 'HAVE LESS THAN 2 MINUTES…”'],          /* U3, cut before "to get everyone outside and safe." */
    uby: ['US FIRE ADMINISTRATION'],
    f8: ['“THE TEST BUTTON MAINLY', 'CONFIRMS THAT THE UNIT HAS', 'POWER AND CAN SOUND THE HORN.”'],   /* F8, whole */
    f10: ['“REPLACING THE BATTERY HELPS', 'KEEP THE ALARM POWERED, BUT', 'IT DOES NOT RESET THE AGE OF', 'THE SMOKE SENSOR.”'],   /* F10, whole */
    f11: ['“…IT IS USUALLY PRINTED', 'ON THE BACK OR SIDE', 'LABEL OF THE UNIT.”'],   /* F11, its second sentence ("It" = the manufacture date, named in the voice) */
    fby: ['FIRST ALERT'],
    u1: ['“…THEY NEED TO BE REPLACED 10 YEARS', 'FROM THE MANUFACTURE DATE.”'],   /* U1, its second sentence (cut with “…”, jury r1 fix 3) */
    monthly: 'STILL TEST MONTHLY · USFA',                       /* U4/U5 "Test the alarm monthly." (rule 5) */
    scope: 'SMOKE ALARMS · US FIRE ADMINISTRATION'
  };
  var OURS = {
    good: 'STILL GOOD?', year: '2015', mfg: 'MFG', example: 'EXAMPLE', query: ['DO SMOKE ALARMS', 'EXPIRE'], recreated: 'RE-CREATED',
    min2: '< 2 MIN', ex9: 'EXAMPLE · 9-VOLT ALARM', every: 'EVERY YEAR', months: ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'],
    power: 'POWER', horn: 'HORN', sensor: 'SENSOR', isnew: 'NEW', made: ['MADE 2015'], test: 'TEST',
    calMade: 'MADE', cal10: '+10 YEARS', y25: '2025', sealed: ['SEALED 10-YEAR ALARMS:', 'FOLLOW THE MAKER'], hero: 'REPLACE AT\n10 YEARS'
  };

  var K = {
    hook: start('hook'), expires: at('hook', 'expires.'), hookEnd: lend('hook'),
    stake: start('stake'), goes: at('stake', 'goes'), you: at('stake', 'you'), less: at('stake', 'less'), two: at('stake', 'two'), stakeEnd: lend('stake'),
    ask: start('ask'), old: at('ask', 'old'), askEnd: lend('ask'),
    story: start('story'), swap: at('story', 'swap'), battery: at('story', 'battery'), every: at('story', 'every'), storyEnd: lend('story'),
    guess: start('guess'), press: at('guess', 'press'), test: at('guess', 'test'), everyM: at('guess', 'every'), month: at('guess', 'month.'), monthEnd: wend('guess', 'month.'), it: at('guess', 'It'), beeps: at('guess', 'beeps.'), guessEnd: lend('guess'),
    low: start('low'), first: at('low', 'First'), says: at('low', 'says'), button: at('low', 'button'), mainly: at('low', 'mainly'), power: at('low', 'power'), horn: at('low', 'horn.'), lowEnd: lend('low'),
    reset: start('reset'), newB: at('reset', 'new'), batteryR: at('reset', 'battery'), resetW: at('reset', 'reset'), sensors: at('reset', "sensor's"), resetEnd: lend('reset'),
    flip: start('flip'), flipW: at('flip', 'flip'), over: at('flip', 'over.'), flipEnd: lend('flip'),
    label: start('label'), date: at('label', 'date'), made: at('label', 'made'), labelW: at('label', 'label.'), labelEnd: lend('label'),
    hero: start('heroA'), fire: at('heroA', 'Fire'), heroAEnd: lend('heroA'), heroB: start('heroB'), replace: at('heroB', 'Replace'), ten: at('heroB', 'ten'), years: at('heroB', 'years'), from: at('heroB', 'from'), heroEnd: lend('heroB'),
    end: start('end'), endEnd: lend('end')
  };
  K.SWAP = Math.round(DUR * 30) / 30 - 2.5 / 30;
  function vEnd(t) { var b = t; VAD.forEach(function (v) { if (v.t0 <= t + .05 && v.t1 > b) b = v.t1; }); return b; }   /* the heard end of the voiced span holding t */
  function vNext(t) { var b = 1e9; VAD.forEach(function (v) { if (v.t0 > t && v.t0 < b) b = v.t0; }); return b; }
  (function () {
    placeV('c1', 'click', vEnd(K.hookEnd) + .06, vEnd(K.hookEnd) + .05, K.stake - .08);          /* the search bar lands */
    placeV('t1', 'tick', vEnd(K.askEnd) + .08, vEnd(K.askEnd) + .06, K.story - .3);             /* the ? swings onto the label */
    placeV('c2', 'click', vEnd(K.storyEnd) + .1, vEnd(K.storyEnd) + .06, K.guess - .1);          /* the battery hatch snaps shut */
    placeV('bp', 'beep', vEnd(K.guessEnd) + .07, vEnd(K.guessEnd) + .06, K.low - .1);   /* the test beep right after "It beeps.": rings and the ✓ on its frame */
    placeV('t2', 'tick', vEnd(K.horn) + .14, vEnd(K.horn) + .12, K.reset - .12);              /* the ? lands on the dark sensor */
    placeV('th', 'thud', vEnd(K.resetEnd) + .12, vEnd(K.resetEnd) + .1, K.flip - .45);          /* the cover snaps back on */
    placeV('sw', 'swish', vEnd(K.flipEnd) + .06, vEnd(K.flipEnd) + .05, K.label - .1);         /* the flip lands on the back */
    placeV('c3', 'click', vEnd(K.labelEnd) + .1, vEnd(K.labelEnd) + .08, K.hero - .1);          /* the calendar card lands */
    placeV('an', 'thump', vEnd(K.heroAEnd) + .07, vEnd(K.heroAEnd) + .05, vNext(K.heroAEnd) - .32);   /* the hero stamp inks in the pause after "says:", the voice then reads it */
  })();
  function gt(n, d) { return GT[n] != null ? GT[n] : d; }
  K.SB = gt('c1', K.hookEnd + .3); K.Q = gt('t1', K.askEnd + .3); K.HATCH = gt('c2', K.storyEnd + .3); K.BP = gt('bp', K.monthEnd + .1);
  K.QS = gt('t2', K.lowEnd + .3); K.SNAP = gt('th', K.resetEnd + .3); K.LAND = gt('sw', K.flipEnd + .2); K.CAL = gt('c3', K.labelEnd + .2); K.AN = gt('an', K.heroAEnd + .2);
  K.PEEL = K.end - .32;                                    /* the stamp peels here, gone before the end caption */
  var TEND = Math.round(DUR * 30) / 30;
  var WIPEH = ['w1', 'w2', 'w3'];
  var SC = [
    { id: 'back', fn: 'backScene', name: 'Still good?', t0: 0 },
    { id: 'ceil', fn: 'ceilScene', name: 'The test button', t0: K.story + .12, tw: .3 },
    { id: 'turn', fn: 'turnScene', name: 'Flip it over', t0: K.flip + .1, tw: .3 },
    { id: 'endc', fn: 'endScene', name: 'Still good?', t0: K.end + .06, tw: .26 }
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

  /* =====================================================================================================
     THE PROPS. All cut paper; seeded jitter; loop-periodic life only. No brand or logo on anything, no faces.
     ===================================================================================================== */
  var AMBER = '#f3c34a', AMBER2 = '#b8861e', PLAST = '#ebe5d7', PLAST2 = '#d3cbba', PLAST3 = '#a39b8a', BOARD = '#2a3340', BRASS = '#c9a46a', TEAL = '#8fd0c4', LABELP = '#fbf8f1';
  /* the 9-volt battery, upright: local 110 × 190 about its centre; the snap terminals on top */
  function batt9(g, x, y, s, rot, o) {
    o = o || {};
    g.save(); g.translate(x, y); g.rotate(rot || 0); g.scale(s, s);
    if (o.glow > 0) { g.save(); g.globalAlpha *= o.glow; g.strokeStyle = AMBER; g.lineWidth = 16; rr(g, -64, -104, 128, 208, 18); g.stroke(); g.restore(); }
    g.fillStyle = 'rgba(0,0,0,.38)'; rr(g, -55 + 7, -86 + 10, 110, 176, 12); g.fill();
    g.fillStyle = '#2a2f38'; rr(g, -55, -86, 110, 176, 12); g.fill();
    g.fillStyle = o.fresh ? '#3f7478' : '#5b6470'; rr(g, -55, -10, 110, 100, 12); g.fill(); g.fillRect(-55, -10, 110, 20);
    g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(-46, -80, 12, 160);
    g.fillStyle = '#aab2bb'; poly(g, [[-38, -96], [-18, -96], [-12, -88], [-18, -80], [-38, -80], [-44, -88]]); g.fill();
    g.fillStyle = '#8d99a6'; el(g, 26, -88, 11, 9); g.fillStyle = '#5c6672'; el(g, 26, -88, 5, 4);
    g.restore();
  }
  /* the back: plastic disc, rim vents, twist-lock tabs, the date label. o: {mfg, q (digits → ?), dim, sx} */
  function alarmBack(g, x, y, R, rot, o) {
    o = o || {};
    g.save(); g.translate(x, y); g.rotate(rot || 0); if (o.sx != null) g.scale(Math.max(.002, o.sx), 1);
    if (!o.noprop) prop(g, o.name || 'alarm', -R, -R, R + 14, R + 20);
    g.fillStyle = 'rgba(0,0,0,.42)'; el(g, 14, 20, R, R);
    piece(g, ptsEl(0, 0, R, R), PLAST, 8101, 2.5, 0);
    g.save(); g.beginPath(); g.arc(0, 0, R, 0, 6.283); grainIn(g, -R, -R, 2 * R, 2 * R, 8102, .7); g.restore();
    g.fillStyle = 'rgba(0,0,0,.07)'; g.beginPath(); g.arc(0, 0, R, 0, 6.283); g.arc(0, 0, R * .84, 0, 6.283, true); g.fill();
    g.strokeStyle = 'rgba(70,62,52,.6)'; g.lineWidth = Math.max(4, R * .024); g.lineCap = 'round';
    for (var i = 0; i < 40; i++) { var a = i / 40 * 6.283; g.beginPath(); g.moveTo(Math.cos(a) * R * .885, Math.sin(a) * R * .885); g.lineTo(Math.cos(a) * R * .955, Math.sin(a) * R * .955); g.stroke(); }
    [-1.5708, .5236, 2.618].forEach(function (a) { g.save(); g.rotate(a + 1.5708); g.fillStyle = PLAST2; rr(g, -R * .15, -R * .835, R * .3, R * .1, R * .03); g.fill(); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(-R * .15, -R * .745, R * .3, R * .012); g.restore(); });
    g.strokeStyle = 'rgba(80,72,60,.38)'; g.lineWidth = Math.max(2, R * .012); g.beginPath(); g.arc(0, 0, R * .8, 0, 6.283); g.stroke();
    [[-1, 1], [1, -1]].forEach(function (d) { g.save(); g.translate(d[0] * R * .5, d[1] * R * .56); g.fillStyle = 'rgba(40,34,28,.55)'; el(g, 0, 0, R * .035, R * .035); rr(g, -R * .013, 0, R * .026, R * .07, 3); g.fill(); g.restore(); });
    label(g, 0, R * .04, R, o);
    /* the front's green power light, peeking past the rim and blinking (frame 0 reads as the thing on your ceiling, jury r1 fix 6) */
    if (o.led != null) { var la = -.62, lx = Math.cos(la) * R * 1.0, ly = Math.sin(la) * R * 1.0;
      if (o.led > 0) { var gr = g.createRadialGradient(lx, ly, 2, lx, ly, R * .16); gr.addColorStop(0, 'rgba(120,255,150,' + (.55 * o.led) + ')'); gr.addColorStop(1, 'rgba(120,255,150,0)'); g.fillStyle = gr; el(g, lx, ly, R * .16, R * .16); }
      g.fillStyle = '#2d3a30'; el(g, lx, ly, R * .045, R * .045); g.fillStyle = o.led > 0 ? mixc([60, 110, 70], [150, 255, 170], o.led) : '#3f6b4a'; el(g, lx, ly, R * .032, R * .032); }
    g.restore();
  }
  function ledBlink(t) { var f = ((t % .5) + .5) % .5; return f < .14 ? 1 - f / .14 * .3 : 0; }
  /* the date label on the back: MFG (from 0.5 s), the year, EXAMPLE on every frame, a barcode and fine print (no words) */
  function label(g, cx, cy, R, o) {
    var lw = R * 1.34, lh = R * .8, x0 = cx - lw / 2, y0 = cy - lh / 2;
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x0 + 4, y0 + 6, lw, lh);
    g.fillStyle = LABELP; g.fillRect(x0, y0, lw, lh);
    g.strokeStyle = 'rgba(33,29,38,.55)'; g.lineWidth = Math.max(2, R * .008); g.strokeRect(x0 + R * .03, y0 + R * .03, lw - R * .06, lh - R * .06);
    var dim = o.dim || 0, yc = dim > 0 ? mixc(hex(INK), [150, 144, 134], dim) : INK;
    onprop(function () {
      if (o.mfg > 0) { var ex = EXITING; if (o.mfg < 1) EXITING = true; txt(g, OURS.mfg, x0 + R * .1, cy - R * .25, Math.max(36, R * .15), yc, 'left', 900, DISP, 0, o.mfg, 36, 'condensed'); EXITING = ex; }
      tag(g, OURS.example, cx + lw / 2 - R * .1 - 92, cy - R * .25, 1, 0, 300, INK, LABELP, 36);
      var ypx = R * .4, q = o.q || 0, digs = OURS.year.split('');
      if (q <= 0) {
        if (dim > 0) txt(g, OURS.year, cx + R * .018 * dim, cy + R * .05 + R * .014 * dim, ypx, 'rgba(150,144,134,' + (.5 * dim) + ')', 'center', 900, DISP, 0, 1, 40, 'extra-condensed');
        txt(g, OURS.year, cx, cy + R * .05, ypx, yc, 'center', 900, DISP, 0, 1, 40, 'extra-condensed');
      } else {
        font(g, ypx, 900, DISP, 'extra-condensed'); var dw = g.measureText('0').width * 1.02, nr = NOREC; NOREC = true;
        digs.forEach(function (d, i) { var on = q * 4 > i + .5; txt(g, on ? '?' : d, cx + (i - 1.5) * dw, cy + R * .05, ypx, on ? '#5d564c' : INK, 'center', 900, DISP, 0, 1, 40, 'extra-condensed'); });
        NOREC = nr;
      }
    });
    var bx = x0 + R * .1, by = cy + R * .22, r = mulberry(8150);
    g.fillStyle = INK; for (var i = 0; i < 26; i++) { var w = 1.5 + r() * 4.5; if (bx + w > x0 + R * .58) break; g.fillRect(bx, by, w * R / 370, R * .12); bx += w * R / 370 + 2.5 * R / 370; }
    for (var j = 0; j < 3; j++) scribble(g, x0 + R * .68, by + R * .02 + j * R * .045, R * (j === 2 ? .3 : .54), 8160 + j, Math.max(2, R * .008), '#8a8276');
  }
  /* the face: vent rings, the TEST button, the green power light, the battery hatch on the rim (o.hatch 0..1 open) */
  function alarmFace(g, x, y, R, rot, o) {
    o = o || {};
    g.save(); g.translate(x, y); g.rotate(rot || 0); if (o.sx != null) g.scale(Math.max(.002, o.sx), 1);
    if (!o.noprop) prop(g, o.name || 'alarm', -R, -R, R + 14, R + 20);
    g.fillStyle = 'rgba(0,0,0,.42)'; el(g, 14, 20, R, R);
    piece(g, ptsEl(0, 0, R, R), PLAST, 8201, 2.5, 0);
    g.save(); g.beginPath(); g.arc(0, 0, R, 0, 6.283); grainIn(g, -R, -R, 2 * R, 2 * R, 8202, .7); g.restore();
    g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.arc(-R * .1, -R * .12, R * .9, 3.4, 5.2); g.arc(-R * .1, -R * .12, R * .7, 5.2, 3.4, true); g.fill();
    g.strokeStyle = 'rgba(70,62,52,.55)'; g.lineCap = 'round';
    [.5, .64, .78].forEach(function (rr0, ri) { g.lineWidth = Math.max(5, R * .03); for (var k = 0; k < 8; k++) { var a0 = k / 8 * 6.283 + ri * .2 + .12, a1 = a0 + 6.283 / 8 - .26; if (rr0 > .7 && a0 > 1.0 && a0 < 2.2) continue; g.beginPath(); g.arc(0, 0, R * rr0, a0, a1); g.stroke(); } });
    /* the battery hatch on the rim, bottom */
    var hk = clamp(o.hatch || 0, 0, 1), hx = R * .3, hy0 = R * .8, hy1 = R * .965;
    if (hk > 0) {
      g.fillStyle = '#1b1f27'; rr(g, -hx, hy0, hx * 2, hy1 - hy0, 6); g.fill();
      var fh = (hy1 - hy0) * (1 - 2 * hk);   /* the flap swings down about its bottom edge: + is closed (above), − is open (below) */
      g.fillStyle = PLAST2; rr(g, -hx, Math.min(hy1, hy1 - fh), hx * 2, Math.max(2, Math.abs(fh)), 6); g.fill();
      g.strokeStyle = 'rgba(70,62,52,.6)'; g.lineWidth = 3; rr(g, -hx, Math.min(hy1, hy1 - fh), hx * 2, Math.max(2, Math.abs(fh)), 6); g.stroke();
    } else {
      g.fillStyle = PLAST2; rr(g, -hx, hy0, hx * 2, hy1 - hy0, 6); g.fill();
      g.strokeStyle = 'rgba(70,62,52,.6)'; g.lineWidth = 3; rr(g, -hx, hy0, hx * 2, hy1 - hy0, 6); g.stroke();
      g.fillStyle = 'rgba(70,62,52,.5)'; rr(g, -R * .07, hy0 + R * .05, R * .14, R * .05, 4); g.fill();
    }
    /* the button */
    var pr = clamp(o.press || 0, 0, 1), br = R * .22 * (1 - .06 * pr);
    g.fillStyle = 'rgba(0,0,0,.3)'; el(g, 5, 8, br, br);
    g.fillStyle = pr > .3 ? '#8d959e' : '#a7afb8'; el(g, 0, 0, br, br);
    g.fillStyle = 'rgba(255,255,255,' + (.22 * (1 - pr)) + ')'; el(g, -br * .15, -br * .2, br * .7, br * .55);
    if (o.lit > 0) { g.save(); g.globalAlpha *= o.lit; g.strokeStyle = AMBER; g.lineWidth = R * .03; g.beginPath(); g.arc(0, 0, br + R * .03, 0, 6.283); g.stroke(); g.restore(); }
    onprop(function () { txt(g, OURS.test, 0, R * .005, Math.max(36, R * .12), '#2f343c', 'center', 900, DISP, br * 1.7, 1, 36, 'condensed'); });
    /* the green power light (a slow, loop-periodic glow) */
    var led = o.led == null ? .6 + .4 * lp(CURT, 31, .1) : o.led;
    g.fillStyle = '#1d2a22'; el(g, R * .42, -R * .44, R * .045, R * .045);
    g.fillStyle = 'rgba(120,220,140,' + (.45 + .55 * led) + ')'; el(g, R * .42, -R * .44, R * .03, R * .03);
    if (o.check != null) checkMark(g, R * .6, R * .5, R * .23, o.check, o.checkGrey);
    g.restore();
  }
  /* a teal ✓ in a paper disc; k 0..1 how much of the stroke is drawn; grey: it stopped */
  function checkMark(g, x, y, r, k, grey) {
    if (k <= 0) return;
    g.save(); g.translate(x, y);
    g.globalAlpha *= clamp(k * 6, 0, 1);
    g.fillStyle = 'rgba(0,0,0,.3)'; el(g, 5, 7, r, r);
    g.fillStyle = grey ? '#cfc7b6' : '#e6f3ef'; el(g, 0, 0, r, r);
    var P = [[-r * .5, 0], [-r * .12, r * .4], [r * .55, -r * .42]], L1 = Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]), L2 = Math.hypot(P[2][0] - P[1][0], P[2][1] - P[1][1]), d = k * (L1 + L2);
    g.strokeStyle = grey ? '#8a8276' : '#2f7d70'; g.lineWidth = r * .2; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(P[0][0], P[0][1]);
    if (d <= L1) g.lineTo(lerp(P[0][0], P[1][0], d / L1), lerp(P[0][1], P[1][1], d / L1));
    else { g.lineTo(P[1][0], P[1][1]); g.lineTo(lerp(P[1][0], P[2][0], (d - L1) / L2), lerp(P[1][1], P[2][1], (d - L1) / L2)); }
    g.stroke(); g.restore();
  }
  /* the inside (cut-away): the board, the test button's three traces; POWER (battery) and HORN light, the sensor stays dark.
     o: {pw, hn, q, sensorTag, made, bOld, bNew, isNew} */
  function interior(g, x, y, R, o) {
    o = o || {};
    g.save(); g.translate(x, y);
    prop(g, 'alarm', -R, -R, R + 14, R + 20);
    g.fillStyle = 'rgba(0,0,0,.42)'; el(g, 14, 20, R, R);
    g.fillStyle = PLAST3; el(g, 0, 0, R, R);
    g.fillStyle = BOARD; el(g, 0, 0, R * .93, R * .93);
    g.save(); g.beginPath(); g.arc(0, 0, R * .93, 0, 6.283); grainIn(g, -R, -R, 2 * R, 2 * R, 8302, .9); g.restore();
    var SEN = [-R * .43, -R * .3], HRN = [R * .43, -R * .3], BAT = [R * .16, R * .55], BTN = [0, R * .05];
    /* traces: dim copper; the lit ones amber */
    function trace(to, k, dashed) {
      g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
      g.strokeStyle = 'rgba(160,140,100,.35)'; g.lineWidth = R * .03; if (dashed) g.setLineDash([R * .05, R * .04]);
      g.beginPath(); g.moveTo(BTN[0], BTN[1]); g.lineTo(BTN[0], lerp(BTN[1], to[1], .5)); g.lineTo(to[0], lerp(BTN[1], to[1], .5)); g.lineTo(to[0], to[1]); g.stroke(); g.setLineDash([]);
      if (k > 0) { var L = [[BTN[0], BTN[1]], [BTN[0], lerp(BTN[1], to[1], .5)], [to[0], lerp(BTN[1], to[1], .5)], [to[0], to[1]]], tot = 0, i; for (i = 1; i < 4; i++) tot += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]);
        var d = k * tot; g.strokeStyle = AMBER; g.lineWidth = R * .045; g.beginPath(); g.moveTo(L[0][0], L[0][1]);
        for (i = 1; i < 4 && d > 0; i++) { var sl = Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]), f = Math.min(1, d / sl); g.lineTo(lerp(L[i - 1][0], L[i][0], f), lerp(L[i - 1][1], L[i][1], f)); d -= sl; }
        g.stroke(); }
      g.restore();
    }
    trace(SEN, 0, true); trace(HRN, o.hn || 0); trace([BAT[0] - R * .2, BAT[1] - R * .12], o.pw || 0);
    /* the sensor chamber: a dark labyrinth, never lit; the ? when the button is done */
    g.fillStyle = '#111418'; el(g, SEN[0], SEN[1], R * .25, R * .25);
    g.strokeStyle = '#3a414c'; g.lineWidth = R * .022; for (var i = 0; i < 3; i++) { g.beginPath(); g.arc(SEN[0], SEN[1], R * (.08 + i * .06), i * 1.3, i * 1.3 + 4.8); g.stroke(); }
    if (o.q > 0) qmark(g, SEN[0], SEN[1] + R * .02, R * .36, CREAM, o.q, -.08 + .05 * lp(CURT, 23, .3), lerp(1.5, 1, eout(clamp(o.q * 1.5, 0, 1))));
    /* the horn: a brass disc; lit = an amber ring and three sound arcs */
    var hn = o.hn || 0;
    g.fillStyle = '#7a6347'; el(g, HRN[0], HRN[1], R * .25, R * .25);
    g.fillStyle = hn > .5 ? '#e6c27a' : BRASS; el(g, HRN[0], HRN[1], R * .2, R * .2);
    g.fillStyle = '#9c7a48'; el(g, HRN[0], HRN[1], R * .08, R * .08);
    if (hn > 0) { g.save(); g.globalAlpha *= hn; g.strokeStyle = AMBER; g.lineWidth = R * .035; g.beginPath(); g.arc(HRN[0], HRN[1], R * .29, 0, 6.283); g.stroke(); g.restore(); }
    /* the battery bay and the battery (lying on its side): the old one slides out left, the new one in from the right */
    g.fillStyle = '#161a20'; rr(g, BAT[0] - R * .4, BAT[1] - R * .17, R * .8, R * .34, 10); g.fill();
    var bo = o.bOld || 0, bn = o.bNew == null ? 0 : o.bNew;
    g.save(); g.beginPath(); g.arc(0, 0, R * .93, 0, 6.283); g.clip();
    if (bo < 1) { g.save(); g.globalAlpha *= 1 - seg(bo, .6, 1); batt9(g, BAT[0] - R * .7 * eio(bo), BAT[1], R / 300 * 1.0, 1.5708, { glow: (o.pw || 0) * (1 - bo) }); g.restore(); }
    if (bn > 0) batt9(g, BAT[0] + R * .7 * (1 - eio(bn)), BAT[1], R / 300 * 1.0, 1.5708, { fresh: true, glow: (o.pw || 0) * bn });
    g.restore();
    /* the button in the middle */
    g.fillStyle = 'rgba(0,0,0,.35)'; el(g, BTN[0] + 4, BTN[1] + 6, R * .12, R * .12);
    g.fillStyle = '#a7afb8'; el(g, BTN[0], BTN[1], R * .12, R * .12);
    if ((o.pw || 0) + hn > 0) { g.save(); g.globalAlpha *= Math.max(o.pw || 0, hn); g.strokeStyle = AMBER; g.lineWidth = R * .03; g.beginPath(); g.arc(BTN[0], BTN[1], R * .155, 0, 6.283); g.stroke(); g.restore(); }
    /* the labels sit beside their parts, on the board */
    onprop(function () {
      if (o.pw > 0) chip(g, OURS.power, -R * .5, R * .5, { px: 46, wt: 900, bg: CREAM, fg: INK, r: 10, st: 'condensed', rot: -.02, a: clamp(o.pw * 2, 0, 1), s: lerp(1.25, 1, eout(clamp(o.pw * 1.6, 0, 1))) });
      if (hn > 0) chip(g, OURS.horn, HRN[0], HRN[1] + R * .39, { px: 46, wt: 900, bg: CREAM, fg: INK, r: 10, st: 'condensed', rot: .02, a: clamp(hn * 2, 0, 1), s: lerp(1.25, 1, eout(clamp(hn * 1.6, 0, 1))) });
      if (o.sensorTag > 0) chip(g, OURS.sensor, SEN[0], SEN[1] + R * .39, { px: 40, wt: 900, line: CREAM, lw: 3, fg: CREAM, bg: 'rgba(17,20,24,.92)', r: 10, st: 'condensed', rot: -.02, a: o.sensorTag, shadow: false });
      if (o.isNew > 0) chip(g, OURS.isnew, BAT[0] + R * .26, BAT[1] - R * .26, { px: 44, wt: 900, bg: TEAL, fg: INK, r: 10, st: 'condensed', rot: .05, a: clamp(o.isNew * 2, 0, 1), s: lerp(1.3, 1, eout(o.isNew)) });
    });
    if (o.made > 0) { g.save(); g.translate(SEN[0] + R * .06, SEN[1] - R * .34); onprop(function () { chip2(g, OURS.made, 0, 0, { px: 42, w: 230, rot: -.03, bg: CREAM, fg: INK, sub: [OURS.example], subpx: 36, subst: 'condensed', a: clamp(o.made * 2, 0, 1), s: lerp(1.2, 1, eout(o.made)) }); }); g.restore(); }
    g.restore();
  }
  /* the 2-minute ring around the small alarm: a dark track, an amber arc for what is left, 12 ticks */
  function ring2(g, x, y, r, k, a) {
    if (a <= 0) return;
    g.save(); g.globalAlpha *= a; g.lineCap = 'round';
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 22; g.beginPath(); g.arc(x + 4, y + 6, r, 0, 6.283); g.stroke();
    g.strokeStyle = '#3a4452'; g.lineWidth = 20; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.stroke();
    if (k > 0) { g.strokeStyle = AMBER; g.lineWidth = 20; g.beginPath(); g.arc(x, y, r, -1.5708, -1.5708 + 6.283 * k); g.stroke(); }
    g.strokeStyle = 'rgba(244,237,224,.7)'; g.lineWidth = 4; for (var i = 0; i < 12; i++) { var an = i / 12 * 6.283; g.beginPath(); g.moveTo(x + Math.cos(an) * (r - 8), y + Math.sin(an) * (r - 8)); g.lineTo(x + Math.cos(an) * (r + 8), y + Math.sin(an) * (r + 8)); g.stroke(); }
    g.restore();
  }
  /* sound rings on both sides of an alarm (it beeps / it goes off): k 0..1 one pulse */
  function soundRings(g, x, y, R, k, n) {
    if (k <= 0 || k >= 1) return;
    g.save(); g.lineCap = 'round'; g.strokeStyle = CREAM;
    for (var i = 0; i < (n || 3); i++) {
      var f = clamp(k * 1.6 - i * .25, 0, 1); if (f <= 0 || f >= 1) continue;
      g.globalAlpha = Math.sin(Math.PI * f); g.lineWidth = 12 - i * 2;
      var rr0 = R + 30 + i * 34 + 40 * f;
      g.beginPath(); g.arc(x, y, rr0, -.5, .5); g.stroke(); g.beginPath(); g.arc(x, y, rr0, Math.PI - .5, Math.PI + .5); g.stroke();
    }
    g.restore(); g.globalAlpha = 1;
  }
  /* the month strip: 12 tiles; the first n get a teal tick */
  function monthStrip(g, y, n, a, slide) {
    if (a <= 0) return;
    var w = 64, gap = 5, x0 = 510 - (12 * w + 11 * gap) / 2;
    g.save(); g.globalAlpha *= clamp(a, 0, 1); g.translate(0, slide || 0);
    var ex = EXITING; if (a < 1 || (slide || 0) !== 0) EXITING = true;
    for (var i = 0; i < 12; i++) {
      var x = x0 + i * (w + gap), on = clamp(n - i, 0, 1);
      g.fillStyle = 'rgba(0,0,0,.35)'; rr(g, x + 4, y - 50 + 6, w, 100, 8); g.fill();
      g.fillStyle = PAPER; rr(g, x, y - 50, w, 100, 8); g.fill();
      g.fillStyle = INK; rr(g, x, y - 50, w, 16, 6); g.fill();
      prop(g, 'month strip', x, y - 50, x + w, y + 50);
      onprop(function () { txt(g, OURS.months[i], x + w / 2, y - 12, 36, INK, 'center', 900, DISP, w - 4, 1, 30, 'extra-condensed'); });
      if (on > 0) { g.save(); g.strokeStyle = '#2f7d70'; g.lineWidth = 7; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x + 16, y + 24); g.lineTo(x + 28, y + 36); var f = clamp(on * 2 - .5, 0, 1); if (on > .5) g.lineTo(x + 28 + 22 * f, y + 36 - 26 * f); g.stroke(); g.restore(); }
    }
    EXITING = ex; g.restore();
  }
  /* the loupe: a cream rim, glass, a dark handle */
  function loupeP(g, x, y, r, rot) {
    g.save(); g.translate(x, y); g.rotate(rot || 0);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.save(); g.translate(8, 12); rr(g, r * .78, -16, r * 1.1, 32, 14); g.fill(); g.restore();
    g.fillStyle = '#3a3340'; rr(g, r * .78, -16, r * 1.1, 32, 14); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 22; g.beginPath(); g.arc(6, 9, r, 0, 6.283); g.stroke();
    g.strokeStyle = '#e8e2d4'; g.lineWidth = 18; g.beginPath(); g.arc(0, 0, r, 0, 6.283); g.stroke();
    g.fillStyle = 'rgba(200,230,240,.1)'; el(g, 0, 0, r - 9, r - 9);
    g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, r - 22, 3.6, 4.4); g.stroke();
    g.restore();
  }
  /* the calendar card: an ink header, the year, EXAMPLE; a page flip between two states (f 0..1) */
  function calCard(g, x, y, f, a) {
    if (a <= 0) return;
    var w = 270, h = 370;
    g.save(); g.translate(x, y); g.globalAlpha *= clamp(a, 0, 1);
    prop(g, 'calendar', -w / 2, -h / 2, w / 2 + 8, h / 2 + 11);
    g.fillStyle = 'rgba(0,0,0,.38)'; g.fillRect(-w / 2 + 8, -h / 2 + 11, w, h);
    g.fillStyle = PAPER; cut(g, [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], mulberry(8401), 1.3);
    g.fillStyle = '#3a3340'; for (var i = 0; i < 5; i++) el(g, -w / 2 + 40 + i * 47, -h / 2 + 8, 7, 7);
    var st = f < .5 ? 0 : 1, sy = Math.abs(Math.cos(Math.PI * f));
    var ex = EXITING; if (f > 0 && f < 1) EXITING = true;
    g.save(); g.translate(0, -h / 2 + 20); g.scale(1, sy); g.translate(0, h / 2 - 20);
    g.fillStyle = INK; rr(g, -w / 2 + 12, -h / 2 + 24, w - 24, 78, 10); g.fill();
    onprop(function () {
      txt(g, st ? OURS.cal10 : OURS.calMade, 0, -h / 2 + 64, 48, st ? AMBER : CREAM, 'center', 900, DISP, w - 40, 1, 36, 'condensed');
      txt(g, st ? OURS.y25 : OURS.year, 0, 30, 136, INK, 'center', 900, DISP, w - 30, 1, 60, 'extra-condensed');
    });
    g.restore();
    EXITING = ex;
    onprop(function () { tag(g, OURS.example, 0, h / 2 - 48, 1, 0, 240, INK, PAPER, 36); });
    g.restore();
  }
  /* the screwdriver and the stopwatch for the desk */
  function screwdriverP(g, x, y, rot) {
    g.save(); g.translate(x, y); g.rotate(rot);
    g.fillStyle = 'rgba(0,0,0,.35)'; rr(g, -150 + 6, -22 + 8, 150, 44, 18); g.fill();
    g.fillStyle = '#c9584a'; rr(g, -150, -22, 150, 44, 18); g.fill(); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(-140, -14, 130, 8);
    g.fillStyle = '#aab2bb'; g.fillRect(0, -7, 150, 14); g.fillStyle = '#8d99a6'; poly(g, [[150, -7], [172, -3], [172, 3], [150, 7]]); g.fill();
    g.restore();
  }
  function stopwatchP(g, x, y, k) {
    g.save(); g.translate(x, y);
    g.fillStyle = 'rgba(0,0,0,.35)'; el(g, 6, 9, 80, 80);
    g.fillStyle = '#aab2bb'; rr(g, -14, -104, 28, 22, 6); g.fill();
    g.fillStyle = '#e8e2d4'; el(g, 0, 0, 80, 80); g.fillStyle = '#f6f1e6'; el(g, 0, 0, 66, 66);
    g.strokeStyle = '#3a3340'; g.lineWidth = 3; for (var i = 0; i < 12; i++) { var a = i / 12 * 6.283; g.beginPath(); g.moveTo(Math.cos(a) * 56, Math.sin(a) * 56); g.lineTo(Math.cos(a) * 64, Math.sin(a) * 64); g.stroke(); }
    var an = -1.5708 + 6.283 * k; g.strokeStyle = '#3a3340'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(an) * 52, Math.sin(an) * 52); g.stroke();
    g.fillStyle = '#3a3340'; el(g, 0, 0, 8, 8);
    g.restore();
  }
  /* =====================================================================================================
     ACT A: THE BACK (hook, stake, ask). Frame 0: the back of the alarm (2015 · EXAMPLE) under STILL GOOD?, 4 words; it
     glides up and untwists from frame 1. On "goes off" it shrinks left and rings, the 2-minute ring drains round it.
     ===================================================================================================== */
  function eA(t) { return sio(seg(t, 0, 1.1)); }
  function shrinkK(t) { return eio(seg(t, K.goes - .04, K.goes + .4)); }
  function poseBack(t, e, sk) {
    var o = orb(t, 5, 6, 20, .1), x = 510 + o[0], y = lerp(1080, 966, e) + o[1], R = lerp(318, 364, e), rot = lerp(-.55, 0, e) + .012 * lp(t, 13, .2);
    if (sk > 0) { x = lerp(x, 352 + o[0] * .6, sk); y = lerp(y, 846 + o[1] * .6, sk); R = lerp(R, 218, sk); }
    return { x: x, y: y, R: R, rot: rot };
  }
  var BY = 522;
  function banner(g, a, out, t) {
    if (a <= 0 || out >= 1) return;
    var h = 150, ex = EXITING; if (out > 0 || a < 1) EXITING = true;
    font(g, 118, 900, DISP, 'extra-condensed'); var s1 = OURS.good, w = g.measureText(s1).width + 70;
    g.save(); g.translate(510, BY + 3 * lp(t || 0, 17, .3)); if (out > 0) { var eo = eio(out); g.rotate(-.1 * eo); g.translate(-120 * eo, -90 * eo); g.globalAlpha *= 1 - eo; }
    g.globalAlpha *= a; g.rotate(-.012);
    g.fillStyle = 'rgba(0,0,0,.4)'; rr(g, -w / 2 + 9, -h / 2 + 12, w, h, 10); g.fill();
    g.fillStyle = PAPER; rr(g, -w / 2, -h / 2, w, h, 10); g.fill(); rr(g, -w / 2, -h / 2, w, h, 10); grainIn(g, -w / 2, -h / 2, w, h, 9101, .8);
    prop(g, 'banner', -w / 2, -h / 2, w / 2, h / 2);
    onprop(function () { txt(g, s1, 0, 8, 118, INK, 'center', 900, DISP, 0, 1, 60, 'extra-condensed'); });
    g.restore(); EXITING = ex;
  }
  function searchCard(g, x, y, t, t0, out) {
    var a = seg(t, t0 - .1, t0); if (a <= 0 || out >= 1) return;
    var w = 820, h = 170, eo = eio(out), drop = 1.6 * (1 - eout(seg(t, t0 - .1, t0 + .04)));
    g.save(); var ex = EXITING; if (a < 1 || eo > 0 || drop > .15) EXITING = true;
    g.translate(x, y - 50 * drop); if (eo > 0) { g.translate(0, -70 * eo); g.globalAlpha *= 1 - eo; }
    var press = bump(t, t0, .2); g.scale(1 - .02 * press, 1 - .04 * press);
    g.globalAlpha *= a;
    g.fillStyle = 'rgba(0,0,0,.38)'; rr(g, -w / 2 + 8, -h / 2 + 11, w, h, 40); g.fill();
    g.fillStyle = PAPER; rr(g, -w / 2, -h / 2, w, h, 40); g.fill();
    rr(g, -w / 2, -h / 2, w, h, 40); grainIn(g, -w / 2, -h / 2, w, h, 9150, .7);
    prop(g, 'search bar', -w / 2, -h / 2, w / 2, h / 2);
    g.strokeStyle = INK; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.arc(-w / 2 + 50, -30, 17, 0, 6.283); g.stroke(); g.beginPath(); g.moveTo(-w / 2 + 62, -18); g.lineTo(-w / 2 + 76, -4); g.stroke();
    var L = OURS.query;
    onprop(function () {
      L.forEach(function (s, i) { txt(g, s, -w / 2 + 96, -30 + i * 58, 56, INK, 'left', 900, DISP, w - 140, 1, 40, 'condensed'); });
      tag(g, OURS.recreated, w / 2 - 150, 42, 1, .02, 240, INK, PAPER, 36);
    });
    if (Math.floor(t * 3) % 2) { font(g, 56, 900, DISP, 'condensed'); var cw = g.measureText(L[1]).width; g.fillStyle = INK; g.fillRect(-w / 2 + 102 + cw, 4, 5, 52); }
    EXITING = ex; g.restore();
  }
  function scopeChip(g, t, a) {
    if (a <= 0) return;
    quiet(function () { chip(g, SRC.scope, 510, 1398 + 2 * lp(t, 15, .2), { px: 48, wt: 900, bg: INK, fg: CREAM, line: CREAM, lw: 3, r: 12, st: 'condensed', rot: .006, a: a, s: lerp(1.14, 1, eout(clamp(a * 1.4, 0, 1))), maxw: 830 }); }, a < 1);
  }
  function swLift(t) { return eio(seg(t, K.goes + .2, K.less)); }
  function swPose(t, k) { var o = orb(t, 4, 5, 17, .6); return { x: lerp(760, 735, k) + o[0] * k, y: lerp(1650, 790, k) + o[1] * k, s: lerp(1, 1.6, k) }; }
  function backScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t, TS); return; }
    var sk = shrinkK(t), p = poseBack(t, eA(t), sk);
    /* the escape window lives on the desk stopwatch (lifted, 2.6x), not on the alarm: it is time to get out, not the alarm's life (jury r1 fix 5) */
    var sl = swLift(t);
    if (sl > 0) { var sp = swPose(t, sl); g.save(); g.translate(sp.x, sp.y); g.scale(sp.s, sp.s); stopwatchP(g, 0, 0, seg(t, K.two, K.story + 1.5) * 3); g.restore();
      ring2(g, sp.x, sp.y, 82 * sp.s + 26, 1 - .92 * seg(t, K.two, K.story + .4), seg(t, K.less - .1, K.less + .1)); }
    var mfg = seg(tq(t), .5, .62), q = seg(t, K.old - .02, K.old + .3);
    var ring = bump(t, K.goes - .02, .95);
    g.save(); var jig = ring > 0 ? 3 * Math.sin(t * 60) * ring : 0; g.translate(jig, 0);
    quiet(function () { alarmBack(g, p.x, p.y, p.R, p.rot, { mfg: mfg, q: q, led: t < K.stake ? ledBlink(t) : 0 }); }, t < 1.12 || (sk > 0 && sk < 1) || mfg < 1);
    g.restore();
    soundRings(g, p.x, p.y, p.R, seg(t, K.goes, K.goes + .55), 3); soundRings(g, p.x, p.y, p.R, seg(t, K.goes + .45, K.goes + 1.0), 3);
    /* the ? swings onto the label in the pause after "yours?" */
    var qa = seg(t, K.Q - .06, K.Q);
    if (qa > 0) qmark(g, p.x + p.R * .72, p.y - p.R * .62, 140, CREAM, qa, .1 + .08 * Math.sin((t - K.Q) * 5) * Math.exp(-(t - K.Q) * 1.5), lerp(1.7, 1, eout(seg(t, K.Q - .06, K.Q + .12))));
    /* < 2 MIN on "two", the U3 clipping from "goes off" */
    if (t >= K.two - .08) quiet(function () { card(g, OURS.min2, 735, 1028, t, K.two, null, 76, 320, null, true); }, t < K.two + .02);
    PLATEDIR = 1;
    quiet(function () { plate2(g, 100, 1120, 825, SRC.u3, 44, SRC.uby, 38, 9801, seg(t, K.goes + .32, K.goes + .5), 0); }, t < K.goes + .5);
    scopeChip(g, t, seg(tq(t), .78, .86));
    banner(g, 1, seg(t, K.SB - .12, K.SB - .02), t);
    searchCard(g, 510, BY, t, K.SB, 0);
  }

  /* =====================================================================================================
     ACT B: THE CEILING (story, guess, low, reset). The face up on a plaster ceiling; the battery swap, the monthly test,
     the beep, the ✓ that stops; the cover peels: the button lights POWER and HORN, the sensor stays dark (?).
     ===================================================================================================== */
  var FX = 510, FY = 792, FR = 286;
  function poseFace(t) { var o = orb(t, 4, 5, 18, .3); return { x: FX + o[0], y: FY + o[1], R: FR, rot: .01 * lp(t, 11, .5) }; }
  /* the cover: on the alarm, peeling off up and right on "First Alert", lying on the desk, flying back to snap on in the pause */
  function coverState(t) {
    var off0 = K.first - .02, off1 = off0 + .42, down1 = off1 + .42, back0 = K.SNAP - .34, back1 = K.SNAP;
    if (t < off0 || t >= back1) return { on: true };
    var p = poseFace(t), DX = 700, DY = 1640;
    if (t < off1) { var k = eio(seg(t, off0, off1)); return { x: p.x + 140 * k, y: p.y + 70 * Math.sin(Math.PI * k * .5), rot: .5 * k, sy: 1, s: 1 - .2 * k, k: k }; }
    if (t < down1) { var f = eio(seg(t, off1, down1)); return { x: lerp(p.x + 140, DX, f), y: lerp(p.y + 70, DY, f * f), rot: lerp(.5, .1, f), sy: lerp(1, .36, f), s: lerp(.8, .5, f), fall: true }; }
    if (t < back0) return { x: DX, y: DY, rot: .1, sy: .36, s: .5, desk: true };
    var b = eio(seg(t, back0, back1)); return { x: lerp(DX, p.x, b), y: lerp(DY, p.y, b) - 120 * Math.sin(Math.PI * b), rot: lerp(.1, 0, b), sy: lerp(.36, 1, b), s: lerp(.5, 1, b), fall: true };
  }
  function checkK(t) { return .62 * eout(seg(t, K.BP, K.BP + .25)); }   /* the ✓ starts on the beep's frame, draws 60 % and stops there: the test checks only part of the alarm */
  function faceOpts(t) {
    var hk = eio(seg(t, K.swap - .02, K.swap + .16)) * (1 - eio(seg(t, K.HATCH - .1, K.HATCH)));
    var pr = Math.max(bump(t, K.test - .04, .22), bump(t, K.BP - .1, .2) * .6);
    return { hatch: hk, press: pr, check: t < K.first + .5 ? checkK(t) : null, checkGrey: t >= K.low, led: t > K.BP - .02 && t < K.BP + .35 ? 1 : null, lit: 0 };
  }
  /* the batteries of the swap: the old one slides out of the hatch and falls (to the desk); the new one rises from the shelf */
  function oldBatt(t) {
    var a0 = K.swap + .08, a1 = K.swap + .3, f1 = a1 + .45;
    if (t < a0 || t >= f1) return null;
    var p = poseFace(t), sx = p.x, sy = p.y + FR * .9;
    if (t < a1) return { x: sx, y: sy + 90 * eio(seg(t, a0, a1)) - 50, rot: 0, clip: true };
    var f = seg(t, a1, f1); return { x: lerp(sx, 300, f), y: lerp(sy + 40, 1640, f * f), rot: -1.3 * f, fall: true, s: lerp(.72, 1.1, f) };
  }
  function newBatt(t) {
    var r0 = K.battery - .04, r1 = K.battery + .36, i1 = K.every + .22, p = poseFace(t), sx = p.x, sy = p.y + FR * .9;
    if (t < r0) return { x: 760, y: 1178, rot: .06, shelf: true, s: 1.15 };
    if (t < r1) { var f = eio(seg(t, r0, r1)); return { x: lerp(760, sx, f), y: lerp(1178, sy + 40, f) - 90 * Math.sin(Math.PI * f), rot: lerp(.06, 0, f), s: lerp(1.15, .72, f) }; }
    if (t < i1) return { x: sx, y: sy + 40 - 90 * eio(seg(t, r1, i1)), rot: 0, clip: true };
    return null;
  }
  function battClip(g, p) { var R = FR; g.beginPath(); g.rect(p.x - R * .3, p.y + R * .8, R * .6, 900); g.clip(); }
  function ceilScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t, TB); ceilingPlaster(g, t); return; }
    var E0 = S('ceil').t0, ex0 = EXITING; if (t < E0 + .05) EXITING = true;
    var p = poseFace(t), cv0 = coverState(t), fo = faceOpts(t);
    /* the inside, under the cover */
    var pw = seg(t, K.power - .02, K.power + .22), hn = seg(t, K.horn - .02, K.horn + .22);
    var inside = !cv0.on;
    if (inside) interior(g, p.x, p.y, p.R, { pw: pw, hn: hn, q: seg(t, K.QS - .06, K.QS), sensorTag: seg(t, K.mainly - .02, K.mainly + .12), made: seg(t, K.newB - .02, K.newB + .14), bOld: seg(t, K.newB - .04, K.newB + .36), bNew: seg(t, K.batteryR - .06, K.batteryR + .3), isNew: seg(t, K.batteryR + .26, K.batteryR + .4) });
    /* the batteries in and out of the hatch (story) */
    var ob = oldBatt(t), nb = newBatt(t);
    if (ob && ob.clip) { g.save(); battClip(g, p); batt9(g, ob.x, ob.y, .72, ob.rot); g.restore(); }
    if (nb && nb.clip) { g.save(); battClip(g, p); batt9(g, nb.x, nb.y, .72, nb.rot, { fresh: true }); g.restore(); }
    if (cv0.on) alarmFace(g, p.x, p.y, p.R, p.rot, fo);
    if (nb && !nb.clip) { batt9(g, nb.x, nb.y, nb.s || .72, nb.rot, { fresh: true }); if (nb.shelf) prop(g, 'battery', nb.x - 64 * nb.s, nb.y - 100 * nb.s, nb.x + 64 * nb.s, nb.y + 100 * nb.s); }
    EXITING = ex0;
    /* press ring (no hand) on "press", the beep's rings in the pause, the ✓ starts on "beeps" (drawn on the face) */
    var prk = seg(t, K.press - .06, K.test);
    if (prk > 0 && prk < 1) { g.save(); g.globalAlpha *= Math.sin(Math.PI * prk); g.strokeStyle = CREAM; g.lineWidth = 10; g.beginPath(); g.arc(p.x, p.y, FR * .22 + 90 * (1 - prk), 0, 6.283); g.stroke(); g.restore(); }
    soundRings(g, p.x, p.y, p.R, seg(t, K.BP, K.BP + .6), 3);
    /* the tags: EXAMPLE · 9-VOLT ALARM through the routine; STILL TEST MONTHLY · USFA from "says" to the wipe */
    var sw = seg(t, K.says - .1, K.says + .06);
    quiet(function () {
      if (sw < 1) tag(g, OURS.ex9, 510, 460 + 2 * lp(t, 19, .1), 1 - sw, -.01, 820, CREAM, 'rgba(16,22,28,.9)', 38);
      if (sw > 0) chip(g, SRC.monthly, 510, 460 + 2 * lp(t, 19, .1), { px: 48, wt: 900, bg: CREAM, fg: INK, line: INK, lw: 3, r: 12, st: 'condensed', rot: -.01, a: sw, s: lerp(1.15, 1, eout(sw)), maxw: 820 });
    }, (sw > 0 && sw < 1) || t < E0 + .05);
    /* the routine: EVERY YEAR on "every"; the month strip on "every month" (ticks sweep), out as the clipping comes */
    var eyA = seg(t, K.every - .04, K.every + .1), stripOut = seg(t, K.says - .3, K.says - .12);
    if (eyA > 0 && stripOut < 1) quiet(function () { g.save(); if (stripOut > 0) peelT(g, 340, 1250, eio(stripOut)); chip(g, OURS.every, 510, 1214 + 2 * lp(t, 17, .6), { px: 66, wt: 900, bg: CREAM, fg: INK, r: 12, st: 'condensed', rot: -.025, a: eyA, s: lerp(1.25, 1, eout(eyA)) }); g.restore(); }, eyA < 1 || stripOut > 0);
    var ms = 1;   /* the year strip is on stage from the wipe (the lower third never empties, jury r1 fix 4); its ticks sweep on "every month" */
    if (ms > 0 && stripOut < 1) monthStrip(g, 1340, 12 * seg(t, K.everyM, K.monthEnd + .05), ms * (1 - stripOut), 120 * (1 - eout(ms)) + 80 * eio(stripOut));
    /* the cover in flight passes behind the clippings (its part below the stage is drawn by fallPass) */
    var csF = coverState(t);
    if (!csF.on && !csF.desk) { g.save(); g.translate(csF.x, csF.y); g.rotate(csF.rot); g.scale(csF.s, csF.s * csF.sy); alarmFace(g, 0, 0, FR, 0, { noprop: true, check: t < K.first + .5 ? checkK(t) : null, checkGrey: true }); g.restore(); }
    /* the low point: F8 on "says"; then F10 on "And" (reset) */
    PLATEDIR = 1;
    quiet(function () { plate2(g, 100, 1152, 825, SRC.f8, 44, SRC.fby, 40, 9811, seg(t, K.says - .08, K.says + .1), seg(t, K.reset - .26, K.reset - .1)); }, t < K.says + .1 || t > K.reset - .26);
    quiet(function () { plate2(g, 100, 1108, 825, SRC.f10, 44, SRC.fby, 40, 9812, seg(t, K.reset - .12, K.reset + .06), 0); }, t < K.reset + .06);
  }
  /* the plaster ceiling (act B's ground): stipple, a faint seam, a slow light pool, no words */
  function ceilingPlaster(g, t) {
    var r = mulberry(5151);
    g.save(); g.globalAlpha = .5;
    for (var i = 0; i < 900; i++) { var x = r() * W, y = 300 + r() * 1200; g.fillStyle = r() < .5 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.08)'; el(g, x, y, 2 + r() * 3, 2 + r() * 3); }
    g.restore();
    var lx = 510 + 60 * lp(t, 3, .2), gr = g.createRadialGradient(lx, 760, 60, lx, 760, 620); gr.addColorStop(0, 'rgba(255,240,210,.10)'); gr.addColorStop(1, 'rgba(255,240,210,0)');
    g.fillStyle = gr; g.fillRect(0, 300, W, 1200);
  }

  /* =====================================================================================================
     ACT C: THE BACK AGAIN (flip, label, hero). The face twists and flips to its back; the loupe finds the date; the
     calendar counts 10 years from it; USFA's rule; the stamp lands in the pause with the sealed-alarm scope under it.
     ===================================================================================================== */
  var CX0 = 378, CY0 = 716, CR = 240;
  function flipK(t) { return { tw: eio(seg(t, K.flipW - .04, K.flipW + .36)) * (1 - eio(seg(t, K.over, K.LAND))), sx: Math.cos(Math.PI * eio(seg(t, K.flipW + .18, K.LAND))) }; }
  function poseTurn(t) { var o = orb(t, 4, 5, 16, .7), m = eio(seg(t, K.label - .3, K.label + .3)), h = eio(seg(t, K.hero - .1, K.hero + .45)); return { x: lerp(lerp(510, CX0, m), HX, h) + o[0] * (1 - .6 * h), y: lerp(lerp(772, CY0, m), HY, h) + o[1] * (1 - .6 * h), R: lerp(lerp(300, CR, m), HR, h), rot: .012 * lp(t, 13, .4) }; }
  var HX = 426, HY = 738, HR = 325;   /* the payoff pose: the alarm 650 px wide, its label clear, the stamp under it (jury r1 fix 3) */
  /* the loupe's path: on the desk (left), up the left edge in the gap, onto the label on "date", back down after the line */
  function loupeAt(t) {
    var p = poseTurn(t), L = [p.x - 10, p.y + 30], up0 = K.label - .3, up1 = K.date, dn0 = vEnd(K.labelW) + .02, dn1 = dn0 + .35;
    if (t < up0 - .3) return { desk: true, x: 210, y: 1640 };
    if (t < up0) return { desk: true, x: lerp(210, -220, eio(seg(t, up0 - .3, up0))), y: 1640 };
    if (t < up1) { var f = eio(seg(t, up0, up1)); return { x: lerp(-170, L[0], f), y: lerp(640, L[1], f) - 60 * Math.sin(Math.PI * f), r: 132, fly: true }; }
    if (t < dn0) return { x: L[0] + 4 * lp(t, 29, .2), y: L[1] + 3 * lp(t, 31, .5), r: 132, on: true };
    if (t < dn1) { var b = eio(seg(t, dn0, dn1)); return { x: lerp(L[0], -200, b), y: lerp(L[1], 660, b), r: 132, fly: true }; }
    return { desk: true, x: lerp(-220, 210, eio(seg(t, dn1, dn1 + .4))), y: 1640 };
  }
  function turnScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t, TC); return; }
    var E0 = S('turn').t0, ex0 = EXITING; if (t < E0 + .05) EXITING = true;
    var p = poseTurn(t), fk = flipK(t), rot = p.rot + .55 * fk.tw;
    var sharp = seg(t, K.date + .05, K.date + .45);
    quiet(function () {
      if (fk.sx > 0) alarmFace(g, p.x, p.y, p.R, rot, { sx: fk.sx, led: null });
      else alarmBack(g, p.x, p.y, p.R, rot, { sx: -fk.sx, mfg: 1, dim: 1 - sharp });
    }, t < K.LAND + .02);
    EXITING = ex0;
    /* the loupe magnifies the label (crisp inside the glass) */
    var L = loupeAt(t);
    if (L.on || (L.fly && t > K.date - .2 && t < K.date + .1)) {
      g.save(); g.beginPath(); g.arc(L.x, L.y, L.r - 9, 0, 6.283); g.clip();
      g.fillStyle = LABELP; g.fillRect(L.x - L.r, L.y - L.r, 2 * L.r, 2 * L.r);
      g.translate(L.x, L.y); g.scale(1.32, 1.32); g.translate(-L.x, -L.y);
      quiet(function () { g.save(); g.translate(p.x, p.y); g.rotate(rot); label(g, 0, p.R * .04, p.R, { mfg: 1 }); g.restore(); }, true);
      g.restore();
      loupeP(g, L.x, L.y, L.r, .7);
    }
    /* the calendar card lands in the pause after "label."; flips 2015 → 2025 on "ten years" */
    var ca = seg(t, K.CAL - .2, K.CAL), cf = eio(seg(t, K.ten - .12, K.ten + .12));
    var ch = eio(seg(t, K.hero - .1, K.hero + .45));
    if (ca > 0) quiet(function () { g.save(); g.translate(260 * (1 - eout(ca)), 0); g.translate(lerp(778, 806, ch) + 3 * lp(t, 17, .2), lerp(706, 600, ch)); g.scale(lerp(1, .8, ch), lerp(1, .8, ch)); calCard(g, 0, 0, cf, ca); g.restore(); }, ca < 1 || (cf > 0 && cf < 1) || (ch > 0 && ch < 1));
    /* the clippings: F11 through the label line, peeled as the hero line starts; U1 straight after it (no empty half-frame), to the end */
    PLATEDIR = 1;
    quiet(function () { plate2(g, 100, 1152, 825, SRC.f11, 44, SRC.fby, 40, 9821, 1, seg(t, K.hero - .14, K.hero + .02)); }, t > K.hero - .14);
    quiet(function () { plate2(g, 100, 1214, 825, SRC.u1, 44, SRC.uby, 40, 9822, seg(t, K.hero + .02, K.hero + .2), 0); }, t < K.hero + .2);
    /* the scope of the rule, under the stamp's place: printed on "replace", held through the hero */
    var sa = seg(t, K.AN + .22, K.AN + .36);   /* the scope prints just after the stamp, in the same pause: rule, scope and source in one frame */
    if (sa > 0) quiet(function () { onprop(function () { chip2(g, OURS.sealed, 510, 1140 + 2 * lp(t, 13, .8), { px: 50, w: 700, rot: -.01, bg: CREAM, fg: INK, line: INK, a: sa, s: lerp(1.15, 1, eout(sa)) }); }); }, sa < 1);
  }
  /* the hero stamp: REPLACE AT 10 YEARS under the label. No ink before the hit: it lands on the thump in the pause after
     "says:" (the voice then reads it), peels as the end wipe starts */
  function heroStamp(g, t) {
    if (t < K.AN - .034 || t >= K.PEEL + .2 || sceneAt(t) !== 2 && !(sceneAt(t) === 3 && t < K.PEEL + .2)) return;
    var p = poseTurn(t), c = [p.x, p.y + p.R * .68], eo = eio(seg(t, K.PEEL, K.PEEL + .18));
    var dq = seg(t, K.AN - .034, K.AN), s = lerp(1.12, 1, dq * dq) - .025 * bump(t, K.AN, .16), a = 1, hov = false;   /* no ink before the thump: it inks on the hit's frame */
    var tex = stampTex(OURS.hero, HOT, 82, .7, '#f6efe2', .3);
    quiet(function () {
      g.save(); if (eo > 0) peelT(g, c[0] - 120, c[1] + 60, eo);
      g.globalAlpha *= a;
      g.translate(c[0], c[1]); g.rotate(-.105); g.scale(s, s);
      var oldP = ONPROP; ONPROP = true;
      if (!hov) recBox(g, -tex.w / 2, -tex.h / 2, tex.w / 2, tex.h / 2, 'REPLACE AT 10 YEARS');
      tex.lines.forEach(function (s2, i) { var ly = (i - (tex.lines.length - 1) / 2) * tex.px * 1.17; seen(g, s2, xbox(g, -tex.w / 2, ly - tex.px * .55, tex.w / 2, ly + tex.px * .55)); });
      g.drawImage(tex, -tex.w / 2, -tex.h / 2); ONPROP = oldP; g.restore();
    }, a < 1 || eo > 0);
  }

  /* =====================================================================================================
     THE END CARD: frame 0's layout (STILL GOOD?, the back, 2015, EXAMPLE, no stamp); it glides back to frame 0's place.
     ===================================================================================================== */
  function eEnd(t) { return 1 - eio(seg(t, TEND - .95, TEND - .3)); }
  function endScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t - TEND, TS); return; }
    var E0 = S('endc').t0, ex = EXITING; if (t < E0 + .05) EXITING = true;
    var e = eEnd(t), p = poseBack(t - TEND, e, 0), mfg = 1 - seg(t, TEND - .7, TEND - .4);
    quiet(function () { alarmBack(g, p.x, p.y, p.R, p.rot, { mfg: mfg, led: t > K.endEnd ? ledBlink(t - TEND) : 0 }); }, true);
    EXITING = ex;
    scopeChip(g, t - TEND, 1 - seg(t, TEND - .7, TEND - .4));
    banner(g, 1, 0, t - TEND);
  }

  /* ---------- the grounds ---------- */
  var TS = [hex('#2b3a50'), hex('#3b4c64'), hex('#1c2635')], TB = [hex('#3c4658'), hex('#4b566b'), hex('#283040')], TC = [hex('#33293a'), hex('#4a3c52'), hex('#1f1924')];
  var PAL = { back: TS, ceil: TB, turn: TC, endc: TS };
  function palAt(id, t) { return PAL[id]; }
  var STG = TS[2];

  /* ---------- the top band (y 0–300, under TikTok's top bar): a paper ceiling strip with the empty base plate and a light
     whose pull chain swings; no words ---------- */
  var CEILP = null;
  function topBand(g, t, id) {
    if (!CEILP) { var r = mulberry(61); CEILP = [[-40, -40], [W + 40, -40]]; for (var x = W + 40; x >= -40; x -= 30) CEILP.push([x, 282 + (r() - .5) * 10]); }
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    g.save(); g.translate(0, 10); g.fillStyle = 'rgba(0,0,0,.35)'; poly(g, CEILP); g.fill(); g.restore();
    g.fillStyle = '#5a6577'; poly(g, CEILP); g.fill();
    g.save(); poly(g, CEILP); g.clip(); grainIn(g, 0, 0, W, 300, 6161, 1);
    g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(0, 250, W, 14); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, 264, W, 18);
    /* the light: a paper dome, its chain swinging */
    var sw = .22 * lp(t, 7, .15);
    g.fillStyle = '#e8e2d4'; g.beginPath(); g.ellipse(250, 150, 90, 34, 0, 0, 6.283); g.fill();
    g.fillStyle = 'rgba(255,240,200,.25)'; g.beginPath(); g.ellipse(250, 150, 70, 24, 0, 0, 6.283); g.fill();
    g.save(); g.translate(250, 182); g.rotate(sw); g.strokeStyle = '#aab2bb'; g.lineWidth = 4; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 74); g.stroke(); g.setLineDash([]); g.fillStyle = '#aab2bb'; el(g, 0, 80, 8, 8); g.restore();
    /* the base plate where the alarm lives: empty in the acts where the alarm is in our hands */
    var bpA = id === 'ceil' ? 0 : 1;
    g.save(); g.translate(790, 160); g.rotate(.2 * lp(t, 2, .4));
    g.fillStyle = 'rgba(0,0,0,.3)'; el(g, 5, 7, 92, 92);
    g.fillStyle = '#d3cbba'; el(g, 0, 0, 92, 92); g.fillStyle = '#5a6577'; el(g, 0, 0, 58, 58);
    g.fillStyle = '#d3cbba'; [0, 2.094, 4.189].forEach(function (a) { g.save(); g.rotate(a); rr(g, -20, -80, 40, 22, 6); g.fill(); g.restore(); });
    g.fillStyle = '#8d99a6'; el(g, -40, 0, 8, 8); el(g, 40, 0, 8, 8);
    if (!bpA) { g.fillStyle = '#ebe5d7'; el(g, 0, 0, 86, 86); }
    g.restore();
    g.restore();
    g.restore();
  }

  /* ---------- the desk (y 1452 down, under TikTok's caption): no words, a job in every act ---------- */
  function fallK(t, a, d) { return eio(seg(t, a, a + (d || .32))); }
  function coverFlat(g, x, y, s, rot, sy) {
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s * (sy == null ? 1 : sy));
    alarmFace(g, 0, 0, FR, 0, { noprop: true, led: 0, hatch: 0 }); g.restore();
  }
  function pileBack(g, t, sw) {
    var o = orb(t, 4, 3, 13, .4);
    screwdriverP(g, 300 + o[0], 1650 + o[1], -.16 + .03 * lp(t, 9, .2));
    if (sw >= 0) stopwatchP(g, 760 - o[0], 1650, sw);
  }
  function pileCeil(g, t) {
    var o = orb(t, 4, 3, 13, .4);
    var landed = t >= K.swap + .75;
    if (landed) batt9(g, 300 + o[0], 1640 + o[1] + 20 * (1 - eout(seg(t, K.swap + .75, K.swap + .95))) * 0, 1.1, -1.3 + .02 * lp(t, 9, .3));
    else screwdriverP(g, 300 + o[0], 1650 + o[1], -.16);
    var cs = coverState(t); if (cs.desk) coverFlat(g, cs.x + o[0], cs.y, cs.s, cs.rot, cs.sy);
    if (t >= K.newB + .4) batt9(g, 470 - o[0], 1655 + o[1], .72, -1.5 + .02 * lp(t, 11, .1));
  }
  function pileTurn(g, t) {
    var o = orb(t, 4, 3, 13, .4), L = loupeAt(t);
    screwdriverP(g, 700 - o[0], 1650 + o[1], .12 + .03 * lp(t, 9, .2));
    if (L.desk) loupeP(g, L.x + o[0], L.y + o[1], 110, .5);
  }
  function pileDraw(g, t, id) {
    g.save(); g.beginPath(); g.rect(0, 1432, W, H); g.clip();
    if (id === 'back') pileBack(g, t, swLift(t) > 0 ? -1 : 0);
    else if (id === 'endc') pileBack(g, t, 0);
    else if (id === 'ceil') pileCeil(g, t);
    else if (id === 'turn') pileTurn(g, t);
    g.restore();
  }
  /* what is in flight between the stage and the desk (drawn unclipped, over everything but the captions) */
  function fallPass(g, t, id) {
    if (id === 'ceil' || (WIPE && WIPE.id === 'ceil')) {
      var ob = oldBatt(t); if (ob && ob.fall) batt9(g, ob.x, ob.y, ob.s || .72, ob.rot);
      var cs = coverState(t);
      if (!cs.on && !cs.desk && sceneAt(t) === 1) { g.save(); g.beginPath(); g.rect(0, 1428, W, H); g.clip(); g.translate(cs.x, cs.y); g.rotate(cs.rot); g.scale(cs.s, cs.s * cs.sy); alarmFace(g, 0, 0, FR, 0, { noprop: true, check: t < K.first + .5 ? checkK(t) : null, checkGrey: true }); g.restore(); }
    }
    if (id === 'turn') { var L = loupeAt(t); if (L.fly && !(t > K.date - .2 && t < K.date + .1)) loupeP(g, L.x, L.y, L.r, .7); }
  }

  /* ---------- captions ---------- */
  var CAPGROUPS = { hook: [[2, 2]], stake: [[4], [4, 6]], ask: [[2, 3]], story: [[3, 4]], guess: [[3, 2], [2]], low: [[4], [4, 4]], reset: [[4, 5]], flip: [[4]], label: [[3, 6]], heroA: [[5]], heroB: [[4, 3]], end: [[2, 3]] };
  var CAPS = [];
  VO.lines.forEach(function (l) {
    var G = CAPGROUPS[l.id]; if (!G) return; var i = 0, LW = [];
    /* "U." + "S." read as one word on the card (U.S.) */
    l.words.forEach(function (w, j) { var pv = LW[LW.length - 1]; if (pv && /^[A-Z]\.$/.test(pv.w) && /^[A-Z]\.$/.test(w.w)) { LW[LW.length - 1] = { w: pv.w + w.w, t0: pv.t0, t1: w.t1 }; } else LW.push(w); });
    G.forEach(function (card0) { var n = card0.reduce(function (a, b) { return a + b; }, 0), ws = LW.slice(i, i + n); i += n; CAPS.push({ id: l.id, t0: ws[0].t0, t1: ws[ws.length - 1].t1, words: ws, split: card0 }); });
    if (i !== LW.length) throw new Error('caption groups for ' + l.id + ' cover ' + i + ' of ' + l.words.length + ' words');
  });
  var STRESS = [['hook', 'expires.'], ['stake', 'two'], ['ask', 'old'], ['story', 'swap'], ['guess', 'beeps.'], ['low', 'power'], ['low', 'horn.'], ['reset', "doesn't"], ['flip', 'flip'], ['label', 'date'], ['heroB', 'ten'], ['end', 'good?']]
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
    var o1 = !nx ? K.SWAP + .001 : keep ? ns - (nx.id === 'end' ? .2 : .04) : Math.min(card0.t1 + .5, ns - (nx.id === 'end' ? .2 : .04)), o0 = o1 - .1;
    if (card0.id !== 'end') SC.forEach(function (Sc) { var tr = Sc.t0 - (Sc.tw || 0); if (tr > s + .3 && tr < ns && tr + .06 < o1) { o1 = tr + .06; o0 = o1 - .1; } });
    if (!nx) o0 = o1 - .001;   /* the end card cuts, it never ghosts into the banner */
    var fi = seg(t, s, s + .08), out = 1 - seg(t, o0, o1);
    if (fi * out <= 0) return;
    var k = clamp(spring(t - s, 3.2, .8), 0, 1.04);
    var BIG = false; g.save(); var cpx = BIG ? 120 : CAPPX, CW = BIG ? 900 : 800, CST = BIG ? 'extra-condensed' : 'semi-expanded'; font(g, cpx, CW, DISP, CST);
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
  var NOISE, SCENES = { backScene: backScene, ceilScene: ceilScene, turnScene: turnScene, endScene: endScene };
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
    topBand(g, t, WIPE && WIPE.wy < 300 ? WIPE.id : Sc.id);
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
    var a = 'Your smoke alarm expires.', ap = fit(a, 62, 'semi-expanded', 800);
    g.fillStyle = CREAM; g.fillText(a, CX, 352);
    var b = 'Replace it 10 years from the date on its label.', bp = fit(b, 50, 'condensed', 800);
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
  var GAIN = { c1: .0022, t1: .0008, c2: .0009, bp: .002, t2: .0008, th: .0007, sw: .0006, c3: .0008, an: .001, w1: .0006, w2: .0006, w3: .0008 };   /* w3 sits in the open pause before the end line (no duck): half the gain */   /* relative only: render.mjs peak-normalizes the stem; voiceover.py sets the voice from duck.smr_db against the room bed */
  var TYPE = { c1: 'click', t1: 'tick', c2: 'click', bp: 'beep', t2: 'tick', th: 'thud', sw: 'swish', c3: 'click', an: 'thump', w1: 'slap', w2: 'slap', w3: 'slap' };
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
    /* the test beep: a short 3.1 kHz chirp with a paper edge (a real alarm's pitch, kept to 0.09 s) */
    function beepS(t, g) { g = g || 1; var m = t + .075, e = t + .15;   /* a two-tone 3.0/3.2 kHz square chirp (crest ~1, so it is heard without raising the stem's peak) over a 1.5 kHz body, 0.15 s (jury r1 fix 1) */
      osc('square', 3000, t, m, 1, [[t, 0], [t + .004, 1.6 * g], [m - .006, 1.5 * g], [m, 0]], .02);
      osc('square', 3200, m, e, 1, [[m, 0], [m + .004, 1.6 * g], [e - .012, 1.5 * g], [e, 0]], .02);
      osc('sine', 1550, t, e, 1, [[t, 0], [t + .006, .3 * g], [e - .015, .25 * g], [e, 0]], .02); }
    function popS(t, g) { g = g || 1; var o = osc('sine', 520, t, t + .1, 1, [[t, 0], [t + .003, .4 * g], [t + .09, 0]], .02); o.frequency.exponentialRampToValueAtTime(260, t + .09); paperHit(t, g * .9); }
    /* the erase sheet's sweep: a paper swish, band-passed noise that rises 700 Hz → 2.8 kHz and falls away */
    function swishS(t, g) { var n = noise(t, .13), bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = .9; bp.frequency.setValueAtTime(700, t); bp.frequency.exponentialRampToValueAtTime(2800, t + .1); var ob = bus(1, .04); ob.gain.value = 0; n.connect(bp); bp.connect(ob); env(ob.gain, [[t, 0], [t + .035, 5.5 * g], [t + .07, 3.8 * g], [t + .1, 0]]); }
    EV.forEach(function (e) {
      /* every hit carries a 1-3 kHz paper layer so it reads on a phone speaker (jury r1) */
      if (e.type !== 'thump' && e.type !== 'thud' && e.type !== 'swish' && e.type !== 'beep') { var lb = Math.min(.07, e.t1 - e.t); band(e.t, lb, 1800, .9, 4 * e.g, .001, .03); band(e.t + .004, lb - .008, 2600, 1.1, 3 * e.g, .001, .02); }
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
      else if (e.type === 'beep') beepS(e.t, e.g);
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
  window.FILM = { POSTERPX: function () { return POSTERPX; }, bare: function () { ctx.setTransform(1, 0, 0, 1, 0, 0); stage(ctx); }, W: W, H: H, DUR: DUR, TEND: TEND, POSTER: Math.round((K.heroEnd + .35) * 30) / 30 + 1 / 60, SLUG: 'smokealarm', SHOTS: SHOTS, init: init, render: render, frame: frame, LIVE: LIVE, K: K, GT: GT, HOLD: HOLD, SC: SC, CAPMIN: function () { return CAPMIN; } };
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


