# silentalarm: packaging (Factory #52)

**Channel:** YouTube Shorts, Tech, explained only. TikTok is on hold.
**Film:** out/silentalarm-vo.mp4, 34.3 s, iPhone Clock alarms only, end card SET TO NONE?. **Series:** How tech works, part 35. **Playlist:** How tech works. **Altered content:** No. No AI tag anywhere.
**Jury:** r1 of this cut 7.5 overall, Truth 8.5, verdict fix then post (out/jury.md). None of the 10 fixes changes a spoken line; copy matches vo/script.json. If a fix round rewords a line, re-check caption and description.

## YouTube
**Title:** Silent Mode Won't Stop Your Alarm 😮
Alternatives: Your Alarm Still Rings on Silent 😮 · Why Your iPhone Alarm Only Vibrates 🤔
Not used: any title naming Android, Samsung or Apple Watch (not read), any title promising why an alarm failed (Apple gives a check, not a cause), anything implying volume doesn't matter.

**Slot:** 13:00 ET **Mon** Dec 21, 2026 = **18:00 UTC Mon Dec 21** (19:00 Stockholm Mon).
**Fallback:** 19:00 ET **Mon** Dec 21 = **00:00 UTC Tue Dec 22** (01:00 Stockholm Tue, so schedule it in Studio).
Why: a day after lowpowermode (Sun Dec 20 13:00 ET); a weekday lunch break is when people fix the phone setting that bothered them that morning, and 13:00 ET is the YouTube slot that served our phone-myth Shorts (deletephoto 757 in 12 h).

Gate, run 2026-12-21:
```
$ python3 factory/repost.py check silentalarm --channel tech --platform youtube --at "2026-12-21 18:00"
PASS  R1   no silentalarm post within 7 days on tech/youtube
PASS  R6   0 posts already on 2026-12-21 ET on tech/youtube (max 3)
OK to schedule: silentalarm on tech/youtube at 2026-12-21 18:00 UTC (Mon 13:00 ET)

$ python3 factory/repost.py check silentalarm --channel tech --platform youtube --at "2026-12-22 00:00"
PASS  R1   no silentalarm post within 7 days on tech/youtube
PASS  R6   0 posts already on 2026-12-21 ET on tech/youtube (max 3)
OK to schedule: silentalarm on tech/youtube at 2026-12-22 00:00 UTC (Mon 19:00 ET)
```
Pick the time from YouTube Studio's dropdown and check the saved UTC time. Switch to and verify "Tech, explained" (not Delta) before uploading.

**Description** (1841 characters, no `<` or `>`, no URL; menu paths with commas):

Does silent mode stop your alarm on iPhone? No. Apple's support page: "Do Not Disturb, the Ring/Silent switch, and Silent mode don't affect the alarm sound." And: "If you use the Ring/Silent switch or Action button to turn on Silent mode or turn on Do Not Disturb, the alarm still sounds."

If your alarm only vibrates. Apple: "If your alarm only vibrates, make sure that your alarm sound isn't set to None." Apple's steps: open the Clock app, tap the Alarms tab, then tap Edit. Tap the alarm, then tap Sound and choose a sound. In short: Clock, Alarms, Edit, tap the alarm, Sound.

If your alarm is too quiet. Apple: "Set the volume on your iPhone. If your alarm volume is too low or too loud, press the volume up or volume down button to adjust it." Or in the Settings app: Sounds & Haptics, then drag the slider under Ringtone and Alerts. In iOS 27, Apple adds a separate alarm volume: Settings, Sounds & Haptics, under Alarms and Timers turn off Match Ringtone Volume, then set your alarm volume.

Fine print: silent mode doesn't change the alarm sound, but volume still matters, so check both. Apple lists "Sound isn't set to None" as its check for an alarm that only vibrates; the page doesn't say it's the only cause. The 6:30 AM alarm in the video is our example. This covers alarms in the iPhone Clock app only; we didn't read anything about Android, Samsung, Apple Watch or third-party alarm apps, so we make no claim about them. The clock, phone and switch are drawn by hand; the Clock app screens are re-created, not screenshots. Not affiliated with Apple.

Source (read Dec 21, 2026):
Apple Support article 118444, "How to set and change alarms on your iPhone" (Published Date: November 30, 2026). Search "Apple support 118444" to find it.

#techexplained #iphone #iphonealarm

How tech works, part 35.

**Tags** (386 characters joined with ", "; cap 480): does silent mode stop alarms, does silent mode turn off alarms, does silent mode mute alarms, will my alarm go off on silent iphone, will my alarm go off on silent and do not disturb, does do not disturb turn off alarms, iphone alarm only vibrates, iphone alarm only vibrates no sound, silent mode alarm iphone, iphone alarm sound none, silent mode alarm, how tech works, tech explained

## Pinned comment (post right after the video goes live)
Bonus from the same Apple page: if headphones are connected, your alarm doesn't only play in your ears. It also plays through your iPhone's built-in speaker. Did you know that, or have you been counting on earbuds to keep it quiet?

From Apple 118444, read by curl Dec 21, 2026: "If you connect headphones to your iPhone, the alarm plays at a set volume through the built-in speakers on your iPhone as well as wired and wireless headphones."

Pinning is off on Tech, explained since Dec 20 (advanced features need re-verification), so post it as a plain comment after 18:00 UTC Dec 21 (or 00:00 UTC Dec 22 on the fallback) and pin it once pinning is back. Pending-comments key: `silentalarm`.

Replies, ready to use:
- *Mine didn't go off at all / it was silent*: Apple's checklist for an alarm that "doesn't sound or is too quiet": set the volume (volume buttons, or Settings, Sounds & Haptics, the slider under Ringtone and Alerts), and make sure the alarm's Sound isn't set to None. The same page also says manually changing your iPhone's time to change app behavior "isn't recommended and can affect alarms."
- *What about Android / Samsung?*: This one is iPhone only: we read Apple's page, not Google's or Samsung's, so we're not saying anything about Android.
- *What about Apple Watch?*: Apple's page we read covers the iPhone Clock app, so we don't claim anything about Apple Watch.
- *Mine only vibrates on the charger stand at night*: Apple's page mentions StandBy: "When you use StandBy, haptics for your alarms are disabled." That's about vibration, not sound; for an alarm that only vibrates, Apple's check is still that its Sound isn't set to None.
- *Can the alarm be quieter than my ringer?*: In iOS 27, yes, per Apple: Settings, Sounds & Haptics, under Alarms and Timers turn off Match Ringtone Volume, then set your alarm volume.
- *Does this work for alarm apps like Alarmy?*: Apple's page covers the Clock app's alarms only, so we can't say how third-party alarm apps behave on silent.
- *Is this AI?*: The clock, phone and switch are paper props we made by hand, and every quote is from Apple Support article 118444 (read Dec 21, 2026). The narration is a text-to-speech voice reading our script; we won't pretend otherwise.

Answer guard: never say volume doesn't matter; None is Apple's check for vibrate-only, never "the cause"; no Android, Samsung, Apple Watch, third-party app or phone-off claims.

## TikTok (on hold, ready for when it resumes)
**Title / search phrase:** Does silent mode stop alarms on iPhone?
**Caption:**
Does silent mode stop alarms? Apple says no: silent mode and Do Not Disturb don't affect the alarm sound.
So why do some alarms only buzz? Apple's check is one setting in the Clock app.
Is your alarm's sound set to None?

**Hashtags:** #techexplained #iphone #iphonetips #iphonealarm #silentmode
**Keywords:** does silent mode stop alarms; does silent mode turn off alarms; will my alarm go off on silent iphone; will my alarm go off on silent and do not disturb; does do not disturb turn off alarms; iphone alarm only vibrates; iphone alarm only vibrates no sound; silent mode alarm iphone
**Cover:** "Is yours on silent?" at 0.0 s. Frame 0 is the loop frame: the paper alarm clock ringing next to the phone with its switch on SILENT, headline IS YOURS ON SILENT? (the only words on frame 0). If YouTube Studio's picker is used, the alternative is the screenshot frame at about 19.5-21 s (the re-created edit sheet, Sound row NONE ringed, stamp SOUND ≠ NONE · APPLE, RE-CREATED tag visible). Never a frame of the buzzing clock alone (it reads as 'silent mode broke my alarm').
**Sound:** None: YouTube Shorts only, TikTok is on hold, and this film has no music by design (BRIEF). YouTube goes out with the film's own mix. tiktok_music_trending was not called this run, so no sound is named as trending. When TikTok resumes, out/silentalarm-voice-only.mp4 is the cut to lay a US-trending sound under; pick it that week with tiktok_music_trending, never from this note.

## Two alternative hooks for an A/B repost
1. "Your iPhone alarm ignores silent mode." Frame 0: IS YOURS ON SILENT? stays; title alternative "Your Alarm Still Rings on Silent 😮". Leads with the relief instead of the myth.
2. "Does your alarm only buzz?" Frame 0: ONLY BUZZES? over the sideways-buzzing clock; title "Why Your iPhone Alarm Only Vibrates 🤔" (targets "iphone alarm only vibrates no sound"). Pays off with Apple's None check; must keep "Apple's check", never "the reason".

## US growth, after posting
1. **Reply to the first US commenters within the hour** with the ready replies above (Android and Apple Watch questions are likely: answer "iPhone only, we read Apple's page"). A reply in the first hour is the cheapest signal we have while pinning is off.
2. **One US creator to stitch or duet:** when TikTok resumes, an iPhone-tips creator who posts settings checks (the kind who does "settings you should turn off" lists) is the fit; offer the Sound-row screenshot frame as the stitch point. Pick the creator that week from TikTok search for "iphone alarm", not from this note.
3. **Promote boost:** not yet. The jury verdict is fix then post, and YouTube Shorts has no small US Promote button like TikTok's. If it passes 500 views in 24 h on YouTube, it is the best candidate for a small US-targeted TikTok Promote when TikTok resumes (evergreen, every iPhone owner, no date in the voice).

## Disclosure
None in any copy, per Isac's rule of 2026-11-03: no AI tag, no voice or narration line, no AI hashtag. YouTube Altered content: No (hand-made paper clock, phone, switch and labels; no people, no real person's voice, no realistic footage, no real screenshot, no logo; UI screens re-created and tagged). The fine print's hand-made/example/re-created/not-affiliated notes are picture and brand notes, not an AI disclosure. The 'Is this AI?' ready reply answers honestly only if a viewer asks. TikTok's is_aigc toggle per factory/TIKTOK-PLAYBOOK.md row 14, handled by the orchestrator when TikTok resumes.
