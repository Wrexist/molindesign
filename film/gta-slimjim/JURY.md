# gta-slimjim — jury

## Round 1 (2026-12-05)

Fresh-eyes jury (did not make the film). Looked at: `out/gta-slimjim-vo.mp4` at 2 fps (42 frames, contact sheets) plus full frames at 0.0, 1.0, 2.0, 2.5, 2.8, 8.4, 8.6, 9.0, 9.8, 11.3, 12.0, 15.0, 18.0, 18.3, 20.8, 21.0, 21.15 s; source *An Extended Look* frames at 364.6, 365.0, 365.4, 365.7, 366.0, 366.2–366.6 (every frame), 366.9, 367.3, 367.8, 368.2, 368.6, 368.9, 369.2 s; BRIEF.md, TREATMENT.md, vo/script.json, clips.json, film.js (hook clip options), out/pace.txt; ebur128 and blackdetect; faster-whisper (base.en) transcript of the mix.

Measured: 21.2 s · pace OK (1 hard cut, motion 0–1 s 0.92, 0–3 s 1.39, no frozen stretch) · −13.9 LUFS, TP −2.7 dBFS · no black frames · no music bed · transcript matches the script word for word (base.en spells "Slim Gym", a homophone, not a voice fault).

### Hook rule (SAFE-EDIT jury checklist / RUN.md launch week)
- 0.0 s: GTA 6 chip + "SLIM JIM / OR SMASH?" (4-word question, readable sound off) over the real prompt frame, prompts visible. ✓
- 1.0 s: push-in under way, prompts growing. ✓
- 2.0 s: the two real HUD prompts fill the card, ringed. Payoff on screen by 2.0 s. ✓
No cap. SAFE-EDIT fail list: no unannotated outside footage over 5 s (longest run 4.79 s, every shot tagged CLIP/FREEZE/SLOW-MO), no rumor, no leak, no music, no unsourced number. ✓

### Scores

| Criterion | Score | Note |
|---|---|---|
| Hook | 7.5 | Rule passes, motion 1.39 over 0–3 s, the game's own HUD on frame 0 reads as real. Docked: on frame 0 the prompts are ~110 px wide text inside a busy lot, so the actual hook object is small until 1.5 s; and the voice stalls ~1.1 s after "In GTA 6," (0.62 → 1.70 s by Whisper) before the question lands at 2.4 s. |
| Retention | 6.5 | No frozen stretch by pacecheck, but real motion footage is only ~4 s of 21 (0–1.8 s and 11.2–13.6 s). 2.63–5.65 s is a static key tag (only the caption highlight changes), 5.65–8.28 s a freeze with chips, 8.28–8.78 s a bare FREEZE word, 8.78–11.2 s two more freezes. Five and a half seconds of stills in a row in the middle. No re-hook between the hook and the door. |
| Clarity | 7.5 | One idea, one read at a time; a 14-year-old gets "quiet way or loud way". Docked: the fact drawing (13.6–18.2 s) is a grey box with a black handle; it doesn't read as a car door, and the "thin" strip is mostly a chunky black grip with the thin part only dashed. |
| Truth | 8.5 | Every tag checked against the source (below). Nothing from "Not claimed" is said or drawn: no △ press, no "he picks slim jim", R icon cropped out, SMASH WINDOW's effect never described, no car/store/place name. Docked half a point: the hook tag reads **6:05 · 0.25× SLOW-MO** for the whole 0.35–2.63 s, but film.js freezes the clip at 1.8 s, so 0.83 s of a still frame is labelled slow motion. The juxtaposition edge → no glass → "a slim jim is…" implies the slim jim was used without saying it; acceptable, and the source supports it (see source check, 366.37 s). |
| Motion & design craft | 6.5 | Good: a new set built for the film (locksmith pegboard, key blanks, curb stop, bay lines; not the synthwave set), footage cards ~980 px, chips with leaders onto the real prompts, static timecodes, loop seam clean. Docked: 8.28–8.78 s the steel wipe uncovers an empty pegboard with one word, FREEZE (repeat of LESSONS "empty stage under a wipe", gps r1, wifi r1/r2: −1); the fact drawing is generic icon-kit art next to real game footage; the 0.19× SLOW-MO chip reaches ~x 936 at 12.0 s (measured on the frame), just past the x 930 rail. |
| Voice & sound | 7.0 | Hook in the first words, clean levels, no music, WER 0. "Rockstar's Extended Look, six oh five in." is the same dry second line juried flat in gta-roof. The pause after "In GTA 6," costs the hook. |
| Loop & ending | 8.0 | "So which one are you picking?" feeds into "how do you take this car?"; the end card is frame 0's title with two equal tags, and the last frame (21.15 s) is frame 0 exactly. The vote is a real one-word comment prompt. |
| Shareability | 7.0 | "GTA 6 asks slim jim or smash" is a neat gamer detail people will comment on. But the one image that proves it (the real prompt pair) is shown big for under 1 s, and the strongest evidence in the source (below) isn't used. |
| **Overall** | **7.3** | mean of the eight (58.5 / 8 = 7.31) |

**Verdict: PASS (fix then post).** Overall 7.3 ≥ 7.0 and Truth 8.5 ≥ 8.5. Truth sits on the line, so fix 1 is required before posting. Same overall as gta-roof r1 (7.3); not better than the last Delta film, which LESSONS asks for.

### Source check (frames read today)
- 364.0–364.9: ROCKSTAR GAMES PRESENTS card; 365.0 is the first frame of the shot. ✓ (6:05 card and voice point at the right second.)
- 365.0–366.43: "△ SLIM JIM" over "◯ SMASH WINDOW" beside Jason at the red two-door. ✓ (F2; hook and FREEZE 6:05.2 match.)
- **366.37–366.43 (new, not in BRIEF):** frame by frame, the △ SLIM JIM line greys out and its icon fills for two frames while ◯ SMASH WINDOW stays white; both prompts are gone by ~366.5. This is the game's own selected-state flash on the SLIM JIM line. The BRIEF's "the button press isn't shown" is not quite right.
- 366.9 / 367.3: hands at the top edge of the driver's window; at 367.3 a thin dark line runs from his hand down along the glass into the door. FREEZE 6:06.9 / 6:07.3 crops match and keep the R ring (x ≈ 920–1010) out. ✓
- 368.6–369.0: hand to the handle, door swings, glass whole. ✓ (NOT BROKEN holds; "No glass breaks" true for the shot.)
- F5: Wikipedia "a thin strip of metal … to unlock automobile doors without use of a key"; "it opens a car door without a key" is a fair plain-English paraphrase. ✓ Drawing puts the strip in the gap under the glass, which matches both the article's tool and what is visible at 367.3. ✓

### Fixes, ranked by impact
1. **0.35–2.63 s, Truth (required).** The tag says **0.25× SLOW-MO** while the clip is frozen from 1.8 s (film.js `freeze: 1.8`). Either switch the tag to **FREEZE · 6:05.4** at 1.8 s (same chip place, cut on the frame the clip stops), or stretch the slow-mo so it runs to 2.63 s and label the real rate (0.45 s over 2.63 s ≈ **0.17×**). Also re-check the 0.19× chip at 11.2–13.6 s for the x 930 rail (measured ~936): move it left 20 px.
2. **5.65–8.28 s, Shareability/Retention (wow, after a research re-check).** The source shows the △ SLIM JIM line greying out at 366.37–366.43 while SMASH WINDOW stays lit. Have the researcher confirm it on full-res frames and add it to BRIEF as F2b (wording: "the SLIM JIM line greys out; SMASH WINDOW doesn't", not "he pressed △"). Then **replace** (don't add: LESSONS math r2) the second half of the FREEZE 6:05.2 hold: on "smash" (~7.4 s) cut to **FREEZE · 6:06.4** of that frame, ring the grey line, chip **SLIM JIM LIGHTS UP**. Check the lint first: it is inside gta-everytrailer's 365.2–368.8, so it must stay a single-frame still within the 0.25 s allowance. That one frame is the screenshot people will send.
3. **8.28–8.78 s, Craft (repeat from LESSONS).** The steel wipe opens on a bare pegboard with the word FREEZE. Put FREEZE 6:06.9 (full card, ring, WINDOW EDGE chip already in) under the wipe's first frame, so the slot shows the next shot, not a word.
4. **2.63–5.65 s, Retention/Voice.** 3 s on a static key tag for the driest line in the film (a repeat of gta-roof's flat second line). Cut the hold to ~1.6 s: tag in with 6:05 already printed, then at ~4.2 s go straight to FREEZE 6:05.2 under "6:05 in", so "Two options" starts on footage. Shorten the line to "Extended Look, six oh five." if the slot needs it (re-time, never speed up).
5. **13.6–18.2 s, Clarity/Craft.** The door drawing reads as a grey box. Draw it as a car door: the red of the source car, a window frame with the B-pillar, the handle as in the footage, and show the strip **thin** (≤ 10 px steel band, 300+ px visible as it slides down) instead of a black handle and a dashed outline. Keep OUR DRAWING and the Wikipedia tag.
6. **0.0–2.4 s, Hook/Voice.** ~1.1 s silence after "In GTA 6," before the question. Re-time the take so "how do you take this car?" lands by ~1.6 s (cut the pause, don't speed up) — the payoff ring at 1.75 s then lands on the question word.
7. **0.0–1.0 s, Hook.** On frame 0 the real prompts are ~110 px text. Start the push 0.3 s in, not at 0.95 s, so the prompts are ≥ 200 px wide by 1.0 s (frame 0 stays fully printed).
8. **8.78–11.2 s, Retention.** Two freezes for 2.4 s. Add a slow 1.0 → 1.15× push on FREEZE 6:07.3 toward the hands (and, if the researcher confirms the thin line at 367.3, ring it, without calling it a tool) so the frame keeps moving through "edge of the window".

### Generic / AI-made
Nothing in the copy reads as AI. The fact-scene door is the only generic-looking art (flat grey box, icon padlock); the set itself is new and specific to the film.
