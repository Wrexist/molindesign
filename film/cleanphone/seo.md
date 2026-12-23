# cleanphone: packaging (Factory #54)

**Channel:** YouTube Shorts, Tech, explained (@techexplained.daily1) only. TikTok is on hold.
**Film:** out/cleanphone-vo.mp4, 34.2 s, iPhone and Apple 108765 only, end card WHICH ONE?. **Series:** How tech works, part 37. **Playlist:** How tech works. **Altered content:** No. No AI tag anywhere.
**Jury:** r2 7.1 overall, Truth 8.5, verdict fix then post (out/jury.md). Jury fix 1 landed after the verdict as a re-voice: `coating` is now "Cleaning products and abrasives wear down its coating." (BRIEF Log), re-rendered 09:45 UTC. Copy matches vo/script.json; if a fix round rewords a line, re-check caption and description.

## YouTube
**Title:** Apple Says Alcohol Wipes Are Fine 😮
Alternatives: Window Spray Isn't on Apple's iPhone List 😮 · Your iPhone Can Take an Alcohol Wipe 😮
Why this title: it is the spoken hook word for word, the searched thing ("alcohol wipes") sits in words 3-4, and "fine" is Apple's own permission ("you may gently wipe the exterior surfaces"). The description's first line adds "for disinfecting, gently, on the outside only".
Not used: "Alcohol Wipes Won't Ruin Your iPhone" (Apple says cleaning products diminish the coating and doesn't say whether the listed wipes count, so "won't ruin" overclaims), any "safe" or "harmless" wording, anything naming Windex, any Android claim.

**Slot:** 13:00 ET **Wed** Dec 23, 2026 = **18:00 UTC Wed Dec 23** (19:00 Stockholm Wed).
**Fallback:** 19:00 ET **Wed** Dec 23 = **00:00 UTC Thu Dec 24** (01:00 Stockholm Thu, so schedule it in Studio).
Why: one a day after deleteapp (Tue Dec 22 13:00 ET); the weekday lunch break is when people wipe a phone and search how, and 13:00 ET has served our phone-myth Shorts. The jury says fix then post; if a fix round misses 18:00 UTC, use the fallback.

Gate, run 2026-12-23 09:47 UTC:
```
$ python3 factory/repost.py check cleanphone --channel tech --platform youtube --at "2026-12-23 18:00"
PASS  R1   no cleanphone post within 7 days on tech/youtube
PASS  R6   0 posts already on 2026-12-23 ET on tech/youtube (max 3)
OK to schedule: cleanphone on tech/youtube at 2026-12-23 18:00 UTC (Wed 13:00 ET)

$ python3 factory/repost.py check cleanphone --channel tech --platform youtube --at "2026-12-24 00:00"
PASS  R1   no cleanphone post within 7 days on tech/youtube
PASS  R6   0 posts already on 2026-12-23 ET on tech/youtube (max 3)
OK to schedule: cleanphone on tech/youtube at 2026-12-24 00:00 UTC (Wed 19:00 ET)
```
Pick the time from YouTube Studio's dropdown and check the saved UTC time. Switch to and verify "Tech, explained" (not Delta) before uploading.

**Description** (2178 characters, no `<` or `>`, no URL, source as plain text):

Can you clean your phone with alcohol wipes? Apple's own iPhone cleaning page says yes, for disinfecting, gently, on the outside only.

Apple: “Using a 70 percent isopropyl alcohol wipe, 75 percent ethyl alcohol wipe, or Clorox Disinfecting Wipes, you may gently wipe the exterior surfaces of your iPhone.”
Apple: “Don't use products containing bleach or hydrogen peroxide.”
Apple: “Avoid getting moisture in any openings, and don’t submerge your iPhone in any cleaning agents.”
Apple: “After disinfecting, wipe with a soft, slightly damp (with water), lint-free cloth.”
Apple: “Make sure to check the expiration date and don’t use any expired products.”

So why not the window spray? For current iPhones (iPhone 11 and later), Apple says: “Don’t use cleaning products unless following the instructions for disinfecting your iPhone.” Window spray isn't on that disinfecting list. For everyday cleaning, Apple says to use a soft, slightly damp, lint-free cloth, for example a lens cloth or other microfiber cloth.

Why it matters: “Your iPhone has a fingerprint-resistant oleophobic” (oil-repellent) “coating. Cleaning products and abrasive materials will diminish the coating and might scratch your iPhone.”

Fine print: this covers iPhone and Apple's one page only; we make no claim about Android phones, other makers, screen protectors or cases. Apple's page doesn't say whether the listed disinfecting wipes count toward the coating sentence; we don't claim either way. The voice says “seventy percent alcohol wipe”; Apple's list says 70 percent isopropyl (or 75 percent ethyl) alcohol wipes, or Clorox Disinfecting Wipes. Apple names “window cleaners” and “aerosol sprays” only in the sections for iPhone 6s and older; for current models the rule is the cleaning-products sentence above. The gym bag and the glass cleaner bottle are our example, not a real product. The search bar is re-created. The phone, packet, bottles and cloth are drawn by hand. Not affiliated with Apple or Clorox.

Source (read Dec 23, 2026): Apple Support, “How to clean your iPhone” (article 108765, published October 28, 2026).

#techexplained #iphonetips #phonecleaning

How tech works, part 37.

**Tags** (384 characters joined with ", ", limit 500):
can i clean my phone with alcohol wipes, can i clean my iphone with alcohol wipes, can you clean your phone with windex, is it safe to clean phone screen with alcohol, can you clean your phone with clorox wipes, how to clean iphone screen, clorox wipes on iphone, how to clean your phone, how to disinfect your phone, oleophobic coating, phone cleaning, how tech works, tech explained

**Cover:** frame 0 ("Which one?" at 0.0 s). Frame 0 is the loop frame: WHICH ONE? over the WIPE packet (left) and the WINDOW SPRAY bottle (right), the smudged paper phone on the desk below. If YouTube Studio's picker is used, the alternative is the hero frame at about 16.8-18.0 s (A1 plate with GENTLY and EXTERIOR SURFACES, ON APPLE'S LIST stamp on the 70% ISOPROPYL ALCOHOL WIPE packet; out/poster.jpg). Never a frame from the coating act (25.9-28.9 s), where the A10 plate could read as the wipe's verdict.

## Pinned comment (post right after the video goes live)
Apple also says: check the expiration date on the wipes and don’t use any expired products. What do you usually clean your phone with?

From Apple 108765, every model: "Make sure to check the expiration date and don’t use any expired products." The question invites a one-line reply (cloth, wipe, shirt, spray), and every answer gets a ready reply below.

Pinning is off on Tech, explained since Dec 20, so post it as a plain comment after 18:00 UTC Dec 23 (or 00:00 UTC Dec 24 on the fallback) and pin it once pinning is back. Pending-comments key: `cleanphone`.

Replies, ready to use:
- *Won't alcohol strip the coating?*: Apple's page says cleaning products and abrasive materials will diminish the coating, and it also lists a 70 percent isopropyl alcohol wipe for disinfecting, gently, on the exterior. It doesn't say whether those wipes count toward the coating sentence, so we don't claim either way. Apple's everyday advice: a soft, slightly damp, lint-free cloth; the wipe is for disinfecting.
- *Can I use rubbing alcohol from a bottle?*: Apple's disinfecting list names wipes: a 70 percent isopropyl alcohol wipe, a 75 percent ethyl alcohol wipe, or Clorox Disinfecting Wipes. It also says no moisture in any openings and don't submerge it. We only cover what that list says.
- *Is Windex really bad for it?*: For current iPhones Apple says: “Don’t use cleaning products unless following the instructions for disinfecting your iPhone.” Window spray isn't on the disinfecting list. Apple names window cleaners by name only in the sections for iPhone 6s and older.
- *What about Lysol or other wipes?*: We only read Apple's list: 70 percent isopropyl alcohol wipes, 75 percent ethyl alcohol wipes, or Clorox Disinfecting Wipes. Anything else isn't on that page, so we can't say.
- *Does this work for Samsung / Android?*: We only read Apple's iPhone page. Check your phone maker's own cleaning page; we make no claim about other phones.
- *Is this real or computer-made?*: The phone, wipe packet, bottles and cloth are drawn by hand, the search bar is re-created, and every quote is from Apple Support article 108765, “How to clean your iPhone” (read Dec 23, 2026). The narration is a text-to-speech voice reading our script; we won't pretend otherwise.

Answer guard: iPhone and Apple 108765 only; "fine" always means for disinfecting, gently, on the exterior; never "safe", "harmless" or "won't damage"; the coating sentence is Apple's about cleaning products, never tied to the listed wipes; window cleaners are named by Apple only for iPhone 6s and older; no claims about other brands of wipes, Android, cases or screen protectors.

## TikTok (on hold, ready for when it resumes)
**Title / search phrase:** Can I clean my phone with alcohol wipes?
**Caption:**
Can I clean my phone with alcohol wipes? Apple says yes, gently, on the outside.
But the window spray you'd grab because it's glass isn't on Apple's list.
What do you usually clean your phone with?

**Hashtags:** #techexplained #iphonetips #phonecleaning #cleaningtips #iphone
**Keywords:** can i clean my phone with alcohol wipes; can i clean my phone screen with alcohol wipes; can i clean my iphone with alcohol wipes; can you clean your phone with alcohol; can you clean your phone with windex; can you clean your phone with clorox wipes; can you clean your phone with bleach; how to clean phone screen without damaging oleophobic coating
**Sound:** None: YouTube Shorts only, TikTok is on hold, and this film has no music by design (BRIEF). YouTube goes out with the film's own mix. tiktok_music_trending was not called this run, so no sound is named as trending. When TikTok resumes, out/cleanphone-voice-only.mp4 is the cut to lay a US-trending sound under; pick it that week with tiktok_music_trending, never from this note.

## Two alternative hooks for an A/B repost
1. "It's glass, so you grab the window spray." Frame 0: WINDOW SPRAY? over the bottle with the trigger half-squeezed and the mist stopping short of the glass; title alternative "Window Spray Isn't on Apple's iPhone List 😮". Leads with the viewer's own guess (autocomplete "can you clean your phone with windex") and pays off with Apple's current-model sentence; never name Windex, keep the A8 plate whole.
2. "Wipe first, then a damp cloth." Frame 0: TWO STEPS over the packet and the folded cloth; title "Your iPhone Can Take an Alcohol Wipe 😮". Leads with the takeaway in Apple's order (A1 then A5) for viewers who already wipe; the "gently, outside only" plate must land by 3 s.

## US growth, after posting
1. **Reply to the first US commenters within the hour** with the ready replies above ("won't alcohol strip the coating?" and "is Windex bad?" are the likely first two). A reply in the first hour is the cheapest signal we have while pinning is off.
2. **One US creator to stitch or duet:** when TikTok resumes, a US cleaning-hacks or CleanTok creator who shows phone cleaning is the fit (wider audience than phone-tips channels, and they are the ones grabbing the spray); offer the ON APPLE'S LIST hero frame or the mist-stopping-short low point as the stitch point. Pick the creator that week from TikTok search for "how to clean your phone", not from this note.
3. **Promote boost:** not yet. The jury verdict is fix then post (7.1), and YouTube Shorts has no small US Promote button like TikTok's. If it passes 500 views in 24 h on YouTube, it is a fair candidate for a small US-targeted TikTok Promote when TikTok resumes (evergreen, every iPhone owner, no date in the voice; January to February flu season is the best window).

## Disclosure
None in any copy, per Isac's rule of 2026-11-03: no AI tag, no voice or narration line, no AI hashtag. YouTube Altered content: No (hand-drawn paper phone, wipe packet, spray bottle, bleach and peroxide bottles, cloth and gym bag; no people, no real person's voice, no realistic footage, no real screenshot, no logo; the search bar is re-created and tagged). The fine print's hand-drawn/example/re-created/not-affiliated notes are picture and brand notes, not an AI disclosure. The 'Is this real or computer-made?' ready reply answers honestly only if a viewer asks. TikTok's is_aigc toggle per factory/TIKTOK-PLAYBOOK.md row 14, handled by the orchestrator when TikTok resumes.

## Claims check
Every quote is copied from BRIEF.md §3a (Apple 108765, Published Date October 28, 2026, read by curl Dec 23, 2026, HTTP 200): A1 disinfecting list (whole sentence), A2 expiration date (pinned comment), A3 bleach/hydrogen peroxide, A4 openings/submerge, A5 after-disinfecting cloth, A6 cloth paraphrased without its em dash, A8 cleaning-products sentence (scoped to current models, iPhone 11 and later), A10 coating sentences (the page's em dashes replaced by quote breaks around 'oil-repellent'). A11 (window cleaners, aerosol sprays) is mentioned only as scoped to iPhone 6s and older, never as a current-model rule. Curly apostrophes kept as the page prints them. The coating sentence is never tied to the listed wipes; 'fine' is always followed by 'for disinfecting, gently, on the outside only'. No 'safe', 'harmless' or 'won't ruin'. No rubbing-alcohol-bottle claim. No Android claim. No '<' or '>' in the description (asserted), no URL (asserted), no 'AI' word (asserted).
