# Jury r2: smarttv ("Your TV knows what you watch.")

Judged cold on 2026-12-04 from `out/smarttv-vo.mp4` (35.67 s, 1080×1920, 30 fps), `out/smarttv-voice-only.mp4`, `out/check/sheet.jpg`, `out/pace.txt`, `out/events.json`, `out/mix.log`, BRIEF.md, `vo/script.json` and `film.js` (stamp timing only). I pulled my own frames at 540 px wide (0.0, 0.5, 1.0, 1.5, 1.8, 2.5, 4.2, 6.0, 8.0, 10.5, 12.5, 14.0, 14.4, 14.8, 15.3, 16.5, 18.5, 20.5, 22.0, 23.5, 25.0, 26.0, 26.6, 27.2, 28.5, 30.0, 31.0, 32.5, 34.0, 35.6 s and the last encoded frame), a full-res crop of the screenshot frame at 34.0 s, and measured frame-to-frame motion over 22.5–28.0 s.

## Measurements
| Check | Result |
|---|---|
| Duration | 35.67 s, inside the 30–38 s window ✓ |
| pace.txt | 0 hard cuts, motion 0–1 s 0.617, 0–3 s 0.416, median 0.269, 1.9 % still, no frozen stretch flagged ✓ |
| Own motion trace 22.5–28.0 s | grain floor ≈ 0.85; **24.6–26.7 s sits at the floor (≈ 2.1 s with only a caption highlight change)** ✗ |
| Loudness | −13.9 LUFS integrated, true peak −2.7 dBTP, LRA 4.2 LU ✓ |
| Black frames | none ✓ |
| In-context Whisper (mix.log) | all 13 lines wer 0.00; "Vizio", "Roku TVs", "2017", "FTC" heard ✓. The gate's f0 fail is the known 0.00 s vs 0.20 s placement artifact; the audio starts clean. |
| Jury meter | PASS, voice median −13.4 dB. **Hierarchy now right:** `ft` thump −16.9 is the loudest hit (3.5 dB under), then `sl` −18.5, `vz` −19.0. `of` (the turn, scissors) is the quietest at −22.8. |
| Loop seam (frame 0 vs last frame) | SSIM 0.972 ✓ |
| Frame-0 words | 3 ("COOKING SHOW · 42 MIN" on the receipt); caption arrives by 0.5 s ✓ |
| Scope chip | IF YOU SAID YES AT SETUP · SAMSUNG readable at 1.0 s ✓ |
| Search phrase | IS MY SMART TV TRACKING ME? complete at 1.5 s ✓ (r1: 2.5 s) |
| Screenshot frame | three settings cards ≈ 31.9–34.6 s; path text ≈ 36 px, names ≈ 48 px, card edge at x 920 ✓ |
| Safe zone | all labels left of x 930 and above y 1450 on the frames checked ✓ |

## Round-1 fixes: did they land?
1. Vizio "NOT IDENTIFIABLE TO YOU" fine print: **removed** ✓.
2. Samsung S2 plate closing "…": **"…WATCHING THEM…"** ✓.
3. Stamp and thump: stamp now inks at ≈ 26.72 s, in the pause after "ask", with the thump at 26.80 s; thump is the loudest hit ✓. The camera push was not built (only the stamp's own settle moves).
4. Frame 0 / search phrase: receipt now out with a readable row on frame 0, TV glides in, bar complete by 1.5 s ✓. The TV still shows the clip-art sun-and-hills, which contradicts the "COOKING SHOW" row, and the MADE-UP tag arrives at 0.5 s, not on frame 0 (partial).
5. ADVERTISERS label: clear, ≥ 48 px, nothing over it ✓.
6. 2017 scene: setup screen with an empty dashed slot where AGREE was ✓. Still the same TV, and the scene is still static for ~2.1 s before the stamp (partial).
7. Samsung chevron over "SERVICES": **gone**, no path on Samsung's row ✓.
8. Stray RE-CREATED / "TED" tags: one tag under the bar, no stray tag at 6–9.5 s ✓.
9. Camcorder strike: thick dark X on "record" at ≈ 14.4 s ✓.
10. Template sameness: unchanged (plates + maker chips + coral stamp). Not fixed.

## Truth check (sources fetched today)
- **Samsung ANS10010616** (curl 200, read): S2 "…may include: Smart TV viewing history, such as programs viewed and the amount of time spent watching them" then the list continues → plate ends "…" ✓. S3 whole ✓. S4 "…at any time." and "…go to the Settings menu…" ✓. Name VIEWING INFORMATION SERVICES ✓; no menu path drawn ✓.
- **Roku TV User Guide 14.5 US** (PDF 200, pdftotext): R9 plate "…collect information about what you watch… on devices like media players and cable boxes connected to the HDMI or AV inputs." ✓; path Settings › Privacy › Smart TV experience › Use info from TV inputs ✓; "…you can disable it…" ✓; chip says ROKU TV ✓.
- **VIZIO Viewing Data Supplement** (curl 200): "…VIZIO also licenses Viewing Data to advertisers…" ✓; path All Settings › Privacy & Legal › Viewing Data and "older TVs … Admin & Privacy" ✓; "…enable or disable…" ✓. The overclaiming fine print is gone, and nothing else reassures.
- **FTC, Feb 6 2017:** curl blocked; one WebFetch (summarising fetcher, not a raw read) returned the date "February 6, 2017", the sentence ending "to collect viewing data on 11 million consumer TVs without consumers' knowledge or consent", plus "failed to inform consumers that the settings also enabled the collection of consumers' viewing data" and the complaint's "without viewers' informed consent". That supports "the FTC said Vizio didn't ask" as a scoped charge. I could not confirm the strings word for word from the raw page; the film shows no numbers, only FEB 2017 · FTC and DIDN'T ASK · FTC SAID, so nothing on screen depends on an unverified number.
- House rules: no phone numbers or domains shown, no AI tag, no music, no "spying", no camera/eye on the TV, no switch drawn ON, RE-CREATED on the cards ✓.
- Small hygiene gaps: frame 0's "COOKING SHOW · 42 MIN" row has no MADE-UP tag until 0.5 s, and the tag is gone from ≈ 16 s to 23 s while CARTOONS / GAME rows stay on the receipt (−0.5). The scope chip "IF YOU SAID YES AT SETUP" leaves out Samsung's "or if you enabled it in your TV's Settings menu after initial setup" (S6); a fair compression, and it's attributed, not quoted (−0.5).

**Truth: 9.0**

## Scores
| # | Criterion | Score | Why |
|---|---|---|---|
| 1 | Hook | 7.0 | Frame 0 moves, 3 words, a readable receipt row, scope chip by 1.0 s and search bar complete by 1.5 s. But the still is a clip-art sun-over-hills TV next to a row that says COOKING SHOW, so the picture and the evidence disagree, and the "what it knows" isn't striking on a scroll. |
| 2 | Retention | 6.5 | Changes ≤ 1.5 s almost everywhere and the voice is tight. **24.6–26.7 s: ≈ 2.1 s still frame while the voice runs**, right before the low point: a repeat of LESSONS (wifi r2, "no unplanned still stretch over 1.0 s"), −1. |
| 3 | Clarity | 7.5 | One idea, cleanly told. The Roku plate is still 6 lines of ~30 px caps alongside two chips, a cable box and a player tag (16.2–19.3 s): too much for 3 s on a phone. |
| 4 | Truth | 9.0 | Both r1 errors fixed; only tag gaps and a fair compression remain. |
| 5 | Motion and design craft | 7.0 | All r1 layout bugs fixed (tags, chevron, ADVERTISERS, strike). Still the channel template (plate + chip + coral stamp), the clip-art landscape, and the 2017 TV is the same TV. |
| 6 | Voice and sound | 7.5 | Clean voice, every line heard right, the thump is now loudest and lands on the stamp. The turn (`of`, scissors, 30.70 s) is the quietest hit at −22.8 dB, so "switch it off" has no sonic lift. |
| 7 | Loop and ending | 8.0 | "Does it know?" → "Your TV knows", seam SSIM 0.972, short tail. The end card says DOES YOURS? while the voice says "Does it know?". |
| 8 | Shareability | 7.5 | The three-names card is a real screenshot (≈ 2.7 s, legible). No second image people would send. |

**Overall: 7.5** (mean 7.50) · **Truth 9.0** · **Verdict: post.** This clears the round's pass bar (7.0+ with Truth 8.5+). By the spec's own label it's "fix then post": the fixes below are polish, not blockers, and this is the last round. Up from r1 (7.1 / T8.0) and above giftcardscam r1 (7.2) and photolocation r1 (7.1).

## Polish fixes, ranked by impact
1. **24.6–26.7 s, the still before the stamp (Retention, a LESSONS repeat).** Build the proof on the words: on "Vizio" (≈ 25.2 s) draw the dashed empty AGREE slot in coral-outline ink, on "didn't" (≈ 25.7 s) let the receipt run fast (3 rows in 0.6 s), and push the camera 1.00 → 1.06 across 24.4–26.7 so the stamp hits a moving frame.
2. **0.0–0.5 s, frame 0 (Hook; the wow fix).** Swap the sun-and-hills for a paper cooking-show set (pot, steam, a paper chef's hat, no person) so the screen matches the COOKING SHOW · 42 MIN row, and print the MADE-UP tag on frame 0. Then frame 0 reads as "it logged *this*" with no words added.
3. **16.2–19.3 s, Roku plate (Clarity).** Cut it to "…CABLE BOXES CONNECTED TO THE HDMI OR AV INPUTS." · ROKU TV USER GUIDE at ≥ 40 px (3 lines), and drop the MEDIA PLAYER tag or the plate's first clause.
4. **30.70 s, the turn (Voice and sound).** Raise the `of` scissors click from −22.8 to about −19.5 dB with a 1–3 kHz snip, and push the camera onto the scissors 1.0 → 1.08 over 0.3 s on "off".
5. **34.0–35.2 s, end card (Loop).** Make the card say **DOES IT KNOW?** (≥ 110 px) to match the voice and the loop into "Your TV knows".
6. **16.0–23.0 s, MADE-UP EXAMPLE tag (Truth hygiene).** Keep the tag on the receipt while CARTOONS / GAME / NEWS rows are visible.
7. **22.0–22.4 s, the envelope (Craft, wow).** Tear the receipt tail into the ADVERTISERS envelope *on* "advertisers" in a 1.15× close-up instead of a mid-shot slide, so the film's one native move carries the sinking beat instead of another plate.
8. **26.7–28.6 s, stamp hold (Clarity).** The DIDN'T ASK stamp is still up under "Now, all three say…"; peel it on "Now" (≈ 28.1 s) so the turn doesn't start under the low point.

## Generic / AI-made look
Nothing looks generated; the paper props and receipt are ours. The risk is sameness: plate + maker chip + coral stamp is the house template again, and the sun-over-hills screen is the one clip-art element.
