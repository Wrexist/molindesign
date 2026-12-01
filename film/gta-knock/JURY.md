# gta-knock — jury

## Round 1 (2026-12-01, fresh jury; did not make the film)

Render judged: `out/gta-knock-vo.mp4` (28.6 s, 1080x1920, −14.1 LUFS, −2.5 dBTP, no black frames; pacecheck OK, motion 0–1 s 0.643, 0–3 s 1.048).
Looked at: frames every 0.25 s for 0–3 s, every 0.5 s for 3–28.6 s, full-size 0.0 / 1.0 / 2.0 / 2.5 s and the last second; scene-change scores after 23 s; `vo/heard.json`. Source check: frames from Rockstar's *An Extended Look* at 132.5, 133.2, 134.0, 135.0, 135.6, 136.2, 137.8, 140.0, 140.5, 145.0, 150.0, 150.6, 152.5, 152.9, 153.3, 154.0, 155.0 s. No Whisper install in this container, so I could not run my own listen pass; heard.json is the director's.

### Fact check (on source frames)
| Claim (voice / screen) | Source | Verdict |
|---|---|---|
| Jason walks up to a red door, Lucia behind him (2:12) | 132.5–134.0: white-tee man at a red door, woman's head at bottom frame | ✓ |
| A prompt KNOCK with a triangle disc | 133.2, 134.0: `△ KNOCK` HUD at the door | ✓ |
| He knocks | 135.6, 136.2: hand raised on the door | ✓ |
| Door 907 | 137.8: `907` oval plaque on the wall right of the door; film ring lands on it | ✓ |
| A slot slides open, a man stares out | 140.0 slot open, 140.5–150.0 a man's face in the slot | ✓ |
| About ten seconds | ~140.3–150.3 | ✓ (±0.2 s) |
| The slot shuts, and the door opens | 150.6 slot shut; 153.3 door starts to swing, 154.0 open | ✓ (true, but the shown opening is our drawing, labelled OUR DRAWING) |
| SPED UP 11X chip | code: `'SPED UP ' + Math.round(spB) + 'X'`; stopwatch 5.2 → 10.0 in ~0.5 s | ✓ on screen; BRIEF §4 table still says "SPED UP 3X" (doc mismatch) |
| AN EXTENDED LOOK · AUG 27, 2026 · IN-GAME FOOTAGE | BRIEF F1 | ✓ |

SAFE-EDIT checklist: no foreground clip over 5 s, all credited (CLIP · ROCKSTAR GAMES · AN EXTENDED LOOK); no rumor as fact; no leak; no trailer audio or music; every number (2:12, 907, ten seconds, 11X, Aug 27 2026) sourced. Pass.
Frame-0 hook rule: frame 0 = `GTA 6` + `YOU CAN KNOCK` (5 words), readable sound-off; payoff (eyes in the slot + `WHO'S THERE?`) on screen at 1.25–1.55 s, before 2.0 s. Pass, no cap.

### Scores
| # | Dimension | Score | Why |
|---|---|---|---|
| 1 | Hook | 7.0 | Rule passes, motion is good. But frame 0 as a still is weak: a dim brown slot in a card that fills only y ≈ 480–1210, the back of a head, and an empty oxblood lower half; the eyes are what stops a thumb and they arrive at 1.25 s. Voice drags on "six" (heard.json: "6," 0.34–1.06 s then a 0.26 s gap), so "knock" is not said until ~1.65–1.85 s. |
| 2 | Retention | 6.5 | The slot-wipe native move is used about 8 times (≈2.2, 4.8, 7.2, 9.7, 13.6, 15.6, 20.0, 24.0 s) and by the third it is a predictable beat, not a move. Empty stages: 2.0 s (card gone, title + pill only), 13.2–13.9 s (just "THE DOOR: 907." + a plaque), 14.4 s and 16.0 s (THE SLOT + 907 chips on a bare wall). End card is near-static from 25.5 s to 28.5 s (scene score < 0.002) — 3 s dead after the voice ends. |
| 3 | Clarity | 7.5 | One idea, one read at a time, plain words. The hero ("for about ten seconds") is muddied: the stopwatch jumps 5.2 → 10.0 in half a second, so the viewer is told ten seconds but feels one. |
| 4 | Truth | 8.5 | Every spoken and on-screen claim checks out on source frames. Dock: seo title "You Can Knock on **Doors** in GTA 6" generalises from one door in one capture (BRIEF itself lists "whether every door can be knocked on" as Not claimed); the BRIEF's 3X vs the screen's 11X. Hook footage plays at 0.62x with no SLOWED chip (no claim rides on it, so no deduction beyond this note). |
| 5 | Motion & design craft | 6.0 | Footage lives in small cards (~900x450 px) high on the frame; the hero stare crop is the same small size, so the DM-able face is never big. Lower half (y ≈ 1000–1430) thin or empty in most beats. LESSONS repeat (−1): empty stage under/after a wipe (LESSONS 82, 139, 417) at 2.0 s and 13.2–13.9 s; LESSONS 161/272 empty lower half on card scenes. Palette and type are distinct and not template-y; the brass/oxblood door is a good own-look. |
| 6 | Voice & sound | 7.0 | Same Ming voice, no music, knocks and slide SFX on the hits. "The door, nine oh seven." is a filler line with no tension. heard.json shows trailing extra words ("year." after "Lucia", "questions." after "opens", a doubled "7.") — likely Whisper hallucinating into tails, but must be ear-checked in the mix. |
| 7 | Loop & ending | 7.5 | "Would you knock, or walk away?" → frame 0 "In GTA 6, you can knock." is a clean verbal loop and the 28.55 s seam returns to the frame-0 layout. Costs: the 3 s static wait before it. |
| 8 | Shareability | 6.5 | The ten-second stare through a slot is the shareable moment, but it's small and fast-forwarded, so nobody gets the creepy "he's still looking" feeling worth sending. |

**Overall: 7.0** (56.5 / 8 = 7.06, not rounded up) · **Truth 8.5**
**Gate: PASS** (≥ 7.0 and Truth ≥ 8.5) at the floor. Verdict: **fix then post**. Previous Delta Extended Look film gta-petdog reached 7.5 at r2; this r1 is lower, so apply the fixes below before posting.

### Fixes, by impact
1. **Make the stare the hero (wow fix), 16.6–20.4 s.** Blow the stare crop up to full width (x 0–1080, ≥ 1080x760, centred y ≈ 600–1360) with a slow 1.00 → 1.15 push-in on the eyes, and play the first 2 s of it at real speed (stopwatch 0.0 → 2.0 in real time) before the SPED UP 11X jump, then hold the last 0.4 s at 10.0 S with a hard stamp. The viewer has to *feel* the stare before it's compressed.
2. **Kill the dead end card, 25.5–28.6 s.** Cut DUR to ~26.6 s (voice ends ~26.0), or keep the length and give it motion: KNOCK pill pulses with a knock SFX at 26.2, WALK AWAY pill slides right at 27.0, and the slot cover starts sliding at 27.8 into the seam. No frame stretch over 1.0 s without change.
3. **Fill the empty stages (LESSONS repeat), 2.0 s, 13.2–13.9 s, 14.4 s, 16.0 s.** Keep the previous card until the wipe edge covers it, and draw the next card under the wipe's first frame. At 13.2–13.9 hold the 907 source frame (137.8 s, frozen) behind the plaque instead of a bare wall.
4. **Use the slot wipe 3 times, not ~8.** Keep it on hook→shown (2.2 s), knock→door (≈12.0 s) and stare→shut (20.0 s); use plain cuts on beat (or a 1.10 → 1.00 punch) for the others so the native move means "the slot" again.
5. **Stronger frame 0.** Start the hook clip at the frame where the eyes are already in the slot (≈140.5 s source) or freeze a 140.5 eyes frame as frame 0, and make the card ≥ 1000 px wide reaching y ≈ 1300 so the face is the first thing seen; keep GTA 6 / YOU CAN KNOCK (5 words). Move the △ pill up into the card's lower edge so the bottom half isn't an empty oxblood field.
6. **Tighten the hook read.** Re-take "In G T A six, you can knock." so "six" doesn't stretch 0.7 s and the pause is ≤ 0.1 s; target "knock" spoken by 1.3 s (fit stays 0.9–1.0, no speed-up — cut the comma in `say` instead).
7. **Truth tidy (seo + BRIEF).** Title: "You Can Knock on a Door in GTA 6" or "GTA 6 Lets You Knock… Then This Happens" (singular, no generalisation). Fix BRIEF §4 "SPED UP 3X" → "SPED UP 11X". Add a small SLOWED chip, or play the hook slot clip at 1.0x.
8. **Fill the lower third, every beat.** Lay chips from y 1430 up: e.g. walk beat put JASON/LUCIA/RED DOOR under the card at y 1150–1350 bigger (≥ 44 px), prompt beat put the real HUD crop and OUR REDRAW pill stacked to y 1350.
9. **Replace the "The door: 907." line** (12.15 s) with something that builds tension ("Door 907. Nobody answers.") — the line is true only if nobody answers in 137.8–139.9; that gap is ~2 s in source, so if used, say "Then nothing, for two seconds." only after checking 138.0–139.9 frames. Otherwise keep the picture and cut the line to silence plus a single knock echo.
10. **Ear-check the mix** at 7.2 s, 13.4 s and 23.4 s for the stray "year" / "seven" / "questions" heard.json reports after walk, door and shut lines; if any is audible, trim the line wav tail to the last real word + 0.15 s.

## Round 2 (2026-12-01, fresh jury; did not make the film or round 1)

Render judged: `out/gta-knock-vo.mp4` (27.1 s, 1080x1920). My own checks: −14.1 LUFS / −2.5 dBTP, no black frames; pace.txt OK (motion 0–1 s 0.67, 0–3 s 1.16, still 1.2 %). Frames every 0.25 s for 0–3 s and every 0.5 s for 3–27 s, full-size 0.0 / 2.4 / 9.6 / 17.0 / 26.9 s. Source frames from *An Extended Look* at 132.5, 133.2, 135.6, 137.8, 139.8, 140.2, 140.5, 146.7, 150.2, 150.6, 153.3, 154.0 s.
Own listen pass: faster-whisper small.en (`~/.venv-cb`) on the final mp4, word timestamps. All 11 lines heard exactly, no stray words (the r1 "year" / "questions" / doubled "7" are gone). "knock" lands at 1.50 s (r1 ≈ 1.7 s). Voice ends 25.88 s.

### Fact check (source frames)
| Claim (voice / screen) | Source | Verdict |
|---|---|---|
| AT 2:12, Jason walks up to a red door, Lucia with him | 132.5 white-tee man at red door, woman's head bottom frame; 135.6 she is beside him | ✓ |
| Prompt `△ KNOCK` (2:13 chip) | 133.2 HUD `△ KNOCK` beside the door | ✓ |
| So he knocks (2:15) | 135.6 hand up on the door | ✓ |
| Door 907 (2:17 chip) | 137.8 `907` oval plaque right of the door | ✓ |
| Slot slides open (2:19–2:20 chips) | 139.8 closed, 140.2 opening, 140.5 eyes in slot | ✓ |
| A man stares out, about ten seconds; stopwatch 10.0 S at 2:30 | 140.5–150.2 face in slot, 150.6 shut | ✓ (±0.2 s) |
| REAL TIME then 11X SPEED | stopwatch 1.2 → 1.7 → 2.2 s in real time, then 7.4 → 10.0 inside ~0.7 s; matches BRIEF | ✓ |
| The slot shuts, and the door opens | 150.6 shut; 153.3–154.0 door swings open | ✓ (open shown as OUR DRAWING) |
| AN EXTENDED LOOK · AUG 27, 2026 · IN-GAME FOOTAGE | BRIEF F1 | ✓ |
| SEO title "You Can Knock on **a** Door in GTA 6" | singular now | ✓ |

SAFE-EDIT checklist: no foreground clip over 5 s, all annotated and credited; no rumor; no leak; no trailer/radio audio, no music; every number (2:12, 2:13, 2:17, 2:20, 907, ten seconds, 11X, Aug 27 2026) sourced in BRIEF. Pass.
Frame-0 hook rule: frame 0 = `GTA 6` + `YOU CAN KNOCK` (5 words), readable sound-off; payoff (face in the slot, `WHO'S THERE?` at 1.25 s) before 2.0 s. Pass, no cap.

### Round 1 fixes: did they land?
1. Stare as hero: **landed.** Full-width card (~1080x680), 1.9 s REAL TIME, then 11X, stopwatch holds 10.0 S on the drawn slot. Still no push-in on the eyes.
2. Dead end card: **landed.** DUR 27.1, voice ends 25.9, knock pulses and seam move to the end (scene score > 0.004 on 48 of 123 frames after 23 s).
3. Empty stages: **mostly.** 2.0 s drawn slot door, 13.5 s 907 plaque grows to centre, 15.5 s drawn door. Lower band y ≈ 1250–1450 is still empty in walk, prompt, knock, door, slot and stare beats.
4. Slot wipe ~3 times: **landed** (≈2.1, ~15.5, ~20.5 s).
5. Stronger frame 0: **half.** Card is now 1040x840, but frame 0 is dim and shows an ear and the side of a head in the slot, not eyes; the face reads only from ~1.0 s.
6. Hook read: **landed** ("knock" at 1.50 s).
7. Truth tidy: **landed** (singular title, BRIEF says 11X).
8. Lower third: **not landed** (see 3).
9. "The door: 907." line: **not changed**; still the flattest line.
10. Ear-check: **landed** (clean in my Whisper pass).

### Scores
| # | Dimension | Score | Why |
|---|---|---|---|
| 1 | Hook | 7.0 | Rule passes, opening moves (0.67), KNOCK spoken by 1.5 s. But frame 0 as a still is a dark brown rectangle with an ear in it under a yellow ellipse; the man's eyes, the actual stopper, only read from ~1.0 s. The pill flickers (word KNOCK at 0.25–0.5 s, gone at 0.75 s, back at 1.0 s). |
| 2 | Retention | 7.0 | A change at least every 1.5 s nearly everywhere, re-hooks at 13.5 (907 slam), 16.6 (stare), 19.0 (10.0 S), 21 (door). The plaque beat 3.0–5.0 s is near-static type over a blurred plate; 12.0–13.2 is three similar footage cards in a row. |
| 3 | Clarity | 8.0 | One idea, one read at a time; the viewer now feels the stare (real-time count) before the jump, and the 11X chip explains it. |
| 4 | Truth | 9.0 | Every spoken and on-screen claim matches the source frames and BRIEF; the r1 doc mismatch and the plural title are fixed. Door opening is labelled OUR DRAWING. |
| 5 | Motion & design craft | 6.5 | Distinct look (moss/oxblood/brass), stare card now big. Costs: the `A MAN STARES OUT` sticker sits on the `CLIP · ROCKSTAR GAMES · AN EXTENDED LOOK` credit 16.6–19.0 s, so the credit is unreadable during the one beat that most needs it; the `ROCKSTAR SHOWED IT` tape lands on outgoing text at 2.3–2.6 s (two lines collide); lower band empty on most beats (LESSONS repeat, already docked in r1, still −0.5 here). Footage cards except the stare are still ~900x500. |
| 6 | Voice & sound | 7.0 | Clean, same Ming voice, no music, knocks/slide on the hits, every word intelligible. "The door, nine oh seven." is still a filler line with a dead 0.6 s before it. |
| 7 | Loop & ending | 8.0 | "Would you knock, or walk away?" → "In GTA 6, you can knock." over the same layout; tail is short now and moves. |
| 8 | Shareability | 7.0 | The real-time stare plus stopwatch is now a moment you could send; it would land harder with a push-in on the eyes and the face visible at frame 0. |

**Overall: 7.4** (59.5 / 8 = 7.44, not rounded up) · **Truth 9.0**
**Gate: PASS** (≥ 7.0 and Truth ≥ 8.5). Verdict: **fix then post**. Up from r1 7.0; just under gta-petdog r2 (7.5).

### Fixes, by impact
1. **Frame 0 shows the eyes (wow fix), 0.0–1.0 s.** Start the hook clip on a source frame where the face is front-on in the slot (≈150.0–150.2 s reads best: eyes and nose clear) or freeze that frame for 0.0–0.3 s, lift exposure +25 % inside the slot ellipse only, and push 1.00 → 1.12 into the eyes over 0–1.5 s. Keep GTA 6 / YOU CAN KNOCK.
2. **Un-cover the credit, 16.6–19.0 s.** Move the `A MAN STARES OUT` sticker up into the card's top-left (y ≈ card top + 40) or below the card at y ≥ card bottom + 24; the credit line must be fully readable whenever footage shows (SAFE-EDIT rule 3 annotation + credit).
3. **Push in on the stare, 16.6–18.5 s.** Slow 1.00 → 1.15 scale centred on the eyes during the REAL TIME part, then cut to 11X; the stare is the DM-able beat and still sits flat.
4. **Fix the caption collision at 2.3–2.6 s.** Let the hook title / WHO'S THERE? leave fully before the `ROCKSTAR SHOWED IT` tape lands (≥ 0.1 s gap), or land the tape after the slot wipe opens.
5. **Fill y 1250–1450 on the footage beats (5–16 s).** Put the beat's label stack or the drawn door/pill there at ≥ 44 px instead of leaving a bare oxblood band; e.g. JASON/LUCIA/RED DOOR chips at y 1250–1400, the redraw pill below the real HUD crop at y ~1300.
6. **Stop the pill flicker, 0.0–1.0 s.** Keep the word KNOCK on the pill once it has slid in at 0.3 s; press it (scale .94) on each knock instead of retracting it.
7. **Replace "The door: 907."** (12.06 s) with a line that builds toward the slot, e.g. "Door 907. Nothing." only if 138.0–139.8 shows no response (it does not: the slot stays shut until 139.9), keeping the slam on the plaque.
8. **Give 3.0–5.0 s motion.** The plaque stack sits still for ~2 s; have AT 2:12 count up from 0:00 to 2:12 (≈0.6 s) or slide the plate under it 40 px, so the shown beat isn't a still card.
