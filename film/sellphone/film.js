/* "Don't delete your photos before selling." — Factory #55 (sellphone) on Tech, explained, after ../cleanphone/ (#54).
   A vertical explainer written in code, narrated first and cut to the voice: every visual beat is keyed to a word time
   from vo/vo.js (window.VO, written by tools/voiceover.py) with at(id, word). Pure function of t.
   Contract: window.FILM, DUR, render(t), READY, EV, TEXTS(t), SCORE(ctx).
   All cut paper, no people (no hands, no faces), no logo: two generic paper phones (round punch-hole), paper photo prints
   and tiles, a paper trash can, a paper cloud of photos, a paper erase sheet, a gift box, a backup box, re-created
   Settings cards (RE-CREATED), and Apple's own words on clippings (Apple Support 109511).
   The native move: the erase sheet. One cream sheet rolls down over the whole phone and leaves it blank, while the cloud
   keeps every tile; delete is the opposite move (single tiles into a trash can, and their twins vanish elsewhere).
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
     THE SOURCE'S STRINGS (one block, so a correction is one edit). BRIEF.md §3a, read 2026-12-24 (curl, HTTP 200):
       A = Apple Support 109511 "What to do before you sell, give away, or trade in your iPhone or iPad",
           Published Date: December 17, 2026.
     Every string the picture quotes is here, word for word (upper-cased for the paper type; line breaks only where the
     paper wraps; "…" at every cut; footnote digits dropped). Our labels: OURS.
     ===================================================================================================== */
  var SRC = {
    a1: ['“WHEN YOU’RE SIGNED', 'IN TO iCLOUD WITH', 'YOUR APPLE ACCOUNT,', 'MANUALLY DELETING', 'ITEMS PERMANENTLY', 'REMOVES THEM. THIS', 'INCLUDES CONTACTS,', 'CALENDARS, REMINDERS,', 'DOCUMENTS, AND PHOTOS', 'FROM iCLOUD SERVERS', 'AND ALL YOUR', 'CONNECTED DEVICES.”'],   /* A1, both sentences, whole */
    a8: ['“YOUR CONTENT', 'WON’T DELETE', 'FROM iCLOUD', 'WHEN YOU ERASE', 'YOUR DEVICE.”'],                           /* A8, whole */
    a9: ['“…FIND MY', '[DEVICE] AND', 'ACTIVATION LOCK', 'TURN OFF.”'],                                               /* A9, its last clause (cut: "…") */
    by: ['APPLE SUPPORT'],
    steps: ['BACK UP', 'SIGN OUT', 'ERASE'],                     /* A2, A4, A5: Apple's order */
    ui: { settings: 'Settings', name: 'Your Name', signout: 'Sign Out', path: 'SETTINGS › GENERAL', tr: ['Transfer or Reset', 'iPhone ›'], eac: ['Erase All Content', 'and Settings'] }   /* A4, A5 (Apple's capitalization) */
  };
  var OURS = {
    head: ['WHICH', 'ONE?'], query: ['WHAT TO DELETE', 'BEFORE SELLING', 'IPHONE'], recreated: 'RE-CREATED', example: 'EXAMPLE',
    scope: 'iPHONE · APPLE SUPPORT', signed: 'WHILE SIGNED IN TO iCLOUD', del: 'DELETE', era: 'ERASE', dec: 'DEC 25 · EXAMPLE',
    conn: 'CONNECTED DEVICE', cloud: 'iCLOUD', backup: 'BACKUP', more: ['APPLE’S LIST HAS', 'MORE STEPS'], hello: 'Hello', rewind: 'REWIND · APPLE’S WAY',
    findmy: 'FIND MY', alock: 'ACTIVATION LOCK', ready: ['READY FOR', 'THE BUYER'], hero: 'WON’T DELETE\nFROM iCLOUD'
  };

  var K = {
    hook: start('hook'), delH: at('hook', 'delete'), sellH: at('hook', 'selling.'), hookEnd: lend('hook'),
    ask: start('ask'), wipeA: at('ask', 'wipe'), phoneA: at('ask', 'iPhone?'), askEnd: lend('ask'),
    story: start('story'), newS: at('story', 'new'), phoneS: at('story', 'iPhone'), xmas: at('story', 'Christmas.'), storyEnd: lend('story'),
    grab: start('grab'), delG: at('grab', 'delete'), photosG: at('grab', 'photos'), oldG: at('grab', 'old'), grabEnd: lend('grab'),
    signed: start('signed'), still: at('signed', 'still'), signedW: at('signed', 'signed'), icloudS: at('signed', 'iCloud.'), signedEnd: lend('signed'),
    low: start('low'), says: at('low', 'says'), removes: at('low', 'removes'), icloudL: at('low', 'iCloud'), andL: at('low', 'and'), connected: at('low', 'connected'), devices: at('low', 'devices.'), lowEnd: lend('low'),
    backup: start('backup'), back: at('backup', 'back'), first: at('backup', 'first.'), backupEnd: lend('backup'),
    signout: start('signout'), signW: at('signout', 'sign'), settingsW: at('signout', 'Settings,'), nameW: at('signout', 'name,'), signO: at('signout', 'Sign', 1), outO: at('signout', 'Out.', 1), signoutEnd: lend('signout'),
    erase: start('erase'), eraseW: at('erase', 'Erase'), contentE: at('erase', 'Content'), settingsE: at('erase', 'Settings.'), eraseEnd: lend('erase'),
    hero: start('hero'), contentH: at('hero', 'content'), wont: at('hero', "won't"), icloudH: at('hero', 'iCloud'), eraseH: at('hero', 'erase'), heroEnd: lend('hero'),
    hookE2: lend('hook'), removesL: at('low', 'removes'), lock: start('lock'), findW: at('lock', 'Find'), activ: at('lock', 'Activation'), lockW: at('lock', 'Lock'), offW: at('lock', 'off.'), lockEnd: lend('lock'),
    end: start('end'), delE: at('end', 'delete'), eraseEW: at('end', 'erase?'), endEnd: lend('end')
  };
  K.SWAP = Math.round(DUR * 30) / 30 - 2.5 / 30;   /* the end headline holds to the last frame but one; a one-frame swap to frame 0's banner */
  /* the hits: each one sits in a voice gap (≈ 0.4 s after the heard word end) and lands on a visible beat */
  (function () {
    placeV('c1', 'click', K.hookEnd + .06, K.hookEnd + .06, K.ask - .1);             /* the search bar lands */
    placeV('lp', 'pop', K.grabEnd + .2, K.grabEnd + .16, K.signed);          /* the trash can's lid flaps shut */
    placeV('t1', 'tick', K.signedEnd + .4, K.signedEnd + .2, K.low - .06);        /* the old phone drops to the desk */
    placeV('th', 'thud', K.lowEnd + .45, K.lowEnd + .3, K.backup - .7);           /* the low point: Apple's sentence is underlined */
    placeV('sn', 'snip', K.signoutEnd + .2, K.signoutEnd + .1, K.erase - .06);    /* the thread snaps */
    placeV('sh', 'swish', K.eraseW - .17, K.eraseW - .6, K.eraseW);              /* the erase sheet starts its sweep (in the breath before "Erase") */
    placeV('sw', 'slap', K.eraseEnd + .4, K.eraseEnd + .25, K.hero - .06);        /* the erase sheet lands on the desk */
    placeV('an', 'thump', K.heroEnd + .06, K.heroEnd + .05, K.lock - 1.2);           /* the hero stamp, held ≥ 1.05 s with a push */
  })();
  function gt(n, d) { return GT[n] != null ? GT[n] : d; }
  K.C1 = gt('c1', K.hookEnd + .4); K.LP = gt('lp', K.grabEnd + .4); K.T1 = gt('t1', K.signedEnd + .4); K.TH = gt('th', K.lowEnd + .45);
  K.SN = gt('sn', K.signoutEnd + .2); K.SW = gt('sw', K.eraseEnd + .4); K.AN = gt('an', K.heroEnd + .4); K.T2 = gt('t2', K.lockEnd + .4);
  K.PEEL = K.lock - .3;                                    /* the stamp peels here, gone before the lock caption (held from K.AN ≈ 1.3 s, with the push) */
  K.SB = K.hookE2 + .04;                                   /* the search bar lands as the hook's last word ends (its click follows in the breath) */
  var TEND = Math.round(DUR * 30) / 30;                       /* frame 0 of the next loop sits at TEND */
  var WIPEH = ['w1', 'w2', 'w3'];
  var SC = [
    { id: 'test', fn: 'testScene', name: 'Which one?', t0: 0 },
    { id: 'story', fn: 'storyScene', name: 'A new iPhone', t0: K.story + .16, tw: .3 },
    { id: 'way', fn: 'wayScene', name: 'Apple’s way', t0: K.backup + .01, tw: .36, dir: -1 },
    { id: 'endc', fn: 'endScene', name: 'Delete or erase?', t0: K.end - .02, tw: .26 }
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
     THE PROPS. All cut paper; seeded jitter; loop-periodic life only. No brand or logo on anything.
     ===================================================================================================== */
  /* the photos: 12 tiles, each a tiny cream-bordered print (sky, sun or moon, a hill or a sea line; no people) */
  var TILEART = null, DEL = [1, 6, 10];   /* the three photos the story deletes: the same three on the cloud and the other phone */
  function tileArt() {
    if (TILEART) return TILEART;
    var skies = ['#9fc3d6', '#f0b38a', '#b9a7d8', '#8fc0b0', '#f3d27a', '#e59a8c', '#a9d6cf', '#c7d7e8', '#f1c3a0', '#9eb6dc', '#d9b8d2', '#b5d3a7'];
    var grounds = ['#4e7a5a', '#6b5a8c', '#3f6f85', '#7a6347', '#4f6e8a', '#5d7c4a', '#3a5f73', '#86704f', '#55708a', '#4b6a52', '#6d5a7c', '#5a7246'];
    var r = mulberry(5501); TILEART = [];
    for (var i = 0; i < 12; i++) TILEART.push({ sky: skies[i], gr: grounds[i], sun: r() < .7, sx: .2 + r() * .6, sea: i % 4 === 2, hill: .5 + r() * .25, ph: r() });
    return TILEART;
  }
  /* a photo tile centred at (x, y), w × h, art i; a = alpha, sc = scale (the pop) */
  function tileP(g, x, y, w, h, i, a, sc, rot) {
    if (a <= 0 || sc <= 0) return;
    var A = tileArt()[i % 12];
    g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.scale(sc || 1, sc || 1); g.globalAlpha *= clamp(a, 0, 1);
    g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(-w / 2 + 3, -h / 2 + 4, w, h);
    g.fillStyle = '#f6f1e6'; g.fillRect(-w / 2, -h / 2, w, h);
    var b = Math.max(3, w * .07), iw = w - 2 * b, ih = h - 2 * b, x0 = -w / 2 + b, y0 = -h / 2 + b;
    g.fillStyle = A.sky; g.fillRect(x0, y0, iw, ih);
    if (A.sun) { g.fillStyle = 'rgba(255,248,230,.9)'; el(g, x0 + iw * A.sx, y0 + ih * .32, ih * .14, ih * .14); }
    g.fillStyle = A.gr;
    if (A.sea) g.fillRect(x0, y0 + ih * .62, iw, ih * .38);
    else { g.beginPath(); g.moveTo(x0, y0 + ih); g.lineTo(x0, y0 + ih * A.hill); g.quadraticCurveTo(x0 + iw * .4, y0 + ih * (A.hill - .3), x0 + iw * .75, y0 + ih * (A.hill + .02)); g.quadraticCurveTo(x0 + iw * .9, y0 + ih * (A.hill - .05), x0 + iw, y0 + ih * (A.hill + .05)); g.lineTo(x0 + iw, y0 + ih); g.closePath(); g.fill(); }
    g.restore();
  }
  /* an empty slot where a tile was: a dashed outline */
  function slotP(g, x, y, w, h, a) {
    if (a <= 0) return;
    /* a torn hole: a dark gap with a ragged cream paper edge (seeded by position, so it never shimmers) */
    var r = mulberry(Math.round(x * 7 + y * 13) & 65535), pts = [], n = 7, i;
    for (i = 0; i < n; i++) pts.push([x - w / 2 + w * i / n, y - h / 2 + (r() - .3) * 7]);
    for (i = 0; i < n; i++) pts.push([x + w / 2 + (r() - .3) * -7, y - h / 2 + h * i / n]);
    for (i = 0; i < n; i++) pts.push([x + w / 2 - w * i / n, y + h / 2 + (r() - .3) * -7]);
    for (i = 0; i < n; i++) pts.push([x - w / 2 + (r() - .3) * 7, y + h / 2 - h * i / n]);
    g.save(); g.globalAlpha *= a; poly(g, pts); g.fillStyle = '#e9dfcc'; g.fill();
    g.save(); g.translate(x, y); g.scale(.86, .82); g.translate(-x, -y); poly(g, pts); g.fillStyle = '#0d1016'; g.fill(); g.restore();
    g.restore();
  }
  /* a tile's pop-and-vanish: k 0..1 from its delete time (swells, then shrinks to nothing with a cream ring) */
  function popK(t, t0) { return seg(t, t0, t0 + .34); }
  function vanish(g, x, y, w, h, i, k) {
    if (k <= 0) { tileP(g, x, y, w, h, i, 1, 1); return; }
    if (k >= 1) { slotP(g, x, y, w, h, 1); return; }
    slotP(g, x, y, w, h, seg(k, .4, 1));
    var s = k < .3 ? lerp(1, 1.22, eout(k / .3)) : lerp(1.22, 0, eio((k - .3) / .7));
    tileP(g, x, y, w, h, i, 1, s, .3 * k);
    g.save(); g.globalAlpha *= 1 - k; g.strokeStyle = CREAM; g.lineWidth = 4; g.beginPath(); g.arc(x, y, w * (.5 + .7 * k), 0, 6.283); g.stroke(); g.restore();
  }

  /* the phone (generic: round punch-hole, no notch, no logo). Local portrait PW × PH centred.
     o.tiles: per tile state — null/undefined = there, number k = vanishing (popK), 'gone' = an empty slot;
     o.top / o.bottom: [lines] small paper tags on the screen; o.blank: the screen is erased; o.hello 0..1;
     o.sheet: { a, b } the erase sheet covers screen fraction a..b from the top (0 = top edge) */
  var PW = 400, PH = 706;
  function tileXY(i) { return [-114 + (i % 3) * 114, -178 + Math.floor(i / 3) * 108]; }
  function phoneP(g, P, o) {
    o = o || {};
    g.save(); g.translate(P.x, P.y); g.rotate(P.rot || 0); g.scale(P.s, P.s);
    g.fillStyle = '#3a414c'; rr(g, PW / 2 - 6, -200, 16, 90, 6); g.fill();        /* side button */
    g.fillStyle = 'rgba(0,0,0,.42)'; rr(g, -PW / 2 + 12, -PH / 2 + 16, PW, PH, 56); g.fill();
    g.fillStyle = '#2a2f38'; rr(g, -PW / 2, -PH / 2, PW, PH, 56); g.fill();
    rr(g, -PW / 2, -PH / 2, PW, PH, 56); grainIn(g, -PW / 2, -PH / 2, PW, PH, 9601 + (o.seed || 0), .8);
    g.strokeStyle = 'rgba(244,237,224,.35)'; g.lineWidth = 4; rr(g, -PW / 2, -PH / 2, PW, PH, 56); g.stroke();
    if (!o.noprop) prop(g, o.name || 'phone', -PW / 2, -PH / 2, PW / 2 + 10, PH / 2);
    var sx0 = -PW / 2 + 16, sy0 = -PH / 2 + 16, sw0 = PW - 32, sh0 = PH - 32;
    g.fillStyle = '#1d2733'; rr(g, sx0, sy0, sw0, sh0, 42); g.fill();
    g.save(); rr(g, sx0, sy0, sw0, sh0, 42); g.clip();
    g.fillStyle = '#243241'; poly(g, [[sx0, sy0 + 420], [sx0 + 180, sy0 + 330], [sx0 + sw0, sy0 + 400], [sx0 + sw0, sy0 + sh0], [sx0, sy0 + sh0]]); g.fill();
    var rx = (o.refl || 0) % 1; g.fillStyle = 'rgba(244,237,224,.06)'; poly(g, [[sx0 - 200 + rx * 700, sy0], [sx0 - 90 + rx * 700, sy0], [sx0 - 330 + rx * 700, sy0 + sh0], [sx0 - 440 + rx * 700, sy0 + sh0]]); g.fill();
    var sh = o.sheet, ya = sh ? sy0 - 30 + (sh0 + 60) * sh.a : 0, yb = sh ? sy0 - 30 + (sh0 + 60) * sh.b : 0;
    /* the tiles (above the sheet's top edge the screen is already blank) */
    if (!o.blank) {
      g.save(); if (sh && sh.a > 0) { g.beginPath(); g.rect(sx0, ya, sw0, sh0 + 100); g.clip(); }
      for (var i = 0; i < 12; i++) {
        var p = tileXY(i), st = o.tiles ? o.tiles[i] : null;
        if (st === 'gone') slotP(g, p[0], p[1], 100, 98, 1);
        else if (typeof st === 'number') vanish(g, p[0], p[1], 100, 98, i, st);
        else tileP(g, p[0], p[1], 100, 98, i, 1, 1);
      }
      g.restore();
    }
    if (o.hello > 0) onprop(function () { var hw = o.helloWord || OURS.hello, nr = NOREC; if (hw !== OURS.hello) NOREC = true; txt(g, hw, 0, -120, 96, CREAM, 'center', 600, DISP, 300, o.hello * (o.helloA == null ? 1 : o.helloA), 60, 'normal'); NOREC = nr; });
    g.restore();
    g.fillStyle = '#050608'; el(g, 0, -PH / 2 + 38, 11, 11);
    if (o.top) onprop(function () { screenTag(g, o.top, 0, -PH / 2 + 74, o.topA == null ? 1 : o.topA, o.topBg); });
    if (o.bottom) onprop(function () { screenTag(g, o.bottom, 0, PH / 2 - 60, o.bottomA == null ? 1 : o.bottomA); });
    /* the erase sheet: a cream sheet rolled down over the screen; its leading edge is the roll */
    if (sh && sh.b > sh.a) {
      g.save(); rr(g, sx0 - 8, sy0 - 8, sw0 + 16, sh0 + 16, 46); g.clip();
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(sx0 - 10, ya + 10, sw0 + 20, yb - ya);
      g.fillStyle = '#f4ede0'; g.fillRect(sx0 - 10, ya, sw0 + 20, yb - ya);
      g.save(); g.beginPath(); g.rect(sx0 - 10, ya, sw0 + 20, yb - ya); grainIn(g, sx0 - 10, ya, sw0 + 20, Math.max(1, yb - ya), 9611, .7); g.restore();
      g.fillStyle = '#d8cfbd'; g.fillRect(sx0 - 10, yb - 30, sw0 + 20, 30); g.fillStyle = '#c6bca8'; g.fillRect(sx0 - 10, yb - 10, sw0 + 20, 10);
      if (sh.label && yb - ya > 170) onprop(function () { txt(g, OURS.era, 0, yb - 112, 112, INK, 'center', 900, DISP, 330, 1, 60, 'extra-condensed'); });
      g.restore();
    }
    if (o.ready > 0) onprop(function () { hangTag(g, 0, 150, o.ready); });
    g.restore();
  }
  /* a small paper tag stuck on a screen: one or two lines */
  function screenTag(g, L, x, y, a, bg) {
    if (a <= 0) return;
    L = [].concat(L); var px = 32, w = 300, h = 12 + L.length * 36;
    g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(-.02);
    g.fillStyle = 'rgba(0,0,0,.35)'; rr(g, -w / 2 + 4, -h / 2 + 6, w, h, 8); g.fill();
    g.fillStyle = bg || PAPER; rr(g, -w / 2, -h / 2, w, h, 8); g.fill();
    L.forEach(function (s, i) { txt(g, s, 0, -h / 2 + 6 + 36 * (i + .5), px, INK, 'center', 900, DISP, w - 20, 1, 30, 'condensed'); });
    g.restore();
  }
  /* the buyer's tag: a kraft hang tag on a string from the phone's top corner */
  function hangTag(g, x, y, k) {
    var e = eout(clamp(k, 0, 1)), sw = .06 * Math.sin(CURT * 2.2);
    g.save(); g.globalAlpha *= clamp(k * 3, 0, 1); g.translate(x, y - 60 * (1 - e)); g.rotate(-.05 + sw);
    g.strokeStyle = '#e8dcc4'; g.lineWidth = 4; g.beginPath(); g.moveTo(-110, -70); g.quadraticCurveTo(-60, -110, 0, -64); g.stroke();
    var P = [[-140, -50], [120, -50], [150, 0], [120, 50], [-140, 50]];
    g.fillStyle = 'rgba(0,0,0,.4)'; poly(g, P.map(function (p) { return [p[0] + 5, p[1] + 8]; })); g.fill();
    g.fillStyle = KRAFT; poly(g, P); g.fill();
    g.fillStyle = '#3a2f20'; el(g, 118, 0, 8, 8);
    txt(g, OURS.ready[0], -10, -18, 40, INK, 'center', 900, DISP, 240, 1, 34, 'condensed');
    txt(g, OURS.ready[1], -10, 24, 40, INK, 'center', 900, DISP, 240, 1, 34, 'condensed');
    g.restore();
  }

  /* the cloud: a paper cloud (local 700 × 250 centred) holding the same 12 photos (4 × 3) on its left and iCLOUD on its
     right; o.tiles like the phone's */
  var CLW = 700, CLH = 250;
  function cloudTileXY(i) { return [-240 + (i % 4) * 82, -52 + Math.floor(i / 4) * 64]; }
  function cloudP(g, C, o) {
    o = o || {};
    g.save(); g.translate(C.x, C.y); g.rotate(C.rot || 0); g.scale(C.s, C.s);
    prop(g, 'cloud', -CLW / 2, -CLH / 2, CLW / 2, CLH / 2);
    var parts = [[-250, 40, 85], [-120, -15, 110], [70, -20, 105], [230, 20, 92], [300, 55, 70]];
    function shape(off) {
      g.beginPath(); parts.forEach(function (c) { g.moveTo(c[0] + c[2] + off, c[1] + off * 1.5); g.arc(c[0] + off, c[1] + off * 1.5, c[2], 0, 6.283); });
      g.moveTo(-330 + off, 125 + off * 1.5); g.roundRect(-350 + off, 10 + off * 1.5, 700, 115, 56); }
    g.fillStyle = 'rgba(0,0,0,.38)'; shape(9); g.fill();
    g.fillStyle = '#dbe6ee'; shape(0); g.fill();
    g.save(); shape(0); g.clip(); grainIn(g, -CLW / 2, -CLH / 2, CLW, CLH, 5601, .8);
    g.fillStyle = 'rgba(255,255,255,.35)'; parts.forEach(function (c) { el(g, c[0] - c[2] * .25, c[1] - c[2] * .35, c[2] * .45, c[2] * .2, -.3); });
    g.restore();
    /* the inner panel the photos sit on */
    g.fillStyle = 'rgba(31,42,58,.22)'; rr(g, -290, -86, 330, 196, 16); g.fill();
    for (var i = 0; i < 12; i++) {
      var p = cloudTileXY(i), st = o.tiles ? o.tiles[i] : null;
      if (st === 'gone') slotP(g, p[0], p[1], 72, 54, 1);
      else if (typeof st === 'number') vanish(g, p[0], p[1], 72, 54, i, st);
      else tileP(g, p[0], p[1], 72, 54, i, 1, o.pulse != null ? 1 + .06 * Math.sin(Math.PI * clamp((o.pulse - .025 * i) / .3, 0, 1)) : 1);
    }
    if (o.glint > 0 && o.glint < 1) {   /* a cream glint across the full panel: untouched */
      g.save(); g.beginPath(); g.rect(-290, -86, 330, 196); g.clip(); var gx = lerp(-400, 160, eio(o.glint));
      g.fillStyle = 'rgba(255,250,236,.55)'; poly(g, [[gx, -90], [gx + 70, -90], [gx - 10, 112], [gx - 80, 112]]); g.fill(); g.restore();
    }
    onprop(function () { txt(g, OURS.cloud, 190, 26, 64, '#2b3a4f', 'center', 900, DISP, 260, 1, 40, 'extra-condensed'); });
    g.restore();
  }
  function cloudPt(C, x, y) { return [C.x + C.s * x, C.y + C.s * y]; }

  /* the trash can: a paper bin, local 280 × 360 (rim on top at y −180); o.label on its body; o.lid 0..1 the flap swings
     shut; draw(back, front) splits it so a print can fall into the mouth */
  function canBack(g, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = '#2b3138'; el(g, 0, -176, 140, 26);
    g.restore();
  }
  function canFront(g, x, y, s, o) {
    o = o || {};
    g.save(); g.translate(x, y); g.scale(s, s);
    if (!o.noprop) prop(g, o.name || 'trash can', -150, -200, 150, 180);
    var body = [[-140, -176], [140, -176], [116, 176], [-116, 176]];
    g.save(); g.translate(10, 14); g.fillStyle = 'rgba(0,0,0,.4)'; poly(g, body); g.fill(); g.restore();
    piece(g, body, '#8d99a6', 5701, 2.5, 0);
    g.save(); poly(g, body); g.clip(); grainIn(g, -150, -180, 300, 360, 5702, .8);
    g.strokeStyle = 'rgba(30,36,44,.35)'; g.lineWidth = 6; for (var i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 52, -150); g.lineTo(i * 44, 160); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(-110, -150, 22, 300);
    g.restore();
    /* the rim: the front half of the mouth */
    g.fillStyle = '#6f7b88'; g.beginPath(); g.ellipse(0, -176, 150, 28, 0, 0, Math.PI); g.lineTo(-150, -176); g.closePath(); g.fill();
    g.strokeStyle = '#a7b2be'; g.lineWidth = 6; g.beginPath(); g.ellipse(0, -176, 148, 26, 0, 0, 6.283); g.stroke();
    if (o.lid != null) {   /* a swing flap hinged at the back of the rim */
      var a = lerp(-1.9, 0, eout(clamp(o.lid, 0, 1))) + .1 * bump(CURT, o.lidT || -9, .25);
      g.save(); g.translate(0, -196); g.rotate(0); g.scale(1, Math.cos(a)); g.fillStyle = '#7d8995'; el(g, 0, 20 * Math.sin(-a), 150, 28); g.restore();
    }
    if (o.label) onprop(function () { txt(g, o.label, 0, 30, o.lpx || 92, INK, 'center', 900, DISP, 220, 1, 60, 'extra-condensed'); });
    g.restore();
  }
  /* a loose photo print (4:3), art i */
  function printP(g, x, y, w, rot, i, a) { tileP(g, x, y, w, w * .76, i, a == null ? 1 : a, 1, rot); }

  /* the gift box: local 360 × 240 (base) with a lid; o.lid 0..1 pops the lid up and off to the right */
  function giftP(g, x, y, s, lid) {
    g.save(); g.translate(x, y); g.scale(s, s);
    var w = 360, h = 230;
    g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(-w / 2 + 10, -h / 2 + 14, w, h);
    piece(g, [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], '#3f7478', 5801, 2, 0);
    g.save(); g.beginPath(); g.rect(-w / 2, -h / 2, w, h); grainIn(g, -w / 2, -h / 2, w, h, 5802, .8); g.restore();
    g.fillStyle = '#e8d9b8'; g.fillRect(-24, -h / 2, 48, h); g.fillRect(-w / 2, -14, w, 28);
    var k = eio(clamp(lid || 0, 0, 1));
    g.save(); g.translate(150 * k, -h / 2 - 20 - 90 * Math.sin(Math.PI * Math.min(k, .5) * 2) * (k < .5 ? 1 : 0) - 40 * k); g.rotate(.5 * k);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-w / 2 - 14 + 8, -26 + 10, w + 28, 52);
    piece(g, [[-w / 2 - 14, -26], [w / 2 + 14, -26], [w / 2 + 14, 26], [-w / 2 - 14, 26]], '#4d8a8e', 5803, 2, 0);
    g.fillStyle = '#e8d9b8'; g.fillRect(-24, -26, 48, 52);
    g.fillStyle = '#f0e2c2'; el(g, -38, -40, 40, 20, -.4); el(g, 38, -40, 40, 20, .4); g.fillStyle = '#d4c29e'; el(g, 0, -34, 14, 14);
    g.restore();
    g.restore();
  }
  /* the trade-in mailer for act A's desk (kraft, a flap, no words) */
  function mailerP(g, x, y, rot) {
    g.save(); g.translate(x, y); g.rotate(rot);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-210 + 8, -110 + 12, 420, 220);
    piece(g, [[-210, -110], [210, -110], [210, 110], [-210, 110]], KRAFT, 5901, 2.5, 0);
    g.fillStyle = KRAFT2; poly(g, [[-210, -110], [0, 10], [210, -110]]); g.fill();
    g.fillStyle = '#e8e2d6'; g.fillRect(40, 30, 130, 54); g.fillStyle = 'rgba(33,29,38,.3)'; g.fillRect(52, 44, 100, 6); g.fillRect(52, 60, 76, 6);
    g.restore();
  }
  /* the backup box: an open kraft box, local 320 × 230; BACKUP printed on the front */
  function boxP(g, x, y, s, name) {
    g.save(); g.translate(x, y); g.scale(s, s);
    if (name !== false) prop(g, name || 'backup box', -170, -150, 170, 115);
    g.fillStyle = KRAFT2; poly(g, [[-160, -60], [-200, -130], [-40, -120], [-10, -60]]); g.fill();
    g.fillStyle = '#b08a55'; poly(g, [[160, -60], [200, -130], [40, -120], [10, -60]]); g.fill();
    g.fillStyle = '#5b4630'; g.fillRect(-160, -66, 320, 16);
    g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(-160 + 10, -60 + 12, 320, 175);
    piece(g, [[-160, -60], [160, -60], [160, 115], [-160, 115]], KRAFT, 6001, 2.5, 0);
    g.save(); g.beginPath(); g.rect(-160, -60, 320, 175); grainIn(g, -160, -60, 320, 175, 6002, .9); g.restore();
    g.fillStyle = 'rgba(80,60,30,.25)'; g.fillRect(-160, 60, 320, 10);
    if (name !== false) onprop(function () { txt(g, OURS.backup, 0, 14, 62, INK, 'center', 900, DISP, 280, 1, 40, 'extra-condensed'); });
    g.restore();
  }
  /* a white phone box (no logo) for act C's desk */
  function phoneBoxP(g, x, y, rot) {
    g.save(); g.translate(x, y); g.rotate(rot);
    g.fillStyle = 'rgba(0,0,0,.35)'; rr(g, -130 + 8, -200 + 12, 260, 400, 18); g.fill();
    piece(g, ptsRR(-130, -200, 260, 400, 18), '#ebe6dc', 6101, 2, 0);
    g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 4; rr(g, -112, -182, 224, 364, 14); g.stroke();
    g.fillStyle = '#d5cfc2'; rr(g, -50, -120, 100, 190, 18); g.fill();
    g.restore();
  }
  /* the dashed thread between the cloud and a phone: P = [a, c1, c2, b] bezier; lit 0..1; snap 0..1 breaks it at the middle
     and both halves fall slack */
  function bez(P, f) { var u = 1 - f; return [u * u * u * P[0][0] + 3 * u * u * f * P[1][0] + 3 * u * f * f * P[2][0] + f * f * f * P[3][0], u * u * u * P[0][1] + 3 * u * u * f * P[1][1] + 3 * u * f * f * P[2][1] + f * f * f * P[3][1]]; }
  function threadP(g, P, lit, snap, t) {
    var a = 1 - seg(snap, .5, 1); if (a <= 0) return;
    g.save(); g.globalAlpha *= a; g.lineCap = 'round';
    var col = mixc(hex('#8f9aa6'), hex('#fff6df'), lit), lw = lerp(5, 9, lit);
    g.setLineDash([16, 12]); g.lineDashOffset = -t * lerp(20, 90, lit);
    if (snap <= 0) {
      g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = lw + 2; g.beginPath(); g.moveTo(P[0][0] + 4, P[0][1] + 6); g.bezierCurveTo(P[1][0] + 4, P[1][1] + 6, P[2][0] + 4, P[2][1] + 6, P[3][0] + 4, P[3][1] + 6); g.stroke();
      g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(P[0][0], P[0][1]); g.bezierCurveTo(P[1][0], P[1][1], P[2][0], P[2][1], P[3][0], P[3][1]); g.stroke();
    } else {
      var dr = eout(clamp(snap * 1.6, 0, 1)) * 120;
      [[0, .46, 0], [.54, 1, 3]].forEach(function (h) {
        g.strokeStyle = col; g.lineWidth = lw; g.beginPath();
        for (var k = 0; k <= 12; k++) { var f = lerp(h[0], h[1], k / 12), p = bez(P, f), free = h[2] === 0 ? (f / .46) : (1 - (f - .54) / .46); p[1] += dr * free * free; p[0] += (h[2] === 0 ? -1 : 1) * 30 * free * snap; if (k) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }
        g.stroke();
      });
    }
    g.setLineDash([]); g.restore();
  }
  /* a numbered step chip of Apple's order (ink on cream), prints in on k (a slap: overshoot-free scale) */
  function stepChip(g, n, text, x, y, k, w) {
    if (k <= 0) return;
    var e = eout(clamp(k, 0, 1)), s = lerp(1.25, 1, e), ex = EXITING; if (k < 1) EXITING = true;
    w = w || 420; var h = 58;
    g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha *= clamp(k * 4, 0, 1); g.rotate(-.01 + .004 * n);
    recBox(g, -w / 2, -h / 2, w / 2, h / 2, '[step] ' + text);
    g.fillStyle = 'rgba(0,0,0,.35)'; rr(g, -w / 2 + 6, -h / 2 + 8, w, h, 12); g.fill();
    g.fillStyle = CREAM; rr(g, -w / 2, -h / 2, w, h, 12); g.fill();
    g.fillStyle = INK; el(g, -w / 2 + 34, 0, 22, 22);
    var cb = LBL ? xbox(g, -w / 2, -h / 2, w / 2, h / 2) : null;
    CHIPBOX = cb; txt(g, String(n), -w / 2 + 34, 2, 34, CREAM, 'center', 900, DISP, 0, 1, 30, 'condensed');
    txt(g, text, -w / 2 + 72, 2, 44, INK, 'left', 900, DISP, w - 90, 1, 36, 'condensed'); CHIPBOX = null;
    g.restore(); EXITING = ex;
  }
  /* a toggle chip: the setting's name and a paper switch that slides from on (teal, knob right) to off (grey, knob left) */
  function toggleChip(g, text, x, y, a, off) {
    if (a <= 0) return;
    var w = 420, h = 64, ex = EXITING; if (a < 1) EXITING = true;
    g.save(); g.translate(x + 110 * (1 - eout(a)), y); g.globalAlpha *= clamp(a * 2, 0, 1);
    recBox(g, -w / 2, -h / 2, w / 2, h / 2, '[toggle] ' + text);
    g.fillStyle = 'rgba(0,0,0,.35)'; rr(g, -w / 2 + 6, -h / 2 + 8, w, h, 14); g.fill();
    g.fillStyle = PAPER; rr(g, -w / 2, -h / 2, w, h, 14); g.fill();
    CHIPBOX = LBL ? xbox(g, -w / 2, -h / 2, w / 2, h / 2) : null;
    txt(g, text, -w / 2 + 20, 2, 42, INK, 'left', 900, DISP, w - 130, 1, 36, 'condensed'); CHIPBOX = null;
    var k = eio(clamp(off, 0, 1)), tx = w / 2 - 70;
    g.fillStyle = mixc(hex('#3f9a8c'), hex('#9a958c'), k); rr(g, tx - 46, -22, 92, 44, 22); g.fill();
    g.fillStyle = '#fbf6ec'; el(g, tx + lerp(24, -24, k), 0, 18, 18);
    g.restore(); EXITING = ex;
  }
  /* a re-created phone settings card (paper, rounded), w × h at (x0, y0); fn draws its rows */
  function uiCard(g, x0, y0, w, h, inn, out, fn, name) {
    if (inn <= 0 || out >= 1) return;
    var ei = eout(clamp(inn, 0, 1)), eo = eio(clamp(out, 0, 1)), ex = EXITING;
    g.save();
    if (ei < 1) { g.translate(120 * (1 - ei), 0); g.globalAlpha *= seg(ei, 0, .6); EXITING = true; }
    if (eo > 0) { EXITING = true; peelT(g, x0, y0 + h, eo); }
    g.fillStyle = 'rgba(0,0,0,.4)'; rr(g, x0 + 9, y0 + 12, w, h, 30); g.fill();
    g.fillStyle = '#f5f1ea'; rr(g, x0, y0, w, h, 30); g.fill(); rr(g, x0, y0, w, h, 30); grainIn(g, x0, y0, w, h, 6201, .6);
    prop(g, name || 'ui card', x0, y0, x0 + w, y0 + h);
    onprop(function () { fn(g); tag(g, OURS.recreated, x0 + w - 130, y0 + h - 26, 1, .015, 220, INK, '#f5f1ea', 34); });
    EXITING = ex; g.restore();
  }

  /* ---------- the grounds ---------- */
  var TS = [hex('#1f2a3a'), hex('#2b384b'), hex('#141b26')], TB = [hex('#2a2a3d'), hex('#3d3a55'), hex('#191826')],
      TW = [hex('#1f3633'), hex('#2a4a46'), hex('#142624')];
  var PAL = { test: TS, story: TB, way: TW, endc: TS };
  function palAt(id, t) { if (id === 'story') return mixT(TB, [hex('#3a2630'), hex('#563643'), hex('#22161c')], eio(seg(t, K.low - .1, K.lowEnd))); return PAL[id]; }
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
  /* the re-created search bar: three lines, from t0 */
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
  /* the two scope chips (act A): one line each, under the banner */
  function scopeChips(g, t, a1, a2, sc) {
    quiet(function () {
      chip(g, OURS.scope, 510, 711, { px: 40, wt: 900, bg: CREAM, fg: INK, line: INK, lw: 3, r: 12, st: 'condensed', rot: -.012, a: a2, s: sc });
      chip(g, OURS.signed, 510, 643, { px: 50, wt: 900, bg: INK, fg: CREAM, line: CREAM, lw: 3, r: 12, st: 'condensed', rot: .01, a: a1, s: sc });
    }, a1 < 1 || a2 < 1);
  }

  /* =====================================================================================================
     ACT A: WHICH ONE? (hook, ask). Frame 0: WHICH ONE?; left, photo prints fall one by one into a paper trash can
     (DELETE on the can); right, a phone full of photos with a cream sheet rolling down over it (ERASE on the sheet).
     Both run on loop-periodic cycles of tt (t here, t − TEND on the end card), so the last frame flows into frame 0.
     ===================================================================================================== */
  var PRINT_P = 1.4, SHEET_P = 2.8;
  function poseA(t, e) {
    var o1 = orb(t, 5, 6, 20, .1), o2 = orb(t, 5, 4, 18, .55);
    return { can: { x: 280 - 30 * (1 - e) + o1[0], y: 1240 + o1[1], s: .92 }, ph: { x: 716 - 40 * (1 - e) + o2[0], y: 1084 + o2[1], s: .95, rot: .008 * lp(t, 13, .2) } };
  }
  function eA(t) { return sio(seg(t, 0, 1.1)); }
  function eEnd(t) { return 1 - eio(seg(t, TEND - 1.25, TEND - .55)); }
  function endOff(t) { var E0 = S('endc').t0; return 200 * (1 - eout(seg(t, E0 + .03, E0 + .45))); }
  function sheetCover(tt) { return .62 + .26 * Math.sin(6.2832 * tt / SHEET_P - .5); }
  /* the prints: a fanned stack above the can; every PRINT_P s the top print lifts off and falls into the mouth */
  function drawPrints(g, tt, C) {
    var mouth = [C.x, C.y - 176 * C.s];
    /* the stack (fixed three, leaning) */
    [[-60, -330, -.2, 3], [10, -350, .12, 7], [-20, -370, -.05, 11]].forEach(function (p) { printP(g, C.x + p[0], C.y + p[1], 190, p[2], p[3]); });
    var ph = (tt + .25) / PRINT_P, k = ph - Math.floor(ph), n = Math.floor(ph), art = [2, 5, 8, 0, 9, 4][((n % 6) + 6) % 6];
    if (k < .55) {
      var f = k / .55, x = lerp(C.x - 20 + 0, mouth[0] + 10, f), y0 = C.y - 380, y = y0 + (mouth[1] + 150 - y0) * f * f - 40 * Math.sin(Math.PI * Math.min(1, f * 1.6)) * (1 - f);
      printP(g, x + 60 * Math.sin(f * 3), y, 190, -.05 + 1.1 * f, art);
    } else {
      var f2 = (k - .55) / .45, nart = [2, 5, 8, 0, 9, 4][(((n + 1) % 6) + 6) % 6];
      printP(g, C.x - 20, C.y - 380 - 26 * eout(f2), 190, -.05, nart, eout(f2));
    }
  }
  function drawA(g, t, tt, p) {
    var C = p.can;
    canBack(g, C.x, C.y, C.s);
    var my = C.y - 176 * C.s, cx0 = C.x - 140 * C.s, cx1 = C.x + 140 * C.s;
    g.save(); g.beginPath(); g.rect(0, 0, W, my); g.rect(0, my, cx0, H); g.rect(cx1, my, W, H); g.clip();
    drawPrints(g, tt, C); g.restore();
    canFront(g, C.x, C.y, C.s, { label: OURS.del, lpx: 100 });
    var c = sheetCover(tt);
    phoneP(g, p.ph, { seed: 1, refl: .2 + .08 * (1 + lp(t, 2, .75)), sheet: { a: 0, b: c, label: true }, name: 'phone' });
  }
  function testScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t, TS); return; }
    var p = poseA(t, eA(t)), pA = 1;
    g.save(); g.translate(510, 1100); g.scale(pA, pA); g.translate(-510, -1100);
    quiet(function () { drawA(g, t, t, p); }, t < 1.12);
    g.restore();
    var ca = seg(tq(t), .78, .86), sc = lerp(1.14, 1, eout(seg(t, .78, .98)));
    scopeChips(g, t, ca, seg(tq(t), .88, .96), sc);
    banner(g, 1, seg(t, K.SB - .01, K.SB + .07));
    searchCard(g, 510, 522, t, K.SB, 0, K.C1);
    /* the ? between the two, on "wipe" */
    var qa = seg(t, K.wipeA - .06, K.wipeA + .06);
    if (qa > 0) qmark(g, 510, 1010, 120, CREAM, qa, .08 + .06 * Math.sin(t * 3), lerp(1.6, 1, eout(seg(t, K.wipeA - .06, K.wipeA + .14))));
  }

  /* =====================================================================================================
     ACT B: A NEW iPHONE (story, grab, signed, low). The cloud across the top (12 photos); the old phone left (EXAMPLE);
     the new phone rises out of a gift box on the desk (DEC 25 · EXAMPLE); a dashed thread from the cloud to both phones,
     WHILE SIGNED IN TO iCLOUD on it. "delete": a trash can slides onto the desk and three tiles fall into it. "signed":
     the thread lights up and the chip grows. "Apple": the old phone drops to the desk, A1 slides in; the same three tiles
     vanish from the cloud ("iCloud") and from the second phone, now CONNECTED DEVICE ("devices").
     ===================================================================================================== */
  var CB = { x: 510, y: 552, s: .94 }, OPB = { x: 296, y: 1080, s: .95 }, NPB = { x: 713, y: 1080, s: .95 }, CANB = { x: 604, y: 1640, s: .62 };
  function delT(i) { return K.photosG + .3 * i; }                 /* the old phone's three deletes */
  function cloudDelT(i) { return K.icloudL - .02 + .12 * i; }
  function tearState(t, f) { var s = []; for (var i = 0; i < 12; i++) s.push(null); DEL.forEach(function (d, j) { if (t >= f(j)) s[d] = 'gone'; }); return s; }   /* the tile itself tears off and falls (fallPass) */
  /* the low point's push: cloud and CONNECTED DEVICE each push in 1.00 → 1.12 around their own anchor (the A1 plate keeps its column) */
  function pushE(t) { return eout(seg(t, K.devices - .1, K.devices + .9)); }
  function pushB(t) { return 1 + .12 * pushE(t); }          /* the cloud */
  function pushD(t) { return 1 + .08 * pushE(t); }          /* the device (its top tag must clear the chip) */
  var PCB = [510, 640], PDB = [763, 1368];
  function xf(c, k, p) { return [c[0] + (p[0] - c[0]) * k, c[1] + (p[1] - c[1]) * k]; }
  function devDX(t) { return -9 * pushE(t); }
  function devTileAt(t, d) { var NP = newPhoneB(t), p = tileXY(d), q = xf(PDB, pushD(t), [NP.x + p[0] * NP.s, NP.y + p[1] * NP.s]); return [q[0] + devDX(t), q[1]]; }
  function cloudTileAt(t, d) { var C = storyCloud(t), p = cloudTileXY(d); return xf(PCB, pushB(t), cloudPt(C, p[0], p[1])); }     /* their twins leave the cloud on "iCloud" */
  function devDelT(i) { return K.devices - .04 + .08 * i; }       /* and the other phone on "devices." */
  function storyCloud(t) { var o = orb(t, 6, 5, 19, .3); return { x: CB.x + o[0], y: CB.y + o[1], s: CB.s }; }
  function oldPhoneB(t) { var o = orb(t, 5, 4, 21, .2), sink = eio(seg(t, K.T1 - .38, K.T1 + .02)); return { x: OPB.x + o[0], y: OPB.y + o[1] + 780 * sink * sink, s: OPB.s, rot: .008 * lp(t, 13, .4) - .3 * sink, sink: sink }; }
  function newPhoneB(t) { var o = orb(t, 5, 4, 18, .7), r = eout(seg(t, K.phoneS - .1, K.phoneS + .42)); return { x: NPB.x + o[0], y: lerp(NPB.y + 640, NPB.y, r) + o[1], s: NPB.s, rot: .008 * lp(t, 11, .1), rise: r }; }
  function tilesState(t, f) { var s = []; for (var i = 0; i < 12; i++) s.push(null); DEL.forEach(function (d, j) { var k = popK(t, f(j)); s[d] = k >= 1 ? 'gone' : k > 0 ? k : null; }); return s; }
  function oldTiles(t) { var s = tilesState(t, delT); DEL.forEach(function (d, j) { if (t >= delT(j)) s[d] = 'gone'; }); return s; }   /* the tile itself flies to the can (fallPass) */
  function chipK(t) { return eio(seg(t, K.signedW - .04, K.signedW + .3)); }
  function litK(t) { return eio(seg(t, K.signedW - .06, K.signedW + .2)); }
  function storyScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t, palAt('story', t)); return; }
    var E0 = S('story').t0, ex = EXITING; if (t < E0 + .05) EXITING = true;
    var C = storyCloud(t), OP = oldPhoneB(t), NP = newPhoneB(t), lit = litK(t), kq = pushB(t), kd = pushD(t);
    /* the threads: one trunk from the cloud down the gap between the phones, a branch to each phone's inner edge */
    var top0 = cloudPt(C, 0, 112), top = xf(PCB, kq, top0), dth = [top, xf(PCB, kq, [top0[0], top0[1] + 140]), xf(PDB, kd, [NP.x - 260 + devDX(t) / kd, NP.y - 210]), xf(PDB, kd, [NP.x - 186 + devDX(t) / kd, NP.y - 150])];
    quiet(function () {
      if (OP.sink < .3) threadP(g, [top, [top[0], top[1] + 140], [OP.x + 260, OP.y - 210], [OP.x + 186, OP.y - 150]], lit, 0, t);
      if (NP.rise > .9) threadP(g, dth, lit, 0, t);
    }, true);
    g.save(); g.translate(PCB[0], PCB[1]); g.scale(kq, kq); g.translate(-PCB[0], -PCB[1]);
    quiet(function () { cloudP(g, C, { tiles: tearState(t, cloudDelT) }); }, t < E0 + .3 || (kq > 1 && kq < 1.12));
    g.restore();
    if (OP.sink < 1) quiet(function () { phoneP(g, OP, { seed: 2, refl: .3 + .04 * t, tiles: oldTiles(t), top: [OURS.example], name: 'old phone' }); }, t < E0 + .3 || OP.sink > 0);
    var conn = eout(seg(t, K.low - .1, K.low + .16));
    g.save(); g.translate(PDB[0] + devDX(t), PDB[1]); g.scale(kd, kd); g.translate(-PDB[0], -PDB[1]);
    if (NP.rise > 0) quiet(function () {
      phoneP(g, NP, { seed: 3, refl: .5 + .04 * t, tiles: tearState(t, devDelT), top: conn > .5 ? OURS.conn : OURS.dec, topBg: conn > .5 ? CREAM : PAPER, topA: conn > 0 && conn < 1 ? Math.abs(conn - .5) * 2 : 1, bottom: conn > .5 ? [OURS.example] : null, name: 'connected device' });
    }, NP.rise < 1 || t < E0 + .3 || (conn > 0 && conn < 1) || (kq > 1 && kq < 1.12));
    g.restore();
    /* the chain: on "removes" a bead runs up the lit thread into the cloud (it tears on "iCloud"), then down to the device ("devices") */
    var up = seg(t, K.removesL, K.icloudL - .02), dn = seg(t, K.icloudL + .3, K.devices - .04), bf = -1;
    if (up > 0 && up < 1) bf = lerp(.42, 0, eio(up)); else if (dn > 0 && dn < 1) bf = eio(dn);
    if (bf >= 0) { var bp = bez(dth, bf); g.save(); g.fillStyle = 'rgba(0,0,0,.35)'; el(g, bp[0] + 4, bp[1] + 6, 24, 24); g.fillStyle = HL; el(g, bp[0], bp[1], 24, 24); g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.arc(bp[0], bp[1], 24, 0, 6.283); g.stroke(); g.restore(); }
    EXITING = ex;
    /* WHILE SIGNED IN TO iCLOUD on the trunk: 44 px from the act's start, 64 px from "signed" */
    var ck = chipK(t), cpx = lerp(44, 64, ck) - 6 * pushE(t), cy = 704 - 12 * pushE(t);
    quiet(function () { chip(g, OURS.signed, 510, cy, { px: cpx, wt: 900, bg: INK, fg: mixc(hex(CREAM), hex('#fff6df'), ck), line: mixc(hex(CREAM), hex('#fff6df'), ck), lw: lerp(3, 5, ck), r: 12, st: 'condensed', rot: .01, a: 1, s: 1, maxw: 820 }); }, t < E0 + .05 || (ck > 0 && ck < 1) || (pushE(t) > 0 && pushE(t) < 1));
    /* Apple's A1, both sentences, from "Apple": it slides in from the left into the old phone's place; underlined on the thud */
    var ain = seg(t, K.low - .04, K.low + .3), aout = seg(t, S('way').t0 - .36 - .3, S('way').t0 - .36 - .06);
    PLATEDIR = -1;
    quiet(function () { plateU(g, 92, 774, 388, SRC.a1, 34, SRC.by, 9851, ain, aout, [[0, 13, 19, eout(seg(t, K.says - .02, K.says + .2))], [1, 0, 12, eout(seg(t, K.says + .1, K.says + .3))], [10, 0, 12, eout(seg(t, K.TH - .02, K.TH + .2))], [11, 0, 17, eout(seg(t, K.TH + .08, K.TH + .28))]]); }, ain < 1 || aout > 0);
    PLATEDIR = 1;
  }
  /* the falling things drawn over the desk: the three tiles from the old phone into the can, the old phone dropping */
  function fallPass(g, t, id) {
    if (WIPE) return;
    var ex = EXITING; EXITING = true;
    if (id === 'test') deskPrintFly(g, t);
    if (id === 'story') {
      var OP = oldPhoneB(t);
      DEL.forEach(function (d, j) {
        var t0 = delT(j), f = seg(t, t0, t0 + .55); if (f <= 0 || f >= 1) return;
        var p = tileXY(d), sx = OP.x + p[0] * OP.s, sy = OP.y + p[1] * OP.s;
        var x = lerp(sx, CANB.x, eio(f)), y = lerp(sy, CANB.y - 110, f * f) - 160 * Math.sin(Math.PI * f) * (1 - f);
        tileP(g, x, y, 100 * OP.s, 98 * OP.s, d, 1 - seg(f, .85, 1), lerp(1.1, .55, f), 2.4 * f);
      });
      /* the twins tear off the cloud ("iCloud") and the CONNECTED DEVICE ("devices") and fall big into the same can */
      var tear = function (t0, at, w, h, d, j, dur) {
        var f = seg(t, t0, t0 + dur); if (f <= 0 || f >= 1) return;
        var s0 = at(t0, d), x = lerp(s0[0], CANB.x + (j - 1) * 30, eio(f)), y = lerp(s0[1], CANB.y - 120, f * f) - 120 * Math.sin(Math.PI * f) * (1 - f);
        var sz = f < .25 ? lerp(1.15, 1.6, eout(f / .25)) : f < .8 ? 1.6 : lerp(1.6, .9, (f - .8) / .2);
        tileP(g, x, y, w, h, d, 1 - seg(f, .9, 1), sz, (j % 2 ? 1 : -1) * 1.6 * f);
      };
      DEL.forEach(function (d, j) { tear(cloudDelT(j), cloudTileAt, 72 * CB.s, 54 * CB.s, d, j, .7); });
      DEL.forEach(function (d, j) { tear(devDelT(j), devTileAt, 100 * NPB.s, 98 * NPB.s, d, j, .62); });
    }
    EXITING = ex;
  }
  /* act A's desk job: on the search click, the near print hops off the desk into the frame-0 can */
  function deskPrintFly(g, t) {
    var f = seg(t, K.C1 - .4, K.C1 + .3); if (f <= 0 || f >= 1) return;
    var C = poseA(t, eA(t)).can, my = C.y - 176 * C.s, cx0 = C.x - 140 * C.s, cx1 = C.x + 140 * C.s;
    g.save(); g.beginPath(); g.rect(0, 0, W, my); g.rect(0, my, cx0, H); g.rect(cx1, my, W, H); g.clip();
    var x = lerp(700, C.x + 10, eio(f)), y = lerp(1600, my + 140, f) - 560 * Math.sin(Math.PI * Math.min(1, f * 1.15));
    printP(g, x, y, lerp(200, 170, f), .22 - 2.2 * f, 4);
    g.restore();
  }

  /* =====================================================================================================
     ACT C: APPLE'S WAY (backup, signout, erase, hero, lock). The cloud across the top (full, 720 px); the phone left
     (380 px); the right column; Apple's order builds under it one step per line. "back up": tiles copy into a paper box.
     "Sign Out": a re-created Settings card, the button is tapped, the thread snaps. "Erase": the re-created path card and
     the erase sheet rolls down the phone and leaves it blank; the cloud keeps every tile. Hero: A8 exact, the cloud
     pushes, WON'T DELETE FROM iCLOUD stamps onto the cloud in the pause. "Find My…": Hello, two switches go off, A9.
     ===================================================================================================== */
  var CW0 = { x: 510, y: 575, s: 1 }, PC = { x: 294, y: 1084, s: .95 }, RX0 = 506, RW = 414, RCX = RX0 + RW / 2;
  function pushK(t) { return 1 + .03 * sio(seg(t, K.hero, K.AN)) + .09 * eout(seg(t, K.AN - .05, K.AN + 1.15)); }
  function wayCloud(t) { var o = orb(t, 6, 5, 19, .3), pk = pushK(t); return { x: CW0.x + o[0], y: CW0.y + o[1] + 125 * CW0.s * (pk - 1), s: CW0.s * pk }; }   /* scaled about its top edge: the top never rises into the captions */
  function wayPhone(t) { var o = orb(t, 5, 4, 21, .2); return { x: PC.x + o[0], y: PC.y + o[1], s: PC.s, rot: .008 * lp(t, 13, .4) }; }
  /* after "off.", the setup screen's greeting cycles like the real one (Hello, Hola, Bonjour, Ciao, Hallo) */
  function helloCycle(t) { var T0 = K.offW + .45; if (t < T0) return { w: null, a: 1 }; var u = (t - T0) / .5, i = Math.floor(u), f = u - i; return { w: ['Hola', 'Bonjour', 'Ciao', 'Hallo'][i % 4], a: Math.min(1, 5 * f, 5 * (1 - f)) }; }
  function sheetK(t) { return { a: eio(seg(t, K.eraseW + .32, K.settingsE + .2)), b: eio(seg(t, K.eraseW - .14, K.eraseW + .46)) }; }
  function stepK(i) { return [K.back - .04, K.signW - .04, K.eraseW - .04][i]; }
  function wayScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t, TW); return; }
    var E0 = S('way').t0, ex = EXITING; if (t < E0 + .05) EXITING = true;
    var C = wayCloud(t), P = wayPhone(t), top = cloudPt(C, 0, 116);
    var snap = seg(t, K.SN - .02, K.SN + .7);
    quiet(function () { threadP(g, [top, [top[0], top[1] + 160], [P.x + 260, P.y - 190], [P.x + 186, P.y - 140]], 1, snap, t); }, true);
    var gl = seg(t, K.settingsE - .1, K.settingsE + .5);
    var pul = t - K.wont;
    quiet(function () { cloudP(g, C, { glint: gl, pulse: pul > -.05 && pul < .65 ? pul : null }); }, t < E0 + .3 || (t > K.hero && t < K.AN + 1.2) || (gl > 0 && gl < 1));
    /* the phone: tiles, then the erase sheet, then blank; Hello on "Find"; the buyer's tag after "off" */
    var hwd = helloCycle(t), sk = sheetK(t), done = sk.a >= 1, hello = seg(t, K.findW - .1, K.findW + .3), ready = 0;
    quiet(function () { phoneP(g, P, { seed: 4, refl: .35 + .04 * t, sheet: sk.b > 0 && !done ? sk : null, blank: done, hello: hello, helloWord: hwd.w, helloA: hwd.a, ready: ready, name: 'phone' }); }, t < E0 + .3 || (sk.b > 0 && !done));
    /* back up: an arrow from the phone to the box, and three tile copies fly into it (the phone keeps its tiles) */
    var bxIn = eout(seg(t, E0 - .35, E0)), bxOut = eio(seg(t, K.signout - .28, K.signout - .04));
    if (bxOut < 1) quiet(function () {
      var bx = RCX + 40 + 600 * bxOut + orb(t, 5, 5, 17, .4)[0], by = 990 + orb(t, 5, 5, 17, .4)[1];
      var ak = eout(seg(t, K.back - .06, K.back + .3));
      if (ak > 0 && bxOut <= 0) { var x0 = P.x + 196, x1 = lerp(x0, bx - 190, ak); g.save(); g.globalAlpha *= 1 - bxOut; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x0 + 4, 951, x1 - x0, 18); g.fillStyle = CREAM; g.fillRect(x0, 945, x1 - x0, 18); poly(g, [[x1 - 4, 925], [x1 + 26, 954], [x1 - 4, 983]]); g.fill(); g.restore(); }
      [0, 4, 8].forEach(function (d, j) {
        var f = seg(t, K.back + .05 + .2 * j, K.back + .55 + .2 * j); if (f <= 0 || f >= 1) return;
        var p = tileXY(d), sx = P.x + p[0] * P.s, sy = P.y + p[1] * P.s;
        tileP(g, lerp(sx, bx, eio(f)), lerp(sy, by - 70, eio(f)) - 120 * Math.sin(Math.PI * f), 80, 78, d, 1 - seg(f, .8, 1), lerp(1, .6, f));
      });
      boxP(g, bx, by + 500 * (1 - bxIn), .9);
    }, bxIn < 1 || bxOut > 0);
    EXITING = ex;
    /* a kraft tape across the gap: this is the other path (rewound), not the photos coming back */
    var rwIn = eout(seg(t, E0 - .1, E0 + .16)), rwOut = eio(seg(t, K.signout + .6, K.signout + .77));
    if (rwIn > 0 && rwOut < 1) quiet(function () { chip(g, OURS.rewind, 628 + 160 * (1 - rwIn), 724 - 40 * rwOut, { px: 50, wt: 900, bg: KRAFT, fg: INK, line: INK, lw: 3, r: 4, st: 'condensed', rot: -.03, a: rwIn * (1 - rwOut), s: 1 }); }, rwIn < 1 || rwOut > 0);
    /* the right column's cards: Settings (signout), the path (erase), A8 (hero), the switches and A9 (lock) */
    PEELDIR = -1;
    var s1 = seg(t, K.signout - .02, K.signout + .3), s1o = seg(t, K.SN - .2, K.SN - .04);
    uiCard(g, RX0, 770, RW, 380, s1, s1o, function (g2) {
      txt(g2, SRC.ui.settings, RX0 + 30, 824, 50, INK, 'left', 900, DISP, RW - 60, 1, 40, 'condensed');
      var nk = seg(t, K.nameW - .06, K.nameW + .1), hl = nk * (1 - seg(t, K.signO - .1, K.signO + .1));
      g2.fillStyle = mixc(hex('#e9e3d8'), hex(HL), hl); rr(g2, RX0 + 18, 866, RW - 36, 96, 18); g2.fill();
      g2.fillStyle = '#8e9aa8'; el(g2, RX0 + 70, 914, 32, 32); g2.fillStyle = '#f5f1ea'; el(g2, RX0 + 70, 904, 12, 12); el(g2, RX0 + 70, 934, 20, 12);
      txt(g2, SRC.ui.name, RX0 + 118, 916, 42, INK, 'left', 900, DISP, RW - 180, 1, 36, 'condensed');
      txt(g2, '›', RX0 + RW - 40, 914, 48, '#6d665c', 'center', 900, DISP, 0, 1, 40, 'condensed');
      var press = bump(t, K.signO - .02, .22), on = seg(t, K.signO - .02, K.signO + .06);
      g2.save(); g2.translate(RX0 + RW / 2, 1028); g2.scale(1 - .05 * press, 1 - .08 * press);
      g2.fillStyle = mixc(hex('#e9e3d8'), hex('#c9bfae'), on); rr(g2, -(RW - 36) / 2, -38, RW - 36, 76, 18); g2.fill();
      txt(g2, SRC.ui.signout, 0, 2, 46, '#b0402c', 'center', 900, DISP, RW - 80, 1, 40, 'condensed');
      g2.restore();
    }, 'settings card');
    var p1 = seg(t, K.SN - .02, K.SN + .22), p1o = seg(t, K.hero - .1, K.hero + .1);
    uiCard(g, RX0, 770, RW, 380, p1, p1o, function (g2) {
      txt(g2, SRC.ui.path, RX0 + 30, 816, 36, '#5d564c', 'left', 900, DISP, RW - 60, 1, 34, 'condensed');
      g2.fillStyle = '#e9e3d8'; rr(g2, RX0 + 18, 846, RW - 36, 118, 18); g2.fill();
      txt(g2, SRC.ui.tr[0], RX0 + 40, 884, 42, INK, 'left', 900, DISP, RW - 80, 1, 36, 'condensed');
      txt(g2, SRC.ui.tr[1], RX0 + 40, 930, 42, INK, 'left', 900, DISP, RW - 80, 1, 36, 'condensed');
      var hk = seg(t, K.eraseW - .06, K.eraseW + .1);
      g2.fillStyle = mixc(hex('#e9e3d8'), hex(HL), hk); rr(g2, RX0 + 18, 980, RW - 36, 118, 18); g2.fill();
      txt(g2, SRC.ui.eac[0], RX0 + 40, 1018, 42, '#b0402c', 'left', 900, DISP, RW - 80, 1, 36, 'condensed');
      txt(g2, SRC.ui.eac[1], RX0 + 40, 1064, 42, '#b0402c', 'left', 900, DISP, RW - 80, 1, 36, 'condensed');
    }, 'path card');
    var a8in = seg(t, K.hero + .12, K.hero + .4), a8out = seg(t, K.lock - .82, K.lock - .6);
    quiet(function () { plateU(g, RX0, 774, RW, SRC.a8, 46, SRC.by, 9858, a8in, a8out, [[1, 0, 12, eout(seg(t, K.wont - .02, K.wont + .3))], [2, 0, 11, eout(seg(t, K.icloudH - .04, K.icloudH + .24))]]); }, a8in < 1 || a8out > 0);
    toggleChip(g, OURS.findmy, RCX, 806, seg(t, K.lock - .55, K.lock - .3), seg(t, K.findW - .02, K.findW + .18));   /* flips on "Find" */
    toggleChip(g, OURS.alock, RCX, 880, seg(t, K.lock - .5, K.lock - .25), seg(t, K.activ - .02, K.activ + .12));   /* flips on "Activation" */
    var a9in = seg(t, K.activ + .13, K.activ + .23);   /* only once both switches read OFF */
    quiet(function () { plateU(g, RX0, 930, RW, SRC.a9, 42, SRC.by, 9859, a9in, 0, [[0, 2, 9, eout(seg(t, K.findW - .02, K.findW + .24))], [2, 0, 15, eout(seg(t, K.activ - .02, K.lockW + .2))], [3, 0, 8, eout(seg(t, K.offW - .06, K.offW + .2))]]); }, a9in < 1);
    /* Apple's order: one step per line; it slides down to the desk as the switches come in */
    var so = eio(seg(t, K.lock - .42, K.lock - .12));
    if (so < 1) {
      g.save(); g.translate(0, 360 * so * so); var exs = EXITING; if (so > 0) EXITING = true;
      for (var i = 0; i < 3; i++) stepChip(g, i + 1, SRC.steps[i], RCX, 1180 + 60 * i, seg(t, stepK(i), stepK(i) + .16), RW);
      EXITING = exs; g.restore();
    }
    /* APPLE'S LIST HAS MORE STEPS stays put until both switches are off */
    var na = seg(tq(t), K.contentE - .04, K.contentE + .06) * (1 - seg(t, K.lockW + .3, K.lockW + .5));
    if (na > 0) quiet(function () { txt(g, OURS.more[0], RCX, 1360, 44, CREAM, 'center', 800, DISP, RW, na, 38, 'condensed'); txt(g, OURS.more[1], RCX, 1402, 44, CREAM, 'center', 800, DISP, RW, na, 38, 'condensed'); }, na < 1);
    PEELDIR = 1;
  }
  /* the hero stamp: WON'T DELETE FROM iCLOUD on the cloud's right half (never on the phone), inked in the pause, pushes
     with the cloud, peels on "Lock" */
  function heroStamp(g, t) {
    if (t < K.AN || t >= K.PEEL + .2 || sceneAt(t) !== 2) return;
    var eo = eio(seg(t, K.PEEL, K.PEEL + .18));
    quiet(function () {
      var C = wayCloud(t), c = cloudPt(C, 210, 98), sp = C.s / CW0.s;
      g.save(); if (eo > 0) peelT(g, c[0] - 180, c[1] + 60, eo);
      g.translate(c[0], c[1]); g.scale(sp, sp); g.translate(-c[0], -c[1]);
      stamp(g, OURS.hero, c[0], c[1], t, K.AN, 40, HOT, -.04, .7, '#f6efe2'); g.restore();
    }, t < K.AN + .1 || eo > 0);
  }

  /* =====================================================================================================
     ACT D: THE END CARD (end). Frame 0's layout at rest (the same cycles of tt = t − TEND), the end question as the big
     caption; the last frame but one swaps the question for frame 0's banner. No stamp, no chips.
     ===================================================================================================== */
  function endScene(g, t) {
    if (LAYER === 'over') return;
    if (LAYER === 'bg') { paperBg(g, t - TEND, TS); return; }
    var E0 = S('endc').t0, ex = EXITING; if (t < E0 + .05) EXITING = true;
    quiet(function () { g.save(); g.translate(0, endOff(t)); drawA(g, t, t - TEND, poseA(t, eEnd(t))); g.restore(); }, t < E0 + .5);
    EXITING = ex;
    if (t >= K.SWAP) banner(g, 1, 0);
  }

  /* ---------- captions ---------- */
  var CAPGROUPS = { hook: [[3, 3]], ask: [[3, 4]], story: [[3, 5]], grab: [[3, 5]], signed: [[3, 4]], low: [[2, 4], [2, 3]], backup: [[2, 3]], signout: [[3], [3, 2]], erase: [[1, 5]], hero: [[3, 3], [2, 3]], lock: [[3, 4]], end: [[2, 2]] };
  var CAPS = [];
  VO.lines.forEach(function (l) {
    var G = CAPGROUPS[l.id]; if (!G) return; var i = 0;
    G.forEach(function (card0) { var n = card0.reduce(function (a, b) { return a + b; }, 0), ws = l.words.slice(i, i + n); i += n; CAPS.push({ id: l.id, t0: ws[0].t0, t1: ws[ws.length - 1].t1, words: ws, split: card0 }); });
    if (i !== l.words.length) throw new Error('caption groups for ' + l.id + ' cover ' + i + ' of ' + l.words.length + ' words');
  });
  var STRESS = [['hook', 'delete'], ['ask', 'wipe'], ['story', 'Christmas.'], ['grab', 'delete'], ['signed', 'signed'], ['low', 'iCloud'], ['low', 'connected'], ['backup', 'back'], ['signout', 'Out.'], ['erase', 'Erase'], ['hero', "won't"], ['lock', 'off.']]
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
  /* ---------- the desk, drawn over the wipes (so no wipe band is left on it), and its job in every act. No words on the
     desk (TikTok's caption sits there). A: the trade-in mailer and two loose prints. B: the gift box the new phone came
     out of, the trash can that takes the tiles, then the old phone dropped beside it. C: the phone's own box, the backup
     box after "Sign Out", the erase sheet after the sweep, Apple's step strip at the end. ---------- */
  function fallK(t, a, d) { return eio(seg(t, a, a + (d || .32))); }
  function pileA(g, t, hop) {
    var o = orb(t, 4, 3, 13, .4);
    mailerP(g, 300 + o[0], 1640 + o[1], -.06 + .01 * lp(t, 9, .2));
    if (!hop) printP(g, 700 - o[0], 1600, 200, .22 + .012 * lp(t, 11, .5), 4);
    printP(g, 860, 1690 + o[1], 190, -.18, 9);
  }
  function pileStory(g, t) {
    var o = orb(t, 4, 3, 13, .4), lid = seg(t, K.newS - .08, K.newS + .3);
    giftP(g, 880 + o[0], 1660 + o[1], .78, lid);
    var ci = eout(seg(t, K.delG - .12, K.delG + .26));
    if (ci > 0) {
      var cx = lerp(-200, CANB.x, ci);
      canBack(g, cx, CANB.y, CANB.s);
      canFront(g, cx, CANB.y, CANB.s, { lid: 1 - seg(t, K.LP - .06, K.LP + .04) + seg(t, K.icloudL - .3, K.icloudL - .1) - seg(t, K.TH - .06, K.TH + .04), lidT: K.LP, noprop: true });
    }
    /* the old phone lands lying on the desk on the tick */
    var lk = fallK(t, K.T1 - .1, .2);
    if (t > K.T1 - .1) phoneP(g, { x: 250, y: lerp(1560, 1690, lk), s: .6, rot: lerp(-1.1, -1.53, lk) }, { seed: 2, tiles: oldTiles(t), noprop: true });
  }
  function pileWay(g, t) {
    var o = orb(t, 4, 3, 13, .4);
    phoneBoxP(g, 170 + o[0], 1700 + o[1], 1.45);
    var bk = fallK(t, K.signout - .2, .4);
    if (t > K.signout - .2) boxP(g, lerp(1300, 520, bk), 1660, .66, false);
    var sk = fallK(t, K.SW - .3, .3);
    if (t > K.SW - .3) { g.save(); g.translate(lerp(300, 780, sk), lerp(1450, 1610, sk)); g.rotate(lerp(.5, -.12, sk)); g.fillStyle = 'rgba(0,0,0,.35)'; rr(g, -150 + 6, -70 + 10, 300, 140, 10); g.fill(); piece(g, ptsRR(-150, -70, 300, 140, 10), '#f4ede0', 6301, 2, 0); g.fillStyle = '#d8cfbd'; g.fillRect(-150, 40, 300, 30); g.restore(); }
    var stk = fallK(t, K.lock - .3, .3);
    if (t > K.lock - .3) { g.save(); g.translate(lerp(716, 640, stk), lerp(1460, 1800, stk)); g.rotate(lerp(0, .08, stk)); g.fillStyle = 'rgba(0,0,0,.35)'; rr(g, -210 + 6, -100 + 10, 420, 200, 12); g.fill(); g.fillStyle = CREAM; rr(g, -210, -100, 420, 200, 12); g.fill(); for (var i = 0; i < 3; i++) { g.fillStyle = INK; el(g, -176, -62 + i * 62, 18, 18); g.fillStyle = 'rgba(33,29,38,.35)'; g.fillRect(-140, -68 + i * 62, 220, 12); } g.restore(); }
  }
  function pileDraw(g, t, id) {
    g.save(); g.beginPath(); g.rect(0, 1432, W, H); g.clip();
    if (id === 'test') pileA(g, t, t > K.C1 - .4);
    else if (id === 'endc') pileA(g, t);
    else if (id === 'story') pileStory(g, t);
    else if (id === 'way') pileWay(g, t);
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
  var NOISE, SCENES = { testScene: testScene, storyScene: storyScene, wayScene: wayScene, endScene: endScene };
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
    var a = 'Don’t delete your photos before selling.', ap = fit(a, 62, 'semi-expanded', 800);
    g.fillStyle = CREAM; g.fillText(a, CX, 352);
    var b = 'Erasing your iPhone leaves iCloud alone.', bp = fit(b, 50, 'condensed', 800);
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
  var GAIN = { c1: .0024, lp: .00195, t1: .0025, th: .0007, sn: .002, sh: .0018, sw: .0014, an: .0007, t2: .0005, w1: .0014, w2: .00062, w3: .00065 };   /* w3 sits in the open pause before the end line (no duck): half the gain */   /* relative only: render.mjs peak-normalizes the stem; voiceover.py sets the voice from duck.smr_db against the room bed */
  var TYPE = { sh: 'swish', c1: 'click', lp: 'pop', t1: 'tick', th: 'thud', sn: 'snip', sw: 'slap', an: 'thump', t2: 'tick', w1: 'slap', w2: 'slap', w3: 'slap' };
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
  window.FILM = { POSTERPX: function () { return POSTERPX; }, bare: function () { ctx.setTransform(1, 0, 0, 1, 0, 0); stage(ctx); }, W: W, H: H, DUR: DUR, TEND: TEND, POSTER: Math.round((K.AN + .8) * 30) / 30 + 1 / 60, SLUG: 'sellphone', SHOTS: SHOTS, init: init, render: render, frame: frame, LIVE: LIVE, K: K, GT: GT, HOLD: HOLD, SC: SC, CAPMIN: function () { return CAPMIN; } };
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

