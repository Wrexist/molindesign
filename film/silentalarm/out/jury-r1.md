# Jury: silentalarm (Factory #52), round 1

Checked: out/silentalarm-vo.mp4 (34.3 s, 1080x1920, 30 fps), sheet.jpg, poster.jpg, frames I pulled myself at 0.0, 1.0, 2.5, 12.5, 14.0, 16.0, 18.0–18.7, 19.0, 21.5, 21.7–22.4, 24.5, 25.0–26.7, 33.0, 34.2. I transcribed the mix myself with faster-whisper small.en: every line came back word for word ("630" for six thirty). Loudness -13.9 LUFS integrated, true peak -2.6 dBTP, LRA 2.8. No black frames. pace.txt: OK (0-1 s motion 0.703, 0-3 s 0.569, 13.3 % still frames, no frozen stretches). events.json has 9 hits.

## Scores
| Criterion | Score | Why |
|---|---|---|
| Hook | 7.0 | Frame 0 has 4 words (IS YOURS ON SILENT?) and is already moving. The spoken hook is in the first words, and "silent mode … stop … alarm" is on screen as a caption by 1.0 s. But the still is a stock flat-vector alarm clock at 10:10 with a small phone (about 220 px wide). With the sound off it says "alarm clock ringing", not "your silent iPhone still rings". |
| Retention | 7.0 | 34 s, no frozen stretch. Two near-flat holds: the A1 plate from 4.5 to 8.2 s (only a "?" and a shudder change) and the volume scene from 23.3 to 26.4 s (one slider, about 3 s). Two wipes land 0.8–1.3 s after their line starts (see fix 2). |
| Clarity | 7.0 | The one idea comes through (silent is fine, check Sound isn't None). But the analog clock as the hero blurs it: a 14-year-old can read the opening as "a real alarm clock rings even when your phone is silent". The volume beat is a second idea. Captions and pictures are out of sync twice. |
| Truth | 8.0 | Every voiced claim matches Apple 118444 (A1, A2, A3, A4, A5). Scope chip, EXAMPLE tags, RE-CREATED tags and iOS 27 fine print are all in place. **Repeated LESSONS mistake (gta-gators r2: a quote strip left over the wrong thing), so minus 1:** from 15.45 to about 18.2 s, Apple's "…THE ALARM STILL SOUNDS." plate stays on screen next to ANOTHER MORNING · EXAMPLE while the caption says "it only buzzes". Sound off, that reads as Apple's claim being contradicted. Smaller issues: the end card shows ♪ A SOUND under IS YOUR ALARM SET TO NONE? from 32.4 to about 33.5 s (BRIEF rule 8: hint nothing), and "Apple's fix" is stronger than Apple's "make sure" check. |
| Motion & design | 7.0 | Type is clean, the safe zones hold (content inside x 100–920, y 300–1450) and the poster frame is strong. But the look is generic flat vector, not cut paper. The pencil-on-desk band below y 1450 is identical in every scene, the top band from y 0 to 300 is empty all film, and the clock's flip at 18.4–19.0 shows a blank cream disc and then a greyed sheet fading in (the native move has no payoff). There is a 0.2 s wipe-ribbon remnant over the desk at about 26.4 s. |
| Voice & sound | 6.5 | Ming is clean: WER 0 in context, 2.6–3.5 words/s, hook in the first words. **Repeated LESSONS mistake (#609, silent transitions): minus 1.** The 4 wipes (about 8.4, 18.3, 22.4 and 26.3 s) have no hit. The planned low-point buzz in the 0.7 s gap after "only buzzes" (17.57–18.12) is missing: the only buzz event is at 7.86. The low point is silent and the film's own sound idea (bells vs buzz) is never heard back to back. |
| Loop & ending | 7.0 | The visual seam is exact: 34.2 s matches 0.0. But "Is your alarm set to None?" flows into "IS YOURS ON SILENT?", which is a different question, so the loop doesn't close. |
| Shareability | 7.0 | The SOUND ≠ NONE stamp over the ringed Sound row is a good screenshot (it is the poster). "Silent doesn't stop alarms" is fairly widely known, so the surprise sits in the None beat, which arrives at 18 s. |

**Overall: 7.0** (56.5 / 8 = 7.06). Previous factory video lowpowermode: 7.4 (r2). This is lower.
**Verdict: don't post** (Truth 8.0 < 8.5). After fixes 1–3 it is a likely fix-then-post.

## Fixes, ranked by impact
1. **15.45–18.2 s, Truth.** Peel the A2 plate "…THE ALARM STILL SOUNDS." under the ANOTHER MORNING card, so it is off screen by 15.4 s (before "But"). Show nothing quoted during the buzz, or Apple's A3 words "…or if your iPhone only vibrates" · APPLE. This takes back the point lost under LESSONS.
2. **22.11 and 25.08 s, pictures lag the voice.** "If it's too quiet" plays over the Sound NONE sheet until about 22.9 s, and "Check yours now" plays over the volume scene until about 26.4 s. Start those wipes at 21.95 and 24.95 so the new scene is fully up at the line's first word. Check every scene boundary frame by frame after the re-time.
3. **17.57–18.12 s plus every wipe, sound.** Add a dry 0.35 s buzz (about 6 dB under the voice) in the low-point gap, synced to the clock's shudder. Give each wipe (about 8.4, 18.3, 22.0 and 25.0 after fix 2) a hit of 0.15 s or less, pushed with `under: true`. Re-export events.json before gate and jmeter.
4. **18.4–19.2 s, WOW.** Make the flip pay off. The clock's back should already be the edit sheet on the flip's first half-frame, not a blank disc, and the sheet should arrive at full contrast (no grey fade). Push the camera 1.00 → 1.12 onto the Sound row so NONE lands on the voiced "None" (20.8). Then at 31.7, on "pick a sound", play the reverse: the sheet flips back to the clock, the bells ring big with arcs to the frame edges and a 1.06 camera punch. That gives the film one dead-still vs ringing contrast you can see sound-off.
5. **32.41–33.5 s, end card.** Empty the Sound value slot on "Is" (32.41), not about 1 s later. Right now ♪ A SOUND answers the end question.
6. **0.0 s, frame 0.** Make the paradox visible on the phone itself. Phone 380 px wide or more (now about 220), with a slashed-bell SILENT badge AND sound arcs coming out of the phone's alarm screen. Set the clock hands off 10:10 (the stock-ad time) to 6:30 with a small EXAMPLE tag, or keep the clock smaller behind the phone. Keep the 4 words.
7. **Loop.** Change the end card to "IS YOURS SET TO NONE?" and the frame-0 banner to "IS YOURS ON SILENT?". Both "yours" questions then chain, or the last line should lead straight into "Silent mode won't stop your alarm." Cheapest option: end voice "Is yours set to None?", which matches frame 0's "yours" pattern.
8. **4.5–8.2 s and 23.3–26.4 s, holds.** Trim the A1 plate to 2.0 s (its type is about 30 px at 1080 width, too small to read in 3.7 s anyway, so make it 40 px or more). In the volume scene, drag the slider on "volume" (23.9) and press the + key twice, so something changes every 1.2 s or less.
9. **12.82–13.5 s, detail.** The phone screen still shows a normal ringer bell after the switch clicks to silent. Swap it to the slashed bell + SILENT on the click at 12.82.
10. **Look.** The flat-vector clock and the identical pencil desk in every scene read as template stock. Add real cut-paper edges and shadow offsets to the clock and phone, and fill the empty top band (y 0–300) with the scene's colour tear instead of a dark gradient.

## Looks generic or AI-made
- An alarm clock at 10:10 is the stock-illustration default.
- The flat teal and tan vector clock has no paper grain or cut edges, despite the "cut paper" treatment.
- The same diagonal pencil on the same wood band appears in every scene.
- The blank cream disc mid-flip at 18.6 s.
