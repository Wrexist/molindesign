# What to delete before you sell your iPhone

Factory backlog row 58 · slug `sellphone` · researched 2026-12-24 (run #55). Channel: Tech, explained (not named in the script). American English, US audience, Ming US_James (seed 7, `"engine": "ming"`), **no music**, **no people** (two paper iPhones, a paper photo stack, a paper trash can, a paper iCloud cloud, a paper erase sheet, a paper gift box, chips, stamps and labels only), **no AI tag** anywhere. 12 lines, **88 words**, every line ≤ 11 words, no mid-line "?". Chained `at` (2.8 w/s + pauses) gives `dur` 37.4 s. silentalarm, deleteapp and cleanphone came back at about ×0.92 of the chain, so **expect about 34–35 s** (window 31–38 s). If it runs over 38 s, shorten `low` to "Apple says that removes them from iCloud too." only as a last resort (keep "connected devices" on the plate).

**Truth stance (scope: iPhone, Apple's one page).** Apple 109511, read raw today, **was updated on December 17, 2026** (the backlog's Dec 5 read had "Published Date: May 29, 2026" and other wording). Today it says, word for word, "When you're signed in to iCloud with your Apple Account, manually deleting items permanently removes them. This includes contacts, calendars, reminders, documents, and photos from iCloud servers and all your connected devices." Its steps, in its order: **back up**, (unpair Apple Watch, AppleCare), check changes synced to iCloud, **sign out**, (deregister iMessage if leaving Apple), then **General › Transfer or Reset [device] › Erase All Content and Settings**. Its note: "Your content won't delete from iCloud when you erase your device." So the film never says erasing removes anything from iCloud, and the deletion warning always carries its condition, **signed in to iCloud**.

**Different belief from deletephoto (#30).** deletephoto broke "delete means gone" (Recently Deleted keeps it on the phone). This film breaks "to clean a phone for sale, delete your stuff from it first": the cleanup itself is the danger, because while you're signed in, deleting reaches iCloud and your other devices. The right tool is a different action (Erase All Content and Settings), not a better delete. The frame-0 choice card **DELETE / ERASE** makes that difference the whole film. No Recently Deleted, no 30 days, no trash-can timer anywhere (that was #30's picture).

**Spacing:** last three were cleanphone (physical care), deleteapp (subscriptions), silentalarm (settings). This is a timely (Christmas upgrades, trade-ins) handover myth. Space a week from any deletephoto repost.

## 0. Packaging score: 6/6 with the frame-0 choice card (5/6 without) (PERFORMANCE.md §7)

| # | Mark | Score | Why |
|---|---|---|---|
| 1 | Mine | 1 | New iPhones this week; the old one gets sold, traded in or handed down. |
| 2 | Myth / threat | 1 | Belief broken: "wipe it by deleting your photos". Threat: that deletes them from iCloud and your other devices too, while you're signed in. |
| 3 | Frame-0 test | 1 | Only with the choice card: **WHICH ONE?** over a paper photo stack with a trash can (**DELETE**, left) and a paper iPhone under an erase sheet (**ERASE**, right). 4 words. The viewer picks in one second. Without it, 0. |
| 4 | Takeaway | 1 | Back up, sign out, then Erase All Content and Settings. Don't hand-delete while signed in. |
| 5 | Title | 1 | **"Don't Delete Photos Before Selling Your iPhone 😱"** (7 words; the thing in the first three words is "Delete Photos"). Alt: **"Deleting Photos Before Selling Can Wipe iCloud 😱"** (7; consequence verb, but "wipe" is our word, so SEO should prefer the first). |
| 6 | Searched | 1 | Google autocomplete read by curl 2026-12-24 (hl=en, gl=us, firefox client): "what to delete before selling iphone", "what to remove when selling iphone", "how to wipe iphone before selling", "how to erase iphone before selling", "how to factory reset iphone before selling", "how to reset iphone before selling", "**does erasing iphone delete icloud photos**", "does resetting iphone delete icloud photos". The last two are the exact fear the hero line answers. |

**Main search phrase:** `what to delete before selling iphone`. Spoken inside 5 s as "Don't delete your photos before selling." (0.2 s) + "So how should you wipe your iPhone?" (≈ 2.8–5.2 s). Shown as a re-created search bar **WHAT TO DELETE BEFORE SELLING IPHONE** + RE-CREATED tag at about 3–5 s, held ≥ 1.5 s. SEO captions: **what to delete before selling iphone**, **how to wipe iphone before selling**, **does erasing iphone delete icloud photos**, **erase all content and settings**.

**DM-able moment:** `signed` → `low`. You delete photos off the old phone; the same photos blink off the cloud and off a second phone labelled CONNECTED DEVICE. The thing you send the friend who just got a new iPhone for Christmas.

## 1. Topic and one hard idea

**While you're signed in to iCloud, deleting photos off the phone you're selling removes them from iCloud and your other devices too; Apple's way is back up, sign out, then Erase All Content and Settings, which doesn't delete your content from iCloud.**

**Backlog hook check.** "Don't delete your photos before selling." (6 words) is kept: an order that turns over the thing everyone does first, with the search words "delete … before selling" at 0.2 s. It's true as advice on Apple's page (Apple's way to remove your data is erase, not hand-delete), and the condition comes in the voice at `signed` (≈ 12 s) and on screen from 0.8 s (chip **WHILE SIGNED IN TO iCLOUD**).

## 2. Hook options

1. **"Don't delete your photos before selling."** (chosen, 6) Stake + belief turned + search words. A warning, which did well (silentalarm, waterproof).
2. "Deleting photos can wipe your iCloud." (6, rejected) Stronger fear, but "wipe your iCloud" overclaims ("manually deleting items" removes those items, not the account), and it drops "selling", the search word.
3. "Which one, delete or erase?" (5, rejected as voice; kept as the frame-0 card and the end line "So, delete or erase?"). A test works best on screen; spoken at 0.2 s it has no stake.

## 3. Facts used

Read **2026-12-24**. "curl" = fetched raw by curl (`-A Mozilla/5.0`, HTTP 200, scripts and tags stripped, read word for word). Quotes are exact. Apple prints straight apostrophes on this page ("you're", "won't", "Don't"); copy them as printed. Footnote digits ("Account,1") are dropped on plates.

| # | Source | Read how | Lines |
|---|---|---|---|
| A | **Apple Support, "What to do before you sell, give away, or trade in your iPhone or iPad"**, https://support.apple.com/en-us/109511, Published Date: December 17, 2026 | curl 2026-12-24, HTTP 200 | every line |
| S | Google autocomplete (suggestqueries.google.com, hl=en, gl=us), 2026-12-24 | curl | search phrase only, never on screen as a claim |

### 3a. Exact source strings the picture may quote (copy exactly)

From **A**, intro:
1. "When you're signed in to iCloud with your Apple Account, manually deleting items permanently removes them. This includes contacts, calendars, reminders, documents, and photos from iCloud servers and all your connected devices."

From **A**, "Remove your personal information from your old device" (in Apple's order):
2. "Back up your device."
3. "Check that any recently made changes have synced to iCloud" (not voiced; small chip only if room)
4. "Sign out of iCloud, iTunes, or the App Store:" then for iOS 26 or later: "Open the Settings app." "Tap your name." "Scroll down and tap Sign Out." "Choose Erase this [Device] or Sign Out But Don't Erase."
5. "Go back to the Settings app and tap General. Then tap Transfer or Reset [device] and tap Erase All Content and Settings."
6. "Tap Erase [device]."

From **A**, notes:
7. "When you tap Erase All Content and Settings, your device is completely erased. This includes any credit or debit cards you added for Apple Pay, photos, contacts, music, or apps."
8. "Your content won't delete from iCloud when you erase your device."
9. "When you erase your iPhone or iPad with Erase All Content and Settings, Find My [device] and Activation Lock turn off."

**Wording choices tied to sources**
- `hook` "Don't delete your photos before selling.": A1 + A5 (Apple's removal step is erase). Chips from 0.8 s: **iPHONE · APPLE SUPPORT** and **WHILE SIGNED IN TO iCLOUD**.
- `ask` "So how should you wipe your iPhone?": neutral; answered by A2, A4, A5.
- `story` "Say you got a new iPhone for Christmas.": **our example**. Card **DEC 25 · EXAMPLE**.
- `grab` "So you delete photos off the old one.": the viewer's guess. **EXAMPLE** stays on.
- `signed` "But you're still signed in to iCloud.": A1's condition, in the voice. Not a time jump; the chip from 0.8 s grows into the line's label.
- `low` "Apple says that removes them from iCloud and your connected devices.": A1 ("removes them … from iCloud servers and all your connected devices"). Voice drops "permanently" (see §5.2). Plate: A1 exact, both sentences.
- `backup` "Apple's way: back up first.": A2, first in Apple's list.
- `signout` "Then sign out. Settings, your name, Sign Out.": A4 (iOS 26 path). Re-created rows tagged **RE-CREATED**.
- `erase` "Last, Erase All Content and Settings.": A5. Path on screen: **SETTINGS › GENERAL › TRANSFER OR RESET iPHONE › ERASE ALL CONTENT AND SETTINGS** (RE-CREATED).
- `hero` "Your content won't delete from iCloud when you erase your device.": A8, word for word.
- `lock` "Find My and Activation Lock turn off.": A9 (the buyer can set it up).
- `end` "So, delete or erase?": one-word answer; loops into frame 0 (**WHICH ONE?**) and line 1.

## 3b. Truth rules for the director and jury (check every frame)

1. **Scope chip from 0.8 s:** **iPHONE · APPLE SUPPORT** ≥ 44 px, to ~6 s and back on the end card. **WHILE SIGNED IN TO iCLOUD** is a second chip from 0.8 s and must be on screen on every frame where photos vanish (`grab`, `signed`, `low`). Never draw a photo vanishing without it.
2. **Erase never touches the cloud.** At `erase` and `hero` the iCloud cloud stays full: its tiles never dim, fly, shrink or get an ✕. The hero stamp is **WON'T DELETE FROM iCLOUD** (coral, the only stamp), placed on the cloud, never on the phone being erased.
3. **Apple's order on screen:** a numbered strip **1 BACK UP · 2 SIGN OUT · 3 ERASE** builds one step per line (`backup`, `signout`, `erase`) and never appears out of order or all at once. A small cream note under it: **APPLE'S LIST HAS MORE STEPS** (Watch, AppleCare, sync check, iMessage), so we don't claim three steps is the full list.
4. **Delete vs erase are different props.** Delete = a trash can taking single photo tiles off the screen. Erase = a full cream sheet wiping the whole phone blank. Never use the trash can for erase or the sheet for delete.
5. **"Connected devices", not "your new phone".** The second phone at `low` is labelled **CONNECTED DEVICE** (Apple's word), not NEW PHONE, so we don't claim which devices sync. The gift box from `story` may sit by it, but the label stays Apple's.
6. **EXAMPLE on every frame of the story act** (`story`, `grab`, and the photo tiles at `signed`/`low`): the gift box, the photo stack.
7. **Quote plates peel on time:** A1 (low) peels before `backup` lands; nothing from A1 may stay over the erase sheet or the hero (cleanphone lesson: an exact plate over the allowed action misattributes). A8 (hero) appears only on `hero` and peels before `end`.
8. **Re-created UI tagged RE-CREATED** for its whole time: the search bar, the Settings name row and Sign Out button, the Transfer or Reset row, the Erase sheet. Use Apple's capitalization ("Erase All Content and Settings", "Sign Out").
9. **Back up before anything vanishes is not the story.** Don't draw a backup arrow during the story act; the backup first appears at `backup`.
10. **End card:** frame 0's layout, **WHICH ONE?** ≥ 110 px, no stamp, no ✓ or ✕ on DELETE or ERASE.

## 4. Tension arc and shot ideas per line

Tension row: **4 3 3 2 2 1 3 3 3 4 4 5** (hook, ask, story, grab, signed, low, backup, signout, erase, hero, lock, end). An order that stops you; the open question; Christmas (example); your guess, delete them (sliding); the catch, still signed in; **low point**, the photos leave the cloud and the other phone; Apple's three steps (a new prop each); the payoff, erase leaves iCloud alone; the buyer's phone is free; the viewer's own pick is the top.

Time card: **DEC 25 · EXAMPLE** at `story` (dated, and it's the example's date, so it carries EXAMPLE).

**Hero object:** a big paper iPhone (≥ 380×760, generic, no logo) whose screen is a grid of 12 cream photo tiles, under a big paper **iCloud cloud** (≥ 700 px wide) holding the same 12 tiles. A thin cream thread (dashed) ties phone and cloud the whole time we're signed in. **Native move: the erase sheet.** A cream sheet slides down over the phone in one stroke and leaves it blank with "Hello" in thin type, while the cloud above keeps every tile. Opposite move for delete: tiles pop off one at a time into a paper trash can, and their twins pop off the cloud.

**Layout changes (two across the middle third):**
- **A (0–9 s) the choice.** DELETE (photo stack + trash can, left) vs ERASE (phone under a sheet, right); **WHICH ONE?** headline. Frame 0 glides ≥ 300 px (both props slide in from the edges, fully printed by frame 1).
- **Change 1 at `story` (~5.7 s): Christmas.** Paper gift box rises in the lower third (y 1000–1430) with the new phone; old phone stands left with its tile grid; cloud floats top with the same tiles; the dashed thread links them.
- **Change 2 at `backup` (~19.7 s): Apple's way.** Trash can and gift box leave; the step strip builds in the lower third; the old phone fills centre; the cloud stays top.
- **C at `end`:** back to frame 0's choice layout.

| id | at | tension | Line | Shot |
|---|---|---|---|---|
| hook | 0.2 | 4 | "Don't delete your photos before selling." | **Frame 0, moving from frame 1:** DELETE vs ERASE props, **WHICH ONE?** (4 words total on frame 0). Chips **iPHONE · APPLE SUPPORT** and **WHILE SIGNED IN TO iCLOUD** at 0.8 s. Click in the 0.45 s gap. |
| ask | 2.79 | 3 | "So how should you wipe your iPhone?" | Search bar **WHAT TO DELETE BEFORE SELLING IPHONE** (RE-CREATED) drops ~3.1 s, held ≥ 1.5 s. A **?** chip hangs between the props. |
| story | 5.69 | 3 | "Say you got a new iPhone for Christmas." | **Layout change 1.** Card **DEC 25 · EXAMPLE**; gift box opens in the lower third, new phone rises out; old phone with tile grid at left, cloud top with matching tiles, dashed thread. |
| grab | 8.85 | 2 | "So you delete photos off the old one." | Trash can slides in at the old phone; three tiles pop off into it, one per 0.3 s. **EXAMPLE** on. |
| signed | 12.06 | 2 | "But you're still signed in to iCloud." | The dashed thread lights up (cream to bright), the chip **WHILE SIGNED IN TO iCLOUD** grows to a ≥ 64 px label on the thread. |
| low | 14.86 | 1 | "Apple says that removes them from iCloud and your connected devices." | **Low point.** The same three tiles pop off the cloud, then off a second phone labelled **CONNECTED DEVICE**. Plate A1 exact · APPLE SUPPORT. Thud in the **0.9 s pause**. This is the DM frame. |
| backup | 19.69 | 3 | "Apple's way: back up first." | **Layout change 2.** Trash can and gift leave; plate A1 peels. Step **1 BACK UP** prints in the lower third; a cream arrow copies the phone's tiles into a paper backup box. |
| signout | 21.77 | 3 | "Then sign out. Settings, your name, Sign Out." | Re-created Settings card (RE-CREATED): name row, then a **Sign Out** button tapped. The dashed thread snaps and falls slack. Step **2 SIGN OUT** prints. |
| erase | 24.98 | 3 | "Last, Erase All Content and Settings." | Re-created path **GENERAL › TRANSFER OR RESET iPHONE › ERASE ALL CONTENT AND SETTINGS** (RE-CREATED). **Native move:** the erase sheet sweeps the phone blank. The cloud above keeps all 12 tiles. Step **3 ERASE** prints, note **APPLE'S LIST HAS MORE STEPS**. |
| hero | 27.52 | 4 | "Your content won't delete from iCloud when you erase your device." | Push to the cloud (1.00 → 1.08×), still full. Plate A8 exact. In the **1.2 s pause**: hero stamp **WON'T DELETE FROM iCLOUD** (coral) on the cloud. **Screenshot frame**, hold ≥ 1.5 s; stamp peels before `lock` ends. |
| lock | 32.65 | 4 | "Find My and Activation Lock turn off." | Blank phone shows "Hello"; two cream chips **FIND MY** and **ACTIVATION LOCK** flip to **OFF**; a paper tag **READY FOR THE BUYER** hangs on it. Plate A9 small. |
| end | 35.55 | 5 | "So, delete or erase?" | Back to frame 0: DELETE vs ERASE, **WHICH ONE?** ≥ 110 px, scope chips back, no stamp. Cut to frame 0 within 0.5 s of "erase". |

Pacing: a new object every ≤ 1.2 s (tiles, thread, plate, steps, sheet, chips). Fill y 1000–1430: the gift box and trash can in acts A/B, the step strip in act C (silentalarm and cleanphone craft misses). Resting props get about 1 px/frame of constant motion (cleanphone lesson). One coral stamp (hero) only.

**Planned silences** (for hits): 0.45 s after `hook` (click), 0.4 after `ask`, **0.9 after `low`** (thud), 0.4 after `erase` (sheet swish, place it before the next line per cleanphone), **1.2 after `hero`** (stamp, the hero sound), 0.4 after `lock`. Leave ~0.4 s after each heard word end before a hit.

## 5. Open questions and director risks

1. **Ming / Whisper.** "iCloud" may be heard as "I cloud" or "icloud": accept both. "Sign Out." in `signout` sits after two commas; if Ming rushes "Settings, your name," try `say` "Then sign out. Settings... your name... Sign Out." "erase" at the end of `end` gets `tail_fade` 0.3; `say` adds "So... delete, or erase?" (cleanphone's end shape). "Apple's way:" may be read "Apple sway": if so, `say` "Apple's way. Back up first."
2. **"Permanently".** Apple's sentence says deleting "permanently removes them", while our deletephoto film (#30) showed Recently Deleted keeping photos for 30 days. The voice leaves "permanently" out; the plate quotes Apple exactly. No 30-day claim, no Recently Deleted either way. If the jury flags the plate word against #30, the fix is a smaller plate, not a change to Apple's words.
3. **"Connected devices" scope.** Apple doesn't say which devices or which settings (iCloud Photos on or off). We draw one second phone labelled CONNECTED DEVICE and never name it the new phone in a label.
4. **Hero must not overpromise.** "Your content won't delete from iCloud" doesn't mean everything on the phone was in iCloud. That's why `backup` comes first; don't draw tiles that exist only on the phone being restored from the cloud. Don't show photos the viewer deleted at `grab` coming back.
5. **iOS 26 sign-out sheet** offers "Erase this [Device] or Sign Out But Don't Erase". The film shows only the Sign Out tap; don't draw either choice, so we don't pick one for the viewer. Pinned comment can quote it.
6. **Hook is unconditional for 12 s in the voice.** The chip **WHILE SIGNED IN TO iCLOUD** from 0.8 s covers it on screen; jury, judge the hook with the chip.
7. **Left out:** Apple Watch unpair, AppleCare, the sync check, iMessage deregister, eSIM, trusted devices, Apple Pay cards, Parts and Service History, the "no longer have it" branch, Android trade-in. Pinned comment idea (A3): "Apple also says: check that recent changes have synced to iCloud before you sign out."
8. **Backlog:** row 58 notes updated with today's read; three new rows added: 67 gaspump (6/6 with choice card), 68 bluelight (6/6), 69 pressone (5/6; FTC page needs a browser re-read, curl gets 404).

## Log
- 2026-12-24: researched and scripted (run #55). Apple 109511 read by curl, HTTP 200: Published Date now December 17, 2026, warning reworded to "When you're signed in to iCloud … manually deleting items permanently removes them." (was "logged into iCloud … will permanently remove them"); iOS 26 sign-out sheet added. Autocomplete read by curl. scriptlint: OK.
