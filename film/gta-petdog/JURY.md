# Jury: gta-petdog ("Can you pet the dog in GTA 6?")

## Round 1 (2026-12-01, fresh jury, did not make the film)

**Overall 7.1 · Truth 8.0 · FAIL (don't post).** The hook rule passes and the facts are right, but the menu line describes a four-option menu that Rockstar's HUD never shows. That's a repeat of a LESSONS mistake (a re-created screen implying a list the real feature doesn't have), so Truth drops below the 8.5 gate. It's cheap to fix. Fix it, then re-jury.

Compared with the last Delta films (gta-tollbooth r1 7.0/T8.0, r2 7.3/T8.5; gta-samejob r1 7.3/T8.5), this one sits at the same level. It isn't better yet.

### What I checked
- **Picture.** Frames at 0.0, 1.0, 1.75, 2.0, 2.5, 9.5, 10.5, 18.0, 19.6 and 27.6 s, plus `out/check/sheet.jpg`. pace.txt: OK, motion 0.617 over 0–1 s and 0.993 over 0–3 s, no frozen stretch. blackdetect found nothing.
- **Sound.** -14.0 LUFS, true peak -2.7 dBTP. A fresh faster-whisper small.en transcript of the final mp4 matches the script word for word. SFX peaks in the voice gaps: 2.33 s -23.5, 4.7 s -41.0, 7.95 s -15.4, 11.25 s -19.3, 14.44 s -31.9, 16.6 s -25.6, 19.82 s -25.2, 23.73 s -22.8 dBFS.
- **Primary source.** I compared the cached Extended Look (`src.mp4`) frame by frame from 115.3 to 123.4 s, with full-resolution crops of the HUD (1680,820 240x240) and of the icon (1820–1900, 370–470).
  - 115.3 s: Jason walks in.
  - 116.65 s: the HUD shows PRAISE (square), STUDY (R1) and DOG (L2).
  - 117.15 s: it shows SCOLD (circle), PET (triangle), STUDY (R1) and DOG (L2).
  - 117.6–118.6 s: he bends to the dog and puts his hand on it. SCOLD and PET grey out from about 118.2 s.
  - 118.9–121.4 s: the dog is up on him and he pets its head.
  - 121.0 s: the smiley is fully in at the right edge (faint at 120.9).
  - 122.15–122.3 s: a halo stroke draws over it; it is a full halo by 123.0.
  - 122.2 s on: he bends to the sitting dog.
  - All of this matches BRIEF F2–F5.
- **Rockstar page.** "Grand Theft Auto VI: An Extended Look", August 27, 2026, "Captured entirely from in-game footage on the PlayStation 5". It says nothing about dogs, petting, good deeds or the halo, so F6 holds.
- **Beebom.** Updated Nov 2, 2026, by Sagnik Adhikary: "Notifies when committing a good deed, like petting a dog." Beebom doesn't describe the icon's look (smiley or halo). The film links the two only through "guides call it a good deed", which is fair.
- **SAFE-EDIT checklist.**
  - Every clip use is under 5 s, muted and credited.
  - Rockstar foreground is 48 % (≤ 50 %). Plates are dimmed with our graphics on top.
  - No leak, rumor or trailer music, and no number without a source.
  - Hook rule: frame 0 reads "GTA 6 · PET THE DOG?" (5 words) and the YES stamp is on screen at 1.75 s. **Passes.**

### Scores
| # | Criterion | Score | Why |
|---|---|---|---|
| 1 | Hook | 7.0 | Passes the rule: exact search phrase, YES at 1.75 s, and the triangle tile lights on YES. As a still, frame 0 is weak. The footage card is dark and the dog sits at the card's lower right, half under Jason's arm. At 0.0 s the ring sits on Jason's forearm and the top of the dog's head, not on the dog's face. Everything below the tray (y 1330–1920) is empty brown. |
| 2 | Retention | 7.0 | Something changes at least every 1.5 s, and "Now watch the right edge" is a real re-hook at 14.7 s. Two soft stretches. 14.7–17.0 s shows an empty drawn "YOUR SCREEN" outline with an arrow, a box of nothing for 2.3 s right before the payoff. 20.4–24.7 s holds a clip-art redraw of the smiley for 4.3 s after the payoff, with only stickers arriving. |
| 3 | Clarity | 7.5 | One idea, and a 14-year-old gets it. The menu beat muddles it: the voice lists four options while the real HUD crop shows two different menus, and a sharp viewer sees the mismatch. |
| 4 | Truth | **8.0** | Every source fact checks out on the frames (see above). One overclaim: "Four buttons pop up. Praise, scold, pet, or study." plus a single tray of four tiles (square, circle, triangle, R1) lit one by one. The HUD never shows those four together. It shows PRAISE/STUDY, then SCOLD/PET/STUDY. The four prompts actually on screen at 117.15 s are SCOLD, PET, STUDY and **DOG**, so the voice names a set that never existed. Base 9.0, minus 1 for repeating LESSONS ("a re-created screen shows only what the quote explains. Four Pixel menu rows… implied a list the real feature doesn't have"). Also, "Guides" is plural but BRIEF sources one guide for the good-deed wording. Not docked, but fix it (Gfinity's write-up was read for topic only). |
| 5 | Motion and design craft | 7.0 | The paper button tiles are a real native move: the press-wipe and the tray turning into the vote at the end. The real HUD crop is honest and readable. Labels stay inside the rail. But the payoff is tiny. In the "ZOOMED 4X" box (350,1080, 320 px) the icon fills about a third of the box, so on a phone the halo is about 60 px and the HALO stamp is bigger than the thing it names. Most beats use the same layout (card or box up top, tray at y 1275, empty bottom third), and the top caption chips are small next to the stamps. |
| 6 | Voice and sound | 6.0 | Ming James reads warmly and clearly (WER 0 in the mix), the hook is the first words, and there's no music. The SFX sit at -19 to -32 dBFS in the gaps, and the halo chime at 19.8 s peaks at -25 dBFS, about 11 dB under the voice. It doesn't land. Base 7.0, minus 1 for repeating LESSONS (gta-longestwait: SFX at -23 to -31 dBFS were docked; duck.smr_db must come down, 22 got hits to -10). Here smr_db is 26.1. |
| 7 | Loop and ending | 8.0 | "So would you pet him, or scold him?" goes straight back into "PET THE DOG?", and the seam rebuilds the frame-0 card and tray. Clean. |
| 8 | Shareability | 6.5 | The DM-able moment is the smiley growing a halo, but on screen it's a 60 px icon in a box, so nobody will screenshot it to a friend. "PET OR SCOLD?" is a good comment bait. |

**Overall: (7.0 + 7.0 + 7.5 + 8.0 + 7.0 + 6.0 + 8.0 + 6.5) / 8 = 7.1.** Gate: overall ≥ 7.0 ✓, Truth ≥ 8.5 ✗. **FAIL, don't post.**

### Fixes, ranked by impact
1. **8.2–11.6 s, menu line (Truth, gate blocker).**
   - **What's wrong.** The voice "Four buttons pop up. Praise, scold, pet, or study." and the one tray of four tiles imply a menu that doesn't exist.
   - **New voice line.** "First: praise, or study. Then: scold, pet, or study." (≈ 3.2 s, fits the 8.2–11.6 slot at speed 1.0). If you want to keep a number, use "Two menus. Praise or study, then scold, pet, or study."
   - **Picture.** Show the tray in two states that match the HUD crops. From 9.28 s, while the PRAISE crop (116.65) is up, show only the square and R1 tiles. On the cut to the SCOLD crop (117.15), drop the square out and drop the circle and triangle in, keeping R1.
   - **Clean-up.** Delete the big "4" (menuBeat, 8.3–9.2 s) or replace it with "2 MENUS". The hook tray (0.45–2.55 s) and the seam can keep the four tiles as decoration, but light only the triangle.
2. **17.15–20.25 s, halo payoff too small (wow + Shareability).**
   - **Problem.** ICON_CROP (.956,.345,.042,.075 = 80x81 px of source) in a 320 px box leaves the icon about a third of the box.
   - **Crop.** Change it to about 44x44 px of source centred on the icon (x 1854–1898, y 403–447; ICON_CROP ≈ [.9656, .373, .0229, .0407]).
   - **Box.** Draw it in a 520 px box at x 280, y 1010 with `imageSmoothingEnabled = false`, so it's about 12x with crisp pixels, and relabel it "ZOOMED 12X".
   - **Timing.** Hold the frame at source 123.0 s (full halo) from the "halo" word to 20.25 s, and land the HALO stamp beside the box, not over it.
   - **Result.** This is the image people will send, so it should fill the bottom half of the screen.
3. **Whole mix, SFX inaudible (Voice and sound, LESSONS repeat).**
   - Set `duck.smr_db` from 26.1 to about 20–22.
   - Re-mix so the hero hits (YES stamp 1.75 s, wipe 2.6 s, HALO chime at the 19.8 s gap, NOT EXPLAINED knock, PET/SCOLD tiles 25.5/26.5 s) peak around -10 to -12 dBFS in the gaps. Today they're -19 to -32.
   - Re-run the in-mix Whisper check after the change.
4. **0.0 s frame 0 still (Hook).**
   - Re-aim the ring on the dog's face: DOG_HALO's first point (src 1.5 s) needs a y about 0.08 lower and an x about 0.04 right. At 0.0 s it sits on Jason's forearm.
   - Push the card in about 1.25x on the dog so the dog fills the card's centre (crop the left third, which is Jason's shorts).
   - Grow "PET THE DOG?" from 118 to about 140 px and centre the title block.
   - Move the tray down to about y 1330 so the frame's lower half isn't empty.
5. **14.7–17.0 s, "watch the right edge" beat (Retention).**
   - **Problem.** It's an empty outline box. Show the real thing instead.
   - **Fix.** Use the halo clip itself from source 120.3 s (icon not yet visible) as the card, with the right edge glowing and the arrow sweeping to it. Then the icon fades in on the very footage the viewer is staring at, at 17.05 s.
   - **Clip budget.** This moves 2.3 s of footage into the foreground. To stay ≤ 50 %, take it back from the hook use (shorten it to 1.8 s) or from the pet card.
6. **20.4–24.7 s, means beat (Retention).**
   - **Problem.** The 4.3 s static redraw is the weakest stretch, right after the peak.
   - **Fix.** Cut it to about 3.2 s. Turn the redraw into a two-state flip: a plain smiley, then the halo drops on at "good deed". Swap "OUR REDRAW" for a split showing the real crop (left) next to the label.
   - **Line.** Tighten the means line to "Rockstar hasn't explained it. One guide calls it a good deed." This also fixes the plural "Guides" (fix 7).
7. **22.4 s, "Guides call it a good deed" (Truth hygiene).**
   - Only Beebom is sourced for the good-deed wording. Either say "One guide calls it a good deed" with a chip reading `BEEBOM: "GOOD DEED"`, or add a second guide that uses those words to BRIEF §2 (Gfinity was read for topic only).
8. **Whole film, composition (Craft).**
   - Nearly every beat is a card at the top, the tray at y 1275 and an empty bottom.
   - Break it at least twice: put the pet beat full-bleed (card 1080 wide, tray hidden), and put the end vote tiles at y 1150 with the vote chip under them.
   - Grow the top caption chips to the readcheck minimum plus about 20 % so they don't read smaller than the stamps.
9. **Packaging.**
   - seo.md: the description's "The HUD shows Praise and Study, then Scold, Pet and Study" is accurate. Keep the voice in line with it (fix 1).
   - Cover text "PET THE DOG?" is fine. Consider adding the halo smiley crop to the cover (poster.jpg). It's a stronger still than the dark card.

### Generic or AI-made?
Nothing reads as template work. The paper tiles and the ticket are hand-built, and the real HUD crop is the right call. The redraw smiley (flat cream disc, arc eyes) is the most clip-art-looking element. Next to the real pixel icon it looks cheap, which is another reason for fix 6.

## Round 2 (2026-12-01, a new fresh jury that did not make the film or round 1)

**Overall 7.5 · Truth 8.5 · PASS: fix then post.** The round-1 Truth blocker is gone. The menu line, tiles and HUD crops now follow the real two-stage HUD exactly, and "one guide" is sourced. The 10x halo crop is now a real DM-able image. Two new problems came in with the fixes, and both are cheap:
- The louder YES crash now sits inside the spoken "6?", which repeats a LESSONS mistake.
- The haloed redraw on the end plate sits exactly on Jason's head.

Compared with recent films (gta-samejob 7.3/T8.5, gta-tollbooth r2 7.0/T8.5), this is the best Delta score in the batch, but only just.

### What I checked
- **Picture.**
  - My own frames at 0.0, 0.5, 1.0, 1.75, 2.0, 2.5, 3.5, 4.5, 6.5, 7.5, 9.3, 10.6, 11.6, 13.5, 14.5, 16.0, 17.2, 18.5, 19.5, 20.5, 21.2, 22.5, 24.0, 25.5, 26.0, 26.5, 27.2 and 28.1 s, plus 0.2 s steps from 18.9 to 20.3 s (in `/tmp/claude-0/jury-petdog-r2/`).
  - Also `out/check/sheet.jpg` and `out/poster.jpg`.
- **Checks.**
  - pacecheck: OK, motion 0.548 over 0–1 s and 1.04 over 0–3 s, no frozen stretch. blackdetect found nothing.
  - Loudness: -14.0 LUFS, true peak -2.6 dBTP.
  - `clipkit.py lint gta-petdog`: ok. Rockstar foreground 49 % (WARN, close to the cap), plates 23 %, real footage 72 %. Every use is under 5 s.
- **Transcript.** A fresh faster-whisper small.en run on the final mp4 matches the script word for word. Word times: "6?" 1.72, "Yes" 3.04, "then" 10.30, "pets" 12.96, "then" 19.66, "halo" 20.32, "good deed" 24.28–24.44, "scold him" 26.80–27.16.
- **SFX peaks in the mix.**

  | Time | Peak | Note |
  |---|---|---|
  | 1.70–1.85 s | -3.4 dBFS | YES crash, on top of "6?" |
  | 2.0–2.2 s | -4.5 dBFS | wipe |
  | 12.2–12.7 s | -13.3 dBFS | |
  | 14.95–15.25 s | -6.3 dBFS | |
  | 15.25–15.75 s | -17.0 dBFS | |
  | 17.45–17.95 s | -19.8 dBFS | |
  | 20.7–21.5 s | -9.8 dBFS | halo chime |
  | 22.97–23.3 s | -13.8 dBFS | |
  | 2.4–2.95 s | -33.6 dBFS | gap |
  | 4.7–5.0 s | -39.6 dBFS | gap |
  | 7.9–8.3 s | -33.4 dBFS | gap |

- **Primary source** (`src.mp4`, 1920x1080, compared frame by frame).
  - HUD crop (1620,780 300x300) at 116.3, 116.5, 116.65, 116.8, 117.15, 117.8 and 118.4 s. Nothing shows at 116.3. PRAISE (square), STUDY (R1) and DOG (L2) show at 116.5–116.65. SCOLD (circle), PET (triangle), STUDY (R1) and DOG (L2) show from 116.8. SCOLD and PET are greyed by 118.4. This matches the film's two crops and its tile stages exactly.
  - Icon crop (1830,380 100x100) at 120.3–123.5 s. Nothing shows at 120.3–120.9. The smiley is in at 121.1. The halo starts drawing at 122.2, is half drawn at 122.4, and is full at 123.0. This matches F5 and the "pops up, then grows a halo" order.
  - Story frames at 115.3, 117.8, 118.4, 119.0, 120.0 and 122.4 s. He walks in, bends and puts a hand on the dog, the dog jumps up on him, he pets its head, then bends to the sitting dog. "He pets it, and it jumps up on him" is fair.
  - The source narration (60–140 s, Whisper) doesn't name the man. "Jason" rests on appearance and Gfinity's write-up, as BRIEF F4 says. I accept it, but it isn't Rockstar's own word.
  - The end plate (EL 45.5–49.5) is Jason and Lucia walking through a door.
- **Rockstar page** (fetched today). "Grand Theft Auto VI: An Extended Look", August 27, 2026, "Captured entirely from in-game footage on the PlayStation 5…". It doesn't mention dogs, petting, a halo or good deeds, so F6 "Rockstar hasn't explained it" holds.
- **Beebom** (fetched today, updated Nov 2, 2026, Sagnik Adhikary): "Notifies when committing a good deed, like petting a dog." No halo is mentioned. The film doesn't say Beebom describes the halo, so the chip is fair.
- **SAFE-EDIT checklist.**
  - Clips are under 5 s, muted and credited. Foreground is at or under 50 %.
  - No rumor stated as fact, no leak or ending, no trailer music.
  - The only numbers are 1:55 and 10x, and both are sourced or derived in BRIEF.
- **Hook rule.** Frame 0 reads "GTA 6 · PET THE DOG?" (5 words, readable with the sound off). The YES stamp is on screen at 1.75 s, and only the triangle is lit. **Passes.**

### Did the round-1 fixes land?
| # | Fix | Landed? | Notes |
|---|---|---|---|
| 1 | Menu line, two HUD stages | **Yes** | The voice says "First, praise or study. Then scold, pet or study." Square + R1 sit under the PRAISE crop, then circle + triangle + R1 under the SCOLD crop. The big "4" is gone, and the hook and seam trays light only the triangle. Matches the source frames. |
| 2 | Halo payoff too small | **Yes** | A 44 px crop in a ~440 px box with crisp pixels, so "ZOOMED 10X" is true. It holds on 2:03 with HALO beside the box, and it's the poster. New flaw: the HALO stamp lands at 19.5 s, 0.8 s before "halo" (20.32) and 1.2 s before its chime (20.7). The stamp lands silent and the chime has no stamp. |
| 3 | SFX inaudible | **Yes, with a side effect** | Hits now peak at -3 to -14 dBFS. But the YES crash, pinned at 1.75 s, lands on "6?" (1.72 s) at -3.4 dBFS. That's a hero hit inside a spoken word (LESSONS, Delta batch 2026-11-17). Whisper still hears "6?", so it isn't fatal, but it's a repeat. |
| 4 | Frame 0 still | **Mostly** | The ring is on the dog's face, the push-in is 2.3x, the title is 140 px and centred, and the tray sits at y 1330. But the tray only arrives at 0.45 s, so frame 0 itself is empty brown from y 1080 to 1920 (44 % of the still). |
| 5 | Watch beat | **Yes** | The real 2:00 shot, an edge glow and an arrow sweep. The icon then appears on the same footage. |
| 6 | Means beat | **Yes** | 3.7 s, plain then WITH HALO on "good deed", with NOT EXPLAINED and BEEBOM: GOOD DEED. The redraw still looks clip-art next to the real crop, but it's short now. |
| 7 | One guide | **Yes** | Voice, caption, chip and seo.md all say "one guide". |
| 8 | Composition | **Partly** | The pet beat is full width, the end vote is restacked and the chips are 76 px. The bottom third (y ~1250–1920) is still empty on 0.0, 6.5, 9.3, 10.6, 13.5, 16.0 and 22.5 s. |
| 9 | Poster | **Yes** | The 10x halo crop under the hook title. A strong still. |

### Scores
| # | Criterion | Score | Why |
|---|---|---|---|
| 1 | Hook | 7.0 | The rule passes: exact search phrase, YES by 1.75 s, motion 1.04 over 0–3 s. As a still, frame 0 is a dark card with a small dog face and 44 % empty frame below it. The tray and the YES both come later. Better aimed than round 1, but not yet a thumb-stopper. |
| 2 | Retention | 7.5 | A visible change at least every ~1.5 s. Re-hooks at 3.0 (YES, ticket), 8.3 (real HUD), 15.8 ("watch the right edge" on real footage) and 18.2–20.5 (10x reveal). The round-1 dead stretches are gone. The softest spot is 21.5–23.3: a static redraw on a dark plate until the halo flip. |
| 3 | Clarity | 8.0 | One idea, one read at a time. The menu now says what the screen shows. A 14-year-old gets it: yes, you can, and a smiley with a halo pops up. |
| 4 | Truth | **8.5** | Every voiced and on-screen claim matches the source frames, Rockstar's page or Beebom. Base 9.0, minus 0.5 for the end plate (25.15–27.9 s): the haloed redraw sits exactly on Jason's head (EL 45.5–49.5, Jason and Lucia at a door). It reads as "Jason gets a halo" or "he's the good guy", which BRIEF says the film never claims (that the halo is a reward or changes anything). The plate is dimmed, so it isn't foreground, but the placement makes the point anyway. "Jason" itself comes from appearance plus Gfinity, not a Rockstar caption. That's acceptable, and it's noted in BRIEF. |
| 5 | Motion and design craft | 7.0 | The paper button tiles are still the native move, and the real HUD crops and the crisp 10x box are the best craft in the Delta batch. Against that: the bottom third is empty on most beats (see fix 8 above). The zoom box half covers the clip card's bottom-right corner and credit strip. The HALO stamp is out of sync with its word and its chime. The "+ HALO" chip at 23.5 s is small. |
| 6 | Voice and sound | 6.5 | Ming James is clear (WER 0 in the mix), the hook is the first words and there's no music bed. The hits now land: the -10 to -14 dBFS target is met and beaten. Base 7.5, minus 1 for the LESSONS repeat: the YES crash (-3.4 dBFS) is inside the word "6?". |
| 7 | Loop and ending | 8.0 | "So would you pet him, or scold him?" leads straight back into "PET THE DOG?", and the seam rebuilds the frame-0 card and tray (28.1 s). |
| 8 | Shareability | 7.5 | The 10x pixel smiley growing a halo is now a screenshot-able image, and it's the poster. "PET OR SCOLD?" is a good comment vote. |

**Overall: (7.0 + 7.5 + 8.0 + 8.5 + 7.0 + 6.5 + 8.0 + 7.5) / 8 = 7.5.** Gate: overall ≥ 7.0 ✓ and Truth ≥ 8.5 ✓, so it **passes**. The verdict is **fix then post** (7.0–7.9). Truth sits exactly on the line, so fix 1 below should go in before posting.

### Fixes, ranked by impact
1. **25.15–27.9 s, end plate (Truth, keeps the gate safe).** The haloed redraw sits on Jason's head on the pf plate (EL 45.5–49.5).
   - Swap pf for a plate with no person centred behind the redraw, such as EL 124.0–128.0 or the room wall from 128.2–132.2.
   - Or shift the plate so no head is within 200 px of the redraw (redraw centre ≈ x 540, y 380), and dim it to ≥ 60 %.
2. **1.72 s, YES crash inside "6?" (Voice and sound, LESSONS repeat).**
   - Start the hook line at 0.0 s instead of 0.12 s, so "6?" ends at about 2.0 s.
   - Land the YES stamp at 1.95 s with its crash on 2.02 s, in the gap after "6?". That still puts the payoff on screen by 2.0 s.
   - Or keep the stamp at 1.75 s silent and put the crash at 2.12 s, on the press-wipe.
3. **19.5 s, HALO stamp early and silent (Craft and Sound).**
   - Hold the zoom box on the plain smiley (source 121.6 s) until "then" (19.66 s). Then play 122.1→123.0 so the halo draws over 19.7–20.3 s.
   - Land the HALO stamp and the chime together at about 20.35 s, on the word "halo".
   - Today the halo draws, then the stamp lands silent, and the chime comes 1.2 s later.
4. **0.0 s, frame 0 lower half empty (Hook).**
   - Put the four-tile tray on frame 0 (not from 0.45 s) at y 1330, triangle unlit.
   - Better: put a dim, out-of-focus enlargement of the dog's face (the same frame, 1.4x, 35 % opacity) under y 1100, so the still fills.
   - Also lift the card's exposure about +15 % (the dog is a dark blob on a phone).
5. **Whole film, bottom third (Craft).**
   - On the walk (6.1–7.85), menu (8.8–12.1), pet (13.1–14.95) and watch (15.9–17.5) beats, move the stamp or tile row down to y 1350–1450, or grow the card to 1000 px wide at y 420–1000. That way nothing leaves y 1250–1450 empty.
   - Keep labels inside the rail (x 90–930, above y 1450).
6. **18.2–21.4 s, zoom box overlapping the clip (Craft).** The 440 px box covers the clip card's bottom-right corner and the end of the credit strip ("AN EXTENDED LOOK" is clipped at 19.5 s).
   - Move the box down 40–60 px so it clears the card's bottom edge (still above y 1450), or end the credit strip at x 620.
7. **21.45–23.3 s, means beat (Retention, raise the wow).**
   - Instead of the static cream redraw, show the real 10x crop (already in hand) shrinking from the halo beat into the top slot, with NOT EXPLAINED stamped across it as a "?" tag.
   - Then cut to the redraw with + HALO on "good deed".
   - This links the payoff image to the explanation beat and removes the clip-art look the redraw still has.
8. **Rockstar foreground 49 % (lint WARN).** No room for any growth. If fix 4 adds footage on frame 0, take 0.3 s back from the walk use (6.1–7.85 → 6.1–7.55) so it stays ≤ 50 %.
9. **Packaging hygiene.**
   - The seo.md alternate title "GTA 6 Gives the Dog Two Menus" is a little loose (the menus are Jason's prompts, not the dog's). Use "GTA 6's Dog Has Two Menus" or drop it.
   - "him" for the dog is a viewer's word, not a claim. Fine.

### Generic or AI-made?
Nothing reads as template work. The paper tiles, ticket, real HUD crops and pixel zoom are specific to this film. The weakest-looking element is still the flat cream smiley redraw (21.5–28 s). Next to the real pixel icon it looks like a stock emoji, which is why fix 7 swaps it for the real crop.
