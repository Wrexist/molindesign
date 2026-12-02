# Jury r3: gta-london ("GTA Went to London Once")

Fresh-eyes jury, 2026-12-02. I did not make this film. Film: `out/gta-london-vo.mp4` (29.9 s, 1080x1920, 30 fps, 11.7 MB). I pulled my own frames every 0.5 s from 0.0 to 29.85 s (`/tmp/claude-0/jury-r3/`), single frames at 22.70–23.30 s, and checked `out/poster.jpg`.

**Measurements**
- Loudness: -14.1 LUFS, true peak -2.6 dBFS, LRA 2.8 LU. No black stretches, no music bed.
- pacecheck: OK, 0 hard cuts, motion 0–1 s 1.21 and 0–3 s 1.38, no frozen stretches. My own frame-difference scan found low-motion stretches (mean diff 0.8–2.2, only grain and pulse) at 5.5–7.0, 8.8–10.3 and 26.9–28.0 s.
- Sound: I compared the 0.1 s RMS of the voice-only track and the SFX score (`out/mix.wav`) against the final mix. Only **two** hits can be heard in the whole film: the card slam at 1.75 s (-20 dB in the mix) and the "?" hit at 11.2 s (-19.5 dB). Both sit in clean voice gaps. Every other bump in the score stays at -40 to -43 dB in the mix, which you can't hear.
- Rail: I pixel-scanned the cream and coral right edges on key frames (results under fix 1).
- In-mix Whisper: `mix.log` reports WER 0.00 on all 10 lines. Whisper isn't installed in this container, so I couldn't re-run it.

**Sources re-opened from the container:** the Lex Fridman #484 transcript, TechRadar (Nov 3 2025), Time Extension (Nov 29 2022) and rockstargames.com/VI.

## Did round 2's fixes land?
1. Quote card hedge and ellipsis: **landed.** The card prints `"…IT JUST FELT LIKE THE GAME WAS SO MUCH ABOUT AMERICA, POSSIBLY FROM AN OUTSIDER'S PERSPECTIVE."`. I checked it character by character against the transcript at 01:02:11 and it matches. The sentence ends at "perspective." in the source, so the closing period is honest.
2. Big Ben at Dundee: **landed.** `DUNDEE` only appears with the red pin at about 22.0 s, and Big Ben is gone by then. London keeps only a small yellow pin at the bottom edge.
3. One-sided vote: **landed.** YES and NO are identical cream pills with coral edges. The bus sits under them and turns, but it doesn't drive toward either pill.
4. Full-bleed map: **not done.** The hard band (y ≈ 700–1450) over flat ink is still the frame for 0–10.5 s, 19–23 s and 27–29.9 s.
5. Spyglass wow: **partly.** The lens is now about 520 px across (x 150–665) and shows a GTA V pedestrian, but its bottom is sliced off flat at y ≈ 1450 (see fix 6).
6. Peel the quote before "He grew up in London" and add a Houser pin: **not done, and it backfired.** The quote card now stays up until 19.9 s, over the London map. The `houser` caption is skipped, and the DAN HOUSER badge leaves at 18.5 s. With the sound off, nothing on screen says "he grew up in London".
7. Frame-0 cleanup: **partly.** The ATLANTIC/USA letters are gone, and the plate is readable (a Liquor Ace store). The bus is still flat and level, with no tilt and no streaks.
8. `SA` crop: **landed.**
9. MADE IN SCOTLAND stamp: **dropped**, and the BRIEF log explains why.
10. GTA 6 plates: **landed.** The neon and curtain plates now read behind the postcard.

## Scores
| # | Criterion | Score | Why |
|---|---|---|---|
| 1 | Hook | 7.0 | Rule passes. Frame 0 is `GTA WENT TO LONDON ONCE` (5 words, about 110 px cream caps), and `GTA: LONDON 1969` is fully readable at 2.0 s. Motion 0–3 s is 1.38. As a still it's still average: a flat icon bus on a pale band, about 330 px of empty ink above the title and 490 px below the band. The bus doesn't look like it's leaving anything at 0.0 s. |
| 2 | Retention | 7.0 | There's a new beat about every 2–3 s: card slam 2.0, FREE tag 4.5, card tear 8.5, ? 11.0, badge 11.4, quote 13.4, lens 15.6, London map 18.6, Dundee pin 22.0, postcard 23.0, vote 26.6 s. Three low-motion stretches of 1.1–1.5 s run under the voice (5.5–7.0 "London, 1961 / After that", 8.8–10.3 "no main GTA left America", 26.9–28.0 the vote), and one sits right after the 5 s drop-off. The quote card is the hero for 6.5 s (13.4–19.9). |
| 3 | Clarity | 7.0 | London and Scotland are now separate places, which is a real gain. With the sound off, though, the first half of the twist is gone. From 18.6 to 20.2 s the screen shows the quote card about America over a map labelled LONDON, with no caption and no Houser name, so a viewer reads "London" as part of the quote's context, not as "the man who said it grew up here". At 21.0–21.8 s a `DMA DESIGN` chip floats above the band with its leader line pointing at empty sea until the Dundee pin drops. |
| 4 | Truth | **8.5** | Every spoken and printed fact checks out against the sources (list below), and the quote card is now verbatim. It loses half a point for one picture slip: the `DMA DESIGN` chip and its leader line are still on screen while the GTA 6 postcard slides in under them (frames 688–690, 22.93–23.00 s). The leader line points straight at the `GTA 6` stamp. It's 3 motion-blurred frames, but the brief's open question 4 says no studio label on a GTA 6 frame, and `whatif-password` r2 was flagged for 3 frames of a state mismatch. The partial quote (13.4–15.6 s, see fix 8) is noted, not docked. |
| 5 | Motion and design craft | 5.0 | Base 7.0: the ticket card, FREE tag, postcard and the neutral pills are good paper props, and the plates now read. **-1 for a repeated rail breach**, after r2 wrote "every prop inside x 90–930". The quote card's cream reaches x 957–959 from 13.5 to 19.9 s (6.4 s). The London ticket's coral edge reaches x 939 and the FREE tag x 944 at 3–8 s. The postcard reaches x 936–947 at 24–26.5 s. The compass rose at 1.5 s sits at about x 1004, and the poster's bus at about x 1000 (repeats gps r1–r2, gta-songs, gta-lucia). **-1 for repeating gta-kalaga r2**: the hard band over flat ink, which r2 also flagged (fix 4). Other problems: the lens circle is cut flat at y 1450 (17–18.5 s), and the bus, mic and CD case are still icon-kit flat. |
| 6 | Voice and sound | 6.0 | The hook is the first words, the mix is clean (-14.1 LUFS, WER 0 in mix.log), and there's no music. But only 2 hits are audible in 30 s. The FREE tag slap, the card tear, the badge, the spyglass, the map wipe, the Dundee pin, the postcard, the VICE CITY stamp and the vote pills are all silent, even though there are voice gaps of 0.35–0.6 s at 3.7–4.3, 15.1–15.7, 18.3–18.7, 19.7–20.4, 22.6–23.2, 26.2–26.85 and 28.9–29.9 s. **-1 for a repeated lesson**: the native move (the bus crossing) has no sound (gta-vicecity r1, "the native move needs its own sound"; gta-songs r2). Ming's "Why?" and "What about GTA 6?" are still flat. |
| 7 | Loop and ending | 7.5 | The vote is neutral now. "Should GTA ever go back to London?" invites a one-word answer, and the last frame returns to the frame-0 title over the bus. There's a small jump at the seam: the US plate is a red convertible at 29.9 s and the Liquor Ace store at 0.0 s. The end pills and bus barely move for 1.1 s (26.9–28.0 s). |
| 8 | Shareability | 6.5 | The DM-able idea is that the most American series was co-founded by a Londoner and first made in Scotland. No frame carries it, though: Houser's name and "London" never share a frame. The best screenshot is the 17.5 s quote card plus lens (verbatim, named, dated), but the lens is sliced off and dark. |

**Overall: 6.8 (54.5 / 8). Truth 8.5. Verdict: don't post.** Truth now passes its gate (8.5), but overall stays under 7.0. Earlier rounds: r1 6.5 / Truth 7.0, r2 6.8 / Truth 7.5, r3 6.8 / Truth 8.5. Truth climbed each round, but the overall is flat across rounds 2 and 3. Every fix landed, and each round's points were lost to repeat craft and sound lessons (the rail, the band and silent props). These fixes are all mechanical, so per LESSONS ("a rising round 2 with mechanical misses is the case for asking Isac"; three flat rounds point to the ceiling), a 4th round should be limited to fixes 1–6 and nothing new. Otherwise park the film.

## Truth check (claim by claim, sources re-opened 2026-12-02)
- "GTA went to London once." / `GTA: LONDON 1969` / `MISSION PACK` / `1999 · PC + PS1`: Time Extension says "in April 1999, Rockstar Games … publishing Grand Theft Auto London: 1969 simultaneously across both PC and PlayStation". Houser 01:02:11 says "As the first mission pack ever for PlayStation 1". OK. (London 1961's Manchester deathmatch map doesn't break "went to London once".)
- "Then a free add-on: London 1961." / `FREE · PC · 1999` / `ADD-ON`: Time Extension says "In July 1999, a freeware prequel called GTA: London 1961 was released for PC". OK.
- "After that, no main GTA left America." + `MAIN SERIES`: Time Extension says it "would mark the last game to take place outside of America, with the series returning to the states in GTA 2 and sticking with it ever since". The chip scopes around Cayo Perico (F9). OK.
- "Rockstar co-founder Dan Houser said the game felt so much about America." / "Possibly, he said, from an outsider's perspective.": the transcript says "It just felt like the game was so much about America, possibly from an outsider's perspective." TechRadar prints the same words and calls him "Rockstar Games co-founder". OK.
- **Quote card:** `"…IT JUST FELT LIKE THE GAME WAS SO MUCH ABOUT AMERICA, POSSIBLY FROM AN OUTSIDER'S PERSPECTIVE."` is verbatim. The leading "…" marks the cut before "It", and the sentence really ends at "perspective." OK. `LEX FRIDMAN PODCAST · 2025` is OK (episode Oct 31 2025; TechRadar dated 2025-11-03).
- "He grew up in London.": the transcript at 02:27:14 says "I was a kid in the Cold War in London". OK.
- "And the first GTA was made in Scotland." + `DMA DESIGN` + Dundee pin: Time Extension says "the game's original developer DMA Design was busy developing its sequel Grand Theft Auto 2 in Dundee". Game Developer 2011 (BRIEF F5) covers DMA making the original. OK.
- "What about GTA 6? Vice City, USA." + `GTA 6` + `2026` postmark: the rockstargames.com/VI meta description is "Vice City, USA. … the sunniest place in America … the state of Leonida", and the page shows a "Grand Theft Auto 6 Out Now" banner. OK.
- **FLAG:** the `DMA DESIGN` chip and leader line sit over the incoming GTA 6 postcard for 22.93–23.00 s (3 frames). -0.5.
- Plates and clips (from `out/clips-used.json` and the frames): all official Rockstar video, muted, credited on screen, each use under 5 s. Plates are dimmed 35–55 % under our graphics. The lens clip (3.2 s, foreground) is annotated by our spyglass. No Rockstar logo, no trailer audio. Real footage is about 15.6 s of 29.9 s (52 %), under the 85 % cap.

## Fixes, ranked by impact
1. **Rail (Craft +1). 13.4–19.9 s, 3–8 s, 23–26.9 s, 1.5 s, poster.**
   - Shrink the quote card from x 160–959 to x 150–920 (64 px type still fits 5 lines at that width).
   - Pull the London ticket and FREE tag 15 px left (they reach 939 and 944).
   - Pull the postcard in from 947 to ≤ 925.
   - Drop the compass rose or move it inside x 930.
   - Re-pick the poster so the bus ends at ≤ 930.
   - Pixel-scan every rendered frame, not stills (gta-lucia lesson).
2. **Sound on the props (Voice +1).** Put short paper and pin hits in the existing voice gaps, about −18 dB RMS with a 1–3 kHz layer:
   - FREE tag slap at 3.75 s
   - lens extend whoosh at 15.2 s
   - map wipe at 18.35 s
   - pin drop at 19.8 s (London) and in the 22.6–23.1 s gap (postcard slap)
   - VICE CITY stamp at 24.55 s
   - vote pills pop at 26.3 s
   - a bus engine rev under the loop at 29.0–29.8 s, so the native move finally has a sound

   Gate them on `vo/vad.js` with a 0.15 s margin.
3. **Twist with the sound off (Clarity +0.5, Share +0.5). 18.6–20.2 s.** Peel the quote card off under the map wipe (by 18.6 s). On "London" (about 19.6 s), drop a coral pin with a ≥ 48 px chip `DAN HOUSER · GREW UP HERE` beside Big Ben. That is the DM-able frame: Houser's name and London together.
4. **Band window (Craft +1). 0–10.5, 19–23 and 27–29.9 s.** Bleed the map paper texture to the full 1080x1920 frame (texture only outside x 90–930) and set the title and captions on a paper strip. This also fills the 490 px dead ink under the band on frame 0.
5. **DMA chip over GTA 6 (Truth +0.5). 22.87–23.00 s.** Fade the `DMA DESIGN` chip and its leader line out by 22.70 s, before the postcard's first frame. Check frames 685–692 one by one.
6. **Wow and screenshot frame, 15.6–18.5 s.** Move the spyglass up so the whole lens circle sits inside y 980–1440 (centre y about 1210, radius 230), or shrink the quote card to 3 lines while the lens is up. The circle must never be sliced by the band edge. Hold the lens still for 1.2 s on a bright GTA V daylight street (a sunnier range than the grey underpass), and pick the poster here.
7. **Still stretches (Retention). 5.5–7.0, 8.8–10.3, 26.9–28.0 s.**
   - Roll the bus 120 px along the dashed route on "London, 1961".
   - Slam `MAIN SERIES` at 9.0 s while the bus rolls west 200 px.
   - At the vote, have the bus turn at 27.3 s instead of 28.4 s and let the pills breathe ±6 %.
8. **Partial quote state, 13.4–15.6 s.** For 2.2 s the card shows `"…IT JUST FELT LIKE THE GAME WAS SO MUCH ABOUT AMERICA,` with an open quote. Add a trailing `…` while it is partial, or reveal the full card at 15.7 s in one go (memory r1, voiceclone r1: cut quotes get "…" every time).
9. **Frame 0 (Hook).** Tilt the bus 8° nose-up with 2–3 coral speed streaks behind it so 0.0 s already reads as "leaving". Pull the title down 120 px so the ink gap above it isn't 330 px.
10. **Housekeeping.**
    - The upload is 11.7 MB, over the 9.5 MB cap in LESSONS (the PC upload tool re-compresses above 10 MB). Lower the x264 bitrate to land at about 9 MB and re-run pacecheck on that re-encode (gta-name lesson).
    - The `ROCKSTAR CO-FOUNDER` badge is blank for 11.4–12.4 s, which reads as a placeholder. Print `DAN HOUSER` with the badge, or slide the badge in on "Dan".

## Generic or AI-made tells
- The flat icon-kit props (the double-decker, the podcast mic, the CD case, Big Ben with Parliament) have the same stroke weight and soft shadow, with no cut-paper edge. The ticket, FREE tag and postcard are the only props that look made by hand.
- The pale band over flat ink is the "small window" template LESSONS has now flagged for Delta eight times.
- Chips on nearly every beat (`MISSION PACK`, `ADD-ON`, `MAIN SERIES`, `ROCKSTAR CO-FOUNDER`, `DMA DESIGN`, `GTA 6`, `YES`/`NO`) still read as a system, not a choice.
- The nearly silent prop layer (two hits in 30 s) makes the film feel like an animated slideshow under a voice.
