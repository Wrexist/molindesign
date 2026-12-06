# gta-manatees: jury round 2 (final)

Juror: fresh-eyes video-jury (did not make the film, did not judge round 1), 2026-12-06. Render judged: `out/gta-manatees-vo.mp4` (1080x1920, 30 fps, 29.37 s, written 23:32). I pulled frames myself at 0.0, 0.5, 1.0, 2.0, 2.5, 6.5, 9.0, 13.0, 16.0, 19.0, 21.0, 24.0, 28.9 and 29.3 s, plus a 5 fps strip over 0–3 s and a 2 fps strip over 13.6–23.6 s. I checked the Trailer 2 source (src.mp4, 118.0–119.8 s): the MANATEES jersey (teal, pink trim, number 19) next to Jason in a white tee, 118.8–119.6 s. The s. 15.038 text on the whiteboard matches BRIEF F4 word for word.

**Overall 6.9 (mean 6.94, not rounded up) · Truth 8.0 · FAIL: don't post.** The Delta gate needs 7.0+ and Truth 8.5+. One word ("STATE") fixes the Truth problem, and with it the film lands at exactly 7.0, so do fixes 1–3 together. For comparison, the last Delta pass, gta-effluvia, scored 7.4 / T8.5, and round 1 of this film scored 6.7 / T8.0.

## Measurements
- pacecheck: 29.4 s, 0 hard cuts, motion 0–1 s 0.507 and 0–3 s 0.311 (only 0.011 above the Hook cap), 19.6 % still frames (round 1: 12.8 %), no frozen stretch.
- Loudness: −13.8 LUFS integrated, true peak −2.6 dBFS, LRA 4.3. blackdetect found no black frames.
- `MUSIC = false` (film.js:852). Voice and SFX only. 11 hits (events.json), all in VAD pauses according to the director's log.
- In-mix Whisper (mix.log, 23:32): WER 0 on all ten lines, and "second trailer" is now heard correctly.
- **out/check/ is stale.** `listen-inmix.txt`, `listen-solo.txt` and `readcheck.txt` date from 22:54, the round-1 build. readcheck still lists REAL WORLD, 0.21x SLOW-MO and the old statute card, and none of the new texts (the bridge line, the whiteboard, THE JERSEY SAYS, 1:58 · FREEZE FRAME). This repeats the LESSONS rule from gta-switch r2 ("out/check/ must hold readcheck and listen-check output before the jury handoff"), so Clarity loses a point.
- Footage: Trailer 2 118.85–119.58 (0.73 s, the only source run; frozen frame in the hook, then wide at real speed, the clipboard photo and the seam) and the Only in Leonida Keys plate 0–1 s (dimmed, credited). All clips are under 5 s, official and muted. No Rockstar logo or key art.

## Round-1 fixes: status
| r1 fix | Status |
|---|---|
| 1 Hook claims only what we see | **Fixed.** Voice: "The jersey says Manatees"; THE JERSEY SAYS chip above the MANATEES chip. |
| 2 REAL WORLD over the Keys plate; uncredited rooftop | **Fixed.** Plate credited CLIP · ROCKSTAR · ONLY IN LEONIDA, pills gone, rooftop dropped. |
| 3 Frame blending | **Fixed.** Sharp held frame with a push; the poster is sharp. |
| 4 Draw the bridge (wow) | **Half fixed.** The bridge exists (19.8–22.6 s), but it is on screen for 2.8 s, too short to read, and its headline overstates (see Truth). |
| 5 Caption breaks | **Fixed.** No line ends on THE/ONE/SEA. |
| 6 Right rail | **Fixed.** Labels measured x ≤ ~918; GTA 6 chip ends at x ≈ 905. |
| 7 Label the drawn kits | **Fixed.** OUR DRAWING plus MIAMI DOLPHINS / GTA 6 JERSEY; no wordmark on the Dolphins drawing. |
| 8 SFX gate, "Trailer 2" | **Fixed** (by the log and mix.log). |
| 9 Stronger last card, loop | **Mostly fixed.** The real frame now grows back into frame 0, but the last line still doesn't flow into the first. |
| 10 JASON chip | **Fixed** (about 1.2 s with a ring). |

## Scores
| # | Criterion | Score | Why |
|---|---|---|---|
| 1 | Hook | 7.5 | Frame 0 is a sharp still of two stunned faces and the teal MANATEES jersey under a 4-word question (GTA 6'S FOOTBALL TEAM?), with MANATEES readable on the shirt from frame 0. The MANATEES chip lands at 0.4 s, well inside 2.0 s, so it passes the Delta rule. The search phrase "GTA 6 Manatees" is on screen by 0.4 s. Against: after 0.4 s the hook is one frozen frame with a slow push until 3.66 s, and 0–3 s motion is 0.311, just over the cap. There is also a reframe jump at about 0.3 s (frame 0 is wider and shows the cap; 0.4 s is cropped in), and it reads as a soft jump rather than a designed hit. |
| 2 | Retention | 6.5 | The 3.66–5.76 s hang tag over a blurred copy of the same frame is filler; it repeats the info that the 5.8 s wide shot gives better. From 7.7 to 13.9 s the picture is two small drawn jerseys (about 150 px wide) on a mostly empty locker wall, with a book and two small animals added. From 14.15 to 19.6 s the whiteboard holds one layout for 5.5 s with only marker underlines (no push to (1) then (2)). The film ends with about 1.0 s of silent hold (last word ~28.4, DUR 29.35). Re-hooks at 10.1 ("twist"), ~20 (bridge) and 23.1 ("hasn't explained") are fine, and 29.4 s is a good length. |
| 3 | Clarity | 6.5 | A 14-year-old gets "jersey says Manatees, Miami has Dolphins, one Florida law names both". The bridge that answers "so what" is on screen 19.8–22.6 s (about 2.8 s) for 60 characters in 3 lines; readcheck needs ≥ 5.5 s. The 220-character statute is up for 5.5 s against ≥ 7.4 s per sentence. The voice carries it, but sound-off viewers can't. Base 7.5, minus 1 for the stale out/check/ repeat (LESSONS, gta-switch r2). |
| 4 | Truth | 8.0 | The voice is clean: "second trailer", "right next to Jason", "Real Miami has the Dolphins", the statute paraphrase, 1975 and "hasn't explained" all match BRIEF, and the number 19 is visible but never stated. OUR READ: A DOLPHINS PARODY? is labelled and asked as a question. Overclaim: the payoff headline at 19.8–22.6 s says **FLORIDA'S TWO SEA MAMMALS**. Florida waters hold dozens of marine mammals. The law names two *state* mammals, and only for the dolphin does it say "saltwater"; the manatee is "marine". This is the frame people will screenshot, and it teaches the wrong thing. "ONE IN THE NFL." is loose (an NFL team is named after it). Smaller point: an in-game Leonida aerial sits under a real Florida statute (14.15–18.75 s). It is credited and dimmed, but it still mixes the two worlds on one frame. |
| 5 | Motion and design craft | 6.5 | The locker room, the door wipe, the whiteboard with kraft tape and team-colour markers, and the clipboard all feel hand-built and ours. Against: in every frame from 0 to 29.4 s the bottom quarter (y ≈ 1420–1920) is an empty floor with a teal line, and everything is packed into the top three quarters. The drawn jerseys are small and the mono labels (OUR DRAWING) are about 24 px. The flat manatee (13.0 s) is a grey blob. The 1975 stamp (20.1–22.6 s) covers half of the Manatees jersey's wordmark. The whiteboard body text is about 34 px, below a comfortable read on a phone. |
| 6 | Voice and sound | 7.0 | The hook is in the first words, US_James is consistent, the pace is 2.1–3.6 w/s, every hit sits in a pause, and there is no bed. The split lines give the book and stamp room. Against: about 1 s of silence at the end, and the whiteboard beat has only one tick (17.42) under 5 s of reading. |
| 7 | Loop and ending | 7.0 | The visual seam is good: the clipboard photo grows into WOULD YOU WEAR IT? and settles exactly on frame 0's framing under GTA 6'S FOOTBALL TEAM?. But "Would you wear it?" → "GTA 6's football team?" is still two separate questions, and frame 0 sits silent for about 1 s before the loop. |
| 8 | Shareability | 6.5 | The send-to-a-friend fact is "a real Florida law names both the manatee and the dolphin", and the screenshot frame for it (21.0 s) is cluttered: three lines of mixed colour, a stamp over a jersey, a half-folded card. The hook frame (0.5 s) is the best still in the film, but it is just the trailer frame. |

Sum 55.5 / 8 = **6.94 → 6.9**.

## Generic / AI-made look
- The fourth Delta film in a row with "a source card word for word, highlight pushes". The whiteboard is a better object than the cream card, but the beat still plays as a document held on screen.
- The two drawn jerseys are clip-art tees, identical in shape and only recoloured. They are fine as icons but don't hold the 7.7–13.9 s stretch.
- The bottom quarter of the frame never changes, so the film looks like a template laid out for 16:9 content inside a 9:16 frame.

## Fixes, ranked by impact
1. **19.8–22.6 s, Truth (gate): make the bridge headline literally true.** Change it to **FLORIDA'S TWO STATE SEA MAMMALS** (or "ONE LAW, TWO STATE MAMMALS"), and change "ONE IN THE NFL." to **ONE NAMES AN NFL TEAM.** Keep "ONE ON GTA 6'S JERSEY." This alone takes Truth to 8.5.
2. **19.8–22.6 s, Clarity and wow: give the bridge the time and the frame.** Bring the bridge in on "mammal" at about 19.4 s and hold it until the door at 22.81, about 3.4 s. Cut it to the two lines a viewer needs (about 40 characters, readcheck ≥ 4.2 s), so fold "ONE IN THE NFL / ONE ON GTA 6'S JERSEY" into the two jersey chips and leave only the headline. Make the jerseys big: each ≥ 380 px wide, side by side across x 120–920, y 1000–1440. Land 1975 *between* the jerseys (x 440–640), not over the Manatees wordmark. This is the screenshot frame, so make it the cleanest one in the film.
3. **out/check/, process: re-run readcheck and the listen checks on this render** and commit the fresh `readcheck.txt` / `listen-inmix.txt`. The current files describe the round-1 film. Fix every readcheck FAIL (expected: the bridge, the whiteboard and THE JERSEY SAYS) before re-judging.
4. **14.15–19.6 s, Retention: move the whiteboard.** Push 1.0 → 1.15x onto (1) on "manatee" (14.5 s), pan to (2) on "dolphin" (17.6 s), and drop the body text size to two short excerpts in 44 px (manatee … state marine mammal / dolphin … state saltwater mammal) with the full text faded to 40 % beneath. Add a pen tick on each circle (they are in pauses at 17.42 already; add one at about 16.9 if a gap exists).
5. **0–29.4 s, Craft: use the bottom quarter.** Raise the bench line from y ≈ 1420 to about 1600, scale the hero card and the jerseys up 15–20 %, and keep every label above y 1450 and left of x 930. At 7.7–13.9 s the jerseys should be ≥ 300 px wide, not about 150.
6. **3.66–5.76 s, Retention: cut the hang-tag beat to ≤ 1.0 s** or merge it into the wide shot (TRAILER 2 · 1:58 tag pinned on the wide card as it plays). That moves "Real Miami has the Dolphins" up by about 1 s.
7. **0.25–0.45 s, Hook: make the frame-0 → push jump a designed hit.** Either start the push from frame 0's framing (no jump), or land the crop on the MANATEES ring with a 4-frame scale punch (1.00 → 1.06 → 1.03) and a knock. Raise 0–3 s motion to ≥ 0.40, for example with a slow 2° rotate on the card or a second drift.
8. **28.4–29.35 s, Loop: close the tail to ≤ 0.5 s after the last word,** and make the line lead in: "Would you wear it… for" → frame 0 "GTA 6's football team?" (or end "So… is it GTA 6's football team?" and cut the frame-0 voice question).
9. **13.0 s, Craft: redraw the flat manatee** (paddle tail, snout whiskers, at least 220 px wide) so it reads as a manatee and not a rock. Do the same for the dolphin.

## Checklist (SAFE-EDIT jury)
- Footage we don't own > 5 s unannotated: no (longest run 0.73 s of source, frozen and credited).
- Rumor stated as fact: no. "Football team" is now a question, answered with "the jersey says".
- Leak or ending shown: no.
- Trailer or radio music audible: no (`MUSIC = false`).
- Number without a source: 1975, s. 15.038, ch. 75-75 and 1:58 are sourced. The 1:58.83 tag on the wide shot is computed from the frame boundary of the 118.85 in point; acceptable. The jersey number is not stated.
- Overclaims asked about: Manatees as an in-game team (not claimed: OK); jersey number (not stated: OK); Rockstar's intent ("hasn't explained", OUR READ … ? : OK). New overclaim: "FLORIDA'S TWO SEA MAMMALS" (fix 1).
