# Does deleting an app cancel the subscription?

Factory backlog row 64 · slug `deleteapp` · researched 2026-12-22 (run #53). Channel: Tech, explained (not named in the script). American English, US audience, Ming US_James (seed 7, `"engine": "ming"`), **no music**, **no people** (paper app icon, paper trash can, a paper credit card, a receipt tape, two generic paper phones, chips, stamps and labels only), **no AI tag** anywhere (LESSONS, Not slop). 12 lines, **91 words**, every line ≤ 10 words, no mid-line "?". Chained `at` (2.8 w/s + pauses) gives `dur` 37.5 s; silentalarm came back at about ×0.92 of the chain, so **expect about 34.5 s** (window 32–37 s). If it runs over 37 s, cut in this order: `low` pause 0.9 → 0.75; `later` pause 0.4 → 0.3; drop "both" from `both` ("Apple and Google say so.").

**Truth stance:** two phone makers' own pages, read raw today, say the same thing. Apple: deleting an app **doesn't automatically cancel** in-app subscriptions. Google Play: when you **uninstall** the app, the subscription **won't cancel**. You cancel in the store: iPhone Settings › your name › Subscriptions › the subscription › Cancel Subscription; Android Google Play › subscriptions › the subscription › Cancel subscription. **Scope: subscriptions billed through Apple or Google Play.** Apple's own cancel page says a subscription you can't find there "might've" been bought from another company, and to contact that company: we say nothing about subscriptions paid on a company's website, through a carrier or by card on file elsewhere. "You keep what you paid for" is **Google's** sentence only; it carries a **GOOGLE PLAY** scope chip.

**iPhone vs Android:** the claim is the same on both (both makers say it), so no scope chip on the hook beyond **APPLE + GOOGLE PLAY**. The cancel paths differ, so `ios` and `android` each get their own platform chip, and `keep` gets **GOOGLE PLAY** (Apple's page read today doesn't say it).

**Spacing:** the last three films were iPhone settings (lowpowermode, silentalarm, and offlinemaps before). This one is both platforms, a money stake, and its hero is a **paper credit card with a receipt tape**, not a phone, battery or clock. Phones are secondary (step scenes only).

## 0. Packaging score: 6/6 (PERFORMANCE.md §7)

| # | Mark | Score | Why |
|---|---|---|---|
| 1 | Mine | 1 | Almost everyone has deleted an app they once paid for or trialed. |
| 2 | Myth / threat | 1 | Belief broken: "delete the app = stop paying". Stake: money every month. |
| 3 | Frame-0 test | 1 | One-second check: are you still paying for something you deleted? Frame 0: **STILL PAYING FOR IT?** (4 words). |
| 4 | Takeaway | 1 | Cancel in the store: Settings › your name › Subscriptions (iPhone) or Google Play › Subscriptions (Android). |
| 5 | Title | 1 | **"Deleting the App Won't Cancel It 😱"** (6 words, thing first, consequence verb). |
| 6 | Searched | 1 | Google autocomplete read by curl 2026-12-22 (hl=en, gl=us, firefox client): "does deleting an app cancel the subscription iphone", "does deleting an app cancel the subscription", "does deleting an app cancel the free trial", "will deleting an app cancel the subscription", "does uninstalling an app cancel the subscription". |

**Main search phrase:** `does deleting an app cancel the subscription`. Spoken inside 5 s as "Deleting the app won't cancel it" (0.2 s) + "The subscription keeps going" (≈ 2.8 s). Shown as a re-created search bar **DOES DELETING AN APP CANCEL THE SUBSCRIPTION** + RE-CREATED tag at about 3–5 s, held ≥ 1.5 s. SEO captions: **does deleting an app cancel the subscription**, **does uninstalling an app cancel the subscription**, **how to cancel subscription iphone**, **cancel subscription google play**.

**DM-able moment:** `low` + the 0.9 s pause. The app is in the trash, and the receipt tape still prints a third month; hero stamp **DELETED ≠ CANCELED** with both makers' sentences under it. Screenshot frame: Apple's "If you delete an app, it doesn’t automatically cancel in-app subscriptions." · APPLE, and Google's "Important: When you uninstall the app, your subscription won't cancel." · GOOGLE PLAY HELP. The kind of thing you send the friend with five forgotten trials.

## 1. Topic and one hard idea

**Apple and Google both say, on their own help pages, that deleting an app doesn't cancel its subscription; the bill lives in the store, so you cancel it there (Settings › your name › Subscriptions, or Google Play › Subscriptions).**

**Backlog hook check.** "Deleting the app won't cancel it." (6 words) is kept: belief turned over, about something the viewer does, money stake, and both makers state it flatly, no hedge needed. "It" is unclear for half a second, so the picture names it from frame 0 (the paper price tag **SUBSCRIPTION** on the icon) and line 2 says "subscription" at ≈ 2.8 s.

## 2. Hook options

1. **"Deleting the app won't cancel it."** (chosen, 6) The belief and the verb people search ("deleting", "cancel"); both sources back it word for word.
2. "Still paying for an app you deleted?" (7, rejected as voice; kept as the end line and as frame-0 text **STILL PAYING FOR IT?**) A test is strongest on screen; as the last line it loops straight into line 1.
3. "Your deleted apps can still charge you." (7, rejected) One word over, and "the app charges you" is wrong: the store bills you for the subscription.

## 3. Facts used

Read **2026-12-22**. "curl" = fetched raw by curl (`-A Mozilla/5.0`, HTTP 200, tags stripped, read word for word). Quotes are exact; "…" marks each cut. Curly apostrophes (’) are copied as the pages print them.

| # | Source | Read how | Lines |
|---|---|---|---|
| A | **Apple Support, "Delete apps on your iPhone or iPad"**, https://support.apple.com/en-us/101550, Published Date: September 14, 2026 | curl, HTTP 200 | hook, both, delete, low |
| G | **Google Play Help, "Cancel, pause, or change a subscription on Google Play"** (Android phone & tablet), https://support.google.com/googleplay/answer/7018481 (read with `?hl=en&co=GENIE.Platform%3DAndroid`), no published date on page | curl, HTTP 200 | hook, both, later, android, tap, keep |
| C | **Apple Support, "Cancel a subscription from Apple"**, https://support.apple.com/en-us/118428, Published Date: September 29, 2026 | curl, HTTP 200 | ios, tap, scope chip |
| S | Google autocomplete (suggestqueries.google.com, hl=en, gl=us), 2026-12-22 | curl | search phrase only, never on screen as a claim |

### 3a. Exact source strings the picture may quote (copy exactly)

From **A** (section "Before you get started"):
1. "Cancel any in-app subscriptions that you don't need. If you delete an app, it doesn’t automatically cancel in-app subscriptions."

From **G**:
2. "Important: When you uninstall the app, your subscription won't cancel."
3. "Subscriptions on Google Play are for an indefinite term, and you’ll be charged at the beginning of each billing cycle according to your subscription terms (for example, weekly, annually, or another period), unless you unsubscribe."
4. "On your Android device, go to subscriptions in Google Play. Select the subscription you want to cancel. Tap Cancel subscription." (three numbered steps on the page; the page's link text is lowercase "subscriptions")
5. "When you cancel a subscription you’ll still be able to use your subscription for the time you’ve already paid."
6. (**not used in voice**) "Tip: If you have a subscription with an app and the app gets removed from Google Play, your future subscription will be canceled." That's the app leaving the store, not you deleting it. Keep it out of the film: it reads like a contradiction with the sound off. Possible pinned-comment reply if a viewer asks.

From **C** (section "Cancel a subscription on your iPhone"):
7. "In Settings, tap your name. Tap Subscriptions. Tap the subscription. Tap Cancel Subscription. You might need to scroll down to find the Cancel Subscription button. If there is no Cancel button or you see an expiration message in red text, the subscription is already canceled."
8. (section "If you can't find a receipt from Apple for the subscription") "You might've bought the subscription from another company. To find out which company bills you, check your bank or credit card statement. To cancel the subscription, contact the company that bills you for the subscription." (**scope**: fine print/pinned comment only.)
9. (section "More about canceling subscriptions") "If you signed up for a trial subscription and you don't want to renew it, cancel it at least 24 hours before the trial ends." (**not used in voice**: a second idea. Pinned-comment bonus fact, Apple only.)

**Wording choices tied to sources**
- `hook` "Deleting the app won't cancel it.": A1 + G2. Chip from 0.8 s: **BILLED BY APPLE OR GOOGLE PLAY** (scope, see C8).
- `both` "The subscription keeps going. Apple and Google both say so.": A1 ("doesn’t automatically cancel") + G2 ("won't cancel") + G3 (charged each billing cycle "unless you unsubscribe"). Two plates, A1 second sentence and G2, exact.
- `ask` "So where do you really stop it?": neutral; presumes only that you can (C7, G4 show you can).
- `story` "Say a photo app costs nine ninety-nine a month.": **our example** ($9.99/month and "photo app" are ours). Tag **EXAMPLE** on every frame that shows $9.99 or the example app. Never show a real app's name or icon.
- `delete` "You stop using it, so you delete it.": A's own steps ("Tap Remove App", "Tap Delete App") may be drawn as a re-created menu, tagged RE-CREATED. Android equivalent is "uninstall" (G2); the menu can show **DELETE APP** only (iPhone wording) if the phone is drawn as an iPhone; better: draw a generic icon dropping into a paper trash can, no OS menu.
- `later` "But a month later, the charge comes anyway.": G3 (charged at each billing cycle unless you unsubscribe) + A1. Example timeline; card **1 MONTH LATER · EXAMPLE**.
- `low` "And the month after that.": same; card **2 MONTHS LATER · EXAMPLE**. **Low point.** Hero stamp in the pause.
- `ios` "On iPhone, open Settings, tap your name, then Subscriptions.": C7, Apple's order. Chip **iPHONE · APPLE**.
- `android` "On Android, open Google Play, then Subscriptions.": G4. Chip **ANDROID · GOOGLE PLAY**.
- `tap` "Tap it, then tap Cancel Subscription.": C7 "Tap the subscription. Tap Cancel Subscription." and G4 "Select the subscription… Tap Cancel subscription." Button label drawn as each page writes it: **Cancel Subscription** (iPhone screen), **Cancel subscription** (Android screen).
- `keep` "Google says you keep what you already paid for.": G5, scoped in the voice ("Google says") and by chip **GOOGLE PLAY**. Never on the iPhone screen.
- `end` "Still paying for an app you deleted?": yes/no; loops into frame 0 (**STILL PAYING FOR IT?**) and line 1 ("Deleting the app…").

## 3b. Truth rules for the director and jury (check every frame)

1. **Scope chip from 0.8 s:** **BILLED BY APPLE OR GOOGLE PLAY** ≥ 44 px, held to ~6 s, and again on the end card. Never imply website, carrier or bank-card subscriptions behave the same or differently (not on the pages read).
2. **EXAMPLE on every frame the $9.99 price, the photo app or the month cards show** (lowpowermode and offlinemaps both dropped it for a whole act). Our price is ours; don't use Google's own "$10" example anywhere.
3. **Platform chips follow the screen:** iPhone screen = **iPHONE · APPLE**; Android screen = **ANDROID · GOOGLE PLAY**; the `keep` line lives only on the Google Play side. Never a "you keep it until…" label on the iPhone screen.
4. **The app doesn't bill you, the store does.** Draw the receipt tape coming out of the paper card / a store tile (**APP STORE** / **GOOGLE PLAY** as plain words, no logos), never out of the app icon itself.
5. **No stamp that says SAVED, REFUNDED or GUARANTEED.** The hero stamp is **DELETED ≠ CANCELED** (draw the ≠ on the stamp's first frame). After `tap`, the receipt tape may stop printing (G3: "unless you unsubscribe"); don't print a refund line (G page: "Your past subscriptions can’t be refunded, with some exceptions").
6. **Quote plates peel on time:** the A1/G2 plates from `both` peel before `story`; they return only with the hero stamp at `low`. The G5 plate appears only on `keep` and peels before `end`. Nothing on the end card hints yes or no.
7. **Re-created UI is tagged RE-CREATED for its whole time on screen** (Settings › name › Subscriptions list, Google Play subscriptions list, both Cancel buttons, the search bar). Generic phones: round punch-hole, no logo, no real app names in the list (use **PHOTO APP · EXAMPLE** and grey placeholder rows).
8. **Uninstall vs remove from store:** never show an app "removed from Google Play" (G6) or a canceled-by-store message.
9. **"Already canceled" cue (C7):** if the iPhone screen is shown after `tap`, don't draw Apple's "expiration message in red text" in coral (coral is the hero stamp only). Use a plain cream line **EXPIRES · EXAMPLE DATE** with a RE-CREATED tag, or skip it.

## 4. Tension arc and shot ideas per line

Tension row: **4 3 3 3 2 2 1 4 4 4 4 5** (hook, both, ask, story, delete, later, low, ios, android, tap, keep, end). Belief broken; both makers back it; the open question; the example; you delete it (feels like relief, low-ish); the charge comes anyway; **low point** (and again); the way out, iPhone; Android; the tap; you lose nothing you paid for (Google); the viewer's own phone is the top.

Time cards (example story, tagged **EXAMPLE**): **DAY 1 · EXAMPLE** at `story`; **1 MONTH LATER · EXAMPLE** at `later`; **2 MONTHS LATER · EXAMPLE** at `low`; **TODAY** at `ios` (the viewer's own phone, no EXAMPLE tag needed because no made-up number shows).

**Hero object:** one big paper credit card (≥ 760 px wide, cut paper, chip and stripe drawn, no bank or network logo) with a paper **receipt tape** feeding out of a slot above it, and the app icon (≥ 260 px, generic camera glyph, **PHOTO APP · EXAMPLE**) tied to the card's tape by a paper string with a price tag **SUBSCRIPTION · $9.99/MO · EXAMPLE**. **Native move: the receipt tape prints.** Each month a new line rolls out with a paper-printer chatter (**$9.99 · EXAMPLE**). At `delete` the icon drops into a paper trash can, but the string and the tape stay; at `later` and `low` the tape prints anyway and curls longer down the frame (fills y 1000–1430). At `tap` a pair of paper scissors cuts the string and the tape stops mid-feed. Same card opens and closes the film.

**Layout changes (two across the middle third):**
- **A (0–9.6 s) the test.** Card centre, icon top-left on its string, tape already printing at frame 0 (frame 0 glides ≥ 300 px: the tape slides down 300+ px while the card slides in from the right, fully printed by frame 1).
- **Change 1 at `delete` (~13 s): the trash.** Push left: a paper trash can fills the lower third (y 1000–1430); the icon drops in with a paper thud. The string runs out of the can back up to the card.
- **Change 2 at `ios` (~22 s): two phones.** Tear to two generic paper phones side by side (each ≥ 380×670, iPhone left, Android right), each with its re-created subscriptions list; the card shrinks to a corner chip and its tape still hangs between them.
- **C at `tap`→`end`:** scissors cut, tape stops, then back to the card for the end card.

| id | at | tension | Line | Shot |
|---|---|---|---|---|
| hook | 0.2 | 4 | "Deleting the app won't cancel it." | **Frame 0, moving from frame 1:** card + icon on its string, tape printing. Headline **STILL PAYING FOR IT?** (4 words, the only words on frame 0). Price tag **SUBSCRIPTION** on the icon readable at 540 px. Chip **BILLED BY APPLE OR GOOGLE PLAY** at 0.8 s. Click in the 0.45 s gap. |
| both | 2.79 | 3 | "The subscription keeps going. Apple and Google both say so." | Two plates slide in under the card: A1 second sentence · APPLE, G2 · GOOGLE PLAY HELP. Search bar **DOES DELETING AN APP CANCEL THE SUBSCRIPTION** (RE-CREATED) drops in ~3.5 s, held ≥ 1.5 s. |
| ask | 6.71 | 3 | "So where do you really stop it?" | Plates peel. The string glows cream from the icon back to the card, a **?** chip on the knot. |
| story | 9.61 | 3 | "Say a photo app costs nine ninety-nine a month." | Card **DAY 1 · EXAMPLE**; price tag flips to **$9.99/MO · EXAMPLE**; tape prints line 1. |
| delete | 13.13 | 2 | "You stop using it, so you delete it." | **Layout change 1.** Icon lifts, a paper trash can rises into the lower third, icon drops in (thud in the gap). The string stays attached, running out of the can. |
| later | 16.29 | 2 | "But a month later, the charge comes anyway." | Card **1 MONTH LATER · EXAMPLE**; tape chatters and prints **$9.99 · EXAMPLE** line 2; tape curls past the trash can. |
| low | 19.54 | 1 | "And the month after that." | **Low point.** Card **2 MONTHS LATER · EXAMPLE**; line 3 prints. In the **0.9 s pause**: hero stamp **DELETED ≠ CANCELED** (coral, the only stamp), plates A1 + G2 return under it. **Screenshot frame**, hold ≥ 1.5 s with a slow push; stamp peels before `ios`. |
| ios | 22.23 | 4 | "On iPhone, open Settings, tap your name, then Subscriptions." | **Layout change 2.** Card **TODAY**. Left phone, chip **iPHONE · APPLE**: tap rings land per word **SETTINGS › YOUR NAME › SUBSCRIPTIONS** (RE-CREATED). |
| android | 25.74 | 4 | "On Android, open Google Play, then Subscriptions." | Right phone, chip **ANDROID · GOOGLE PLAY**: **GOOGLE PLAY › SUBSCRIPTIONS** (RE-CREATED). |
| tap | 28.54 | 4 | "Tap it, then tap Cancel Subscription." | Both lists: the **PHOTO APP · EXAMPLE** row is tapped, the cancel button lights (each spelled as its page writes it). In the 0.5 s pause: paper scissors snip the string, the tape stops mid-feed (snip SFX). |
| keep | 31.19 | 4 | "Google says you keep what you already paid for." | Android side only: G5 plate exact · GOOGLE PLAY HELP; the remaining days of the example month shade cream on a small paper calendar strip **PAID TIME · EXAMPLE**. Chip **GOOGLE PLAY**. |
| end | 34.8 | 5 | "Still paying for an app you deleted?" | Back to the card, tape still, string loose (neither cut nor tied: no hint). **STILL PAYING FOR IT?** ≥ 110 px, scope chip back. Cut to frame 0 within 0.5 s of "deleted". |

Pacing: a new object every ≤ 1.2 s (tape lines, chips, tap rings, plates). Fill y 1000–1430: the trash can and the curling tape live there in act B; the phone bottoms in act C (raise the phones so their lists sit in the lower stage on `ios`/`android`, silentalarm's 4th-repeat craft miss). One coral stamp (hero); coral tap rings only.

**Planned silences** (for hits): 0.45 s after `hook` (click), 0.4 after `ask`, 0.3 after `delete` is tight: put the trash thud on "delete it" only if Whisper's gap allows, else in the `later` lead-in; 0.4 after `later` (printer chatter, short, dry); **0.9 after `low`** (stamp, the hero sound); **0.5 after `tap`** (snip); 0.4 after `keep`.

## 5. Open questions and truth risks for the director

1. **Ming / Whisper risks.** "nine ninety-nine" may come back as "999", "9.99" or "$9.99"; the listen check should accept any of those (number words), or set `say` to "nine, ninety-nine" only if Ming runs it together. "Cancel Subscription." ends in "-n": `tail_fade` 0.35 is set (silentalarm lesson). "Subscriptions" at the end of `ios` and `android`: same word twice, Whisper is fine with it, but if it hears "subscription" (no s) that's acceptable. "And the month after that." is short: Ming can rush it; if so, raise its pause, don't lengthen the line.
2. **"Google says" at line start of `keep`.** Ming sometimes drops a name at the start of a short line (gps); this line has 9 words, so it should hold; if Whisper misses "Google", set `say` to "And Google says you keep what you already paid for."
3. **Receipt printer sound.** Keep it a short dry paper chatter ≤ 0.4 s per line printed, out of the 0.5 s after any word; no cash-register "ka-ching" (stock, and a long ring-out breaks the SFX gate).
4. **Don't draw real store logos or real app icons.** "APP STORE" / "GOOGLE PLAY" as plain cream words on paper tiles; the example app is a generic camera glyph tagged EXAMPLE.
5. **Delete gesture.** Apple's words are "Remove App" → "Delete App"; Android's is "uninstall". Safer to show the icon dropping into a paper trash can (no OS menu) so neither platform's wording is wrong.
6. **End-question shape:** yes/no ("Still paying for an app you deleted?"). Pinned comment idea (Apple C9, Apple only): "Free trial on iPhone? Apple says cancel at least 24 hours before the trial ends." Second reply if asked about website subscriptions: Apple C8 (contact the company that bills you).
7. **Left out:** refunds, Google's "app removed from Google Play" tip (G6), Play Pass, prepaid plans, payment plans, family sharing, carrier billing, Apple's 24-hour trial rule (pinned comment only), Mac/Windows/web cancel paths.

## Log
- 2026-12-22: researched and scripted (run #53). Apple 101550 (Published Date September 14, 2026), Google Play 7018481 and Apple 118428 (Published Date September 29, 2026) read by curl, HTTP 200, tags stripped; every quote in §3a matches the backlog's Dec 21 read. Autocomplete read by curl. scriptlint: OK. Backlog row 66 added (chromehistory 5/6 from Chrome Help 2392709 + 95589, read by curl today).
