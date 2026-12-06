# gta-effluvia: jury

## Round 1 (2026-12-06, fresh-eyes jury, did not make the film)

**Looked at:** `out/gta-effluvia-vo.mp4` (1080×1920, 30 fps, 26.5 s). I pulled frames every 0.5 s from 0.0 to 26.4 s, plus full-resolution crops at 0.0, 2.0, 7.5, 9.5, 17.4, 19.5, 19.6, 24.0 and 25.9 s. I read `out/pace.txt`, `out/check/readcheck.txt`, `listen-solo.txt` and `listen-inmix.txt`, along with `clips.json`, `out/clips-used.json`, BRIEF.md, TREATMENT.md and `vo/script.json`. I re-measured loudness (−13.9 LUFS, TP −2.6 dBFS, LRA 4.0) and ran blackdetect, which found no black stretches. To check the facts, I transcribed source 595–690 s myself (faster-whisper base.en) and fetched Merriam-Webster "effluvium" and the SVG article on 2026-12-06.

### Hook rule (SAFE-EDIT)
- **0.0 s:** WORST BAR NAME? (3 words, a question) over the real sign. No footage tag on frame 0. ✓
- **1.0 s:** the sign is ringed red, the credit, the 0.67× SLOW-MO tag and the GTA 6 chip are in, and the voice is on "rooftop bar". ✓
- **2.0 s:** = A BAD SMELL stamp is on screen (in at 1.55 s). ✓
- The rule passes, so Hook is not capped. One weakness: a leaf covers "VI" on the sign, so frame 0 reads "Efflu… A". The word EFFLUVIA is not spelled anywhere on screen until 7.0 s. With the sound off, the payoff reads "a bad-smell bar" without the name, and the name is the joke.

### Truth check (claim by claim)
| Time | Claim (voice / screen) | Source | Verdict |
|---|---|---|---|
| 0.1 s | "This GTA 6 rooftop bar is named after a bad smell." | M-W confirms the meaning. Nobody says Rockstar named it *after* the smell. | **Overstated.** "Named after" asserts the name's origin and intent. At 20.75 s the film itself says "Rockstar hasn't said why." The hook states as fact what the film later calls our read. −1. |
| 1.55 s | = A BAD SMELL | M-W sense 1: "an invisible emanation; especially: an offensive exhalation or smell". | Acceptable simplification, since the film later shows the full definition word for word. Not deducted alone, but it compounds the "named after" claim. −0.5 |
| 4.2 s | Rockstar · An Extended Look · 10:12 | Source 612 s = 10:12. | ✓ |
| 6.7 s | "The sign says Effluvia" over "Efflu" ringed, with = EFFLUVIA chip | The full sign is at 639–642 and the canopy at 649.6. | ✓ (inference from the partial, but backed by the full sign shot) |
| 8.25 s | "Jason comes here to meet Brian." JASON/BRIAN chips | Source audio: "Hey Lori… it's good to see you, Brian", "I told Brian I thought you two were both dead". SVG: Jason and Lucia "visit… to meet Brian Heder". | ✓ (Lucia is left out, which is fine) |
| 10.6–16 s | M-W definitions, word for word | Fetched 2026-12-06: matches exactly. | ✓ |
| 17 s | "cocktails, a rooftop, and a skyline view" | Frames 649.6, 642.8, 680. | ✓ (the ringed glass at 10:49.6 is a drink with garnish; "cocktails" is fair) |
| 20.75 s | "Rockstar hasn't said why. We think it's the joke." OUR READ tag | — | ✓ correctly labeled |
| tags | 0.67× SLOW-MO, 10:12.30, 10:49.60, 10:42.80, 11:20.00 | `clips-used.json`: 2.79 s of source over 4.17 s = 0.67. The timecodes match the clip ins. | ✓ |

No leak, no ending and no violent range (620–638 is unused). No trailer or radio music. Every foreground clip is under 5 s and annotated. The plates are dimmed. Real footage is 67 % of the runtime, under the 85 % cap.

### Scores
| Category | Score | Why |
|---|---|---|
| Hook | 7.0 | The rule passes, frame 0 is real footage, and the question is a good one. But the sign is half hidden by a leaf, and the name is never written in the first 7 s. The payoff chip says "= A BAD SMELL" without naming the thing that smells. |
| Retention | 7.0 | Motion over 0–3 s is 0.43 and there are no frozen stretches. But the dictionary card holds the same layout for about 5.9 s (10.6–16.5); only the loupe and highlights change. The menu page (4.2–6.7) and the napkin (21–24) are 2.5–3 s holds. The re-hook at 17 s ("Meanwhile") arrives at 17 s, roughly 13 s after the hook. |
| Clarity | 8.0 | One idea, cleanly argued: sign → meaning → contrast → we don't know why. A 14-year-old gets it. The dictionary body text is small on a phone (about 34 px). |
| Truth | 8.5 | −1 for "named after a bad smell" (intent stated as fact, contradicted by the film's own "Rockstar hasn't said why"). −0.5 for the hook stamp shrinking "an invisible emanation, especially an offensive smell" to "a bad smell" while that is the line the film's claim rests on. Everything else is checked and sourced. |
| Motion and design craft | 7.5 | A distinct hand-built set (walnut, copper deco, bottle shelf, marble, teal fluting), the menu-cover move, and honest OUR CARD / OUR DRAWING tags. Faults: SKYLINE VIEW at 19.3–20.7 s sits on the marble counter edge (y ≈ 1340), so its outline lands on white and it reads worse than the two rows above. At 24.0 s the stage is empty apart from a blurred glass (LESSONS: empty stage under a transition). The ring at 0.76 s circles a leaf as much as the letters. The bottom 470 px is the same teal fluting for the whole film, which the safe zone forgives but which is dead area. |
| Voice and sound | 7.0 | WER 0 solo and in the mix, −13.9 LUFS, no music. The hook is in the first word. Lines run 2.35–3.6 w/s; "meet" and "waste" are fitted to 0.90–0.92. The director didn't measure the SFX hits against the words (BRIEF log says so), so I can't credit the hits. |
| Loop and ending | 7.5 | "Would you drink here?" → WORST BAR NAME? on the sign is a natural loop, and the seam returns to the exact frame 0. |
| Shareability | 7.0 | "The fancy GTA 6 rooftop bar is literally called Bad Smell" is send-to-a-friend material. The film has no single frame that makes that line, because the name and the meaning are never on screen together in large type. |

**Overall: 7.4** (59.5 / 8) · **Truth: 8.5**
**Gate (overall ≥ 7.0 and Truth ≥ 8.5): PASS, barely on Truth.** Verdict per video-jury.md: **fix then post** (7.0–7.9).

For comparison, gta-calories, the passing pattern this film is modelled on, scored 7.6 / T9.0. This film comes in below it, mainly on Truth wording and a weaker frame-0 read.

### Fixes, ordered by impact
1. **0.0–2.0 s, hook payoff (Hook, Shareability).** Frame 0 shows the leaf-covered sign, and the word is never written until 7.0 s. At 0.76 s, replace the bare ring with a big cream chip **EFFLUVIA** (≥ 110 px, pinned to the sign with a leader). Turn the 1.55 s stamp into **EFFLUVIA = A BAD SMELL**, keeping the 4-word chip, and keep frame 0 itself at the 3 words. If a src frame between 639.3 and 642.2 shows more of "VIA" past the leaf, start there instead of 639.4. That puts the name and the meaning on one frame, which is the frame people will screenshot.
2. **0.12 s, voice: "is named after a bad smell" (Truth).** Change it to "This GTA 6 rooftop bar's name means a bad smell." That is the same length (11 words) and states only what M-W supports. It also stops contradicting 20.75 s "Rockstar hasn't said why." Re-run the listen check.
3. **1.55 s, stamp wording (Truth, Clarity).** "= A BAD SMELL" → "= A FOUL SMELL" or keep it, but add a small "MERRIAM-WEBSTER" credit under the stamp so the meaning is sourced on frame, not 9 s later.
4. **10.6–16.5 s, dictionary hold (Retention).** 5.9 s on one card. At 14.2 ("Or a by-product…"), cut to a second layout: push in to 1.6× on sense 2 so "waste" fills the width at ≥ 90 px, red. Or flash a 0.8 s insert of the real EFFLUVIA canopy with WASTE? stamped on it. Either way, the frame should change at least every 1.5 s.
5. **24.0–24.3 s, end transition (Craft).** The stage is empty except for a blurred green glass flying in (the empty-stage LESSONS repeat). Have the martini and WOULD YOU DRINK HERE? fully drawn under the napkin's exit by 24.0, or slide the glass in from the bottom on a 0.2 s ease-out with no blur smear.
6. **19.3–20.7 s, SKYLINE VIEW row (Craft).** The third checklist row sits on the white marble counter edge (y ≈ 1340) and reads weaker than the two rows above it. Move the checklist up 60 px, or start it at y ≤ 1240, so all three rows sit on walnut.
7. **4.2–6.7 s, menu page (Retention, wow).** The 10:12 page is a static 2.5 s card over a dark plate of legs. Make it earn its time. Draw a cocktail-menu "special" line under 10:12, for example "TODAY'S SPECIAL: EFFLUVIA" in menu script, or animate 10:12 being written on in copper. This raises the wow, not just a flaw.
8. **21.0–24.0 s, napkin (Retention).** 3 s of near-identical frames. Give IT'S THE JOKE a stamp hit with a 4° rotate, or let stink lines curl off the napkin on "joke", so something moves at 22.5 s.
9. **0.76 s, hook ring (Craft).** The red ellipse circles the leaf as much as the lettering. Ring only "EFFLU" (x ≈ 270–600 at 1080 width) or use a highlighter underline on the visible letters.
10. **Sound (Voice).** Measure each SFX hit against its neighbouring words, which the BRIEF log says was skipped. Hits on the 0.76 ring, the 1.55 stamp and the three menu-cover swings should sit 5–12 dB under the words and be audible. Re-check the mix at −14 LUFS.

### Generic / AI-made look
Not generic. The bar set and the menu-cover move are specific to this film. The OUR CARD / OUR DRAWING / OUR READ tags read as made by people. The yellow-on-navy caption boxes are the house style and nothing new. They are the most template-looking element on screen.

### Footage / safe-edit
Rules 3, 7 and 11 are met per `clips-used.json` and the frames I checked. Credit chip is on every foreground clip; plates are dimmed (4.17–6.67, 20.67–24.0); nothing from 620–638. Description closing line needed: "Clips: Rockstar Games (An Extended Look), used for commentary. Not affiliated with Rockstar Games or Take-Two."
