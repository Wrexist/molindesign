# gta-online, jury round 4 (revival r4, fresh eyes, 2026-12-02)

File judged: `/mnt/project-files/factory/gta-online/gta-online-vo-upload.mp4` (1080x1920, 30 fps, 39.51 s, H.264 + AAC). I also looked at `poster.jpg` in the same folder. I graded this cut cold against the rubric. I read JURY-r3.md only afterwards, to check which of its fixes landed, and I don't score relative to it.

How I judged it:
- A 1 fps contact sheet of the whole film, and full frames at 0.0, 1.0, 1.5, 2.0, 2.5, 12.8, 15.2, 16.1, 16.6, 17.3, 21.0, 23.6, 24.4, 25.0, 25.6, 28.6, 29.4, 30.0, 30.8, 33.6, 34.4, 36.5 and 39.45 s.
- 8–10 fps strips over 0.8–1.6 s (payoff chip), 14.7–15.5 s (plate exit), 16.0–17.6 s ("Day one?" / NBC), 29.2–31.6 s (stamp → Zelnick), 31.4–32.6 s (stamp exit) and 33.8–35.8 s (quote tear → vote).
- A picture-change profile: 10 fps, grey, 270x480, the sum of mean absolute frame differences per 0.5 s window. Peaks run 20–110; a window under about 5 is a near-hold.
- A rail pixel scan of every frame at 10 fps, plus 30 fps over 9.5–15.5, 23.5–26.5 and 34.5–36.0 s. Two rules: brightness > 200 with ≥ 4 px per column, and saturation (max − min > 90) with ≥ 3 px per column. Both over y 250–1450, outside x 90–930. The full-bleed plate span 9.7–15.0 s was excluded from the saturation pass.
- My own faster-whisper small.en pass on the upload, with word times.
- SFX vs voice: the upload against `gta-online-voice-only.mp4` (lag 48 samples). I measured each hit's sample peak and its 50 ms RMS against the voice in the upload within ±1 s.
- ebur128, blackdetect, `film/tools/pacecheck.py` on the upload, and `clipkit.py lint`.
- BRIEF.md (facts, sources, r4 log), vo/script.json, seo.md, clips.json, out/clips-used.json, film.js (plate and chip code), SAFE-EDIT.md, and LESSONS.md (Delta sections).

Measured:
- Loudness −14.1 LUFS, true peak −2.5 dBTP, LRA 3.7 LU. No black frames.
- Pacecheck (upload): **1 hard cut** (the plate → closet cut at 14.9 s); motion 0.73 over 0–1 s and 0.441 over 0–3 s; median 0.281; 4.1 % still; "no frozen stretches, opening moves".
- Clip lint: 3 uses (`sky` 9.73–11.68, `river` 11.68–13.58, `street` 13.58–14.93); background plates 13 %, Rockstar foreground 0 %, creator 0 %. **ok.** Plates are dimmed 50 % (`CLIP.plate(..., {dim: .5})`), each under 5 s, no range reused. The 0.2 s jet-ski flash is gone.
- Rail: **0 frames** outside x 90–930 on either rule, at 10 fps everywhere and 30 fps over the unplug, the plates and the vote. The consoles now shrink and fade in place.
- Whisper: all 10 lines heard word for word.
  - "GTA Online outlived its consoles" is at 0.00 s.
  - "Day one?" comes back as "Day 1," again.
  - The end question comes back as "Which lasts longer, GTA 6 or GTA Online." with a period, for the **fourth round running**.
  - Key times: "Lags" 17.10, "versions." 23.38–23.74, "running." 28.86–29.24, "TakeTwo's" 31.16, "it." 33.90–34.34, "Which" 35.48.
- SFX (upload; voice peak nearby about −3.4 to −4.4 dBFS, voice 50 ms RMS about −11.5 to −13.5 dBFS):

  | Hit | Time | Peak | 50 ms RMS | Notes |
  |---|---|---|---|---|
  | Plug pop 1 | 24.08 s | −8.7 dBFS | −17.2 | |
  | Plug pop 2 | 24.22 s | **−4.9 dBFS** | −15.9 | Peak only 1.5 dB under the "versions" voice peak (−3.4); RMS is 2.6 dB under the voice |
  | Stamp | 29.42 s | −10.3 dBFS | −19.2 | 5.9 dB under |
  | Unit slap | 6.38 s | −13.5 dBFS | | |
  | Spark | 18.70 s | −19.6 dBFS | | |
  | Year ticks | 26.2–27.1 s | −11 to −15 dBFS | | Three of them sit under "going." (26.30–26.80) |
  | Vote tags | 35.06–35.24 s | about −19 dBFS | | |
  | Loop sweep | 39.04 s | −18.6 dBFS | | |

  The hero sounds are back and audible. Pop 2 breaks the letter of the ≥ 3 dB peak rule by 1.5 dB. It's under the voice in loudness, so I list it as a fix, not a penalty.
- Change profile, near-holds (under 5):
  - 1.5 s (4.6)
  - 5.0 s (3.3)
  - **10.5–11.5 s (3.0, 2.6: the slow sky plate)**
  - 23.0 s (3.1)
  - 26.5 s (3.9)
  - 34.0 s (3.6)
  - **36.0 s (3.8) and 37.0–38.5 s (3.6, 4.9, 5.0)**, the vote, broken once at 36.5 s (14.0) by a tag jolt.

  17.0–19.0 s runs 5.9–9.7 (soft) on the NBC hold. Everything else is 8–110.

Channel rules (SAFE-EDIT):
- **Pass:**
  - No music.
  - Footage is official only (Rockstar's GTA V Gameplay Video, 2013), muted, as dimmed plates under 5 s, under our card, and labeled on screen with a 40 px navy chip `GTA V GAMEPLAY · ROCKSTAR, 2013`.
  - No logo or key art; the consoles are generic.
  - No leak or ending.
  - "AI" appears nowhere.
  - Every number has a source in BRIEF.md (13 marked as derived).
  - seo.md carries the Rockstar clip credit and "Not affiliated".
- **Frame-0 rule: pass.**
  - Frame 0 shows `GTA ONLINE OUTLIVED / ITS CONSOLES.` (5 words) plus the object tags `PS3` / `XBOX 360`. I count the tags as labels on drawn objects, as r2 and r3 did.
  - The payoff chip `2013 → 2026` slams in at about 1.1 s and holds through 2.0 s and beyond. Hook is not capped.
- Rule 6 note: "GTA 6" isn't in the title or the first spoken second. This is a GTA Online history film and the end question names GTA 6, so I don't fail it, but rule 6 says "always". seo.md puts #GTA6 in the hashtags. It's Isac's call.

## Scores
| Axis | Score | Why |
|---|---|---|
| Hook | 6.5 | The rule passes: 5 words, GTA first, the search phrase readable at 0.0 s, the voice saying "GTA Online" from frame 0, a `2013 → 2026` payoff by 1.1 s, and strong 0–3 s motion (0.441). Not higher because as a still, frame 0 is a tidy, healthy, centred server rack over a ~600 px grey slab (the bottom 32 % of the frame). Nothing in the picture is GTA-shaped, old or at risk: the stake lives only in the text. The best image the film owns (the Ponsonbys street plate, 13.6 s) is a real GTA picture and is buried at 13 s. Dropping "launch" also makes the caption a step looser than the title ("Outlived Its Launch Consoles"); the tags carry the scope. |
| Retention | 6.5 | There's a change about every 1–1.5 s through most of the film: unit slaps, the plate cut at 9.8 s (the biggest change, 108.8), plate changes at 11.7 / 13.6 s, the red room, the 2021 card, the push, the unplug and fade, the roll with ticks, the stamp, Zelnick, the tags and the loop. No pacecheck freeze. Soft spots: **10.5–11.5 s**, a near-frozen sky plate (2.6–3.0) right at the 10 s mark; **17.0–19.0 s**, 2 s on NBC's strip over the dim rack with only LED flicker; and **36.0–38.5 s**, the vote, still the flattest stretch in the film and its last 2.5 s, broken by one jolt. The ending is still where a Short needs a final re-hook and gets a hold. |
| Clarity | 7.0 | A 14-year-old gets it: rough launch, the old versions shut down, still running 13 years on. r3's duplicate read is fixed (the caption hides while NBC's strip is up), the plate is labeled as GTA V gameplay, and the `GTA ONLINE` plate waits until the footage is gone. Remaining: **30.6–32.0 s holds five reads at once** (caption, `2026` / `SINCE OCT 2013`, `STILL RUNNING`, Zelnick's quote, his credit). The quote slides in ~0.5 s before "Take-Two's" (31.16 s) and the stamp and year leave only at ~32.0 s, not "as Zelnick's line starts" as the log says. **24.9–25.3 s**: the `GTA ONLINE / KEPT GOING.` caption sits pasted on the rack's top units during the pull-back. **35.2 s**: the `GTA 6` tag appears 0.3 s before "Which" and 1.5 s before "GTA 6" is said, with no caption yet. |
| Truth | 8.5 | Every spoken line matches BRIEF.md (table below), the chronology is right (pre-launch warnings before the date), NBC's words are NBC's, and Zelnick's hedge is kept, with the on-screen excerpt now his exact words ("…every reason to believe we'll continue…") plus owner. r3's two picture risks are fixed: the footage carries a readable 40 px `GTA V GAMEPLAY · ROCKSTAR, 2013` label with the `GTA ONLINE` plate held back, and the poster no longer has an uncredited quote. The unplugged consoles keep their lights on and fade in place, matching "versions". Why not higher: (1) the hook dropped "launch". "GTA Online outlived its consoles" is a figure: GTA Online's PS3/360 versions were shut down; the consoles weren't. It's scoped by the PS3 / XBOX 360 tags on frame 0 and the `PS3 + XBOX 360 VERSIONS / SHUT DOWN` card, but a sound-off reader of frame 0 alone gets the looser claim, and BRIEF.md has no hardware end-of-life source. (2) The caption "October 1st, 2013, it went live on PS3 and Xbox 360" still sits over GTA V single-player footage from July 2013. It's labeled now, so it's loose, not false. Neither is a fail; together they hold Truth at the bar. |
| Motion & design craft | 6.5 | Real gains: the rail is clean on every frame (0 hits on two scans); the 40 px footage chip is readable; no jet-ski flash; the consoles exit inside the frame; the stamp lands alone in the pause (~29.45–30.6 s, a clean 1.1 s frame); the poster is re-picked; the paper closet still reads as hand-made. Flaws: (a) **14.9 s: a hard cut** from the street plate to the closet in the middle of the word "360", with the date card blurring out 0.3 s later. It's the film's only hard cut, and it lands mid-word. (b) The 720p plates are blown up ~2.7x and visibly soft. (c) The same centred rack in 8 of 10 beats, with only scale and offset changing (the gta-longestwait docking). (d) The bottom ~600 px grey slab is unchanged for 39 s. Content ends near y 1300, so the safe area y 1300–1450 is empty all film. (e) The caption-on-rack overlap at 25.0 s. (f) The 30.6–32.0 s pile-up. (g) The poster's `NEWER CONSOLES + PC` tag is caught half-faded behind the stamp, a ghost. No repeated LESSONS mistake found (rail, collisions with cards and the poster all checked). |
| Voice & sound | 6.5 | The hook is in the first words, there is no music, Whisper hears 10 of 10 lines, and the hero sounds are back: plug pops −8.7 / −4.9 dBFS, stamp −10.3, accelerating ticks −11 to −15. The unplug now has weight on a phone. Costs: the end question still lands flat (a period in Whisper for the fourth round), and "Day one?" is heard as "Day 1,". Pop 2's peak is 1.5 dB under the neighbouring voice peak (LESSONS asks ≥ 3 dB). Three year ticks sit under "going." instead of in the pause. Ming's read is clean but even, with little lift on the turn ("In 2021…") or the top ("still running"). |
| Loop & ending | 7.5 | The last frame (39.45 s) is frame 0: caption, rack, `PS3` / `XBOX 360` cabled in. "…or GTA Online?" hands straight into "GTA Online outlived…". The tags are identical. Still slightly tilted: both options hang on GTA Online's own live rack with the newer hardware cabled in, and the `GTA 6` tag arrives before the question. The last 2.5 s are mostly a hold, so the loop sweep carries the whole re-entry. |
| Shareability | 6.5 | `STILL RUNNING` over `2026 / SINCE OCT 2013` is a clean screenshot, and the poster now shows it (no quote, no clipping). The vote is real comment bait. But the share image is a generic server rack, the stock "online / data" icon, with the top ~650 px of the poster empty pegboard and a grey slab under it. Nothing in it says GTA except the words. The one striking GTA image (the street plate) plays 1.3 s under a date card. |

**Overall: 6.9** ((6.5 + 6.5 + 7.0 + 8.5 + 6.5 + 6.5 + 7.5 + 6.5) / 8 = 55.5 / 8 = 6.94, not rounded up).
**Truth: 8.5**

For the record: r1 6.8 / T 8.5, r2 6.7 / T 8.5, r3 6.5 / T 8.5. This is the cleanest cut of the four (no capped axis, no repeated-LESSONS penalty, rail clean), but I scored it on its own merits.

## Verdict: **FAIL / don't post** (overall 6.9 < 7.0; Truth 8.5 meets the bar exactly)
It's close: one more half point on any two axes clears the gate. The facts, the frame-0 rule, the rail and the hero sounds now all hold. What keeps it under 7 is the picture's ceiling:
- a generic, centred server rack on nearly every beat, with a dead grey third at the bottom;
- a flat last 2.5 s;
- a 1.4 s five-read pile-up at the payoff;
- a hook still that only text makes interesting.

The fixes below are small and mechanical except fix 1, the wow.

## Claims checked
| Time (voice) | Voice / screen | Source (BRIEF.md) | Verdict |
|---|---|---|---|
| 0.0 | "GTA Online outlived its consoles." `GTA ONLINE OUTLIVED ITS CONSOLES.` + `PS3` / `XBOX 360` tags; `2013 → 2026` chip at 1.1 s | facts 1, 5, 6, 7; derived 13 years | OK as a figure, scoped by the tags and the 2021 card. One step looser than "launch consoles" (title). No hardware EOL source in BRIEF |
| 3.3 | "Before launch, Rockstar was adding servers around the clock." + "…buy and add more servers…" `ROCKSTAR NEWSWIRE · SEPT 2013` | fact 2 | OK, pre-launch, before the date |
| 7.2 | "It even warned the first days would be shaky." + "…even more temperamental…" | fact 2 | OK. "Shaky" is a plain gloss, and the strip keeps Rockstar's word |
| 10.1 | "October 1st, 2013, it went live on PS3 and Xbox 360." `OCT 1, 2013 / WENT LIVE · PS3 · XBOX 360 / TAKE-TWO` | fact 1 | OK. Plates under it are GTA V gameplay (July 2013), now labeled at 40 px `GTA V GAMEPLAY · ROCKSTAR, 2013`; no `GTA ONLINE` plate over them |
| 16.2 | "Day one? Lags and complete outages." NBC strip at ~16.45 s, credit `NBC NEWS · OCT 1, 2013` at ~16.7 s | fact 3 | OK. NBC's words, credited, after the question (~0.5 s before "Lags"), and the caption hides while the strip is up |
| 19.6 | "In 2021, Rockstar shut down the PS3 and Xbox 360 versions." `DEC 16, 2021 / PS3 + XBOX 360 VERSIONS / SHUT DOWN` `ROCKSTAR, JUNE 2021 · VIA VGC` | fact 5 | OK, scoped. The consoles keep their lights on and fade in place after the unplug |
| 25.4 | "GTA Online kept going." `NEWER CONSOLES + PC` | fact 6 | OK |
| 27.5 | "Thirteen years later, it's still running." `2026` + `SINCE OCT 2013`, stamp `STILL RUNNING` | fact 7, derived | OK. Oct 2013 → Nov 2026 = 13 whole years. The roll is unlabeled while it moves |
| 31.2 | "Take-Two's boss has every reason to believe they'll keep supporting it." + "…every reason to believe we'll continue…" `STRAUSS ZELNICK · TAKE-TWO CEO · FEB 2026` | fact 8 | OK. Exact excerpt, hedge kept, owner in frame (credit lands ~0.2 s after the strip) |
| 35.5 | "Which lasts longer? GTA 6, or GTA Online?" | fact 9 | OK, both games exist |
| poster | `STILL RUNNING` + `2026 / SINCE OCT 2013` | fact 7, derived | OK. No quote, no clipping (a half-faded `NEWER CONSOLES + PC` ghost behind the stamp) |
| seo.md | Title "GTA Online Outlived Its Launch Consoles 😮", description, sources, clip credit | facts 1–9 | OK. Scoped, every source linked, 13 marked as our arithmetic, Rockstar clip credit and "Not affiliated" present |

## Did the r3 fixes land?
| r3 fix | Status |
|---|---|
| 1 Frame 0 to 5 words, payoff by 2 s, draw the stake | **Words and payoff landed** (5 words, chip at 1.1 s). **The stake isn't drawn:** the still is the same healthy rack |
| 2 Re-pick the poster | **Landed** (stamp frame, no quote); a ghost tag remains |
| 3 One read at a time at 29–35 s | **Partly.** The stamp lands alone (1.1 s clean frame), but the stamp and 2026 stay up under the quote until ~32.0 s (five reads for 1.4 s); the 33–35 s hold is down to ~1 s |
| 4 Honest footage label | **Landed** (40 px chip, no `GTA ONLINE` plate over the footage, jet-ski flash gone). The torn-hole wow wasn't tried |
| 5 Unplug sound | **Landed** (pops −8.7 / −4.9, stamp −10.3). It overshot: pop 2's peak is 1.5 dB under the voice |
| 6 Consoles inside the rail | **Landed** (0 hits at 30 fps) |
| 7 Caption collisions | **Landed** for the cards; the caption now overlaps the rack top at 25.0 s |
| 8 Vote re-hook | **Weak.** One jolt at 36.5 s; 37.0–38.5 s is still a hold |
| 9 Duplicate NBC read | **Landed** |
| 10 End-question intonation | **Not landed** (a period for the fourth round) |

## Fixes, ranked by impact
1. **0.0–2.0 s, wow: open on real GTA (Hook, Share).**
   - Frame 0 still says nothing GTA-shaped, and the film's best image is the Ponsonbys street at 13.6 s.
   - Open on a fresh, unused GTA V Gameplay Video range as a 50 %-dimmed plate filling the top 60 % of the frame, with the paper rack and the two consoles standing in front of it on the shelf.
   - Or play the plate through a torn hole in a paper "2013" card hung on the pegboard.
   - Keep the 5-word caption and the 1.1 s `2013 → 2026` chip. Peel the plate at 1.6 s on a whoosh, so the closet still owns the film.
   - Keep the plates ≤ 5 s each and lint them (now 13 %, room to ~50 % foreground / 85 % total).
   - It turns frame 0 from an infographic icon into a GTA image, the thing every Delta jury has asked for.
2. **36.0–38.5 s: re-hook the vote (Retention, Loop).**
   - Show the `GTA 6` tag on "GTA 6" (36.7 s), not at 35.2 s, and the `GTA ONLINE` tag on "GTA Online" (37.7 s), each with a slap and a 12 px jolt.
   - At 38.1 s, drop a red `?` stamp or a paper "VOTE ↓" arrow between them with a thock.
   - Start the loop sweep 0.3 s earlier (≈ 38.7 s).
   - Target: no 0.5 s window under 5 on my profile after 35 s.
   - Hang the tags on the pegboard, off the GTA Online rack, so the vote isn't tilted.
3. **30.5–32.0 s: finish the one-read fix (Clarity, Craft).**
   - Peel `STILL RUNNING`, `2026` and `SINCE OCT 2013` up and out by 31.0 s (0.25 s, one paper rip).
   - Slide Zelnick's strip and credit in together at ≥ 31.1 s, on "Take-Two's", not at 30.6 s.
   - Hold the stamp-alone frame for its full ~1.1 s.
4. **14.9 s: no hard cut mid-word (Craft, Retention).**
   - Move the plate's end to the pause after "360." (≥ 15.15 s) and leave on a paper-ribbon wipe or the date card's exit, not a straight cut inside the word.
   - Pacecheck should then read 0 hard cuts.
5. **10.5–11.5 s: replace the frozen sky (Retention).**
   - The `sky` range barely moves (2.6–3.0 on the profile).
   - Swap it for a moving range from the same official video (traffic or a pan; any unused range), or add a slow 1.00 → 1.08 push on the plate itself.
6. **Bottom third (Craft, Share).**
   - The ~600 px grey slab under the shelf is dead for all 39 s, and the safe area y 1300–1450 is never used.
   - Put the cabinet's own life there: a paper cable tray with the amber cables running down into it, a floor vent with a flicker, or the shelf lowered 150 px so the rack and consoles sit bigger.
   - Pixel-scan afterwards.
7. **End-question intonation (Sound).**
   - Four rounds of a flat ending. Stop re-rolling the same line.
   - Split it into two lines with a 0.35 s written gap, "Which lasts longer?" then "GTA 6… or GTA Online?", and check that F0 rises on "Online".
   - Or add a rising two-note paper "boop" SFX in the gap.
   - Also respell "Day one?" so the rise lands (e.g. "Day one…?" with a 0.15 s pause), or accept "Day 1" and caption it `DAY ONE?` as now.
8. **24.22 s: trim plug pop 2 by 2 dB (Sound).**
   - Its −4.9 dBFS peak is 1.5 dB under the "versions" voice peak (rule: ≥ 3 dB).
   - −7 dBFS keeps the weight. Move the three ticks at 26.2–26.5 s out from under "going." into the 26.8–27.4 s pause.
9. **Hook scope (Truth margin).**
   - The caption dropped "launch". Keep the 5-word caption, but make the `PS3` / `XBOX 360` tags read at ≥ 48 px with a small `2013` under each, so the scope is on frame 0 sound-off.
   - Don't go back to the 6-word "launch consoles" caption: that re-triggers the Hook cap.
10. **Poster (Share).**
    - Re-pick 0.2 s later, once the `NEWER CONSOLES + PC` ghost has fully faded, or export with the tag either fully on or fully off.
    - Crop the cover to the rack and stamp if the platform allows (the top ~650 px is empty pegboard).

## seo.md packaging
- Title "GTA Online Outlived Its Launch Consoles 😮": GTA first, scoped better than the frame-0 caption. Fine.
- Description: scoped, every source linked, 13 marked as derived, the clip credit and "Not affiliated" line present, and the voice's "shaky" gloss is explained with Rockstar's word. Good.
- Cover `STILL RUNNING` matches the poster. Pinned-comment vote fine.
- Rule 6 ("GTA 6" in the title) isn't met. It's arguably not a GTA 6 film; flagging it for Isac.

## Generic / template risk
- The green-LED server rack is the stock "online" icon. The paper finish keeps it from reading as AI-made, but it isn't a GTA image, and it sits centred on 8 of 10 beats.
- The torn-newsprint caption plus navy credit band is the Delta house look; fine, but it is the only typographic voice in the film.
- The best moments are the ones that break the template: the real street plate (13.6 s) and the unplug with sparks (24 s). More of the first is the clearest path past 7.0.
