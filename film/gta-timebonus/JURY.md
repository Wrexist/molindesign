# gta-timebonus — jury

## Round 1 (2026-12-06)

Fresh-eyes jury (did not make the film). Looked at: `out/gta-timebonus-vo.mp4` (byte size differs from the factory copy by container metadata only; 1 fps tiles of both are pixel-identical) at 0.0, 0.5, 1.0, 1.3, 2.0, 2.5, 3.0, 3.5, 5.5, 6.5, 7.0, 8.1, 8.25, 8.4, 8.5, 8.6, 10.0, 11.3, 12.6, 13.8, 15.0, 15.1, 15.4, 16.4, 17.5, 19.0, 20.3, 20.5, 22.0, 23.0, 23.7, 23.95 s, plus `out/check/sheet.jpg`; the source *An Extended Look* (`generic-v4-rk721912-flv-en-us-1080p-mp4/src.mp4`) HUD crop at every frame 1111.20–1114.87 (111 frames) and full frames at 1112.75 and 1113.6; BRIEF.md, TREATMENT.md, vo/script.json, clips.json, out/clips-used.json, out/pace.txt, out/check/*; ebur128 and blackdetect; my own faster-whisper (base.en) transcript of the final mix.

Measured: 24.2 s · pace OK (5 hard cuts, motion 0–1 s 0.22, 0–3 s 0.80, no frozen stretch) · −13.9 LUFS, TP −2.4 dBFS · no black frames · no music bed · transcript matches the script ("GTA 6, why did this clock go up? Extended look, 1831 in, paper targets, 12 of them, and a countdown. The clock runs down to 3369. Then, a hit, time bonus. About 5 seconds back. It happens 3 times in 2 seconds. About 3 seconds of shooting. The clock went from 35 to almost 47. How long could you keep it going?"). Last word ends ~23.2 s; the film ends 24.2 s on the loop seam.

### Hook rule (SAFE-EDIT jury checklist)
- 0.0 s: THE CLOCK WENT UP? (4 words, a question) over the real shot, real HUD clock zoomed below at 00:33.77. Readable sound off. ✓
- 1.0 s: clock ticking down at 0.10× (00:33.69), GTA 6 chip and CLIP credit in. ✓
- 1.27–2.0 s: the real clock flips to 00:38.64, ringed, +4.95 S stamp, TIME BONUS ringed on the footage. Payoff on screen by 2.0 s. ✓
No cap. SAFE-EDIT fail list: no outside footage over 5 s unannotated (every foreground run tagged CLIP / FREEZE / SLOW-MO; source excerpts are 0.09–0.55 s each), no rumor, no leak, no music, every number is in BRIEF.md (but see fix 1 for one derived number that is off). ✓

### Source check (frames read today, HUD crop every frame)
- First HUD frame 1111.300: TARGETS REMAINING 8 / 12, 00:35.12, 00:30.000 + grey disc. ✓ (F2; the beach cut is between 1111.267 and 1111.300.)
- Ticks down 35.12 → 34.59 (1111.833). Count 8 → 7 at **1111.933** with no clock jump (BRIEF says ~1111.85; not on screen, harmless). ✓
- Jump 1: 00:33.69 at 1112.733 → 00:38.64 at 1112.767, count stays 7 / 12. Full frame 1112.75 shows HIT and TIME BONUS beside a target with the red hit marker. ✓
- Jump 2: 00:38.15 at 1113.267 → 00:43.12 at 1113.300, 7 → 6 / 12. Full frame 1113.6: TIME BONUS and TIME BONUS / INSTANT KNOCKDOWN. ✓
- Jump 3: 00:42.02 at 1114.400 → 00:46.98 at 1114.433, 6 → 5 / 12. 00:46.82 at 1114.600. Last frame of the shot 1114.767 (00:46.65); the dirt-bike HUD (LAP, 11 / 12, 00:16.89) is at 1114.800. ✓
- "Three times in two seconds": 1112.75 → 1114.42 = 1.67 s. ✓ "About five seconds": 4.95 / 4.97 / 4.96. ✓ "About three seconds of shooting": 3.3 s. ✓ "From 35 to almost 47": 35.12 → 46.82. ✓
- **"AFTER 3.4 S" (on screen 19.0–21.6 s) is wrong:** 35.12 is frame 1111.300, 46.82 is frame 1114.600: 99 frames = **3.30 s**. A derived number on screen is a fact (LESSONS gta-songs r2).
- **FREEZE · 18:32.77 (10.98–12.37 s) labels the 00:33.69 frame with the next frame's time.** 00:33.69 is 1112.733 = 18:32.73; 18:32.77 is the 00:38.64 frame. The tag that follows reads 18:32.78. Off by one frame, but the freeze tag is the evidence label for the hero beat.
- Rate tags: hook 0.267 s over 2.67 s = 0.10× ✓; course 0.530 s over 3.12 s = 0.17× ✓ (readcheck.txt still lists "0.19×", so it is stale from an earlier timing); jump 0.07× ✓; jump2 0.10× ✓; jump3 0.20× ✓.
- Nothing from "Not claimed" is said or drawn: no "every hit", no "exactly 5", no place/activity/player name, INSTANT KNOCKDOWN and 00:30.000 not explained.

### Scores

| Criterion | Score | Note |
|---|---|---|
| Hook | 7.5 | Rule passes cleanly; the real clock flipping up at 1.27 s is a true sound-off payoff and the zoomed HUD is big. Docked: on frame 0 the footage card is a ~1000×560 window where HIT and TIME BONUS are ~50 px game text, so the "why" is invisible until the ring; motion 0–1 s is only 0.22 (0.10× slow-mo barely moves). |
| Retention | 7.0 | No frozen stretch and two target pulls (8.2 s, 14.7 s) act as re-hooks. Docked: 11.0–14.9 s is one composition for 3.9 s (the clock creeps 38.64 → 38.51, rings and chips add, nothing travels); the source card 2.67–5.07 s is a static sheet for 2.4 s (only the dimmed plate moves); HOW LONG? 21.0–23.9 s is a near-still end card. |
| Clarity | 7.5 | One idea, one read at a time, the WAS 33.69 strike plus +4.95 S makes it obvious. Docked: why a hit adds time is only shown as two tiny game labels; the 00:30.000 row is half-cut at the bottom of the HUD zoom in 5.07–8.19 s, an unexplained number peeking in. |
| Truth | 8.5 | All spoken lines verified against the frames. Docked half a point for two picture labels: AFTER 3.4 S should be 3.3 S, and the FREEZE tag's timecode is the following frame's (18:32.77 instead of 18:32.73). |
| Motion & design craft | 6.5 | Good: a set built for the film (range wall, carrier wire, sandbags, firing line), the target pull with bullet holes is a real native move, the HUD is never redrawn, tags carry computed rates. Docked: the 12 TARGETS chip sits over the 18:31.3 · 0.17× SLOW-MO tag and the top of TARGETS REMAINING (5.5–8.2 s); orphan "IN." on its own caption line (2.67–5.07 s) with blurred in-game sign text from the beach plate showing behind it; the tape scenes (8.2–11.0, 17.0–23.9 s) leave y ≈ 1250–1450 as bare floor (near-repeat of the gta-songs r2 fill lesson); a ghost OUR DRAWING label shows through the frame-0 card in the seam crossfade (23.9 s). |
| Voice & sound | 7.0 | "GTA 6" inside the first second, hook in the first words, no music, WER 0, −13.9 LUFS. Docked: line 2 "Extended Look, eighteen thirty-one in." is the same dry source-citation line juries called flat in gta-roof and gta-slimjim; 0.26 s hitch after "GTA 6," before the question. |
| Loop & ending | 7.5 | "How long could you keep it going?" feeds "why did this clock go up?", and the seam returns to the exact frame-0 shot. The question invites a number in comments. Docked: ~1 s of post-voice tail on a still card. |
| Shareability | 7.0 | The 35.12 → 46.82 "more time than you started with" image is a neat gamer detail. But time-extension targets are familiar from arcade shooters, and the hero proof (HIT / TIME BONUS) is too small to screenshot. |
| **Overall** | **7.3** | (7.5 + 7.0 + 7.5 + 8.5 + 6.5 + 7.0 + 7.5 + 7.0) / 8 = 58.5 / 8 = 7.31 |

**Verdict: PASS on the gate (fix then post).** Overall 7.3 ≥ 7.0 and Truth 8.5 ≥ 8.5, but Truth sits on the line, so fix 1 is required before posting. Same as the last passing Delta film (gta-slimjim r1 7.3 / 8.5); up on the previous factory film (gta-switch r2 6.7 / 7.5, failed).

Footage budget: every fix below keeps Rockstar foreground time at or under the current 49 % (reframes and crops only, no added seconds).

### Fixes, ranked by impact
1. **19.0–21.6 s and 10.98–12.37 s, Truth (required).** Change **AFTER 3.4 S** to **AFTER 3.3 S** (35.12 at 1111.300 → 46.82 at 1114.600 = 99 frames) and log it in BRIEF F7 as derived. Change the freeze tag to **FREEZE · 18:32.73** (the 00:33.69 frame) and the next-frame tag from 18:32.78 to **18:32.77** (the 00:38.64 frame). No footage change. Re-run readcheck afterwards (it still lists the old 0.19× tag).
2. **0.0–2.67 s and 10.98–14.87 s, Hook and Shareability (the wow).** Reframe the jump-1 card as a 2× crop on the action, about x 820–1780, y 380–920 of the source (target, hit marker, HIT, TIME BONUS), so the game's labels read at ~100 px on a 1080-wide frame. Same source frames, same seconds, no extra footage time. On the flip at 1.27 s add a 1.08× punch on the HUD card over 4 frames and a hard tick-up sound ≥ 3 dB under the neighbouring word. That makes the first 1.5 s a screenshot ("HIT → TIME BONUS → 38.64").
3. **5.07–8.19 s, Craft.** Move the 12 TARGETS chip off the HUD text: place it right of the panel above the 8 / 12 box with a 60 px leader, clear of the slow-mo tag (≥ 16 px gap). Either crop the HUD zoom to two rows (TARGETS REMAINING + clock) or open it 50 px so 00:30.000 is wholly in; never half-cut.
4. **11.0–14.9 s, Retention.** Break the 3.9 s single composition: on "about five seconds back" (~13.4 s) slide a cut-out +4.95 piece (our tape style, ≥ 300 px travel) from the clock zoom down into the empty band at y 1250–1430 and drop it onto a mini tape. All ours, fills the lower band, gives the beat a moving landing.
5. **2.67–5.07 s, Craft + Retention.** Set the caption on two balanced lines ("EXTENDED LOOK," / "18:31 IN.") instead of the orphan "IN.". Swing the hanging sheet on its clips (±3°, damped over 1.2 s) and push 1.0 → 1.06×. Dim/blur the beach plate a further 15 % so the in-game sign text behind the caption stops reading.
6. **8.2–11.0 s and 17.0–23.9 s, Craft (fill).** Lower the time tape and ruler ~150 px (to y ≈ 1300–1420) and scale the big number to match, so the lower band holds the tape instead of bare floor; keep everything above y 1450 and left of x 930.
7. **2.75 s, Voice.** Replace "Extended Look, eighteen thirty-one in." with a line that carries a stake and still cites, e.g. "Rockstar's own Extended Look. Watch the clock." (same 2.3 s slot; keep the 18:31 sheet on screen as the citation).
8. **21.6–24.2 s, Loop.** Trim the still tail so the seam starts ≤ 0.5 s after "going?" (LESSONS wifi r2), let the dashed "?" pieces keep sliding until the seam, and hide the OUR DRAWING label 0.2 s before the crossfade so it doesn't ghost through the frame-0 card.

### Generic or AI-made?
Nothing reads as AI-made. The range set and the paper target pull read hand-built; the HUD is the real one. The only template-ish part is the repeated "caption bar on top, window in middle, empty floor below" layout on the tape scenes (fix 6).
