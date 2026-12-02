# giftcardscam: packaging (Factory #47)

**Channel:** YouTube Shorts, Tech, explained (@techexplained.daily1) only. TikTok is on hold.
**Film:** out/giftcardscam-vo.mp4, 34.47 s. **Series:** How tech works, part 30. **Altered content:** No. No AI tag anywhere.
**Jury:** round 1 fixes in the voice (`call` "Say your phone rings. You owe taxes.", `end` "Has anyone asked you for a code?"). Schedule only after the fix render passes its jury round.

## YouTube
**Title:** Gift Card Codes Are What Scammers Want 😱
Alternatives: Gift Card Codes Are the Money 😱 · Why Do Scammers Ask for Gift Cards? 🤔
Rejected: anything with "cash" (Google: Play cards "are also not redeemable for cash"), "untraceable" or "instantly" (no page read says so), "Scammers Will Drain Your Gift Card" (drops Apple's "might").

**Slot:** 13:00 ET Sat Dec 5, 2026 = **18:00 UTC Sat Dec 5** (19:00 Stockholm).
**Fallback:** 19:00 ET Sat Dec 5 = **00:00 UTC Sun Dec 6** (01:00 Stockholm Sun).
Why: 3 days after deliverytext (scam text, Dec 2 18:00 UTC), so the two scam films don't sit together; Saturday lunchtime in the first big gift-card shopping weekend of December.

Gate, run 2026-12-02:
```
$ python3 factory/repost.py check giftcardscam --channel tech --platform youtube --at "2026-12-05 18:00"
PASS  R1   no giftcardscam post within 7 days on tech/youtube
PASS  R6   0 posts already on 2026-12-05 ET on tech/youtube (max 3)
OK to schedule: giftcardscam on tech/youtube at 2026-12-05 18:00 UTC (Sat 13:00 ET)

$ python3 factory/repost.py check giftcardscam --channel tech --platform youtube --at "2026-12-06 00:00"
PASS  R1   no giftcardscam post within 7 days on tech/youtube
PASS  R6   0 posts already on 2026-12-05 ET on tech/youtube (max 3)
OK to schedule: giftcardscam on tech/youtube at 2026-12-06 00:00 UTC (Sat 19:00 ET)
```
Pick the time from YouTube Studio's dropdown and check the saved UTC time.

**Description:**

Why do scammers ask for gift cards? Because the code on the back is what they're after. Once someone has those numbers, Apple says, the money on the card might be spent before you can call anyone.

What Apple says (Apple Support, "About gift card scams"): "Once those numbers are obtained by scammers, the funds on the card might be spent before you're able to contact law enforcement or Apple Support." And: "Do not provide the numbers on the back of a gift card to someone you don't know well or haven't met."

What Google says (Google Play Help): "Never share the code on the back of the gift card." And: "If anyone asks you for a code, it could be a scam."

Each card only buys its own maker's stuff:
- Apple: "Apple gift cards can be used only to purchase products and services from Apple."
- Google: "Google Play gift cards can only be used to make purchases on Google Play."

Not taxes, not bills, not bail. Who says which:
- TAXES: Apple and Google. Apple lists "Government agency fees (taxes, immigration, social security, etc.)" among things that can't be paid with Apple gift cards. Google: "Never use Google Play gift cards to pay for taxes, bail money, or anything outside Google Play."
- BILLS: Apple. "Bills (utilities, debt collection, hospital, etc.)"
- BAIL: Google. The same Google sentence: "taxes, bail money, or anything outside Google Play."

The call in the video is an example of the pattern both pages describe. Google: "A scammer calls and pretends to be from a government agency (like the IRS in the US. Other countries have agencies with different names). The scammer says that you owe money for taxes, bail money, debt collection, and more." Apple lists the steps: "Contact via call, text message, email, or social media", "Create a sense of panic and urgency", "Guide you through gift card purchase process using precise instructions", "Demand gift card redemption code(s)".

If it already happened: Google says, "If you're a victim of a gift card scam, report the scam to your local police department. Next, report the gift card scam to Google." Apple says you can contact Apple Support online, or "call Apple at 800-275-2273 (U.S.) and say "gift cards" when prompted."

Fine print: The scenes are re-created by hand as examples: the phone call, the caller ID, the times, the store rack, the search bar and the bills. The gift cards are drawn by us, with no logos and no real card art, and the codes are X'd out. The caller number +1 (202) 555-0163 is fictional: 555-0100 to 555-0199 are line numbers set aside for fiction. No real stores or people are shown. Not affiliated with Apple or Google.

Sources (both read Dec 2, 2026):
- Apple Support, "About gift card scams" (published June 24, 2026): https://support.apple.com/en-us/120933
- Google Play Help, "What to do if you're a victim of a Google Play gift card scam": https://support.google.com/googleplay/answer/9057338?hl=en

#techexplained #scamalert #giftcards

How tech works, part 30.

**Tags (418 characters joined with ", ", limit 480):** why do scammers ask for gift cards, why do scammers want gift cards, why do scammers ask for gift cards instead of cash, why do scammers ask for apple gift cards, gift card scam, gift card scams, gift card scam how does it work, gift card scams in stores, apple gift card scam, google play gift card scam, irs gift card scam, can you pay taxes with gift cards, gift card scam what to do, how tech works, tech explained

## Pinned comment (pin it right after the post goes live)
Has anyone ever asked you for a gift card code? Just yes or no, please: never post a code or a card photo. The fact behind it: Google Play Help says, "If anyone asks you for a code, it could be a scam." And Apple says Apple gift cards "can be used only to purchase products and services from Apple," so they can't pay taxes or bills.

Replies, ready to use:
- *Why not just ask for cash or a wire?*: Neither page we read says why scammers prefer gift cards over other payments, so we won't guess. What Apple does say: "Once those numbers are obtained by scammers, the funds on the card might be spent before you're able to contact law enforcement or Apple Support."
- *Can I get my money back?*: We didn't read a refund policy, so we can't promise anything. Google says: "report the scam to your local police department. Next, report the gift card scam to Google." Apple says you can contact Apple Support online or call 800-275-2273 (U.S.) and say "gift cards" when prompted.
- *Does the IRS take gift cards?*: We only quote the two pages we read. Google's example is a caller who "pretends to be from a government agency (like the IRS in the US...)" and Google says: "Never use Google Play gift cards to pay for taxes." Apple lists "Government agency fees (taxes, immigration, social security, etc.)" among things Apple gift cards can't pay.
- *Apple never said bail*: Right. BAIL is Google's word only ("taxes, bail money, or anything outside Google Play"), and that's why the video credits it to Google. BILLS is Apple's ("Bills (utilities, debt collection, hospital, etc.)"). TAXES is on both pages.
- *What about Amazon / Steam / Target cards?*: We only read Apple's and Google's pages, so the video only says what their cards can buy. Check the card maker's own help page for theirs.
- *It's not always a phone call*: True. Apple's pattern starts with "Contact via call, text message, email, or social media." The call in the video is one example.
- *Is that a real number in the video?*: No. +1 (202) 555-0163 is fictional: 555-0100 to 555-0199 are set aside for fiction, so it can't belong to anyone.

Privacy guard: ask for yes or no only. Hide any reply that posts a card code or a photo of a card back.

## TikTok (on hold, ready for when it resumes)
**Caption:**
Why do scammers ask for gift cards? The code is the money.
Apple: once they have it, the funds might be spent before you can call.
Has anyone ever asked you for a gift card code?

**Hashtags:** #techexplained #scamalert #giftcards #giftcardscam #scamawareness
**Cover:** "The code = money" at 0.0 s. Frame 0 is the loop frame: the paper gift card back, strip half scratched, XXXX XXXX, coin on the strip, headline THE CODE = MONEY. If YouTube Studio's picker is used, the best alternative is the DM frame at about 29.5 s: APPLE GIFT CARD and GOOGLE PLAY GIFT CARD fenced, ONLY FROM APPLE / ONLY ON GOOGLE PLAY chips, and the three bounced slips BILLS (APPLE), TAXES (APPLE + GOOGLE), BAIL (GOOGLE) with DRAWN BY US. Never the MIGHT BE SPENT grey card alone (it reads as a promise of loss without Apple's sentence).
**Sound:** none for now. Lay a US-trending sound under out/giftcardscam-voice-only.mp4 only when TikTok resumes, picked that week with tiktok_music_trending.

## Keywords (main first; spoken word for word in `ask` at about 2.1 s, search bar WHY DO SCAMMERS ASK FOR GIFT CARDS? on screen from about 2.5 s)
- why do scammers ask for gift cards
- why do scammers want gift cards
- why do scammers ask for gift cards instead of cash
- gift card scam
- gift card scam how does it work
- apple gift card scam
- google play gift card scam
- can you pay taxes with gift cards

Google US suggestions checked Dec 2, 2026 (suggestqueries, gl=us, hl=en): "why do scammers ask for gift cards" completes to "…instead of cash", "…reddit", "why do scammers ask for apple gift cards", "…always ask for gift cards", "…itunes gift cards", "…steam gift cards"; "why do scammers want gift cards" to "…instead of cash", "why do scammers like gift cards", "…need gift cards"; "gift card scam" to "gift card scams", "…apple", "…what to do", "…in stores", "…how does it work"; "apple gift card scam" and "google play gift card scam" are their own completions; "irs gift card" to "irs gift card scam"; "can you pay taxes with gift cards" is its own completion. Chosen: "Gift Card Codes Are What Scammers Want 😱" (7 words, 40 chars): "Gift Card Codes" in words 1-3, matches "why do scammers want gift cards", 😱 for a threat, and true (Apple and Google both say the code on the back is the thing not to share). Alternatives: "Gift Card Codes Are the Money 😱" (6, the spoken hook and frame 0; our summary of Apple's "the funds on the card") and "Why Do Scammers Ask for Gift Cards? 🤔" (7, the exact main search phrase). Rejected: anything with "cash" (Google: Play cards "are also not redeemable for cash"), "untraceable" or "instantly" (no page read says so), "Scammers Will Drain Your Gift Card" (drops Apple's "might").

## Two alternative hooks for an A/B repost (a remix under factory/REPOST.md, 7+ days later)
1. **"Never read this code out loud."** Opens on the re-sealed strip and the DON'T READ IT OUT stamp; Google's "Never share the code on the back of the gift card." · GOOGLE PLAY HELP must be on screen by 1 s (the rule is Google's, the stamp is ours). Title: "Never Read a Gift Card Code Out Loud 😱".
2. **"Can you pay taxes with a gift card?"** A belief test on the two fenced cards with the TAXES slip bouncing off; the answer chips TAXES · APPLE + GOOGLE land by line 2. Matches the US completion "can you pay taxes with gift cards". Title: "Can You Pay Taxes With a Gift Card? 🤔".

## Claims check
Both pages re-read by curl on 2026-12-02 (HTTP 200) and every quote matched word for word (Apple published June 24, 2026; Google's page has no date). Each claim carries its maker: TAXES Apple + Google, BILLS Apple, BAIL Google (Apple's page has no "bail", checked). Apple's "might" is kept in the description, caption and title check. The IRS appears only inside Google's quoted example; no IRS claim of ours. "Cash" is not used for the code (Google: "not redeemable for cash"). No victim figures, losses, ages or "most common". FTC page not read and not quoted. Fictional number +1 (202) 555-0163 (NANP 555-0100…0199). No angle brackets in the description (asserted by script). Pinned comment asks for yes or no only, never a code or card photo.

## After posting: three US-growth actions for Isac
1. **Reply to the first US commenters within the hour.** Yes/no answers first; the likeliest threads are "why not cash or a wire?" and "can I get my money back?". Use the ready replies; never promise a refund or say why scammers prefer gift cards beyond Apple's sentence.
2. **One US creator to stitch or duet (when TikTok resumes) or to answer in a reply Short:** a US scam-awareness creator who already films "gift card scam" calls or checkout-rack warnings. The best match adds "here's why the code is what they want". Pick one with recent US views; don't tag anyone without Isac's OK.
3. **Promote boost:** a good candidate, but not yet. Re-check at 72 h; if viewed-vs-swiped beats the channel median, a small US-only boost ($10-20, 25-65+, interests: shopping/holidays) before Christmas week, when gift cards sell most. Don't boost deliverytext and this in the same week.
