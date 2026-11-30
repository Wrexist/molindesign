# Does USPS text you about your package?

Factory #45 · slug `deliverytext` · backlog row 50 · researched 2026-11-30. Channel: Tech, explained (not named in the script). American English, US audience, Ming US_James (seed 7, `"engine": "ming"`), **no music**, **no people** (no hands, no thief, no family members drawn: phones, texts and paper props only), **no AI tag** anywhere (LESSONS, Not slop). 11 lines, **88 caption words** (96 spoken, the digits expand in `say`), pauses ≤ 1.1 s (house cap 1.3 s). Chained `at` (2.8 w/s plus pauses) gives `dur` 36.73 s; recent films came back at about ×0.92 of their chain, so **expect about 34 s** (window 29–45 s). If it runs over 38 s, cut in this order: `look` → "It looks real. You're expecting a box." (7); `report` → "Then tap Report Spam." (4, keep the iPhone/Android chips on screen); `nolink` pause 1.1 → 0.9.

Every source below was read first-hand by curl on 2026-11-30 (HTTP 200, tags stripped) **except** where marked. **No blocker.** Fictional details are reserved: link `usps-redeliver.example` (RFC 2606 `.example`), sender `+1 (202) 555-0147` (NANP reserves line numbers 555-0100…0199 for fiction; corrected from +1 (555) 010-0147 after jury r1).

## 0. Packaging score: 6/6 (PERFORMANCE.md §7)

| # | Mark | Score | Why |
|---|---|---|---|
| 1 | Mine | 1 | The viewer's own Messages app, in the month they're most likely to be waiting for a box. |
| 2 | Myth / threat | 1 | Belief broken: "a text that says USPS is from USPS". Threat: the link wants your card. |
| 3 | Frame-0 test | 1 | Frame 0 is the re-created text itself, link and all: the viewer can check their own Messages for one like it in the first second. |
| 4 | Takeaway | 1 | Three steps: don't tap, forward to 7726, tap Report Spam (iPhone and Android). Plus two checks: did you ask for it, and is the sender five digits. |
| 5 | Title | 1 | **"USPS Didn't Send That Text 😱"** (5 words, names the thing first, consequence verb). Alt: **"That USPS Text Is a Scam 😱"** (6). |
| 6 | Searched | 1 | Google autocomplete (read 2026-11-30, `hl=en&gl=us`): "does usps send text messages about undeliverable packages", "is usps text message a scam", "will usps text me about a package", "why is usps texting me", "is the usps text message legit". Volume not measured (no Semrush run). |

**Main search phrase:** `USPS text` (spoken in `hook`, 0.2–2 s). The director also shows a re-created search bar **DOES USPS TEXT YOU?** from about 2.5 s, held ≥ 1.5 s, so the phrase is on screen inside 5 s; the SEO agent captions **USPS text scam** and **does USPS send text messages**.

**DM-able moment:** `twist` + `nolink`: **USPS only texts you if you asked first, and postal inspectors say a real one has no link.** The screenshot plate: the fake text on the left, a real-shaped 28777 text on the right, NO LINK stamp (see §4). It's the frame people send to a parent.

**Timeliness:** December shipping. USPIS's own site runs a "DON'T GET HIT BY HOLIDAY CRIME!" banner over this page (read 2026-11-30). Post by mid-December; the voice has no date, so it doesn't expire.

**Platform balance:** after four Apple-heavy films, this one is both: Apple's Report Spam steps and Google Messages' "Report spam" side by side, with equal size.

## 1. Topic and one hard idea

**The U.S. Postal Inspection Service says USPS "will not send customers text messages … without a customer first requesting the service with a tracking number, and it will NOT contain a link"; so a USPS text you never asked for, with a link, is a scam: don't tap, forward it to 7726, and report it as spam.**

**Backlog hook check.** There was no backlog row; the hook is new. Chosen: **"USPS didn't send you that text."** (6). It's the belief turned over (the incognito / rice shape that wins), it says the search phrase in the first second, and frame 0 shows exactly which text "that text" is (unsolicited, with a link), so it doesn't claim USPS never texts anyone.

**Scope in the voice, not only in small print (LESSONS restartphone, rice, stolendevice):**
- "That text" (`hook`) = the one on screen: unasked-for, with a link. The frame-0 chip **NEVER SIGNED UP? · USPIS** (≥ 44 px, by 0.8 s) carries USPIS's condition ("If you never signed up for a USPS tracking request for a specific package, then don't click the link!").
- "if you asked first" (`twist`), not "if you texted first": USPIS says customers "either register online, or initiate a text message, and provide a tracking number".
- "postal inspectors say" (`nolink`): the no-link rule is USPIS's claim, credited to them in the voice and on the plate. We don't claim it from our own testing.
- "like 28777" (`code`): USPIS says USPS uses "the 5-digit short codes" (plural); 28777 is the one USPS's own Text Tracking FAQ names. Never "only 28777".
- No scam statistics, no victim, no dollar loss, no named carrier.

## 2. Hook options

1. **"USPS didn't send you that text."** (chosen, 6) Belief-break about the viewer's own phone, search phrase in word 1, frame 0 is the proof object.
2. "Real USPS texts don't have links." (6, rejected for line 1) Strongest single fact, but it's the answer: frame 0 must show the conflict, not the answer (LESSONS strawberry r1). It became the hero, `nolink`, credited to postal inspectors.
3. "Your package isn't on hold." (5, rejected) A good stake, but it leaves out USPS (the search phrase) and asserts something about the viewer's real package that we can't know.

## 3. Facts used

All read **2026-11-30** by curl (`-A "Mozilla/5.0"`, tags stripped). Quotes are word for word; "…" marks each cut.

| # | Source | Exact text used | Lines |
|---|---|---|---|
| A | **U.S. Postal Inspection Service, "Smishing: Package Tracking Text Scams"** ("Last updated 05.19.2025"). https://www.uspis.gov/news/scam-article/smishing (HTTP 200) | See §3a, items 1–8. | hook, read, card, twist, code, nolink, fwd |
| B | **USPS, "Text Tracking FAQs"**. https://www.usps.com/text-tracking/welcome.htm (HTTP 200) | "Send a text to 28777 (2USPS) with your tracking number as the content of the message. The text reply from USPS will be the latest tracking information for the item." | code |
| C | **Apple, iPhone User Guide, "Report spam and block senders in Messages on iPhone"** (iOS 26/27). https://support.apple.com/guide/iphone/report-spam-and-block-senders-iph3f94d910d/ios (HTTP 200) | "A Report Spam link appears at the bottom of any message from any unknown sender. Tap Report Spam, then tap Delete and Report Spam." · "Note: You can't report a message after you've replied to it." | report |
| D | **Google Messages Help, "How Google protects your privacy with spam and scam protection"**. https://support.google.com/messages/answer/9327903 (HTTP 200) | "If you get a suspected spam or scam warning in Google Messages, you can let Google and Carriers know if it's spam or not by tapping "Report spam" or "Report not spam."" · "When Google Messages detects suspected spam or scams, it can prevent those messages from being delivered and hide them in the "Spam & blocked" folder." | report |
| E | *Google autocomplete* (searched mark only, not on screen). `suggestqueries.google.com`, `hl=en&gl=us` | listed in §0 | – |

Not used: usps.com/smishing (403 to curl), faq.usps.com (404 block page to curl), FCC consumer guides (403 to curl), consumer.ftc.gov (block page). None is needed; A–D carry every line.

### 3a. Every exact source string the picture may quote (copy exactly, keep ellipses)

From **A (USPIS, last updated 05.19.2025)**:
1. "If you never signed up for a USPS tracking request for a specific package, then don't click the link! This type of text message is a scam called smishing."
2. "USPS will not send customers text messages or e-mails without a customer first requesting the service with a tracking number, and it will NOT contain a link." (The hero plate prints the **whole sentence**, "or e-mails" included; if it must be cut, "USPS will not send customers text messages … without a customer first requesting the service with a tracking number, and it will NOT contain a link." with the ellipsis.)
3. "USPS utilizes the 5-digit short codes to send and receive SMS to and from mobile phones."
4. "…customers are required to either register online, or initiate a text message, and provide a tracking number."
5. "USPS does not charge for these services!"
6. "The criminals want to receive personally identifiable information (PII) about the victim such as: account usernames and passwords, Social Security number, date of birth, credit and debit card numbers…" (for `card`; on screen as "…CREDIT AND DEBIT CARD NUMBERS…" · USPIS)
7. "Forward the smishing/text message to 7726 (this will assist with reporting the scam phone number)."
8. "If you have already interacted with the URL provided (even if you did not click "submit"), please notify your financial institution." (fine print on the end card only if the jury asks for the "already tapped" step)

From **B (USPS)**: 9. "Send a text to 28777 (2USPS) with your tracking number…"

From **C (Apple)**: 10. "Tap Report Spam, then tap Delete and Report Spam." 11. "You can't report a message after you've replied to it."

From **D (Google)**: 12. "…by tapping "Report spam"…" 13. "…hide them in the "Spam & blocked" folder."

**Wording choices tied to sources**
- `hook` "USPS didn't send you that text.": A1 ("This type of text message is a scam") + A2, for the on-screen text (unasked-for, with a link).
- `read` "It says your package is on hold.": our own re-created example (RE-CREATED · EXAMPLE tag). A says such texts indicate "a USPS delivery requires a response from you".
- `ask` "So how do you spot a fake?": the film's question, answered by `twist`, `code`, `nolink`.
- `look` "It looks real, and this month you're expecting a box.": no claim; the viewer's situation in December.
- `card` "One tap, and the page wants your card number.": A6 ("credit and debit card numbers"), on our re-created page.
- `twist` "But USPS only texts you if you asked first.": A2 + A4.
- `code` "Real ones come from a five-digit number, like 28777.": A3 + B9.
- `nolink` "And postal inspectors say it won't have a link.": A2, "it will NOT contain a link".
- `fwd` "Don't tap it. Forward it to 7726.": A1 ("don't click the link!") + A7.
- `report` "Then tap Report Spam, on iPhone or Android.": C10 ("Report Spam") + D12 ("Report spam"); both makers' own label.
- `end` "Who in your family would've tapped it?": the viewer's answer, one word (Mom, Dad, me). Loops into `hook`'s "that text".

## 3b. Truth rules for the director and jury (check every frame)

1. **The fake is ours and marked.** The fake text and fake page are **RE-CREATED · EXAMPLE** (≥ 36 px tag on the UI, not on any quote). Sender **+1 (202) 555-0147**, link **usps-redeliver.example**, no USPS logo or eagle, no real USPS colors as a brand mark; "USPS" appears only as plain text inside the message body, as a scam would type it. No real domain anywhere (LESSONS publicwifi: lumenbank.com was real).
2. **The real text is a shape, not a screenshot.** The "real one" at `code` is a re-created bubble from **28777** with a tracking-status line and **no link**, tagged **RE-CREATED**. Its wording is generic ("USPS: Your item is out for delivery"); never print a made-up tracking number that looks real (use `9400 0000 0000 0000 0000 00`, all zeros, or dots).
3. **Condition on frame 0.** **NEVER SIGNED UP? · USPIS** ≥ 44 px by 0.8 s, held to 5 s (LESSONS overnightcharge).
4. **"Asked first" means online or by text.** At `twist`, two small chips: **SIGNED UP ONLINE** and **TEXTED 2USPS**, both cream, under the plate A4. Never "only if you text first".
5. **Short code is an example.** At `code`: **5-DIGIT SHORT CODE** big, **e.g. 28777 (2USPS) · USPS** under it. Never "ONLY 28777".
6. **The no-link rule is credited.** Hero stamp **NO LINK** (coral, ≥ 150 px) with A2 as the plate, credit **U.S. POSTAL INSPECTION SERVICE · UPDATED MAY 2025** ≥ 40 px. The stamp prints on "link", never earlier (no spoiler chips, LESSONS juicejacking, trackeralert).
7. **Don't let the picture tap.** At `card`, the tap is shown by the link turning to a pressed state and the page sliding up; no finger. At `fwd`, the link is crossed out and never pressed (LESSONS juicejacking: never let the picture do what the voice says not to).
8. **Both phones, same size.** At `report`, two generic phones (round punch-hole, no logo) side by side: left label **iPHONE · "REPORT SPAM"**, right **ANDROID (GOOGLE MESSAGES) · "REPORT SPAM"**. Each phone carries only its own maker's credit (LESSONS wifibattery: no Apple credit on a Pixel card). "Android" means Google Messages; say so in the chip, since other Android texting apps differ.
9. **7726 is a forward, not a reply.** Show the forward arrow to a contact **7726** (fine print "SPELLS SPAM" is fine, it's the keypad), never a reply bubble. Apple's "You can't report a message after you've replied to it" may sit as fine print here.
10. **No statistics, no victims, no amounts.** No "$1.99 fee", no "millions of texts", no complaint counts. The fake page asks for a card number with an empty field (dots only).
11. **End card hints nothing.** The end question names no answer; no figure, silhouette or name on screen (no people). Frame 0's text returns at full opacity.

## 4. Tension arc and shot ideas per line

Tension row: **4 3 3 2 1 4 4 5 3 3 5** (hook, read, ask, look, card, twist, code, nolink, fwd, report, end). Opens on a belief broken, the fake reads well, the question; sinks as it looks real and the page asks for your card (the low point, the scam wins); "asked first" flips it, the five-digit sender and NO LINK are the payoff; the do-steps cool it; the family question is the top.

Time cards (dated cards a sound-off viewer can follow): **EXAMPLE · DEC 2, 7:41 PM** (the fake text's own timestamp, frame 0), **ONE TAP LATER** at `card`, **TODAY** at `fwd`.

**Hero object:** one big paper phone (≥ 700 px tall, generic, round punch-hole, no logo) showing a Messages thread. It's the thread from frame 0 to the end card.

**Native move: the link that won't stay blue.** The fake link is a paper strip of underlined coral-free blue type stuck onto the bubble. Each check peels it a little: at `twist` the corner lifts, at `code` the sender's 10-digit number flips like a split-flap to show it isn't 5 digits, at `nolink` the strip tears off and the stamp NO LINK slaps where it was. Loop seam: at `end` the strip slides back onto the bubble (frame 0).

**Layout changes (two across the middle third, LESSONS darkmode r2):**
- **A (0–12 s) the phone:** phone low-centre (y ~650–1430), the fake text bubble big in it; the search bar above.
- **Change 1 at `card` (~12–16 s): the page.** The phone's screen slides up into a full fake checkout page (CARD NUMBER field, dots), pulled back 0.85×.
- **Change 2 at `code`→`nolink` (~20–27 s): side by side.** Two bubbles leave the phone and sit side by side as big paper cards: **FAKE** (left, 10-digit sender, link) vs **REAL** (right, 28777, no link). Screenshot plate.
- **C at `fwd`→`end`:** one phone with the forward sheet, then two phones (iPhone / Android), then back to frame 0.

| id | at | tension | Line | Shot |
|---|---|---|---|---|
| hook | 0.2 | 4 | "USPS didn't send you that text." | **Frame 0, moving from frame 1:** the paper phone glides up ≥ 300 px; the fake bubble is already fully printed: "USPS: Your package is on hold. Update your address: usps-redeliver.example/…" from **+1 (202) 555-0147**, timestamp **DEC 2, 7:41 PM**. Frame-0 headline: **USPS DIDN'T SEND THIS** (4 words). Chip **NEVER SIGNED UP? · USPIS** by 0.8 s. 0.4 s gap: paper slap. |
| read | 2.74 | 3 | "It says your package is on hold." | The words "on hold" in the bubble get a pencil underline on "hold". Search bar **DOES USPS TEXT YOU?** + RE-CREATED drops in from ~2.5 s, held ≥ 1.5 s. A small paper parcel icon with a HOLD tag bobs beside the phone. |
| ask | 5.54 | 3 | "So how do you spot a fake?" | A paper magnifier slides over the bubble; three empty check slots appear down the side (they fill at `twist`, `code`, `nolink`; slots are labeled only when they fill, LESSONS hotcharging). |
| look | 8.44 | 2 | "It looks real, and this month you're expecting a box." | A real-looking cardboard box (no logos) slides onto the doorstep strip under the phone; a paper calendar page **DECEMBER** flips in. The magnifier drifts off: the fake is winning. |
| card | 12.31 | 1 | "One tap, and the page wants your card number." | **Low point. Layout change 1.** Card **ONE TAP LATER**; the link goes to its pressed state (no finger), the screen slides up into a fake page with **CARD NUMBER ▢▢▢▢** (dots) and a blinking cursor; chip "…CREDIT AND DEBIT CARD NUMBERS…" · USPIS prints on "card number". 0.9 s gap: heavy thud as the page locks into place. |
| twist | 16.43 | 4 | "But USPS only texts you if you asked first." | The fake page tears back down to the bubble. Plate A4 "…customers are required to either register online, or initiate a text message, and provide a tracking number." · USPIS; chips **SIGNED UP ONLINE** / **TEXTED 2USPS**. Check slot 1 fills: **DID YOU ASK?** The link strip's corner lifts. |
| code | 20.04 | 4 | "Real ones come from a five-digit number, like 28777." | **Layout change 2.** The bubble leaves the phone as a big card **FAKE** (left); a second card **REAL** (right, re-created) arrives from **28777** with a status line and no link. The fake's sender flips digit by digit and shows 10 digits under a bracket **10 DIGITS**; the real one shows **5 DIGITS**. Plate **5-DIGIT SHORT CODE** + **e.g. 28777 (2USPS) · USPS**. Slot 2: **5 DIGITS?** |
| nolink | 23.66 | 5 | "And postal inspectors say it won't have a link." | **Hero.** The link strip tears off the FAKE card; coral stamp **NO LINK** (≥ 150 px) lands on the REAL card's empty space on "link", in the 1.1 s pause; plate A2 (full sentence) with **U.S. POSTAL INSPECTION SERVICE · UPDATED MAY 2025** ≥ 40 px. Slot 3: **NO LINK?** **Screenshot hold ≥ 1.5 s**, both cards fully on screen (≥ 700 px pair). **DM frame.** Stamp peels before `fwd` starts. |
| fwd | 27.97 | 3 | "Don't tap it. Forward it to 7726." | Card **TODAY**. One phone; the fake link gets a cream strike; a forward sheet slides up with **To: 7726**; a paper arrow carries the bubble out. Plate A7 (cut: "Forward the smishing/text message to 7726…" · USPIS). Keypad fine print **7726 = S-P-A-M**. |
| report | 30.77 | 3 | "Then tap Report Spam, on iPhone or Android." | Two generic phones side by side, equal size: left **iPHONE** with a **Report Spam** link at the bubble's foot (C10); right **ANDROID · GOOGLE MESSAGES** with a **Report spam** button (D12). Each lights on its own name in the voice. Each phone's credit sits under that phone only. |
| end | 34.03 | 5 | "Who in your family would've tapped it?" | The two phones merge back to the one paper phone at frame-0 position; the link strip slides back on; the bubble is frame 0 again at full opacity with **USPS DIDN'T SEND THIS** and a large cream **WHO?** (≥ 110 px). No figures, no names. Cut to frame 0 within 0.5 s of "it". |

Pacing: a new object every ≤ 1.2 s (phone, bubble, chip, underline, search bar, parcel, magnifier, slots, box, calendar, pressed link, page, field, chip, tear, plate, chips, slot, two cards, digit flip, brackets, plate, slot, strip tear, stamp, plate, strike, forward sheet, arrow, keypad, two phones, labels, merge, WHO?). Coral only on the NO LINK stamp (the fake link is plain blue paper, not coral; LESSONS wifi r2). Fill y 1000–1430 every second: doorstep strip, box and check slots live in the lower third (LESSONS energy r2).

**Planned silences** (for hits, LESSONS detect polish): 0.4 s after `hook` (slap), 0.4 after `ask` (magnifier stop), 0.9 after `card` (thud), 0.4 after `twist` (corner lift tick), 0.4 after `code` (split-flap stop), 1.1 after `nolink` (hero stamp), 0.4 after `report` (merge). Hits at line end + 0.3 s, margin 0.2; layer 1–3 kHz, ≥ 3 dB under the voice.

## 5. Open questions and truth risks for the director

1. **"It will NOT contain a link" is USPIS's word, and the plain-reading of their sentence also covers e-mails** (USPS's own e-mails do carry usps.com links). The voice only says texts, and credits inspectors; the plate prints the full sentence, so we're quoting, not extending. If the jury flags the e-mail half, cut it with "…" exactly as in §3a item 2.
2. **Real USPS tracking texts with a link?** I found no USPS page that shows a real Text Tracking reply; USPS's FAQ (B) describes the reply as "the latest tracking information". If a viewer posts a real 28777 text with a link, the answer is the USPIS quote and date; that's why the voice says "postal inspectors say".
3. **"Five-digit number, like 28777"**: USPIS says USPS uses 5-digit short codes; B names 28777 only as the number you text. The reply coming from 28777 is implied by B ("The text reply from USPS"), not stated word for word. Keep "like" and "e.g.".
4. **Android wording.** Only Google Messages is sourced (D). Samsung Messages users see different labels; the chip says **GOOGLE MESSAGES**. Don't draw a Samsung UI.
5. **End-question shape (new):** a **"who" nomination**, one-word answer naming a person ("Mom"). Earlier shapes in LESSONS: yes/no (most films), "Is yours?" (stolendevice), "Would you still…?" (waterproof), "Left or right?" (publicwifi), "Drop your number" (battery). Log the comment count against this shape at 24 h. If the jury reads "would've tapped it" as mocking a relative, fallback: "Who in your family needs this?" (6).
6. **Ming risks.** "USPS" at the very start of `hook` (a name at a line start, LESSONS gps): if Ming or Whisper fumbles it, `say` → "U S P S didn't send you that text." or add a lead-in "Nope. USPS didn't send you that text." (7, check the 6-word cap; prefer the spelled say). Digits are spelled in `say` (`code`, `fwd`). "would've" is `say` "would have". "Report Spam" is in `names`. `twist` ends on "first": 0.3 tail fade so the final t survives (LESSONS trackeralert).
7. **Pace.** 88 caption words / 96 spoken over about 34 s is 2.6–2.8 w/s, at the low edge of the 2.8–3.2 target, chosen to leave the planned hit gaps. If the render comes in under 32 s, that's fine (window 29–45 s); don't pad.
8. **Spacing.** tolltext (#53) is the same mechanism; keep it at least a week after this film. publicwifi (#47) also used a fake-vs-real pair: here the pair is a sender and a link on one text, not two networks, and the real one is shown second (LESSONS publicwifi).
9. **Hero device.** Phone again (stolendevice, waterproof, findableoff were phones too). The middle third moves to two big paper text cards off the phone, so the hero frame isn't a drawn phone.

## Log
- 2026-11-30: five new backlog rows (50–54) scored and added; this row set to wip. Researched and scripted. USPIS smishing page (last updated 05.19.2025), USPS Text Tracking FAQs, Apple iPhone User Guide (Report spam and block senders) and Google Messages Help 9327903 read first-hand by curl, HTTP 200. usps.com/smishing, faq.usps.com, fcc.gov guides and consumer.ftc.gov block curl and are not used. scriptlint: OK.
