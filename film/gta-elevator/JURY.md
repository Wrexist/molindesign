# Jury r1: gta-elevator ("In GTA 6, the whole party gets off. He stays on.")

Fresh-eyes jury, 2026-12-05. I did not make this film. I read `.claude/agents/video-jury.md`, the `delta/SAFE-EDIT.md` jury checklist, the `delta/RUN.md` frame-0 rule, BRIEF.md, vo/script.json, clips.json, out/clips-used.json, out/pace.txt, seo.md and factory/LESSONS.md.

**Evidence I gathered myself (scratch in /tmp/jury-elev/, not committed):**
- Film frames every 0.5 s (0.0 to 24.5 s), plus full-res 0.0 s and 2.0 s, plus 10 fps strips of 3.3 to 4.4 s.
- Rockstar source (An Extended Look, src.mp4) at 2 fps over 1286 to 1324 s. The press at 5 fps, 1298.9 to 1300.1 s. The shut doors at 1 fps, 1302.6 to 1311.8 s.
- ffmpeg scene detection on the source, 1286 to 1330 s. Even at threshold 0.08 it finds cuts only at 1288.07 and 1292.03 s, so the shot runs with no cut from 1292.03 to at least 1330.
- ebur128: −14.0 LUFS, true peak −1.8 dBFS, LRA 3.3. blackdetect: no black frames. Silencedetect on the voice-only track: the last word ends at 22.07 s.

## Hard gates (SAFE-EDIT checklist)
| Check | Result |
|---|---|
| Non-owned footage > 5 s unannotated | Pass. The longest use is `off`: 4.8 s of source in 3.62 s. Every foreground use has a ring, a stamp or a label. |
| Rumor stated as fact | Pass. Nothing is rumored. |
| Leak / ending | Pass. |
| Trailer or radio music | Pass. Voice, SFX and room tone only. |
| Number with no source row | **Partial fail.** The LED roll prints 20:00, 20:10, 20:48 and 21:22 at 3.7 to 4.0 s. None of these has a source row, and none is true (see Truth). |
| Frame-0 hook (≤ 5 words, payoff by 2.0 s) | Passes as written. Frame 0 shows `GTA 6` + `HE STAYS ON` (5 tokens). `PARTY: OFF` arrives by about 0.6 s and `HE STAYS` is stamped by about 1.5 s. Like the gta-knock precedent, I count a short claim as the hook statement, so there is no cap. But the frame-0 picture contradicts the words (see Hook). |

## Claim check against the source frames
| Claim (screen / voice) | Verdict | What the frames show |
|---|---|---|
| "at 21:32" | ✓ | The shot starts at 1292.03 s = 21:32.0. |
| "the whole party gets off. He stays on." | ✓ | 1292 to 1297 s: the guests in the red, grey and pink dresses walk out onto the blue-lit party floor. He stays inside. By 1297.5 s he is alone in the car. |
| "He presses a button himself" / HIS OWN HAND | ✓ | 1299.3 to 1300.1 s: his right hand reaches the panel's call buttons. This is clear at 5 fps. |
| "The doors close. He's alone." | ✓ | The doors close from about 1301.3 to 1303.2 s. Nobody else is in the car. |
| "about eight seconds" / SHUT · ABOUT 8 S | ✓ | The doors are fully shut from about 1303.2 s to about 1311.1 s (7.9 s). |
| "Rockstar's camera never cuts away" / ONE SHOT, NO CUT / ONE TAKE 21:32 to 21:58 | ✓ for Rockstar | Scene detection finds no cut from 1292.03 to past 1330 s. |
| "a different floor. Dark and empty." | ✓ (inference, fair) | The doors open about 1311.5 s onto black. No people. A different space from the lit party floor. The room lights up only from about 1316 to 1318 s, after the film has left it. Our clip ends at 1314.9 s, so the claim stays honest. |
| Ruler tick positions (OFF / PRESS / SHUT / hatched skip / OPEN) | ✓ | Measured on the 2.0x frame. PRESS ≈ 0.29, SHUT ≈ 0.43, hatch ≈ 0.54 to 0.70, OPEN ≈ 0.74 of the 21:32 to 21:58 span. They match 1299.5, 1303.2, 1305.9 to 1310.1 and 1311.1 s. |
| "WE SKIP 4 S" | ⚠ **understated** | The hatch marks only 1305.9 to 1310.1 s. The film never shows 1296.95 to 1298.72 s (1.8 s), 1302.72 to 1303.5 s (0.8 s) or 1310.1 to 1311.35 s (1.25 s). The hook runs at 1.3x speed. The real shut-door wait (11.3 to 14 s) is our drawn silhouette, not footage. Of the 19 s from OFF to OPEN, about 9.5 s of real-time footage is on screen. A ruler that says "we skip 4 s" tells the viewer the rest plays straight. |
| LED panel 3.7 to 4.1 s | ✗ | It rolls 20:00 → 20:10 → 20:48 → 21:22 → 21:32 under ROCKSTAR GAMES / AN EXTENDED LOOK / AUG 27, 2026 · IN-GAME FOOTAGE. That prints four false timestamps on an "official" plate. This repeats a LESSONS.md mistake (gta-lawsuit: "Never roll a dated calendar or counter with labels attached … Slam the final value instead"). |
| Panel "ONE SHOT, NO CUT" over the `plift` plate | ⚠ minor | The plate (1288.2 to 1291.0 s) comes from the shot *before* the 1292.03 cut: the outside of the car, doors closing. It is dimmed, but the panel's ONE SHOT label sits over footage from a different shot. |

## Scores
| # | Category | Score | Why |
|---|---|---|---|
| 1 | Hook | **6.0** | The rule passes, and motion is high (0 to 1 s 1.56, 0 to 3 s 1.09). But frame 0 as a still is a dim olive back in a doorway, walking *toward* the party with no guests in sight. The picture reads "he gets off" under the words HE STAYS ON. The ring only arrives at about 0.5 s, and the guests stream past only from about 1.0 s. The inset fills y ≈ 330 to 1245. Below it, y ≈ 1250 to 1920 (about 35 % of the frame) is empty dark grey through the whole hook. The `HE STAYS` stamp runs to x ≈ 945, past the 930 safe line. |
| 2 | Retention | **6.0** | Door wipes at about 3.6, 11.3, 14 and 16.8 s give real re-hooks, and pace.txt shows no frozen stretch. But 11.3 to 14 s is a static drawn silhouette with only the tick bar moving (2.7 s). The end runs 20.4 to 24.6 s with two buttons blinking, and after the last word (22.07 s) 2.5 s are voice-free. That is the gta-halfgameplay dead-tail mistake from LESSONS ("cut DUR to last word + 0.5 s"), so −1. |
| 3 | Clarity | 7.0 | One idea, told in order: off, press, shut, wait, open. The "so what" is never said: why it matters that the camera holds (no loading cut, a real ride). A 14-year-old follows it but may shrug. |
| 4 | Truth | **7.0** | Every spoken claim checks out on the frames (see the table). The base is 8.0, because WE SKIP 4 S understates the edit by more than half and a speed-up goes unlabelled in a film whose point is "real time, one take". Then −1.0 for the repeated rolling-counter mistake, which prints false timestamps under Rockstar's title and date. |
| 5 | Motion & design craft | 7.0 | The elevator set holds together: LED panel, steel doors, call buttons, door wipe as the one native move, amber accent. The ruler is clean. Against that, footage sits in a small inset with large dead fields below it (hook, ride, open beats). The shown line's caption `AT 21:32.` appears over the hook clip at 3.3 s, before its wipe. The end card says WHICH FLOOR? while the voice says "Party floor, or the dark one?" (two reads that don't match). |
| 6 | Voice & sound | 7.0 | "GTA 6" is in the first second, WER 0, −14.0 LUFS, TP −1.8, no music. The pace is calm (fit ≤ 1.0), maybe too calm for a 24 s Short. |
| 7 | Loop & ending | 6.5 | "Party floor, or the dark one?" → frame 0 "In GTA 6, the whole party gets off" loops in words, and the 24.3 s seam returns to the frame-0 layout. But it gets there through 2.5 s of silence, and the on-screen question differs from the spoken one. |
| 8 | Shareability | 6.5 | "Rockstar filmed a whole elevator ride without cutting" is a nice detail but low stakes. No single image is worth sending. The dark floor opening is the closest, and it plays small in an inset. |

**Overall: 6.6 (mean of 6.0, 6.0, 7.0, 7.0, 7.0, 7.0, 6.5, 6.5). Truth 7.0.**

## Verdict: **HOLD, don't post** (overall < 7.0 and Truth < 8.5)

The film is close. Every spoken claim is true and the hard part (finding and verifying a real one-take) is done. Two Truth fixes (1 and 2) and the tail cut (4) should lift Truth to about 8.5 or more and the overall to about 7.0 or more. Fix 3 is the one that raises the wow.

## Fixes, by impact
1. **3.6 to 4.1 s, LED panel (Truth).** Stop the roll. Slam `21:32` as the first value the LED shows, with a tick or ding on the slam, as LESSONS says for dated counters. No other time may ever appear on the plate stamped AN EXTENDED LOOK · AUG 27, 2026.
2. **14.0 to 16.4 s, ruler (Truth).** Make the ruler honest about our edit. Either hatch every gap the film doesn't show and change the stamp to `WE SHOW ~10 S OF 26`, or keep one stamp and word it `WE CUT IT DOWN` with all hatches drawn. These are the gaps: 21:36.9 to 21:38.7, 21:42.7 to 21:43.5, 21:45.9 to 21:51.4 and 21:54.9 to 21:58. Add a small `1.3x` tag on the hook clip's credit strip from 0.0 to 3.6 s, or play it at 1.0x (fix 3 does that anyway).
3. **0.0 to 2.0 s, frame 0 (Hook, Shareability: the wow fix).** Open on the frame where the guests are streaming past him and he is plainly *not* moving: source about 1294.0 to 1294.5 s (red and pink dresses walking out at left, him square in the car). Ring him from frame 0. Grow the inset to about 1040 × 1250 (y ≈ 300 to 1550) so it fills the dead lower third, and play it at 1.0x from there. Keep `GTA 6 / HE STAYS ON`. Better still, take the strongest image in the source: the doors opening onto black at 1311.5 to 1312.5 s. Use it as a 0.3 s flash-forward at about 1.6 to 1.9 s ("…he stays on" → black doorway), so the payoff and the mystery are both on screen by 2 s.
4. **22.1 to 24.6 s, tail (Retention, Loop).** Cut DUR to the last word + 0.5 s (about 22.6 s, 0.1 s seam). Bring the PARTY / DARK buttons in on "Party floor" (about 20.6 s) so the card still clears readcheck while the voice runs. Change `WHICH FLOOR?` to the spoken words, `PARTY FLOOR · OR THE DARK ONE?`, or drop the header and let the two labelled buttons carry it.
5. **11.3 to 14.0 s, drawn wait (Retention, Truth).** The 2.7 s cartoon silhouette is the slowest beat. It also replaces the real 8 s you're telling the viewer about. Use the real shut-door footage from a range no other film uses: 1303.5 to 1305.9 s (already this film's `shut` plate) as foreground with the LED `SHUT · ABOUT 8 S` and the eight-tick bar laid over it. Move the drawn silhouette under the ruler instead. At minimum, have the LED count a real stopwatch 0 → 8 over the beat so something changes every second.
6. **All footage beats (7.25 to 11.25 s, 16.8 to 20.35 s) (Craft).** The inset is about 1080 × 620 with about 600 px of empty dark below it. Scale the ride and open clips to full width, at least 900 px tall, and crop toward the panel for the press. Keep the labels left of x 930 and above y 1450.
7. **16.8 to 20.35 s, open (Clarity, Shareability).** Say the "so what" in one line, on screen not in voice: a chip `NO LOADING CUT` would overclaim (BRIEF rules out loading claims), so use `SAME TAKE · NEW FLOOR` under the doorway as the doors part, timed to the ding. Also show the `walk` clip that was cut and never used (clips-used has t0 = t1 = 20.35). One second of him stepping into the black (1313 to 1314.9 s source, already in `open`) is the shot people would send.
8. **2.0 s, `HE STAYS` stamp (Craft).** The right edge is at about x 945. Pull it left by at least 20 px or shrink it 5 % to stay inside x 930.
9. **3.3 to 3.6 s, caption (Craft).** The `AT 21:32.` caption card shows over the hook clip before the door wipe. Hold the shown line's caption until the wipe has covered the clip (about 3.65 s).
10. **3.5 to 6.25 s, `plift` plate (Truth, minor).** The plate is the previous shot (before the 1292.03 cut), sitting under a panel that says ONE SHOT, NO CUT. Swap in a dimmed party-floor range from inside the shot (for example, from the pparty neighbourhood that no other film uses). Or retitle the panel line to `▲ THE SHOT STARTS HERE ▼`.

## Generic / AI-made look
Nothing looks generic. The elevator-panel language is specific to this film. The blinking two-button end card is the most template-like moment.

## Notes for LESSONS (suggested)
- Rolling counters came back on a "shown" plate (20:00 → 21:32). The rule applies to timestamps too: slam the final value.
- A "WE SKIP N S" ruler must account for every second the film leaves out, and for any speed change. Otherwise it understates the edit in a film whose whole claim is "one take".
