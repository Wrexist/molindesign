# lowpowermode: packaging (Factory #51)

**Channel:** YouTube Shorts, Tech, explained only. TikTok is on hold.
**Film:** out/lowpowermode-vo.mp4, 35.33 s, iPhone only, end card IS YOURS YELLOW?. **Series:** How tech works, part 34. **Playlist:** How tech works. **Altered content:** No. No AI tag anywhere.
**Jury:** r2 7.4 overall, Truth 9.0, verdict post (out/jury-r2.md). Copy matches the final spoken lines in vo/script.json.

## YouTube
**Title:** Low Power Mode Turns Off at 80% 😮
Alternatives: Low Power Mode Turns Itself Off 😮 · Why Your Battery Icon Stops Being Yellow 🤔
Not used: anything with location, Find My, Life360 or alarms (not on Apple's list), any "why" title (Apple gives no reason for 80%), any battery-health promise.

**Slot:** 13:00 ET **Mon** Dec 7, 2026 = **18:00 UTC Mon Dec 7** (19:00 Stockholm Mon).
**Fallback:** 19:00 ET **Mon** Dec 7 = **00:00 UTC Tue Dec 8** (01:00 Stockholm Tue, so schedule it in Studio).
Why: the next free slot, 18 h after offlinemaps (00:00 UTC Dec 7); midday Monday is when a phone that came off the charger in the morning is half down and people glance at the battery icon.

Gate, run 2026-12-07:
```
$ python3 factory/repost.py check lowpowermode --channel tech --platform youtube --at "2026-12-07 18:00"
PASS  R1   no lowpowermode post within 7 days on tech/youtube
PASS  R6   0 posts already on 2026-12-07 ET on tech/youtube (max 3)
OK to schedule: lowpowermode on tech/youtube at 2026-12-07 18:00 UTC (Mon 13:00 ET)

$ python3 factory/repost.py check lowpowermode --channel tech --platform youtube --at "2026-12-08 00:00"
PASS  R1   no lowpowermode post within 7 days on tech/youtube
PASS  R6   0 posts already on 2026-12-07 ET on tech/youtube (max 3)
OK to schedule: lowpowermode on tech/youtube at 2026-12-08 00:00 UTC (Mon 19:00 ET)
```
Pick the time from YouTube Studio's dropdown and check the saved UTC time. Switch to and verify "Tech, explained" (not Delta) before uploading.

**Description:**

Does Low Power Mode turn itself off? Yes, while you charge. Apple's support page: "When you charge the device to 80% or higher, Low Power Mode turns off."

How to tell if it's on. Apple: "When Low Power Mode is active, the battery icon in the status bar turns yellow." Yellow means on; not yellow means off.

It can also turn itself on, with a condition. Apple: "If your device supports Adaptive Power and it's turned on, Low Power Mode turns on when your battery goes below 20%."

What it limits. Apple: "Low Power Mode reduces power usage by limiting certain features": it "Sets Auto-Lock to 30 seconds", "Reduces display brightness", "Turns off email fetch" and "Turns off Background App Refresh". The full list also covers 5G (iPhone 12 and 13 only), some visual effects, iCloud Photos (paused temporarily) and automatic downloads.

Turn it back on yourself (Apple's steps): iPhone 15 and later: Settings › Battery › Power Mode › Low Power Mode. iPhone 14 and earlier: Settings › Battery › Low Power Mode. Or swipe down from the top-right corner of your screen and tap the battery icon in Control Center.

Fine print: the 15% and 90% in the video are our example, not Apple's numbers. Apple's page gives no reason for the 80% rule and says nothing here about battery health or lifespan, so neither do we. The automatic switch-on below 20% needs a device that supports Adaptive Power, with Adaptive Power turned on. The page covers iPhone and iPad; this video shows iPhone. The phone, battery icon and cable are drawn by hand; the Settings, Control Center and search screens are re-created, not screenshots. Not affiliated with Apple.

Source (read Dec 7, 2026):
- Apple Support, "Use Low Power Mode to save battery life on your iPhone or iPad" (Published Date: September 21, 2026): https://support.apple.com/en-us/101604

#techexplained #iphone #lowpowermode

How tech works, part 34.

**Tags** (363 characters joined with ", "; cap 480): low power mode turns off at 80, low power mode turns off by itself, why does low power mode turn off at 80, does low power mode turn off, low power mode turns off, low power mode iphone, iphone battery icon yellow, iphone battery icon yellow meaning, why does low power mode turn on by itself, adaptive power iphone, low power mode, how tech works, tech explained

## Pinned comment (pin it right after the post goes live)
Bonus from the same Apple page: you can switch it straight back on after charging. Swipe down from the top-right corner and tap the battery icon in Control Center (or Settings › Battery). Do you turn it back on after it switches off, or leave it off?

From Apple 101604, read by curl on Dec 7, 2026 ("From Control Center: Swipe down from the top-right corner of your screen and tap the battery icon."; Settings › Battery, plus › Power Mode on iPhone 15 and later).

Pending-comments entry, key `lowpowermode`: the text above, post and pin after 18:00 UTC Dec 7 (or 00:00 UTC Dec 8 on the fallback); comments can't go on a scheduled video before it's live.

Replies, ready to use:
- *Why 80%?*: Apple's page doesn't give a reason, so we won't guess one. It only says: "When you charge the device to 80% or higher, Low Power Mode turns off."
- *Does it turn off location / Find My / Life360 / alarms?*: Those aren't on Apple's list, so we don't claim anything about them either way. Apple's list: 5G for streaming and large downloads (iPhone 12 and 13 only), Auto-Lock to 30 seconds, display brightness, some visual effects, iCloud Photos (paused temporarily), automatic downloads, email fetch and Background App Refresh.
- *Mine turned on by itself*: That matches Apple's page if your iPhone uses Adaptive Power: "If your device supports Adaptive Power and it's turned on, Low Power Mode turns on when your battery goes below 20%."
- *Where is Adaptive Power?*: Apple's Low Power Mode page only says it applies "If your device supports Adaptive Power and it's turned on". On iPhone 15 and later, Low Power Mode itself sits under Settings › Battery › Power Mode.
- *Is it bad for the battery to keep it on?*: Apple's Low Power Mode page says nothing about battery health or lifespan, so we don't either. What it says: Low Power Mode "reduces background activity to extend battery life".
- *What about Android Battery Saver?*: This one is iPhone only: we read Apple's page, not Google's, so we're not saying anything about Android.
- *Is this AI?*: The phone, battery icon and labels are paper props we made by hand, and every quote is from Apple's support page linked in the description (read Dec 7, 2026). The narration is a text-to-speech voice reading our script; we won't pretend otherwise.

Answer guard: never give a reason for 80%, never claim anything about battery health or lifespan, location, Find My, Life360, alarms or notifications; every automatic switch-on carries "If your device supports Adaptive Power and it's turned on". No Android claims.

## TikTok (on hold, ready for when it resumes)
**Title / search phrase:** Does Low Power Mode turn off at 80%?
**Caption:**
Does Low Power Mode turn off at 80%? Apple says yes: when you charge to 80% or higher, it turns itself off.
And if Adaptive Power is on, it can switch itself on below 20%. The yellow battery icon tells you which.
Is your battery icon yellow right now?

**Hashtags:** #techexplained #iphone #iphonetips #lowpowermode #iphonebattery
**Cover:** "Is yours yellow?" at 0.0 s. Frame 0 is the loop frame: the giant yellow paper battery icon over the phone with its yellow status-bar icon, headline IS YOURS YELLOW? (the only words on frame 0). If YouTube Studio's picker is used, the alternative is the screenshot frame at about 26.5-27.5 s: two phones, 15% LOW POWER MODE ON / 90% LOW POWER MODE OFF, Apple's 80% plate between them, EXAMPLE on both (jury r2). Never a frame showing the 20% tick without its Adaptive Power condition.
**Sound:** None: YouTube Shorts only, TikTok is on hold, and this film has no music by design (BRIEF). YouTube goes out with the film's own mix. tiktok_music_trending was not called this run, so no sound is named as trending. When TikTok resumes, out/lowpowermode-voice-only.mp4 is the cut to lay a US-trending sound under; pick it that week with tiktok_music_trending, never from this note.

## Keywords (main first; "Low Power Mode turns itself off" spoken at 0.2 s, search bar LOW POWER MODE TURNS OFF AT 80 (RE-CREATED) typed by 2.0 s)
- low power mode turns off at 80
- low power mode turns off by itself
- why does low power mode turn off at 80
- does low power mode turn off
- iphone battery icon yellow
- iphone battery icon yellow meaning
- why does low power mode turn on by itself
- adaptive power iphone

Google US suggestions checked Dec 7, 2026 (suggestqueries, gl=us, hl=en): "low power mode turns off" completes to "…at 80", "low.power.mode.turns off by itself", "…location", "…iphone"; "why does low power mode turn off" to "…at 80", "why does low power mode turn on automatically", "…turn on by itself", "…keep turning off"; "iphone battery icon yellow" to "…instead of green", "…meaning", "…at 100"; "adaptive power iphone" to "…on or off", "…notification", "…good or bad".

## Two alternative hooks for an A/B repost (a remix under factory/REPOST.md, 7+ days later)
1. **"Your Low Power Mode switched off at 80."** Frame 0 is the gauge with the fill on the 80 tick and the yellow strip half peeled; plate A7 ("When you charge the device to 80% or higher, Low Power Mode turns off." · APPLE) by 0.8 s. Title: "Low Power Mode Turns Off When You Charge 🤔".
2. **"Low Power Mode can turn itself on."** Lead with the twist: fill drains to 19 and re-inks yellow, condition plate IF YOUR iPHONE SUPPORTS ADAPTIVE POWER AND IT'S TURNED ON · APPLE from 0.5 s, then the 80% switch-off. Title: "Why Low Power Mode Turns On by Itself 🤔" (answers the completion "why does low power mode turn on by itself" with Apple's condition).

## Claims check
Apple 101604 re-read by curl on Dec 7, 2026 (HTTP 200, tags stripped, Published Date: September 21, 2026), matched word for word: the 80% sentence, the Adaptive Power sentence, the yellow-icon sentence (an inline icon sits between 'the battery icon' and 'in the status bar'; quoted without it), the 'limiting certain features' list (eight items), the steps for iPhone 15 and later / 14 and earlier, and the Control Center line. Apple's curly apostrophes are written straight. Every 'turns itself off' is scoped to charging to 80% or higher (title 'at 80%', caption and description line 1 'when you charge'); every automatic switch-on carries the Adaptive Power condition. 15% and 90% are flagged as our example. No reason for 80%, no battery health/lifespan, no location/Find My/Life360/alarms, no notification claim, no Android claim (asserted). 'why does low power mode turn off at 80' is a tag (search phrase) only; no copy promises a why. No < or > anywhere in the description (asserted).

## Packaging score: 6/6
- mine: 1: every iPhone owner has seen the toggle and the yellow icon.
- myth_threat: 1: belief broken: 'it stays on until I turn it off'.
- frame0_test: 1: giant yellow battery icon + IS YOURS YELLOW? (jury r2: full outline and nub on frame 0, search phrase typed by 2.0 s).
- takeaway: 1: yellow = on; charging to 80%+ turns it off; switch it back on in Control Center or Settings › Battery.
- title: 1: 'Low Power Mode Turns Off at 80% 😮': the thing in words 1-3, consequence verb, the exact top completion, 7 words, one emoji.
- searched: 1: 'low power mode turns off at 80', 'low.power.mode.turns off by itself', 'why does low power mode turn off at 80', 'why does low power mode turn on by itself', 'iphone battery icon yellow meaning' are Google US completions (Dec 7, 2026). Volume not measured.

## After posting: three US-growth actions for Isac
1. **Reply to the first US commenters within the hour.** Expect "why 80?", "mine turns on by itself" and "does it turn off location / Life360?" first; use the ready replies (no reason for 80, Adaptive Power condition, not on Apple's list), and thank anyone who checks their icon.
2. **One US creator to stitch or duet (when TikTok resumes) or to answer in a reply Short:** a US iPhone-tips creator who already posts battery or hidden-setting tips. Pick one with recent US views; don't tag anyone without Isac's OK.
3. **Promote boost:** a fair candidate, but only after 72 h and only if viewed-vs-swiped beats the channel median: a small US-only boost ($10-20, 18-44, interest: iPhone/mobile tech). Otherwise skip; it's the third battery-adjacent film in three weeks.
