# Jury r2: offlinemaps ("No signal? Your map still works.")

Independent jury, 2026-12-06 (run #50, final round). Watched `out/offlinemaps-vo.mp4` (35.4 s, 1080×1920, 5.6 MB) as frames at 540 px (0.0, 0.5, 1.0, 1.9, 2.5, 5.0, 7.0, 9.5, 12.5, 15.0, 18.0, 21.5, 24.5, 27.5, 29.5, 30.5, 31.0, 31.5, 31.8, 32.2, 32.5, 33.0, 33.5, 33.8, 34.0, 34.3, 34.6, 34.9, 35.0, 35.2, 35.3 s) plus a full-res crop of the frame-0 phone.

## Measurements
- pacecheck: 0 hard cuts, motion 0–1 s 0.66, 0–3 s 0.388 (no Hook cap), median 0.095, still frames 9.8 % (up from 4.3 %), no frozen stretches.
- Loudness: I −13.9 LUFS, LRA 2.5 LU, true peak −2.6 dBFS. Blackdetect: none.
- Jury meter (`jmeter.py`, run from `film/offlinemaps/`): voice median −13.1 dB; all 11 hits 4.1–9.5 dB under the voice. **PASS.** `ct` now 8.2 dB under (r1: 13.6) — fix 10 landed.
- Voice-only silencedetect: hook gap "signal? / your" 0.43 s (r1 0.58). Silent stretch 32.59–34.12 s (1.5 s) after `answer`.
- Listen check (`out/vo/heard.json`, 07:04): every line heard as scripted. `ask` has a trailing low-confidence "work." (p 0.15) on the room tail: a Whisper ghost, not audible as a word.
- Safe zones: everything inside x ≤ 915 and y ≤ 1410. Bottom band is now a wood desk with a pencil, not dead navy.

## Truth check (curl 2026-12-06, support.google.com/maps/answer/6291838 Android, HTTP 200, tags stripped)
Verbatim: "If your internet connection is slow or unavailable, your offline maps can guide you to your destination as long as the entire route is within the offline map." / "Tip: When you're offline, transit, bicycling, or walking directions are unavailable. If you're offline when you drive, you can't get traffic info or alternate routes." / "Important: You can't download offline maps in some countries or regions…" / "Tap your profile picture or initial → Offline maps → Tap Select your own map → … → Tap Download."
- `drive` now "Driving gets no traffic or alternate routes." — matches G5 exactly in meaning; slots read CAN'T GET OFFLINE · GOOGLE MAPS HELP (Google's verb). r1 fix 4 landed.
- `answer` now "It runs past your saved map." — matches the picture. r1 fix 5 landed.
- EXAMPLE stays on the map through the hero hold (31.5–34.0 s). Landed.
- Scope: IF YOU SAVED THE AREA · GOOGLE MAPS HELP from ~1.0 s to ~6 s; `yes` speaks "if you save the area first"; `catch` speaks the entire-route condition; G4 clipping quoted with "…". "can guide" kept; CAN GUIDE YOU · GOOGLE MAPS HELP stamp. Country fine print on the app scenes. No GPS, no Apple Maps, RE-CREATED on app screens.
- Remaining nit: the hook "Your map still works" stands alone for the first ~1.0 s before the scope chip; the brief asked 0.8 s. Not false (chip + `yes` within 3 s).

## r1 fixes
1 Frame 0 stake: phone now ~620 px wide in frame 0, SAVED AREA tag + NO SIGNAL chip by 0.5–1.0 s, search typed by 1.9 s — **landed** (but neither tag is on frame 0 itself; bars hollow, no slash).
2 Hero hold ≥ 3 s + car to the edge: arrow drives to the box edge and stalls, tip greys — **partly**; ring + stamp clean only ≈ 32.2–33.6 s (≈ 1.4 s), no 1.15× push.
3 End card clean — **landed** (stamp peeled by 33.8, end card = blank box + DOES YOUR TRIP FIT?; caption ghost still fading at 34.0).
4, 5 Truth — **landed**. 6 Re-hook — **partly** (small map inset with "?" at `guide`, ~200 px). 7 Paper props — **landed** (sneaker, bike, bus, torn-tape greys) but ~150 px, not 220. 8 Tip stays coral through `edge` — **landed**. 9 Stage fill — **landed** (desk). 10 `ct` — **landed**.

## Scores
| # | Criterion | Score | Why |
|---|---|---|---|
| 1 | Hook | 7.5 | Frame 0: 4 words, map + phone, the route tip visibly past the dashed box. Search phrase readable at 1.9 s. Minus: on frame 0 itself nothing says *no signal* or *saved area* (both arrive 0.5–1.0 s); the bars are hollow outlines with no slash. |
| 2 | Retention | 7.0 | Change every ≤ 1.5 s, re-hook inset at `guide`, edge magnifier at `edge`. Still 9.8 % (up from 4.3 %), and a 1.5 s voice silence at 32.6–34.1 s where only a ring draws. The 7–14 s tutorial stretch is three phone screens of the same layout. |
| 3 | Clarity | 7.5 | SAVED AREA named, CAN'T GET OFFLINE reads right, "past your saved map" matches the picture, payoff happens once. One idea lands. |
| 4 | Truth | 9.0 | Every spoken claim matches G; scope on screen and in voice; EXAMPLE and RE-CREATED held. Minus for the ~1.0 s unscoped hook vs the brief's 0.8 s. |
| 5 | Craft | 7.0 | Desk fills the lower third, paper props replace the icon kit, safe zones clean. But the stage is still headline plate + paper sheet + stamp (house template), mode props ~150 px on a 1080 frame, app phones ~340 px. |
| 6 | Voice and sound | 7.5 | Hook in the first two words, clean read, hits on the beats and audible. 0.43 s gap after "No signal?" and 1.5 s of dead air after `answer`. |
| 7 | Loop and ending | 7.5 | Clean end card, "Does your trip fit?" → frame 0's WILL THIS ROUTE WORK?, last frame = frame 0. The "It runs past…" caption is still ghosted at 34.0 s as the end card lands. |
| 8 | Shareability | 6.5 | Ring on the greyed tip + NO PROMISE PAST THE EDGE is the sendable frame, but it is clean for ≈ 1.4 s (LESSONS hallucinate r1: ≥ 3 s, repeated, −1). |

**Overall: 7.4** (59.5 / 8 = 7.44). **Truth: 9.0.**
**Verdict: post** (clears the 7.0 / 8.5 bar; apply the polish below first). Up from r1 6.8; laptopcharger ended at 7.3.

## Polish fixes ranked by impact
1. **32.2–34.0 s, hero hold (Shareability, wow).** Hold ring + NO PROMISE PAST THE EDGE together ≥ 3.0 s: start the ring at 31.6 (on "past"), peel the stamp at 34.0 not 33.6, and fill the 1.5 s voice gap with a 1.0→1.12× push into the crossing so the frame isn't static silence.
2. **0.0 s, frame 0 (Hook).** Put the NO SIGNAL chip and the SAVED AREA tag on frame 0 (they arrive at 0.5–1.0 s), and add a coral slash across the hollow bars (≥ 60 px tall). Headline stays 4 words.
3. **0.0–1.0 s, scope (Truth).** Land IF YOU SAVED THE AREA · GOOGLE MAPS HELP by 0.8 s as the brief says.
4. **34.0 s, end card (Loop).** Cut the "It runs past your saved map." caption to 0 by 33.9 so no ghost sits under DOES YOUR TRIP FIT?
5. **0.94–1.38 s, hook gap (Voice).** Trim the "No signal? / your map" gap to ≤ 0.25 s.
6. **8–14 s, app scenes (Craft/Retention).** Grow the phone from ~340 to ≥ 480 px wide and punch the tap targets (profile circle, Select your own map, Download) with a 1.15× scale hit each.
7. **16.7–20.3 s, `walk` (Craft).** Scale the sneaker, bike and bus props to ≥ 220 px each.

## Generic / AI-made look
Props now read hand-made (paper sneaker, bike, bus, torn tape). The one remaining tell is the factory house layout: headline plate over paper sheet, one stamp, navy field, now with a desk-and-pencil strip that is the same in every scene and does nothing.
