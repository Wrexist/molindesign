# Treatment: "Silent mode won't stop your alarm." (Factory #52, silentalarm)

Voice first (Ming US_James, seed 7), then every beat keyed to a word with `at(id, word)`. Engine: `film/lowpowermode/film.js` (#51), scenes, props and sounds replaced. No people, no hands, no music, no AI tag. Cut paper on dark ink. Apple Support 118444 only (BRIEF §3a); the phone screens, the edit sheet and the Sounds & Haptics slider are RE-CREATED; 6:30 AM is our EXAMPLE and the tag is on screen on every frame the clock shows 6:30. Coral only for the one hero stamp and the tap rings. The hero device changes after three phone/battery films: a giant paper alarm clock.

## Benchmarks
| Benchmark | Learn | Don't take |
|---|---|---|
| lowpowermode (#51, jury r2 7.4) | A test on frame 0 (IS YOURS YELLOW?) and one hard-working object from frame 0 to the end card that morphs back into frame 0; one SRC block for every quoted string; CLIP_RUN / LABELS_RUN / OVER_RUN every pass; seam with keyint=600:ipratio=1.0. | Its r1 misses: a 270 px hero, 38 % still frames, EXAMPLE dropping out for an act, a clipped frame-0 icon. Also the battery icon and the coral stamp on a phone (third film in a row). |
| stolendevice (#43, jury r2 7.7) | "Mirror a prop": the same key that turns the locks is refused later. Here the same bells ring at 6:30 and then sit dead still while the clock only buzzes: the film's own idea in one object. | The feature-explainer pace; the hour counter. |

## Three structures
1. **The two mornings (chosen).** Frame 0: a giant ringing paper alarm clock beside a phone showing the silent glyph, IS YOURS ON SILENT? Apple says silent and Do Not Disturb don't stop the alarm sound. Then the example: 6:30, switch to silent, it still rings (bells shake, sound fans out). Another morning it only buzzes (same switch, bells dead still, the clock shudders sideways). The clock flips over: its back is the alarm's own edit sheet, Sound reads NONE: Apple's check. Volume is Apple's second check. Then the steps, the bells ring again, and the end asks whether yours is set to None.
2. A split screen, silent vs ring, both ringing. Rejected: two identical clocks read as a template, and the vibrate-only case has no moment.
3. A list of "things that don't stop your alarm" (silent, DND, Focus…). Rejected: lists flop, and Focus is not on the page.

## Native move: the bells
One giant paper alarm clock with two bells and a hammer. Ringing = the bells and hammer shake (loop-periodic) and cream sound arcs fan out of each bell. Buzzing = the bells stop dead, the whole clock shudders sideways with vibration ticks at its sides and no arcs. At `fix` the clock flips like a card (scaleX through 0) and its back grows from a disc into the re-created edit sheet. At `do2` the sheet's Sound value swaps and the bells ring again. The end card is the same still clock with an empty Sound slot; the last 0.45 s bring frame 0 back (bells ring, phone slides in, headline drops).

## Layout (four layout changes)
- **A the test (hook → ask).** Banner IS YOURS ON SILENT? at y 560 (frame 0's only words). Clock R 290 at (470, 940), settling from 0.92× and gliding in; phone (s .56) front-right with a big bell-slash glyph on its screen. Scope chip iPHONE CLOCK ALARMS · APPLE (≥ 44 px) at 0.8 s, bottom-left. Search bar DOES SILENT MODE STOP ALARMS (RE-CREATED) replaces the banner after the hook. On "Disturb" a moon glyph joins the bell-slash; Apple's A1 slides in on "Apple" while the clock and phone ease down. On `ask` the bells freeze and the clock shudders on "buzz" (preview of the low point); a ? pops beside it.
- **B the bedside (story → low).** Wipe. A nightstand band fills y 1280–1452. Clock on it, left; phone on a paper stand, right (switch on its left edge with a SILENT tag). Card 6:30 AM · EXAMPLE; the hands sweep to 6:30 on "six thirty". `flip`: a dashed magnifier cone from the phone's switch to a big switch panel; the knob slides to SILENT on the click after "silent", OR ACTION BUTTON chip. `ring`: dawn warms the ground, the bells ring big, A2 "…the alarm still sounds." · APPLE. `low`: card ANOTHER MORNING · EXAMPLE, ground greys, same switch, bells still, the clock only shudders (buzz in the 0.7 s pause).
- **C the back of the clock (fix).** Wipe. The clock flips; its back grows into the edit sheet (Repeat, Label, Sound, Snooze, RE-CREATED); Sound reads NONE with a coral ring; Apple's A5 first sentence above; stamp SOUND ≠ NONE (≠ from its first frame) thumps in the 0.9 s pause; slow push, the screenshot frame.
- **D the volume (quiet).** Wipe. Phone 0.9× centre with its volume buttons magnified (+ pressed, tap ring), the screen's Ringtone and Alerts slider drags right (RE-CREATED); chip VOLUME BUTTONS · OR SETTINGS › SOUNDS & HAPTICS · APPLE; grey fine print iOS 27: SEPARATE ALARM VOLUME OPTION (≤ 36 px).
- **E check yours (do1 → end).** Wipe. Frame 0's clock place; tap chips CLOCK › ALARMS › EDIT land one per word with coral tap rings; the Sound row below: NONE slides out, A SOUND slides in on "pick", the bells ring in the 0.5 s pause; on `end` the clock is still, the Sound slot empties, the end question is the big caption; the last 0.45 s turn it back into frame 0.

## Line → picture
| id | Line | Picture |
|---|---|---|
| hook | Silent mode won't stop your alarm. | Frame 0 already ringing; clock settles, phone glides; scope chip 0.8 s; bell hit in the 0.45 s gap. |
| dnd | Do Not Disturb won't either. Apple says so. | Search bar lands; moon glyph pops on "Disturb"; A1 plate on "Apple" (pop). |
| ask | So why do some alarms only buzz? | Bells freeze; clock shudders on "buzz" (buzz in the gap); ? mark. |
| story | Say you set one for six thirty. | Wipe; nightstand; 6:30 AM · EXAMPLE; hands sweep to 6:30 (tick). |
| flip | Then you switch your iPhone to silent. | Magnifier cone to the switch panel; knob to SILENT on the click; OR ACTION BUTTON. |
| ring | Six thirty comes. It still rings. | Dawn; bells ring, arcs; A2 quote; bell hit in the 0.6 s gap. |
| low | But one morning, it only buzzes. | ANOTHER MORNING · EXAMPLE; ground greys; bells still; clock shudders; buzz in the 0.7 s gap. |
| fix | Apple's fix: make sure its sound isn't set to None. | Wipe; clock flips to the edit sheet; Sound NONE ringed; A5; stamp SOUND ≠ NONE thumps in the 0.9 s gap. |
| quiet | If it's too quiet, Apple says set the volume. | Wipe; phone, volume + pressed (click), slider drags right; Apple's chip; iOS 27 fine print. |
| do1 | Check yours now. Open Clock, then Alarms, then Edit. | Wipe; tap chips land on "Clock", "Alarms", "Edit" (pop). |
| do2 | Tap the alarm, tap Sound, and pick a sound. | Sound row: NONE out, A SOUND in on "pick"; bells ring in the gap. |
| end | Is your alarm set to None? | Clock still, empty Sound slot, big question; last 0.45 s → frame 0. |
