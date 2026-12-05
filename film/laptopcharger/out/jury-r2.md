# Jury r2: laptopcharger ("Your laptop charger works on iPhone.")

Independent jury, round 2 (last round), 2026-12-05. Watched `out/laptopcharger-vo.mp4` (32.37 s, 1080×1920, 7.03 MB) as frames at 540 px wide (0.0, 0.3, 0.7, 1.0, 2.5, 6.9, 9.0, 14.6, 16.5, 20.3, 22.0, 27.5, 30.0, 30.8, 31.4, 31.8, 32.1, 32.3 s) and `out/check/sheet.jpg`. Read BRIEF.md, vo/script.json, seo.md, jury-r1.md, LESSONS.md.

## Measurements
- pacecheck: 0 hard cuts, motion 0–1 s **1.169**, 0–3 s **0.626** (r1 0.27; cap lifted), median 0.115, still frames 11.4 %, no frozen stretches.
- Loudness: I −14.0 LUFS, LRA 2.3 LU, true peak −2.6 dBFS. Blackdetect: no black frames.
- Jury meter (`jmeter.py`): voice median −13.3 dB; all 13 hits −21.5 to −18.8 dB, 5.5–8.1 dB under the voice. **PASS.**
- Listen check (faster-whisper small.en, final mix): every line heard word for word, including the new line 3 "So where does the extra power go?". "twenty" heard as "20". No music bed, no AI tag on screen.
- Safe zones: labels inside x 90–930 and above y 1450 on every frame checked.

## r1 fixes: did they land?
1. 96W from frame 0 + glide + search bar by 2.5 s: **landed** (search bar fully typed at 2.5 s). But see Hook: frame 0 now carries 6 words.
2. Scene B wow: **partly.** Plate cut to the spoken clause, dials ~400 px, needle on "needs". Hero brick still ~300 px wide at 9.0 s, phone ~160 px.
3. Line 3 re-voiced, battery green, ? beside it: **landed.**
4. FASTER CHARGING stamp off before USB-IF plate: **landed** (14.6 s shows USB-IF only).
5. EXAMPLE under the ring on the screenshot frame: **landed** (27.5 s).
6. Small type ≥ 36 px: **landed** (EARLIER IPHONES line ≈ 36 px).
7. End card: **partly.** 20W strip is gone by 31.8 s, but still up at 30.8 s after "How" (30.72 s); HOW MANY WATTS? headline is not on the end card at all (caption only).
8. Laptop at `mac`: **landed** (10.5 s).
9. OUR EXAMPLE on the grey brick: **landed.**

## Truth check (curl, 2026-12-05, all HTTP 200)
- Apple 105099 (Published Date: October 22, 2026): "If you have a 20W USB-C power adapter or higher-wattage USB-C power adapter—like the one that came with your Mac laptop—you can use it with your iPhone for faster charging." / "You can charge your iPhone with a USB-C cable and a power adapter that complies with the USB-C standard." / "This includes USB Power Delivery, like the cable that comes with your iPhone." / "Devices and cables that aren't compliant with the USB-C standard might not work as expected." / "iPhone 15 and later models have a USB-C connector" / "You can also charge your iPhone by connecting it to the USB-C port on your computer." / "available from Apple and other manufacturers": all verbatim.
- Apple 102574 (Published Date: October 22, 2026): "If you're not sure which Apple Power Adapter you have, check the wattage on the top or bottom of the adapter"; "use a USB-C to Lightning cable with an earlier iPhone model … Apple 18W or greater USB-C Power Adapter · A comparable third-party USB-C power adapter that supports USB-PD"; "Charge time varies with adapter, settings, usage, and environmental factors; actual results will vary.": all verbatim.
- USB-IF usb-charger-pd: "Optimize power management across multiple peripherals by allowing each device to take only the power it requires, and to get more power when required for a given application": verbatim; plate ellipses correct.
- Film: the r1 overreach is gone ("hurt" removed, battery green, EXAMPLE on the hero hold, OUR EXAMPLE on the off-standard brick). Remaining softness: the hook and title "Your laptop charger works on iPhone" are universal in words (many laptop chargers are barrel-plug, not USB-C); scoped by the USB-C STANDARD CHARGERS · APPLE chip from ~1.0 s and by `catch`. Acceptable.
- seo.md, two wording errors:
  (a) Description: "96W is an example number, not a real product." Apple sells a 96W USB-C Power Adapter, so "not a real product" is false as written. Write: "Our drawn 96W brick is an example, not a specific product."
  (b) Description "as long as it's built to the USB-C standard" and pinned comment "as long as it complies with the USB-C standard" turn Apple's condition into a guarantee (sufficiency). Write: "Apple's condition: a power adapter that 'complies with the USB-C standard'."
  Title "Your Laptop Charger Works on iPhone 😮" shares the hook's universal wording; defensible with the description's first line, but "Your Mac Charger Works on iPhone 😮" (already the listed alt) is Apple's own noun.
- No "safe", "won't fry", "any charger", Android claim, volts/amps or fire anywhere. No phone numbers or domains used.

## Scores
| # | Criterion | Score | Why |
|---|---|---|---|
| 1 | Hook | 6.0 | Frame 0 is much better (96W brick, tilted, gliding; motion 0–3 s 0.626; search phrase readable by 2.5 s): would be 7.5. But frame 0 carries **6 words** (LAPTOP CHARGER ON IPHONE? + 96W + EXAMPLE): the >5-word rule caps Hook at 6. |
| 2 | Retention | 7.0 | Changes every ≤ 1.5 s now; plate swaps per clause, dials, badge clip, purple low point, desk flip. Green scene 7.3–20.5 s is still one palette for 13 s; 11.4 % still frames. |
| 3 | Clarity | 8.0 | One idea, one read at a time; dials readable at phone size; the flip-and-read takeaway lands. |
| 4 | Truth | 8.5 | Film clean of r1's overreach; every quote verbatim and credited. Minus for the universal hook/title wording and two SEO wording errors ("not a real product", "as long as"). |
| 5 | Craft | 7.0 | Fixes landed, type ≥ 36 px, sources never share a frame. Hero brick still ~300 px in scene B (brief ≥ 520); y 1300–1450 empty in most scenes; end card has no headline; text-plate-over-props is still the house template. |
| 6 | Voice and sound | 7.5 | Hook in first words, clean read, every hit on the meter, −14 LUFS, no music. Unchanged from r1. |
| 7 | Loop and ending | 7.5 | Last frame cross-fades to frame 0, "yours?" → "Your laptop charger" flows. 20W strip still up at 30.8 s after "How"; end card shows a blank label with no HOW MANY WATTS? headline (brief rule 8 asked ≥ 110 px). |
| 8 | Shareability | 7.0 | Coral ring round 96W (EXAMPLE) is the screenshot; "flip yours" is a real tip. No surprising number to send. |

**Overall: 7.3** (58.5 / 8 = 7.31). **Truth: 8.5.**
**Verdict: fix then post** (passes the 7.0 / Truth 8.5 gate). Up from r1 7.1; still below smarttv r2 7.5 and waterproof r2 7.7.

## Polish fixes ranked by impact
1. **0.0 s, frame 0 (Hook cap).** Six words on frame 0. Cut the headline to three: **LAPTOP CHARGER, IPHONE?** (or **MAC CHARGER, IPHONE?**) so frame 0 is 5 words with 96W EXAMPLE. Lifts Hook to ~7.5 and overall to ~7.5. One-line change, no re-voice.
2. **seo.md description (Truth).** Replace "96W is an example number, not a real product" with "Our drawn 96W brick is an example, not a specific product." (Apple sells a 96W USB-C adapter.)
3. **seo.md description + pinned comment (Truth).** Replace "as long as it's built to / complies with the USB-C standard" with "Apple's condition: a power adapter that 'complies with the USB-C standard'." Consider the alt title "Your Mac Charger Works on iPhone 😮" (Apple's own noun).
4. **30.72–32.0 s, end card (wow).** Peel the 20W OR MORE strip by 30.70 s (still up at 30.8 s), and slam **HOW MANY WATTS?** ≥ 110 px above the blank label on "How" (30.72 s) with the coral underline blinking like a cursor at 2 Hz until the loop. Right now the end card is a blank tile with no headline.
5. **7.3–13.7 s, scene B.** Hero brick ~300 px wide, phone ~160 px under the Apple plate. Scale the brick to ≥ 520 px and the phone to ≥ 300 px at `faster` (12.28 s), and fill the phone's battery bar with a visible notch-jump on "faster" (13.0 s).
6. **14.2–17.0 s, dials (wow).** On "needs" (≈16.4 s) give the phone needle a hard stop with a tick hit and a 1.08× push on the phone dial, charger dial dimmed to 60 %; this is the DM-able image and it still reads as two gauges side by side.
7. **0–30 s, empty lower band.** y 1300–1450 is empty in scenes A, B and C; drop the prop row 100–120 px so the middle third and lower third both carry something.
