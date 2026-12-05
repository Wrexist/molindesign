# Jury r2: gta-skyline (fresh eyes, 2026-12-05, final round)

Watched `out/gta-skyline-vo.mp4` (23.15 s, 1080x1920): my own frames every 0.5 s (0.0-23.0), every 0.2 s over 10.8-16.2, full-res frames at 0.0, 1.0, 2.0, 2.5, 9.5, 11.3, 11.7, 12.6, 14.8, 15.1, 17.6, 19.0, 22.9, 23.1, plus poster.jpg. Logs: pace OK (0-1 s motion 0.426, 0-3 s 1.783, no frozen stretch, 5 hard cuts), readcheck all ok, listen WER 0 on all 9 lines, cliplint ok (Rockstar 50 %, at the cap), ebur128 -14.0 LUFS integrated, true peak -2.7 dBTP, LRA 2.7, no black frames, no music. Word times from `out/vo/vo.json`, clip uses from `out/clips-used.json`.

## Scores
| Criterion | Score | Why |
|---|---|---|
| Hook | 7.0 | Rule passes: frame 0 is `WHICH SKYLINE IS GTA 6?` (5 words, no credit or chip on frame 0) over two real skylines, `2026 · GTA 6` at 1.15 s and `2013 · GTA 5` at 1.5 s, voice "GTA 6" by 0.8 s. The strips are now 540 px and the footage is the subject. Still: the title is small for a hook (about 50 px cap height, 765 px wide), y 1420-1920 is empty dark, and the guess has no tension because the HDR sun glare gives GTA 6 away at a glance. |
| Retention | 6.5 | The film is 6.4 s shorter and the drawn copies are gone. But the reveals flash and the waiting is long. 8.0-11.2 s is the cream log with two "?" swatches. The blimp footage is up only 11.20-11.95 s (0.75 s; the ring and the BLIMP label are on together for about 0.4 s). 11.95-14.0 s is the log again with the 2026 column still "?" while the caption already says "helicopter and a plane". The PLANE ring is up about 0.3 s (15.0-15.29). So 5.2 of the 6.2 s from 8.0 to 14.2 s is a static-looking card. |
| Clarity | 7.0 | One idea, one read at a time, the scoping is clear. Two snags: at 2.17-2.62 s and 5.17-5.62 s both strips flip to blank `POST CARD` backs exactly as the voice says "Top:" and "Bottom:", so the word points at an empty card. And a 0.75 s blimp on a soft 2.3x crop is easy to miss; the log saying BLIMP has to do the work. |
| Truth | 9.0 | r1's soft spots (a) and (b) are fixed: the voice says "The GTA 5 shot has... / The GTA 6 shot has...", the log reads `IN THESE TWO SHOTS` · `2013 SHOT` / `2026 SHOT`, and the drawings carrying the ROCKSTAR tag are gone. Checked on frames: the blimp (oval with fins, 11.3 s), the helicopter and the plane (14.8-15.1 s), the stars-and-stripes facade (17.6 s, clearly a flag at full res). JULY 9, 2013 / FIRST SHOT / AUG 27, 2026 / 26:10 / 13 YEARS APART all have BRIEF rows. Still open: 26:10 matches Rockstar's CDN file but is unchecked on the YouTube upload (same as gta-airport fix 7), so put "at 26:10 in Rockstar's video" in the description, not "on YouTube". No SAFE-EDIT failures. |
| Motion & design craft | 6.5 | The postmark stamps, the coral answer frame and the flag push are good work, and the SKY LOG now ends at x 920. But every frame leaves y ~1420-1920 (26 % of the screen) empty dark, and the footage cards are only 1080 x ~770 even at the payoffs. The log's inner type is under the brief's 36 px floor (`IN THESE TWO SHOTS` about 22 px cap, column chips about 28 px). And the gradient "?" swatches in dashed frames read as UI placeholders. |
| Voice & sound | 7.0 | Hook in the first words, WER 0, -14.0 LUFS, no music, tight line spacing. Ming US_James is still flat. "Top:" / "Bottom:" are clipped single beats over blank cards (see Clarity). |
| Loop & ending | 7.5 | The 5/6 tiles flap in on "Which" (20.2 s), and the last 0.5 s returns to the frame-0 split with the title, so "Five or six?" runs straight into "Which skyline is GTA 6?". Clean seam. |
| Shareability | 7.0 | The flag beat is now a real image: a 3.5x push to a readable stars-and-stripes facade with US FLAG, held about 1 s. The vote card gives a one-word comment. The blimp could be a second sendable moment, but it's gone in 0.75 s. |
| **Overall** | **7.1** | 57.5 / 8 = 7.19, not rounded up |

**Gate: PASS (7.1 overall, Truth 9.0).** Verdict: **fix then post**. It's level with the last Delta Shorts (gta-airport 7.1, gta-halfgameplay 7.2), not better. Fixes 1-3 need no new voice and are where the next 0.3 is.

SAFE-EDIT checklist: no unannotated outside footage over 5 s (longest single run 2.55 s, every use ringed, stamped or credited); no rumor; no leak or ending (EL stops at 1572.75, before the boat shot and the logo); no trailer or radio music; every printed number has a BRIEF.md row. Clean.
Frame-0 rule (RUN.md): passes (5 words at 0.0 s, payoff on screen at 1.15/1.5 s).
LESSONS repeats: none. Credits are at each card's top-left with no label on them (gta-elevator), there are no words on frame 0 beyond the 5 (gta-pc/gta-switch), and captions sit on the card they describe (gta-switch).

## r1 fixes: what landed
| r1 fix | Status |
|---|---|
| 1 Drawn player spoiled the reveals | Landed (drawings removed) |
| 2 Scope the sky to the two shots (Truth) | Landed (voice + `IN THESE TWO SHOTS` + `2013 SHOT`/`2026 SHOT`) |
| 3 Provenance 12.6 s → ~6 s, target 22-24 s | Landed (2.2-8.0 s, film 23.15 s) |
| 4 ROCKSTAR tag on our drawing | Landed (no drawings left) |
| 5 Flag push + real-footage wipe (wow) | Half: the push/hold/snap landed; the 2013/2026 wipe was skipped (50 % cap) |
| 6 Frame 0 strips 540 px, one-line title | Landed (but the title got small; see fix 3) |
| 7 Blimp 2.5x, ring held, label on footage | Partly: label on footage and 2.1-2.5x yes, but the footage is up only 0.75 s, so the ring is not held |
| 8 Leader crossing credit | Landed |
| 9 Log right edge ≤ x 930 | Landed (x 920) |
| 10 Vote tiles on "Which" | Landed |

## Fixes, ranked by impact (no re-voicing needed)
1. **8.0-15.6 s, the reveals flash and the log waits (Retention, Clarity, Shareability).** Re-time the picture to the voice. Put the GTA V shot up on "shot" at 10.72 s (word times in out/vo/vo.json), not 11.20 s. Push 1x → 2.3x over 0.6 s, ring on "blimp" at 11.32 s, hold ring + BLIMP until 12.4 s (about 1.1 s held), then BLIMP stamps into the log. Put the EL shot up on "shot" at 13.51 s, not 14.0 s. Ring HELICOPTER on 14.15 s, ring PLANE on 15.01 s, hold both to 15.6 s, then stamp both into the log during "And one tower" before the flag push. Pay for it in the 50 % cap without new voice: flip the dimmed half of the source split to its postcard back (fix 2) for 2.6-5.2 s (top lit, bottom on its back) and 5.6-7.9 s (bottom lit, top on its back). That frees about 2.5 s of footage, which is more than this needs (about +1.6 s: blimp 0.75 → 1.7 s, heli/plane 1.29 → 2.1 s). Keep "Now look at the sky" (8.1-9.0 s) on the log with the arrow, so the empty-sky set-up stays ours.
2. **2.17-2.62 s and 5.17-5.62 s, blank card backs on "Top:" / "Bottom:".** The voice names a card that is blank. Put our provenance on the backs: the top back gets `GTA V · GAMEPLAY VIDEO` + `JULY 9, 2013` postmark + `FIRST SHOT` (36 px+, ink), the bottom back gets `AN EXTENDED LOOK` + `AUG 27, 2026` + `26:10`. Flip the top card back to footage at 2.2 s ("Top") and the bottom at 5.45 s ("Bottom"), and leave the other card on its written back (this is what makes fix 1 fit the cap).
3. **0.0-2.2 s and the poster, the hook title is small and the bottom quarter is empty.** Scale `WHICH SKYLINE IS GTA 6?` from about 765 px to 980 px wide (about 1.28x, cap height about 64 px), keep it on one line. Move both strips down 60 px (to y about 350-1470) so the split sits in the thumb-free middle. Readcheck and the 5-word count are unchanged.
4. **Wow, 16.0-18.5 s, the flag (the sendable frame).** After the 3.5x hold, snap back on the hit to the *bottom half of the frame-0 split* (not to the full EL shot), with the GTA V shot back on top for 0.5 s. Its sky now has the BLIMP ring and the EL sky has the HELICOPTER/PLANE/US FLAG rings at once. That one held split (0.6-0.8 s, all rings on) is the screenshot people send. To stay under 50 %, take the time from the frame-0 seam at 22.6-23.15 s, which can be the poster still drawn as a held frame from our own card.
5. **8.0-14.0 s, the log's placeholder look.** Replace the gradient "?" swatches with the real sky of each shot as a stamp-sized still (fair under rule 11 only if dimmed 35 % and under our ink, otherwise keep a flat ink sky with a drawn sun). Raise `IN THESE TWO SHOTS` and the column chips to ≥ 36 px cap (now about 22 and 28 px), so the log is readable on a phone.
6. **19.0 s, the end-card build is a blurred blank cream card for about 0.3 s** (`WHICH SKYLINE WINS?` ghosted, no tiles). Start the card build at 18.9 s and the tile flap at 20.2 s as now, but bring in the tile outlines (empty dark frames) with the card, so no frame is an empty card.
7. **Description (Truth hygiene).** Write "An Extended Look, at 26:10 in Rockstar's video" and "GTA V Gameplay Video, from 0:06". Don't promise the YouTube timestamp until someone has checked it there.

## Generic / AI-made look
- The gradient "?" swatches in dashed frames and the dashed empty rows in the SKY LOG look like a UI wireframe template.
- A cream card centred on a dark stage with a quarter of the screen empty below reads like a slide deck, not a phone-native Short.
- The postmark stamps, wavy cancel lines and the coral answer frame are hand-made and on concept; keep them.
