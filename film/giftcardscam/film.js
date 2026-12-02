/* "The code is the money." — Factory #47 (giftcardscam) on Tech, explained, after ../photolocation/ (#46).
   A vertical explainer written in code, narrated first and cut to the voice: every visual beat is keyed to a word time
   from vo/vo.js (window.VO, written by tools/voiceover.py) with at(id, word). Pure function of t.
   Contract: window.FILM, DUR, render(t), READY, EV, TEXTS(t), SCORE(ctx).
   All cut paper, no people (no hands, no faces, no caller drawn): the back of a paper gift card with a silver scratch
   strip, a paper coin, a paper handset with a coiled cord and a caller-ID sticker, a pegboard rack labeled GIFT CARDS
   with blank cards, two plain-type maker cards (no logos), three paper bills, clippings of the two help pages.
   The native move: the silver scratch strip (scraped by the coin, its flakes pile on the floor, sealed again like tape
   at "never"); every scene change is a torn silver foil band sweeping one axis. Props stay whole inside x 92–928,
   y 302–1428. No phone screen, no text bubble, no link (deliverytext #45 had those). */
(function () {
  'use strict';
  var W = 1080, H = 1920, VO = window.VO, DUR = VO.dur, CX = 510;
  var BG = '#121821', CREAM = '#f4ede0', HOT = '#ff5b3d';
  var PAPER = '#f3ecdf', INK = '#211d26', SLATE = '#3a4452', SLATE2 = '#2e3744';
  var KRAFT = '#c9a46a', KRAFT2 = '#9c7a48', HL = '#f3d58c', GREY = '#8f877b';
  var LINK = '#6d747d', LINKP = '#dfe3e7', SCREEN = '#161b23';
  var SIL = '#c3c9cf', SIL2 = '#98a0a9', SIL3 = '#eef1f3', SIL4 = '#7d858e';   /* the scratch foil (the film's thread, never coral) */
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
  var BODY = { thump: .2, knock: .14, slap: .1, pop: .12, tick: .05, click: .06, scrape: .16 };
  var GT = {};
  /* for a hit that must land inside a short breath: only the heard voice (VAD) blocks, ±0.04 s */
  function placeV(name, type, want, lo, hi) {
    var body = BODY[type], best = null, V = VAD.map(function (v) { return [v.t0 - .15, v.t1 + .16]; }).sort(function (a, b) { return a[0] - b[0]; }), p0 = 0;
    V.concat([[DUR + 9, DUR + 9]]).forEach(function (b) { var a0 = Math.max(p0, lo), b0 = Math.min(b[0], hi) - body; if (b0 >= a0) { var c = clamp(want, a0, b0); if (best === null || Math.abs(c - want) < Math.abs(best - want)) best = c; } p0 = Math.max(p0, b[1]); });
    GT[name] = best;
  }
  function place(name, type, want, m, lo, hi) {
    var s = nearGap(want, type, m);
    GT[name] = (s === null || (lo != null && s < lo) || (hi != null && s + BODY[type] > hi)) ? null : s;
  }


  /* =====================================================================================================
     THE SOURCES' STRINGS (one block, so a correction is one edit). BRIEF.md §3a, read by curl 2026-12-02:
       A = Apple Support "About gift card scams" (120933, published June 24, 2026);
       B = Google Play Help 9057338 "What to do if you're a victim of a Google Play gift card scam".
     Every string the picture quotes is here, word for word (upper-cased for the paper type; line breaks only where the
     paper wraps). "…" marks each cut. The film's own labels are in OURS; the made-up example is in EX.
     ===================================================================================================== */
  var SRC = {
    a5: ['“ONCE THOSE NUMBERS ARE', 'OBTAINED BY SCAMMERS,', 'THE FUNDS ON THE CARD', 'MIGHT BE SPENT BEFORE', 'YOU’RE ABLE TO CONTACT', 'LAW ENFORCEMENT OR', 'APPLE SUPPORT.”'],   /* A5, the whole sentence */
    a5cred: ['APPLE SUPPORT · JUNE 2026'],
    panic: ['“CREATE A SENSE', 'OF PANIC AND', 'URGENCY”'],                 /* A6 item 2, whole */
    precise: ['“…PRECISE', 'INSTRUCTIONS”'],                                /* A6 item 4, cut: "Guide you through gift card purchase process using precise instructions" */
    demand: ['“DEMAND GIFT CARD', 'REDEMPTION CODE(S)”'],                   /* A6 item 5, whole */
    b14: ['“NEVER SHARE', 'THE CODE ON', 'THE BACK OF THE', 'GIFT CARD.”'],    /* B14, whole */
    a4: ['“DO NOT PROVIDE', 'THE NUMBERS ON', 'THE BACK OF A', 'GIFT CARD TO', 'SOMEONE YOU', 'DON’T KNOW', 'WELL OR HAVEN’T', 'MET.”'],   /* A4, whole */
    onlyA: 'ONLY FROM APPLE', onlyG: 'ONLY ON GOOGLE PLAY',                 /* A1 "…can be used only to purchase products and services from Apple"; B13 "…can only be used to make purchases on Google Play" */
    apple: 'APPLE', google: 'GOOGLE', gph: 'GOOGLE PLAY HELP', as: 'APPLE SUPPORT', both: 'APPLE + GOOGLE'
  };
  var EX = { caller: '+1 (202) 555-0163', callerTag: 'CALLER ID · EXAMPLE', t1: ['7:02 PM', 'EXAMPLE'], t2: ['7:31 PM', 'EXAMPLE'], t3: ['7:48 PM', 'EXAMPLE'] };   /* made up: the 555-0100…0199 fiction block, made-up times */
  var OURS = {
    head: ['THE CODE', '= MONEY'], back: 'THE NUMBERS ON THE BACK', query: ['WHY DO SCAMMERS ASK FOR GIFT CARDS?'], recreated: 'RE-CREATED',
    caller: 'THE CALLER', you: ['“YOU OWE', 'TAXES.”'], pay: ['“PAY TODAY OR', 'BE ARRESTED.”'], read: ['“READ ME', 'THE CODE.”'],
    might: 'MIGHT BE SPENT', before: [['BEFORE', 'YOU’RE', 'ABLE', 'TO', 'CONTACT'], ['LAW', 'ENFORCEMENT', 'OR', 'APPLE', 'SUPPORT']], rack: 'GIFT CARDS', drawn: 'DRAWN BY US', cardA: ['APPLE', 'GIFT CARD'], cardG: ['GOOGLE PLAY', 'GIFT CARD'],
    slips: ['TAXES', 'BILLS', 'BAIL'], slipCred: ['APPLE + GOOGLE', 'APPLE', 'GOOGLE'], stamp: 'DON\'T READ\nIT OUT\n~TO A CALLER', ask: ['ASKED', 'FOR A', 'CODE?']
  };

  var K = {
    hook: start('hook'), money: at('hook', 'money.'), hookEnd: lend('hook'),
    ask: start('ask'), why: at('ask', 'why'), scammers: at('ask', 'scammers'), gift: at('ask', 'gift'), askEnd: lend('ask'),
    call: start('call'), phone: at('call', 'phone'), rings: at('call', 'rings.'), owe: at('call', 'owe'), taxes: at('call', 'taxes,'), callEnd: lend('call'),
    panic: start('panic'), today: at('panic', 'today,'), arrested: at('panic', 'arrested.'), panicEnd: lend('panic'),
    store: start('store'), exactly: at('store', 'exactly'), which: at('store', 'which'), buy: at('store', 'buy.'), storeEnd: lend('store'),
    scratch: start('scratch'), scr: at('scratch', 'scratch'), strip: at('scratch', 'strip,'), says2: at('scratch', 'says.'), read: at('scratch', 'Read'), code: at('scratch', 'code.'), scratchEnd: lend('scratch'),
    gone: start('gone'), gApple: at('gone', 'Apple'), gMoney: at('gone', 'money'), might: at('gone', 'might'), spent: at('gone', 'spent'), call2: at('gone', 'call.'), goneEnd: lend('gone'),
    apple: start('apple'), aApple: at('apple', 'Apple'), aOnly: at('apple', 'only'), fromApple: at('apple', 'Apple.', 1), appleEnd: lend('apple'),
    google: start('google'), gPlay: at('google', 'Google'), gOnly: at('google', 'only'), gp2: at('google', 'Google', 1), googleEnd: lend('google'),
    not: start('not'), taxes2: at('not', 'taxes,'), bills: at('not', 'bills,'), bail: at('not', 'bail.'), notEnd: lend('not'),
    never: start('never'), nGoogle: at('never', 'Google'), nev: at('never', 'never'), share: at('never', 'share'), nCode: at('never', 'code'), back: at('never', 'back.'), neverEnd: lend('never'),
    end: start('end'), who: at('end', 'Has'), hear: at('end', 'asked'), first: at('end', 'code?'), endEnd: lend('end')
  };
  /* the hits: each one sits in a voice gap and lands on a visible beat */
  (function () {
    placeV('f0', 'tick', .02, 0, K.hook - .02);                                    /* frame 0: the coin taps the strip */
    placeV('hk', 'slap', K.hookEnd + .12, K.hookEnd, K.ask + .04);                 /* the headline settles at the top */
    placeV('ak', 'tick', K.askEnd + .14, K.askEnd, K.call + .04);                  /* the ? swings on the strip */
    placeV('cl', 'knock', K.callEnd + .08, K.callEnd, K.panic + .04);              /* the handset knocks down */
    placeV('pn', 'thump', K.panicEnd + .2, K.panicEnd, K.store - .1);           /* the handset slams: PAY TODAY */
    placeV('st', 'pop', K.storeEnd + .1, K.storeEnd, K.scratch + .04);             /* the third card tucks behind */
    placeV('sc', 'scrape', K.scratchEnd + .08, K.scratchEnd, K.gone + .04);        /* the coin flicks off the strip */
    place('gn', 'thump', K.goneEnd + .28, .2, K.goneEnd, K.apple - .3);            /* the handset drops */
    placeV('ap', 'tick', K.appleEnd + .1, K.appleEnd, K.google + .04);             /* Apple's fence latch */
    placeV('gg', 'tick', K.googleEnd + .1, K.googleEnd, K.not + .04);              /* Google's fence latch */
    /* the three bills' rattles: each in the first voice gap after its word (a tight .03 s clearance: they ride the line) */
    [['r1', 'taxes2'], ['r2', 'bills'], ['r3', 'bail']].forEach(function (p) { var w = K[p[1]], best = null; VAD.forEach(function (v, i) { var nx = VAD[i + 1], g0 = v.t1 + .03, g1 = (nx ? nx.t0 : DUR) - .03 - BODY.click; if (best === null && v.t1 >= w && g1 >= g0) best = g0; }); GT[p[0]] = best; });
    place('nv', 'thump', K.neverEnd + .3, .2, K.neverEnd, K.end - .2);             /* the stamp presses: the push */
    placeV('en', 'tick', K.endEnd + .1, K.endEnd, DUR - .06);                      /* the coin settles: frame 0 again */
  })();
  function gt(n, d) { return GT[n] != null ? GT[n] : d; }
  K.F0 = gt('f0', .02); K.HK = gt('hk', K.hookEnd + .12); K.AK = gt('ak', K.askEnd + .14); K.CL = gt('cl', K.callEnd + .08);
  K.PN = gt('pn', K.panicEnd + .2); K.ST = gt('st', K.storeEnd + .1); K.SCR = gt('sc', K.scratchEnd + .08); K.GN = gt('gn', K.goneEnd + .28);
  K.AP = gt('ap', K.appleEnd + .1); K.GG = gt('gg', K.googleEnd + .1); K.NV = gt('nv', K.neverEnd + .3); K.EN = gt('en', K.endEnd + .1); K.R1 = GT.r1; K.R2 = GT.r2; K.R3 = GT.r3;
  /* act C's end: the bills hold 1.5 s after the last one settles, merge, seal, stamp (2.12 s), the ASKED band (1.86 s), a 0.38 s tear-back */
  K.MG0 = K.R3 + .2 + 1.55; K.SP = K.MG0 + .34; K.SO = K.SP + 2.12; K.BI = K.SO - .1; K.PO = K.SO + .51; K.GL = K.PO + .06;
  K.WO = K.first + .26; K.TR = K.WO; K.HE = K.first + .32;
  var TEND = Math.round(DUR * 30) / 30;                      /* frame 0 of the next loop sits at TEND */
  var SC = [
    { id: 'call', fn: 'callScene', name: 'The call', t0: 0 },
    { id: 'rack', fn: 'rackScene', name: 'The rack', t0: K.store + .5, tw: .36 },
    { id: 'pair', fn: 'pairScene', name: 'Only theirs', t0: K.apple, tw: .36, dir: -1 }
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
    /* a line that starts with ~ is the stamp's scope line, printed at half size inside the same border */
    var TL = text.split('\n').map(function (s) { return s.replace(/^~/, ''); }), LP = text.split('\n').map(function (s) { return s[0] === '~' ? Math.round(px * .5) : px; });
    var lw = Math.max.apply(null, TL.map(function (s, i) { font(m, LP[i], 900, DISP, 'extra-condensed'); ls(m, 2); return m.measureText(s).width; })), pad = px * .3;
    var h = LP.reduce(function (a, p) { return a + p * 1.05; }, 0) + px * .2, w = lw + pad * 2, c = mk(Math.ceil(w + 16), Math.ceil(h + 16)), g = c.getContext('2d');
    g.translate(8, 8); g.strokeStyle = col; g.fillStyle = col;
    g.lineWidth = Math.max(4, px * .085); rr(g, 2, 2, w - 4, h - 4, px * .14); g.stroke();
    g.lineWidth = Math.max(2, px * .03); rr(g, px * .14, px * .14, w - px * .28, h - px * .28, px * .08); g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'middle'; var LY = [], yy = px * .1;
    TL.forEach(function (s, i) { var ly = yy + LP[i] * .525 + LP[i] * .03; LY.push(ly - h / 2); font(g, LP[i], 900, DISP, 'extra-condensed'); ls(g, 2); g.fillText(s, w / 2, ly); yy += LP[i] * 1.05; });
    var r = mulberry(strHash(key)), n = Math.floor(w * h / 140 * speck);
    g.globalCompositeOperation = 'destination-out';
    for (var i = 0; i < n; i++) { g.globalAlpha = .3 + r() * .6; g.beginPath(); g.arc(r() * w, r() * h, .6 + r() * 1.7, 0, 6.283); g.fill(); }
    if (fill) { g.globalAlpha = 1; g.globalCompositeOperation = 'destination-over'; g.fillStyle = fill; rr(g, 2, 2, w - 4, h - 4, px * .14); g.fill(); }   /* opaque paper under the worn ink: a screenshot keeps it legible */
    c.w = w + 16; c.h = h + 16; c.lines = TL; c.px = px; c.lp = LP; c.ly = LY; STEX[key] = c; return c;
  }
  function stamp(g, text, x, y, t, t0, px, col, rot, speck, fill) {
    if (t < t0) return;
    var c = stampTex(text, col, px, speck, fill);
    var k = eout(seg(t, t0, t0 + .1)), s = lerp(1.3, 1, k);
    g.save(); g.translate(x, y); g.rotate(rot == null ? -.05 : rot); g.scale(s, s);
    var oldP = ONPROP; ONPROP = true;
    if (k >= 1) recBox(g, -c.w / 2, -c.h / 2, c.w / 2, c.h / 2, text.replace(/\n~?/g, ' '));
    c.lines.forEach(function (s2, i) { var ly = c.ly[i], p = c.lp[i]; seen(g, s2, xbox(g, -c.w / 2, ly - p * .55, c.w / 2, ly + p * .55)); });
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

  /* cut paper (jury r1: "reads as stock vector"): every piece is a scissor-cut outline (seeded wobble, no perfect
     curves), lifted off the one below by a small hard offset shadow, with the paper's grain on top */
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
    o = o || {}; var px = o.px || 46, w = o.w || 250, SB = o.sub ? [].concat(o.sub) : [], h = 22 + L.length * px * 1.08 + (SB.length ? 14 + 50 * SB.length : 0), a = o.a == null ? 1 : o.a; if (a <= 0) return;
    g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); if (o.s) g.scale(o.s, o.s); g.globalAlpha *= a;
    recBox(g, -w / 2, -h / 2, w / 2, h / 2, '[chip2] ' + L.join(' '));
    g.fillStyle = 'rgba(0,0,0,.35)'; rr(g, -w / 2 + 6, -h / 2 + 9, w, h, 14); g.fill();
    g.fillStyle = o.bg || CREAM; rr(g, -w / 2, -h / 2, w, h, 14); g.fill();
    if (o.line) { g.strokeStyle = o.line; g.lineWidth = 4; rr(g, -w / 2, -h / 2, w, h, 14); g.stroke(); }
    var cb = LBL ? xbox(g, -w / 2, -h / 2, w / 2, h / 2) : null;
    L.forEach(function (s, i) { CHIPBOX = cb; txt(g, s, 0, -h / 2 + 11 + px * 1.08 * (i + .5), px, o.fg || INK, 'center', 900, DISP, w - 24, 1, 36, o.st || 'condensed'); CHIPBOX = null; });
    if (SB.length) { var sy = h / 2 - 8 - 50 * SB.length; g.fillStyle = INK; rr(g, -w / 2 + 10, sy, w - 20, 50 * SB.length - 2, 9); g.fill(); SB.forEach(function (s2, j) { CHIPBOX = cb; txt(g, s2, 0, sy + 25 + 50 * j, 40, CREAM, 'center', 900, DISP, w - 36, 1, 36, 'condensed'); CHIPBOX = null; }); }   /* the credit: cream on an ink tab, ≥ 36 px (LESSONS) */
    g.restore();
  }

  /* =====================================================================================================
     PROPS (all cut paper, no people, no hands, no logos)
     ===================================================================================================== */
  /* ---------- the hero: the back of a paper gift card, local space about its centre, 760 × 480 at s 1 ---------- */
  var CW = 760, CH = 480, CRAD = 34;
  var STR = { x0: -262, x1: 338, y0: -34, y1: 86 }, SW = 600, SY = 26;     /* the silver strip; SY is its centre line */
  var GX = [22, 172, 322, 472], GW = 120, CPX = 50;                          /* the code: four groups of four X, 50 px mono */
  var R0 = 307 / 600;                                                        /* frame 0: two groups showing (XXXX XXXX) */
  var JAG = (function () { var r = mulberry(7203), a = []; for (var i = 0; i <= 24; i++) a.push((r() - .5) * 16 + 6 * Math.sin(i * 1.7)); return a; })();
  function jagAt(i) { return JAG[Math.max(0, Math.min(JAG.length - 1, i))]; }
  /* C = { x, y, s, rot }: local → world */
  function cw(C, lx, ly) { var c = Math.cos(C.rot || 0), sn = Math.sin(C.rot || 0); return { x: C.x + C.s * (lx * c - ly * sn), y: C.y + C.s * (lx * sn + ly * c) }; }
  /* the scratch foil over the strip from `a` (its scratched, jagged left edge) to `b` (a tape roll there while b < 1) */
  function foil(g, a, b, t, grey, curl) {
    a = clamp(a, 0, 1); b = clamp(b, 0, 1); if (b - a < .002) return;
    var xa = STR.x0 + a * SW, xb = STR.x0 + b * SW, n = 20, h = STR.y1 - STR.y0;
    var col = grey > 0 ? mixc(hex(SIL), hex('#a6a6a6'), grey) : SIL;
    g.save();
    g.beginPath();
    for (var i = 0; i <= n; i++) { var y = STR.y0 + h * i / n, x = a <= .001 ? STR.x0 : Math.max(STR.x0, xa + jagAt(i)); if (i) g.lineTo(x, y); else g.moveTo(x, y); }
    g.lineTo(xb, STR.y1); g.lineTo(xb, STR.y0); g.closePath();
    g.fillStyle = 'rgba(0,0,0,.18)'; g.save(); g.translate(2, 4); g.fill(); g.restore();
    g.fillStyle = col; g.fill();
    g.clip();
    /* brushed foil: fine diagonal hatch, seeded speckle, a soft sheen band that drifts */
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2;
    for (var k = -20; k < 50; k++) { var x0 = STR.x0 + k * 16; g.beginPath(); g.moveTo(x0, STR.y1); g.lineTo(x0 + 70, STR.y0); g.stroke(); }
    var r = mulberry(7210); g.fillStyle = SIL4;
    for (var j = 0; j < 160; j++) { var px = STR.x0 + r() * SW, py = STR.y0 + r() * h; g.globalAlpha = .25 + r() * .35; g.fillRect(px, py, 2 + r() * 2, 2 + r() * 2); }
    g.globalAlpha = 1;
    var sx = STR.x0 + ((t * 60) % (SW + 300)) - 150, sg = g.createLinearGradient(sx - 90, 0, sx + 90, 0);
    sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(.5, 'rgba(255,255,255,.28)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = sg; g.fillRect(STR.x0, STR.y0, SW, h);
    g.restore();
    /* the scratched edge: a lighter rim of torn foil */
    if (a > .001) { g.strokeStyle = SIL3; g.lineWidth = 3; g.beginPath(); for (var q = 0; q <= n; q++) { var yy = STR.y0 + h * q / n, xx = Math.max(STR.x0, xa + jagAt(q)); if (q) g.lineTo(xx, yy); else g.moveTo(xx, yy); } g.stroke(); }
    /* the roll of fresh foil at the right end while it is being laid (tape) */
    if (b < .999) {
      var rg = g.createLinearGradient(xb - 18, 0, xb + 18, 0); rg.addColorStop(0, SIL2); rg.addColorStop(.45, SIL3); rg.addColorStop(1, SIL4);
      g.fillStyle = 'rgba(0,0,0,.3)'; rr(g, xb - 12, STR.y0 - 10, 36, h + 26, 16); g.fill();
      g.fillStyle = rg; rr(g, xb - 18, STR.y0 - 14, 36, h + 28, 16); g.fill();
    }
    /* a curl where tape is being torn back (end) */
    if (curl > 0 && a > .001) {
      var cxl = xa + 6, cr = 10 + 26 * curl;
      g.fillStyle = 'rgba(0,0,0,.25)'; rr(g, cxl - cr + 6, STR.y0 - 6, cr * 2, h + 16, cr); g.fill();
      var cg = g.createLinearGradient(cxl - cr, 0, cxl + cr, 0); cg.addColorStop(0, SIL3); cg.addColorStop(1, SIL2);
      g.fillStyle = cg; rr(g, cxl - cr, STR.y0 - 10, cr * 2, h + 20, cr); g.fill();
    }
  }
  /* the card back. o: { r (scratched up to), b (foil to, default 1), grey 0..1, tiles [4] (1 = gone), might 0..1,
     q 0..1 (the big ?), qsw (its swing), who 0..1, whoOut 0..1, curl, name } */
  /* a line of words drawn one string per word (each word is read-checked on its own), centred, shrunk together to fit */
  function wordLine(g, W, x, y, px, maxw) {
    var p = px, ws, sp, tot; for (var gi = 0; gi < 30; gi++) { ws = W.map(function (w) { return tw(g, w, p, 900, 'extra-condensed'); }); sp = p * .26; tot = ws.reduce(function (a, b) { return a + b; }, 0) + sp * (W.length - 1); if (tot <= maxw || p <= 40) break; p -= 1; }
    var xx = x - tot / 2; W.forEach(function (w, i) { txt(g, w, xx + ws[i] / 2, y, p, INK, 'center', 900, DISP, ws[i] + 6, 1, 40, 'extra-condensed'); xx += ws[i] + sp; });
  }
  function cardBack(g, C, t, o) {
    o = o || {};
    var grey = clamp(o.grey || 0, 0, 1), body = mixc(hex('#f2e8d4'), hex('#a3a19c'), grey);
    g.save(); g.translate(C.x, C.y); if (C.rot) g.rotate(C.rot); g.scale(C.s, C.s);
    g.fillStyle = 'rgba(0,0,0,.42)'; rr(g, -CW / 2 + 12, -CH / 2 + 18, CW, CH, CRAD); g.fill();
    g.fillStyle = body; jpath(g, ptsRR(-CW / 2, -CH / 2, CW, CH, CRAD), 7101, 2.4); g.fill();
    rr(g, -CW / 2, -CH / 2, CW, CH, CRAD); grainIn(g, -CW / 2, -CH / 2, CW, CH, 7102, .8);
    prop(g, o.name || 'card', -CW / 2, -CH / 2, CW / 2, CH / 2);
    g.save(); rr(g, -CW / 2, -CH / 2, CW, CH, CRAD); g.clip();
    /* the magnetic stripe */
    g.fillStyle = mixc(hex('#2a2730'), hex('#5a5a5e'), grey); g.fillRect(-CW / 2, -CH / 2 + 42, CW, 76);
    /* the gift ribbon, a paper band down the left with a bow on the stripe (the only thing that says "gift": no words on frame 0) */
    var rib = mixc(hex('#d39a35'), hex('#8c8a85'), grey), rib2 = mixc(hex('#a8741d'), hex('#6f6d69'), grey);
    piece(g, [[-322, -CH / 2 - 4], [-280, -CH / 2 - 4], [-282, CH / 2 + 4], [-320, CH / 2 + 4]], rib, 7110, 1.6, 0);
    g.restore();
    piece(g, [[-306, -150], [-352, -96], [-334, -88], [-300, -132]], rib2, 7114, 2, 2); piece(g, [[-294, -150], [-262, -92], [-282, -86], [-302, -132]], rib2, 7115, 2, 2);
    piece(g, ptsEl(-342, -166, 46, 26, -.42), rib, 7111, 3, 3); piece(g, ptsEl(-258, -166, 46, 26, .42), rib, 7112, 3, 3);
    piece(g, ptsEl(-300, -160, 18, 18), rib2, 7113, 2, 2);
    /* a printed barcode (bars only) */
    var br = mulberry(7120), bx = -240; g.fillStyle = mixc(hex('#2a2730'), hex('#55555a'), grey);
    while (bx < -20) { var bw = 2 + Math.floor(br() * 3) * 2; g.fillRect(bx, 128, bw, 72); bx += bw + 3 + Math.floor(br() * 3) * 2; }
    /* the code field under the strip */
    g.fillStyle = mixc(hex('#fbf7ee'), hex('#b8b7b3'), grey); rr(g, STR.x0, STR.y0, SW, STR.y1 - STR.y0, 10); g.fill();
    var T = o.tiles || [0, 0, 0, 0];
    for (var i = 0; i < 4; i++) if (T[i] <= 0) codeTile(g, STR.x0 + GX[i] + GW / 2, SY, 1, 0, grey);
    /* faint scratch marks where the coin has been */
    var ra = o.r == null ? R0 : o.r;
    if (ra > .02) { g.save(); g.beginPath(); g.rect(STR.x0, STR.y0, SW * ra, STR.y1 - STR.y0); g.clip(); var mr = mulberry(7130); g.strokeStyle = 'rgba(140,146,154,.35)'; g.lineWidth = 2; for (var m = 0; m < 14; m++) { var mx = STR.x0 + mr() * SW; g.beginPath(); g.moveTo(mx, STR.y0 + 4); g.quadraticCurveTo(mx + 14, SY, mx - 6, STR.y1 - 4); g.stroke(); } g.restore(); }
    foil(g, ra, o.b == null ? 1 : o.b, t, grey, o.curl || 0);
    /* MIGHT BE SPENT: a pasted paper band across the empty field (rule 5: MIGHT the same size as the rest) */
    if (o.might > 0) {
      var mk2 = eout(clamp(o.might, 0, 1));
      g.save(); g.translate(-30, 192); g.rotate(-.025); g.scale(lerp(1.18, 1, mk2), lerp(1.18, 1, mk2));   /* full opacity from its first frame: the barcode never shows through */
      g.fillStyle = 'rgba(0,0,0,.3)'; rr(g, -310 + 6, -90 + 8, 620, 180, 8); g.fill();
      g.fillStyle = CREAM; rr(g, -310, -90, 620, 180, 8); g.fill(); g.strokeStyle = INK; g.lineWidth = 4; rr(g, -310, -90, 620, 180, 8); g.stroke();
      onprop(function () { txt(g, OURS.might, 0, -44, 70, INK, 'center', 900, DISP, 580, 1, 60, 'extra-condensed'); wordLine(g, OURS.before[0], 0, 18, 42, 580); wordLine(g, OURS.before[1], 0, 62, 42, 580); });
      g.restore();
    }
    /* the big ? that hooks onto the foil (ask) */
    if (o.q > 0) {
      g.save(); g.translate(250, STR.y0 + 6); g.rotate((o.qsw || 0) * .22); g.globalAlpha *= clamp(o.q, 0, 1);
      onprop(function () { txt(g, '?', 6, -78 + 8, 300, 'rgba(0,0,0,.35)', 'center', 900, DISP, 0, 1, 0, 'condensed'); txt(g, '?', 0, -78, 300, CREAM, 'center', 900, DISP, 0, 1, 0, 'condensed'); });
      g.strokeStyle = INK; g.lineWidth = 5; g.globalAlpha *= .6; g.beginPath(); g.moveTo(0, 30); g.lineTo(0, 64); g.stroke();
      g.restore();
    }
    /* ASKED FOR A CODE? on the sealed strip (end): our question, printed on a cream band (three strings for the read check) */
    if (o.who > 0 && (o.whoOut || 0) < 1) {
      var wk = eout(clamp(o.who, 0, 1)), wo = eio(clamp(o.whoOut || 0, 0, 1));
      g.save(); g.translate(0, SY - 120 * wo); g.rotate(-.02 - .08 * wo); g.scale(lerp(1.2, 1, wk), lerp(1.2, 1, wk)); g.globalAlpha *= seg(o.who, 0, .25) * (1 - wo);
      g.fillStyle = 'rgba(0,0,0,.35)'; rr(g, -350 + 8, -78 + 10, 700, 156, 12); g.fill();
      g.fillStyle = CREAM; rr(g, -350, -78, 700, 156, 12); g.fill(); g.strokeStyle = INK; g.lineWidth = 5; rr(g, -350, -78, 700, 156, 12); g.stroke();
      onprop(function () { var ap = 108, W3, sp, tot; for (var gi = 0; gi < 30; gi++) { W3 = OURS.ask.map(function (w) { return tw(g, w, ap, 900, 'extra-condensed'); }); sp = ap * .28; tot = W3[0] + W3[1] + W3[2] + 2 * sp; if (tot <= 620) break; ap -= 2; } var xx = -tot / 2;
        OURS.ask.forEach(function (w, i) { txt(g, w, xx + W3[i] / 2, 6, ap, INK, 'center', 900, DISP, W3[i] + 4, 1, 60, 'extra-condensed'); xx += W3[i] + sp; }); });
      g.restore();
    }
    g.restore();
  }
  /* one code tile: a white paper tile with XXXX (never real-looking digits, rule 2); local to the card */
  function codeTile(g, x, y, s, rot, grey) {
    g.save(); g.translate(x, y); g.rotate(rot || 0); g.scale(s, s);
    g.fillStyle = 'rgba(0,0,0,.12)'; rr(g, -GW / 2 - 8 + 2, -32 + 3, GW + 16, 64, 6); g.fill();
    g.fillStyle = mixc(hex('#fffdf8'), hex('#c4c3bf'), grey || 0); rr(g, -GW / 2 - 8, -32, GW + 16, 64, 6); g.fill();
    onprop(function () { txt(g, 'XXXX', 0, 3, CPX, INK, 'center', 700, MONO, GW + 14, 1, 40); });
    g.restore();
  }

  /* ---------- the paper coin (gold paper, ridged rim, a pressed star) ---------- */
  function coin(g, x, y, R, rot, tilt, name) {
    g.save(); g.translate(x, y); g.rotate(rot || 0); g.scale(1, tilt == null ? 1 : tilt);
    g.fillStyle = 'rgba(0,0,0,.35)'; el(g, 9, 14, R, R);
    g.fillStyle = '#9a7a33'; el(g, 0, 7, R, R);
    g.fillStyle = '#d8b45a'; jpath(g, ptsEl(0, 0, R, R), 7301, 2); g.fill();
    g.strokeStyle = '#b08b3a'; g.lineWidth = 3;
    for (var i = 0; i < 40; i++) { var a = i / 40 * 6.283; g.beginPath(); g.moveTo(Math.cos(a) * (R - 9), Math.sin(a) * (R - 9)); g.lineTo(Math.cos(a) * (R - 2), Math.sin(a) * (R - 2)); g.stroke(); }
    g.fillStyle = '#e8cb7e'; el(g, 0, 0, R * .74, R * .74);
    g.strokeStyle = '#b08b3a'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, R * .74, 0, 6.283); g.stroke();
    var P = []; for (var k = 0; k < 10; k++) { var rr2 = k % 2 ? R * .18 : R * .42, aa = -1.5708 + k * .6283; P.push([Math.cos(aa) * rr2, Math.sin(aa) * rr2]); }
    g.fillStyle = '#c9a148'; poly(g, P); g.fill();
    g.fillStyle = 'rgba(255,255,255,.35)'; el(g, -R * .36, -R * .42, R * .2, R * .12);
    if (name !== false) prop(g, name || 'coin', -R, -R, R, R);
    g.restore();
  }

  /* ---------- the floor of silver flakes (a seeded pile; flakes from each stroke fall onto it) ---------- */
  var FLOOR = 1410;
  var PILE = (function () {
    var r = mulberry(7401), a = [];
    for (var i = 0; i < 150; i++) {
      var m = r() < .62 ? 690 : 300, sp = m > 500 ? 190 : 130, dx = (r() + r() + r() - 1.5) / 1.5 * sp, hgt = 26 * Math.max(0, 1 - Math.abs(dx) / sp);
      a.push({ x: m + dx, y: FLOOR + 14 - r() * hgt, w: 5 + r() * 9, h: 4 + r() * 6, rot: r() * 3.14, c: r() });
    }
    return a;
  })();
  function flake(g, x, y, w, h, rot, c) {
    g.save(); g.translate(x, y); g.rotate(rot);
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-w / 2 + 1.5, -h / 2 + 2, w, h);
    g.fillStyle = c < .35 ? SIL3 : c < .75 ? SIL : SIL2; g.beginPath(); g.moveTo(-w / 2, -h / 2); g.lineTo(w / 2, -h / 2 + h * .3); g.lineTo(w / 2 - 1, h / 2); g.lineTo(-w / 2 + 2, h / 2 - h * .2); g.closePath(); g.fill();
    g.restore();
  }
  function pile(g) { PILE.forEach(function (p) { flake(g, p.x, p.y, p.w, p.h, p.rot, p.c); }); }
  /* flakes shed by a stroke: emitted at the foil edge (in world space at the emit time, from `poseAt`), falling to the floor */
  function strokeFlakes(g, t, st, poseAt, seed, n) {
    var r = mulberry(seed);
    for (var i = 0; i < n; i++) {
      var te = lerp(st.t0, st.t1, r()), ly = STR.y0 + r() * (STR.y1 - STR.y0), vx = (r() - .3) * 160, vy = -60 - r() * 140, w = 5 + r() * 9, h = 4 + r() * 6, c = r(), w0 = (r() - .5) * 16, lx = (r() - .5) * 24;
      if (t < te) continue;
      var u = (te - st.t0) / (st.t1 - st.t0), C = poseAt(te), re = lerp(st.r0, st.r1, sio(u)), p0 = cw(C, STR.x0 + re * SW + lx, ly);
      var dt = t - te, fy = FLOOR + 4 + r() * 18, y = p0.y + vy * dt + 1300 * dt * dt, x = p0.x + vx * dt;
      var land = y >= fy; if (land) { var tl = (-vy + Math.sqrt(vy * vy + 4 * 1300 * (fy - p0.y))) / 2600; x = p0.x + vx * tl; y = fy; }
      flake(g, x, y, w * C.s, h * C.s, land ? w0 * .3 : w0 * dt, c);
    }
  }

  /* ---------- the paper receiver: a long curved grip, a round earpiece (left) and mouthpiece (right) facing down,
     cream paper with ink edges so it reads as a phone on any ground; the caller-ID tag is its own paper tag (callerTag) ---------- */
  var GRIP = [[-200, -18], [-150, -50], [-60, -62], [60, -62], [150, -50], [200, -18], [176, 10], [120, -10], [0, -16], [-120, -10], [-176, 10]];
  var HCOL = '#ecdcbc', HCOL2 = '#d2bc90', HINK = '#2a2530';
  function handset(g, x, y, s, rot, o) {
    o = o || {};
    g.save(); g.translate(x, y); g.rotate(rot || 0); g.scale(s, s);
    g.save(); g.translate(10, 16); g.fillStyle = 'rgba(0,0,0,.4)'; poly(g, GRIP); g.fill(); el(g, -168, 24, 70, 56); el(g, 168, 24, 70, 56); g.restore();
    piece(g, GRIP, HCOL, 7501, 2.5, 0);
    g.strokeStyle = HINK; g.lineWidth = 5; g.lineJoin = 'round'; poly(g, GRIP); g.stroke();
    [[-168, -1, 7502], [168, 1, 7503]].forEach(function (c) {
      piece(g, ptsEl(c[0], 24, 70, 56, .16 * c[1]), HCOL2, c[2], 3, 0);
      g.strokeStyle = HINK; g.lineWidth = 5; el(g, c[0], 24, 70, 56, .16 * c[1]); g.stroke();
      g.fillStyle = HCOL; el(g, c[0], 30, 48, 36, .16 * c[1]); g.fill(); g.lineWidth = 3; g.stroke();
    });
    /* earpiece: a ring of holes; mouthpiece: a grid of holes */
    g.fillStyle = HINK;
    for (var i = 0; i < 8; i++) { var an = i / 8 * 6.283; el(g, -168 + 26 * Math.cos(an), 30 + 18 * Math.sin(an), 4.5, 4.5); } el(g, -168, 30, 5, 5);
    for (var r = -1; r <= 1; r++) for (var c2 = -1; c2 <= 1; c2++) el(g, 168 + c2 * 15, 30 + r * 12, 4, 4);
    g.fillStyle = 'rgba(255,255,255,.35)'; poly(g, [[-140, -46], [-60, -56], [60, -56], [140, -46], [130, -40], [0, -48], [-130, -40]]); g.fill();
    g.beginPath(); g.rect(-210, -64, 420, 150); grainIn(g, -210, -64, 420, 150, 7504, .5);
    if (!o.noProp) prop(g, 'handset', -240, -64, 240, 82);
    g.restore();
  }
  /* the caller-ID tag: the made-up number in the 555-0100…0199 fiction block, EXAMPLE (its own paper, never under the receiver) */
  function callerTag(g, x, y, a, rot, sc) {
    if (a <= 0) return;
    g.save(); g.translate(x, y - 10 * (1 - a)); g.rotate(rot || -.02); g.scale(sc || .9, sc || .9); g.globalAlpha *= clamp(a, 0, 1);
    g.fillStyle = 'rgba(0,0,0,.35)'; rr(g, -200 + 7, -58 + 9, 400, 116, 8); g.fill();
    piece(g, ptsRR(-200, -58, 400, 116, 8), PAPER, 7510, 2, 0);
    g.beginPath(); g.rect(-200, -58, 400, 116); grainIn(g, -200, -58, 400, 116, 7511, .7);
    g.fillStyle = INK; rr(g, -192, 4, 384, 48, 8); g.fill();
    onprop(function () { txt(g, EX.caller, 0, -24, 48, INK, 'center', 900, DISP, 350, 1, 44, 'condensed'); txt(g, EX.callerTag, 0, 28, 40, CREAM, 'center', 900, DISP, 374, 1, 40, 'condensed'); });
    g.restore();
  }
  function handsetEnd(x, y, s, rot) { var c = Math.cos(rot), sn = Math.sin(rot), lx = 214, ly = -8; return { x: x + s * (lx * c - ly * sn), y: y + s * (lx * sn + ly * c) }; }
  /* the coiled cord from a to b (a sag), drawn to fraction k; cordPt gives a point at f along it */
  function cordPt(a, b, sag, f) { var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 + sag, u = 1 - f; return { x: u * u * a.x + 2 * u * f * mx + f * f * b.x, y: u * u * a.y + 2 * u * f * my + f * f * b.y }; }
  function cord(g, a, b, sag, t, k) {
    if (k <= 0) return;
    var n = Math.max(24, Math.round(Math.hypot(b.x - a.x, b.y - a.y) / 6)), m = Math.round(n * clamp(k, 0, 1)), P = [];
    for (var i = 0; i <= m; i++) {
      var f = i / n, p = cordPt(a, b, sag, f), q = cordPt(a, b, sag, Math.min(1, f + .01)), dx = q.x - p.x, dy = q.y - p.y, L = Math.hypot(dx, dy) || 1;
      var off = 9 * Math.sin(i * 1.25 + t * 2), amp = Math.min(1, f * 8, (1 - f) * 8);
      P.push([p.x - dy / L * off * amp, p.y + dx / L * off * amp]);
    }
    [['rgba(0,0,0,.3)', 9, 4], ['#1c2129', 7, 0], ['#56606e', 2.5, -2]].forEach(function (L2) {
      g.save(); g.strokeStyle = L2[0]; g.lineWidth = L2[1]; g.lineCap = 'round'; g.lineJoin = 'round'; g.translate(0, L2[2]); g.beginPath();
      P.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.stroke(); g.restore();
    });
  }
  /* the caller's words: a paper plate with a torn sound tail toward the handset; our example, not a source */
  function speech(g, x, y, w, L, a, tip, sc, flip) {
    if (a <= 0) return;
    var px = 54, h = 66 + L.length * px * 1.08 + 16;
    g.save(); g.translate(x, y); g.scale(sc || 1, (sc || 1) * (flip == null ? 1 : Math.max(.02, Math.abs(flip)))); g.rotate(.012); g.globalAlpha *= clamp(a, 0, 1);
    var tx = (tip.x - x) / (sc || 1), ty = (tip.y - y) / (sc || 1), bx = -w / 2 + 70;
    piece(g, [[bx - 34, h / 2 - 8], [bx + 34, h / 2 - 8], [tx, ty]], PAPER, 7520, 2, 5);
    piece(g, ptsRR(-w / 2, -h / 2, w, h, 14), PAPER, 7521, 2.4, 6);
    g.beginPath(); g.rect(-w / 2, -h / 2, w, h); grainIn(g, -w / 2, -h / 2, w, h, 7522, .7);
    prop(g, 'speech', -w / 2, -h / 2, w / 2, h / 2);
    onprop(function () {
      txt(g, OURS.caller, -w / 2 + 22, -h / 2 + 30, 36, '#7a7266', 'left', 900, DISP, w - 44, 1, 36, 'condensed');
      L.forEach(function (s, i) { txt(g, s, 0, -h / 2 + 66 + px * 1.08 * (i + .5), px, INK, 'center', 900, DISP, w - 40, 1, 44, 'condensed'); });
    });
    g.restore();
  }

  /* ---------- the store rack: a kraft pegboard, a GIFT CARDS sign, blank cards on hooks (no store, no brands) ---------- */
  var RCOL = ['#4f7c7a', '#c98f2f', '#6a5672', '#3f6d8c', '#9c5b4a', '#7b8a4f', '#b06a4f', '#58708f', '#a58a3c', '#6d5a7e'];
  function slotPos(i, Ry) { var row = Math.floor(i / 5), col = i % 5; return { x: 182 + col * 164, y: Ry + 178 + row * 172 }; }
  function blankCard(g, x, y, s, rot, col, seed) {
    g.save(); g.translate(x, y); g.rotate(rot || 0); g.scale(s, s);
    piece(g, ptsRR(-62, -76, 124, 152, 12), col, seed, 2, 4);
    g.fillStyle = 'rgba(255,255,255,.16)'; rr(g, -50, -48, 100, 26, 6); g.fill();
    g.fillStyle = 'rgba(0,0,0,.18)'; rr(g, -50, 34, 60, 12, 6); g.fill();
    g.fillStyle = '#5e4a30'; el(g, 0, -62, 8, 5);
    g.restore();
  }
  function rack(g, Ry, t, gone) {
    g.save();
    g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(110, Ry + 14, 820, 1460 - Ry);
    piece(g, ptsRR(100, Ry, 820, 1470 - Ry, 14), '#b9935c', 7601, 3, 0);
    g.beginPath(); g.rect(100, Ry, 820, 1470 - Ry); grainIn(g, 100, Ry, 820, 1470 - Ry, 7602, .9);
    g.fillStyle = '#8a6a3e'; for (var yy = Ry + 112; yy < 1460; yy += 42) for (var xx = 124; xx < 910; xx += 42) el(g, xx, yy, 4, 4);
    prop(g, 'rack', 100, Ry, 920, Math.min(1428, 1470));
    piece(g, ptsRR(318, Ry + 14, 384, 74, 10), CREAM, 7603, 2, 5);
    g.fillStyle = INK; g.fillRect(330, Ry + 26, 360, 4);
    txt(g, OURS.rack, 510, Ry + 54, 58, INK, 'center', 900, DISP, 360, 1, 46, 'condensed');
    for (var i = 0; i < 10; i++) {
      var P = slotPos(i, Ry);
      g.fillStyle = '#7d858e'; rr(g, P.x - 4, P.y - 104, 8, 34, 3); g.fill();
      if (gone && gone[i] > 0) continue;
      blankCard(g, P.x, P.y, 1, .02 * Math.sin(t * 1.3 + i), RCOL[i], 7610 + i);
    }
    g.restore();
  }

  /* ---------- the two makers' cards (plain type, no logos; DRAWN BY US under both) ---------- */
  function bagIcon(g, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s);
    g.strokeStyle = CREAM; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.arc(0, -40, 26, Math.PI, 0); g.stroke();
    piece(g, [[-52, -40], [52, -40], [62, 54], [-62, 54]], CREAM, 7701, 2, 4);
    g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(-46, -28, 92, 6);
    g.restore();
  }
  function boxIcon(g, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s);
    piece(g, [[-56, -22], [0, -50], [56, -22], [56, 42], [0, 70], [-56, 42]], CREAM, 7702, 2, 4);
    g.strokeStyle = SLATE2; g.lineWidth = 5; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-56, -22); g.lineTo(0, 6); g.lineTo(56, -22); g.moveTo(0, 6); g.lineTo(0, 70); g.stroke();
    g.strokeStyle = 'rgba(46,55,68,.6)'; g.lineWidth = 4; g.beginPath(); g.moveTo(-28, -36); g.lineTo(28, -8); g.stroke();
    g.restore();
  }
  var MCW = 360, MCH = 540;
  /* a maker card, centre (x, y), size w × h; face 0 = the grey card's half, 1 = the front; o: { name 0..1, icon 0..1, chip 0..1, which: 'A'|'G' } */
  function makerCard(g, x, y, w, h, face, o) {
    o = o || {};
    var f = clamp(face, 0, 1), body = mixc(hex('#a3a19c'), hex('#2e3744'), f);
    g.save(); g.translate(x, y);
    g.fillStyle = 'rgba(0,0,0,.42)'; rr(g, -w / 2 + 12, -h / 2 + 18, w, h, 30); g.fill();
    g.fillStyle = body; jpath(g, ptsRR(-w / 2, -h / 2, w, h, 30), o.which === 'A' ? 7710 : 7711, 2.4); g.fill();
    rr(g, -w / 2, -h / 2, w, h, 30); grainIn(g, -w / 2, -h / 2, w, h, 7712, .8);
    if (f < 1) { g.save(); g.globalAlpha *= 1 - f; g.fillStyle = '#5a5a5e'; g.fillRect(-w / 2 + 2, -h / 2 + 42, w - 4, 76); g.restore(); }
    if (f > 0) { g.save(); g.globalAlpha *= f; g.strokeStyle = 'rgba(244,237,224,.5)'; g.lineWidth = 3; rr(g, -w / 2 + 16, -h / 2 + 16, w - 32, h - 32, 20); g.stroke(); g.restore(); }
    prop(g, o.which === 'A' ? 'apple card' : 'google card', -w / 2, -h / 2, w / 2, h / 2);
    var sk = w / MCW;
    if (o.name > 0) onprop(function () {
      var L = o.which === 'A' ? OURS.cardA : OURS.cardG, na = clamp(o.name, 0, 1);
      txt(g, L[0], 0, -h / 2 + 76 * sk, 72 * sk, CREAM, 'center', 900, DISP, w - 40, na, 36, 'extra-condensed');
      txt(g, L[1], 0, -h / 2 + 140 * sk, 46 * sk, CREAM, 'center', 900, DISP, w - 40, na, 36, 'condensed');
    });
    if (o.icon > 0) { var ik = eout(clamp(o.icon, 0, 1)); g.save(); g.globalAlpha *= clamp(o.icon * 3, 0, 1); if (o.which === 'A') bagIcon(g, 0, -10 * sk, lerp(.4, 1, ik) * sk); else boxIcon(g, 0, -14 * sk, lerp(.4, 1, ik) * sk); g.restore(); }
    if (o.chip > 0) onprop(function () {   /* the maker's own "only", credited to that maker (rule 6); it prints on "only" (rule 9) */
      var ck = eout(clamp(o.chip, 0, 1));
      chip2(g, o.which === 'A' ? ['ONLY FROM', 'APPLE'] : ['ONLY ON', 'GOOGLE PLAY'], 0, h / 2 - 96 * sk, { px: 40, w: w - 34, bg: HL, sub: o.which === 'A' ? SRC.apple : SRC.google, a: clamp(o.chip * 4, 0, 1), s: lerp(1.2, 1, ck) * sk, rot: o.which === 'A' ? -.02 : .02 });
    });
    g.restore();
  }
  /* the paper fence round a card: two rails and posts, drawn from the bottom centre both ways until it closes at the top */
  function fence(g, x, y, w, h, k, t, pulse) {
    if (k <= 0) return;
    var x0 = x - w / 2 - 16, y0 = y - h / 2 - 16, x1 = x + w / 2 + 16, y1 = y + h / 2 + 16;
    var P = [[x, y1], [x1, y1], [x1, y0], [x, y0]], Q = [[x, y1], [x0, y1], [x0, y0], [x, y0]];
    function partial(A, f) { var L = 0, seg2 = []; for (var i = 0; i < A.length - 1; i++) { var d = Math.hypot(A[i + 1][0] - A[i][0], A[i + 1][1] - A[i][1]); seg2.push(d); L += d; } var want = L * f, out = [A[0]]; for (var j = 0; j < seg2.length; j++) { if (want >= seg2[j]) { out.push(A[j + 1]); want -= seg2[j]; } else { var r = want / seg2[j]; out.push([lerp(A[j][0], A[j + 1][0], r), lerp(A[j][1], A[j + 1][1], r)]); break; } } return out; }
    var kk = clamp(k, 0, 1), sc = 1 + .03 * (pulse || 0);
    g.save(); g.translate(x, y); g.scale(sc, sc); g.translate(-x, -y);
    [P, Q].forEach(function (A) {
      var pts = partial(A, kk);
      [['rgba(0,0,0,.35)', 14, 4], [KRAFT2, 12, 0], [KRAFT, 7, -2]].forEach(function (L) {
        g.save(); g.strokeStyle = L[0]; g.lineWidth = L[1]; g.lineJoin = 'round'; g.lineCap = 'round'; g.translate(0, L[2]); g.beginPath(); pts.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.stroke(); g.restore();
      });
      /* posts every ~70 px along what has been drawn */
      var acc = 0; for (var i = 0; i < pts.length - 1; i++) { var d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); for (var s2 = (70 - acc % 70) % 70; s2 <= d; s2 += 70) { var r = d ? s2 / d : 0, px = lerp(pts[i][0], pts[i + 1][0], r), py = lerp(pts[i][1], pts[i + 1][1], r); g.fillStyle = 'rgba(0,0,0,.35)'; rr(g, px - 8 + 3, py - 14 + 4, 16, 28, 4); g.fill(); g.fillStyle = '#e0bf84'; rr(g, px - 8, py - 14, 16, 28, 4); g.fill(); g.strokeStyle = KRAFT2; g.lineWidth = 2; rr(g, px - 8, py - 14, 16, 28, 4); g.stroke(); } acc += d; }
    });
    g.restore();
  }
  /* a paper bill: kraft back with a security weave; the front says what a gift card can't pay, with its maker credit */
  function slip(g, x, y, rot, face, i) {
    var w = i === 0 ? 300 : 264, h = 140, f = face;
    g.save(); g.translate(x, y); g.rotate(rot || 0); g.scale(1, Math.max(.04, Math.abs(f * 2 - 1)));
    g.fillStyle = 'rgba(0,0,0,.38)'; rr(g, -w / 2 + 8, -h / 2 + 11, w, h, 8); g.fill();
    if (f < .5) {
      piece(g, ptsRR(-w / 2, -h / 2, w, h, 8), '#c4a26c', 7801 + i, 2, 0);
      g.save(); g.beginPath(); g.rect(-w / 2, -h / 2, w, h); g.clip(); g.strokeStyle = 'rgba(90,66,30,.28)'; g.lineWidth = 3; for (var k = -10; k < 20; k++) { g.beginPath(); g.moveTo(-w / 2 + k * 18, h / 2); g.lineTo(-w / 2 + k * 18 + 60, -h / 2); g.stroke(); g.beginPath(); g.moveTo(-w / 2 + k * 18, -h / 2); g.lineTo(-w / 2 + k * 18 + 60, h / 2); g.stroke(); } g.restore();
      prop(g, 'bill', -w / 2, -h / 2, w / 2, h / 2);
    } else {
      piece(g, ptsRR(-w / 2, -h / 2, w, h, 8), PAPER, 7811 + i, 2, 0);
      g.beginPath(); g.rect(-w / 2, -h / 2, w, h); grainIn(g, -w / 2, -h / 2, w, h, 7821 + i, .8);
      prop(g, 'bill', -w / 2, -h / 2, w / 2, h / 2);
      onprop(function () {
        txt(g, OURS.slips[i], 0, -22, 66, INK, 'center', 900, DISP, w - 30, 1, 50, 'extra-condensed');
        g.fillStyle = INK; rr(g, -w / 2 + 12, h / 2 - 50, w - 24, 40, 8); g.fill();
        txt(g, OURS.slipCred[i], 0, h / 2 - 29, 38, CREAM, 'center', 900, DISP, w - 26, 1, 36, 'condensed');
      });
    }
    g.restore();
  }

  /* ---------- the grounds: one flat paper tone per act; the last act fades back to the first for the loop ---------- */
  var TS = [hex('#1f2a3a'), hex('#2b384b'), hex('#141b26')], TT = [hex('#1f3b31'), hex('#2a4d40'), hex('#142720')],
      TC = [hex('#3c2b3f'), hex('#4f3a53'), hex('#25192a')];
  var PAL = { call: TS, rack: TT, pair: TC };
  function palOf(id, t) { return id === 'pair' ? mixT(TC, TS, eio(seg(t, K.end - .2, K.endEnd + .1))) : PAL[id]; }
  var STG = TS[2];

  /* ---------- the coin's strokes: { t0, t1, r0, r1 } (r = how much of the strip is scratched) ---------- */
  var HS = { t0: K.money - .1, t1: K.money + .28, r0: R0, r1: .45 };
  var SS = []; (function () { var a = K.scratch - .02, b = K.says2 - .02; for (var i = 0; i < 4; i++) SS.push({ t0: lerp(a, b, i / 4), t1: lerp(a, b, (i + .86) / 4), r0: lerp(.45, 1, i / 4), r1: lerp(.45, 1, (i + 1) / 4) }); })();
  function revealAt(t) {
    if (t < HS.t0) return R0; if (t < HS.t1) return lerp(HS.r0, HS.r1, sio(seg(t, HS.t0, HS.t1)));
    var r = HS.r1; SS.forEach(function (s) { if (t >= s.t0) r = t >= s.t1 ? s.r1 : lerp(s.r0, s.r1, sio(seg(t, s.t0, s.t1))); }); return r;
  }
  function strokeU(t) { var all = [HS].concat(SS); for (var i = 0; i < all.length; i++) if (t >= all[i].t0 && t < all[i].t1) return (t - all[i].t0) / (all[i].t1 - all[i].t0); return 0; }
  var CR0 = 62;
  /* the coin's pose in card space: it rests on the top of the strip at the foil edge; a stroke scrapes down and back */
  function coinLocal(t, r) { var u = strokeU(t); return { x: STR.x0 + Math.min(r * SW + 56, SW - 4), y: SY - 46 + 92 * Math.sin(Math.PI * u), rot: -.35 + .3 * Math.sin(2 * Math.PI * u) }; }
  function drawCoinOn(g, C, L, dy) { g.save(); g.translate(C.x, C.y); if (C.rot) g.rotate(C.rot); g.scale(C.s, C.s); coin(g, L.x, L.y + (dy || 0), CR0, L.rot, .92); g.restore(); }

  /* ---------- the hero's poses ---------- */
  var P0 = { x: 510, y: 1110, s: 1.07, rot: 0 }, PA1 = { x: 510, y: 820, s: 1, rot: 0 }, PA2 = { x: 510, y: 760, s: .86, rot: 0 };
  var PB1 = { x: 560, y: 640, s: .7, rot: .03 }, PB2 = { x: 510, y: 690, s: .95, rot: 0 }, PM = { x: 510, y: 700, s: 1, rot: 0 };
  function lp(A, B, k) { return { x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k), s: lerp(A.s, B.s, k), rot: lerp(A.rot || 0, B.rot || 0, k) }; }
  function glideK(t) { return eout(seg(t, 1 / 30, 1.1)); }   /* frame 0's card glides up from the first frame after frame 0 (loop seam) */
  function poseA(t) {
    var P = lp(lp(P0, PA1, glideK(t)), PA2, eio(seg(t, K.call - .25, K.call + .3)));
    P.s *= 1 + .03 * bump(t, K.money - .04, .3);
    P.y += 3 * Math.sin(t * 1.3) * seg(t, 1.1, 1.6);
    return P;
  }
  function poseB(t) {
    var P = lp(PB1, PB2, eio(seg(t, K.scratch - .1, K.scratch + .45)));
    P.y += 4 * Math.sin(t * 1.4 + 1);
    P.s *= (1 + .05 * eio(seg(t, K.might - .05, K.goneEnd + .2))) * (1 + .02 * bump(t, K.GN - .02, .24));
    var tip = eio(seg(t, K.call2 - .05, K.call2 + .5)); P.rot += .07 * tip; P.s *= 1 - .03 * tip;   /* the grey card tips ~4° when the receiver drops */
    return P;
  }

  /* ---------- the headline (frame 0 and the last frames): THE CODE = MONEY, big; it shrinks to the top as the card rises ---------- */
  function headline(g, t, k, a, hl) {
    if (a <= 0) return;
    var sc = lerp(1, .5, k), cy = lerp(528, 392, k);
    g.save(); g.translate(CX, cy); g.scale(sc, sc); g.globalAlpha *= clamp(a, 0, 1);
    var pr = 1 + .04 * bump(t, K.HK - .02, .2); if (t < 3) g.scale(pr, pr);
    if (hl > 0) { font(g, 176, 900, DISP, 'extra-condensed'); var hw = g.measureText(OURS.head[1]).width; g.save(); g.globalAlpha *= hl; g.fillStyle = CREAM; rr(g, -hw / 2 - 26, 92 - 92, hw + 52, 176, 24); g.fill(); g.restore(); }
    txt(g, OURS.head[0], 6, -84 + 8, 176, 'rgba(0,0,0,.35)', 'center', 900, DISP, 820, 1, 120, 'extra-condensed');
    txt(g, OURS.head[0], 0, -84, 176, CREAM, 'center', 900, DISP, 820, 1, 120, 'extra-condensed');
    if (!(hl > .5)) txt(g, OURS.head[1], 6, 92 + 8, 176, 'rgba(0,0,0,.35)', 'center', 900, DISP, 820, 1, 120, 'extra-condensed');
    txt(g, OURS.head[1], 0, 92, 176, hl > .5 ? INK : CREAM, 'center', 900, DISP, 820, 1, 120, 'extra-condensed');
    g.restore();
  }
  /* the re-created search card: the query types in */
  function searchCard(g, x, y, t, t0, out, tp) {
    var a = seg(t, t0 - .12, t0); if (a <= 0 || out >= 1) return;
    var w = 836, h = 96, eo = eio(out), drop = 1 - eout(seg(t, t0 - .12, t0 + .05));
    g.save(); var ex = EXITING; if (a < 1 || eo > 0 || drop > 0) EXITING = true;
    g.translate(x, y - 50 * drop); if (eo > 0) { g.translate(0, -70 * eo); g.globalAlpha *= 1 - eo; }
    var press = bump(t, tp, .2); g.scale(1 - .02 * press, 1 - .04 * press);
    g.globalAlpha *= a;
    g.fillStyle = 'rgba(0,0,0,.38)'; rr(g, -w / 2 + 8, -h / 2 + 11, w, h, h / 2); g.fill();
    g.fillStyle = PAPER; rr(g, -w / 2, -h / 2, w, h, h / 2); g.fill();
    rr(g, -w / 2, -h / 2, w, h, h / 2); grainIn(g, -w / 2, -h / 2, w, h, 9150, .7);
    prop(g, 'search bar', -w / 2, -h / 2, w / 2, h / 2);
    g.strokeStyle = INK; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.arc(-w / 2 + 40, -4, 15, 0, 6.283); g.stroke(); g.beginPath(); g.moveTo(-w / 2 + 50, 6); g.lineTo(-w / 2 + 62, 18); g.stroke();
    onprop(function () { tag(g, OURS.recreated, w / 2 - 130, h / 2 + 4, 1, .02, 220, INK, PAPER, 30); });
    var all = OURS.query.join(' '), n = Math.round(all.length * seg(t, t0 + .02, t0 + .36)), nr = NOREC;
    if (n >= all.length) onprop(function () {   /* typed out: two strings, so each half is read-checked on its own */
      var A1 = 'WHY DO SCAMMERS', A2 = 'ASK FOR GIFT CARDS?', qp = Math.max(40, Math.floor(50 * Math.min(1, (w - 104) / tw(g, A1 + ' ' + A2, 50, 900, 'condensed')))), w1 = tw(g, A1 + ' ', qp, 900, 'condensed');
      txt(g, A1, -w / 2 + 76, 2, qp, INK, 'left', 900, DISP, w - 100, 1, 40, 'condensed'); txt(g, A2, -w / 2 + 76 + w1, 2, qp, INK, 'left', 900, DISP, w - 100 - w1, 1, 40, 'condensed'); });
    else if (n > 0) { NOREC = true; onprop(function () { txt(g, all.slice(0, n), -w / 2 + 76, 2, 50, INK, 'left', 900, DISP, w - 100, 1, 40, 'condensed'); }); NOREC = nr;
      if (n < all.length) { font(g, 50, 900, DISP, 'condensed'); var cw0 = g.measureText(all.slice(0, n)).width; g.fillStyle = INK; g.fillRect(-w / 2 + 80 + cw0, -24, 5, 50); } }
    EXITING = ex; g.restore();
  }

  /* =====================================================================================================
     ACT A: THE CALL (hook → panic). Frame 0: the card big and low, a third of the strip scratched (XXXX), the coin
     resting on the foil, the flake pile, THE CODE = MONEY. The card glides up; the search bar; the ?; the handset.
     ===================================================================================================== */
  var HA = { x: 308, y: 1205, s: .74 }, F0H = { x: 168, y: 1404, s: .74, r: -.35 };   /* frame 0 (and the last frame): the receiver's mouthpiece and cord peek in at bottom-left, no words */
  function callScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t, TS); return; }
    var C = poseA(t), r = revealAt(t);
    pile(g);
    strokeFlakes(g, t, HS, poseA, 7900, 26);
    /* the receiver jumps up from the corner on "phone"; its cord runs to the card from frame 0 */
    var hk = eout(seg(t, K.phone - .22, K.rings + .1)), hin = true;
    var rat = (.3 + .9 * bump(t, K.rings - .1, .55) + bump(t, K.arrested - .1, .6)) * Math.sin(t * 46) * .07;   /* it never stops shaking while the caller talks */
    rat *= hk; var hx = lerp(F0H.x, HA.x, hk), hy = lerp(F0H.y, HA.y, hk) - 22 * bump(t, K.CL - .16, .16) - 34 * bump(t, K.PN - .24, .24), hr = -.35 + rat + .3 * Math.sin(Math.PI * hk);   /* tilted ~20°, mouthpiece up */
    var E = handsetEnd(hx, hy, HA.s, hr), A = cw(C, -40, CH / 2 - 8);
    quiet(function () { cord(g, E, A, 40, t, 1); }, true);
    /* the card, the ? on its foil, the coin */
    var q = seg(t, K.why - .06, K.why + .04) * (1 - seg(t, K.call - .12, K.call + .04)), qsw = .25 * Math.sin(t * 3.1) + .9 * bump(t, K.AK - .02, .45) * Math.sin((t - K.AK) * 18);
    cardBack(g, C, t, { r: r, q: q, qsw: qsw });
    drawCoinOn(g, C, coinLocal(t, r), -6 * bump(t, K.F0, .2));
    if (hin) quiet(function () { callerTag(g, hx - 8, hy + 168, seg(t, K.rings + .05, K.rings + .2), -.02 + rat * .3, .8); handset(g, hx, hy, HA.s, hr); }, hk < 1);
    /* the chip that names the thing: THE NUMBERS ON THE BACK (both makers' own phrase), from 0.8 s to the handset */
    var na = seg(tq(t), .78, .86), no = seg(t, K.phone - .3, K.phone - .14);
    if (na > 0 && no < 1) quiet(function () { g.save(); peelT(g, 200, 1262, no); chip2(g, [OURS.back], CX, 1200 + 3 * Math.sin(t * 2), { px: 50, w: 660, bg: HL, sub: SRC.both, a: na, s: lerp(1.2, 1, eout(seg(t, .78, .95))), rot: -.015 }); g.restore(); }, na < 1 || no > 0);
    /* the time card (left), the caller's words (right), Apple's pattern (right, under it) */
    var ta = seg(tq(t), K.call - .02, K.call + .06);
    if (ta > 0) quiet(function () { note(g, EX.t1, 290, 1036 + 2 * Math.sin(t * 1.7), ta, -.03, 300); }, ta < 1);
    var sa = seg(tq(t), K.rings + .08, K.rings + .16), fl = seg(t, K.panic + .06, K.panic + .24), Lsp = fl < .5 ? OURS.you : OURS.pay;
    if (sa > 0) quiet(function () { speech(g, 720, 1100 + 3 * Math.sin(t * 2.2), 380, Lsp, sa, { x: E.x + 30, y: E.y - 40 }, lerp(1.15, 1, eout(seg(t, K.rings + .08, K.rings + .24))) * (1 + .04 * bump(t, K.PN - .02, .2)), Math.cos(Math.PI * fl)); }, sa < 1 || (fl > 0 && fl < 1));
    var pa = seg(tq(t), K.panic + .02, K.panic + .1);
    if (pa > 0) quiet(function () { chip2(g, SRC.panic, 720, 1322 + 2 * Math.sin(t * 1.9), { px: 40, w: 380, bg: CREAM, sub: SRC.apple, a: pa, s: lerp(1.2, 1, eout(seg(t, K.panic + .02, K.panic + .2))), rot: .015 }); }, pa < 1);
    /* the search bar and the headline */
    searchCard(g, CX, 520, t, 1.84, seg(t, K.phone - .15, K.phone), K.AK);
    var ho = seg(t, K.ask - .1, K.ask - .02);
    if (ho < 1) quiet(function () { g.save(); g.translate(0, -60 * ho); headline(g, t, glideK(t), 1 - ho, seg(tq(t), K.money - .04, K.money)); g.restore(); }, ho > 0);
  }

  /* =====================================================================================================
     ACT B: THE RACK (store → gone). A pegboard labeled GIFT CARDS fills the lower third; the handset hangs on the
     right; three blank cards pop off on "exactly", "which", "buy"; the card lifts and the coin finishes the strip;
     on "might" the four code tiles slide down the cord into the handset and the card greys.
     ===================================================================================================== */
  var PULL = [2, 4, 8], FAN = [{ x: 772, y: 548, r: .2 }, { x: 790, y: 640, r: .32 }, { x: 770, y: 724, r: .12 }];
  function rackScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t, TT); return; }
    var E0 = S('rack').t0, out = eio(seg(t, K.gone - .05, K.gone + .5));
    var Rb = lerp(960, 1000, eio(seg(t, K.scratch - .1, K.scratch + .45))), Ry = Rb + 800 * out;
    var pw = [K.exactly, K.which, K.buy], goneSlot = []; PULL.forEach(function (s, i) { goneSlot[s] = seg(t, pw[i] - .12, pw[i] - .1); });
    quiet(function () { rack(g, Ry, t, goneSlot); }, out > 0 || t < E0 + .02);
    pile(g);
    var C = poseB(t), r = revealAt(t);
    /* the three pulled cards: they pop off and tuck behind the card's right edge (a fan) */
    PULL.forEach(function (s, i) {
      var k = eio(seg(t, pw[i] - .12, pw[i] + .3)); if (k <= 0) return;
      var S0 = slotPos(s, Ry), D = FAN[i], f = 1 - seg(t, K.gone, K.gone + .3);
      if (f <= 0) return;
      quiet(function () { g.save(); g.globalAlpha *= f; blankCard(g, lerp(S0.x, D.x, k), lerp(S0.y, D.y, k) - 160 * Math.sin(Math.PI * k), lerp(1, .9, k), lerp(0, D.r, k) + .04 * Math.sin(t * 2 + i), RCOL[s], 7610 + s); g.restore(); }, true);
    });
    /* the handset: hanging on the rack's right, then it falls to lie bottom-right (gone) */
    var drop = eio(seg(t, K.GN - .28, K.GN)), sw0 = K.GN, swk = t > sw0 ? Math.exp(-(t - sw0) * 1.5) * Math.sin((t - sw0) * 2 * Math.PI / .46) : 0;   /* in the pause: the receiver drops on its cord and swings twice */
    var hs = .7, hr = -1.5708 + .38 * swk + .06 * Math.sin(t * 2.3) * (1 - drop), hx = 842 - 120 * Math.sin(.38 * swk), hy = lerp(1180, 1210, eio(seg(t, K.scratch - .1, K.scratch + .45))) + 40 * drop;
    var E = handsetEnd(hx, hy, hs, hr), A = cw(C, 372, SY);   /* the cord leaves the card's right edge at the strip: the tiles never cross MIGHT BE SPENT */
    quiet(function () { cord(g, E, A, 30, t, 1); }, true);
    /* the card (greys from "might"), MIGHT BE SPENT on it; the tiles leave one by one from "might" */
    var TT0 = [0, 1, 2, 3].map(function (i) { return K.might + .02 + i * .16; }), tiles = TT0.map(function (a) { return seg(t, a, a + .01); });
    cardBack(g, C, t, { r: r, grey: eio(seg(t, K.might, K.spent + .35)), tiles: tiles, might: seg(t, K.might - .02, K.might + .2) });
    /* the coin: four strokes, then it flicks off to the right and drops out of the frame */
    var fk = seg(t, K.SCR - .02, K.SCR + .55);
    if (fk <= 0) drawCoinOn(g, C, coinLocal(t, r), 0);
    else if (fk < 1) quiet(function () { var L = coinLocal(K.SCR - .02, 1), p = cw(C, L.x, L.y); coin(g, p.x + 330 * fk, p.y - 260 * Math.sin(Math.PI * Math.min(1, fk * 1.4)) + 900 * fk * fk, CR0 * C.s, L.rot + 7 * fk, .92, 'coin'); }, true);
    SS.forEach(function (st, i) { strokeFlakes(g, t, st, poseB, 7920 + i, 30); });
    strokeFlakes(g, t, { t0: K.SCR - .02, t1: K.SCR + .1, r0: 1, r1: 1 }, poseB, 7930, 18);
    /* the tiles slide down the cord into the handset (Apple: "might be spent"; the money is not shown as gone) */
    TT0.forEach(function (a, i) {
      var k = seg(t, a, a + .62); if (k <= 0 || k >= 1) return;
      quiet(function () {
        var p0 = cw(C, STR.x0 + GX[i] + GW / 2, SY), u = eio(k), p;
        if (u < .3) { var v = u / .3; p = { x: lerp(p0.x, A.x, v), y: lerp(p0.y, A.y, v) - 34 * Math.sin(Math.PI * v) }; }
        else p = cordPt(A, E, 30, (u - .3) / .7);
        g.save(); g.translate(p.x, p.y); g.scale(C.s, C.s); g.globalAlpha *= 1 - seg(k, .85, 1); codeTile(g, 0, 0, lerp(1, .45, u), .5 * Math.sin(k * 7 + i), 0); g.restore();
      }, true);
    });
    quiet(function () { handset(g, hx, hy, hs, hr); }, drop > 0);
    /* the time cards and Apple's pattern chips; the caller's last line */
    var t1a = seg(tq(t), E0 - .02, E0 + .06), t1o = seg(t, K.scratch - .04, K.scratch + .12);
    if (t1o < 1) quiet(function () { g.save(); peelT(g, 110, 690, t1o); note(g, EX.t2, 205, 610 + 2 * Math.sin(t * 1.6), t1a, -.03, 210); g.restore(); }, t1a < 1 || t1o > 0);
    var t2a = seg(tq(t), K.scratch + .1, K.scratch + .18), t2o = seg(t, K.gone + .22, K.gone + .38);
    if (t2a > 0 && t2o < 1) quiet(function () { g.save(); peelT(g, 110, 1100, t2o); note(g, EX.t3, 215, Rb + 32 + 2 * Math.sin(t * 1.6), t2a, -.03, 220); g.restore(); }, t2a < 1 || t2o > 0);
    var c1a = seg(tq(t), E0 + .1, E0 + .18), c1o = seg(t, K.scratch + .5, K.scratch + .66);
    if (c1a > 0 && c1o < 1) quiet(function () { g.save(); peelT(g, 110, 1260, c1o); chip2(g, SRC.precise, 290, Ry + 212 + 3 * Math.sin(t * 2), { px: 44, w: 380, bg: CREAM, sub: SRC.apple, a: c1a, s: lerp(1.2, 1, eout(seg(t, E0 + .1, E0 + .26))), rot: -.015 }); g.restore(); }, c1a < 1 || c1o > 0);
    var c2a = seg(tq(t), K.scratch + .66, K.scratch + .74), c2o = seg(t, K.gone + .22, K.gone + .38);
    if (c2a > 0 && c2o < 1) quiet(function () { g.save(); peelT(g, 110, 1300, c2o); chip2(g, SRC.demand, 302, Rb + 214 + 3 * Math.sin(t * 2), { px: 40, w: 396, bg: CREAM, sub: SRC.apple, a: c2a, s: lerp(1.2, 1, eout(seg(t, K.scratch + .66, K.scratch + .82))), rot: -.015 }); g.restore(); }, c2a < 1 || c2o > 0);
    var ra = seg(tq(t), K.says2 - .02, K.says2 + .06), ro = seg(t, K.gone + .22, K.gone + .38);
    if (ra > 0 && ro < 1) quiet(function () { g.save(); peelT(g, 520, 1290, ro); speech(g, 650, Rb + 190 + 3 * Math.sin(t * 2.1), 290, OURS.read, ra, { x: 800, y: Rb + 150 }, lerp(1.15, 1, eout(seg(t, K.says2 - .02, K.says2 + .14)))); g.restore(); }, ra < 1 || ro > 0);
    /* Apple's whole sentence (A5) on the left, from "Apple says"; MIGHT underlined on "might" */
    var pin0 = seg(t, K.gApple - .02, K.gApple + .2);
    if (pin0 > 0) plate(g, 96, 984, 548, SRC.a5, 40, SRC.a5cred, 7950, pin0, 0, [3, 0, 5, seg(t, K.might, K.might + .3)], 'extra-condensed');
  }

  /* =====================================================================================================
     ACT C: ONLY THEIRS (apple → end). "But": the grey card splits into two equal cards, each in its own fence with
     its maker's "only"; three bills fly up and bounce off; the pair merges, the strip seals like tape, the hero
     stamp; then WHO FIRST?, and the card goes back to frame 0.
     ===================================================================================================== */
  var LC = { x: 300, y: 785 }, RC = { x: 720, y: 785 }, BY = 1300, HITY = 1150;
  var BILL = [{ x: 510, ti: 'R1', rs: .46, rf: .04 }, { x: 232, ti: 'R2', rs: -.46, rf: -.04 }, { x: 788, ti: 'R3', rs: .46, rf: .04 }], FLOORY = 1306;
  function billAt(b, i, t) {
    /* up from below the frame, fast, into the fence's bottom rail; it spins ~27° off the hit and falls ~170 px to the floor pile */
    var ti = K[b.ti], f = seg(t, ti - .2, ti), dn = seg(t, ti + .02, ti + .3), off = b.x < 510 ? 16 : b.x > 510 ? -16 : 0;
    if (f <= 0) return null;
    var x = b.x + off, y = lerp(1640, HITY, Math.pow(f, .8)), rot = 0;
    if (t >= ti) { rot = b.rs * eout(seg(t, ti, ti + .1)); y = HITY; }
    if (dn > 0) { var st = eio(seg(dn, .35, 1)); y = lerp(HITY, FLOORY, dn * dn) - 12 * bump(t, ti + .3, .14); rot = lerp(b.rs, b.rf, st); x = b.x + off * (1 - st); }
    return { x: x, y: y, rot: rot };
  }
  function pairScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, Math.min(t, TEND - .1) - TEND + .1, palOf('pair', t)); return; }
    var E0 = S('pair').t0, sp = eio(seg(t, K.apple - .04, K.aApple + .22)), mg = eio(seg(t, K.MG0, K.MG0 + .3));
    pile(g);
    /* the three empty slots on the floor (dashed), then the bills land in them on "taxes", "bills", "bail" */
    var bo = seg(t, K.MG0 + .03, K.MG0 + .18);
    if (bo < 1) {
      BILL.forEach(function (b, i) {
        var P = billAt(b, i, t); if (!P) return;
        quiet(function () { g.save(); g.translate(-160 * eio(bo), 40 * eio(bo)); g.rotate(-.05 * bo); g.globalAlpha *= 1 - bo; slip(g, P.x, P.y, P.rot, 1, i); g.restore(); }, bo > 0 || P.y + 90 > 1428);
      });
    }
    /* the fences close on "only", flex when a bill hits, latch after the line */
    var hitP = function (xs) { var p = 0; BILL.forEach(function (b) { if (xs.indexOf(b.x) > -1) p += bump(t, K[b.ti], .15); }); return p; };
    /* a hit shakes its fence ±8 px for 0.15 s */
    var shk = function (xs) { var d = 0; BILL.forEach(function (b) { if (xs.indexOf(b.x) > -1 && t >= K[b.ti] && t < K[b.ti] + .15) d += 8 * Math.sin((t - K[b.ti]) * 2 * Math.PI / .05) * (1 - (t - K[b.ti]) / .15); }); return d; };
    var fA = seg(t, K.aOnly - .05, K.aOnly + .35) * (1 - mg), fG = seg(t, K.gOnly - .05, K.gOnly + .35) * (1 - mg);
    var L = { x: lerp(510 - 199.5, LC.x, sp), y: lerp(690, LC.y, sp), w: lerp(399, MCW, sp), h: lerp(504, MCH, sp) }, R = { x: lerp(510 + 199.5, RC.x, sp), y: lerp(690, RC.y, sp), w: lerp(399, MCW, sp), h: lerp(504, MCH, sp) };
    /* merge: back to the two halves of one card at PM */
    L = { x: lerp(L.x, PM.x - 190, mg), y: lerp(L.y, PM.y, mg) + 3 * Math.sin(t * 1.3) * (1 - mg), w: lerp(L.w, 380, mg), h: lerp(L.h, 480, mg) };
    R = { x: lerp(R.x, PM.x + 190, mg), y: lerp(R.y, PM.y, mg) + 3 * Math.sin(t * 1.25 + 1) * (1 - mg), w: lerp(R.w, 380, mg), h: lerp(R.h, 480, mg) };
    if (mg < .85) {
      var fa = 1 - seg(mg, .55, .85);
      g.save(); g.globalAlpha *= fa;
      quiet(function () {
        fence(g, L.x + shk([232, 510]), L.y, L.w, L.h, fA, t, bump(t, K.AP - .02, .2) + hitP([232, 510]));
        fence(g, R.x + shk([788, 510]), R.y, R.w, R.h, fG, t, bump(t, K.GG - .02, .2) + hitP([788, 510]));
        var face = seg(sp, .35, 1) * (1 - seg(mg, .2, .6));
        makerCard(g, L.x, L.y, L.w, L.h, face, { which: 'A', name: seg(sp, .55, .8) * (1 - mg), icon: seg(sp, .6, 1) * (1 - mg), chip: seg(tq(t), K.aOnly - .04, K.aOnly + .04) * (1 - mg) });
        makerCard(g, R.x, R.y, R.w, R.h, face, { which: 'G', name: seg(sp, .55, .8) * (1 - mg), icon: seg(sp, .6, 1) * (1 - mg), chip: seg(tq(t), K.gOnly - .04, K.gOnly + .04) * (1 - mg) });
      }, sp < 1 || mg > 0 || t < E0 + .02);
      g.restore();
    }
    /* DRAWN BY US, centred under both cards */
    var da = seg(tq(t), K.aApple - .04, K.aApple + .04) * (1 - seg(t, K.MG0 - .06, K.MG0 + .1));
    if (da > 0) quiet(function () { tag(g, OURS.drawn, CX, 1410, da, .01, 400, CREAM, 'rgba(16,22,28,.92)', 36); }, da < 1);
    /* the merged card: cream again, the code showing; a fresh strip rolls over it like tape */
    if (mg > .55) {
      var push = 1 + .07 * eio(seg(t, K.SP, K.SO)), press = 1 + .03 * bump(t, K.NV - .02, .24);
      var gl = eio(seg(t, K.GL, K.GL + .7)), Cm = lp({ x: PM.x, y: PM.y + 3 * Math.sin(t * 1.3) * (1 - gl), s: PM.s * push * press, rot: 0 }, P0, gl);
      var seal = eio(seg(t, K.MG0 + .16, K.SP - .03)), tear = seg(t, K.TR, K.TR + .33), rl = R0 * sio(tear);
      var who = seg(t, K.BI, K.BI + .12), whoOut = seg(t, K.WO, K.WO + 2 / 30);   /* a hard two-frame swap at the tear: no washed-out frame */
      /* the receiver and its cord slide back into the corner with the card: frame 0's pose (cord phase t - TEND = frame 0's) */
      var hy0 = F0H.y + 320 * (1 - gl);
      if (gl > 0) quiet(function () { cord(g, handsetEnd(F0H.x, hy0, F0H.s, F0H.r), cw(Cm, -40, CH / 2 - 8), 40, t - TEND, 1); }, true);
      quiet(function () {
        g.save(); g.globalAlpha *= seg(mg, .55, .85);
        cardBack(g, Cm, t, tear > 0 ? { r: rl, b: 1, curl: tear < 1 ? 1 - tear : 0, who: who, whoOut: whoOut } : { r: 0, b: seal, who: who, whoOut: whoOut });
        g.restore();
      }, mg < .85);
      /* the hero stamp (ours, no source chip), its scope inside the border: TO A CALLER; it peels before the question */
      var so = seg(t, K.SO, K.SO + .12);
      if (t >= K.SP && so < 1) { g.save(); g.translate(Cm.x, Cm.y); peelT(g, -300, 180, so); var exS = EXITING; if (so > 0) EXITING = true; stamp(g, OURS.stamp, 0, (SY + 20) * Cm.s, t, K.SP, 128, HOT, -.05, .7, '#f7f0e3'); EXITING = exS; g.restore(); }
      if (gl > 0) quiet(function () { handset(g, F0H.x, hy0, F0H.s, F0H.r); }, true);
      /* the coin rolls back along the strip for frame 0 while the tape tears back */
      var ck = seg(t, K.TR + .03, K.TR + .33);
      if (ck > 0) { var Lc = coinLocal(TEND, R0), pc = cw(P0, Lc.x, Lc.y), e2 = eout(ck), dx = 430 * (1 - e2); quiet(function () { coin(g, pc.x + dx, pc.y - 14 * Math.abs(Math.sin(Math.PI * 2 * e2)) * (1 - e2), CR0 * P0.s, Lc.rot + dx / (CR0 * P0.s), .92, 'coin'); }, ck < 1); }
    }
    /* the two makers' rules, each on its own plate with its own credit (rule 7) */
    var po = seg(t, K.PO, K.PO + .16);
    if (po < 1) {
      /* in only after the cards and bills have gone (no plate slides over a half-covered card) */
      plate(g, 100, 944, 400, SRC.b14, 44, [SRC.gph], 7960, seg(t, K.MG0 + .28, K.MG0 + .5), po, null, 'condensed');
      plate(g, 520, 944, 400, SRC.a4, 40, [SRC.as], 7961, seg(t, K.MG0 + .32, K.MG0 + .54), po, null, 'condensed');
    }
    /* frame 0 again: THE CODE = MONEY, full size */
    var ha = seg(t, K.HE, K.HE + .08);
    if (ha > 0) quiet(function () { headline(g, t, 0, ha, 0); }, ha < 1);
  }
  /* ---------- captions ---------- */
  var CAPGROUPS = { ask: [[4, 4]], call: [[4], [3]], panic: [[2, 4]], store: [[4, 4]], scratch: [[4, 2], [4]], gone: [[5], [3, 4]], apple: [[4, 4]], google: [[4, 5]], not: [[2, 4]], never: [[3], [4, 3]], end: [[3, 4]] };
  /* captions that a speech plate already shows word for word stay hidden (jury r1: too many reads): line id → card index */
  var HIDECAP = { call: 1, panic: 0, scratch: 1 };
  var CAPS = [];
  VO.lines.forEach(function (l) {
    var G = CAPGROUPS[l.id]; if (!G) return; var i = 0;
    G.forEach(function (card0) { var n = card0.reduce(function (a, b) { return a + b; }, 0), ws = l.words.slice(i, i + n); i += n; CAPS.push({ t0: ws[0].t0, t1: ws[ws.length - 1].t1, words: ws, split: card0, hide: HIDECAP[l.id] === CAPS.filter(function (c) { return c.id === l.id; }).length, id: l.id }); });
    if (i !== l.words.length) throw new Error('caption groups for ' + l.id + ' cover ' + i + ' of ' + l.words.length + ' words');
  });
  var STRESS = [['ask', 'gift'], ['call', 'taxes.'], ['panic', 'arrested.'], ['store', 'exactly'], ['scratch', 'code.'], ['gone', 'might'], ['apple', 'only'], ['google', 'only'], ['not', 'bail.'], ['never', 'never'], ['end', 'code?']]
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
    var o1 = !nx ? K.HE : keep ? ns - .04 : Math.min(card0.t1 + .5, ns - .04), o0 = o1 - .1;
    SC.forEach(function (Sc) { var tr = Sc.t0 - (Sc.tw || 0); if (tr > s + .3 && tr < ns && tr + .06 < o1) { o1 = tr + .06; o0 = o1 - .1; } });
    var fi = seg(t, s, s + .08), out = 1 - seg(t, o0, o1);
    if (card0.hide) return;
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
  var NOISE, SCENES = { callScene: callScene, rackScene: rackScene, pairScene: pairScene };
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
    g.fillStyle = SIL; body(0); g.fill();
    g.fillStyle = rgbs(T[0].map(function (v) { return Math.min(255, v * 1.35 + 18); })); body(dir > 0 ? 34 : -34); g.fill();
    g.save(); body(0); g.clip(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; for (var hx = -60; hx < W + 60; hx += 22) { g.beginPath(); g.moveTo(hx, wy - 40); g.lineTo(hx + 34, wy + 40); g.stroke(); } g.restore();
    body(0); g.save(); g.clip(); grainIn(g, 0, Math.min(wy, wy + y2) - 20, W, bh + 40, 4402, 1.3); g.restore();
    g.strokeStyle = SIL4; g.lineWidth = 6; g.lineJoin = 'round'; g.beginPath(); P.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1] + 14); else g.moveTo(p[0], p[1] + 14); }); g.stroke();
  }
  function frame(g, t) {
    CURT = t;
    g.setTransform(1, 0, 0, 1, 0, 0);
    var te = EDGE_T == null ? t : EDGE_T;
    var si = sceneAt(te), Sc = SC[si], Nx = SC[si + 1];
    STG = palOf(Sc.id, t)[2];
    stage(g);
    var wk = Nx ? seg(te, Nx.t0 - (Nx.tw || .4), Nx.t0) : 0;
    if (wk > 0) {
      var dir = Nx.dir || 1, e = eio(wk), wy = dir > 0 ? lerp(H + 260, -260, e) : lerp(-260, H + 260, e), T0 = Nx.band || palOf(Sc.id, t);
      var STo = STG; STG = palOf(Nx.id, t)[2];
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
  /* the poster carries its source: Apple's sentence is on the plate beside it */
  function posterTitle(g) {
    g.save(); g.textBaseline = 'alphabetic'; g.textAlign = 'center';
    function fit(str, px, wst, maxw) { font(g, px, 800, DISP, wst); while (g.measureText(str).width > maxw && px > 34) { px -= 1; font(g, px, 800, DISP, wst); } return px; }
    var a = 'The code is the money.', ap = fit(a, 60, 'semi-expanded', 800);
    g.fillStyle = CREAM; g.fillText(a, CX, 352);
    var b = 'Google: never share the code on the back.', bp = fit(b, 56, 'condensed', 800);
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
  var GAIN = { f0: .0055, hk: .0023, ak: .0030, cl: .0025, pn: .0013, st: .0032, sc: .0077, gn: .0013, ap: .0075, gg: .0080, r1: .0060, r2: .0058, r3: .0031, nv: .0013, en: .0035 };   /* relative only: render.mjs peak-normalizes the stem; voiceover.py sets the voice from duck.smr_db against the room bed. Levelled on the jury meter (r1/jmeter.py) */
  var TYPE = { f0: 'tick', hk: 'slap', ak: 'tick', cl: 'knock', pn: 'thump', st: 'pop', sc: 'scrape', gn: 'thump', ap: 'tick', gg: 'tick', r1: 'slap', r2: 'slap', r3: 'slap', nv: 'thump', en: 'tick' };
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
    function scrapeS(t, g) { g = g || 1; for (var q = 0; q < 4; q++) band(t + q * .035, .05, 2400 + q * 300, 1.4, (3.2 - q * .5) * g, .004, .01); band(t, .15, 1200, .6, 1.6 * g, .02, .02); }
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
      else if (e.type === 'scrape') scrapeS(e.t, e.g);
    });
    /* no music: Isac adds a trending TikTok sound on the platform; the film ships voice + sound effects */
    var MUSIC = false;
    if (MUSIC) { /* intentionally empty */ }
    (function () { var o = bus(1, 0), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.Q.value = .5;
      var n = noise(0, DUR); n.connect(lp); lp.connect(o);
      env(o.gain, [[0, ROOM], [DUR, ROOM]]); })();
  }
  var ROOM = .00057;   /* the room bed is the voice's reference (duck.smr_db): thumps near −18.5 dB on the jury meter (NO LINK loudest), slaps/knocks/pops near −20, ticks/clicks near −22, all ≥ 3 dB under the voice */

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
  var HOLD = { t0: K.taxes2, t1: K.nGoogle };
  SC.forEach(function (s, i) { s.t1 = i + 1 < SC.length ? SC[i + 1].t0 : DUR; });
  SHOTS = SC.map(function (s) { return { id: s.id, name: s.name, t0: s.t0, t1: s.t1 }; });
  window.FILM = { POSTERPX: function () { return POSTERPX; }, bare: function () { ctx.setTransform(1, 0, 0, 1, 0, 0); stage(ctx); }, W: W, H: H, DUR: DUR, TEND: TEND, POSTER: Math.round((K.neverEnd + .3) * 30) / 30 + 1 / 60, SLUG: 'giftcardscam', SHOTS: SHOTS, init: init, render: render, frame: frame, LIVE: LIVE, K: K, GT: GT, HOLD: HOLD, SC: SC, CAPMIN: function () { return CAPMIN; } };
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
          if (p.name === 'rack') return;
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
