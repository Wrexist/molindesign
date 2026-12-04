# gta-online, jury round 6 (fresh eyes, 2026-12-04)

File judged: `film/gta-online/out/gta-online-vo.mp4` (1080x1920, 30 fps, 39.50 s, H.264 + AAC, 17.9 MB). I also looked at `gta-online-voice-only.mp4` and `poster.jpg` in the same folder. I scored this cut cold. I read JURY-r5.md only after scoring, to borrow its format and to check which of its fixes landed.

How I judged it:
- The 1 fps contact sheet (`out/check/sheet.jpg`) and `poster.jpg`.
- My own frames at 0.0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 6.0, 9.6, 10.2, 15.6, 16.4, 17.2, 22.6, 22.9–25.0 (every 0.3 s), 25.2, 27.6, 29.2, 29.4, 29.6, 29.8, 30.0, 30.4, 30.8, 30.9–31.4 (every 0.1 s), 31.6, 33.6, 35.6, 37.2, 38.0, 39.0 and 39.45 s.
- A rail scan at 10 fps (540x960), outside x 90–930 over y 250–1450, for paper-bright (V > 0.75) or warm saturated pixels, ≥ 3 px in a column. The plates (0–1.7 s, 9.6–15.5 s) are excluded. (The teal pegboard is saturated itself, so a plain saturation test flags every frame.)
- SFX vs voice: peak windows on the mix against `gta-online-voice-only.mp4`.
- ebur128, blackdetect, silencedetect (−45 dB, 0.4 s), `out/pace.txt` and `clipkit.py lint gta-online`.
- BRIEF.md (facts and log), TREATMENT.md, vo/script.json, seo.md, clips.json, out/clips-used.json, film.js (plate code), SAFE-EDIT.md, and LESSONS.md (general head and Delta sections).

Measured:
- **Loudness:** −14.0 LUFS, true peak −2.6 dBTP, LRA 3.7 LU. No black frames.
- **Pacecheck:** 0 hard cuts, motion 1.331 over 0–1 s and 0.844 over 0–3 s, median 0.375, 2.0 % still, "no frozen stretches, opening moves".
- **Clip lint:** 4 plate uses (`open` 0–1.6, `bmx` 9.73–11.68, `river` 11.68–13.98, `street` 13.98–15.33), all under 5 s, `dim: .5` in film.js. Background plates 18 %, Rockstar foreground 0 %, creator clips 0 %. **ok.**
- **Rail:** 1 frame (3.9 s, a single column on the moving unit slap). Clean.
- **Silences in the mix (−45 dB, ≥ 0.4 s):** 2.53–3.31 (0.78), 6.54–7.16 (0.62), 15.48–16.12 (0.64), 18.83–19.40 (0.57), 24.37–25.04 (0.67), **29.63–30.77 (1.14)**, **34.17–35.21 (1.04)**.
- **SFX peaks (mix; voice-only in the same window):**

  | Window | Mix peak | Voice-only | Where |
  |---|---|---|---|
  | 9.6–9.9 s | −16.3 | silent | strip tear |
  | 23.9–24.3 s | **−6.0** | −29 | plug pop 1, ~2.5 dB under the "versions" voice peaks (−3.5) |
  | 24.3–24.7 s | −17.0 | silent | plug pop 2, 11 dB softer than pop 1 |
  | 29.4–29.9 s | −8.8 | silent | `STILL RUNNING` stamp, in the pause, ~5 dB under the voice |
  | 34.9–35.3 s | −16.4 | silent | Zelnick strip tear |
  | 39.0–39.5 s | −14.4 | silent | loop sweep |

- **Frame 0, read on the rendered frame:** caption `GTA ONLINE OUTLIVED / ITS CONSOLES.` (5 words) plus the object tags `PS3` / `XBOX 360`. No credit chip. The plate behind is a dimmed GTA V desert shot with cars. `2013 → 2026` slams onto the rack by ~1.1 s and is up at 2.0 s.
- **The stamp (the maker's readcheck note: 1.54 s on screen, tool wants 2.3 s).** It lands ~29.45 s in the pause after "running." (ends ~29.1 s). The caption is gone by ~30.0 s. It leaves with the 2026 card in a flick at ~31.3 s. That's ~1.85 s on screen, ~1.3 s of it alone. Two words, already spoken and already printed in the caption 1 s earlier: **it reads, so I don't count the dwell as a flaw.** What is a flaw is how it leaves (next line).
- **31.0–31.3 s: the stamp is still up when Zelnick arrives.** At 31.0 s his caption, the quote strip and the `STRAUSS ZELNICK · TAKE-TWO CEO · FEB 2026` credit fade in while `SINCE OCT 2013 / 2026` and `STILL RUNNING` are still on the rack. At 31.1–31.2 s the navy credit sits on top of the stamp's last letters ("STILL RUNNIN"). That's five reads for ~0.3 s, and a CEO credit glued to our stamp. r5 recorded this as fixed ("gone by 31.0 s"); it has come back.

Channel rules (SAFE-EDIT):
- **Pass:**
  - Our own voice over most of the runtime, and our own graphics on 82 %.
  - The footage is official only (Rockstar GTA V Gameplay Video 2013), muted, dimmed 50 %, under 5 s per range, always under our cards. The 9.7–15.3 s plates carry the `GTA V GAMEPLAY · ROCKSTAR, 2013` chip; the 0–1.6 s opening plate is credited in seo.md only (allowed by rule 11, which asks for dimming and our graphics on top, not an on-screen credit).
  - No music.
  - No rumor, leak, logo, key art or console trade dress.
  - Every number on screen has a BRIEF.md source: Oct 1 2013 (fact 1), Dec 16 2021 (fact 5), 2013 → 2026 / 13 years (derived), Feb 2026 (fact 8).
  - seo.md carries the clip credit and "Not affiliated".
- **Jury fail checklist:** nothing triggers. There's no footage over 5 s unannotated, no rumor stated as fact, no leak or ending, no trailer or radio music, and no unsourced number.
- **Hook rule (Isac 2026-11-18): PASS.** Frame 0 shows 5 caption words, and the payoff `2013 → 2026` is on screen by 2.0 s.
- **Rule 6 ("GTA 6" in the title and the first spoken second):** the title has it; the voice reaches "GTA 6" only at ~36.6 s. Flagged, not failed (same reading as r4 and r5). This is a GTA Online film.

## Scores
| Axis | Score | Why |
|---|---|---|
| Hook | 7.5 | The hook rule now passes in full. Frame 0 is a real GTA picture (dimmed desert plate, cars) behind the rack, with 5 big words and the voice saying "GTA Online" from 0.2 s. `2013 → 2026` lands at ~1.1 s. The opening moves hard (0.844 over 0–3 s). Held below 8: the subject is a centred generic server rack, with ~480 px of grey shelf slab under it, and "outlived its consoles" is a riddle, not a threat to the viewer. |
| Retention | 6.5 | Most of the film changes every 1–1.5 s, and there's a re-hook every 5–7 s: date + plates (10 s), red room (16 s), the unplug (24 s), the stamp (29.5 s), the vote (35.4 s). Soft spots, unchanged from r5: **6.6–9.6 s**, the same rack with both Rockstar strips stacked; after the caption swap at 7.0 s nothing but LED blinks for 2.6 s. **34.2–35.2 s**, 1 s of silence on a static Zelnick strip, right before the last line. **31.4–34.8 s**, Zelnick's strip held 3.4 s with only a slow pull. |
| Clarity | 6.5 | A 14-year-old gets it: rough launch, old versions shut down, still running 13 years later. The voice is clean (in-mix Whisper 10/10 at WER 0.00). Reads still stack at **7.0–9.6 s**: caption ("…shaky"), plus both strips ("temperamental", "buy and add more servers"). Base 7.5. **−1 for a repeated LESSONS mistake** (embeddings, and the Delta batch: "peel every strip and stamp from the previous subject before [the new one] lands"): at 31.0–31.3 s the `STILL RUNNING` stamp and the `2026` card are still up while Zelnick's caption, quote and credit arrive, and the credit overlaps the stamp. |
| Truth | 8.5 | Every spoken line matches BRIEF.md (table below). The pre-launch warnings come before the date. NBC's words are NBC's and credited. Zelnick's excerpt is exact, with his hedge. The unplugged consoles keep their lights on and fade aside (only the versions ended). Held at the bar, not above it: (1) "outlived its consoles" is a figure. BRIEF.md has no hardware end-of-life source, and "its consoles" (r4 dropped "launch") is broader than the facts: GTA Online still runs on PS4 and Xbox One. The scope sits only in the `PS3` / `XBOX 360` tags and the 2021 card. (2) The opening plate is unlabeled on screen: GTA V single-player footage sits under "GTA ONLINE OUTLIVED…" for 1.6 s. (3) The 0.3 s where Zelnick's credit is glued to our `STILL RUNNING` stamp could read as his words. All three are loose, not false. |
| Motion & design craft | 6.5 | The good: the paper closet reads as hand-made. The rail is clean. The plates move. The unplug is the best-crafted move: the cables whip out with spark bursts (24.1 / 24.4 s), then the consoles fade aside. The stamp now has a torn-paper edge and a burst. The flaws: the same narrow centred rack (~440 px wide) on 9 of 10 beats. The grey shelf slab fills y ~1420–1920 all film, and most beats leave the top ~500 px as empty pegboard. The credits (`ROCKSTAR NEWSWIRE · SEPT 2013`, `NBC NEWS · OCT 1, 2013`, `ROCKSTAR, JUNE 2021 · VIA VGC`) look ~22–26 px, under the 36 px type floor. The 31.0–31.3 s collision (penalised under Clarity). |
| Voice & sound | 6.5 | The hook is in the first words. There's no music, and the level is −14.0 LUFS. The hero stamp now has its sound, in the pause, at −8.8 dBFS (~5 dB under the voice). But: plug pop 1 is still −6.0 dBFS, ~2.5 dB under the neighbouring voice (LESSONS asks ≥ 3 dB; r5 fix 7 not applied). Pop 2 is −17 dBFS, so the double-pop reads as one pop and a click. 1.1 s of room tone after the stamp and 1 s before the end line. The end question still lands flat (in-mix Whisper hears "…GTA Online." with a period). "GTA 6" is not in the first spoken second. |
| Loop & ending | 7.5 | The last frame (39.45 s) is frame 0 (plate, caption, rack, PS3 / XBOX 360 cabled in). "…or GTA Online?" hands into "GTA Online outlived…" under a pegboard sweep with a swish. The vote tags are identical, with a neutral `?` between them. The flat end intonation keeps it from 8. |
| Shareability | 6.5 | `STILL RUNNING` over `2026 / SINCE OCT 2013` is a clean poster, and the vote is real comment bait. But the poster never says GTA: no title, no plate, nothing but a server rack, with ~640 px of empty pegboard above it and a grey slab below. Sent to a friend, it's a server ad. |

**Overall: 7.0** ((7.5 + 6.5 + 6.5 + 8.5 + 6.5 + 6.5 + 7.5 + 6.5) / 8 = 56.0 / 8 = 7.00, exact, not rounded).
**Truth: 8.5**

For the record: r1 6.8 / T 8.5, r2 6.7, r3 6.5, r4 6.9, r5 6.5, **r6 7.0**. The previous Delta factory film (gta-london) held at 6.8 / T 7.5.

## Verdict: **PASS the gate / fix then post** (overall 7.0 ≥ 7.0; Truth 8.5 ≥ 8.5), with no margin on either
Both of r5's full-point penalties are gone: frame 0 is back to 5 words, and the stamp lands in the pause with its hit. One old fix regressed instead. The stamp and `2026` hang into Zelnick's entrance for 0.3 s, and that costs a full point in Clarity. Without that regression this cut is a 7.1. Fix 1 below is a timing change of ~0.4 s and should be made before upload. It doesn't add any risk to the other beats.

## Claims checked
| Time (voice) | Voice / screen | Source (BRIEF.md) | Verdict |
|---|---|---|---|
| 0.2 | "GTA Online outlived its consoles." `GTA ONLINE OUTLIVED ITS CONSOLES.` + `PS3` / `XBOX 360` tags; `2013 → 2026` at ~1.1 s; GTA V plate behind (unlabeled on screen, credited in seo.md) | facts 1, 5, 6, 7; derived 13 | OK as a figure, scoped by the tags and the 2021 card. "Its consoles" is broader than "launch consoles". No hardware end-of-life source |
| 3.2 | "Before launch, Rockstar was adding servers around the clock." + "…buy and add more servers…" `ROCKSTAR NEWSWIRE · SEPT 2013` | fact 2 | OK, pre-launch, before the date |
| 7.0 | "It even warned the first days would be shaky." + "…even more temperamental…" | fact 2 | OK. "Shaky" is a gloss, and the strip keeps Rockstar's word |
| 10.0 | "October 1st, 2013, it went live on PS3 and Xbox 360." `OCT 1, 2013 / WENT LIVE · PS3 · XBOX 360 / TAKE-TWO` | fact 1 | OK. The plates are GTA V (July 2013), labeled `GTA V GAMEPLAY · ROCKSTAR, 2013` |
| 16.0 | "Day one? Lags and complete outages." `"…lags and complete outages."` `NBC NEWS · OCT 1, 2013` | fact 3 | OK |
| 19.6 | "In 2021, Rockstar shut down the PS3 and Xbox 360 versions." `DEC 16, 2021 / PS3 + XBOX 360 VERSIONS / SHUT DOWN` `ROCKSTAR, JUNE 2021 · VIA VGC` | fact 5 | OK, scoped. The consoles keep their lights on |
| 24.9 | "GTA Online kept going." `NEWER CONSOLES + PC` | fact 6 | OK. The roll is unlabeled while it moves; `SINCE OCT 2013` pops only on 2026 |
| 27.5 | "Thirteen years later, it's still running." `2026` + `SINCE OCT 2013`, stamp `STILL RUNNING` | fact 7, derived | OK (Oct 2013 → Dec 2026 = 13 whole years) |
| 31.0 | "Take-Two's boss has every reason to believe they'll keep supporting it." + "…every reason to believe we'll continue…" `STRAUSS ZELNICK · TAKE-TWO CEO · FEB 2026` | fact 8 | OK. Exact excerpt with his hedge. For 0.3 s his credit overlaps our stamp (see Clarity) |
| 35.4 | "Which lasts longer? GTA 6, or GTA Online?" `GTA 6` / `?` / `GTA ONLINE` | fact 9 | OK. Both games exist, and the tags are identical |
| poster | `STILL RUNNING` + `2026 / SINCE OCT 2013` | fact 7, derived | OK |

## Did the r5 fixes land?
| r5 fix | Status |
|---|---|
| 1 Frame 0 back to 5 words | **Landed.** No credit chip; the tags dropped `2013` |
| 2 Stamp in the pause, with its sound, then peel by 30.95 s | **Half landed.** The stamp lands ~29.45 s in the pause, hit at −8.8 dBFS. It **does not peel by 30.95 s**: it is still up, overlapped by Zelnick's credit, until ~31.3 s. `NEWER CONSOLES + PC` is gone before the stamp (good) |
| 3 Make the share frame a GTA image / fill the top 600 px | **Not landed** |
| 4 Break the 4.5–9.6 s two-strip hold | **Not landed** |
| 5 Close the 34.2–35.2 s silent gap | **Not landed** (1.04 s silence) |
| 6 Bottom slab | **Not landed** |
| 7 Plug pop −2 dB | **Not landed** (−6.0 dBFS, ~2.5 dB under the voice) |
| 8 End-question lift | **Not landed** (Whisper still hears a period) |

## Fixes, ranked by impact
1. **30.9–31.3 s: peel the stamp and 2026 before Zelnick arrives (Clarity +1, Truth safety).**
   - Start the stamp + `SINCE OCT 2013 / 2026` exit at 30.75 s (the end of the 1.1 s room-tone gap) and have them fully off by 30.95 s. Zelnick's caption, quote and credit start at 31.0 s on a clean rack.
   - The stamp still gets ~1.3 s alone, which is plenty for two words already spoken and captioned. Don't lengthen it to satisfy readcheck's 2.3 s; mark it exempt in TEXTS as a reprise.
   - Then re-check 30.8–31.5 s frame by frame (0.033 s steps). This exact overlap was "fixed" in r5 and came back.
2. **Wow: put GTA in the share frame (Share, Hook, Craft).**
   - At the stamp (29.45–30.95 s), play an unused moving range of the GTA V Gameplay Video (under 5 s, `dim` ≥ .35, lint it), seen through a "screen" on the newer white console or a torn hole in the pegboard above the rack. Label it `GTA V GAMEPLAY · ROCKSTAR, 2013` after the stamp lands.
   - Re-pick `poster.jpg` from that window, so the cover says GTA without words.
   - Fill the dead top: raise the rack 180–220 px or lower the camera, so the grey slab shrinks to ≤ 300 px. Pixel-scan the rail after.
3. **6.6–9.6 s: one strip at a time (Retention, Clarity).**
   - Show "…buy and add more servers…" alone, tear it on the 6.3 s unit slap, then "…even more temperamental…" alone.
   - On "around the clock", push the camera 1.00 → 1.12 into the slots being filled.
4. **34.2–35.2 s: close the silent gap before the last line (Retention, Sound).**
   - Move the end line ~0.5 s earlier (`end.at` 35.4 → 34.9), or put the strip tear plus the tag swish inside the gap at 34.3 s.
5. **24.1 / 24.4 s: even out the two plug pops (Sound).**
   - Pop 1 −6.0 → −8 dBFS (≥ 3 dB under "versions"), pop 2 −17 → −10 dBFS. That gives two pops of similar weight, which is the whole point of "both cables".
6. **End-question lift (Sound, Loop).**
   - Split into "Which lasts longer?" and "GTA 6… or GTA Online?" with a 0.35 s written gap, and check that F0 rises on "Online", or add a rising two-note paper SFX in the gap.
7. **Credits up to the type floor (Craft).**
   - `ROCKSTAR NEWSWIRE · SEPT 2013`, `NBC NEWS · OCT 1, 2013` and `ROCKSTAR, JUNE 2021 · VIA VGC` read at ~22–26 px. Take them to ≥ 32 px and shorten them if needed (`NBC NEWS, 2013`).
8. **Scope the hook word (Truth headroom).**
   - "Outlived its consoles" is broader than the facts (PS4 / Xbox One still run it). Keep the 5-word caption, but from 1.2 s, with the `2013 → 2026` chip, ink `2013` under each `PS3` / `XBOX 360` tag (not on frame 0), so the scope arrives before the payoff.

## seo.md packaging
- **Title** "GTA Online Outlived Its Consoles. Will GTA 6? 😮":
  - GTA first, and it matches the frame-0 caption word for word.
  - "GTA 6" is there (rule 6, title).
  - "Will GTA 6?" reads as "will GTA 6 outlive its consoles?", while the film asks "which lasts longer?". Both are open questions, and neither claims anything. Fine, but the pinned comment could echo the title ("Will GTA 6 last 13 years too?") to tie them.
- **Description:**
  - Scoped ("the consoles it launched on", "PS3 and Xbox 360 versions").
  - Every fact is sourced. 13 years is marked as our arithmetic. "Shaky" is explained with Rockstar's word.
  - The clip credit names both places the clips appear (opening and launch-day card), plus the "Not affiliated" line. Good; this is what covers the unlabeled opening plate.
- **Cover** `STILL RUNNING` matches the poster. The poster has no "GTA" anywhere (fix 2).
- **Pinned comment, keywords, hashtags:** fine (#GTAOnline #GTA #GTA6 #GTA5 #GamingHistory).
- **Rule 6, first spoken second:** not met (the voice opens on "GTA Online"). It's a GTA Online history film, so this is Isac's call. It has been flagged for three rounds.

## Generic / template risk
- The green-LED server rack is the stock "online" icon, centred on nearly every beat. The paper finish keeps it from reading as AI-made, but not from reading as an infographic.
- The best moments break that template: the real GTA plates (0 s, 10–15 s), the red-room dip (16 s), and the unplug with sparks (24 s). The poster has none of them.
