# smokealarm: packaging (Factory #70)

**Channel:** YouTube Shorts, Tech, explained (@techexplained.daily1) only. TikTok is on hold.
**Film:** out/smokealarm-vo.mp4, 31.63 s (r1 render; the stake revoice adds about 0.8 s), home smoke alarms only, end card STILL GOOD?. **Series:** How tech works, part 39. **Playlist:** How tech works. **Altered content:** No. No AI tag anywhere.
**Jury:** r1 7.0 overall, Truth 9.0, gate PASS, verdict fix then post (out/jury-r1.md). Fix 5 revoices the stake to "When one goes off, you may have less than two minutes to get out."; this copy follows that line. vo/script.json still had the old stake when this was written, so if the fix round words it differently, re-check the description's "Why it matters" line.

## YouTube
**Title:** Your Smoke Alarm Expires. Check the Back 😱 (42 characters, limit 70)
Alternatives: Your Smoke Alarm Has a Date on the Back 😱 · Your Smoke Alarm Test Button Mostly Checks the Horn 🤔
Why this title: the researcher's pick. The everyday thing in the first three words, a consequence verb ("Expires", First Alert's own verb), and the action the film turns on ("So flip it over."). It matches the spoken hook "Your smoke alarm expires." and the main search phrase "do smoke alarms expire". No "expiration date": First Alert says many alarms don't print one, only a manufacture date. "Back" is where Kidde and First Alert say to look (First Alert adds "or side"; the description says so). Not used: "stops working" or "dies" (no source says that).

**Slot:** 13:00 ET **Sun** Dec 27, 2026 = **18:00 UTC** (19:00 Stockholm).
Why: Sunday early afternoon is home-chores time, and the week between Christmas and New Year is when people are home doing house checks; one day after sellphone.

Gate, run 2026-12-27:
```
$ python3 factory/repost.py check smokealarm --channel tech --platform youtube --at "2026-12-27 18:00"
PASS  R1   no smokealarm post within 7 days on tech/youtube
PASS  R6   0 posts already on 2026-12-27 ET on tech/youtube (max 3)
OK to schedule: smokealarm on tech/youtube at 2026-12-27 18:00 UTC (Sun 13:00 ET)
```
Pick the time from YouTube Studio's dropdown and check the saved UTC time. Switch to and verify "Tech, explained" (not Delta) before uploading.

**Description** (2134 characters, no `<` or `>`, no URL, sources as plain text):

Your smoke alarm has a date on it, and it's not the day you put it up. The U.S. Fire Administration says smoke alarms need to be replaced 10 years from the date they were made. A fresh battery and a passing test beep don't change that.

Why it matters. USFA: “When you hear a smoke alarm, you may have less than 2 minutes to get everyone outside and safe.”

What the test button checks. First Alert: “The test button mainly confirms that the unit has power and can sound the horn.” And: “Replacing the battery helps keep the alarm powered, but it does not reset the age of the smoke sensor.” Keep testing anyway. USFA: “Test the alarm monthly.”

How to check yours:
1. Take the alarm down and flip it over. First Alert says the manufacture date “is usually printed on the back or side label of the unit.” Kidde: “check the back of the alarm for the manufactured date.”
2. Add 10 years to that date. USFA: “Age matters when it comes to smoke alarms. They need to be replaced 10 years from the manufacture date.”
3. Count from the date it was made, not the day you moved in or put it up.

Fine print: this covers home smoke alarms only. Many alarms print a manufacture date rather than a separate “expiration date” (First Alert). Sealed alarms with a 10-year lithium battery: USFA says replace those “according to the manufacturer's instructions.” Carbon monoxide and combination alarms are not covered here; Kidde gives those 7 to 10 years. We make no claim that an old alarm stops working or about what a chirp means; check your alarm's own manual. The 2015 alarm and the battery routine are our example. The search bar is re-created, and the alarm, battery and calendar are drawn by hand. First Alert and Kidde make and sell smoke alarms; we are not affiliated with either, or with the U.S. Fire Administration.

Sources (read Dec 27, 2026):
U.S. Fire Administration (FEMA), “Smoke alarms” (page last reviewed Oct. 13, 2026)
First Alert, “Do Smoke Alarms Expire? Date Guide & 10-Year Replacement” (product support page)
Kidde, “Alarms replacement time” (support page)

#techexplained #smokealarm #homesafety

How tech works, part 39.

**Tags** (329 characters joined with ", ", limit 500):
do smoke alarms expire, smoke detector expiration date, do smoke alarms expire after 10 years, smoke alarm date on back, smoke alarm date of manufacture, smoke detector expiration date location, replace smoke alarm every 10 years, how old is my smoke detector, smoke alarm test button, home safety, how tech works, tech explained

**Cover:** frame 0 ("Still good?" at 0.0 s). Frame 0 is the loop frame: the back of the alarm, label 2015, STILL GOOD?, tag EXAMPLE (4 words). Jury r1 fix 6 says it reads as a lid or a clock at small size; if the fix round adds the vent-slot rim and LED, frame 0 stays the cover. If YouTube Studio's picker is used instead, take the hero hold (REPLACE AT 10 YEARS stamp with 2015 → 2025 and the SEALED line), about 28.6-29.8 s in r1; the stake revoice (+3 words) shifts every later time by about 0.8 s, so re-check after the fix render. Never the cut-away mid-peel (about 12.4-13.3 s r1, the ✓ half-drawn reads as a fail) or the stake beat (2.1-5.4 s, the draining ring).

## Comment to post after it goes live
USFA also says a smoke alarm with a dead or missing battery is the same as having no smoke alarm at all. Did you flip yours over? What year is on the label?

From USFA (U7, paraphrased and credited) plus a question with a one-word answer (a year). Pinning is off on Tech, explained since Dec 20, so post it as a plain comment once the video is live (after 18:00 UTC Dec 27) and pin it when pinning is back. Pending-comments key: `smokealarm`.

Replies, ready to use:
- *Mine still works fine, why replace it?*: The test button mainly confirms power and the horn (First Alert's words). It doesn't prove the sensor works like new. That's why USFA's rule is by age: replace it 10 years from the manufacture date, and keep testing monthly until then.
- *Mine has no date / I can't find it.*: First Alert says the manufacture date is usually on the back or side label; Kidde says check the back. If there's truly no date you can read, check the maker's manual or support page. We don't guess at coded dates.
- *Mine is a sealed 10-year alarm.*: USFA says replace those according to the manufacturer's instructions, so follow what the maker prints. The video's 10-year line is USFA's rule for regular smoke alarms.
- *What about carbon monoxide or combo alarms?*: Not in this video. Kidde gives carbon monoxide and combination alarms 7 to 10 years, so check that one's own label and manual.
- *What does the chirp mean?*: We didn't read a maker's manual for a specific model, so we won't guess. Your alarm's manual says what its chirps mean.
- *10 years from install or from the date it was made?*: From the date it was made. USFA: replaced 10 years from the manufacture date. An alarm can sit in a box or a store before it goes up.
- *Is this real or computer-made?*: The alarm, battery and calendar are drawn by hand, the search bar is re-created, and every quote is from USFA, First Alert or Kidde (read Dec 27, 2026). The narration is a text-to-speech voice reading our script; we won't pretend otherwise.

Answer guard: home smoke alarms only; USFA's 10 years counts from the manufacture date, never install; never say an old alarm stops working, never give a failure rate or say what a chirp means; sealed 10-year alarms follow the maker; CO and combination alarms are Kidde's 7 to 10 years, not this video; First Alert and Kidde are named as the makers they are.

## TikTok (on hold, ready for when it resumes)
**Title / search phrase:** Do smoke alarms expire
**Caption:**
Do smoke alarms expire? Yours has a date on the back.
A new battery and a test beep don't reset it. Here's the 10-year rule.
What year is printed on yours?

**Hashtags:** #techexplained #smokealarm #smokedetector #homesafety #firesafety
**Keywords:** do smoke alarms expire; smoke detector expiration date; smoke alarm date on back; do smoke alarms expire after 10 years; smoke alarm date of manufacture; smoke detector expiration date location; replace smoke alarm every 10 years; smoke detector expired beeping
**Sound:** None: YouTube Shorts only, TikTok is on hold, and this film has no music by design (BRIEF). YouTube goes out with the film's own mix. tiktok_music_trending was not called this run, so no sound is named as trending. When TikTok resumes, out/smokealarm-voice-only.mp4 is the cut to lay a US-trending sound under; pick it that week with tiktok_music_trending.

## Two alternative hooks for an A/B repost
1. "Your test button mostly checks the horn." Frame 0: the cut-away with POWER and HORN lit and the sensor dark with a ?, chip JUST THE HORN?. Title: "Your Smoke Alarm Test Button Mostly Checks the Horn 🤔". Leads with the send-to-dad beat; "First Alert says" must be in the voice by 2 s and the STILL TEST MONTHLY · USFA chip on from frame 1, so it never reads as "testing is useless".
2. "A new battery doesn't make it new." Frame 0: a fresh 9-volt beside the label 2015 · EXAMPLE, chip NEW BATTERY = NEW ALARM?. Title: "New Battery, Same Old Smoke Alarm 😱". Leads with the routine people trust (F10); the 10-year rule is the payoff. Evergreen for daylight-saving weekends (March and November), when people change batteries.

## US growth, after posting
1. **Reply to the first US commenters within the hour** with the ready replies above ("mine still works" and "can't find a date" are the likely first two). With pinning off, a first-hour reply is the cheapest signal we have.
2. **One US creator to stitch or duet:** when TikTok resumes, a US home-maintenance or firefighter-safety creator (a fire department's own account fits best) who posts "check your smoke alarm" reminders; offer the POWER/HORN cut-away (about 13-15 s r1) as the stitch point. Pick the creator that week from TikTok search for "do smoke alarms expire", not from this note.
3. **Promote boost:** not on YouTube (no small US Promote like TikTok's). Worth a small US-targeted TikTok Promote when TikTok resumes if it clears 500 views in 24 h, timed to a daylight-saving weekend (Mar 14 or Nov 7, 2027), when US fire departments push "change your clocks, check your alarms"; outside those weekends, not worth paying for.

## Disclosure
None in any copy, per Isac's rule of 2026-11-03: no AI tag, no voice or narration line, no AI hashtag. YouTube Altered content: No (hand-drawn paper smoke alarm, 9-volt battery, cut-away, calendar and stamps; no people, no real person's voice, no realistic footage, no real product, no logo; the search bar is re-created and tagged). The fine print's hand-drawn/example/re-created/not-affiliated notes are picture and brand notes, not an AI disclosure. The 'Is this real or computer-made?' ready reply answers honestly only if a viewer asks. TikTok's is_aigc toggle per factory/TIKTOK-PLAYBOOK.md row 14 when TikTok resumes.

## Claims check
Quotes copied from BRIEF.md §3a (read by curl Dec 27, 2026, HTTP 200): U1 (exact), U3 (exact, full sentence), U4 'Test the alarm monthly.' (exact), U5 sealed-alarm clause (exact), U7 (pinned comment, paraphrased with 'USFA also says'), F8 (exact), F10 (exact), F11 clause (exact), F 'expiration date' point (paraphrased, credited), K13 clause 'check the back of the alarm for the manufactured date' (exact; the cut avoids Kidde's mixed apostrophes). Kidde's 7-10 years for CO/combination alarms from BRIEF §5.6. First Alert and Kidde named as makers. No 'stops working', no failure rate, no degradation claim, no chirp meaning. 10 years counted from the manufacture date, never install. Stake copy uses USFA's full sentence, matching the revoiced line 'When one goes off, you may have less than two minutes to get out.' (jury r1 fix 5). No '<' or '>' in the description (asserted), no URL (asserted; clickable links are off since Dec 20 anyway), no 'AI' word (asserted).
