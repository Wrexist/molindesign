# gta-online, jury round 5 (fresh eyes, 2026-12-04)

File judged: `film/gta-online/out/gta-online-vo.mp4` (1080x1920, 30 fps, 39.50 s, 1185 frames, H.264 + AAC, 18.0 MB). I also looked at `gta-online-voice-only.mp4` and `poster.jpg` in the same folder. I scored this cut cold. I read JURY-r4.md only after scoring, to borrow its format and to check which of its fixes landed.

How I judged it:
- The 1 fps contact sheet (`out/check/sheet.jpg`) and `poster.jpg`.
- My own frames at 0.0, 1.0, 2.0, 2.5, 8.0, 9.9, 16.3, 18.0, 23.3, 23.6, 23.9, 24.0, 24.1, 24.3, 24.6, 26.0, 27.9, 28.2, 28.4, 28.6, 28.9, 29.2, 29.5, 29.6, 29.8, 30.3, 30.6, 30.8, 30.95, 31.2, 34.6, 35.6, 37.6, 38.4, 38.9 and 39.4 s.
- A rail pixel scan at 10 fps (540x960), outside x 90–930 over y 250–1450. A hit is saturation > 90 or brightness > 200 on ≥ 3 px in a column. The plates (0–1.7 s, 9.6–15.5 s) are excluded.
- SFX vs voice: 0.1 s and 0.07 s peak windows on the mix against `gta-online-voice-only.mp4`, and word times from `out/vo/vo.json`.
- ebur128, blackdetect, silencedetect (−45 dB, 0.4 s), `film/tools/pacecheck.py` and `clipkit.py lint gta-online`.
- BRIEF.md (facts and log), TREATMENT.md, vo/script.json, seo.md, clips.json, out/clips-used.json, film.js (stamp timing and SFX levels), SAFE-EDIT.md, and LESSONS.md (general and Delta sections).

Measured:
- **Loudness:** −14.0 LUFS, true peak −2.6 dBTP, LRA 3.7 LU. No black frames.
- **Pacecheck:** 0 hard cuts, motion 1.287 over 0–1 s and 0.827 over 0–3 s, median 0.372, 2.0 % still, "no frozen stretches, opening moves". The mid-word hard cut at 14.9 s from r4 is gone.
- **Clip lint:** 4 plate uses (`open` 0–1.6, `bmx` 9.73–11.68, `river` 11.68–13.98, `street` 13.98–15.33). Background plates 18 %, Rockstar foreground 0 %, creator clips 0 %. **ok.**
- **Rail:** 0 frames outside x 90–930.
- **Silences in the mix (−45 dB, ≥ 0.4 s):**
  - 2.52–3.31 s (0.79)
  - 6.53–7.16 s (0.63)
  - 15.48–16.12 s (0.64)
  - 18.79–19.40 s (0.61)
  - 24.37–25.04 s (0.68)
  - **29.27–30.77 s (1.50)**
  - **34.17–35.21 s (1.04)**
- **SFX found (mix minus voice-only):**

  | Time | Peak | Where |
  |---|---|---|
  | 6.3 s | −12 dBFS | unit slap |
  | 9.7 s | −18 | |
  | 18.7 s | −17 | spark |
  | 19.3 s | −18 | |
  | 24.0–24.2 s | **−5.7** | plug pops; about 2.5 dB under the nearby voice peaks of −3 to −4.5, still inside the ≥ 3 dB rule by a hair |
  | 26.9–27.1 s | −11 | ticks |
  | 30.76 s | −19 | Zelnick strip snap |
  | 35.2 s | −18 | |
  | 39.0 s | −16 | loop sweep |

- **The `STILL RUNNING` stamp is silent.**
  - r5 moved it to `at('still','still') − .1` (film.js line 740), so it now lands at about 28.5 s, on the word "still" (28.63–28.79 s). That is inside the spoken line, and the hit is gated out.
  - From 29.07 s, the end of "running.", to 30.76 s the mix is room tone only (−50 to −55 dBFS), with no picture change beyond LED blinks.
  - The film's hero beat lands on a word, with no sound, then sits in 1.7 s of silence.
- **Frame 0 word count, read on the rendered frame:**
  - Caption `GTA ONLINE OUTLIVED / ITS CONSOLES.` (5 words).
  - Navy chip `GTA V GAMEPLAY · ROCKSTAR, 2013` (5 words).
  - Tags `PS3 / 2013` and `XBOX 360 / 2013` (4 more).
  - That is 10 words of type plus 4 tag words.

Channel rules (SAFE-EDIT):
- **Pass:**
  - Our own voice over most of the runtime, and our own graphics on 82 %.
  - The footage is official only (Rockstar GTA V Gameplay Video 2013), muted, dimmed plates under 5 s, under our cards, labeled.
  - No music.
  - No rumor, leak, logo, key art or console trade dress.
  - Every number on screen has a BRIEF.md source: Oct 1 2013 is fact 1, Dec 16 2021 is fact 5, 13 years is derived, Feb 2026 is fact 8.
  - seo.md carries the clip credit and "Not affiliated".
- **Jury fail checklist:** nothing triggers. There is no footage over 5 s unannotated, no rumor stated as fact, no leak or ending, no trailer or radio music, and no unsourced number.
- **Rule 6 ("GTA 6" in the title and the first spoken second):** the title now has it ("Will GTA 6?"). The first spoken second doesn't: the voice says "GTA Online" and only reaches "GTA 6" at 36.6 s. Flagged, not failed (same reading as r4).
- **Hook rule (Isac 2026-11-18): FAIL.**
  - The payoff `2013 → 2026` is on screen by 2.0 s, so that half passes.
  - Frame 0 carries 10 words of printed type, because the new plate's credit chip sits right above the 5-word caption.
  - LESSONS (gta-pc, Delta long-form): "a clip credit on frame 0 counts toward the 5-word cap". Hook is capped at 6.
  - This is also the gta-editions r2 lesson: "a round-1 fix can break a rule the first cut kept". The new plate, added for r4's fix 1, broke the frame-0 count that r4 passed.

## Scores
| Axis | Score | Why |
|---|---|---|
| Hook | 5.0 | Real gain: frame 0 is now a GTA picture (a dimmed desert plate with cars behind the rack), the 0–3 s motion is the best this film has had (0.827), the voice says "GTA Online" from 0.2 s, and `2013 → 2026` slams in by ~1.1 s. But frame 0 prints 10 words (caption + the `GTA V GAMEPLAY · ROCKSTAR, 2013` chip), and the tags add `2013` twice, so there are four text blocks before a thumb stops. That caps Hook at 6. The credit-on-frame-0 mistake is written in LESSONS (gta-pc), so it costs a full point: **5.0**. |
| Retention | 6.5 | Changes come every 1–1.5 s through most of the film: slaps, the four plates (now moving: bmx, river, street), red LEDs, the push and the unplug with sparks, the roll with ticks, Zelnick's strip, the vote tags and `?` stamp, and the loop. Soft spots: **4.5–9.6 s**, the same rack with two quote strips, where only the second strip's arrival (≈ 6.5 s) and a caption swap change anything for 5 s; **29.1–30.9 s**, a 1.7 s silent hold after the stamp, the film's top beat sitting on dead air; **34.2–35.2 s**, 1 s of silence between Zelnick and the vote. The vote itself has more life than r4 (the tags on their words, the `?` stamp). |
| Clarity | 6.5 | The idea is clear to a 14-year-old: it launched rough, the old versions were shut down, and it's still running 13 years later. But reads stack: **0.0–1.6 s**, four text blocks (chip, caption, two dated tags); **7.0–9.6 s**, three reads (the caption "…would be shaky", the "temperamental" strip, the "buy and add more servers" strip), with the caption's "shaky" and the strip's "temperamental" side by side; **28.5–29.1 s**, the stamp lands while the caption, `2026`, `SINCE OCT 2013` and `NEWER CONSOLES + PC` are all up, five reads, and the stamp covers the newer-hardware tag. r4's 30.6–32.0 pile-up is fixed (the stamp and 2026 are gone by 31.0 s, and the quote and credit arrive together). |
| Truth | 8.5 | Every spoken line matches BRIEF.md (table below). The pre-launch warnings sit before the date, NBC's words are NBC's and credited, Zelnick's on-screen excerpt is exact with his hedge, and the unplugged consoles keep their lights on (only the versions ended). Held at the bar, not above it: (1) the hook "outlived its consoles" is still a figure. BRIEF.md has no hardware end-of-life source, and the scope sits only in the `PS3 2013 / XBOX 360 2013` tags and the 2021 card; (2) "October 1st, 2013, it went live…" and the `OCT 1, 2013 / WENT LIVE` card still play over GTA V single-player footage from July 2013, and frame 0 now puts the same footage behind "GTA ONLINE OUTLIVED". It's labeled `GTA V GAMEPLAY · ROCKSTAR, 2013` both times, so it's loose, not false. |
| Motion & design craft | 6.5 | The good: the paper closet still reads as hand-made; the rail is clean on every frame; the hard cut is gone; the plates are moving ranges now; the unplug (cables whip out with spark bursts, 24.0–24.3 s) is the best-crafted move in the film. The flaws: the same narrow centred rack on 8 of 10 beats; the grey shelf slab fills the bottom ~520 px all film, with the top ~600 px empty pegboard on most beats, including the poster; the 720p plates are blown up and soft; the stamp lands on top of the `NEWER CONSOLES + PC` tag. |
| Voice & sound | 5.5 | The hook is in the first words, there is no music, the levels are right (−14.0 LUFS), and the plug pops have weight. But the hero sound is gone again: r5 pulled the `STILL RUNNING` stamp onto the word "still" (28.5 s), where the gate silences it, and left 1.7 s of room tone after "running." with nothing in it. LESSONS (Voice: "the biggest visual beats need a sound… move the stamp into the next pause rather than keep it mid-phrase"; Delta batch: "a hero hit placed inside a spoken word") already names this, so it costs a full point (6.5 → 5.5). The plug pops at −5.7 dBFS sit only ~2.5 dB under the voice peaks. The read stays even, with little lift on "still running". |
| Loop & ending | 7.5 | The last frame (39.4 s) matches frame 0 (plate, caption, rack, old consoles cabled in), and "…or GTA Online?" hands into "GTA Online outlived…". The tags are identical, and a neutral red `?` sits between them. It still hangs on GTA Online's own rack with the newer hardware plugged in, a slight tilt. |
| Shareability | 6.5 | `STILL RUNNING` over `2026 / SINCE OCT 2013` is a clean poster, and the vote is real comment bait. But the share image is still the stock "server rack" icon, with ~650 px of empty pegboard above it and a grey slab below. Nothing in it says GTA except the words. |

**Overall: 6.5** ((5.0 + 6.5 + 6.5 + 8.5 + 6.5 + 5.5 + 7.5 + 6.5) / 8 = 52.5 / 8 = 6.56, not rounded up).
**Truth: 8.5**

For the record: r1 6.8 / T 8.5, r2 6.7, r3 6.5, r4 6.9, r5 6.5. This round dropped 0.4. The two full-point penalties are both mistakes the fix round itself introduced: the plate's credit on frame 0, and the stamp moved onto a word.

## Verdict: **FAIL / don't post** (overall 6.5 < 7.0; Truth 8.5 meets the bar exactly)
The r4 fixes mostly landed:
- the moving plates;
- no hard cut;
- the stamp and 2026 off before Zelnick;
- the quote and credit together;
- the vote tags on their words plus a `?` stamp.

Two of them broke rules the r4 cut kept:
- **Frame 0 now reads 10 words.** The opening plate (fix 1) brought its credit chip onto frame 0.
- **The hero stamp is silent.** It was moved onto "still" so it could leave early, and it now lands on a word with no sound, followed by 1.7 s of dead air.

This is the pattern LESSONS warns about: five rounds, with scores between 6.5 and 6.9, and each round's fixes create new flaws. **Recommend parking the film**, or a rebuild around a new hero image rather than a sixth patch round. If one more pass is spent anyway, fixes 1 and 2 alone would likely restore ~6.9 to 7.0. Clearing the gate with any margin needs fix 3.

## Claims checked
| Time (voice) | Voice / screen | Source (BRIEF.md) | Verdict |
|---|---|---|---|
| 0.2 | "GTA Online outlived its consoles." `GTA ONLINE OUTLIVED ITS CONSOLES.` + `PS3 2013` / `XBOX 360 2013` tags; `2013 → 2026` at ~1.1 s; GTA V plate behind, chip `GTA V GAMEPLAY · ROCKSTAR, 2013` | facts 1, 5, 6, 7; derived 13 | OK as a figure, scoped by the dated tags and the 2021 card. No hardware end-of-life source. The footage behind "GTA ONLINE" is GTA V (labeled) |
| 3.2 | "Before launch, Rockstar was adding servers around the clock." + "…buy and add more servers…" `ROCKSTAR NEWSWIRE · SEPT 2013` | fact 2 | OK, pre-launch, before the date |
| 7.0 | "It even warned the first days would be shaky." + "…even more temperamental…" | fact 2 | OK. "Shaky" is a gloss, and the strip keeps Rockstar's word with "…" at both cuts |
| 10.0 | "October 1st, 2013, it went live on PS3 and Xbox 360." `OCT 1, 2013 / WENT LIVE · PS3 · XBOX 360 / TAKE-TWO` | fact 1 | OK. The plates under it are GTA V single-player (July 2013), labeled |
| 16.0 | "Day one? Lags and complete outages." `"…lags and complete outages."` `NBC NEWS · OCT 1, 2013` | fact 3 | OK. The strip comes after "Day one?" |
| 19.6 | "In 2021, Rockstar shut down the PS3 and Xbox 360 versions." `DEC 16, 2021 / PS3 + XBOX 360 VERSIONS / SHUT DOWN` `ROCKSTAR, JUNE 2021 · VIA VGC` | fact 5 | OK, scoped. The consoles keep their lights on after the unplug |
| 24.9 | "GTA Online kept going." `NEWER CONSOLES + PC` | fact 6 | OK. The year roll (2013 → 2026) has no label while it moves |
| 27.5 | "Thirteen years later, it's still running." `2026` + `SINCE OCT 2013`, stamp `STILL RUNNING` | fact 7, derived | OK (Oct 2013 → Nov/Dec 2026 = 13 whole years) |
| 31.0 | "Take-Two's boss has every reason to believe they'll keep supporting it." + "…every reason to believe we'll continue…" `STRAUSS ZELNICK · TAKE-TWO CEO · FEB 2026` | fact 8 | OK. Exact excerpt, hedge kept, quote and credit arrive together |
| 35.4 | "Which lasts longer? GTA 6, or GTA Online?" `GTA 6` / `?` / `GTA ONLINE` | fact 9 | OK. Both exist, and the tags are identical |
| poster | `STILL RUNNING` + `2026 / SINCE OCT 2013` | fact 7, derived | OK |
| seo.md | Title "GTA Online Outlived Its Consoles. Will GTA 6? 😮"; description, sources, clip credit | facts 1–9 | OK (see packaging) |

## Did the r4 fixes land?
| r4 fix | Status |
|---|---|
| 1 Open on real GTA | **Landed, and broke the Hook rule.** There's a dimmed `open` plate at 0–1.6 s, but its 5-word credit chip is on frame 0 (10 words) |
| 2 Vote re-hook | **Mostly landed.** The tags arrive on their words, and a red `?` stamp sits between them. The tag slaps are inside the spoken line, so they're silent |
| 3 One read at 30.5–32.0 | **Landed** (stamp and 2026 gone by 31.0 s; quote and credit together). The stamp now **lands on "still"**: silent, a five-read pile-up at 28.5–29.1 s, and 1.7 s of dead air after |
| 4 No hard cut mid-word | **Landed** (0 hard cuts) |
| 5 Replace the frozen sky | **Landed** (bmx / river / street ranges move) |
| 6 Bottom third | **Not landed** (the grey slab is unchanged) |
| 7 End-question intonation | Not checked with Whisper this round. The in-mix check still hears "…or GTA Online." with a period |
| 8 Plug pop 2 −2 dB | **Not landed** (−5.7 dBFS peak, ~2.5 dB under the voice) |
| 9 Dated tags for scope | **Landed** (`2013` under each tag), but this adds words to frame 0 |
| 10 Poster | **Landed** (clean, no ghost tag). The top ~650 px is still empty pegboard |

## Fixes, ranked by impact
1. **0.0–1.6 s: get frame 0 back to 5 words (Hook +1–1.5).**
   - Take the `GTA V GAMEPLAY · ROCKSTAR, 2013` chip off frame 0. Let it ink in at ≥ 1.7 s, or move the credit to the description only for the 1.6 s opening plate (seo.md already credits it). Keep the chip on the 9.7–15.3 s plates.
   - Drop the `2013` lines from the frame-0 tags (show them from 1.2 s with the `2013 → 2026` chip).
   - Re-count the words on the rendered frame 0, not in the plan.
2. **28.5–31.0 s: give the hero stamp its pause and its sound (Voice/sound +1, Retention, Clarity).**
   - Move `T.stR` back into the pause: land the stamp at ≥ 29.25 s (0.18 s after "running." ends at 29.07 s), with the stamp hit there. It sits at about −10 dBFS, as in r4.
   - Hold it alone to ~30.6 s, then peel the stamp, 2026 and SINCE OCT 2013 by 30.95 s.
   - That also fills the 1.7 s of dead air.
   - Peel `NEWER CONSOLES + PC` before the stamp lands, so the stamp never covers it.
3. **Wow: make the share frame a GTA image, not a server icon (Share, Hook, Craft).**
   - The poster and 8 of 10 beats are the same centred rack.
   - At the stamp, play an unused moving range of the official GTA V Gameplay Video, dimmed 35–50 %, behind the closet, seen through a torn hole in the pegboard or as a "screen" on the newer console. Keep it under 5 s, label it after the beat, and lint it.
   - The `STILL RUNNING` frame then says GTA without words.
   - Fill the top ~600 px: lower the camera or raise the rack 200 px, so the shelf slab shrinks to ≤ 300 px.
4. **4.5–9.6 s: break the 5 s two-strip hold (Retention, Clarity).**
   - Show one strip at a time: "…buy and add more servers…" through 6.5 s, torn off on the snap, then "…even more temperamental…" alone.
   - On "around the clock", push the camera 1.00 → 1.12 into the slots being filled, so the beat travels ≥ 250 px.
5. **34.2–35.2 s: close the silent gap (Retention).**
   - Bring the vote in ~0.5 s earlier, or put the strip tear plus a swish in the gap. Dead air before the last line is where the swipe happens.
6. **Bottom slab (Craft).**
   - The ~520 px grey shelf under y 1400 is dead for 39 s.
   - Lower the shelf 150 px and scale the rack and consoles up ~12 %, or run the amber cables down into a cable tray on the cabinet front with a blinking port.
   - Then pixel-scan the rail again.
7. **24.0–24.2 s: plug pops −2 dB (Sound).**
   - Their −5.7 dBFS peak is ~2.5 dB under the "versions" voice peaks; LESSONS asks ≥ 3 dB.
   - −7.5 dBFS keeps the weight.
8. **End-question lift (Sound, Loop).**
   - Five rounds of a flat "…GTA Online." Split the line into "Which lasts longer?" and "GTA 6… or GTA Online?" with a 0.35 s written gap, and check that F0 rises on "Online".
   - Or put a rising two-note paper SFX in the gap.

## seo.md packaging
- **Title** "GTA Online Outlived Its Consoles. Will GTA 6? 😮":
  - GTA first, and it matches the frame-0 caption word for word.
  - It now carries "GTA 6" (rule 6 for the title).
  - "Will GTA 6?" invites a comment, but it reads as "will GTA 6 outlive its consoles?", while the film's end question is "which lasts longer?". Pin the comment to match the title, or keep both.
- **Description:**
  - Scoped ("the consoles it launched on", "PS3 and Xbox 360 versions").
  - Every fact sourced, with 13 years marked as our arithmetic.
  - It explains the voice's "shaky" with Rockstar's word, and says where the clips appear (opening and launch-day card).
  - The clip credit and "Not affiliated" line are present. Good.
- **Cover, pinned comment, keywords, hashtags:**
  - Cover `STILL RUNNING` matches the poster.
  - The pinned comment is the vote.
  - Keywords and hashtags (#GTAOnline #GTA #GTA6) are fine.
- **Rule 6, first spoken second:** still not met (the voice opens on "GTA Online"). It's a GTA Online history film, so this is Isac's call.

## Generic / template risk
- The green-LED server rack is the stock "online" icon, and it sits centred on nearly every beat. The paper finish keeps it from reading as AI-made, but not from reading as an infographic.
- The newsprint caption plus navy credit band is the Delta house look. Fine, but with a 5-word credit chip it now crowds frame 0.
- The two best moments still break the template: the real GTA plates (0 s, 10–15 s) and the unplug with sparks (24 s). The poster has neither.
