# offlinemaps: packaging (Factory #50)

**Channel:** YouTube Shorts, Tech, explained only. TikTok is on hold.
**Film:** out/offlinemaps-vo.mp4, 35.4 s, Google Maps only, end card DOES YOUR TRIP FIT?. **Series:** How tech works, part 33. **Playlist:** How tech works. **Altered content:** No. No AI tag anywhere.
**Jury:** r2 7.4 overall, Truth 9.0, verdict post (out/jury-r2.md). Copy matches the final spoken lines in vo/script.json.

## YouTube
**Title:** Google Maps Works Offline, With One Catch 😮
Alternatives: Google Maps Works Offline on Saved Maps 😮 · Your Google Maps Can Work Without Signal 🤔
Not used: the brief's "Google Maps Works Without Signal 😮" (unscoped: only a saved area, entire route inside it), "Works Anywhere", "Works Like Normal", anything with GPS or satellites.

**Slot:** 19:00 ET **Sun** Dec 6, 2026 = **00:00 UTC Mon Dec 7** (01:00 Stockholm Mon, so schedule it in Studio).
**Fallback:** 13:00 ET **Mon** Dec 7 = **18:00 UTC Mon Dec 7** (19:00 Stockholm Mon).
Why: Sunday evening is when people plan the week's drives and holiday road trips; the 19:00 ET YouTube slot, 6 h after laptopcharger (18:00 UTC Dec 6), the same pairing as publicwifi/waterproof.

Gate, run 2026-12-06:
```
$ python3 factory/repost.py check offlinemaps --channel tech --platform youtube --at "2026-12-07 00:00"
PASS  R1   no offlinemaps post within 7 days on tech/youtube
PASS  R6   1 posts already on 2026-12-06 ET on tech/youtube (max 3)
OK to schedule: offlinemaps on tech/youtube at 2026-12-07 00:00 UTC (Sun 19:00 ET)

$ python3 factory/repost.py check offlinemaps --channel tech --platform youtube --at "2026-12-07 18:00"
PASS  R1   no offlinemaps post within 7 days on tech/youtube
PASS  R6   0 posts already on 2026-12-07 ET on tech/youtube (max 3)
OK to schedule: offlinemaps on tech/youtube at 2026-12-07 18:00 UTC (Mon 13:00 ET)
```
Pick the time from YouTube Studio's dropdown and check the saved UTC time. Switch to and verify "Tech, explained" (not Delta) before uploading.

**Description:**

Does Google Maps work offline? Google says yes, with a condition: save the area first. After you download an area, "If your internet connection is slow or unavailable, your offline maps can guide you to your destination as long as the entire route is within the offline map."

How to save a map (Google's steps; connect to the internet first): tap your profile picture or initial › Offline maps › Select your own map › adjust the map to the area you want › Download. Make the box cover your whole trip.

What you don't get offline. Google: "When you're offline, transit, bicycling, or walking directions are unavailable. If you're offline when you drive, you can't get traffic info or alternate routes."

The catch: Google's promise covers a route that is entirely within your offline map. Past the edge of the area you saved, Google doesn't promise a route.

Offline maps expire. Google: "You must update the offline maps you've downloaded on your phone or tablet before they expire. When your offline maps expire in 15 days or less and you're connected to Wi-Fi, Google Maps tries to update the area automatically."

Fine print: Google says "You can't download offline maps in some countries or regions because of contractual limitations, language support, address formats, or other reasons." Before you download, Google says to make sure you're connected to the internet and signed in to Google Maps (Android) or not in Incognito mode (iPhone). The map, route, phone and car are drawn by hand; the route is an example, not a real road. The app screens are re-created, not screenshots. This video covers Google Maps only. Not affiliated with Google.

Sources (read Dec 6, 2026):
- Google Maps Help, "Download areas & navigate offline in Google Maps" (Android): https://support.google.com/maps/answer/6291838?hl=en&co=GENIE.Platform%3DAndroid
- Same page, iPhone & iPad version: https://support.google.com/maps/answer/6291838?hl=en&co=GENIE.Platform%3DiOS

#techexplained #googlemaps #offlinemaps

How tech works, part 33.

**Tags** (381 characters joined with ", "; cap 480): does google maps work offline, does google maps work without internet, does google maps work without service, google maps offline, how to download google maps offline, google maps offline download iphone, google maps offline android, google maps offline directions, google maps offline in car, offline maps, download offline map, road trip no signal, how tech works, tech explained

## Pinned comment (pin it right after the post goes live)
Bonus fact from the same Google page: offline maps expire. Google says you "must update the offline maps you've downloaded" before they expire, and "When your offline maps expire in 15 days or less and you're connected to Wi-Fi, Google Maps tries to update the area automatically." When did you last open your Offline maps list?

Read by curl on Dec 6, 2026 on both the Android and iPhone versions of support.google.com/maps/answer/6291838 (section "Update offline maps"), word for word.

Pending-comments entry, key `offlinemaps`: the text above, post and pin after 00:00 UTC Dec 7 (or 18:00 UTC Dec 7 on the fallback); comments can't go on a scheduled video before it's live.

Replies, ready to use:
- *Does it work with GPS / without GPS?*: Google's page doesn't explain how your location works offline, so we don't claim anything about GPS. What it says: after you download an area, "If your internet connection is slow or unavailable, your offline maps can guide you to your destination as long as the entire route is within the offline map."
- *What about walking or hiking?*: Not offline, per Google: "When you're offline, transit, bicycling, or walking directions are unavailable."
- *Driving still works the same?*: Google's tip: "If you're offline when you drive, you can't get traffic info or alternate routes." And the route has to be entirely within the offline map.
- *Can I save maps to my SD card?*: On Android, yes, per Google: "You can save maps on your device or an SD card. If you change the way you save maps, you have to download the map again." Android 6.0 or higher needs an SD card set up for portable storage.
- *It won't let me download in my country*: Google: "You can't download offline maps in some countries or regions because of contractual limitations, language support, address formats, or other reasons."
- *What about Apple Maps / Waze?*: This one is Google Maps only: we only read Google's own page for it, so we're not saying anything about other apps.
- *How long do offline maps last?*: Google says you must update them before they expire, and "When your offline maps expire in 15 days or less and you're connected to Wi-Fi, Google Maps tries to update the area automatically." You can also turn on Auto-update offline maps in Offline maps › Settings. The page doesn't give a total lifetime, so we won't guess one.
- *Is this AI?*: The map, phone, car and labels are paper props we made by hand, and every quote is from Google's help page linked in the description (read Dec 6, 2026). The narration is a text-to-speech voice reading our script; we won't pretend otherwise.

Answer guard: never say it "works anywhere", "works like normal" or explain GPS/satellites; quote Google's "can guide you … as long as the entire route is within the offline map". Never give an offline-map lifetime in days (the page gives only the 15-day update window). No Apple Maps or Waze claims.

## TikTok (on hold, ready for when it resumes)
**Title / search phrase:** Does Google Maps work offline?
**Caption:**
Does Google Maps work offline? Google says yes, if you save the area first and the entire route is within the offline map.
Offline, walking, biking and transit directions are unavailable, and driving gets no traffic or alternate routes.
Does your next trip fit inside your saved map?

**Hashtags:** #techexplained #googlemaps #offlinemaps #roadtrip #traveltips
**Cover:** "Will this route work?" at 0.0 s. Frame 0 is the loop frame: the paper road map with the dashed saved-area box, the coral route poking past its edge, the phone with hollow bars, headline WILL THIS ROUTE WORK? and EXAMPLE on the map. If YouTube Studio's picker is used, the alternative is the screenshot frame at about 32.5-33.5 s: the coral ring round the greyed route tip outside the box with NO PROMISE PAST THE EDGE, EXAMPLE still on the map (jury r2). Never a frame with only the greyed tip and no Google plate or EXAMPLE tag.
**Sound:** None: YouTube Shorts only, TikTok is on hold, and this film has no music by design (BRIEF). YouTube goes out with the film's own mix. When TikTok resumes, out/offlinemaps-voice-only.mp4 is the cut to lay a US-trending sound under; pick it that week with tiktok_music_trending, never from this note.

## Keywords (main first; "Google Maps works offline" spoken at 2.8 s, search bar DOES GOOGLE MAPS WORK OFFLINE? (RE-CREATED) on screen by about 1.9 s)
- does google maps work offline
- does google maps work without internet
- does google maps work without service
- google maps offline
- how to download google maps offline
- google maps offline download iphone
- google maps offline directions
- google maps offline in car

Google US suggestions checked Dec 6, 2026 (suggestqueries, gl=us, hl=en): "does google maps work offline" completes to "…with gps", "…on iphone", "…for walking", "…android", "does google maps directions work offline"; "does google maps work without" to "…internet", "…service", "…wifi", "…cell service", "…data"; "google maps offline" to "…download", "…iphone", "…mode", "…directions", "…in car"; "how to download google maps offline" to "…iphone", "…route", "…walking".

## Two alternative hooks for an A/B repost (a remix under factory/REPOST.md, 7+ days later)
1. **"Your offline map has an edge."** Frame 0 is the dashed box with the route's tip crossing it, ringed in coral; plate G4 ("…as long as the entire route is within the offline map." · GOOGLE MAPS HELP) by 0.8 s. Title: "Google Maps Offline Has an Edge 🤔".
2. **"Save your map before you lose signal."** Takeaway first: the four taps (profile picture › Offline maps › Select your own map › Download) as frame 0's motion, chip IF YOU SAVED THE AREA · GOOGLE MAPS HELP. Title: "Save Google Maps Before You Lose Signal 🤔".

## Claims check
Both page versions re-read by curl on Dec 6, 2026 (HTTP 200, tags stripped, matched word for word): Google Maps Help 6291838, Android and iPhone & iPad ("Download areas & navigate offline in Google Maps"). Quoted: the entire-route sentence, the offline Tip (transit/bicycling/walking; traffic info and alternate routes), the steps (profile picture or initial › Offline maps › Select your own map › Download), the countries/regions Important line, the SD card tip (Android only), and the expiry lines ("You must update…before they expire"; "When your offline maps expire in 15 days or less and you're connected to Wi-Fi, Google Maps tries to update the area automatically."), which are on both versions. Google's curly apostrophes are written straight. Every 'works' is scoped: the title by "With One Catch", the caption and description's first line by the saved area and the entire route. No "works anywhere", "like normal with no signal", GPS or satellite claim, Apple Maps or Waze claim, or lifetime in days (asserted); "with gps" appears only as a search completion in this note, not in tags or copy. "Past the edge of the area you saved, Google doesn't promise a route" is the converse of G4 stated as what Google doesn't say, as spoken at `edge`. No < or > anywhere in the description (asserted).

## Packaging score: 6/6
- mine: 1: everyone uses Google Maps; holiday road trips through dead zones are this month.
- myth_threat: 1: belief broken: 'no bars, no map'.
- frame0_test: 1: the saved box with the route poking past its edge, zero bars, WILL THIS ROUTE WORK? (jury r2: tip past the box reads on frame 0; the NO SIGNAL chip and SAVED AREA tag land at 0.5-1.0 s).
- takeaway: 1: profile picture › Offline maps › Select your own map › Download, and make the box cover the whole trip.
- title: 1: 'Google Maps Works Offline, With One Catch 😮': the thing in words 1-2, verb, 7 words, one emoji.
- searched: 1: 'does google maps work offline', 'does google maps work without internet', 'does google maps work without service', 'google maps offline', 'how to download google maps offline' are Google US completions (Dec 6, 2026). Volume not measured.

## After posting: three US-growth actions for Isac
1. **Reply to the first US commenters within the hour.** Trip and dead-zone stories first (thank them, ask if the route fit their box), then the GPS and walking/hiking questions, the likeliest threads; use the ready replies, never explain GPS and never say "works anywhere".
2. **One US creator to stitch or duet (when TikTok resumes) or to answer in a reply Short:** a US road-trip, national-park or overlanding creator who already posts "no signal" or "offline maps" tips. Pick one with recent US views; don't tag anyone without Isac's OK.
3. **Promote boost:** a good candidate, but only after 72 h. If viewed-vs-swiped beats the channel median, a small US-only boost ($10-20, 18-44, interests: travel/road trips) the week before Christmas travel, when holiday drives peak.
