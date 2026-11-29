/* "Your iPhone isn't waterproof." — Factory #44 (waterproof) on Tech, explained, after ../stolendevice/.
   A vertical explainer written in code, narrated first and cut to the voice: every visual beat is keyed to a word time
   from vo/vo.js (window.VO, written by tools/voiceover.py) with at(id, word). Pure function of t.
   Contract: window.FILM, DUR, render(t), READY, EV, TEXTS(t), SCORE(ctx).
   All cut paper, no people (no hands, no swimmer, nobody in the shower): a generic phone (round punch-hole, no logo)
   under a chrome shower head on a tile wall; a depth ruler and a rising water line (the native move: every scene change
   is that water line sweeping up the frame); clippings of Apple's own page; a glass lab tank whose walls fall into a
   pool; a seal gauge with a dashed MIGHT ghost; the paper warranty card; a re-created depth table.
   Props stay whole inside x 92–928, y 302–1428. */
(function () {
  'use strict';
  var W = 1080, H = 1920, VO = window.VO, DUR = VO.dur, CX = 510;
  var BG = '#121821', CREAM = '#f4ede0', HOT = '#ff5b3d';
  var PAPER = '#f3ecdf', INK = '#211d26', SLATE = '#3a4452', SLATE2 = '#2e3744';
  var KRAFT = '#c9a46a', KRAFT2 = '#9c7a48', HL = '#f3d58c', GREY = '#8f877b';
  var WATER = '#3a7f95', WATER2 = '#2a6377', FOAM = '#e8f1ee', CHROME = '#c3cacf';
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
     APPLE'S STRINGS (one block, so a correction is one edit). BRIEF.md §3a, read by curl 2026-11-29:
       A = Apple Support 108039 "About splash, water, and dust resistance of iPhone 7 and later" (Published Date: October 28, 2026)
       B = Apple One (1) Year Limited Warranty (US), "January 19, 2024 - Present";  C = Apple, "AppleCare for iPhone" (US)
     Every string the picture quotes from Apple is here, word for word (upper-cased for the paper type; line breaks are
     only where the paper wraps). "…" marks each cut. The film's own labels are in OURS.
     ===================================================================================================== */
  var APPLE = {
    title: ['ABOUT SPLASH, WATER, AND DUST', 'RESISTANCE OF iPHONE 7 AND LATER'],                 /* A1, the page title */
    resist: ['“…SPLASH, WATER, AND', 'DUST RESISTANT…”'],                                       /* A2 "These iPhone models are splash, water, and dust resistant and were tested…" */
    ip68: 'IP68', max6: ['MAX 6 METERS', 'UP TO 30 MIN'],                                       /* A3 "…a rating of IP68 under IEC standard 60529 (maximum depth of 6 meters up to 30 minutes)" (BRIEF chip short form) */
    avoidHead: 'TO PREVENT LIQUID DAMAGE, AVOID:',                                              /* A10, whole */
    avoidSwim: ['SWIMMING OR BATHING', 'WITH YOUR iPHONE'],                                     /* A11, whole */
    avoidShower: ['EXPOSING YOUR iPHONE TO', 'PRESSURIZED WATER OR HIGH', 'VELOCITY WATER, SUCH AS', 'WHEN SHOWERING…'],   /* A12, cut after "showering" (both "pressurized" and "high velocity") */
    lab: ['“…TESTED UNDER CONTROLLED', 'LABORATORY CONDITIONS…”'],                              /* A2 "…and were tested under controlled laboratory conditions:" */
    wear: ['“SPLASH, WATER, AND DUST RESISTANCE', 'ARE NOT PERMANENT CONDITIONS AND', 'RESISTANCE MIGHT DECREASE AS A', 'RESULT OF NORMAL WEAR.”'],   /* A8, whole */
    warrantyTitle: 'APPLE ONE (1) YEAR LIMITED WARRANTY',                                       /* B16 */
    notApply: 'THIS WARRANTY DOES NOT APPLY: …', clauseD: '(d) … LIQUID CONTACT …',            /* B17 "This Warranty does not apply: … (d) to damage caused by accident, abuse, misuse, fire, liquid contact, earthquake or other external cause;" */
    notCovered: ['“LIQUID DAMAGE IS', 'NOT COVERED UNDER', 'WARRANTY, BUT YOU', 'MIGHT HAVE RIGHTS', 'UNDER CONSUMER', 'LAW.”'],   /* A9, the whole sentence (never cut after "warranty") */
    appleCare: ['APPLECARE PLANS:', 'LIQUID DAMAGE COVERED,', 'WITH A FEE · APPLE'],           /* BRIEF chip from C19 "Liquid damage is covered as part of accidental damage protection." (+ the plan's fee) */
    ip67: ['IP67 · MAX 1 METER', 'UP TO 30 MIN'],                                               /* A6 "…a rating of IP67 under IEC standard 60529 (maximum depth of 1 meter up to 30 minutes)" (short form) */
    credit: 'APPLE', support: 'APPLE SUPPORT'
  };
  /* the depth table (re-created from A3–A6; feet are our conversion: 6 m ≈ 19.7, 4 m ≈ 13.1, 2 m ≈ 6.6, 1 m ≈ 3.3 ft) */
  var ROWS = [
    { m: '6 M', ft: '≈ 20 FT', ip: 'IP68', models: 'iPHONE 12 AND LATER · NOT SE' },
    { m: '4 M', ft: '≈ 13 FT', ip: 'IP68', models: 'iPHONE 11 PRO · 11 PRO MAX' },
    { m: '2 M', ft: '≈ 6.5 FT', ip: 'IP68', models: 'iPHONE 11 · XS · XS MAX' },
    { m: '1 M', ft: '≈ 3 FT', ip: 'IP67', models: 'SE · XR · X · 8 · 7' }
  ];
  var OURS = {
    query: 'IS MY IPHONE WATERPROOF?', wp: 'WATERPROOF?', shower: 'SHOWER?', swim: 'SWIM?',
    ft20: '≈ 20 FT', conv: 'OUR CONVERSION', scope: 'iPHONE 12 AND LATER · NOT SE', note: 'OUR NOTE:',     /* BRIEF §3b.2: every 20 FT frame carries the scope and UP TO 30 MIN */
    stamp: 'EVEN\nSHOWERS', min30: '30 MIN', notLab: 'NOT A LAB', resistance: 'RESISTANCE', might: 'MIGHT', wear: 'NORMAL WEAR',
    us: 'US · STANDARD ONE-YEAR WARRANTY', now: 'NOW', all30: 'ALL: UP TO 30 MIN', ftConv: 'FT = OUR CONVERSION'
  };

  var K = {
    hook: start('hook'), isnt: at('hook', 'isn\'t'), wpW: at('hook', 'waterproof.'), hookEnd: lend('hook'),
    rated: start('rated'), areR: at('rated', 'are'), newer: at('rated', 'newer'), ratedW: at('rated', 'rated'), about: at('rated', 'about'), n20: at('rated', '20'), feet: at('rated', 'feet.'), ratedEnd: lend('rated'),
    ask: start('ask'), swim: at('ask', 'swim'), askEnd: lend('ask'),
    avoid: start('avoid'), says: at('avoid', 'says'), avoidW: at('avoid', 'avoid'), itA: at('avoid', 'it.'), even: at('avoid', 'Even'), showers: at('avoid', 'showers.'), avoidEnd: lend('avoid'),
    spray: start('spray'), shower: at('spray', 'shower'), hv: at('spray', 'high-velocity'), waterS: at('spray', 'water.'), sprayEnd: lend('spray'),
    lab: start('lab'), ft20: at('lab', '20-foot'), rating: at('lab', 'rating?'), up: at('lab', 'Up'), m30: at('lab', '30'), minutes: at('lab', 'minutes,'), ctrl: at('lab', 'controlled'), labW: at('lab', 'lab.'), labEnd: lend('lab'),
    pool: start('pool'), poolW: at('pool', 'pool'), notP: at('pool', 'not'), poolEnd: lend('pool'),
    wear: start('wear'), perm: at('wear', 'permanent,'), either: at('wear', 'either.'), might: at('wear', 'might'), normal: at('wear', 'normal'), wearW: at('wear', 'wear.'), wearEnd: lend('wear'),
    warranty: start('warranty'), oneYear: at('warranty', 'one-year'), warrW: at('warranty', 'warranty'), cover: at('warranty', 'cover'), liquid: at('warranty', 'liquid'), damage: at('warranty', 'damage.'), warrEnd: lend('warranty'),
    check: start('check'), model: at('check', 'model\'s'), ratingC: at('check', 'rating'), page: at('check', 'page.'), checkEnd: lend('check'),
    older: start('older'), olderW: at('older', 'older'), n3: at('older', '3'), feetO: at('older', 'feet.'), olderEnd: lend('older'),
    end: start('end'), waterE: at('end', 'water'), resistant: at('end', 'resistant.'), resEnd: wend('end', 'resistant.'), would: at('end', 'Would'), showerE: at('end', 'shower'), yours: at('end', 'yours?'), endEnd: wend('end', 'yours?')
  };
  /* the hits: each one sits in a voice gap and lands on a visible beat */
  (function () {
    place('sk', 'slap', K.hookEnd + .3, .16, K.hookEnd, K.rated);                 /* the strike lands across WATERPROOF? */
    placeV('bt', 'knock', K.ratedEnd + .2, K.ratedEnd, K.ask + .04);                /* the phone touches the bottom of the ruler */
    place('sw', 'slap', K.askEnd + .3, .16, K.askEnd, K.avoid);                    /* the water line rises (wipe) */
    placeV('av', 'tick', wend('avoid', 'it.') + .1, wend('avoid', 'it.'), K.even + .04);   /* the shower row of Apple's list opens */
    place('st', 'thump', K.avoidEnd + .3, .2, K.avoidEnd, K.spray - .2);          /* EVEN SHOWERS */
    placeV('rg', 'slap', wend('lab', 'rating?') + .14, wend('lab', 'rating?'), K.up + .04);   /* the rating tag lands */
    place('dl', 'click', K.labEnd + .3, .16, K.labEnd, K.pool);                    /* the dial completes, the tank walls let go */
    place('fr', 'pop', K.poolEnd + .3, .17, K.poolEnd, K.wear);                    /* the float ring lands */
    placeV('se', 'tick', wend('wear', 'either.') + .12, wend('wear', 'either.'), K.might);   /* the MIGHT ghost appears */
    placeV('nw', 'knock', K.wearEnd + .12, K.wearEnd, K.warranty - .4);             /* NORMAL WEAR slaps down */
    placeV('wt', 'thump', K.warrEnd + .28, K.warrEnd, K.check - .1);          /* the drop hits the phone */
    place('ck', 'click', K.checkEnd + .3, .16, K.checkEnd, K.older);              /* the check mark lands on the table */
    place('ol', 'knock', K.olderEnd + .3, .16, K.olderEnd, K.end - .2);           /* the circle closes round ≈ 3 FT */
    placeV('er', 'tick', K.resEnd + .12, K.resEnd, K.would + .04);                /* the strike lands again */
    placeV('yn', 'slap', K.endEnd + .17, K.endEnd, DUR - .12);                    /* YES is tapped */
  })();
  function gt(n, d) { return GT[n] != null ? GT[n] : d; }
  K.SK = gt('sk', K.hookEnd + .3); K.BT = gt('bt', K.ratedEnd + .3); K.SW = gt('sw', K.askEnd + .3); K.AV = gt('av', K.even - .1);
  K.ST = gt('st', K.avoidEnd + .3); K.RG = gt('rg', K.up - .2); K.DL = gt('dl', K.labEnd + .3); K.FR = gt('fr', K.poolEnd + .3);
  K.SE = gt('se', K.might - .2); K.NW = gt('nw', K.wearEnd + .3); K.WT = gt('wt', K.warrEnd + .32); K.CK = gt('ck', K.checkEnd + .3);
  K.OL = gt('ol', K.olderEnd + .3); K.ER = gt('er', K.resEnd + .12); K.YN = gt('yn', K.endEnd + .17);
  var TEND = Math.round(DUR * 30) / 30;                      /* frame 0 of the next loop sits at TEND */
  var SC = [
    { id: 'shower', fn: 'showerScene', name: 'The shower', t0: 0 },
    { id: 'avoid', fn: 'avoidScene', name: 'Apple\'s list', t0: K.avoid, tw: .34 },
    { id: 'lab', fn: 'labScene', name: 'Lab and pool', t0: K.lab, tw: .32 },
    { id: 'wear', fn: 'wearScene', name: 'Normal wear', t0: K.wear, tw: .32 },
    { id: 'warranty', fn: 'warrantyScene', name: 'Warranty', t0: K.warranty, tw: .6 },
    { id: 'check', fn: 'checkScene', name: 'Check yours', t0: K.check, tw: .4, band: [hex(WATER2), hex(WATER), hex(WATER2)] },
    { id: 'end', fn: 'endScene', name: 'Would you swim?', t0: K.end, tw: .3, dir: -1 }
  ];
  var SHOTS;
  /* ---------- canvas ---------- */
  var cv, ctx, tmp, tctx, acc, actx, LIVE = { grain: true, text: true };
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

  /* ---------- measuring: the safe area (BOUNDS_RUN), what is readable (TEXTS → readcheck) and labels vs props (LABELS_RUN) ---------- */
  var BOUNDS = null, REC = null, PROPS = null, LBL = null, CURT = 0, NOREC = false, EXITING = false, ONPROP = false, CHIPBOX = null;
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
  function stampTex(text, col, px, speck) {
    speck = speck == null ? 1 : speck;
    var key = text + col + px + speck; if (STEX[key]) return STEX[key];
    var m = mk(4, 4).getContext('2d'); font(m, px, 900, DISP, 'extra-condensed'); ls(m, 2);
    var TL = text.split('\n'), lw = Math.max.apply(null, TL.map(function (s) { return m.measureText(s).width; })), pad = px * .3, h = px * (1.05 * TL.length + .2), w = lw + pad * 2, c = mk(Math.ceil(w + 16), Math.ceil(h + 16)), g = c.getContext('2d');
    g.translate(8, 8); g.strokeStyle = col; g.fillStyle = col;
    g.lineWidth = Math.max(4, px * .085); rr(g, 2, 2, w - 4, h - 4, px * .14); g.stroke();
    g.lineWidth = Math.max(2, px * .03); rr(g, px * .14, px * .14, w - px * .28, h - px * .28, px * .08); g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'middle'; font(g, px, 900, DISP, 'extra-condensed'); ls(g, 2); TL.forEach(function (s, i) { g.fillText(s, w / 2, h / 2 + px * .05 + (i - (TL.length - 1) / 2) * px * 1.02); });
    var r = mulberry(strHash(key)), n = Math.floor(w * h / 140 * speck);
    g.globalCompositeOperation = 'destination-out';
    for (var i = 0; i < n; i++) { g.globalAlpha = .3 + r() * .6; g.beginPath(); g.arc(r() * w, r() * h, .6 + r() * 1.7, 0, 6.283); g.fill(); }
    c.w = w + 16; c.h = h + 16; c.lines = TL; c.px = px; STEX[key] = c; return c;
  }
  function stamp(g, text, x, y, t, t0, px, col, rot, speck) {
    if (t < t0) return;
    var c = stampTex(text, col, px, speck);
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

  /* =====================================================================================================
     PROPS (all cut paper, no people, no hands, no logos)
     ===================================================================================================== */
  /* the generic phone: dark body, round punch-hole, no notch, no logo */
  function phone(g, cx, cy, w, h, rot, o) {
    o = o || {}; var rad = w * .13;
    g.save(); g.translate(cx, cy); g.rotate(rot || 0); g.translate(-w / 2, -h / 2);
    g.fillStyle = 'rgba(0,0,0,.45)'; rr(g, 10, 16, w, h, rad); g.fill();
    g.fillStyle = '#2a313d'; rr(g, 0, 0, w, h, rad); g.fill();
    rr(g, 0, 0, w, h, rad); grainIn(g, 0, 0, w, h, 7401, .8);
    g.strokeStyle = 'rgba(244,237,224,.45)'; g.lineWidth = 3; rr(g, 0, 0, w, h, rad); g.stroke();
    g.fillStyle = '#3a4452'; rr(g, w - 4, h * .22, 12, h * .14, 5); g.fill();
    if (o.seal > 0) {   /* the seal: a cream gasket round the body's edge */
      g.save(); g.globalAlpha *= clamp(o.seal, 0, 1); g.strokeStyle = CREAM; g.lineWidth = Math.max(6, w * .03) * (o.sealW || 1); rr(g, -4, -4, w + 8, h + 8, rad + 4); g.stroke(); g.restore();
    }
    prop(g, o.name || 'phone', 0, 0, w, h);
    var m = Math.max(8, w * .035), S = { x: m, y: m, w: w - 2 * m, h: h - 2 * m };
    g.save(); rr(g, S.x, S.y, S.w, S.h, rad - m * .6); g.clip();
    if (o.draw) o.draw(g, S);
    g.restore();
    g.fillStyle = '#05080b'; el(g, w / 2, m + w * .07, w * .034, w * .034);   /* round punch-hole */
    g.restore();
  }
  /* the phone's screen: WATERPROOF? in big ink type, water drops sliding down the glass; `strike` 0..1 draws an ink
     strike across the word (hand-drawn: two wobbly passes) */
  function wpScreen(g, S, t, strike, o) {
    o = o || {};
    g.fillStyle = '#efe8da'; g.fillRect(S.x, S.y, S.w, S.h);
    var r = mulberry(5150), n = o.drops == null ? 9 : o.drops;
    for (var i = 0; i < n; i++) {
      var dx = S.x + 24 + r() * (S.w - 48), sp = 40 + r() * 70, dy = S.y + ((r() * S.h + t * sp) % (S.h + 40)) - 20, d = (6 + r() * 9) * (S.w / 360);
      g.fillStyle = 'rgba(58,127,149,.3)'; g.beginPath(); g.moveTo(dx, dy - d * 1.9); g.quadraticCurveTo(dx + d * 1.1, dy - d * .2, dx, dy + d); g.quadraticCurveTo(dx - d * 1.1, dy - d * .2, dx, dy - d * 1.9); g.fill();
      g.fillStyle = 'rgba(255,255,255,.55)'; el(g, dx - d * .3, dy - d * .2, d * .22, d * .3);
    }
    var cx = S.x + S.w / 2, cy = S.y + S.h * .44, px = 76;
    font(g, px, 900, DISP, 'extra-condensed'); while (g.measureText(OURS.wp).width > S.w - 40 && px > 40) { px -= 2; font(g, px, 900, DISP, 'extra-condensed'); }
    var tw0 = g.measureText(OURS.wp).width, a = o.a == null ? 1 : o.a;
    if (a > 0) onprop(function () { txt(g, OURS.wp, cx, cy, px, INK, 'center', 900, DISP, 0, a, 40, 'extra-condensed'); });
    if (strike > 0 && a > 0) {
      var k = clamp(strike, 0, 1), x0 = cx - tw0 / 2 - 14, x1 = cx + tw0 / 2 + 14, bump = o.bump || 0;
      g.save(); g.globalAlpha *= a; g.strokeStyle = INK; g.lineCap = 'round'; g.lineJoin = 'round';
      [[.0, -6, 13], [.35, 8, 8]].forEach(function (p, j) {
        var kk = seg(k, p[0], j ? 1 : .75); if (kk <= 0) return;
        g.lineWidth = p[2] * (1 + .25 * bump); g.beginPath();
        for (var s = 0; s <= 24 * kk; s++) { var f = s / 24, x = lerp(x0, x1, f), y = cy + p[1] + lerp(10, -10, f) + 3 * Math.sin(f * 9 + j * 2); if (s) g.lineTo(x, y); else g.moveTo(x, y); }
        g.stroke();
      });
      g.restore();
    }
  }
  /* the chrome shower head (flat, cut paper): a neck back to the wall arm, a flared head, a face plate with nozzles.
     Local +x is the way it sprays. Returns the face centre */
  function showerHead(g, x, y, r, ang, name) {
    g.save(); g.translate(x, y); g.rotate(ang);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.save(); g.translate(7, 10);
    rr(g, -r * 1.25, -r * .16, r * 1.1, r * .32, r * .1); g.fill(); poly(g, [[-r * .25, -r * .26], [r * .32, -r * .92], [r * .32, r * .92], [-r * .25, r * .26]]); g.fill(); g.restore();
    g.fillStyle = '#8e969d'; rr(g, -r * 1.25, -r * .16, r * 1.1, r * .32, r * .1); g.fill();
    g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(-r * 1.2, -r * .1, r, r * .07);
    g.fillStyle = CHROME; poly(g, [[-r * .25, -r * .26], [r * .32, -r * .92], [r * .32, r * .92], [-r * .25, r * .26]]); g.fill();
    g.fillStyle = 'rgba(255,255,255,.35)'; poly(g, [[-r * .2, -r * .2], [r * .28, -r * .78], [r * .28, -r * .58], [-r * .2, -r * .08]]); g.fill();
    g.fillStyle = 'rgba(40,46,52,.25)'; poly(g, [[-r * .25, r * .14], [r * .32, r * .6], [r * .32, r * .92], [-r * .25, r * .26]]); g.fill();
    g.fillStyle = '#e3e8ea'; el(g, r * .34, 0, r * .17, r * .94);
    g.strokeStyle = '#7d858c'; g.lineWidth = 4; g.beginPath(); g.ellipse(r * .34, 0, r * .17, r * .94, 0, 0, 6.283); g.stroke();
    g.fillStyle = INK; for (var j = -3; j <= 3; j++) el(g, r * .37, j * r * .24, r * .035, r * .05);
    prop(g, name || 'shower head', -r * 1.25, -r * .95, r * .52, r * .95);
    g.restore();
  }
  /* the part of the phone under the water line takes a blue tint (clipped to the phone's own shape, never a box) */
  function wetPhone(g, p, wl, k) {
    if (wl > H || k <= 0) return;
    var w = PW * p.s, h = PH * p.s;
    g.save(); g.beginPath(); g.rect(-100, wl + 6, W + 200, H); g.clip();
    g.translate(p.x, p.y); g.rotate(p.rot || 0); g.globalAlpha *= .34 * k; g.fillStyle = WATER2; rr(g, -w / 2, -h / 2, w, h, w * .13); g.fill();
    g.restore();
  }
  function neckEnd(x, y, r, ang) { return { x: x - Math.cos(ang) * r * 1.2, y: y - Math.sin(ang) * r * 1.2 }; }
  /* the wall arm, drawn on the background (it runs to the frame's right edge like plumbing in the wall) */
  function wallArm(g, x, y, r, ang) {
    var n = neckEnd(x, y, r, ang), ex = W + 60, ey = n.y - 40;
    g.lineCap = 'round';
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = r * .3; g.beginPath(); g.moveTo(n.x + 7, n.y + 10); g.quadraticCurveTo(n.x + 90 + 7, ey + 10, ex, ey + 10); g.stroke();
    g.strokeStyle = '#8e969d'; g.beginPath(); g.moveTo(n.x, n.y); g.quadraticCurveTo(n.x + 90, ey, ex, ey); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = r * .07; g.beginPath(); g.moveTo(n.x + 4, n.y - r * .08); g.quadraticCurveTo(n.x + 92, ey - r * .08, ex, ey - r * .08); g.stroke();
  }
  /* the spray: seven streaks from the nozzles to the target, dashes running along them; `k` 0..1 turns it on and lets
     the water reach the target, `speed` stretches and speeds the dashes (high velocity) */
  function spray(g, hx, hy, r, ang, tx, ty, t, k, speed, spread) {
    if (k <= 0) return;
    var fx = hx + Math.cos(ang) * r * .4, fy = hy + Math.sin(ang) * r * .4, px = -Math.sin(ang), py = Math.cos(ang), sp = speed || 1, n = 9;
    var kk = clamp(k * 1.4, 0, 1), a0 = clamp(k * 2, 0, 1);
    g.save(); g.lineCap = 'round';
    for (var i = 0; i < n; i++) {
      var o = (i - (n - 1) / 2) / ((n - 1) / 2), sx = fx + px * o * r * .6, sy = fy + py * o * r * .6, ex = tx + px * o * (spread || 50) * 1.8, ey = ty + py * o * (spread || 50) * 1.8;
      ex = lerp(sx, ex, kk); ey = lerp(sy, ey, kk);
      var wv = 3 * Math.sin(t * 9 * sp + i * 1.7), mx = (sx + ex) / 2 + px * wv, my = (sy + ey) / 2 + py * wv;
      g.globalAlpha = a0 * .3; g.strokeStyle = '#0d1418'; g.lineWidth = 9 + 2 * sp;
      g.beginPath(); g.moveTo(sx + 5, sy + 8); g.quadraticCurveTo(mx + 5, my + 8, ex + 5, ey + 8); g.stroke();
      g.globalAlpha = a0 * .9; g.strokeStyle = '#d9ebef'; g.lineWidth = 8 + 2 * sp;
      g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(mx, my, ex, ey); g.stroke();
      g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.setLineDash([22 * sp, 34]); g.lineDashOffset = -(t * 620 * sp + i * 23);
      g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(mx, my, ex, ey); g.stroke(); g.setLineDash([]);
      if (kk >= 1) for (var j = 0; j < 3; j++) {   /* droplets bounce off the glass and fall */
        var ph = (t * 2.3 * sp + i * .31 + j * .37) % 1, ba = ang + Math.PI + (j - 1) * .8 + o * .5, v = 170 + 50 * j;
        var dx = ex + Math.cos(ba) * v * ph, dy = ey + Math.sin(ba) * v * ph + 300 * ph * ph, rd = (11 - 2.5 * j) * (1 - ph * .5);
        g.globalAlpha = a0 * (1 - ph); g.fillStyle = '#e6f2f4'; el(g, dx, dy, rd, rd * 1.2);
      }
    }
    g.restore();
  }

  /* the depth ruler: a cream paper strip with ink ticks every half metre (0 at the top, 6 M at the foot); labels on its
     right print when the rating does */
  var RUL = { x: 116, w: 46, y0: 760, y1: 1390 };
  function rulerY(m) { return RUL.y0 + (RUL.y1 - RUL.y0) * m / 6; }
  function ruler(g, la, hi, only) {
    var x = RUL.x, w = RUL.w;
    g.fillStyle = 'rgba(0,0,0,.38)'; rr(g, x + 7, RUL.y0 - 24 + 10, w, RUL.y1 - RUL.y0 + 48, 8); g.fill();
    g.fillStyle = PAPER; rr(g, x, RUL.y0 - 24, w, RUL.y1 - RUL.y0 + 48, 8); g.fill();
    rr(g, x, RUL.y0 - 24, w, RUL.y1 - RUL.y0 + 48, 8); grainIn(g, x, RUL.y0 - 24, w, RUL.y1 - RUL.y0 + 48, 9911, .8);
    g.strokeStyle = INK; g.lineCap = 'butt';
    for (var i = 0; i <= 12; i++) { var y = rulerY(i / 2), maj = i % 2 === 0; g.lineWidth = maj ? 5 : 3; g.beginPath(); g.moveTo(x + w, y); g.lineTo(x + w - (maj ? 30 : 16), y); g.stroke(); }
    prop(g, 'ruler', x, RUL.y0 - 24, x + w, RUL.y1 + 24);
    for (var m = 0; m <= 6; m++) {
      if (only && only.indexOf(m) < 0) continue;
      var lit = hi != null && hi === m, a = only ? la : m === 6 ? 1 : la;
      if (a > 0) txt(g, m === 0 ? '0' : m + ' M', x + w + 12, rulerY(m) + 2, m === 6 && !only ? 40 : 36, lit || (m === 6 && !only) ? HL : CREAM, 'left', 900, DISP, 0, a, 36, 'condensed');
    }
  }

  /* the water: a flat blue-paper body under a torn foam edge at y `wl`, a lighter band near the top, slow shimmer lines */
  function waterFill(g, wl, ct, x0, x1, a) {
    if (wl > H + 40) return;
    x0 = x0 == null ? -60 : x0; x1 = x1 == null ? W + 60 : x1;
    g.save(); if (a != null) g.globalAlpha *= a;
    var P = [];
    for (var x = x0; x <= x1 + 1; x += 24) P.push([x, wl + 7 * Math.sin(x * .021 + ct * 2.1) + 4 * Math.sin(x * .057 - ct * 1.3)]);
    g.fillStyle = WATER; g.beginPath(); P.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.lineTo(x1, H + 80); g.lineTo(x0, H + 80); g.closePath(); g.fill();
    g.fillStyle = WATER2; g.fillRect(x0, wl + 260, x1 - x0, H);
    g.strokeStyle = 'rgba(232,241,238,.16)'; g.lineWidth = 5; g.lineCap = 'round';
    for (var i = 0; i < 7; i++) { var yy = wl + 70 + i * 110, off = ((ct * (22 + i * 6) + i * 173) % 300); g.beginPath(); for (var xx = x0 - 300 + off; xx < x1; xx += 300) { g.moveTo(xx, yy); g.quadraticCurveTo(xx + 40, yy - 8, xx + 120, yy); } g.stroke(); }
    g.strokeStyle = FOAM; g.lineWidth = 10; g.lineJoin = 'round'; g.beginPath(); P.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.stroke();
    g.restore();
  }
  /* a lane rope floating on the surface: red and cream floats on a line; `x` slides it in */
  function laneRope(g, wl, ct, dx) {
    g.save(); g.translate(dx, 0);
    g.strokeStyle = 'rgba(30,30,30,.5)'; g.lineWidth = 4; g.beginPath(); g.moveTo(-40, wl - 2); g.lineTo(W + 40, wl - 2); g.stroke();
    for (var i = 0; i < 20; i++) { var x = -20 + i * 62, y = wl - 2 + 3 * Math.sin(ct * 2.4 + i * .8);
      g.fillStyle = 'rgba(0,0,0,.3)'; el(g, x + 4, y + 6, 30, 15);
      g.fillStyle = i % 3 === 2 ? CREAM : '#c9453b'; el(g, x, y, 30, 15);
      g.fillStyle = 'rgba(255,255,255,.3)'; el(g, x - 8, y - 5, 12, 4); }
    g.restore();
  }
  /* bubbles rising from (x, y) to the surface `wl` */
  function bubbles(g, x, y, wl, ct, a, n) {
    if (a <= 0 || y <= wl + 30) return;
    var r = mulberry(771); g.save(); g.globalAlpha *= a; g.strokeStyle = 'rgba(232,241,238,.75)'; g.lineWidth = 3;
    for (var i = 0; i < (n || 9); i++) { var sp = .35 + r() * .4, ph = (ct * sp + r()) % 1, yy = lerp(y, wl + 24, ph), xx = x + (r() - .5) * 90 + 14 * Math.sin(ct * 2 + i), rad = 5 + r() * 10;
      g.globalAlpha = a * (1 - seg(ph, .8, 1)); g.beginPath(); g.arc(xx, yy, rad, 0, 6.283); g.stroke(); }
    g.restore();
  }
  /* the rating tag: a cream paper luggage tag with a punched hole; IP68 · MAX 6 METERS · UP TO 30 MIN, the big ≈ 20 FT with
     OUR CONVERSION, and iPHONE 12 AND LATER · NOT SE, always together (BRIEF §3b.2) */
  var TAG = { x: 575, y: 920, w: 670, h: 296 };
  function ratingTag(g, x, y, w, h, s, pulse) {
    g.save(); g.translate(x, y); g.scale(s, s); g.translate(-w / 2, -h / 2);
    g.fillStyle = 'rgba(0,0,0,.4)'; poly(g, [[44, 8], [w, 8], [w, h + 8], [44, h + 8], [0, h * .62 + 8], [0, h * .38 + 8]]); g.fill();
    g.fillStyle = PAPER; poly(g, [[38, 0], [w - 6, 0], [w - 6, h], [38, h], [0, h * .62], [0, h * .38]]); g.fill();
    g.beginPath(); g.rect(0, 0, w, h); grainIn(g, 0, 0, w - 6, h, 9921, .8);
    g.strokeStyle = 'rgba(33,29,38,.35)'; g.lineWidth = 3; poly(g, [[38, 0], [w - 6, 0], [w - 6, h], [38, h], [0, h * .62], [0, h * .38]]); g.stroke();
    g.fillStyle = '#2b2219'; el(g, 30, h / 2, 12, 12);
    prop(g, 'rating tag', 0, 0, w - 6, h);
    var lx = 64;
    onprop(function () {
      txt(g, APPLE.ip68, lx, 46, 50, INK, 'left', 900, DISP, 0, 1, 40, 'condensed');
      font(g, 50, 900, DISP, 'condensed'); var iw = g.measureText(APPLE.ip68).width;
      txt(g, '· ' + APPLE.max6[0] + ' · ' + APPLE.max6[1], lx + iw + 14, 48, 42, INK, 'left', 900, DISP, w - lx - iw - 40, 1, 36, 'condensed');
      var pk = 1 + .06 * (pulse || 0);
      font(g, 30, 700, MONO); var cw = g.measureText(OURS.conv).width + 30, fp = 118; font(g, fp, 900, DISP, 'condensed');
      while (lx + g.measureText(OURS.ft20).width * 1.06 + 28 + cw > w - 24 && fp > 70) { fp -= 2; font(g, fp, 900, DISP, 'condensed'); }
      var fw = g.measureText(OURS.ft20).width;
      g.save(); g.translate(lx, 144); g.scale(pk, pk); txt(g, OURS.ft20, 0, 0, fp, INK, 'left', 900, DISP, 0, 1, 64, 'condensed'); g.restore();
      tag(g, OURS.conv, w - 24 - cw / 2, 152, 1, 0, 320, INK, PAPER, 30);
      g.fillStyle = HL; rr(g, lx - 14, 214, w - lx - 30, 62, 10); g.fill();
      txt(g, OURS.scope, lx, 247, 44, INK, 'left', 900, DISP, w - lx - 50, 1, 40, 'condensed');
    });
    g.restore();
  }
  /* the compact rating plate (lab): the same facts on one cream card */
  function ratingPlate(g, x0, y0, w, a, pulse30) {
    if (a <= 0) return;
    g.save(); g.globalAlpha *= a;
    var h = 214;
    sheet(g, x0, y0, x0 + w, y0 + h, 9931, PAPER, 'rating plate');
    onprop(function () {
      txt(g, APPLE.ip68 + ' · ' + APPLE.max6[0] + ' ·', x0 + 30, y0 + 42, 42, INK, 'left', 900, DISP, 420, 1, 36, 'condensed');
      font(g, 42, 900, DISP, 'condensed'); var w1 = g.measureText(APPLE.ip68 + ' · ' + APPLE.max6[0] + ' · ').width;
      var p = 1 + .1 * (pulse30 || 0);
      g.save(); g.translate(x0 + 30 + w1, y0 + 42); g.scale(p, p);
      if (pulse30 > .001) { g.save(); g.fillStyle = HL; font(g, 42, 900, DISP, 'condensed'); var w2 = g.measureText(APPLE.max6[1]).width; g.globalAlpha *= clamp(pulse30 * 2, 0, 1); rr(g, -8, -27, w2 + 16, 54, 8); g.fill(); g.restore(); }
      txt(g, APPLE.max6[1], 0, 0, 42, INK, 'left', 900, DISP, 0, 1, 36, 'condensed'); g.restore();
      txt(g, OURS.ft20, x0 + 30, y0 + 116, 78, INK, 'left', 900, DISP, 0, 1, 64, 'condensed');
      font(g, 78, 900, DISP, 'condensed'); var fw = g.measureText(OURS.ft20).width;
      tag(g, OURS.conv, x0 + 30 + fw + 30 + 130, y0 + 118, 1, 0, 300, INK, PAPER, 32);
      txt(g, OURS.scope, x0 + 30, y0 + 182, 44, INK, 'left', 900, DISP, w - 60, 1, 40, 'condensed');
    });
    g.restore();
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
  /* a 30-minute paper dial: cream disc, six ticks, an ink hand; `sweep` 0..1 inks the elapsed wedge */
  function dial30(g, x, y, r, sweep, a) {
    if (a <= 0) return;
    g.save(); g.globalAlpha *= a; g.translate(x, y);
    g.fillStyle = 'rgba(0,0,0,.35)'; el(g, 7, 10, r + 10, r + 10);
    g.fillStyle = '#2b2219'; el(g, 0, 0, r + 10, r + 10);
    g.fillStyle = PAPER; el(g, 0, 0, r, r);
    var s = clamp(sweep, 0, 1);
    if (s > 0) { g.fillStyle = HL; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r * .92, -Math.PI / 2, -Math.PI / 2 + s * 6.283); g.closePath(); g.fill(); }
    g.strokeStyle = INK; g.lineCap = 'round';
    for (var i = 0; i < 6; i++) { var an = i / 6 * 6.283; g.lineWidth = 6; g.beginPath(); g.moveTo(Math.sin(an) * r * .7, -Math.cos(an) * r * .7); g.lineTo(Math.sin(an) * r * .9, -Math.cos(an) * r * .9); g.stroke(); }
    var ha = s * 6.283; g.lineWidth = Math.max(6, r * .07); g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(ha) * r * .72, -Math.cos(ha) * r * .72); g.stroke();
    g.fillStyle = INK; el(g, 0, 0, r * .08, r * .08);
    g.fillStyle = '#2b2219'; rr(g, -14, -r - 30, 28, 22, 5); g.fill();   /* the stopwatch crown */
    prop(g, 'dial', -r - 10, -r - 30, r + 10, r + 10);
    g.restore();
  }
  /* a paper float ring (cream and red quarters) */
  function floatRing(g, x, y, r, rot) {
    g.save(); g.translate(x, y); g.rotate(rot || 0);
    g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(6, 9, r, r * .42, 0, 0, 6.283); g.ellipse(6, 9, r * .55, r * .22, 0, 0, 6.283, true); g.fill('evenodd');
    for (var q = 0; q < 4; q++) { g.fillStyle = q % 2 ? CREAM : '#c9453b'; g.beginPath(); g.ellipse(0, 0, r, r * .42, 0, q * Math.PI / 2, (q + 1) * Math.PI / 2); g.ellipse(0, 0, r * .55, r * .22, 0, (q + 1) * Math.PI / 2, q * Math.PI / 2, true); g.closePath(); g.fill(); }
    prop(g, 'float ring', -r, -r * .42, r, r * .42);
    g.restore();
  }
  /* a flat Apple chip: cream card, ink lines, an APPLE tag along its foot (strings from the APPLE block) */
  function appleChip(g, lines, x, y, a, px, sc, credit) {
    if (a <= 0) return;
    font(g, px, 900, DISP, 'condensed'); var w = 0; lines.forEach(function (L) { w = Math.max(w, g.measureText(L).width); }); w += 64;
    var lh = px * 1.1, h = lines.length * lh + 20 + 40, x0 = -w / 2, y0 = -h / 2;
    g.save(); g.translate(x, y); g.scale(sc || 1, sc || 1); g.globalAlpha *= a;
    g.fillStyle = 'rgba(0,0,0,.4)'; rr(g, x0 + 8, y0 + 11, w, h, 18); g.fill();
    g.fillStyle = CREAM; rr(g, x0, y0, w, h, 18); g.fill(); g.strokeStyle = INK; g.lineWidth = 4; rr(g, x0, y0, w, h, 18); g.stroke();
    lines.forEach(function (L, i) { txt(g, L, 0, y0 + 12 + lh * (i + .5), px, INK, 'center', 900, DISP, w - 40, 1, 36, 'condensed'); });
    tag(g, credit || APPLE.credit, 0, y0 + h - 26, 1, 0, 200, INK, CREAM, 30);
    g.restore();
  }
  /* the hook's chip: Apple's own word, two lines left, the APPLE tag on its right */
  function resistChip(g, x, y, a, sc) {
    if (a <= 0) return;
    var px = 48, lh = 52; font(g, px, 900, DISP, 'condensed');
    var lw = Math.max(g.measureText(APPLE.resist[0]).width, g.measureText(APPLE.resist[1]).width), tw2 = 140, w = lw + 56 + tw2, h = lh * 2 + 26 + 44;
    g.save(); g.translate(x, y); g.scale(sc || 1, sc || 1); g.globalAlpha *= a;
    var x0 = -w / 2, y0 = -h / 2;
    g.fillStyle = 'rgba(0,0,0,.4)'; rr(g, x0 + 8, y0 + 11, w, h, 18); g.fill();
    g.fillStyle = CREAM; rr(g, x0, y0, w, h, 18); g.fill(); g.strokeStyle = INK; g.lineWidth = 4; rr(g, x0, y0, w, h, 18); g.stroke();
    g.fillStyle = HL; rr(g, x0 + 14, y0 + lh * 2 + 18, w - 28, 44, 10); g.fill();
    prop(g, 'apple chip', x0, y0, x0 + w, y0 + h);
    onprop(function () {
      APPLE.resist.forEach(function (L, i) { txt(g, L, x0 + 28, y0 + 13 + lh * (i + .5), px, INK, 'left', 900, DISP, 0, 1, 44, 'condensed'); });
      chip(g, APPLE.credit, x0 + w - tw2 / 2 - 14, y0 + 13 + lh, { px: 36, wt: 900, st: 'condensed', bg: INK, fg: CREAM, r: 10, w: tw2 - 10 });
      txt(g, APPLE.max6[0] + ' · ' + APPLE.max6[1], x0 + 28, y0 + lh * 2 + 41, 34, INK, 'left', 900, DISP, w - 56, 1, 30, 'condensed');
    });
    /* OUR NOTE: the model scope is ours, so it rides on its own ink tag 12 px under Apple's card */
    chip(g, OURS.note + ' ' + OURS.scope, 0, y0 + h + 12 + 26, { px: 40, wt: 900, st: 'condensed', bg: INK, fg: CREAM, line: HL, lw: 3, r: 10, maxw: 680 });
    g.restore();
  }


  /* ---------- the grounds: one flat paper tone per act ---------- */
  var TTILE = [hex('#1c4a4f'), hex('#255b60'), hex('#123234')], TC = [hex('#3c2b3f'), hex('#4f3a53'), hex('#25192a')],
      TT = [hex('#1f3b31'), hex('#2a4d40'), hex('#142720')], TO = [hex('#5b4524'), hex('#6f5530'), hex('#3a2c17')],
      TD = [hex('#4a2125'), hex('#5f2d31'), hex('#2e1417')], TOL = [hex('#363d22'), hex('#47502d'), hex('#22271a')];
  var PAL = { shower: TTILE, avoid: TC, lab: TT, wear: TO, warranty: TD, check: TOL, end: TTILE };
  var STG = TTILE[2];
  /* the bathroom wall: square paper tiles with grout lines, drifting slowly sideways */
  var TILEC = null;
  function tileBg(g, ct, T) {
    if (!GRAIN) mkGrain();
    g.fillStyle = rgbs(T[0]); g.fillRect(-400, -300, W + 800, H + 600);
    var s = 128, ox = -((ct * 9) % s) - 40, r = mulberry(4711);
    if (!TILEC) { TILEC = []; for (var i = 0; i < 200; i++) TILEC.push(r()); }
    for (var row = 0; row < 17; row++) for (var col = 0; col < 11; col++) {
      var v = TILEC[(row * 11 + col) % 200], x = ox + col * s, y = -40 + row * s;
      g.fillStyle = rgbs(T[1].map(function (c) { return c * (.94 + v * .1); })); rr(g, x + 4, y + 4, s - 8, s - 8, 6); g.fill();
      g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(x + 10, y + 10, s - 30, 6);
    }
    if (!FLOORP) { var fr = mulberry(41); FLOORP = [[-60, H + 60]]; for (var fx = -60; fx <= W + 60; fx += 36) FLOORP.push([fx, 1456 + (fr() - .5) * 12]); FLOORP.push([W + 60, H + 60]); }
    g.save(); g.fillStyle = 'rgba(0,0,0,.18)'; poly(g, FLOORP); g.fill(); g.restore();
    g.drawImage(GRAIN, -150, -150);
  }

  /* =====================================================================================================
     FRAME 0 (and the end card): the phone under the spraying shower head on the tile wall, WATERPROOF? on its screen,
     SHOWER? on a tag; the blank depth ruler beside it
     ===================================================================================================== */
  var PW = 380, PH = 670;
  var F0A = { x: 372, y: 1122, rot: .03, s: .8 }, F0B = { x: 446, y: 872, rot: .02, s: .88 };
  function f0(ct) {
    /* x settles before y on the way up (and leaves after y on the way down), so the phone's corner clears SHOWER? */
    var k = seg(ct, -.3, 0), ex = ct >= 0 ? eout(seg(ct, 0, .5)) : 1 - Math.pow(k, 3), e = ct >= 0 ? eout(seg(ct, 0, .8)) : 1 - k * k;
    return { x: lerp(F0A.x, F0B.x, ex), y: lerp(F0A.y, F0B.y, e), rot: lerp(F0A.rot, F0B.rot, e), s: lerp(F0A.s, F0B.s, e) };
  }

  var HEAD0 = { x: 806, y: 704, r: 78 };
  function head0(ct) { return { x: HEAD0.x, y: HEAD0.y + 6 * Math.sin(ct * 1.3), ang: 2.62 + .06 * Math.sin(ct * 1.7) }; }
  function aimAt(p) { return { x: p.x + Math.sin(p.rot) * 40 + 30 * p.s, y: p.y - 170 * p.s }; }
  /* frame 0's set: ruler, phone, head, spray, SHOWER? */
  function f0Set(g, ct, p, strike, sprayK, tagA, bump) {
    ruler(g, 0);
    quiet(function () { phone(g, p.x, p.y, PW * p.s, PH * p.s, p.rot, { name: 'phone', draw: function (g2, S) { wpScreen(g2, S, ct, strike, { bump: bump }); } }); }, p.s < F0B.s - .001);
    var hd = head0(ct), tgt = aimAt(p);
    showerHead(g, hd.x, hd.y, HEAD0.r, hd.ang, 'shower head');
    spray(g, hd.x, hd.y, HEAD0.r, hd.ang, tgt.x, tgt.y, ct, sprayK, 1, 70 * p.s);
    if (tagA > 0) {
      g.save(); g.globalAlpha *= tagA; g.strokeStyle = 'rgba(244,237,224,.6)'; g.lineWidth = 3; g.beginPath(); g.moveTo(hd.x + 20, hd.y + 40); g.lineTo(812, 806); g.stroke(); g.restore();
      chip(g, OURS.shower, 794, 844 + 4 * Math.sin(ct * 2.2), { px: 52, wt: 900, st: "condensed", bg: CREAM, fg: INK, r: 14, rot: .02, a: tagA });
    }
  }

  /* =====================================================================================================
     SCENE 1: THE SHOWER (hook → ask). Frame 0; the search; the water line rises up the ruler and the phone sinks to its
     rated depth; the rating tag with its scope; the lane rope and SWIM?
     ===================================================================================================== */
  var SUNK = { x: 334, y: 1236, rot: -.04, s: .46 };
  function WL(t) { return lerp(2000, RUL.y0, eio(seg(t, K.rated - .1, K.ratedW + .25))); }
  function showerPhone(t) {
    var a = f0(t), u = eio(seg(t, K.rated - .05, K.about + .05));
    var land = Math.sin(Math.PI * seg(t, K.BT - .14, K.BT)) * (1 - seg(t, K.BT, K.BT + .01));
    return { x: lerp(a.x, SUNK.x, u), y: lerp(a.y, SUNK.y, u) - 14 * land + 5 * Math.sin(t * 1.4) * seg(t, K.BT, K.BT + .4), rot: lerp(a.rot, SUNK.rot, u) + .12 * Math.sin(Math.PI * u), s: lerp(a.s, SUNK.s, u), u: u };
  }
  var TY = 512, TY0 = .75, TY1 = 1.5, BARW = 820, BARPX = 46;
  function searchBar(g, t, out) {
    var sa = seg(t, TY0, TY0 + .1) * (1 - out);
    if (sa <= 0 || !LIVE.text) return;
    var x = 510, y = TY, w = BARW, h = 96, x0 = x - w / 2, y0 = y - h / 2, eo = eio(out);
    g.save(); g.translate(-140 * eo, -40 * (1 - eout(seg(t, TY0, TY0 + .25))));
    var ex = EXITING; if (sa < 1 || eo > 0 || t < TY0 + .25) EXITING = true;
    var press = Math.sin(Math.PI * seg(t, TY1 + .02, TY1 + .2));
    g.translate(x, y); g.scale(1 - .03 * press, 1 - .03 * press); g.translate(-x, -y);
    g.save(); g.globalAlpha *= sa;
    g.fillStyle = 'rgba(0,0,0,.35)'; rr(g, x0 + 8, y0 + 10, w, h, 48); g.fill();
    g.fillStyle = PAPER; rr(g, x0, y0, w, h, 48); g.fill();
    prop(g, 'search bar', x0, y0, x0 + w, y0 + h);
    g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.arc(x0 + 50, y - 6, 16, 0, 6.283); g.stroke(); g.beginPath(); g.moveTo(x0 + 62, y + 6); g.lineTo(x0 + 76, y + 20); g.stroke();
    var px = BARPX; font(g, px, 900, DISP, 'condensed');
    var k = seg(t, TY0 + .06, TY1), n = Math.round(OURS.query.length * k), done = t >= TY1;
    var nr = NOREC; if (!done) NOREC = true;
    if (n) onprop(function () { txt(g, OURS.query.slice(0, n), x0 + 92, y + 3, px, INK, 'left', 900, DISP, 0, 1, 36, 'condensed'); });
    if (!done && n > 0 && Math.floor(t * 8) % 2 === 0) { font(g, px, 900, DISP, 'condensed'); g.fillStyle = INK; g.fillRect(x0 + 96 + g.measureText(OURS.query.slice(0, n)).width, y - 26, 5, 52); }
    NOREC = nr;
    g.restore();
    EXITING = ex; g.restore();
    var ta = seg(t, TY0 + .3, TY0 + .4) * (1 - out);
    if (ta > 0) quiet(function () { g.save(); g.translate(-140 * eo, 0); tag(g, 'RE-CREATED', 200, TY - 68, ta, 0, 200, CREAM, INK, 30); g.restore(); }, ta < 1 || eo > 0);
  }
  /* once the water is off, the head swings out to the right so it never sits under the rising pool line (it swings back
     in on "Even showers") */
  function showerHd(t) { var h = head0(t), k = eio(seg(t, K.rated + .12, K.rated + .8)); return { x: h.x + 560 * k, y: h.y - 60 * k, ang: h.ang + .35 * k }; }
  function showerScene(g, t) {
    if (LAYER === 'over') return;
    var hd = showerHd(t), wl = WL(t), rope = eio(seg(t, K.ask - .1, K.swim + .25));
    if (LAYER === 'bg') {
      tileBg(g, t, TTILE); wallArm(g, hd.x, hd.y, HEAD0.r, hd.ang);
      waterFill(g, wl, t);
      if (rope > 0) laneRope(g, wl + 4, t, -1200 * (1 - rope));
      return;
    }
    var p = showerPhone(t), strike = eio(seg(t, K.wpW, wend('hook', 'waterproof.') + .05)), bump = Math.sin(Math.PI * seg(t, K.SK - .02, K.SK + .16));
    var sprayK = 1 - seg(t, K.rated - .1, K.rated + .3), tagA = 1 - seg(t, K.rated - .1, K.rated + .15);
    ruler(g, seg(tq(t), K.areR - .1, K.areR - .06), t > K.BT ? 6 : null);
    quiet(function () {
      phone(g, p.x, p.y, PW * p.s, PH * p.s, p.rot, { name: 'phone', draw: function (g2, S) { wpScreen(g2, S, t, strike, { bump: bump }); } });
    }, (p.u > 0 && p.u < 1) || p.s < F0B.s - .001 && t < 1);
    if (hd.x < W + 140) quiet(function () { showerHead(g, hd.x, hd.y, HEAD0.r, hd.ang, 'shower head'); }, hd.x > HEAD0.x + .5);
    spray(g, hd.x, hd.y, HEAD0.r, hd.ang, aimAt(p).x, aimAt(p).y, t, sprayK, 1, 70);
    /* drips from the head once the water is off */
    if (sprayK < 1) { var dr = (t * 1.3) % 1; g.fillStyle = 'rgba(228,242,246,.9)'; el(g, hd.x - 40, hd.y + 70 + dr * 260, 7, 11); }
    if (tagA > 0) quiet(function () {
      g.save(); g.globalAlpha *= tagA; g.strokeStyle = 'rgba(244,237,224,.6)'; g.lineWidth = 3; g.beginPath(); g.moveTo(hd.x + 20, hd.y + 40); g.lineTo(812, 806); g.stroke(); g.restore();
      chip(g, OURS.shower, 794, 844 + 4 * Math.sin(t * 2.2), { px: 52, wt: 900, st: "condensed", bg: CREAM, fg: INK, r: 14, rot: .02, a: tagA });
    }, tagA < 1);
    /* the water over the sinking phone: a translucent pane so it reads as under water */
    wetPhone(g, p, wl, 1);
    bubbles(g, p.x, p.y - PH * p.s / 2, wl, t, seg(t, K.about, K.about + .4), 9);
    /* the rating tag: prints whole on "20" (with its scope), on a string from the phone */
    var ta = seg(tq(t), K.areR - .1, K.areR - .06);
    if (ta > 0) {
      var land2 = eout(seg(t, K.areR - .1, K.areR + .25)), ty2 = TAG.y + 30 * (1 - land2) + 5 * Math.sin(t * 1.6);
      g.save(); g.strokeStyle = 'rgba(244,237,224,.7)'; g.lineWidth = 3; g.beginPath(); g.moveTo(p.x, p.y - PH * p.s / 2 + 8); g.quadraticCurveTo(p.x - 40, ty2 + 120, TAG.x - TAG.w / 2 + 30, ty2); g.stroke(); g.restore();
      ratingTag(g, TAG.x, ty2, TAG.w, TAG.h, 1, Math.sin(Math.PI * seg(t, K.n20, K.n20 + .3)) + Math.sin(Math.PI * seg(t, K.BT - .02, K.BT + .16)) * .6);
    }
    /* SWIM? on "swim" */
    var sa = seg(tq(t), K.BT - .04, K.BT + .04);
    if (sa > 0) chip(g, OURS.swim, 690, 1250 + 6 * Math.sin(t * 2.6), { px: 72, wt: 900, st: 'condensed', bg: CREAM, fg: INK, line: INK, lw: 5, r: 18, rot: -.05, s: lerp(1.3, 1, eout(seg(t, K.BT - .04, K.BT + .14))) * (1 + .07 * Math.sin(Math.PI * seg(t, K.swim - .02, K.swim + .3))) });
    /* the hook's chip: Apple's own word, by 0.6 s, until "rated" */
    var ca = seg(t, .5, .6), co = eio(seg(t, K.rated - .08, K.rated + .2));
    if (ca > 0 && co < 1) quiet(function () { g.save(); peelT(g, 160, 1420, co); resistChip(g, 580, 1262, ca, lerp(1.12, 1, eout(seg(t, .5, .6)))); g.restore(); }, ca < 1 || co > 0);
    searchBar(g, t, eio(seg(t, K.ask - .3, K.ask - .05)));
  }

  /* =====================================================================================================
     SCENE 2: APPLE'S LIST (avoid → spray). The clipping of Apple's avoid list; the shower head swings over the phone on
     "Even showers"; the coral EVEN SHOWERS stamp in the pause (the DM frame); the streaks speed up on "high-velocity"
     ===================================================================================================== */
  var AVP = { x: 300, y: 1112, s: .78 }, PUSH = { x: 510, y: 1400 };
  function avHead(t) { var k = eio(seg(t, K.even - .2, K.showers + .05)); return { x: lerp(1190, 768, k), y: lerp(860, 932, k) + 5 * Math.sin(t * 1.5), ang: lerp(2.6, 3.02, k), k: k }; }
  /* the camera pushes 1.0 → 1.12 on the EVEN SHOWERS thump, about a point on the floor so the set stays whole */
  function avPush(t) { return 1 + .05 * eout(seg(t, K.ST - .02, K.ST + .3)); }
  function pushT(g, p) { g.translate(PUSH.x, PUSH.y); g.scale(p, p); g.translate(-PUSH.x, -PUSH.y); }
  /* the stamp lands below the phone's screen line, tilted −7°, so the phone's top (punch-hole, struck WATERPROOF?) stays clear */
  var STP = { x: 586, y: 1244 };
  /* 11 droplets kick off the stamp's top edge on the thump and fall away (seeded, a pure function of t) */
  function ricochet(g, t) {
    var k = seg(t, K.ST, K.ST + .75); if (k <= 0 || k >= 1) return;
    var r = mulberry(9707); g.save(); g.fillStyle = '#e6f2f4';
    for (var i = 0; i < 11; i++) {
      var u = (i + r() * .6) / 11, ex0 = STP.x - 300 + 600 * u, ey0 = STP.y - 150 - Math.tan(.122) * (ex0 - STP.x);
      var vx = (u - .5) * 520 + (r() - .5) * 160, vy = -(380 + r() * 320), tt = k * .75, rd = 7 + r() * 6;
      g.globalAlpha = 1 - k * k; el(g, ex0 + vx * tt, ey0 + vy * tt + 1500 * tt * tt, rd * (1 - .4 * k), rd * 1.2 * (1 - .4 * k));
    }
    g.restore();
  }
  function avoidScene(g, t) {
    if (LAYER === 'over') return;
    var hd = avHead(t), pu = avPush(t);
    if (LAYER === 'bg') { g.save(); pushT(g, pu); paperBg(g, t, TC); wallArm(g, hd.x, hd.y, 72, hd.ang); g.restore(); return; }
    var E0 = S('avoid').t0, ex = EXITING; if (t < E0 + .05) EXITING = true;
    var fast = eio(seg(t, K.hv - .06, K.hv + .3)), shake = 2 * fast * Math.sin(t * 40);
    var py = AVP.y + 1.5 * Math.sin(t * 1.6);
    g.save(); pushT(g, pu);
    quiet(function () {
      phone(g, AVP.x + shake, py, PW * AVP.s, PH * AVP.s, 0, { name: 'phone', draw: function (g2, S2) { wpScreen(g2, S2, t, 1, { drops: 9 + Math.round(6 * hd.k) }); } });
      showerHead(g, hd.x, hd.y, 72, hd.ang, 'shower head');
    }, hd.k < 1 || (pu > 1 && pu < 1.0495));
    var burst = t >= K.ST && t < K.ST + .2 ? 2 : 1;
    spray(g, hd.x, hd.y, 72, hd.ang, AVP.x + 128, py - 130, t, seg(t, K.showers - .08, K.showers + .3), lerp(1, 2.4, fast) * burst, 46);
    /* EVEN SHOWERS (150 px) inks on its thump over the phone's lower half and holds through "high-velocity water." (the DM frame) */
    var sOut = eio(seg(t, K.lab - .62, K.lab - .44));
    if (t >= K.ST - .1 && sOut < 1) quiet(function () {
      g.save(); g.translate(STP.x, STP.y);
      var ss = 1 - .04 * Math.sin(Math.PI * seg(t, K.ST, K.ST + .14));
      g.scale(ss, ss); peelT(g, -200, 140, sOut);
      onprop(function () { stamp(g, OURS.stamp, 0, 0, t, K.ST - .1, 128, HOT, -.122); });
      g.restore();
    }, sOut > 0 || (pu > 1 && pu < 1.0495));
    ricochet(g, t);
    g.restore();
    EXITING = ex;
    /* Apple's list, laid over the top of the set: the head and the swimming row land with the card, the shower rows on "showers." */
    var rk = eout(seg(t, K.showers - .06, K.showers + .2)), ul = eio(seg(t, K.hv - .04, K.hv + .4)), r1 = seg(tq(t), E0 - .1, E0 - .04);
    var L = [
      { s: APPLE.avoidHead, a: r1 },
      { s: APPLE.avoidSwim[0], a: r1, ind: 30, dot: 1 },
      { s: APPLE.avoidSwim[1], a: r1, ind: 30 },
      { s: APPLE.avoidShower[0], a: seg(tq(t), K.showers - .04, K.showers + .04), ind: 30, dot: 1 },
      { s: APPLE.avoidShower[1], a: seg(tq(t), K.showers - .04, K.showers + .04), ind: 30, ul: [APPLE.avoidShower[1].indexOf('HIGH'), APPLE.avoidShower[1].length, ul] },
      { s: APPLE.avoidShower[2], a: seg(tq(t), K.showers - .04, K.showers + .04), ind: 30, ul: [0, 8, seg(ul, .3, 1)] },
      { s: APPLE.avoidShower[3], a: seg(tq(t), K.showers - .04, K.showers + .04), ind: 30 }
    ];
    clip2(g, 104, 446, 812, L, 36, APPLE.support, 6101, seg(t, E0 - .1, E0 + .02), 0, lerp(3, 7, rk));
  }


  /* =====================================================================================================
     SCENE 3: THE LAB AND THE POOL (lab → pool). A glass tank with the phone in it, the rating plate (its scope with it),
     a 30-minute dial; then the tank's walls fall flat and the water spreads into a pool with a lane rope and a float ring
     ===================================================================================================== */
  var TK = { x0: 196, x1: 640, y0: 716, y1: 1222 };
  function poolK(t) { return eio(seg(t, K.pool - .1, K.notP + .1)); }
  function poolWL(t) { return lerp(1500, 880, poolK(t)); }
  function labScene(g, t) {
    if (LAYER === 'over') return;
    var pk = poolK(t), pwl = poolWL(t);
    if (LAYER === 'bg') {
      paperBg(g, t, TT);
      if (pk > 0) { waterFill(g, pwl, t); laneRope(g, pwl + 4, t, -900 * (1 - eio(seg(t, K.notP - .2, K.FR)))); }
      return;
    }
    var E0 = S('lab').t0, ex = EXITING; if (t < E0 + .05) EXITING = true;
    var fall = eio(seg(t, K.DL - .05, K.notP + .05));
    /* the tank: the back pane and the water inside it */
    var wTop = TK.y0 + 70 + 6 * Math.sin(t * 1.8);
    /* a slow camera push on the tank across the act (1.0 → 1.08 about its base), handed back as the pool spreads */
    var lpush = lerp(1 + .08 * sio(seg(t, E0 - .2, K.pool - .1)), 1, pk);
    g.save(); g.translate(418, 1222); g.scale(lpush, lpush); g.translate(-418, -1222);
    if (fall < 1) {
      g.save(); g.globalAlpha *= 1 - fall;
      g.fillStyle = 'rgba(200,226,232,.10)'; g.fillRect(TK.x0, TK.y0, TK.x1 - TK.x0, TK.y1 - TK.y0);
      waterFill(g, wTop, t, TK.x0 + 8, TK.x1 - 8, .9);
      g.restore();
    }
    /* the phone: resting in the tank, then afloat in the pool */
    var lp = { x: 418, y: 1046 + 12 * Math.sin(t * 2.6), rot: .03 + .02 * Math.sin(t * 1.9), s: .46 }, pp = { x: 510, y: 1010 + 8 * Math.sin(t * 1.5), rot: .16 + .05 * Math.sin(t * 1.1), s: .5 };
    var ph = { x: lerp(lp.x, pp.x, pk), y: lerp(lp.y, pp.y, pk), rot: lerp(lp.rot, pp.rot, pk), s: lerp(lp.s, pp.s, pk) };
    quiet(function () { phone(g, ph.x, ph.y, PW * ph.s, PH * ph.s, ph.rot, { name: 'phone', draw: function (g2, S2) { wpScreen(g2, S2, t, 1, { drops: 4 }); } }); }, pk > 0 && pk < 1);
    bubbles(g, ph.x, ph.y - PH * ph.s / 2, pk > 0 ? pwl : wTop, t, 1, 6);
    /* the water over it: the tank's, then the pool's */
    if (fall < 1) { g.save(); g.globalAlpha = .34 * (1 - fall); g.fillStyle = WATER2; g.fillRect(TK.x0 + 8, wTop + 8, TK.x1 - TK.x0 - 16, TK.y1 - wTop - 16); g.restore(); }
    if (pk > 0) wetPhone(g, ph, pwl, pk);
    /* the glass walls: they fall flat outward on "not" */
    if (fall < 1) quiet(function () {
      g.save(); g.globalAlpha *= 1 - seg(fall, .6, 1);
      [[TK.x0, -1], [TK.x1, 1]].forEach(function (wv) {
        g.save(); g.translate(wv[0], TK.y1); g.rotate(wv[1] * 1.45 * fall); g.translate(-wv[0], -TK.y1);
        g.fillStyle = 'rgba(214,236,240,.3)'; g.fillRect(wv[0] - 9, TK.y0, 18, TK.y1 - TK.y0);
        g.strokeStyle = 'rgba(244,237,224,.85)'; g.lineWidth = 5; g.strokeRect(wv[0] - 9, TK.y0, 18, TK.y1 - TK.y0);
        prop(g, 'tank wall', wv[0] - 9, TK.y0, wv[0] + 9, TK.y1);
        g.restore();
      });
      g.fillStyle = '#d9d3c4'; rr(g, TK.x0 - 22, TK.y1 - 4, TK.x1 - TK.x0 + 44, 30, 8); g.fill();
      g.strokeStyle = 'rgba(244,237,224,.7)'; g.lineWidth = 4; g.beginPath(); g.moveTo(TK.x0 - 14, TK.y0); g.lineTo(TK.x1 + 14, TK.y0); g.stroke();
      prop(g, 'tank base', TK.x0 - 22, TK.y1 - 4, TK.x1 + 22, TK.y1 + 26);
      g.restore();
    }, fall > 0);
    g.restore();
    EXITING = ex;
    /* the rating plate on "rating?" (lands on the slap), the 30-minute dial; both peel as the pool spreads */
    var pOut = eio(seg(t, K.pool - .2, K.pool + .06)), ra = seg(tq(t), E0 - .36, E0 - .3);
    if (ra > 0 && pOut < 1) quiet(function () {
      g.save(); peelT(g, 110, 670, pOut); var pk2 = 1 + .03 * Math.sin(Math.PI * seg(t, K.RG - .02, K.RG + .16)); g.translate(510, 560); g.scale(pk2, pk2); g.translate(-510, -560);
      ratingPlate(g, 104, 452, 812, 1, Math.sin(Math.PI * seg(t, K.m30 - .04, K.minutes + .3)));
      g.restore();
    }, ra < 1 || pOut > 0);
    var da = seg(t, E0 - .1, E0 + .05);
    if (pOut < 1) quiet(function () {
      g.save(); peelT(g, 700, 1100, pOut);
      dial30(g, 790, 880, 104, eio(seg(t, K.up - .04, wend('lab', 'minutes,'))), da);
      txt(g, OURS.min30, 790, 1052, 52, CREAM, 'center', 900, DISP, 0, seg(tq(t), K.m30 - .04, K.m30 + .04), 40, 'condensed');
      g.restore();
    }, da < 1 || pOut > 0);
    /* Apple's lab line on "controlled", kept through the pool line */
    var qa = seg(t, E0 - .1, E0 + .02), qo = eio(seg(t, K.DL - .12, K.DL + .1));   /* peels as the tank walls let go: it never captions the pool */
    if (qa > 0 && qo < 1) clip2(g, 104, 1250, 812, [{ s: APPLE.lab[0] }, { s: APPLE.lab[1] }], 40, APPLE.support, 6201, qa, qo);
    /* the pool: NOT A CONTROLLED LAB on "not", the float ring lands on the pop */
    card(g, OURS.notLab, 510, 640, t, K.pool, null, 72, 800, K.FR, true);
    var fr = eout(seg(t, K.notP - .1, K.FR));
    if (fr > 0) quiet(function () { floatRing(g, lerp(1100, 778, fr), pwl - 6 + 6 * Math.sin(t * 2.3) - 40 * Math.sin(Math.PI * fr), 104, .06 * Math.sin(t * 1.4)); }, fr < 1);
  }

  /* =====================================================================================================
     SCENE 4: NORMAL WEAR (wear). The phone with its cream seal; a RESISTANCE gauge that never drops: on "might" a dashed
     ghost level and a dashed arrow labeled MIGHT; Apple's whole A8 sentence; NORMAL WEAR
     ===================================================================================================== */
  var GA = { x0: 590, x1: 720, y0: 808, y1: 1236 };
  function wearScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t, TO); return; }
    var E0 = S('wear').t0;
    var sealP = Math.sin(Math.PI * seg(t, K.wear - .02, K.wear + .4)) + Math.sin(Math.PI * seg(t, K.perm - .02, K.perm + .4)) * .6;
    /* the gauge IS the seal: a cream gasket round the phone's edge, filled to the rated level; it never drops. On "might"
       a dashed ghost level and a dashed arrow (MIGHT), never a solid drop, no cracks */
    var cx = 360 + 6 * Math.sin(t * .9), cy = 1060 + 10 * Math.sin(t * 1.4), rot = .03 * Math.sin(t * 1.1);
    var w = PW * .72, h = PH * .72, gp = 8, th = 26 + 6 * sealP, ox = w / 2 + gp + th, oy = h / 2 + gp + th, HH = 2 * oy;
    var lvl = .9, gl = .58, ly = function (k) { return oy - HH * k; };
    g.save(); g.translate(cx, cy); g.rotate(rot);
    g.fillStyle = 'rgba(0,0,0,.4)'; rr(g, -ox + 9, -oy + 12, 2 * ox, 2 * oy, 46); g.fill();
    function ring() { g.beginPath(); g.roundRect(-ox, -oy, 2 * ox, 2 * oy, 46); g.roundRect(-ox + th, -oy + th, 2 * (ox - th), 2 * (oy - th), 30); }
    ring(); g.fillStyle = '#2b2219'; g.fill('evenodd');
    g.save(); ring(); g.clip('evenodd'); g.fillStyle = CREAM; g.fillRect(-ox - 10, ly(lvl), 2 * ox + 20, HH);
    g.strokeStyle = 'rgba(33,29,38,.4)'; g.lineWidth = 4; g.beginPath();
    for (var sx = -ox; sx <= ox; sx += 8) { var sy = ly(lvl) + 6 * Math.sin(sx * .05 - t * 5); if (sx === -ox) g.moveTo(sx, sy); else g.lineTo(sx, sy); }
    g.stroke(); g.restore();
    g.strokeStyle = INK; g.lineWidth = 4; ring(); g.stroke();
    prop(g, 'seal gauge', -ox, -oy, ox, oy);
    phone(g, 0, 0, w, h, 0, { name: 'phone', draw: function (g2, S2) { wpScreen(g2, S2, t, 1, { drops: 3 }); } });
    var mg = seg(tq(t), K.SE - .04, K.SE + .04), dk = eio(seg(t, K.might, K.might + .45)), gd = eio(seg(t, K.might, K.might + .3)), gs = 40 * eio(seg(t, K.might + .1, K.might + .9));
    var gy = ly(gl) + gs;
    if (gd > 0) {
      g.save(); g.setLineDash([18, 12]); g.lineDashOffset = -t * 90; g.strokeStyle = HL; g.lineWidth = 7;
      g.beginPath(); g.moveTo(-ox - 22, gy); g.lineTo(lerp(-ox - 22, ox + 22, gd), gy); g.stroke();
      var ax = ox + 30, ay0 = ly(lvl) + 6, ay1 = lerp(ay0, gy - 14, dk);
      g.beginPath(); g.moveTo(ax, ay0); g.lineTo(ax, ay1); g.stroke(); g.setLineDash([]);
      if (dk > .9) { g.beginPath(); g.moveTo(ax - 14, ay1 - 16); g.lineTo(ax, ay1); g.lineTo(ax + 14, ay1 - 16); g.stroke(); }
      g.restore();
    }
    g.restore();
    if (mg > 0) chip(g, OURS.might, 680, cy + ly(gl) + gs + 7 * Math.sin(t * 2.3), { px: 54, wt: 900, st: 'condensed', line: HL, lw: 4, fg: HL, bg: 'rgba(33,29,38,.9)', r: 12, a: mg, s: lerp(1.25, 1, eout(seg(t, K.SE - .04, K.SE + .14))) * (1 + .06 * Math.sin(Math.PI * seg(t, K.might - .02, K.might + .25))) });
    txt(g, OURS.resistance, 588, 872, 54, CREAM, 'left', 900, DISP, 320, seg(tq(t), K.wear - .04, K.wear + .04), 48, 'condensed');
    /* NORMAL WEAR prints from "either" and knocks on the hit */
    card(g, OURS.wear, 510, 1392, t, K.either, null, 54, 420, K.NW, true);
    /* Apple's whole sentence (A8); MIGHT DECREASE gets an ink underline on "might" */
    var ul = eio(seg(t, K.might - .04, K.might + .5));
    clip2(g, 104, 452, 812, [
      { s: APPLE.wear[0] }, { s: APPLE.wear[1] },
      { s: APPLE.wear[2], ul: [APPLE.wear[2].indexOf('MIGHT'), APPLE.wear[2].indexOf(' AS'), ul] }, { s: APPLE.wear[3] }
    ], 40, APPLE.support, 6301, seg(t, E0 - .1, E0 + .02), 0);
  }


  /* =====================================================================================================
     SCENE 5: THE WARRANTY (warranty). The paper warranty card scoped to the US; clause (d) lights on "liquid"; Apple's
     whole A9 sentence; the AppleCare fine print; a drop falls onto the phone lying in a puddle
     ===================================================================================================== */
  /* the water creeps up the floor from "liquid" to the thump: the act's own water line */
  function warrWL(t) { return lerp(1520, 1186, eio(seg(t, K.liquid - .3, K.WT + .1))); }
  function warrantyScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t, TD); waterFill(g, warrWL(t), t); return; }
    var E0 = S('warranty').t0, ex = EXITING;
    var bump = Math.sin(Math.PI * seg(t, K.WT - .02, K.WT + .18)), push = 1 + .08 * eout(seg(t, K.WT - .02, K.WT + .3)), wl = warrWL(t);
    /* the card: pushes 1.0 → 1.08 on the thump and holds */
    g.save(); g.translate(510, 652); g.scale(push, push); g.translate(-510, -652 - 3 * Math.sin(t * 1.3));
    sheet(g, 140, 452, 880, 852, 7101, PAPER, 'warranty card');
    onprop(function () {
      txt(g, APPLE.warrantyTitle, 166, 508, 50, INK, 'left', 900, DISP, 690, 1, 40, 'condensed');
      chip(g, OURS.us, 166 + 290, 584, { px: 44, wt: 900, st: 'condensed', bg: HL, fg: INK, r: 10, maxw: 580, s: 1 + .05 * Math.sin(Math.PI * seg(t, K.oneYear - .02, K.oneYear + .3)) });
      g.fillStyle = 'rgba(33,29,38,.25)'; g.fillRect(166, 640, 690, 4);
      txt(g, APPLE.notApply, 166, 690, 42, INK, 'left', 900, DISP, 690, 1, 36, 'condensed');
      var hl = eio(seg(t, K.liquid - .04, K.liquid + .2));
      font(g, 60, 900, DISP, 'condensed'); var pre = '(d) … ', pw = g.measureText(pre).width, lw2 = g.measureText('LIQUID CONTACT').width;
      if (hl > 0) { g.fillStyle = HL; rr(g, 166 + pw - 10, 762 - 36, (lw2 + 20) * hl, 70, 10); g.fill(); }
      txt(g, APPLE.clauseD, 166, 764, 60, INK, 'left', 900, DISP, 690, 1, 40, 'condensed');
      txt(g, 'APPLE · US', 856, 818, 30, '#5d564c', 'right', 800, DISP, 0, 1, 30, 'condensed');
    });
    g.restore();
    EXITING = ex;
    /* the phone lies on the floor; a drop falls on the thump and the phone sinks 60 px into the water that crept up */
    var sink = eout(seg(t, K.WT, K.WT + .35)), PX = 306, PY = 1066 + 60 * sink - 8 * bump;
    var ph = { x: PX, y: PY, rot: -1.5 + .03 * Math.sin(t * 1.2), s: .58 };
    phone(g, ph.x, ph.y, PW * ph.s, PH * ph.s, ph.rot, { name: 'phone', draw: function (g2, S2) { wpScreen(g2, S2, t, 1, { drops: 5 }); } });
    wetPhone(g, ph, wl, 1);
    g.strokeStyle = 'rgba(232,241,238,.6)'; g.lineWidth = 5; var rp = seg(t, K.WT, K.WT + .8);
    if (rp > 0 && rp < 1) { g.save(); g.globalAlpha = 1 - rp; g.beginPath(); g.ellipse(PX, wl + 6, 150 + 150 * rp, 18 + 16 * rp, 0, 0, 6.283); g.stroke(); g.restore(); }
    var df = seg(t, K.WT - .3, K.WT);
    if (df > 0 && df < 1) { var dy = lerp(880, PY - 110, df * df), dd = 20; g.fillStyle = 'rgba(200,230,238,.95)'; g.beginPath(); g.moveTo(PX + 40, dy - dd * 2.2); g.quadraticCurveTo(PX + 40 + dd * 1.2, dy - dd * .2, PX + 40, dy + dd); g.quadraticCurveTo(PX + 40 - dd * 1.2, dy - dd * .2, PX + 40, dy - dd * 2.2); g.fill(); }
    /* Apple's sentence (A9), whole, on "warranty" */
    var qa = seg(t, K.warranty - .12, K.warranty);
    if (qa > 0) clip2(g, 520, 890, 396, APPLE.notCovered.map(function (s) { return { s: s }; }), 40, APPLE.support, 7201, qa, 0);
    /* the AppleCare fine print, on "one-year" */
    var fa = seg(tq(t), K.warranty - .04, K.warranty + .04), fo = eio(seg(t, S('check').t0 - S('check').tw - .26, S('check').t0 - S('check').tw + .02));
    if (fa > 0 && fo < 1) {
      g.save(); var exf = EXITING; if (fo > 0) EXITING = true; peelT(g, 110, 1416, fo); g.globalAlpha *= fa;
      g.fillStyle = 'rgba(16,22,28,.92)'; rr(g, 110, 1266, 368, 150, 14); g.fill(); g.strokeStyle = CREAM; g.lineWidth = 3; rr(g, 110, 1266, 368, 150, 14); g.stroke();
      APPLE.appleCare.forEach(function (s, i) { txt(g, s, 130, 1304 + i * 40, 34, CREAM, 'left', 800, DISP, 330, 1, 30, 'condensed'); });
      g.restore(); EXITING = exf;
    }
  }


  /* =====================================================================================================
     SCENE 6: CHECK YOURS (check → older). The re-created depth table, titled with Apple's page title; rows print on their
     words; on "older" the 1 M row lights and IP67 · MAX 1 METER · UP TO 30 MIN · APPLE
     ===================================================================================================== */
  var TB = { x0: 344, x1: 916, y0: 504, rows: 694, rh: 124 };
  /* the check act's ruler: a wider strip with its depths printed on the strip itself, so the phone (24 px right of the ticks)
     never covers a label */
  var CR = { x: 96, w: 84 };
  function checkRuler(g, hi) {
    var x = CR.x, w = CR.w, y0 = RUL.y0 - 24, hh = RUL.y1 - RUL.y0 + 48;
    g.fillStyle = 'rgba(0,0,0,.38)'; rr(g, x + 7, y0 + 10, w, hh, 8); g.fill();
    g.fillStyle = PAPER; rr(g, x, y0, w, hh, 8); g.fill(); grainIn(g, x, y0, w, hh, 9911, .8);
    g.strokeStyle = INK; g.lineCap = 'butt';
    for (var i = 0; i <= 12; i++) { var y = rulerY(i / 2), maj = i % 2 === 0; g.lineWidth = maj ? 5 : 3; g.beginPath(); g.moveTo(x + w, y); g.lineTo(x + w - (maj ? 24 : 12), y); g.stroke(); }
    prop(g, 'ruler', x, y0, x + w, y0 + hh);
    onprop(function () { [1, 2, 4, 6].forEach(function (m) {
      var lit = hi === m;
      if (lit) { g.fillStyle = HL; rr(g, x + 3, rulerY(m) - 20, w - 30, 40, 6); g.fill(); }
      txt(g, m + 'M', x + 8, rulerY(m) + 2, 32, INK, 'left', 900, DISP, w - 34, 1, 30, 'condensed');
    }); });
  }
  /* the depth the small phone sits at on the ruler: 0 → 6 M on "rating", up to 1 M on "older" */
  function chkDepth(t) { return lerp(lerp(0, 6, eio(seg(t, K.ratingC - .1, K.ratingC + .5))), 1, eio(seg(t, K.olderW - .1, K.n3))); }
  function checkScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t, TOL); waterFill(g, RUL.y0, t); return; }
    var E0 = S('check').t0, ex = EXITING; if (t < E0 + .05) EXITING = true;
    var y1 = TB.rows + TB.rh * 4 + 64, drift = 3 * Math.sin(t * 1.2), lit = eio(seg(t, K.olderW - .04, K.olderW + .2)), d = chkDepth(t);
    /* the ruler returns on the left with the table's four depths; a small phone slides along it */
    checkRuler(g, lit > .5 ? 1 : d > 5.5 ? 6 : null);
    var mp = { x: CR.x + CR.w + 24 + PW * .32 / 2, y: rulerY(d) - PH * .32 / 2 + 8 + 4 * Math.sin(t * 2), rot: .04 * Math.sin(t * 1.7), s: .32 };
    /* a pointer from the phone's foot to its depth on the ticks */
    g.strokeStyle = HL; g.lineWidth = 5; g.beginPath(); g.moveTo(CR.x + CR.w + 4, rulerY(d) + 4 * Math.sin(t * 2)); g.lineTo(CR.x + CR.w + 22, rulerY(d) + 4 * Math.sin(t * 2)); g.stroke();
    phone(g, mp.x, mp.y, PW * mp.s, PH * mp.s, mp.rot, { name: 'phone', draw: function (g2, S2) { g2.fillStyle = '#efe8da'; g2.fillRect(S2.x, S2.y, S2.w, S2.h); } });
    /* the rise to 1 M trails bubbles; when it settles a ring opens on the surface above it and drops kick up */
    var rb = seg(t, K.olderW - .1, K.n3 + .6);
    if (rb > 0 && rb < 1) { var br = mulberry(5150); g.fillStyle = 'rgba(232,241,238,.85)'; for (var bi = 0; bi < 8; bi++) { var bp = (rb * 1.6 + br()) % 1, bx = mp.x - 40 + 80 * br() + 8 * Math.sin(t * 6 + bi), by = lerp(mp.y - 60, RUL.y0 + 10, bp); g.globalAlpha = 1 - bp * .6; el(g, bx, by, 6 + 5 * br(), 6 + 5 * br()); } g.globalAlpha = 1; }
    var sp2 = seg(t, K.n3, K.n3 + .7);
    if (sp2 > 0 && sp2 < 1) {
      g.save(); g.globalAlpha = 1 - sp2; g.strokeStyle = FOAM; g.lineWidth = 5; g.beginPath(); g.ellipse(mp.x, RUL.y0 + 4, 40 + 110 * sp2, 10 + 10 * sp2, 0, 0, 6.283); g.stroke();
      g.fillStyle = FOAM; var sr = mulberry(5151); for (var si = 0; si < 7; si++) { var vx = (sr() - .5) * 360, vy = -(260 + 260 * sr()), tt = sp2 * .7; el(g, mp.x + vx * tt, RUL.y0 + vy * tt + 1400 * tt * tt, 6, 8); }
      g.restore();
    }
    g.save(); g.translate(0, drift);
    sheet(g, TB.x0, TB.y0, TB.x1, y1, 8101, PAPER, 'table');
    g.fillStyle = '#2c3340'; g.fillRect(TB.x0 + 6, TB.y0 + 6, TB.x1 - TB.x0 - 12, 120);
    onprop(function () {
      APPLE.title.forEach(function (s, i) { txt(g, s, TB.x0 + 26, TB.y0 + 42 + i * 46, 40, CREAM, 'left', 900, DISP, TB.x1 - TB.x0 - 52, 1, 34, 'condensed'); });
      txt(g, OURS.all30, TB.x0 + 26, TB.y0 + 158, 36, INK, 'left', 900, DISP, 300, 1, 34, 'condensed');
      txt(g, OURS.ftConv, TB.x0 + 26, y1 - 32, 34, INK, 'left', 900, DISP, 290, 1, 32, 'condensed');
      ROWS.forEach(function (R, i) {
        var y = TB.rows + i * TB.rh, on = i === 3 ? lit : 0, dim = i === 3 ? 0 : .42 * lit;
        g.fillStyle = on > 0 ? mixc(hex('#fbf7ef'), hex(HL), on) : '#fbf7ef'; rr(g, TB.x0 + 16, y, TB.x1 - TB.x0 - 32, TB.rh - 14, 14); g.fill();
        g.strokeStyle = 'rgba(33,29,38,.25)'; g.lineWidth = 3; rr(g, TB.x0 + 16, y, TB.x1 - TB.x0 - 32, TB.rh - 14, 14); g.stroke();
        var cy = y + (TB.rh - 14) / 2, p3 = i === 3 ? 1 + .1 * Math.sin(Math.PI * seg(t, K.n3 - .04, K.n3 + .3)) : 1;
        txt(g, R.m, TB.x0 + 36, cy - 22, 54, INK, 'left', 900, DISP, 0, 1, 54, 'condensed');
        g.save(); g.translate(TB.x0 + 128, cy - 20); g.scale(p3, p3); txt(g, R.ft, 0, 0, 44, INK, 'left', 900, DISP, 0, 1, 40, 'condensed'); g.restore();
        txt(g, R.ip, TB.x1 - 34, cy - 22, 34, '#5d564c', 'right', 900, DISP, 0, 1, 34, 'condensed');
        txt(g, R.models, TB.x0 + 36, cy + 28, 36, INK, 'left', 900, DISP, TB.x1 - TB.x0 - 80, 1, 32, 'condensed');
        if (dim > 0) { g.fillStyle = 'rgba(243,236,223,' + dim.toFixed(3) + ')'; rr(g, TB.x0 + 16, y, TB.x1 - TB.x0 - 32, TB.rh - 14, 14); g.fill(); }
      });
      /* a hand-drawn ink circle closes round ≈ 3 FT on the knock */
      var ck = eio(seg(t, K.n3 + .1, K.OL));
      if (ck > 0) { var cy3 = TB.rows + 3 * TB.rh + (TB.rh - 14) / 2 - 20, fw = tw(g, ROWS[3].ft, 44); g.strokeStyle = INK; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); for (var s2 = 0; s2 <= 40 * ck; s2++) { var an = -1.9 + s2 / 40 * 6.6, rr3 = 1 + .04 * Math.sin(an * 3); g.lineTo(TB.x0 + 128 + fw / 2 + Math.cos(an) * (fw / 2 + 22) * rr3, cy3 + Math.sin(an) * 36 * rr3); } g.stroke(); }
      tag(g, 'RE-CREATED', TB.x1 - 122, y1 - 32, 1, 0, 230, INK, PAPER, 34);
    });
    g.restore();
    EXITING = ex;
    /* NOW on the table's corner, ticks on the click */
    card(g, OURS.now, 832, 466, t, E0, null, 52, 180, K.CK, true);
    /* IP67 · MAX 1 METER · UP TO 30 MIN · APPLE, on "Some" */
    var ia = seg(t, K.older - .12, K.older + .04);
    if (ia > 0) quiet(function () { onprop(function () { appleChip(g, APPLE.ip67, 560, 1348, 1, 44, lerp(1.12, 1, eout(ia)) * (1 + .04 * Math.sin(Math.PI * seg(t, K.OL - .02, K.OL + .16)))); }); }, ia < 1);
  }


  /* ---------- the closing row: YES / NO (both cream, neither hinted) from the end line, YES tapped on the slap; they lift
     0.24 s before the loop so the cut into frame 0 is clean ---------- */
  function yesNo(g, t) {
    var o = eio(seg(t, TEND - .24, TEND - .16));
    var a = seg(t, K.end + .2, K.end + .34);
    if (a <= 0 || o >= 1) return;
    [['YES', 816, 954], ['NO', 816, 1094]].forEach(function (c, i) {
      var tap = i === 0 && t >= K.YN - .02 ? 1 - seg(t, K.YN, K.YN + .133) : 0;
      quiet(function () { onprop(function () { chip(g, c[0], c[1] + 4 * Math.sin(t * 3.6 + i * 2), c[2] + 60 * o, { px: 84, wt: 900, bg: BG, line: CREAM, lw: 6, fg: CREAM, w: 186, h: 126, r: 34, a: a * (1 - o), s: lerp(1.15, 1, eout(a)) * (1 - .08 * tap), st: 'condensed' }); }); }, a < 1 || o > 0);
    });
  }

  /* =====================================================================================================
     THE END CARD: frame 0 again (the tile wall, the phone, the shower, SHOWER?) — ct < 0 runs the same lines backwards,
     so the cut into frame 0 has no bump. Apple's word comes back on "water resistant", the strike lands again, YES / NO
     ===================================================================================================== */
  function endScene(g, t) {
    if (LAYER === 'over') return;
    var ct = t - TEND, hd = head0(ct);
    if (LAYER === 'bg') { tileBg(g, ct, TTILE); wallArm(g, hd.x, hd.y, HEAD0.r, hd.ang); return; }
    var lift = eio(seg(t, TEND - .24, TEND - .16));
    var strike = eio(seg(t, K.resistant - .1, K.ER)) * (1 - lift), bump = Math.sin(Math.PI * seg(t, K.ER - .02, K.ER + .16));
    f0Set(g, ct, f0(ct), strike, 1, 1, bump);
    var ca = seg(t, K.waterE - .1, K.waterE);
    if (ca > 0 && lift < 1) quiet(function () { g.save(); g.translate(0, 60 * lift); resistChip(g, 580, 1262, ca * (1 - lift), lerp(1.12, 1, eout(ca))); g.restore(); }, ca < 1 || lift > 0);
  }
  /* ---------- captions ---------- */
  var CAPGROUPS = { hook: [[2, 2]], rated: [[4], [3, 3]], ask: [[3, 3]], avoid: [[4], [2]], spray: [[4, 3]], lab: [[3], [4, 4]], pool: [[3, 4]], wear: [[2, 2], [3, 3]], warranty: [[4, 4]], check: [[3, 4]], older: [[3], [3, 3]], end: [[3], [4, 2]] };
  var CAPS = [];
  VO.lines.forEach(function (l) {
    var G = CAPGROUPS[l.id]; if (!G) return; var i = 0;
    G.forEach(function (card0) { var n = card0.reduce(function (a, b) { return a + b; }, 0), ws = l.words.slice(i, i + n); i += n; CAPS.push({ t0: ws[0].t0, t1: ws[ws.length - 1].t1, words: ws, split: card0 }); });
    if (i !== l.words.length) throw new Error('caption groups for ' + l.id + ' cover ' + i + ' of ' + l.words.length + ' words');
  });
  var STRESS = [['hook', 'waterproof.'], ['rated', '20'], ['ask', 'swim'], ['avoid', 'avoid'], ['avoid', 'showers.'], ['spray', 'high-velocity'], ['lab', '30'], ['lab', 'lab.'], ['pool', 'pool'], ['wear', 'permanent,'], ['wear', 'might'], ['warranty', 'liquid'], ['check', 'model\'s'], ['older', '3'], ['end', 'shower']]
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
  var NOISE, SCENES = { showerScene: showerScene, avoidScene: avoidScene, labScene: labScene, wearScene: wearScene, warrantyScene: warrantyScene, checkScene: checkScene, endScene: endScene };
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
  /* the native move: the water line sweeps the frame (one axis only). The band below the crest is the outgoing act's
     paper, lightened, with a cream foam edge; `dir` 1 rises (the next act under it), -1 drains (the end card above it) */
  function waterBand(g, wy, t, T, dir) {
    var n = 46, P = [], bh = 230;
    for (var i = 0; i <= n; i++) { var x = -40 + (W + 80) * i / n; P.push([x, wy + 10 * Math.sin(x * .018 + t * 3) + 5 * Math.sin(x * .051 - t * 2)]); }
    var y2 = dir > 0 ? bh : -bh;
    function body(off) { g.beginPath(); P.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1] + off); else g.moveTo(p[0], p[1] + off); }); for (var k = P.length - 1; k >= 0; k--) g.lineTo(P[k][0], wy + y2 + off); g.closePath(); }
    g.fillStyle = 'rgba(0,0,0,.4)'; body(dir > 0 ? -18 : 18); g.fill();
    g.fillStyle = rgbs(T[0].map(function (v) { return Math.min(255, v * 1.35 + 18); })); body(0); g.fill();
    body(0); g.save(); g.clip(); grainIn(g, 0, Math.min(wy, wy + y2) - 20, W, bh + 40, 4402, 1.3);
    g.strokeStyle = 'rgba(232,241,238,.22)'; g.lineWidth = 5; g.lineCap = 'round';
    for (var s = 0; s < 3; s++) { var yy = wy + (dir > 0 ? 1 : -1) * (60 + s * 55), off = (t * 140 + s * 120) % 260; g.beginPath(); for (var xx = -260 + off; xx < W; xx += 260) { g.moveTo(xx, yy); g.quadraticCurveTo(xx + 50, yy - 8, xx + 140, yy); } g.stroke(); }
    g.restore();
    g.strokeStyle = FOAM; g.lineWidth = 12; g.lineJoin = 'round'; g.beginPath(); P.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.stroke();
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
      bgLayer(g, function (l) { waterBand(l, wy, t, T0, dir); });
      EXITING = false; NOREC = nr;
    } else fullScene(g, Sc, t);
    g.save(); safeClip(g); yesNo(g, t); g.restore();
    if (POSTERMODE) posterTitle(g);
    else if (LIVE.text) captions(g, t, 1);
    if (LIVE.grain && NOISE) { g.globalAlpha = .05; g.globalCompositeOperation = 'overlay'; var o = Math.floor((t > TEND - 1 / 30 ? t - TEND + 1 / 30 : t) * 24) * 37 % 256; g.fillStyle = g.createPattern(NOISE, 'repeat'); g.translate(-o, -o); g.fillRect(o, o, W, H); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  }
  var POSTERMODE = false, EDGE_T = null;
  var POSTERPX = [];
  /* the poster carries its source: Apple's own support page */
  function posterTitle(g) {
    g.save(); g.textBaseline = 'alphabetic'; g.textAlign = 'center';
    function fit(str, px, wst, maxw) { font(g, px, 800, DISP, wst); while (g.measureText(str).width > maxw && px > 34) { px -= 1; font(g, px, 800, DISP, wst); } return px; }
    var a = 'Is your iPhone waterproof?', ap = fit(a, 60, 'semi-expanded', 800);
    g.fillStyle = CREAM; g.fillText(a, CX, 352);
    var b = 'Apple says avoid swimming, even showers.', bp = fit(b, 56, 'condensed', 800);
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
  var GAIN = { sk: 0.007305, bt: 0.02497, sw: 0.007921, av: 0.02905, st: 0.005456, rg: 0.01944, dl: 0.009486, fr: 0.009884, se: 0.02743, nw: 0.009278, wt: 0.00552, ck: 0.008552, ol: 0.00983, er: 0.02774, yn: 0.008785 };   /* levelled to ≈ −16 dB on rmsgate's sliding 50 ms RMS (≈ −19 dB on the jury's meter) with duck.smr_db 33; re-measure after any change to the hits or the mix */   /* relative only: render.mjs peak-normalizes the stem; voiceover.py sets the voice from duck.smr_db against the room bed */
  var TYPE = { sk: 'slap', bt: 'knock', sw: 'slap', av: 'tick', st: 'thump', rg: 'slap', dl: 'click', fr: 'pop', se: 'tick', nw: 'knock', wt: 'thump', ck: 'click', ol: 'knock', er: 'tick', yn: 'slap' };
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
      if (e.id === 'dl' || e.id === 'ck') osc('triangle', 210, e.t, e.t + .06, 1, [[e.t, 0], [e.t + .003, .55 * e.g], [e.t + .055, 0]], .03);   /* a switch / shackle's low body, inside its 0.06 s */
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
  var ROOM = .00057;   /* the room bed is the voice's reference (duck.smr_db 28.1): the two thumps (st, wt) sit near −18.5 dB on the jury meter, slaps/knocks/pops near −20, ticks/clicks near −22, all ≥ 3 dB under the voice */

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
  var HOLD = { t0: K.ST, t1: K.lab };
  SC.forEach(function (s, i) { s.t1 = i + 1 < SC.length ? SC[i + 1].t0 : DUR; });
  SHOTS = SC.map(function (s) { return { id: s.id, name: s.name, t0: s.t0, t1: s.t1 }; });
  window.FILM = { POSTERPX: function () { return POSTERPX; }, bare: function () { ctx.setTransform(1, 0, 0, 1, 0, 0); stage(ctx); }, W: W, H: H, DUR: DUR, TEND: TEND, POSTER: Math.round((K.ST + .6) * 30) / 30 + 1 / 60, SLUG: 'waterproof', SHOTS: SHOTS, init: init, render: render, frame: frame, LIVE: LIVE, K: K, GT: GT, HOLD: HOLD, SC: SC, CAPMIN: function () { return CAPMIN; } };
  window.BOUNDS_RUN = function (step) {
    BOUNDS = []; var out = {};
    for (var t = 0; t <= DUR + 1e-6; t += step || 1 / 15) { CURT = t; POSTERMODE = false; frame(ctx, t); }
    BOUNDS.forEach(function (b) { var o = out[b.text] || (out[b.text] = { text: b.text, from: b.t, to: b.t, x0: b.x0, x1: b.x1, y1: b.y1, n: 0 }); o.to = b.t; o.n++; o.x0 = Math.min(o.x0, b.x0); o.x1 = Math.max(o.x1, b.x1); o.y1 = Math.max(o.y1, b.y1); });
    BOUNDS = null; return Object.keys(out).map(function (k) { return out[k]; });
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
