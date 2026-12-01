# Jury r2: gta-throughwall ("GTA 6 just put a guy through a wall")

Fresh-eyes jury, round 2 (the last allowed round), 2026-12-01. I scored independently first and read JURY-r1.md only afterwards. Rubric: `.claude/agents/video-jury.md`, plus the Jury checklist and hook rule in `delta/SAFE-EDIT.md`. The Delta gate is overall 7.0+ and Truth 8.5+.

Checked: the finished `out/gta-throughwall-vo.mp4` (28.3 s, 1080x1920). I looked at frames 0.0, 0.5, 1.0, 1.5, 2.0 and 2.5 s, then one frame per second to 28.2 s, plus 8.6, 9.4, 9.7, 10.6, 15.6, 17.5, 19.5 and 27.6 s (the 0.0, 2.0 and 9.7 s frames at half resolution). I also checked the source `src.mp4` (1,980,545,083 bytes): 270–295 s at 1 fps, 277.4–279.6 s at 5 fps, 285.4–288.4 s at 2.5 fps, and the end plate p4/p5 range 324–334 s at 1 fps. I read `vo/script.json`, `BRIEF.md`, `clips.json`, `film.js` (the plan view and the beats), `out/pace.txt` and `factory/LESSONS.md` (Delta). Loudness is −13.9 LUFS integrated with a −2.5 dBTP peak and 5.1 LU LRA. There are no black frames. Pace: 3 hard cuts, motion over 0–1 s 1.07 and over 0–3 s 2.13, no frozen stretches.

## Source check
| Claim (voice or picture) | Source frames | Verdict |
|---|---|---|
| Two men fight in a hallway. Jason is in cover behind a cabinet with a shotgun and the red bag. The 6/94 ammo HUD shows this is gameplay. | 277.4–278.0 s | ✓ |
| "One gets driven into the wall" | 277.6–278.2 s: the white-T-shirt man, head down, drives the dark-vest man back into the wall. | ✓ |
| **Plan view, 8.3–9.4 s**: the pushed dot is dark (#3a3f46, cream outline) at the wall, the pushing dot is cream behind it, and a red arrow points into the right-hand wall. | It matches the source: dark vest = pushed, white shirt = pusher. | ✓ (fixed since r1) |
| 9.7 s: a cream ring sits around the pair at the contact point, under `INTO THE WALL` | 278.3–278.4 s | ✓. It no longer singles out the white shirt. |
| "and the wall gives" / `THE WALL GIVES`, 4:38 | 278.4 s: the wall bursts, with dust and debris | ✓ |
| "He goes straight through" / `THROUGH.` | 278.5–278.7 s: the vest man goes in and the white-shirt man's jeans follow him. 279+ s: a torn hole. | ✓ as spoken. The film never shows or says that both men went in. That isn't false, but it leaves out the best detail. |
| `HE WENT IN.` over the burst at 0.9–2.6 s | same | ✓ |
| "Eight seconds later, Jason moves up the hall. The hole is still there." `+8 SECONDS`, 4:38 → 4:46 | 285.8–288 s: Jason (white tee, red bag) moves up the same hall, firing, and passes the torn hole with its insulation showing. 286.2 − 278.4 = 7.8 s. | ✓ |
| `JASON` sticker | At 17.5–18 s the sticker sits on his back, and his body, the bag and the hole are all in frame. | ✓ (fixed since r1) |
| Player card: AUG 27 2026, CAPTURED IN-GAME ON PS5, 26:48 | 1608 s = 26:48 ✓. The date and PS5 line come from BRIEF F1 (Rockstar page); I didn't re-open that page. | ✓ |
| End plate under `ONE SHOVE. / ONE WALL GONE.` (22–25 s) | p4 = 324–327 s is a **different, green-lit corridor** with Jason walking. p5 (330–333 s) is a dark room. | ⚠ It can read as "this hallway, after". It's dimmed and blurred, so this is minor, but r1 flagged it and it isn't fixed. |
| Drawn wall tile (studs, insulation) | Our own illustration. The source hole does show insulation. | ✓ (not claimed as the game's construction) |

SAFE-EDIT jury checklist: no unannotated foreign footage over 5 s ✓, no rumor stated as fact ✓, no leak or ending ✓, no trailer or radio music ✓, every number traced in BRIEF ✓. Nothing triggers an automatic fail.

## Hook rule (SAFE-EDIT)
- **Frame 0.0:** `GTA 6` + `THROUGH` + `THE WALL` = **5 words**. The clip credit is now hidden until 2.0 s and there's no caption on frame 0. The still works: mid-tackle against the wall. ✓
- **1.0 s:** the wall is bursting under the yellow ring with `HE WENT IN.` ✓ **2.0 s:** the payoff is still on screen ✓.
- No cap applies. The remaining weakness is size: the footage is a ~780 px card in the top half, and y 1150–1920 is only a blurred copy of the same shot.

## Scores
| # | Criterion | Score | Why |
|---|---|---|---|
| 1 | **Hook** | **7.5** | 5 words, the burst lands by 0.5 s, and it reads with the sound off. Motion over 0–3 s is 2.13. It isn't higher because the burst never fills the screen, so the hit is a picture-in-picture. |
| 2 | Retention | 7.0 | Something changes about every 1.5 s through 19 s, and there's a re-hook at 16.5 s (+8 SECONDS). The drawn wall (19.5–21.6 s) still holds one static tile for 2 s. The end (21.8–27.3 s) is 5.5 s of the same stack: the vote is up by 24 s and then nothing happens. 26–27 s is a near-black plate. |
| 3 | Clarity | 7.5 | The colour-correct plan view and a visible Jason fix r1's two confusions. One idea, one read at a time. A 14-year-old still has two white T-shirts to sort out (the tackler and Jason), and nothing says the tackler went in too. |
| 4 | **Truth** | **8.5** | Every spoken line and on-screen number matches the source. The r1 blocker (the plan view showed the wrong man being driven in) is fixed in the drawing, the ring and BRIEF F3. The only remaining risk is the p4 end plate, a different corridor under ONE SHOVE. ONE WALL GONE. It's dimmed, blurred and green-tinted, so it reads as background, not as evidence. That's why this is 8.5 and not 9. |
| 5 | Motion and design craft | 6.5 | Better than r1: a blurred full-bleed copy of the footage now sits behind every card, so this isn't the flat-ink window LESSONS bans. But the footage is still a ~780 px box, and stickers still eat the credit chip: at 2.0–2.6 s `HE WENT IN.` sits on top of `CLIP · ROCKSTAR` the moment it fades in, at 10–13 s `THE WALL GIVES` / `THROUGH.` leave only `CLIP ·`, and at 19.5 s `STILL THERE` leaves `CLIP · R`. That's three collisions in 28 s. The BOUNCE OFF / GO THROUGH panel is still a stock two-panel infographic. The tile band and the crack wipe remain the best, hand-made parts. |
| 6 | Voice and sound | 7.0 | The hook is the first words, the pace is clean, there's no music, −13.9 LUFS / −2.5 dBTP, and listen checks are reported ok. Nothing new to lift it. |
| 7 | Loop and ending | 7.5 | "Look," runs into "GTA 6 just put a guy through a wall", and the tear back to the hook card is seamless in motion. But the seam frame (27.6–28.2 s) shows the credit chip while frame 0 does not, so the loop visibly changes on replay. |
| 8 | Shareability | 7.0 | The burst is a "watch this" moment and the YES / NO WAY vote invites comments. The image people would send is still small and boxed. |

**Overall: 7.3** ((7.5 + 7.0 + 7.5 + 8.5 + 6.5 + 7.0 + 7.5 + 7.0) / 8 = 58.5 / 8 = 7.31). **Truth: 8.5.**
**Verdict: PASS on the Delta gate** (overall ≥ 7.0 and Truth ≥ 8.5). The rubric verdict is **fix then post** (7.0–7.9), so make the cheap fixes below if the run has time. None of them block.
Comparison: r1 7.0 / T8.0 → r2 7.3 / T8.5. That's in line with gta-calmchaos r2 (7.1 / T8.5) and gta-gators r2 (7.2 / T8.5), slightly above both.

## Which r1 fixes were applied
| r1 fix | Status |
|---|---|
| 1. Who drove whom (BRIEF F3, plan colours, ring at 9.6 s) | **Applied.** F3 is rewritten, the plan view has a dark pushed dot and a cream pusher, and the ring is on the pair at the contact point. |
| 2. Frame-0 word count (credit hidden to 2.0 s) | **Applied.** Frame 0 = 5 words. |
| 3. Fill the frame | **Partly.** There's a blurred full-bleed backdrop, but the card isn't widened and the burst doesn't run to y 1300. |
| 4. Burst twice, bigger | **Partly.** The shove card scales up 1.14x with a flash at the burst, but there's no full-frame punch-in. |
| 5. Show that both men went in | Not applied. |
| 6. Make Jason visible | **Applied.** The sticker is on his back, with the bag and the hole in frame. |
| 7. Stickers off the credit | Not applied. Three collisions remain, and a new one at 2.0 s where the credit fades in under `HE WENT IN.`. |
| 8. Shorten the end and swap the p4 plate | Not applied. |
| 9. Retire the BOUNCE/THROUGH infographic | Not applied. |
| 10. Add a change in the drawn wall | Not applied. |

## Fixes, ranked by impact
1. **Raise the wow: full-frame burst at 10.2–11.1 s.** On `and the wall gives`, cut to the burst at full bleed (1080 px wide, cropped from 278.3–278.7 s, 1.35x, 0.4x speed, 0.9 s), with a white flash frame and the plaster-crack hit. Then return to the card. This is the image people send, and it has never filled the screen. Expected: Hook/Share +0.5 each.
2. **Stickers off the credit (4 collisions).** Move the credit chip to the card's top-left corner (inside the card, y + 24), or lift `HE WENT IN.`, `THE WALL GIVES`, `THROUGH.` and `STILL THERE` 80 px above the card's bottom edge. At 2.0 s, fade the credit in only after `HE WENT IN.` leaves (2.6 s), or before the player card at 2.85 s. Craft +0.5.
3. **Swap the p4 end plate (22–25 s) for this hallway's hole.** Use 287.4–288.0 s (the torn hole, dimmed ≥ 55 %, blurred) behind `ONE SHOVE. ONE WALL GONE.`, or the drawn wall tile at full bleed. This removes the one remaining Truth risk, and the end then shows what it says.
4. **Cut the end to 3.5 s and give it one change.** The vote is up by 24.0 s. Pulse `NO WAY` once at 25.0 s, or let a crack run across `TAKE COVER BEHIND ONE?`. Drop the near-black p5 plate at 26–27 s.
5. **`BOTH OF THEM.` beat (about 0.6 s after `THROUGH.`, ~15.6 s).** Freeze 278.6 s with two small rings (vest boots `1`, jeans `2`). It's true to the source, a fresh surprise, and it settles which white shirt is which.
6. **Loop seam must match frame 0.** Hide the credit chip on the seam card from 27.3 s (the seam is under 1 s and the credit sits on the hook card at 2.0 s anyway), so the replay is pixel-continuous.
7. **Replace BOUNCE OFF vs GO THROUGH (12–15 s) with the hero prop.** The 4:38 tile on the band cracks open full-size with the crack wipe, or a drawn ball tears through a paper wall. The current panel is the one generic-looking beat.
8. **Drawn wall at 19.5–21.6 s: add a change at ~20.7 s.** A dust puff or the insulation flap peeling on the `STILL THERE` hit.

## Generic or AI-made?
The two-panel A-vs-B diagram (12–15 s) and the sticker-over-card layout are the Delta template juries have docked before. The tile band (INTACT → BROKEN → STILL THERE), the crack wipe and the plan view read as hand-made. Nothing reads as AI imagery.
