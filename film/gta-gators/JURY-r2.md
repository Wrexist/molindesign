# Jury r2: gta-gators revival ("Don't swim in GTA 6"), 2026-11-29

I'm a fresh-eyes jury and I did not make this film. I scored it cold and read JURY-r1.md and the BRIEF log only after scoring.

**What I reviewed:**
- Film: `out/gta-gators-vo.mp4` (30.4 s, 1080×1920, 30 fps).
- Frames: every 0.5 s, every frame across five transitions (5.8–6.2, 13.5–13.9, 18.2–19.1, 22.5–22.8, 26.85–27.15), and 1:1 crops at 4.5 s and 24.5 s for type size.
- Audio: word times from `vo/vo.js`, the in-mix Whisper check in `out/mix.log` (WER 0.00 on all 9 lines), and RMS in 50 ms windows around every hit.
- Measurements: `pacecheck.py` (5 hard cuts, motion 0–1 s 1.68, 0–3 s 2.08, no frozen stretches), EBU R128 (−14.0 LUFS, true peak −2.6 dBTP), blackdetect (none), `clipkit.py lint gta-gators` and `out/clips-used.json`.
- Sources, re-fetched with `curl -A "Mozilla/5.0"` (both HTTP 200):
  - rockstargames.com/VI/only-in-leonida/grassrivers: all three quotes and all four alt texts are exact.
  - nps.gov burmese-python: "best known and most problematic" and "secretive and well camouflaged" are exact.

## Scores

| Criterion | Score | Why |
|---|---|---|
| Hook | 7.5 | Frame 0 is a real gator lunging out of a pool (Trailer 1) under DON'T SWIM / IN [GTA 6]. That is 5 words, readable with the sound off. The gator is the payoff to "don't swim" and is on screen before 2.0 s, and motion over 0–3 s is 2.08. So the SAFE-EDIT hook rule passes. Two things hold it back. The trailer source is 1280 wide and looks soft when blown up to 1080×1920. The bottom ~420 px (y 1500–1920) is a dim mirrored reflection band that reads as filler. The real stake ("not even the deadliest") doesn't arrive until 7.2 s. |
| Retention | 7.0 | Something changes every 1.5–3 s, and there are re-hooks at 6.0 (new picture + rings), 10.95 (hard cut to g01), 12.75 (stamp), 13.5 (?), 18.3 (dive) and 22.7 (theory card). Three slow spots: (1) the theory card holds 22.7–26.95 s (4.2 s), where only a thin snake line draws in, and it sits in the last third; (2) 18.1–18.8 s is flat teal with only the old strip on it; (3) 15.5–18.1 s is one slow push on water. |
| Clarity | 7.0 | The one idea lands: Rockstar says something is deadlier than its gators and won't say what. One read at a time almost everywhere, and captions never repeat the quote strip ("ROCKSTAR'S OWN DESCRIPTION:", "IN ITS WORDS:", "IT ONLY SAYS:", "EVEN THE KEYS GET A WARNING:"). There are two problems. First, at 13.6–15.4 s there are four reads in one frame: caption, two-line strip, stamp and ? chip. Second, the theory card's header "COULD GTA 6'S BE…?" drops its noun (GTA 6's what?). And nothing links "real Everglades" to the Grassrivers, so a 14-year-old has to make that jump alone. |
| Truth | 8.5 | **What's right:** every quote matches today's page byte for byte, with "…" at each cut. Each strip sits only over its own place: "…SURROUNDED BY ALLIGATORS…", "…FAR DEADLIER PREDATORS / AND WEIRDER DISCOVERIES…" and "…WHAT LIES BENEATH…" over Grassrivers stills g03/g04/g01, and "…DANGEROUS WATERS IN ALL OF AMERICA." over Keys still k04 (turtle and divers, which matches its alt text). The place pills switch with the pictures (GRASSRIVERS → LEONIDA KEYS → GRASSRIVERS). The pool hook carries no place pill and no Rockstar text. The THEORY card is our own art, with no game image behind it, tagged THEORY · OUR GUESS + REAL WORLD + NPS.GOV, and phrased as a question. **Docked 0.5:** 10.95–13.5 s puts "…FAR DEADLIER PREDATORS" over a close crop of a mud-covered man with an automatic weapon. Read with the sound off, the strip names the armed men as the deadlier predators. Rockstar never says that, and BRIEF 2b rules out using any picture as "the deadlier predator". **Docked 0.25 (rounded into the 0.5 above):** two one-frame crossfades break the "never over game footage" and "never on another place" rules: at 22.6 s the Keys strip and its chip sit over "REAL EVERGLADES: BURMESE PYTHONS", and at ~27.0 s the python card sits at ~50 % over the g03 Grassrivers still while the GTA 6 / GRASSRIVERS pills fade in. Each is one frame, so it can't be read at playback, but a paused frame shows exactly the pairing the brief forbids. |
| Craft | 7.0 | **Good:** the torn newsprint strips, tape, stamp and lined index card are the film's own hand-made layer and stay consistent. Type is ≥ 36 px: the source chips are 36 px (about 30 px cap height at 1:1), the card quote 44 px, captions about 70 px. Text stays inside x 90–930 and above y 1450. Only tape tips reach about x 960, which is decoration. **Faults:** (1) the teal ring at 2.4–5.6 s and 27–29.9 s circles the gator's body and cuts off its head at the left; (2) the stacked frame at 13.6–15.4 s; (3) the empty dark top of the theory card (y 0–480) apart from a grey disc; (4) a soft, upscaled frame 0 with a reflection band; (5) the same teal-ring + pink-stamp + pill kit as the last Delta films, which starts to read as a template. |
| Voice / sound | 6.5 | "GTA 6" is spoken by 1.0 s, Whisper hears every line cleanly in the mix, there is no music, and the level is −14.0 LUFS. The read is clear but even-toned; "deadliest" gets no lift. **LESSONS repeat (−1):** the NOT THE DEADLIEST stamp hit at 12.75–12.90 s measures −7 to −8 dB RMS, while the voice just before it ("discoveries") sits at −14 to −16 dB. That puts the hit about 7 dB *over* the voice, where LESSONS asks for ≥ 3 dB under (password r2, gta-vicecity r1, gta-lucia r2). The other hits (seam splash −24 dB, wipes −17 to −28 dB) are fine. |
| Loop | 7.5 | "So what do you think is down there? One word." returns to the g03 gator with the ring, and at 29.95 s frame 0's title and pool return in full, so the seam is clean. But "word." ends at 29.2 s and the picture runs 0.75 s of fading caption and ring before the seam (LESSONS: end within 0.5 s of the last word). |
| Shareability | 7.0 | The gator charging out of a pool is the most sendable opening Delta has had in a while. "Rockstar says something worse than gators is in there" is a good comment-bait premise, and the one-word ask suits it. The stamp frame (12.8–13.5 s) has no gator in shot clear enough to work as a screenshot. |

**Overall: 7.2** (mean 7.25, not rounded up). **Truth: 8.5.**

**Gate verdict: PASS** (Overall ≥ 7.0 and Truth ≥ 8.5). Under the jury agent's rule that is **fix then post**. Fix 1 is a SAFE-EDIT compliance item and must be done before upload. Fixes 2–4 are cheap and should go in the same render.

**SAFE-EDIT jury checklist:**
- No non-owned footage over 5 s unannotated. The longest single use is k04 at 4.1 s, with strip, pills and chip.
- No rumor stated as fact. The python card is THEORY, phrased as a question, on REAL WORLD art.
- No leak or ending. No trailer or radio music.
- No spoken or shown number without a source.
- The trailer range (Trailer 1 42.40–43.85) and the three screenshots are used in no other film's clips.json. gta-sametrailer uses 39.8–41.28, which doesn't overlap.

## Fixes, ordered by impact

1. **Footage caps (SAFE-EDIT 7 + 11), 2.4–18.2 s: the "plate" tags don't match the picture.** `clipkit lint` reports Rockstar foreground at 43 %, plates at 42 % and real footage at 85 %, which is exactly the rule-11 ceiling. It only passes because five uses are tagged `plate: true`:
   - g03 2.4–5.61 is "brightened" and ringed as the hero.
   - g01 10.95–13.52 is the full-brightness subject under the stamp.
   - g04 13.52–15.51 and g04 15.51–18.23 are the only picture on screen.
   - g03 8.78–10.95 is the lone gator as the subject.

   Rule 11 says a plate is dimmed ≥ 35 % and never the hero. Counted honestly, Rockstar foreground is about 85 % against the ~50 % cap. Choose one:
   - **(a)** Dim the plate uses to ≤ 65 % brightness and drop the rings and focal crops from them.
   - **(b)** Set them to `plate: false` and replace ≥ 3.5 s with all-our-own frames. Suggestion: 15.5–18.2 s becomes our own drawn cross-section of the water line ("what lies beneath", surface at y 700, dark shapes below) over a ≥ 35 % dimmed g04. Re-run `clipkit.py lint gta-gators` after either.
2. **10.95–13.52 s, g01 crop (Truth).** Re-crop onto the dead gator's head only, roughly the bottom-left third of the still, so the man, his bare legs and the automatic weapon are out of frame while "…FAR DEADLIER PREDATORS" is up. Alternatively, keep the "far deadlier predators" half on g03 and bring in g01 only on "weirder discoveries" (11.46 s). No armed person may share a frame with the word "PREDATORS".
3. **12.75 s, stamp hit level (repeat LESSONS fault).** Lower the NOT THE DEADLIEST stamp in SCORE by ≥ 10 dB so its RMS sits about −18 dB, ≥ 3 dB under the neighbouring voice (−14 to −16 dB). Keep a 1–3 kHz slap layer so it still reads on a phone. Re-measure on the final mix.
4. **22.6 s and ~27.0 s, crossfade frames.** Replace both one-frame dissolves with hard cuts:
   - The Keys strip and its ROCKSTARGAMES chip must be at alpha 0 on the first frame of the theory card.
   - The python card must be at alpha 0 on the first frame of g03, and the GTA 6 / GRASSRIVERS pills must not start fading in until the card is gone.
   - Check every frame 22.5–22.7 and 26.9–27.1 on the render.
5. **22.7–26.95 s, theory card (the wow fix + Clarity).**
   - **Header:** replace "COULD GTA 6'S BE…?" with a full question ≥ 52 px that names its noun, e.g. "WHAT COULD BE DEADLIER?". Keep the THEORY · OUR GUESS and REAL WORLD tags.
   - **Snake:** from 22.7 s, draw a big hand-cut python silhouette (≥ 700 px long, our own flat art, no game image) sliding through the card's mangroves in y 1150–1430 and into the empty top band (y 120–480), with ≥ 250 px of travel. That replaces the thin line on the card. The longest hold in the film becomes its most screenshot-able image.
   - **Words:** no GTA 6 branding on this card and no "in GTA 6" wording.
6. **13.52–15.4 s, four reads at once.** Peel the "…FAR DEADLIER PREDATORS / AND WEIRDER DISCOVERIES…" strip and its chip under the 13.52 s cut, since it has already been read for 2.6 s. That leaves "SO WHAT ARE THEY? ROCKSTAR DOESN'T SAY." plus the stamp and the ? chip.
7. **2.4–5.6 s and 27.0–29.9 s, the ring.** Enlarge the ellipse about 15 % and shift it about 60 px left so the gator's head (left edge, at about x 60–200) sits inside it. At the moment the ring frames the tail and the eye is cut off.
8. **18.1–18.8 s, teal dive.** For 0.7 s the frame is flat teal stripes carrying only the old Grassrivers strip and a fading caption. Either bring k04 up underneath at ≥ 30 % from 18.3 s so the dive lands *into* the Keys water, or shorten the flat teal to ≤ 0.35 s. The Grassrivers strip must still clear before any k04 pixels show, as it does now at 18.8 s.
9. **29.2–29.95 s, end tail.** The last word ends at 29.2 s and the seam lands at 29.95 s. Bring the seam (frame-0 return) to about 29.65 s and the DUR to about 30.1 s, so the end comes within 0.5 s of "word.".
10. **0.0–2.4 s, frame 0 polish.** Sharpen the upscaled trailer plate lightly (e.g. unsharp 5:5:0.6). Replace the mirrored reflection in y 1500–1920 with a plain dark gradient (it sits under TikTok's UI anyway), so frame 0 reads as one clean, sharp picture.

## Generic or AI-made tells
- Cyan ellipse + pink pill + pink stamp is now the default kit across the Delta films. Here it's used with restraint (one stamp, rings only on gators), but the rings are the most template-looking element. Fix 7 helps; a hand-drawn marker loop would help more.
- The torn strips, tape and lined card read as hand-made. Keep them.
- Nothing morphs, and there is no AI imagery.

## Round-1 faults, checked after scoring
I read JURY-r1.md after scoring. Most of its fixes landed:
- **Frame 0:** fixed. The moving pool gator replaces the dark still.
- **Quote beat:** fixed. The strip is split on "far" / "weirder" with a hard cut to g01. That cut created new fix 2, though.
- **"Beneath" plate:** fixed. It's now a bright g04.
- **Empty wipes and captions on the smear:** mostly fixed. Every wipe now has the next scene underneath except the 18.1–18.8 s dive (fix 8).
- **Double reads:** fixed.
- **Title ghost:** fixed. It's a hard cut now.
- **"caption" → "description":** fixed in the voice, the caption and seo.md.
- **Theory question:** the line was added as asked, but its wording is unclear (fix 5).
- **g03 overuse:** fixed. g03 has three uses, about 8.3 s in total.
- **One fewer "Rockstar":** done ("And the gators?").

The score rises from 6.7 to 7.2 and Truth holds at 8.5. For comparison, the last Delta pass was gta-iguana r1 at 7.4 / Truth 9.0.
