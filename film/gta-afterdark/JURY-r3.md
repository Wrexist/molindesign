# Jury r3: gta-afterdark ("GTA 6. Last to second.", race-only rebuild)

Fresh-eyes jury, round 3, 2026-11-30. Video: `film/gta-afterdark/out/gta-afterdark-vo.mp4` (21.30 s, 1080x1920, 30 fps, 639 frames). This cut is judged on its own; r1/r2 were read only to check what was asked.

**What I checked myself:** frames every 0.5 s from 0.0 to 21.25 s (own contact sheet), full frames at 0.0, 1.0, 1.6, 1.7, 2.0, 2.5, 3.5, 6.5, 9.6, 10.5, 16.5, 19.5, 20.6, 20.8 and 21.25 s, `out/poster.jpg` and `out/check/r3sheet.jpg`. From the cached An Extended Look (`src.mp4`) I pulled the full frame at 1221.44 and HUD crops (x 1620–1920, y 860–1060) at 1221.44, 1221.98, 1222.02, 1223.08, 1223.68, 1225.38, 1225.42, 1225.45 and 1225.58. I read `film.js` (the HUD zooms are `CLIP.use('race', …)` at ×5.4 / ×4.2 of the source pixels, not redrawn; hook speed `T.spd = 4.01 / (T.hookB − .3)`), the script, BRIEF r3, seo.md, pace.txt and mix.log, and ran ebur128, blackdetect, silencedetect on the voice-only track and a 0.1 s RMS comparison of the mix against the voice-only track over 1.2–3.0 s.

**Measured:** −13.8 LUFS integrated, true peak −2.6 dBTP, LRA 4.6 LU. No black frames. Pacecheck OK (2 hard cuts; motion 0–1 s 4.56, 0–3 s 3.07; 1.6 % still). Longest voice gap 1.19 s (4.00–5.20 s), under the 1.3 s rule. In-mix listen check 11/11, WER 0. Payoff hit: the loudest transient is at 2.2 s (−10.9 dB RMS in the mix while the voice track is silent). The picture payoff (pink flash, `2ND`, HUD `2 / 6`) lands at 1.6 s, so the thump comes about 0.6 s after the flash.

## Source verification (against src.mp4 frames, not the brief)
| On screen | Source frame | Match |
|---|---|---|
| Frame 0: `PROGRESS 5%`, `6 / 6`, `00:04.79` | 1221.44: 5 %, 6/6, 00:04.79 | yes |
| Hook 1.0 s: `4 / 6`, `8%`?, `00:06.68` | 1223.08: 7 %, 4/6, 00:06.22; 1223.68: 8 %, 3/6, 00:06.74 (so 4/6 at 06.68 with 7–8 % sits in range) | yes (live source pixels) |
| Hook 1.6–2.0 s: `2 / 6`, `9%` → `10%`, `00:08.26` → `08.29` | 1225.42: 9 %, 2/6, 00:08.26; 1225.45: 10 %, 2/6, 00:08.29 | yes |
| Timer card crops: `6/6 · 5% · 00:04.79` (START · LAST) and `2/6 · 9% · 00:08.26` (2ND) | 1221.44 and 1225.42 | yes, both exact |
| `8.26 − 4.79 = 3.47 S` | HUD timer arithmetic | yes |
| `6/6 → 2/6 · 4 PLACES` | 6 → 2 | yes |
| Count: 6/6 00:04.84 / 04.96, 5/6 00:05.25 / 05.37, 4/6 00:06.22 / 06.33, 3/6 00:06.80, 2/6 00:08.26 / 08.29 | 1221.98: 6 %, 5/6, 00:05.25; 1222.02: 5/6, 05.28; 1223.08: 4/6, 06.22; 1223.68: 3/6, 06.74; 1225.42: 2/6, 08.26 | yes |
| Progress card `5%` → `10%`, `POSITION 2 / 6` | 1221.44 5 %; 1225.45–.58 10 %, 2/6 | yes |
| Frame map: `MAP` box bottom left, HUD box bottom right | 1221.44 full frame: minimap bottom left, PROGRESS/position/timer bottom right | yes |
| `×3.1 SPEED` on the hook tag | 4.01 s of source over 1.3 s of film = ×3.08 | yes on screen; **seo.md description says "3.3x"** and BRIEF/film.js comments say ×3.3 |
| Source card `AN EXTENDED LOOK · ROCKSTAR GAMES · AUG 27 2026`, `“CAPTURED ENTIRELY FROM IN-GAME FOOTAGE…”`, scrubber `20:21` of `26:48` | BRIEF F1 (Rockstar page sentence starts with "Captured") | yes (leading ellipsis gone, r2 polish done) |
| Plates: skyline (MEGAMUNDO sign, cut off as `MEGAN…`) 5.0–8.4 s, lit tower 16.0–18.4 s | 1231.45–1234.55, outside the race range | yes; new range, rule 11 satisfied; dim ~35 %+ under cards |

Every number on screen is exact against the source. Remaining truth issues are small:
- **3.0–5.0 s, `HUD TIMER · VIDEO 20:21 → 20:25`:** r2 asked for `VIDEO 20:21 → 20:25` on its own row with `HUD TIMER` only beside 04.79 / 08.26. It is still one grey row (~22 px) under `= 3.47 S`. Adding "VIDEO" removes most of the "4-second timer" misread, but the label still sits on the wrong thing. No deduction this time, but fix it.
- **seo.md description: "the hook plays the race shot at 3.3x speed (labelled)"** while the label says ×3.1. The posted disclosure must match the frame. Fix before upload.
- `YOU` on the leaderboard turns the HUD's position into "you". It's our drawing, and it's fine as illustration because the description says so.

## Frame checks
- **0.0 s:** `GTA 6` chip, `LAST → ?` (the `?` now sits next to the arrow), and the real HUD zoomed with `6 / 6` ringed. PROGRESS and the timer are under an 84 % dim, so they read as ghost text, not a black slab. Behind is the full-bleed race with KEMUKAWA tail lights and the pack ahead. Four readable tokens, a good still. **Pass.**
- **1.0 s:** the HUD at `4 / 6`, the board with YOU in slot 4, the credit. Still busy (~20 small tokens), but it's motion toward the payoff.
- **1.6 s:** a pink flash on the HUD, `LAST → 2ND`, `2 / 6`, `3.47 S`, `4 PLACES`. **Payoff by 1.6 s: pass.**
- **2.0 s:** settled payoff = poster. The car glyph overprints the `YOU` label in slot 2 (`YOU` + car collide), visible on the poster.
- **2.5 s:** the caption `UNDER 3.5 SECONDS.` alone over flat ink plus a faint grey label. It's the emptiest frame in the film, about 0.6 s before the crops arrive.
- **Last second (20.6–21.25 s):** a checkered sweep 0.35 s after the last word wipes the end card back to the frame-0 layout (`LAST → ?`, `6 / 6`, race). The seam is clean, and the r2 0.8 s tail is fixed.

## Scores
| # | Criterion | Score | Why |
|---|---|---|---|
| 1 | Hook | **7.5** | Frame 0 is real footage, 4 tokens, the conflict not the answer. "GTA 6" is the first spoken word, the payoff is up at 1.6 s, and opening motion is high (3.07). The r2 slab and `?` gap are fixed. Not higher: the frame is still crowded from 0.5 to 1.6 s (board, PROGRESS, timer, zoom tag, credit), and the stake (four HUD places at 5 % of a race) is a nerd detail, not a must-stop. The payoff hit lands 0.6 s after the flash, so the sound-on hook is softer than it should be. |
| 2 | Retention | **6.5** | Good length (21.3 s), and the count with rising beeps is a real re-hook at 11.4 s. But from 2.4 to 11.2 s (8.8 s, over 40 % of the film) the race footage is gone: a flat-ink timer card (2.4–5.0, the third showing of 3.47 S in 3 s), a source card over a slow, dim skyline (5.0–8.4), and a "watch the box" frame map over flat ink (9.0–11.2) that only delays the count it introduces. The end card (18.4–20.6) is 2.2 s of static type over flat ink. Change every ~1.5 s holds; a stake change in the 5–11 s window doesn't. |
| 3 | Clarity | **7.0** | One idea now, and it's clear: the HUD went 6 → 2, here's the proof, here's the count. Two soft spots: "progress says just ten percent, so far" never says why it matters ("and the race had barely started" is the point, unspoken). "Could you beat 3.47 seconds?" / "COMMENT YOUR TIME" asks for a time on a task the film never defines (4 places? from a standing start? which race?). |
| 4 | Truth | **9.0** | Every HUD value, both crops, the subtraction, the speed tag (×3.1 = 4.01 s / 1.3 s) and the frame map match source frames. Attribution is clean ("they say", the quote now exact at the start), plates come from a fresh range, and no story, mode or ending is claimed. Not higher: the `HUD TIMER · VIDEO 20:21 → 20:25` row still pairs the HUD label with video timecodes, and seo.md's "3.3x" contradicts the on-screen ×3.1. |
| 5 | Motion and design craft | **6.5** | The HUD language is consistent, the real-crop side-by-side with the drawn subtraction is the best proof shot in the Delta set, and the leaderboard swap is a good native move. **−1 LESSONS repeat** (gta-kalaga / afterdark r2: "hard box over flat ink with an empty lower half"): the timer card 2.4–5.0 s, the frame map 9.0–11.2 s and the end card 18.4–20.6 s all sit in the top half of flat navy ink, with y ≈ 1000–1920 empty. Polish: the car glyph overprints `YOU` (poster, 1.6–2.4 s, 11.4–16 s); several labels sit under 36 px (`HUD TIMER · VIDEO…`, `WHOLE FRAME`, `MAP`, `0:00 / 26:48`, `START 5%`); the frame map is a wireframe with a toy car and reads as a placeholder diagram. |
| 6 | Voice and sound | **7.0** | House voice, 11/11 heard right in the mix, the hook in the first words, gaps ≤ 1.19 s, no music, rising beeps on the count, −13.8 LUFS. Against: the payoff thump (2.2 s) trails the visual payoff (1.6 s) by about 0.6 s, so sight and sound hit separately. "Watch the box, bottom right" is a filler instruction line. Ming is flat on "Two." and the end question. |
| 7 | Loop and ending | **7.0** | The seam is now within 0.35 s of the last word and returns frame 0 exactly (r2 fix landed). But "Could you beat 3.47 seconds?" → "GTA 6. Last to second." is a restart, not a sentence that runs into the opening. The r2 end ("…the race in last place?" → "Last to second.") was a tighter verbal loop. |
| 8 | Shareability | **6.0** | The HUD ticking 6-5-4-3-2 with a beep per place is neat and checkable, but niche. Nobody DMs "a race went from last to second early on". "Could you beat it" is comment bait with no defined challenge. No single image does more than the poster, which is a HUD and a stamp. |

**Overall: 7.0** (56.5 / 8 = 7.06, not rounded up) · **Truth: 9.0**

**Gate (Overall ≥ 7.0 AND Truth ≥ 8.5): PASS**, by 0.06. Factory verdict: **fix then post** (7.0–7.9). The two packaging and polish fixes (seo "3.3x" → "3.1x", `YOU` glyph overlap) should go in before upload; the rest are for a future pass or the format.

Comparison: r1 6.5 / T8.0 → r2 6.9 / T8.5 → r3 7.06 / T9.0. Cutting the nightlife tour was the right call (Clarity +0.5, Truth +0.5, Loop seam fixed). The previous Extended Look deep dive, gta-fridge, sits at 7.2 / T9.0, so this one is still 0.1–0.2 under it. What holds it back is the 2.4–11.2 s stretch without the race and the flat-ink cards, a LESSONS repeat that cost a full point.

## Fixes, ranked by impact
1. **2.4–11.2 s: put the race back under the middle (Retention + Craft, removes the LESSONS repeat).** Run the race shot (or a fresh dimmed range of it, ≥ 35 % dim, labelled plate) full bleed under the timer card and the frame map instead of flat ink, and drop the frame map (9.0–11.2 s) to ≤ 0.8 s or cut "Watch the box, bottom right" altogether. Ring the real HUD box on the real frame at 1221.44 (x 1620–1920, y 860–1060 of the source, after the vertical crop) instead of a wireframe. Target: footage or a live plate on screen in every second from 2.4 to 11.2; film ≈ 19.5–20 s. Expected Retention +0.5 to +1, Craft +1.
2. **WOW, 1.53–1.65 s: one hit on the flash, not after it.** Move the low thump + 1–3 kHz slap from 2.2 s to the flash frame (≈ 1.57 s, inside the tail of "second" is fine if Whisper still passes; else shift the flash and `2ND` to 2.05 s so both land in the gap together). Add a 0.25 s 1.06× punch-in on the whole frame at the same moment. Sight and sound on one frame is the DM-able beat.
3. **End line 18.7 s: make the challenge concrete and loop it (Clarity, Loop, Share).** Replace "Could you beat 3.47 seconds?" with a line that defines the task and runs into "Last to second", e.g. "Your first race: can you go last…" → loop "…to second?" Or keep the question but print `LAST → 2ND IN UNDER 3.47 S?` on the end card, and voice "Can you do it faster?" ≤ 6 words. Pinned comment to match.
4. **seo.md: "3.3x" → "3.1x" (Truth, packaging; must fix before upload).** The description's disclosure has to match the on-screen `×3.1 SPEED`. Update BRIEF r3 and the film.js comment the same way.
5. **18.4–20.6 s: no static end card over flat ink (Craft, Retention).** Put the end card over the race at 6/6 (the seam frame, dim .45) so the seam sweep reveals the same frame undimmed, and let `3.47 S` count up 0.00 → 3.47 in 0.6 s on "three point four seven", not sit as a sticker.
6. **16.0–18.4 s: say why 10 % matters (Clarity).** Voice "…ten percent. The race had barely started." (or print `90 % OF THE RACE LEFT`, a safe derived number: 100 − 10, scoped as the HUD's PROGRESS). Without it the beat is a number with no stake.
7. **1.6–2.4 s and 11.4–16 s: fix the `YOU` glyph overlap (Craft).** Move the car glyph in our row from x = bx+140 to bx+190, or shrink `YOU` to 38 px, so the label and the car don't touch (visible on the poster).
8. **3.0–5.0 s: split the timer label (Truth polish, r2 fix 5 left half done).** Put `HUD TIMER` as a 28 px tag above the two crops' timers, and `VIDEO 20:21 → 20:25` alone on its own row at ≥ 28 px.
9. **2.4–3.0 s: no empty frame at the 3 s drop point.** Bring the two crops in at 2.45 s (on "Under"), not ~3.0 s.
10. **Type size pass:** raise `WHOLE FRAME`, `MAP`, `0:00 / 26:48`, `START 5%`, `100%` to ≥ 28 px or remove them (each one is a word the eye can't read on a phone).

## Looks generic or AI-made
- The frame map (grey wireframe, perspective lines, a toy car glyph, a `MAP` chip) reads as a placeholder diagram.
- The end card ("CAN YOU BEAT IT?", pink sticker, "COMMENT YOUR TIME ↓" over a gradient) is the stock Shorts CTA.
- The progress card's dashed track with a play-button knob and a checkered flag is dashboard filler. It's honest, but generic.
- Genuine and worth building every Delta deep dive around: the real HUD crops side by side with `8.26 − 4.79` drawn between them, the full-bleed race, and the leaderboard swapping on each beep.
