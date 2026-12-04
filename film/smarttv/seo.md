# smarttv: packaging (Factory #48)

**Channel:** YouTube Shorts, Tech, explained (@techexplained.daily1) only. TikTok is on hold.
**Film:** out/smarttv-vo.mp4, about 35.7 s, end card DOES IT KNOW?. **Series:** How tech works, part 31. **Playlist:** How tech works. **Altered content:** No. No AI tag anywhere.
**Jury:** passed r2, 7.5 overall, Truth 9.0.

## YouTube
**Title:** Your TV Knows What You Watch 😱
Alternatives: Your Smart TV Knows What You Watch 😱 · Is Your Smart TV Tracking You? 🤔
Not used: anything with "spying", "watching me" or "recording me". They're top searches, but the film's stance is opt-in at setup, and Samsung says it doesn't record the picture.

**Slot:** 19:00 ET **Sat** Dec 5, 2026 = **00:00 UTC Sun Dec 6** (01:00 Stockholm Sun).
Dec 5, 2026 is a Saturday, not a Friday; the UTC moment asked for is kept. Same ET day as giftcardscam (13:00 ET), 6 h later.
**Fallback:** 13:00 ET Sun Dec 6 = **18:00 UTC Sun Dec 6** (19:00 Stockholm).
Why: US evening is couch-and-TV time, in the first weekend after Black Friday, when new TVs are being set up.

Gate, run 2026-12-04:
```
$ python3 factory/repost.py check smarttv --channel tech --platform youtube --at "2026-12-06 00:00"
PASS  R1   no smarttv post within 7 days on tech/youtube
PASS  R6   1 posts already on 2026-12-05 ET on tech/youtube (max 3)
OK to schedule: smarttv on tech/youtube at 2026-12-06 00:00 UTC (Sat 19:00 ET)

$ python3 factory/repost.py check smarttv --channel tech --platform youtube --at "2026-12-06 18:00"
PASS  R1   no smarttv post within 7 days on tech/youtube
PASS  R6   0 posts already on 2026-12-06 ET on tech/youtube (max 3)
OK to schedule: smarttv on tech/youtube at 2026-12-06 18:00 UTC (Sun 13:00 ET)
```
Pick the time from YouTube Studio's dropdown and check the saved UTC time.

**Description:**

Does your smart TV know what you watch? It can, if you said yes at setup: Samsung, Roku and Vizio each ask first, each call it something different, and each says you can switch it off in Settings.

The tech is called automatic content recognition (ACR). It's opt-in at setup on all three TVs we read about.

Samsung calls it Viewing Information Services. Samsung Support: "ACR is optional and only runs if you opted in by consenting to the Viewing Information Services notice when you set up your TV." It can also be turned on later "in your TV's Settings menu after initial setup." What it may collect: "Smart TV viewing history, such as programs viewed and the amount of time spent watching them." And: "Please note that Samsung does not record or watch any of the content displayed on your Smart TV."

Roku TVs call it Smart TV experience. The Roku TV User Guide (US, version 14.5): it "uses automatic content recognition (ACR) and other technology to collect information about what you watch on live TV, and on devices like media players and cable boxes connected to the HDMI or AV inputs." Your TV offers it "the first time you select live TV, an HDMI input, or AV input." This is for TVs running Roku's software, not Roku streaming sticks.

Vizio calls it Viewing Data. Vizio's policy says each device gets a notice and "an opportunity to choose whether to turn on Viewing Data," and that "VIZIO also licenses Viewing Data to advertisers, ad agencies, analytics companies, media companies, and other ad technology companies who measure ad effectiveness or aid with the personalization of ads." Vizio says those partners may not make the data identifiable to individual people unless you give them separate permission.

Back in 2017: in February 2017 the FTC announced a settlement with Vizio over charges that its TVs collected viewing data without asking viewers first. That's about Vizio TVs back then, not Vizio's current setup screen.

How to switch it off (menus vary by model and year):
- Samsung: Samsung says "simply go to the Settings menu on your Smart TV and adjust your preferences" and look for Viewing Information Services. Samsung's page doesn't print a menu path, so we don't either.
- Roku TV: Settings › Privacy › Smart TV experience, then clear the check box for Use info from TV inputs. Roku notes "previously collected information is retained and not deleted."
- Vizio: All Settings › Privacy & Legal › Viewing Data (older TVs: All Settings › Admin & Privacy › Viewing Data). Vizio says turning it off "will trigger the deletion of historical logs of Viewing Data" and "will not affect the performance" of the TV. It also says this doesn't stop its separate "Activity Data" collection.

Fine print: The TV, remote, cable box, receipt, setup screen and settings cards are re-created by hand as examples. The shows and minutes on the receipt are made up. The TV is a generic drawing with no logo, not a real model or real menu screen. We only cover Samsung, Roku TV and Vizio, the three makers whose own pages we read. Not affiliated with Samsung, Roku, Vizio or the FTC.

Sources (read Dec 3, 2026):
- Samsung US Support, "Samsung Smart TV Automatic Content Recognition (ACR) Feature": https://www.samsung.com/us/support/answer/ANS10010616/
- Roku TV User Guide, version 14.5, US (April 2025), "Opting in to Smart TV experience," pp. 39-40: https://image.roku.com/c3VwcG9ydC1B/Roku-TV-User-Guide---14-5---US.pdf
- VIZIO, "Viewing Data Supplement to the VIZIO Privacy Policy": https://www.vizio.com/en/terms/privacy-policy/viewing-data-privacy-policy
- FTC press release, Feb 6, 2017: https://www.ftc.gov/news-events/news/press-releases/2017/02/vizio-pay-22-million-ftc-state-new-jersey-settle-charges-it-collected-viewing-histories-11-million

#techexplained #smarttv #privacy

How tech works, part 31.

**Tags** (397 characters joined with ", "; cap 480): is my smart tv tracking me, smart tv tracking, samsung smart tv tracking, turn off acr on samsung tv, turn off acr roku tv, turn off acr on vizio tv, how to turn off acr, smart tv acr, samsung viewing information services, roku smart tv experience, vizio viewing data, automatic content recognition, smart tv acr settings, turn off acr on smart tv, smart tv privacy, how tech works, tech explained

## Pinned comment (pin it right after the post goes live)
Which TV do you have, and did you find it on? Just the brand and "on" or "off," please: no photos of your screen. The fact behind it: Samsung says ACR "only runs if you opted in by consenting to the Viewing Information Services notice when you set up your TV." On a Roku TV it's Settings › Privacy › Smart TV experience; on a Vizio, All Settings › Privacy & Legal › Viewing Data.

Pending-comments entry, key `smarttv`: the text above, post and pin after 00:00 UTC Dec 6 (comments can't go on a scheduled video before it's live).

Replies, ready to use:
- *My TV is watching or recording me (camera, microphone)*: We didn't say that, and the pages we read don't either. Samsung: "Samsung does not record or watch any of the content displayed on your Smart TV." ACR matches what's on screen; it's opt-in at setup on all three TVs we covered.
- *I never said yes to anything*: Setup screens move fast. Samsung says ACR also runs if "you enabled it in your TV's Settings menu after initial setup," and Roku TVs ask "the first time you select live TV, an HDMI input, or AV input." The only way to know is to open Settings and look.
- *Does turning it off delete what it already logged?*: Depends on the maker. Roku's guide: "previously collected information is retained and not deleted." Vizio says turning Viewing Data off "will trigger the deletion of historical logs of Viewing Data." Samsung's page doesn't say.
- *What about LG / Sony / TCL / Hisense / Google TV?*: We only covered the three makers whose own pages we could read today: Samsung, Roku TV and Vizio. Others use similar features under their own names; check your TV's privacy settings and the maker's own support page.
- *I have a Roku stick, not a Roku TV*: Our source is Roku's TV user guide, which covers TVs running Roku's software, so we didn't say anything about sticks or players.
- *Will my TV work worse if I turn it off?*: Vizio says turning it off "will not affect the performance of your VIZIO OS product or any online services." Samsung and Roku's pages we read don't say either way.
- *What did the FTC say in 2017?*: In February 2017 the FTC announced a settlement with Vizio over charges that its TVs collected viewing data without asking first. The press release is linked in the description. It's about Vizio TVs back then; Vizio's current policy says each TV gives a notice and a choice.

Privacy guard: ask for the brand and on/off only. Never ask for photos of screens or menus with account names, and hide any reply that posts personal details.

## TikTok (on hold, ready for when it resumes)
**Caption:**
Is my smart TV tracking me? Your TV knows what you watch, if you said yes at setup.
Samsung, Roku and Vizio each call it something different.
Which TV do you have, and did you find it on?

**Hashtags:** #techexplained #smarttv #privacy #samsungtv #techtips
**Cover:** "Your TV knows" at 0.0 s. Frame 0 is the loop frame: the paper TV with the receipt stub out of its side (COOKING SHOW · 42 MIN), headline YOUR TV KNOWS. If YouTube Studio's picker is used, the best alternative is the screenshot frame at about 32-34 s: three re-created settings cards side by side with VIEWING INFORMATION SERVICES, SMART TV EXPERIENCE and VIEWING DATA, and MENUS VARY BY MODEL AND YEAR. Never the DIDN'T ASK · FTC SAID stamp alone (it reads as today's Vizio, and it's a 2017 charge).
**Sound:** none for now. YouTube goes out with the film's own mix. When TikTok resumes, out/smarttv-voice-only.mp4 is the cut to lay a US-trending sound under; pick it that week with tiktok_music_trending, never from this note.

## Keywords (main first; "TV … what you watch" spoken at 0.2 s, "said yes at setup" by about 2.4 s, search bar IS MY SMART TV TRACKING ME? complete on screen by 1.5 s)
- is my smart tv tracking me
- smart tv tracking
- turn off acr on samsung tv
- samsung viewing information services
- turn off acr roku tv
- turn off acr on vizio tv
- vizio viewing data
- smart tv acr settings

Google US suggestions checked Dec 4, 2026 (suggestqueries, gl=us, hl=en): "is my smart tv" completes to "…spying on me", "…listening to me", "…watching me", "…recording me", "…tracking me"; "smart tv tracking" to "…tracking you", "samsung smart tv tracking", "lg smart tv tracking"; "how to turn off acr" to "…on samsung tv", "…on lg tv", "…on vizio tv", "…on roku tv"; "samsung viewing information services", "roku smart tv experience" ("should i agree to roku smart tv experience") and "vizio viewing data" ("…decline", "should i accept vizio viewing data") are their own completions; "smart tv acr" to "…settings", "…data".

## Two alternative hooks for an A/B repost (a remix under factory/REPOST.md, 7+ days later)
1. **"Your TV has three different names for this."** Opens on the three settings cards side by side (the screenshot frame) as frame 0, so the check is on screen in the first second (fixes the 0/1 frame-0 mark). Scope chip OPT-IN AT SETUP by 0.8 s. Title: "Your TV Hides This Setting 🤔".
2. **"Did you press Agree on your TV?"** Frame 0 is the paper setup screen with the big AGREE button pressing itself; the stake ("it can log what you watch") lands by line 2. Title: "What You Agreed To on Your TV 😮".

## Claims check
Samsung, Roku and Vizio quotes are copied from BRIEF §3a (curl reads of Dec 3, 2026, re-checked by jury r2 on Dec 4). Opt-in at setup said in the title's scope line, caption and pinned comment; never 'always on', 'spying' or 'watching you' in any copy or tag (asserted). Samsung's page prints no menu path, so none is given; Roku and Vizio paths are their own, with › (no angle brackets, asserted). Roku scoped to Roku TVs. Vizio licensing shown with its own non-identifiable scope. Off-and-delete kept per maker (Roku retains, Vizio deletes, Samsung silent). FTC: read via WebFetch only (curl blocked), so no numbers and no quotes from it in the title, description body or pinned comment; only 'February 2017', 'settlement' and 'charges' in our own words. The FTC URL slug carries the numbers; that's the link, not our text. LG, Sony, TCL, Hisense, Google TV are named only in a ready reply, to say we didn't cover them.

## Packaging score: 5/6
- mine: 1: the TV in the viewer's living room; new TVs from Black Friday are being set up this week.
- myth_threat: 1: belief broken ('my TV just shows things'); threat, scoped: it can log what you watch if you said yes at setup; also turns 'is my smart tv recording me' (Samsung: does not record).
- frame0_test: 0: the check (Settings menu) takes longer than the first second.
- takeaway: 1: open Settings, look for your maker's name for it (Viewing Information Services, Smart TV experience, Viewing Data), switch it off.
- title: 1: 'Your TV Knows What You Watch 😱': the thing in words 1-2, consequence verb, 6 words, one emoji.
- searched: 1: 'is my smart tv tracking me', 'smart tv tracking', 'how to turn off acr on samsung tv', 'samsung viewing information services', 'vizio viewing data' are Google US completions (Dec 4, 2026). Volume not measured.

## After posting: three US-growth actions for Isac
1. **Reply to the first US commenters within the hour.** Brand answers first ("Samsung, it was on" gets the Viewing Information Services pointer), then the "it's spying / has a camera" pushback, which is the likeliest thread; use the ready replies and never say what LG, Sony or others do without their own page.
2. **One US creator to stitch or duet (when TikTok resumes) or to answer in a reply Short:** a US privacy or home-tech creator who already does "settings to turn off on your new TV" lists. Pick one with recent US views; don't tag anyone without Isac's OK.
3. **Promote boost:** not yet. Re-check at 72 h. If viewed-vs-swiped beats the channel median, it's a good candidate before Christmas, when many more TVs get set up: a small US-only boost ($10-20, 25-54, interest: home electronics/streaming).
