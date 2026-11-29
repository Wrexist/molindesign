# waterproof: packaging (Factory #44)

**Channel:** YouTube Shorts, Tech, explained (@techexplained.daily1) only. TikTok is on hold.
**Film:** out/waterproof-vo.mp4, 36.67 s. **Series:** How tech works, part 27. **Altered content:** No. No AI tag anywhere.

## YouTube
**Title:** Your iPhone Isn't Waterproof 😮
Alternatives: Apple Says Avoid Showering With Your iPhone 😱 · Can You Swim With Your iPhone? Apple Says 🤔

**Slot:** 19:00 ET Tue Dec 1, 2026 = **00:00 UTC Wed Dec 2** (01:00 Stockholm).
**Fallback:** 13:00 ET Wed Dec 2 = **18:00 UTC Wed Dec 2** (19:00 Stockholm).
Why: Dec 1 or later and clear of rice's week (rice went out 18:00 UTC Tue Nov 24; 13:00 ET Dec 1 would sit exactly on the 7-day line). It's days after stolendevice (Sun Nov 29 18:00 UTC) and publicwifi (Sat Nov 28 18:00 UTC), so the 4 h spacing holds even if publicwifi slips. In the evening people are home, near the shower.

Gate, run 2026-11-29:
```
$ python3 factory/repost.py check waterproof --channel tech --platform youtube --at "2026-12-02 00:00"
PASS  R1   no waterproof post within 7 days on tech/youtube
PASS  R6   0 posts already on 2026-12-01 ET on tech/youtube (max 3)
OK to schedule: waterproof on tech/youtube at 2026-12-02 00:00 UTC (Tue 19:00 ET)

$ python3 factory/repost.py check waterproof --channel tech --platform youtube --at "2026-12-02 18:00"
PASS  R1   no waterproof post within 7 days on tech/youtube
PASS  R6   0 posts already on 2026-12-02 ET on tech/youtube (max 3)
OK to schedule: waterproof on tech/youtube at 2026-12-02 18:00 UTC (Wed 13:00 ET)
```
**Hold:** jury r1 said FIX THEN POST (7.31, Truth 9.0). Schedule only after the fix render passes its jury round.

**Description:**

Is your iPhone waterproof? Apple's own word is "water resistant." Its support page says these iPhone models "are splash, water, and dust resistant and were tested under controlled laboratory conditions."

How deep? On Apple's list, iPhone 12 and later (not iPhone SE) are rated IP68 for a "maximum depth of 6 meters up to 30 minutes." That's about 20 feet (19.7 ft, our conversion), up to 30 minutes, in a lab test. Some older models are rated IP67 at 1 meter (about 3 feet, our conversion), including iPhone SE (2nd and 3rd generation), iPhone XR, iPhone X, iPhone 8 and iPhone 7. iPhone 11 Pro and 11 Pro Max: 4 meters. iPhone 11, XS and XS Max: 2 meters. Check your exact model on Apple's page (link below).

So can you swim with it? Apple's page says: "To prevent liquid damage, avoid:"
- "Swimming or bathing with your iPhone"
- "Exposing your iPhone to pressurized water or high velocity water, such as when showering, water skiing, wake boarding, surfing, jet skiing, and so on"
- "Using your iPhone in a sauna or steam room"
- "Intentionally submerging your iPhone in water"

It can change over time. Apple: "Splash, water, and dust resistance are not permanent conditions and resistance might decrease as a result of normal wear."

And the warranty. Apple: "Liquid damage is not covered under warranty, but you might have rights under consumer law." Apple's US One-Year Limited Warranty excludes damage caused by "liquid contact" (exclusion (d)). AppleCare plans are different: Apple says "Liquid damage is covered as part of accidental damage protection," with a service fee.

What it does handle: Apple says these models "are resistant to accidental spills from common liquids, such as soda, beer, coffee, tea, and juice."

Fine print: The warranty part is about Apple's standard one-year warranty in the US; other countries' warranties and consumer laws differ. Feet are our conversions of Apple's meters. The search bar, the Apple list card, the depth table and the warranty card are re-created by hand from Apple's wording; the phones are generic paper drawings, not real models. Not affiliated with Apple.

Sources:
- Apple Support, "About splash, water, and dust resistance of iPhone 7 and later" (Published Date: October 28, 2026), read Nov 29, 2026: https://support.apple.com/en-us/108039
- Apple One (1) Year Limited Warranty, US (January 19, 2024 - Present), read Nov 29, 2026: https://www.apple.com/legal/warranty/products/ios-warranty-document-us.html
- Apple, AppleCare (US), read Nov 29, 2026: https://www.apple.com/applecare/

How tech works, part 27.

#techexplained #iphone #iphonetips

**Tags:** is iphone waterproof, is iphone waterproof or water resistant, is iphone 17 waterproof, is iphone 16 waterproof, can i swim with my iphone, can i shower with my iphone, how deep can iphone go underwater, iphone water resistance, iphone water resistance by model, iphone ip68 rating, does apple warranty cover water damage iphone, does applecare cover water damage iphone, iphone water damage, how tech works, tech explained

## Pinned comment (pin it right after the post goes live)
Would you still shower with yours? Yes or no. Apple's page lists showering under "pressurized water or high velocity water" and says avoid it, even on iPhone 12 and later (not SE), rated IP68 to 6 meters (about 20 feet) for up to 30 minutes in a lab.

Replies, ready to use:
- *YES, I shower with mine and it's fine*: Plenty of people say the same, and Apple doesn't say one shower will kill it. What Apple's page does say: avoid "pressurized water or high velocity water, such as when showering," resistance "might decrease as a result of normal wear," and "Liquid damage is not covered under warranty." So it's a bet the standard warranty won't back.
- *But it's rated 6 meters / 20 feet!*: It is, on iPhone 12 and later (not SE): IP68, "maximum depth of 6 meters up to 30 minutes," about 20 feet. Apple also says the phones "were tested under controlled laboratory conditions." A lab tank isn't a pool, a shower or the ocean, and Apple's same page still says avoid swimming.
- *How deep can my model go?*: Apple's page groups them: 6 m for iPhone 12 and later (not SE), 4 m for iPhone 11 Pro and 11 Pro Max, 2 m for iPhone 11, XS and XS Max, 1 m for SE (2nd and 3rd gen), XR, X, 8 and 7. All "up to 30 minutes." Full list: support.apple.com/en-us/108039
- *What about salt water / chlorine / the ocean?*: Apple's page doesn't single out salt or chlorine in its avoid list; it lists swimming or bathing, pressurized or high velocity water (showering, surfing, water skiing, jet skiing), saunas and steam rooms, and intentionally submerging it. We only said what Apple prints.
- *Does AppleCare cover water damage?*: Apple's AppleCare page says "Liquid damage is covered as part of accidental damage protection," with a service fee. The video means Apple's standard one-year warranty in the US, which excludes "liquid contact."
- *My phone got wet, now what?*: That's our rice video's territory. Short version from Apple: don't put it in rice, tap it gently against your hand with the connector facing down, leave it somewhere dry with some airflow, and don't charge it while it's wet.
- *What about Android / Samsung?*: This one is iPhone only: every fact comes from Apple's own pages. Check your phone maker's support page for its rating and warranty.

## TikTok (on hold, ready for when it resumes)
**Caption:**
Is your iPhone waterproof? Apple's own word is "water resistant."
Apple's page says avoid swimming, and even showering, with it.
Would you still shower with yours? Yes or no?

**Hashtags:** #techexplained #iphone #iphonetips #waterproof #waterdamage
**Cover:** "iPhone waterproof?" at 0.0 s. Frame 0 (the loop frame: phone, ruler, shower head, WATERPROOF? · SHOWER?). If YouTube Studio's thumbnail picker is used instead, the best alternative is the EVEN SHOWERS stamp frame in the avoid act (about 9-11 s, the poster frame), never a frame showing 20 FT without its scope chips.
**Sound:** none for now. Lay a US-trending sound under out/waterproof-voice-only.mp4 only when TikTok resumes, picked that week.

## Keywords (main first; spoken at 0.2 s and typed on screen from 1.0 s)
- is iphone waterproof
- is iphone waterproof or water resistant
- can i swim with my iphone
- can i shower with my iphone
- how deep can iphone go underwater
- iphone water resistance by model
- does apple warranty cover water damage iphone
- iphone ip68 rating

Google US suggestions, Nov 29, 2026: Google US suggestions checked Nov 29, 2026 (suggestqueries, gl=us, hl=en): "is iphone waterproof" completes to "…17", "…or water resistant", "…16", "…or not", "…14", "…in salt water", "…15", "…after battery replacement"; "can i swim with my iphone" and "can i shower with my iphone" are their own completions plus model numbers (17 Pro Max, 17, 16, 15, 13, 18 Pro Max); "iphone water resistance" completes to "…rating", "…by model", "…depth", "…time", "…seal"; "how deep can iphone go underwater" is its own completion (plus "how long can iphone go underwater"); "does apple warranty cover water damage" completes to "…iphone" and "does applecare cover water damage iphone"; "iphone ip68" to "…rating", "…waterproof", "…meaning".

## Two alternative hooks for an A/B repost (a remix under factory/REPOST.md, 7+ days later)
1. **"Apple says avoid showering with your iPhone."** Opens on the DM line and the EVEN SHOWERS stamp. Title: "Apple Says Avoid Showering With Your iPhone 😱". Keep Apple's word "avoid", never "don't".
2. **"Rated to about 20 feet. Apple still says avoid swimming."** Opens on the number contradiction. IP68 · 6 M · UP TO 30 MIN · iPHONE 12 AND LATER, NOT SE must be on screen by 0.8 s. Title: "Can You Swim With Your iPhone? Apple Says 🤔".

## Claims check
Every "20 feet" in the description sits next to IP68, 6 meters, up to 30 minutes and iPhone 12 and later (not SE). Apple is never said to call the iPhone waterproof; its word, "water resistant", opens the description. AppleCare links to https://www.apple.com/applecare/ (the old apple.com/support/products/iphone/ URL 301s there; both checked by curl on Nov 29, 2026, and the page still says "Liquid damage is covered as part of accidental damage protection."). Apple 108039 re-read by curl Nov 29, 2026: the warranty sentence and the showering line match.

## After posting: three US-growth actions for Isac
1. **Reply to the first US commenters within the hour.** The YES/NO shower answers come first. Use the ready replies above. The "but it's rated 20 feet" reply always carries IP68, 6 m, up to 30 min and iPhone 12 and later.
2. **One US creator to stitch or duet (when TikTok resumes) or to answer in a reply Short:** a US phone-repair or iPhone-tips creator who already makes "is my phone waterproof" videos. Phone-repair channels see liquid damage every week, so a repair creator saying "yep, we see this" is the best match. Pick one with recent US views; don't tag anyone without Isac's OK.
3. **Promote boost:** not yet. Re-check at 72 h. If viewed-vs-swiped beats the channel median and it's past findableoff's 24 h views, a small US-only boost ($10-20, 18-44, interest: smartphones) is worth it before summer pool season. A winter Tuesday doesn't need one.
