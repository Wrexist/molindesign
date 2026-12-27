# Treatment: "Your smoke alarm expires." (Factory #57, smokealarm)

Voice first (Ming US_James, seed 7), every beat keyed to a word with `at(id, word)`. Engine: `film/gaspump/film.js` (#56, the most recent build with every gate): the torn-strip wipe, plates, captions, desk pass, orb() motion floor, VAD-placed hits, frame 0 and the last frame drawn as t = 0 are kept; the scenes, props and sounds are new. No people, no faces, no music, no AI tag, no brand. Cut paper on dark ink. Sources (BRIEF §3a): USFA "Smoke alarms" (U), First Alert "Do Smoke Alarms Expire?" (F). Coral only for the one hero stamp.

## Benchmarks
| Benchmark | Learn | Don't take |
|---|---|---|
| sellphone (#55, fresh jury 7.0 / Truth 9.0) | Plates keyed to the frame after the state they describe; the end card on frame 0's layout; the last frame drawn as t = 0. | A hero push that lifted a prop into the captions; a plate printing ahead of its state. |
| gaspump (#56, dropped at 6.7) | The engine and its gates (VAD hit placement, CLIP/LABELS/OVER runs, a 1–3 kHz layer on every hit). | Everything its three juries docked: frame 0 that doesn't show the subject, an icon that means something else (Wi-Fi arcs), plates under 36 px, an idle top band and desk, a half-built stage under a wipe, a low-only thud at −30 dB, a merged credit. |

## Three structures
1. **The object itself, both sides (chosen).** One big paper smoke alarm carries the whole film: its back label on frame 0 (2015 · EXAMPLE · STILL GOOD?), its face on the ceiling for the routine (battery swap, monthly test, beep), its inside for the low point (the test button lights POWER and HORN, the sensor stays dark with "?"), its back again for the payoff (the label's MFG year, the 10-year calendar, the hero stamp), and frame 0 again for the question.
2. A wall calendar counting the alarm's years. Rejected: the calendar would be the hero, not the alarm, and frame 0 wouldn't show the subject.
3. A checklist (test monthly, battery yearly, replace at 10). Rejected: no turn, and the DM-able low point disappears.

## Native move: the flip
The alarm turns over in one scaleX flip (0.5 s) with a twist: back → face as it goes up on the ceiling (`story`), face → back as it comes down (`flip`). The cover peel at `low` is the same move on the cover alone.

## Layout
- **A, the back (hook, stake, ask).** Ceiling strip in the top band (empty base plate, swinging light pull). The alarm's back (760 px) glides up 300 px from frame 0; label 2015 + EXAMPLE, STILL GOOD? above; MFG inks in at 0.5 s; scope chip SMOKE ALARMS · US FIRE ADMINISTRATION at 0.8 s (44 px, to ~6 s). The search bar DO SMOKE ALARMS EXPIRE (RE-CREATED) replaces STILL GOOD? as the hook ends. On "goes off" the alarm shrinks left and rings; a 2-minute ring drains round it, < 2 MIN, plate U3 cut with "…" on the right. On "old" the year turns to ????, a ? swings in the pause.
- **B, the ceiling (story, guess, low, reset).** Wipe to a plaster ceiling. The alarm flips face-out (660 px) with EXAMPLE · 9-VOLT ALARM. Its battery hatch drops and a 9-volt swaps on "swap" (the old one falls to the desk); a month strip JAN–DEC ticks on "every month"; a press ring on the test button, sound rings on "beeps", a teal ✓ starts drawing. **Low point / DM frame:** the ✓ stops, the cover peels; inside, the test button's traces light POWER (battery) and HORN (horn disc); the sensor chamber stays dark with ? and a SENSOR tag; plate F8 · FIRST ALERT; chip STILL TEST MONTHLY · USFA. `reset`: a new battery slides in with a NEW tag, the sensor keeps MADE 2015 · EXAMPLE; plate F10 · FIRST ALERT; the hatch snaps shut in the pause.
- **C, the back again (flip, label, hero).** Wipe to the dark room; the alarm twists off the ceiling and flips to its back. A loupe lifts from the desk onto the label on "date", MFG 2015 · EXAMPLE sharpens; plate F11 (cut) · FIRST ALERT. `hero`: the calendar card flips 2015 → 2025 · 10 YEARS · EXAMPLE, plate U1 · US FIRE ADMINISTRATION; in the 1.6 s pause the coral REPLACE AT 10 YEARS stamp lands on the label and SEALED 10-YEAR ALARMS: FOLLOW THE MAKER (50 px) prints under it: the screenshot frame carries rule, source and scope together.
- **End.** Wipe to frame 0's layout (STILL GOOD?, 2015, EXAMPLE, no stamp); the alarm glides back down to frame 0's place; the last frame is drawn as t = 0.

## Line → picture
| id | Line | Picture |
|---|---|---|
| hook | Your smoke alarm expires. | Frame 0 gliding; MFG at 0.5 s; scope chip 0.8 s; click: search bar replaces STILL GOOD?. |
| stake | When one goes off, you may have less than two minutes. | Alarm shrinks left and rings on "goes off"; the ring drains, < 2 MIN on "two minutes"; plate U3 (cut with "…"). |
| ask | So how old is yours? | Alarm back to centre; the year blurs to ???? on "old"; a ? swings in the pause (tick). |
| story | Say you swap the battery every year. | Wipe to the ceiling; the alarm flips face-out; hatch drops, 9-volt swaps on "swap"; NEW BATTERY · EVERY YEAR chip; EXAMPLE · 9-VOLT ALARM. |
| guess | You press test every month. It beeps. | Press ring on "press"; month strip ticks JAN→DEC on "every month"; sound rings + beep in the pause; teal ✓ starts. |
| low | But First Alert says that button mainly checks power and the horn. | ✓ stops; cover peels; POWER lights on "power", HORN on "horn", sensor dark with ?; plate F8; STILL TEST MONTHLY · USFA. |
| reset | And a new battery doesn't reset the sensor's age. | New battery slides in (NEW); sensor keeps MADE 2015 · EXAMPLE; plate F10; hatch snaps shut in the pause (thud). |
| flip | So flip it over. | Wipe; the alarm twists and flips to its back; whoosh in the pause. |
| label | Find the date it was made on the label. | Loupe from the desk to the label on "date"; MFG 2015 · EXAMPLE sharpens; plate F11 (cut) · FIRST ALERT. |
| hero | The U.S. Fire Administration says replace it ten years from that date. | Calendar 2015 → 2025 · 10 YEARS on "ten years"; plate U1; stamp REPLACE AT 10 YEARS + SEALED 10-YEAR ALARMS: FOLLOW THE MAKER in the pause (thump). |
| end | So, is yours still good? | Wipe to frame 0's layout; glide back; cut to frame 0. |
