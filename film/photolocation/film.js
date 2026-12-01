/* "Your photo knows where you were." — Factory #46 (photolocation) on Tech, explained, after ../deliverytext/ (#45).
   A vertical explainer written in code, narrated first and cut to the voice: every visual beat is keyed to a word time
   from vo/vo.js (window.VO, written by tools/voiceover.py) with at(id, word). Pure function of t.
   Contract: window.FILM, DUR, render(t), READY, EV, TEXTS(t), SCORE(ctx).
   All cut paper, no people (no hands, no faces, no friend drawn): a paper print of a made-up puppy on a couch, its info
   flap with a hand-drawn map (no real place, no coordinates), a coral pin with a HOME tag, a paper house, generic
   phones (round punch-hole, no logo) with re-created screens, two paper slots, an envelope, an eraser and a paper camera.
   The native move: the coral pin that rides along (and the string that ties it to HOME); every scene change is a torn
   strip of photo paper sweeping one axis. Props stay whole inside x 92–928, y 302–1428. */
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
     THE SOURCES' STRINGS (one block, so a correction is one edit). BRIEF.md §3a, read by curl 2026-12-01:
       A = Google Photos Help 6153599 "Understand, find & edit your photos' locations"; B = Google Photos Help 9921876
       "Change your camera location settings"; C = Apple iPhone User Guide (iOS 27) "Share photos and videos on iPhone";
       C26 = the same page, iOS 26 version; D/E = Apple "See photo and video information" / "Browse … by location";
       F = Apple "Control the location information you share on iPhone".
     Every string the picture quotes is here, word for word (upper-cased for the paper type; line breaks are only where
     the paper wraps). "…" marks each cut. The film's own labels are in OURS; the made-up example is in EX.
     ===================================================================================================== */
  var SRC = {
    scope: ['IF YOUR CAMERA', 'SAVED IT'],                                                    /* A1 "Your photo may have a location if your device's camera saves your location with the photo…" */
    swipe: ['SWIPE UP OR', 'TAP (i)'],                                                        /* D15 "…then swipe up or tap [info]." */
    share: ['“NOTE: SHARING A', 'PHOTO OR VIDEO', 'INCLUDES SHARING ITS', 'ASSOCIATED METADATA,', 'SUCH AS DATE AND TIME,', 'LOCATION, DEVICE,', 'AND CAPTIONS.”'],   /* C12, the whole sentence */
    convo: ['“LOCATION SHARING', 'IS TURNED OFF', 'BY DEFAULT.”'],                                                   /* A4, its second sentence whole (the slot names the scope: new conversations) */
    email: ['“…WHEN YOU DOWNLOAD', 'AND EMAIL THEM…', 'THE ORIGINAL LOCATION', 'YOUR DEVICE SAVED', 'SHOWS…”'],            /* A3, three cuts marked */
    remove: ['“…AUTOMATICALLY', 'ADDED BY YOUR CAMERA,', 'YOU CAN\'T UPDATE OR', 'REMOVE THE LOCATION', 'IN GOOGLE PHOTOS.”'],   /* A2 from "automatically" to the end */
    ios26: ['iOS 26 GUIDE:', 'SHARE › OPTIONS ›', 'LOCATION OFF · APPLE'],                    /* C26 item 14, version-scoped fine print (never in the voice, not on the iOS 27 page) */
    iosHead: 'Settings', iosRows: ['Privacy & Security', 'Location Services', 'Camera'], never: 'Never',   /* F19 path; "Never" from B11 */
    andHead: 'Camera settings', andRows: ['Save location', 'Location tags'], andWho: ['PIXEL', 'SAMSUNG'],          /* B9 "Turn on or off Save location", B10 "…Location tags" */
    google: 'GOOGLE', apple: 'APPLE', gph: 'GOOGLE PHOTOS HELP', appleTab: ['APPLE · iPHONE', 'USER GUIDE'],
    iosCred: ['APPLE + GOOGLE', 'PHOTOS HELP'], andCred: ['GOOGLE', 'PHOTOS HELP']
  };
  var EX = { when: 'EXAMPLE · SAT 4:12 PM', to: '(312) 555-0123', from: '(312) 555-0147' };   /* made up: a 555-01xx fictional number, a made-up time */
  var OURS = {
    home: 'HOME', query: ['DO PHOTOS', 'SHOW', 'LOCATION?'], recreated: 'RE-CREATED', example: 'RE-CREATED · EXAMPLE',
    shown: ['SHOWN IN', 'PHOTOS'], sentQ: ['SENT', 'WITH IT?'], sent: 'SENT WITH IT', later: ['ONE TEXT', 'LATER'],
    s1: ['NEW GOOGLE PHOTOS', 'CONVERSATIONS'], s2: ['DOWNLOAD + EMAIL'], inside: 'INSIDE GOOGLE PHOTOS', ingp: 'IN GOOGLE PHOTOS', off: 'OFF BY DEFAULT', shows: 'IT SHOWS',
    eraser: 'REMOVE LOCATION', stamp: 'CAN\'T\nREMOVE', now: 'FROM NOW ON', newp: 'NEW PHOTOS', how: ['HOW', 'MANY?']
  };

  var K = {
    hook: start('hook'), knows: at('hook', 'knows'), where: at('hook', 'where'), hookEnd: lend('hook'),
    check: start('check'), up: at('check', 'up,'), there: at('check', 'there\'s'), loc: at('check', 'location.'), checkEnd: lend('check'),
    ask: start('ask'), send: at('ask', 'send'), does: at('ask', 'does'), go: at('ask', 'go'), too: at('ask', 'too?'), askEnd: lend('ask'),
    story: start('story'), text: at('story', 'text'), puppy: at('story', 'puppy'), from: at('story', 'from'), couch: at('story', 'couch.'), storyEnd: lend('story'),
    apple: start('apple'), sharing: at('apple', 'sharing'), includes: at('apple', 'includes'), aloc: at('apple', 'location.'), appleEnd: lend('apple'),
    rides: start('rides'), home: at('rides', 'home'), ridesW: at('rides', 'rides'), along: at('rides', 'along'), puppy2: at('rides', 'puppy.'), ridesEnd: lend('rides'),
    chats: start('chats'), chatsW: at('chats', 'chats,'), off: at('chats', 'off'), dflt: at('chats', 'default.'), chatsEnd: lend('chats'),
    email: start('email'), download: at('email', 'download'), emailW: at('email', 'email'), it2: at('email', 'it?', 1), google: at('email', 'Google'), shows: at('email', 'shows.'), emailEnd: lend('email'),
    remove: start('remove'), camera: at('remove', 'camera'), added: at('remove', 'added'), gp: at('remove', 'Google'), cant: at('remove', 'can\'t'), removeW: at('remove', 'remove'), removeEnd: lend('remove'),
    fix: start('fix'), stop: at('fix', 'stop'), camF: at('fix', 'camera.'), fixEnd: lend('fix'),
    iphone: start('iphone'), iph: at('iphone', 'iPhone,'), set: at('iphone', 'set'), cams: at('iphone', 'Camera\'s'), iloc: at('iphone', 'location'), never: at('iphone', 'Never.'), iphoneEnd: lend('iphone'),
    android: start('android'), andr: at('android', 'Android,'), turn: at('android', 'turn'), camS: at('android', 'camera\'s'), settings: at('android', 'settings.'), androidEnd: lend('android'),
    end: start('end'), checkE: at('end', 'check'), five: at('end', 'five.'), how: at('end', 'How'), know: at('end', 'know?'), endEnd: lend('end')
  };
  /* the hits: each one sits in a voice gap and lands on a visible beat */
  (function () {
    placeV('f0', 'tick', .02, 0, K.hook - .02);                                    /* frame 0: the pin taps the map (under the first word's level) */
    placeV('sl', 'slap', K.hookEnd + .1, K.hookEnd, K.check + .04);                  /* the search card lands */
    placeV('fp', 'pop', K.checkEnd + .14, K.checkEnd, K.ask + .04);                 /* the flap snaps open, the pin ring closes */
    placeV('sb', 'knock', K.askEnd + .12, K.askEnd, K.story + .04);                 /* the photo lifts off for the text */
    placeV('hs', 'tick', K.storyEnd + .3, K.storyEnd, K.apple + .04);              /* the HOME house lands, the string pulls taut */
    placeV('ap', 'pop', K.appleEnd + .12, K.appleEnd, K.rides + .04);               /* the pin pulses: SENT WITH IT */
    place('rd', 'thump', K.ridesEnd + .3, .2, K.ridesEnd, K.chats - .25);           /* the photo lands on the friend's phone, the string snaps taut */
    placeV('ch', 'tick', K.chatsEnd + .3, K.chatsEnd, K.email + .04);              /* the pin lands on the slot floor */
    placeV('em', 'slap', K.emailEnd + .3, K.emailEnd, K.remove + .04);             /* the envelope's flap shuts */
    place('rm', 'thump', K.removeEnd + .22, .2, K.removeEnd, K.fix - .3);           /* the eraser bounces off: CAN'T REMOVE, the push */
    placeV('fx', 'knock', K.fixEnd + .14, K.fixEnd, K.iphone + .04);                /* the pin knocks on the camera's open slot */
    placeV('ip', 'click', K.iphoneEnd + .12, K.iphoneEnd, K.android + .04);         /* the slot is shut: the pin bounces off */
    placeV('an', 'pop', K.androidEnd + .3, K.androidEnd, K.end + .04);             /* the phones part, the photo rises */
    placeV('en', 'tick', K.endEnd + .1, K.endEnd, DUR - .06);                       /* the pin settles on the map: frame 0 again */
  })();
  function gt(n, d) { return GT[n] != null ? GT[n] : d; }
  K.F0 = gt('f0', .02); K.SL = gt('sl', K.hookEnd + .22); K.FP = gt('fp', K.checkEnd + .14); K.SB = gt('sb', K.askEnd + .12);
  K.HS = gt('hs', K.storyEnd + .3); K.AP = gt('ap', K.appleEnd + .12); K.RD = gt('rd', K.ridesEnd + .3); K.CH = gt('ch', K.chatsEnd + .3);
  K.EM = gt('em', K.emailEnd + .3); K.RM = gt('rm', K.removeEnd + .22); K.FX = gt('fx', K.fixEnd + .14); K.IP = gt('ip', K.iphoneEnd + .12);
  K.AN = gt('an', K.androidEnd + .3); K.EN = gt('en', K.endEnd + .1);
  var TEND = Math.round(DUR * 30) / 30;                      /* frame 0 of the next loop sits at TEND */
  var SC = [
    { id: 'photo', fn: 'photoScene', name: 'The photo', t0: 0 },
    { id: 'thread', fn: 'threadScene', name: 'One text', t0: K.story, tw: .36 },
    { id: 'paths', fn: 'pathsScene', name: 'Google Photos', t0: K.chats, tw: .36, dir: -1 },
    { id: 'fix', fn: 'fixScene', name: 'At the camera', t0: K.fix, tw: .36, dir: -1 }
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

  /* =====================================================================================================
     PROPS (all cut paper, no people, no hands, no logos)
     ===================================================================================================== */
  /* the photo: a paper print of a cut-paper puppy on a couch (made up). Drawn in a 520-wide local space about its
     centre; w = printed width. o.ring 0..1 pencils a ring round the couch; o.border 0..1 fades the white border (a
     photo in a text bubble has none); o.name measures it */
  var PRH = 492;   /* print height at w 520 */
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
  function puppyScene(g) {
    g.fillStyle = '#6f8f8a'; g.fillRect(-240, -230, 480, 390);                              /* wall */
    for (var i = 0; i < 6; i++) piece(g, ptsRR(-240 + i * 84, -236, 30, 340, 0), '#7f9f99', 8100 + i, 3, 0);   /* wallpaper strips */
    piece(g, ptsRR(96, -196, 112, 120, 8), '#d8e2dc', 8110, 3, 4);                          /* window */
    piece(g, ptsRR(148, -196, 9, 120, 0), '#6f8f8a', 8111, 1.5, 0); piece(g, ptsRR(96, -140, 112, 9, 0), '#6f8f8a', 8112, 1.5, 0);
    piece(g, ptsRR(-250, 96, 500, 70, 0), '#7a5a3a', 8113, 4, 0);                            /* floor */
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(-240, 96, 480, 8);
    /* the couch: mustard, back, seat, two arms, little legs */
    piece(g, ptsRR(-200, 86, 14, 20, 0), '#5b4330', 8120, 1.5); piece(g, ptsRR(168, 86, 14, 20, 0), '#5b4330', 8121, 1.5);
    piece(g, ptsRR(-206, -62, 380, 112, 34), '#c98f2f', 8122, 4, 4);
    piece(g, ptsRR(-218, 16, 404, 78, 20), '#dca443', 8123, 4, 4);
    g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(-12, -50, 5, 64); g.fillRect(-12, 22, 5, 66);
    piece(g, ptsRR(-240, -16, 58, 108, 24), '#b97f27', 8124, 3, 4); piece(g, ptsRR(162, -16, 58, 108, 24), '#b97f27', 8125, 3, 4);
    /* the puppy, sitting on the left cushion */
    piece(g, [[-14, 44], [8, 30], [26, 10], [34, -14], [30, -28], [42, -24], [44, -6], [36, 16], [16, 40], [-6, 52]], '#a77a45', 8130, 2.5, 3);   /* tail */
    piece(g, ptsEl(-64, 12, 66, 74), '#c99a5c', 8131, 3.5, 4);                              /* body */
    piece(g, ptsEl(-70, 26, 34, 50), '#ecd8ad', 8132, 3, 2);                                /* chest */
    piece(g, ptsEl(-98, 82, 22, 13), '#c99a5c', 8133, 2, 3); piece(g, ptsEl(-42, 82, 22, 13), '#c99a5c', 8134, 2, 3);   /* paws */
    piece(g, ptsEl(-60, -86, 54, 50), '#d3a768', 8135, 3.5, 4);                             /* head */
    piece(g, ptsEl(-104, -78, 18, 42, .32), '#6b4526', 8136, 2.5, 3); piece(g, ptsEl(-16, -80, 18, 42, -.32), '#6b4526', 8137, 2.5, 3);   /* ears */
    piece(g, ptsEl(-60, -62, 28, 20), '#efdcb4', 8138, 2, 2);                               /* snout */
    g.fillStyle = INK; el(g, -60, -72, 9, 7); el(g, -80, -98, 6, 7); el(g, -40, -98, 6, 7);  /* nose, eyes */
    piece(g, ptsEl(-56, -48, 7, 9), '#e07a7a', 8139, 1.2, 0);                               /* tongue */
  }
  function photoPrint(g, cx, cy, w, rot, o) {
    o = o || {}; var s = w / 520, bd = o.border == null ? 1 : o.border;
    g.save(); g.translate(cx, cy); g.rotate(rot || 0); g.scale(s, s);
    if (bd > 0) {
      g.fillStyle = 'rgba(0,0,0,.4)'; rr(g, -260 + 10, -246 + 14, 520, PRH, 8); g.fill();
      g.save(); g.globalAlpha *= bd; g.fillStyle = '#f7f2e8'; rr(g, -260, -246, 520, PRH, 8); g.fill();
      rr(g, -260, -246, 520, PRH, 8); grainIn(g, -260, -246, 520, PRH, 9101, .7); g.restore();
    }
    if (!o.noProp) prop(g, o.name || 'photo', -260, -246, 260, 246);
    g.save(); rr(g, -240, -230, 480, 390, bd < 1 ? 26 * (1 - bd) + 2 : 2); g.clip(); puppyScene(g);
    g.beginPath(); g.rect(-240, -230, 480, 390); grainIn(g, -240, -230, 480, 390, 9102, .6);
    g.restore();
    if (o.ring > 0) {   /* a pencil ring round the couch */
      g.save(); g.strokeStyle = '#2a2420'; g.lineWidth = 7 / Math.max(.5, s * 1.1); g.lineCap = 'round'; g.beginPath();
      for (var i = 0; i <= 40 * clamp(o.ring, 0, 1); i++) { var a = -2.2 + i / 40 * 6.9, rx = 250 + 8 * Math.sin(i * .7), ry = 104 + 6 * Math.cos(i * .9); if (i) g.lineTo(-20 + rx * Math.cos(a), 18 + ry * Math.sin(a)); else g.moveTo(-20 + rx * Math.cos(a), 18 + ry * Math.sin(a)); }
      g.stroke(); g.restore();
    }
    g.restore();
  }
  /* the corner of a print where the pin sticks: local (214, -200) */
  function printCorner(cx, cy, w, rot) { var s = w / 520, c = Math.cos(rot || 0), sn = Math.sin(rot || 0), lx = 214 * s, ly = -200 * s; return { x: cx + lx * c - ly * sn, y: cy + lx * sn + ly * c }; }

  /* the coral pin: a teardrop standing on its tip at (x, y); o.tag shows the HOME tag beside it */
  function pin(g, x, y, s, o) {
    o = o || {}; s = s || 1;
    g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); g.scale(s, s);
    g.fillStyle = 'rgba(0,0,0,.3)'; el(g, 6, 4, 18, 6);
    g.fillStyle = PIN2; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-12, -22, -34, -38, -34, -62); g.arc(0, -62, 34, Math.PI, 0); g.bezierCurveTo(34, -38, 12, -22, 0, 0); g.fill();
    g.fillStyle = PIN; g.beginPath(); g.moveTo(-3, -6); g.bezierCurveTo(-13, -24, -30, -40, -30, -62); g.arc(0, -62, 30, Math.PI, 0); g.bezierCurveTo(30, -40, 10, -24, -3, -6); g.fill();
    g.fillStyle = 'rgba(255,255,255,.28)'; el(g, -12, -76, 8, 12);
    g.fillStyle = CREAM; el(g, 0, -62, 12, 12);
    if (!o.noProp) prop(g, o.name || 'pin', -34, -96, 34, 0);
    if (o.tag > 0) onprop(function () {
      if (o.tagL) { var tw0 = tw(g, OURS.home, 52, 900, 'condensed') + 52 * .64; chip(g, OURS.home, -16 - tw0 / 2 - 6 * (1 - o.tag), -70, { px: 52, wt: 900, st: 'condensed', bg: CREAM, fg: INK, line: INK, lw: 3, r: 8, rot: -.03, a: o.tag }); }
      else chip(g, OURS.home, 84 + 6 * (1 - o.tag), -64, { px: 44, wt: 900, st: 'condensed', bg: CREAM, fg: INK, line: INK, lw: 4, r: 10, rot: -.04, a: o.tag, s: o.tagS || 1 });
    });
    g.restore();
  }
  /* the coral string from (x0, y0) to (x1, y1), sagging; k 0..1 draws it from the first end */
  function cord(g, x0, y0, x1, y1, sag, k, t, thick, pulse) {
    if (k <= 0) return; var th = thick || 1;
    var mx = (x0 + x1) / 2 + 6 * Math.sin(t * 1.7), my = (y0 + y1) / 2 + (sag || 0) + 5 * Math.sin(t * 2.1 + 1), n = 36, m = Math.round(n * clamp(k, 0, 1));
    function pt(f) { var a = (1 - f) * (1 - f), b = 2 * f * (1 - f), c = f * f; return [a * x0 + b * mx + c * x1, a * y0 + b * my + c * y1]; }
    [['rgba(0,0,0,.3)', 9, 4], [PIN2, 7, 0], [PIN, 4, -1]].forEach(function (L) {
      g.save(); g.strokeStyle = L[0]; g.lineWidth = L[1] * th; g.lineCap = 'round'; g.lineJoin = 'round'; g.translate(0, L[2] + (L[2] > 0 ? 2 : 0)); g.beginPath();
      for (var i = 0; i <= m; i++) { var p = pt(i / n); if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }
      g.stroke(); g.restore();
    });
    if (pulse > 0 && pulse < 1) { var q = pt(eio(pulse) * clamp(k, 0, 1)), pr = 9 * th + 6 * Math.sin(Math.PI * pulse); g.fillStyle = PIN; el(g, q[0], q[1], pr, pr); g.fillStyle = CREAM; el(g, q[0], q[1], pr * .4, pr * .4); }   /* a coral pulse runs the rope: "home rides" */
    return pt(.5);
  }
  /* a small paper house, bottom centre at (x, y); its label HOME sits on a tag to the right */
  function house(g, x, y, s, o) {
    o = o || {}; s = s || 1;
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = 'rgba(0,0,0,.35)'; el(g, 8, 6, 96, 12);
    piece(g, ptsRR(34, -168, 26, 54, 0), '#5c4a63', 9310, 2.5);                               /* chimney */
    piece(g, ptsRR(-78, -104, 156, 104, 6), '#e2c68f', 9311, 3.5, 4);                          /* walls */
    g.beginPath(); g.rect(-78, -104, 156, 104); grainIn(g, -78, -104, 156, 104, 9301, .8);
    var roof = []; [[-96, -98], [0, -176], [96, -98]].forEach(function (p, i, A) { var q = A[(i + 1) % 3]; for (var k = 0; k < 6; k++) roof.push([lerp(p[0], q[0], k / 6), lerp(p[1], q[1], k / 6)]); });
    piece(g, roof, '#6a5672', 9312, 3.5, 4);                                                     /* roof */
    g.fillStyle = 'rgba(255,255,255,.12)'; poly(g, [[-90, -100], [0, -170], [-6, -100]]); g.fill();
    piece(g, ptsRR(-20, -62, 40, 62, 4), '#4a3a2c', 9313, 2, 2);                               /* door */
    piece(g, ptsRR(-64, -80, 32, 30, 3), HL, 9314, 2, 2); piece(g, ptsRR(32, -80, 32, 30, 3), HL, 9315, 2, 2);   /* lit windows */
    if (!o.noProp) prop(g, 'house', -96, -176, 96, 0);
    g.restore();
    if (o.tag > 0) chip(g, OURS.home, x + 96 * s + 82, y - 40 * s, { px: 44, wt: 900, st: 'condensed', bg: CREAM, fg: INK, line: INK, lw: 4, r: 10, rot: .03, a: o.tag });
  }
  /* the info flap under the print: a paper map (made up, no real streets) with the house at the pin; the row on top
     is our example's time card */
  var FL = { x0: 136, y0: 900, w: 488, h: 520 };
  function mapPin(F) { return { x: F.x0 + F.w * .9, y: F.y0 + 330 }; }   /* right of centre: the big HOME tag sits to its left */
  function flap(g, F, t, o) {
    o = o || {};
    var x0 = F.x0, y0 = F.y0, w = F.w, h = F.h;
    sheet(g, x0, y0, x0 + w, y0 + h, 9201, '#efe8da', 'flap');
    if (o.when > 0) onprop(function () { txt(g, EX.when, x0 + 24, y0 + 40, 38, INK, 'left', 900, DISP, w - 48, o.when, 36, 'condensed'); });
    var mx0 = x0 + 16, my0 = y0 + 78, mw = w - 32, mh = h - 94;
    g.save(); rr(g, mx0, my0, mw, mh, 14); g.clip();
    g.fillStyle = '#d9dcc0'; g.fillRect(mx0, my0, mw, mh);
    g.fillStyle = '#b7c595'; g.beginPath(); g.ellipse(mx0 + mw * .2, my0 + mh * .78, 92, 64, .3, 0, 6.283); g.fill();   /* a park */
    g.fillStyle = '#c9d3df'; g.beginPath(); g.moveTo(mx0 + mw * .78, my0); g.quadraticCurveTo(mx0 + mw * .9, my0 + mh * .5, mx0 + mw, my0 + mh * .62); g.lineTo(mx0 + mw, my0); g.fill();   /* a pond */
    var R = [[[0, .34], [1, .3]], [[0, .74], [1, .8]], [[.3, 0], [.26, 1]], [[.7, 0], [.74, 1]], [[0, .05], [.55, .55]]];
    [['#8f8a7c', 26], ['#f8f3e7', 18]].forEach(function (L) {
      g.strokeStyle = L[0]; g.lineWidth = L[1]; g.lineCap = 'round';
      R.forEach(function (r) { g.beginPath(); g.moveTo(mx0 + mw * r[0][0], my0 + mh * r[0][1]); g.lineTo(mx0 + mw * r[1][0], my0 + mh * r[1][1]); g.stroke(); });
    });
    g.fillStyle = 'rgba(33,29,38,.18)'; [[.08, .12], [.42, .12], [.82, .45], [.08, .5], [.45, .9], [.86, .9]].forEach(function (b) { rr(g, mx0 + mw * b[0], my0 + mh * b[1], 54, 34, 4); g.fill(); });
    g.beginPath(); g.rect(mx0, my0, mw, mh); grainIn(g, mx0, my0, mw, mh, 9202, .7);
    g.restore();
    var P = mapPin(F);
    house(g, P.x, P.y + 12, .34, { noProp: true });
    if (o.ring > 0) { g.save(); g.strokeStyle = INK; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.ellipse(P.x, P.y - 104, 112, 134, 0, -1.7, -1.7 + 6.6 * clamp(o.ring, 0, 1)); g.stroke(); g.restore(); }
  }
  /* a paper swipe-up arrow (cream), centre (x, y) */
  function swipeArrow(g, x, y, a, s) {
    if (a <= 0) return;
    g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s || 1, s || 1);
    g.fillStyle = 'rgba(0,0,0,.35)'; poly(g, [[-34 + 6, 120 + 8], [-34 + 6, -10 + 8], [-80 + 6, -10 + 8], [0 + 6, -110 + 8], [80 + 6, -10 + 8], [34 + 6, -10 + 8], [34 + 6, 120 + 8]]); g.fill();
    g.fillStyle = CREAM; poly(g, [[-34, 120], [-34, -10], [-80, -10], [0, -110], [80, -10], [34, -10], [34, 120]]); g.fill();
    g.strokeStyle = INK; g.lineWidth = 4; g.stroke();
    g.restore();
  }
  /* the send button: a teal circle with an up arrow */
  function sendBtn(g, x, y, r, a) {
    if (a <= 0) return;
    g.save(); g.globalAlpha *= a;
    g.fillStyle = 'rgba(0,0,0,.35)'; el(g, x + 6, y + 9, r, r);
    g.fillStyle = OUTB; el(g, x, y, r, r);
    g.strokeStyle = CREAM; g.lineWidth = r * .16; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x, y + r * .5); g.lineTo(x, y - r * .5); g.moveTo(x - r * .42, y - r * .08); g.lineTo(x, y - r * .5); g.lineTo(x + r * .42, y - r * .08); g.stroke();
    prop(g, 'send button', x - r, y - r, x + r, y + r);
    g.restore();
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
  /* the generic phone (dark body, round punch-hole, no notch, no logo) at scale s */
  var PW = 380, PH = 670;
  function phoneAt(g, P, draw, o) { o = o || {}; phone(g, P.x, P.y, PW * P.s, PH * P.s, P.rot || 0, { name: o.name || 'phone', noProp: o.noProp, draw: draw }); }
  function screenK(P) { var w = PW * P.s, m = Math.max(8, w * .035); return { x0: P.x - w / 2 + m, y0: P.y - PH * P.s / 2 + m, k: (w - 2 * m) / 360 }; }
  function toWorld(P, sx, sy) { var G = screenK(P); return { x: G.x0 + sx * G.k, y: G.y0 + sy * G.k, k: G.k }; }
  /* the Messages-style thread (re-created): a back chevron, a round avatar, the made-up number, an input bar */
  function threadChrome(g, hh, who) {
    g.fillStyle = SCREEN; g.fillRect(0, 0, 360, hh);
    g.strokeStyle = CREAM; g.lineWidth = 5; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(34, 78); g.lineTo(22, 92); g.lineTo(34, 106); g.stroke();
    g.fillStyle = '#2f3744'; el(g, 180, 86, 26, 26); g.fillStyle = '#4a5463'; el(g, 180, 80, 9, 9); el(g, 180, 102, 15, 8);
    if (who) onprop(function () { txt(g, who, 180, 140, 33, CREAM, 'center', 800, DISP, 320, 1, 30, 'condensed'); });
    g.fillStyle = 'rgba(244,237,224,.12)'; g.fillRect(0, 166, 360, 3);
    g.strokeStyle = 'rgba(244,237,224,.28)'; g.lineWidth = 3; rr(g, 20, hh - 64, 320, 46, 23); g.stroke();
  }
  /* a paper luggage tag hanging from (x, y) on a short loop: our label LOCATION: SENT WITH IT (jury r1: no pin drawn
     into the recipient's screen; no source shows the recipient's UI) */
  function ltag(g, x, y, a, rot) {
    if (a <= 0) return;
    var w = 286, h = 116;
    g.save(); g.globalAlpha *= clamp(a, 0, 1); g.translate(x, y); g.rotate(rot || 0);
    g.strokeStyle = '#8f877b'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); g.lineTo(8, 34 + h / 2); g.stroke();
    g.translate(-w + 30, 34);
    var P = [[0, 0], [w - 26, 0], [w, 18], [w, h - 18], [w - 26, h], [0, h]];
    piece(g, P, PAPER, 9160, 2.5, 5);
    g.beginPath(); g.rect(0, 0, w, h); grainIn(g, 0, 0, w, h, 9161, .8);
    g.fillStyle = '#2a3040'; el(g, w - 22, h / 2, 9, 9);
    prop(g, 'location tag', 0, 0, w, h);
    onprop(function () { txt(g, 'LOCATION:', 20, 36, 40, '#5d564c', 'left', 900, DISP, w - 60, 1, 36, 'condensed'); txt(g, 'SENT WITH IT', 20, 82, 46, INK, 'left', 900, DISP, w - 50, 1, 40, 'condensed'); });
    g.restore();
  }
  /* an image bubble: the photo, no border, rounded; outgoing (teal rim, right) or incoming (cream rim, left) */
  var IMG = { w: 250, x: 92, xi: 18, y: 196 };
  function imgBubble(g, x, y, w, out, o) {
    o = o || {}; var h = w * 390 / 480;
    g.fillStyle = 'rgba(0,0,0,.35)'; rr(g, x + 4, y + 7, w + 12, h + 12, 24); g.fill();
    g.fillStyle = out ? OUTB : BUBBLE; rr(g, x - 6, y - 6, w + 12, h + 12, 24); g.fill();
    g.save(); g.translate(x + w / 2, y + h / 2); var s = w / 480; g.scale(s, s); g.translate(0, 35);
    g.save(); rr(g, -240, -230, 480, 390, 20); g.clip(); puppyScene(g); g.restore();
    if (o.ring > 0) { g.strokeStyle = '#2a2420'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); for (var i = 0; i <= 40 * clamp(o.ring, 0, 1); i++) { var a = -2.2 + i / 40 * 6.9, px0 = -20 + 248 * Math.cos(a), py0 = 18 + 100 * Math.sin(a); if (i) g.lineTo(px0, py0); else g.moveTo(px0, py0); } g.stroke(); }
    g.restore();
    prop(g, o.name || 'photo bubble', x - 6, y - 6, x + w + 6, y + h + 6);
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
  /* a paper eraser: a two-tone block with its sleeve label; centre (x, y) */
  function eraser(g, x, y, rot, s) {
    g.save(); g.translate(x, y); g.rotate(rot || 0); g.scale(s || 1, s || 1);
    g.fillStyle = 'rgba(0,0,0,.4)'; rr(g, -170 + 10, -72 + 14, 340, 144, 16); g.fill();
    g.fillStyle = '#efe4df'; rr(g, -170, -72, 340, 144, 16); g.fill();
    g.fillStyle = '#d9cdc6'; g.fillRect(-170, 40, 340, 14);
    g.fillStyle = '#2f5d8c'; rr(g, -100, -76, 270, 152, 10); g.fill();                          /* the sleeve */
    g.beginPath(); g.rect(-170, -72, 340, 144); grainIn(g, -170, -72, 340, 144, 9501, .9);
    prop(g, 'eraser', -170, -76, 170, 76);
    onprop(function () { txt(g, 'REMOVE', 35, -26, 52, CREAM, 'center', 900, DISP, 250, 1, 52, 'condensed'); txt(g, 'LOCATION', 35, 32, 52, CREAM, 'center', 900, DISP, 250, 1, 52, 'condensed'); });
    g.restore();
  }
  /* the paper camera: slate body, lens rings, shutter button, the pin slot on top (`shut` 0 open .. 1 closed) */
  function camera(g, cx, cy, s, shut, o) {
    o = o || {};
    g.save(); g.translate(cx, cy); g.scale(s, s);
    g.fillStyle = 'rgba(0,0,0,.42)'; rr(g, -210 + 12, -130 + 16, 420, 270, 40); g.fill();
    g.fillStyle = '#46505e'; rr(g, -120, -168, 150, 60, 14); g.fill();                         /* the top hump */
    g.fillStyle = '#3a4452'; rr(g, -210, -130, 420, 270, 40); g.fill();
    g.beginPath(); g.rect(-210, -130, 420, 270); grainIn(g, -210, -130, 420, 270, 9601, 1);
    g.fillStyle = '#2b333e'; g.fillRect(-210, -40, 420, 26);
    g.fillStyle = '#c9a46a'; el(g, 0, 10, 104, 104); g.fillStyle = '#1b2028'; el(g, 0, 10, 82, 82);
    g.fillStyle = '#2f4a5c'; el(g, 0, 10, 56, 56); g.fillStyle = 'rgba(255,255,255,.3)'; el(g, -20, -10, 16, 12);
    g.fillStyle = '#d9d1c2'; rr(g, 120, -150, 56, 26, 8); g.fill();                            /* shutter button */
    g.fillStyle = HL; el(g, -160, -92, 14, 14);
    /* the pin slot on the hump: a dark mouth, a cream lid that slides shut */
    g.fillStyle = '#0d1116'; rr(g, -92, -158, 94, 22, 8); g.fill();
    var sk = clamp(shut, 0, 1); if (sk > 0) { g.fillStyle = CREAM; rr(g, -96, -162, 102 * sk, 30, 8); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; rr(g, -96, -162, 102 * sk, 30, 8); g.stroke(); }
    if (!o.noProp) prop(g, 'camera', -210, -168, 210, 140);
    g.restore();
  }
  function slotMouth(cx, cy, s) { return { x: cx - 45 * s, y: cy - 158 * s }; }
  /* re-created settings screens: rows ending in a neutral chevron; `lit` per row lights it (no switches) */
  function settingsScreen(g, S, t, head, rows, lit, sub) {
    scr(g, S, function (g2, hh) {
      g2.fillStyle = '#12161d'; g2.fillRect(0, 0, 360, hh);
      onprop(function () { txt(g2, head, 24, 118, 48, CREAM, 'left', 900, DISP, 320, 1, 45, 'condensed'); });
      var rh = sub ? 112 : 84, sp = rh + 14;
      rows.forEach(function (r, i) {
        var y = 170 + i * sp, L = lit[i] || 0;
        g2.fillStyle = L > 0 ? mixc(hex('#232a35'), hex('#efe6d4'), L) : '#232a35'; rr(g2, 14, y, 332, rh, 6); g2.fill();
        if (L > 0) { g2.fillStyle = INK; g2.globalAlpha *= L; g2.fillRect(14, y, 12, rh); g2.globalAlpha /= L; }
        onprop(function () {
          txt(g2, r, 32, y + (sub && sub[i] ? 36 : rh / 2), 46, L > .5 ? INK : CREAM, 'left', 800, DISP, 280, 1, sub ? 45 : 36, 'condensed');
          if (sub && sub[i]) txt(g2, sub[i], 38, y + 82, 41, L > .5 ? '#4a4236' : '#b3ac9f', 'left', 900, DISP, 262, 1, 40, 'condensed');
        });
        g2.strokeStyle = L > .5 ? INK : '#8f877b'; g2.lineWidth = 5; g2.lineCap = 'round'; g2.lineJoin = 'round'; g2.beginPath(); g2.moveTo(316, y + rh / 2 - 13); g2.lineTo(330, y + rh / 2); g2.lineTo(316, y + rh / 2 + 13); g2.stroke();
      });
    });
  }

  /* ---------- the grounds: one flat paper tone per act ---------- */
  var TS = [hex('#1f2a3a'), hex('#2b384b'), hex('#141b26')], TT = [hex('#1f3b31'), hex('#2a4d40'), hex('#142720')],
      TC = [hex('#3c2b3f'), hex('#4f3a53'), hex('#25192a')];
  var PAL = { photo: TS, thread: TT, paths: TC, fix: TS };
  var STG = TS[2];

  /* =====================================================================================================
     ACT A: THE PHOTO (hook → ask). Frame 0 is the print and its map flap at 1.18×, already pulling back; the pin with
     its HOME tag on the map. Right column: the scope chip, the re-created search card, the layer tags.
     ===================================================================================================== */
  var PR = { x: 380, y: 726, w: 520, rot: -.02 }, CR = 792, PINS = 2.2;   /* the map pin at poster scale (jury r1) */
  var REST = .88;   /* after the pull-back the set rests at .88 about its bottom-left (120, 1420): room for the search bar above it */
  function camQ(zk) { return { s: lerp(REST, 1.18, zk), x: lerp(120 * (1 - REST), 510 - 380 * 1.18, zk), y: lerp(1420 * (1 - REST), 865 - 950 * 1.18, zk) }; }
  function camT(g, zk) { var q = camQ(zk); g.translate(q.x, q.y); g.scale(q.s, q.s); }
  function camP(zk, x, y) { var q = camQ(zk); return { x: q.x + q.s * x, y: q.y + q.s * y, s: q.s }; }
  function zIn(t) { return 1 - eout(seg(t, 1 / 30, 1.0)); }   /* frame 0's shutter sees the exact frame-0 camera (loop seam) */
  /* the print's shrink on the swipe, about its top-left corner */
  function shrinkK(t) { return eio(seg(t, K.check + .05, K.up + .4)); }
  /* the whole photo-and-flap set, as frame 0 shows it; `sw` is the swipe shrink 0..1; `pinA` draws the pin on the map */
  function photoSet(g, t, sw, o) {
    o = o || {};
    flap(g, FL, t, { ring: o.ring || 0, when: o.when || 0 });
    var P = mapPin(FL), wob = o.wob || 0, pk = o.pk || 0;
    if (o.pin !== false) pin(g, P.x, P.y - 4 * bump(t, K.F0, .2), PINS * (1 + .12 * pk), { tag: o.tag == null ? 1 : o.tag, tagL: 1, rot: wob, name: 'pin' });
    var s = lerp(1, .8, sw), w = PR.w * s, cx = 120 + (PR.x - 120) * s, cy = 480 + (PR.y - 480) * s;
    photoPrint(g, cx, cy + (o.dy || 0), w, PR.rot, { name: 'photo' });
    return { cx: cx, cy: cy, w: w };
  }
  function scopeChip(g, x, y, a, sc, out) {
    if (a <= 0 || out >= 1) return;
    var w = 304, h = 196;
    g.save(); var ex = EXITING; if (a < 1 || out > 0) EXITING = true;
    g.translate(x, y); g.scale(sc || 1, sc || 1); if (out > 0) { var eo = eio(out); g.rotate(-.08 * eo); g.translate(-60 * eo, 50 * eo); g.globalAlpha *= 1 - eo; }
    g.globalAlpha *= a; g.rotate(.02);
    g.fillStyle = 'rgba(0,0,0,.4)'; rr(g, -w / 2 + 8, -h / 2 + 11, w, h, 16); g.fill();
    g.fillStyle = CREAM; rr(g, -w / 2, -h / 2, w, h, 16); g.fill(); g.strokeStyle = INK; g.lineWidth = 4; rr(g, -w / 2, -h / 2, w, h, 16); g.stroke();
    prop(g, 'scope chip', -w / 2, -h / 2, w / 2, h / 2);
    onprop(function () {
      txt(g, SRC.scope[0], 0, -h / 2 + 42, 48, INK, 'center', 900, DISP, w - 48, 1, 36, 'extra-condensed');
      txt(g, SRC.scope[1], 0, -h / 2 + 92, 48, INK, 'center', 900, DISP, w - 48, 1, 36, 'extra-condensed');
      chip(g, SRC.google, 0, h / 2 - 40, { px: 42, wt: 900, st: 'condensed', bg: INK, fg: CREAM, r: 10, shadow: false });
    });
    EXITING = ex; g.restore();
  }
  /* the re-created search card: the query types in, one line at a time */
  function searchCard(g, x, y, t, t0, out, tp) {
    var a = seg(t, t0 - .12, t0); if (a <= 0 || out >= 1) return;
    var w = 820, h = 100, eo = eio(out), drop = 1 - eout(seg(t, t0 - .12, t0 + .05));
    g.save(); var ex = EXITING; if (a < 1 || eo > 0 || drop > 0) EXITING = true;
    g.translate(x, y - 50 * drop); if (eo > 0) { g.translate(0, -70 * eo); g.globalAlpha *= 1 - eo; }
    var press = bump(t, tp, .2); g.scale(1 - .02 * press, 1 - .04 * press);
    g.globalAlpha *= a;
    g.fillStyle = 'rgba(0,0,0,.38)'; rr(g, -w / 2 + 8, -h / 2 + 11, w, h, h / 2); g.fill();
    g.fillStyle = PAPER; rr(g, -w / 2, -h / 2, w, h, h / 2); g.fill();
    rr(g, -w / 2, -h / 2, w, h, h / 2); grainIn(g, -w / 2, -h / 2, w, h, 9150, .7);
    prop(g, 'search bar', -w / 2, -h / 2, w / 2, h / 2);
    g.strokeStyle = INK; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.arc(-w / 2 + 40, -4, 15, 0, 6.283); g.stroke(); g.beginPath(); g.moveTo(-w / 2 + 50, 6); g.lineTo(-w / 2 + 62, 18); g.stroke();
    onprop(function () { tag(g, OURS.recreated, w / 2 - 130, h / 2 + 2, 1, .02, 220, INK, PAPER, 30); });
    var all = OURS.query.join(' '), n = Math.round(all.length * seg(t, t0 + .02, t0 + .42)), nr = NOREC;
    if (n > 0) { NOREC = n < all.length || nr; onprop(function () { txt(g, all.slice(0, n), -w / 2 + 76, 4, 58, INK, 'left', 900, DISP, w - 94, 1, 56, 'condensed'); }); NOREC = nr;
      if (n < all.length || Math.floor(t * 3) % 2) { font(g, 58, 900, DISP, 'condensed'); var cw = g.measureText(all.slice(0, n)).width; g.fillStyle = INK; g.fillRect(-w / 2 + 80 + cw, -26, 5, 56); } }
    EXITING = ex; g.restore();
  }
  function photoScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t, TS); return; }
    var zk = zIn(t), sw = shrinkK(t), E1 = S('thread').t0 - S('thread').tw;
    var ring = eio(seg(t, K.loc - .06, K.loc + .4)), wob = (.12 * Math.sin(t * 9) + .06 * Math.sin(t * 13.7)) * seg(t, K.send - .1, K.send + .1) * (1 - seg(t, K.askEnd + .2, K.askEnd + .5));
    var pk = bump(t, K.knows - .03, .3) + .8 * bump(t, K.loc - .03, .3);
    /* the photo lifts off at the end of the act (it flies into the text in the next one) */
    var lift = eio(seg(t, K.askEnd + .05, E1 + .2));
    g.save(); camT(g, zk);
    var noP = false;
    quiet(function () { photoSet(g, t, sw, { ring: ring, wob: wob, pk: pk, dy: -60 * lift, when: seg(t, K.up + .8, K.up + .9) }); }, noP || lift > 0);
    g.restore();
    /* the swipe arrow runs up the print on "Swipe" */
    var sa = seg(t, K.check - .1, K.check + .02) * (1 - seg(t, K.up + .25, K.up + .45)), sy = lerp(1330, 640, eio(seg(t, K.check - .1, K.up + .4)));
    if (sa > 0) quiet(function () { g.save(); camT(g, zk); swipeArrow(g, 380, sy, sa, 1); g.restore(); }, true);
    /* the right column */
    scopeChip(g, 762, 668, seg(t, .36, .44), lerp(1.2, 1, eout(seg(t, .36, .5))) * (1 + .03 * Math.sin(t * 1.7)), seg(t, K.ask, K.ask + .2));
    searchCard(g, 510, 496, t, .98, seg(t, K.ask + .35, K.ask + .55), K.SL);
    var shA = seg(tq(t), K.loc - .06, K.loc), shO = seg(t, E1 + .1, E1 + .2);
    if (shA > 0) quiet(function () { chip2(g, OURS.shown, CR, 1060 + 3 * Math.sin(t * 2), { px: 48, w: 262, bg: HL, a: shA * (1 - shO), s: lerp(1.2, 1, eout(seg(t, K.loc - .06, K.loc + .1))), rot: -.02 }); }, shA < 1 || shO > 0);
    var swA = seg(tq(t), K.up - .04, K.up + .02);
    if (swA > 0) quiet(function () {
      g.save(); g.globalAlpha *= swA; g.translate(0, 4 * Math.sin(t * 1.6 + 1));
      chip2(g, SRC.swipe, CR, 1222, { px: 42, w: 262, bg: PAPER, rot: .015 });
      chip(g, SRC.apple, CR, 1316, { px: 40, wt: 900, st: 'condensed', bg: INK, fg: CREAM, line: CREAM, lw: 3, r: 10, shadow: false });
      g.restore();
    }, swA < 1);
    /* the question: SENT WITH IT? where the scope chip was, a big ? over the pin, the send button over the print */
    var qa = seg(tq(t), K.ask + .14, K.ask + .2);
    if (qa > 0) quiet(function () { chip2(g, OURS.sentQ, CR - 6, 700 + 4 * Math.sin(t * 2.3), { px: 52, w: 262, bg: CREAM, line: INK, a: qa, s: lerp(1.2, 1, eout(seg(t, K.ask + .14, K.ask + .3))) * (1 + .05 * bump(t, K.go - .02, .3)), rot: .02 }); }, qa < 1);
    var ba = eout(seg(t, K.send - .2, K.send + .1));
    if (ba > 0) quiet(function () { g.save(); camT(g, zk); var c = printCorner(PR.x - (PR.x - 120) * .2 * sw, PR.y - (PR.y - 480) * .2 * sw, PR.w * lerp(1, .8, sw), PR.rot); sendBtn(g, lerp(1000, c.x + 100, ba), c.y + 316 - 60 * lift + 6 * Math.sin(t * 2), 58 * (1 + .1 * bump(t, K.send, .25)), 1); g.restore(); }, ba < 1 || lift > 0);
    var mq = seg(t, K.does - .1, K.does + .05);
    if (mq > 0) {
      var P = mapPin(FL);
      quiet(function () { g.save(); camT(g, zk); g.translate(P.x + 124 + 4 * Math.sin(t * 3), P.y - 120 - 10 * Math.sin(t * 2.4)); var s2 = lerp(1.4, 1, eout(seg(t, K.does - .1, K.does + .1))) * (1 + .08 * bump(t, K.too - .02, .3)); g.scale(s2, s2); g.globalAlpha *= mq;
        onprop(function () { txt(g, '?', 3, 6, 150, 'rgba(0,0,0,.4)', 'center', 900, DISP, 0, 1, 100, 'condensed'); txt(g, '?', 0, 0, 150, CREAM, 'center', 900, DISP, 0, 1, 100, 'condensed'); });
        g.restore(); }, true);
    }
  }

  /* =====================================================================================================
     ACT B: ONE TEXT (story → rides). Sender phone left, the HOME house bottom-left, the coral string to the pin;
     Apple's sentence in the right column, then sliding to the bottom right as the friend's phone flies in.
     ===================================================================================================== */
  var SP = { x: 318, y: 902, s: 1.16 }, RP = { x: 770, y: 770, s: .78 }, HX = 196, HY = 1418, HS0 = .8;
  function bubbleRect(P, out) { var o = toWorld(P, out ? IMG.x : IMG.xi, IMG.y); return { x: o.x, y: o.y, w: IMG.w * o.k, h: IMG.w * o.k * 390 / 480 }; }
  function bubbleCorner(B) { return { x: B.x + B.w - 14, y: B.y + 18 }; }
  function threadScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t, TT); return; }
    var E0 = S('thread').t0, ex = EXITING; if (t < E0 + .05) EXITING = true;
    /* the print flies from the act-A set into the outgoing bubble: "Say you text…" */
    var fk = eio(seg(t, E0 - .3, K.puppy - .05)), sent = seg(t, K.puppy - .12, K.puppy - .02);
    var B = bubbleRect(SP, true), sp0 = camP(0, 120 + (PR.x - 120) * .8, 480 + (PR.y - 480) * .8 - 60), src = { cx: sp0.x, cy: sp0.y, w: PR.w * .8 * REST };
    var dy = 4 * Math.sin(t * 1.4);
    /* the plate (Apple's sentence) from "Apple", sliding down on "rides" */
    var pin0 = seg(t, K.apple - .12, K.apple + .02), down = seg(t, K.rides + .05, K.rides + .3), py = 540;
    /* the friend's phone flies in from the right on "rides" */
    var dim = seg(t, E0 + .2, E0 + .4), rin = eout(seg(t, K.rides + .1, K.rides + .4)), RPx = { x: RP.x + 40 * (1 - dim), y: RP.y + 3 * Math.sin(t * 1.2 + 1), s: RP.s * (1 + .04 * bump(t, K.rides + .2, .3)) };
    /* the copy of the photo crosses to the friend's phone: "rides along with the puppy" */
    var ck = eio(seg(t, K.along - .1, K.RD)), B2 = bubbleRect(RPx, false);
    g.save(); g.translate(0, dy);
    phoneAt(g, SP, function (g2, S2) { scr(g2, S2, function (g3, hh) { threadChrome(g3, hh, ''); }); }, { noProp: t < E0 + .3 });
    if (sent > 0) quiet(function () { g.save(); g.globalAlpha *= sent; imgBubble(g, B.x, B.y, B.w, true, { ring: eio(seg(t, K.couch - .05, K.couch + .4)), name: 'sent photo' }); g.restore(); }, sent < 1);
    g.restore();
    /* the friend's phone waits dimmed (40 %) on the right from the start of the act; it lights up on "rides" */
    if (dim > 0) quiet(function () { g.save(); g.globalAlpha *= dim * lerp(.4, 1, rin); phoneAt(g, RPx, function (g2, S2) { scr(g2, S2, function (g3, hh) { threadChrome(g3, hh, ''); }); }, { name: 'friend phone' }); g.restore(); }, dim < 1 || rin < 1);
    /* the flying print (act A → the bubble) */
    if (fk < 1 && t < K.puppy) quiet(function () { var cx = lerp(src.cx, B.x + B.w / 2, fk), cy = lerp(src.cy, B.y + B.h / 2 + dy, fk) - 120 * Math.sin(Math.PI * fk), w = lerp(src.w, B.w * 520 / 480, fk); photoPrint(g, cx, cy, w, lerp(PR.rot, .08, Math.sin(Math.PI * fk)), { noProp: true, border: 1 - fk }); }, true);
    /* the copy riding to the friend */
    var cp = null;
    if (ck > 0) {
      var cx2 = lerp(B.x + B.w / 2, B2.x + B2.w / 2, ck), cy2 = lerp(B.y + B.h / 2 + dy, B2.y + B2.h / 2, ck) - 160 * Math.sin(Math.PI * ck), w2 = lerp(B.w, B2.w, ck);
      quiet(function () { g.save(); g.translate(cx2, cy2); g.rotate(-.12 * Math.sin(Math.PI * ck)); g.translate(-cx2, -cy2); imgBubble(g, cx2 - w2 / 2, cy2 - w2 * 390 / 960, w2, false, { name: 'photo to friend' }); g.restore(); }, ck < 1);
      cp = { x: cx2 + w2 / 2 - 8, y: cy2 + w2 * 390 / 960 - 8 };
    }
    EXITING = ex;
    /* the HOME house slides in on "couch"; the string pulls from it to the pin */
    var hk = eout(seg(t, E0 + .3, E0 + .75)), hq = bump(t, K.HS, .2), yk = seg(t, K.RD - .28, K.RD), yank = yk * yk, land = bump(t, K.RD, .3);
    var hxN = lerp(-160, HX, hk) + 250 * yank, hyN = HY - 70 * Math.sin(Math.PI * yk) + 4 * land - 6 * hq;
    if (hk > 0) quiet(function () { g.save(); g.translate(hxN, hyN); g.rotate(.14 * Math.sin(Math.PI * yk) - .03 * land); g.translate(-hxN, -hyN); house(g, hxN, hyN, HS0, { tag: seg(t, E0 + .7, E0 + .8), name: 'house' }); g.restore(); }, hk < 1 || (yk > 0 && yk < 1));
    /* the pin: rides the photo's corner the whole time */
    var pc = fk < 1 && t < K.puppy ? printCorner(lerp(src.cx, B.x + B.w / 2, fk), lerp(src.cy, B.y + B.h / 2 + dy, fk) - 120 * Math.sin(Math.PI * fk), lerp(src.w, B.w * 520 / 480, fk), PR.rot) : { x: B.x + B.w - 14, y: B.y + 18 + dy };
    var ppk = bump(t, K.aloc - .03, .3) + bump(t, K.AP - .02, .25);
    /* the tag: on "rides" it ties onto the sent photo's foot, then rides the copy to the friend; the rope follows it */
    var ta = seg(t, K.rides + .02, K.rides + .14), tg = cp || { x: B.x + B.w - 8, y: B.y + B.h - 8 + dy };
    var cordK = eio(seg(t, K.couch - .1, K.HS + .1)), hx = hxN;
    var end = ta > 0 ? { x: lerp(pc.x, tg.x + 8, eio(ta)), y: lerp(pc.y - 20, tg.y + 92, eio(ta)) } : { x: pc.x, y: pc.y - 20 };
    if (cordK > 0) cord(g, hx + 46 * HS0, hyN - 140 * HS0, end.x, end.y, 60 - 55 * ck - 20 * yk, cordK, t, ta > 0 ? lerp(1, 2.2, eio(ta)) : 1, seg(t, K.home - .05, K.ridesW + .25));
    var pf = seg(t, K.RD - .35, K.RD), pfo = pf < 1 ? eio(pf) : 1 + .12 * Math.sin(Math.PI * seg(t, K.RD, K.RD + .2)), pT = { x: tg.x - 244, y: tg.y + 46 };
    var pX = lerp(pc.x, pT.x, pfo), pY = lerp(pc.y, pT.y, pfo) - 120 * Math.sin(Math.PI * pf);
    var drawPin = function () { pin(g, pX, pY, lerp(.8, .62, eio(pf)) * (1 + .14 * ppk), { rot: .2 * Math.sin(t * 2.3) * .3 + .5 * Math.sin(Math.PI * pf), noProp: true }); };
    if (pf <= 0) drawPin();
    if (ta > 0) quiet(function () { ltag(g, tg.x, tg.y, ta, .05 * Math.sin(t * 2.6) + .12 * Math.sin(Math.PI * ck) - .1 * land); }, ta < 1);
    if (pf > 0) drawPin();   /* on the tag, the pin sits on top of it */
    /* the RE-CREATED · EXAMPLE tag on the made-up thread, under the sender phone */
    quiet(function () { onprop(function () { chip(g, OURS.example, SP.x, SP.y + PH * SP.s / 2 - 60 + dy, { px: 36, wt: 900, st: 'condensed', line: CREAM, lw: 3, fg: CREAM, bg: 'rgba(16,22,28,.9)', r: 8, shadow: false, maxw: 400 }); }); }, t < E0 + .3);
    /* Apple's sentence */
    if (pin0 > 0 && down < 1) quiet(function () {
      plate(g, 530, py, 396, SRC.share, 32, SRC.appleTab, 7701, pin0, down, [5, 0, 9, eio(seg(t, K.aloc - .04, K.aloc + .3))]);
    }, pin0 < 1 || down > 0);
    /* SENT WITH IT: on the string once the photo has gone, our tag (not Apple's words) */
    /* ONE TEXT LATER: a time card stuck on the sender phone's foot */
    var na = seg(t, K.rides - .06, K.rides + .02);
    if (na > 0) quiet(function () { note(g, [OURS.later.join(' ')], 392, 482, na, -.02, 470); }, na < 1);
  }

  /* =====================================================================================================
     ACT C: GOOGLE PHOTOS (chats → remove). Google's sentence on the top-left plate (the one act with the quote on top);
     the photo top right; two slots in the lower third; then the hero photo, the eraser and CAN'T REMOVE.
     ===================================================================================================== */
  var S1 = { x0: 100, y0: 962, w: 392, h: 462 }, S2 = { x0: 526, y0: 962, w: 394, h: 462 }, PH0 = { x: 770, y: 650, w: 280 };
  var ENV = { x: 723, y: 1286, w: 336, h: 220 };
  function slot(g, Sl, L, seed, dy, name) {
    g.save(); g.translate(0, dy || 0);
    var x0 = Sl.x0, y0 = Sl.y0, w = Sl.w, h = Sl.h;
    g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x0 + 8, y0 + 11, w, h);
    g.fillStyle = '#2a1f2d'; cut(g, [[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]], mulberry(seed), 1.3);
    g.beginPath(); g.rect(x0, y0, w, h); grainIn(g, x0, y0, w, h, seed + 1, .7);
    g.strokeStyle = 'rgba(244,237,224,.45)'; g.lineWidth = 3; g.strokeRect(x0 + 1.5, y0 + 1.5, w - 3, h - 3);
    prop(g, name, x0, y0, x0 + w, y0 + h);
    onprop(function () { L.forEach(function (s, i) { txt(g, s, x0 + w / 2, y0 + 40 + i * 48, 42, CREAM, 'center', 900, DISP, w - 30, 1, 36, 'condensed'); }); });
    g.restore();
  }
  /* the conversation pocket: a big paper speech bubble */
  function chatPocket(g, cx, cy, w, h) {
    g.fillStyle = 'rgba(0,0,0,.3)'; rr(g, cx - w / 2 + 6, cy - h / 2 + 9, w, h, 30); g.fill();
    g.fillStyle = '#3d2f42'; rr(g, cx - w / 2, cy - h / 2, w, h, 30); g.fill();
    g.beginPath(); g.moveTo(cx - w * .3, cy + h / 2 - 4); g.lineTo(cx - w * .42, cy + h / 2 + 44); g.lineTo(cx - w * .12, cy + h / 2 - 4); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(244,237,224,.7)'; g.lineWidth = 5; g.setLineDash([14, 10]); rr(g, cx - w / 2, cy - h / 2, w, h, 30); g.stroke(); g.setLineDash([]);
  }
  var HERO = { x: 510, y: 1168, w: 470 };
  function pathsScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t, TC); return; }
    var E0 = S('paths').t0, ex = EXITING; if (t < E0 + .05) EXITING = true;
    /* the slots drop away on "remove"'s first words, the right one later (its IT SHOWS tag needs its read time) */
    var d1 = eio(seg(t, K.remove - .05, K.camera + .1)), d2 = eio(seg(t, K.added + .05, K.added + .35));
    if (d1 < 1) quiet(function () { slot(g, S1, OURS.s1, 9701, 620 * d1, 'slot 1'); g.save(); g.translate(0, 620 * d1); chatPocket(g, 296, 1262, 336, 222); g.restore(); }, d1 > 0);
    if (d2 < 1) quiet(function () { slot(g, S2, OURS.s2, 9702, 620 * d2, 'slot 2'); }, d2 > 0);
    EXITING = ex;
    /* the photo's path: top right → into the pocket ("chats") → over the envelope ("download") → into it ("email");
       then out again and up to the hero ("remove") */
    var a1 = eio(seg(t, K.chats + .05, K.chatsW + .25)), a2 = eio(seg(t, K.download - .05, K.emailW - .05)), a3 = eio(seg(t, K.emailW - .05, K.it2 + .15));
    var a4 = eio(seg(t, K.remove - .1, K.camera + .25));
    var P = { x: PH0.x, y: PH0.y, w: PH0.w };
    if (a1 > 0) { P.x = lerp(PH0.x, 296, a1); P.y = lerp(PH0.y, 1262, a1) - 90 * Math.sin(Math.PI * a1); P.w = lerp(PH0.w, 250, a1); }
    if (a2 > 0) { P.x = lerp(296, ENV.x, a2); P.y = lerp(1262, 1200, a2) + 40 * Math.sin(Math.PI * a2); P.w = 250; }
    if (a3 > 0) { P.y = lerp(1200, 1300, a3); }
    if (a4 > 0) { P.x = lerp(ENV.x, HERO.x, a4); P.y = lerp(1300, HERO.y, a4); P.w = lerp(250, HERO.w, a4); }
    var dy = 5 * Math.sin(t * 1.5), inEnv = a3 > 0 && a4 <= 0, rot = .03 * Math.sin(t * 1.1) - .04 * a1 * (1 - a2);
    /* the push on the eraser's bounce: 1.0 → 1.08 about the hero */
    var push = 1 + .08 * eio(seg(t, K.RM - .05, K.RM + .4)), PX = HERO.x, PY = HERO.y;
    g.save(); g.translate(PX, PY); g.scale(push, push); g.translate(-PX, -PY);
    var flapK = eio(seg(t, K.it2 + .05, K.EM)), envOut = d2;
    function photoNow(g2) { photoPrint(g2, P.x, P.y + dy, P.w, rot, { name: 'photo' }); }
    if (envOut < 1) quiet(function () {
      g.save(); g.translate(0, 620 * envOut);
      envelope(g, ENV.x, ENV.y, ENV.w, ENV.h, a4 > 0 ? 0 : flapK, inEnv ? photoNow : null);
      g.restore();
    }, envOut > 0 || t < E0 + .1);
    if (!inEnv) quiet(function () { photoNow(g); }, a1 > 0 && a1 < 1 || a2 > 0 && a2 < 1 || a4 > 0 && a4 < 1 || t < E0 + .1);
    /* the pin: on the corner; pops off on "off" and falls to the slot's floor; hops back on "download"; rides into the
       envelope and sits on its flap once it's shut ("it shows"); back on the corner for the hero */
    var C = printCorner(P.x, P.y + dy, P.w, rot), off = seg(t, K.off - .05, K.CH), back = eio(seg(t, K.download - .1, K.download + .3));
    var pinX = C.x, pinY = C.y, pinS = .8 * P.w / 280;
    var FX = 150, FYY = 1396, bnc = off >= 1 && back <= 0 ? 70 * Math.abs(Math.sin(Math.PI * seg(t, K.CH, K.CH + .3))) * (1 - seg(t, K.CH, K.CH + .3)) + 22 * Math.abs(Math.sin(Math.PI * seg(t, K.CH + .3, K.CH + .5))) : 0;
    if (off > 0 && back <= 0) { var u = off, e = eio(u); pinX = lerp(C.x, FX, e); pinY = lerp(C.y, FYY, u * u) - 200 * Math.sin(Math.PI * Math.min(1, u * 1.3)) * (1 - u); }
    if (back > 0 && back < 1) { pinX = lerp(FX, C.x, back); pinY = lerp(FYY, C.y, back) - 120 * Math.sin(Math.PI * back); }
    var onEnv = inEnv && flapK >= 1, shut = seg(t, K.EM - .04, K.EM + .04);
    if (inEnv && a3 >= 1) { pinX = lerp(C.x, ENV.x + 6, eio(seg(t, K.google - .1, K.shows))); pinY = lerp(C.y, ENV.y + 10, eio(seg(t, K.google - .1, K.shows))) - 120 * Math.sin(Math.PI * seg(t, K.google - .1, K.shows)); }
    var rub = seg(t, K.added, K.added + .45), shake = rub > 0 && rub < 1 ? 5 * Math.sin(Math.PI * 2 * (t - K.added) / .15) : 0;
    var hidePin = inEnv && a3 > .25 && a3 < 1;
    if (!hidePin) quiet(function () {
      g.save(); g.translate(0, 620 * (inEnv ? envOut : 0));
      pin(g, pinX + shake, pinY - bnc, pinS * (1 + .1 * bump(t, K.shows - .03, .3) + .12 * bump(t, K.RM - .02, .3)), { noProp: !(off >= 1 && back <= 0), name: 'pin', rot: off > 0 && off < 1 ? -2.4 * off : 0 });
      g.restore();
    }, true);
    g.restore();
    /* the eraser: in from the top right on "camera", rubs the pin, bounces off on the thump */
    var ein = eout(seg(t, K.camera - .1, K.added)), bo1 = seg(t, K.added + .45, K.added + .75), bounce = eio(seg(t, K.RM - .02, K.RM + .45));
    if (ein > 0 && bounce < 1) {
      var Hc = printCorner(HERO.x, HERO.y, HERO.w, 0), rx = Hc.x + 6 + 46 * Math.sin(Math.PI * 2 * (t - K.added) / .15) * (rub > 0 && rub < 1 ? 1 : 0);
      var ex2 = lerp(1150, rx, ein) + 60 * eout(bo1) + 420 * bounce, ey2 = lerp(Hc.y - 10, Hc.y - 40, ein) - 120 * Math.sin(Math.PI * Math.min(1, bo1 * 1.25)) - 40 * eout(bo1) - 360 * bounce + 220 * bounce * bounce;
      quiet(function () { eraser(g, ex2, ey2, -.15 + .35 * eout(bo1) + 1.4 * bounce + .08 * Math.sin(Math.PI * 2 * (t - K.added) / .15) * (rub > 0 && rub < 1 ? 1 : 0), .765); }, true);
      /* crumbs where it rubs */
      if (rub > 0) { var rr2 = mulberry(77); g.save(); g.fillStyle = '#efe4df'; for (var i = 0; i < 14; i++) { var ct = (t - K.added - i * .1); if (ct < 0 || ct > 1.4) continue; el(g, Hc.x - 30 + rr2() * 120, Hc.y - 40 + ct * ct * 260 + rr2() * 20, 4 + rr2() * 3, 3 + rr2() * 2); } g.restore(); }
    }
    /* the source plates: conversations, then download-and-email, then the remove sentence (the quote on top, left) */
    var pa = seg(t, E0 - .3, E0 - .18), pAo = seg(t, K.download - .05, K.download + .15);
    plate(g, 100, 546, 560, SRC.convo, 50, [SRC.gph], 9801, pa, pAo, [1, 10, 13, eio(seg(t, K.off - .04, K.dflt + .3))]);
    plate(g, 100, 546, 560, SRC.email, 48, [SRC.gph], 9802, seg(t, K.download + .05, K.download + .17), seg(t, K.remove - .1, K.remove + .1), [4, 0, 5, eio(seg(t, K.shows - .04, K.shows + .3))]);
    plate(g, 100, 546, 560, SRC.remove, 48, [SRC.gph], 9803, seg(t, K.remove + .05, K.remove + .17), 0, [2, 4, 9, eio(seg(t, K.cant - .04, K.cant + .3))]);
    /* our tags on the slots */
    var oa = seg(tq(t), K.dflt - .06, K.dflt);
    if (oa > 0 && d1 < 1) quiet(function () { chip2(g, ['OFF BY', 'DEFAULT'], 794, 640 + 1200 * d1 + 3 * Math.sin(t * 2), { px: 50, w: 254, bg: HL, sub: ['NEW', 'CONVERSATIONS'], a: oa, rot: -.02, s: lerp(1.25, 1, eout(seg(t, K.dflt - .06, K.dflt + .1))) }); }, oa < 1 || d1 > 0);
    var sa = seg(tq(t), K.google - .06, K.google);
    if (sa > 0 && d2 < 1) quiet(function () { chip(g, OURS.shows, 792, 818 - 30 * d2 + 3 * Math.sin(t * 2.2), { px: 50, wt: 900, st: 'condensed', bg: HL, fg: INK, r: 12, a: sa * (1 - d2), rot: .02, s: lerp(1.25, 1, eout(seg(t, K.google - .06, K.google + .1))) * (1 + .06 * bump(t, K.shows - .02, .25)) * (1 - .3 * d2) }); }, sa < 1 || d2 > 0);
    /* CAN'T REMOVE: the one hero stamp, inked on "can't" over the photo's foot; it stays until the wipe edge covers it */
    if (t >= K.gp - .26) quiet(function () {
      g.save(); g.translate(HERO.x + 30, 1212); var ss = 1 + .05 * bump(t, K.RM - .02, .2); g.scale(ss, ss);
      onprop(function () { stamp(g, OURS.stamp, 0, 0, t, K.cant - .24, 120, HOT, -.06, 1, PAPER); stamp(g, OURS.ingp, 4, 174, t, K.gp - .26, 50, HOT, -.06, 1, PAPER); });
      g.restore();
    }, false);
    /* the act's scope, in the top band for the whole act (jury r1) */
    var ia = seg(t, E0 - .3, E0 - .2);
    if (ia > 0) quiet(function () { chip(g, OURS.inside, 510, 482, { px: 60, wt: 900, st: 'condensed', bg: INK, fg: CREAM, line: CREAM, lw: 3, r: 10, a: ia, rot: -.01 }); }, ia < 1);
  }

  /* =====================================================================================================
     ACT D: AT THE CAMERA (fix → end). FROM NOW ON; a big paper camera with a pin slot; two equal phones with
     re-created settings rows (chevrons only), each with only its own credit; then everything clears to frame 0.
     ===================================================================================================== */
  var LP = { x: 288, y: 846, s: .92 }, AP = { x: 732, y: 846, s: .92 };
  function zOut(t) { var c = .06 * eio(seg(t, K.end - .1, TEND - .6)); return c + (1 - c) * eio(seg(t, TEND - .6, TEND - .1)); }   /* lands 3 frames early: the last frames hold frame 0 exactly, so the encoder carries the same picture into the seam */
  function fixScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, Math.min(t, TEND - .1) - TEND + .1, TS); return; }
    var E0 = S('fix').t0, ex = EXITING; if (t < E0 + .05) EXITING = true;
    var clear = eio(seg(t, K.AN - .04, K.end + .35));
    /* the camera: big in the middle, then down to the bottom centre between the phones; drops away at the end */
    var ck = eio(seg(t, K.iphone - .15, K.iph + .3)), cs = lerp(1.4 * lerp(1, 1.2, eio(seg(t, E0 - .3, K.iphone - .15))), .5, ck), cx = 510, cy = lerp(1010, 1345, ck) + 4 * Math.sin(t * 1.6) + 700 * clear;
    var shut = seg(t, K.FX - .07, K.FX);
    quiet(function () { camera(g, cx, cy, cs * (1 + .03 * bump(t, K.FX - .02, .2)), shut); }, ck > 0 && ck < 1 || clear > 0 || t < E0 + .1);
    /* the pin over the slot: it hovers, knocks on "camera", bounces off the shut lid after "Never", then flies home */
    var M = slotMouth(cx, cy, cs), hov = 8 * Math.sin(t * 3.1) * (1 - seg(t, K.camF - .3, K.camF - .2)), bo = seg(t, K.IP - .1, K.IP + .5);
    var dropK = seg(t, K.camF - .2, K.FX), reb = seg(t, K.FX, K.FX + .5), pinCs = lerp(.9, .5, ck);
    var px = M.x + 12 + 40 * Math.sin(Math.PI * reb);
    var py = (dropK < 1 ? lerp(M.y - 90 + hov, M.y - 6, dropK * dropK) : M.y - 6) - 90 * Math.sin(Math.PI * reb) * (1 - reb * .3) - 24 * Math.sin(Math.PI * bo);
    /* home: back to the map pin of frame 0, with the set */
    var home = eio(seg(t, K.end - .05, K.five)), HP = mapPin(FL);
    var rise = 1100 * (1 - eout(seg(t, K.AN - .02, K.end + .45)));
    var fpx = lerp(px, HP.x, home), fpy = lerp(py, HP.y + rise, home) - 200 * Math.sin(Math.PI * home);
    EXITING = ex;
    /* the two phones, equal size; left on "iPhone", right on "Android"; they slide apart to clear */
    var li = eout(seg(t, K.iphone - .2, K.iph + .1)), ri = eout(seg(t, K.android - .34, K.andr - .04));
    var litI = [seg(t, K.set - .05, K.set + .05), seg(t, K.cams - .05, K.cams + .05), seg(t, K.iloc - .05, K.iloc + .05)], nev = seg(t, K.never - .05, K.never + .05);
    var litA = [seg(t, K.camS - .05, K.camS + .05), seg(t, K.settings - .05, K.settings + .05)];
    var LPx = { x: lerp(-260, LP.x, li) - 700 * clear, y: LP.y + 3 * Math.sin(t * 1.3), s: LP.s }, APx = { x: lerp(1320, AP.x, ri) + 700 * clear, y: AP.y + 3 * Math.sin(t * 1.2 + 1), s: AP.s };
    if (li > 0) quiet(function () {
      phoneAt(g, LPx, function (g2, S2) { settingsScreen(g2, S2, t, SRC.iosHead, SRC.iosRows.concat([SRC.never]), litI.concat([nev]), null); }, { name: 'iphone' });
      onprop(function () { chip(g, OURS.recreated, LPx.x, LPx.y - PH * LP.s / 2 - 2, { px: 36, wt: 700, fam: MONO, line: CREAM, lw: 3, fg: CREAM, bg: 'rgba(16,22,28,.95)', r: 8, shadow: false }); });
      txt(g, SRC.iosCred[0], LPx.x, 1196, 38, CREAM, 'center', 900, DISP, 360, 1, 36, 'condensed');
      txt(g, SRC.iosCred[1], LPx.x, 1240, 38, CREAM, 'center', 900, DISP, 360, 1, 36, 'condensed');
    }, li < 1 || clear > 0);
    if (ri > 0) quiet(function () {
      phoneAt(g, APx, function (g2, S2) { settingsScreen(g2, S2, t, SRC.andHead, SRC.andRows, litA, SRC.andWho); }, { name: 'android' });
      onprop(function () { chip(g, OURS.recreated, APx.x, APx.y - PH * AP.s / 2 - 2, { px: 36, wt: 700, fam: MONO, line: CREAM, lw: 3, fg: CREAM, bg: 'rgba(16,22,28,.95)', r: 8, shadow: false }); });
      txt(g, SRC.andCred[0], APx.x, 1196, 38, CREAM, 'center', 900, DISP, 360, 1, 36, 'condensed');
      txt(g, SRC.andCred[1], APx.x, 1240, 38, CREAM, 'center', 900, DISP, 360, 1, 36, 'condensed');
    }, ri < 1 || clear > 0);
    /* the iOS 26 fine print in the right half while it's empty (version-scoped; never in the voice) */
    var fa = seg(t, K.iphone - .14, K.iphone - .02), fo = eio(seg(t, K.android - .3, K.android - .14));
    if (fa > 0 && fo < 1) quiet(function () {
      g.save(); g.globalAlpha *= fa; peelT(g, 110, 1380, fo);
      SRC.ios26.forEach(function (s, i) { txt(g, s, 250, 1294 + i * 38, 32, '#a39c90', 'center', 800, DISP, 290, 1, 30, 'condensed'); });
      g.restore();
    }, fa < 1 || fo > 0);
    /* NEW PHOTOS beside the camera: the setting changes what the camera adds from now on */
    var n1 = seg(tq(t), K.android - .16, K.android - .1), n2 = seg(tq(t), K.andr - .02, K.andr + .04);
    if (n1 > 0) quiet(function () { chip(g, OURS.newp, 236 - 700 * clear, 1350 + 3 * Math.sin(t * 2), { px: 42, wt: 900, st: 'condensed', bg: HL, fg: INK, r: 12, a: n1, rot: -.02, s: lerp(1.2, 1, eout(seg(t, K.android - .16, K.android - .02))) }); }, n1 < 1 || clear > 0);
    if (n2 > 0) quiet(function () { chip(g, OURS.newp, 786 + 700 * clear, 1350 + 3 * Math.sin(t * 2.2), { px: 42, wt: 900, st: 'condensed', bg: HL, fg: INK, r: 12, a: n2, rot: .02, s: lerp(1.2, 1, eout(seg(t, K.andr - .02, K.andr + .12))) }); }, n2 < 1 || clear > 0);
    /* FROM NOW ON: a time card at the top, until the left phone has settled */
    var na = seg(t, E0 + .02, E0 + .1), nOut = eio(seg(t, K.iph + .1, K.iph + .3));
    if (na > 0 && nOut < 1) quiet(function () { g.save(); peelT(g, 400, 560, nOut); note(g, [OURS.now], 510, 500, na, -.03, 380); g.restore(); }, na < 1 || nOut > 0);
    /* the frame-0 set rises in as the phones part; the camera pushes back to frame 0 */
    var zk = zOut(t);
    if (rise < 1100) {
      g.save(); camT(g, zk); g.translate(0, rise);
      quiet(function () { photoSet(g, t, 0, { pin: false, tag: 0 }); }, rise > 0);
      g.restore();
    }
    /* the pin: over the camera, then home to the map with its HOME tag (frame 0) */
    g.save(); if (home > 0) { camT(g, zk); var q0 = camQ(zk); px = (px - q0.x) / q0.s; py = (py - q0.y) / q0.s; fpx = lerp(px, HP.x, home); fpy = lerp(py, HP.y + rise, home) - 200 * Math.sin(Math.PI * home); }
    var tagA = seg(t, K.five, K.five + .1), settle = bump(t, K.EN - .02, .2);
    quiet(function () { pin(g, fpx, fpy - 4 * settle, lerp(pinCs, PINS, home), { tag: tagA, tagL: 1, noProp: true }); }, true);
    g.restore();
    /* "Now check…": the swipe arrow runs once more over the print (the test), without moving it */
    var sa2 = seg(t, K.checkE - .1, K.checkE) * (1 - seg(t, K.five - .1, K.five + .1));
    if (sa2 > 0 && rise < 40) quiet(function () { g.save(); camT(g, zk); swipeArrow(g, 380, lerp(1300, 700, eio(seg(t, K.checkE - .1, K.five + .1))), sa2, 1); g.restore(); }, true);
    /* HOW MANY? in the right column from "Now"; it lifts before the camera reaches frame 0 */
    var wa = seg(tq(t), K.end + .02, K.end + .1), wo = seg(t, TEND - .4, TEND - .26);
    if (wa > 0 && wo < 1) quiet(function () {
      g.save(); g.translate(CR + 12, 860 + 5 * Math.sin(t * 2.4) - 40 * wo); var s2 = lerp(1.15, 1, eout(seg(t, K.end + .02, K.end + .2))) * (1 + .06 * bump(t, K.how - .02, .3)); g.scale(s2, s2); g.globalAlpha *= wa * (1 - wo);
      txt(g, OURS.how[0], 0, -64, 120, CREAM, 'center', 900, DISP, 196, 1, 64, 'extra-condensed');
      txt(g, OURS.how[1], 0, 64, 120, CREAM, 'center', 900, DISP, 196, 1, 64, 'extra-condensed');
      g.restore();
    }, wa < 1 || wo > 0);
  }

  /* ---------- captions ---------- */
  var CAPGROUPS = { hook: [[3, 3]], check: [[2, 4]], ask: [[5, 4]], story: [[3], [3, 3]], apple: [[2, 4]], rides: [[4, 4]], chats: [[4, 4]], email: [[3, 3], [4]], remove: [[5, 5]], fix: [[3, 3]], iphone: [[2, 5]], android: [[4, 5]], end: [[5], [3]] };
  var CAPS = [];
  VO.lines.forEach(function (l) {
    var G = CAPGROUPS[l.id]; if (!G) return; var i = 0;
    G.forEach(function (card0) { var n = card0.reduce(function (a, b) { return a + b; }, 0), ws = l.words.slice(i, i + n); i += n; CAPS.push({ t0: ws[0].t0, t1: ws[ws.length - 1].t1, words: ws, split: card0 }); });
    if (i !== l.words.length) throw new Error('caption groups for ' + l.id + ' cover ' + i + ' of ' + l.words.length + ' words');
  });
  var STRESS = [['hook', 'knows'], ['check', 'location.'], ['ask', 'send'], ['story', 'couch.'], ['apple', 'location.'], ['rides', 'home'], ['chats', 'off'], ['email', 'shows.'], ['remove', 'can\'t'], ['fix', 'camera.'], ['iphone', 'Never.'], ['android', 'settings.'], ['end', 'How']]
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
  var NOISE, SCENES = { photoScene: photoScene, threadScene: threadScene, pathsScene: pathsScene, fixScene: fixScene };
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
  /* the poster carries its source: Apple's sentence is on the plate beside it */
  function posterTitle(g) {
    g.save(); g.textBaseline = 'alphabetic'; g.textAlign = 'center';
    function fit(str, px, wst, maxw) { font(g, px, 800, DISP, wst); while (g.measureText(str).width > maxw && px > 34) { px -= 1; font(g, px, 800, DISP, wst); } return px; }
    var a = 'Your photo knows where you were.', ap = fit(a, 60, 'semi-expanded', 800);
    g.fillStyle = CREAM; g.fillText(a, CX, 352);
    var b = 'Apple: sharing includes the location.', bp = fit(b, 56, 'condensed', 800);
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
  var GAIN = { f0: .0099, sl: .0095, fp: .0136, sb: .0126, hs: .0144, ap: .0134, rd: .0026, ch: .0052, em: .0034, rm: .0027, fx: .0126, ip: .0129, an: .0050, en: .0084 };   /* relative only: render.mjs peak-normalizes the stem; voiceover.py sets the voice from duck.smr_db against the room bed. Levelled on the jury meter (r1/jmeter.py) */
  var TYPE = { f0: 'tick', sl: 'slap', fp: 'pop', sb: 'knock', hs: 'tick', ap: 'pop', rd: 'thump', ch: 'tick', em: 'slap', rm: 'thump', fx: 'knock', ip: 'click', an: 'pop', en: 'tick' };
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
  var HOLD = { t0: K.RD, t1: K.chats };
  SC.forEach(function (s, i) { s.t1 = i + 1 < SC.length ? SC[i + 1].t0 : DUR; });
  SHOTS = SC.map(function (s) { return { id: s.id, name: s.name, t0: s.t0, t1: s.t1 }; });
  window.FILM = { POSTERPX: function () { return POSTERPX; }, bare: function () { ctx.setTransform(1, 0, 0, 1, 0, 0); stage(ctx); }, W: W, H: H, DUR: DUR, TEND: TEND, POSTER: Math.round((K.RD + .15) * 30) / 30 + 1 / 60, SLUG: 'photolocation', SHOTS: SHOTS, init: init, render: render, frame: frame, LIVE: LIVE, K: K, GT: GT, HOLD: HOLD, SC: SC, CAPMIN: function () { return CAPMIN; } };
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
