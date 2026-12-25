# sellphone: packaging (Factory #55)

**Channel:** YouTube Shorts, Tech, explained only. TikTok is on hold.
**Film:** out/sellphone-vo.mp4, 33.47 s (r3 render), iPhone and Apple 109511 only, end card WHICH ONE?. **Series:** How tech works, part 38. **Playlist:** How tech works. **Altered content:** No. No AI tag anywhere.
**Jury:** r3 7.0 overall, Truth 9.0, verdict fix then post (out/jury-r3.md). None of the 9 fixes rewords a line; copy matches vo/script.json as of Dec 25. If a fix round rewords a line, re-check caption and description.

## YouTube
**Title:** Don't Delete Photos Before Selling Your iPhone 😱 (48 characters, limit 70)
Alternatives: Deleting Photos Before Selling Can Wipe iCloud 😱 · Erase Your Old iPhone, Don't Delete Photos 😱
Why this title: the researcher's pick. The everyday thing ("Delete Photos") sits in words 2-3, it carries the searched words "delete … before selling … iphone", it is a warning (the shape that did well for silentalarm), and it matches the spoken hook "Don't delete your photos before selling." 😱 because the stake is losing your photos. The condition "while you're signed in to iCloud" is in the first description line and on screen from 0.8 s.
Not used as main: "Deleting Photos Before Selling Can Wipe iCloud 😱" ("wipe iCloud" overclaims: Apple says the deleted items are removed, not the account). No "Apple warns" in the title: the hook is our advice drawn from Apple's page, not Apple's words (jury r3 Truth note).

**Slot:** 13:00 ET **Sat** Dec 26, 2026 = **18:00 UTC Sat Dec 26** (19:00 Stockholm Sat).
**Fallback:** 19:00 ET Sat Dec 26 = **00:00 UTC Sun Dec 27** (01:00 Stockholm Sun, so schedule it in Studio).
**Weekday note:** Dec 26, 2026 is a **Saturday**, not a Friday. The slot is kept as asked (Dec 26, 13:00 ET).
Why: the day after Christmas is when people set up the new iPhone and look up how to wipe the old one before selling, trading in or handing it down. deletephoto (#30, the nearest topic) went out Nov 10, well over a week ago.

Gate, run 2026-12-25:
```
$ python3 factory/repost.py check sellphone --channel tech --platform youtube --at "2026-12-26 18:00"
PASS  R1   no sellphone post within 7 days on tech/youtube
PASS  R6   0 posts already on 2026-12-26 ET on tech/youtube (max 3)
OK to schedule: sellphone on tech/youtube at 2026-12-26 18:00 UTC (Sat 13:00 ET)

$ python3 factory/repost.py check sellphone --channel tech --platform youtube --at "2026-12-27 00:00"
PASS  R6   0 posts already on 2026-12-26 ET on tech/youtube (max 3)
OK to schedule: sellphone on tech/youtube at 2026-12-27 00:00 UTC (Sat 19:00 ET)
```
Pick the time from YouTube Studio's dropdown and check the saved UTC time. Switch to and verify "Tech, explained" (not Delta) before uploading.

**Description** (1897 characters, no `<` or `>`, no URL, source as plain text):

Selling or trading in your old iPhone after Christmas? Don't start by deleting your photos. Apple says that while you're signed in to iCloud, deleting things by hand removes them from iCloud and your connected devices too.

Apple: “When you're signed in to iCloud with your Apple Account, manually deleting items permanently removes them. This includes contacts, calendars, reminders, documents, and photos from iCloud servers and all your connected devices.”

Apple's way, in Apple's order:
1. Back up. Apple: “Back up your device.”
2. Sign out. On iOS 26 or later: Settings › your name › Sign Out.
3. Erase. Apple: “Go back to the Settings app and tap General. Then tap Transfer or Reset [device] and tap Erase All Content and Settings.”

The part people worry about: Apple: “Your content won't delete from iCloud when you erase your device.”
And for the buyer: Apple: “When you erase your iPhone or iPad with Erase All Content and Settings, Find My [device] and Activation Lock turn off.”

Fine print: this covers iPhone and Apple's one page only; we make no claim about Android phones, carriers or trade-in programs. Apple's list has more steps than the three in the video, such as unpairing an Apple Watch and checking that recent changes have synced to iCloud before you sign out. Erasing doesn't put back anything that was never in iCloud, which is why backing up comes first. The voice leaves out Apple's word “permanently”; the quote above is Apple's exact sentence. The new iPhone for Christmas and the gift box are our example. The search bar and the Settings screens are re-created, and the phones, cloud and props are drawn by hand. Not affiliated with Apple.

Source (read Dec 24, 2026): Apple Support article 109511, “What to do before you sell, give away, or trade in your iPhone or iPad” (published December 17, 2026).

#techexplained #iphonetips #icloud

How tech works, part 38.

**Tags** (345 characters joined with ", ", limit 500):
what to delete before selling iphone, how to wipe iphone before selling, how to erase iphone before selling, does erasing iphone delete icloud photos, how to factory reset iphone before selling, what to remove when selling iphone, erase all content and settings, selling old iphone, trade in iphone, icloud photos, how tech works, tech explained

**Cover:** frame 0 ("Which one?" at 0.0 s). Frame 0 is the loop frame: WHICH ONE? over DELETE (photo stack and trash can, left) and ERASE (phone under the erase sheet, right). The jury calls it legible but flat as a still (r3 fix 8); if YouTube Studio's picker is used, the alternative is the hero frame at about 27.5-28.5 s (WON'T DELETE FROM iCLOUD stamp on the full cloud) in the r3 render. Never a frame from 16.0-16.5 s (act C opens with a full cloud, reads as deleted photos coming back) or 32.7-33.3 s (end card with ERASE highlighted), unless the fix round has changed them. Times are from the r3 render (33.47 s); re-check after fixes.

## Pinned comment (post right after the video goes live)
Apple's list also says to check that recent changes have synced to iCloud before you sign out. Are you selling your old iPhone, trading it in, or handing it down?

From Apple 109511 (A3, the sync check, paraphrased). The question invites a one-word reply (selling, trading in, handing down), and the likely follow-ups have ready replies below.

Pinning is off on Tech, explained since Dec 20, so post it as a plain comment after 18:00 UTC Dec 26 (or 00:00 UTC Dec 27 on the fallback) and pin it once pinning is back. Pending-comments key: `sellphone`.

Replies, ready to use:
- *Doesn't erasing the phone delete my iCloud photos?*: Apple's page says: “Your content won't delete from iCloud when you erase your device.” The risk Apple warns about is deleting items by hand while you're still signed in. Back up first, sign out, then Erase All Content and Settings.
- *Can't I get them back from Recently Deleted?*: This video only quotes Apple's selling page, which says that while you're signed in, manually deleting items “permanently removes them” from iCloud servers and all your connected devices. That page doesn't mention Recently Deleted, so we don't claim either way. The safe order is Apple's: back up, sign out, erase.
- *What about Sign Out But Don't Erase?*: On iOS 26 or later, Apple says signing out asks you to choose Erase this [Device] or Sign Out But Don't Erase. The video doesn't pick one for you. Either way, Apple's next step is Settings › General › Transfer or Reset [device] › Erase All Content and Settings.
- *Is that the whole list?*: No. Apple's list has more steps, such as unpairing an Apple Watch, checking that recent changes have synced to iCloud, and deregistering iMessage if you're leaving iPhone. The video shows the three that protect your photos: back up, sign out, erase.
- *Does this work for Samsung / Android?*: We only read Apple's iPhone page (article 109511). Check your phone maker's own page; we make no claim about other phones.
- *Is this real or computer-made?*: The phones, cloud and props are drawn by hand, the search bar and Settings screens are re-created, and every quote is from Apple Support article 109511 (read Dec 24, 2026). The narration is a text-to-speech voice reading our script; we won't pretend otherwise.

Answer guard: iPhone and Apple 109511 only; the deletion warning always carries "while you're signed in to iCloud"; never say erasing removes anything from iCloud; never call the three steps the full list; no Recently Deleted or 30-day claim either way; "connected devices", never "your new phone"; no Android, carrier or trade-in program claims.

## TikTok (on hold, ready for when it resumes)
**Title / search phrase:** What to delete before selling iPhone
**Caption:**
What to delete before selling your iPhone? Not your photos while you're signed in to iCloud.
Apple's way is three steps, and the last one leaves iCloud alone.
Are you selling your old iPhone, trading it in, or handing it down?

**Hashtags:** #techexplained #iphonetips #icloud #iphone #newiphone
**Keywords:** what to delete before selling iphone; how to wipe iphone before selling; does erasing iphone delete icloud photos; erase all content and settings; how to erase iphone before selling; how to factory reset iphone before selling; does resetting iphone delete icloud photos; what to remove when selling iphone
**Sound:** None: YouTube Shorts only, TikTok is on hold, and this film has no music by design (BRIEF). YouTube goes out with the film's own mix. tiktok_music_trending was not called this run, so no sound is named as trending. When TikTok resumes, out/sellphone-voice-only.mp4 is the cut to lay a US-trending sound under; pick it that week with tiktok_music_trending, never from this note.

## Two alternative hooks for an A/B repost
1. "Does erasing your iPhone delete iCloud photos?" Frame 0: ERASE = GONE? over the erase sheet half down the phone, the full cloud above. Title: "Erasing Your iPhone Won't Delete iCloud Photos 🤔". Leads with the exact searched fear ("does erasing iphone delete icloud photos") and pays off with A8 word for word; the hand-delete warning becomes the twist. Keep "erase" and "delete" as different props.
2. "Selling your old iPhone? Sign out first." Frame 0: SIGN OUT FIRST? over the dashed thread between phone and cloud. Title: "Sign Out Before You Sell Your iPhone 😱". Leads with the step that cuts the link; the A1 plate must carry "signed in to iCloud" by 3 s. Evergreen past the holidays (no Christmas line).

## US growth, after posting
1. **Reply to the first US commenters within the hour** with the ready replies above ("doesn't erasing delete my iCloud photos?" and "Recently Deleted?" are the likely first two). A first-hour reply is the cheapest signal we have while pinning is off.
2. **One US creator to stitch or duet:** when TikTok resumes, a US phone-trade-in or iPhone-tips creator who posts "what I do before selling my phone" is the fit; offer the DM frame (photos popping off the cloud and CONNECTED DEVICE, about 13.4-14.6 s in r3) as the stitch point. Pick the creator that week from TikTok search for "what to delete before selling iphone", not from this note.
3. **Promote boost:** not on YouTube (no small US Promote like TikTok's). The topic is seasonal: if it passes 500 views in 24 h, it is a fair candidate for a small US-targeted TikTok Promote when TikTok resumes, best in the week after a September iPhone launch or the next holiday season; outside those windows, not worth paying for.

## Disclosure
None in any copy, per Isac's rule of 2026-11-03: no AI tag, no voice or narration line, no AI hashtag. YouTube Altered content: No (hand-drawn paper iPhones, photo stack, trash can, iCloud cloud, erase sheet and gift box; no people, no real person's voice, no realistic footage, no real screenshot, no logo; the search bar and Settings screens are re-created and tagged). The fine print's hand-drawn/example/re-created/not-affiliated notes are picture and brand notes, not an AI disclosure. The 'Is this real or computer-made?' ready reply answers honestly only if a viewer asks. TikTok's is_aigc toggle per factory/TIKTOK-PLAYBOOK.md row 14, handled by the orchestrator when TikTok resumes.

## Claims check
Every quote is copied from BRIEF.md §3a (Apple 109511, Published Date December 17, 2026, read by curl Dec 24, 2026, HTTP 200), straight apostrophes as Apple prints them, footnote digits dropped: A1 (whole two sentences), A2 back up, A3 sync check (pinned comment, paraphrased), A4 iOS 26 sign-out path (paraphrased as a menu path; the sheet's two choices only in a ready reply, never picked for the viewer), A5 erase path (exact), A8 hero (exact), A9 Find My / Activation Lock (exact). The deletion warning always carries 'while you're signed in to iCloud'. Erase is never said to remove anything from iCloud. Three steps are never called the full list. No Recently Deleted or 30-day claim. No Android claim. 'Connected devices', never 'your new phone'. No '<' or '>' in the description (asserted), no URL (asserted), no 'AI' word (asserted).
