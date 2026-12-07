# Treatment: "Low Power Mode turns itself off." (Factory #51, lowpowermode)

Voice first (Ming US_James, seed 7, laid out from the takes: 34.5 s), then every beat keyed to a word with `at(id, word)`. Engine: `film/offlinemaps/film.js` (#50), scenes and props replaced. No people, no hands, no music, no AI tag. Cut paper on dark ink. **Yellow is the claim:** it is used only on battery-icon fills (the giant icon, the gauge, the phone's own icons). Coral only for the one hero stamp and the tap ring. Apple Support 101604 only; the phone, Control Center and Settings rows are RE-CREATED; the 15% story is an EXAMPLE.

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
- **A the test (hook → ask), 0–8.6 s.** Banner IS YOURS YELLOW? (y 575, the only words on frame 0). Giant icon 700 × 330 (y 720–1050), sliding 180 px in from the right and settling from 1.1×; a landscape phone (612 px, y 1115–1421) with its own yellow status icon, a dashed magnifier cone from that icon up to the giant one. Scope chip WHEN YOU CHARGE TO 80%+ · APPLE from 0.8 s to ~5.7 s. The search bar LOW POWER MODE TURNS OFF AT 80 (RE-CREATED) lands on "off." (~1.5 s) with a slap in the gap, held to 4.2 s. Apple's A6 sentence lands on "Yellow" (pop). On "Apple's support page" a RE-CREATED page slides in: Apple's title, the published date, and a kraft flap with a ? over the line that answers "when" (knock).
- **B the phone (story → fetch), 8.6–17.9 s.** Wipe. Phone 400 × 720 at the right (y 700–1420), a state icon at the top left and our question chip OFF WHEN? (the re-hook, pulsing on its pop and on the click before the next cut). EXAMPLE · 15% note, RE-CREATED tag, and Apple's own words as chips in the left column. Control Center: the battery tile is tapped (coral ring) on "on" and both icons ink yellow; on "dims" the brightness slider drops and the whole screen darkens; on "Auto-Lock" the screen slides to a re-created row Auto-Lock · 30 seconds (SETS AUTO-LOCK TO 30 SECONDS · APPLE); on "Email" a rows page, the two toggles flip off on "fetch" and "turn" (TURNS OFF EMAIL FETCH / TURNS OFF BACKGROUND APP REFRESH · APPLE).
- **C the gauge (plug → end), 17.9–34.5 s.** Wipe down. The icon stands up as a 270 × 610 gauge (left), ticks at 80 (and at 20 from `twist`), digits inside it counting the level, the phone (248 × 446) on the right with a paper cable from the right edge. LATER · PLUGGED IN; the cable seats with a click; the fill climbs 15 → 80 by "eighty"; Apple's A7 sentence slides in on top with "80% OR HIGHER" underlined; on "off" the yellow strip peels and falls left out of frame, the phone's icon goes cream; the stamp OFF AT 80%+ thumps in the pause; slow 1.0 → 1.06 push while the fill keeps creeping to 90 (stamp + plate clean from 22.0 to 27.0 s, the screenshot frame). UNPLUGGED · 90% on "unplug", the cable pulls out and drops. The stamp peels on the knock that unfolds the 20 tick (ON · IF ADAPTIVE POWER IS ON chip). Apple's A4 sentence with its full condition slaps in for `cond`; the fill drains to 19 and re-inks yellow from the bottom (phone too). On the pop after `cond` the gauge turns back into the frame-0 icon with no fill, the phone flies back to frame 0's place, IS YOURS YELLOW RIGHT NOW? as the 112 px caption; in the last 0.45 s the fill re-inks yellow, the icon slides back to frame 0's offset and the banner drops in.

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
| hero | At eighty percent, it turns itself off. | Fill hits the 80 tick on "eighty"; A7 plate; on "off" the yellow strip peels and falls; LOW POWER MODE OFF at the tick; stamp OFF AT 80%+ (thump). |
| gone | The yellow is gone. | Phone pulses, its icon cream; push continues; fill creeps to 90 (tick). |
| low | At ninety, you unplug, and it's still off. | UNPLUGGED · 90%; cable pulls out and drops (knock: the 20 tick unfolds, the stamp peels). |
| twist | It can switch itself on, too. | 20 tick + ON · IF ADAPTIVE POWER IS ON. |
| cond | With Adaptive Power on, it starts below twenty percent. | A4 plate with Apple's full condition (slap); fill drains to 19, yellow re-inks on "twenty" (pop). |
| end | Is yours yellow right now? | Icon back to frame 0's place with no fill, 112 px question; last 0.45 s: yellow inks back into frame 0 (tick). |
