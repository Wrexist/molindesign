# deleteapp: packaging (Factory #53)

**Channel:** YouTube Shorts, Tech, explained (@techexplained.daily1) only. TikTok is on hold.
**Film:** out/deleteapp-vo.mp4, 34.5 s, subscriptions billed through Apple or Google Play only, end card STILL PAYING FOR IT?. **Series:** How tech works, part 36. **Playlist:** How tech works. **Altered content:** No. No AI tag anywhere.
**Jury:** r2 of this cut 7.0 overall, Truth 8.5, verdict fix then post (out/jury.md). None of the 10 fixes changes a spoken line; copy matches vo/script.json. If a fix round rewords a line, re-check caption and description.

## YouTube
**Title:** Deleting an App Won't Cancel Your Subscription 😮
Alternatives: Deleting the App Won't Cancel It 😱 · Still Paying for an App You Deleted? 😮
Not used: any title promising a refund, any title about website or carrier subscriptions (not read), anything implying the app bills you (the store does).

**Slot:** 13:00 ET **Tue** Dec 22, 2026 = **18:00 UTC Tue Dec 22** (19:00 Stockholm Tue).
**Fallback:** 19:00 ET **Tue** Dec 22 = **00:00 UTC Wed Dec 23** (01:00 Stockholm Wed, so schedule it in Studio).
Why: a day after silentalarm (Mon Dec 21 13:00 ET); a weekday lunch break is when people open their phone and check a charge, and 13:00 ET is the YouTube slot that served our phone-myth Shorts (deletephoto 757 in 12 h). The jury says fix then post; if the fix round misses 18:00 UTC, use the fallback.

Gate, run 2026-12-22 09:26 UTC:
```
$ python3 factory/repost.py check deleteapp --channel tech --platform youtube --at "2026-12-22 18:00"
PASS  R1   no deleteapp post within 7 days on tech/youtube
PASS  R6   0 posts already on 2026-12-22 ET on tech/youtube (max 3)
OK to schedule: deleteapp on tech/youtube at 2026-12-22 18:00 UTC (Tue 13:00 ET)

$ python3 factory/repost.py check deleteapp --channel tech --platform youtube --at "2026-12-23 00:00"
PASS  R1   no deleteapp post within 7 days on tech/youtube
PASS  R6   0 posts already on 2026-12-22 ET on tech/youtube (max 3)
OK to schedule: deleteapp on tech/youtube at 2026-12-23 00:00 UTC (Tue 19:00 ET)
```
Pick the time from YouTube Studio's dropdown and check the saved UTC time. Switch to and verify "Tech, explained" (not Delta) before uploading.

**Description** (2281 characters, no `<` or `>`, no URL, sources as plain text; menu paths with commas):

Does deleting an app cancel the subscription? No. Apple and Google both say so on their own help pages.

Apple: "If you delete an app, it doesn’t automatically cancel in-app subscriptions."
Google Play: "Important: When you uninstall the app, your subscription won't cancel."
Google also says Google Play subscriptions are charged "at the beginning of each billing cycle according to your subscription terms (for example, weekly, annually, or another period), unless you unsubscribe."

How to cancel on iPhone (Apple's steps): open Settings, tap your name, tap Subscriptions, tap the subscription, then tap Cancel Subscription. You might need to scroll down to find the button. Apple: "If there is no Cancel button or you see an expiration message in red text, the subscription is already canceled."

How to cancel on Android (Google's steps): open Google Play, go to subscriptions, select the subscription, then tap Cancel subscription. Google: "When you cancel a subscription you’ll still be able to use your subscription for the time you’ve already paid."

Free trial on iPhone? Apple: "If you signed up for a trial subscription and you don't want to renew it, cancel it at least 24 hours before the trial ends."

Fine print: this covers subscriptions billed through Apple (the App Store) or Google Play only. If you can't find a subscription there, Apple says you might've bought it from another company: check your bank or credit card statement and contact the company that bills you. We make no claim about subscriptions paid on a company's website, through your carrier or elsewhere. Canceling stops future charges; it isn't a refund. "You keep what you already paid for" is Google's sentence; the Apple page we read doesn't say it. The $9.99-a-month photo app in the video is our example, not a real app. The card, trash can and phones are drawn by hand; the phone screens are re-created, not screenshots. Not affiliated with Apple or Google.

Sources (read Dec 22, 2026): Apple Support, "Delete apps on your iPhone or iPad" (article 101550); Apple Support, "Cancel a subscription from Apple" (article 118428); Google Play Help, "Cancel, pause, or change a subscription on Google Play" (article 7018481).

#techexplained #subscriptions #iphonetips

How tech works, part 36.

**Tags** (406 characters joined with ", "; cap 480): does deleting an app cancel the subscription, does uninstalling an app cancel the subscription, does deleting an app cancel the free trial, does deleting an app cancel the subscription iphone, how to cancel subscription iphone, cancel subscription google play, how to cancel app subscriptions, deleted app still charging me, cancel free trial iphone, app store subscriptions, how tech works, tech explained

## Pinned comment (post right after the video goes live)
Free trial tip from Apple: if you signed up for a trial on iPhone and don't want to pay, cancel it at least 24 hours before the trial ends. How many subscriptions did you find in that list that you forgot about?

From Apple 118428 ("Cancel a subscription from Apple"), read by curl Dec 22, 2026: "If you signed up for a trial subscription and you don't want to renew it, cancel it at least 24 hours before the trial ends." Apple only; don't extend it to Google Play in replies.

Pinning is off on Tech, explained since Dec 20 (advanced features need re-verification), so post it as a plain comment after 18:00 UTC Dec 22 (or 00:00 UTC Dec 23 on the fallback) and pin it once pinning is back. Pending-comments key: `deleteapp`.

Replies, ready to use:
- *I deleted it, so why am I still charged?*: That's what both pages say: deleting the app doesn't cancel the subscription. Apple: "If you delete an app, it doesn’t automatically cancel in-app subscriptions." Google Play: "When you uninstall the app, your subscription won't cancel." Cancel it in Settings, your name, Subscriptions (iPhone) or Google Play, subscriptions (Android).
- *It's not in my Subscriptions list*: Apple says you might've bought it from another company: check your bank or credit card statement to see who bills you, and contact that company to cancel. Our video only covers subscriptions billed through Apple or Google Play.
- *What about Netflix / Spotify / subscriptions I pay on the website?*: We only read Apple's and Google Play's pages, which cover subscriptions they bill. If you pay a company directly, cancel with that company; we're not making any claim about how each one works.
- *Do I get a refund when I cancel?*: Canceling stops future charges. Google says you keep using it for the time you already paid; its page also says past subscriptions "can’t be refunded, with some exceptions." We didn't cover refunds in the video.
- *My app got removed from the Play Store, do I still pay?*: Google's page has a separate tip for that: "If you have a subscription with an app and the app gets removed from Google Play, your future subscription will be canceled." That's the app leaving the store, not you deleting it.
- *Is there a Cancel button? I only see an expiration date*: Apple: "If there is no Cancel button or you see an expiration message in red text, the subscription is already canceled."
- *Is this real or computer-made?*: The card, trash can and phones are paper props we made by hand, the phone screens are re-created, and every quote is from Apple Support 101550 and 118428 and Google Play Help 7018481 (read Dec 22, 2026). The narration is a text-to-speech voice reading our script; we won't pretend otherwise.

Answer guard: only subscriptions billed through Apple or Google Play; "you keep what you paid for" is Google's sentence, never Apple's; canceling is never a refund; no claims about website, carrier or bank-card subscriptions or any named service.

## TikTok (on hold, ready for when it resumes)
**Title / search phrase:** Does deleting an app cancel the subscription?
**Caption:**
Does deleting an app cancel the subscription? Apple and Google both say no.
The bill lives in the store, so that's where you stop it: two steps, iPhone and Android.
Still paying for an app you deleted?

**Hashtags:** #techexplained #subscriptions #iphonetips #androidtips #googleplay
**Keywords:** does deleting an app cancel the subscription; does uninstalling an app cancel the subscription; does deleting an app cancel the subscription iphone; will deleting an app cancel the subscription; does deleting an app cancel the free trial; how to cancel subscription iphone; cancel subscription google play; deleted app still charging me
**Cover:** "Still paying for it?" at 0.0 s. Frame 0 is the loop frame: the paper credit card with the receipt tape printing and the PHOTO APP icon on its string, headline STILL PAYING FOR IT? plus the SUBSCRIPTION tag. If YouTube Studio's picker is used, the alternative is the hero frame at about 18.2-19.2 s (DELETED ≠ CANCELED stamp over the trash can, Apple and Google sentences, $9.99 · EXAMPLE rows) once jury fix 3 lands; before that the card is covered by the plates, so stay on frame 0. Never a frame where the stamp sits on the end card (jury fix 1).
**Sound:** None: YouTube Shorts only, TikTok is on hold, and this film has no music by design (BRIEF). YouTube goes out with the film's own mix. tiktok_music_trending was not called this run, so no sound is named as trending. When TikTok resumes, out/deleteapp-voice-only.mp4 is the cut to lay a US-trending sound under; pick it that week with tiktok_music_trending, never from this note.

## Two alternative hooks for an A/B repost
1. "Still paying for an app you deleted?" Frame 0: STILL PAYING FOR IT? stays; title alternative "Still Paying for an App You Deleted? 😮". Leads with the test (the end line) and loops into "Deleting the app won't cancel it."
2. "Your free trial doesn't end when you delete the app." Frame 0: TRIAL STILL RUNNING? over the card; title "Deleting an App Won't End Your Free Trial 😮" (targets "does deleting an app cancel the free trial"). Needs a re-cut: the payoff must be Apple's 24-hour rule, scoped iPhone · APPLE, and the deletion claim must stay Apple's and Google's subscription sentences (neither page says "free trial" in the delete sentence, so say "trial subscription" and source it).

## US growth, after posting
1. **Reply to the first US commenters within the hour** with the ready replies above ("it's not in my list" and Netflix/Spotify-style questions are likely: answer with Apple's "another company" guidance and our scope). A reply in the first hour is the cheapest signal we have while pinning is off.
2. **One US creator to stitch or duet:** when TikTok resumes, a US personal-finance or money-saving creator who posts "cancel these subscriptions" videos is the fit (money stake, wider than phone tips); offer the DELETED ≠ CANCELED frame as the stitch point. Pick the creator that week from TikTok search for "cancel subscriptions", not from this note.
3. **Promote boost:** not yet. The jury verdict is fix then post, and YouTube Shorts has no small US Promote button like TikTok's. If it passes 500 views in 24 h on YouTube, it is a strong candidate for a small US-targeted TikTok Promote when TikTok resumes (evergreen, every phone owner, money stake, no date in the voice; January, after holiday free trials, is the best window).

## Disclosure
None in any copy, per Isac's rule of 2026-11-03: no AI tag, no voice or narration line, no AI hashtag. YouTube Altered content: No (hand-made paper card, receipt tape, trash can, phones and labels; no people, no real person's voice, no realistic footage, no real screenshot, no logo; phone screens re-created and tagged). The fine print's hand-made/example/re-created/not-affiliated notes are picture and brand notes, not an AI disclosure. The 'Is this AI?' ready reply answers honestly only if a viewer asks. TikTok's is_aigc toggle per factory/TIKTOK-PLAYBOOK.md row 14, handled by the orchestrator when TikTok resumes.
