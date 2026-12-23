# Jury: cleanphone (#54), r2, judged cold 2026-12-23

Files: film/cleanphone/out/cleanphone-vo.mp4 (34.2 s, 1080x1920, 30 fps, 1026 frames) and cleanphone-voice-only.mp4.
What I measured: -14.0 LUFS integrated, -2.6 dBTP, LRA 4.4 LU, no black frames. pacecheck: 0 hard cuts, motion 0.51 at 0-1 s and 0.391 at 0-3 s, 0.9 % still frames, no frozen stretch. Seam SSIM (first frame vs last frame) 0.976. In-context Whisper WER 0 on all 12 lines. "end" was heard as "So, wipe or window spray." with a full stop, not a question mark.
Hits, measured as the loudest 50 ms against the voice-only median: clicks -9.8 and -6.4 dB, knock -6.5, slaps -6.5 to -6.6 (w4 and w5 sit under words on purpose), hero thump -2.7 dB. The hero is now about 3.9 dB above every other hit (in r1 the gap was about 2 dB).

## Did the r1 fixes land?
| r1 fix | Status |
|---|---|
| 1 A10 off the sort act, cloth line in A5 order | **Landed.** A10 is up 25.6-28.9 s with no packet on stage and is gone by 29.2 s. The sort act shows A5 exact, with DISINFECT → THEN cloth. "Even so," is still in the voice (see Truth). |
| 2 Desk band job in every act | **Landed.** Act A has the dirty phone on the desk, B the bag, towel and bottle, C-E the discard pile. The LESSONS repeat is cleared. |
| 3 Hero wipe pull, push, own stamp sound | **Partly.** A long cream sheet (about 530 px) now pulls out at 16.3-16.6 s and drops to the desk. It is a straight strip, not the S along the crimp. I can't see the 1.00 → 1.08 push between 16.6 and 18.0 s. No rip and no ink-press were scheduled: events.json has 9 events, the hero is still the one `thump`, and film.js TYPE (line 1343) has no `rip` or `print2` entry even though ripS/printS exist. |
| 4 Sweep cleans, pad clear of the bump | **Landed.** The band is lighter, and at 19.6 s the pad stops about 55 px short of the camera plateau. |
| 5 Bigger frame-0 props, dirty phone | **Landed.** Packet is about 480 px wide, bottle about 270 px with trigger, and the phone on the desk has smudges. |
| 6 Loop pop | **Landed.** 33.6-34.2 s only orbits, the same bottle drawing is used, and SSIM is 0.976. The chip is off both ends (accepted for parity). |
| 7 Low-point droplet shutter (shareability) | **Not done.** 11.5-13.5 s is still a six-dot puff and a plate drop. |
| 8 Grime glyphs | **Landed** (fingerprint whorls). |
| 9 Coating two notches, dashed line | **Landed.** |
| 10 End line rise | **Not landed.** Whisper still hears a statement. |

## Scores
| # | Criterion | Score | Why |
|---|---|---|---|
| 1 | Hook | 7.0 | Frame 0 has 5 words (WHICH ONE?, WIPE, WINDOW SPRAY) and no caption yet. It shows a real dirty phone and two bigger choices, and the frame-0 motion clears the 0.30 bar. "alcohol wipes" is readable in the caption by 0.3 s, and the search bar is up by 2.5 s. As a still it is still a quiz card: nothing is happening (no trigger mid-squeeze, no drip). It is also the same WHICH ONE? opener as the last three films. The top 15 % is dark and empty. |
| 2 | Retention | 7.0 | Something changes on screen every 1.5 s or less. Re-hooks come at 10.6 (Apple's plate), 14 (packet), 16.3 (sheet pull) and 26 (coating twist). 17.8-25.6 s is a steady run of do/don'ts with no re-hook for about 8 s, right at the limit. There is no hit at all from 16.97 to 25.66 s, so the ✕ drops and the bottle drops at 21-25 s land silent. |
| 3 | Clarity | 7.0 | The sort act now reads in Apple's order: wipe to disinfect, then a damp cloth. The leftover muddle: "Even so, cleaning products wear down its coating" right after the wipe is blessed, and the film never says whether the wipe counts. Meanwhile the used wipe sheet and pad lie in the discard pile with the bleach and peroxide right under the A10 plate (26-29 s). A 14-year-old can still leave with "wipes are OK but they ruin the coating?" "Clean" vs "disinfect" (A6/A8: damp cloth for everyday cleaning) is no longer spelled out. |
| 4 | Truth | 8.5 | Window cleaner and aerosol scope is correct. A11 never appears on screen (film.js line 82, checked against the frames). The reason given is A8 (current models), exact and with "unless following the instructions for disinfecting your iPhone" kept whole. The spray is GLASS CLEANER · EXAMPLE through the story act and WINDOW SPRAY on the choice cards. The mist stops short of the glass. 70 %: the packet reads 70% ISOPROPYL ALCOHOL WIPE, the A1 plate is the whole sentence with GENTLY and EXTERIOR SURFACES underlined, and Whisper hears "70 % alcohol wipe". Dropping "isopropyl" in the voice is OK only because the plate is up (a 70 % ethyl wipe is not on Apple's list). The cloth line "Wipe to disinfect, then a damp cloth." matches A5's order exactly ("After disinfecting, wipe with a soft, slightly damp (with water), lint-free cloth."), and the A5 plate is exact. The coating plate A10 is exact and no longer sits over the packet. What stops a 9: "Even so," still ties Apple's general "cleaning products will diminish the coating" to the allowed wipes, and the used wipe on the desk under the A10 plate draws the same link in the picture. Apple doesn't say whether the listed disinfecting wipes count. The error leans toward caution, but it is still an inference the source doesn't make. The scope chip is up 0.8 s to about 5 s. No SAFE stamp. The search bar is RE-CREATED for its whole time. |
| 5 | Motion and design craft | 7.0 | The desk-band repeat is fixed, and type, plates and safe zones are clean (no label past x 930, labels above the desk). Against that: the hero sheet is a flat strip, not the promised S tear; the hero push isn't visible; the stamp rides the shrunken packet onto the phone at 18-20 s (packet overlaps the phone again); and the top 15 % stays a dark empty band through every act. The kit (cream plates, WHICH ONE? card, one coral stamp) is now the factory template. |
| 6 | Voice and sound | 7.0 | Hook in the first words, even pace, WER 0, no music, loudness on target, and the hero thump is now the clear loudest hit (+3.9 dB over the rest). But the round-2 sound plan didn't ship: no rip under "wipe", no ink-press, and five identical paper slaps. The 9 s stretch with no hits covers six visual drops. The end line still lands flat. |
| 7 | Loop and ending | 8.0 | "So, wipe or window spray?" → WHICH ONE? → "Apple says alcohol wipes are fine." is a true answer loop. The pop is gone and SSIM is 0.976. The scope chip is off at both ends, which keeps parity. It loses half a point because the voice doesn't ask the end question with a rise. |
| 8 | Shareability | 6.0 | The screenshot is still ON APPLE'S LIST on the packet. It's accurate but polite. The "my friend Windexes his phone" beat (10.6-13.9 s) is unchanged and has nothing to send. r1 fix 7 was skipped. |

**Overall: (7.0 + 7.0 + 7.0 + 8.5 + 7.0 + 7.0 + 8.0 + 6.0) / 8 = 7.19 → 7.1** (not rounded up)
**Truth: 8.5**
**Verdict: PASS the gate (7.0+ and Truth 8.5+): fix then post.** It is below the 8.0 needed for a straight "post". The previous factory film, deleteapp, ended at r2 7.0 / Truth 8.5, so this beats it by 0.1, and it is up from its own r1 score of 6.8. Fixes 1-3 below are cheap and would make it clearly better than the last one.

## Fixes, ranked by impact
1. **25.96 s `coating` + 26-29 s desk (Truth + Clarity).** Change "Even so, cleaning products wear down its coating." to "Other cleaning products wear down its coating." (8 words; Whisper-check it), or keep the line and add a small chip under A10 on 26.5-28.9 s: **CLEANING SECTION · APPLE SUPPORT**. Move the used wipe sheet and pad out of the discard pile (off the desk by 25.5 s), so only spray, bleach and peroxide sit under the coating plate. Then nothing on screen links the wipe to the coating loss, and Truth can reach 9.
2. **10.6-13.9 s low point (wow and Shareability).** Fix 7 from r1, still open. On "don't" (about 11.2 s) freeze about 25 mist droplets in a cone in mid-air. Drop the A8 plate between nozzle and glass like a shutter, so the droplets tick off its edge and never reach the phone. Put a knock on the plate landing (12.96 s already has one) and a 3-4 tick patter for the droplets in the 0.8 s pause. That's the frame people send.
3. **16.3-16.6 s hero sound (Voice).** Schedule the rip that already exists: add `rp: 'rip'` to TYPE/GAIN in film.js, `under: true`, starting on "wipe" (about 16.3 s), measured ≥ 3 dB under the words. Add `print2` 0.08 s after the thump at 16.77 s for the ink press. The stamp's sound should be one nobody has heard earlier in the film.
4. **16.97-25.66 s silent stretch (Retention + Voice).** Give the three ✕ rings on the edge-on phone (21-22.5 s) quiet ticks, and give the bleach and peroxide drops and ✕s (23.3-25.4 s) one paper slap each, all in gaps or `under` at ≥ 6 dB below the words. There should be no stretch over 4 s without a hit.
5. **31.79 s end line (Loop + Voice).** "So... wipe, or window spray?" still reads as a statement. Try `say` "Wipe... or window spray?" (dropping "So"), or regenerate with a different seed only for `end`, until the pitch rises on "spray". Re-check WER.
6. **16.6-18.0 s hero push (Craft).** The 1.00 → 1.08 push isn't visible. Scale the whole packet+stamp group 1.00 → 1.10 over 1.2 s (ease-out), and hold the stamp un-shrunk until 18.2 s before the packet docks onto the phone. Also stop the packet overlapping the phone's top edge at 18-20 s: dock it ≥ 24 px clear.
7. **16.3 s sheet shape (Craft, wow).** Tear the sheet along an S-curve: give the strip two bends of about 30 px amplitude while it pulls, then let it straighten as it falls to the desk. It's a cheap change, and it makes the move feel physical instead of looking like a slid rectangle.
8. **0.0-1.5 s frame 0 (Hook).** Frame 0 is the same quiz card as the last three openers. Make one thing happen in the first second: the spray trigger half-squeezed with three droplets hanging toward the dirty phone (stopping ≥ 60 px short), and the packet's corner already lifting. Keep it to 5 words. Fill the empty top band (y 0-260) with a dim echo of the wood or a lamp falloff instead of flat dark.
9. **29.2-31.8 s sort act (Clarity).** Under the cloth tile, add a tiny line **ALSO FOR EVERYDAY CLEANING** (A6), so the clean vs disinfect distinction survives the new A5 order.

## Generic or AI-made looks
- WHICH ONE? card + ? chip + cream quote plates + one coral stamp is now the house template (silentalarm, deleteapp, cleanphone). It's clean but recognisable, and frame 0 looks like the last three openers.
- Five identical paper slaps plus a silent middle make the soundtrack feel stock.
- The dark empty top band over a centred stage reads like a template stage, not a built scene.

## Checks asked for
- Window cleaner / aerosol scope: A11 is never on screen. The spray is EXAMPLE in the story act and the neutral WINDOW SPRAY on the choice cards. OK.
- Coating line: the A10 plate is exact and no longer over the packet. The voice "Even so," and the used wipe in the discard pile under the plate still hint that the wipe is the culprit (fix 1). Not a Truth fail; it caps Truth at 8.5.
- 70 % isopropyl: the packet and the A1 plate say isopropyl, the voice says "seventy percent alcohol wipe". Acceptable while the plate is up (14-21 s).
- "Wipe to disinfect, then a damp cloth.": matches A5's order and wording. The A5 plate is exact. OK.
- Scope chip off the end card: accepted. It is off at both ends of the seam, so parity holds.
- RE-CREATED on the search bar for its whole time on screen. EXAMPLE on every story-act frame. One coral stamp. No SAFE or HARMLESS wording.
