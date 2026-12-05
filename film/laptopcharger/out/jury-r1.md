# Jury r1: laptopcharger ("Your laptop charger works on iPhone.")

Independent jury, 2026-12-05. Watched `out/laptopcharger-vo.mp4` (32.37 s, 1080×1920, 6.75 MB) as frames at 540 px wide (0.0, 0.4, 1.0, 2.5, 5.9, 6.9, 7.4, 10.8, 12.9, 14.6, 16.8, 20.4, 21.8, 23.2, 25.0, 27.6, 29.8, 30.7, 31.4, 32.3 s) and `out/check/sheet.jpg`.

## Measurements
- pacecheck: 0 hard cuts, motion 0–1 s 0.345, **0–3 s 0.27 (WARN, < 0.30 → Hook capped at 7)**, median 0.10, still frames 13.0 %.
- Loudness: I −14.0 LUFS, LRA 2.3 LU, true peak −2.6 dBFS. Blackdetect: no black frames.
- Jury meter (`jmeter.py`): voice median −13.4 dB; all 13 hits land between −21.5 and −18.8 dB, 5.4–8.1 dB under the voice. **PASS.**
- Listen check (faster-whisper small.en on the final mix): every line heard word for word, "USB-C" heard as "USB -C", "twenty" as "20". The ring-out phantoms in `out/vo/heard.json` ("phone." after hook, "Doctor." after apple, "I just checked it. Okay." after offstd) are **not** heard in the mix. No music bed. No AI tag anywhere on screen.
- Safe zones: every label sits inside x 90–930 and above y 1450 on the frames checked (search bar right edge ≈ x 912).

## Truth check (curl, 2026-12-05, all HTTP 200)
- Apple 105099 (Published Date: October 22, 2026): A2 "…a power adapter that complies with the USB-C standard…", A3 "If you have a 20W USB-C power adapter or higher-wattage USB-C power adapter—like the one that came with your Mac laptop—you can use it with your iPhone for faster charging.", A5 "Devices and cables that aren't compliant with the USB-C standard might not work as expected.", "iPhone 15 and later models have a USB-C connector": all verbatim on the page and on screen.
- Apple 102574 (Published Date: October 22, 2026): "check the wattage on the top or bottom of the adapter" (scoped to "which Apple Power Adapter you have"; the chip says APPLE ADAPTERS, correct); "Apple 18W or greater USB-C Power Adapter … USB-C to Lightning cable with an earlier iPhone model": matches the fine print.
- USB-IF usb-charger-pd: "allowing each device to take only the power it requires": verbatim, ellipses correct.
- No "won't fry", "safe", "any charger", "100 %", no Android claim, no volt/amp numbers, no fire or sparks. Hook is scoped by USB-C STANDARD CHARGERS · APPLE from ~0.8 s and IPHONE 15 AND LATER · APPLE at `apple`.
- Overreach found: (a) `ask` "So why doesn't the extra power hurt?" presupposes "it doesn't hurt", a safety claim no source makes; the USB-IF answer is about power management, not harm. With the red battery + coral ? at 6.9 s it frames the film as a safety verdict. (b) The screenshot frame (25.0–29.5 s) shows 96W without its EXAMPLE tag, so the hero number reads as a fact about "your charger". (c) A5 is about "devices and cables"; the film applies it to a power adapter ("others", NOT USB-C COMPLIANT brick). Defensible (A2 sets the adapter condition on the same page) but a stretch.

## Scores
| # | Criterion | Score | Why |
|---|---|---|---|
| 1 | Hook | 6.5 | Frame 0 is a blank cream tile, a black phone and LAPTOP CHARGER ON IPHONE?: no conflict visible with sound off; 96W only inks at ~1.0 s (the brief's own frame-0 test was "its W label big"). Motion 0–3 s 0.27 caps at 7. Search phrase readable by ~3.5 s, not 2 s (typing "CAN I CH" at 2.5 s). |
| 2 | Retention | 6.5 | 7.3–20.5 s is one green layout (text plate over small props) for 13 s; changes are underlines, a stamp and two small dials. 13 % still frames. Flip scene (24–30 s) recovers. |
| 3 | Clarity | 7.5 | One idea, one read at a time, the flip-your-charger takeaway lands. Dial captions too small to read at phone size, so the mechanism rests on the voice. |
| 4 | Truth | 8.5 | All quotes verbatim and credited, scopes on screen; minus for the "doesn't hurt" presupposition, the EXAMPLE tag dropped on the hero hold, and A5 stretched to adapters. |
| 5 | Craft | 6.0 | Paper look consistent and clean. But the hero brick shrinks to ~330 px wide in scene B (brief asked ≥ 520, LESSONS vision ≥ 700); fine print and dial labels ≈ 30–32 px (< 36); the laptop at `mac` is a grey sliver; and the FASTER CHARGING · APPLE stamp is still on screen over the phone while the USB-IF plate is up at 14.6 s: two sources' stamps share a frame, a repeat of LESSONS energy r2 (−1). |
| 6 | Voice and sound | 7.5 | Hook in the first words, clean Ming read, hits on every gap and all over the meter, −14 LUFS, no music. "higher-watt" heard at p 0.41 in the stem; fine in the mix. |
| 7 | Loop and ending | 7.5 | Last frame is frame 0 exactly; "How many watts is yours?" → "Your laptop charger…" flows. But 20W OR MORE stays on the end card under HOW MANY WATTS? (brief rule 8: end card hints nothing), and HOW MANY WATTS? ghosts in during `twenty`. |
| 8 | Shareability | 7.0 | The coral ring round 96W is a good screenshot and "flip yours" is a real tip; nothing as sendable as a surprising number. |

**Overall: 7.1** (57.0 / 8 = 7.125). **Truth: 8.5.**
**Verdict: fix then post.** Previous factory video smarttv r2 was 7.5, waterproof r2 7.7: this first cut is below both.

## Fixes ranked by impact
1. **0.0–1.0 s, frame 0.** Blank tile + black phone has no conflict with the sound off; the 96W the viewer would recognise appears only at ~1.0 s. Print **96W** (≥ 200 px tall) on the brick from frame 0 with the half-turn tease the brief planned, and give the brick a ≥ 300 px glide over 0–1 s; slap the search bar in at 1.8 s fully typed (not typing at 2.5 s). Target motion 0–3 s ≥ 0.32 (now 0.27).
2. **7.3–20.5 s, scene B (wow fix).** The hero brick is ~330 px wide and the phone ~240 px under a big text plate for 13 s. Shrink the A3 plate to the clause being spoken (keep "…" at each cut), scale the brick to ≥ 520 px, and at `why` (14.2 s) make the two dials the hero: ≥ 420 px each across the middle third, the charger dial sweeping to 96 while the phone's needle swings up and stops on "needs" with a hard tick and a 1.08× camera push. That is the DM-able image the brief promised and it currently reads as two small gauges.
3. **4.9–6.9 s, Truth.** "So why doesn't the extra power hurt?" presupposes a safety claim no source makes, and the battery turning red under a coral ? at 6.9 s draws harm. Re-voice as "So where does the extra power go?" (same slot, 7 words) and keep the battery green with the ? beside it.
4. **13.7–15.0 s.** FASTER CHARGING · APPLE stamp still sits over the phone after the USB-IF plate rises (14.6 s): two sources share a frame (LESSONS energy r2, repeated). Peel the stamp by 14.10 s, before "Because".
5. **25.0–29.5 s, screenshot frame.** The flipped label shows 96W without EXAMPLE. Add **EXAMPLE** ≥ 40 px under the coral ring for the whole hold, so the hero number isn't read as a fact about every laptop charger.
6. **7.3–20.5 s, small type.** EARLIER IPHONES fine print and the dial captions (CHARGER OFFERS UP TO 96W · EXAMPLE / PHONE TAKES WHAT IT NEEDS) measure ≈ 30–32 px; raise to ≥ 36 px cream (LESSONS gps r1).
7. **29.8–32.0 s, end card.** HOW MANY WATTS? ghosts in under "Look for twenty…" and 20W OR MORE · FASTER CHARGING stays on the end card. Ink the headline on "How" (30.72 s) and peel the 20W strip on "How", so the end card hints nothing (brief rule 8).
8. **10.0–12.2 s, `mac`.** The paper laptop behind the brick is a grey sliver at 540 px; slide in a laptop ≥ 500 px wide with its lid line visible, on "Mac".
9. **20.6–23.9 s, `offstd`.** Apple's A5 sentence is about "devices and cables"; the grey brick's own label NOT USB-C COMPLIANT is our label. Tag it **OUR EXAMPLE** ≥ 36 px so the plate isn't read as Apple naming a charger type.

## Generic / AI-made look
None found: cut-paper props, hand-drawn label squiggles and the kraft desk read as hand-made. The text-plate-over-small-props layout in scene B is the factory's house template by now (smarttv, waterproof); it is starting to read as a formula.
