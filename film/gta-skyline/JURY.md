# Jury r1: gta-skyline (fresh eyes, 2026-12-05)

Watched `out/gta-skyline-vo.mp4` (29.5 s, 1080x1920, 30 fps): the contact sheet, my own frames at 0.0, 1.0, 1.9, 2.5, 5, 8, 10, 15, 18, 19.5, 21.5, 23, 24.8, 27, 29, 29.45 s, and full-res crops at 10.0, 19.8, 21.0 and 24.5 s. Logs: pace OK (motion 0-1 s 0.30, 0-3 s 0.367, no frozen stretch), readcheck all ok, listen WER 0 on all 10 lines, cliplint ok (Rockstar 49 %), no black frames, -13.9 LUFS integrated, true peak -2.6 dBTP, no music.

## Scores
| Criterion | Score | Why |
|---|---|---|
| Hook | 7.0 | Frame 0 is `WHICH SKYLINE IS GTA 6?` (5 words) over two unlabeled moving skylines, and the payoff stamps land by 1.9 s, so the SAFE-EDIT/RUN.md rule passes. But anyone who played GTA 5 knows the top shot at a glance, so the guess has no tension. And each footage strip is only about 400 px tall under a big title. |
| Retention | 6.0 | Something changes on screen often enough, but 4.4-17.0 s (12.6 s, 43 % of the film) is provenance plus two drawn copies of shots we already showed, before the payoff ("look at the sky") starts at 16.75 s. The drawn GTA VI player at 9.5-11.5 s already shows the helicopter, the plane and the flag, which spoils the three reveals at 18.6-26.9 s. |
| Clarity | 7.0 | The idea is clear, and one read at a time mostly holds. But the drawn copies of real shots (with a play button) make a viewer ask why we're showing a drawing of what we just showed. And "Same idea" (13.75-16.7 s) tells you something you already saw. |
| Truth | 8.5 | Every date and number has a source: JULY 9, 2013 (PS Blog), AUG 27, 2026 (Rockstar page), 0:06, 26:10, LAST MINUTE, FIRST SHOT (after the ESRB card). The blimp, the helicopter and plane, and the US-flag facade are all real in the frames (checked at full res). Three soft spots: (a) "GTA 5 had a blimp. GTA 6 has a helicopter and a plane." plus the SKY LOG headers `2013 · GTA 5` / `2026 · GTA 6` talk about whole games and set up a contrast, which reads as "GTA 5 had no helicopters/planes" (false: GTA 5 is full of them). Nothing on screen says "in these two shots". (b) An orange or violet `ROCKSTAR` tag sits on our drawings at 4.4-6.5 and 9.25-11.5 s, next to `OUR DRAWING`, so our drawing is credited to Rockstar. (c) The 26:10 position on YouTube is still unchecked (the same open item as gta-airport fix 7). |
| Motion & design craft | 6.5 | The postcard/postmark system holds together, the type is strong, and the stamps land. But the flat vector skylines are template-generic, the footage is the subject only in thin strips, and the SKY LOG at 22.5-24 s runs to about x 960 (past 930). At 20.7-21.5 s the dashed leader line crosses the `CLIP · ROCKSTAR GAMES` credit. |
| Voice & sound | 7.0 | The hook is in the first words, WER 0 throughout, -13.9 LUFS, no music. The Ming voice is serviceable but flat. The provenance lines (v5 and el, 4.4-13.5 s) are 9 s of reading a citation aloud. |
| Loop & ending | 7.5 | The last frame (29.45 s) is frame 0 again (title plus split), so the seam works. "Five or six?" leads into "Which skyline is GTA 6?", but it's a different question (wins vs is), so the loop rests on the picture, not the words. |
| Shareability | 6.5 | The flag tower is the one sendable detail, but it's a ringed 1.5x sliver for 3 s and the drawing already gave it away at 10 s. "Which skyline wins? 5 or 6" is decent comment bait. |
| **Overall** | **7.0** | Mean of 56.0 / 8 |

**Gate: PASS on the numbers (7.0 overall, Truth 8.5), with no margin at all.** Verdict: **fix then post**. It's below the last two Delta Shorts (gta-halfgameplay 7.2, gta-airport 7.1), so apply at least fixes 1-4 before it's queued.

SAFE-EDIT checklist: no unannotated outside footage over 5 s (clips 1.95 s and 2.8 s, ringed and labelled); no rumor; no leak or ending (cut before the EL closing shot and the logo); no trailer or radio music; every number has a BRIEF.md row. Clean.

LESSONS repeats: none counted. Close calls: the gta-elevator lesson to keep labels off the credit line (the leader line crosses the credit at 20.7-21.5 s), and the gta-switch lesson that a caption must sit on the card it describes (the SKY LOG headers name whole games rather than the shots).

## Fixes, ranked by impact
1. **9.25-11.5 s, drawn GTA VI player: it spoils the reveals.** The drawing shows the helicopter, the plane and a full US flag on the tower 8-15 s before the voice reveals them. Draw an empty sky and a plain tower (no aircraft, no flag), or better, drop the drawn players altogether (see fix 3).
2. **16.75-23.8 s, scope the sky to the two shots (Truth).** Voice: "In its shot, GTA 5 had a blimp." / "GTA 6's shot has a helicopter and a plane." Change the SKY LOG headers to `2013 SHOT` / `2026 SHOT` (or add a chip `IN THESE TWO SHOTS` from 16.75 to 26.9 s). Keep the end vote as it is.
3. **4.4-17.0 s, cut the provenance from 12.6 s to about 6 s.** One line over the real split: "Top: GTA 5's first gameplay video, 2013. Bottom: GTA 6's Extended Look." Keep the JULY 9, 2013 and AUG 27, 2026 postmarks on the real footage cards, and put 0:06 and 26:10 in the description. Drop the two drawn players and the "Same idea" beat (13.75-16.7 s), and bring "Now look at the sky" in at about 9 s. Target 22-24 s. Rule 3 annotation still holds because rings and labels carry it.
4. **4.4-6.5 and 9.25-11.5 s, the `ROCKSTAR` tag on `OUR DRAWING`** (if the drawings stay): remove the tag. Our drawing must not carry Rockstar's name.
5. **Wow, 23.85-26.9 s, the flag beat.** Push from 1x to 3.5x over 1.2 s into the facade (EL crop x 1120-1280, y 300-520), hold the flag full-card for 1.0 s with `US FLAG` stamped on it, then snap back to the full skyline on a hit. Then, in place of the drawn "Same idea", add a real-footage vertical wipe: one full-width card, a coral line sweeping left to right at 1080 px/0.8 s, 2013 on the left of the line and 2026 on the right, both registered on the tallest tower. That's the image people send.
6. **0.0-2.3 s, frame 0, make the footage the subject.** Raise each strip from about 400 to 540 px (crop to the sky-and-towers band) and drop the title from 2 lines to 1 line at the same size or less, so the split fills y 300-1400. Optional: put GTA 6 on top so the answer isn't "the newer one is lower".
7. **19.3-20.6 s, blimp.** The ring is only on screen about 1.2 s and the blimp is soft at about 1.3x. Push to 2.5x, keep the ring until 20.6 s, and put a `BLIMP` label on the footage itself (now it's only in the log underneath).
8. **20.7-21.5 s, the leader line crosses the `CLIP · ROCKSTAR GAMES · AN EXTENDED LOOK` credit.** Move the credit to the card's top-left (as on the other cards), or route the line to the log on the right.
9. **22.5-24.0 s, SKY LOG panel extends to about x 960.** Shrink it to 0.92 scale or shift it 40 px left so its right edge is at x ≤ 930.
10. **26.5-27.0 s, the vote card starts as an empty cream card with a line.** Bring the 5/6 tiles in on "Which" (26.95 s) and start the card build 0.3 s earlier, so there's no half-second blank.

## Generic / AI-made look
- Flat rectangle-tower vector skylines with a gradient sun and a centred play button (4.4-11.5 s, 14.5-17.5 s): stock-template look.
- The sky-log icons (blimp, helicopter, plane silhouettes in a dark rounded panel) read as an icon pack.
- The postmark stamps and wavy cancel lines are a real native move, and they're the one bit that looks hand-made.
