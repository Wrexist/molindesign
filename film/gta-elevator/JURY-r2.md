# Jury r2: gta-elevator ("In GTA 6, the whole party gets off. He stays on.")

Fresh-eyes jury, 2026-12-05. I did not make this film. I followed `.claude/agents/video-jury.md`, the `delta/SAFE-EDIT.md` jury checklist and the `delta/RUN.md` frame-0 rule. I scored before reading JURY.md (r1) and checked r1's fixes afterwards.

**Evidence (scratch in /tmp/jury-elev2/, not committed)**
- Film `out/gta-elevator-vo.mp4` (23.5 s, 1080x1920, 30 fps): frames every 0.5 s with timecodes, plus full-res 0.0, 0.65, 1.0, 2.0, 12.0, 13.3, 15.8, 19.2 and 23.3 s.
- Rockstar source (An Extended Look, src.mp4): frames at 1292.2 to 1330 s (about every 1 to 2 s), then 1330 to 1335 every 1 s and 1335 to 1380 every 5 s.
- Scene detection on the source, 1286 to 1376 s. Threshold 0.03 from 1318 on, 0.08 before that. The only cuts are at 1288.07, 1292.03 and **1374.07**. provenance.json's shot list has 1292.03 and then 1388.77. Either way, the take runs **about 82 s or more**, to about 22:54, not 26 s.
- ebur128: −14.1 LUFS, true peak −1.9 dBFS, LRA 3.3. blackdetect: no black frames. pace.txt: OK, motion 0 to 1 s 0.97, 0 to 3 s 0.90, 0 hard cuts.
- Listen check (Whisper WER 0 on every line through the mix) was done upstream. I did not repeat it.
- File times: `film.js` was saved at 11:08:06 and the MP4 at 11:07:44. **The MP4 was rendered from an older film.js.** For example, film.js draws `21:43 → 21:51` under the wait doors, and that line is not in the video at 12.0 or 13.3 s.

## Hard gates (SAFE-EDIT checklist)
| Check | Result |
|---|---|
| Non-owned footage > 5 s unannotated | Pass. Foreground uses are 3.62, 3.70 and 3.55 s, and the plate is 2.4 s. Every one is ringed, stamped or labelled. |
| Rumor as fact / leak or ending / trailer music | Pass. The conference-room scene after 22:10 is not shown. Voice and SFX only. |
| Every number sourced in BRIEF.md | Pass for 21:32, 8 s and the 21:39 to 21:54 badges. **⚠ for "OF 26"**: BRIEF's F2 says the take runs "past 21:58". 26 s is our window, not the length of Rockstar's shot (see Truth). |
| **Frame-0 hook** (question or number in ≤ 5 words on frame 0, payoff by 2.0 s) | **Fail, Hook capped at 6.** Frame 0 shows `GTA 6` / `HE STAYS ON`. That is 4 words, but it is a statement, not a question or a number. The only "payoff" by 2.0 s is `HE STAYS` at 1.4 s, which repeats the headline. The real payoff, the dark floor, arrives at 17.3 s. r1 counted the statement as a pass. Read literally, the rule does not pass it, and the picture does not rescue it (see Hook). |

## Claim check against the source frames
| Claim (screen / voice) | Verdict | What the source shows |
|---|---|---|
| "at 21:32" / `21:32` LED / `ONE TAKE STARTS HERE` | ✓ | There is a cut at 1292.03 s = 21:32.0. The LED now slams 21:32 with no roll (r1 fix 1 landed). |
| "the whole party gets off. He stays on." / `PARTY: OFF`, `HE STAYS` | ✓ | From 1292 to 1297.6 s the guests walk out onto the blue party floor. At 1298.5 s he is still in the car. |
| "He presses a button himself." / ring on panel, `HIS OWN HAND` | ✓ | From 1299.2 to 1299.9 s his right hand is on the panel. The ring lands on it at 8.0 s in the film. |
| "The doors close. He's alone." / `DOORS CLOSE` | ✓ | The doors close from 1301.3 to 1303.2 s. Nobody else is in the car. |
| "about eight seconds" / `SHUT · ABOUT 8 S`, 8 ticks | ✓ | Fully shut from about 1303.2 to 1311.1 s, which is 7.9 s. |
| `21:43 → 21:51` | ✓ as a fact, **✗ not in the render** | 21:43.2 to 21:51.1 is correct, but only film.js has it. The video doesn't show it. |
| "Rockstar's camera never cuts away." / `ONE TAKE` | ✓ | No cut from 1292.03 to 1374.07 s. |
| Ruler `21:32 … 21:58` under `ROCKSTAR'S SHOT · ONE TAKE` and `WE SHOW 11 S OF 26` | **✗ partly false** | Amber is computed from clip uses, and I checked it against out/clips-used.json: 1293.80 to 1297.42 (3.62 s), 1298.72 to 1302.42 (3.70 s) and 1311.35 to 1314.90 (3.55 s), which totals 10.87 s, so "11" is right. The 3.6 s gap between PRESS and the third amber block is drawn correctly. But the panel labels the 21:32 to 21:58 bar as *Rockstar's shot*, and Rockstar's shot keeps going with no cut to about 22:54 (about 82 s). "OF 26" tells the viewer the take is 26 s long, which understates it about 3x. Anyone who checks 21:32 will see it keep going. |
| "They open on a different floor." / `DIFFERENT FLOOR`, `SAME TAKE · NEW FLOOR` | ✓ | From 1311.5 s the doors open onto black. At 1316 to 1324 s it is an unfinished office (cables, stacked chairs), clearly not the party floor. |
| "Dark and empty." / `DARK · EMPTY` | **⚠ overstated** | It is dark, and nobody is in sight at 1311 to 1318 s. But the *same take* walks him into a conference room on that floor (1330 to 1374 s) with at least four people in it. "Empty" is only true of the lobby. Since the film's whole claim is "same take", stopping the ruler at 21:58 hides the people. |
| Badges 21:38 to 21:54 on the clips | ✓ | They match clips-used (ride from 1298.72 and open from 1311.35). |
| seo.md / BRIEF.md packaging | **✗ stale** | seo.md says "Our edit skips four seconds of the closed doors (21:46 to 21:50), and the ruler in the video shows where". The video now has no skip hatch. It says WE SHOW 11 S OF 26. It also says the footage is "21:28 to 21:58, plus a party plate", but neither the plift nor the pparty plate is used. BRIEF §3 and §4 still describe `plift`, `walk`, `pparty`, 1.3x and "WE SKIP 4 S". The description would misdescribe the video. |

## Scores
| # | Category | Score | Why |
|---|---|---|---|
| 1 | Hook | **6.0** (cap) | The frame-0 rule fails (a statement, not a question or a number, and no payoff by 2.0 s). On merit, frame 0 as a still is a dim olive back in a doorway, mid-stride *toward* the party, with one guest partly visible. As a still it reads "he's getting off", which contradicts HE STAYS ON. The word "elevator" is never on screen, so the search phrase "GTA 6 elevator" is not readable by 2 s, or at all. Motion is high (0.97 / 0.90). |
| 2 | Retention | 7.0 | Door wipes at about 3.5, 11.0, 17.0 and 20.5 s re-hook every 3 to 6 s. The tail was cut to 23.5 s (r1 fix 4 landed). There are two near-static holds: the 21:32 panel from 4.0 to 6.6 s, where only the caption highlight moves, and the ruler from 15.0 to 16.7 s, where nothing moves. |
| 3 | Clarity | 7.0 | Off → press → shut → wait → open is told in order, one read at a time. Two weak spots. The ruler's hatched vs amber code has no key, and "WE SHOW 11 S OF 26" is editor's talk to a 14-year-old. And the "so what" (why a held camera matters) is still unsaid. |
| 4 | Truth | **8.0** | Every spoken line checks out on the frames. −0.5: the ruler presents 21:32 to 21:58 as Rockstar's one take and prints "OF 26" when the take runs about 82 s. −0.5: "DARK · EMPTY" while the same take shows people on that floor 20 s later. The stale seo.md and the BRIEF packaging (a description that cites a skip hatch the video doesn't have) would cost more if posted as is. |
| 5 | Motion & design craft | **6.0** | The set is coherent and specific: LED, steel doors, call buttons, door wipe. Against it: `HE STAYS` (1.4 to 3.6 s) and `DARK · EMPTY` (18.4 to 20.3 s) sit on the `ROCKSTAR GAMES · AN EXTENDED LOOK` credit, so it reads "CLIP · ▮ LOOK". That repeats the LESSONS rule that the hero hold keeps its own source on screen (math r2, gpus r2), −1. At 17.5 to 18.5 s, `SAME TAKE · NEW FLOOR` is half hidden under the caption, and at 19.0 to 19.6 s it collides with "DARK AND EMPTY." The wait beat is a hollow rectangle over a blurred plate, and `ALONE` overlaps its frame line. The bottom ≈ 480 px (y 1440 to 1920) is empty through every footage beat. |
| 6 | Voice & sound | 7.0 | "GTA 6" is in the first three words. WER 0, −14.1 LUFS, TP −1.9, no music. The read is calm, almost slow, for a 23 s Short, and the five-word wait line and the nocut line carry little energy. |
| 7 | Loop & ending | 7.0 | "Party floor, or the dark one?" → frame 0 "In GTA 6, the whole party gets off" works in words, and the seam returns to the frame-0 clip. The end card says `PARTY OR DARK?`, which is still not the spoken words (r1 fix 4 half landed), and the seam frame at 23.3 s shows the headline smeared mid-motion. |
| 8 | Shareability | 6.0 | It's a nice, low-stakes detail. No single image is worth sending. The doors parting on black is the closest, and it plays at 1080 × 1130 under three stacked labels. The bigger find, that the take keeps going into a meeting about 80 s later, is not in the film. |

**Overall: 6.7** (mean of 6, 7, 7, 8, 6, 7, 7, 6 = 6.75, not rounded up). **Truth 8.0.**

## Verdict: **HOLD, don't post** (overall < 7.0 and Truth < 8.5)

It is better than r1: the counter slam, the computed amber ruler, the shorter tail, the 1.0x hook and the in-shot panel all landed. But fixing the ruler exposed a bigger fact the film gets wrong: the take is about 82 s, not 26. And the frame-0 rule, read literally, is still not met.

## Fixes, by impact
1. **0.0 to 2.0 s, frame 0 (Hook, the wow fix).** Replace `HE STAYS ON` with a question in ≤ 5 words that holds the search phrase, for example `GTA 6 ELEVATOR: NO CUT?` or `WHERE'S HE GOING?` under the `GTA 6` chip. Start the hook clip at source 1294.0 to 1294.5 s, where the guests stream past and he is square in the car, not mid-stride. Put the payoff on screen by 2.0 s: a 0.4 s flash-forward at 1.5 to 1.9 s to the doors parting on black (source 1311.6 to 1312.0 s), full width, stamped `SAME TAKE`, then back to the party. That meets the rule and shows the best image up front.
2. **14.0 to 17.0 s, ruler (Truth).** Make the bar Rockstar's whole take: 21:32 to 22:54 (verify the exact end on the frames; scene detect gives 1374.07 s, provenance gives 1388.77). Keep the amber for our 11 s and print `WE SHOW 11 S OF 82` (or `OF 80+`). Or keep the 21:32 to 21:58 window, retitle it `OUR WINDOW` instead of `ROCKSTAR'S SHOT`, and add `▶ TAKE KEEPS GOING` at the right end. Add a two-item key under the bar: `■ SHOWN ▨ NOT SHOWN`.
3. **17.3 to 20.3 s, `DARK · EMPTY` (Truth).** Change the voice to "Dark, and nobody in sight." and the stamp to `DARK · NOBODY IN SIGHT`, or `DARK · NO PARTY`. Either is true for what the clip shows (1311.35 to 1314.9 s) without denying the people later in the take. Re-run the listen check on the new line.
4. **Re-render and re-sync packaging (Truth, process).** Re-render from the current film.js, which was saved 22 s after the MP4, so `21:43 → 21:51` appears under the wait doors. Then rewrite seo.md: drop "skips four seconds … the ruler shows where" and "21:28 to 21:58, plus a party plate", and describe what the video shows (21:33.8 to 21:54.9, 11 s of a take that runs to about 22:54). Rewrite BRIEF §3 and §4 to match the clips actually used (off at 1.0x from 1293.8, ride, open, shut plate; no plift, walk or pparty).
5. **1.4 to 3.6 s and 18.4 to 20.3 s, credit covered (Craft, repeated LESSONS mistake).** Move `HE STAYS` up to y ≈ 1230 (above the credit strip at y ≈ 1385), and move `DARK · EMPTY` / its replacement up to y ≈ 1180, stacked under `DIFFERENT FLOOR`. The `CLIP · ROCKSTAR GAMES · AN EXTENDED LOOK` line must read in full on every footage frame.
6. **17.3 to 20.3 s, label pile-up (Craft).** Three labels (caption, `SAME TAKE · NEW FLOOR`, `DIFFERENT FLOOR`) plus the stamp compete for one picture. Keep `SAME TAKE · NEW FLOOR` as the one stamp, centred at y ≈ 1250 on the ding (≈ 17.3 s), and drop the `DIFFERENT FLOOR` sticker, which the caption already says. Never let the caption block overlap the stamp at y 450.
7. **All footage beats (0 to 3.6, 7.25 to 10.95, 17.2 to 20.75 s) (Craft, Shareability).** Use the dead y 1440 to 1920 band: grow the clip card to about 1080 × 1350 (y 300 to 1650). Keep the labels above y 1450 and left of x 930. For the open beat, push in to 1.25x on the doorway so the black opening fills the frame.
8. **11.0 to 13.6 s, wait (Retention, Craft).** Replace the hollow rectangle with the real shut-door plate at full brightness (source 1303.5 to 1305.9 s, already the `shut` plate), with the LED counting `1 … 8 S` once per tick, so a number changes every 0.3 s. Move `ALONE` inside the frame (right edge ≤ x 850).
9. **20.6 to 23.2 s, end card (Loop).** Make the header match the voice: `PARTY FLOOR · OR THE DARK ONE?`. Hold the seam on a clean frame-0 still for the last 0.2 s, not the smeared headline at 23.3 s.
10. **4.0 to 6.6 s, 21:32 panel (Retention).** It is a 2.6 s static hold. Cut it to 1.6 s, or overlay the source frame at 21:32.0 (the cut moment) sliding in behind the LED so something new appears at about 5.0 s.

## r1 fixes: did they land?
| r1 fix | Status |
|---|---|
| 1 LED roll → slam 21:32 | ✓ Landed. |
| 2 Honest ruler (hatch every gap, WE SHOW ~10 S OF 26) | ✓ The amber is computed and checks out (10.87 s). But the "OF 26" denominator is wrong (see fix 2). r1 only scene-checked to 1330 s. |
| 3 Frame 0 at 1294.0, bigger inset, flash-forward | ✗ Mostly not. It plays at 1.0x from 1293.8, still mid-stride. The inset grew a little (y 310 to 1440). There is no flash-forward. |
| 4 Tail cut, header matches voice | ◐ Partly. The tail went to 23.5 s, but the header says `PARTY OR DARK?`, not the spoken line. |
| 5 Real shut footage for the wait | ◐ Partly. The real plate is behind, but dim and blurred under a hollow box. |
| 6 Full-width footage | ◐ Partly. The clips are full width, but the 480 px dead band below remains. |
| 7 `SAME TAKE · NEW FLOOR`, show him stepping out | ◐ Partly. The stamp was added but is covered by the caption. He steps toward the dark but never walks out on screen. |
| 8 `HE STAYS` inside x 930 | ✓ Landed. |
| 9 Caption before the wipe | ✓ Landed. |
| 10 `plift` plate from another shot | ✓ Landed. The plate was removed, and the panel says ONE TAKE STARTS HERE. |

## Generic / AI-made look
Nothing reads as template. The two-button blinking end card is still the most generic moment.

## Suggested LESSONS
- When a film's claim is "one take", scene-check the source to the *end* of the take, not to the end of the window you use. Otherwise the ruler's denominator is wrong (gta-elevator r2: the take ran about 82 s; the film said 26).
- "Empty" and similar absolutes must hold for the whole take the film says is continuous, not only for the frames it shows.
- Re-render after the last film.js save, and re-write seo.md and BRIEF after every structural change. r2 found a description citing a hatch the video no longer had.
