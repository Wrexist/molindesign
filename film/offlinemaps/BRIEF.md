# Does Google Maps work without signal?

Factory backlog row 56 · slug `offlinemaps` · researched 2026-12-06 (run #50). Channel: Tech, explained (not named in the script). American English, US audience, Ming US_James (seed 7, `"engine": "ming"`), **no music**, **no people** (a paper phone, a paper road map with a dashed download box, a paper car, chips, stamps and labels only), **no AI tag** anywhere (LESSONS, Not slop). 13 lines, **87 words**, pauses ≤ 0.9 s. Chained `at` (2.8 w/s + pauses) gives `dur` 36.82 s; recent films came back at about ×0.92 of their chain, so **expect about 34 s** (window 30–38 s). If it runs over 38 s, cut in this order: `look` → "Now look back." (3); `pick` pause 0.4 → 0.25; `edge` pause 0.9 → 0.6.

**Truth stance:** Google says that after you download an area, "if your internet connection is slow or unavailable, your offline maps can guide you to your destination **as long as the entire route is within the offline map**." Offline: no transit, bicycling or walking directions; driving gets no traffic info or alternate routes. Never "works anywhere", "works like normal with no signal", "uses GPS satellites" (no primary page on the mechanism was read; gps.gov returned 404 to curl on 2026-12-05). The condition (saved area, whole route inside it) is on screen from 0.8 s and spoken at `yes` and `catch`. Google Maps only: no Apple Maps line (Apple's offline-maps guide page was not reached by curl today; a guessed guide URL redirected to the guide's welcome page).

## 0. Packaging score: 6/6 (PERFORMANCE.md §7)

| # | Mark | Score | Why |
|---|---|---|---|
| 1 | Mine | 1 | Everyone uses Google Maps; holiday road trips through dead zones are this month. |
| 2 | Myth / threat | 1 | Belief broken: "no bars, no map". |
| 3 | Frame-0 test | 1 (was 0) | **Fixed.** The row's weakness was that the check (downloading an area) takes longer than a second. New frame 0 is a test the viewer passes or fails on sight: a saved map (dashed box) with a route on it, zero bars on the phone, headline **WILL THIS ROUTE WORK?** (4 words). The route visibly pokes out past the box edge by about 15 % of its length, so the answer is in the picture for anyone who looks; the film pays it off at `answer`. |
| 4 | Takeaway | 1 | Profile picture → Offline maps → Select your own map → Download, and make the box cover the whole trip. |
| 5 | Title | 1 | **"Google Maps Works Without Signal 😮"** (5 words, thing first). Scoped alternative if the jury flags it: **"Google Maps Works Offline, With One Catch 😮"**. |
| 6 | Searched | 1 | From the row (autocomplete 2026-12-05): "does google maps work offline", "does google maps work without internet", "does google maps work offline with gps". |

**Main search phrase:** `does google maps work offline` (re-created search bar **DOES GOOGLE MAPS WORK OFFLINE?** + RE-CREATED from about 2.6 s, held ≥ 1.5 s). Spoken inside 5 s: "Google Maps works offline" (`yes`, from 2.8 s). SEO captions: **google maps offline**, **google maps without internet**, **offline maps**. Do not caption "with gps" as a claim: it is a search phrase only.

**DM-able moment:** `catch` + `edge`: the route has to fit **entirely** inside the box you saved; one inch past the edge and Google doesn't promise a route. The screenshot frame is `answer`: the route's tip outside the dashed box, circled in coral. "Send this to whoever's driving."

**Spacing:** the last films were laptopcharger (#55, charging) and the scam/privacy run (#50–54). This is the first navigation topic since gps (#25 area). Not airplanemode (#32): no plane, no airplane-mode claim.

## 1. Topic and one hard idea

**Google Maps can guide you with no signal, but only on a map you saved beforehand and only if your entire route stays inside it, and offline it drives only: no walking, biking or transit directions, no traffic and no alternate routes.**

**Backlog hook check.** "No signal? Your map still works." (6) is kept: a stake, the belief turned over, the viewer's own app. It overclaims on its own (only a saved map works), so the scope chip **IF YOU SAVED THE AREA · GOOGLE MAPS HELP** sits under it from 0.8 s and `yes` speaks the condition at 2.8 s.

## 2. Hook options

1. **"No signal? Your map still works."** (chosen, 6) Stake plus contradiction; matches the searched question word for word in meaning.
2. "Will this route work offline?" (5, rejected as voice, kept as the frame-0 headline) A test is strongest on screen, where the viewer can look; spoken first it delays the belief we break.
3. "Zero bars. Google Maps keeps going." (6, rejected) Names the app early, but "keeps going" overclaims without a saved area.

## 3. Facts used

Read **2026-12-06**. "curl" = fetched raw by curl (`-A Mozilla/5.0`, HTTP 200, tags stripped, read word for word). Quotes are exact; "…" marks each cut.

| # | Source | Read how | Lines |
|---|---|---|---|
| G | **Google Maps Help, "Download areas & navigate offline in Google Maps"** (Android version) https://support.google.com/maps/answer/6291838?hl=en&co=GENIE.Platform%3DAndroid | curl, HTTP 200 (raw read) | hook, yes, tap, pick, guide, walk, drive, catch, edge |
| Gi | Same page, iPhone & iPad version https://support.google.com/maps/answer/6291838?hl=en&co=GENIE.Platform%3DiOS | curl, HTTP 200 (raw read) | same steps and the same "Use offline maps" paragraph and tip, word for word |

### 3a. Exact source strings the picture may quote (copy exactly)

From **G / Gi** (identical on both platform versions unless marked):
1. "You can save an area from Google Maps to your mobile device or tablet and use it when you're offline."
2. "Make sure you're connected to the internet and signed in to Google Maps." (Android) / "Make sure you're connected to the internet and not in Incognito mode." (iPhone)
3. Steps: "Tap your profile picture or initial" → "Offline maps" → "Tap Select your own map." → "Adjust the map according to the area you want to download." (Android; iPhone: "based on the area") → "Tap Download."
4. "After you download an area, use the Google Maps app just like you normally would. If your internet connection is slow or unavailable, your offline maps can guide you to your destination as long as the entire route is within the offline map."
5. "Tip: When you're offline, transit, bicycling, or walking directions are unavailable. If you're offline when you drive, you can't get traffic info or alternate routes."
6. "Important: You can't download offline maps in some countries or regions because of contractual limitations, language support, address formats, or other reasons." (fine print only)
7. "You must update the offline maps you've downloaded on your phone or tablet before they expire." and "When your offline maps expire in 15 days or less and you're connected to Wi-Fi, Google Maps tries to update the area automatically." (Android page; left out of the voice, see §5)

**Wording choices tied to sources**
- `hook` "No signal? Your map still works.": G4 ("slow or unavailable"), scoped by the chip **IF YOU SAVED THE AREA · GOOGLE MAPS HELP** (G1) from 0.8 s.
- `yes` "Google Maps works offline, if you saved the area.": G1 + G4; the condition is in the sentence.
- `ask` "But would this route work?": the film's question, about the frame-0 example route (tagged **EXAMPLE**).
- `tap` "Online, tap your profile picture, then Offline maps.": G2 (connected to the internet) + G3.
- `pick` "Select your own map. Download.": G3, the button names as Google spells them.
- `guide` "Now it can guide you with no signal.": G4 "can guide you to your destination" when the connection is "unavailable". Keep "can".
- `walk` "Walking, biking and transit directions? Unavailable.": G5, Google's own word.
- `drive` "Driving works, with no traffic or alternate routes.": G5 "If you're offline when you drive, you can't get traffic info or alternate routes." "Driving works" is the reading of G4+G5 together (the limits sentence for driving lists only traffic and alternate routes).
- `catch` "And the entire route must fit inside your map.": G4 "as long as the entire route is within the offline map".
- `edge` "Past the edge, Google doesn't promise a route.": the converse of G4, stated as what Google doesn't say. **Low point.** Never "it stops working", "you get lost", "the app crashes": the page doesn't describe what happens outside.
- `look` / `answer` "Now look back at this route. It runs off the map.": our example route from frame 0.
- `end` "Does your trip fit?": yes/no answer, loops into frame 0's **WILL THIS ROUTE WORK?**

## 3b. Truth rules for the director and jury (check every frame)

1. **Scope chip from 0.8 s:** **IF YOU SAVED THE AREA · GOOGLE MAPS HELP** ≥ 44 px, held to about 6 s. Fine print ≥ 36 px from `tap`: **NOT AVAILABLE IN SOME COUNTRIES · GOOGLE** (G6).
2. **No GPS or satellite claim anywhere.** No satellite icon, no "GPS STILL WORKS" label, no dish. The phone's location dot may be shown (it is what Maps draws), unlabelled.
3. **No "works anywhere".** No stamp that says WORKS or ✓ on the phone until the route is shown inside the box at `guide`, and that stamp reads **CAN GUIDE YOU · GOOGLE** (G4 words).
4. **The frame-0 route is ours:** tag **EXAMPLE** ≥ 32 px on the map. No real city, no real road names, no real addresses; road labels may be blank or "Route 1"-style generic. If a domain is ever needed on screen, use `.example`.
5. **`walk`:** three paper mode icons (walker, bike, bus) each greyed with **UNAVAILABLE OFFLINE · GOOGLE**; the car icon stays cream. No red X sparks.
6. **`drive`:** a paper car on the route with two empty slots labelled **TRAFFIC** and **ALTERNATE ROUTES**, each stamped **NOT OFFLINE · GOOGLE** in grey. Don't draw jams or crashes.
7. **`edge` low point:** the route's tip outside the dashed box turns grey and dotted; plate G4 (cut to "…as long as the entire route is within the offline map.") · GOOGLE MAPS HELP ≥ 40 px. No "LOST", no "ERROR", no crash.
8. **App UI is re-created, not screenshotted:** the profile-picture circle, "Offline maps" row and "Select your own map" / "Download" buttons are our paper versions, tagged **RE-CREATED**. No Google logo; the words "Google Maps" are fine as type.
9. **No Apple Maps.** No Apple Maps screen or claim (not read today).
10. **End card hints nothing new:** the frame-0 map returns with a blank dashed box and **DOES YOUR TRIP FIT?** ≥ 110 px.

## 4. Tension arc and shot ideas per line

Tension row: **4 3 3 3 3 4 3 2 2 1 3 4 5** (hook, yes, ask, tap, pick, guide, walk, drive, catch, edge, look, answer, end). Belief broken; yes, with a condition; the test question; the steps; the lift (it guides you with zero bars); the limits start; driving loses traffic; the rule; low point (past the edge, no promise); the turn back to the test; the answer; the viewer's own trip is the top.

Time cards: **TONIGHT, ONLINE** at `tap` (the moment the viewer acts); **ON THE ROAD, NO BARS** at `guide`. Both are cuts a sound-off viewer can follow.

**Hero object:** one big paper road map (≥ 900 px wide) with a hand-drawn **dashed download box** and a coral route line, and a paper phone (≥ 380×670) in the lower right showing zero bars. **Native move: the box.** The dashed box draws itself around an area like a selection marquee at `pick`, snaps shut with a paper click; at `catch` it pulses; at `edge` the route's tip crosses it and goes grey. The same box opens frame 0 (already drawn) and closes the film (blank).

**Layout changes (two across the middle third):**
- **A (0–8 s) the test.** Map full frame, box drawn, route leaving it by about 15 %, phone with zero bars slides in from the right ≥ 300 px over frame 0 to frame 1.
- **Change 1 at `tap` (~8.6 s): the phone.** Camera pushes into the phone; re-created menu: profile circle → **Offline maps** → **Select your own map** → **Download**, each tap a coral ring.
- **Change 2 at `walk` (~17.2 s): the modes.** Pull back to the map; walker, bike, bus icons line up above the route, then the car.
- **C at `catch`→`end`:** back on the frame-0 map, box pulses, the tip goes grey, the coral circle, then the blank box.

| id | at | tension | Line | Shot |
|---|---|---|---|---|
| hook | 0.2 | 4 | "No signal? Your map still works." | **Frame 0, moving from frame 1:** the phone glides in ≥ 300 px over the map; zero bars on its status bar flash once. Headline **WILL THIS ROUTE WORK?** (4 words, the only words on frame 0). Chip **IF YOU SAVED THE AREA · GOOGLE MAPS HELP** at 0.8 s. Tag **EXAMPLE** on the map. |
| yes | 2.79 | 3 | "Google Maps works offline, if you saved the area." | Search bar (RE-CREATED) **DOES GOOGLE MAPS WORK OFFLINE?** drops in at ~2.6 s; the dashed box gets a cream shade on "saved the area". |
| ask | 6.36 | 3 | "But would this route work?" | The route redraws from start to tip; big **?** stamp at the tip, which sits just past the box edge (don't point at the edge yet). |
| tap | 8.59 | 3 | "Online, tap your profile picture, then Offline maps." | **Layout change 1.** Card **TONIGHT, ONLINE**. Phone fills the frame; Wi-Fi fan icon on; coral tap ring on the profile circle, then the **Offline maps** row (RE-CREATED). Fine print G6. |
| pick | 11.7 | 3 | "Select your own map. Download." | **Native move.** **Select your own map** button pressed; the dashed box draws itself as a marquee over a mini map; **Download** pressed, a paper progress bar fills. |
| guide | 13.89 | 4 | "Now it can guide you with no signal." | Card **ON THE ROAD, NO BARS**. Zero bars; a paper car moves along a route fully inside the box; stamp **CAN GUIDE YOU · GOOGLE**. |
| walk | 17.19 | 3 | "Walking, biking and transit directions? Unavailable." | **Layout change 2.** Walker, bike, bus icons drop in and grey out one by one, **UNAVAILABLE OFFLINE · GOOGLE**. |
| drive | 19.69 | 2 | "Driving works, with no traffic or alternate routes." | The car icon stays cream and rolls; two empty slots **TRAFFIC**, **ALTERNATE ROUTES** stamped **NOT OFFLINE · GOOGLE**. |
| catch | 22.94 | 2 | "And the entire route must fit inside your map." | Back to the frame-0 map; the box pulses; plate G4 slides up, "the entire route is within the offline map" underlines itself. |
| edge | 26.51 | 1 | "Past the edge, Google doesn't promise a route." | **Low point.** The route tip crosses the dashed line and turns grey and dotted; push-in on the edge during the 0.9 s pause (no still hold over 1 s, LESSONS smarttv). |
| look | 30.26 | 3 | "Now look back at this route." | Pull back to the full frame-0 composition; the headline **WILL THIS ROUTE WORK?** returns small at the top. |
| answer | 32.76 | 4 | "It runs off the map." | **Screenshot frame, hold ≥ 1.5 s.** Coral circle draws round the tip outside the box; stamp **NO PROMISE PAST THE EDGE**. |
| end | 34.99 | 5 | "Does your trip fit?" | The route lifts away, leaving a blank dashed box; **DOES YOUR TRIP FIT?** ≥ 110 px. Cut to frame 0 within 0.5 s of "fit". |

Pacing: a new object every ≤ 1.2 s. Coral only on the route line, the tap rings, the end circle. Fill y 1000–1430: the phone, mode icons and plate live in the lower third.

**Planned silences** (for hits): 0.45 s after `hook` (bars flash), 0.45 after `ask` (stamp), 0.4 after `pick` (download click), 0.45 after `guide`, 0.9 after `edge` (push-in), 0.45 after `answer` (circle draw).

## 5. Open questions and truth risks for the director

1. **Frame-0 legibility.** The test only works if the tip past the box edge reads on a 540-wide phone frame in under a second. Make the overshoot about 15 % of the route and the dashed line ≥ 6 px; check on the contact sheet.
2. **"Driving works"** is a reading of Google's two sentences together (G4 + G5); the jury should accept it as stated, but if Truth flags it, change `drive` to "Driving gets no traffic or alternate routes." (7 words) and keep the car.
3. **Ming risks.** "Offline maps" in `tap` is a UI name: check Whisper hears it as two words. `walk` has a question mark mid-line ("directions? Unavailable."): if Ming rises oddly, re-roll with `take` or set `say` to "Walking, biking and transit directions are unavailable." (7).
4. **End-question shape:** yes/no. Pinned comment: "Check your Offline maps list before you leave: is anything saved?"
5. **Left out:** expiry and auto-update on Wi-Fi (G7, true and DM-able, a second idea: good for the pinned reply), the SD card option, "Recommended maps" from Gmail trips (Android only), any GPS/satellite mechanism (no primary page read), any Apple Maps claim (not read), any number of days or MB (none on the page except the 15-day update window).

## Log
- 2026-12-06: researched and scripted (run #50). Google Maps Help 6291838 Android and iPhone versions (curl 200, both read). Apple offline-maps guide URL not reached (redirected to the guide's welcome page): no Apple Maps line. scriptlint: OK. Backlog rows 60–61 added (lowpowermode, lightningphone).
