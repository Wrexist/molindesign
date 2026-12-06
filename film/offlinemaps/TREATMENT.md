# Treatment: "No signal? Your map still works." (Factory #50, offlinemaps)

Voice first (Ming US_James, seed 7), then every beat keyed to a word with `at(id, word)`. Engine: `film/laptopcharger/film.js` (#49), scenes and props replaced. No people (walking is a pair of footprints, never a figure), no hands, no music, no AI tag. Cut paper on dark ink; coral only on the route line, the destination pin, the tap rings and the answer circle. Google Maps only; the route, the town and the map are ours (EXAMPLE); the app screens are RE-CREATED.

## Benchmarks
| Benchmark | Learn | Don't take |
|---|---|---|
| deliverytext (#45, jury r2 7.9) | A frame-0 test the viewer can pass or fail on sight; the film's own idea at phone size (the link tearing off) as the signature shot; keep cards until the wipe edge covers them. | The scam shape (EXAMPLE tags + maker card + coral stamp + "who needs to see this"). |
| laptopcharger (#49, jury r2 7.3) | One SRC block for every quoted string; CLIP_RUN / LABELS_RUN / OVER_RUN each pass; a time card for the "do it now" act; one hero stamp per frame. | Dials as the hero (abstract); an end headline inked on the last word (it can't pass readcheck). |

## Three structures
1. **The test (chosen).** Frame 0 is a saved map (a dashed download box) with an example route whose tip pokes past the box, and a phone with zero bars rising into frame: WILL THIS ROUTE WORK? The film answers the belief (yes, offline maps work if you saved the area), shows how to save one, what you lose offline (walking, biking, transit; traffic and alternate routes), then the rule (the entire route inside the map). It turns back to frame 0's route, rings the tip that runs off the map, and asks about the viewer's own trip.
2. A road trip that loses bars mile by mile. Rejected: a story of a drive needs a car journey and a dead zone the source never describes, and the condition would come late.
3. Online vs offline side by side (two phones). Rejected: a feature list, no test, and two phones on frame 0 double the words.

## Native move: the box
The dashed download box. It is on frame 0 already drawn (a saved area); at `pick` it draws itself as a marquee on the phone's mini map and snaps shut; at `catch` it pulses; at `edge` the part of the route past its line goes grey and dotted under a loupe; at `end` the route lifts away and the box is blank. Scene changes are torn paper strips sweeping one axis.

## Layout
- **A the test (hook → ask):** paper map 760 × 800 (x 130–890, y 610–1410) with river, park, blocks and roads; dashed box; coral route from a start dot to a pin past the box's right edge; a phone (0.55 scale) rising 300 px from below in the lower right with four empty signal bars. Frame 0 words: WILL THIS ROUTE WORK? (4). At 0.8 s IF YOU SAVED THE AREA · GOOGLE MAPS HELP (≥ 44 px) and EXAMPLE on the map. The re-created search bar DOES GOOGLE MAPS WORK OFFLINE? slaps the headline off between `hook` and `yes`; the box shades on "saved the area"; on `ask` the headline returns, the route redraws and a coral ? lands over the tip.
- **B the phone (tap → guide):** wipe. TONIGHT, ONLINE; the phone at full size (378 × 756), Wi-Fi on: profile circle tapped (coral ring), the Offline maps row slides up and is tapped; Select your own map pressed; the dashed marquee draws itself on a mini map; Download pressed, the bar fills (click). Then ON THE ROAD, NO BARS: Wi-Fi off, zero bars; a car arrow drives a route fully inside the box; CAN GUIDE YOU · GOOGLE MAPS HELP. RE-CREATED beside the phone, NOT AVAILABLE IN SOME COUNTRIES · GOOGLE under it.
- **C the modes (walk → drive):** wipe. Footprints, bike and bus tiles drop on their words and grey out on "Unavailable" under UNAVAILABLE OFFLINE · GOOGLE; the car tile stays cream; a paper car drives along a paper road; two slots TRAFFIC and ALTERNATE ROUTES get NOT OFFLINE printed in grey on their words, one GOOGLE MAPS HELP credit.
- **D the edge (catch → end):** wipe. The frame-0 map again (no phone). Google's G4 words on a clipping, "THE ENTIRE ROUTE IS WITHIN THE OFFLINE MAP" underlined as spoken; the box pulses. Low point: the route's part past the line turns grey and dotted, a loupe magnifies the crossing. `look`: the clipping peels, WILL THIS ROUTE WORK? returns. `answer`: coral circle round the tip outside the box and the hero stamp NO PROMISE PAST THE EDGE (screenshot frame). `end`: the route lifts away, the box is blank, DOES YOUR TRIP FIT? as the 110 px caption; then the route, phone and headline drop back into frame 0.

## Line → picture
| id | Line | Picture |
|---|---|---|
| hook | No signal? Your map still works. | Frame 0 set; phone rises 300 px, empty bars flash; location dot travels; scope chip + EXAMPLE at 0.8 s. |
| yes | Google Maps works offline, if you saved the area. | Search bar slap (RE-CREATED); box shades cream on "saved". |
| ask | But would this route work? | Headline back; route redraws start → tip; coral ? on the tip (knock). |
| tap | Online, tap your profile picture, then Offline maps. | Wipe; TONIGHT, ONLINE; Wi-Fi on; tap ring on the profile circle on "profile"; the Offline maps row slides up, ring on "Offline"; fine print G6. |
| pick | Select your own map. Download. | Select your own map pressed; marquee draws on "own map", snaps; Download pressed; bar fills (click). |
| guide | Now it can guide you with no signal. | ON THE ROAD, NO BARS; Wi-Fi off; car arrow drives inside the box; CAN GUIDE YOU · GOOGLE MAPS HELP (pop). |
| walk | Walking, biking and transit directions? Unavailable. | Wipe; footprints, bike, bus tiles drop on their words, grey on "Unavailable"; UNAVAILABLE OFFLINE · GOOGLE (slap). |
| drive | Driving works, with no traffic or alternate routes. | Car tile; the paper car rolls; TRAFFIC / ALTERNATE ROUTES slots print NOT OFFLINE (tick). |
| catch | And the entire route must fit inside your map. | Wipe; frame-0 map; G4 clipping, underline; box pulses (click). |
| edge | Past the edge, Google doesn't promise a route. | Tip past the line goes grey and dotted; loupe opens on the crossing (knock). |
| look | Now look back at this route. | Clipping peels; headline back; location dot runs the route (tick). |
| answer | It runs off the map. | Coral circle round the tip; NO PROMISE PAST THE EDGE (thump, hero). |
| end | Does your trip fit? | Route lifts away, blank box, 110 px question caption; frame 0 returns (tick). |
