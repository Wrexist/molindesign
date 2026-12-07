# Jury r2 (final): lowpowermode ("Low Power Mode turns itself off.")

Independent jury, 2026-12-07 (run #51, round 2). Watched the re-render `out/lowpowermode-vo.mp4` (35.33 s, 1080×1920, 30 fps; file 07:28) as frames at 540 px (0.0, 0.5, 1.0, 1.6, 2.0, 2.5, 3.5, 5.0, 6.5, 8.5, 10.0, 12.0, 13.6, 15.5, 17.5, 19.0, 20.5, 21.3, 22.0, 22.6, 23.5, 25.0, 26.5, 28.0, 29.5, 30.5, 31.5, 32.5, 33.8, 34.6, 35.3 s and the last encoded frame) plus 360 px checks at 3.3, 16.1, 16.9, 23.2, 24.2, 32.4 s. Note: `out/check/sheet.jpg` (07:15) predates this render; I judged from my own frames.

## Measurements
- pacecheck: 0 hard cuts, motion 0–1 s 0.456, 0–3 s 0.316 (OK, just over the 0.30 cap), median 0.141, **still frames 23.4 %** (r1 38.1 %), no frozen stretches. My per-second frame difference: near-still seconds at 3 s (87 % still), 13 s (93 %), **16 s (100 %: 16.0–16.9 only the BAR toggle has flipped, nothing moves)**, 23 s (87 %), 32 s (80 %).
- Loudness: I −14.0 LUFS, LRA 3.5 LU, true peak −2.6 dBFS. Blackdetect: none.
- Jury meter: voice median −13.3 dB; 8 hits −18.6 to −16.4 dB, 3.1–6.0 dB under the voice; stamp (`an`, 22.37) loudest at 3.1 dB under. **PASS.**
- Listen check (`out/vo/heard.json`, 07:05): every line heard; `hero` now heard as "At 80% or higher, it turns itself off." (all ≥ 0.79). Hook "Power" still p 0.14 (unchanged take). Whisper adds low-p ghosts after several lines ("of.", "1.", "Now.", p 0.03–0.16): breath/tail, not words, but check the tails at phone volume.
- Safe zones: every label right edge ≤ x ≈ 910, nothing below y ≈ 1410. Frame 0 battery nub at x ≈ 830, fully inside.

## r1 fixes: landed?
1. Frame-0 flat clip: **landed.** Full outline and nub on frame 0 and the last frame; phone whole.
2. Hero peel big: **landed.** Gauge ≈ 450 × 900 px, phone a ≈ 150 px inset; strip peels and tilts off (≈ 0.7 s, 21.0–21.7 s). No push-in on "eighty".
3. Hero hold captions + two-phone frame: **landed.** Hero caption stays under the stamp 20.5–25.2 s; two phones 15 % LOW POWER MODE ON / 90 % LOW POWER MODE OFF with the A7 plate, held 26–28 s. Side effect: "The yellow is gone." (23.2 s) is never captioned.
4. EXAMPLE across the gauge act: **landed** (17.5–33 s, on every frame checked, plus each phone in the pair).
5. Auto-Lock collision: **landed.** "Auto-Lock    30 seconds" reads cleanly at 13.6 s.
6. "or higher" in the voice: **landed.**
7. Drain cue: **landed.** LATER · 19% card, fill drains 90 → 19 over ≈ 30.4–31.3 s.
8. Search phrase by 1.9 s: **landed** (fully typed with cursor at 2.0 s). 1–2 s motion still low (0.89).
9. Desk floor: **not done.** Same 500 px desk, same static pencil, 35 s.
10. Hook re-take: **not done.** "Power" p 0.14.

## Truth check (curl 2026-12-07, support.apple.com/en-us/101604, HTTP 200, tags stripped, Published Date: September 21, 2026)
Verbatim today: "If your device supports Adaptive Power and it's turned on, Low Power Mode turns on when your battery goes below 20%." · "Sets Auto-Lock to 30 seconds" · "Reduces display brightness" · "Turns off email fetch" · "Turns off Background App Refresh" · "When Low Power Mode is active, the battery icon in the status bar turns yellow." · "When you charge the device to 80% or higher, Low Power Mode turns off."
- OK: all three plates word for word, credited APPLE SUPPORT; four chips are Apple's list wording; scope chip WHEN YOU CHARGE TO 80%+ from ≈ 0.8 s; voice now says "eighty percent or higher"; Adaptive Power conditional on every frame it appears (plate + ON · IF ADAPTIVE POWER IS ON), never on frame 0 or end card; RE-CREATED on search bar, page, UI; tick label positive; yellow only on battery fills; EXAMPLE on the whole story, so "At ninety… still off" is clearly our scenario (and consistent with the page, which names no other switch above 20 %).
- Minor: the phone in the pair labelled "15 % · LOW POWER MODE ON" is our example state, tagged EXAMPLE. Fine.

## LESSONS repeat check
- Flat-clipped frame 0: fixed. Not repeated.
- Small hero: fixed (≥ 380 × 700). Not repeated.
- Next line's caption over the stamp: fixed. Not repeated.
- Stamp on end card: clean (empty icon + question). Not repeated.
- Icon tiles: Control Center (9–11 s) still grey tiles with dots, tagged RE-CREATED; not counted, still the most stock frame.
- Negating labels: none.

## Scores
| # | Criterion | Score | Why |
|---|---|---|---|
| 1 | Hook | 7.0 | Full yellow icon + IS YOURS YELLOW? (3 words) is a real self-test, search phrase typed by 2.0 s. Still a plain battery shape with no surprise in the still, the top ≈ 280 px is an empty dark band, and 0–3 s motion 0.316 is barely over the cap. |
| 2 | Retention | 7.0 | Still frames 38 → 23 %; the two-phone frame gives `low` a new picture; drain now moves. Near-frozen seconds remain at 16 s (fully still) and 13 s, 23 s, 32 s. |
| 3 | Clarity | 7.5 | One read at a time; yellow = on, 80 %+ off, below 20 % only with Adaptive Power. Auto-Lock readable, drain cued. "The yellow is gone." exists only in the voice. |
| 4 | Truth | 9.0 | Every quote verbatim against today's page, scope in voice and screen, EXAMPLE held, conditions never dropped. |
| 5 | Craft | 6.5 | Three r1 repeats fixed; big gauge and tape peel are the best frames. Minus: the static pencil desk (26 % of the frame for 35 s), the empty top band, stock Control Center tiles, end question in caption style rather than the frame-0 headline face. |
| 6 | Voice and sound | 7.5 | Hook first, −14 LUFS, no music, hits correctly under the voice. Hook "Power" still uncertain (p 0.14); ghost tails after lines. |
| 7 | Loop and ending | 8.0 | Empty icon + "Is yours yellow right now?" → yellow re-inks → IS YOURS YELLOW? on the last frame = frame 0. Clean loop. |
| 8 | Shareability | 7.0 | The 15 % ON / 90 % OFF pair with Apple's quote is a sendable screenshot; the peel now reads at size. The peel is fast and un-dramatised (no push, no curl). |

**Overall: 7.4** (59.5 / 8 = 7.44). **Truth: 9.0.**
**Verdict: post.** Above the 7.0 bar with Truth ≥ 8.5 (by the house 7.0–7.9 band this is "fix then post"; the fixes below are polish, none blocks). r1 6.8 → r2 7.4, level with offlinemaps r2 (7.4); not yet better than the last film.

## Polish fixes ranked by impact
1. **20.9–22.4 s, the peel (wow, Shareability).** Push 1.0 → 1.15× into the 80 tick on "eighty", slow the strip to ≥ 1.0 s with a curl (tape lifting from one corner), and let it fall onto the desk and stay there for the rest of the act. This also gives the dead desk a job.
2. **23.2–24.4 s, "The yellow is gone." (Clarity).** It is never captioned. Add it as a ≥ 44 px label on the gauge (e.g. NOT YELLOW next to the cream fill), keeping the hero caption on top.
3. **16.0–16.9 s, frozen second (Retention).** After the BAR toggle flips, slide the phone 40 px or start the purple wipe 0.5 s earlier so the act change lands at ≈ 16.5 s.
4. **0–35 s, top band and desk (Craft).** Lift the stage 120 px into the empty top ≈ 280 px and cut the desk to ≈ 380 px, or move the pencil/cable on the floor at `plug`.
5. **0.2 s, hook take (Voice).** "Power" at p 0.14 two rounds running: re-roll the hook with another seed or `say` "Low Power Mode, turns itself off." and keep the take where Whisper hears all three words ≥ 0.6.
6. **33.7–34.4 s, end question (Loop).** Set "Is yours yellow right now?" in the frame-0 condensed headline face on the cream label so the loop rhymes by type, not just by icon.
7. **9–11 s, Control Center (Craft, generic look).** Swap the grey dot tiles for just the battery tile at 2× with a finger tap; fewer stock tiles.

## Generic / AI-made look
Cut-paper props and the tape peel are original. Generic tells: Control Center dot tiles; the quote plate + coral stamp layout is again the house template; the bare desk with one pencil is a stock "workspace" backdrop with no story role.
