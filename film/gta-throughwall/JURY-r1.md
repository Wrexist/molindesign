# Jury r1: gta-throughwall ("GTA 6 just put a guy through a wall")

Fresh-eyes jury, 2026-12-01. Rubric: `.claude/agents/video-jury.md`, plus the Jury checklist and hook rule in `delta/SAFE-EDIT.md`. Delta gate: overall 7.0+ and Truth 8.5+.

Checked: the finished `out/gta-throughwall-vo.mp4` (28.3 s, 1080x1920), frames at 0.0 / 0.5 / 1.0 / 1.5 / 2.0 / 2.5 s, one frame per second after that, and extra frames at 8.6, 9.6, 10.6, 17.5, 19.5, 22.5 and 27.6 s. Also the source `src.mp4` (An Extended Look, 1608 s = 26:48 ✓): 270–295 s at 1 fps, 276.6–279.8 s at 5 fps, 277.5–279.3 s at 10 fps (full-res crops), and 284.8–288.4 s at 4 fps. Also read `vo/script.json`, `BRIEF.md`, `clips.json`, `out/pace.txt`, `film.js` (beats), `factory/LESSONS.md` (Delta) and gta-calmchaos' jury reports. Loudness is −13.9 LUFS integrated with a −2.5 dBTP peak. No black frames.

## Source check (what the frames actually show)
| Claim | Source frames | Verdict |
|---|---|---|
| Two men fight in a hallway, Jason in cover with a shotgun and the red bag, HUD 6/94 (gameplay) | 276.6–277.8 s | ✓ |
| "One gets driven into the wall" | 277.6–278.3 s: the **man in the white T-shirt is the one driving**. Head down, he tackles the man in the dark vest and pins him against the wall (278.1–278.3 s). | ✓ as spoken (neutral). **✗ in BRIEF F3**, which says the white-shirt man "is driven back against the wall by the other". It's the other way round. |
| "and the wall gives" / burst | 278.4 s: the wall bursts around the pair; dust and debris | ✓ |
| "He goes straight through" | 278.5–278.7 s: blue-jeans legs (the white-shirt tackler) follow the vest man into the hole; 278.8–279.4 s both are gone and a torn hole is left. **Both men go through.** | ✓ as spoken ("he" = the driven man), but the picture never says that two went through |
| "Eight seconds later, Jason moves up the hall. The hole is still there." | The hole is already in shot at 285.55 s; 285.8–288.1 s Jason (white tee, red bag) moves up the same hall, firing, past the torn hole (Lucia beside him from 286.8 s). 279.5–285.5 s is one continuous take (Jason in cover, Lucia arrives), so there is no cut that could fake the continuity. 286.2 − 278.4 = 7.8 s. | ✓ |
| Timecodes 4:37 / 4:38 / 4:46 (and 4:39, 4:47 on the chip) | 277 s = 4:37, 278.4 s = 4:38, 286 s = 4:46 | ✓ |
| Player card: AUG 27 2026, CAPTURED IN-GAME ON PS5, 26:48 | 26:48 matches the file length. I didn't re-open the date and PS5 line (BRIEF F1 cites the Rockstar page). | ✓ (runtime), date per BRIEF |

SAFE-EDIT jury checklist: no unannotated foreign footage over 5 s ✓, no rumor stated as fact ✓, no leak or ending ✓, no trailer or radio music (score only, no music bed) ✓, every number traced in BRIEF ✓. Nothing triggers an automatic fail.

## Hook rule (SAFE-EDIT, Isac 2026-11-18)
- **Frame 0.0:** `GTA 6` + `THROUGH THE WALL` = 5 words, **plus the mono credit `CLIP · ROCKSTAR · AN EXTENDED LOOK` = 10 words on frame 0.** LESSONS (gta-pc, 2026-11-28) says it in so many words: "a clip credit on frame 0 counts toward the 5-word cap". That makes it a **fail and a repeated LESSONS mistake**. The still itself is good: the tackle against the wall, mid-lunge.
- **Payoff by 2.0 s:** ✓. The wall is bursting under the yellow ring with `HE WENT IN.` from about 0.9 s and is still on screen at 1.0 and 2.0 s.
- Hook is **capped at 6**.

## Scores
| # | Criterion | Score | Why |
|---|---|---|---|
| 1 | **Hook** | **6.0** (cap) | 10 words on frame 0 once the credit counts. Without the cap: about 7.5. The burst lands inside 1 s and reads with the sound off, but the footage is a 840 px window in the top half and y 1150–1920 is empty dark on every frame from 0 to 2 s. |
| 2 | Retention | 7.0 | Pace OK (motion 0–1 s 0.93; no frozen stretches). Something changes about every 1.5 s through 16 s. The drawn wall at 19.5–21.6 s and the end vote at 22–27 s are slow: the vote is 5 s of the same three stickers over a dim plate. Only 2 hard cuts in 28 s. |
| 3 | Clarity | 7.0 | The one idea (a body breaks the wall, the hole stays) is clear by 20 s. But the film never shows who went in: the plan view and the ring point at the white shirt, Jason also wears a white tee, so a 14-year-old can't tell who is who. And at 17.5–19 s the hole clip is zoomed to focus .62, so "JASON" points at an arm and a gun at the frame edge, not a person moving up the hall. |
| 4 | **Truth** | **8.0** | Every spoken line matches the source. The loss is in the picture. The plan view (8.3–9.4 s) shows the yellow/red dot pushing the **white** dot into the wall, and at 9.6 s the white ring sits on the **white-shirt** man under `INTO THE WALL`. Sound off, that says the white-shirt man was the one driven in. The source shows the reverse: he is the tackler and the vest man is driven in. BRIEF F3 records the same error. That's a fact checked wrong at source, and it's the film's one event. Minor: the end plate under `ONE SHOVE. ONE WALL GONE.` (p4, 324 s) is a different corridor with Jason as its subject, so it can read as "this hall". |
| 5 | Motion and design craft | 6.0 | Base 7.0 minus 1.0 for a **repeated LESSONS mistake** (gta-kalaga r2: "a hard 840 px box over flat ink reads as a small window; bleed backgrounds to the full frame"). Every footage beat is a ~840 px framed card on flat brown-black with an empty lower third. Stickers cover the credit chip three times (`HE WENT IN.` 0.9–2.6 s, `THE WALL GIVES` 10.6 s, `STILL THERE` 19.5 s: "CLIP · R" left showing, letters cut off). The tile band (INTACT → BROKEN → STILL THERE) is a good, hand-made hero prop, and the crack wipe is a real native move. BOUNCE OFF vs GO THROUGH (12–15 s) is a stock two-panel infographic. |
| 6 | Voice and sound | 7.0 | The hook is the first words, the pace is clean, there's no music bed, and the mix sits at −13.9 LUFS / −2.5 dBTP. Listen checks are reported ok. I didn't measure each hit against its neighbouring words, so this isn't higher. |
| 7 | Loop and ending | 8.0 | "Look," runs into "GTA 6 just put a guy through a wall", and the last frame tears back to the hook card. Seamless. |
| 8 | Shareability | 7.0 | The burst is a "watch this" moment and the vote (`YES` / `NO WAY`, both highlighted ✓) gives people something to comment. But the sendable image is small and dark in the frame. |

**Overall: 7.0** ((6.0 + 7.0 + 7.0 + 8.0 + 6.0 + 7.0 + 8.0 + 7.0) / 8 = 56.0 / 8 = 7.00). **Truth: 8.0.**
**Verdict: HOLD (don't post).** Overall reaches 7.0 but Truth is under 8.5. Both blocking fixes are cheap.
Comparison: gta-calmchaos r1 7.0 / T8.0 → r2 7.1 / T8.5. Same first-cut level, same kind of Truth miss (picture, not voice).

## Fixes, ranked by impact
1. **Truth (blocking): who drove whom.** Correct BRIEF F3: the white-shirt man tackles the dark-vest man into the wall (277.6–278.3 s), the wall bursts at 278.4 s, and **both** go through (the tackler's jeans follow the vest man in, 278.5–278.7 s). In the plan view (8.3–9.4 s), make the **pushed** dot dark (the vest's colour) and the pushing dot cream (white shirt). Or make both neutral and drop colour coding. At 9.6 s, move the white ring off the white-shirt torso to the wall contact point, or ring the pair. "One gets driven into the wall" can stay. Expected: Truth 8.0 → 9.0.
2. **Hook (blocking cap): frame-0 word count.** Hide the `CLIP · ROCKSTAR · AN EXTENDED LOOK` chip until 2.0 s (fade it in at 2.0–2.2 s, before the player card at 2.85 s). Frame 0 then carries exactly `GTA 6 / THROUGH THE WALL` (5 words). Re-count frame 0 after every other change (gta-editions r2 lesson). Expected: Hook 6 → about 7.5.
3. **Fill the frame (repeated LESSONS mistake, craft −1).** Bleed the footage card to full width (x 0–1080, or at least x 40–1040), and let the burst run to about y 1300 at 0–2.6 s and in the shove beat. Behind the card, a 30 % dimmed, blurred full-bleed copy of the same clip removes the "small window on flat ink". Keep labels inside the x 90–930 / y < 1450 rail.
4. **Raise the wow: show the burst twice, bigger.** At the `THE WALL GIVES` hit (10.6 s), cut to a full-frame 1.35x punch-in on the burst (278.35–278.7 s at 0.4x speed, 0.9 s), with a white flash frame and a plaster-crack SFX on the hit. Then return to the card. That's the one image people send, and right now it never fills the screen.
5. **Show that two men went in.** Add a 0.6 s beat after `THROUGH.` (around 15.6 s): freeze 278.6 s with two small rings (`1` on the vest's boots, `2` on the jeans) and a sticker `BOTH OF THEM.` It's true to the source, a fresh surprise, and it stops the white-shirt confusion with Jason.
6. **Make "Jason moves up the hall" visible.** The hole clip's `focus: [.62, .52]` and zoom 1.1–1.2 crop Jason down to an arm. Use focus about [.45, .55] and zoom 1.0–1.05 for the first 1.2 s of the clip so his back, the red bag and the hole are all in one frame. Put `JASON` on his back, not the gun hand. Then push toward the hole for `STILL THERE`.
7. **Stickers must not cover the credit.** At 0.9–2.6 s, 10.6 s and 19.5 s the sticker eats the credit chip ("CLIP · R…"). Move the credit to the card's top-left corner, or put the stickers 70 px above the card's bottom edge.
8. **End vote: shorten and stop the plate implying the place.** Cut the 22–27 s end to about 3.5 s (the vote lands by 23.5 s). Swap the p4 plate (a different corridor, Jason as subject) for a dimmed still of this hallway's hole (287.5 s). Or use no footage and let the drawn wall tile fill the frame behind the vote.
9. **Retire the stock infographic.** BOUNCE OFF vs GO THROUGH (12–15 s) reads as a template. Do it on the hero prop instead: the tile band's 4:38 tile cracks open with the same crack wipe, or a drawn ball that hits the paper wall and tears through it.
10. **Drawn wall (19.5–21.6 s): add a change at about 1.2 s.** Two seconds on one static tile is the slowest stretch. Peel the insulation flap or drop a dust puff on the `STILL THERE` hit.

## Generic or AI-made?
The flat brown-black ground with framed cards, stickers and a two-panel "A vs B" diagram is the Delta dashboard template juries have docked before (gta-pc, gta-kalaga). The tile band and the crack wipe are the parts that look hand-made; lean on them. Nothing reads as AI imagery.
