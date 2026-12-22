# Jury r2: deleteapp (#53), 2026-12-22

**Overall 7.0. Verdict: FIX THEN POST.** It meets the 7.0 bar with Truth 8.5, but only just: 7.0 is the bottom of the band.
Previous film: silentalarm r2 7.5 / Truth 8.5. This r1 scored 7.1 / Truth 8.0. Truth is fixed, but three LESSONS repeats remain, so the overall score didn't rise.

| # | Criterion | Score | Short reason |
|---|---|---|---|
| 1 | Hook | 7.0 | Frame 0 has 5 words (STILL PAYING FOR IT? plus the SUBSCRIPTION tag) and moves (0-1 s 0.445, 0-3 s 0.479). The search bar arrives at about 2.2 s, not by 2.0. A yellow card with a camera icon is clean but not a scroll-stopper as a still. |
| 2 | Retention | 7.0 | A change at least every 1.5 s, and still frames are 9.2 %. The low-point gap is now 1.23 s. But the hero beat lasts only 0.6 s, and the search bar plus both plates stack at 4.3-5.3 s. |
| 3 | Clarity | 7.5 | One idea and two clear paths. The 4.3-5.3 s stack has three reads at once. The platform chips drop at 28.7 s, so the button capitalisation is the only way to tell which phone is which. |
| 4 | Truth | 8.5 | Every voice line matches A1/G2/G3/G4/G5/C7, and all quote plates are exact whole sentences. A frame-by-frame check found no overlap between the G5 plate and the iPhone or its chip. EXAMPLE and RE-CREATED tags are on every frame I checked. Minus: no platform chip during `keep` (28.7-32.4 s; BRIEF rule 3 asks for GOOGLE PLAY there). The card's two overlapping circles read as a card-network logo (BRIEF: no network logo). |
| 5 | Motion/design craft | 6.5 | Scissors, the 620 px stamp and the removed pencil and confetti all help. **LESSONS repeat (−1, lowpowermode): the desk band (y 1450-1920, 25 % of the frame) is empty wood for all 34.5 s, with no job.** Leftover wipe slabs sit on the desk at 19.23-19.35 s and 32.40-32.60 s. The scope chip blinks off and on at 32.5-32.9 s and ghosts out at 33.9-34.1 s. The hero card is buried under the plates, with clipped "EXAMPLE", "9" and "E" fragments showing. |
| 6 | Voice and sound | 6.0 | WER 0 on all 12 lines, no music, −14.0 LUFS / −2.6 dBTP, no black frames. **LESSONS repeat (−1, wifi r2 / waterproof): the hero thump is −23.0 dB RMS, quieter than in r1 (−21.9), only 1.8 dB over the clicks (−24.8) and 4.5 dB short of the −18.5 target.** The trash drop is a click. There is one printer chatter where three were planned. A slap at 32.40 s lands on "Still" (voice starts 32.49). |
| 7 | Loop and ending | 7.0 | The last line feeds frame 0 and line 1. The last frame is the frame-0 layout, and seam SSIM is 0.975. **LESSONS repeat (−1, offlinemaps r1 and voiceclone r3; BRIEF rule 6): the DELETED ≠ CANCELED stamp sits on the end card at 32.5-34.27 s.** It then vanishes one step before the headline swaps, so the seam is a two-step change. |
| 8 | Shareability | 6.5 | DELETED ≠ CANCELED over both makers' sentences is still the frame to send. **LESSONS repeat (−1, phonephoto r2): the stamp is on screen for only 0.6 s (18.57-19.2 s), under the 1 s hold.** The card and the $9.99 rows behind it are hidden, so the screenshot lacks the money. |

Mean: (7.0+7.0+7.5+8.5+6.5+6.0+7.0+6.5)/8 = 56.0/8 = **7.0**.

## r1 fixes: did they land?
1. G5 plate vs iPhone (Truth): **landed.** Checked every frame from 28.8 to 31.2 s. The iPhone motion-blurs out by 29.57 and is gone at 29.60. The plate starts fading in at about 29.67 (after "Google", heard 29.48) on an empty left stage. I found no overlap with the phone or its chip on any frame.
2. Stamp off the iPhone caption: **landed.** The stamp tears away at 19.23, before "On iPhone" (19.37). **The hold is still only 0.6 s, and the 1.0 → 1.08 push doesn't read.**
3. Scissors: **landed.** The scissors are about 410 px, they close at 29.03, and CANCELED · EXAMPLE is cream.
4. Hero framing: **partly landed.** The stamp is 620+ px. The plates still cover the card, and fragments still poke out (also on poster.jpg).
5. Sound levels: **not landed.** The thump is −23.0 dB, the trash drop is a click, and there is one chatter.
6. Frame 0: **landed.** SUBSCRIPTION is on frame 0. The search bar lands at about 2.2 s (asked for ≤ 2.0).
7. One read at a time at 4-8 s: **partly landed.** The plates now land on their words, but the search bar stays up under both until about 5.3 s.
8. Gap: **landed.** The gap is 18.14 → 19.37 = 1.23 s.
9. End tag: **landed.** SUBSCRIPTION is on the end-card tag.
10. Seam: **partly landed.** There is no grey crossfade, but the stamp drops at 34.27 s and the headline swaps a frame or two later.

## Fixes ranked by impact
1. **32.47-34.27 s, Loop (repeat).** The DELETED ≠ CANCELED stamp is on the end card under "STILL PAYING FOR AN APP YOU DELETED?". It answers the question and breaks BRIEF rule 6, and it makes the seam a two-step change. Fix: no stamp on the end card. The end card should be frame 0's layout with the end headline only, held at full opacity, then a one-frame headline swap at 34.45.
2. **18.14-19.23 s, Shareability/Retention (repeat).** The stamp lands at 18.57 and tears away at 19.23 (0.6 s). Fix: ink the stamp in at 18.18, right after "that." ends at 18.14, and hold to 19.23 (≥ 1.05 s). Run a visible push of 1.0 → 1.10 over the hold. Don't touch the 1.23 s gap.
3. **18.1-19.2 s, WOW (hero frame).** The plates cover the card and EVERY MONTH, and the screenshot frame shows clipped "EXAMPLE", "9" and "E" slivers. Fix: shrink the plates to ≤ 700 px wide and stack them at y 300-760. Keep the card (top right) and three $9.99 · EXAMPLE tape rows fully readable at y 780-1430. Centre the stamp at 620 px over the trash can and the tape with a 6° tilt. The frame then reads as trash, plus a bill still printing, plus the stamp, plus both makers' sentences. Make it poster.jpg.
4. **18.56 s / 13.0 s / 16.1 s, Sound (repeat).** Raise the stamp thump to about −18.5 dB RMS with a 1-3 kHz paper-slap layer, staying ≥ 3 dB under the voice. Swap the trash "click" at 13.49 for a paper thud at about −20 dB in the 12.99-13.86 gap. Keep the 16.1 chatter, and add a second 0.3 s chatter for row 3 if a gap allows (e.g. 18.14+0.18 is taken by the stamp, so put it on the row-3 print before "And", at 16.4-16.8). Re-run `render.mjs events`, then the gate.
5. **28.7-32.4 s, Truth/Clarity.** Both platform chips vanish when the scissors arrive, so `keep` plays on an unlabelled phone. Fix: keep iPHONE · APPLE until the iPhone exits at 29.6, and keep ANDROID · GOOGLE PLAY on the Android phone through 32.4 (BRIEF rule 3).
6. **0-34.5 s, y 1450-1920, Craft (repeat) + WOW.** The desk band is empty wood for the whole film. Fix: give it the tape. Let the receipt tape spill past y 1450 and pile in folds on the desk from `later` onward, one fold per month. At the snip, the cut end drops onto the pile. Keep labels above y 1450.
7. **19.23-19.35 s and 32.40-32.60 s, Craft.** The tear wipes leave a purple slab (y ≈ 1780-1920, full width) and a teal patch on the desk band. Also 32.5-32.9 s: the scope chip blinks out and back, and at 33.9-34.1 s it ghosts out. Fix: draw the desk band above the wipe layer, or extend the tear through it. Hold the chip at full opacity from 32.5 to the last frame, or keep it off the end card entirely to match frame 0 (pick one; frame 0 has no chip, so "off" helps SSIM).
8. **4.3-5.3 s, Clarity.** The search bar, the Apple plate and the Google plate are stacked. Fix: drop the search bar as the Apple plate lands (about 4.0 s). Bring the bar in at 1.8 s (the hook voice ends 1.76) so it still gets ≥ 1.5 s alone and the search phrase reads by 2 s.
9. **0-34.5 s (card), Truth/Craft.** The two overlapping circles top-right of the card read as a card-network mark. Fix: replace them with a plain cut-paper hologram square or one circle.
10. **32.40 s, Sound.** The w3 slap (mix minus voice −16 dB) sits on "Still" (onset 32.49). Fix: move it to ≤ 32.20 or drop it.

## Generic / AI-looking
- Cream quote plates with black credit bars, two side-by-side phones with RE-CREATED pills, and a coral stamp: this is the factory template (also flagged on giftcardscam and in r1). The receipt tape is the fresh idea, and it is under-used after 19 s. Fix 6 gives it the second half.
- The card's two-circle mark looks like stock card clip art (fix 9).

## Checked and OK
- Frame 0: 5 words, fully printed, moving. The scope chip BILLED BY APPLE OR GOOGLE PLAY is up from about 0.8 to 11 s and on the end card.
- EXAMPLE is on DAY 1, EVERY MONTH, the $9.99/MO tag, every $9.99 tape row, the PHOTO APP rows, PAID TIME and CANCELED. RE-CREATED is on the search bar and every phone screen.
- No refund, SAVED or GUARANTEED stamp. The tape comes out of the card, not the app. No "removed from Google Play" claim. Nothing goes beyond App Store and Google Play billing.
- −14.0 LUFS integrated, −2.6 dBTP, LRA 3.9. No black frames. 34.5 s. Pacecheck OK, still frames 9.2 %. WER 0 on all lines in the mix.
