# gta-manatees: jury round 1

Juror: fresh-eyes video-jury (did not make the film), 2026-12-06. Render judged: `out/gta-manatees-vo.mp4` (1080×1920, 30 fps, 26.8 s). Frames pulled myself at 0.0, 0.5, 1.0, 2.0, 2.5, 3.3, 4.2, 5.6, 11.8, 14.0, 19.0, 23.6, 25.5, 26.7 s, plus 10 fps strips over the three locker-door wipes and the loop seam. Trailer 2 src.mp4 118.6–119.8 s checked; Florida Statutes s. 15.038 re-fetched from flsenate.gov and matched word for word.

**Overall 6.7 (mean 6.75, not rounded up) · Truth 8.0 · FAIL — don't post** (Delta gate needs 7.0+ and Truth 8.5+). Previous Delta Short gta-effluvia passed at 7.4 / T8.5, so this one scores lower.

## Measurements
- pacecheck: 0 hard cuts, motion 0–1 s 0.507, 0–3 s 0.357 (above the 0.30 Hook cap), 12.8 % still frames, no frozen stretch.
- Loudness: −14.0 LUFS integrated, true peak −2.7 dBTP, LRA 4.0. blackdetect: no black frames.
- In-mix Whisper: WER 0 on all eight lines, but "Trailer 2" is heard as "trailer, too".
- No music: `SCORE()` has `MUSIC = false`, the voice plus SFX only. The director's log says SFX hits were "not measured hit by hit against the neighbouring words this pass".
- Footage: Trailer 2 118.85–119.58 (0.73 s, used for the hook, the wide shot, the clipboard photo and the seam), EL 573.0–574.9 (1.9 s plate), Only in Leonida keys 0–1 s (plate). Every clip is under 5 s, all official, muted. No Rockstar logo or key art seen.

## Scores
| # | Criterion | Score | Why |
|---|---|---|---|
| 1 | Hook | 7.5 | Frame 0 is 4 words (GTA 6'S FOOTBALL TEAM?) over the real jersey, and MANATEES is readable on the jersey from frame 0. The ring lands at 0.38 s and the 124 px chip at 0.42 s, so the payoff is on screen well before 2.0 s, which passes the Delta hook rule. Problems: the 0.21× slow-mo is frame-blended, so 0.5–3.2 s shows a ghosted, doubled MANATEES inside the ring (clearest at 2.0 s). The question also gets answered on frame 0 by the shirt itself. |
| 2 | Retention | 7.0 | The screen changes at least every ~1.5 s through the first 12 s. Then one statute card holds from 12.95 to 21.0 s, 8 s of the same object with only highlight pushes. The end hanger sits nearly still from 24.9 to 26.4 s. The only re-hook is "Here's the twist" at 9.3 s; nothing lands after 13 s. |
| 3 | Clarity | 6.5 | A 14-year-old gets "the jersey says Manatees, Miami has the Dolphins". The "twist" (one law names both animals) is never tied back to the jersey on screen, so the law beat ends on "so what?". LESSONS: "Show the bridge … on screen, not just in the voice." |
| 4 | Truth | 8.0 | The statute text, "History.—s. 1, ch. 75-75.", 1975, Trailer 2, 1:58 and Jason all check out, and the jersey number is never stated. Overclaims: (a) the hook voice and frame 0 answer "GTA 6's football team? The Manatees." as fact, which is exactly what BRIEF §2 lists as *not claimed* (we only see a jersey), and 21 s later the film itself says "We only see the jersey". (b) 13.0–17.5 s: the in-game Leonida Keys aerial sits under a **REAL WORLD** tag (the gators lesson in reverse). (c) 3.3–5.5 s: a ROCKSTAR / TRAILER 2 / 1:58 tag sits over an *Extended Look* rooftop plate that has no credit, so the background reads as Trailer 2 at 1:58. (d) 8–12.5 s: our drawn DOLPHINS jersey sits under REAL MIAMI · NFL / REAL WORLD with no OUR DRAWING tag, so it reads as the real kit, and the real kit has no chest wordmark like that. |
| 5 | Motion and design craft | 5.5 | The locker-room set and the door move are hand-built and feel ours (8.0 before deductions). Two repeated LESSONS mistakes cost −1 each: **caption breaks after "THE"** (5.5–7.2 "…HAS THE / DOLPHINS.", 23.6 "WE ONLY SEE THE / JERSEY.", and "OR SEA / COW" splits a noun at 13.5 s) and **the right rail past x 930** (the GTA 6 chip runs to x ≈ 958 from 0.35 to 3.27 s; the statute card's "s. 15.038" runs to x ≈ 945 and the 1975 stamp to x ≈ 938). Also, −0.5 for the blended, ghosted slow-mo on the hero and poster frames, a blank 115 px header band at the top of the statute card (y 520–635, 13.0–15.5 s), and the clipboard photo's credit chip overhanging the photo edge to x 887 (23.6 s). |
| 6 | Voice and sound | 6.5 | The hook is in the first words, the pace is right, Ming US_James is consistent, and there's no bed. "Trailer 2" comes out as "trailer, too". Most hits are `U_` (under the words) and were never measured against the neighbouring words on the final mix; that repeats the LESSONS "check every hit against the words on the final mix" rule, −1. |
| 7 | Loop and ending | 6.5 | The visual seam is clean (the jersey frame returns under GTA 6'S FOOTBALL TEAM? at 26.5 s). But "Would you wear it?" → "GTA 6's football team?" doesn't read as one sentence, and the last card (a flat, number-less jersey drawing) is the weakest image in the film. |
| 8 | Shareability | 6.5 | The real jersey frame with the MANATEES chip is the screenshot, but the poster is its blurriest frame. Nothing in the film is a line people would send to a friend; the law is trivia without a punchline. |

Mean 54.0 / 8 = **6.75 → 6.7**.

## Generic / AI-made look
- The statute card is a plain cream rectangle with highlighter bars, and it is the third Delta film in a row with "our source card word for word with pushes" (effluvia's dictionary card). The format is turning into a template.
- The end jersey is a flat vector tee with no number, no texture, no swing. It reads as stock clip art next to the hand-built lockers.
- The REAL WORLD / OUR CARD / FLORIDA LAW mono pills along the bench are chrome, not information.

## Fixes, ranked by impact
1. **0.12–3.3 s, Truth/Hook: make the hook claim only what we see.** Change the hook line to "GTA 6's football team? The jersey says Manatees." (`say` "G T A six's football team? The jersey says… Manatees."), or keep the line and change the frame-0 question to **GTA 6 FOOTBALL JERSEY?** (4 words). Retime so "Manatees" still lands by ~1.9 s. This alone lifts Truth to 8.5 and agrees with the 21 s "We only see the jersey".
2. **13.0–17.6 s, Truth: drop or re-tag REAL WORLD over the Keys plate.** Either replace the plate with our own flat Florida-coast set, or move REAL WORLD onto the card (x 108–700, y ≥ 1360) and add a 30 px "CLIP · ROCKSTAR GAMES · ONLY IN LEONIDA" credit on the plate. Do the same at 3.3–5.5 s: credit the rooftop plate "AN EXTENDED LOOK" (top left, y ≈ 160) so the TRAILER 2 · 1:58 tag doesn't label it.
3. **0.35–3.27 s and poster, Craft/Hook: kill the frame blending.** Hold whole source frames (nearest-frame, no blend; 22 frames over 3.27 s = each held ~4.5 output frames) or freeze on the sharp frame-0 frame (src ≈ 118.85) from 0.38 s with a 1.00 → 1.12× push in for motion. Re-pick the poster at the sharpest frame (0.0–0.2 s look, chip landed), not the current ghosted one.
4. **12.95–21.0 s, Retention/Clarity, the wow fix: draw the bridge.** On "Same law, 1975" slide our two jerseys back in under the card (Dolphins left, Manatees right, ≥ 300 px each, y 1000–1430), and have the 1975 stamp land *between* them with a line "FLORIDA'S TWO OFFICIAL SEA MAMMALS · ONE IN THE NFL, ONE ON GTA 6'S JERSEY" (≥ 48 px). That gives the viewer the reason to care, puts a new object on screen at ~17 s, and gives you the frame people will screenshot. Cut the card hold to ≤ 5 s.
5. **Caption breaks (5.5–7.2, 9.3–12.5, 13.0–15.5, 23.0–24.6 s), Craft: re-break on phrases.** "REAL MIAMI HAS / THE DOLPHINS.", "HERE'S THE TWIST: / ONE FLORIDA LAW / NAMES BOTH ANIMALS.", "THE MANATEE, OR SEA COW, / IS THE STATE / MARINE MAMMAL.", "WE ONLY SEE / THE JERSEY." Never end a line on THE / ONE / SEA.
6. **Right rail, Craft.** Move the GTA 6 chip to x ≤ 920 (shift it 40 px left, or tuck it at bottom left next to the rate tag). Make the statute card ≤ 800 px wide (x 140–920) so "s. 15.038" and the 1975 stamp sit inside x 930; pixel-scan frames 0.5, 14.0 and 19.0 after the change, not just boundscheck. Remove the empty header band (y 520–635) or put "OUR CARD · FLSENATE.GOV" in it.
7. **8.0–12.5 s, Truth: label the drawn kits.** Add OUR DRAWING (≥ 36 px) under both hanging jerseys and drop the chest wordmark from the Dolphins jersey (aqua with orange trim plus a big "DOLPHINS" chip is enough).
8. **All SFX, Voice and sound: gate on the final mix.** Run the heard-word gate on `vo/heard.js` and move every `U_` hit that is closer than 0.14 s (ticks) or 0.15 s (stamps, pens) to a word into a pause, or drop it; the 1975 stamp and the clipboard "HASN'T" stamp must keep a hit. Fix "Trailer 2" → `say` "Trailer number two" or "the second trailer", and add the TRAILER 2 chip on the word.
9. **24.7–26.5 s, Loop/Shareability: a stronger last card and line.** Replace the flat tee with the real jersey frame (or the jersey drawing with teal/pink trim, the half-visible number blurred out and a 4–6° swing on the hanger), and make the last line flow into frame 0: "Would you wear it… or is this" → frame 0 "GTA 6's football team?". Keep the end within 0.5 s of the last word.
10. **5.56–7.70 s, Clarity: hold the JASON chip ≥ 1.0 s with the ring on the jersey.** The wide shot is the proof frame; give it a 1.0 → 1.08× push so it doesn't read as a repeat of the hook.

## Checklist (SAFE-EDIT jury)
- Footage we don't own > 5 s unannotated: no (longest single source run 1.9 s, all official).
- Rumor stated as fact: the hook's "football team" is an inference stated as fact (fix 1). Not a leak.
- Leak or ending shown: no.
- Trailer or radio music audible: no (`MUSIC = false`; no trailer audio).
- Number without a source: 1975, s. 15.038, 1:58, 0.21× are all sourced or computed; the jersey number is visible on the footage but never stated.
