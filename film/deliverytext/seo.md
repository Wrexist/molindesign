# deliverytext: packaging (Factory #45)

**Channel:** YouTube Shorts, Tech, explained (@techexplained.daily1) only. TikTok is on hold.
**Film:** out/deliverytext-vo.mp4, 35.30 s. **Series:** How tech works, part 28. **Altered content:** No. No AI tag anywhere.

## YouTube
**Title:** USPS Didn't Send That Text 😱
Alternatives: That USPS Text Is a Scam 😱 · Does USPS Really Text You? 🤔

**Slot:** 13:00 ET Wed Dec 2, 2026 = **18:00 UTC Wed Dec 2** (19:00 Stockholm).
**Fallback:** 13:00 ET Thu Dec 3 = **18:00 UTC Thu Dec 3** (19:00 Stockholm).
Why: the earliest free 13:00/19:00 ET slot at least 4 h from the booked posts (stolendevice Nov 30 18:00 UTC, publicwifi Dec 1 18:00 UTC, waterproof Dec 2 00:00 UTC, 18 h before). Lunchtime ET is when people check their phones and their deliveries, in the first big shipping week of December. Use the fallback if waterproof slips to its own fallback, which is 18:00 UTC Dec 2, this slot.

Gate, run 2026-11-30:
```
$ python3 factory/repost.py check deliverytext --channel tech --platform youtube --at "2026-12-02 18:00"
PASS  R1   no deliverytext post within 7 days on tech/youtube
PASS  R6   0 posts already on 2026-12-02 ET on tech/youtube (max 3)
OK to schedule: deliverytext on tech/youtube at 2026-12-02 18:00 UTC (Wed 13:00 ET)

$ python3 factory/repost.py check deliverytext --channel tech --platform youtube --at "2026-12-03 18:00"
PASS  R1   no deliverytext post within 7 days on tech/youtube
PASS  R6   0 posts already on 2026-12-03 ET on tech/youtube (max 3)
OK to schedule: deliverytext on tech/youtube at 2026-12-03 18:00 UTC (Thu 13:00 ET)
```
**tolltext (backlog row 53):** same scam mechanism, so it posts no earlier than **18:00 UTC Wed Dec 9** (Thu Dec 10 if this film uses the fallback), a full week after this.

**Hold:** jury r1 said FIX THEN POST (7.5, Truth 8.5). Fixes 4 (end line) and 6 (sender number) are in this cut. Schedule once the fix render has passed its jury round.

**Description:**

Got a text saying your USPS package is on hold? If you never asked USPS for text updates, USPS didn't send it.

What postal inspectors say. The U.S. Postal Inspection Service (USPIS), on its page "Smishing: Package Tracking Text Scams": "USPS will not send customers text messages or e-mails without a customer first requesting the service with a tracking number, and it will NOT contain a link."

How you "ask first." USPIS: "…customers are required to either register online, or initiate a text message, and provide a tracking number." USPS's own Text Tracking page says: "Send a text to 28777 (2USPS) with your tracking number as the content of the message."

What a real one comes from. USPIS: "USPS utilizes the 5-digit short codes to send and receive SMS to and from mobile phones." 28777 (2USPS) is the number USPS's Text Tracking page names; it's an example, not the only one. A 10-digit phone number like the one in the video isn't a short code.

What USPIS says about the scam text itself: "If you never signed up for a USPS tracking request for a specific package, then don't click the link! This type of text message is a scam called smishing." And: "USPS does not charge for these services!"

What to do:
1. Don't tap the link.
2. Forward it to 7726. USPIS: "Forward the smishing/text message to 7726 (this will assist with reporting the scam phone number)." On a keypad, 7726 spells SPAM.
3. Report it as spam. iPhone (Apple's iPhone User Guide): "A Report Spam link appears at the bottom of any message from any unknown sender. Tap Report Spam, then tap Delete and Report Spam." Apple also notes: "You can't report a message after you've replied to it." Android, Google Messages (Google's help page): "If you get a suspected spam or scam warning in Google Messages, you can let Google and Carriers know if it's spam or not by tapping "Report spam" or "Report not spam."" Other Android texting apps label it differently.

Already tapped it? USPIS: "If you have already interacted with the URL provided (even if you did not click "submit"), please notify your financial institution."

Fine print: The scam text, the payment page, the "real" 28777 text and the search bar are re-created by hand as examples. The link usps-redeliver.example and the sender +1 (202) 555-0147 are fictional: .example is a reserved test domain, and 555-0100 to 555-0199 are line numbers set aside for fiction. The phones are generic paper drawings, not real models. No USPS logo is used. Not affiliated with USPS, USPIS, Apple or Google.

Sources (all read Nov 30, 2026):
- U.S. Postal Inspection Service, "Smishing: Package Tracking Text Scams" (last updated May 19, 2025): https://www.uspis.gov/news/scam-article/smishing
- USPS, "Text Tracking FAQs": https://www.usps.com/text-tracking/welcome.htm
- Apple, iPhone User Guide, "Report spam and block senders in Messages on iPhone": https://support.apple.com/guide/iphone/report-spam-and-block-senders-iph3f94d910d/ios
- Google Messages Help, "How Google protects your privacy with spam and scam protection": https://support.google.com/messages/answer/9327903

How tech works, part 28.

#techexplained #usps #scamalert

**Tags:** usps text, usps text scam, usps text message, usps text message fake, does usps send text messages, does usps send text messages about packages, does usps send text messages about undeliverable packages, is usps text a scam, is usps text legit, usps smishing, usps smishing text, usps text tracking, 28777, forward spam text to 7726, how to report spam texts, package text scam, how tech works, tech explained

## Pinned comment (pin it right after the post goes live)
Postal inspectors' full sentence: "USPS will not send customers text messages or e-mails without a customer first requesting the service with a tracking number, and it will NOT contain a link." (USPIS, "Smishing: Package Tracking Text Scams," updated May 19, 2025: uspis.gov/news/scam-article/smishing). Have you gotten one of these this month? What did yours say: package on hold, wrong address, or a fee?

Replies, ready to use:
- *I got a real USPS text and it had a link*: We can't see your text, so we won't call it fake. The no-link line is the Postal Inspection Service's, quoted in full above with its date. If you're ever unsure, don't tap: look up your tracking number yourself in the USPS app or on usps.com, which you open on your own.
- *I already tapped it / entered my card*: USPIS's page says: "If you have already interacted with the URL provided (even if you did not click "submit"), please notify your financial institution." So call your bank or card issuer, then forward the text to 7726 and report it as spam.
- *What's 7726?*: USPIS says to "Forward the smishing/text message to 7726 (this will assist with reporting the scam phone number)." On a phone keypad, 7726 spells SPAM. Forward it; don't reply to the sender.
- *Does this go for e-mails too?*: USPIS's sentence says "text messages or e-mails," and we quoted all of it. This video only covers texts, though, so check USPIS's page for its e-mail advice.
- *I don't see Report spam on my Samsung / other Android*: We only showed Google Messages, from Google's own help page, and Google says the Report spam button shows "if you get a suspected spam or scam warning." Samsung Messages and other apps label it differently, so check that app's menu. Forwarding to 7726 works from any texting app.
- *Is 28777 the only real number?*: No. USPIS says USPS "utilizes the 5-digit short codes" (plural). 28777 (2USPS) is the one USPS's Text Tracking page names, so the video says "like 28777."
- *I replied STOP, now I can't report it*: Apple's iPhone guide says: "You can't report a message after you've replied to it." You can still forward it to 7726 and block the sender.

## TikTok (on hold, ready for when it resumes)
**Caption** (149 chars, fits the title field):

Is that USPS text a scam? USPS only texts you if you asked first.  
Postal inspectors say a real one has no link.  
Who in your family needs to see this?

**Hashtags:** #techexplained #usps #scamalert #smishing #textscam
**Cover:** "USPS didn't send this" at 0.0 s. Frame 0 is the loop frame: the re-created fake text (usps-redeliver.example, +1 (202) 555-0147), USPS DIDN'T SEND THIS, RE-CREATED · EXAMPLE tag. If YouTube Studio's picker is used, the best alternative is the FAKE/REAL pair with the NO LINK stamp and the full USPIS plate (about 25-28 s, the DM frame). Never a frame of the fake payment page alone.
**Sound:** none for now. None: YouTube Shorts only, TikTok is on hold, and this film has no music by design (BRIEF). YouTube goes out with the film's own mix. When TikTok resumes, out/deliverytext-voice-only.mp4 is the cut to lay a US-trending sound under; pick it that week with tiktok_music_trending, never from this note.

## Keywords (main first; spoken at 0.2 s in the hook, search bar DOES USPS TEXT YOU? on screen from 2.5 s)
- usps text
- usps text scam
- does usps send text messages
- is usps text message a scam
- does usps send text messages about undeliverable packages
- usps text message fake
- usps smishing text
- forward spam text to 7726

Google US suggestions checked Nov 30, 2026 (suggestqueries, gl=us, hl=en): "usps text" completes to "…tracking", "…message", "…number", "…updates", "…alerts"; "does usps send text" to "…messages", "…texts", "…messages about packages", "…messages about undeliverable packages", "…texts about invalid zip"; "is usps text" to "…a scam", "…legit", "…message a scam", "…real"; "usps text message" to "…fake", "…urgent notice", "…to reschedule delivery", "…scam reddit"; "usps smishing" to "…text"; "forward spam text to" to "…7726". Chosen: "USPS Didn't Send That Text 😱" (5 words): the spoken hook and frame-0 headline, USPS in word 1, "USPS text" (the main phrase) inside it, consequence verb "Didn't Send", 😱 for a threat. It's scoped by the film's frame-0 chip NEVER SIGNED UP? · USPIS and by the description's first line ("If you never asked USPS for text updates"). Alternatives: "That USPS Text Is a Scam 😱" (6, matches "is usps text a scam") and "Does USPS Really Text You? 🤔" (5, matches "does usps send text messages"). Rejected: "USPS Never Texts You" (false: it does, if you asked), "Real USPS Texts Have No Link" (states USPIS's claim as ours).

## Two alternative hooks for an A/B repost (a remix under factory/REPOST.md, 7+ days later, and not in tolltext's week)
1. **"Postal inspectors say a real USPS text has no link."** Opens on the DM frame (FAKE/REAL pair, NO LINK stamp, the full USPIS sentence with credit and date on screen by 0.8 s). Title: "That USPS Text Is a Scam 😱". Always "postal inspectors say", never our own claim.
2. **"Did you ever ask USPS to text you?"** Opens on the viewer's own check; SIGNED UP ONLINE / TEXTED 2USPS chips by 0.8 s. Title: "Does USPS Really Text You? 🤔". Keep "asked", never "texted first".

## Claims check
The 5-digit short-code claim is credited to USPIS ("USPS utilizes the 5-digit short codes…"), with 28777 credited to USPS's Text Tracking page and called an example. The no-link line is quoted in full from USPIS, "or e-mails" included, never stated as ours, and the pinned comment repeats it with the page and date. "Asked first" is USPIS's "register online, or initiate a text message", never "text first". The Google Messages button is quoted with its condition ("If you get a suspected spam or scam warning"). Fictional details: usps-redeliver.example (RFC 2606) and +1 (202) 555-0147 (NANP 555-0100…0199 fiction range). No statistics, victims or dollar amounts. No angle brackets in the description (asserted by script).

## After posting: three US-growth actions for Isac
1. **Reply to the first US commenters within the hour.** Expect "I got one today" and "mine had a link and it was real". Use the ready replies above; the "real one had a link" answer never calls the viewer's text fake and always points back to the USPIS sentence and date.
2. **One US creator to answer in a reply Short (or stitch, when TikTok resumes):** a US scam-awareness or consumer-protection creator who already covers package text scams, or a local TV consumer reporter's account. Pick one with recent US views; don't tag anyone without Isac's OK.
3. **Promote boost:** maybe, and this is the best candidate in a while. It's timely (December shipping), useful to older viewers who don't search Shorts, and shareable. If viewed-vs-swiped at 24 h beats the channel median, a small US-only boost ($10-20, 35+, interest: online shopping) before Dec 10 is worth it. Don't boost if retention is below median.
