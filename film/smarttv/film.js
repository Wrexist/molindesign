/* "Your TV knows what you watch." — Factory #48 (smarttv) on Tech, explained, after ../photolocation/ (#46).
   A vertical explainer written in code, narrated first and cut to the voice: every visual beat is keyed to a word time
   from vo/vo.js (window.VO, written by tools/voiceover.py) with at(id, word). Pure function of t.
   Contract: window.FILM, DUR, render(t), READY, EV, TEXTS(t), SCORE(ctx).
   All cut paper, no people (no hands, no faces): a generic paper TV (no logo, no camera, no microphone), the receipt it
   prints (coral signature ticks, never a picture of the show), a paper remote, a camcorder taped over, a cable box and a
   media player on HDMI cords, an envelope, scissors, re-created settings cards with each maker's own words.
   The native move: the receipt. Every scene change is a torn strip of paper sweeping one axis.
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
     THE SOURCES' STRINGS (one block, so a correction is one edit). BRIEF.md §3a, read 2026-12-03:
       S = Samsung US Support ANS10010616 "Samsung Smart TV Automatic Content Recognition (ACR) Feature" (curl);
       R = Roku TV User Guide 14.5, US, April 2025, pp. 39–40 (curl, pdftotext); V = VIZIO "Viewing Data Supplement to the
       VIZIO Privacy Policy" (curl); F = FTC press release, Feb 6 2017 (WebFetch only: no numbers anywhere, only FEB 2017 · FTC).
     Every string the picture quotes is here, word for word (upper-cased for the paper type; line breaks only where the
     paper wraps). "…" marks each cut. Our own labels are in OURS; the made-up example rows are in EX.
     ===================================================================================================== */
  var SRC = {
    scope: ['IF YOU SAID YES', 'AT SETUP'], samsung: 'SAMSUNG',                         /* S5 "…only runs if you opted in by consenting to the Viewing Information Services notice when you set up your TV." (brief §3b rule 1) */
    vis: ['VIEWING INFORMATION', 'SERVICES'],                                           /* S1/S5, Samsung's own name */
    logs: ['“…MAY INCLUDE: SMART', 'TV VIEWING HISTORY,', 'SUCH AS PROGRAMS', 'VIEWED AND THE AMOUNT', 'OF TIME SPENT', 'WATCHING THEM…”'],   /* S2 from "may include"; Samsung's list goes on, so it closes with a cut */
    norec: ['“PLEASE NOTE THAT', 'SAMSUNG DOES NOT', 'RECORD OR WATCH ANY', 'OF THE CONTENT', 'DISPLAYED ON YOUR', 'SMART TV.”'],            /* S3, the whole sentence */
    sup: 'SAMSUNG SUPPORT',
    rokuName: 'SMART TV EXPERIENCE', rokuTV: 'ROKU TV',                                  /* R8/R9 */
    roku: ['“…CABLE BOXES', 'CONNECTED TO THE', 'HDMI OR AV INPUTS.”'],   /* R9, two cuts marked */
    rokuCred: 'ROKU TV USER GUIDE · US',
    vizio: ['“…VIZIO ALSO LICENSES', 'VIEWING DATA TO', 'ADVERTISERS…”'], vizioCred: 'VIZIO PRIVACY POLICY',   /* V15, two cuts marked */
    vizioFine: ['NOT IDENTIFIABLE', 'TO YOU, VIZIO SAYS'], vizioFine2: ['UNLESS YOU AGREE', 'SEPARATELY'],          /* V16 scope (brief §3b rule 5) */
    adv: 'ADVERTISERS',                                                                  /* V15's own word */
    ftc: 'FTC', feb: 'FEB 2017',                                                         /* F: date and agency only */
    offS: '“…AT ANY TIME.”', offR: '“…YOU CAN DISABLE IT…”', offV: '“…ENABLE OR DISABLE…”',   /* S4, R11, V17 */
    vizioN: 'VIZIO',
    cards: [
      { who: 'SAMSUNG', name: ['VIEWING INFORMATION', 'SERVICES'], path: ['“…GO TO THE', 'SETTINGS MENU…”'], lines: 1, cred: 'SAMSUNG SUPPORT' },                           /* S4: Samsung prints no path */
      { who: 'ROKU TV', name: ['SMART TV', 'EXPERIENCE'], path: ['SETTINGS ›', 'PRIVACY ›', 'SMART TV', 'EXPERIENCE ›', 'USE INFO FROM', 'TV INPUTS'], lines: 2, cred: 'ROKU TV USER GUIDE · US' },   /* R12 (path segments; each is one read) */
      { who: 'VIZIO', name: ['VIEWING DATA'], path: ['ALL SETTINGS ›', 'PRIVACY & LEGAL ›', 'VIEWING DATA', '\n', 'OLDER TVs:', 'ADMIN & PRIVACY'], lines: 3, cred: 'VIZIO PRIVACY POLICY' }   /* V17 */
    ]
  };
  var EX = { rows: [['NEWS', '15 MIN'], ['GAME', '1 H 10 MIN'], ['CARTOONS', '25 MIN']], r0: ['COOKING', '42 MIN'] };   /* made up */
  var OURS = {
    head: ['YOUR TV', 'KNOWS'], query: 'IS MY SMART TV TRACKING ME?', recreated: 'RE-CREATED', madeup: 'MADE-UP', setupDay: 'SETUP DAY', agree: 'AGREE',
    example: 'MADE-UP EXAMPLE', cable: 'CABLE BOX', player: 'MEDIA PLAYER', stamp: 'DIDN\'T\nASK', stamp2: 'FTC SAID',
    menus: 'MENUS VARY BY MODEL AND YEAR · RE-CREATED', tonight: 'TONIGHT', does: ['DOES IT', 'KNOW?']
  };

  var K = {
    hook: start('hook'), knows: at('hook', 'knows'), watch: at('hook', 'watch.'), hookEnd: lend('hook'),
    setup: start('setup'), yes: at('setup', 'yes'), setupW: at('setup', 'setup.'), setupEnd: lend('setup'),
    ask: start('ask'), what: at('ask', 'what'), agree: at('ask', 'agree'), askEnd: lend('ask'),
    name: start('name'), calls: at('name', 'calls'), viewing: at('name', 'Viewing'), services: at('name', 'Services.'), nameEnd: lend('name'),
    logs: start('logs'), log: at('logs', 'log'), shows: at('logs', 'shows,'), logs2: start('logs2'), how: at('logs2', 'how'), long: at('logs2', 'long'), watched: at('logs2', 'watched.'), logsEnd: lend('logs2'),
    screen: start('screen'), samsung2: at('screen', 'Samsung'), doesnt: at('screen', 'doesn\'t'), record: at('screen', 'record'), onscreen: at('screen', 'screen.'), screenEnd: lend('screen'),
    roku: start('roku'), rokuW: at('roku', 'Roku'), covers: at('roku', 'covers'), cable: at('roku', 'cable'), too: at('roku', 'too.'), rokuEnd: lend('roku'),
    vizio: start('vizio'), vizioW: at('vizio', 'Vizio'), licenses: at('vizio', 'licenses'), data: at('vizio', 'data'), adv: at('vizio', 'advertisers.'), vizioEnd: lend('vizio'),
    ftc: start('ftc'), y2017: at('ftc', '2017,'), ftcW: at('ftc', 'FTC'), vizio2: at('ftc', 'Vizio'), didnt: at('ftc', 'didn\'t'), askW: at('ftc', 'ask.'), ftcEnd: lend('ftc'),
    off: start('off'), three: at('off', 'three'), switchW: at('off', 'switch'), offW: at('off', 'off.'), offEnd: lend('off'),
    look: start('look'), settings: at('look', 'Settings'), lookW: at('look', 'look'), those: at('look', 'those'), names: at('look', 'names.'), lookEnd: lend('look'),
    end: start('end'), checkE: at('end', 'Check'), tonight: at('end', 'tonight.'), does: at('end', 'Does'), know: at('end', 'know?'), endEnd: lend('end')
  };
  /* the hits: each one sits in a voice gap and lands on a visible beat */
  (function () {
    placeV('f0', 'tick', .02, 0, K.hook - .02);                                    /* frame 0: the receipt starts to feed */
    placeV('sl', 'slap', K.hookEnd + .12, K.hookEnd, K.setup + .04);              /* the search bar lands */
    placeV('ag', 'pop', K.setupEnd + .12, K.setupEnd, K.ask + .04);               /* SETUP DAY note */
    placeV('qk', 'knock', K.askEnd + .12, K.askEnd, K.name + .04);                /* the magnifier lands */
    placeV('nm', 'tick', K.nameEnd + .12, K.nameEnd, K.logs + .04);               /* the name card's underline lands */
    placeV('lg', 'pop', K.logsEnd + .12, K.logsEnd, K.screen + .04);              /* EXAMPLE tag */
    placeV('sc', 'knock', K.screenEnd + .14, K.screenEnd, K.roku + .04);          /* the tape strikes the camcorder */
    placeV('rk', 'tick', K.rokuEnd + .12, K.rokuEnd, K.vizio + .04);              /* the media player seats */
    placeV('vz', 'slap', K.vizioEnd + .14, K.vizioEnd, K.ftc + .04);              /* the envelope's flap shuts */
    place('ft', 'thump', K.ftcEnd + .02, .2, K.ftcEnd, K.off - .3);               /* DIDN'T ASK · FTC SAID, the push */
    placeV('of', 'click', K.offEnd + .1, K.offEnd, K.look + .04);                 /* the scissors snip */
    placeV('lk', 'pop', K.lookEnd + .12, K.lookEnd, K.end + .04);                 /* RE-CREATED line slaps under the cards */
    placeV('en', 'tick', K.endEnd + .1, K.endEnd, DUR - .06);                     /* the stub settles: frame 0 again */
  })();
  function gt(n, d) { return GT[n] != null ? GT[n] : d; }
  K.F0 = gt('f0', .02); K.SL = gt('sl', K.hookEnd + .12); K.AG = gt('ag', K.setupEnd + .12); K.QK = gt('qk', K.askEnd + .12);
  K.NM = gt('nm', K.nameEnd + .12); K.LG = gt('lg', K.logsEnd + .12); K.SC = gt('sc', K.screenEnd + .14); K.RK = gt('rk', K.rokuEnd + .12);
  K.VZ = gt('vz', K.vizioEnd + .14); K.FT = gt('ft', K.ftcEnd + .02); K.OF = gt('of', K.offEnd + .1); K.LK = gt('lk', K.lookEnd + .12); K.EN = gt('en', K.endEnd + .1);
  var TEND = Math.round(DUR * 30) / 30;                      /* frame 0 of the next loop sits at TEND */
  var SC = [
    { id: 'tv', fn: 'tvScene', name: 'The TV', t0: 0 },
    { id: 'inputs', fn: 'inScene', name: 'Inputs', t0: K.roku, tw: .36 },
    { id: 'y2017', fn: 'ftcScene', name: '2017', t0: K.ftc, tw: .36, dir: -1 },
    { id: 'fix', fn: 'fixScene', name: 'Switch it off', t0: K.three + .36, tw: .36 }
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
    o = o || {}; var px = o.px || 46, w = o.w || 250, SB = o.sub ? [].concat(o.sub) : [], h = 22 + L.length * px * 1.08 + (SB.length ? 14 + 40 * SB.length : 0), a = o.a == null ? 1 : o.a; if (a <= 0) return;
    g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); if (o.s) g.scale(o.s, o.s); g.globalAlpha *= a;
    recBox(g, -w / 2, -h / 2, w / 2, h / 2, '[chip2] ' + L.join(' '));
    g.fillStyle = 'rgba(0,0,0,.35)'; rr(g, -w / 2 + 6, -h / 2 + 9, w, h, 14); g.fill();
    g.fillStyle = o.bg || CREAM; rr(g, -w / 2, -h / 2, w, h, 14); g.fill();
    if (o.line) { g.strokeStyle = o.line; g.lineWidth = 4; rr(g, -w / 2, -h / 2, w, h, 14); g.stroke(); }
    var cb = LBL ? xbox(g, -w / 2, -h / 2, w / 2, h / 2) : null;
    L.forEach(function (s, i) { CHIPBOX = cb; txt(g, s, 0, -h / 2 + 11 + px * 1.08 * (i + .5), px, o.fg || INK, 'center', 900, DISP, w - 24, 1, 36, o.st || 'condensed'); CHIPBOX = null; });
    if (SB.length) { var sy = h / 2 - 12 - 40 * SB.length; g.fillStyle = 'rgba(33,29,38,.25)'; g.fillRect(-w / 2 + 14, sy - 4, w - 28, 3); SB.forEach(function (s2, j) { CHIPBOX = cb; txt(g, s2, 0, sy + 22 + 40 * j, 36, o.fg || INK, 'center', 900, DISP, w - 20, 1, 36, 'extra-condensed'); CHIPBOX = null; }); }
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
     PROPS (all cut paper, no people, no hands, no logos, no camera or microphone on the TV)
     ===================================================================================================== */
  var PAPR = '#f2ecdf', BODY_C = '#262b33', BEZ = '#1d2128';
  /* the paper TV: body 760 × 500 about its centre (local), screen inset, two corner feet, the receipt slot in the bottom
     bezel at local x o.slot; o.screen(g, sx0, sy0, sw, sh) draws the screen in local units */
  function tv(g, cx, cy, s, o) {
    o = o || {};
    g.save(); g.translate(cx, cy); g.scale(s, s);
    piece(g, ptsRR(-318, 240, 40, 50, 6), '#1a1e25', 9001, 2, 3); piece(g, ptsRR(278, 240, 40, 50, 6), '#1a1e25', 9002, 2, 3);
    g.fillStyle = 'rgba(0,0,0,.42)'; rr(g, -380 + 12, -250 + 16, 760, 500, 22); g.fill();
    g.fillStyle = o.body || BODY_C; rr(g, -380, -250, 760, 500, 22); g.fill();
    rr(g, -380, -250, 760, 500, 22); grainIn(g, -380, -250, 760, 500, 9003, .9);
    g.strokeStyle = 'rgba(244,237,224,.32)'; g.lineWidth = 3 / s; rr(g, -380, -250, 760, 500, 22); g.stroke();
    if (!o.noProp) prop(g, o.name || 'tv', -380, -250, 380, 290);
    g.fillStyle = '#0d1014'; rr(g, -360, -230, 720, 448, 10); g.fill();
    g.save(); rr(g, -356, -226, 712, 440, 8); g.clip();
    if (o.screen) o.screen(g, -356, -226, 712, 440); else showScreen(g, -356, -226, 712, 440, o.st || 0);
    g.restore();
    var sx = o.slot == null ? 127 : o.slot;
    var sw = o.slotW || 96;
    g.fillStyle = '#07090c'; rr(g, sx - sw, 230, 2 * sw, 12, 5); g.fill();
    g.fillStyle = 'rgba(244,237,224,.18)'; g.fillRect(sx - sw, 244, 2 * sw, 2);
    g.fillStyle = HL; el(g, -340, 234, 5, 5);
    g.restore();
  }
  function slotPt(T) { var sx = T.slot == null ? 127 : T.slot; return { x: T.x + sx * T.s, y: T.y + 236 * T.s }; }
  /* the show on the screen: a cut-paper sun over hills (our drawing), loop-periodic in st */
  function showScreen(g, x0, y0, w, h, st, tint) {
    if (!tint) { cookScreen(g, x0, y0, w, h, st); return; }
    var sky = g.createLinearGradient(0, y0, 0, y0 + h); sky.addColorStop(0, tint ? '#c7b48f' : '#8fb9cf'); sky.addColorStop(1, tint ? '#e6d2a6' : '#e9dcb6');
    g.fillStyle = sky; g.fillRect(x0, y0, w, h);
    var sx = -170 + 70 * Math.sin(st * .55), sy = -86 + 14 * Math.sin(st * .8 + 1);
    piece(g, ptsEl(sx, sy, 62, 62), '#f2c14e', 9010, 3, 0);
    for (var i = 0; i < 8; i++) { var a = i / 8 * 6.283 + st * .35; g.save(); g.translate(sx + Math.cos(a) * 92, sy + Math.sin(a) * 92); g.rotate(a); g.fillStyle = '#f2c14e'; g.fillRect(-14, -5, 28, 10); g.restore(); }
    var cx = ((st * 34 + 600) % 1000) - 500;
    piece(g, ptsEl(cx, -150, 70, 26), '#f6f0e4', 9011, 3, 0); piece(g, ptsEl(cx + 46, -166, 46, 28), '#f6f0e4', 9012, 3, 0);
    piece(g, [[x0 - 10, 60], [-200, -20], [-60, 30], [80, -30], [240, 10], [x0 + w + 10, -40], [x0 + w + 10, y0 + h + 10], [x0 - 10, y0 + h + 10]], tint ? '#8f9a5c' : '#6f9e5a', 9013, 4, 0);
    piece(g, [[x0 - 10, 130], [-120, 70], [40, 120], [220, 64], [x0 + w + 10, 110], [x0 + w + 10, y0 + h + 10], [x0 - 10, y0 + h + 10]], tint ? '#6c7a44' : '#4f8048', 9014, 4, 0);
    g.fillStyle = 'rgba(255,255,255,.07)'; for (var k = 0; k < 6; k++) g.fillRect(x0, y0 + k * h / 6 + ((st * 40) % (h / 6)), w, 3);
  }
  /* a hand scribble that reads as fine print (never fake words) */
  function scribble(g, x0, y, w, seed, lw, col) {
    var r = mulberry(seed), x = x0;
    g.strokeStyle = col || '#8f877b'; g.lineWidth = lw || 3; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x, y);
    while (x < x0 + w) { var st = 6 + r() * 6; x += st; g.lineTo(x, y + (r() - .5) * 9 - (r() < .2 ? 5 : 0)); if (r() < .08) { x += 10 + r() * 14; g.moveTo(x, y); } }
    g.stroke();
  }
  /* the re-created setup screen (local units): paper, fine-print scribbles, an AGREE button (o.agree 0..1 shown, o.press) */
  /* the made-up cooking show: tiled wall, a counter, a red pot with steam, a chef's hat on a hook, a pan; loop-periodic in st */
  function cookScreen(g, x0, y0, w, h, st) {
    g.fillStyle = '#e8cf9f'; g.fillRect(x0, y0, w, h);
    g.strokeStyle = 'rgba(120,90,50,.22)'; g.lineWidth = 3;
    for (var i = 1; i < 6; i++) { g.beginPath(); g.moveTo(x0, y0 + i * 50); g.lineTo(x0 + w, y0 + i * 50); g.stroke(); }
    for (var j = 1; j < 10; j++) { g.beginPath(); g.moveTo(x0 + j * 72, y0); g.lineTo(x0 + j * 72, y0 + 280); g.stroke(); }
    g.fillStyle = '#7a4c32'; g.fillRect(x0, y0 + 280, w, h - 280); g.fillStyle = '#a56d47'; g.fillRect(x0, y0 + 272, w, 22);
    /* chef's hat on a hook, left */
    g.fillStyle = '#5d4a3a'; g.fillRect(-262, -170, 8, 30);
    g.fillStyle = '#f6f0e4'; rr(g, -300, -110, 84, 56, 8); g.fill(); el(g, -282, -122, 30, 26); el(g, -234, -122, 30, 26); el(g, -258, -146, 34, 30);
    /* the pot */
    var bob = 2 * Math.sin(st * 2.2);
    g.fillStyle = 'rgba(0,0,0,.25)'; el(g, 6, 92, 150, 16);
    g.fillStyle = '#b8452f'; rr(g, -130, -10 + bob, 260, 104, 18); g.fill();
    g.fillStyle = '#8f3424'; rr(g, -150, 4 + bob, 26, 16, 6); g.fill(); rr(g, 124, 4 + bob, 26, 16, 6); g.fill();
    g.fillStyle = '#d65a40'; el(g, 0, -10 + bob, 136, 16);
    g.fillStyle = '#3a2b22'; el(g, 0, -10 + bob, 120, 11);
    /* steam: three rising wisps */
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 10; g.lineCap = 'round';
    for (var k = 0; k < 3; k++) { var ph = (st * .7 + k / 3) % 1, sx = -60 + k * 60; g.globalAlpha = Math.sin(Math.PI * ph); g.beginPath();
      for (var q = 0; q <= 8; q++) { var yy = -30 - ph * 60 - q * 14, xx = sx + 14 * Math.sin(q * .9 + st * 3 + k); if (q === 0) g.moveTo(xx, yy); else g.lineTo(xx, yy); } g.stroke(); }
    g.globalAlpha = 1;
    /* a pan and a spoon, right */
    g.fillStyle = '#2b2f36'; el(g, 248, 60, 70, 18); g.fillRect(310, 54, 90, 12);
    g.fillStyle = '#c9a46a'; g.save(); g.translate(-230, 40); g.rotate(-.5); rr(g, -8, -60, 16, 110, 8); g.fill(); el(g, 0, -66, 20, 26); g.restore();
    g.fillStyle = 'rgba(255,255,255,.06)'; for (var r = 0; r < 6; r++) g.fillRect(x0, y0 + r * h / 6 + ((st * 40) % (h / 6)), w, 3);
  }
  function setupScreen(g, x0, y0, w, h, o) {
    g.fillStyle = '#ebe5d8'; g.fillRect(x0, y0, w, h);
    g.beginPath(); g.rect(x0, y0, w, h); grainIn(g, x0, y0, w, h, 9020, .6);
    scribble(g, x0 + 40, y0 + 56, 420, 9021, 9, '#5d564c');
    for (var i = 0; i < 8; i++) scribble(g, x0 + 40, y0 + 120 + i * 30, i === 7 ? 360 : w - 80, 9030 + i, 3.5);
    if (o.agree > 0) {
      var pr = o.press || 0, bx = x0 + w - 250, by = y0 + h - 96;
      g.save(); g.globalAlpha *= o.agree; g.translate(bx + 105, by + 34); g.scale(1 - .08 * Math.sin(Math.PI * clamp(pr * 2, 0, 1)), 1 - .08 * Math.sin(Math.PI * clamp(pr * 2, 0, 1)));
      g.fillStyle = 'rgba(0,0,0,.3)'; rr(g, -105 + 5, -34 + 7, 210, 68, 34); g.fill();
      g.fillStyle = pr >= .5 ? '#3f7478' : INK; rr(g, -105, -34, 210, 68, 34); g.fill();
      onprop(function () { txt(g, OURS.agree, 0, 2, 44, CREAM, 'center', 900, DISP, 190, 1, 40, 'condensed'); });
      g.restore();
    }
    if (o.q > 0) {
      g.save(); g.translate(x0 + 230, y0 + 230); var qs = lerp(1.5, 1, eout(clamp(o.q, 0, 1))) * (1 + .06 * (o.qp || 0)); g.scale(qs, qs); g.globalAlpha *= clamp(o.q * 3, 0, 1);
      onprop(function () { txt(g, '?', 6, 10, 250, 'rgba(0,0,0,.35)', 'center', 900, DISP, 0, 1, 100, 'condensed'); txt(g, '?', 0, 0, 250, INK, 'center', 900, DISP, 0, 1, 100, 'condensed'); });
      g.restore();
    }
  }
  /* the receipt: a paper tape fed out of a slot at (x, top), width w. `feed` = tape out (px); the newest print sits at the
     top. ROWS = [{p, L}] occupy tape [p, p + RH]; coral signature ticks fill the rest (never a picture of the show).
     o.y0/o.y1 draw only that part of the strip (a torn piece); a curl shows where the strip reaches the floor */
  var RH = 104, ROWS = [];
  function tickRow(g, x0, w, y, seed) {
    var r = mulberry(seed), x = x0; g.fillStyle = HOT;
    while (x < x0 + w) { var bw = 3 + Math.floor(r() * 4) * 3; if (x + bw > x0 + w) break; if (r() > .2) g.fillRect(x, y - 8, bw, 16); x += bw + 4 + Math.floor(r() * 3) * 3; }
  }
  function receipt(g, x, top, w, feed, bot, t, o) {
    o = o || {}; var rows = o.rows || [];
    var L = Math.min(feed, bot - top); if (L <= 1) return;
    var x0 = x - w / 2, y1 = top + L, c0 = o.y0 == null ? top : Math.max(top, o.y0), c1 = o.y1 == null ? y1 : Math.min(o.y1, y1);
    if (c1 <= c0 + 1) return;
    g.save();
    g.fillStyle = 'rgba(0,0,0,.34)'; g.fillRect(x0 + 7, c0 + 9, w, c1 - c0);
    g.fillStyle = PAPR; g.fillRect(x0, c0, w, c1 - c0);
    g.save(); g.beginPath(); g.rect(x0, c0, w, c1 - c0); g.clip();
    grainIn(g, x0, c0, w, c1 - c0, 9900, .6);
    var q0 = feed - (c1 - top) - 30, q1 = feed - (c0 - top) + 30;
    for (var k = Math.max(0, Math.floor(q0 / 26)); k * 26 <= q1; k++) {
      var q = k * 26 + 13; if (q > feed - 6) continue;
      var inRow = false; for (var i = 0; i < rows.length; i++) if (q > rows[i].p - 6 && q < rows[i].p + RH + 6) inRow = true;
      if (!inRow) tickRow(g, x0 + 14, w - 28, top + feed - q, 5000 + k);
    }
    rows.forEach(function (rw) {
      if (rw.p > feed) return;
      var yb = top + feed - rw.p, yt = yb - RH; if (yb < c0 || yt > c1) return;
      var vis = yt >= c0 - 2 && yb <= c1 + 2 && yt >= top - 1, nr = NOREC; if (!vis) NOREC = true;
      if (yb <= c1 - 2) onprop(function () {
        txt(g, rw.L[0], x0 + 18, yt + 34, 40, INK, 'left', 900, DISP, w - 36, 1, 36, 'condensed');
        txt(g, rw.L[1], x0 + w - 18, yt + 78, 38, '#5d564c', 'right', 900, DISP, w - 36, 1, 36, 'condensed');
      });
      NOREC = nr;
      g.strokeStyle = 'rgba(33,29,38,.35)'; g.lineWidth = 2; g.setLineDash([8, 7]); g.beginPath(); g.moveTo(x0 + 12, yb - 6); g.lineTo(x0 + w - 12, yb - 6); g.stroke(); g.setLineDash([]);
    });
    g.restore();
    if (o.y1 == null && feed > bot - top + 4 && !o.noCurl) {   /* the curl on the floor */
      g.fillStyle = 'rgba(0,0,0,.3)'; el(g, x + 6, bot + 6, w / 2 + 6, 13);
      g.fillStyle = '#dcd3c0'; el(g, x, bot, w / 2 + 2, 12); g.fillStyle = PAPR; el(g, x, bot - 3, w / 2 - 4, 7);
    }
    if (o.edge) { g.fillStyle = BG; var r = mulberry(o.edge); g.beginPath(); g.moveTo(x0 - 1, c1 + 1); for (var xx = x0; xx <= x0 + w; xx += 10) g.lineTo(xx, c1 - 3 - r() * 7); g.lineTo(x0 + w + 1, c1 + 1); g.closePath(); g.fill(); }
    if (!o.noProp) prop(g, o.name || 'receipt', x0, c0, x0 + w, Math.max(c1, o.y1 == null && feed > bot - top + 4 ? bot + 13 : c1));
    g.restore();
  }
  /* a paper magnifier: lens r at (x, y), handle down-right */
  function magnifier(g, x, y, r, rot) {
    g.save(); g.translate(x, y); g.rotate(rot || 0);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.save(); g.translate(10, 14); g.beginPath(); g.arc(0, 0, r + 14, 0, 6.283); g.fill(); g.rotate(.8); g.fillRect(r + 4, -18, 150, 36); g.restore();
    g.save(); g.rotate(.8); g.fillStyle = '#5c4a63'; rr(g, r + 6, -19, 154, 38, 14); g.fill(); g.fillStyle = '#c9a46a'; g.fillRect(r - 2, -14, 16, 28); g.restore();
    g.save(); g.beginPath(); g.arc(0, 0, r, 0, 6.283); g.clip();
    g.fillStyle = '#f1ebde'; g.fillRect(-r, -r, 2 * r, 2 * r);
    for (var i = 0; i < 5; i++) scribble(g, -r + 14, -r + 34 + i * 38, 2 * r - 28, 9060 + i, 7, '#6a6256');
    g.fillStyle = 'rgba(255,255,255,.28)'; el(g, -r * .35, -r * .45, r * .32, r * .16, -.5);
    g.restore();
    g.strokeStyle = '#c9a46a'; g.lineWidth = 14; g.beginPath(); g.arc(0, 0, r + 6, 0, 6.283); g.stroke();
    g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, r - 1, 0, 6.283); g.stroke();
    prop(g, 'magnifier', -r - 14, -r - 14, r + 14, r + 14);
    g.restore();
  }
  /* the paper remote: a dark bar with cream and amber buttons (rotation rot about its centre) */
  function remote(g, x, y, rot) {
    g.save(); g.translate(x, y); g.rotate(rot || 0);
    g.fillStyle = 'rgba(0,0,0,.38)'; rr(g, -150 + 8, -46 + 11, 300, 92, 40); g.fill();
    g.fillStyle = '#2f3540'; rr(g, -150, -46, 300, 92, 40); g.fill();
    rr(g, -150, -46, 300, 92, 40); grainIn(g, -150, -46, 300, 92, 9070, .9);
    g.fillStyle = HL; el(g, -110, 0, 15, 15);
    g.fillStyle = '#4a5463'; el(g, -40, 0, 30, 30); g.fillStyle = '#2f3540'; el(g, -40, 0, 12, 12);
    g.fillStyle = CREAM; [[30, -18], [30, 18], [70, -18], [70, 18], [110, -18], [110, 18]].forEach(function (p) { el(g, p[0], p[1], 9, 9); });
    prop(g, 'remote', -150, -46, 150, 46);
    g.restore();
  }
  /* a paper camcorder: body, lens barrel (pointing right/up), viewfinder; strike 0..1 tapes a cream strip across it */
  function camcorder(g, x, y, rot, strike, sp) {
    g.save(); g.translate(x, y); g.rotate(rot || 0);
    g.fillStyle = 'rgba(0,0,0,.4)'; rr(g, -150 + 10, -62 + 14, 300, 124, 22); g.fill();
    g.fillStyle = '#46505e'; rr(g, -150, -62, 230, 124, 22); g.fill();
    g.fillStyle = '#3a4452'; rr(g, 70, -44, 90, 88, 12); g.fill();
    g.fillStyle = '#c9a46a'; el(g, 160, 0, 20, 44); g.fillStyle = '#1b2028'; el(g, 162, 0, 14, 34); g.fillStyle = 'rgba(255,255,255,.3)'; el(g, 158, -12, 5, 8);
    g.fillStyle = '#2b333e'; rr(g, -120, -96, 90, 40, 8); g.fill();
    g.beginPath(); g.rect(-150, -62, 310, 124); grainIn(g, -150, -62, 310, 124, 9080, .9);
    g.fillStyle = '#d9d1c2'; rr(g, -10, -84, 40, 18, 6); g.fill();
    prop(g, 'camcorder', -150, -96, 180, 62);
    if (strike > 0) {
      var k = eout(clamp(strike, 0, 1)), k1 = clamp(k * 2, 0, 1), k2 = clamp(k * 2 - 1, 0, 1);
      g.save(); g.lineCap = 'round';
      [[CREAM, 34], [INK, 20]].forEach(function (st) { g.strokeStyle = st[0]; g.lineWidth = st[1]; g.beginPath(); g.moveTo(-130, -86); g.lineTo(-130 + 300 * k1, -86 + 160 * k1); if (k2 > 0) { g.moveTo(170, -86); g.lineTo(170 - 300 * k2, -86 + 160 * k2); } g.stroke(); });
      g.restore();
    }
    g.restore();
  }
  /* a box on the TV's HDMI input: dark body, a slit, an LED, its own label */
  function devBox(g, x, y, w, h, label, seed, lit) {
    g.save(); g.translate(x, y);
    g.fillStyle = 'rgba(0,0,0,.4)'; rr(g, -w / 2 + 8, -h / 2 + 11, w, h, 14); g.fill();
    g.fillStyle = '#2a2f38'; rr(g, -w / 2, -h / 2, w, h, 14); g.fill();
    rr(g, -w / 2, -h / 2, w, h, 14); grainIn(g, -w / 2, -h / 2, w, h, seed, 1);
    g.fillStyle = '#12151a'; g.fillRect(-w / 2 + 20, h / 2 - 22, w - 40, 6);
    g.fillStyle = lit ? HOT : '#4a5463'; el(g, w / 2 - 26, -h / 2 + 22, 7, 7);
    prop(g, label, -w / 2, -h / 2, w / 2, h / 2);
    onprop(function () { txt(g, label, -w / 2 + 22, -4, 40, CREAM, 'left', 900, DISP, w - 70, 1, 36, 'condensed'); });
    g.restore();
  }
  /* an HDMI cord from (x0, y0) to (x1, y1), sagging, with coral pulses riding into the TV */
  function hdmi(g, x0, y0, x1, y1, sag, t, k, flow) {
    if (k <= 0) return;
    var mx = (x0 + x1) / 2, my = Math.max(y0, y1) + sag, n = 30, m = Math.round(n * clamp(k, 0, 1));
    function pt(f) { var a = (1 - f) * (1 - f), b = 2 * f * (1 - f), c = f * f; return [a * x0 + b * mx + c * x1, a * y0 + b * my + c * y1]; }
    [['rgba(0,0,0,.3)', 16, 5], ['#14171c', 13, 0], ['#3a414d', 5, -2]].forEach(function (L) {
      g.save(); g.strokeStyle = L[0]; g.lineWidth = L[1]; g.lineCap = 'round'; g.translate(0, L[2]); g.beginPath();
      for (var i = 0; i <= m; i++) { var p = pt(i / n); if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); } g.stroke(); g.restore();
    });
    if (flow > 0 && k >= 1) for (var j = 0; j < 3; j++) { var f = ((t * .9 + j / 3) % 1), p = pt(f); g.save(); g.globalAlpha *= flow; g.fillStyle = HOT; el(g, p[0], p[1], 9, 9); g.fillStyle = CREAM; el(g, p[0], p[1], 3.5, 3.5); g.restore(); }
  }
  /* paper scissors, pivot at (x, y), blades pointing left; open 0 (shut) .. 1 */
  function scissors(g, x, y, open, rot) {
    g.save(); g.translate(x, y); g.rotate(rot || 0);
    [1, -1].forEach(function (sg) {
      g.save(); g.rotate(sg * .32 * clamp(open, 0, 1));
      g.fillStyle = 'rgba(0,0,0,.32)'; poly(g, [[6, sg * 4 + 8], [-230 + 6, sg * 2 + 8], [6, sg * 26 + 8]]); g.fill();
      g.fillStyle = sg > 0 ? '#d7dce2' : '#bfc6cf'; poly(g, [[0, sg * 2], [-230, sg * 1], [0, sg * 24]]); g.fill();
      g.strokeStyle = HL; g.lineWidth = 16; g.beginPath(); g.ellipse(70, sg * 34, 40, 26, 0, 0, 6.283); g.stroke();
      g.fillStyle = HL; g.fillRect(0, sg * 8 - 8, 36, 16);
      g.restore();
    });
    g.fillStyle = '#5c4a63'; el(g, 0, 0, 10, 10);
    prop(g, 'scissors', -230, -70, 116, 70);
    g.restore();
  }
  /* a cream quote card for the off beat: maker chip on top, the maker's own words under it */
  function offCard(g, x, y, w, who, quote, a, sc, out) {
    if (a <= 0 || out >= 1) return;
    var h = 128, ex = EXITING; if (a < 1 || out > 0) EXITING = true;
    g.save(); g.translate(x, y); if (out > 0) { var eo = eio(out); g.rotate(-.08 * eo); g.translate(-80 * eo, 50 * eo); g.globalAlpha *= 1 - eo; }
    g.globalAlpha *= clamp(a, 0, 1); g.scale(sc || 1, sc || 1); g.rotate(.008);
    g.fillStyle = 'rgba(0,0,0,.38)'; rr(g, -w / 2 + 8, -h / 2 + 11, w, h, 14); g.fill();
    g.fillStyle = PAPER; rr(g, -w / 2, -h / 2, w, h, 14); g.fill(); rr(g, -w / 2, -h / 2, w, h, 14); grainIn(g, -w / 2, -h / 2, w, h, strHash(who) & 4095, .7);
    prop(g, 'off card', -w / 2, -h / 2, w / 2, h / 2);
    onprop(function () {
      chip(g, who, -w / 2 + 24 + tw(g, who, 38, 900, 'condensed') / 2 + 12, -h / 2 + 34, { px: 38, wt: 900, st: 'condensed', bg: INK, fg: CREAM, r: 8, shadow: false });
      txt(g, quote, -w / 2 + 24, h / 2 - 36, 44, INK, 'left', 900, DISP, w - 48, 1, 40, 'condensed');
    });
    g.restore(); EXITING = ex;
  }
  /* one re-created settings card (look): maker chip + credit, the maker's name (lit on "those names"), the path as
     separate segments that wrap, a neutral chevron (no switches, no state) */
  var CARD_PX = 54;
  function cardH(c) { return 20 + 44 + 18 + 62 + (c.lines || 1) * 46 + 18; }
  function setCard(g, c, x0, y0, w, lit, a, out, seed) {
    if (a <= 0 || out >= 1) return 0;
    var h = cardH(c), ex = EXITING; if (a < 1 || out > 0) EXITING = true;
    g.save(); var ei = eout(clamp(a, 0, 1)); g.translate(140 * (1 - ei), 0); g.globalAlpha *= seg(ei, 0, .6);
    if (out > 0) peelT(g, x0, y0 + h, eio(out));
    g.fillStyle = 'rgba(0,0,0,.4)'; rr(g, x0 + 8, y0 + 11, w, h, 16); g.fill();
    g.fillStyle = '#1b222c'; rr(g, x0, y0, w, h, 16); g.fill();
    rr(g, x0, y0, w, h, 16); grainIn(g, x0, y0, w, h, seed, .8);
    g.strokeStyle = 'rgba(244,237,224,.4)'; g.lineWidth = 3; rr(g, x0, y0, w, h, 16); g.stroke();
    prop(g, 'card ' + c.who, x0, y0, x0 + w, y0 + h);
    onprop(function () {
      var cw = tw(g, c.who, 38, 900, 'condensed') + 30;
      chip(g, c.who, x0 + 22 + cw / 2, y0 + 20 + 22, { px: 38, wt: 900, st: 'condensed', bg: CREAM, fg: INK, r: 8, shadow: false });
      txt(g, c.cred, x0 + w - 22, y0 + 42, 36, '#b3ac9f', 'right', 800, DISP, w - cw - 70, 1, 36, 'condensed');
      var ny = y0 + 20 + 44 + 18 + 31, L = clamp(lit, 0, 1);
      var NPX = c.name.join(' ').length > 22 ? Math.round(CARD_PX * .92) : CARD_PX; font(g, NPX, 900, DISP, 'condensed'); var nw = 0, parts = c.name; parts.forEach(function (s, i) { nw += g.measureText(s).width + (i ? 16 : 0); });
      if (L > 0) { g.save(); g.fillStyle = HL; rr(g, x0 + 14, ny - 36, (nw + 20) * eout(L), 70, 8); g.fill(); g.restore(); }
      var nx = x0 + 24; parts.forEach(function (s, i) { txt(g, s, nx, ny, NPX, L > .5 ? INK : CREAM, 'left', 900, DISP, w - 120, 1, 44, 'condensed'); font(g, NPX, 900, DISP, 'condensed'); nx += g.measureText(s).width + 16; });
      if (c.path.some(function (s) { return s.indexOf('›') >= 0; })) { g.strokeStyle = '#8f877b'; g.lineWidth = 6; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x0 + w - 44, ny - 15); g.lineTo(x0 + w - 28, ny); g.lineTo(x0 + w - 44, ny + 15); g.stroke(); }
      var py = ny + 31 + 26, px = x0 + 24;
      c.path.forEach(function (s) {
        font(g, 38, 800, DISP, 'condensed'); var sw = g.measureText(s).width;
        if (s === '\n' || px + sw > x0 + w - 24) { py += 46; px = x0 + 24; if (s === '\n') return; }
        txt(g, s, px, py, 38, s.indexOf('OLDER') === 0 || s.indexOf('ADMIN') === 0 ? '#b3ac9f' : CREAM, 'left', 800, DISP, w - 48, 1, 36, 'condensed'); px += sw + 12;
      });
    });
    g.restore(); EXITING = ex;
    return h;
  }

  /* ---------- the grounds: one flat paper tone per act ---------- */
  var TS = [hex('#1f2a3a'), hex('#2b384b'), hex('#141b26')], TT = [hex('#1f3b31'), hex('#2a4d40'), hex('#142720')],
      TC = [hex('#3c2b3f'), hex('#4f3a53'), hex('#25192a')];
  var PAL = { tv: TS, inputs: TT, y2017: TC, fix: TS };
  var STG = TS[2];

  /* =====================================================================================================
     THE TAPE: one receipt from frame 0 through act C. Frame 0 is a 60 px stub; it shoots out 300 px in the first
     second (the frame-0 glide), feeds slowly, jumps a row on "shows", "long" and "watched", runs faster when the cable
     box joins, and loses its tail at "licenses".
     ===================================================================================================== */
  var ROWT = [K.shows - .02, K.long - .02, K.watched - .02];
  function feedBase(t) { return F0 + 150 * eout(seg(t, 1 / 30, 1.0)) + 24 * Math.max(0, t - 1) + 150 * eio(seg(t, K.cable - .1, K.RK)); }
  function feedAB(t) { var f = feedBase(t); ROWT.forEach(function (T) { f += RH * eio(seg(t, T, T + .28)); }); return f; }
  var F0 = 300, R0 = { p: 100, L: EX.r0 };   /* frame 0: the tape is already 300 px out with one made-up row */
  (function () { ROWS.push(R0); ROWT.forEach(function (T, i) { ROWS.push({ p: feedBase(T) + i * RH, L: EX.rows[i] }); }); })();

  /* =====================================================================================================
     ACT A+B: THE TV (hook → screen). Frame 0: the TV big, YOUR TV KNOWS above it, the receipt a stub. On "log" the
     TV slides up-right and shrinks, the receipt widens into the right column and prints the rows; Samsung's words on the left.
     ===================================================================================================== */
  var TVA = { x: 510, y: 790, s: .9 }, TVB = { x: 690, y: 600, s: .55 }, RB = 1410;
  function camQ(zk) { var s = lerp(1, 1.06, zk); return { s: s, x: 510 * (1 - s), y: 1000 * (1 - s) }; }
  function camT(g, zk) { var q = camQ(zk); g.translate(q.x, q.y); g.scale(q.s, q.s); }
  function zIn(t) { return 1 - eout(seg(t, 1 / 30, 1.0)); }   /* frame 0's shutter sees the exact frame-0 camera (loop seam) */
  /* the frame-0 set: the TV showing the sun, the receipt fed `feed` px; st = the show's clock */
  function tvSetA(g, t, feed, st, o) {
    o = o || {};
    tv(g, TVA.x, TVA.y, TVA.s, { st: st, screen: o.screen, name: 'tv', slotW: 300 / (2 * TVA.s) + 6 });
    var S0 = slotPt(TVA);
    receipt(g, S0.x, S0.y, 300, feed, RB, t, { rows: [R0], name: 'receipt' });
  }
  function banner(g, a, out, t) {
    if (a <= 0 || out >= 1) return;
    var w = 640, h = 132, ex = EXITING; if (out > 0) EXITING = true;
    g.save(); g.translate(510, 490); if (out > 0) { var eo = eio(out); g.rotate(-.1 * eo); g.translate(-120 * eo, -90 * eo); g.globalAlpha *= 1 - eo; }
    g.globalAlpha *= a; g.rotate(-.015);
    g.fillStyle = 'rgba(0,0,0,.4)'; rr(g, -w / 2 + 9, -h / 2 + 12, w, h, 10); g.fill();
    g.fillStyle = PAPER; rr(g, -w / 2, -h / 2, w, h, 10); g.fill(); rr(g, -w / 2, -h / 2, w, h, 10); grainIn(g, -w / 2, -h / 2, w, h, 9101, .8);
    prop(g, 'banner', -w / 2, -h / 2, w / 2, h / 2);
    onprop(function () { font(g, 112, 900, DISP, 'extra-condensed'); var w1 = g.measureText(OURS.head[0] + ' ').width, w2 = g.measureText(OURS.head[1]).width, x = -(w1 + w2) / 2;
      txt(g, OURS.head[0], x, 6, 112, INK, 'left', 900, DISP, 0, 1, 100, 'extra-condensed'); txt(g, OURS.head[1], x + w1, 6, 112, HOT2, 'left', 900, DISP, 0, 1, 100, 'extra-condensed'); });
    g.restore(); EXITING = ex;
  }
  var HOT2 = '#c8432c';
  function scopeChip(g, x, y, a, sc, out) {
    if (a <= 0 || out >= 1) return;
    var w = 334, h = 196, ex = EXITING; if (a < 1 || out > 0) EXITING = true;
    g.save(); g.translate(x, y); g.scale(sc || 1, sc || 1); if (out > 0) { var eo = eio(out); g.rotate(-.08 * eo); g.translate(-60 * eo, 50 * eo); g.globalAlpha *= 1 - eo; }
    g.globalAlpha *= a; g.rotate(.02);
    g.fillStyle = 'rgba(0,0,0,.4)'; rr(g, -w / 2 + 8, -h / 2 + 11, w, h, 16); g.fill();
    g.fillStyle = CREAM; rr(g, -w / 2, -h / 2, w, h, 16); g.fill(); g.strokeStyle = INK; g.lineWidth = 4; rr(g, -w / 2, -h / 2, w, h, 16); g.stroke();
    prop(g, 'scope chip', -w / 2, -h / 2, w / 2, h / 2);
    onprop(function () {
      txt(g, SRC.scope[0], 0, -h / 2 + 42, 50, INK, 'center', 900, DISP, w - 40, 1, 44, 'extra-condensed');
      txt(g, SRC.scope[1], 0, -h / 2 + 94, 50, INK, 'center', 900, DISP, w - 40, 1, 44, 'extra-condensed');
      chip(g, SRC.samsung, 0, h / 2 - 40, { px: 42, wt: 900, st: 'condensed', bg: INK, fg: CREAM, r: 10, shadow: false });
    });
    EXITING = ex; g.restore();
  }
  function searchCard(g, x, y, t, t0, out) {
    var a = seg(t, t0 - .12, t0); if (a <= 0 || out >= 1) return;
    var w = 820, h = 100, eo = eio(out), drop = 1 - eout(seg(t, t0 - .12, t0 + .05));
    g.save(); var ex = EXITING; if (a < 1 || eo > 0 || drop > 0) EXITING = true;
    g.translate(x, y - 50 * drop); if (eo > 0) { g.translate(0, -70 * eo); g.globalAlpha *= 1 - eo; }
    var press = bump(t, K.SL, .2); g.scale(1 - .02 * press, 1 - .04 * press);
    g.globalAlpha *= a;
    g.fillStyle = 'rgba(0,0,0,.38)'; rr(g, -w / 2 + 8, -h / 2 + 11, w, h, h / 2); g.fill();
    g.fillStyle = PAPER; rr(g, -w / 2, -h / 2, w, h, h / 2); g.fill();
    rr(g, -w / 2, -h / 2, w, h, h / 2); grainIn(g, -w / 2, -h / 2, w, h, 9150, .7);
    prop(g, 'search bar', -w / 2, -h / 2, w / 2, h / 2);
    g.strokeStyle = INK; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.arc(-w / 2 + 44, -4, 15, 0, 6.283); g.stroke(); g.beginPath(); g.moveTo(-w / 2 + 54, 6); g.lineTo(-w / 2 + 66, 18); g.stroke();
    onprop(function () { tag(g, OURS.recreated, w / 2 - 136, h / 2 + 4, 1, .02, 240, INK, PAPER, 36); });
    var all = OURS.query, n = all.length, nr = NOREC;
    if (n > 0) { NOREC = n < all.length || nr; onprop(function () { txt(g, all.slice(0, n), -w / 2 + 84, 2, 54, INK, 'left', 900, DISP, w - 110, 1, 50, 'condensed'); }); NOREC = nr;
      if (n < all.length || Math.floor(t * 3) % 2) { font(g, 54, 900, DISP, 'condensed'); var cw = Math.min(g.measureText(all.slice(0, n)).width, w - 110); g.fillStyle = INK; g.fillRect(-w / 2 + 88 + cw, -26, 5, 54); } }
    EXITING = ex; g.restore();
  }
  /* the name card: Samsung's own name, from the setup screen's heading; A over the screen, B top-left */
  function nameCard(g, x, y, w, px, a, resolve, ul, sc) {
    if (a <= 0) return;
    var h = 30 + 2 * px * 1.1 + 64, ex = EXITING; if (a < 1) EXITING = true;
    g.save(); g.translate(x, y); g.scale(sc || 1, sc || 1); g.globalAlpha *= a; g.rotate(-.012);
    sheet(g, -w / 2, -h / 2, w / 2, h / 2, 9201, PAPER, 'name card');
    onprop(function () {
      var r = clamp(resolve, 0, 1);
      if (r < 1) { g.save(); g.globalAlpha *= 1 - r; scribble(g, -w / 2 + 30, -h / 2 + 18 + px * .55, w - 60, 9211, 10, '#5d564c'); scribble(g, -w / 2 + 30, -h / 2 + 18 + px * 1.65, w * .45, 9212, 10, '#5d564c'); g.restore(); }
      if (r > 0) { var nr = NOREC; if (r < 1) NOREC = true;
        txt(g, SRC.vis[0], -w / 2 + 26, -h / 2 + 18 + px * .55, px, INK, 'left', 900, DISP, w - 52, r, 40, 'condensed');
        txt(g, SRC.vis[1], -w / 2 + 26, -h / 2 + 18 + px * 1.65, px, INK, 'left', 900, DISP, w - 52, r, 40, 'condensed');
        NOREC = nr; }
      if (ul > 0) { font(g, px, 900, DISP, 'condensed'); var uw = g.measureText(SRC.vis[1]).width; g.strokeStyle = HOT2; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(-w / 2 + 26, -h / 2 + 18 + px * 2.17); g.lineTo(-w / 2 + 26 + uw * clamp(ul, 0, 1), -h / 2 + 20 + px * 2.17); g.stroke(); }
      chip(g, SRC.samsung, w / 2 - 110, h / 2 - 34, { px: 42, wt: 900, st: 'condensed', bg: INK, fg: CREAM, r: 10, shadow: false });
    });
    g.restore(); EXITING = ex;
  }
  function tvScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t, TS); return; }
    var zk = zIn(t), L = eio(seg(t, K.logs - .45, K.logs + .15)), E1 = S('inputs').t0 - S('inputs').tw;
    /* the screen: the show → the setup screen (slides up on "If") → the show again (slides down with the layout change) */
    var su = eio(seg(t, K.setup - .12, K.setup + .2)) * (1 - eio(seg(t, K.logs - .45, K.logs - .05)));
    var press = seg(t, K.yes - .05, K.yes + .25), q = seg(t, K.what - .2, K.what), qp = bump(t, K.QK - .02, .3);
    function scr(g2, x0, y0, w, h) {
      showScreen(g2, x0, y0, w, h, t);
      if (su > 0) { g2.save(); g2.translate(0, h * (1 - su)); setupScreen(g2, x0, y0, w, h, { agree: 1, press: press, q: q * (1 - seg(t, K.name + .05, K.name + .2)), qp: qp }); g2.restore(); }
    }
    var T = { x: lerp(TVA.x, TVB.x, L), y: lerp(TVA.y, TVB.y, L), s: lerp(TVA.s, TVB.s, L) }, S0 = slotPt(T);
    var rw = 300, rtop = S0.y;
    var bob = 3 * Math.sin(t * 1.3) * L;
    g.save(); camT(g, zk);
    quiet(function () { tv(g, T.x, T.y + bob, T.s, { screen: scr, name: 'tv', slotW: Math.min(rw / (2 * T.s) + 6, 250) }); receipt(g, S0.x, rtop + bob, rw, feedAB(t), RB, t, { rows: ROWS, name: 'receipt' }); }, L > 0 && L < 1 || t < 1);
    g.restore();
    /* RE-CREATED on the setup screen's bezel while it shows */
    /* frame 0's headline; it peels for the search bar */
    searchCard(g, 510, 494, t, 1.4, seg(t, K.name - .2, K.name - .02));
    /* MADE-UP beside frame 0's row while it is on screen */
    var mA = 1 - seg(t, 1.65, 1.8);
    if (mA > 0) { var ry = S0.y + feedAB(t) - R0.p - RH / 2; quiet(function () { onprop(function () { tag(g, OURS.madeup, 384, 1100, mA, -.02, 240, CREAM, 'rgba(16,22,28,.95)', 34); }); }, mA < 1); }
    scopeChip(g, 272, 1316, seg(t, .78, .86), lerp(1.25, 1, eout(seg(t, .78, .95))) * (1 + .03 * Math.sin(t * 1.7)), seg(t, K.logs - .5, K.logs - .3));
    /* SETUP DAY: a time card on the TV's top-left corner */
    var na = seg(tq(t), K.AG - .06, K.AG), nOut = seg(t, K.name - .2, K.name + .05);
    if (na > 0 && nOut < 1) quiet(function () { g.save(); peelT(g, 160, 640, eio(nOut)); g.translate(250, 630); var s2 = lerp(1.25, 1, eout(seg(t, K.AG - .06, K.AG + .1))); g.scale(s2, s2); note(g, [OURS.setupDay], 0, 0, 1, -.05, 290); g.restore(); }, na < 1 || nOut > 0);
    /* the magnifier: slides in on "agree", lands on the knock; climbs to the heading on "Samsung"; leaves with the layout */
    var mi = eout(seg(t, K.agree - .25, K.QK)), mu = eio(seg(t, K.name - .05, K.calls + .1)), mo = eio(seg(t, K.viewing + .1, K.viewing + .5));
    if (mi > 0 && mo < 1) quiet(function () { magnifier(g, lerp(1060, 420, mi) + lerp(0, 60, mu) - 700 * mo, lerp(1180, 820, mi) - 130 * mu - 500 * mo + 4 * Math.sin(t * 2.2), 92, -.1 + .1 * mu); }, true);
    /* the name: the heading lifts off the setup screen as a card (scribble → Samsung's words on "Viewing") */
    var ca = seg(t, K.name - .08, K.name + .06), res = seg(tq(t), K.viewing - .06, K.viewing), ul = eio(seg(t, K.services - .05, K.NM));
    if (ca > 0) quiet(function () {
      nameCard(g, lerp(510, 345, L), lerp(650, 560, L), lerp(660, 490, L), lerp(62, 48, L), ca, res, ul, lerp(1.15, 1, eout(seg(t, K.name - .08, K.name + .12))) * (1 + .05 * bump(t, K.NM - .02, .22)));
    }, ca < 1 || (L > 0 && L < 1));
    /* Samsung's words, left column (B) */
    var p2i = seg(t, K.log - .14, K.log - .02), p2o = seg(t, K.samsung2 - .2, K.samsung2 - .02);
    plate(g, 100, 690, 480, SRC.logs, 38, [SRC.sup], 9801, p2i, p2o);
    plate(g, 100, 690, 480, SRC.norec, 38, [SRC.sup], 9802, seg(t, K.samsung2 - .04, K.samsung2 + .08), 0);
    /* EXAMPLE: the rows are made up */
    var ea = seg(tq(t), K.LG - .06, K.LG);
    if (ea > 0) quiet(function () { g.save(); g.translate(342, 1120); var s3 = lerp(1.2, 1, eout(seg(t, K.LG - .06, K.LG + .1))); g.scale(s3, s3); onprop(function () { tag(g, OURS.example, 0, 0, 1, -.015, 470, CREAM, 'rgba(16,22,28,.95)', 38); }); g.restore();
      g.save(); g.strokeStyle = CREAM; g.lineWidth = 5; g.lineCap = 'round'; g.globalAlpha *= ea; var ax = 590 + 6 * Math.sin(t * 3); g.beginPath(); g.moveTo(ax - 20, 1120); g.lineTo(ax + 6, 1120); g.moveTo(ax - 8, 1106); g.lineTo(ax + 6, 1120); g.lineTo(ax - 8, 1134); g.stroke(); g.restore(); }, ea < 1);
    /* the remote lands on "watched"; the camcorder takes its place on "record"; the tape strikes it on the knock */
    var ri = eout(seg(t, K.watched - .3, K.watched + .05)), ro = eio(seg(t, K.doesnt - .2, K.record));
    if (ri > 0 && ro < 1) quiet(function () { remote(g, lerp(-260, 300, ri) - 560 * ro, 1300 + 4 * Math.sin(t * 1.9), -.18 + .1 * Math.sin(t * .7)); }, ri < 1 || ro > 0);
    var ci = eout(seg(t, K.doesnt - .1, K.record + .05)), cst = seg(t, K.record + .02, K.record + .22);
    if (ci > 0) quiet(function () { camcorder(g, lerp(-300, 330, ci), 1292 + 3 * Math.sin(t * 2.1) + 6 * bump(t, K.SC, .2), -.22, cst); }, ci < 1);
  }

  /* =====================================================================================================
     ACT C: THE INPUTS (roku → vizio). Mirrored: TV up-left, the receipt down the left; a cable box and a media player on
     HDMI cords under the right column; Roku's words; then the tail tears off into the ADVERTISERS envelope (Vizio).
     ===================================================================================================== */
  var TVC = { x: 330, y: 600, s: .55, slot: -127 };
  var CB = { x: 738, y: 760, w: 340, h: 100 }, MP = { x: 738, y: 884, w: 300, h: 74 }, ENV = { x: 700, y: 1010, w: 380, h: 230 };
  var TEAR = 1080;
  function inScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t, TT); return; }
    var E0 = S('inputs').t0, ex = EXITING; if (t < E0 + .05) EXITING = true;
    var bob = 3 * Math.sin(t * 1.3), S0 = slotPt(TVC), f = feedAB(t);
    /* the boxes slide in on "cable" and "too"; they leave on "Vizio" */
    var bi = eout(seg(t, K.covers - .3, K.covers + .05)), pi = eout(seg(t, K.cable - .3, K.cable + .05)), bo = eio(seg(t, K.licenses - .15, K.licenses + .2));
    var drop = bump(t, K.RK, .2);
    quiet(function () {
      tv(g, TVC.x, TVC.y + bob, TVC.s, { st: t, slot: TVC.slot, name: 'tv' });
      if (bi > 0 && bo < 1) {
        var bx = lerp(1200, CB.x, bi) + 600 * bo, px = lerp(1200, MP.x, pi) + 600 * bo;
        hdmi(g, bx - CB.w / 2 + 10, CB.y + 20, 520, 690 + bob, 70, t, seg(t, K.covers, K.covers + .3), 1);
        if (pi > 0) hdmi(g, px - MP.w / 2 + 10, MP.y + 10, 520, 712 + bob, 110, t + .4, seg(t, K.cable, K.cable + .3), 1);
        quiet(function () { devBox(g, bx, CB.y + bob, CB.w, CB.h, OURS.cable, 9301, true); }, bi < 1 || bo > 0);
        if (pi > 0) quiet(function () { devBox(g, px, MP.y - 4 * drop, MP.w, MP.h, OURS.player, 9302, seg(t, K.RK, K.RK + .05) > 0); }, pi < 1 || bo > 0);
      }
    }, t < E0 + .05);
    /* the receipt; on "licenses" its tail tears off and flies into the envelope */
    var tk = seg(t, K.licenses - .05, K.licenses + .05), fT = feedAB(K.licenses - .05);
    var fly = eio(seg(t, K.licenses + .05, K.adv - .05)), inEnv = seg(t, K.adv - .2, K.adv);
    if (tk <= 0) quiet(function () { receipt(g, S0.x, S0.y + bob, 300, f, RB, t, { rows: ROWS, name: 'receipt' }); }, t < E0 + .05);
    else {
      var newEnd = TEAR + (f - fT);
      receipt(g, S0.x, S0.y + bob, 300, f, RB, t, { rows: ROWS, y1: newEnd, edge: 77, name: 'receipt', noCurl: true });
      var envP = { x: ENV.x, y: ENV.y - 20 }, pcx = lerp(S0.x, envP.x, fly), pcy = lerp((TEAR + RB) / 2 + 8 * tk, envP.y + 60 * inEnv, fly) - 160 * Math.sin(Math.PI * fly), sc = lerp(1, .55, fly);
      var flapK = eio(seg(t, K.VZ - .1, K.VZ));
      quiet(function () {
        var drawPiece = function (g2) { g2.save(); g2.translate(pcx, pcy); g2.rotate(lerp(0, -1.3, fly) + .05 * tk); g2.scale(sc, sc); g2.translate(-S0.x, -(TEAR + RB) / 2); receipt(g2, S0.x, S0.y + bob, 300, fT, RB, t, { rows: ROWS, y0: TEAR + 6, noProp: true, noCurl: true }); g2.restore(); };
        var envA = eout(seg(t, K.licenses - .05, K.licenses + .25));
        if (envA > 0) { g.save(); g.translate(0, 300 * (1 - envA)); g.globalAlpha *= envA; envelope(g, ENV.x, ENV.y, ENV.w, ENV.h, flapK, inEnv > 0 ? drawPiece : null, function (g3) { onprop(function () { g3.fillStyle = 'rgba(0,0,0,.3)'; rr(g3, ENV.x - 166 + 5, ENV.y + ENV.h * .74 - 38 + 7, 332, 76, 10); g3.fill(); g3.fillStyle = INK; rr(g3, ENV.x - 166, ENV.y + ENV.h * .74 - 38, 332, 76, 10); g3.fill(); txt(g3, SRC.adv, ENV.x, ENV.y + ENV.h * .74, 54, CREAM, 'center', 900, DISP, ENV.w - 40, 1, 40, 'condensed'); }); }); g.restore(); }
        if (inEnv <= 0) drawPiece(g);
      }, true);
    }
    EXITING = ex;
    /* Roku: the name chip, then the guide's words */
    var ra = seg(tq(t), K.rokuW - .06, K.rokuW), rOut = seg(t, K.vizio - .1, K.vizio + .1);
    if (ra > 0 && rOut < 1) quiet(function () { chip2(g, ['SMART TV', 'EXPERIENCE'], 744, 546 + 3 * Math.sin(t * 2), { px: 50, w: 336, bg: CREAM, line: INK, sub: [SRC.rokuTV], a: ra * (1 - rOut), s: lerp(1.2, 1, eout(seg(t, K.rokuW - .06, K.rokuW + .12))), rot: .015 }); }, ra < 1 || rOut > 0);
    plate(g, 432, 1000, 490, SRC.roku, 44, [SRC.rokuCred], 9803, seg(t, K.rokuW - .14, K.rokuW - .02), seg(t, K.vizio - .1, K.vizio + .08));
    /* Vizio: its words on top, the fine print at the bottom */
    plate(g, 448, 468, 472, SRC.vizio, 46, [SRC.vizioCred], 9804, seg(t, K.vizioW - .08, K.vizioW + .04), 0);
  }

  /* =====================================================================================================
     ACT D: 2017 (ftc). A big TV playing the show (warmer, older picture); the receipt runs fast with nothing asked;
     FEB 2017 · FTC; DIDN'T ASK · FTC SAID inks on "didn't"; the push and the thump land in the pause.
     ===================================================================================================== */
  var TVD = { x: 510, y: 790, s: .95 };
  function ftcScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t, TC); return; }
    var E0 = S('y2017').t0, ex = EXITING; if (t < E0 + .05) EXITING = true;
    var push = (1 + .05 * eio(seg(t, K.y2017, K.FT))) * (1 + .08 * eio(seg(t, K.FT - .02, K.FT + .38))), PX = 510, PY = 1420;
    var S0 = slotPt(TVD), fD = 70 + 210 * Math.max(0, t - (E0 - .4)) + 330 * eio(seg(t, K.didnt - .05, K.didnt + .55));
    g.save(); g.translate(PX, PY); g.scale(push, push); g.translate(-PX, -PY);
    quiet(function () {
      tv(g, TVD.x, TVD.y, TVD.s, { body: '#2e2a2a', screen: function (g2, x0, y0, w, h) { showScreen(g2, x0, y0, w, h, t + 7, true); var u2 = eio(seg(t, K.y2017 - .12, K.y2017 + .2)); if (u2 > 0) { g2.save(); g2.translate(0, h * (1 - u2)); setupScreen(g2, x0, y0, w, h, { agree: 0 }); var vz2 = seg(t, K.vizio2 - .1, K.vizio2 + .1); g2.strokeStyle = vz2 > .5 ? HOT : '#8f877b'; g2.lineWidth = 5 + 4 * vz2; g2.setLineDash([14, 10]); g2.lineDashOffset = -40 * t; rr(g2, x0 + w - 250, y0 + h - 96, 210, 68, 34); g2.stroke(); g2.setLineDash([]); g2.restore(); } }, name: 'tv' });
      receipt(g, S0.x, S0.y, 250, fD, RB / push + PY * (1 - 1 / push), t, { name: 'receipt' });
    }, t < E0 + .05 || push > 1);
    /* the hero stamp: inked on "didn't", carrying its own scope (FTC SAID) */
    if (t >= K.FT - .08) quiet(function () {
      g.save(); g.translate(420, 780); var ss = 1 + .05 * bump(t, K.FT - .02, .2); g.scale(ss, ss);
      onprop(function () { stamp(g, OURS.stamp, 0, 0, t, K.FT - .08, 156, HOT, -.06, 1, PAPER); stamp(g, OURS.stamp2, 10, 228, t, K.FT - .08, 72, HOT, -.06, 1, PAPER); });
      g.restore();
    }, false);
    g.restore();
    EXITING = ex;
    /* the date card and the agency */
    var da = seg(tq(t), K.y2017 - .06, K.y2017), fa = seg(tq(t), K.ftcW - .06, K.ftcW);
    if (da > 0) quiet(function () { g.save(); var s2 = lerp(1.2, 1, eout(seg(t, K.y2017 - .06, K.y2017 + .1))); g.translate(250, 492); g.scale(s2, s2); note(g, [SRC.feb], 0, 0, 1, -.03, 300); g.restore(); }, da < 1);
    if (fa > 0) quiet(function () { chip(g, SRC.ftc, 470, 494, { px: 56, wt: 900, st: 'condensed', bg: CREAM, fg: INK, line: INK, lw: 4, r: 10, rot: .03, a: fa, s: lerp(1.25, 1, eout(seg(t, K.ftcW - .06, K.ftcW + .1))) }); }, fa < 1);
  }

  /* =====================================================================================================
     ACT E: SWITCH IT OFF (off → end). The TV with its receipt; the makers' own words on three cards; the scissors cut
     the receipt in the pause; then three re-created settings cards (the screenshot frame); then frame 0 again.
     ===================================================================================================== */
  var TVE = { x: 510, y: 735, s: .8, slot: 300 };
  function zOut(t) { return eio(seg(t, TEND - .55, TEND - .1)); }   /* lands 3 frames early: the last frames hold frame 0 exactly */
  var CARDS_Y = 462;
  function fixScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, Math.min(t, TEND - .1) - TEND + .1, TS); return; }
    var E0 = S('fix').t0, ex = EXITING; if (t < E0 + .05) EXITING = true;
    var up = eio(seg(t, K.lookW - .3, K.lookW + .2)), S0 = slotPt(TVE);
    var cutK = seg(t, K.OF - .05, K.OF), fall = seg(t, K.OF, K.OF + .7);
    var bob = 3 * Math.sin(t * 1.4);
    if (up < 1) quiet(function () {
      g.save(); g.translate(0, -1000 * up);
      tv(g, TVE.x, TVE.y + bob, TVE.s, { st: t, slot: TVE.slot, name: 'tv' });
      var fE = 520 + 30 * Math.max(0, t - E0);
      if (cutK < 1) receipt(g, S0.x, S0.y + bob, 170, fE, RB, t, { name: 'receipt' });
      else {
        receipt(g, S0.x, S0.y + bob, 170, 34, RB, t, { y1: S0.y + bob + 30, edge: 91, name: 'stub', noCurl: true });
        if (fall < 1) { g.save(); var dy = 1300 * fall * fall; g.translate(S0.x, S0.y + 300 + dy); g.rotate(.5 * fall); g.translate(-S0.x, -(S0.y + 300)); receipt(g, S0.x, S0.y + bob, 170, fE, RB, t, { y0: S0.y + bob + 34, noProp: true, noCurl: true }); g.restore(); }
      }
      /* the scissors: in on "switch", open at the slot, snip in the pause, then away */
      var si = eout(seg(t, K.switchW - .25, K.offW)), so = eio(seg(t, K.OF + .15, K.OF + .55));
      if (si > 0 && so < 1) quiet(function () { scissors(g, lerp(1250, S0.x + 50, si) + 500 * so, S0.y + bob + 40 - 200 * so, (1 - cutK) * .9 + .1 * (1 - si), .03); }, si < 1 || so > 0);
      g.restore();
    }, t < E0 + .05 || up > 0 || fall > 0);
    /* the makers' own words, on "three" (each card only its own maker) */
    var cA = [seg(t, K.three + .28, K.three + .36), seg(t, K.three + .36, K.three + .44), seg(t, K.three + .44, K.three + .52)], cO = seg(t, K.lookW + .05, K.lookW + .17);
    var OFF = [[SRC.samsung, SRC.offS], [SRC.rokuTV, SRC.offR], [SRC.vizioN, SRC.offV]];
    OFF.forEach(function (o, i) { offCard(g, 360, 1052 + i * 136 + 3 * Math.sin(t * 2 + i), 510, o[0], o[1], cA[i], lerp(1.15, 1, eout(clamp(cA[i] * 2, 0, 1))), cO); });
    EXITING = ex;
    /* the screenshot frame: three re-created settings cards, the names lit on "those names" */
    var y = CARDS_Y, outK = seg(t, K.does + .1, K.does + .3);
    SRC.cards.forEach(function (c, i) {
      var a = seg(t, K.lookW - .12 + i * .12, K.lookW + .1 + i * .12), lit = seg(tq(t), K.those - .06 + i * .12, K.those + .04 + i * .12);
      var h = setCard(g, c, 100, y + 2 * Math.sin(t * 1.6 + i), 820, lit, a, outK, 9400 + i * 7);
      y += cardH(c) + 10;
    });
    var ma = seg(tq(t), K.lookW + .3, K.lookW + .4), ra = seg(tq(t), K.LK - .06, K.LK);
    if (ma > 0 && outK < 1) quiet(function () { g.save(); g.globalAlpha *= ma * (1 - outK); txt(g, 'MENUS VARY BY', 110, 1268, 40, CREAM, 'left', 900, DISP, 380, 1, 36, 'condensed'); txt(g, 'MODEL AND YEAR', 110, 1314, 40, CREAM, 'left', 900, DISP, 380, 1, 36, 'condensed'); g.restore(); onprop(function () { tag(g, OURS.recreated, 220, 1372, ra * (1 - outK), .01, 300, CREAM, 'rgba(16,22,28,.95)', 36); }); }, ma < 1 || outK > 0);
    /* TONIGHT: a time card on the top card's corner */
    var na = 0;
    if (na > 0 && outK < 1) quiet(function () { g.save(); peelT(g, 700, 520, eio(outK)); var s2 = lerp(1.2, 1, eout(seg(t, K.tonight - .06, K.tonight + .1))); g.translate(800, 470); g.scale(s2, s2); note(g, [OURS.tonight], 0, 0, 1, .05, 250); g.restore(); }, na < 1 || outK > 0);
    /* DOES / YOURS?: the question, lower right; it lifts before the camera reaches frame 0 */
    var wa = seg(tq(t), K.end - .42, K.end - .34), wo = seg(t, TEND - .43, TEND - .31);
    if (wa > 0 && wo < 1) quiet(function () {
      g.save(); g.translate(740, 1349 + 3 * Math.sin(t * 2.4) - 40 * wo); var s2 = lerp(1.15, 1, eout(seg(t, K.end - .42, K.end - .22))) * (1 + .05 * bump(t, K.does - .02, .3)); g.scale(s2, s2); g.globalAlpha *= wa * (1 - wo);
      txt(g, OURS.does[0], 3, -50 + 5, 112, 'rgba(0,0,0,.4)', 'center', 900, DISP, 360, 1, 64, 'extra-condensed'); txt(g, OURS.does[1], 3, 50 + 5, 112, 'rgba(0,0,0,.4)', 'center', 900, DISP, 360, 1, 64, 'extra-condensed');
      txt(g, OURS.does[0], 0, -50, 112, CREAM, 'center', 900, DISP, 360, 1, 64, 'extra-condensed'); txt(g, OURS.does[1], 0, 50, 112, CREAM, 'center', 900, DISP, 360, 1, 64, 'extra-condensed');
      g.restore();
    }, wa < 1 || wo > 0);
    /* frame 0 again: the TV drops back in from the top with its stub; the headline returns; the camera pushes to frame 0 */
    var rise = 1200 * (1 - eout(seg(t, K.does + .15, TEND - .4))), zk = zOut(t);
    if (rise < 1200) {
      g.save(); camT(g, zk); g.translate(0, -rise);
      quiet(function () { tvSetA(g, t, F0 + 40 * (1 - eout(seg(t, K.does + .2, TEND - .3))), t - TEND); }, rise > 0);
      g.restore();
      var mE = seg(t, TEND - .5, TEND - .36);   /* MADE-UP returns with frame 0 */
      if (mE > 0) quiet(function () { onprop(function () { tag(g, OURS.madeup, 384, 1100, mE, -.02, 240, CREAM, 'rgba(16,22,28,.95)', 34); }); }, mE < 1);
    }
  }

  /* ---------- captions ---------- */
  var CAPGROUPS = { hook: [[3, 3]], setup: [[3, 3]], ask: [[3, 3]], name: [[3, 3]], logs: [[5]], logs2: [[5]], screen: [[3], [3, 3]], roku: [[3], [2, 4]], vizio: [[3], [3, 3]], ftc: [[3], [3, 3]], off: [[3], [3, 3]], look: [[2, 5]], end: [[3], [3]] };
  var CAPS = [];
  VO.lines.forEach(function (l) {
    var G = CAPGROUPS[l.id]; if (!G) return; var i = 0;
    G.forEach(function (card0) { var n = card0.reduce(function (a, b) { return a + b; }, 0), ws = l.words.slice(i, i + n); i += n; CAPS.push({ t0: ws[0].t0, t1: ws[ws.length - 1].t1, words: ws, split: card0 }); });
    if (i !== l.words.length) throw new Error('caption groups for ' + l.id + ' cover ' + i + ' of ' + l.words.length + ' words');
  });
  var STRESS = [['hook', 'knows'], ['setup', 'yes'], ['ask', 'agree'], ['name', 'Viewing'], ['logs2', 'long'], ['screen', 'record'], ['roku', 'cable'], ['vizio', 'advertisers.'], ['ftc', 'didn\'t'], ['off', 'off.'], ['look', 'names.'], ['end', 'know?']]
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
  var NOISE, SCENES = { tvScene: tvScene, inScene: inScene, ftcScene: ftcScene, fixScene: fixScene };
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
  /* the poster: the three makers' names (the screenshot frame), the hook above it */
  function posterTitle(g) {
    g.save(); g.textBaseline = 'alphabetic'; g.textAlign = 'center';
    function fit(str, px, wst, maxw) { font(g, px, 800, DISP, wst); while (g.measureText(str).width > maxw && px > 34) { px -= 1; font(g, px, 800, DISP, wst); } return px; }
    var a = 'Your TV knows what you watch.', ap = fit(a, 60, 'semi-expanded', 800);
    g.fillStyle = CREAM; g.fillText(a, CX, 352);
    var b = 'Each maker calls it something different.', bp = fit(b, 56, 'condensed', 800);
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
  var GAIN = { f0: 0.0139, sl: 0.0071, ag: 0.0087, qk: 0.0095, nm: 0.0081, lg: 0.0161, sc: 0.0070, rk: 0.0081, vz: 0.0062, ft: 0.0046, of: 0.0262, lk: 0.0087, en: 0.0118 };   /* relative only: render.mjs peak-normalizes the stem; voiceover.py sets the voice from duck.smr_db against the room bed. Level on the jury meter (r1/jmeter.py) */   /* relative only: render.mjs peak-normalizes the stem; voiceover.py sets the voice from duck.smr_db against the room bed. Levelled on the jury meter (r1/jmeter.py) */
  var TYPE = { f0: 'tick', sl: 'slap', ag: 'pop', qk: 'knock', nm: 'tick', lg: 'pop', sc: 'knock', rk: 'tick', vz: 'slap', ft: 'thump', of: 'click', lk: 'pop', en: 'tick' };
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
      if (e.id === 'fl') osc('triangle', 210, e.t, e.t + .06, 1, [[e.t, 0], [e.t + .003, .55 * e.g], [e.t + .055, 0]], .03);   /* a switch / shackle's low body, inside its 0.06 s */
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
  var HOLD = { t0: K.lookW + .3, t1: K.does - .12 };
  SC.forEach(function (s, i) { s.t1 = i + 1 < SC.length ? SC[i + 1].t0 : DUR; });
  SHOTS = SC.map(function (s) { return { id: s.id, name: s.name, t0: s.t0, t1: s.t1 }; });
  window.FILM = { POSTERPX: function () { return POSTERPX; }, bare: function () { ctx.setTransform(1, 0, 0, 1, 0, 0); stage(ctx); }, W: W, H: H, DUR: DUR, TEND: TEND, POSTER: Math.round((K.LK + .2) * 30) / 30 + 1 / 60, SLUG: 'smarttv', SHOTS: SHOTS, init: init, render: render, frame: frame, LIVE: LIVE, K: K, GT: GT, HOLD: HOLD, SC: SC, CAPMIN: function () { return CAPMIN; } };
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