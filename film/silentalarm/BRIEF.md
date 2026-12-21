# Does silent mode stop your alarm?

Factory backlog row 62 · slug `silentalarm` · researched 2026-12-21 (run #52). Channel: Tech, explained (not named in the script). American English, US audience, Ming US_James (seed 7, `"engine": "ming"`), **no music**, **no people** (a paper iPhone, one giant paper alarm clock face, a paper Ring/Silent switch, chips, stamps and labels only), **no AI tag** anywhere (LESSONS, Not slop). 12 lines, **90 words**, every line ≤ 10 words, no mid-line "?" (offlinemaps: Ming reads it at 1.69 w/s). Chained `at` (2.8 w/s + pauses) gives `dur` 38.0 s; recent films came back at about ×0.92 of the chain, so **expect about 35 s** (window 30–38 s). If it runs over 38 s, cut in this order: `quiet` pause 0.4 → 0.25; `fix` pause 0.9 → 0.7; drop "Apple says so." from `dnd`.

**Truth stance:** one Apple page, read raw today. Silent mode (Ring/Silent switch or Action button) and Do Not Disturb **don't affect the alarm sound**; the alarm **still sounds**. When an alarm **only vibrates**, Apple says to make sure its sound **isn't set to None**. When it's **too quiet**, Apple says to **set the volume** (volume buttons, or Settings › Sounds & Haptics). **Never say or imply that volume doesn't matter.** Scope: **iPhone Clock app alarms only**. Nothing about Android, Samsung, Apple Watch, third-party alarm apps, timers, or what happens when the phone is off (none read today).

**Spacing:** not a battery film (lowpowermode posted Dec 20 was). Third iPhone-settings film in a row after lowpowermode and the "check yours" pattern; vary the hero device: this film's hero is a **paper alarm clock face**, not a battery icon or a phone-in-a-coral-stamp. The phone is secondary.

## 0. Packaging score: 6/6 (PERFORMANCE.md §7)

| # | Mark | Score | Why |
|---|---|---|---|
| 1 | Mine | 1 | Nearly every iPhone owner sets an alarm in Clock. |
| 2 | Myth / threat | 1 | Belief broken: "silent mode mutes my alarm" (people set a second alarm or leave the ringer on). Stake: sleeping through it. |
| 3 | Frame-0 test | 1 | One-second check: is your phone on silent right now? Frame 0: **IS YOURS ON SILENT?** (4 words). |
| 4 | Takeaway | 1 | Silent is fine. Clock › Alarms › Edit › tap the alarm › Sound: make sure it isn't None. Too quiet: set the volume. |
| 5 | Title | 1 | **"Silent Mode Won't Stop Your Alarm 😮"** (6 words, thing first, consequence verb). |
| 6 | Searched | 1 | Google autocomplete read by curl 2026-12-21 (hl=en, gl=us, firefox client): "does silent mode silence alarms", "does silent mode turn off alarms", "does silent mode mute alarms", "does silent mode stop alarms iphone", "does silent mode stop alarms from ringing", "will my alarm go off on silent iphone", "will my alarm go off on silent and do not disturb". |

**Main search phrase:** `does silent mode stop alarms`. Spoken inside 5 s as "Silent mode won't stop your alarm" (0.2 s) and "Do Not Disturb" (≈ 2.8 s). Shown as a re-created search bar **DOES SILENT MODE STOP ALARMS** + RE-CREATED tag at about 3–5 s, held ≥ 1.5 s. SEO captions: **silent mode alarm**, **will my alarm go off on silent iphone**, **iphone alarm only vibrates**.

**DM-able moment:** `fix`: "it only buzzes" is the alarm's **Sound set to None**, not silent mode. Screenshot frame: the paper Sound row **SOUND · NONE** with a coral ring and Apple's plate "If your alarm only vibrates, make sure that your alarm sound isn't set to None." · APPLE. The kind of thing you send to the friend who sets three alarms.

## 1. Topic and one hard idea

**Apple's own alarm page says silent mode and Do Not Disturb don't affect the iPhone alarm sound, and that an alarm that only vibrates should be checked for a Sound set to None; so the switch you flip at night isn't the thing to check, the alarm's Sound row is.**

**Backlog hook check.** "Silent mode won't stop your alarm." (6 words) is kept: belief turned over, about something the viewer uses every night, and it is Apple's own claim ("the alarm still sounds"). Unlike wifibattery's "won't save", no hedge is needed: Apple states it flatly.

## 2. Hook options

1. **"Silent mode won't stop your alarm."** (chosen, 6) The belief, the stake (your alarm) and both search words in one line; Apple's own sentence backs it.
2. "Is your phone on silent right now?" (7, rejected as voice; kept as frame-0 text **IS YOURS ON SILENT?**) A test is strongest on screen; spoken first it delays the myth and runs one word over.
3. "Your alarm ignores the silent switch." (6, rejected) "Ignores" sounds like a bug; Apple describes a design rule, and it leaves out the Action button.

## 3. Facts used

Read **2026-12-21**. "curl" = fetched raw by curl (`-A Mozilla/5.0`, HTTP 200, tags stripped, read word for word). Quotes are exact; "…" marks each cut.

| # | Source | Read how | Lines |
|---|---|---|---|
| A | **Apple Support, "How to set and change alarms on your iPhone"**, https://support.apple.com/en-us/118444, Published Date: November 30, 2026 | curl, HTTP 200 (raw read 2026-12-21) | every line |
| S | Google autocomplete (suggestqueries.google.com, hl=en, gl=us), 2026-12-21 | curl | search phrase only, never on screen as a claim |

### 3a. Exact source strings the picture may quote (copy exactly)

From **A** (section "If the alarm volume is too low or quiet" unless noted):
1. "Do Not Disturb, the Ring/Silent switch, and Silent mode don't affect the alarm sound."
2. "If you use the Ring/Silent switch or Action button to turn on Silent mode or turn on Do Not Disturb, the alarm still sounds."
3. "If you have an alarm that doesn't sound or is too quiet, or if your iPhone only vibrates, check the following:"
4. "Set the volume on your iPhone. If your alarm volume is too low or too loud, press the volume up or volume down button to adjust it. In the Settings app, you can also tap Sounds & Haptics and drag the slider under Ringtone and Alerts."
5. "If your alarm only vibrates, make sure that your alarm sound isn't set to None. Open the Clock app, tap the Alarms tab, then tap Edit. Tap the alarm, then tap Sound and choose a Sound."
6. (section "How to set an alarm") "Sound: Tap to pick a sound that plays when the alarm sounds."
7. (section "How to change the alarm's volume") "In iOS 27, you can set volume specifically for an alarm instead of setting one volume for both your ringtone and alarm. In the Settings app, tap Sounds & Haptics. Under Alarms and Timers, turn off Match Ringtone Volume and then set your preferred alarm volume." (**not used in voice**: version-scoped; fine print/description only.)
8. "When you use StandBy, haptics for your alarms are disabled." (**not used**: a second idea, per the backlog note.)
9. "If you connect headphones to your iPhone, the alarm plays at a set volume through the built-in speakers on your iPhone as well as wired and wireless headphones." (**not used**; possible pinned-comment bonus fact.)

**Wording choices tied to sources**
- `hook` "Silent mode won't stop your alarm.": A1 + A2 ("don't affect the alarm sound", "the alarm still sounds"). Chip from 0.8 s: **RING/SILENT SWITCH OR ACTION BUTTON · APPLE**.
- `dnd` "Do Not Disturb won't either. Apple says so.": A1. Plate A1 exact.
- `ask` "So why do some alarms only buzz?": A3 lists "only vibrates" as a real case. Neutral question; it presumes nothing beyond what Apple lists.
- `story` "Say you set one for six thirty.": **our example** (tag **EXAMPLE** on every frame that shows 6:30). 6:30 AM is our number.
- `flip` "Then you switch your iPhone to silent.": A2 (switch or Action button; the voice says "switch", the picture shows the Ring/Silent switch and a small ACTION BUTTON chip so both models are covered).
- `ring` "Six thirty comes. It still rings.": A2 "the alarm still sounds". EXAMPLE.
- `low` "But one morning, it only buzzes.": A3 "if your iPhone only vibrates". **Low point.** Our example story; card **ANOTHER MORNING · EXAMPLE**. Never "you slept through it", never "it failed".
- `fix` "Apple's fix: make sure its sound isn't set to None.": A5, Apple's own words ("make sure that your alarm sound isn't set to None"). Never "None causes it" as our claim; this is Apple's check.
- `quiet` "If it's too quiet, Apple says set the volume.": A4. Keeps volume in the film on purpose (the brief forbids "volume doesn't matter"). Chip **VOLUME BUTTONS · OR SETTINGS › SOUNDS & HAPTICS · APPLE**.
- `do1` + `do2` "Check yours now. Open Clock, then Alarms, then Edit." / "Tap the alarm, tap Sound, and pick a sound.": A5 steps in Apple's order ("choose a Sound" → "pick a sound"; A6 uses "pick").
- `end` "Is your alarm set to None?": yes/no, loops to frame 0.

## 3b. Truth rules for the director and jury (check every frame)

1. **Scope chip from 0.8 s:** **iPHONE CLOCK ALARMS · APPLE** ≥ 44 px, held to ~6 s. Never Android, Watch, third-party apps.
2. **Volume matters.** No muted-speaker icon next to "still rings"; no chip like VOLUME DOESN'T MATTER. The `quiet` line keeps Apple's volume step on screen.
3. **Silent is a switch state, not a sound setting.** Draw the Ring/Silent switch in the silent position (orange strip showing is Apple's real cue, but we draw it coral-free: use a plain cream "SILENT" label next to it, coral is for the one hero stamp).
4. **EXAMPLE stays on screen every frame 6:30 shows** (lowpowermode and offlinemaps both dropped it for a whole act).
5. **Only vibrating ≠ silent mode.** At `low`, the switch is still visible in the same position as at `ring` (so sound-off viewers see the switch didn't change between "rings" and "buzzes"); the difference is the Sound row, revealed at `fix`.
6. **No stamp that says FIXED or GUARANTEED.** The hero stamp quotes Apple's verb: **SOUND ≠ NONE · APPLE** (draw the ≠ on the stamp's first frame, LESSONS publicwifi/whatif-password).
7. **Re-created UI is tagged RE-CREATED** (Clock › Alarms edit sheet, Sound row, Settings › Sounds & Haptics). Generic phone: round punch-hole, no logo.
8. **End card hints nothing:** the Sound row shows an empty value slot (neither "None" nor a tone name) with **SET TO NONE?** ≥ 110 px. Cut to frame 0 within 0.5 s of "None".
9. **No StandBy, headphones or iOS 27 alarm-volume lines in voice.** iOS 27's separate alarm volume (A7) may appear only as ≤ 36 px grey fine print under the volume chip, scoped **iOS 27**.

## 4. Tension arc and shot ideas per line

Tension row: **4 3 3 3 3 2 1 4 3 4 4 5** (hook, dnd, ask, story, flip, ring, low, fix, quiet, do1, do2, end). Belief broken; Apple backs it; the open question; the example; the switch; relief (it rings); **low point** (it only buzzes); Apple's fix; volume; do it now (two lines); the viewer's own alarm is the top.

Time cards (example story, tagged **EXAMPLE**): **NIGHT · 11 PM** is *not* used (no clock time we don't need); **6:30 AM · EXAMPLE** at `story`/`ring`; **ANOTHER MORNING · EXAMPLE** at `low`.

**Hero object:** one giant paper alarm clock face (≥ 760 px wide, cut-paper, bells on top, hands at 6:30) and a paper iPhone (≥ 380×670) with a big Ring/Silent switch drawn on its edge. **Native move: the bells.** The clock's two paper bells shake on every ring (a cream sound-arc fan pops out of them); at `low` the bells stay still and the whole clock just **buzzes sideways** (vibration lines, no arcs). At `fix` the clock flips over like a card to reveal its back: the **SOUND · NONE** row. At `do2` "None" is swapped for a tone name and the bells ring again. Same clock opens and closes the film.

**Layout changes (two across the middle third):**
- **A (0–8.9 s) the test.** Clock centre-top ringing, phone below with the switch flipped to SILENT; frame 0 glides ≥ 300 px (clock slides in from the right, already ringing at t=0).
- **Change 1 at `story` (~9 s): the bedside.** A paper nightstand band across y 1000–1430 (fill the lower third): phone lies on it, clock above; 6:30 card.
- **Change 2 at `fix` (~20 s): the edit sheet.** Push in on the clock flipping to its back; the re-created Clock edit sheet fills the frame (Repeat, Label, **Sound**, Snooze rows, Apple's own option names A6 order), Sound row ringed.
- **C at `do1`→`end`:** three big tap chips **CLOCK › ALARMS › EDIT**, then the Sound row, then the end card.

| id | at | tension | Line | Shot |
|---|---|---|---|---|
| hook | 0.2 | 4 | "Silent mode won't stop your alarm." | **Frame 0, moving from frame 1:** giant clock face ringing (bells shaking, sound arcs), phone below with its switch in SILENT. Headline **IS YOURS ON SILENT?** (4 words, the only words on frame 0). Chip **iPHONE CLOCK ALARMS · APPLE** at 0.8 s. Icon thump in the 0.45 s gap. |
| dnd | 2.79 | 3 | "Do Not Disturb won't either. Apple says so." | Moon tile (Do Not Disturb, drawn by us, RE-CREATED) slides onto the phone; the bells keep ringing through it. Plate A1 exact · APPLE. Search bar **DOES SILENT MODE STOP ALARMS** (RE-CREATED) drops in ~3.5 s. |
| ask | 6.0 | 3 | "So why do some alarms only buzz?" | Bells freeze; the clock shivers sideways with vibration lines (preview of the low point), a **?** chip. |
| story | 8.9 | 3 | "Say you set one for six thirty." | **Layout change 1.** Nightstand band; card **6:30 AM · EXAMPLE**; clock hands sweep to 6:30. |
| flip | 11.7 | 3 | "Then you switch your iPhone to silent." | Close on the phone edge: paper switch flicks (paper click), label **SILENT**; small chip **OR ACTION BUTTON**. |
| ring | 14.5 | 2 | "Six thirty comes. It still rings." | Clock hits 6:30, bells shake, arcs fan out big; the switch is still on SILENT in frame. Quote chip A2 "…the alarm still sounds." · APPLE. |
| low | 17.24 | 1 | "But one morning, it only buzzes." | **Low point.** Card **ANOTHER MORNING · EXAMPLE**. Same switch, same position. Bells dead still; the clock only buzzes sideways (vibration lines, no arcs). 0.7 s pause: a dry buzz SFX. |
| fix | 20.09 | 4 | "Apple's fix: make sure its sound isn't set to None." | **Layout change 2.** Clock flips to its back = re-created edit sheet; Sound row reads **NONE**, coral ring; hero stamp **SOUND ≠ NONE · APPLE** in the 0.9 s pause; plate A5 first sentence exact. **Screenshot frame**, hold ≥ 1.5 s with a slow push. |
| quiet | 24.56 | 3 | "If it's too quiet, Apple says set the volume." | Paper volume buttons on the phone edge press up; slider **RINGTONE AND ALERTS** (RE-CREATED) drags right; chip **VOLUME BUTTONS · OR SETTINGS › SOUNDS & HAPTICS · APPLE**. Fine print ≤ 36 px: **iOS 27: SEPARATE ALARM VOLUME OPTION**. |
| do1 | 28.17 | 4 | "Check yours now. Open Clock, then Alarms, then Edit." | Three tap chips land one per word: **CLOCK › ALARMS › EDIT**, coral tap rings (RE-CREATED). |
| do2 | 31.69 | 4 | "Tap the alarm, tap Sound, and pick a sound." | Sound row: **NONE** slides out, a tone name slides in (use a generic word **A SOUND**, not a real Apple tone name unless the director checks one on a device); the clock flips back and rings. |
| end | 35.4 | 5 | "Is your alarm set to None?" | Clock still (no ring, no buzz), Sound row with an empty value slot, **SET TO NONE?** ≥ 110 px; cut to frame 0 within 0.5 s of "None". |

Pacing: a new object every ≤ 1.2 s. Fill y 1000–1430: nightstand band and phone live there. One coral stamp (hero); coral tap rings only.

**Planned silences** (for hits): 0.45 s after `hook` (ring thump), 0.4 after `ask`, 0.6 after `ring` (bell ring flourish, short and dry, no long ring-out: darkmode's clink made Whisper invent words), **0.7 after `low`** (buzz), **0.9 after `fix`** (stamp, the hero sound), 0.5 after `do2` (bells again).

## 5. Open questions and truth risks for the director

1. **Ming risks.** "Do Not Disturb" at line start: Ming sometimes drops a name at the start of a short line (gps); if Whisper misses it, set `say` to "And Do Not Disturb won't either." "None" at line end may be heard as "nun"/"none": `names` doesn't cover it; if the listen check fails, add a none/nun homophone to voiceover.py's SAME map rather than reword. `fix` uses a `say` with a full stop after "Apple's fix" instead of the colon.
2. **Ring sound design.** The alarm ring is the story's sound; keep it a dry paper "bell" tick pattern ≤ 0.4 s per hit, never a real iPhone alarm tone (Apple's sounds are theirs; and long ring-outs break the SFX gate).
3. **Action button.** iPhone 15 Pro and later have an Action button instead of the switch. Voice says "switch your iPhone to silent", picture shows the switch plus an **OR ACTION BUTTON** chip; don't draw an Action button glyph we can't verify.
4. **Don't invent the vibrate-only cause.** The page gives "Sound set to None" as Apple's check for vibrate-only, not as the only cause. Voice and stamp say "Apple's fix" / "make sure", never "this is why".
5. **End-question shape:** yes/no. Pinned comment idea: "Plugging in headphones? Apple says the alarm plays through the iPhone speaker too." (A9).
6. **Left out:** StandBy haptics (A8), iOS 27 alarm volume (A7, fine print only), changing the clock time manually, Siri, Android/Samsung/Apple Watch (no page read), phone-off behavior.

## Log
- 2026-12-21: researched and scripted (run #52). Apple 118444 curl 200, Published Date November 30, 2026 (same as the backlog's Dec 7 read), read raw; quotes A1–A5 unchanged since Dec 7. Autocomplete read by curl. scriptlint: OK. Backlog rows 64–65 added (deleteapp 6/6 from Apple 101550 + Google Play 7018481; cleanphone 5/6 from Apple 108765), all read by curl today.
