# Jury r1 (fresh eyes, revival cut 2026-11-29) · gta-pulled

Film: `film/gta-pulled/out/gta-pulled-vo.mp4` (29.93 s, 1080×1920, 30 fps). Juror did not make it and did not read the old `out/jury-r1.md` / `out/jury-r2.md` before scoring.

## What I checked
- Frames 0.0, 0.5, 1.0, 1.5, 2.0, 2.5 s, a 2 fps contact sheet of the whole film, and 24 single frames across every beat and the last second (29.6, 29.85, 29.9).
- pacecheck: 0 hard cuts, motion 0–1 s 0.287, 0–3 s 0.425, still 15.8 %, no frozen stretches (OK).
- Loudness: −13.9 LUFS, true peak −2.6 dBTP, LRA 3.0. No black stretches. Gap RMS: AO slap pause 15.7–16.6 s at −22.5 dB against voice ≈ −15.6 dB; snip/stamp pauses ≈ −25 to −26 dB; no music bed (gaps at 0–0.15 and 2.9–3.15 s are −62 dB).
- In-mix Whisper (mix.log): 11/11 lines, WER 0.
- `clipkit.py lint gta-pulled`: ok. Plates 9 % (24.95–27.52 s, three ranges from Rockstar's GTA VI Out Now spot, dimmed, tagged CLIP · ROCKSTAR GAMES · GTA 6 (2026)), real footage 9 %.
- Sources re-read today with curl (all HTTP 200): ESRB July 20, 2005 post (revocation of M, content "in a fully rendered, unmodified form on the final discs", reachable only by "a software patch, created by an independent third party", re-sticker AO or new versions "that has the hidden content removed and the original M rating intact"); AP via NBC News ("Wal-Mart Stores Inc., Target Corp. and Best Buy Co. said they would immediately pull all copies from their store shelves nationwide"; also "Many retailers sell 'M' rated games … but won't sell 'AO'-labeled games at all"); Rockstar Newswire "Grand Theft Auto VI Now Available"; ESRB rating 41627 ("Grand Theft Auto VI is rated M for Mature 17+ … Blood and Gore, Intense Violence, Mature Humor, Nudity, Strong Language, Strong Sexual Content, Use of Drugs and Alcohol"). CNN Money still 503 (not needed).

## SAFE-EDIT jury checklist
| Check | Result |
|---|---|
| Footage we don't own > 5 s unannotated | No. Three plates, 1.08 / 0.77 / 0.72 s, dimmed, tagged, under our cards |
| Rumor stated as fact | No |
| Leak or ending shown | No |
| Trailer or radio music audible | No (SFX only) |
| Number without a source in BRIEF.md | No (2005, July 20 2005, M/AO, 17+ all sourced) |
| Hook rule: ≤ 5 words on frame 0, readable muted | Pass: WALMART · PULLED · GTA (3 words, 124–138 px) |
| Hook rule: payoff on screen by 2.0 s | Pass, narrowly: the 2005 stamp lands on the PULLED tag at ≈ 1.55 s and is readable at 2.0 s |
| Rule 6: "GTA 6" in the title and the first spoken second | **Fail.** First second says "GTA"; seo.md title is "Why Walmart Pulled GTA Off Its Shelves in 2005" (no GTA 6). Not a hard-fail item, but an "Always" rule |

No hard fail. Hook is not capped.

## Scores
| # | Criterion | Score | Why |
|---|---|---|---|
| 1 | Hook | 7.0 | Frame 0 is a readable, hand-made store shelf with 3 words, moving from frame 1, and the year lands by 1.55 s. But the "empty slot" the brief promised is hidden behind the PULLED tag, so the still shows a full shelf; and in GTA 6 launch week "WALMART PULLED GTA" reads as GTA 6 news for 1.5 s. |
| 2 | Retention | 7.0 | Change every ≤ 1.2 s through 12 s holds up; re-hooks at 1.6 (2005), 6.6 (hidden box), 16.2 (AO slap), 25 (footage). Soft spots: 22.4–24.1 s the new case sits nearly still with no tile; 27.6–29.5 s end card holds ~1.9 s with only small knocks; 9.3–11.4 s the box barely changes (lock and key are ~40 px). |
| 3 | Clarity | 7.0 | One story, told in order. But the reason stores pulled it (they don't sell AO games) is never said or shown, so the AO → shelves link is only implied by sequence. Store names struck through in pink (17–20 s) read sound-off as "not these stores". The AO copy stays on the shelf under "pulled every copy". The found caption repeats the box's own label word for word (LOCKED ON THE DISC twice at 9.2 s). |
| 4 | Truth | 8.5 | Every spoken line matches the ESRB post and the AP story. Half points off: "fan-made" is our gloss of "independent third party" (acceptable, but say "a mod" if in doubt); the frame-0 / first-second "GTA" with no year in launch week flirts with bait; and the pinned comment in seo.md ("Should a scene you can only reach with a mod change a game's age rating?") drifts back toward the mod framing LESSONS warned about (gta-pulled r1), while ESRB's reason was undisclosed content on the discs. |
| 5 | Motion and design craft | 6.5 | The paper props read hand-made (cases, scuffs, kraft box, letter tiles, hanging sign), safe zones respected. But props sit in a narrow middle band: the top ~25 % of the frame (y 0–450) is empty dark ink in most beats, the hero case is ~700 px. The "every copy drops" cascade behind the AO slap (16.2–17 s) is too small and dark to see. The new-version case (21.8 s) is the same art as the pulled one, so "new" is only a chip. 29.6 s: the shelf rising through the M ? AO tiles is a 2–3 frame mush of overlapping blur. |
| 6 | Voice and sound | 7.0 | Clean, natural read, 11/11 heard, hook in the first words, hits in the written pauses (AO slap ≈ 7 dB under the voice, snip, two stamps). Minus: "GTA 6" not in the first second; no hit where the stores' names are struck (19.45–19.85 s is −56 dB silence, the shelf beat has no sound of its own). |
| 7 | Loop and ending | 7.5 | Last frame is frame 0 and "…a game's rating?" runs back into "Walmart once pulled GTA…". YES/NO neither highlighted, picture doesn't answer. The question is a little abstract for a one-word comment. |
| 8 | Shareability | 6.0 | Hot Coffee is one of the best-known GTA stories, so for core Delta viewers it's not a surprise (LESSONS: gta-editions, "a story everyone knows"). There's no single image someone sends: the AO slap is the best frame, but the film's sharpest fact (GTA 6 today carries "Strong Sexual Content" and "Nudity" descriptors and is still M) is left on the table. |

**Overall: 7.0** (56.5 / 8 = 7.06, not rounded up) · **Truth: 8.5**

Previous Delta film (gta-calmchaos): 7.1 / Truth 8.5. This is 0.1 lower: not better than the last. No full-point LESSONS repeat found (frame-0 words, Walmart on frame 0, labelled year, neither-highlighted vote and source chips are all fixed); the pinned-comment drift is costed in Truth above.

## Verdict
**Meets the gate (overall 7.0 ≥ 7.0 and Truth 8.5 ≥ 8.5): post**, at the floor. By the video-jury file's own bands this is **fix then post**: fixes 1–3 are posting-text or small picture changes and should go in before upload; it is not worth a second jury round for 0.2 (LESSONS).

## Fixes, ranked by impact
1. **Rule 6 / Hook / Truth, 0.00–1.0 s and seo.md.** "GTA 6" is neither in the first spoken second nor in the title, and in launch week a bare "GTA" pulled reads as GTA 6 news. Change the title to put both in (for example "Walmart Pulled GTA Before GTA 6 Even Existed 😮" or "Why Walmart Pulled GTA in 2005, Not GTA 6"), keep ≤ 7 words where possible. If you re-voice nothing, at least add a 44 px "BEFORE GTA 6" line under the 2005 stamp at 1.55 s. Fix the pinned comment to the ESRB's reason: "Should content hidden on the disc change a game's rating? Yes or no?"
2. **Clarity, 16.7–19.9 s (stores beat).** The link "stores don't sell AO" is missing, the struck names read as "not these stores", and the AO case stays on the shelf under "pulled every copy". Replace the pink strike-throughs with a PULLED stamp (same pink, ≥ 90 px) knocking on each name as spoken, slide the AO case off the shelf on "every copy" (≥ 300 px travel, with the cascade sound moved here), and swap the AP chip text to the source's own sentence: "AP: MANY RETAILERS … WON'T SELL 'AO' GAMES AT ALL" (≥ 44 px, with the ellipsis).
3. **Wow / Share, 24.7–27.6 s (GTA 6 beat).** The best fact in the sources isn't used: ESRB's own GTA VI page lists "Strong Sexual Content" and "Nudity" and still rates it M. Same beat, no new line needed: replace the chip "ESRB · GTA VI: M" with a quoted descriptor card "ESRB · GTA VI: M · '…NUDITY … STRONG SEXUAL CONTENT…'" (text only, nothing drawn), so the sound-off viewer sees the real point: in 2005 the problem was content that was hidden, not content that exists. That is the frame people would screenshot. Keep it text, keep the ESRB credit, and check it against the "nothing sexual on screen" brief rule (words from the rating page, no imagery).
4. **Craft, 15.9–17.0 s (hero).** The "every copy on the shelf drops" cascade behind the AO slap is invisible at phone size. Either cut it or make the shelf behind the close-up ≥ 60 % of the frame width with cases ≥ 120 px, and hold the AO slap still for ≥ 1.0 s (poster frame) before shrinking it.
5. **Retention, 22.4–24.1 s.** The new case sits nearly still with no rating tile for 1.7 s and uses the old case's identical art. Give it a visible difference (a "SECOND EDITION" band across the top of the cover or a white cover border) and a 1.0 → 1.15 push while "and the new version?" plays; land the M at "M" as now.
6. **Craft, 9.2 s / 6.6–11.5 s (found beat).** The caption "LOCKED ON THE DISC." sits over a box that already says LOCKED ON THE DISC: two identical reads. Drop the caption here (the box carries the line) and grow the lock and key to ≥ 120 px so the "unlocked" turn at ≈ 10.9 s is the move of the beat, not a 40 px wiggle.
7. **Craft, frame fill (most beats).** The top ~25 % of the frame (y 0–450) is empty dark ink while props sit in a middle band. Lift the hero props 120–180 px or scale them 1.15× so y 300–1430 is full; check against the 90–930 rail after scaling.
8. **Sound, 19.45–19.85 s.** The pause after "pulled every copy" is silent (−56 dB). Put the shelf-empty cascade or a land hit there (about −18 dB RMS, ≥ 3 dB under the next voice peak).
9. **Craft, 29.55–29.7 s.** The shelf rising through the M ? AO and YES/NO tiles makes 2–3 frames of blurred overlap. Sink the tiles fully (0.2 s) before the shelf rises, or cut straight to frame 0 on the last syllable.
10. **Hook, 0.0 s.** The empty slot the brief promised is covered by the PULLED tag, so the frame-0 still shows a full shelf. Hang the tag 40–60 px higher, or to one side, so one dark empty gap in the top row is visible on frame 0 above the GTA label.

## Generic / AI-made look
Not much. The paper props, hand-cut covers and kraft box read as made by hand. The teal desk band across the bottom quarter of every frame and the identical rise-from-behind-the-lip entrance on every beat are this pipeline's house template and are starting to read as one; vary the entrance on at least the hero beat (drop in from above, slap from the side).
