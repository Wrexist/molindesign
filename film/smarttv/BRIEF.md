# Is your smart TV tracking what you watch?

Factory backlog row 54 · slug `smarttv` · researched 2026-12-03. Channel: Tech, explained (not named in the script). American English, US audience, Ming US_James (seed 7, `"engine": "ming"`), **no music**, **no people** (paper TVs, a paper remote, a cable box, receipts, chips and settings cards only), **no AI tag** anywhere (LESSONS, Not slop). 12 lines, **92 words**, pauses ≤ 1.0 s. Chained `at` (2.8 w/s plus pauses) gives `dur` 38.36 s; recent films came back at about ×0.92 of their chain, so **expect about 35 s** (window 30–38 s). If it runs over 38 s, cut in this order: `look` → "Look in Settings for those names." (6); `off` → "All three say you can switch it off." (8, drop "Now,"); `ftc` pause 1.0 → 0.8.

**Truth stance (from the backlog row, kept everywhere):** ACR is **opt-in at setup** on all three makers read here. Never "always on", never "spying", never "watching you", never a camera or microphone. Only the makers' own wording goes on screen; menu paths are shown only where the maker's own page prints them, otherwise "LOOK FOR …".

## 0. Packaging score: 5/6 (backlog 5/6; PERFORMANCE.md §7)

| # | Mark | Score | Why |
|---|---|---|---|
| 1 | Mine | 1 | The TV in the viewer's living room; new TVs from Black Friday are being set up this week. |
| 2 | Myth / threat | 1 | Belief broken: "my TV just shows things". Threat, scoped: it can log what you watch if you said yes at setup. Also turns the searched myth "is my smart TV recording me" (Samsung: "does not record or watch any of the content"). |
| 3 | Frame-0 test | 0 | The check (Settings menu) takes longer than the first second. |
| 4 | Takeaway | 1 | Open Settings, look for the maker's name for it, switch it off. |
| 5 | Title | 1 | **"Your TV Knows What You Watch 😱"** (6 words, the thing in the first two, consequence verb). Waterproof shape (#44, 1,168 views in 19 h): universal device, short punchy title. Alt: **"Your Smart TV Knows What You Watch 😱"** (7). |
| 6 | Searched | 1 | Google autocomplete (read 2026-12-03, `hl=en&gl=us`): "is my smart tv spying on me", "is my smart tv watching me", "is my smart tv recording me", "is my smart tv tracking me", "smart tv tracking", "samsung smart tv tracking", "turn off acr on samsung tv", "turn off acr roku tv", "turn off acr on vizio tv", "turn off acr on lg tv". No volume measured. |

**Main search phrase:** `is my smart tv tracking me` (on screen as a re-created search bar **IS MY SMART TV TRACKING ME?** + RE-CREATED from about 2.4 s, held ≥ 1.5 s). Spoken inside 5 s: "TV … what you watch" (`hook`) and "said yes at setup" (`setup`). The SEO agent captions **smart tv tracking**, **turn off acr samsung tv**, **samsung viewing information services**. Never caption "spying".

**DM-able moment:** `name` + the three name chips: **every maker calls it something different** (Samsung "Viewing Information Services", Roku "Smart TV experience", Vizio "Viewing Data"), which is why people never find it. The screenshot frame is `look`: three paper settings cards side by side, each with its maker's exact name and credit.

**Spacing:** #45 and #47 were scams, #46 a phone privacy habit. This is a living-room device, not a phone: the hero is a big paper TV.

## 1. Topic and one hard idea

**Smart TVs can recognise what's on screen (ACR) and log it, but only if you said yes at setup; each maker hides it under its own name, and each says you can switch it off in Settings.**

**Backlog hook check.** "Your TV knows what you watch." is 6 words (cap 6), a belief turned over about a thing everyone owns. Kept. Its scope arrives as line 2 ("If you said yes at setup.", from about 2.3 s) and as the chip **IF YOU SAID YES AT SETUP · SAMSUNG** from 0.8 s (Samsung: "only runs if you opted in by consenting to the Viewing Information Services notice when you set up your TV").

## 2. Hook options

1. **"Your TV knows what you watch."** (chosen, 6) The backlog hook; universal, short, the waterproof shape; scope lands in line 2 and the chip, so it never claims "always".
2. "Your TV asked. You said yes." (6, rejected) True and a nice loop, but abstract on frame 0 with no stake yet.
3. "Is your TV recording you?" (5, rejected) Matches the top autocomplete, but it repeats the myth in the hook, and the answer (no camera, no recording per Samsung) is a let-down, not a reveal.

## 3. Facts used

Read **2026-12-03**. "curl" = fetched raw by curl (`-A Mozilla/5.0`, HTTP 200, tags stripped, read word for word). Quotes are exact; "…" marks each cut.

| # | Source | Read how | Lines |
|---|---|---|---|
| S | **Samsung US Support, "Samsung Smart TV Automatic Content Recognition (ACR) Feature"** https://www.samsung.com/us/support/answer/ANS10010616/ | curl, HTTP 200 | hook, setup, name, logs, screen, off |
| R | **Roku TV User Guide, version 14.5, United States, English (publication date April 2025), "Opting in to Smart TV experience" pp. 39–40** https://image.roku.com/c3VwcG9ydC1B/Roku-TV-User-Guide---14-5---US.pdf | curl (PDF, pdftotext) | roku, off, look |
| V | **VIZIO, "Viewing Data Supplement to the VIZIO Privacy Policy"** https://www.vizio.com/en/terms/privacy-policy/viewing-data-privacy-policy | curl, HTTP 200 | vizio, off, look |
| F | **FTC press release, Feb 6, 2017, "VIZIO to Pay $2.2 Million to FTC, State of New Jersey to Settle Charges It Collected Viewing Histories on 11 Million Smart Televisions without Users' Consent"** https://www.ftc.gov/news-events/news/press-releases/2017/02/vizio-pay-22-million-ftc-state-new-jersey-settle-charges-it-collected-viewing-histories-11-million | **WebFetch only** (summarising fetcher; curl to ftc.gov is blocked). Not read raw. | ftc (no numbers in the voice) |
| G | Google autocomplete, `suggestqueries.google.com`, `hl=en&gl=us` | curl | §0 only |

### 3a. Exact source strings the picture may quote (copy exactly, keep ellipses)

From **S (Samsung)**:
1. "If you enabled the optional ACR technology by opting in to the Viewing Information Services while setting up your Samsung Smart TV, the ACR technology runs to generate unique signatures that allow the capture of certain information regarding viewership on your Smart TV."
2. "This information may include: Smart TV viewing history, such as programs viewed and the amount of time spent watching them" (the list also names "Smart TV identifiers, including your Personalized Service ID" and "IP address").
3. "Please note that Samsung does not record or watch any of the content displayed on your Smart TV."
4. "You have always had—and continue to have—the right to opt out of ACR and the collection of your viewing history at any time. To do so, simply go to the Settings menu on your Smart TV and adjust your preferences."
5. "No. ACR is optional and only runs if you opted in by consenting to the Viewing Information Services notice when you set up your TV."
6. "ACR only works if it was enabled when you set up your Smart TV or if you enabled it in your TV's Settings menu after initial setup."
7. "What models of TVs does this apply to? All Smart TVs manufactured by Samsung."
(Samsung's page gives **no menu path** beyond "the Settings menu". Don't draw one.)

From **R (Roku TV User Guide 14.5, US)**:
8. "The first time you select live TV, an HDMI input, or AV input, your TV offers to enable the Smart TV experience."
9. "The Smart TV experience uses automatic content recognition (ACR) and other technology to collect information about what you watch on live TV, and on devices like media players and cable boxes connected to the HDMI or AV inputs."
10. "Opting in means that you give permission to analyze the programs you watch for the purpose of making recommendations, as well as showing ads that are more relevant to you."
11. "…if you decide you'd rather not use the feature, you can disable it, but be aware that previously collected information is retained and not deleted."
12. Path: "From the Home Screen Menu, go to Settings > Privacy > Smart TV experience." "Navigate to the right to highlight Use info from TV inputs." "Press OK on the remote to clear the check box." (On screen with ›, never < >.)
(Scope: **Roku TVs** (TVs running Roku's OS), from Roku's TV guide. Not Roku streaming sticks.)

From **V (VIZIO Viewing Data Supplement)**:
13. "VIZIO OS products (VIZIO internet-connected TVs …) have built-in technology, such as Automated Content Recognition ("ACR"), that can understand the VIZIO OS product viewing behavior and usage, including audio and video programming, ads, gaming content, devices connected to the VIZIO OS product (e.g., a streaming stick plugged into an HDMI port), and third-party apps, in real-time."
14. "Prior to collecting Viewing Data, each device will receive (i) a notification, explaining the nature and purpose of the feature, … and (ii) an opportunity to choose whether to turn on Viewing Data."
15. "In addition, VIZIO also licenses Viewing Data to advertisers, ad agencies, analytics companies, media companies, and other ad technology companies who measure ad effectiveness or aid with the personalization of ads."
16. "When VIZIO licenses Viewing Data to these external data partners, VIZIO prohibits them from combining or associating the Viewing Data with any information that would result in the Viewing Data becoming identifiable to individual persons, unless those data partners have received separate permissions from users …"
17. "…enable or disable the collection and usage of Viewing Data on your VIZIO OS product by directing your remote to All Settings > Privacy & Legal > Viewing Data. On older TVs, you may direct your remote to All Settings > Admin & Privacy > Viewing Data."
18. "Turning it off will not affect the performance of your VIZIO OS product or any online services."
19. "Turning Viewing Data off … will trigger the deletion of historical logs of Viewing Data for the VIZIO OS product from VIZIO's database."
20. "Disabling Viewing Data will not, however, affect or limit Activity Data collection through the VIZIO OS product."

From **F (FTC, Feb 6, 2017; WebFetch only)**: "installed software on its TVs to collect viewing data on 11 million consumer TVs without consumers' knowledge or consent"; "has agreed to pay $2.2 million to settle charges"; "capture second-by-second information about video displayed on the smart TV". **Not read raw.** Use on screen only after the PC opens the page in a browser and confirms each string; otherwise the `ftc` beat shows only **FTC · FEB 2017 · SETTLED** with no numbers.

**Wording choices tied to sources**
- `hook` "Your TV knows what you watch.": S1/S2 + R9 + V13, scoped by `setup` and the chip.
- `setup` "If you said yes at setup.": S5, R8, V14 (all three ask first).
- `ask` "So what did you agree to?": the film's question, answered by `name` → `vizio`.
- `name` "Samsung calls it Viewing Information Services.": S1/S5 (Samsung's own name).
- `logs` "It can log the shows and how long you watched.": S2 ("may include … programs viewed and the amount of time spent watching them"). "can" carries Samsung's "may".
- `screen` "But Samsung says it doesn't record what's on screen.": S3. Scoped to Samsung in the voice. Breaks the "is my TV recording me" myth only as far as Samsung says it.
- `roku` "On Roku TVs, it covers your cable box too.": R9.
- `vizio` "And Vizio says it licenses that data to advertisers.": V15. Fine print V16 on screen.
- `ftc` "Back in 2017, the FTC said Vizio didn't ask.": F ("without consumers' knowledge or consent"), scoped as "the FTC said" (a charge settled, not a court finding; LESSONS hallucinate r1). Past tense, 2017 card: it is about then, not Vizio today (V14 shows Vizio asks now).
- `off` "Now, all three say you can switch it off.": S4, R11/R12, V17.
- `look` "Open Settings and look for those names.": S4 ("the Settings menu"), R12, V17.
- `end` "Check yours tonight. Does it know?": one-word answer (yes/no), loops into `hook`.

## 3b. Truth rules for the director and jury (check every frame)

1. **Opt-in, everywhere.** Chip **IF YOU SAID YES AT SETUP · SAMSUNG** ≥ 44 px, readable by 0.8 s, held to about 5 s. Never "always on", "spying", "watching you", an eye icon, a camera or a microphone on the TV.
2. **Not a recording.** The ACR prop is a strip of abstract signature marks (barcode-like ticks) coming out of the TV, never a picture of the show being copied. At `screen` the plate S3 whole sentence, credit **SAMSUNG SUPPORT** ≥ 40 px.
3. **Each card carries only its own maker's words and credit** (LESSONS wifibattery). Samsung card: **VIEWING INFORMATION SERVICES** · "LOOK IN SETTINGS" (no path; Samsung prints none). Roku card: **SETTINGS › PRIVACY › SMART TV EXPERIENCE › USE INFO FROM TV INPUTS** · ROKU TV USER GUIDE (US, 2025). Vizio card: **ALL SETTINGS › PRIVACY & LEGAL › VIEWING DATA** · VIZIO, with fine print **OLDER TVs: ADMIN & PRIVACY**. Grey fine print ≥ 36 px under the row: **MENUS VARY BY MODEL AND YEAR**.
4. **Roku scope:** **ROKU TV** on the chip (TVs running Roku), not a stick or player.
5. **Vizio licensing:** with V15 show V16's scope as fine print **NOT IDENTIFIABLE TO YOU, VIZIO SAYS · UNLESS YOU AGREE SEPARATELY** (≥ 36 px). No coins, no dollar signs, no "sold".
6. **FTC 2017 is history.** Dated card **FEB 2017**, credit **FTC**. Numbers (11 MILLION TVs, $2.2 MILLION) only if the PC confirms F in a browser before render; with sound off, a bare number must still carry its noun ("11 MILLION TVs").
7. **Off doesn't mean deleted everywhere.** If a "switched off" beat implies data disappears, add fine print: **ROKU: EARLIER DATA KEPT · VIZIO: LOGS DELETED** (R11, V19). Simplest: don't imply deletion at all.
8. **Menus are re-created** (RE-CREATED tag on the cards; generic TV, no logo, no real UI). No switch drawn as ON on any card; rows end in a neutral chevron or an unchecked box.
9. **LG and others are out.** LG "Live Plus" exists in third-party guides but no official LG page could be read today. Don't name LG, Sony, TCL, Hisense or Google TV.
10. **End card hints nothing.** The question "Does it know?" must not be answered: no ON/OFF state, no checkmark. Frame 0 returns at full opacity with **YOUR TV KNOWS** and a large cream **DOES YOURS?** (≥ 110 px).

## 4. Tension arc and shot ideas per line

Tension row: **4 3 3 3 3 2 3 2 1 3 4 5** (hook, setup, ask, name, logs, screen, roku, vizio, ftc, off, look, end). Belief broken; the setup the viewer forgot; the name; it logs; a small relief (Samsung doesn't record the picture); it climbs (Roku reads the cable box); sinks (Vizio licenses it to advertisers); low point (2017: the FTC said Vizio never asked); the turn (all three let you switch it off); the names to look for; the check is the top.

Time cards: **SETUP DAY** on the paper setup screen at `setup` (the moment the viewer agreed), **FEB 2017** at `ftc`, **TONIGHT** at `end`.

**Hero object:** one big paper TV (≥ 760 px wide, generic, no logo) on a paper stand, its screen showing a cut-paper show (a simple cartoon sun over hills, our own drawing). **Native move: the receipt.** A thin paper strip of signature ticks feeds out of the TV's side like a receipt printer, line by line, each tick-row labelled with a made-up show and minutes (**COOKING SHOW · 42 MIN · EXAMPLE**). The receipt grows while the voice runs and gets cut at `off` (a pair of paper scissors), then rolls back in at `end` for the loop.

**Layout changes (two across the middle third):**
- **A (0–8 s) the TV and the setup screen.** TV centre, receipt starting from its right side, search bar above.
- **Change 1 at `name` (~8 s): the receipt reads.** The TV slides up-left; the receipt drops long down the right side into the lower third, rows printing on "log … how long".
- **Change 2 at `roku` (~17 s): the inputs and the room.** A paper cable box slides in under the TV with an HDMI cable; its picture's ticks print onto the same receipt. At `vizio` the receipt's end tears off and slides into a paper envelope labelled **ADVERTISERS** (V15 words).
- **C at `off`→`end`:** three settings cards side by side (screenshot frame at `look`), then back to frame 0.

| id | at | tension | Line | Shot |
|---|---|---|---|---|
| hook | 0.2 | 4 | "Your TV knows what you watch." | **Frame 0, moving from frame 1:** the paper TV glides in ≥ 300 px; the receipt is already printed a few rows out of its side. Headline **YOUR TV KNOWS** (3 words, the only words on frame 0). Chip **IF YOU SAID YES AT SETUP · SAMSUNG** at 0.8 s. 0.45 s gap: paper slap. |
| setup | 2.79 | 3 | "If you said yes at setup." | Card **SETUP DAY**. A paper setup screen (RE-CREATED) on the TV: a long block of grey lines and a big cream **AGREE** button; the button presses itself (no finger). Search bar **IS MY SMART TV TRACKING ME?** drops in at ~2.4 s, held ≥ 1.5 s. |
| ask | 5.29 | 3 | "So what did you agree to?" | A big **?** stamps over the grey block; a magnifier slides over the tiny lines. |
| name | 7.78 | 3 | "Samsung calls it Viewing Information Services." | **Layout change 1.** The grey block un-blurs into one line: **VIEWING INFORMATION SERVICES** · SAMSUNG ≥ 48 px, underlined on the words. |
| logs | 10.27 | 3 | "It can log the shows and how long you watched." | Receipt prints rows on "shows" and "how long": **COOKING SHOW · 42 MIN**, **GAME · 1 H 10 MIN**, **CARTOONS · 25 MIN**, tag **EXAMPLE**. Plate S2 (cut with "…") · SAMSUNG SUPPORT. |
| screen | 14.19 | 2 | "But Samsung says it doesn't record what's on screen." | A paper camcorder slides at the TV and gets a coral strike-through; plate S3 whole sentence · SAMSUNG SUPPORT ≥ 40 px. The receipt keeps printing ticks only (not pictures). Small relief beat. |
| roku | 17.86 | 3 | "On Roku TVs, it covers your cable box too." | **Layout change 2.** A paper cable box and a media stick slide in under the TV on HDMI cables; their ticks join the receipt. Chip **SMART TV EXPERIENCE · ROKU TV USER GUIDE**; plate R9 cut "…cable boxes connected to the HDMI or AV inputs." |
| vizio | 21.42 | 2 | "And Vizio says it licenses that data to advertisers." | The receipt's tail tears off and slides into a paper envelope **ADVERTISERS** (V15 words on a plate · VIZIO); fine print §3b rule 5. Thud in the 0.45 s pause. |
| ftc | 25.09 | 1 | "Back in 2017, the FTC said Vizio didn't ask." | **Low point.** Card **FEB 2017**. A paper setup screen with **no AGREE button**, coral stamp **DIDN'T ASK · FTC SAID** (≥ 150 px, the one hero stamp) lands in the 1.0 s pause. Numbers only per §3b rule 6. Stamp peels before `off`. |
| off | 29.3 | 3 | "Now, all three say you can switch it off." | Everything slides aside; paper scissors cut the receipt at the TV (the receipt stops printing). Three maker chips pop: SAMSUNG, ROKU TV, VIZIO, each with **"AT ANY TIME"** only where the source says it (Samsung S4, Vizio V17 "At any time"); Roku chip **"YOU CAN DISABLE IT"**. |
| look | 32.86 | 4 | "Open Settings and look for those names." | **Screenshot frame, hold ≥ 1.5 s.** Three re-created settings cards side by side (§3b rule 3), each name lighting cream on "those names"; fine print **MENUS VARY BY MODEL AND YEAR**. |
| end | 35.81 | 5 | "Check yours tonight. Does it know?" | Card **TONIGHT**. The cards fold into the TV; the receipt rolls back to frame-0 length; frame 0 at full opacity with **YOUR TV KNOWS** and a large cream **DOES YOURS?** (≥ 110 px). Cut to frame 0 within 0.5 s of "know". |

Pacing: a new object every ≤ 1.2 s (TV, receipt rows, chip, setup screen, AGREE, search bar, ?, magnifier, name line, rows, plate, camcorder, strike, cable box, stick, cables, plate, tear, envelope, card, stamp, scissors, chips, three cards, names, fold). Coral only on the receipt ticks (the film's thread) and the NEVER ASKED stamp. Fill y 1000–1430 every second: the receipt, cable box and cards live in the lower third.

**Planned silences** (for hits): 0.45 s after `hook` (slap), 0.45 after `screen` (strike), 0.45 after `vizio` (thud), 1.0 after `ftc` (hero stamp), 0.45 after `look` (card snap). Hits at line end + 0.3 s, 1–3 kHz layer, ≥ 3 dB under the voice.

## 5. Open questions and truth risks for the director

1. **FTC numbers (F).** ftc.gov blocks curl; the release was read today only through a summarising fetcher (WebFetch), which returned "11 million consumer TVs without consumers' knowledge or consent", "$2.2 million" and "second-by-second". That isn't a raw read, so **no numbers in the voice**. On screen only after the PC confirms in a browser; without that, the `ftc` beat stays number-free. If the jury doubts "never asked", fall back to `say`/`text` "Back in 2017, the FTC said Vizio didn't ask." (same meaning, 10 words) or drop the line (tension then bottoms at `vizio`).
2. **"Your TV knows what you watch."** is true only if ACR was turned on. The scope chip from 0.8 s and line 2 at about 2.8 s carry it; the jury will check the chip timing.
3. **"Samsung calls it Viewing Information Services."** Samsung's page names the notice/service "Viewing Information Services" and the tech ACR. The on-TV menu label may differ by year; the card says "LOOK IN SETTINGS", no path.
4. **Ming risks.** "Vizio" is spelled "Veezio" in `say` (Whisper check: should hear "Vizio"); "Roku T-Vs" so it doesn't read "Roku-tvs"; "2017" and "FTC" spelled out in `say`. "Viewing Information Services" is long: if Ming rushes it, `speed` 0.94 on `name`. `end` has two sentences; if the ring-out of "know" triggers a phantom, `tail_fade` 0.3.
5. **End-question shape.** "Check yours tonight. Does it know?" is a yes/no after a check (like deletephoto's "check yours"). Pinned comment idea: "Did you find it on? Which brand?" (brand only, never photos of their screens).
6. **Left out for truth reasons:** LG Live Plus (no official LG page readable today; third-party guides only, including a "on by default" claim we can't source), Vizio numbers in the voice, "second-by-second" (FTC charge about 2017 Vizio sets, read via WebFetch only), Vizio's "Activity Data" still collected after opt-out (true, V20, but a second idea), Roku's "previously collected information is retained" (true, R11; allowed as fine print only).

## Log
- 2026-12-03: researched and scripted. Samsung ANS10010616 (curl 200, re-checked today), VIZIO Viewing Data Supplement (curl 200), Roku TV User Guide 14.5 US PDF (curl 200, pdftotext), Google autocomplete (curl). FTC 2017 release via WebFetch only (curl to ftc.gov blocked); numbers kept out of the voice. LG and a vizio.com support article: no official page readable (404 / no Live Plus page found). scriptlint: OK. Backlog not touched.
