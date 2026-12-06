# Treatment: "No signal? Your map still works." (Factory #50, offlinemaps)

Voice first (Ming US_James, seed 7), then every beat keyed to a word with `at(id, word)`. Engine: `film/laptopcharger/film.js` (#49), scenes and props replaced. No people (walking is a pair of footprints, never a figure), no hands, no music, no AI tag. Cut paper on dark ink; coral only on the route line, the destination pin, the tap rings and the answer circle. Google Maps only; the route, the town and the map are ours (EXAMPLE); the app screens are RE-CREATED.

## Benchmarks
| Benchmark | Learn | Don't take |
|---|---|---|
| deliverytext (#45, jury r2 7.9) | A frame-0 test the viewer can pass or fail on sight; the film's own idea at phone size (the link tearing off) as the signature shot; keep cards until the wipe edge covers them. | The scam shape (EXAMPLE tags + maker card + coral stamp + "who needs to see this"). |
| laptopcharger (#49, jury r2 7.3) | One SRC block for every quoted string; CLIP_RUN / LABELS_RUN / OVER_RUN each pass; a time card for the "do it now" act; one hero stamp per frame. | Dials as the hero (abstract); an end headline inked on the last word (it can't pass readcheck). |

## Three structures
1. **The test (chosen).** Frame 0 is a saved map (a dashed download box) with an example route whose tip pokes past the box, and a phone with zero bars rising into frame: WILL THIS ROUTE WORK? The film answers the belief (yes, offline maps work if you saved the area), shows how to save one, what you lose offline (walking, biking, transit; traffic and alternate routes), then the rule (the entire route inside the map). It turns back to frame 0's route, rings the tip that runs past the saved map, and asks about the viewer's own trip.
2. A road trip that loses bars mile by mile. Rejected: a story of a drive needs a car journey and a dead zone the source never describes, and the condition would come late.
3. Online vs offline side by side (two phones). Rejected: a feature list, no test, and two phones on frame 0 double the words.

## Native move: the box
The dashed download box. It is on frame 0 already drawn (a saved area); at `pick` it draws itself as a marquee on the phone's mini map and snaps shut; at `catch` it pulses; at `edge` its right side flares and a loupe opens on the crossing (the tip stays coral until `answer`); at `end` the route lifts away and the box is blank. Scene changes are torn paper strips sweeping one axis, except the cut back to the map at `catch`: a hard cut with the map scaling 0.6× → 1× (the re-hook). Every scene stands on a kraft desk (y 1452 down) with a pencil, so the bottom of the frame is never a void.

## Layout
- **A the test (hook → ask):** paper map 760 wide, cropped to 540 tall (x 130–890, y 610–1150) with park, blocks and roads; dashed box; coral route from a start dot to a pin past the box's right edge; a landscape phone 612 px wide under it (y ≈ 1115–1425), gliding 90 px into place over 1.3 s, a nav map and turn panel on screen, four hollow bars with a coral slash. Frame 0 words: WILL THIS ROUTE WORK? (4). NO SIGNAL (49 px) and SAVED AREA land at 0.3 s; IF YOU SAVED THE AREA · GOOGLE MAPS HELP lands by 0.8 s; EXAMPLE at 1.0 s. The search bar lands fully typed at 1.3 s (the hook is said without a break after "No signal?"). The re-created search bar DOES GOOGLE MAPS WORK OFFLINE? slaps the headline off between `hook` and `yes`; the box shades on "saved the area"; on `ask` the headline returns, the route redraws and a coral ? lands over the tip.
- **B the phone (tap → guide):** wipe. TONIGHT, ONLINE; the phone at 480 × 864, notes, RE-CREATED and the re-hook card in a column to its left; each tap target pops 1.15×, Wi-Fi on: profile circle tapped (coral ring), the Offline maps row slides up and is tapped; Select your own map pressed; the dashed marquee draws itself on a mini map; Download pressed, the bar fills (click). Then ON THE ROAD, NO BARS: Wi-Fi off, zero bars; a car arrow drives a route fully inside the box; CAN GUIDE YOU · GOOGLE MAPS HELP; the re-hook: frame 0's test as a small paper card at the right with a coral ? over the tip. RE-CREATED beside the phone, NOT AVAILABLE IN SOME COUNTRIES · GOOGLE under it.
- **C the modes (walk → drive):** wipe. Cut-paper sneakers, bike and bus (≈ 240 px each) drop on their words; on "unavailable" each greys and a torn grey strip is slapped across it, under UNAVAILABLE OFFLINE · GOOGLE MAPS HELP; a paper car drives along a paper road; two low slots (y 1160–1370) TRAFFIC and ALTERNATE ROUTES get CAN'T GET / OFFLINE (Google's verb) printed on "no" and "traffic", one GOOGLE MAPS HELP credit.
- **D the edge (catch → end):** hard cut, the map scaling up from 0.6×. Google's G4 words on a clipping, "THE ENTIRE ROUTE IS WITHIN THE OFFLINE MAP" underlined as spoken; the box pulses; on "edge" the box's right side flares and a loupe opens on the crossing (the tip stays coral). `look`: the clipping peels, WILL THIS ROUTE WORK? returns, a paper car arrow drives the route and stalls on the dashed line. `answer`: the tip greys, the coral ring closes on "past", the hero stamp NO PROMISE PAST THE EDGE, and the camera pushes 1.0 → 1.12× into the crossing through 2.3 s of silence (ring + stamp clean ≈ 3.0 s); the arrow greys on the thump. The stamp peels before "Does"; `end`: the route lifts away, the box is blank, DOES YOUR TRIP FIT? as the 110 px caption; then the route, phone and headline drop back into frame 0.

## Line → picture
| id | Line | Picture |
|---|---|---|
| hook | No signal? Your map still works. | Frame 0 set; map settles from 1.05×, phone glides in, NO SIGNAL at 0.3 s; SAVED AREA + scope chip at 0.8 s, EXAMPLE at 1.0 s; search bar typed by 1.8 s. |
| yes | Google Maps works offline, if you save the area first. | Search bar pulses on the slap (RE-CREATED); box shades on "save". |
| ask | But would this route work? | Headline back; route redraws start → tip; coral ? on the tip (knock). |
| tap | Online, tap your profile picture, then Offline maps. | Wipe; TONIGHT, ONLINE; Wi-Fi on; tap ring on the profile circle on "profile"; the Offline maps row slides up, ring on "Offline"; fine print G6. |
| pick | Select your own map. Download. | Select your own map pressed; marquee draws on "own map", snaps; Download pressed; bar fills (click). |
| guide | Now it can guide you with no signal. | ON THE ROAD, NO BARS; Wi-Fi off; car arrow drives inside the box; CAN GUIDE YOU · GOOGLE MAPS HELP; re-hook card with a ? (pop). |
| walk | Walking, biking and transit directions are unavailable. | Wipe; paper sneakers, bike, bus drop on their words, grey + torn strip on "unavailable"; UNAVAILABLE OFFLINE · GOOGLE MAPS HELP (slap). |
| drive | Driving gets no traffic or alternate routes. | The paper car rolls; TRAFFIC / ALTERNATE ROUTES slots rise, print CAN'T GET / OFFLINE on "no" and "traffic". |
| catch | And the entire route must fit inside your map. | Hard cut, map scales 0.6× → 1×; G4 clipping, underline; box pulses (click). |
| edge | Beyond the edge, Google doesn't promise a route. | Box's right side flares; loupe opens on the crossing, tip still coral (tick). |
| look | Now look back at this route. | Clipping peels; headline back; car arrow drives to the dashed line and stalls (tick). |
| answer | It runs past your saved map. | Push 1.0 → 1.12× into the crossing; tip greys; coral ring; NO PROMISE PAST THE EDGE; arrow greys (thump, hero). |
| end | Does your trip fit? | Stamp already peeled; route lifts away, blank box, 110 px question caption; frame 0 returns (tick). |
