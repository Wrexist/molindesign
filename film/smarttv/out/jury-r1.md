# Jury r1: smarttv ("Your TV knows what you watch.")

Judged cold on 2026-12-03 from `out/smarttv-vo.mp4` (35.07 s, 1080×1920, 30 fps), `out/smarttv-voice-only.mp4`, `out/check/sheet.jpg`, `out/pace.txt`, `out/events.json`, BRIEF.md, TREATMENT.md and `vo/script.json`. I pulled my own frames at 540 px wide (0.0, 0.5, 0.8, 1.0, 2.0, 2.2, 2.5, 8.5, 11.0, 14.5, 15.0, 15.5, 15.9, 16.3, 21.5, 22.5, 23.0, 25.0, 25.4, 25.8, 26.3, 26.9, 27.5, 28.3, 29.5, 32.5, 33.6, 34.6, 34.9 s, plus the first and last encoded frames).

## Measurements
| Check | Result |
|---|---|
| Duration | 35.07 s; last word ends 34.58 s (Whisper), so the tail is 0.49 s ✓ |
| pace.txt | 0 hard cuts, motion 0–1 s 0.417, 0–3 s 0.378, median 0.251, 4.0 % still frames, no frozen stretches ✓ |
| Loudness | −13.9 LUFS integrated, true peak −2.6 dBTP, LRA 4.1 LU ✓ |
| Black frames | none ✓ |
| Unhinted Whisper small.en on the finished mix | all 12 lines word-perfect ("Vizio", "Roku TVs", "2017", "FTC" all heard) ✓ |
| Jury meter (jmeter.py) | PASS, voice median −13.3 dB; every hit ≥ 3.5 dB under. **Hierarchy wrong:** the hero thump `ft` −18.5 is quieter than the camcorder knock `sc` −16.9 and level with `ag` −17.8, `vz` −17.8, `lk` −18.0 |
| Loop seam (first vs last encoded frame) | SSIM 0.973 ✓ |
| Frame 0 words | 3 (YOUR TV KNOWS) ✓; the caption joins at about 0.3 s |
| Scope chip | IF YOU SAID YES AT SETUP · SAMSUNG fades in at 0.8 s and is fully readable at 1.0 s ✓ |
| Search phrase | the bar is empty at 2.0 s, half-typed at 2.2 s ("IS MY SMART"), and complete at about 2.5 s ✗ (the bar is 2 s) |
| Screenshot frame | three settings cards from about 31.9 to 34.4 s (≈ 2.5 s) ✓ |

## Truth check (sources fetched raw today)
- **Samsung ANS10010616** (curl 200): S1, S2, S3, S4 and S5 match word for word. On-screen "…AT ANY TIME." ✓, "…GO TO THE SETTINGS MENU…" ✓, S3 plate whole ✓. **Error:** the S2 plate (10.0–14.0 s) ends "…WATCHING THEM" with no closing "…", but Samsung's list goes on ("Smart TV identifiers, including your Personalized Service ID", "IP address"). That repeats LESSONS (detect r1, memory r1, voiceclone r1: every quote cut from a list gets "…" at each cut). **−1.0**
- **Roku TV User Guide 14.5 US** (PDF, pdftotext): R8, R9, R11 and R12 match. The plate "…COLLECT INFORMATION ABOUT WHAT YOU WATCH… ON DEVICES LIKE MEDIA PLAYERS AND CABLE BOXES CONNECTED TO THE HDMI OR AV INPUTS." ✓, the path card ✓, "…YOU CAN DISABLE IT…" ✓. "On Roku TVs, it covers your cable box too." ✓
- **VIZIO Viewing Data Supplement** (curl 200): V14, V15, V16 and V17 match, and the plate "…VIZIO ALSO LICENSES VIEWING DATA TO ADVERTISERS…" ✓. **Overclaim:** the fine print **NOT IDENTIFIABLE TO YOU, VIZIO SAYS · UNLESS YOU AGREE SEPARATELY** (20.6–23.0 s) turns V16 into a reassurance Vizio never gives. V16 is a contract term: Vizio "prohibits [partners] from combining or associating the Viewing Data with any information that would result in the Viewing Data becoming identifiable". The sentence just before it says "VIZIO may use Viewing Data with information from data brokers or advertisers, such as demographic data, smartphone location, web history, and purchasing history". So "not identifiable to you" says more than the maker's own words, which the house rule forbids. **−1.0**
- **FTC, Feb 6 2017:** my fetch of ftc.gov returned 404 to plain curl, and a retry with a browser user-agent was refused by this session's permission classifier, so **I could not read the release raw**. The voice ("the FTC said Vizio didn't ask") is scoped as a charge, and the picture carries FEB 2017 · FTC with **DIDN'T ASK / FTC SAID** inside the stamp and no numbers. That matches the brief's WebFetch reading ("without consumers' knowledge or consent") and what I know of the release. It's acceptable as built, but still unconfirmed raw.
- Opt-in stance kept: no "spying", no eye, no camera on the TV, no switch drawn ON, receipt rows tagged MADE-UP EXAMPLE (the tag drops out from the Roku scene on while the rows stay; minor). No phone numbers or domains are shown. Nothing claims AI. No music.
- Smaller risk: from 14.0 to about 15.8 s the paper camcorder sits **un-struck** next to the TV. Its cream strike arrives at about 15.9 s, after "screen" (15.52) and as the wipe starts. With the sound off, an un-struck camcorder beside a TV reads as "it records", the opposite of the line. The S3 plate on screen saves it, so I deducted nothing for it.

**Truth: 8.0** (10 − 1.0 ellipsis repeat − 1.0 Vizio overclaim)

## Scores
| # | Criterion | Score | Why |
|---|---|---|---|
| 1 | Hook | 6.5 | Frame 0 has 3 words and the scope chip lands at 0.8 s, both good. But as a still, frame 0 is a generic cartoon TV with a sun-and-hills screen and a 60 px receipt stub, so nothing shows *what* it knows, and the TV barely glides (the motion comes from the receipt and the chip). The search phrase is readable only at about 2.5 s. |
| 2 | Retention | 7.0 | Something changes about every 1.5 s through 0–22 s, and the voice is tight (35 s, no gap over 1.0 s). 23.0–25.6 s: the 2017 scene is a plain TV with a landscape and only the FEB 2017 / FTC chips arrive, so it reads as a pause before the low point. 26.4–27.3 s: the stamp sits still through the 1.0 s pause. |
| 3 | Clarity | 7.5 | One idea, clearly carried: it logs if you agreed, each maker names it differently, switch it off. The Roku and Vizio plates are 5–6 lines of about 30 px caps at phone size, too much to read in 2–3 s, with three cards on screen at once in 16–23 s. |
| 4 | Truth | 8.0 | See above: a repeated missing "…" and the Vizio "not identifiable" overclaim. |
| 5 | Motion and design craft | 6.5 | Paper look is consistent and the receipt is a good thread. Flaws visible at phone size: two RE-CREATED tags stacked over each other (2.3–3.2 s); a clipped "TED" tag peeking from behind the name card (6.5–9.5 s); the ADVERTISERS label on the envelope (the beat's key word) hidden under the fine-print card (20.6–23.0 s); a chevron printed over the "S" of SERVICES on the hero screenshot frame (31.9–34.4 s), on a Samsung row that has no menu path; a thin cream camcorder strike, late; the FTC TV is the same generic TV, not the brief's old TV with a setup screen and no AGREE button. The shape (quote plates + MADE-UP tag + coral stamp + maker chips) is now the channel template (giftcardscam lesson). |
| 6 | Voice and sound | 6.5 | Ming is clean and every line is heard right unhinted; the hook is in the first words; no music. The hero stamp is visually settled by about 25.7 s (on "didn't"), but its thump fires at 26.80 s, 1.1 s later, on an already-still frame. The thump is also not the loudest hit (knock −16.9 > thump −18.5), which repeats waterproof's lesson on SFX hierarchy (−1). |
| 7 | Loop and ending | 8.0 | "Does it know?" → "Your TV knows" is a real loop, the tail is 0.49 s, SSIM 0.973. The end card says DOES YOURS? while the voice says "Does it know?", a small mismatch. |
| 8 | Shareability | 7.5 | The three-names card (VIEWING INFORMATION SERVICES / SMART TV EXPERIENCE / VIEWING DATA with paths) is a genuinely useful screenshot, held ≈ 2.5 s. There's no single striking image to send apart from it. |

**Overall: 7.1** (mean 7.19, not rounded up) · **Truth 8.0** · **Verdict: don't post** (Truth under 8.5). Fix 1 and 2 alone bring Truth back to the bar; fixes 3–6 are where the overall score goes up.

For comparison: giftcardscam #47 r1 was 7.2 / T8.5, and photolocation #46 r1 was 7.1 / T8.5. This film's first cut is level with them on craft and below them on Truth.

## Fixes, ranked by impact
1. **20.6–23.0 s, Vizio fine print (Truth).** NOT IDENTIFIABLE TO YOU, VIZIO SAYS · UNLESS YOU AGREE SEPARATELY overstates V16, and Vizio's own page says it combines Viewing Data with data-broker info (smartphone location, web history). Either drop the card (the brief only required V16 *as scope*, not as comfort) or replace it with Vizio's own words, quoted with ellipses, ≥ 36 px: **"…PROHIBITS THEM FROM COMBINING… THE VIEWING DATA… [TO MAKE IT] IDENTIFIABLE…" · VIZIO** is too long for the time on screen, so the simplest true option is to remove it. Don't add any other reassurance.
2. **10.0–14.0 s, Samsung S2 plate (Truth, a LESSONS repeat).** Close the quote with "…": "…MAY INCLUDE: SMART TV VIEWING HISTORY, SUCH AS PROGRAMS VIEWED AND THE AMOUNT OF TIME SPENT WATCHING THEM…". Re-check every other plate for the same.
3. **25.7–26.8 s, the hero stamp and its sound (Voice and sound, Retention).** Hold the stamp off until the pause: ink DIDN'T ASK · FTC SAID at 26.55 s (after "ask" ends at 26.38 + 0.17) with the thump on the same frame and a camera push of 1.0 → 1.12 over 0.4 s. Re-level the hits so the thump is loudest: thump about −17.0; drop `sc` knock to −19.5 and `ag`, `vz` and `lk` to −19.0; keep ticks near −22.
4. **0.0–2.5 s, frame 0 and the search phrase (Hook; this is the wow fix).** Make frame 0 show *what* it knows: the receipt already 300+ px out with one readable row **COOKING SHOW · 42 MIN** (MADE-UP tag), so the receipt is the conflict, not a 60 px stub. Glide the TV ≥ 300 px from frame 1, and finish typing IS MY SMART TV TRACKING ME? by 1.8 s (drop the slow typewriter: pop it in whole at 1.5 s).
5. **20.6–23.0 s, ADVERTISERS label (Craft, Clarity).** The beat's key word is under the fine-print card. Put ADVERTISERS on the envelope's face in ≥ 48 px cream-on-dark, with nothing over it; if fix 1 keeps a card, move it ≥ 80 px clear of the envelope.
6. **23.0–25.6 s, the 2017 scene (Retention, Craft).** It's a plain TV with a landscape for 2.6 s. Build what the brief planned: an older, boxier paper TV showing a setup screen of grey lines with **no AGREE button** (an empty dashed slot where AGREE was at 4.1 s), arriving on "2017". That is the visual rhyme that makes "didn't ask" land with the sound off. Fill y 1215–1430 here too.
7. **31.9–34.4 s, screenshot frame (Craft, Truth hygiene).** Remove the chevron that overprints "SERVICES"; the Samsung row has no path, so give it no chevron at all. Make sure no card text runs past its card (VIEWING INFORMATION SERVICES fills the highlight edge to edge; shrink it 6 %).
8. **2.3–3.2 s and 6.5–9.5 s, stray tags (Craft).** Two RE-CREATED tags overlap under the search bar, and a cut-off "TED" tag peeks out behind the name card. Show one tag, and remove it together with its bar. Run OVER_RUN, CLIP_RUN and LABELS_RUN on frames 2.5 s and 8.5 s.
9. **14.0–15.9 s, the camcorder strike (Clarity).** The strike lands at about 15.9 s, after the line, as a thin cream bar. Strike it on "record" (≈ 14.3 s) with a thick (≥ 16 px) dark-ink X, and put the `sc` knock in the 15.52–16.0 pause.
10. **Throughout (Craft, the not-slop rule).** The plate + MADE-UP tag + coral stamp + maker-chip shape is the third film in a row to use it. Change one structural move. The receipt is the strongest idea, so let it carry more: tear the receipt tail into the envelope *on* "advertisers" in close-up, and cut it on "off" with the camera pushed in on the scissors.

## Generic / AI-made look
Nothing looks generated: the props are hand-made paper and the voice is the channel's. The risk is sameness rather than slop. The cartoon sun-over-hills screen is the most clip-art element in the film; a made-up show title card (a paper cooking-show set) on the TV would read as ours.
