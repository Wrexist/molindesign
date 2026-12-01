# photolocation: packaging (Factory #46)

**Channel:** YouTube Shorts, Tech, explained (@techexplained.daily1) only. TikTok is on hold.
**Film:** out/photolocation-vo.mp4, 36.37 s. **Series:** How tech works, part 29. **Altered content:** No. No AI tag anywhere.
**Jury:** passed, 7.6 overall, Truth 8.5.

## YouTube
**Title:** Your Photos Show Where You Took Them 😱
Alternatives: Your Photo Knows Where You Were 😱 · Can People See Where Your Photo Was Taken? 🤔
Rejected: "Your Photos Know Where You Live 😳". A photo stores where it was taken, which is home only if you took it there; the film keeps home inside a RE-CREATED · EXAMPLE, so that title would overclaim. 😳 is also outside the house emoji set (🤔 😮 😱).

**Slot:** 13:00 ET Thu Dec 3, 2026 = **18:00 UTC Thu Dec 3** (19:00 Stockholm).
**Fallback:** 19:00 ET Thu Dec 3 = **00:00 UTC Fri Dec 4** (01:00 Stockholm Fri).
Why: 24 h after deliverytext (Dec 2 18:00 UTC), no other post that ET day; lunchtime is when people scroll and send photos, in holiday-photo season.

Gate, run 2026-12-01:
```
$ python3 factory/repost.py check photolocation --channel tech --platform youtube --at "2026-12-03 18:00"
PASS  R1   no photolocation post within 7 days on tech/youtube
PASS  R6   0 posts already on 2026-12-03 ET on tech/youtube (max 3)
OK to schedule: photolocation on tech/youtube at 2026-12-03 18:00 UTC (Thu 13:00 ET)

$ python3 factory/repost.py check photolocation --channel tech --platform youtube --at "2026-12-04 00:00"
PASS  R1   no photolocation post within 7 days on tech/youtube
PASS  R6   0 posts already on 2026-12-03 ET on tech/youtube (max 3)
OK to schedule: photolocation on tech/youtube at 2026-12-04 00:00 UTC (Thu 19:00 ET)
```
Pick the time from YouTube Studio's dropdown and check the saved UTC time.

**Description:**

Do your photos show where you took them? If your camera saves your location, yes: it's in the photo file, it shows in your Photos app, and it can go along when you send the photo.

1. In the photo. Google Photos Help: "Your photo may have a location if your device's camera saves your location with the photo, or if you manually add a location to a photo." Apple calls it "embedded location information (GPS data)."

2. Shown in the app. Apple's iPhone User Guide: "Open a photo, then swipe up or tap" the info button, and you'll see "Where the photo or video was taken." In Google Photos, tap Info.

3. Sent with it. Apple: "Sharing a photo or video includes sharing its associated metadata, such as date and time, location, device, and captions." Google Photos is different by path:
- Google Photos conversations: "When you add photos to a new conversation you create, it won't include location details. Location sharing is turned off by default." (Google adds: "If you started a conversation before August 18, 2021," those photos "will show their locations unless you previously turned off location sharing for that conversation.")
- Download and email: Google says this "doesn't affect photos or videos you share outside of Google Photos, such as when you download and email them to someone. In this case, the original location your device saved shows without any edits you made in Google Photos."
The puppy photo in the video is our example; we don't say how any other app handles it.

Can't remove? In Google Photos, for locations the camera added: "If a location was automatically added by your camera, you can't update or remove the location in Google Photos." That's Google Photos only. On iPhone, Apple's guide says you can "tap Adjust to edit the location."

So stop it at the camera. This controls new photos; it doesn't change photos you already took.
- iPhone: Settings › Privacy & Security › Location Services › Camera › Never. (Apple's guide: go to Settings › Privacy & Security › Location Services, then tap the app. Google's help page for iOS: "set the Camera permission to Never.")
- Android: your camera app's own settings. Google Photos Help: "You can control whether your camera adds location information to your photos." Google devices: "Turn on or off Save location." Samsung devices: "Turn on or off Location tags." Other brands name it differently.

Tip for iOS 26 only: Apple's iOS 26 guide says to "tap Options," then "Turn off location data: Turn off Location" when you share. That line isn't on Apple's current iOS 27 page, so check your share sheet's Options on your own iPhone.

And even with no location, Google notes people "can guess the location based on landmarks in your photo."

Fine print: The scenes are re-created by hand as examples: the puppy photo, the paper map, the HOME pin, the text thread, the search bar and the settings cards. The phones are generic drawings, not real models. No real places, addresses or apps are shown. Not affiliated with Apple or Google.

Sources (all read Dec 1, 2026):
- Google Photos Help, "Understand, find & edit your photos' locations": https://support.google.com/photos/answer/6153599?hl=en
- Google Photos Help, "Change your camera location settings": https://support.google.com/photos/answer/9921876?hl=en&co=GENIE.Platform%3DAndroid
- Apple, iPhone User Guide, "Share photos and videos on iPhone" (current page): https://support.apple.com/guide/iphone/share-photos-and-videos-iphf28f17237/ios
- Same page, iOS 26 version (the share Options tip): https://support.apple.com/guide/iphone/share-photos-and-videos-iphf28f17237/26/ios/26
- Apple, iPhone User Guide, "See photo and video information on iPhone": https://support.apple.com/guide/iphone/see-photo-and-video-information-iph0edb9c18f/ios
- Apple, iPhone User Guide, "Browse photos and videos by location on iPhone": https://support.apple.com/guide/iphone/browse-photos-and-videos-by-location-iph390138909/ios
- Apple, iPhone User Guide, "Control the location information you share on iPhone": https://support.apple.com/guide/iphone/control-the-location-information-you-share-iph3dd5f9be/ios

#techexplained #iphone #privacy

How tech works, part 29.

**Tags:** do photos show location, do iphone photos show location, do imessage photos show location, does photo metadata show location, can people see where a photo was taken, can people see where a photo was taken in the details, photo location data, how to remove location from photos, how to remove location from photos iphone, how to remove location from photos android, how to remove location from photos samsung, how to remove location from photos when sending, how to turn off location on iphone camera, google photos location, iphone photo privacy, how tech works, tech explained

## Pinned comment (pin it right after the post goes live)
How many of your last five photos know where they were taken? Just the number, 0 to 5. Please no screenshots or places. The fact behind it: on iPhone, swipe up on a photo to see "Where the photo or video was taken" (Apple's iPhone User Guide). Google Photos Help says a location your camera added "can't" be updated or removed in Google Photos, so the fix is your camera's location setting, and that covers new photos.

Replies, ready to use:
- *iMessage / WhatsApp / Instagram strips it*: We only said what Apple and Google print. Apple's guide says sharing a photo "includes sharing its associated metadata, such as date and time, location, device, and captions." We didn't read a page for each app, so we don't say what any one app keeps or strips. The camera setting stops it before any app sees it.
- *My iPhone has a Location switch when I share*: Yes, Apple's iOS 26 guide says: tap Options, then "Turn off location data: Turn off Location." That line isn't on Apple's current iOS 27 page, so we put it in the description as an iOS 26 tip, not in the video. If yours has it, it works per share.
- *I can remove it on iPhone*: Right. The "can't remove" line is Google Photos only, and only for locations the camera added: "If a location was automatically added by your camera, you can't update or remove the location in Google Photos." Apple's guide says on iPhone you can "tap Adjust to edit the location."
- *Does turning it off fix my old photos?*: No. Google's page says the setting controls "whether your camera adds location information to your photos," so it's about new photos. Old ones keep what they saved.
- *My Android camera doesn't say Save location*: Google's page lists names by brand: "Save location" on Google devices, "Location tags" on Samsung, and others like "Location," "Geo" or "Store location data." Look in your camera app's own settings.
- *Google Photos chats / sharing hides it, so I'm fine*: For new Google Photos conversations, Google says "Location sharing is turned off by default." But conversations started before August 18, 2021 may still show it, and a photo you download and email shows "the original location your device saved."
- *I got 5 out of 5*: Same as most phones with the camera's location on. Settings › Privacy & Security › Location Services › Camera › Never on iPhone; your camera's own settings on Android. New photos only.

Privacy guard: ask for the number only. Never ask for screenshots, maps or places, and hide any reply that posts an address.

## TikTok (on hold, ready for when it resumes)
**Caption:**
Do photos show location? Your photo knows where you were.
Apple says sharing includes it. Google Photos can't remove a camera-added one.
Check your last five: how many know?

**Hashtags:** #techexplained #iphone #privacy #googlephotos #iphonetips
**Cover:** "Your photo knows where" at 0.0 s. Frame 0 is the loop frame: the paper puppy photo with its info flap, paper map and coral HOME pin, headline YOUR PHOTO KNOWS WHERE. If YouTube Studio's picker is used, the best alternative is the poster frame at rides (about 15-17 s): two phones, ONE TEXT LATER, LOCATION: SENT WITH IT, the coral string to HOME, with 'Apple: sharing includes the location.' on screen. Never the CAN'T REMOVE stamp alone (it reads as all phones; it's Google Photos only).
**Sound:** none for now. Lay a US-trending sound under out/photolocation-voice-only.mp4 only when TikTok resumes, picked that week with tiktok_music_trending.

## Keywords (main first; "photo" spoken at 0.2 s, "location" by about 4.6 s, search bar DO PHOTOS SHOW LOCATION? on screen from about 2.6 s)
- do photos show location
- do iphone photos show location
- do imessage photos show location
- can people see where a photo was taken
- how to remove location from photos when sending
- how to turn off location on iphone camera
- does photo metadata show location
- how to remove location from photos android

Google US suggestions checked Dec 1, 2026 (suggestqueries, gl=us, hl=en): "do photos show location" completes to "do iphone photos show location", "do imessage photos show location", "do whatsapp photos show location", "does photo metadata show location", "can iphone photos show location"; "can someone see where a photo was taken" to "can people see where a photo was taken", "…in the details"; "how to remove location from photos" to "…iphone", "…android", "…samsung", "…before sending", "…when sending"; "how to turn off location on iphone camera" is its own completion.

## Two alternative hooks for an A/B repost (a remix under factory/REPOST.md, 7+ days later)
1. **"Google Photos can't remove this."** Opens on the eraser bouncing off the pin and the CAN'T REMOVE stamp. GOOGLE PHOTOS · ADDED BY YOUR CAMERA must be on screen by 0.8 s (it's Google Photos only, camera-added only). Title: "Google Photos Can't Remove This Location 😱".
2. **"Swipe up on your last photo."** A pure test: frame 0 is the info flap opening on the map. Stake must land by line 2 ("That's where you took it, and it can go when you send it."). Title: "Swipe Up on Your Last Photo 🤔".

## Claims check
All quotes re-read by curl on 2026-12-01 (HTTP 200) and matched word for word (Google uses curly apostrophes; same words). Three layers kept apart in the description: in the file (Google A1, Apple 'embedded location information (GPS data)'), shown in the app (Apple swipe up, 'Where the photo or video was taken'), sent with it (Apple's sharing sentence; Google Photos' three paths by name). 'Can't remove' is quoted whole and scoped to Google Photos and camera-added locations, with Apple's 'tap Adjust to edit the location' beside it. The camera setting is said to cover new photos only. The iOS 26 share Options line is quoted from the iOS 26 page, labeled iOS 26 only, with the note that it's not on the iOS 27 page. No app (iMessage, WhatsApp, Instagram) is said to keep or strip location. Menu paths use ›; no angle brackets in the description (asserted). The pinned comment asks for a number only, never screenshots or places (BRIEF §5 item 5).

## After posting: three US-growth actions for Isac
1. **Reply to the first US commenters within the hour.** Numbers first ("5 out of 5" gets the settings path), then the "iMessage/WhatsApp strips it" pushback, which is the likeliest thread; use the ready replies and never say what an app does without its own page.
2. **One US creator to stitch or duet (when TikTok resumes) or to answer in a reply Short:** a US privacy or iPhone-tips creator who already covers photo metadata or "turn off these settings" lists. A privacy explainer adding "and here's what it looks like on a map" is the best match. Pick one with recent US views; don't tag anyone without Isac's OK.
3. **Promote boost:** not yet. Re-check at 72 h. If viewed-vs-swiped beats the channel median, this is the best boost candidate of the week: evergreen, both platforms, and holiday photos are being sent now. A small US-only boost ($10-20, 18-44, interest: smartphones/photography) before Christmas week.
