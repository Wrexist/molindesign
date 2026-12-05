# laptopcharger: packaging (Factory #55)

**Channel:** YouTube Shorts, Tech, explained (@techexplained.daily1) only. TikTok is on hold.
**Film:** out/laptopcharger-vo.mp4, about 32-34 s, iPhone only, end card HOW MANY WATTS?. **Series:** How tech works, part 32. **Playlist:** How tech works. **Altered content:** No. No AI tag anywhere.
**Jury:** drafted on r1 (7.1 overall, Truth 8.5, fix then post). Line 3 is re-voiced to "So where does the extra power go?" (r1 fix 3); this copy matches it. Post only if r2 passes the gate (7.0+, Truth 8.5+).

## YouTube
**Title:** Your Laptop Charger Works on iPhone 😮
Alternatives: Your Mac Charger Works on iPhone 😮 · Can Your Laptop Charger Charge iPhone? 🤔
Not used: "Won't Fry", "Safe", "Any Charger". "Will a higher watt charger damage my phone" is a top search, but no source says a charger can't damage a phone; Apple's words are "you can use it with your iPhone for faster charging".

**Slot:** 13:00 ET **Sun** Dec 6, 2026 = **18:00 UTC Sun Dec 6** (19:00 Stockholm).
**Fallback:** 13:00 ET **Mon** Dec 7 = **18:00 UTC Mon Dec 7** (19:00 Stockholm Mon).
Why: a Sunday-afternoon desk moment with chargers at hand, in the 13:00 ET YouTube slot, the weekend after Black Friday while new iPhones and chargers are unboxed. smarttv's fallback was this same moment; if smarttv moved there, take the Monday fallback.

Gate, run 2026-12-05:
```
$ python3 factory/repost.py check laptopcharger --channel tech --platform youtube --at "2026-12-06 18:00"
PASS  R1   no laptopcharger post within 7 days on tech/youtube
PASS  R6   0 posts already on 2026-12-06 ET on tech/youtube (max 3)
OK to schedule: laptopcharger on tech/youtube at 2026-12-06 18:00 UTC (Sun 13:00 ET)

$ python3 factory/repost.py check laptopcharger --channel tech --platform youtube --at "2026-12-07 18:00"
PASS  R1   no laptopcharger post within 7 days on tech/youtube
PASS  R6   0 posts already on 2026-12-07 ET on tech/youtube (max 3)
OK to schedule: laptopcharger on tech/youtube at 2026-12-07 18:00 UTC (Mon 13:00 ET)
```
Pick the time from YouTube Studio's dropdown and check the saved UTC time. Switch to and verify "Tech, explained" (not Delta) before uploading.

**Description:**

Can you charge your iPhone with your laptop charger? Apple says yes for a higher-wattage USB-C power adapter, like the one that came with your Mac laptop. Apple's condition: a power adapter that complies with the USB-C standard. This is about iPhone 15 and later (USB-C).

What Apple says. Apple Support, "Charge and connect with the USB-C connector on your iPhone": "If you have a 20W USB-C power adapter or higher-wattage USB-C power adapter—like the one that came with your Mac laptop—you can use it with your iPhone for faster charging."

The condition, same page: "You can charge your iPhone with a USB-C cable and a power adapter that complies with the USB-C standard. This includes USB Power Delivery, like the cable that comes with your iPhone." And: "Devices and cables that aren't compliant with the USB-C standard might not work as expected."

So where does the extra power go? The phone takes only what it needs. USB-IF, the group behind USB, says USB Power Delivery works by "allowing each device to take only the power it requires, and to get more power when required for a given application."

Check yours: Apple's "Fast charge your iPhone" page says "If you're not sure which Apple Power Adapter you have, check the wattage on the top or bottom of the adapter." Look for 20W or more for faster charging.

Older iPhone? Apple: "use a USB-C to Lightning cable with an earlier iPhone model," with an "Apple 18W or greater USB-C Power Adapter" or "A comparable third-party USB-C power adapter that supports USB-PD." Apple also says "You can also charge your iPhone by connecting it to the USB-C port on your computer."

Fine print: "Charge time varies with adapter, settings, usage, and environmental factors; actual results will vary." (Apple). The chargers, phone, laptop, dials and labels are drawn by hand; our drawn 96W brick is an example, not a specific product. The off-standard charger is our example, not one Apple names. We only cover iPhone, from Apple's own pages; we didn't read any Android maker's page for this video. Not affiliated with Apple or USB-IF.

Sources (read Dec 5, 2026):
- Apple Support, "Charge and connect with the USB-C connector on your iPhone" (published Oct 22, 2026): https://support.apple.com/en-us/105099
- Apple Support, "Fast charge your iPhone" (published Oct 22, 2026): https://support.apple.com/en-us/102574
- USB-IF, "USB Charger (USB Power Delivery)": https://www.usb.org/usb-charger-pd

#techexplained #iphone #usbc

How tech works, part 32.

**Tags** (341 characters joined with ", "; cap 480): can i charge my iphone with a macbook charger, can i use my laptop charger for my iphone, laptop charger on iphone, macbook charger iphone, higher watt charger damage phone, higher wattage charger iphone, 96w charger iphone, usb c charger iphone, iphone fast charging, usb power delivery, iphone charger watts, how tech works, tech explained

## Pinned comment (pin it right after the post goes live)
Turn your charger over: how many watts is yours? Just the number on the label is plenty (20W, 30W, 96W…). The fact behind it: Apple says a 20W or higher-wattage USB-C power adapter "like the one that came with your Mac laptop" can be used with iPhone "for faster charging." Apple's condition: an adapter that "complies with the USB-C standard."

Pending-comments entry, key `laptopcharger`: the text above, post and pin after 18:00 UTC Dec 6 (or 18:00 UTC Dec 7 on the fallback); comments can't go on a scheduled video before it's live.

Replies, ready to use:
- *Won't the big charger damage / fry my battery?*: We didn't say "can't damage," and Apple's page doesn't either. What Apple says is that a 20W or higher-wattage USB-C power adapter "like the one that came with your Mac laptop" can be used "with your iPhone for faster charging," with a charger that "complies with the USB-C standard." USB-IF says USB Power Delivery lets "each device to take only the power it requires."
- *My laptop charger is HP / Dell / Lenovo*: Apple's condition is the standard, not the brand: "a power adapter that complies with the USB-C standard. This includes USB Power Delivery," and Apple says these are "available from Apple and other manufacturers." If yours has a USB-C plug and meets the standard, that's the case Apple describes. We didn't test any brand.
- *I have an older iPhone with Lightning*: Apple's fast-charge page: "use a USB-C to Lightning cable with an earlier iPhone model," with an "Apple 18W or greater USB-C Power Adapter" or "A comparable third-party USB-C power adapter that supports USB-PD."
- *What about Android / Samsung / Pixel?*: This one is iPhone only: we only used Apple's own pages. We didn't read an Android maker's page on charger wattage for this video, so we're not saying anything about them.
- *Can I just plug it into my laptop's USB-C port?*: Yes, per Apple: "You can also charge your iPhone by connecting it to the USB-C port on your computer." Apple ties "faster charging" to a 20W or higher-wattage power adapter.
- *Will 96W charge it faster than 20W?*: Apple's page says 20W or higher-wattage for "faster charging" and doesn't promise more speed from more watts. Its fine print: "Charge time varies with adapter, settings, usage, and environmental factors; actual results will vary." The phone takes what it needs.
- *What about cheap gas-station chargers?*: Apple's wording: "Devices and cables that aren't compliant with the USB-C standard might not work as expected." That's all we're quoting; we don't have a source for more than that.
- *Is this AI?*: Every quote is linked in the description, Apple and USB-IF, read Dec 5, 2026. The chargers, phone and labels are paper props we made by hand.

Answer guard: never answer a damage question with "it's safe" or "it can't hurt"; quote Apple's "you can use it" and the USB-C standard condition. Never say what a brand of laptop charger does without its own page.

## TikTok (on hold, ready for when it resumes)
**Caption:**
Can I charge my iPhone with a MacBook charger? Apple says a higher-watt USB-C adapter, like the one from your Mac, can be used for faster charging.
The catch: it has to meet the USB-C standard.
Turn yours over: how many watts is yours?

**Hashtags:** #techexplained #iphone #iphonetips #usbc #charger
**Cover:** "Laptop charger on iPhone?" at 0.0 s. Frame 0 is the loop frame: the paper laptop brick plugged into the paper phone, headline LAPTOP CHARGER ON IPHONE? (jury fix 1 puts 96W on the brick from frame 0). If YouTube Studio's picker is used, the best alternative is the screenshot frame at about 26-28 s: the flipped label with the coral ring round 96W, but only if the r2 cut shows EXAMPLE under it (jury fix 5). Never a frame with the off-standard grey brick alone (it reads as a warning about a real charger).
**Sound:** None: YouTube Shorts only, TikTok is on hold, and this film has no music by design (BRIEF). YouTube goes out with the film's own mix. When TikTok resumes, out/laptopcharger-voice-only.mp4 is the cut to lay a US-trending sound under; pick it that week with tiktok_music_trending, never from this note.

## Keywords (main first; "laptop charger … iPhone" spoken at 0.2 s, "MacBook charger" at about 2.4 s, search bar CAN I CHARGE MY IPHONE WITH A MACBOOK CHARGER? on screen by about 2.6 s)
- can i charge my iphone with a macbook charger
- can i use my laptop charger for my iphone
- laptop charger on iphone
- will a higher watt charger damage my phone
- can i use 96w charger for iphone
- usb c charger iphone
- higher wattage charger iphone
- iphone fast charging

Google US suggestions checked Dec 5, 2026 (suggestqueries, gl=us, hl=en): "can i charge my iphone with a macbook charger" completes to "…iphone 17/16/15…", "…macbook pro charger", "…30w/61w/96w/140w macbook charger"; "can i use my laptop charger for my iphone" to "…iphone 17/16/15", "should i use a laptop charger for my iphone", "…hp/lenovo/dell laptop charger…"; "laptop charger on iphone" to "…bad", "using laptop charger on iphone", "65w laptop charger on iphone"; "will a higher watt charger damage my phone" to "is it bad to use a higher watt charger for my phone", "what happens if you use a higher watt charger"; "can i use 96w charger for iphone" and "usb c charger iphone" are their own completions.

## Two alternative hooks for an A/B repost (a remix under factory/REPOST.md, 7+ days later)
1. **"Turn your charger over right now."** Frame 0 is the flip itself, the brick landing label-up with a big W number (EXAMPLE), so the check is on screen in the first second; Apple's "top or bottom of the adapter" chip by 0.8 s. Title: "Flip Your Charger Over Right Now 🤔".
2. **"Apple says your Mac charger works on iPhone."** Credit first, with Apple's plate ("like the one that came with your Mac laptop") as frame 0 and the scope chip USB-C STANDARD CHARGERS · APPLE. Title: "Your Mac Charger Works on iPhone 😮".

## Claims check
Every quote re-read by curl on Dec 5, 2026 (all HTTP 200, tags stripped, matched word for word): Apple 105099 ("Charge and connect with the USB-C connector on your iPhone", Published Date: October 22, 2026), Apple 102574 ("Fast charge your iPhone", Published Date: October 22, 2026), USB-IF usb-charger-pd ("USB Charger (USB Power Delivery)"). Apple's em dash kept inside its own quote only. No "won't fry", "can't damage", "safe", "any charger" or "100 %" in title, caption, description, tags or pinned comment (asserted); the one tag with "damage" ("higher watt charger damage phone") is the searched question, and the copy never answers it with a guarantee. "The phone takes only what it needs" in the description is our plain-words gloss of USB-IF's "take only the power it requires", matching the re-voiced line 3 "So where does the extra power go?" (jury r1 fix 3). Scoped to iPhone 15 and later; earlier iPhones only with Apple's own Lightning wording. 96W tagged as an example. No Android claim; HP/Dell/Lenovo named only in a ready reply, without a claim about any brand. No < or > anywhere in the description (asserted).

## Packaging score: 6/6 (frame 0 depends on jury fix 1)
- mine: 1: everyone has a drawer of chargers; the laptop brick sits next to the phone on every desk.
- myth_threat: 1: belief broken: 'a bigger charger will fry my phone'; the fear is its own US completion ('will a higher watt charger damage my phone').
- frame0_test: 1, if jury fix 1 lands: the brick's big W label on frame 0, and the viewer can turn their own brick over in a second. On the r1 cut it is 0 (96W inks at about 1.0 s).
- takeaway: 1: turn your charger over, read the watts (Apple: 'top or bottom of the adapter'), 20W or more, built to the USB-C standard.
- title: 1: 'Your Laptop Charger Works on iPhone 😮': the thing in words 1-3, verb, 6 words, one emoji.
- searched: 1: 'can i charge my iphone with a macbook charger', 'can i use my laptop charger for my iphone', 'laptop charger on iphone', 'will a higher watt charger damage my phone', 'can i use 96w charger for iphone' are Google US completions (Dec 5, 2026). Volume not measured.

## After posting: three US-growth actions for Isac
1. **Reply to the first US commenters within the hour.** Watt numbers first ("96", "30W": thank them and add the 20W-or-more line), then the "won't it fry my battery" pushback, which is the likeliest thread; use the ready replies, never say "safe", and never speak for HP, Dell, Lenovo or Android without their own page.
2. **One US creator to stitch or duet (when TikTok resumes) or to answer in a reply Short:** a US iPhone-tips or desk-setup creator who already does "charger myths" or "best iPhone charger" videos. Pick one with recent US views; don't tag anyone without Isac's OK.
3. **Promote boost:** not yet. Re-check at 72 h. If viewed-vs-swiped beats the channel median, it's a good gift-season candidate (new iPhones and chargers under the tree): a small US-only boost ($10-20, 18-44, interest: smartphones/consumer electronics).
