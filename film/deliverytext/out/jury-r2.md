# Jury r2: deliverytext (Factory #45), "USPS didn't send you that text."

**Overall 7.9 · Truth 9.0 · PASS the posting bar (7.0+ with Truth 8.5+) · verdict: fix then post**

Film: `out/deliverytext-vo.mp4` (md5 e0c049bb62a1bf674881a4bd9de627eb), 35.30 s, 1080x1920, 30 fps. r1 scored 7.5. The previous factory film, waterproof (#44), finished at 7.7 in r2, so this cut beats it. All ten r1 fixes are visible on the render. I found no repeated LESSONS mistake that costs a full point. One near-repeat (an empty stage before a wipe, now at 28.6 s) is noted under fix 1.

## Measurements
- **pacecheck:** 1 hard cut. Motion 0 to 1 s is 1.392 and 0 to 3 s is 0.633 (r1: 1.09 and 0.466). Median 0.116, still frames 20.9 % (r1: 28.7 %), no frozen stretch.
- **Loudness:** −14.1 LUFS integrated, true peak −2.6 dBTP, LRA 3.3. blackdetect found no black frames.
- **jmeter.py** (mix against voice-only): voice median −13.2 dB. All 12 hits sit 5.6 to 8.6 dB under the voice, and NO LINK at 25.04 s is the loudest at −18.8. **JURY METER PASS.**
- **In-mix Whisper (mix.log):** every line scores wer 0.00 except `code` at 0.10, where Whisper heard "287777". I checked the voice-only spectrogram from 19.9 to 22.1 s: it holds "two-eight" and then exactly three "seven"s (s-frication at 20.8, 21.2 and 21.55 s). The voice says 28777 correctly, and the 0.10 is a Whisper mishear.
- **Frame 0:** a large bubble ("USPS: Package on hold."), the link, the sender +1 (202) 555-0147 and the **RE-CREATED · EXAMPLE** tag, so 4 body words and no title card. The caption is up by 0.5 s. The box lands at 1.0 s and NEVER SIGNED UP? · USPIS is in place by 1.0 s. The search bar types from about 1.5 s and reads DOES USPS TEXT YOU? at 2.0 to 2.5 s.
- **Safe zone:** every label sits left of x 930 and above y 1450. The Android card at 30 to 32 s is the tightest, with its right edge near x 929.
- **Loop:** the last frame is the frame-0 composition, but about 5 % larger and the tag sits about 34 px lower (SSIM 0.85 against frame 0). See fix 2.

## The flagged conflict, 17.3 to 17.7 s (quote held into the wipe)
**Ruling: nothing reads as captioning the wrong scene.** Frame by frame:
- **17.3 to 17.4 s:** the green scene is whole: caption, chips, A4 quote and phone.
- **17.5 s:** the caption fades.
- **17.55 to 17.6 s:** the torn edge rises from the bottom over the green stage, and no caption is on screen.
- **17.7 s:** the stage is fully purple with FAKE/REAL already built, and "Real ones…" starts at 17.69.

The A4 quote never shares a frame with the FAKE/REAL cards, the 28777 card or the next caption. LESSONS gta-gators (line 292) says literally "peel every quote strip off under the wipe that leaves its place", and that is what now happens. LESSONS line 308 (peel before a new subject lands) is about a quote left beside a new subject. Here the new subject only arrives under the edge that removes the quote. The two rules agree, and fix 10 is compliant.

The same problem now shows up at the **next** scene change (28.6 s), where the director peeled early instead. See fix 1.

## Checks requested
- **End line:** the voice says "Who in your family needs to see this?", the caption matches, Whisper wer is 0.00, and WHO? is in the right column. OK.
- **Sender number:** +1 (202) 555-0147 appears on every phone and on the FAKE card. The 10 DIGITS bracket now starts at "(" and skips "+1". OK, and it is in the NANP 555-01xx fictional line range.
- **Google warning row:** "⚠ Suspected spam" sits above Report spam / Report not spam on the Android card, which is tagged RE-CREATED and credited GOOGLE MESSAGES HELP. That satisfies D's condition ("If you get a suspected spam or scam warning…"). Google's page doesn't print the exact banner string, so it is fair only as a labelled re-creation, which it is. OK.

## Scores
| # | Criterion | Score | Why |
|---|---|---|---|
| 1 | Hook | 7.5 | Frame 0 is a big, readable, tagged scam text, and the opening moves hard (0.633). The box and NEVER SIGNED UP? are in by 1.0 s and the search phrase is readable by about 2 s. The still still doesn't say "fake" without the tag: nothing visually wrong is on frame 0. |
| 2 | Retention | 7.5 | Still frames fell from 28.7 % to 20.9 %. The middle now pushes in, and the calendar slides. The colour acts re-hook at 10.7, 14.3, 17.7, 25 and 29 s. The voice is still 2.5 words/s, and "and this month" is still in. |
| 3 | Clarity | 8.5 | One idea, one read at a time. The 10/5 DIGITS brackets are correct now, and the report cards are big enough to read. |
| 4 | Truth | 9.0 | Every line is re-verified against live pages today (below). The credits are split per source, frame 0 is tagged, the number is fictional, and Google's condition is drawn. Two small gaps remain: 7726 has no on-screen credit of its own (fix 3), and the REAL card draws 28777 as the sender, which source B implies but doesn't state ("like" and "e.g." cover it). |
| 5 | Motion and design craft | 7.5 | The torn link strip is now a real signature, and the report cards are cropped and big. The torn-link idea works; the craft around it has problems. The 28.6 to 28.95 s stage empties before the wipe (fix 1). The mid-curl link reads "usps-redeliver.exampe" at 19 s (fix 4). The loop has a scale jump (fix 2). The iPhone "Report Spam" highlight at 31.5 s is a tan block under the text that reads as a smudge. Cream quote cards remain the channel formula. |
| 6 | Voice and sound | 7.5 | The hook is in the first words, there's no music, and the hits sit in the pauses 5.6 to 8.6 dB under the voice. The pace is still slow (88 words in 35 s), and "So how do you spot a fake?" plus "It looks real…" still spend about 5 s before the first check. |
| 7 | Loop and ending | 8.0 | "…needs to see this?" leads into "USPS didn't send you that text." The last frame is frame 0's shot, but with a visible 5 % scale and 34 px shift on the wrap. |
| 8 | Shareability | 8.0 | The torn-off link strip lying beside the full USPIS sentence, with NO LINK on the real card (25.0 to 28.5 s), is the DM frame. The end line now asks for a send. |

Mean: (7.5 + 7.5 + 8.5 + 9.0 + 7.5 + 7.5 + 8.0 + 8.0) / 8 = 7.94, which I record as **7.9**, not rounded up.

## Truth re-verification (pages fetched 2026-11-30, all HTTP 200)
- **A, uspis.gov smishing page ("Last updated 05.19.2025"):**
  - A1 "If you never signed up… don't click the link!" was found word for word.
  - A2 "USPS will not send customers text messages or e-mails without a customer first requesting the service with a tracking number, and it will NOT contain a link." was found word for word. The hero plate prints it whole and correctly.
  - A3 "USPS utilizes the 5-digit short codes…" was found, so the "…5-DIGIT SHORT CODES…" · USPIS credit is exact.
  - A4 "…either register online, or initiate a text message…" was found, so the cut "…REGISTER ONLINE, OR INITIATE A TEXT MESSAGE…" is an exact substring with ellipses.
  - A6 "…credit and debit card numbers…" was found.
  - A7 "Forward the smishing/text message to 7726…" was found.
- **B, usps.com/text-tracking:** "Send a text to 28777 (2USPS) with your tracking number… The text reply from USPS will be…" was found. "e.g. 28777 (2USPS) · USPS" is correct.
- **C, Apple iPhone User Guide:** "A Report Spam link appears at the bottom of any message from any unknown sender. Tap Report Spam…" was found. OK.
- **D, Google Messages Help 9327903:** "If you get a suspected spam or scam warning… tapping "Report spam" or "Report not spam."" was found. It is drawn with its trigger. OK.
- **Spoken lines:** all 11 trace to the sources above. Nothing is overstated. "Postal inspectors say" keeps the no-link rule credited.

## Fixes, ranked by impact (polish; none blocks posting)
1. **28.6 to 28.95 s, the empty stage before the blue wipe (near-repeat of LESSONS lines 82 and 139).**
   - **What I saw:** the A2 plate, the NO LINK stamp and the fallen link strip all leave at about 28.6 s. For about 0.35 s the bottom 60 % of the frame (y 1060 to 1450) is bare purple, with a ghost of the stamp peeling off the REAL card's header. Then the torn edge drops from the top.
   - **Why it matters:** it is the same "strip before the wipe" problem that r1 fix 10 removed at 17.5 s, moved to the next scene change. It is short, so I am not charging the full point.
   - **Change:** apply the 17.5 s solution here. Keep the plate, stamp and strip until the top-down torn edge passes over them (start the wipe at 28.6 s, not 28.95 s). The next scene is a different source (Apple/Google), so peeling under the wipe edge satisfies LESSONS line 292.
2. **35.27 s into 0.0 s, the loop jump.**
   - **What I saw:** the last frame is about 1.05x frame 0's scale, and the tag sits about 34 px lower (SSIM 0.85).
   - **Why it matters:** on autoplay the wrap shows a visible pop at the exact moment the loop should be seamless.
   - **Change:** end the final push at frame 0's exact camera (same scale and offset). Gate it with SSIM ≥ 0.97 between the first and last frames.
3. **27.0 to 28.5 s, credit 7726 and add the wow.**
   - **What I saw:** "To: 7726 FORWARD" has no credit of its own. The only credit in view is the A2 plate about the link. The treatment's planned A7 plate and "7726 = S-P-A-M" keypad line are missing.
   - **Change:** under the forward sheet, add a ≥ 36 px chip "FORWARD … TO 7726" · USPIS (A7 cut, ellipsis kept). Then, on "7726", flip four keypad keys under the digits, 7 PQRS / 7 PQRS / 2 ABC / 6 MNO, with S, P, A, M lit (4 keys of about 90 px each, left of x 900). It is self-evident from any keypad, nobody forgets it, and it is the most "send to Mom" fact in the film. This is the wow fix.
4. **18.8 to 22.3 s, the mid-curl link reads as a typo.**
   - **What I saw:** at 19.0 s the curling strip shows "usps-redeliver.exampe", with the "l" lost under the curl.
   - **Why it matters:** a pedant will screenshot it as a misspelled domain.
   - **Change:** curl only the strip's blank right margin (≤ 30 px past the final "e"), or hold the curl until "link" (24.9 s) and let the tear do all the work.
5. **7.19 to 10.6 s, the pace.**
   - **What I saw:** "It looks real, and this month you're expecting a box." takes 3.4 s, and the first check (DID YOU ASK?) doesn't arrive until 14.3 s.
   - **Change:** cut "and this month" (the brief's own cut, about 0.8 s) and pull every later line up. Target about 34.5 s.
6. **31.3 to 32.0 s, the iPhone "Report Spam" highlight.**
   - **What I saw:** when the iPhone lights, "Report Spam" gets a tan block behind it, offset so the "m" runs off the block. It reads as a smudge, not a tap.
   - **Change:** use a 4 px cream underline that grows left to right under the label in 0.2 s, or a pressed state (the label goes 10 % darker and scales to 0.96), matching the Android button.
7. **About 28.4 to 28.6 s, the empty fake bubble.**
   - **What I saw:** for a few frames the FAKE card shows a blank cream bubble with its text gone, while the forward sheet is still up.
   - **Change:** carry the bubble out whole (text included) on the paper arrow, or keep the text until the bubble leaves.
8. **30.0 to 32.4 s, the right rail.**
   - **What I saw:** the Android card's right edge is about x 929, 1 px inside the limit (LESSONS line 138 asks for measuring the rail every run).
   - **Change:** move both report cards 20 px left, or shrink them to 0.97.

## Generic or AI-made?
It doesn't look AI-made. The paper props, torn wipes, the torn-off link strip and the hand-set credits all read as made by hand. What still reads as template is the channel's own formula: a cream quote card, a coral stamp and a big-caps end question, in the same order as waterproof and stolendevice. The link tear is this film's own move; the 7726 keypad (fix 3) would give it a second one.
