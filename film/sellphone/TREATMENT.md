# Treatment: "Don't delete your photos before selling." (Factory #55, sellphone)

Voice first (Ming US_James, seed 7), every beat keyed to a word with `at(id, word)`. Engine: `film/cleanphone/film.js` (#54): the wipe, plates, captions, desk pass, orb() motion floor, SFX placement and the last frame rendered as t = 0 are kept; scenes, props and sounds are new. No people, no hands, no music, no AI tag, no Apple logo. Cut paper on dark ink. Source: Apple Support 109511 "What to do before you sell, give away, or trade in your iPhone or iPad" (Published December 17, 2026; BRIEF §3a A1, A2, A4, A5, A8, A9). Coral only for the one hero stamp WON'T DELETE FROM iCLOUD, on the cloud, never on the phone.

## Benchmarks
| Benchmark | Learn | Don't take |
|---|---|---|
| cleanphone (#54, r2 7.1, Truth 8.5) | The choice card on frame 0, the desk with a job in every act, orb() so no prop is ever still, the last frame drawn as t = 0, a stamp with its own thunk + ink press, plates that peel before the act changes. | Its hero sheet was a flat strip and its push was too small to see; the top 15 % sat empty. Here the native move (the erase sheet) is a full cream sheet that covers the whole phone, and the cloud fills the top of every act. |
| deleteapp (#53, r2 7.0) | Box-check every plate entrance against every prop (OVERLAP_RUN); a hit placed 0.4 s after the heard word. | A stamp held 0.6 s and left on the end card. Here the stamp holds in the 1.2 s pause with a 1.00 → 1.08 push and peels before `lock` ends. |

## Three structures
1. **The choice (chosen).** Frame 0: DELETE (photo prints falling into a paper trash can) against ERASE (a phone with a cream sheet sliding over it) under WHICH ONE?. The Christmas story makes you pick delete; the cloud and the connected phone lose the same photos; Apple's three steps; the erase sheet wipes the phone and the cloud keeps every tile; back to the choice.
2. A checklist of Apple's steps on one phone. Rejected: no stake and no guess for the viewer; the "delete reaches iCloud" danger would be a footnote.
3. A myth-buster opening on an empty iCloud. Rejected: it shows the answer first and overclaims (Apple says the deleted items, not the account).

## Native move: the erase sheet vs the trash can
Delete = single photo tiles pop off the screen into a paper trash can (and their twins pop off the cloud and the connected device). Erase = one cream sheet slides down over the whole phone in one stroke, then lifts off and falls to the desk, leaving the screen blank with "Hello". Never the trash can for erase, never the sheet for delete.

## Layout
- **A the choice (hook, ask).** WHICH ONE? banner; trash can + photo prints (DELETE on the can) left, phone (380 wide) with the sheet (ERASE on the sheet) right; a print tumbles into the can and the sheet slides down by 0.3 s. Chips iPHONE · APPLE SUPPORT and WHILE SIGNED IN TO iCLOUD from 0.8 s. Search bar (RE-CREATED) on the click after the hook; ? between the props after "iPhone?". Desk: a trade-in mailer and two loose prints.
- **B the story (story, grab, signed, low).** Wipe. The cloud (12 tiles) across the top; old phone left (12 tiles, EXAMPLE on its screen), new phone rises out of a gift box on the desk at right (DEC 25 · EXAMPLE sticker on its screen); dashed threads tie the cloud to both phones; WHILE SIGNED IN TO iCLOUD on the threads. `grab`: a trash can slides onto the desk; three tiles pop off the old phone into it. `signed`: the threads light up, the chip grows to 64 px. `low`: the old phone sinks to the desk, A1 (both sentences, exact) slides in left; three tiles pop off the cloud on "iCloud", then off the second phone (CONNECTED DEVICE) on "devices"; thud in the 0.9 s pause.
- **C Apple's way (backup, signout, erase, hero, lock).** Wipe (A1 is gone with act B). The cloud across the top (720 px, full); the phone left (380 wide); a right column; the numbered strip 1 BACK UP · 2 SIGN OUT · 3 ERASE builds one step per line under it, then APPLE'S LIST HAS MORE STEPS. `backup`: a cream arrow copies tiles into a paper backup box. `signout`: a re-created Settings card (RE-CREATED): name row, Sign Out tapped; the threads snap and fall slack; the backup box drops to the desk. `erase`: the re-created path card (GENERAL › TRANSFER OR RESET iPHONE › ERASE ALL CONTENT AND SETTINGS, RE-CREATED); the erase sheet sweeps the phone blank; the cloud keeps every tile. `hero`: A8 exact in the right column, the cloud pushes 1.00 → 1.08, stamp in the 1.2 s pause. `lock`: "Hello" on the blank phone, FIND MY and ACTIVATION LOCK flip to OFF, A9 small, READY FOR THE BUYER on the screen.
- **D the end (end).** Wipe to frame 0's layout, SO, DELETE OR ERASE? as the big caption, one-frame swap to WHICH ONE?; the last frame is drawn as t = 0.

## Line → picture
| id | Line | Picture |
|---|---|---|
| hook | Don't delete your photos before selling. | Frame 0 moving: a print falls into the can, the sheet slides over the phone; chips at 0.8 s. Click: search bar. |
| ask | So how should you wipe your iPhone? | Search bar held; ? drops between the props; click. |
| story | Say you got a new iPhone for Christmas. | Wipe; cloud, old phone, threads; the gift box opens on "new", the new phone rises on "iPhone". |
| grab | So you delete photos off the old one. | Trash can slides in on "delete"; three tiles fall into it from "photos". |
| signed | But you're still signed in to iCloud. | Threads light on "signed"; chip grows to 64 px. |
| low | Apple says that removes them from iCloud and your connected devices. | Old phone sinks to the desk; A1 slides in on "Apple"; tiles pop off the cloud on "iCloud", off the CONNECTED DEVICE on "devices"; thud in the pause. |
| backup | Apple's way: back up first. | Wipe; step 1 prints; tiles copy into the backup box on "back up". |
| signout | Then sign out. Settings, your name, Sign Out. | Settings card; name row on "name"; Sign Out tapped on "Sign Out"; threads snap; step 2. |
| erase | Last, Erase All Content and Settings. | Path card; the sheet sweeps the phone on "Erase"; step 3 and the note. |
| hero | Your content won't delete from iCloud when you erase your device. | A8; cloud pushes; stamp on the cloud in the pause. |
| lock | Find My and Activation Lock turn off. | Hello; two chips flip OFF; A9; READY FOR THE BUYER. |
| end | So, delete or erase? | Wipe to frame 0; big caption; loop. |

## Motion floor
Every prop at rest rides a small constant-speed orbit (`orb`, whole turns per loop, about 1 px a frame), so no frame holds still and the end card meets frame 0 exactly.
