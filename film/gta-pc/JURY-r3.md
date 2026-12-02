# Jury r3: gta-pc "Will GTA 6 come to PC?" (fresh eyes, 2026-12-02)

Film judged: `film/gta-pc/out/gta-pc-vo.mp4` (1080x1920, 30 fps, 39.07 s, 19.4 MB). This is the 2026-12-02 rebuild with the paper day calendars. My own frames are every 0.5 s plus full-size frames at 0.0, 2.0, 7.0, 11.5, 23.0, 28.5, 31.5 and 37.5 s, in `/tmp/claude-0/jury-gta-pc/`. Audio: ebur128 on the mix, plus a 100 ms RMS/peak envelope of the mix against `gta-pc-voice-only.mp4`. I re-ran pacecheck myself.

## Measurements
- Loudness: -13.9 LUFS integrated, true peak -2.6 dBTP, LRA 3.9 LU. No black frames.
- Pace (re-run): 0 hard cuts. Motion 0-1 s is 0.681, 0-3 s is 0.721, median 0.675. Still frames 2.0 %, no frozen stretch.
- Voice: first word at 0.30 s, last word ends 36.38 s. The tail is room tone (about -55 dB RMS) with one hit at 38.6 s. That leaves **2.7 s with no voice at the end**.
- Gaps between lines: 2.9-3.8, 7.1-8.0, 9.9-10.7, 13.6-14.4, 17.8-18.3, 22.1-23.2, 25.7-26.4, 28.2-28.5, 29.3-29.8 and 33.1-33.6 s. Every planned hit sits in a gap: 3.0/3.3, 7.2-7.5, 10.1, 13.8, 17.9-18.1, 22.2 and 22.7, 25.8, 29.5, 33.2-33.4 and 38.6 s. Hit peaks are -5.5 to -17 dBFS against voice peaks around -1.5 dBFS, so each one is audible and stays at least 3 dB under the voice. In-mix Whisper heard 10/10 lines (mix.log).
- Footage: about 83 % of the runtime (0-11.0, 14.3-26.4 and 29.75-39.1 s). Every range is under 5 s, every source is official Rockstar (Trailer 2, the Launch Trailer and the GTA V Gameplay Video 2013), every clip is muted and every one is credited on screen. The foreground clips are 0-3.7 s and 33.55-36.31 s, both under our platform stack. This passes SAFE-EDIT rules 3, 7 and 11. There is no trailer or radio music, no leak and no ending.
- Frame-0 hook rule: **PASS.** Frame 0 shows "GTA 6 / PS5 ✓ / XBOX ✓ / PC ?", which is 5 words and readable with the sound off. NOT LISTED stamps the PC slot at 1.77 s, so the payoff is on screen at 2.0 s.

## Truth check (every number on screen against BRIEF.md §3, recomputed)
| On screen | Source | Check |
|---|---|---|
| PS5 / XBOX SERIES X\|S, PC not listed; OUT NOW · NOV 19, 2026; READ 2 DEC 2026 | Fact 1, log 2026-12-02 re-curl | ✓ |
| GTA 3 · 210 DAYS | Fact 3 (23 Oct 2001 → 21 May 2002) | ✓ 210 |
| VICE CITY · 196 DAYS | Fact 4 | ✓ 196 |
| SAN ANDREAS · 224 DAYS | Fact 5 | ✓ 224 |
| GTA 4 · 217 DAYS | Fact 6 | ✓ 217 |
| 8 MONTHS line; ALL UNDER 8 MONTHS | Facts 3-6 (largest gap 224 d, about 7.4 mo) | ✓ |
| 574 DAYS · GTA 5: ALMOST 19 MONTHS | Fact 7 (17 Sep 2013 → 14 Apr 2015) | ✓ 574 = 18 mo 28 d |
| 2013 PS3 · XBOX 360 / 2014 PS4 · XBOX ONE / 2015 PC | Facts 7, 8 | ✓ (PS4/One at day 427) |
| RED DEAD 2 · 2018 · 375 DAYS, 1 YEAR tick, JUST OVER A YEAR | Fact 9 | ✓ 375 |
| "ROCKSTAR ALWAYS STARTS ON CONSOLE…" · ZELNICK · TO BLOOMBERG · VIA VGC, MAY 2026 | Fact 2 | ✓ cut marked with "…", no highlight on "always" |
| IF LIKE GTA 5: JUNE 2028? · OUR MATH | Fact 11 (Nov 19 2026 + 574 d = 15 Jun 2028) | ✓ labeled as our math, but small (see fix 5) |
| NO PC DATE | Fact 10 | ✓ sits on our GTA 6 row, not inside the Rockstar card |

Nothing we draw shows GTA 6 running on a PC. There is no monitor or tower, and the PC slot is always empty, a question mark or NOT LISTED. The re-created page card carries a RE-CREATED tag and holds only the two real platform rows. Our NOT LISTED stamp sits outside the card. Remaining Truth nits: the pink "2" badge inside the re-created card is our device inside Rockstar's text. The projection chip has roughly 28 px caps and the voice never says "our math". The RDR 2 chip stays up under the GTA 6 row during the "none" beat (fix 5).

## Scores
| # | Dimension | Score | Why |
|---|---|---|---|
| 1 | Hook | 7.5 | The frame-0 rule passes, motion is strong (0.72 over 0-3 s) and the stake is clear. The plate is dim and dark, so frame 0 as a still is mostly a word stack over murk. The PC ? slot is the only conflict cue. |
| 2 | Retention | 6.5 | Ten gaps of 0.5-1.1 s make the voice stop and start. The quote card holds 10.0-13.6 s on flat ink with the rolls hidden. The end has a dead 2.7 s tail. The re-hooks land well (574 DAYS at 22.5 s, NO PC DATE at 31.5 s). |
| 3 | Clarity | 7.5 | One idea, said plainly, and the four short strips against the long one read at a glance. Minus: in the poster pull-back at 23.0 s the row names are ghosted, so only "· 210 DAYS" and similar show. The 8-month dashed line is orphaned at 28-33 s. The rolls read as pills. |
| 4 | Truth | 8.5 | Every number checks to the day. The projection is labeled. Docked half a point for the ≈28 px OUR MATH chip (no voice scope) with the stale RDR 2 chip beside it under the GTA 6 row, and our pink "2" badge inside the re-created Rockstar card. |
| 5 | Motion and design craft | 6.0 | The paper calendars (one tile per day, to scale at about 1.46 px/day) are the best Delta prop yet. Docked a full point because a LESSONS mistake repeats (gta-songs, gta-lucia, gta-kalaga): the GTA 5 and RDR 2 strips run past x 930 to the frame edge at 20.4-21.2 s and 27.8-33.5 s. Also: the progress bar at y 225 cuts through the top line of every three-line caption (10.7-13.6, 23.2-26.4, 29.8-33.6 s), captions sit in the top 300 px, the dashed line crosses the caption, a ghost glyph shows top-left (x 100-280, y 150-260) at 0-3.5 s and 38.5-39 s, rolls overlap the clip credit at 14.5-17.5 s, and the GTA V plate shows a burned-in subtitle at about 18.5 s. |
| 6 | Voice and sound | 7.0 | "GTA 6" is the first words, Whisper heard 10/10 lines, and every hit sits in a real gap at audible levels. The written pauses make the read feel stepped. The rolls unroll (14.4-17.7 s) under the voice with no sound. |
| 7 | Loop and ending | 6.5 | The picture loops cleanly (39.0 s returns to the frame-0 layout) and "wait, or buy a console?" leads back into "GTA 6 is out. Not on PC." Docked a full point for a repeated LESSONS mistake (wifi r2): the film ends 2.7 s after the last word, not within 0.5 s. |
| 8 | Shareability | 6.5 | "574 days, after two console generations" is a good DM line, and the 2013/2014/2015 chips sell it. The topic is old news to most PC players, and nobody screenshots the calendars at pill size. |

**Overall: 7.0 / 10** (mean 56/8 = 7.00). **Truth: 8.5 / 10.**

**Verdict: fix then post.** The film clears the gate at exactly the line (7.0 / Truth 8.5) with nothing to spare. Do the mechanical fixes 1-5 before posting; no new beats (LESSONS math r2). For context, this is 0.3 above this film's previous best (7.0 / 8.0 in the Oct r2; 6.7 / 8.0 in the Nov r2) and level with the recent Delta films (6.7-7.2).

## Fixes, ranked by impact
1. **36.38-39.07 s, dead tail (Loop, Retention).** The last word ends at 36.38 s and 2.7 s of room tone over a static vote card follows. This repeats LESSONS wifi r2. Set `dur` to about 36.9 s, so the frame-0 layout returns within 0.5 s of "console?". Keep the 38.6 s hit, moved to about 36.6 s.
2. **20.4-21.2 s and 27.8-33.5 s, rail breach (Craft).** The GTA 5 and RDR 2 strips run to x 1080 under the push-in, under TikTok's buttons. This repeats gta-songs, gta-lucia and gta-kalaga. Either limit the push so each strip's visible end stays at or under x 920, or end the strips at x 900 with a torn paper edge. Pixel-scan every rendered frame for anything non-plate past x 930.
3. **10.7-13.6, 23.2-26.4 and 29.8-33.6 s, progress bar cutting the captions (Craft).** The y 225 progress line strikes through the first line of every three-line caption, and those captions start above y 300 (the top-bar zone). Move the caption block's top to y ≥ 300, or hold captions to two lines ("Take-Two's boss: / always console first" style). Hide the bar while a three-line caption is up.
4. **27.8-33.5 s, orphaned 8-MONTHS line (Clarity, Craft).** The orange dashed line runs from y 0 through the caption and behind the GTA 5 strip after its label and the short rows have scrolled away. Clip it to the four short rows and fade it with its label when the camera leaves them, at about 27.5 s.
5. **29.8-33.6 s, plus 4.0-8.0 s, Truth tidy.**
   - (a) Peel the RDR 2: JUST OVER A YEAR chip under the pan to GTA 6 (about 29.8 s), so nothing but NO PC DATE and the projection sits under the GTA 6 row.
   - (b) Raise the projection chip to ≥ 40 px caps, keeping "?" and "OUR MATH" in the same chip. Keep it cream and smaller than NO PC DATE.
   - (c) Take the pink "2" badge out of the re-created Rockstar card. The caption "lists two" already says it, and our accent inside Rockstar's text breaks the gta-pc r1/r2 rule.
6. **11.0-19.0 s and 28-33 s, raise the wow (Craft, Share).** The paper rolls render as 35-95 px pills (the GTA 6 "roll" at 31.5 s is a 95 px capsule). Draw them as paper rolls: a visible spiral end at ≥ 70 px diameter, a curl where the strip leaves the roll, and a soft shadow. Scale the GTA 6 roll to ≥ 220 px when the camera lands on it at about 30 s, so NO PC DATE stamps a real object. This resizes props that are already there; it adds no beat.
7. **22.1-23.2 s, hero pause and poster (Clarity).** During the pull-back the row names (GTA 3, VICE CITY, SAN ANDREAS, GTA 4, GTA 5 · 2013) ghost out, so only "· 210 DAYS" and similar show (frame 23.0). This is the 1.1 s silent hero hold, the most screenshotted moment. Keep every label at full opacity through the pull-back and hold the landed layout still for ≥ 1.0 s (LESSONS phonephoto r2).
8. **10.0-13.6 s, quote hold (Retention).** The card is up 0.7 s before "Take-Two's boss" and then holds about 3 s on flat ink, with the roll labels cut to "V / S / G / G" under it. Slide it in on "boss" (10.7 s), give it a slow 1.00 → 1.08 push, and keep the roll labels visible to its left (card x ≥ 200).
9. **Whole film, voice rhythm (Retention, Voice).** Cut the gaps with no hit to ≤ 0.45 s: 9.9-10.7, 13.6-14.4 and 25.7-26.4 s. Keep the hook gap and the hero gap at 22.1-23.2 s. This saves about 1.2 s; with fix 1 the film lands near 35 s.
10. **Delivery: 19.4 MB file.** The PC upload path caps at 10 MB (LESSONS whatif-password). Re-encode at about 1.8 Mbps video and 128 kbps audio to land near 9 MB, then recheck the tile grid for banding at 540 px.
11. **Small polish.**
    - Remove the faint ghost glyph top-left (x 100-280, y 150-260) at 0-3.5 s and 38.5-39 s.
    - Trim the GTA V Gameplay plate so its burned-in subtitle at about 18.4-18.7 s doesn't show, or start the range 0.4 s later.
    - Keep the short rolls clear of the clip credit at 14.5-17.5 s.
    - The poster band "GTA 5 MADE PC WAIT 574 DAYS" says the game made the wait. "PC WAITED 574 DAYS FOR GTA 5" is exact, and the band (x 48-972) should sit inside the rail.

## Looks generic or AI-made?
The day calendars no longer read as a template. The tile grid, the month notches and the strips unrolling off their rolls feel made by hand. What still reads as an infographic template is the flat ink stage from 26.4 to 29.7 s, and the stacked caption-on-top, chart-below layout every scene uses. The captions are the same centred three-line white block in every beat. No AI imagery or morphing anywhere.
