# Jury round 2: sellphone (#55), "Don't delete your photos before selling."

Film: film/sellphone/out/sellphone-vo.mp4 (33.0 s, 1080×1920, rendered 08:52). Judged as it is now. I looked at the contact sheet plus frames I pulled at 0.0, 1.0, 2.0, 2.2, 2.5, 3.5, 6.0, 8.5, 10.5, 12.8, 13.6, 14.4, 15.3, 16.5, 19.5, 22.0, 22.6, 23.5, 25.5, 27.0, 27.8, 28.0, 28.4–30.4 (every 0.2 s, cropped on the toggles), 31.0, 31.2, 31.6, 32.0, 32.4 and 32.95. I also checked word times (out/vo/vo.json), events.json, pace.txt, ebur128, blackdetect, mix.log, and measured each hit's level on the final mix.

## Overall: 7.3 / 10, Truth 8.0. Verdict: **don't post** (Truth is under 8.5)

| # | Criterion | Score | One line |
|---|---|---|---|
| 1 | Hook | 7.0 | Frame 0 has 4 words (WHICH ONE? / DELETE / ERASE) and a real choice. Motion over 0–3 s is 0.906 and the voice says the search words at 0.2 s. But at 1.0 s the phone is fully under the blank sheet, so half the frame is a cream rectangle, and the search bar doesn't land until 2.17 s, after the 2 s mark. |
| 2 | Retention | 7.0 | No frozen stretch (pace OK, 0.1 % still frames) and something changes roughly every second. Act C (16–31 s) is still 15 s of one layout: cloud on top, phone on the left, cards swapping in the right column. The only re-hook in it is the stamp at 27.45 s. |
| 3 | Clarity | 7.5 | A 14-year-old gets "delete bad, erase good" and the 1-2-3 strip. The A1 plate (10 lines, about 30 px caps) still can't be read in its roughly 3.5 s while the caption is running. From 26.3 to 30.3 s the caption runs into the cloud (see craft). |
| 4 | Truth | 8.0 | The claims match 109511, and the condition, order, CONNECTED DEVICE label and stamp placement all pass. **−1 for a repeated LESSONS mistake** (password r3 / LESSONS l.182 and l.408: a label prints while the picture says the opposite). The A9 plate "…FIND MY [DEVICE] AND ACTIVATION LOCK TURN OFF." is fully printed at 28.6 s while both toggles read ON. Find My flips at about 28.95 s. Activation Lock stays ON until about 29.9 s. |
| 5 | Motion and design craft | 6.5 | Better than r1: torn dark holes instead of grey dashes, tiles that fall, a bigger condition chip, and the stamp moved off the wordmark. **−1 for a repeated LESSONS mistake** (l.96, l.547, l.553): the hero stamp stays on screen under the next line's caption ("Find My and Activation Lock turn off.") from 28.63 to about 30.2 s. The 1.08 cloud push lifts the cloud into the caption block, so white caption text sits on the pale cloud and its tiles at 26.3–30.3 s ("erase your device.", "Activation Lock"). "APPLE'S LIST HAS MORE STEPS" is about 24 px, and its second line is cut by the desk edge from 23.5 to 30.4 s. The act C desk holds a white card with a grey rectangle and a bulleted card. Nobody can name either object. |
| 6 | Voice and sound | 7.5 | No music. −14.0 LUFS, true peak −2.7 dBTP, no black frames, WER 0 on all 12 lines in context. The hits went from 20–26 dB under the voice in r1 to about 10–15 dB under the speech median now: thud −11.8, stamp thump −8.7, slap w3 −10.5, snip −12.4. The click (−15.0), pop (−14.8) and tick (−15.5) are still thin on a phone speaker. Whisper still hears the end as a statement: "So, delete or erase." |
| 7 | Loop and ending | 8.0 | The last frame is frame 0's layout, and "So, delete or erase?" leads into "Don't delete…". From 31.0 to about 31.5 s, SO, DELETE OR ERASE? still sits over the act C cloud and the toggles before the wipe (not fixed from r1). |
| 8 | Shareability | 7.5 | The DM beat now reads: the three tiles tumble off the CONNECTED DEVICE and leave black torn holes, and the cloud holes are black too. But the cloud tiles are about 40 px, the 10-line A1 plate takes 40 % of that frame, and there's no push-in, so the screenshot is busy rather than shocking. |

Mean: (7.0 + 7.0 + 7.5 + 8.0 + 6.5 + 7.5 + 8.0 + 7.5) / 8 = 7.375, rounded down to **7.3**.
Comparison: cleanphone (#54) scored r2 7.1 / T8.5, and sellphone r1 scored 7.3 / T8.0. The overall score is flat against r1, and Truth is still 8.0 because the r1 fix to the lock beat was only half done: READY FOR THE BUYER is gone, but the plate still runs ahead of the toggles.

## Truth checklist (as asked)
- **Signed-in condition visible when the claim is made: PASS.** WHILE SIGNED IN TO iCLOUD is up from about 0.8 s (stacked above iPHONE · APPLE SUPPORT, about 40 px caps) and on every frame of grab, signed and low. From `signed` it is a full-width label on the threads, and it sits directly above the A1 plate as "removes them" is said (12.6 s). The A1 plate underlines "SIGNED IN TO iCLOUD".
- **Apple's order: PASS.** 1 BACK UP (about 17 s), 2 SIGN OUT (about 19.5 s) and 3 ERASE (about 22.5 s) build one per line, never out of order. APPLE'S LIST HAS MORE STEPS appears from about 23.5 s, but it's tiny and clipped (fix 5).
- **WON'T DELETE FROM iCLOUD stamp: PASS with a nit.** It sits on the cloud's lower-right lip, never on the phone, and it's the only coral stamp. It clears the iCLOUD wordmark now. It still clips the top-left corner of the bottom-right cloud tile by about 15 % (crop at 28.0 s), so "hides no tiles" isn't strictly met. Cloud tiles never dim during erase or hero.
- **Second phone labelled CONNECTED DEVICE: PASS** (12.5–15.5 s). It keeps its EXAMPLE tag.
- **On-screen state matches the voice, no result tag before its state change: FAIL at 28.6–29.9 s.** The A9 plate saying "turn off" is fully printed at 28.6 s, before the voice says "Find" (28.63) and before either toggle flips. Find My flips about 28.95 s ("My" 28.87, good). Activation Lock flips about 29.9 s ("Lock" 29.87). That leaves 1.3 s where the plate says Activation Lock is off while its toggle shows ON. The voice's "turn off" doesn't come until 30.07–30.29.
- **Quote plates: PASS.** A1 dims and peels at about 15.3 s, before "Apple's way" (15.97). It never sits over the erase sheet or the hero. A8 is up only during hero and is replaced at the lock beat. A9 sits next to the phone it describes and is gone by the end wipe.
- **Tags: PASS.** RE-CREATED is on the search bar, the Settings card and the Transfer or Reset card. EXAMPLE and DEC 25 · EXAMPLE are on both story phones. Minor: the old phone lying on the desk at 11.5–15.5 s has no EXAMPLE tag.
- **Frame 0: PASS.** 4 words, no caption, a real two-way choice.
- **Loop seam: PASS.** The end card matches frame 0. Minor: the end caption sits over act C for 0.5 s.
- **Desk band (y 1450–1920) has a job in every act: PARTIAL.** Act A has the mailer and loose prints (they only orbit). Act B has the sunk phone with holes, the trash can and the gift box (good). Act C has the backup box and the fallen erase sheet (good), plus a blank grey-rectangle card and a bulleted card that mean nothing.
- **Dead stretches: none** (pacecheck OK).
- **Hits audible yet under the voice: PASS on level ceiling, weak on floor.** No hit is louder than the words. Three small hits sit about 15 dB under.

## Fixes, ranked by impact

1. **28.6–29.9 s, Truth (blocking, repeated lesson).**
   - What I saw: the A9 plate "…TURN OFF." prints before either toggle flips, and it sits beside an ON Activation Lock for 1.3 s.
   - Change: flip Find My on "My" (28.87, as now) and Activation Lock on "Activation" (29.27), not on "Lock" (29.87). Hold the A9 plate until both toggles read OFF, so it prints no earlier than 29.4 s. Keep it on through the end wipe at about 31.0 s so it gets ≥ 1.5 s for readcheck; it describes the phone beside it, so that's allowed. Re-run readcheck afterwards.
2. **28.63–30.2 s, Craft (repeated lesson, about −1).**
   - What I saw: the hero stamp is still on screen under the lock caption.
   - Change: lengthen the hero pause from 1.2 to 1.6 s (DUR about 33.45 s, still inside the window). Land the stamp at about 27.2 s, just after "device." ends, hold it to about 28.9 s (≥ 1.5 s), and peel it before the lock line's first word (move `lock` to about 29.0 s).
3. **26.3–30.3 s, Craft and clarity.**
   - What I saw: the 1.00 → 1.08 push raises the cloud into the caption block, so the caption's second line ("erase your device.", "Activation Lock turn off.") is white on the pale cloud and its tiles.
   - Change: anchor the push at the cloud's bottom centre (transform origin about y 640) or shift the act C cloud down 40 px, and keep ≥ 16 px between the caption baseline and the cloud's top edge on every frame. Check it with the bounds check, not by eye.
4. **12.6–15.3 s, wow and shareability (the DM frame).**
   - What I saw: the "same photos vanish everywhere" beat works but is small. The cloud holes are about 40 px and the 10-line A1 plate covers 40 % of the frame.
   - Change:
     - Push in 1.00 → 1.15 on the cloud plus CONNECTED DEVICE pair during the 0.75 s pause after "devices." (14.6–15.3 s), with the thud.
     - Give each of the three cloud holes a one-frame cream flash and a 6 px ink-edge shake the moment its tile tears out, so the holes are seen leaving, not just found empty.
     - Shrink A1 to an exact, ellipsised extract at ≥ 40 px caps: "WHEN YOU'RE SIGNED IN TO iCLOUD … MANUALLY DELETING ITEMS PERMANENTLY REMOVES THEM … FROM iCLOUD SERVERS AND ALL YOUR CONNECTED DEVICES." Keep the full sentence in the pinned comment.

     That frame (black holes in the cloud and on the second phone at the same time) is the one people forward to whoever got a new iPhone.
5. **23.5–30.4 s, Craft and Truth support.**
   - What I saw: APPLE'S LIST HAS MORE STEPS is about 24 px, and "MORE STEPS" is cut in half by the desk edge.
   - Change: set it at ≥ 36 px, fully above y 1430. Turn the meaningless bulleted desk card into the list it stands for: WATCH · APPLECARE · SYNC CHECK · iMESSAGE, ≥ 36 px, landing on the desk at "Last," (21.49). That gives the act C desk a job and makes the "more steps" claim visible.
6. **0.8–2.2 s, Hook.**
   - What I saw: at 1.0 s the erase sheet covers the whole phone (a blank cream slab), and the search bar arrives at 2.17 s.
   - Change: stop the sheet at about 45 % of the phone height so tiles show under it at 1.0 s. Bring the click and the search bar in at 1.80 s, right after "selling." ends (about 1.74 s), so WHAT TO DELETE BEFORE SELLING IPHONE is readable by 2.0 s.
7. **Act C desk, 16–31 s, Craft.**
   - What I saw: the white card with a grey rectangle is unreadable as an object.
   - Change: swap it for act A's kraft trade-in mailer, the one named prop that ties to "selling", and let the backup box drop into it at "Sign Out" (20.64).
8. **Audio.**
   - What I saw: the click (2.17), pop (9.5) and tick (11.56) peak about 15 dB under the speech median.
   - Change: raise each by 3 dB (to about −12 dB) and re-meter, since raising hits can move the stem normalisation (gta-airport lesson).
   - End line: change `say` to "So... delete, or erase?" with a rising read, or try another take, until Whisper hears a "?".
9. **31.0–31.5 s, Loop.**
   - What I saw: the end caption SO, DELETE OR ERASE? sits over the act C cloud and toggles before the wipe.
   - Change: start the end wipe on "So," (30.93) so the caption first appears over frame 0's layout.
10. **28.0 s, nit.**
    - What I saw: the stamp clips the corner of the bottom-right cloud tile.
    - Change: move it 30 px right and 20 px down, still on the cloud's lip, so it covers no tile.
    - Also tag the sunk old phone on the desk at 11.5–15.5 s with EXAMPLE.

## Generic or AI-made looks
- The cloud with a centred "iCLOUD" wordmark and a 4×3 grid of sunset-and-hill thumbnails reads as a stock icon set. Every photo tile is the same sun-over-hills placeholder. Give the tiles 3–4 distinct paper motifs (a dog, a cake, a beach, a face-free group shot) so losing them costs something.
- Act C is a right-column card stack (Settings card, path card, quote card, toggle card) under a header. That's the same template as cleanphone and deleteapp, and it is why 16–31 s feels like slides.
- The orbit drift on the desk props is honest motion, but nothing on the desk acts, so it reads as a screensaver.

## Notes for memory (from this review, not from user memory)
- From this film: a fix that removes one wrong label (READY FOR THE BUYER) can leave a quote plate that still prints ahead of its state change. Juries should check toggles frame by frame against plate entry time.
- From this film: a hero push of 1.08 can lift a top prop into the caption block. Check caption clearance after any push.
