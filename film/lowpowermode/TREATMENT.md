# Treatment: "Low Power Mode turns itself off." (Factory #51, lowpowermode)

Voice first (Ming US_James, seed 7, laid out from the takes: 35.3 s), then every beat keyed to a word with `at(id, word)`. Engine: `film/offlinemaps/film.js` (#50), scenes and props replaced. No people, no hands, no music, no AI tag. Cut paper on dark ink. **Yellow is the claim:** it is used only on battery-icon fills (the giant icon, the gauge, the phone's own icons). Coral only for the one hero stamp and the tap ring. Apple Support 101604 only; the phone, Control Center and Settings rows are RE-CREATED; the 15% story is an EXAMPLE.

## Benchmarks
| Benchmark | Learn | Don't take |
|---|---|---|
| offlinemaps (#50, jury r2 7.4) | Frame 0 carries the stake in big shapes (here the giant yellow icon itself); a hard-working thread object from frame 0 to the end card; one SRC block for every quoted string; CLIP_RUN / LABELS_RUN / OVER_RUN every pass; loop seam with keyint=600:ipratio=1.0 + psy-rd. | Its three repeat misses: icon-kit tiles, a stamp left near the end card, a hero hold under 3 s. Also the headline-plate + sheet + stamp house look on every scene. |
| deliverytext (#45, jury r2 7.9) | A test the viewer passes or fails on sight (is your icon yellow?); the film's own idea at phone size as the signature shot (the yellow peeling off the fill in one strip and falling out of frame). | The scam shape (EXAMPLE + maker card + stamp + "who needs to see this"). |

## Three structures
1. **The test (chosen).** Frame 0 is the viewer's own status-bar icon blown up to 700 px, yellow, with a magnifier cone down to a phone's status bar: IS YOURS YELLOW? The film says what yellow means, what Low Power Mode limits (Apple's own list), then the story: plug in, the yellow peels off at 80, unplug at 90 and it's still off; it can come back below 20 only with Adaptive Power on. The end card is the same icon with no fill, asking again.
2. A day timeline (morning 100% → night 15% → charge). Rejected: clock times invite a charging-speed claim the page doesn't make, and the 80 rule would land late.
3. Two phones side by side (on / off). Rejected: no test on frame 0, double the words, and the switch-off has no moment.

## Native move: the yellow
One giant paper battery icon. It is yellow on frame 0; in the phone act it is the state strip at the top (cream at 15%, inks yellow on "on"); on the plug cut it stands up as a tall gauge, fills to the 80 tick, and on "off" the yellow peels off the fill in one strip and falls out of frame (the fill stays, cream). At `cond` the fill drains below 20 and yellow re-inks from the bottom. At `end` the gauge turns back into the frame-0 icon with no fill, and then inks yellow again into frame 0.

## Layout
- **A the test (hook → ask), 0–8.6 s.** Banner IS YOURS YELLOW? (y 575, the only words on frame 0). Giant icon 700 × 330 (y 720–1050), (r2) gliding 40 px in from the left and settling from 0.9× so the whole outline and nub sit inside the safe box on frame 0 and the last frame; a landscape phone (612 px, y 1115–1421) with its own yellow status icon, a dashed magnifier cone from that icon up to the giant one. Scope chip WHEN YOU CHARGE TO 80%+ · APPLE from 0.8 s to ~5.7 s. The search bar LOW POWER MODE TURNS OFF AT 80 (RE-CREATED) lands on "off." (~1.5 s) with a slap in the gap, held to 4.2 s. Apple's A6 sentence lands on "Yellow" (pop). On "Apple's support page" a RE-CREATED page slides in: Apple's title, the published date, and a kraft flap with a ? over the line that answers "when" (knock).
- **B the phone (story → fetch), 8.6–17.9 s.** Wipe. Phone 400 × 720 at the right (y 700–1420), a state icon at the top left and our question chip OFF WHEN? (the re-hook, pulsing on its pop and on the click before the next cut). EXAMPLE · 15% note, RE-CREATED tag, and Apple's own words as chips in the left column. Control Center: the battery tile is tapped (coral ring) on "on" and both icons ink yellow; on "dims" the brightness slider drops and the whole screen darkens; on "Auto-Lock" the screen slides to a re-created row Auto-Lock · 30 seconds (SETS AUTO-LOCK TO 30 SECONDS · APPLE); on "Email" a rows page, the two toggles flip off on "fetch" and "turn" (TURNS OFF EMAIL FETCH / TURNS OFF BACKGROUND APP REFRESH · APPLE).
- **C the gauge (plug → end), 17.9–35.3 s.** (r2, after jury r1.) Wipe down. The icon stands up as a 390 × 720 gauge (left, x 105–495), ticks at 80, digits inside counting the level, a small inset phone (168 × 302) on the right with a paper cable. EXAMPLE tag and LATER · PLUGGED IN; the cable seats with a click; the fill climbs 15 → 80; on "eighty" the camera pushes 1.0 → 1.14 into the 80 tick; on "off" the yellow strip curls up like tape (0–45 %) then lets go and drops out of frame (≈1.1 s); the stamp OFF AT 80%+ thumps in the pause and holds ≈3 s under the hero line's caption (the `gone` line is heard, not captioned) while the fill creeps to 90. On `low` the stamp peels, the gauge slides out, and two phones rise (380 px each): 15% · LOW POWER MODE ON and 90% · LOW POWER MODE OFF, EXAMPLE on each screen, Apple's A7 above with 80% OR HIGHER underlined; the bolt goes on "unplug". Just after `twist` starts the phones drop, A4 (full Adaptive Power condition) slaps in, the gauge returns at 0.8× with the 20 tick, ON · IF ADAPTIVE POWER IS ON, EXAMPLE; on "Adaptive" LATER · 19% and the fill drains 90 → 19 over 0.8 s, yellow re-inks; slow push. On the pop after `cond` the gauge turns back into the frame-0 icon with no fill; in the last 0.45 s it re-inks yellow and the banner drops in.

## Line → picture
| id | Line | Picture |
|---|---|---|
| hook | Low Power Mode turns itself off. | Frame 0 set; icon slides 180 px in, phone glides; scope chip 0.8 s; search bar lands on "off." |
| check | Look at your battery icon. Yellow means it's on. | Cone flashes and the phone icon pops on "battery"; A6 plate on "Yellow" (pop). |
| ask | Apple's support page says exactly when. | RE-CREATED support page slides in; the ? lands on the flap (knock). |
| story | Say you switch it on at fifteen percent. | Wipe; EXAMPLE · 15%; Control Center; tap ring on the battery tile on "on"; both icons ink yellow. OFF WHEN? (pop). |
| dims | Your screen dims. Auto-Lock goes to thirty seconds. | Brightness slider drops, screen darkens (REDUCES DISPLAY BRIGHTNESS · APPLE, tick); Auto-Lock row, 30 seconds highlighted. |
| fetch | Email fetch and Background App Refresh turn off. | Two toggles flip off on their words; Apple's chips; OFF WHEN? pulses (click). |
| plug | Later, you plug it in. | Wipe down; LATER · PLUGGED IN; cable seats (click); fill climbs. |
| hero | At eighty percent or higher, it turns itself off. | Push 1.14× into the 80 tick on "eighty"; on "off" the yellow curls like tape and drops out of frame; LOW POWER MODE OFF at the tick; stamp OFF AT 80%+ (thump), hero caption held. |
| gone | The yellow is gone. | Stamp hold under the hero caption; inset phone pulses cream (tick); fill creeps to 90. |
| low | At ninety, you unplug, and it's still off. | Stamp peels, gauge slides out; two phones 15% ON / 90% OFF with A7 above; bolt off on "unplug"; knock pulses both phones. |
| twist | It can switch itself on, too. | Phones drop; A4 plate; gauge returns at 0.8× with the 20 tick + ON · IF ADAPTIVE POWER IS ON (slap). |
| cond | With Adaptive Power on, it starts below twenty percent. | LATER · 19% (EXAMPLE); fill drains 90 → 19, yellow re-inks; slow push. |
| end | Is yours yellow right now? | Icon back to frame 0's place with no fill, 112 px question; last 0.45 s: yellow inks back into frame 0 (tick). |

## r3 polish (jury r2 7.4)
- Peel: push 1.15× on "eighty"; the strip curls for ≈1.0 s, lets go, falls out of the gauge (drawn outside the safe clip) and lands on the desk, where it lies until the morph slides it off. The desk now has a job; the pencil keeps rolling.
- "The yellow is gone." is a YELLOW / GONE label beside the cream fill (≥ 52 px); the hero caption stays on top.
- Act B: the phone slides 40 px after the last toggle, so 16–17 s is never still.
- Control Center: only the brightness slider and the Low Power Mode tile at 2× (no stock dot tiles).
- End question in frame 0's headline face (extra-condensed caps, ink on the cream label).
- Hook take 4 (Whisper hears "Power" at 0.84 solo).
- Stage not lifted: y 1450–1750 is TikTok's caption overlay, so the desk band stays as the floor and carries the strip instead.
