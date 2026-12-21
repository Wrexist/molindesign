/* "Silent mode won't stop your alarm." — Factory #52 (silentalarm) on Tech, explained, after ../lowpowermode/ (#51).
   A vertical explainer written in code, narrated first and cut to the voice: every visual beat is keyed to a word time
   from vo/vo.js (window.VO, written by tools/voiceover.py) with at(id, word). Pure function of t.
   Contract: window.FILM, DUR, render(t), READY, EV, TEXTS(t), SCORE(ctx).
   All cut paper, no people (no hands, no faces): one giant paper alarm clock, a generic phone (round punch-hole, no logo)
   with re-created screens, a nightstand, Apple Support's own words on clippings.
   The native move: the bells. Ringing = the bells and hammer shake and sound arcs fan out; buzzing = the bells stop dead
   and the whole clock shudders sideways. At `fix` the clock flips like a card and its back grows into the alarm's
   re-created edit sheet (Sound: None). The end card is the same still clock; the last 0.45 s ring it back into frame 0.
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
  var BODY = { thump: .2, knock: .14, slap: .1, pop: .12, tick: .05, click: .06, bell: .25, buzz: .21 };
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
     THE SOURCE'S STRINGS (one block, so a correction is one edit). BRIEF.md §3a, read 2026-12-21 (curl, HTTP 200):
       A = Apple Support 118444 "How to set and change alarms on your iPhone", Published Date: November 30, 2026.
     Every string the picture quotes is here, word for word (upper-cased for the paper type; line breaks only where the
     paper wraps; "…" at every cut). Re-created UI words (Repeat, Label, Sound, Snooze, None, Sounds & Haptics,
     Ringtone and Alerts) are Apple's own names from the same page. Our labels: OURS.
     ===================================================================================================== */
  var SRC = {
    apple: 'APPLE SUPPORT', scope: 'iPHONE CLOCK ALARMS', scopeBy: 'APPLE',
    a1: ['“DO NOT DISTURB, THE', 'RING/SILENT SWITCH, AND', 'SILENT MODE DON’T AFFECT', 'THE ALARM SOUND.”'],            /* A1 */
    a2: ['“…THE ALARM', 'STILL SOUNDS.”'],                                                                       /* A2, cut */
    a5: ['“IF YOUR ALARM ONLY VIBRATES,', 'MAKE SURE THAT YOUR ALARM', 'SOUND ISN’T SET TO NONE.”'],               /* A5, first sentence */
    vol: ['VOLUME BUTTONS', 'OR SETTINGS ›', 'SOUNDS & HAPTICS'],                                                 /* A4 */
    ios27: ['iOS 27:', 'SEPARATE ALARM', 'VOLUME OPTION'],                                                          /* A7, fine print */
    ui: { rows: ['Repeat', 'Label', 'Sound', 'Snooze'], none: 'None', sh: 'Sounds & Haptics', ra: 'Ringtone and Alerts' }
  };
  var OURS = {
    head: ['IS YOURS', 'ON SILENT?'], query: ['DOES SILENT MODE', 'STOP ALARMS'], recreated: 'RE-CREATED', example: 'EXAMPLE',
    ex630: ['6:30 AM', 'EXAMPLE'], another: ['ANOTHER MORNING', 'EXAMPLE'], silent: 'SILENT', action: 'OR ACTION BUTTON',
    hero: 'SOUND ≠\nNONE', steps: ['CLOCK', 'ALARMS', 'EDIT'], asound: 'A SOUND'
  };

  var K = {
    hook: start('hook'), stop: at('hook', 'stop'), hookEnd: lend('hook'),
    dnd: start('dnd'), disturb: at('dnd', 'Disturb'), either: at('dnd', 'either.'), appleD: at('dnd', 'Apple'), dndEnd: lend('dnd'),
    ask: start('ask'), buzzQ: at('ask', 'buzz?'), askEnd: lend('ask'),
    story: start('story'), six: at('story', 'six'), thirty: at('story', 'thirty.'), storyEnd: lend('story'),
    flip: start('flip'), switchW: at('flip', 'switch'), silent: at('flip', 'silent.'), flipEnd: lend('flip'),
    ring: start('ring'), comes: at('ring', 'comes.'), still: at('ring', 'still'), ringEnd: lend('ring'),
    low: start('low'), morning: at('low', 'morning,'), buzzes: at('low', 'buzzes.'), lowEnd: lend('low'),
    fix: start('fix'), make: at('fix', 'make'), soundF: at('fix', 'sound'), none: at('fix', 'None.'), fixEnd: lend('fix'),
    quiet: start('quiet'), qw: at('quiet', 'quiet,'), appleQ: at('quiet', 'Apple'), says: at('quiet', 'says'), volume: at('quiet', 'volume.'), quietEnd: lend('quiet'),
    do1: start('do1'), open: at('do1', 'Open'), clockW: at('do1', 'Clock,'), alarms: at('do1', 'Alarms,'), edit: at('do1', 'Edit.'), do1End: lend('do1'),
    do2: start('do2'), alarmT: at('do2', 'alarm,'), soundT: at('do2', 'Sound,'), pick: at('do2', 'pick'), do2End: lend('do2'),
    end: start('end'), noneE: at('end', 'None?'), endEnd: lend('end')
  };
  /* the hits: each one sits in a voice gap and lands on a visible beat */
  (function () {
    GT.f0 = null;   /* no hit on frame 0: Whisper hears a word edge right under it; the clock is already ringing on screen */                                   /* frame 0: the bells already ringing */
    place('b1', 'bell', K.hookEnd + .1, .12, K.hookEnd, K.dnd + .04);              /* the clock jolts, the search bar lands */
    placeV('pl', 'pop', K.dndEnd + .16, K.dndEnd + .12, K.ask - .2);                /* Apple's A1 settles */
    placeV('z1', 'buzz', K.askEnd + .07, K.askEnd + .04, K.story - .3);               /* the preview buzz */
    GT.tk = null; /* Whisper hears a tick after "thirty" as a word */        /* the hands land on 6:30 */
    placeV('ck', 'click', K.flipEnd + .08, K.flipEnd, K.ring + .06);           /* the switch goes to SILENT */
    place('b2', 'bell', K.ringEnd + .1, .12, K.ringEnd, K.low + .04);              /* it still rings */
    placeV('z2', 'buzz', K.fix - .54, K.fix - .6, K.fix - .25);                /* it only buzzes */
    place('an', 'thump', K.fixEnd + .1, .12, K.fixEnd, K.quiet + .04);             /* the hero stamp */
    place('vk', 'click', K.quietEnd + .08, .15, K.quietEnd, K.do1 + .02);          /* the volume button */
    placeV('tp', 'click', K.do1End + .17, K.do1End + .15, K.do2 - .3);                /* EDIT is tapped */
    place('b3', 'bell', K.do2End + .1, .12, K.do2End, K.end + .04);                /* the bells ring again */
    GT.en = null;                                                                   /* no tick under the last word: frame 0's tick opens the loop */                 /* frame 0 again */
  })();
  function gt(n, d) { return GT[n] != null ? GT[n] : d; }
  K.F0 = gt('f0', .02); K.B1 = gt('b1', K.hookEnd + .1); K.PL = gt('pl', K.dndEnd + .08); K.Z1 = gt('z1', K.askEnd + .1); K.TK = gt('tk', K.storyEnd + .08);
  K.CK = gt('ck', K.flipEnd + .08); K.B2 = gt('b2', K.ringEnd + .1); K.Z2 = gt('z2', K.lowEnd + .1); K.AN = gt('an', K.fixEnd + .1); K.VK = gt('vk', K.quietEnd + .08);
  K.TP = gt('tp', K.do1End + .08); K.B3 = gt('b3', K.do2End + .1); K.EN = gt('en', K.endEnd + .08);
  var TEND = Math.round(DUR * 30) / 30;                      /* frame 0 of the next loop sits at TEND */
  var WIPEH = ['w1', 'w2', 'w3', 'w4'];
  var SC = [
    { id: 'test', fn: 'testScene', name: 'The test', t0: 0 },
    { id: 'bed', fn: 'bedScene', name: 'Two mornings', t0: K.story - .02, tw: .36 },
    { id: 'sheet', fn: 'sheetScene', name: 'The back of the clock', t0: K.fix - .02, tw: .36, dir: -1 },
    { id: 'vol', fn: 'volScene', name: 'Volume', t0: K.quiet, tw: .36 },
    { id: 'steps', fn: 'stepsScene', name: 'Check yours', t0: K.do1 + .1, tw: .36, dir: -1 }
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
     THE ALARM CLOCK (the native move). Local coords, face radius R centred at 0,0, ground at y = 1.16 R.
     o.m minutes on the face (610 = 10:10, 390 = 6:30); o.ring 0..1: bells and hammer shake, sound arcs fan out;
     o.buzz 0..1: bells still, the whole clock shudders sideways with vibration marks at its sides; o.sx the flip's
     horizontal scale; o.pulse a short size kick. All shakes are loop-periodic (whole cycles per loop).
     ===================================================================================================== */
  var RIM = '#4f8a83', RIM2 = '#3b6b65', BRASS = '#d9b77f', BRASS2 = '#a8854f', FOOT = '#2a2f38', FACE = '#f6f0e4';
  var RF = Math.max(1, Math.round(7.5 * TEND)) / TEND, AF = Math.max(1, Math.round(2.2 * TEND)) / TEND, ZF = Math.max(1, Math.round(13 * TEND)) / TEND;
  var BA = .98;   /* bell angle from the top (rad) */
  function bellAt(R, s) { return [s * R * 1.0 * Math.sin(BA), -R * 1.0 * Math.cos(BA)]; }
  /* time for the ring arcs: the same as t except within 0.8 s of the loop seam, where it slows to 0.1x and catches up
     (speed 1 - .45 (cos x + cos 2x), which is 1 at both ends of the window and adds up to the same time) */
  function seamT(t) {
    var P = 1.6, tau = t < P / 2 ? t : t > TEND - P / 2 ? t - TEND : null; if (tau === null) return t;
    var x = 6.2832 * tau / P; return t - .45 * (P / 6.2832 * Math.sin(x) + P / 12.5664 * Math.sin(2 * x));
  }
  function shakeT(t) { return Math.sin(6.2832 * RF * t); }
  function buzzT(t) { return Math.sin(6.2832 * ZF * t); }
  function clockP(g, C, o, t) {
    o = o || {}; var R = C.R, ring = clamp(o.ring || 0, 0, 1.4), buzz = clamp(o.buzz || 0, 0, 1);
    var sh = shakeT(t) * (o.sway == null ? 1 : o.sway), zx = buzz * R * .058 * buzzT(t), pk = 1 + (o.pulse || 0) * .05;
    g.save(); g.translate(C.x + zx, C.y); g.rotate((C.rot || 0) + buzz * .02 * buzzT(t + .013)); g.scale((C.s || 1) * pk, (C.s || 1) * pk);
    var sx = o.sx == null ? 1 : o.sx, asx = Math.max(.001, Math.abs(sx));
    if (o.name !== false) prop(g, o.name || 'clock', -R * 1.2, -R * 1.3, R * 1.2, R * 1.17);
    /* sound arcs out of each bell (ring), vibration marks at the sides (buzz) */
    if (ring > .01 && asx > .3) {
      [-1, 1].forEach(function (s) {
        var b = bellAt(R, s), dir = -Math.PI / 2 + s * 1.05;
        for (var i = 0; i < 3; i++) {
          var u = ((AF * seamT(t) + i / 3 + (s > 0 ? .17 : 0)) % 1 + 1) % 1, rr0 = R * (.36 + .5 * u), a = clamp(ring, 0, 1) * (1 - u) * Math.min(1, u * 6);
          if (a <= 0) continue;
          g.save(); g.globalAlpha *= a; g.strokeStyle = CREAM; g.lineCap = 'round'; g.lineWidth = R * .045 * (1 - .4 * u);
          g.beginPath(); g.arc(b[0] * asx, b[1], rr0, dir - .55, dir + .55); g.stroke(); g.restore();
        }
      });
    }
    if (buzz > .01) {
      [-1, 1].forEach(function (s) {
        for (var i = 0; i < 2; i++) {
          var a = buzz * (.55 + .45 * Math.abs(buzzT(t + i * .02))), rr1 = R * (1.2 + i * .14);
          g.save(); g.globalAlpha *= a; g.strokeStyle = CREAM; g.lineCap = 'round'; g.lineWidth = R * .042;
          g.beginPath(); g.arc(0, R * .05, rr1, (s > 0 ? 0 : Math.PI) - .32, (s > 0 ? 0 : Math.PI) + .32); g.stroke(); g.restore();
        }
      });
    }
    g.save(); g.scale(asx, 1);
    if (sx < 0 && o.back) o.back(g, R);
    else clockFront(g, R, o, t, ring, sh);
    g.restore();
    g.restore();
  }
  function clockFront(g, R, o, t, ring, sh) {
    /* feet */
    [-1, 1].forEach(function (s) {
      g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = R * .11; g.lineCap = 'round';
      g.beginPath(); g.moveTo(s * R * .55 + 6, R * .7 + 9); g.lineTo(s * R * .8 + 6, R * 1.1 + 9); g.stroke();
      g.strokeStyle = FOOT; g.beginPath(); g.moveTo(s * R * .55, R * .7); g.lineTo(s * R * .8, R * 1.1); g.stroke();
      g.fillStyle = FOOT; el(g, s * R * .82, R * 1.12, R * .1, R * .045);
    });
    /* the hammer between the bells */
    var hx = R * .13 * ring * sh;
    g.strokeStyle = FOOT; g.lineWidth = R * .045; g.lineCap = 'round';
    g.beginPath(); g.moveTo(0, -R * .95); g.lineTo(hx, -R * 1.2); g.stroke();
    g.fillStyle = BRASS2; el(g, hx, -R * 1.22, R * .07, R * .07);
    /* the bells: domes on short stems, sway with the ring */
    [-1, 1].forEach(function (s) {
      var b = bellAt(R, s), rot = s * BA + .16 * ring * sh, br = R * .34;
      g.save(); g.translate(b[0], b[1]); g.rotate(rot);
      g.strokeStyle = FOOT; g.lineWidth = R * .05; g.beginPath(); g.moveTo(0, br * .1); g.lineTo(0, br * .55); g.stroke();
      g.save(); g.translate(5, 8); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.moveTo(-br, 0); g.bezierCurveTo(-br, -br * 1.25, br, -br * 1.25, br, 0); g.closePath(); g.fill(); g.restore();
      g.fillStyle = BRASS; g.beginPath(); g.moveTo(-br, 0); g.bezierCurveTo(-br, -br * 1.25, br, -br * 1.25, br, 0); g.closePath(); g.fill();
      g.save(); g.clip(); grainIn(g, -br, -br, br * 2, br, 9900 + (s > 0 ? 1 : 0), .8); g.restore();
      g.fillStyle = BRASS2; rr(g, -br * 1.04, -br * .14, br * 2.08, br * .2, br * .08); g.fill();
      g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.ellipse(-br * .38, -br * .55, br * .12, br * .3, -.5, 0, 6.283); g.fill();
      g.fillStyle = FOOT; el(g, 0, -br * .95, br * .12, br * .12);
      g.restore();
    });
    /* the body: a teal rim, the cream face, 12 ticks, the hands */
    g.fillStyle = 'rgba(0,0,0,.4)'; el(g, 10, 14, R, R);
    g.fillStyle = RIM; el(g, 0, 0, R, R);
    g.beginPath(); g.arc(0, 0, R, 0, 6.283); grainIn(g, -R, -R, R * 2, R * 2, 9910, .9);
    g.fillStyle = RIM2; g.beginPath(); g.arc(0, 0, R, .2, 2.4); g.arc(0, 0, R * .9, 2.4, .2, true); g.fill();
    g.fillStyle = FACE; el(g, 0, 0, R * .84, R * .84);
    g.beginPath(); g.arc(0, 0, R * .84, 0, 6.283); grainIn(g, -R, -R, R * 2, R * 2, 9911, .6);
    g.strokeStyle = INK; g.lineCap = 'round';
    for (var i = 0; i < 12; i++) {
      var a = i * Math.PI / 6, big = i % 3 === 0, r0 = R * (big ? .62 : .68), r1 = R * .76;
      g.lineWidth = R * (big ? .05 : .025); g.beginPath(); g.moveTo(Math.sin(a) * r0, -Math.cos(a) * r0); g.lineTo(Math.sin(a) * r1, -Math.cos(a) * r1); g.stroke();
    }
    var M = ((o.m == null ? 610 : o.m) % 720 + 720) % 720, ha = M / 720 * 6.2832, ma = (M % 60) / 60 * 6.2832;
    g.save(); g.translate(4, 6); g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = R * .07; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(ha) * R * .42, -Math.cos(ha) * R * .42); g.stroke(); g.restore();
    g.strokeStyle = INK; g.lineWidth = R * .07; g.beginPath(); g.moveTo(-Math.sin(ha) * R * .08, Math.cos(ha) * R * .08); g.lineTo(Math.sin(ha) * R * .42, -Math.cos(ha) * R * .42); g.stroke();
    g.lineWidth = R * .042; g.beginPath(); g.moveTo(-Math.sin(ma) * R * .1, Math.cos(ma) * R * .1); g.lineTo(Math.sin(ma) * R * .64, -Math.cos(ma) * R * .64); g.stroke();
    /* the second hand: always sweeping (two turns per loop, so the seam matches), so a clock is never a still frame */
    var sa = 6.2832 * 2 * CURT / TEND;
    g.strokeStyle = HOT; g.lineWidth = R * .022; g.beginPath(); g.moveTo(-Math.sin(sa) * R * .16, Math.cos(sa) * R * .16); g.lineTo(Math.sin(sa) * R * .72, -Math.cos(sa) * R * .72); g.stroke();
    g.fillStyle = INK; el(g, 0, 0, R * .07, R * .07); g.fillStyle = BRASS2; el(g, 0, 0, R * .03, R * .03);
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = R * .03; g.beginPath(); g.arc(0, 0, R * .78, 3.6, 4.4); g.stroke();
  }
  /* the hands' minutes: 10:10 is the neutral display; the example sweeps forward to 6:30 */
  var M1010 = 420, M630 = 390 + 720;

  /* =====================================================================================================
     GLYPHS AND THE PHONE (generic: round punch-hole, no notch, no logo). Local 400 × 720; the Ring/Silent switch and the
     volume buttons on the left edge. o.sw 0..1 the switch goes to silent; o.vp 0..1 the volume-up press; o.screen draws
     the screen; o.zx a sideways shudder.
     ===================================================================================================== */
  var PW = 400, PH = 720;
  function bellG(g, x, y, s, col, slash, a) {
    if (a <= 0) return;
    g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha *= clamp(a == null ? 1 : a, 0, 1);
    g.fillStyle = col || CREAM;
    g.beginPath(); g.moveTo(-44, 30); g.bezierCurveTo(-34, 18, -34, -6, -32, -18); g.bezierCurveTo(-28, -44, 28, -44, 32, -18); g.bezierCurveTo(34, -6, 34, 18, 44, 30); g.closePath(); g.fill();
    el(g, 0, 40, 11, 9); el(g, 0, -44, 7, 7);
    if (slash > 0) {
      var k = clamp(slash, 0, 1);
      g.lineCap = 'round'; g.strokeStyle = 'rgba(12,15,19,1)'; g.lineWidth = 20; g.beginPath(); g.moveTo(-46, -50); g.lineTo(-46 + 96 * k, -50 + 104 * k); g.stroke();
      g.strokeStyle = col || CREAM; g.lineWidth = 9; g.beginPath(); g.moveTo(-46, -50); g.lineTo(-46 + 96 * k, -50 + 104 * k); g.stroke();
    }
    g.restore();
  }
  function moonG(g, x, y, s, col, bg, a) {
    if (a <= 0) return;
    g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha *= clamp(a, 0, 1);
    g.fillStyle = col || CREAM; el(g, 0, 0, 40, 40); g.fillStyle = bg; el(g, 20, -14, 34, 34);
    g.restore();
  }
  function clockG(g, x, y, s, ring, buzz, t) {
    clockP(g, { x: x, y: y, R: 60, s: s }, { ring: ring, buzz: buzz, name: false, m: M1010 }, t);
  }
  function phoneS(g, P, o) {
    o = o || {};
    g.save(); g.translate(P.x + (o.zx || 0), P.y); g.rotate(P.rot || 0); g.scale(P.s, P.s);
    /* side buttons (behind the body): the switch, volume up, volume down */
    var sw = clamp(o.sw || 0, 0, 1), vp = clamp(o.vp || 0, 0, 1);
    g.fillStyle = '#3a414c'; rr(g, -PW / 2 - 13, -262, 20, 44, 6); g.fill();
    g.fillStyle = CREAM; rr(g, -PW / 2 - 11, -258 + 18 * sw, 10, 18, 4); g.fill();
    g.fillStyle = '#3a414c'; rr(g, -PW / 2 - 13 + 6 * vp, -190, 20, 78, 8); g.fill(); rr(g, -PW / 2 - 13, -96, 20, 78, 8); g.fill();
    g.fillStyle = 'rgba(0,0,0,.42)'; rr(g, -PW / 2 + 12, -PH / 2 + 16, PW, PH, 60); g.fill();
    g.fillStyle = '#2a2f38'; rr(g, -PW / 2, -PH / 2, PW, PH, 60); g.fill();
    rr(g, -PW / 2, -PH / 2, PW, PH, 60); grainIn(g, -PW / 2, -PH / 2, PW, PH, 9601, .8);
    g.strokeStyle = 'rgba(244,237,224,.35)'; g.lineWidth = 4; rr(g, -PW / 2, -PH / 2, PW, PH, 60); g.stroke();
    prop(g, o.name || 'phone', -PW / 2 - 14, -PH / 2, PW / 2, PH / 2);
    var sx0 = -PW / 2 + 16, sy0 = -PH / 2 + 16, sw0 = PW - 32, sh0 = PH - 32;
    g.fillStyle = SCREEN; rr(g, sx0, sy0, sw0, sh0, 46); g.fill();
    g.save(); rr(g, sx0, sy0, sw0, sh0, 46); g.clip();
    if (o.screen) onprop(function () { o.screen(g, sx0, sy0, sw0, sh0); });
    g.restore();
    g.fillStyle = '#050608'; el(g, 0, -PH / 2 + 46, 12, 12);
    g.restore();
  }
  /* a point in the phone's local coords, on screen */
  function ppt(P, x, y) { var c = Math.cos(P.rot || 0), s = Math.sin(P.rot || 0); return [P.x + P.s * (x * c - y * s), P.y + P.s * (x * s + y * c)]; }
  /* the alarm screen: a night wallpaper, the state glyph (bell → bell with a slash), the moon (Do Not Disturb), the
     little alarm clock the big one magnifies */
  function scrAlarm(t, st) {
    return function (g, sx0, sy0, sw, sh) {
      g.fillStyle = '#1b2433'; g.fillRect(sx0, sy0, sw, sh);
      var dr = 8 * lp(CURT, 2, .3);
      g.fillStyle = '#243149'; poly(g, [[sx0, sy0 + 470], [sx0 + 120 + dr, sy0 + 430], [sx0 + 250, sy0 + 470], [sx0 + sw, sy0 + 420], [sx0 + sw, sy0 + sh], [sx0, sy0 + sh]]); g.fill();
      var cx = sx0 + sw / 2, gy = sy0 + 170;
      var mo = st.moon || 0;
      bellG(g, cx - 70 * mo, gy, 1.25 * (1 + .12 * (st.gp || 0)), CREAM, st.slash || 0, 1);
      if (mo > 0) moonG(g, cx + 80, gy + 4, 1.1 * lerp(1.4, 1, eout(mo)), CREAM, '#1b2433', mo);
      if (st.label > 0) txt(g, OURS.silent, cx, gy + 118, 56, CREAM, 'center', 900, DISP, sw - 40, st.label, 50, 'condensed');
      clockG(g, cx, sy0 + sh - 170, 1.05, st.ring || 0, st.buzz || 0, CURT);
    };
  }
  /* the magnifier cone: two dashed cream lines from a small source span (a0, a1) to a big target span (b0, b1) */
  function cone(g, a0, a1, b0, b1, a, fl) {
    if (a <= 0) return;
    g.save(); g.globalAlpha *= clamp(a, 0, 1);
    g.fillStyle = 'rgba(244,237,224,.05)'; poly(g, [a0, a1, b1, b0]); g.fill();
    g.strokeStyle = 'rgba(244,237,224,' + (.55 + .45 * clamp(fl || 0, 0, 1)) + ')'; g.lineWidth = 5 + 3 * clamp(fl || 0, 0, 1); g.setLineDash([16, 14]); g.lineDashOffset = -30 * Math.round(TEND) * CURT / TEND; g.lineCap = 'round';
    g.beginPath(); g.moveTo(a0[0], a0[1]); g.lineTo(b0[0], b0[1]); g.moveTo(a1[0], a1[1]); g.lineTo(b1[0], b1[1]); g.stroke(); g.setLineDash([]);
    g.restore();
  }
  /* a coral tap ring: grows and settles on t0, fades by t1 */
  function tapRing(g, x, y, t, t0, t1, r) {
    var k = seg(t, t0 - .04, t0 + .3); if (k <= 0) return; var a = 1 - seg(t, t1, t1 + .15); if (a <= 0) return;
    r = r || 34;
    g.save(); g.globalAlpha *= a;
    var e = eout(k); g.strokeStyle = HOT; g.lineWidth = 8; g.beginPath(); g.arc(x, y, r * lerp(.6, 1, e), 0, 6.283); g.stroke();
    g.globalAlpha *= 1 - k; g.lineWidth = 4; g.beginPath(); g.arc(x, y, r * lerp(1, 1.9, e), 0, 6.283); g.stroke();
    g.restore();
  }

  /* ---------- the grounds: one flat paper tone per act; the bedside warms at dawn and greys on the other morning ---------- */
  var TS = [hex('#1f2a3a'), hex('#2b384b'), hex('#141b26')], TN = [hex('#1d2140'), hex('#2a3058'), hex('#12152b')],
      TD = [hex('#4a3441'), hex('#644653'), hex('#2a1c25')], TG = [hex('#2e3338'), hex('#40464d'), hex('#1b1e22')],
      TT = [hex('#1f3b31'), hex('#2a4d40'), hex('#142720')], TC = [hex('#3c2b3f'), hex('#4f3a53'), hex('#25192a')];
  var PAL = { test: TS, bed: TN, sheet: TT, vol: TC, steps: TS };
  function palAt(id, t) {
    if (id === 'bed') return mixT(mixT(TN, TD, eio(seg(t, K.comes - .2, K.comes + .5))), TG, eio(seg(t, K.low - .1, K.morning + .3)));
    return PAL[id];
  }
  var STG = TS[2];

  /* the headline banner: IS YOURS ON SILENT? on one line (frame 0's only words) */
  var BY = 560;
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
  /* the scope chip: iPHONE CLOCK ALARMS · APPLE (≥ 44 px from 0.8 s) */
  function scopeChip(g, x, y, a, sc, out) {
    if (a <= 0 || out >= 1) return;
    var ex = EXITING; if (a < 1 || out > 0) EXITING = true;
    g.save(); if (out > 0) peelT(g, x - 150, y + 80, eio(out));
    onprop(function () { chip2(g, [SRC.scope], x, y, { px: 48, w: 440, sub: [SRC.scopeBy], subpx: 38, subst: 'condensed', bg: CREAM, line: INK, a: a, s: sc, rot: .02 }); });
    g.restore(); EXITING = ex;
  }
  function exTag(g, x, y, a) { if (a > 0) onprop(function () { tag(g, OURS.example, x, y, a, -.02, 240, CREAM, 'rgba(16,22,28,.92)', 38); }); }

  /* =====================================================================================================
     ACT A: THE TEST (hook → ask). Frame 0: IS YOURS ON SILENT?, the giant clock already ringing (settling from 0.92×,
     gliding in), the phone front-right with the bell-with-a-slash on its screen, a dashed cone from the phone's little
     clock up to the big one. Apple's A1 slides in on "Apple" while the clock and phone ease down; on `ask` the bells
     stop and the clock shudders on "buzz".
     ===================================================================================================== */
  var C0 = { x: 416, y: 930, R: 255 }, P0 = { x: 728, y: 1000, s: .96 };
  function f0k(t) { return eio(seg(t, 0, 1.15)); }   /* starts from rest, so the loop seam (which arrives at rest) has no jump */
  function clock0(t) { var e = f0k(t); return { x: C0.x + 60 * (1 - e), y: C0.y + 14 * (1 - e), R: C0.R, s: .9 + .1 * e, rot: .03 * (1 - e) }; }
  function phone0(t) { var e = f0k(t); return { x: P0.x - 30 * (1 - e), y: P0.y - 70 * (1 - e), s: P0.s, rot: -.04 * (1 - e) }; }
  /* the cone from the phone's little clock (screen-local (0, PH/2 - 186)) to the big clock's lower right rim */
  function linkCone(g, P, C, a, fl) {
    var c = ppt(P, 0, PH / 2 - 186), r = 60 * 1.05 * P.s, R = C.R * (C.s || 1);
    cone(g, [c[0] - r, c[1] - r * .4], [c[0] + r * .2, c[1] - r], [C.x + R * Math.cos(2.0), C.y + R * Math.sin(2.0)], [C.x + R * Math.cos(.15), C.y + R * Math.sin(.15)], a, fl);
  }
  function testScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t, TS); return; }
    var dn = eio(seg(t, K.appleD - .1, K.appleD + .45)), gs = (1 - .1 * dn) * (1 + .035 * seg(t, K.ask - .1, K.buzzQ) * (1 - eio(seg(t, K.buzzQ, K.buzzQ + .4))));   /* lean in on the question */
    var ring = 1 - seg(t, K.ask - .05, K.ask + .12), buzz = eio(seg(t, K.buzzQ - .08, K.buzzQ + .05));
    var jolt = bump(t, K.B1 - .02, .3) + .6 * bump(t, K.stop - .03, .3);
    g.save(); g.translate(510, 1420); g.scale(gs, gs); g.translate(-510, -1420);
    var C = clock0(t), P = phone0(t);
    quiet(function () {
      clockP(g, C, { ring: ring * (1 + .4 * jolt), buzz: buzz, m: M1010, pulse: jolt, sway: lerp(.1, 1, eio(seg(t, .05, .8))) }, t);   /* the bells sway gently across the loop seam, then fully */
      linkCone(g, P, C, 1, jolt);
      phoneS(g, P, { sw: 1, zx: buzz * 6 * buzzT(t + .01), screen: scrAlarm(t, { slash: 1, moon: eout(seg(t, K.disturb - .05, K.disturb + .2)), ring: ring, buzz: buzz, gp: bump(t, K.disturb - .03, .3) }) });
    }, t < 1.2 || (dn > 0 && dn < 1));
    g.restore();
    /* iPHONE CLOCK ALARMS · APPLE from 0.8 s, bottom left; peels on `ask` */
    quiet(function () { scopeChip(g, 330 - 220 * Math.pow(1 - eout(seg(t, .5, .8)), 2), 1356, seg(tq(t), .5, .58), lerp(1.12, 1, eout(seg(t, .5, .68))) * (1 + .02 * Math.sin(t * 1.7)), seg(t, K.ask + .1, K.ask + .3)); }, t < .82 || (dn > 0 && dn < 1));
    /* frame 0's headline; the search bar lands with the bell after the hook; Apple's A1 slides in on "Apple" */
    banner(g, 1, seg(t, K.dnd - .16, K.dnd), 0);
    var ain = seg(t, K.dnd - .08, K.dnd + .2), aout = seg(t, K.ask + .06, K.ask + .24);   /* Apple's A1 on "Do Not Disturb"; it peels on "So", before the clock buzzes */
    quiet(function () { var hp = bump(t, K.PL - .02, .26); g.save(); g.translate(510, 590); g.scale(1 + .02 * hp, 1 + .02 * hp); g.translate(-510, -590); plate(g, 130, 455, 760, SRC.a1, 44, [SRC.apple], 9851, ain, aout); g.restore(); }, ain < 1 || aout > 0);
    /* the question beside the clock on "buzz" */
    var qa = seg(t, K.buzzQ - .05, K.buzzQ + .1);
    if (qa > 0) qmark(g, 510, 600, 150, CREAM, qa, .1 + .04 * Math.sin(t * 3), lerp(1.6, 1, eout(qa)) * (1 + .08 * bump(t, K.Z1, .3)));
  }

  /* =====================================================================================================
     ACT B: THE BEDSIDE (story → low). A nightstand fills the lower third; the clock on it (left), the phone on a paper
     stand (right). 6:30 AM · EXAMPLE; the hands sweep to 6:30. The switch panel (a magnified edge) on `flip`: the knob
     slides to SILENT on the click; OR ACTION BUTTON. Dawn on "comes", the bells ring big, A2. Another morning: the ground
     greys, the bells stay still, the clock only shudders. EXAMPLE is on every frame that shows 6:30.
     ===================================================================================================== */
  var CB = { x: 436, y: 962, R: 255 }, PBd = { x: 768, y: 1010, s: .62 }, NS = 1262;
  function nightstand(g, t) {
    var r = mulberry(5151), P = [[-60, NS + 6]];
    for (var x = -60; x <= W + 60; x += 40) P.push([x, NS + (r() - .5) * 6]);
    P.push([W + 60, H + 60]); P.push([-60, H + 60]);
    g.save(); g.translate(0, -10); g.fillStyle = 'rgba(0,0,0,.35)'; poly(g, P); g.fill(); g.restore();
    g.fillStyle = '#8a6a4a'; poly(g, P); g.fill();
    g.fillStyle = '#a3825d'; g.fillRect(-60, NS, W + 120, 34);
    g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(-60, NS + 34, W + 120, 8);
    g.save(); poly(g, P); g.clip();
    for (var i = 0; i < 9; i++) { g.strokeStyle = i % 3 ? 'rgba(52,38,24,.25)' : 'rgba(230,200,160,.14)'; g.lineWidth = 3; g.beginPath(); var y = NS + 60 + i * 20 + r() * 8; g.moveTo(-20, y); for (var xx = 0; xx <= W + 20; xx += 40) g.lineTo(xx, y + 3 * Math.sin(xx * .01 + i)); g.stroke(); }
    g.beginPath(); g.rect(0, NS, W, H - NS); grainIn(g, 0, NS, W, H - NS, 5152, 1.1);
    /* the drawer: a slot and a knob */
    g.fillStyle = 'rgba(0,0,0,.22)'; rr(g, 140, NS + 70, 800, 6, 3); g.fill();
    g.fillStyle = '#5b4430'; el(g, 540, NS + 130, 20, 20); g.fillStyle = 'rgba(255,255,255,.18)'; el(g, 534, NS + 124, 6, 6);
    g.restore();
  }
  function bedBg(g, t) { paperBg(g, t, palAt('bed', t)); nightstand(g, t); }
  /* the switch panel: the phone's edge magnified, the knob slides to SILENT, OR ACTION BUTTON under it */
  var SWP = { x: 382, y: 590, w: 500, h: 262 };
  function switchPanel(g, t, inn, out) {
    if (inn <= 0 || out >= 1) return;
    var x0 = SWP.x - SWP.w / 2, y0 = SWP.y - SWP.h / 2, ei = eout(clamp(inn, 0, 1)), eo = eio(clamp(out, 0, 1)), ex = EXITING;
    g.save();
    if (ei < 1) { g.translate(0, -120 * (1 - ei)); g.globalAlpha *= seg(ei, 0, .6); EXITING = true; }
    if (eo > 0) { EXITING = true; peelT(g, x0, y0 + SWP.h, eo); }
    sheet(g, x0, y0, x0 + SWP.w, y0 + SWP.h, 9861, PAPER, 'switch panel');
    var k = eio(seg(t, K.CK - .08, K.CK + .08)), cp = bump(t, K.CK - .02, .26);
    onprop(function () {
      /* the phone's edge: a dark slab with the switch slot */
      g.fillStyle = '#2a2f38'; rr(g, x0 + 30, y0 + 30, SWP.w - 60, 120, 30); g.fill();
      g.strokeStyle = 'rgba(244,237,224,.3)'; g.lineWidth = 3; rr(g, x0 + 30, y0 + 30, SWP.w - 60, 120, 30); g.stroke();
      g.save(); g.translate(x0 + 150, y0 + 90); g.scale(1 + .05 * cp, 1 + .05 * cp);
      g.fillStyle = '#12161c'; rr(g, -90, -32, 180, 64, 32); g.fill();
      g.fillStyle = 'rgba(0,0,0,.4)'; rr(g, -84 + 104 * k + 4, -26 + 6, 72, 52, 26); g.fill();
      g.fillStyle = CREAM; rr(g, -84 + 104 * k, -26, 72, 52, 26); g.fill();
      g.restore();
      var la = seg(tq(t), K.CK - .02, K.CK + .06);
      if (la > 0) { g.save(); var s2 = lerp(1.25, 1, eout(seg(t, K.CK - .02, K.CK + .14))); g.translate(x0 + 352, y0 + 92); g.scale(s2, s2); txt(g, OURS.silent, 0, 0, 64, CREAM, 'center', 900, DISP, 190, la, 50, 'condensed'); g.restore(); }
      chip(g, OURS.action, x0 + SWP.w / 2, y0 + 205, { px: 46, wt: 900, st: 'condensed', bg: CREAM, fg: INK, line: INK, lw: 3, r: 14, rot: -.01, a: 1, maxw: SWP.w - 50 });
    });
    EXITING = ex; g.restore();
  }
  function bedScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { bedBg(g, t); return; }
    var E0 = S('bed').t0, ex = EXITING; if (t < E0 + .05) EXITING = true;
    var m = lerp(M1010, M630, eio(seg(t, K.six - .1, K.thirty + .35)));
    var ring = eio(seg(t, K.comes - .05, K.comes + .2)) * (1 - seg(t, K.low - .05, K.low + .1));
    var buzz = eio(seg(t, K.buzzes - .1, K.buzzes + .05));
    var jolt = bump(t, K.B2 - .02, .3) + .5 * bump(t, K.still - .03, .3);
    var sw = eio(seg(t, K.CK - .08, K.CK + .08));
    var push = 1 + .025 * sio(seg(t, E0, K.ring)) + .02 * sio(seg(t, K.low, K.fix))
      + .035 * seg(t, K.flip - .2, K.CK) * (1 - eio(seg(t, K.CK, K.CK + .5)));   /* a steady lean in while the thumb goes to the switch */
    g.save(); g.translate(560, 1262); g.scale(push, push); g.translate(-560, -1262);
    var hk = bump(t, K.TK - .02, .3);
    quiet(function () {
      clockP(g, CB, { ring: ring * (1 + .4 * jolt), buzz: buzz, m: m, pulse: hk + jolt }, t);
      var P = { x: PBd.x, y: PBd.y + 3 * Math.sin(t * 1.2), s: PBd.s, rot: .02 };
      /* the paper stand under the phone */
      g.fillStyle = 'rgba(0,0,0,.3)'; poly(g, [[P.x - 90 + 8, NS + 8], [P.x + 120 + 8, NS + 8], [P.x + 60 + 8, P.y + 120], [P.x - 40 + 8, P.y + 140]]); g.fill();
      g.fillStyle = '#c9a46a'; poly(g, [[P.x - 90, NS], [P.x + 120, NS], [P.x + 60, P.y + 112], [P.x - 40, P.y + 132]]); g.fill();
      linkCone(g, P, CB, 1, jolt * .6);
      phoneS(g, P, { name: 'bed phone', sw: sw, zx: buzz * 6 * buzzT(t + .01), screen: scrAlarm(t, { slash: sw, label: seg(tq(t), K.CK - .02, K.CK + .06), ring: ring, buzz: buzz, gp: bump(t, K.CK - .02, .3) }) });
      /* the cone from the phone's switch to the panel, while the panel is up */
      var pa = seg(t, K.flip - .68, K.flip - .43) * (1 - seg(t, K.CK + .08, K.CK + .26));
      if (pa > 0) { var s0 = ppt(P, -PW / 2 - 13, -262), s1 = ppt(P, -PW / 2 - 13, -218); cone(g, s0, s1, [SWP.x + SWP.w / 2 - 20, SWP.y - SWP.h / 2 + 40], [SWP.x - 60, SWP.y + SWP.h / 2], pa, bump(t, K.CK - .02, .3)); }
    }, t < E0 + .05);
    g.restore();
    EXITING = ex;
    switchPanel(g, t, seg(t, K.flip - .7, K.flip - .45), seg(t, K.CK + .1, K.CK + .28));
    /* Apple's A2 where the panel was (from just after "comes" to "buzzes") */
    var a2in = seg(t, K.CK - .08, K.CK + .14), a2out = seg(t, K.low - .22, K.low - .04);   /* gone before "But": nothing quoted over the buzz */
    quiet(function () { var hp = bump(t, K.B2 - .02, .3); g.save(); g.translate(380, 570); g.scale(1 + .03 * hp, 1 + .03 * hp); g.translate(-380, -570); plate(g, 130, 455, 500, SRC.a2, 58, [SRC.apple], 9862, a2in, a2out); g.restore(); }, a2in < 1 || a2out > 0);
    /* the time cards: 6:30 AM · EXAMPLE lands on "six"; ANOTHER MORNING · EXAMPLE slaps over it on "morning" */
    var c1 = seg(tq(t), K.six - .1, K.six - .02), c1o = seg(t, K.low + .1, K.low + .26);
    if (c1 > 0 && c1o < 1) quiet(function () { var k = eout(seg(t, K.six - .1, K.six + .1)); g.save(); peelT(g, 640, 650, eio(c1o)); g.translate(0, -40 * (1 - k)); note(g, OURS.ex630, 768, 572, 1, .04 * (1 + .3 * bump(t, K.TK - .02, .3)), 300); g.restore(); }, c1 < 1 || c1o > 0);
    var c2 = seg(tq(t), K.low - .14, K.low - .06);
    if (c2 > 0) quiet(function () { var k = eout(seg(t, K.low - .14, K.low + .06)), s2 = lerp(1.25, 1, k) * (1 + .04 * bump(t, K.Z2 - .02, .3)); g.save(); g.translate(740, 572); g.scale(s2, s2); g.translate(-740, -572); note(g, OURS.another, 740, 572, 1, -.035, 390); g.restore(); }, c2 < 1);
    /* before "six": the card spot shows nothing; the hands are at 10:10 (no time claimed) */
  }

  /* =====================================================================================================
     ACT C: THE BACK OF THE CLOCK (fix). The clock (6:30, EXAMPLE) flips like a card on "Apple's fix"; its back grows from
     a disc into the alarm's edit sheet (RE-CREATED): Repeat, Label, Sound, Snooze. Sound lights on "sound" and reads
     None; a coral ring on "None."; Apple's A5 above; the stamp SOUND ≠ NONE thumps in the pause; slow push.
     ===================================================================================================== */
  var CC = { x: 510, y: 1042, R: 300 }, SHW = 724, SHH = 470, SRY = 1042 - 470 / 2 + 34 + 101 * 2.5;
  function flipAt(t) { return eio(seg(t, K.fix - .02, K.fix + .38)); }
  function morphAt(t) { return eio(seg(t, K.fix + .38, K.fix + .8)); }
  function sheetBack(g, w, h, r, rowsA, t, hl, ringK) {
    g.fillStyle = 'rgba(0,0,0,.4)'; rr(g, -w / 2 + 10, -h / 2 + 14, w, h, r); g.fill();
    g.fillStyle = rowsA > 0 ? mixc(hex('#e9dcc3'), hex('#f3ecdf'), rowsA) : '#e9dcc3'; rr(g, -w / 2, -h / 2, w, h, r); g.fill();
    rr(g, -w / 2, -h / 2, w, h, r); grainIn(g, -w / 2, -h / 2, w, h, 9920, .8);
    if (rowsA <= 0) { g.strokeStyle = 'rgba(33,29,38,.25)'; g.lineWidth = 6; el(g, 0, 0, 0, 0); g.beginPath(); g.arc(0, 0, Math.min(w, h) * .3, 0, 6.283); g.stroke(); return; }
    g.save(); g.globalAlpha *= rowsA;
    var y0 = -h / 2 + 34, rh = 101;
    SRC.ui.rows.forEach(function (name, i) {
      var y = y0 + rh * (i + .5), sound = i === 2;
      if (sound && hl > 0) { g.fillStyle = 'rgba(169,214,207,' + (.85 * hl) + ')'; rr(g, -w / 2 + 16, y - rh / 2 + 6, w - 32, rh - 12, 18); g.fill(); }
      if (i) { g.fillStyle = 'rgba(33,29,38,.16)'; g.fillRect(-w / 2 + 36, y - rh / 2, w - 72, 3); }
      onprop(function () {
        txt(g, name, -w / 2 + 44, y + 2, 56, INK, 'left', 800, DISP, 300, 1, 40, 'normal');
        if (sound) txt(g, SRC.ui.none, w / 2 - 92, y + 2, 56, '#4d463d', 'right', 800, DISP, 260, 1, 40, 'normal');
      });
      if (i < 3) { g.strokeStyle = '#8f877b'; g.lineWidth = 7; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(w / 2 - 66, y - 14); g.lineTo(w / 2 - 50, y + 2); g.lineTo(w / 2 - 66, y + 18); g.stroke(); }
      if (sound && ringK > 0) {
        var e = eout(clamp(ringK, 0, 1)), rw = w - 20, rh2 = rh + 4;
        g.save(); g.strokeStyle = HOT; g.lineWidth = 9; rr(g, -rw / 2 * lerp(.9, 1, e), y - rh2 / 2 * lerp(.8, 1, e), rw * lerp(.9, 1, e), rh2 * lerp(.8, 1, e), 26); g.globalAlpha *= e; g.stroke(); g.restore();
      }
    });
    onprop(function () { tag(g, OURS.recreated, w / 2 - 150, -h / 2 - 2, 1, .02, 260, INK, PAPER, 36); });
    g.restore();
  }
  function sheetScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t, TT); return; }
    var E0 = S('sheet').t0, ex = EXITING; if (t < E0 + .05) EXITING = true;
    var f = flipAt(t), m = 1, push = 1 + .12 * eio(seg(t, K.fix + .3, K.none + .12));
    var hl = eio(seg(t, K.soundF - .06, K.soundF + .14)), rk = seg(t, K.none - .04, K.none + .26) + .0 * bump(t, K.AN, .3);
    var pp = bump(t, K.none - .03, .3) * .02 + bump(t, K.AN - .02, .3) * .015;
    g.save(); g.translate(CC.x, SRY); g.scale(push * (1 + pp), push * (1 + pp)); g.translate(-CC.x, -SRY);
    quiet(function () {
      if (f < .5) clockP(g, { x: CC.x, y: CC.y, R: CC.R }, { sx: Math.cos(Math.PI * f), m: M630, ring: 0, buzz: 0 }, t);
      else {
        var sx = Math.abs(Math.cos(Math.PI * f)), w = lerp(2 * CC.R, SHW, m), h = lerp(2 * CC.R, SHH, m), r = lerp(CC.R, 40, m);
        g.save(); g.translate(CC.x, CC.y); g.scale(Math.max(.001, sx), 1);
        prop(g, 'sheet', -w / 2, -h / 2, w / 2, h / 2);
        sheetBack(g, w, h, r, 1, t, hl, rk);
        g.restore();
      }
    }, f < 1 || t < E0 + .05);
    g.restore();
    EXITING = ex;
    /* EXAMPLE while the front (6:30) shows */
    var xa = 1 - seg(t, K.fix + .12, K.fix + .2);
    if (xa > 0) quiet(function () { exTag(g, 790, 1300, xa); }, xa < 1);   /* below the clock: the A5 plate arrives above it */
    /* Apple's A5 above the sheet, underline on "None." */
    var ain = seg(t, K.fix + .02, K.fix + .28), ul = eio(seg(t, K.none - .08, K.none + .3));
    quiet(function () { plateU(g, 130, 455, 760, SRC.a5, 46, [SRC.apple], 9863, ain, 0, [[2, 0, SRC.a5[2].length - 2, ul]]); }, ain < 1);
    /* the hero stamp: in the pause after "None.", held into `quiet`, until the wipe covers it */
  }
  /* the hero stamp: in the pause after "None.", a sticker over the frame, so the volume wipe passes under it; it peels on "Apple" */
  function heroStamp(g, t) {
    var out = seg(t, K.appleQ - .12, K.appleQ + .08); if (t < K.AN || out >= 1) return;
    quiet(function () {
      var sp = 1 + .03 * Math.sin(t * 2.2) * seg(t, K.AN + .3, K.AN + .6);
      g.save(); if (out > 0) peelT(g, 600, 1380, eio(out)); g.translate(704, 1296); g.scale(sp, sp); g.translate(-704, -1296);
      stamp(g, OURS.hero, 704, 1296, t, K.AN, 98, HOT, -.07, .7, '#f6efe2'); g.restore();
    }, t < K.AN + .1 || out > 0);
  }

  /* =====================================================================================================
     ACT D: THE VOLUME (quiet). The phone at 0.86×, its volume buttons magnified on the left (+ pressed on "volume", tap
     ring on the click); the screen's Ringtone and Alerts slider drags right (RE-CREATED). Apple's chip and the iOS 27
     fine print under it.
     ===================================================================================================== */
  var PV = { x: 662, y: 1000, s: .86 }, MAG = { x: 246, y: 760, r: 128 };
  function scrVol(t) {
    return function (g, sx0, sy0, sw, sh) {
      g.fillStyle = PAPER; g.fillRect(sx0, sy0, sw, sh);
      g.strokeStyle = INK; g.lineWidth = 6; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(sx0 + 46, sy0 + 92); g.lineTo(sx0 + 32, sy0 + 106); g.lineTo(sx0 + 46, sy0 + 120); g.stroke();
      txt(g, SRC.ui.sh, sx0 + sw / 2 + 20, sy0 + 106, 42, INK, 'center', 900, DISP, sw - 96, 1, 36, 'condensed');
      g.fillStyle = 'rgba(33,29,38,.14)'; g.fillRect(sx0 + 24, sy0 + 160, sw - 48, 3);
      txt(g, SRC.ui.ra, sx0 + 30, sy0 + 240, 44, INK, 'left', 900, DISP, sw - 60, 1, 36, 'condensed');
      var k = .22 + .24 * eio(seg(t, K.qw - .05, K.qw + .3)) + .38 * eio(seg(t, K.volume - .15, K.volume + .45)), ty = sy0 + 330, tx0 = sx0 + 74, tx1 = sx0 + sw - 74, kx = lerp(tx0, tx1, k);
      g.fillStyle = '#d6cdbd'; rr(g, tx0, ty - 9, tx1 - tx0, 18, 9); g.fill();
      g.fillStyle = OUTB; rr(g, tx0, ty - 9, kx - tx0, 18, 9); g.fill();
      g.fillStyle = 'rgba(0,0,0,.25)'; el(g, kx + 3, ty + 5, 30, 30); g.fillStyle = '#fbf6ea'; el(g, kx, ty, 30, 30); g.strokeStyle = 'rgba(33,29,38,.3)'; g.lineWidth = 3; g.beginPath(); g.arc(kx, ty, 30, 0, 6.283); g.stroke();
      /* speaker glyphs at the ends: quiet (no waves) and loud (two waves) */
      [[sx0 + 40, 0], [sx0 + sw - 40, 2]].forEach(function (S2) {
        g.fillStyle = INK; poly(g, [[S2[0] - 14, ty - 8], [S2[0] - 6, ty - 8], [S2[0] + 6, ty - 18], [S2[0] + 6, ty + 18], [S2[0] - 6, ty + 8], [S2[0] - 14, ty + 8]]); g.fill();
        g.strokeStyle = INK; g.lineWidth = 4; for (var i = 0; i < S2[1]; i++) { g.beginPath(); g.arc(S2[0] + 8, ty, 12 + i * 9, -.8, .8); g.stroke(); }
      });
      g.fillStyle = 'rgba(33,29,38,.14)'; g.fillRect(sx0 + 24, sy0 + 410, sw - 48, 3);
      /* the little alarm clock below: it rings louder as the slider moves */
      clockG(g, sx0 + sw / 2, sy0 + sh - 150, .95, .25 + .75 * k, 0, CURT);
    };
  }
  function volScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t, TC); return; }
    var E0 = S('vol').t0, ex = EXITING; if (t < E0 + .05) EXITING = true;
    var vp = bump(t, K.qw - .04, .4) + bump(t, K.volume - .04, .4) + bump(t, K.VK - .02, .3), push = 1 + .03 * sio(seg(t, E0, S('steps').t0));
    var P = { x: PV.x, y: PV.y + 4 * Math.sin(t * 1.3), s: PV.s * push, rot: .015 };
    quiet(function () {
      phoneS(g, P, { name: 'vol phone', sw: 1, vp: vp, screen: scrVol(t) });
      /* the magnifier: the volume buttons, big */
      var b0 = ppt(P, -PW / 2 - 13, -190), b1 = ppt(P, -PW / 2 - 13, -18);
      cone(g, b0, b1, [MAG.x + MAG.r * .7, MAG.y - MAG.r * .7], [MAG.x + MAG.r * .7, MAG.y + MAG.r * .7], 1, vp);
      g.save(); g.translate(MAG.x, MAG.y);
      g.fillStyle = 'rgba(0,0,0,.4)'; el(g, 8, 12, MAG.r, MAG.r);
      g.fillStyle = PAPER; el(g, 0, 0, MAG.r, MAG.r); g.beginPath(); g.arc(0, 0, MAG.r, 0, 6.283); grainIn(g, -MAG.r, -MAG.r, MAG.r * 2, MAG.r * 2, 9930, .8);
      prop(g, 'magnifier', -MAG.r, -MAG.r, MAG.r, MAG.r);
      g.fillStyle = '#2a2f38'; rr(g, 30, -MAG.r * .9, 70, MAG.r * 1.8, 20); g.fill();
      [[-46, '+', vp], [46, '−', 0]].forEach(function (B) {
        var px = -18 + 10 * clamp(B[2], 0, 1);
        g.fillStyle = 'rgba(0,0,0,.35)'; rr(g, px - 40 + 4, B[0] - 36 + 6, 58, 72, 16); g.fill();
        g.fillStyle = '#4a525e'; rr(g, px - 40, B[0] - 36, 58, 72, 16); g.fill();
        g.strokeStyle = CREAM; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(px - 25, B[0]); g.lineTo(px - 1, B[0]); if (B[1] === '+') { g.moveTo(px - 13, B[0] - 12); g.lineTo(px - 13, B[0] + 12); } g.stroke();
      });
      g.restore();
      tapRing(g, MAG.x - 24, MAG.y - 46, t, K.qw - .02, K.qw + .5, 56);
      tapRing(g, MAG.x - 24, MAG.y - 46, t, K.VK, K.VK + .7, 56);
    }, t < E0 + .05);
    EXITING = ex;
    onprop(function () { tag(g, OURS.recreated, 730, 620, seg(tq(t), E0 + .02, E0 + .1), .02, 260, CREAM, 'rgba(16,22,28,.92)', 38); });
    /* Apple's two ways to set the volume, and the iOS 27 fine print */
    var ca = seg(tq(t), E0 + .02, E0 + .1);
    if (ca > 0) quiet(function () { onprop(function () { chip2(g, SRC.vol, 274, 1148, { px: 44, w: 330, sub: [SRC.scopeBy], subpx: 38, subst: 'condensed', bg: CREAM, line: INK, a: ca, s: lerp(1.1, 1, eout(seg(t, E0, E0 + .2))) * (1 + .04 * bump(t, K.VK - .02, .28)), rot: -.02 }); }); }, ca < 1);
    if (ca > 0) quiet(function () { SRC.ios27.forEach(function (L, i) { txt(g, L, 274, 1304 + i * 38, 33, '#bdb4a6', 'center', 800, DISP, 330, ca, 30, 'condensed'); }); }, ca < 1);
  }

  /* =====================================================================================================
     ACT E: CHECK YOURS (do1 → end). Frame 0's clock place. Tap chips CLOCK › ALARMS › EDIT land one per word; the Sound
     row under the clock: a tap ring on "Sound", None slides out and A SOUND slides in on "pick", the bells ring in the
     pause; on `end` the clock is still and the value slot empties. The last 0.45 s turn it back into frame 0.
     ===================================================================================================== */
  var SR = { x: 510, y: 1362, w: 760, h: 112 };
  function soundRow(g, t, a, dy) {
    if (a <= 0) return;
    var x0 = SR.x - SR.w / 2, y = SR.y + dy, tp = bump(t, K.soundT - .03, .3), ex = EXITING; if (a < 1 || dy > 0) EXITING = true;
    g.save(); g.globalAlpha *= a; g.translate(SR.x, y); g.scale(1 + .03 * tp, 1 + .03 * tp); g.translate(-SR.x, -y);
    g.fillStyle = 'rgba(0,0,0,.38)'; rr(g, x0 + 8, y - SR.h / 2 + 11, SR.w, SR.h, 26); g.fill();
    g.fillStyle = PAPER; rr(g, x0, y - SR.h / 2, SR.w, SR.h, 26); g.fill(); rr(g, x0, y - SR.h / 2, SR.w, SR.h, 26); grainIn(g, x0, y - SR.h / 2, SR.w, SR.h, 9940, .7);
    prop(g, 'sound row', x0, y - SR.h / 2, x0 + SR.w, y + SR.h / 2);
    var out1 = eio(seg(t, K.soundT + .02, K.soundT + .26)), in2 = eout(seg(t, K.soundT + .16, K.soundT + .38)), out2 = seg(t, K.end - .16, K.end);
    onprop(function () {
      txt(g, SRC.ui.rows[2], x0 + 40, y + 2, 58, INK, 'left', 800, DISP, 260, 1, 40, 'normal');
      tag(g, OURS.recreated, x0 + 170, y - SR.h / 2 - 2, 1, .02, 260, INK, PAPER, 36);
      g.save(); g.beginPath(); g.rect(x0 + 300, y - SR.h / 2, SR.w - 300, SR.h); g.clip();
      if (out1 < 1) quiet(function () { txt(g, SRC.ui.none, x0 + SR.w - 90 + 320 * out1, y + 2, 58, '#4d463d', 'right', 800, DISP, 240, 1 - out1, 40, 'normal'); }, out1 > 0);
      if (in2 > 0 && out2 < 1) {
        g.save(); g.translate(-260 * (1 - in2), 0); g.globalAlpha *= 1 - out2;
        chip(g, OURS.asound, x0 + SR.w - 210, y, { px: 48, wt: 900, st: 'condensed', bg: HL, fg: INK, r: 14, shadow: false, a: in2 });
        g.fillStyle = INK; el(g, x0 + SR.w - 352, y + 14, 13, 10); g.fillRect(x0 + SR.w - 343, y - 26, 5, 40); g.fillRect(x0 + SR.w - 343, y - 26, 18, 6);
        g.restore();
      }
      if (out2 > 0) { g.save(); g.globalAlpha *= out2; g.strokeStyle = '#8f877b'; g.lineWidth = 5; g.setLineDash([14, 10]); rr(g, x0 + SR.w - 330, y - 34, 236, 68, 14); g.stroke(); g.setLineDash([]); g.restore(); }
      g.restore();
      g.strokeStyle = '#8f877b'; g.lineWidth = 7; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x0 + SR.w - 56, y - 14); g.lineTo(x0 + SR.w - 40, y + 2); g.lineTo(x0 + SR.w - 56, y + 18); g.stroke();
    });
    tapRing(g, x0 + 120, y, t, K.soundT, K.pick, 70);
    g.restore(); EXITING = ex;
  }
  function stepsScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t - TEND, TS); return; }
    var E0 = S('steps').t0, ex = EXITING; if (t < E0 + .05) EXITING = true;
    /* the last 0.45 s: back to frame 0 (the clock's settle pose, the phone, the banner, the bells) */
    var back = eio(seg(t, TEND - .45, TEND - 1 / 60)), C = { x: C0.x, y: C0.y, R: C0.R, s: 1, rot: 0 }, Cf = clock0(1 / 60);
    if (back > 0) C = { x: lerp(C.x, Cf.x, back), y: lerp(C.y, Cf.y, back), R: C0.R, s: lerp(1, Cf.s, back), rot: lerp(0, Cf.rot, back) };
    var ring = eio(seg(t, K.B3 - .05, K.B3 + .1)) * (1 - seg(t, K.end - .15, K.end)) + seg(t, TEND - .32, TEND - 1 / 30);
    var tp = bump(t, K.alarmT - .03, .3) * .5;
    var dropIn = eio(seg(t, E0 - .1, E0 + .3));
    quiet(function () {
      g.save(); g.translate(0, 40 * (1 - dropIn));
      clockP(g, C, { ring: ring, buzz: 0, m: M1010, pulse: tp + .3 * bump(t, K.B3 - .02, .3), sway: lerp(1, .1, seg(t, K.end, TEND - .32)) }, t);
      g.restore();
      tapRing(g, C.x, C.y, t, K.alarmT, K.soundT, 120);
    }, t < E0 + .3 || back > 0);
    var pu = eout(seg(t, K.do1 - .12, K.do1 + .3)), Pf = phone0(1 / 60), P = { x: Pf.x, y: Pf.y + 760 * (1 - pu), s: Pf.s, rot: Pf.rot };
    if (pu > 0) quiet(function () {
      if (back > 0) linkCone(g, P, C, back, 0);
      phoneS(g, P, { name: 'steps phone', sw: 1, screen: scrAlarm(t, { slash: 1, moon: 0, ring: ring, buzz: 0, gp: bump(t, K.TP - .02, .3) }) });
    }, pu < 1 || back > 0);
    EXITING = ex;
    /* the tap chips: CLOCK › ALARMS › EDIT, one per word; they peel on `end` */
    var co = seg(t, K.end - .12, K.end + .08);
    if (co < 1) {
      var T0 = [K.clockW + .34, K.alarms, K.edit], CW = OURS.steps.map(function (s2) { font(g, 58, 900, DISP, 'condensed'); return g.measureText(s2).width + 58 * .64; });
      var GAP = 24 + 18 + 24, TOT = CW[0] + CW[1] + CW[2] + 2 * GAP, X = [510 - TOT / 2 + CW[0] / 2], AX = [];
      X.push(X[0] + CW[0] / 2 + GAP + CW[1] / 2); X.push(X[1] + CW[1] / 2 + GAP + CW[2] / 2);
      AX.push(X[0] + CW[0] / 2 + 24 + 9, X[1] + CW[1] / 2 + 24 + 9);
      X.forEach(function (x, i) {
        var a = seg(tq(t), T0[i] - .1, T0[i] - .02); if (a <= 0) return;
        var k = eout(seg(t, T0[i] - .1, T0[i] + .1));
        quiet(function () {
          var hp = bump(t, (i === 2 ? K.TP : T0[i]) - .02, .3);
          g.save(); peelT(g, x - 80, 566, eio(co)); g.translate(x, 506 - 30 * (1 - k)); g.scale(lerp(1.3, 1, k) * (1 + .06 * hp), lerp(1.3, 1, k) * (1 + .06 * hp));
          chip(g, OURS.steps[i], 0, 0, { px: 58, wt: 900, st: 'condensed', bg: CREAM, fg: INK, line: INK, lw: 4, r: 16, rot: (i - 1) * .02, a: a, maxw: 250 });
          g.restore();
          if (i) { g.save(); g.globalAlpha *= a * (1 - co); g.strokeStyle = CREAM; g.lineWidth = 9; g.lineCap = 'round'; g.lineJoin = 'round'; var ax = AX[i - 1]; g.beginPath(); g.moveTo(ax - 10, 486); g.lineTo(ax + 8, 506); g.lineTo(ax - 10, 526); g.stroke(); g.restore(); }
        }, a < 1 || co > 0 || k < 1);
        tapRing(g, x, 506, t, i === 2 ? K.TP : T0[i] + .02, (i === 2 ? K.TP : T0[i]) + .7, 100);
      });
    }
    /* the Sound row: rises on "Tap the alarm", leaves in the last 0.45 s */
    var ra = seg(tq(t), K.do1 - .02, K.do1 + .12), rdy = 160 * (1 - eout(seg(t, K.do1 - .02, K.do1 + .3))) + 260 * eio(seg(t, TEND - .45, TEND - .12));
    soundRow(g, t, ra * (1 - seg(t, TEND - .45, TEND - .28)), rdy);
    /* frame 0's headline drops back in */
    var bd = seg(t, TEND - .34, TEND - .12);
    if (bd > 0) banner(g, bd, 0, 1 - eout(bd));
  }

  /* ---------- captions ---------- */
  var CAPGROUPS = { hook: [[3, 3]], dnd: [[3, 2], [3]], ask: [[4, 3]], story: [[4, 3]], flip: [[3, 4]], ring: [[3], [3]], low: [[3, 3]], fix: [[2], [4, 4]], quiet: [[4], [3, 2]], do1: [[3], [2, 4]], do2: [[3, 2], [4]], end: [[3, 3]] };
  var CAPS = [];
  VO.lines.forEach(function (l) {
    var G = CAPGROUPS[l.id]; if (!G) return; var i = 0;
    G.forEach(function (card0) { var n = card0.reduce(function (a, b) { return a + b; }, 0), ws = l.words.slice(i, i + n); i += n; CAPS.push({ id: l.id, t0: ws[0].t0, t1: ws[ws.length - 1].t1, words: ws, split: card0 }); });
    if (i !== l.words.length) throw new Error('caption groups for ' + l.id + ' cover ' + i + ' of ' + l.words.length + ' words');
  });
  var STRESS = [['hook', 'stop'], ['dnd', 'either.'], ['ask', 'buzz?'], ['story', 'thirty.'], ['flip', 'silent.'], ['ring', 'still'], ['low', 'buzzes.'], ['fix', 'None.'], ['quiet', 'volume.'], ['do1', 'Edit.'], ['do2', 'Sound,'], ['end', 'None?']]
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
    var o1 = !nx ? Math.min(card0.t1 + .2, TEND - .36) : (keep || card0.id === 'fix') ? ns - (nx.id === 'end' ? .2 : .04) : Math.min(card0.t1 + .5, ns - (nx.id === 'end' ? .2 : .04)), o0 = o1 - .1;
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
  var NOISE, SCENES = { testScene: testScene, bedScene: bedScene, sheetScene: sheetScene, volScene: volScene, stepsScene: stepsScene };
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
    heroStamp(g, t);
    if (POSTERMODE) posterTitle(g);
    else if (LIVE.text) captions(g, t, 1);
    if (LIVE.grain && NOISE) { g.globalAlpha = .05; g.globalCompositeOperation = 'overlay'; var o = Math.floor((t > TEND - 1 / 30 ? t - TEND + 1 / 30 : t) * 24) * 37 % 256; g.fillStyle = g.createPattern(NOISE, 'repeat'); g.translate(-o, -o); g.fillRect(o, o, W, H); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  }
  var POSTERMODE = false, EDGE_T = null;
  var POSTERPX = [];
  /* the poster: the screenshot frame (the edit sheet, Sound: None ringed, SOUND ≠ NONE), the hook above */
  function posterTitle(g) {
    g.save(); g.textBaseline = 'alphabetic'; g.textAlign = 'center';
    function fit(str, px, wst, maxw) { font(g, px, 800, DISP, wst); while (g.measureText(str).width > maxw && px > 34) { px -= 1; font(g, px, 800, DISP, wst); } return px; }
    var a = 'Silent mode won\u2019t stop your alarm.', ap = fit(a, 62, 'semi-expanded', 800);
    g.fillStyle = CREAM; g.fillText(a, CX, 352);
    var b = 'Only buzzes? Apple: make sure its sound isn\u2019t None.', bp = fit(b, 50, 'condensed', 800);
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
  var GAIN = { f0: 0.016, b1: 0.011, pl: 0.0065, z1: 0.0085, tk: 0.012, ck: 0.022, b2: 0.0075, z2: 0.0065, an: 0.0037, vk: 0.0085, tp: 0.007, b3: 0.0065, en: 0.0105, w1: .0025, w2: .0025, w3: .004, w4: .004 };   /* relative only: render.mjs peak-normalizes the stem; voiceover.py sets the voice from duck.smr_db against the room bed */
  var TYPE = { f0: 'tick', b1: 'bell', pl: 'pop', z1: 'buzz', tk: 'tick', ck: 'click', b2: 'bell', z2: 'buzz', an: 'thump', vk: 'click', tp: 'click', b3: 'bell', en: 'tick', w1: 'slap', w2: 'slap', w3: 'slap', w4: 'slap' };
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
    /* the alarm bell: four dry strikes (two pitches, panned apart), no ring-out (a long tail makes Whisper invent words) */
    function bellS(t, g) { g = g || 1; for (var k = 0; k < 4; k++) { var tk = t + k * .062, gk = g * (k % 2 ? .8 : 1), pn = k % 2 ? .25 : -.25;
      osc('sine', 2380, tk, tk + .06, 1, [[tk, 0], [tk + .002, .24 * gk], [tk + .05, 0]], .02, pn);
      osc('sine', 3170, tk, tk + .045, 1, [[tk, 0], [tk + .002, .12 * gk], [tk + .04, 0]], .01, pn);
      band(tk, .02, 2900, 1.5, 2.6 * gk, .0008, .01, pn); } }
    /* the vibration: nine short low rattles with a paper rasp on top (reads on a phone speaker) */
    function buzzS(t, g) { g = g || 1; for (var k = 0; k < 6; k++) { var tk = t + k * .036; band(tk, .026, 190, 1.2, 9 * g, .002, 0); band(tk, .02, 1500, 1.4, 2.4 * g, .001, 0); } }
    function popS(t, g) { g = g || 1; var o = osc('sine', 520, t, t + .1, 1, [[t, 0], [t + .003, .4 * g], [t + .09, 0]], .02); o.frequency.exponentialRampToValueAtTime(260, t + .09); paperHit(t, g * .9); }
    EV.forEach(function (e) {
      /* every hit carries a 1-3 kHz paper layer so it reads on a phone speaker (jury r1) */
      var lb = Math.min(.07, e.t1 - e.t); band(e.t, lb, 1800, .9, 4 * e.g, .001, .03); band(e.t + .004, lb - .008, 2600, 1.1, 3 * e.g, .001, .02);
      if (e.id === 'ck' || e.id === 'vk') osc('triangle', 210, e.t, e.t + .06, 1, [[e.t, 0], [e.t + .003, .55 * e.g], [e.t + .055, 0]], .03);   /* a switch / shackle's low body, inside its 0.06 s */
      if (e.type === 'pop') popS(e.t, e.g);
      else if (e.type === 'thump') { stampThump(e.t, e.g, .2); slapS(e.t, e.g * .9); }
      else if (e.type === 'slap') slapS(e.t, e.g);
      else if (e.type === 'knock') knockS(e.t, e.g);
      else if (e.type === 'click') clickS(e.t, e.g);
      else if (e.type === 'tick') tickS(e.t, e.g);
      else if (e.type === 'bell') bellS(e.t, e.g);
      else if (e.type === 'buzz') buzzS(e.t, e.g);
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
  var HOLD = { t0: K.AN, t1: S('vol').t0 - .4 };
  SC.forEach(function (s, i) { s.t1 = i + 1 < SC.length ? SC[i + 1].t0 : DUR; });
  SHOTS = SC.map(function (s) { return { id: s.id, name: s.name, t0: s.t0, t1: s.t1 }; });
  window.FILM = { POSTERPX: function () { return POSTERPX; }, bare: function () { ctx.setTransform(1, 0, 0, 1, 0, 0); stage(ctx); }, W: W, H: H, DUR: DUR, TEND: TEND, POSTER: Math.round((K.AN + .5) * 30) / 30 + 1 / 60, SLUG: 'silentalarm', SHOTS: SHOTS, init: init, render: render, frame: frame, LIVE: LIVE, K: K, GT: GT, HOLD: HOLD, SC: SC, CAPMIN: function () { return CAPMIN; } };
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

