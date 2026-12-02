# gta-online, jury round 3 (revival, fresh eyes, 2026-12-02)

File judged: `/mnt/project-files/factory/gta-online/gta-online-vo-upload.mp4` (1080x1920, 30 fps, 39.51 s, H.264 + AAC). I also looked at `poster.jpg` in the same folder. I graded this cut cold, then compared it with JURY.md (r1 6.8 / T 8.5) and JURY-r2.md (r2 6.7 / T 8.5).

How I judged it:
- A 2 fps contact sheet of the whole film, and full frames at 0.0, 1.0, 2.0, 2.5, 10.5, 12.8, 14.5, 15.15, 17.5, 23.6, 24.3, 25.2, 29.4, 32.5, 36.5 and 39.45 s.
- 10 fps strips over 14.8–15.7 s (plate exit), 15.9–17.2 s ("Day one?"), 24.6–25.2 s (the unplug and slide) and 25.0–25.9 s (the year card). A 2 fps strip over 29.3–35.3 s (Zelnick).
- A picture-change profile in 0.5 s windows (10 fps, grey, mean absolute frame difference at 270x480).
- A pixel scan of the x 90–930 rail on every frame at 10 fps, and at 30 fps over 24.6–25.4 s. Rule: brightness > 200, at least 4 px per column, y 250–1450.
- My own faster-whisper small.en pass on the upload, with word times.
- The SFX residual: the upload minus `out/gta-online-voice-only.mp4` (same render, 02:04 UTC). Lag 48 samples, gain 0.99, 0.9 % residual energy. I compared each hit with the voice peak within ±1 s; spikes on plosives ("twenty", "GTA") are codec phase and not hits.
- ebur128, blackdetect, `film/tools/pacecheck.py` and `clipkit.py lint`.
- BRIEF.md (facts, sources and the r3 log), vo/script.json, seo.md, clips.json, out/clips-used.json, film.js (plate code), SAFE-EDIT.md and LESSONS.md (Delta sections).

Measured:
- Loudness −14.1 LUFS, true peak −2.3 dBTP, LRA 4.1. No black frames.
- Pacecheck on the upload: 0 hard cuts; motion 0.713 over 0–1 s and 0.385 over 0–3 s; median 0.278; 6.2 % still; "no frozen stretches, opening moves".
- Clip lint: 4 uses; Rockstar foreground 0 %, creator 0 %, background plates 14 %, real footage 14 %. **ok.** Plates are dimmed 50 % (`CLIP.plate(..., {dim: .5})`), so they meet rule 11's 35 %. The four ranges are 1.95 / 1.9 / 1.35 / 0.2 s, all under 5 s, none reused. The `jetski` use is a 0.2 s (6-frame) crossfade flash.
- Whisper heard all 10 lines word for word ("TakeTwo's" at 30.26 s). "Day one?" comes back as "Day 1," and the end question as "…GTA 6 or GTA Online." with no question mark, the third round running.
- SFX: every real hit is ≥ 7 dB under the voice within ±1 s, so the ≥ 3 dB rule passes. But the hero hits went quiet. The plug pops at 24.08 / 24.22 s are **−19.1 / −15.7 dBFS** (r2: −8.2 / −6.4). The power-down tone is gone by design. The stamp at ~29.1–29.4 s is **−21.8 dBFS**. Year ticks are −19.6 to −23.3 dBFS (r2 about −27).
- Rail: clean through the shelf push (the r2 `XBOX 360` tag poke is fixed). But at **24.77–25.00 s** both old consoles, tags included, slide out through the frame edges: x 0–89 for 3 frames, then x 931–1079 for 4 frames (up to 149 columns outside).
- Change profile (low windows, under about 1.0 on my scale; peaks run 10–23): 1.5 s (0.91), 5.0 s (0.65), 9.0 s (0.97), **10.5–11.5 s** (0.59, 0.55: sky plate), 23.0 s (0.57), 26.5 s (0.67), **33.0–35.0 s** (0.70, 1.85, 0.59, 0.72: four windows in a row, Zelnick's pause), and **36.0–38.5 s** (0.76, 2.68, 0.76, 0.80, 0.79: the vote).

Channel rules (SAFE-EDIT):
- **Pass:**
  - No music.
  - Footage is official only (GTA V Gameplay Video, 2013, rockstargames.com), muted, as dimmed plates under 5 s each.
  - No logo or key art; the consoles are generic.
  - No leak or ending.
  - "AI" appears nowhere.
  - Every number has a source in BRIEF.md (13 marked as derived).
  - GTA is in the first spoken second.
  - seo.md carries the Rockstar clip credit and "Not affiliated".
- **Frame-0 word rule: FAIL, by the letter.** Frame 0 shows the 6-word caption `GTA ONLINE OUTLIVED / ITS LAUNCH CONSOLES.` plus the `PS3` and `XBOX 360` tags: 6 words of sentence, 8 tokens in all. The rules say:
  - video-jury.md: "more than 5 words on frame 0 caps Hook at 6".
  - SAFE-EDIT: "5 words or fewer … and the answer or payoff is on screen by 2.0 s".

  At 2.0 s the frame is the same rack with "OUTLIVED" turned red, so no payoff has landed. r2 let the tags through as object labels, and I keep that reading. But the 6-word sentence alone is over the cap, so **Hook is capped at 6.**

## Scores
| Axis | Score | Why |
|---|---|---|
| Hook | 6.0 | **Capped** (6-word caption; no payoff on screen by 2.0 s). Before the cap it would be about 6.5. GTA is the first word, the search phrase reads at 0.0 s, and the 0–3 s motion is good (0.385). As a still, though, frame 0 is still a tidy, healthy server rack, and nothing in the picture looks old, at risk or ending. r2's fix 7 landed only as a faint irregular flicker on the console power lights, which you can't see on a phone. Nothing on frame 0 is GTA-shaped. The only real GTA picture in the film arrives at 9.8 s. |
| Retention | 6.0 | Re-hooks come regularly: unit slaps at 3–6 s, the plate cut at 9.8 s (the biggest change in the film, 23.1), plate changes at 11.8 / 13.7 / 15.0 s, the red room at 16 s, the 2021 card at 19.5 s, the push, the unplug at 24.3 s, the roll, the stamp, the quote, the tags at 35 s and the loop sweep. The 10.5–14 s hold from r2 is fixed by the plates. Three soft stretches remain: **33.0–35.0 s** (2.0 s with the same six objects after "supporting it.", only LEDs moving); **36.0–38.5 s** (2.5 s on the vote with only karaoke colour changes); **17.5–19.0 s** (1.5 s on the dim room after NBC's strip lands). None is a pacecheck freeze, but the film ends on its two flattest windows in a row, which is right where a Short needs a final re-hook. No repeated LESSONS mistake here. NBC now lands after "Day one?" (strip at about 16.3 s, credit at 16.7 s), not before the question as in r2. It does still arrive 0.8 s before "Lags" (17.12 s), although the log says it lands on "Lags". |
| Clarity | 6.5 | A 14-year-old gets it: rough launch, old versions shut off, still running. "Shaky" replaces "temperamental" in the voice, and the strip keeps Rockstar's word. Three costs. (a) **29.8–35.0 s holds six reads at once:** caption, `GTA ONLINE` plate, `2026`, the `STILL RUNNING / 13 YEARS LATER` stamp, the Zelnick quote, and its three-line credit. The log says "year and stamp leave as he arrives"; on every frame they don't. The quote also slides in at about 29.8 s, 0.45 s before "Take-Two's" (30.26 s), and only about 0.5 s after the stamp lands, so the clean stamp frame lasts about half a second. (b) At 16.5–18.6 s the caption `LAGS AND COMPLETE OUTAGES.` sits directly above NBC's strip "…lags and complete outages.", the same four words twice in 150 px. (c) The launch-day plates (10–15 s) show single-player GTA V (a skyline, a river, the Ponsonbys storefront, a jet ski) under `OCT 1, 2013 / WENT LIVE` with the `GTA ONLINE` plate, so a viewer reads it as GTA Online launch footage. The credit that says otherwise is about 20 px mono (see Truth). |
| Truth | 8.5 | Every spoken line matches BRIEF.md (table below), the chronology is right, and the Zelnick hedge is kept. **r2's fix 8 landed:** when unplugged, the old consoles keep their power lights on and slide sideways, with no sinking and no power-down tone, so the picture no longer says the hardware died. That is the hook's biggest Truth risk addressed. Two new picture risks hold Truth at the bar, not above it. **(1)** The launch-day plates are **GTA V single-player footage (July 2013, before GTA V's own release)** under `GTA ONLINE … WENT LIVE · OCT 1, 2013`. The only label is `CLIP · ROCKSTAR GAMES · GTA V GAMEPLAY VIDEO (2013)` in about 20 px mono, well under the 36 px floor and unreadable on a phone. The BRIEF says it "is never called GTA Online footage", but sound-off, it is: this is the gta-editions r1 lesson ("footage next to a named shop reads as that shop, even with an honest label"). It's the same world GTA Online runs in, so it isn't false, just loose. **(2)** **The poster** (`poster.jpg`) carries the Zelnick quote mid-entrance, cut off at x 930 mid-word ("believe we'l", "support GTA"), with **no owner or credit in the frame**. If that poster is used as the cover, it is an unattributed quote. BRIEF.md's own scope rule says "Every quote carries its owner in the same frame". The consoles now slide fully out of the frame (24.8–25.0 s), which still reads a little as "the consoles are gone", but their lights are on, so I don't dock it. |
| Motion & design craft | 5.5 | Real progress: real GTA footage under our date card for the first time, plates dimmed 50 % with our card on top (a correct rule-11 use); a clean unplug frame (caption, 2021 card and credit gone at "versions."), sparks at both ports; a balanced vote set; the paper closet still reads as hand-made. Flaws: (a) **12.6–15.4 s:** the orange `GTA ONLINE` plate is half-buried under the caption band, with only its top half showing below the newsprint, a new collision. (b) **25.0–25.3 s:** the `2013` year card again slides in under the `GTA ONLINE / KEPT GOING.` caption, the same collision r2's fix 6 named, still there. (c) **15.0–15.2 s:** a 6-frame jet-ski crossfade, a clip used for 0.2 s. (d) The plates are 1280x720 sources blown up about 2.7x to fill 1920 px tall, so they're visibly soft. (e) The plate credit is about 20 px. (f) The bottom 470 px is still the same flat grey slab for 39 s. (g) The poster is mid-transition with a cut-off quote. **−1 for a repeated LESSONS mistake** (gta-lucia / gta-songs: "pixel-scan every rendered frame … shapes too"; kalaga r2: "no shapes or text outside the rail"). Both consoles and their `PS3` / `XBOX 360` tags leave through the frame edges at 24.77–25.00 s, up to 149 columns outside x 90–930. It's an exit, but the rule and the scan don't exempt exits, and r2 docked the same rule for a 6 px poke. |
| Voice & sound | 6.0 | The hook is in the first two words, there is no music, and Whisper hears 10 of 10 lines. Year ticks are now audible (about −20 dBFS, accelerating). But the hero moment lost its sound. With the power-down tone removed (a correct Truth call), the plug pops dropped to −19.1 / −15.7 dBFS, about 9 dB quieter than r2, and the stamp sits at −21.8 dBFS. On a phone the unplug, the film's native move, is near-silent. The end question still lands flat (Whisper writes a period for the third round), and "Day one?" is heard as "Day 1,". **−1 for a repeated LESSONS mistake** (gta-longestwait: hits at −23 to −31 dBFS docked; gta-money/pulled: "the juries mark down … quiet hero sounds"). |
| Loop & ending | 7.5 | The last frame (39.45 s) is frame 0: caption, rack, `PS3` / `XBOX 360` cabled in. "…or GTA Online?" hands into "GTA Online outlived…". r2's fix 9 landed: the `GTA ONLINE` plate and the `NEWER CONSOLES + PC` tag are gone during the vote, and the two tags are identical with only "LONGER?" in red. It's still a little tilted: both options hang on GTA Online's live rack with the newer hardware cabled in. The final 2.5 s are a hold (36.0–38.5 s), so the loop sweep has to carry the whole re-entry. |
| Shareability | 6.0 | `STILL RUNNING / 13 YEARS LATER` is a good screenshot line, and the vote is real comment bait. But the poster, the image that sells the share, is broken: a quote cut mid-word at the rail, no credit, 600 px of empty pegboard on top and a grey slab at the bottom. In the film, the screenshot-worthy frame (stamp alone) lasts about 0.5 s. The one real GTA image (the Ponsonbys street) sits under a date card and isn't a "send this" moment. A generic server rack is still not a GTA image. |

**Overall: 6.5** ((6.0 + 6.0 + 6.5 + 8.5 + 5.5 + 6.0 + 7.5 + 6.0) / 8 = 52.0 / 8 = 6.50, not rounded up).
**Truth: 8.5**

Comparison: r1 6.8 / T 8.5, r2 6.7 (6.75) / T 8.5, r3 6.5 / T 8.5. The revival fixed most of r2's list: NBC is no longer ahead of its question, the shelf-push rail is clean, the date-card hold is filled with plates, the unplug frame is clear, the console truth fix landed, the vote is balanced, "shaky", and the ticks.

Three things pull this score below r2's:
- **Hook cap.** The 6-word frame 0 is unchanged from r2. I read the written ≤ 5-word rule literally, where r2 did not.
- **Two repeated LESSONS mistakes.** The consoles' exit through the rail, and hero SFX that went quiet when the power-down was cut.
- **Fix 5 didn't land.** The log says it did, but the Zelnick beat still holds six reads for 5 s.

This matches LESSONS' standing note on revivals: patching a held graphics-only Delta film adds fixes and new flaws in about equal number. Without the two penalty points this cut would be 6.75, level with r2.

## Verdict: **FAIL / don't post** (overall 6.5 < 7.0; Truth 8.5 meets the bar exactly)
The facts and the voice script are sound, and the Truth fix on the consoles is a real gain. What fails is the picture and the sound on the three moments that matter most:
- frame 0 (over the word cap, no stake drawn);
- the unplug (quiet, then out through the rail);
- the payoff (stamp buried under Zelnick's six-read frame for 5 s).

The poster also needs replacing before any upload.

## Claims checked
| Time (voice) | Voice / screen | Source (BRIEF.md) | Verdict |
|---|---|---|---|
| 0.0 | "GTA Online outlived its launch consoles." | facts 1, 5, 6, 7 | Fair as a figure, scoped by the 2021 card. The picture no longer kills the hardware (lights stay on). OK |
| 3.3 | "Before launch, Rockstar was adding servers around the clock." + "…buy and add more servers…" `ROCKSTAR NEWSWIRE · SEPT 2013` | fact 2 | OK, pre-launch, before the date |
| 7.2 | "It even warned the first days would be shaky." + "…even more temperamental…" | fact 2 | OK. "Shaky" is a fair plain-word gloss, and the strip keeps Rockstar's word. Strips gone before the date card (9.8 s) |
| 10.1 | "October 1st, 2013, it went live on PS3 and Xbox 360." `OCT 1, 2013 / WENT LIVE · PS3 · XBOX 360 / TAKE-TWO` | fact 1 | OK. **Plates under it are GTA V single-player (July 2013), not GTA Online; the credit is ~20 px.** Loose, not false (fix 4) |
| 16.2 | "Day one? Lags and complete outages." NBC strip `NBC NEWS · OCT 1, 2013` | fact 3 | OK, NBC's words, credited, after the question |
| 19.6 | "In 2021, Rockstar shut down the PS3 and Xbox 360 versions." `DEC 16, 2021 / PS3 + XBOX 360 VERSIONS / SHUT DOWN` `ROCKSTAR, JUNE 2021 · VIA VGC` | fact 5 | OK, scoped. The consoles keep their power lights on when unplugged: matches "versions" |
| 25.5 | "GTA Online kept going." `NEWER CONSOLES + PC` | fact 6 | OK |
| 27.6 | "Thirteen years later, it's still running." `SINCE OCT 2013 / 2026`, `STILL RUNNING / 13 YEARS LATER` | fact 7, derived | OK. Oct 2013 → Nov 2026 = 13 whole years. The roll is unlabeled while moving (tag pops on 2026) |
| 30.3 | "Take-Two's boss has every reason to believe they'll keep supporting it." + "…every reason to believe we'll continue to support GTA Online." `STRAUSS ZELNICK · TAKE-TWO CEO · FEB 2026` | fact 8 | OK in the film (hedge kept, red on "believe" is his word, credit in frame, torn off before the vote). **Poster: the same quote without its credit, cut mid-word.** |
| 35.4 | "Which lasts longer? GTA 6, or GTA Online?" | fact 9 | OK, both games exist after Nov 19 2026 |
| seo.md | Title "GTA Online Outlived Its Launch Consoles 😮", description, sources, clip credit | facts 1–9 | OK. Scoped, all sources linked, 13 marked as our arithmetic, Rockstar clip credit and "Not affiliated" present |

## Did the r2 fixes land?
| r2 fix | Status |
|---|---|
| 1 NBC before question | **Landed in part.** After "Day one?" now (about 16.3 s), but 0.8 s before "Lags", not on it as logged |
| 2 Rail at the 1.3x push | **Landed** for the push; **new break**: the consoles slide out through both frame edges at 24.77–25.00 s |
| 3 Fill 10.5–14 s | **Landed** (plates and push); 10.5–11.5 s is still low on the slow sky plate |
| 4 Clean unplug frame | **Landed** visually (caption, card and credit gone, sparks); the sound lost its weight (pops −19 / −16 dBFS) |
| 5 One read at a time in 27.5–33.4 s | **Not landed.** Quote in at 29.8 s (before "Take-Two's"); `2026` and the stamp stay to 35.0 s |
| 6 Collisions | **Not landed** at 25.0–25.3 s (2013 card under caption); new one at 12.6–15.4 s (`GTA ONLINE` plate under caption) |
| 7 Draw the stake on frame 0 | **Barely**: a power-light flicker you can't see on a phone |
| 8 Truth: picture matches "versions" | **Landed** (lights stay on, no sink) |
| 9 Balance the vote | **Landed** |
| 10 Voice and ticks | Ticks and "shaky" **landed**; the end question is still flat |

## Fixes, ranked by impact
1. **0.0–2.0 s: frame 0 to 5 words, and draw the stake (Hook cap lifted, about +1).**
   - Cut the caption to 5 words or fewer with GTA first, e.g. `GTA ONLINE OUTLIVED ITS CONSOLES?`. Not "Own consoles" (r1 docked that); "its consoles" scoped by the tags is fine. Or `GTA ONLINE: 13 YEARS, STILL RUNNING` (6 words, no). Count the tags separately and keep them.
   - The payoff must be on screen by 2.0 s. At 1.2 s slam a small `2013 → 2026` chip, or put the `STILL RUNNING` stamp on the rack for 0.6 s, then peel it.
   - Make the stake visible as a still: open on a dimmed 50 % GTA V plate behind the rack (the one real GTA image you have), or put a `2013` dust layer and visible scuffs on the two consoles.
   - Re-count frame-0 words after any change (gta-editions r2).
2. **Poster (Share, Truth): re-pick it.**
   - Use the 29.3–29.7 s window, where the stamp has landed and no quote is up. Better: hold that frame for 0.8 s in the film (fix 3) and pull the poster from its middle.
   - Never export a frame with a quote that has no credit in frame. Crop the 600 px of empty pegboard top on the cover if the platform allows.
3. **29.3–35.0 s: one read at a time, and kill the 33–35 s hold (Clarity, Retention, Share).**
   - 29.3–30.2 s: caption + `2026` + stamp alone, for at least 0.8 s. This is the screenshot frame.
   - At "Take-Two's" (30.26 s), peel the stamp and the year card up and out in 0.25 s, and only then slide the quote in.
   - In the 1.4 s pause after "supporting it." (33.0 s), tear the quote at 33.1 s and start the vote set immediately (rack fades to 60 %, tags slam at 33.4 / 33.7 s). Don't sit on six objects for 2 s.
   - Target: no 0.5 s window under 1.0 on the change profile from 29 to 35 s.
4. **10–15.2 s: make the footage honest sound-off and bigger (Truth up, Share up).**
   - Raise the plate credit to ≥ 36 px and change it to say what it is: `GTA V GAMEPLAY · ROCKSTAR, 2013` on a navy band at y ≈ 1350.
   - Or move the `GTA ONLINE` plate off the rack in this beat, so the footage reads as "the game it shipped with", not "GTA Online on day one".
   - Drop the 0.2 s jet-ski flash, giving its 6 frames to `street` or the closet.
   - **Wow:** play one plate through a cut-out in the paper date card: a torn hole in the card with the street visible inside, the card's paper edge casting a shadow. It's real GTA framed by our hand-made prop, the first image in the film that is both GTA-shaped and ours.
5. **24.0–24.5 s: give the unplug its sound back (Sound −1 back).**
   - Raise both plug pops to about −8 dBFS peak (they were −8.2 / −6.4 in r2), still ≥ 3 dB under the neighbouring voice. Add a short cable-whip swish (−14 dBFS) before each pop and a dry relay "clack" from the rack after the second.
   - Raise the stamp to about −10 dBFS.
   - Follow LESSONS' order: raise the quiet hits up to the loudest, then lower `duck.smr_db` (34 → about 26) and re-measure each hit on the final mix.
   - Keep the power-down tone out: it carried the false "hardware died" read.
6. **24.77–25.00 s: keep the consoles inside the rail (Craft −1 back).**
   - Slide each console only about 120 px outward along the shelf and fade it to 40 % there (stop at x ≥ 95 and x ≤ 925). Don't run it out of frame.
   - That also helps Truth: the consoles stay in the room, just unplugged.
   - Pixel-scan 24–26 s at 30 fps afterwards.
7. **Caption collisions (Craft).**
   - 12.6–15.4 s: put the `GTA ONLINE` plate below the date card (y ≈ 1080) or hide it until the plates end.
   - 25.0–25.3 s: start the `2013` card at y ≥ 560 (below the caption's bottom edge, about 520) or delay it to 25.45 s, when "GTA Online" is spoken.
   - Re-check every frame where a caption and a card coexist.
8. **36.0–38.5 s: a last re-hook on the vote (Retention).**
   - At "GTA 6" (36.78 s) and "GTA Online" (37.76 s), each tag jolts 12 px with a tick. At 37.9 s, a stopwatch or a `?` stamp drops between the tags.
   - Or start the loop sweep 0.4 s earlier, so the last 2.5 s aren't a hold.
   - Neither tag gets a colour; keep it balanced.
9. **16.5–18.6 s: drop the duplicate read (Clarity).** While NBC's strip is up, the caption shouldn't print the same four words. Either hide the caption while the quote strip is up, or keep the caption and land the strip as a smaller credit-only chip. One read, not the same words twice.
10. **End-question intonation (Sound).** Three rounds of Whisper have heard a period. Try a fresh take with a 0.3 s written pause, "Which lasts longer… GTA 6? Or GTA Online?", and check the F0 rise on both options. If Ming can't rise, end on the caption `WHICH LASTS LONGER?` with both tags and the vote in the pinned comment, which already exists.

## seo.md packaging
- Title "GTA Online Outlived Its Launch Consoles 😮": GTA first and matches the voice. If fix 1 shortens frame 0, keep the title and caption saying the same thing.
- Description: scoped, every source linked, 13 marked as derived, and the clip credit and "Not affiliated" line present. It also says "shut down the PS3 and Xbox 360 versions". Good.
- The cover text `STILL RUNNING` is good, **but the poster.jpg behind it must be re-picked** (fix 2).
- The pinned comment vote is fine.

## Generic / template risk
- The server rack with green LEDs is still the stock "online / data" icon. The paper finish keeps it from reading as AI-made, but it isn't a GTA image, and the film's best GTA image (the plates) only plays under a date card.
- The composition is the same centred rack on 7 of 9 beats, with only scale and offset changing. The r3 plates break that once (10–15 s) and show what the rest of the film is missing.
- The torn newsprint caption over a navy credit band is now the house look across Delta. Fine, but here it's where every collision happens (12.6, 16.5, 25.0, 29.8 s).
