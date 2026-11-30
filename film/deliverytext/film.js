/* "USPS didn't send you that text." — Factory #45 (deliverytext) on Tech, explained, after ../waterproof/ (#44).
   A vertical explainer written in code, narrated first and cut to the voice: every visual beat is keyed to a word time
   from vo/vo.js (window.VO, written by tools/voiceover.py) with at(id, word). Pure function of t.
   Contract: window.FILM, DUR, render(t), READY, EV, TEXTS(t), SCORE(ctx).
   All cut paper, no people (no hands, no fingers, no family drawn): one generic phone (round punch-hole, no logo) holding
   a made-up scam text (sender +1 (202) 555-0147, link usps-redeliver.example: both reserved fictional ranges), a
   cardboard box, a December calendar page, a paper magnifier, a fake checkout page, two side-by-side text cards
   (FAKE / REAL from 28777), a paper keypad and two equal generic phones. The native move: the blue link strip that won't
   stay down (it lifts, curls, flaps, is struck out, then smooths flat for the loop); every scene change is a torn paper
   strip with the link's blue edge sweeping up the frame. Props stay whole inside x 92–928, y 302–1428. */
(function () {
  'use strict';
  var W = 1080, H = 1920, VO = window.VO, DUR = VO.dur, CX = 510;
  var BG = '#121821', CREAM = '#f4ede0', HOT = '#ff5b3d';
  var PAPER = '#f3ecdf', INK = '#211d26', SLATE = '#3a4452', SLATE2 = '#2e3744';
  var KRAFT = '#c9a46a', KRAFT2 = '#9c7a48', HL = '#f3d58c', GREY = '#8f877b';
  var LINK = '#2f62c9', LINKP = '#e9eefb', SCREEN = '#161b23', BUBBLE = '#f3ecdf', FOAM = '#e8f1ee';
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
     THE SOURCES' STRINGS (one block, so a correction is one edit). BRIEF.md §3a, read by curl 2026-11-30:
       A = U.S. Postal Inspection Service, "Smishing: Package Tracking Text Scams" (uspis.gov, last updated 05.19.2025)
       B = USPS, "Text Tracking FAQs";  C = Apple iPhone User Guide, "Report spam and block senders in Messages on iPhone";
       D = Google Messages Help 9327903
     Every string the picture quotes is here, word for word (upper-cased for the paper type; line breaks are only where
     the paper wraps). "…" marks each cut. The film's own labels are in OURS; the made-up scam is in FAKE.
     ===================================================================================================== */
  var SRC = {
    never: 'NEVER SIGNED UP?',                                                                     /* A1 condition: "If you never signed up for a USPS tracking request for a specific package, then don't click the link!" (BRIEF chip) */
    pii: ['“…CREDIT AND', 'DEBIT CARD', 'NUMBERS…”'],                                              /* A6 "…date of birth, credit and debit card numbers…" */
    asked: ['“…REGISTER', 'ONLINE, OR', 'INITIATE A TEXT', 'MESSAGE…”'],   /* A4 "…required to either register online, or initiate a text message, and…", cut both ends */
    short: '5-DIGIT SHORT CODE', shortQ: '“…5-DIGIT SHORT CODES…”', eg: 'e.g. 28777 (2USPS)',   /* shortQ = A3 "USPS utilizes the 5-digit short codes…" */                                         /* A3 "USPS utilizes the 5-digit short codes…" + B9 "Send a text to 28777 (2USPS)…" */
    nolink: ['“USPS WILL NOT SEND CUSTOMERS', 'TEXT MESSAGES OR E-MAILS', 'WITHOUT A CUSTOMER FIRST', 'REQUESTING THE SERVICE WITH', 'A TRACKING NUMBER, AND IT', 'WILL NOT CONTAIN A LINK.”'],   /* A2, the whole sentence */
    uspisLong: 'U.S. POSTAL INSPECTION SERVICE', updated: 'UPDATED MAY 2025',                      /* A's page date: "Last updated 05.19.2025" */
    fwd: ['“FORWARD THE SMISHING/TEXT', 'MESSAGE TO 7726…”'], fwdQ: '“FORWARD … TO 7726”',   /* fwdQ = A7 "Forward the smishing/text message to 7726…", cut in the middle */                                      /* A7, cut after 7726 */
    iosLink: 'Report Spam', andBtn: 'Report spam', andNot: 'Report not spam', andWarn: 'Suspected spam',   /* andWarn: D "If you get a suspected spam or scam warning…" (re-created row) */
                          /* C10 "Tap Report Spam…"; D12 "…by tapping "Report spam" or "Report not spam."" */
    uspis: 'USPIS', usps: 'USPS', apple: 'APPLE iPHONE USER GUIDE', google: 'GOOGLE MESSAGES HELP', apple2: ['APPLE iPHONE', 'USER GUIDE'], google2: ['GOOGLE MESSAGES', 'HELP']
  };
  var FAKE = { from: '+1 (202) 555-0147', when: 'DEC 2, 7:41 PM', l1: 'USPS: Package', l2: 'on hold.', link: 'usps-redeliver.example',
    page: 'usps-redeliver.example', head: 'Update address', name: 'NAME', addr: 'ADDRESS', card: 'CARD NUMBER', go: 'CONTINUE' };
  var REAL = { from: '28777', l1: 'USPS: Your item is', l2: 'out for delivery.' };   /* BRIEF §3b.2: a generic status line, no tracking number, no link */
  var OURS = {
    query: 'DOES USPS TEXT YOU?', recreated: 'RE-CREATED', example: 'RE-CREATED · EXAMPLE', fakeT: 'FAKE · EXAMPLE', realT: 'REAL · RE-CREATED',
    onHold: 'ON HOLD?', dec: 'DECEMBER', oneTap: 'ONE TAP LATER', online: 'SIGNED UP ONLINE', or: 'OR', texted: 'TEXTED 2USPS',
    d10: '10 DIGITS', d5: '5 DIGITS', stamp: 'NO\nLINK', to: 'To: 7726', spells: '7726 = S-P-A-M ON A KEYPAD', iphone: 'iPHONE', android: 'ANDROID',
    gm: 'GOOGLE MESSAGES', spells2: '7726 SPELLS SPAM', who: 'WHO?', send: 'FORWARD'
  };

  var K = {
    hook: start('hook'), didnt: at('hook', 'didn\'t'), textW: at('hook', 'text.'), hookEnd: lend('hook'),
    read: start('read'), says: at('read', 'says'), pkg: at('read', 'package'), hold: at('read', 'hold.'), readEnd: lend('read'),
    ask: start('ask'), spot: at('ask', 'spot'), fake: at('ask', 'fake?'), askEnd: lend('ask'),
    look: start('look'), real: at('look', 'real.'), month: at('look', 'You\'re'), expecting: at('look', 'expecting'), box: at('look', 'box.'), lookEnd: lend('look'),
    card: start('card'), tap: at('card', 'tap,'), andC: at('card', 'and'), page: at('card', 'page'), wants: at('card', 'wants'), cardW: at('card', 'card'), number: at('card', 'number.'), cardEnd: lend('card'),
    twist: start('twist'), uspsT: at('twist', 'USPS'), only: at('twist', 'only'), asked: at('twist', 'asked'), first: at('twist', 'first.'), twistEnd: lend('twist'),
    code: start('code'), come: at('code', 'come'), five: at('code', 'five-digit'), numC: at('code', 'number,'), like: at('code', 'like'), n28: at('code', '28777.'), codeEnd: lend('code'),
    nolink: start('nolink'), postal: at('nolink', 'postal'), say: at('nolink', 'say'), wont: at('nolink', 'won\'t'), link: at('nolink', 'link.'), nolinkEnd: lend('nolink'),
    fwd: start('fwd'), tapF: at('fwd', 'tap'), fwdW: at('fwd', 'Forward'), n77: at('fwd', '7726.'), fwdEnd: lend('fwd'),
    report: start('report'), rep: at('report', 'Report'), spam: at('report', 'Spam,'), iph: at('report', 'iPhone'), andr: at('report', 'Android.'), reportEnd: lend('report'),
    end: start('end'), who: at('end', 'Who'), family: at('end', 'family'), see: at('end', 'see'), endEnd: lend('end')
  };
  /* the hits: each one sits in a voice gap and lands on a visible beat */
  (function () {
    placeV('f0', 'tick', .02, 0, K.hook - .02);                                  /* frame 0: the text lands (under the first word's level) */
    place('sl', 'slap', K.hookEnd + .2, .16, K.hookEnd, K.read);                  /* the search goes in (the bar presses) */
    placeV('hp', 'pop', K.readEnd + .12, K.readEnd, K.ask + .04);                 /* ON HOLD? lands on the box */
    place('mg', 'knock', K.askEnd + .22, .16, K.askEnd, K.look);                  /* the magnifier stops on the bubble */
    placeV('bx', 'knock', K.lookEnd + .1, K.lookEnd, K.card + .04);               /* the second box lands */
    place('th', 'thump', K.cardEnd + .3, .2, K.cardEnd, K.twist - .2);            /* the fake page locks: the low point */
    placeV('tw', 'tick', K.twistEnd + .14, K.twistEnd, K.code + .04);             /* the link strip's corner lifts */
    place('fl', 'click', K.codeEnd + .16, .16, K.codeEnd, K.nolink);             /* the fake's digits stop: 10 DIGITS */
    place('nl', 'thump', K.nolinkEnd + .16, .2, K.nolinkEnd, K.fwd - .2);        /* NO LINK: the hero stamp */
    placeV('fw', 'slap', K.fwdEnd + .1, K.fwdEnd, K.report + .04);                /* the text is forwarded */
    placeV('mp', 'pop', K.reportEnd + .64, K.reportEnd, K.end + .04);             /* the two phones merge */
    placeV('en', 'tick', K.endEnd + .08, K.endEnd, DUR - .06);                     /* the link smooths flat: frame 0 again */
  })();
  function gt(n, d) { return GT[n] != null ? GT[n] : d; }
  K.F0 = gt('f0', .02); K.SL = gt('sl', K.hookEnd + .2); K.HP = gt('hp', K.readEnd + .12); K.MG = gt('mg', K.askEnd + .22); K.BX = gt('bx', K.lookEnd + .1);
  K.TH = gt('th', K.cardEnd + .3); K.TW = gt('tw', K.twistEnd + .14); K.FL = gt('fl', K.codeEnd + .16); K.NL = gt('nl', K.nolinkEnd + .16);
  K.FW = gt('fw', K.fwdEnd + .1); K.MP = gt('mp', K.reportEnd + .64); K.EN = gt('en', K.endEnd + .08);
  var TEND = Math.round(DUR * 30) / 30;                      /* frame 0 of the next loop sits at TEND */
  var SC = [
    { id: 'thread', fn: 'threadScene', name: 'The text', t0: 0 },
    { id: 'page', fn: 'pageScene', name: 'One tap', t0: K.tap + .32, tw: .34 },
    { id: 'asked', fn: 'askedScene', name: 'Did you ask?', t0: K.twist, tw: .34 },
    { id: 'pair', fn: 'pairScene', name: 'Fake and real', t0: K.code, tw: .34 },
    { id: 'finale', fn: 'finaleScene', name: 'Report it', t0: K.report, tw: .34 }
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

  /* =====================================================================================================
     PROPS (all cut paper, no people, no hands, no logos)
     ===================================================================================================== */
  var PW = 380, PH = 670;
  /* the generic phone: dark body, round punch-hole, no notch, no logo */
  function phone(g, cx, cy, w, h, rot, o) {
    o = o || {}; var rad = w * .13;
    g.save(); g.translate(cx, cy); g.rotate(rot || 0); g.translate(-w / 2, -h / 2);
    g.fillStyle = 'rgba(0,0,0,.45)'; rr(g, 10, 16, w, h, rad); g.fill();
    g.fillStyle = '#2a313d'; rr(g, 0, 0, w, h, rad); g.fill();
    rr(g, 0, 0, w, h, rad); grainIn(g, 0, 0, w, h, 7401, .8);
    g.strokeStyle = 'rgba(244,237,224,.45)'; g.lineWidth = 3; rr(g, 0, 0, w, h, rad); g.stroke();
    g.fillStyle = '#3a4452'; rr(g, w - 4, h * .22, 12, h * .14, 5); g.fill();
    if (!o.noProp) prop(g, o.name || 'phone', 0, 0, w, h);
    var m = Math.max(8, w * .035), S = { x: m, y: m, w: w - 2 * m, h: h - 2 * m };
    g.save(); rr(g, S.x, S.y, S.w, S.h, rad - m * .6); g.clip();
    if (o.draw) o.draw(g, S);
    g.restore();
    g.fillStyle = '#05080b'; el(g, w / 2, m + w * .07, w * .034, w * .034);   /* round punch-hole */
    g.restore();
  }
  /* the screen in a 360-wide space (k = S.w / 360), so one layout serves every phone size */
  function scr(g, S, fn) { var k = S.w / 360; g.save(); g.translate(S.x, S.y); g.scale(k, k); fn(g, S.h / k); g.restore(); }
  var BUB = { x: 16, y: 226, w: 330, h: 178 };
  function phoneGeo(p) { var w = PW * p.s, h = PH * p.s, m = Math.max(8, w * .035), k = (w - 2 * m) / 360; return { x0: p.x - w / 2 + m, y0: p.y - h / 2 + m, k: k }; }
  function bubC(p) { var G = phoneGeo(p); return { x: G.x0 + (BUB.x + BUB.w / 2) * G.k, y: G.y0 + (BUB.y + BUB.h / 2) * G.k }; }

  /* the link: a pale paper strip with blue underlined type, stuck on the bubble. o.peel 0..1 folds its right end up
     about a hinge (a shadow where it lifted), o.flap waves the loose end, o.press 0..1 is the tap (no finger), o.strike
     0..1 inks a line through it, o.ripple 0..1 a tap ring */
  function linkStrip(g, x, y, w, h, o, t) {
    o = o || {};
    if (o.torn) {   /* torn off: the bare glue patch and a ragged stub of blue paper where it was stuck */
      g.fillStyle = 'rgba(33,29,38,.16)'; rr(g, x, y + 4, w, h - 4, 6); g.fill();
      var rng = mulberry(5151); g.fillStyle = LINKP; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 26, y);
      for (var j = 1; j <= 6; j++) g.lineTo(x + 14 + rng() * 22, y + h * j / 6);
      g.lineTo(x, y + h); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(47,98,201,.4)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + h); g.stroke();
      return;
    }
    var peel = clamp(o.peel || 0, 0, 1), xh = x + w - w * .66 * peel;
    var ang = -(.08 + .62 * peel) - (o.flap || 0) * (.1 + .08 * Math.sin(t * 11)) * Math.sin(t * 7.3);
    function body(dark) {
      g.fillStyle = o.press > 0 ? mixc(hex(LINKP), hex('#aebfe9'), o.press) : LINKP; rr(g, x, y, w, h, 8); g.fill();
      if (dark) { g.fillStyle = 'rgba(0,0,0,' + (.05 + .1 * peel) + ')'; rr(g, x, y, w, h, 8); g.fill(); }
      g.strokeStyle = 'rgba(47,98,201,.4)'; g.lineWidth = 2; rr(g, x, y, w, h, 8); g.stroke();
      onprop(function () { txt(g, FAKE.link, x + 14, y + h / 2 - 2, 28, LINK, 'left', 700, DISP, w - 26, 1, 24, 'condensed'); });
      font(g, 28, 700, DISP, 'condensed'); var lw = Math.min(w - 26, g.measureText(FAKE.link).width);
      g.fillStyle = LINK; g.fillRect(x + 14, y + h / 2 + 13, lw, 3);
    }
    g.save(); g.beginPath(); g.rect(x - 4, y - 60, xh - x + 4, h + 120); g.clip(); body(false); g.restore();
    if (peel > 0) {
      /* the bare glue patch where it lifted, then the lifted end itself */
      g.fillStyle = 'rgba(33,29,38,.18)'; rr(g, xh, y + 4, x + w - xh, h - 4, 6); g.fill();
      g.save(); g.translate(xh, y + h); g.rotate(ang); g.translate(-xh, -(y + h));
      g.fillStyle = 'rgba(0,0,0,.22)'; rr(g, xh + 4, y + 10, x + w - xh, h, 8); g.fill();
      g.beginPath(); g.rect(xh, y - 60, w + 10, h + 120); g.clip(); body(true);
      g.restore();
    }
    if (o.ripple > 0 && o.ripple < 1) { g.save(); g.globalAlpha *= 1 - o.ripple; g.strokeStyle = LINK; g.lineWidth = 5; g.beginPath(); g.ellipse(x + w * .45, y + h / 2, 30 + 120 * o.ripple, 16 + 40 * o.ripple, 0, 0, 6.283); g.stroke(); g.restore(); }
    if (o.strike > 0) {
      var k = clamp(o.strike, 0, 1);
      g.save(); g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = 9; g.beginPath();
      for (var s = 0; s <= 24 * k; s++) { var f = s / 24, sx = lerp(x - 8, x + w + 8, f), sy = y + h / 2 + lerp(6, -8, f) + 3 * Math.sin(f * 8); if (s) g.lineTo(sx, sy); else g.moveTo(sx, sy); }
      g.stroke(); g.restore();
    }
  }
  /* a cream text bubble (incoming, tail at the bottom left); lines in ink; `o.link` adds the strip under them */
  function bubble(g, x, y, w, h, lines, o, t) {
    o = o || {};
    g.fillStyle = 'rgba(0,0,0,.35)'; rr(g, x + 5, y + 8, w, h, 26); g.fill();
    g.fillStyle = BUBBLE; rr(g, x, y, w, h, 26); g.fill();
    g.beginPath(); g.moveTo(x + 4, y + h - 34); g.quadraticCurveTo(x - 2, y + h + 2, x - 16, y + h + 8); g.quadraticCurveTo(x + 16, y + h + 6, x + 34, y + h - 4); g.closePath(); g.fill();
    rr(g, x, y, w, h, 26); grainIn(g, x, y, w, h, 3301, .5);
    prop(g, o.name || 'bubble', x - 16, y, x + w, y + h + 8);
    var px = o.px || 34;
    onprop(function () { lines.forEach(function (L, i) { txt(g, L, x + 22, y + 38 + i * 40, px, INK, 'left', 800, DISP, w - 40, 1, 26, 'semi-condensed'); }); });
    if (o.ul > 0) {   /* a pencil line under the second line */
      font(g, px, 800, DISP, 'semi-condensed'); var uw = g.measureText(lines[1] || '').width - 8;
      g.save(); g.strokeStyle = '#6a5f52'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath();
      for (var s = 0; s <= 16 * o.ul; s++) { var f = s / 16, ux = x + 22 + uw * f, uy = y + 38 + 40 + 22 + 2 * Math.sin(f * 7); if (s) g.lineTo(ux, uy); else g.moveTo(ux, uy); }
      g.stroke(); g.restore();
    }
    if (o.link) linkStrip(g, x + 14, y + 104, w - 28, 54, o, t);
  }
  /* the Messages thread on a phone's screen (made up: sender, time and link are fictional) */
  function threadScreen(g, S, t, o) {
    o = o || {};
    scr(g, S, function (g, hh) {
      g.fillStyle = SCREEN; g.fillRect(0, 0, 360, hh);
      g.strokeStyle = CREAM; g.lineWidth = 5; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(34, 78); g.lineTo(22, 92); g.lineTo(34, 106); g.stroke();
      g.fillStyle = '#2f3744'; el(g, 180, 86, 26, 26); g.fillStyle = '#4a5463'; el(g, 180, 86, 9, 9);
      onprop(function () {
        txt(g, o.from || FAKE.from, 180, 136, o.fromPx || 27, CREAM, 'center', 800, DISP, 320, 1, 26, 'condensed');
        if ((o.tsA == null ? 1 : o.tsA) > 0) txt(g, FAKE.when, 180, 198, 27, '#b3ac9f', 'center', 800, DISP, 320, o.tsA == null ? 1 : o.tsA, 26, 'condensed');
      });
      g.fillStyle = 'rgba(244,237,224,.12)'; g.fillRect(0, 160, 360, 3);
      var bo = { name: o.bubName || 'bubble', link: o.link !== false, peel: o.peel, flap: o.flap, press: o.press, strike: o.strike, ripple: o.ripple, ul: o.ul };
      bubble(g, BUB.x, BUB.y, BUB.w, BUB.h, o.lines || [FAKE.l1, FAKE.l2], bo, t);
      g.strokeStyle = 'rgba(244,237,224,.28)'; g.lineWidth = 3; rr(g, 20, hh - 64, 320, 46, 23); g.stroke();
      if (o.extra) o.extra(g, hh);
    });
  }
  /* the thread phone (frame 0's object): `p` = {x, y, s, rot} */
  function threadPhone(g, p, t, o, quietP) {
    quiet(function () { phone(g, p.x, p.y, PW * p.s, PH * p.s, p.rot || 0, { name: 'phone', noProp: quietP, draw: function (g2, S) { threadScreen(g2, S, t, o); } }); }, false);
  }

  /* the search bar: re-created, types the question */
  var TY = 518, TY0 = 1.05, TY1 = 1.7, BARW = 820, BARPX = 46;
  function searchBar(g, t, out) {
    var sa = seg(t, TY0, TY0 + .1) * (1 - out);
    if (sa <= 0 || !LIVE.text) return;
    var x = 510, y = TY, w = BARW, h = 96, x0 = x - w / 2, y0 = y - h / 2, eo = eio(out);
    g.save(); g.translate(-140 * eo, -40 * (1 - eout(seg(t, TY0, TY0 + .25))));
    var ex = EXITING; if (sa < 1 || eo > 0 || t < TY0 + .25) EXITING = true;
    var press = bump(t, K.SL - .02, .2);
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
    onprop(function () { tag(g, OURS.recreated, x0 + w - 130, y, 1, 0, 220, INK, PAPER, 30); });
    g.restore();
    EXITING = ex; g.restore();
  }
  /* a cardboard box (three-quarter view, tape across the top, no logos); bottom centre at (x, y) */
  function box(g, x, y, w, h, rot, sq, name) {
    var d = h * .3, s1 = 1 + (sq || 0) * .06, s2 = 1 - (sq || 0) * .08;
    g.save(); g.translate(x, y); g.rotate(rot || 0); g.scale(s1, s2);
    g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(10, 4, w * .62, 14, 0, 0, 6.283); g.fill();
    g.fillStyle = KRAFT2; poly(g, [[w / 2, -h], [w / 2 + d * .9, -h - d * .55], [w / 2 + d * .9, -d * .55], [w / 2, 0]]); g.fill();
    g.fillStyle = KRAFT; rr(g, -w / 2, -h, w, h, 6); g.fill();
    g.fillStyle = '#d8b67d'; poly(g, [[-w / 2, -h], [w / 2, -h], [w / 2 + d * .9, -h - d * .55], [-w / 2 + d * .9, -h - d * .55]]); g.fill();
    g.fillStyle = 'rgba(243,213,140,.55)'; poly(g, [[-w * .08, -h], [w * .08, -h], [w * .08 + d * .9, -h - d * .55], [-w * .08 + d * .9, -h - d * .55]]); g.fill();
    g.fillRect(-w * .08, -h, w * .16, h * .42);
    g.strokeStyle = 'rgba(80,58,30,.5)'; g.lineWidth = 3; rr(g, -w / 2, -h, w, h, 6); g.stroke();
    g.beginPath(); g.rect(-w / 2, -h, w, h); grainIn(g, -w / 2, -h, w, h, 5521 + Math.round(w), .9);
    g.fillStyle = '#efe6d2'; rr(g, -w * .38, -h * .52, w * .3, h * .24, 4); g.fill();   /* a blank shipping label */
    g.fillStyle = 'rgba(33,29,38,.35)'; for (var i = 0; i < 3; i++) g.fillRect(-w * .35, -h * .47 + i * h * .065, w * (.22 - i * .04), 4);
    prop(g, name || 'box', -w / 2, -h - d * .55, w / 2 + d * .9, 0);
    g.restore();
  }
  /* a woven doormat on the floor line */
  function doormat(g, x0, x1, y) {
    g.fillStyle = 'rgba(0,0,0,.35)'; rr(g, x0 + 6, y - 14, x1 - x0, 36, 8); g.fill();
    g.fillStyle = '#6b5233'; rr(g, x0, y - 20, x1 - x0, 36, 8); g.fill();
    g.strokeStyle = 'rgba(243,213,140,.25)'; g.lineWidth = 3; for (var xx = x0 + 12; xx < x1 - 8; xx += 16) { g.beginPath(); g.moveTo(xx, y - 14); g.lineTo(xx + 6, y + 10); g.stroke(); }
    prop(g, 'doormat', x0, y - 20, x1, y + 16);
  }
  /* a December calendar page: ink band with the month, two binder rings, a grid of days with day 2 ringed; `flip` drops
     the page from its top edge */
  function calendar(g, x, y, w, h, flip, t) {
    if (flip <= 0) return;
    var f = eout(clamp(flip, 0, 1));
    g.save(); g.translate(x, y - h / 2); g.scale(1, Math.max(.02, f)); g.translate(-x, -(y - h / 2));
    var x0 = x - w / 2, y0 = y - h / 2;
    sheet(g, x0, y0, x0 + w, y0 + h, 7711, PAPER, 'calendar');
    g.fillStyle = INK; g.fillRect(x0 + 6, y0 + 6, w - 12, 70);
    onprop(function () { txt(g, OURS.dec, x, y0 + 43, 48, CREAM, 'center', 900, DISP, w - 40, 1, 40, 'condensed'); });
    g.fillStyle = '#8e969d'; [-.28, .28].forEach(function (rx) { rr(g, x + rx * w - 6, y0 - 16, 12, 34, 6); g.fill(); });
    var cw = (w - 40) / 7, ch = (h - 110) / 5;
    g.strokeStyle = 'rgba(33,29,38,.35)'; g.lineWidth = 2;
    for (var r = 0; r < 5; r++) for (var c = 0; c < 7; c++) { var d = r * 7 + c - 1; if (d < 0 || d > 30) continue; g.strokeRect(x0 + 20 + c * cw + 3, y0 + 90 + r * ch + 3, cw - 6, ch - 6); }
    var cx2 = x0 + 20 + 2.5 * cw, cy2 = y0 + 90 + .5 * ch, ck = seg(flip, 1, 1.6);
    if (ck > 0) { g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.ellipse(cx2, cy2, cw * .62, ch * .62, 0, -1.6, -1.6 + 6.5 * ck); g.stroke(); }
    g.restore();
  }
  /* a paper magnifier: ink ring, kraft handle; the lens shows `lens(g)` scaled by `z` about the lens centre */
  function magnifier(g, x, y, r, z, lens, rot) {
    g.save();
    var ha = .8 + (rot || 0);
    g.save(); g.translate(x, y); g.rotate(ha);
    g.fillStyle = 'rgba(0,0,0,.4)'; rr(g, r * .9 + 8, -18 + 10, r * 1.2, 36, 16); g.fill();
    g.fillStyle = KRAFT2; rr(g, r * .9, -18, r * 1.2, 36, 16); g.fill(); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(r * .95, -12, r * 1.1, 6);
    g.restore();
    g.save(); g.beginPath(); g.arc(x, y, r, 0, 6.283); g.clip();
    g.fillStyle = SCREEN; g.fillRect(x - r, y - r, 2 * r, 2 * r);
    quiet(function () { g.save(); g.translate(x, y); g.scale(z, z); g.translate(-x, -y); lens(g); g.restore(); }, true);
    g.fillStyle = 'rgba(232,241,238,.10)'; g.fillRect(x - r, y - r, 2 * r, 2 * r);
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 8; g.beginPath(); g.arc(x, y, r * .78, 3.6, 4.4); g.stroke();
    g.restore();
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 14; g.beginPath(); g.arc(x + 6, y + 9, r + 3, 0, 6.2832); g.stroke();
    g.strokeStyle = '#2b2219'; g.lineWidth = 12; g.beginPath(); g.arc(x, y, r + 6, 0, 6.2832); g.stroke();
    prop(g, 'magnifier', x - r - 12, y - r - 12, x + r + 12, y + r + 12);
    g.restore();
  }
  /* the scope chip on frame 0's set: USPIS's own condition, two lines, the credit on an ink tab */
  function neverChip(g, x, y, a, sc, out) {
    if (a <= 0 || out >= 1) return;
    var w = 336, h = 150;
    g.save(); var ex = EXITING; if (a < 1 || out > 0) EXITING = true;
    g.translate(x, y); g.scale(sc || 1, sc || 1); if (out > 0) { var eo = eio(out); g.rotate(-.08 * eo); g.translate(-60 * eo, 50 * eo); g.globalAlpha *= 1 - eo; }
    g.globalAlpha *= a; g.rotate(.02);
    g.fillStyle = 'rgba(0,0,0,.4)'; rr(g, -w / 2 + 8, -h / 2 + 11, w, h, 16); g.fill();
    g.fillStyle = CREAM; rr(g, -w / 2, -h / 2, w, h, 16); g.fill(); g.strokeStyle = INK; g.lineWidth = 4; rr(g, -w / 2, -h / 2, w, h, 16); g.stroke();
    prop(g, 'scope chip', -w / 2, -h / 2, w / 2, h / 2);
    onprop(function () {
      txt(g, SRC.never, 0, -h / 2 + 46, 48, INK, 'center', 900, DISP, w - 30, 1, 44, 'extra-condensed');
      chip(g, SRC.uspis, 0, h / 2 - 42, { px: 44, wt: 900, st: 'condensed', bg: INK, fg: CREAM, r: 10, shadow: false });
    });
    EXITING = ex; g.restore();
  }

  /* the fake checkout page (made up; usps-redeliver.example is a reserved fictional domain): an empty CARD NUMBER field */
  function fakePage(g, x0, y0, w, h, t, lit, lock) {
    sheet(g, x0, y0, x0 + w, y0 + h, 8301, '#f7f3ea', 'page');
    onprop(function () {
      g.fillStyle = SCREEN; rr(g, x0 + 14, y0 + 14, w - 28, 84, 14); g.fill();
      g.fillStyle = '#2a313d'; rr(g, x0 + 34, y0 + 30, w - 68, 52, 26); g.fill();
      txt(g, FAKE.page, x0 + w / 2, y0 + 57, 36, CREAM, 'center', 800, DISP, w - 120, 1, 30, 'condensed');
      txt(g, FAKE.head, x0 + 40, y0 + 150, 54, INK, 'left', 900, DISP, w - 80, 1, 40, 'condensed');
      [[FAKE.name, 222], [FAKE.addr, 340]].forEach(function (F) {
        txt(g, F[0], x0 + 40, y0 + F[1], 34, '#5d564c', 'left', 800, DISP, 0, 1, 30, 'condensed');
        g.strokeStyle = 'rgba(33,29,38,.4)'; g.lineWidth = 3; rr(g, x0 + 40, y0 + F[1] + 22, w - 80, 64, 12); g.stroke();
      });
      var ly = y0 + 446;
      if (lit > 0) { g.save(); g.globalAlpha *= lit; g.fillStyle = HL; rr(g, x0 + 30, ly - 26, 250, 52, 10); g.fill(); g.restore(); }
      txt(g, FAKE.card, x0 + 40, ly, 40, INK, 'left', 900, DISP, 0, 1, 34, 'condensed');
      g.fillStyle = '#fffdf8'; rr(g, x0 + 40, ly + 26, w - 80, 80, 12); g.fill();
      g.strokeStyle = lit > 0 ? INK : 'rgba(33,29,38,.4)'; g.lineWidth = 3 + 3 * lit; rr(g, x0 + 40, ly + 26, w - 80, 80, 12); g.stroke();
      g.fillStyle = '#b8b0a3'; for (var gi = 0; gi < 4; gi++) for (var di = 0; di < 4; di++) el(g, x0 + 76 + gi * 150 + di * 28, ly + 66, 8, 8);
      if (Math.floor(t * 2.6) % 2 === 0) { g.fillStyle = INK; g.fillRect(x0 + 60, ly + 42, 5, 48); }
      g.fillStyle = INK; rr(g, x0 + 40, ly + 128, w - 80, 70, 16); g.fill();
      txt(g, FAKE.go, x0 + w / 2, ly + 164, 40, CREAM, 'center', 900, DISP, 0, 1, 36, 'condensed');
      tag(g, OURS.example, x0 + w - 256, y0 + h - 30, 1, 0, 440, INK, '#f7f3ea', 36);
    });
    if (lock > 0) { g.save(); g.globalAlpha *= lock * .5; g.strokeStyle = INK; g.lineWidth = 8; rr(g, x0 + 4, y0 + 4, w - 8, h - 8, 10); g.stroke(); g.restore(); }
  }

  /* the screen-shaped text cards of the pair act: dark paper, a tag, the sender, its digit count, the bubble */
  var CARDW = 402, CARDY = 462, CARDH = 578, FAKEX = 98, REALX = 520;
  function digitsSweep(g, str, x, y, px, k, ink, skip) {
    /* draws `str` centred at (x, y); digits counted so far (k = 0..n) flip once (a split-flap squash) and get a tick */
    font(g, px, 900, DISP, 'condensed'); var tw0 = g.measureText(str).width, cx = x - tw0 / 2, n = 0, xs = [], sk = skip || 0, seen = 0;
    xs.paren = null;
    for (var i = 0; i < str.length; i++) {
      var ch = str[i], cw = g.measureText(ch).width, isD = /[0-9]/.test(ch);
      if (ch === '(' && xs.paren == null) xs.paren = cx;
      if (isD && seen++ < sk) isD = false;
      if (isD) n++;
      var fl = isD ? clamp(k - (n - 1), 0, 1) : 0, sq = isD && fl > 0 && fl < 1 ? Math.abs(Math.cos(Math.PI * fl)) : 1;
      g.save(); g.translate(cx + cw / 2, y); g.scale(1, Math.max(.08, sq));
      onprop(function () { txt(g, ch, 0, 0, px, ink || CREAM, 'center', 900, DISP, 0, 1, 20, 'condensed'); });
      g.restore();
      if (isD && fl >= 1) { g.fillStyle = HL; g.fillRect(cx + 2, y + px * .48, cw - 4, 6); }
      if (isD) xs.push([cx, cx + cw]);
      cx += cw;
    }
    return xs;
  }
  function bracket(g, xs, y, k, label, px, xa) {
    if (k <= 0 || !xs.length) return;
    var x0 = xa != null ? xa : xs[0][0], x1 = xs[xs.length - 1][1], e = eout(clamp(k, 0, 1)), xm = (x0 + x1) / 2;
    g.save(); g.strokeStyle = HL; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath();
    g.moveTo(lerp(xm, x0, e), y - 12); g.lineTo(lerp(xm, x0, e), y); g.lineTo(lerp(xm, x1, e), y); g.lineTo(lerp(xm, x1, e), y - 12); g.stroke(); g.restore();
    if (k >= 1) onprop(function () { chip(g, label, xm, y + 40, { px: px || 44, wt: 900, st: 'condensed', bg: HL, fg: INK, r: 10, shadow: false, s: lerp(1.25, 1, eout(seg(k, 1, 1.4))) }); });
  }
  function textCard(g, x0, y0, kind, t, st) {
    var w = CARDW, h = CARDH, cx = x0 + w / 2;
    g.fillStyle = 'rgba(0,0,0,.42)'; g.fillRect(x0 + 9, y0 + 12, w, h);
    g.fillStyle = SCREEN; cut(g, [[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]], mulberry(kind === 'fake' ? 4401 : 4402), 1.3);
    g.beginPath(); g.rect(x0, y0, w, h); grainIn(g, x0, y0, w, h, kind === 'fake' ? 4403 : 4404, .6);
    g.strokeStyle = 'rgba(244,237,224,.5)'; g.lineWidth = 3; g.strokeRect(x0 + 1.5, y0 + 1.5, w - 3, h - 3);
    prop(g, kind + ' card', x0, y0, x0 + w, y0 + h);
    onprop(function () {
      tag(g, kind === 'fake' ? OURS.fakeT : OURS.realT, cx, y0 + 44, 1, 0, w - 30, CREAM, SCREEN, 34);
      var xs;
      if (kind === 'fake') { xs = digitsSweep(g, FAKE.from, cx, y0 + 116, 46, st.count, CREAM, 1); bracket(g, xs, y0 + 158, st.br, OURS.d10, 42, xs.paren); }
      else { xs = digitsSweep(g, REAL.from, cx, y0 + 120, 84, st.count, CREAM); bracket(g, xs, y0 + 168, st.br, OURS.d5, 42); }
      var by = y0 + 252;
      if (kind === 'fake' && !st.gone) bubble(g, x0 + 30, by, w - 54, 178, [FAKE.l1, FAKE.l2], { name: 'fake bubble', link: true, peel: st.peel, flap: st.flap, strike: st.strike, torn: st.torn, press: 0 }, t);
      else if (kind !== 'fake') bubble(g, x0 + 30, by, w - 54, 118, [REAL.l1, REAL.l2], { name: 'real bubble', px: 32 }, t);
    });
  }
  /* the forward sheet that slides up over the fake card's foot: To: 7726, a send arrow */
  function fwdSheet(g, x0, y0, w, k, sent, t) {
    if (k <= 0) return;
    var h = 120, y = y0 + 40 * (1 - eout(k));
    g.save(); g.globalAlpha *= seg(k, 0, .4);
    g.fillStyle = 'rgba(0,0,0,.4)'; rr(g, x0 + 6, y + 9, w, h, 18); g.fill();
    g.fillStyle = '#e9e3d6'; rr(g, x0, y, w, h, 18); g.fill();
    prop(g, 'forward sheet', x0, y, x0 + w, y + h);
    onprop(function () {
      txt(g, OURS.to, x0 + 24, y + 42, 44, INK, 'left', 900, DISP, w - 150, 1, 36, 'condensed');
      txt(g, OURS.send, x0 + 24, y + 90, 32, '#5d564c', 'left', 800, DISP, w - 150, 1, 30, 'condensed');
    });
    var ax = x0 + w - 64, ay = y + h / 2, sp = 1 + .12 * Math.sin(Math.PI * clamp(sent * 2, 0, 1));
    g.fillStyle = LINK; el(g, ax, ay, 40 * sp, 40 * sp);
    g.strokeStyle = CREAM; g.lineWidth = 7; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(ax - 16, ay + 2); g.lineTo(ax + 14, ay + 2); g.moveTo(ax + 2, ay - 12); g.lineTo(ax + 15, ay + 2); g.lineTo(ax + 2, ay + 16); g.stroke();
    g.restore();
  }

  /* ---------- the grounds: one flat paper tone per act ---------- */
  var TS = [hex('#1f2a3a'), hex('#2b384b'), hex('#141b26')], TD = [hex('#4a2125'), hex('#5f2d31'), hex('#2e1417')],
      TT = [hex('#1f3b31'), hex('#2a4d40'), hex('#142720')], TC = [hex('#3c2b3f'), hex('#4f3a53'), hex('#25192a')];
  var PAL = { thread: TS, page: TD, asked: TT, pair: TC, finale: TS };
  var STG = TS[2];

  /* =====================================================================================================
     ACT A: THE TEXT (hook → look). Frame 0 is the bubble, 1.85× and already pulling back into the phone; the scope chip;
     the search; the box ON HOLD?; the magnifier; DECEMBER and a second box. The link presses on "tap".
     ===================================================================================================== */
  var PA = { x: 330, y: 1038, s: 1.16, rot: 0 }, Z0 = 1.85, F0C = { x: 510, y: 1060 };
  /* the camera on the thread phone: zk 1 = frame 0 (the bubble at Z0, centred on F0C), 0 = the whole phone */
  function camT(g, zk) {
    if (zk <= 0) return;
    var b = bubC(PA), Z = lerp(1, Z0, zk), px = lerp(b.x, F0C.x, zk), py = lerp(b.y, F0C.y, zk);
    g.translate(px, py); g.scale(Z, Z); g.translate(-b.x, -b.y);
  }
  function zIn(t) { return 1 - eout(seg(t, 1 / 30, 1.0)); }   /* frame 0's shutter sees the exact frame-0 camera (loop seam) */
  function threadScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t, TS); return; }
    var zk = zIn(t);
    var press = seg(t, K.tap - .14, K.tap - .04), ul = eio(seg(t, K.hold - .06, K.hold + .4));
    /* the right column: the box drops on "package", the second on "box" */
    var b1 = seg(t, 1.0, 1.36), hop = Math.sin(Math.PI * seg(t, K.pkg, K.pkg + .5)) * 80 + Math.sin(Math.PI * seg(t, K.pkg + .5, K.pkg + .8)) * 26, b1y = lerp(-560, 0, eio(b1)) - hop, b1q = bump(t, 1.34, .2) + .8 * bump(t, K.pkg + .5, .2) + .5 * bump(t, K.pkg + .8, .18);   /* it hops on "package" */   /* the box drops at 1.2 s; it squashes again on "package" */
    if (b1 > 0) {
      quiet(function () { doormat(g, 604, 920, 1404); }, b1 < 1);
      quiet(function () { box(g, 742, 1392 + b1y, 250, 172, .02 - hop * .0012, b1q, 'box'); }, b1 < 1 || hop > 0);
    }
    var b2 = seg(t, K.box - .3, K.BX), b2y = lerp(-700, 0, eio(b2)), b2q = bump(t, K.BX, .2);
    if (b2 > 0) quiet(function () { box(g, 762, 1214 + b2y + 3 * Math.sin(t * 2), 200, 128, -.04, b2q, 'box 2'); }, b2 < 1);
    /* ON HOLD? on a string from the first box */
    var ha = seg(tq(t), K.HP - .06, K.HP - .02), hOut = eio(seg(t, K.box - .5, K.box - .32));
    if (ha > 0 && b1 >= 1 && hOut < 1) quiet(function () {
      g.save(); peelT(g, 600, 1180, hOut);
      var sw = 4 * Math.sin(t * 2.2), hy = 1136 + sw;
      g.save(); g.strokeStyle = 'rgba(244,237,224,.7)'; g.lineWidth = 3; g.beginPath(); g.moveTo(672, 1238); g.quadraticCurveTo(652, 1200, 684, hy + 26); g.stroke(); g.restore();
      chip(g, OURS.onHold, 712, hy, { px: 46, wt: 900, st: 'condensed', bg: CREAM, fg: INK, line: INK, lw: 4, r: 12, rot: -.06, s: lerp(1.3, 1, eout(seg(t, K.HP - .06, K.HP + .08))) * (1 + .05 * bump(t, K.HP, .2)), a: ha });
      g.restore();
    }, hOut > 0);
    /* the calendar replaces the scope chip on "month" */
    /* it slides in from the right edge (≥ 250 px), then flips its page */
    var cs = eout(seg(t, K.real - .3, K.real + .1));
    if (cs > 0) quiet(function () { calendar(g, lerp(1060, 760, cs), 800, 300, 270, 1 + seg(t, K.month + .3, K.expecting + .4) * .6, t); }, cs < 1);
    /* the thread phone, under the frame-0 camera */
    /* the push on "It looks real": the phone grows 1.15× about its bottom-left quarter, so it stays in frame */
    var pz = 1 + .15 * eio(seg(t, K.real - .2, K.box)), PZX = 230, PZY = 1426;
    g.save(); camT(g, zk); if (pz > 1) { g.translate(PZX, PZY); g.scale(pz, pz); g.translate(-PZX, -PZY); }
    phone(g, PA.x, PA.y, PW * PA.s, PH * PA.s, 0, { name: 'phone', noProp: zk > 0 || (pz > 1 && pz < 1.15), draw: function (g2, S) {
      threadScreen(g2, S, t, { tsA: seg(t, .35, .45), press: press, ripple: seg(t, K.tap - .1, K.tap + .3), ul: ul, bubName: 'bubble' });
    } });
    g.restore();
    /* the magnifier: slides over the bubble on "spot", stops on the knock, drifts off as it "looks real" */
    var mIn = eio(seg(t, K.ask + .25, K.MG)), mOut = eio(seg(t, K.real - .1, K.month));
    if (mIn > 0 && mOut < 1) {
      var bc = bubC(PA), mx = lerp(lerp(1010, bc.x + 10, mIn), 1220, mOut), my = lerp(lerp(1470, bc.y - 6, mIn), 600, mOut) + 6 * Math.sin(t * 1.9) * mIn;
      quiet(function () { magnifier(g, mx, my, 128, 1.45, function (g3) { phone(g3, PA.x, PA.y, PW * PA.s, PH * PA.s, 0, { noProp: true, draw: function (g4, S) { threadScreen(g4, S, t, { ul: ul }); } }); }, .04 * Math.sin(t * 1.3)); }, mIn < 1 || mOut > 0);
    }
    /* the RE-CREATED · EXAMPLE tag on the made-up UI */
    /* on frame 0 it sits under the zoomed bubble; it rides up with the phone's top as the camera pulls back and pushes */
    var tgy = lerp(612 - (649 - (PZY - (PZY - 649) * pz)), 1316, zk);
    quiet(function () { tag(g, OURS.example, PA.x, tgy, 1, 0, 440, CREAM, 'rgba(16,22,28,.9)', 36); }, zk > 0 || (pz > 1 && pz < 1.15));
    /* the scope chip by 0.8 s, until the calendar */
    var ca = seg(t, .36, .44), co = seg(t, K.real - .5, K.real - .3);
    neverChip(g, 752, 790, ca, lerp(1.2, 1, eout(seg(t, .36, .5))) * (1 + .03 * Math.sin(t * 1.7)), co);
    searchBar(g, t, eio(seg(t, K.ask - .3, K.ask - .05)));
  }

  /* =====================================================================================================
     ACT B: ONE TAP LATER (card). The screen is now a full-width fake page with an empty CARD NUMBER field; the USPIS
     words about what the criminals want sit at the BOTTOM. The page locks on the thump (the low point)
     ===================================================================================================== */
  var PG = { x0: 104, y0: 472, w: 812, h: 712 };
  function pageScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t, TD); return; }
    var E0 = S('page').t0, ex = EXITING; if (t < E0 + .05) EXITING = true;
    var lock = eout(seg(t, K.TH - .02, K.TH + .25)), pk = 1 + .02 * lock + .01 * bump(t, K.TH - .02, .2), dy = -16 * seg(t, E0, K.TH) + 3 * Math.sin(t * 1.4);
    g.save(); g.translate(510, 830); g.scale(pk, pk); g.translate(-510, -830 + dy);
    fakePage(g, PG.x0, PG.y0, PG.w, PG.h, t, eio(seg(t, K.cardW - .06, K.cardW + .2)), lock);
    g.restore();
    EXITING = ex;
    /* ONE TAP LATER: a dark sticky note on the page's corner */
    var na = seg(t, E0 - .05, E0 + .05);
    if (na > 0) quiet(function () {
      g.save(); g.translate(800, 1290 + 4 * Math.sin(t * 1.7)); g.rotate(.04); g.globalAlpha *= na;
      g.fillStyle = 'rgba(0,0,0,.4)'; rr(g, -118 + 7, -70 + 9, 236, 140, 10); g.fill();
      g.fillStyle = INK; rr(g, -118, -70, 236, 140, 10); g.fill(); prop(g, 'note', -118, -70, 118, 70);
      onprop(function () { txt(g, 'ONE TAP', 0, -24, 50, CREAM, 'center', 900, DISP, 210, 1, 40, 'condensed'); txt(g, 'LATER', 0, 32, 50, HL, 'center', 900, DISP, 210, 1, 40, 'condensed'); });
      g.restore();
    }, na < 1);
    /* the USPIS words, at the bottom, from "and the page" */
    var qa = seg(t, E0 - .02, E0 + .1), qo = eio(seg(t, K.twist - .34 - .2, K.twist - .34 - .02));
    if (qa > 0 && qo < 1) clip2(g, 104, 1192, 560, SRC.pii.map(function (s) { return { s: s }; }), 44, SRC.uspis, 6401, qa, qo);
  }

  /* =====================================================================================================
     ACT C: DID YOU ASK? (twist). The phone on the left, the two ways of asking and USPIS's sign-up words in the RIGHT
     column; the link's corner lifts on the tick
     ===================================================================================================== */
  var PC = { x: 302, y: 1052, s: 1.0 };
  function askedScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t, TT); return; }
    var E0 = S('asked').t0, ex = EXITING; if (t < E0 + .05) EXITING = true;
    var lift = .1 * eout(seg(t, K.TW - .04, K.TW + .2)) + .03 * seg(t, K.first - .1, K.first + .2);   /* only the blank margin past the last "e" curls */
    var p = { x: PC.x, y: PC.y + 6 * Math.sin(t * 1.5), s: PC.s };
    phone(g, p.x, p.y, PW * p.s, PH * p.s, .01 * Math.sin(t * 1.1), { name: 'phone', draw: function (g2, S2) { threadScreen(g2, S2, t, { peel: lift }); } });
    EXITING = ex;
    var co = 0;   /* jury r1 fix 10: the chips and the quote stay until the torn edge covers them */
    [[OURS.online, 588, K.uspsT - .02], [OURS.or, 660, K.uspsT + .1], [OURS.texted, 732, K.uspsT + .2]].forEach(function (c, i) {
      var a = seg(tq(t), c[2], c[2] + .06); if (a <= 0 || co >= 1) return;
      quiet(function () {
        g.save(); peelT(g, 560, c[1] + 30, co);
        if (i === 1) txt(g, c[0], 716, c[1], 40, CREAM, 'center', 900, DISP, 0, a, 36, 'condensed');
        else chip(g, c[0], 716, c[1] + 2 * Math.sin(t * 2 + i), { px: 44, wt: 900, st: 'condensed', bg: CREAM, fg: INK, r: 12, rot: i ? .015 : -.015, a: a, maxw: 380, s: lerp(1.2, 1, eout(seg(t, c[2], c[2] + .14))) * (1 + .05 * bump(t, K.asked - .02, .3)) });
        g.restore();
      }, a < 1 || co > 0);
    });
    clip2(g, 518, 812, 398, SRC.asked.map(function (s) { return { s: s }; }), 44, SRC.uspis, 6501, seg(t, E0 + .05, E0 + .17), co);
  }

  /* =====================================================================================================
     ACT D: FAKE AND REAL (code → nolink → fwd). Two big cards side by side; the plate at the BOTTOM: 5-DIGIT SHORT CODE,
     then USPIS's whole sentence; NO LINK slams on the real card on "link" (the DM frame, held through the pause); then
     the fake's link is struck through on "tap" (never pressed) and the forward sheet sends it to 7726
     ===================================================================================================== */
  function pairScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t, TC); return; }
    var E0 = S('pair').t0, ex = EXITING; if (t < E0 + .05) EXITING = true;
    var rin = eout(seg(t, K.code - .62, K.code - .16));   /* built under the wipe's first frames */
    var fst = {
      count: lerp(0, 10, seg(t, K.codeEnd - .25, K.FL)), br: seg(t, K.FL - .02, K.FL + .1) + seg(t, K.FL + .1, K.FL + .5),
      peel: .1 + .02 * Math.sin(t * 2.4) + .02 * eout(seg(t, K.wont - .05, K.wont + .35)), gone: t >= K.FW - .05,
      flap: eout(seg(t, K.wont - .05, K.wont + .35)), strike: 0, torn: t >= K.link - .02
    };
    var rst = { count: lerp(0, 5, seg(t, K.five - .05, K.five + .5)), br: seg(t, K.five + .45, K.five + .55) + seg(t, K.five + .55, K.five + .95) };
    var fy = 3 * Math.sin(t * 1.3), ry = 3 * Math.sin(t * 1.2 + 1);
    g.save(); g.translate(0, fy); textCard(g, FAKEX, CARDY, 'fake', t, fst);
    /* the forward sheet over the fake card's foot, from "Forward"; it sends on the slap */
    fwdSheet(g, FAKEX + 22, CARDY + CARDH - 136, CARDW - 44, seg(t, K.tapF + .2, K.tapF + .5), seg(t, K.FW - .02, K.FW + .2), t);
    g.restore();
    quiet(function () { g.save(); g.translate(560 * (1 - rin), ry); textCard(g, REALX, CARDY, 'real', t, rst); g.restore(); }, rin < 1);
    EXITING = ex;
    /* the forwarded bubble flies to the 7726 chip on the slap */
    var fly = seg(t, K.FW - .05, K.FW + .32);
    if (fly > 0 && fly < 1) quiet(function () { var e = eio(fly), bx = FAKEX + 30, by = CARDY + 252 + fy; g.save(); g.globalAlpha *= 1 - seg(fly, .75, 1); g.translate(lerp(bx + 174, 860, e), lerp(by + 89, 470, e) - 120 * Math.sin(Math.PI * e)); g.rotate(-.25 * e); g.scale(lerp(1, .3, e), lerp(1, .3, e)); g.translate(-(bx + 174), -(by + 89)); bubble(g, bx, by, CARDW - 54, 178, [FAKE.l1, FAKE.l2], { name: 'flying bubble', link: true, torn: true }, t); g.restore(); }, true);   /* the whole bubble, text and torn patch, leaves in one piece */
    /* the native move pays off: on "link" the whole strip tears off the fake and flutters down into the free left
       column, landing on the thump; it lies there (struck through on "tap") until the plate peels */
    var T1 = K.link - .02, T2 = K.NL, sq = 0;   /* stays until the wipe edge covers it */
    if (t >= T1 && sq < 1) {
      var u = seg(t, T1, T2), landed = u >= 1, eu = eio(u);
      var lx = lerp(302, 196, eu) + 46 * Math.sin(u * Math.PI * 2.2) * (1 - u), ly = 845 + fy + (1200 - 845 - fy) * (u * u * .55 + eu * .45) - 36 * Math.sin(Math.PI * Math.min(1, u * 2.2)) * (1 - u);
      var la = lerp(-.14, -1.3, eu) + .45 * Math.sin(u * 10) * (1 - u) + (landed ? .012 * Math.sin(t * 1.6) + .03 * bump(t, T2, .16) : 0), ls = lerp(1, .85, eu);
      quiet(function () {
        g.save(); peelT(g, 100, 1330, sq); g.translate(lx, ly); g.rotate(la); g.scale(ls, ls);
        g.fillStyle = 'rgba(0,0,0,.3)'; rr(g, -160 + 8, -27 + 12, 320, 54, 8); g.fill();
        linkStrip(g, -160, -27, 320, 54, { strike: eio(seg(t, K.tapF - .04, K.tapF + .3)) }, t);
        if (landed && sq <= 0) prop(g, 'torn link', -160, -27, 160, 27);
        g.restore();
      }, !landed || sq > 0);
    }
    /* NO LINK on the real card's empty foot, on "link"; it peels before the report wipe */
    var sOut = 0;   /* the stamp stays until the wipe edge covers it */
    if (t >= K.NL - .1 && sOut < 1) quiet(function () {
      g.save(); g.translate(REALX + CARDW / 2 - 14, CARDY + 486 + ry);
      var ss = 1 - .04 * bump(t, K.NL, .14);
      g.scale(ss, ss); peelT(g, -200, 80, sOut);
      onprop(function () { stamp(g, 'NO LINK', 0, 0, t, K.NL - .1, 110, HOT, -.07); });
      g.restore();
    }, sOut > 0);
    /* the bottom plate: 5-DIGIT SHORT CODE from "come", then USPIS's sentence (A2) from "And" */
    var ca = seg(t, K.come - .05, K.come + .07), cOut = eio(seg(t, K.nolink - .42, K.nolink - .24));
    if (ca > 0 && cOut < 1) quiet(function () {
      g.save(); peelT(g, 110, 1300, cOut);
      var x0 = 104, y0 = 1062 + 40 * (1 - eout(ca)), w = 812, h = 278; g.globalAlpha *= ca;
      sheet(g, x0, y0, x0 + w, y0 + h, 6601, PAPER, 'code plate');
      onprop(function () {
        txt(g, SRC.short, x0 + 30, y0 + 62, 72, INK, 'left', 900, DISP, w - 60, 1, 60, 'condensed');
        /* split credits: the 5-digit claim is USPIS's (A3); the example code is USPS's (B9) */
        txt(g, SRC.shortQ, x0 + 30, y0 + 134, 40, '#5d564c', 'left', 900, DISP, 520, 1, 36, 'condensed');
        font(g, 40, 900, DISP, 'condensed'); var qw = g.measureText(SRC.shortQ).width;
        chip(g, SRC.uspis, x0 + 30 + qw + 66, y0 + 136, { px: 38, wt: 900, st: 'condensed', bg: INK, fg: CREAM, r: 10, shadow: false });
        txt(g, SRC.eg, x0 + 30, y0 + 214, 48, INK, 'left', 900, DISP, 520, 1, 44, 'condensed');
        font(g, 48, 900, DISP, 'condensed'); var ew = g.measureText(SRC.eg).width;
        chip(g, SRC.usps, x0 + 30 + ew + 70, y0 + 216, { px: 40, wt: 900, st: 'condensed', bg: INK, fg: CREAM, r: 10, shadow: false });
      });
      g.restore();
    }, ca < 1 || cOut > 0);
    /* the forward beat takes the plate's place: USPIS's 7726 line, then a paper keypad whose letters spell SPAM on "7726" */
    var ka = seg(t, K.fwd - .02, K.fwd + .16);
    if (ka > 0) quiet(function () {
      var ei = eout(ka); g.save(); g.translate(90 * (1 - ei), 0); g.globalAlpha *= seg(ei, 0, .7);
      font(g, 40, 900, DISP, 'condensed'); var qw = g.measureText(SRC.fwdQ).width + 40;
      chip(g, SRC.fwdQ, 316 + qw / 2, 1086, { px: 40, wt: 900, st: 'condensed', bg: PAPER, fg: INK, r: 10 });
      chip(g, SRC.uspis, 316 + qw + 74, 1086, { px: 38, wt: 900, st: 'condensed', bg: INK, fg: CREAM, r: 10, shadow: false });
      [['7', 'PQRS', 3], ['7', 'PQRS', 0], ['2', 'ABC', 0], ['6', 'MNO', 0]].forEach(function (k, i) {
        var lt = K.n77 + .04 + i * .22, li = seg(t, lt, lt + .08), cx = 382 + i * 138, cy = 1244 + 2 * Math.sin(t * 1.8 + i);
        var fl = bump(t, lt, .16), sy = 1 - .5 * fl, sk = 1 + .06 * li;
        g.save(); g.translate(cx, cy - 10 * li); g.scale(sk, sy * sk);
        g.fillStyle = 'rgba(0,0,0,.35)'; rr(g, -58 + 6, -58 + 8, 116, 116, 14); g.fill();
        g.fillStyle = li > .5 ? CREAM : '#d9d1c2'; rr(g, -58, -58, 116, 116, 14); g.fill(); prop(g, 'key ' + i, -58, -58, 58, 58);
        onprop(function () {
          txt(g, k[0], 0, -14, 58, INK, 'center', 900, DISP, 0, 1, 40, 'condensed');
          font(g, 30, 900, DISP, 'condensed'); var lw = g.measureText(k[1]).width, l0 = -lw / 2 + g.measureText(k[1].slice(0, k[2])).width, cw = g.measureText(k[1][k[2]]).width;
          if (li > 0) { g.save(); g.globalAlpha *= li; g.fillStyle = HL; rr(g, l0 - 6, 20, cw + 12, 38, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 4; rr(g, l0 - 6, 20, cw + 12, 38, 7); g.stroke(); g.restore(); }
          txt(g, k[1], 0, 39, 30, INK, 'center', 900, DISP, 0, 1, 30, 'condensed');
        });
        g.restore();
      });
      txt(g, OURS.spells2, 589, 1370, 40, CREAM, 'center', 900, DISP, 560, 1, 36, 'condensed');
      g.restore();
    }, ka < 1);
    var qa = seg(t, K.nolink - .32, K.nolink - .2), qo = eio(seg(t, K.fwd - .16, K.fwd + .04));
    if (qa > 0 && qo < 1) {
      var lines = SRC.nolink.map(function (s) { return { s: s }; });
      var hq = clip2(g, 300, 1032, 616, lines, 38, '', 6701, qa, qo, null, true);
      /* the credit, ≥ 40 px, on its own ink tab under the quote */
      quiet(function () {
        g.save(); var ei = eout(qa), eo = eio(qo); g.translate(110 * (1 - ei), 0); g.globalAlpha *= seg(ei, 0, .7);
        if (eo > 0) { peelT(g, 104, 1420, eo); }
        g.fillStyle = INK; rr(g, 104, 1340, 812, 82, 12); g.fill(); prop(g, 'credit tab', 104, 1340, 916, 1422);
        onprop(function () {
          txt(g, SRC.uspisLong, 510, 1384, 44, CREAM, 'center', 900, DISP, 760, 1, 40, 'condensed');
          chip(g, SRC.updated, 756, 1328, { px: 34, wt: 900, st: 'condensed', bg: HL, fg: INK, r: 10, shadow: false, rot: .02 });
        });
        g.restore();
      }, qa < 1 || qo > 0);
    }
  }

  /* =====================================================================================================
     ACT E: REPORT IT, THEN THE LOOP (report → end). Two equal generic phones, each with only its own maker's credit;
     they merge into the frame-0 phone; WHO?; the link smooths flat; the camera pushes back into the bubble: frame 0
     ===================================================================================================== */
  /* the two report screens are CROPS of the same phone at 1.26 screen scale (1.35× the old side-by-side pair): only the
     bubble and the button, zig-zagged so each maker's label and credit sit beside its own crop at ≥ 36 px */
  var CW = 488, CS = CW / PW, CM = CW * .035, CK = (CW - 2 * CM) / 360, CH = PH * CS;
  function cropCY(top, sy) { return top - CM - sy * CK + CH / 2; }
  var CA = { x0: 92, y0: 470, sy0: 206, sy1: 478 }, CB = { x0: 420, y0: 850, sy0: 206, sy1: 586 };
  function cropPhone(g, C, dx, t, name, extra) {
    var x0 = C.x0 + dx, y1 = C.y0 + (C.sy1 - C.sy0) * CK, cx = x0 + CW / 2, cy = cropCY(C.y0, C.sy0);
    g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x0 + 10, C.y0 + 14, CW, y1 - C.y0);
    g.save(); g.beginPath(); g.rect(x0, C.y0, CW, y1 - C.y0); g.clip();
    phone(g, cx, cy, CW, CH, 0, { noProp: true, draw: function (g2, S2) { threadScreen(g2, S2, t, { peel: .12, tsA: 0, extra: extra, bubName: name + ' bubble' }); } });
    g.restore();
    /* the cut edges: this is a crop, not a whole phone */
    var rng = mulberry(name === 'iphone' ? 7101 : 7102);
    [C.y0, y1].forEach(function (yy, j) {
      g.strokeStyle = 'rgba(244,237,224,.55)'; g.lineWidth = 4; g.beginPath();
      for (var i = 0; i <= 22; i++) { var xx = x0 + CW * i / 22, jy = yy + (rng() - .5) * 7; if (i) g.lineTo(xx, jy); else g.moveTo(xx, jy); }
      g.stroke();
    });
    prop(g, name + ' crop', x0, C.y0, x0 + CW, y1);
  }
  function zOut(t) { var c = .08 * eio(seg(t, K.end - .1, TEND - .44)); return c + (1 - c) * eio(seg(t, TEND - .44, TEND - 1 / 30)); }
  function finaleScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t - TEND, TS); return; }
    var E0 = S('finale').t0, ex = EXITING; if (t < E0 + .05) EXITING = true;
    var go = eio(seg(t, K.reportEnd + .06, K.reportEnd + .5)), lo = eio(seg(t, K.reportEnd + .02, K.reportEnd + .26));
    var litI = seg(t, K.iph - .04, K.iph + .1) * (1 - seg(t, K.andr - .1, K.andr)), litA = seg(t, K.andr - .04, K.andr + .1), rep = bump(t, K.rep - .02, .35);
    var zk = zOut(t), relink = eio(seg(t, K.end + .2, Math.min(K.EN, TEND - .1)));
    function iosExtra(g2) {
      /* the tap: the label presses (10 % darker, 0.96) and a cream underline grows under it in 0.2 s */
      var pr = seg(t, K.iph - .04, K.iph + .16), ps = 1 - .04 * litI;
      g2.save(); g2.translate(180, 447); g2.scale(ps, ps);
      onprop(function () { txt(g2, SRC.iosLink, 0, 2 * rep, 36, litI > .5 ? '#7296d8' : '#7fa6f0', 'center', 800, DISP, 0, 1, 33, 'normal'); });
      g2.restore();
      if (pr > 0 && litI > 0) { g2.globalAlpha *= litI; font(g2, 36, 800, DISP, 'normal'); var uw = g2.measureText(SRC.iosLink).width * ps; g2.fillStyle = CREAM; g2.fillRect(180 - uw / 2, 470, uw * eout(pr), 4); }
    }
    function andExtra(g2) {
      /* Google's condition first: the buttons come with a suspected-spam warning (re-created row) */
      g2.fillStyle = '#f3d58c'; g2.beginPath(); g2.moveTo(44, 424); g2.lineTo(58, 450); g2.lineTo(30, 450); g2.closePath(); g2.fill();
      g2.fillStyle = INK; g2.fillRect(43, 432, 2, 9); g2.fillRect(43, 444, 2, 2);
      onprop(function () { txt(g2, SRC.andWarn, 70, 438, 30, '#f3d58c', 'left', 800, DISP, 260, 1, 26, 'normal'); });
      var s1 = 1 + .06 * rep + .04 * litA;
      g2.save(); g2.translate(180, 494); g2.scale(s1, s1); g2.fillStyle = litA > .5 ? HL : '#7fa6f0'; rr(g2, -150, -27, 300, 54, 27); g2.fill();
      onprop(function () { txt(g2, SRC.andBtn, 0, 1, 32, INK, 'center', 800, DISP, 0, 1, 30, 'normal'); }); g2.restore();
      g2.strokeStyle = 'rgba(127,166,240,.8)'; g2.lineWidth = 3; rr(g2, 30, 530, 300, 50, 25); g2.stroke();
      onprop(function () { txt(g2, SRC.andNot, 180, 555, 30, '#7fa6f0', 'center', 800, DISP, 0, 1, 28, 'normal'); });
    }
    /* the two crops, built under the wipe; they slide apart on the merge */
    if (go < 1) quiet(function () {
      g.save(); g.translate(0, 4 * Math.sin(t * 1.3)); cropPhone(g, CA, -700 * go, t, 'iphone', iosExtra); g.restore();
      g.save(); g.translate(0, 4 * Math.sin(t * 1.2 + 1)); cropPhone(g, CB, 700 * go, t, 'android', andExtra); g.restore();
    }, go > 0);
    /* labels beside each crop: the maker, the button's name, and only that maker's own guide */
    if (lo < 1) quiet(function () {
      [[765, 470, OURS.iphone, '“' + SRC.iosLink.toUpperCase() + '”', SRC.apple2, litI, K.iph], [252, 850, OURS.android, OURS.gm, SRC.google2, litA, K.andr]].forEach(function (L, i) {
        g.save(); peelT(g, L[0] - 150, L[1] + 330, lo);
        chip(g, L[2], L[0], L[1] + 50, { px: 52, wt: 900, st: 'condensed', bg: L[5] > .5 ? HL : CREAM, fg: INK, r: 12, s: 1 + .06 * bump(t, L[6] - .02, .3) });
        txt(g, L[3], L[0], L[1] + 124, 38, CREAM, 'center', 900, DISP, 300, 1, 36, 'condensed');
        txt(g, L[4][0], L[0], L[1] + 196, 36, '#d8d0c2', 'center', 800, DISP, 300, 1, 36, 'condensed');
        txt(g, L[4][1], L[0], L[1] + 238, 36, '#d8d0c2', 'center', 800, DISP, 330, 1, 36, 'condensed');
        tag(g, OURS.recreated, L[0], L[1] + 300, 1, 0, 300, CREAM, 'rgba(16,22,28,.9)', 32);
        g.restore();
      });
    }, lo > 0 || t < E0 + .1);
    /* the frame-0 phone rises in as the crops part, lands on the pop; the link smooths flat; the camera pushes in */
    var rise = 1100 * (1 - eout(seg(t, K.reportEnd + .16, K.MP))), peelNow = .12 * (1 - relink);
    if (rise < 1100) {
      g.save(); camT(g, zk); g.translate(0, rise);
      quiet(function () { phone(g, PA.x, PA.y, PW * PA.s, PH * PA.s, 0, { name: 'phone', noProp: zk > 0, draw: function (g2, S2) { threadScreen(g2, S2, t, { peel: peelNow, tsA: 1 - seg(zk, 0, .5) }); } }); }, rise > 0);
      g.restore();
      quiet(function () { tag(g, OURS.example, PA.x, lerp(612 + rise, 1316, zk), 1, 0, 440, CREAM, 'rgba(16,22,28,.9)', 36); }, rise > 0 || zk > 0);
    }
    EXITING = ex;
    /* WHO? once the phone has landed, in the right column; it lifts before the camera reaches frame 0 */
    var wa = seg(tq(t), K.MP - .04, K.MP + .02), wo = seg(t, TEND - .34, TEND - .2);
    if (wa > 0 && wo < 1) quiet(function () { chip(g, OURS.who, 764, 930 + 5 * Math.sin(t * 2.4) - 40 * wo, { px: 120, wt: 900, st: 'condensed', fg: CREAM, a: wa * (1 - wo), s: lerp(1.15, 1, eout(seg(t, K.MP - .04, K.MP + .14))) * (1 + .06 * bump(t, K.who - .02, .3)) }); }, wa < 1 || wo > 0);
  }

  /* ---------- captions ---------- */
  var CAPGROUPS = { hook: [[3, 3]], read: [[2, 5]], ask: [[3, 4]], look: [[3], [4]], card: [[2], [4, 3]], twist: [[4, 5]], code: [[4, 3], [2]], nolink: [[4, 5]], fwd: [[3], [4]], report: [[4, 4]], end: [[4, 4]] };
  var CAPS = [];
  VO.lines.forEach(function (l) {
    var G = CAPGROUPS[l.id]; if (!G) return; var i = 0;
    G.forEach(function (card0) { var n = card0.reduce(function (a, b) { return a + b; }, 0), ws = l.words.slice(i, i + n); i += n; CAPS.push({ t0: ws[0].t0, t1: ws[ws.length - 1].t1, words: ws, split: card0 }); });
    if (i !== l.words.length) throw new Error('caption groups for ' + l.id + ' cover ' + i + ' of ' + l.words.length + ' words');
  });
  var STRESS = [['hook', 'didn\'t'], ['read', 'hold.'], ['ask', 'fake?'], ['look', 'box.'], ['card', 'card'], ['twist', 'asked'], ['code', 'five-digit'], ['nolink', 'link.'], ['fwd', 'Forward'], ['report', 'Report'], ['end', 'Who']]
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
  var NOISE, SCENES = { threadScene: threadScene, pageScene: pageScene, askedScene: askedScene, pairScene: pairScene, finaleScene: finaleScene };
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
  /* the poster carries its source: the U.S. Postal Inspection Service's sentence is on the plate under it */
  function posterTitle(g) {
    g.save(); g.textBaseline = 'alphabetic'; g.textAlign = 'center';
    function fit(str, px, wst, maxw) { font(g, px, 800, DISP, wst); while (g.measureText(str).width > maxw && px > 34) { px -= 1; font(g, px, 800, DISP, wst); } return px; }
    var a = 'Did USPS really text you?', ap = fit(a, 60, 'semi-expanded', 800);
    g.fillStyle = CREAM; g.fillText(a, CX, 352);
    var b = 'Postal inspectors: a real one has no link.', bp = fit(b, 56, 'condensed', 800);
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
  var GAIN = { f0: 0.0124, sl: 0.01051, hp: 0.01463, mg: 0.005041, bx: 0.0126, th: 0.002569, tw: 0.0182, fl: 0.01463, nl: 0.002667, fw: 0.005734, mp: 0.005442, en: 0.0084 };   /* relative only: render.mjs peak-normalizes the stem; voiceover.py sets the voice from duck.smr_db against the room bed. Levelled on the jury meter (r1/jmeter.py) */
  var TYPE = { f0: 'tick', sl: 'slap', hp: 'pop', mg: 'knock', bx: 'knock', th: 'thump', tw: 'tick', fl: 'click', nl: 'thump', fw: 'slap', mp: 'pop', en: 'tick' };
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
  var HOLD = { t0: K.NL, t1: K.fwd };
  SC.forEach(function (s, i) { s.t1 = i + 1 < SC.length ? SC[i + 1].t0 : DUR; });
  SHOTS = SC.map(function (s) { return { id: s.id, name: s.name, t0: s.t0, t1: s.t1 }; });
  window.FILM = { POSTERPX: function () { return POSTERPX; }, bare: function () { ctx.setTransform(1, 0, 0, 1, 0, 0); stage(ctx); }, W: W, H: H, DUR: DUR, TEND: TEND, POSTER: Math.round((K.NL + .75) * 30) / 30 + 1 / 60, SLUG: 'deliverytext', SHOTS: SHOTS, init: init, render: render, frame: frame, LIVE: LIVE, K: K, GT: GT, HOLD: HOLD, SC: SC, CAPMIN: function () { return CAPMIN; } };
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
