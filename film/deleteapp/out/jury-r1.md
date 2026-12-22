# Jury r1: deleteapp (#53), 2026-12-22

**Overall 7.1. Verdict: DON'T POST** (Truth 8.0 < 8.5). One fix brings Truth back to the bar, but re-jury before posting.
Previous film silentalarm: r1 7.06 / Truth 8.0 → r2 7.5 / Truth 8.5. This first cut is flat against it, and two of its misses repeat LESSONS.

| # | Criterion | Score | Short reason |
|---|---|---|---|
| 1 | Hook | 7.0 | 4 words on frame 0 and it moves (0-3 s motion 0.479). But "IT" is unnamed on frame 0 (the SUBSCRIPTION tag only lands about 0.8 s), and the search phrase isn't on screen until 3.5 s. |
| 2 | Retention | 7.0 | A change at least every 1.5 s and two layout changes. But 4.0-8.5 s is a stacked wall of text, and the 18.12-19.45 s voice gap is 1.33 s (over the 1.3 s cap). |
| 3 | Clarity | 7.5 | One idea and a clear fix on two platforms. At 4-8 s the search bar and two quote plates are three reads at once. |
| 4 | Truth | 8.0 | Every voice line matches A/G/C. **LESSONS repeat (−1):** the Google Play Help "keep what you've paid" plate lands on top of the **iPhone** phone (29.2-30.0 s). |
| 5 | Motion/design craft | 6.0 | Hand-made paper set, RE-CREATED and EXAMPLE tags kept, phones at 400×680. **LESSONS repeat (−1):** the hero stamp rides under the next caption ("On iPhone, open Settings," 19.4-20.3 s). The planned scissors snip is missing, the hero card is hidden during the hero hold, and a stray "2" pokes out. |
| 6 | Voice and sound | 6.0 | Clean voice (WER 0 on every line), no music. **LESSONS repeat (−1, waterproof):** the hero thump is −21.9 dB, the same as the clicks (−21.4 to −23.1). The trash-can thump and the printer chatter for each month are missing. |
| 7 | Loop and ending | 8.0 | The end line feeds frame 0 and line 1 well. Seam SSIM 0.978. A 0.3 s ghosted crossfade at 34.2-34.45 s. |
| 8 | Shareability | 7.5 | DELETED ≠ CANCELED over both makers' sentences is the frame to send. The poster crops the stamp under the card and plates. |

Mean: (7.0+7.0+7.5+8.0+6.0+6.0+8.0+7.5)/8 = 7.125 → **7.1**.

## Fixes ranked by impact
1. **29.2-30.0 s, Truth.** The G5 plate (GOOGLE PLAY HELP) fades in on top of the left phone, which is the iPhone (its button reads "Cancel Subscription" with a capital S, and the plate covers the iPHONE · APPLE chip). It also starts before "Google says" (29.53 s). This breaks BRIEF rule 3 and repeats wifibattery #37 and trackeralert. Fix: slide the iPhone off first (done by 29.7), then bring the plate in on the word "Google" (≥ 29.6 s) over empty stage on the left, never overlapping the iPhone's box on any frame. Run a frame-by-frame box check from 29.0 to 30.5 s.
2. **19.2-20.3 s, Craft and Retention.** The DELETED ≠ CANCELED stamp is still on top of the iPhone home screen under the caption "On iPhone, open Settings,". That is a LESSONS repeat (incognito, trackeralert, restartphone). It also gives the stamp only about 0.6 s alone before the tear starts at 19.12. Fix: peel the stamp by 19.35 s and let the 1.2 s pause belong to it. Push the camera 1.0 → 1.08 from 18.56 to 19.3 so the hold is a moving screenshot frame of at least 1.0 s.
3. **28.5-29.3 s, WOW (missing native move).** The snip SFX fires at 29.15, but no scissors are drawn. The tape between the phones just vanishes. Fix: paper scissors of at least 220 px close on the tape at 29.15 (blades open 30° → 0° over 4 frames). The cut tape end drops 300 px with a 12° tilt, and the receipt stops mid-line. This is the payoff to the film's own idea (the tape that keeps printing). Make it the second hero beat at 1.1× scale, and put "CANCELED · EXAMPLE" in cream (not coral) on the stopped tape.
4. **18.3-19.1 s, Craft and Shareability.** At the hero hold, the A1/G2 plates cover the whole card and the 2 MONTHS LATER · EXAMPLE card. Only a clipped "2" sticks out at x ≈ 115, y ≈ 575 (also on poster.jpg). The stamp is only about 440 px wide, at bottom left. Fix: shrink the plates to 720 px and set them at y 430-900. Keep the month card visible above them or hide it fully. Grow the stamp to 620 px or more, centred on the trash can and tape, so the poster reads trash + tape + stamp.
5. **18.56 s and throughout, Sound.** The hits are flat: the stamp thump is −21.9 dB, the clicks −21.4 to −23.1, the wipe slaps −30 to −31.6 dB (inaudible on a phone). Fix: stamp at about −18.5 dB (layer a 1-3 kHz paper slap) and clicks near −22. Add the planned trash thump at about 13.0-13.3 s (the icon drop has no sound) and a 0.3 s printer chatter on each new tape line (about 9.6, 16.1 and 17.4 s). Re-run render.mjs events and audio.
6. **0.0-0.8 s, Hook.** Frame 0 shows a card and a generic camera icon, with no word that says what "IT" is. Fix: the SUBSCRIPTION tag on the string fully printed from frame 0 (in the frame-0 still it is missing; it appears by 1.0 s). It counts as 1 word, which still keeps the frame at 5 words or fewer. Bring the search bar forward to 1.6-2.0 s so the main search phrase reads by 2 s.
7. **4.0-8.5 s, Clarity and Retention.** The search bar, the Apple plate, the Google plate, the card and the chip are stacked into one text wall for about 4.5 s. Fix: give the search bar 3.3-4.6 s alone, then Apple plate in on "Apple" (about 4.4 s) and Google plate in on "Google" (about 4.9 s). Drop the search bar when the second plate lands, so there is one read at a time.
8. **18.12-19.45 s, Retention.** The voice gap is 1.33 s, over the 1.3 s cap. Fix: `low` pause 1.2 → 1.05.
9. **33.3-34.0 s, Craft.** The price tag on the end card is blank, and a blank tag reads as a placeholder (trackeralert lesson). Fix: keep "SUBSCRIPTION" on it to match frame 0.
10. **34.2-34.45 s, Loop.** The end card crossfades through a grey, translucent headline. Fix: hard-swap to the frame-0 card on the frame after "deleted?" ends, or cut to it in at most 3 frames. Keep the seam SSIM ≥ 0.97.

## Generic / AI-looking
- The pencil on the desk band is identical on every beat and has no job (the lowpowermode lesson says to give the desk band a job).
- The confetti paper scraps drifting on the green stage are stock filler.
- Two side-by-side phones with RE-CREATED pills, quote plates with a black credit bar and a coral stamp: the giftcardscam jury already read this layout as the factory template. The receipt tape is the fresh idea, so let it carry more of the film (fix 3).

## Checked and OK
- Voice lines vs BRIEF sources A1, G2, G3, G4, G5 and C7 all match. The quotes on screen are exact whole sentences. The scope chip BILLED BY APPLE OR GOOGLE PLAY is up from about 0.8 to 11 s and on the end card.
- EXAMPLE is on the day and month cards, the price tag, every $9.99 tape line, the phone rows and the PAID TIME calendar. RE-CREATED is on the search bar and every phone screen, home screens included.
- −14.0 LUFS, true peak −2.6 dBTP, no black frames. Pacecheck: OK, still frames 11.3 %. 34.6 s, 6.9 MB. WER 0 on all 12 lines in the mix.
