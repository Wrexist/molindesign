# Jury r2 (final): gta-tollbooth (Delta Short, "GTA 6 Trailer vs Gameplay: Same Toll Booth")

Fresh-eyes jury, 2026-12-01, scored on the r2 render as it is now (independent of r1). Rubric: `.claude/agents/video-jury.md` + `delta/SAFE-EDIT.md` jury checklist. Gate: overall 7.0+ and Truth 8.5+.

## What I checked
- `out/check/sheet.jpg`, plus my own frames of `out/gta-tollbooth-vo.mp4` at 0.0, 0.3, 1.0, 2.0, 2.5, 3.0, 3.6, 4.0, 4.6, 7.6, 9.8, 16.2, 16.8, 17.0, 19.2, 19.6, 20.0, 20.2, 20.6, 21.2, 22.6, 23.0, 24.0, 24.6, 25.2, 26.8 and 28.2 s.
- Measurements: 28.5 s, -13.9 LUFS, true peak -2.7 dBTP, LRA 4.0, no black frames, no silence gaps over 0.6 s. Pacecheck: motion 0–1 s 0.94, 0–3 s 1.04, 0.7 % still, OK.
- Source frames: Trailer 1 32.4 s against EL 993 s (stacked at 960 wide), EL 988 s HUD corner at full res, EL 992.3 s.
- SAFE-EDIT checklist: no unannotated clip over 5 s, no rumor, no leak, no music, every number is sourced. Frame 0 reads `GTA 6 / TRAILER / VS GAMEPLAY` (5 words), and `SAME BOOTH?` lands by 0.7 s. **The hook rule passes.**

## Truth verification
- **The match holds.** At T1 32.4 s and EL 993 s I see the same layout: a plaza across the lanes, a green court on the left at plaza level, a parking lot below it, a parking area and a high-rise on the right, and the road running on to the skyline with water beyond. I'm convinced.
- **The HUD is real.** At EL 988 s, top right, there are four red stars over three red icons. The r2 inset now makes this checkable.
- **The signs are real** (EL 991.45 s, as r1 found).
- **"It doesn't!"** is inferred from about 0.9 s of the van still moving under the arch before Rockstar cuts. That's acceptable, but it's the edge of what the footage shows.
- **Soft spot:** `ON SCREEN 1.5 S` plays over our player, but the player only holds the 7-frame `sky` range (0.23 s) stretched across 1.5 s, and the image only appears at about 5.3 s. The claim about the trailer is true. The trailer motion we show is not the trailer's real 1.5 s.
- **Compliance (LESSONS repeat, gta-gators):** the end card (25.0–28.0 s) is Trailer 1's night frame full-bleed, with the booth **ringed** as the subject of the beat, yet it's tagged as a "dimmed plate". The brief says outright that this was done "to stay inside the 50 % footage cap". LESSONS: "`plate: true` is a promise, not a loophole: a use that is bright, ringed or the subject of the shot is foreground." Recounted as foreground, Rockstar foreground is about 60 %, over rule 7's "about half".

## Scores
| # | Criterion | Score | Why |
|---|---|---|---|
| 1 | Hook | **7.0** | Passes the rule (5 words; `SAME BOOTH?` at 0.7 s; motion 1.04). The 960-wide cards are better than r1. But frame 0 has no rings yet (they come at 0.35 s), and as a still it reads as two cityscapes: the booth is about 15 % of each card, and the bottom 25 % of the frame is empty gradient. |
| 2 | Retention | **6.0** | The re-hook "But can you drive through it?" (7.6 s) and "It doesn't!" both work. Four near-empty stretches are held up only by the toll arm moving: **3.0–5.3 s** (an arm on a bare gradient, then a black player with no picture while "December 2023. Night, from the sky" is spoken), **16.2–16.9 s** (an arm on a bare gradient), **19.5–20.4 s** (only `DIDN'T STOP` on a bare gradient), and **23.9–25.1 s**, where the payoff line "A road you can drive" plays over an empty frame with only `SAME PLACE`. The money line has no picture. |
| 3 | Clarity | **7.5** | A 14-year-old gets it. It's mostly one read at a time now. The vote matches the sign. Small problems: the toll arm crosses the q caption at 7.6 s ("BUT CAN YOU DRIVE THROUGH IT?" is half hidden), and the night shot shows up after the words that describe it. |
| 4 | Truth | **8.5** | Every spoken and printed claim checks out against the source. Docked for the stretched 0.23 s shown as the "1.5 s" shot and the inferred "doesn't stop". The cap recount is under Craft, not here. |
| 5 | Motion and design craft | **6.0** | Base 7.0: the full-width match with the arm as the wipe edge, the real sign crop and the HUD inset are real upgrades. Minus 1 for the LESSONS repeat (a ringed, subject "plate" used to dodge the footage cap). Still the house Delta sticker template on a dark gradient. The arm crosses text twice (7.6 s caption, 28.2 s over `TRAILER VS GAMEPLAY` at the loop seam). The empty gradients are the visible cost of rationing footage. |
| 6 | Voice and sound | **7.0** | "GTA 6, Trailer 1" in the first words, WER 0, nothing sped up, no music, hits land. "It doesn't!" is lifted and has its pause. The t1 line is still a flat list. |
| 7 | Loop and ending | **7.0** | "Yes or no?" → "GTA 6, Trailer 1. See this booth?" rejoins, and the last 0.45 s rebuilds frame 0. But the arm swipes across the title right on the seam (28.2 s), so the loop frame isn't clean. |
| 8 | Shareability | **7.0** | The day → night → day sweep (21.9–23.6 s) is a real sendable image now, but it's only on screen for about 1.2 s at 1080×600, and it's gone before the payoff line lands. The stakes are low: a road in an open-world game being drivable is the expected answer. |

**Overall: 7.0** ((7.0 + 6.0 + 7.5 + 8.5 + 6.0 + 7.0 + 7.0 + 7.0) / 8 = 56.0 / 8 = 7.00). **Truth: 8.5.**

**Gate: PASS (exactly on the line: 7.0 / 8.5). Verdict: fix then post.** Fix 1 is a compliance fix and should be done before upload. It's cheap. Compared with recent Delta r2s (gta-throughwall 7.3/T8.5, gta-trunkstream 7.2/T8.5, gta-gators 7.2/T8.5), this sits at the bottom of the passing band.

## Fixes, ranked by impact (cheap = under 15 min, no re-voice)
1. **[cheap, compliance] 25.0–28.0 s, end plate.** The ringed full-bleed Trailer 1 frame is foreground, not a plate (LESSONS, gta-gators), and puts the film at about 60 % Rockstar footage. Either drop the ring and dim it to ≥ 35 % so it really is a plate, or give its seconds back by cutting foreground elsewhere (e.g. the `pvan` "?" plate, 8.3–10.2 s, which is bright and centred, should be dimmed ≥ 35 % too). Re-run `clipkit.py lint` and recount by eye.
2. **[wow] 21.9–25.1 s, keep the match on screen under the payoff.** Hold the night/day pair through "A road you can drive" (to 25.0 s) instead of cutting to an empty gradient at 23.9 s. Run the sweep twice (day → night 21.9, night → day 23.0, held to 25.0). Push both layers 1.00 → 1.06 so the frame stays alive. To pay for it under the cap, take the 3 s from the end plate (fix 1). This is the one image people send, so it should carry the line that names it.
3. **3.0–5.3 s, the black player.** Show the trailer frame inside the player from 3.3 s (or at least by "Night," at about 4.3 s), not 5.3 s. Two seconds of a black video box on the line that describes the shot is a dead stretch. Cheap if it's only a timing change in film.js.
4. **19.5–20.4 s and 16.2–16.9 s, bare gradients.** Carry the arch crop (the van under the arch, EL 991.6–992.3) under `DIDN'T STOP` until the rise card arrives at 20.4 s, and bring the sign crop in under the arm at 16.2 s instead of after it. [cheap if footage seconds come from fix 1]
5. **[cheap] 7.6 s and 28.2 s, the arm crosses text.** Keep the arm's swing path out of the caption box (start the swing 0.25 s before the q caption appears, or pivot from the right), and end the final arm swing by 28.0 s so the loop frame shows a clean `GTA 6 / TRAILER / VS GAMEPLAY`.
6. **[cheap] 0.0 s, the hook still.** Draw both rings at frame 0 (not 0.35 s), and push each card 1.15× onto the plaza so the booth fills about 25 % of the card. Move the stack down about 120 px or add a `1.5 S` chip under it, so the bottom quarter isn't empty.
7. **Truth polish, 5.3–6.8 s.** The player shows 7 frames stretched over 1.5 s. Either label it `FRAME FROM 0:32.4` while the slice highlight carries the 1.5 s, or play the real 31.0–32.53 range (it overlaps gta-everytrailer's 31.0–32.5 use, so check the reuse rule first; the label is the cheap route).
8. **Voice, 3.3 s.** "December 2023. Night, from the sky, for one and a half seconds." is the flattest line in the film. Shorten it to "Trailer 1. One and a half seconds, at night." (needs a re-voice of one line; not cheap).

## Generic / AI-made signals
- It's still the house Delta template: cream caption stickers that repeat the voice word for word, coloured chips, rounded clip cards with mono credit bars, and a dark radial gradient. The toll arm is the only film-specific element, and it's now used so often (seven swings) that it reads as a transition preset rather than an idea.
- Each empty gradient frame with one sticker in the middle (3.0, 16.5, 20.0, 24.5 s) is the clearest "made by template" tell.
