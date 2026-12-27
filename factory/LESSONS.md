# Factory lessons

The factory's memory of what made videos better or worse. Every run reads this before starting and adds to it at the end (skill step 8). Keep each lesson one line, concrete, with the video it came from. Remove a lesson when a later video proves it wrong.

Isac's standing ask (2026-10-23): each video must be better than the last. Look at every video harshly, criticise everything, learn, and never repeat a mistake.

## What the numbers say (31 posts, read 2026-11-03; full analysis in `factory/PERFORMANCE.md`)
These outrank every craft lesson below: views follow the topic and title, not the polish.
- Jury score barely predicts views (ρ 0.19 over 11 Shorts: hallucinate and gps at 8.2 got 135 and 50; incognito at 7.5 got 843 in 6 h). Keep Truth strict; don't spend a fix round chasing 0.2 points.
- Winners break a belief about something the viewer uses or hand them a test in frame 0: incognito "doesn't make you invisible" 843 (6 h), noise "Find the cat in this static" 1,319, battery "already shrinking" 455, memory "forgets your name" 441, Delta 13years 1,251.
- Flops explain a thing instead: definitions (agent 14), flattering premises (phonephoto 22), textbook titles (gps 50), myths that are already fixed (strawberry 14), insider lists (gta-leonida 116).
- Score every topic on the six-point packaging score (PERFORMANCE.md §7: mine, myth/threat, frame-0 test, takeaway, title, searched) before the researcher starts; make only 4/6 or more. Retro ρ 0.85 with views, fitted after the fact, so re-check it after 10 more posts.
- Titles: the everyday thing in the first three words, ≤ 7 words, Title Case and one emoji, a consequence verb ("Really Hides", "Is Shrinking", "Forgets"). Never "#Shorts", never "Actually Is".
- TikTok's public page shows whether a post is pushed: `indexEnabled` is set on every served post and missing on every 0-play one (noise, battery, qrcode, phonephoto, agent, the hallucinate repost). The AI label was on all 14, served ones included. Check `served` with `python3 factory/stats.py` an hour after each TikTok.
- Long-form on a channel without subscribers gets nothing (cables 21 views in 10 days). Hold long-form on Tech, explained until Shorts have built an audience.
- Delta's 161k subscribers don't carry views (1,251 → 312 → 116). One feeling every gamer has (the 13-year wait) beats Rockstar's own place names.

## Real numbers, first stats review (2026-10-24, under 5 h after posting; early signal)
- Every video lost almost everyone at 0:01. The dark, text-heavy title card on frame 0 is the problem. Open on one huge moving object, ≤ 5 words, hook spoken ≤ 6 words.
- 80 s is far too long: average watch 10–16 s. Make 30–45 s, never over 59 s.
- Story and puzzle beat abstract: Hallucinate (real lawyers) best completion 9.1 %, Strawberry (a puzzle) most views 220; Next word (abstract) worst at 3 %.
- Never repost a video: the duplicates got 0–70 views (TikTok suppresses them).
- Zero shares, follows and comments so far: end with a one-word-answer question to pull comments.

## What the viral "What if" stickman channels teach (studied 2026-10-24)
Example Isac sent: Jeremy Bearimy (@JeremyBearimyTheory), "What If You Could See 10 Seconds Into the Future?" 252k views. Its channel feed (read 2026-10-24) shows the pattern: 1–2 uploads a day, all titled "What if you/your …?". The hits are about **your own body or senses** ("What If Your Heart Beat 10x Faster?" 491k, "What if You Stopped Feeling Pain?" 352k, "…See 10 Seconds Into the Future?" 252k). The powers and money ones flop (Firebending 4k, Control Water 5k, Infinite Money 11k).
- Title in second person, about the viewer's own body, phone or day: "What if your phone…", "Why your…", never "How X works" alone (bearimy feed).
- One dial turned to an extreme number ("10x", "10 seconds", "100x") beats a vague superpower; give the number in the title (bearimy feed).
- Structure as escalating consequences (second → minute → day → year); each step is a new picture (bearimy format).
- Run a "what if" spin on a sourced fact, e.g. "What if GPS forgot Einstein?", "What if your password were 20 letters?": the hook of a hypothetical, with our true answer. That is the edge they don't have.

## The most viral explainer Shorts channels (studied 2026-10-24, YouTube feeds)
- **Zack D. Films** is the benchmark: ~5 Shorts a day, almost every one 1–14M views within 1–3 days (feed read 2026-10-24). Top this week: "Why ChatGPT Contradicted Itself 🤔" 14.0M, "Why Consistency Beats Hard Work 🤔" 9.4M, "Why Most Sperm Never Reach The Egg 🤔" 7.8M, "How Banana Slugs Glide Across Razor Blades 😮" 7.2M, "How Pencil Sharpeners Work 🤔" 2.7M.
- **Branch Education** (closest to our hardware niche) gets far less: 0.1–0.8M per Short ("Printing 92 GPU Chips in Just 18 Seconds! 🤯" 0.3M). Pure gadget mechanics cap out; human stakes travel.
- Copy: titles are 4–8 plain words, "Why …" / "How …" / "The … Who …", Title Case, one emoji at the end (🤔 for why/how, 😮 for wow, 😱 for danger). No colon, no "explained", no channel name.
- Copy: pick topics where tech meets the body, a person or a surprise ("Why ChatGPT contradicted itself", "the man who…"). Our AI topics fit; frame them around what the viewer saw happen.
- Copy: a named person or a single object on screen, one fact, one twist; no lists.
- Don't copy: the volume (5/day) or anything unsourced; our edge is that every claim checks out.

## Not slop (the backlash against AI channels, 2026-10-24)
Viewers are pasting anti-"AI slop" comments under channels with AI scripts, AI animation and AI voices. Ours must read as made with care, and must be honest:
- Every video carries something checkable: a named source on screen and in the description, a real date, a real number. Slop has none (house rule since #1; now mandatory on YouTube too).
- The picture is hand-built (paper props, stamps, rulers, our palette), never generated stock or AI imagery; nothing morphs, no uncanny hands or faces (Isac's no-AI-look rule).
- **No AI tag (Isac, 2026-11-03: "remove ai tag everywhere").** YouTube Altered content: **No**; no "AI voice" line in titles, descriptions, captions or pinned comments; no #ai hashtag (use the precise topic tag instead, e.g. #chatgpt). YouTube only asks for the label on *realistic* altered content (a real person made to say something, a real event or place altered, a realistic scene that didn't happen, generated music); a stock narrator voice over our hand-made, plainly illustrated animation is none of those (https://support.google.com/youtube/answer/14328491). The one exception: if a film ever uses a cloned real person's voice or realistic generated footage, it gets the label. Never claim the voice is a human's; if a viewer asks, answer honestly. (Replaces the 2026-10-24 rule to disclose the voice on every post.)
- Quality over count: 2 a day only while each passes the gate (since 2026-11-03: jury 7.0+ with Truth 8.5+ and packaging 4/6+, Isac's call after the views analysis; 7.4 from 2026-10-28 until then); if a run can't, skip that slot rather than post filler.
- Reply to real comments in the first hour with a sourced extra fact; a creator who answers isn't a slop farm.
- Never post the anti-slop copypasta or reply to it with arguments; answer a "this is AI" comment with the source link and what we made by hand.

## What ernestosoftware's viral reel teaches (studied 2026-11-04)
Post: x.com/ErnestoSOFTWARE/status/2117765472141664455 (125k views, 17k likes on a reel he says Claude made in under an hour; the skill is behind a follow gate, so we studied the 10 s "anatomy" video instead). It splits the reel into 7 layers: footage (an animated character), dialogue, captions, 55 cuts, story arc, music, real footage.
- Measure pace, don't eyeball it: `film/tools/pacecheck.py` on our 13 posted Shorts found motion over 0–3 s lines up with views (Spearman 0.74) while overall motion doesn't (0.12). Winners 0.24–0.78, flops 0.13–0.22 (agent 0.13, gps 0.13, strawberry 0.17). `make.sh mix` now writes it to out/pace.txt.
- We cut almost never: 0–1 hard cuts per film against his 55. Our glides and wipes keep motion up, so this isn't a rule yet; try one film built on hard cuts (a new picture every 0.6–0.8 s in the first 6 s) and compare its pace.txt and views.
- A story arc beats a flat explanation: his has a low point ("you're gonna be a nobody"), time-jump cards ("3 MONTHS LATER", "YEARS LATER") and a rise to the payoff. The researcher now scores tension per line and needs one dip and a highest last beat.
- Real footage at the end proves the story: our version is the sourced document, date or number on the hero hold (already a "not slop" rule; keep it).
- Captions are one or two huge stacked words a beat, which matches our "≤ 5 words on frame 0"; his are bold condensed caps.
- "Stop sounding like AI" is his whole pitch: `film/tools/scriptlint.py` now fails stock AI phrases before the voice is synthesized.
- Don't copy: the follow-gated "free skill in comments" funnel (TIKTOK-PLAYBOOK, What we don't do) or the AI-generated character (Isac's no-AI-look rule).

## Hook and first frame
- Frame 0 shows the conflict, never the answer (strawberry r1: the answer on frame 0 killed the reason to watch).
- A tease hidden in frame 0 must be visible on a 540-wide phone frame: a 45 % brightness bias was invisible; it took ~90 % cream inside the lens, held 0.35 s (noise r2).
- A mid-film re-hook chip must not sit on the frame-0 puzzle image; with sound off it rewrites the puzzle's answer (noise r2: LOOK FAMILIAR? over the static implied the cat was hidden in it).
- A real document or object on frame 0 (a court filing) reads as "not AI" and gets the stamp hit in under 1.5 s (hallucinate, jury 8.2).
- Frame 0 shows the stake fully printed: a counter caught mid-roll ("$9" on the way to $96 BILLION) reads as a different, smaller number (gpus r2). Animate around the number, not the number itself.

## Story and retention
- Making the viewer the subject ("TikTok bet you'd watch this", their own swipes as clues) gave the best-paced first 16 s yet (fyp, jury 8.1).
- A true story with a named place and year carries the first 30 s better than an abstract explanation (hallucinate).
- A paper prop the viewer can read (a re-created report, a frequency card with a number struck through) lifts a tail better than another diagram (gps r1, the 10.23 → 10.22999999543 MHz card).
- The second half sags when two props in a row hold for 10+ s; slap a new object in every 3–4 s (hallucinate r1, 52–64 s).
- Say the payoff once; repeated beats cost retention (strawberry r1).
- A film that drops across jury rounds (temperature 7.5 → 7.2 → 6.9) is being patched, not fixed: each fix round must re-run every LESSONS check (frame-0 words, fill, SFX on the mix) before the next jury, and after a drop, park the film rather than add more props.
- Two films in a row (temperature, password) stalled at 7.2–7.5 and fell with each round, while qrcode and memory passed at 8.0. Fresh juries keep finding new issues, so fix rounds can't climb: the first cut has to land near 8. Spend the effort before the first render on one hero stamp, a hand-made hero prop instead of icon-kit art, no stretch over 1.5 s without voice, and a screenshot frame planned in the brief (password r1–r3).
- Show the bridge between mechanism and money on screen, not just in the voice: "90 % from data centers" and "now it trains AI" never met on screen, so a 14-year-old couldn't connect them (gpus r2). Re-use an earlier prop to close the loop rather than a new one.
- The hero needs a still screenshot hold of at least 1 s: phonephoto's clean averaged face plus stamp was fully on screen for only 0.35 s before a zoom-out, so the best image of the film couldn't be screenshotted (phonephoto r2). Plan the hold in BRIEF §0 and never exit the hero with a zoom.
- A loupe on the payoff must magnify what the line claims: one over the averaged, "clean" face showed blocky pixels and read as still grainy (phonephoto r2).
- A 0.1 drop between rounds (7.5 → 7.4) is within jury noise; the park rule is for real drops of 0.3+ or a fix round that adds props (phonephoto).
- Frame 0 must move from the first frame: a planned ±4 px wiggle measured 0.075 mean frame difference and read as a still card (agent r1). Give it a visible glide (≥ 300 px over the first second) while frame 0 itself stays fully printed.
- Plan every big-beat sound in the BRIEF with its silence: the SFX gate needs ~1.1 s of clear voice gap, so closing a dead tail later can silently cost the hit (agent r2 lost the gate thump that way). Reserve the gap before the first render.
- Check every label's box against its prop's box on the final frames, not the plan: ACT sat on the clicker box and a print crossed x 930 after a re-size (agent r2, repeats qrcode r2).
- No unplanned still stretch over 1.0 s while the voice runs: the twist scene froze for 1.87 s before the stamp (wifi r2). Build the proof on the words (slide the oven in on "microwave", grow the bracket on "frequency") so the stamp lands on a moving frame.
- Empty stage under a wipe has now cost a point in gps r1, wifi r1 and wifi r2: build the next scene in full (props, labels, caption) under the tear's first frame, and check the wipe frames on the render before the jury.
- End within 0.5 s of the last word: a 1.2 s still tail after "no." to dodge a Whisper 30 s window artifact cost Loop a point (wifi r2). Fix the Whisper artifact by merging the end lines into one take, not with dead air.
- Coral is for the one hero stamp and the YES/NO chips only: coral wipe edges and coral caption words diluted SAME BAND (wifi r2).
- A thump whose energy is all in 180–400 Hz is near-silent on a phone speaker at −26 dB RMS; keep its body there but layer a 1–3 kHz paper-slap transient and aim for about −18 dB RMS, still ≥ 3 dB under the voice (wifi r2).
- A first cut at 6.9 doesn't reach 7.4 in one fix round (wifi 6.9 → 7.1); the plan table alone isn't enough. Before the first jury, the director watches the render at phone size for empty stages, frozen stretches and props too small to read (wifi r1: grey-square fridge, 20 px stamp).
- A fix round must never add a new beat: the orchestrator asked for a new "it says it carried the one" line in math r1 and the r2 jury found it on the wrong chat and scored Truth down (7.5 → 7.0). Fix rounds fix; new ideas wait for a new film (math r2).
- Read the topic's current research before writing the hook: "Your chatbot doesn't calculate" was contradicted by Anthropic's March 2025 interpretability post, which the researcher never read (math r1). For any AI-capability claim, search the model makers' own research pages first and phrase it for 2026 models.
- One interpretability study of one model is not "your chatbot": scope the claim to the model in the voice or on screen ("one model, in its head") (math r2).
- A quote chip goes on the claim it supports, and the hero hold keeps its own source on screen: "MITIGATED STRONGLY" replaced the Lee credit under WRITTEN FIRST (math r2, repeats gpus r2).
- A sound-off mismatch must be drawn as a mismatch: commas and token cuts lined up so well the strip read "199 999 9" twice (math r2). Offset them ≥ 40 px and mark ≠.
- Lead with the one fact that is true of every chatbot and checkable by the viewer (the tokenizer cut), not a single interpretability study; and a "why AI is bad at X" film must show a dated, sourced failure on screen, or the viewer asks "so what?" (math r3: 7.1 → 7.0 → 6.9 across three rounds, parked).
- A third jury round didn't rescue a film whose hook and body explained different mechanisms; when round 2 drops, park instead of a third round (math).
- What worked (incognito r2 7.5, Truth 9.0, first pass after two parked): the hook is the source's own sentence (Chrome Help: "doesn't make you invisible"), so hook, re-created screen and settlement all explain one mechanism; the researcher dropped the backlog hook because it overclaimed.
- A label sitting on a bracket over a group names the whole group: ON YOUR DEVICE over the three watcher booths read as "the watchers are on your device", the opposite claim (incognito r1, Truth 8.0; repeats password r3, qrcode r2). Put a label next to the one thing it names, or drop it.
- The hero hold carries the hero line's caption for its whole length; never let the next line's caption appear over the stamp (incognito r1, r2). Leave ≥ 1.2 s of silence after the hero line so the hold sits in it.
- A prop's state must read at 540 px: a "shredded" slip drawn as neat strips read as a tidy card, so HISTORY + YOUR DEVICE ONLY looked like a privacy promise (incognito r2). Tilt ≥ 15°, gaps ≥ 12 px, drop pieces.
- A big number needs its noun on screen: "billions of records" of what? Add the source's own term (PRIVATE-BROWSING DATA) (incognito r2).
- A third round can work when round 2 rises and the misses are mechanical: voiceclone went 7.1 → 7.3 → 7.5 (Truth 9.0) by fixing framing, gap length and levels only. Compare with math, where the score dropped and the problem was the idea.
- Quotes cut mid-sentence get "…" on screen every time (voiceclone r1; repeats earlier films).
- `boundscheck` only measures glyphs; a prop group spanning x 0–1037 passed it (voiceclone r2). Measure prop boxes on rendered frames for frame 0, the hero and the end card.
- Put the human stake in the first 10 s: the family-scam warning that people share started at 19 s, after most viewers leave (voiceclone r3).
- A stamp that lands on the hero line can't reach its readcheck time without breaking the ≤ 1.5 s voice gap; the hero caption carries the words instead (voiceclone, accepted at 1.50 s).
- Nothing on the end card may hint at the answer to the yes/no question (envelope parked over NO, voiceclone r3).
- Second third-round pass: stepbystep went 7.2 → 7.3 → 7.4 (Truth 8.0 → 9.0 → 9.0) on layout-only fixes; a rising round 2 with mechanical misses is the case for asking Isac.
- A scoped quote that drops a hedge word ("often") costs a full Truth point even with the right source; copy the hedge and both ellipses exactly (stepbystep r1).
- Don't show the puzzle's answer while the viewer is told to try it: tint the answer only on the spoken reveal (stepbystep r1).
- A whole beat that only adds thin lines or small tabs reads as frozen; make the mechanism prop travel ≥ 250 px or push the camera 1.0 → 1.2× (stepbystep r1, r3).
- Whisper can hear a phantom word in a take's ring-out ("own." → "phone"); fade that line's tail with the per-line `tail_fade` key in voiceover.py before re-rolling (stepbystep polish).
- Keep the voice stems in out/vo/ until the film is done; deleting them with the /dev/shm cleanup made the next mix silently reuse the old file (stepbystep).
- Three flat rounds (7.2 → 7.2 → 7.2) mean the idea's picture is the ceiling, not the fixes: vision's one small print on a dark stage never got past 7.2. Plan a hero prop that fills ≥ 700 px before the first render (vision).
- A resolution story must be shown at real pixel density: area-average the test image to the model's size and scale it up nearest-neighbour, at a text size that honestly fails (about 5 px cap at 4032 wide); a Gaussian blur or a crop that still reads costs Clarity (vision r1–r3).
- When a before/after panel pair changes to a new pair, swap every label with it; a label left up reads backwards with the sound off and costs a Truth point (vision r2).
- Scope every capped number from its first frame ("CAP 4,784 (CLAUDE 4.7+)"); a bare number that is wrong on another tier is a Truth flag (vision r3).
- A 1-frame blip inside a still hold can be x264's periodic keyframe (keyint 250 = 8.33 s at 30 fps); set `X264_PARAMS=keyint=450` in render.mjs's encode for films with a hold near a multiple of 8.33 s (vision polish).
- Every quote chip cut from a list or mid-sentence needs "…" at each cut, also for short phrases like "extra fingers"; the first detect cut lost a full Truth point on two chips (detect r1).
- Scope a source to what it studied on screen ("AI-IMAGE GUIDE") when the film is about a neighbouring medium (video); an unscoped credit costs half a Truth point (detect r1).
- A tag next to a generic "AI LABEL" chip reads as a claim about our own art; write "DRAWN BY US", never "OUR DRAWINGS" under an AI label (detect r2).
- A bigger centred hero prop leaves no room for a 300 px frame-0 glide; get the travel from the headline sliding off a band on the picture instead (detect r2b).
- Plan sound gaps in the script: in a 32 s, 86-word film the voice left no 0.6 s gap for the coin, the ALSO MADE UP stamp or YES/NO, so the biggest beats stayed silent (detect polish). Put a written pause after each planned hit line.
- Fill y 1000–1430 in every second, measured on the render: energy lost a full Craft point in round 2 for an empty lower third (2.5–9.5 s, 21–23 s), the third film to repeat it. Lay out props from the bottom of the safe box up, not from the caption down (energy r2).
- Never leave a ghosted or placeholder card as the end card; the frame before the loop must be frame 0 at full opacity with YES/NO ≥ 110 px (energy r2).
- A hero stamp must be peeled before the next source's line starts, or two sources' numbers share a frame; if that cuts the read time, ink the stamp in on its own key word instead (energy r2, readcheck 0.88 → 2.33 s).
- Scope a modelled multiplier in the voice or in a ≥ 48 px line right under it ("13× · ANSWERS 15× LONGER"); a 36 px chip alone costs Truth (energy r2).
- Name a funded source honestly: call Microsoft "other researchers", never "outside", when it invests in the company being checked (energy r1).
- Jury scores swing ±0.2 between fresh juries (energy 7.1 → 6.9 after fixes); fix the craft gaps LESSONS already names before round 1, since that's where the points go.
- `voiceover.py` mix used `-shortest` and dropped the last 4 video frames; it now pads the audio to the video length (energy).
- A what-if beyond the source's table is fine when the voice says "by our math" and the same formula reproduces the source's own cells on screen; both juries accepted it at Truth 8.5–9.0 (whatif-password).
- A counter's unit must match its example: "14 LETTERS" under `sunnybeach2024` (10 letters, 4 digits) cost Truth; use an all-letter example or say CHARACTERS (whatif-password r1).
- Write a guideline's scope into the big type ("FEDERAL GUIDELINE FOR LOGINS WITH NO SECOND STEP"), not only a credit line; the password r2 lesson repeated itself because the brief's scope line was dropped in the build (whatif-password r1).
- A tile, digit or stamp must land on the same frame as the state it changes; three frames of 9 tiles under "8 · 2 WEEKS" was flagged even at 30 fps (whatif-password r2).
- Hits close to speech get ducked by the mix: pops under −30 dB RMS vanish on a phone; layer 1–3 kHz and plan their gaps in the script (whatif-password r2).
- The SFX gate reads out/events.json, which only `render.mjs events` writes; regenerate it after every re-time or the gate checks stale hits (whatif-password).
- Keep the upload mp4 under 9.5 MB: the PC's upload tool caps at 10 MB and re-compressed the 10.4 MB whatif-password file (lower bitrate). Set the final x264 bitrate so a 37 s film lands near 9 MB (whatif-password).

## Picture
- Highlight only stressed words in captions; per-word highlighting looks like stock auto-captions (hallucinate r1).
- Wide paper sheets (880 px) push stamps and digits past x 930; make sheets ≤ 800 wide and measure the right rail every run, not by eye (gps r1 and r2: cost a point twice).
- Every scene change needs the next object drawn under the wipe; a 0.3 s empty stage reads as dead air (gps r1: 16 bare cuts).
- Keep everything inside x 90–930 and above y 1450; TikTok's buttons and caption cover the rest (strawberry, hallucinate). Check it with `node film/tools/boundscheck.mjs --film <slug>`, not by eye: the right rail broke in three films in a row until noise r2 made it programmatic.
- The frame people will screenshot needs ≥ 40 px body text and ≥ 3 s on screen (hallucinate r1).
- Labels that carry meaning are ≥ 36 px cream, never dim grey 30 px (gps r1, r2).
- Frame 0's conflict needs a big readable difference (a coral "+38 µs A DAY" chip), not three blurred digits (gps r1).
- Staged chats quoting a real model carry a "RE-CREATED" tag (strawberry r2). So does every re-created document or news clipping (fyp r2).
- Dot-and-line networks read as stock "AI" art; show the idea with the viewer's own objects instead (two phones sharing videos) (fyp r1).
- Captions break on phrase boundaries, never after "the/a/your/New", and never draw over a swipe's smear (fyp r1, r2).
- Motion-blur swipes need ≥ 16 sub-frames or they show ghost copies (fyp r1); `make.sh` now renders 16 by default (`SAMPLES=` overrides) after battery r1 ghosted at render.mjs's 4.
- No still, silent frame near the 5 s drop-off: 1.3 s of static chat at 4.8 s cost a point (memory r2).
- A prop that falls through a scene passes behind the panel being read and stays out of the caption block (memory r1–r2).
- A viewfinder that says SCANNED must show all three corner squares inside its brackets (qrcode r2).
- A condition label must not glide onto the thing it describes; it sits beside it (qrcode r2: STILL SCANS covered two corner squares).
- Frame 0 carries at most 4 words; the condition pops in with the payoff at about 1.5 s (qrcode r1: 9 words capped Hook at 6).
- Turn a percentage claim into this video's own count ("THIS TEAR: 11 OF 70 BYTES · HALF THE SPARE USED") so sound-off viewers can't read the demo as the maximum (qrcode r1).
- An end question must not be answered by the picture (dashed circle on the empty corner) (qrcode r1).
- Never run two renders of the same film at once: the second corrupts the first's frames (qrcode r2).
- No dead air after a payoff: give the beat a stamp or move the next line up (battery r1: 3.1 s still after the 96% reveal, fixed with "5× THE LOSS").
- Draw generic phones (round punch-hole, no notch or logo) and re-created settings screens, never a real UI (battery).
- Keep sources lines out of the top 300 px: the TikTok top bar covers them (battery r1).
- Count frame-0 words on the rendered frame: a question shown in both phones counts twice (temperature r2: 7 words capped Hook at 6; one shared bubble above both phones fixed it).
- A dial that changes the odds must change the hero object too, not only a side chart (temperature r1: the die's faces now repaint by the real share).
- Fill y 300–1430: a small hero under a centred headline with an empty bottom 40 % reads as a template (temperature r2).
- Quantize every displayed number to the frame the renderer samples, `(Math.floor(t*30)+.5)/30`; with motion blur `Math.round` blends two values into "1999%%". Check a frame from `out/frames/`, not a still (temperature r2).
- A wipe that sweeps the whole frame radially smears into a laser-pointer streak under motion blur; use the torn edge moving along one axis (temperature r1).
- A source credit appears only after the tear has covered the previous scene, or it labels the outgoing prop (temperature r2: HOLTZMAN sat on the made-up pizza odds).
- Labels follow the dial: HIGH = MORE RANDOM must be gone before the needle drops (temperature r2).
- Stamp-on-everything is becoming the channel's formula (password r2: six coral stamps); make one stamp the hero payoff and let the rest be quieter changes (password r2).

## Truth
- Check physical details an American would know (the old SAT had 5 bubbles, not 4) (hallucinate r1).
- A comparison of two different things must say so on screen, or it reads as before/after (hallucinate r1).
- Rolling counters roll in round units ("9 MILLION"), not exact-looking 9-digit values the source never gave (noise r2).
- A plan's context window is a total shared with replies, system text and memories: say "under N words", not "about N" (memory r1).
- A quote card that cuts a source's sentence ends with "…" (memory r1).
- Say what a percentage is: "KEEPS 80%" of capacity, never a bare 80% that reads as charge level (battery r1).
- Show only what the source lets you show: a re-created doc page keeps the title and named metrics, not a formula the brief didn't allow; a stamp must sit where it can't be read as confirming the wrong thing (fyp r1).
- A scary number gets its condition in big type in the same frame ("+7 MI" / "IF UNCORRECTED" 66 px); small print reads as nothing with the sound off (gps r1).
- Every on-screen citation must say exactly what that source says; split credits when a figure comes from a different paper (gps r2: Ashby 2003 vs 2006).
- A claim from a court filing is "says", not fact, until a court found it (hallucinate r1).
- Prove an on-screen "it works" with the real thing: generate it, draw exactly what the film shows, decode that, and decode the rendered film frame too (qrcode: torn level-H code read by ZXing and zbar at 10 % of modules torn, not 30 %; a torn-off area reads as dark modules, and a small nick in a corner square still scanned, so the "no scan" tear had to cut through half the square).
- Never extend a quotation: print a source's text exactly as it appears; extra "it keeps going" lines go outside the quote marks under a LOOP CONTINUES · OUR ILLUSTRATION chip (temperature r3: 12 repeats in quotes where Holtzman Fig. 1 prints 3 cost Truth 1 point and blocked posting).
- Put a technical condition in plain words a viewer can act on, big: "IF THE SITE STORED IT SAFELY (BCRYPT)", not "BCRYPT" in 36 px mono; a rule from NIST binds NIST verifiers, not "sites" (password r2).
- When a fix re-times the voice, re-check every state label against what is on screen at that moment: the field must never disagree with its stamp (password r3: 9 letters under a 2 WEEKS stamp for 2.5 s cost Truth a point and blocked posting).
- A quote goes on the thing it describes: Nvidia's "have to be done at once" is about graphics, so it can't sit on the AI-training sheet; and "began in video games" needs an origin source, not a fiscal-2016 pie (gpus r2).

## Voice
- Isac picked Ming US_James over Chatterbox and NVIDIA Magpie by ear (2026-10-23): "less robot". Keep it for every video so the channel has one recognisable voice.
- Ming drops a name at the start of a short line ("Einstein, built into…"); give it a lead-in word ("It's Einstein, …") (gps).
- Ming can blur a verb ending ("gain" → "gained"); reword rather than re-roll more than twice (gps).
- Unhinted Whisper is the real test for names; spell them phonetically in `say` until it hears them (hallucinate: "Var-gheez").
- A double space in `say` doesn't make a pause where you want it; split the line into two lines with a ≥ 0.3 s gap (noise r2: "Same static, type dog" ran together).
- Never put a comma between a verb and its object in `say`: Ming drops to sentence-end pitch and it plays as two sentences; reword instead (fyp r2).
- A sound effect on a spoken word can make Whisper mishear it; keep hits between words (hallucinate r1, again battery r1: "ages it faster").
- A hit pushed off one word can land inside the previous one: `gapT` must loop until the hit's whole body (0.14–0.2 s) sits in a real gap, else move it after the word (memory r2).
- After any sound-effect change, check every hit's full length against `vo.js` word times; in-mix Whisper can score 0 while a thump sits 2–4 dB under a word (memory r2).
- Next to speech use a short thump (silent by +0.14 s); the frame-0 hit fires before the first word and is never louder than it (memory r2: ? thump 4.8 dB over "Why").
- Ming reads "level H" as "level age" (heard twice, solo and in the mix); "its top level" plus a LEVEL H chip fixed it (qrcode).
- A line that starts too hot can take `"fade_in": <seconds>` in vo/script.json (linear ramp, voiceover.py) instead of a re-roll (battery).
- Check SFX against unhinted Whisper on the finished mix, not `vo.js`: vo.js under-reads a line's last word and Whisper drifts ±0.12 s, so a "0 overlaps" from vo.js still put a rattle on "sixty percent" (temperature r2). Margins: 0.15 s for rattles/swishes/stamps, 0.14 s for knocks/pops; drop a hit with no gap.
- Place SFX from what Whisper heard, not from vo.js: save each mix pass's heard words to `vo/heard.js`, merge the passes, place hits 0.18–0.2 s clear of them (Whisper moves a word up to 0.06 s between passes), and move the beats that carry sound into the pauses; mid-phrase stamps stay silent. Only pauses ≥ 0.45 s hold a knock or pop (password: 16 hits, 0 overlaps on the third pass after two passes with 1–2).
- The director's own frame-0 word count and SFX check are not proof: the jury verifies both on the render (temperature r1 claimed 4 words and 0 overlaps; r2 found 7 and one).
- Ming reading a list of short years ("'97, '02, '06") comes back from Whisper as "0206" and full years ran the line past 45 s; ask for "the year" in words and show the options as chips (gta-vicecity).
- Whisper pins the film's first word to 0.00 s even when the voice starts at 0.2 s; check the frame-0 hit against the voice track's real onset, not the heard time (gta-vicecity).
- The biggest visual beats need a sound: if the SFX gate leaves a stamp silent, move the stamp into the next pause rather than keep it mid-phrase; keep every hit ≥ 3 dB under the neighbouring voice and check the room tone level on the render (password r2: −37 dB measured where −50 was intended).

## Posting and sound
- Every TikTok scheduled in the 13:00 ET slot (noise, battery, qrcode, phonephoto) sat at exactly 0 views while the same videos got 178–1,319 on YouTube; every TikTok posted in the US evening (memory 19:00 ET, fyp 19:00 ET, gps 20:30 ET) was served (2026-10-28, PC page-data check). Until disproven: TikTok posts only at 19:00 and 23:00 ET; YouTube keeps 13:00 and 19:00 ET. Retire the sounds Self Aware and Espresso Soul (both on 0-view posts).
- The slot theory was wrong (2026-10-29 check): agent went out at 19:00 ET and still has exactly 0 TikTok views after 13 h, like phonephoto (13:00 ET, 19 h). Every TikTok since Oct 27 (qrcode, phonephoto, agent) is at 0, the last one served was memory (Oct 26, 394), and TikTok Studio shows no notice. (2026-11-03: the public pages show these posts were never pushed, `indexEnabled` missing; see PERFORMANCE.md §5.) Treat it as an account-level hold: TikTok uploads are paused (YouTube only) until Isac checks Settings › Account status in the app and a new post gets served. Keep the evening-slot rule for when it resumes. YouTube also fell from 178–1,319 to 12–17 views per Short in the same days.
- The PC (Phantomen) can be offline for a whole day: incognito passed on 2026-10-31 and couldn't be scheduled (Remote Control not connected at 07:35, 09:04, 13:01 UTC). A passed film waits in the queue and the next run schedules it first; Isac must open Remote Control.
- Every post gets one of the most popular trending sounds of the week, quiet (about 10%) under the voice. TikTok can't change a post's sound after posting (first three posts went up without one).
- Pick sounds at least as long as the video: many trending sounds are 1:00 clips and cut out under a 1:19 film (gps: Self Aware and Sunset in Girona were skipped for Espresso Soul).
- TikTok Studio scheduling works: the one-time consent was accepted on 2026-10-24 under Isac's "schedule all posts", so every post is scheduled in its slot (noise, fyp). Before that, gps went up at once.
- Paste the full YouTube description into the PC instructions; the PC can't read repo files, so it fell back to a short version (noise).
- YouTube Studio on the PC may open on Isac's game channel "Delta"; every posting instruction says to switch to and verify "Tech, explained" before uploading (fyp).
- Comments can't be posted before a scheduled video is live; the PC posts the pinned comment after the slot (noise).
- Dec 20: YouTube took "advanced features" from Tech, explained ("not enough channel history"): no pinning comments and no clickable links in descriptions until Isac verifies (Studio › Settings › Channel › Feature eligibility, by video or ID). Uploading, scheduling and plain comments still work. Keep posting the question comment; pin later.
- YouTube rejects ">" in descriptions; the PC writes menu paths with "&gt;". Write menu paths as "Settings, Battery, Low Power Mode" in new descriptions instead.
- The PC was offline Dec 6–19 (Remote Control off for the factory folder). Daily runs made no new video while the last one sat unposted; laptopcharger still got 504 views without a pinned comment.
- YouTube rejects "<" and ">" in descriptions (the field turns red and blocks Next); write "Settings › Battery" with › (battery).
- On a clock-change day YouTube Studio's typed time can shift an hour; pick the slot from the dropdown and check the saved time (battery, 2026-10-25).
- Web uploads through Chrome cap files at 10 MB; drafts through Higgsfield don't.

## Performance (from `python3 factory/stats.py`; refresh at the start of every run)
Read 2026-11-04 05:50 UTC; Nov 6–11 rows added 2026-11-11 05:50 UTC. YT = YouTube Shorts views, TT = TikTok plays (0* = not pushed, `indexEnabled` missing). Packaging = score /6 from PERFORMANCE.md §7.
| Video | Posted (UTC) | Length | Jury | YT | TT | Packaging | What it taught |
|---|---|---|---|---|---|---|---|
| noise | Oct 24 17:00 | 45 s | 7.8 | 1,319 | 0* | 4 | a task on frame 0 ("Find the cat") holds the swipe; best like rate |
| incognito | Nov 2 18:00 | 30 s | 7.5 | 1,281 (36 h) | – | 6 | belief broken about a thing everyone uses; fastest start |
| battery | Oct 25 17:00 | 40 s | 8.0 | 455 | 0* | 6 | threat about the phone in your hand plus a check |
| memory | Oct 25 23:00 | 39 s | 8.0 | 441 | 395 | 5 | everyday annoyance; most comments (3) |
| fyp | Oct 24 23:00 | 40 s | 8.1 | 331 | 200 | 4 | viewer as subject |
| qrcode | Oct 27 17:00 | 40 s | 8.0 | 182 | 0* | 3 | clever object, no stake for the viewer |
| nextword | Oct 23 | 81 s | – | 179 | 212 | 2 | too long, abstract |
| hallucinate | Oct 23 | 82 s | 8.2 | 135 | 203 | 4 | good story, too long, "#Shorts" title |
| gps | Oct 24 | 79 s | 8.2 | 50 | 204 | 2 | text card on frame 0, textbook title |
| phonephoto | Oct 28 17:00 | 33 s | 7.4 | 22 | 0* | 2 | flattering premise, nothing to fix |
| agent | Oct 28 23:00 | 30 s | 7.4 | 14 | 0* | 1 | a definition of a buzzword |
| strawberry | Oct 23 | 75 s | 7.7 | 14 | 237 | 2 | a myth that's already fixed |
| voiceclone | Nov 3 00:00 | 32 s | 7.5 | 1,195 (30 h) | – | 5 | slept 5 views for 6 h, then took off; read at 24 h, not before |
| stepbystep | Nov 3 18:00 | 30 s | 7.4 | 24 (12 h) | – | 3 | prompt trick, no stake for the viewer; read again at 24 h |
| vision | Nov 4 18:00 | 31 s | 7.2 | – | – | 3 | first post with no AI tag; read at 24 h |
| password (what if) | Nov 6 18:00 | 37 s | 7.3 | 375 (5 d) | – | 5 | slow but steady |
| forceclose | Nov 8 18:00 | 40 s | 7.5 | 119 (2.5 d) | – | 6 | stalled; myth some viewers already knew |
| deletephoto | Nov 10 18:00 | 35 s | 7.0 | 757 (12 h) | – | 6 | phone-myth + "check yours"; first pinned comment |
| coldbattery | Nov 11 00:00 | 38 s | 7.4 | 772 (6 h), 1,078 (30 h), 1,216 (43 h) | – | 6 | timely (winter) + phone-myth; fastest start since incognito |
| airplanemode | Nov 12 00:00 | 38 s | 7.3 | 343 (6 h), 500 (9 h), 906 (18 h), 928 (31.5 h) | 8 | 6 | phone-myth + timely (FCC drone vote); evening slot after PC woke late |
| unlimiteddata | Nov 12 18:00 | 35 s | 7.1 r1 + fixes | 55 (14.5 h), 58 (26 h), 58 (40 h) | – | 6 | money-adjacent "check yours" (plan label); read at 6 h and 24 h |
| notprivate | Nov 13 18:00 | 34 s | 7.3 r1 + fixes | 8 (1 h), 27 (16 h), 30 (25 h), 35 (40 h) | – | 6 | browser threat-myth + "check your clock"; read at 6 h and 24 h |
| darkmode | Nov 14 18:00 | 35 s | 7.0 r1 → 7.4 r2 + polish | 4 (25 min), 56 (12 h), 58 (15 h), 62 (30 h), 63 (40 h) | – | 6 | phone-myth + lights-off "check your screen" test; read at 6 h and 24 h |
| overnightcharge | Nov 16 00:00 | 35 s | 6.9 r1 → 7.3 r2 + polish | 10 (30 min), 18 (6 h), 23 (9 h), 43 (25 h), 50 (33 h), 57 (48 h), 59 (~57 h) | – | 6 | phone-myth + "check your setting"; 7 PM ET slot like coldbattery/airplanemode; read at 6 h and 24 h |
| phonelistening | Nov 17 00:00 | 35 s | 7.0 r1 → 7.5 r2 + polish | 98 (25 min), 411 (~6 h), 419 (~8 h), 420 (~24 h), 420 (~32 h) | – | 5 | myth + FTC twist + "check your dot"; 7 PM ET slot; read at 6 h and 24 h |
| 5gbattery (4HgqAeZDr8k) | Nov 18 00:00 | 35 s | 7.3 r1 → 7.4 r2 + polish | 3 (35 min), 18 (~6 h), 30 (~8 h), 35 (~25 h) | – | 6 | myth + lab-meter twist + "check your 5G setting"; 7 PM ET slot; read at 6 h and 24 h |
| hotcharging (HuNgKnkM_ss) | Nov 19 00:00 | 34 s | 7.06 r1 → 7.4 r2 + polish | 3 (30 min) | – | 5 | warm-is-normal myth + "your phone did that" twist + "check yours"; 7 PM ET slot; read at 6 h and 24 h |
| juicejacking (7W8_b2eL6kc) | Nov 20 00:00 | 34 s | 7.0 r1 → 7.8 r2 + polish | – | – | 6 | myth vs record: "probably isn't hacking you" + FBI post named no case + "never tap Trust"; 7 PM ET slot; read at 6 h and 24 h |
| wifibattery (WJUwLbc8-MA) | Nov 20 18:00 | 38 s | 7.3 r1 → 7.6 r2 + polish | – | – | 6 | myth: "barely saves battery" + iPhone Control Center only disconnects + "Settings › Battery, not the toggles"; 1 PM ET slot; read at 6 h and 24 h |
| trackeralert (PTX9WvpLPi8) | Nov 21 18:00 | 34 s | 7.06 r1 → 7.6 r2 + polish | 1 (25 min) | – | 6 | safety alert + "Bluetooth off won't stop it" twist (Apple + Google) + "check yours"; Sat 1 PM ET slot; read at 6 h and 24 h |
| restartphone (dgybgH4UMNM) | Nov 22 18:00 | 35 s | 6.9 r1 → 7.6 r2 + polish | 3 (25 min) | – | 5 | agency advice + "its own chart says sometimes" twist + "update closes the hole" + Samsung Auto restart; Sun 1 PM ET slot; read at 6 h and 24 h |
| rice (SPcupM4VnXI) | Nov 24 18:00 | 38 s | 7.0 r1 → 7.5 r2 + polish | 168 (5.5 d) | – | 6 | Apple support myth-buster ("could allow small particles of rice to damage"), tap/airflow/don't charge wet, Liquid Detected check; Tue 1 PM ET slot, a day late (PC off Nov 23) |
| findableoff (CKhIhY0bs5Y) | Nov 25 18:00 | 38 s | 7.0 r1 → 7.4 r2 + polish | 52 (4.5 d) | – | 6 | "Turned off? Still findable" myth-buster with Apple scope chip; comment pinned only on day 5 (PC offline), so the end question had no early pin |
| stolendevice (LrQFVWiqcF8) | Nov 30 18:00 | 37 s | 7.4 r1 → 7.7 r2 + polish | 13 (1 d) | – | 6 | "a thief who knows your passcode" threat + Security Delay hour + "might be on by default" check; Mon 1 PM ET slot (Sun slot missed, PC off); pinned at 25 min |
| publicwifi (h-_IrvzkkMQ) | Dec 1 18:00 | 34 s | 7.4 + polish | 17 (1 d) | – | – | "real or fake?" bank-domain quiz (lumembank.example) on FTC public Wi-Fi advice; pinned at 25 min (1 view), answer reply posted at 3.4 h |
| waterproof (a9Z_1BURXDw) | Dec 2 00:00 | 37 s | 7.3 r1 → 7.7 r2 + polish | 545 (8 h) → 1,168 (19 h) → 1,202 (3.8 d) → 1,204 (4 d, stalled) → 1,215 (18 d) | – | – | "Your iPhone isn't waterproof" myth-buster (Apple: avoid showers, 30 min lab rating, no warranty for liquid); 7 PM ET slot; 0 views at 25 min, then 545 by 8 h: best start in weeks. A universal-device myth with a short title ("Your iPhone Isn't Waterproof 😮") beat the scam/privacy titles around it |
| deliverytext (IAmEF6bZd_0) | Dec 2 18:00 | – | – | 4 (25 min) → 5 (2 d) | – | – | USPS "package on hold" text scam; "deliverytext" comment pinned at 25 min, 0 comments before |
| photolocation (MejkKgRI578) | Dec 3 18:00 | 36 s | 7.6 | 13 (1.1 d) → 16 (2.3 d, flat) | – | – | "do your photos show where you took them"; comment pinned late at 1.1 d (PC check slipped a day); 1 PM ET slot |
| giftcardscam (n5y-bv31VTc) | Dec 5 18:00 | 34 s | 7.3 | 3 (20 min) → 80 (7 h) → 82 (14 h) → 98 (15 d) | – | – | "the code is the money" gift card scam; comment pinned at 20 min, 0 comments before; 1 PM ET Saturday slot |
| smarttv (Eism2jaobFo) | Dec 6 00:00 | – | 7.5 | 2 (20 min) → 31 (8 h) → 120 (14 d) | – | – | smart TVs watching what you watch (ACR); comment pinned at ~20 min, 0 comments before; 7 PM ET Saturday slot |
| laptopcharger (z9B8wXrvvqA) | Dec 6 18:00 | 32 s | 7.3 | 504 (13.5 d) → 506 (15 d) | – | – | "your laptop charger works on iPhone"; comment posted Dec 20 (13 d late, PC offline), NOT pinned (channel needs re-verification) |
| offlinemaps (Ct8PupFby7g) | Dec 7 00:00 | 35 s | 7.4 | 38 (13 d) → 40 (14 d) | – | – | Google Maps offline; comment posted Dec 20, NOT pinned |
| lowpowermode (tGqXcNazx8g) | Dec 20 18:00 | 35 s | 7.4 | 12 (20 min) → 65 (15 h) → 86 (1.7 d) → 97 (2.7 d) | – | – | scheduled Dec 20 after the PC was offline Dec 6–19; comment posted, not pinned |
| silentalarm (lVdj83aWg_c) | Dec 21 18:00 | 34 s | 7.06 r1 → 7.5 r2 + polish | 5 (25 min) → 959 (16.5 h) → 993 (1.7 d) | – | 6 | "Silent mode won't stop your alarm" (Apple 118444) + "only buzzes? Sound is set to None" fix; Mon 1 PM ET slot |
| deleteapp (JB2TqKXv6r4) | Dec 22 18:00 | 35 s | 7.1 r1 → 7.0 r2 + polish | 4 (20 min) → 77 (16 h) | – | 6 | "Deleting the app won't cancel it" (Apple 101550 + Google Play 7018481), cancel steps for both; Tue 1 PM ET slot |
| cleanphone (D9uYQxdgHg8) | Dec 23 18:00 | 34 s | 6.8 r1 → 7.1 r2 + polish | – | – | 6 | "Apple says alcohol wipes are fine" (Apple 108765) + window spray vs wipe choice card, coating twist in Apple's words; Wed 1 PM ET slot |
| Parked, never posted | | | | | | | temperature, password, gpus, wifi, math, gaspump |

## Delta
- A re-time can leave a counter showing the previous scene's year over the next scene's card: after any shift in vo/script.json, flip the dial under the wipe (before the new card shows) and re-check every scene boundary frame by frame (gta-vicecity r1: 1986 · IN-GAME YEAR over the PSP · 2006 card for 0.85 s cost Truth).
- Never show a tag on a year that is still moving: a roll under a RELEASE YEAR tag prints "RELEASE YEAR 1999" on frames. Hide the tag and turn the digits neutral cream while the dial moves; the tag pops only when the year lands (gta-vicecity r1).
- The native move needs its own sound: a silent flip dial cost Voice/sound (6.5). Put forward flips and backward rolls into the pauses (a flap per digit, a tick per year that speeds up, a rewind sweep), not under words (gta-vicecity r1).
- The mix's speech-to-music ratio is measured against the bed inside the spoken spans, so turning SFX down in SCORE changes nothing; raise `duck.smr_db` (40 here) and check hit peaks against the neighbouring words on the final mix (≥ 3 dB under) (gta-vicecity r1: stamps sat 10 dB over the voice at the default 12).
- Whisper moves a word up to 0.25 s between mix passes; merge every pass into vo/heard.js and gate at 0.2 s, or each re-mix finds a new overlap (gta-vicecity r1, four passes).
- Pick the poster in a pause, with the stamp landed and the caption gone, never mid-caption (gta-vicecity r1).
- A story-year roll lands on the spoken year, not after the line: start it at the word's onset and hold the tagged year ≥ 0.6 s before the wipe (gta-vicecity r2: 1986 and 1984 landed after the voice; 1984 never showed its tag).
- One hero number per film, and the poster carries it: a 40 YEARS stamp next to a "29 years" answer split the payoff (gta-vicecity r2, held at 7.2 / Truth 8.5 after 2 rounds).
- Every wipe flip ends before the next card reveals, forward flips included (gta-vicecity r2: 2984 → 2024 beside NOV 19 2026 for 6 frames).
- A history walk across four games is a list, not one surprise; Delta's first cut has to land near 7.8, so pick topics with one stake (gta-vicecity: 7.2 → 7.2).
- `boundscheck.mjs` only measures glyphs: a full-width skyline band and an 845 px deck panel broke the x 90–930 rail while it printed "nothing out of bounds". Pixel-scan rendered frames for shapes too (gta-songs r1 and r2).
- The heard-word SFX gate can starve the hero beat: gta-songs' counter roll and number landing ended up with one ratchet, and four wipes went silent. Write the pauses for the hero sounds into the script (≥ 0.5 s after the number) before voicing, not after (gta-songs r2).
- Card scenes (a trailer card, a source card) sit high and leave y 1000–1430 empty; put the card's consequence or the next object in the lower half (gta-songs r2: fill repeated at 12–18 s).
- A derived number on screen (≈ 370×) is a fact too: compute it exactly (36,979% = ×370.8 → "~371×") and list it in BRIEF.md as derived (gta-songs r2).
- An end vote must not highlight one option ("new?" in pink, "old" plain); highlight both or neither (gta-songs r2).
- Two Delta films in a row stalled at 7.2 after two rounds (vicecity, songs); both first cuts landed at 7.0–7.2. The first cut must already pass LESSONS' picture checks (fill, rail, hero sound), because fix rounds only add about 0.2.
- Ming pauses ~0.8 s after every bare name in a list (seven names took 4.6–5 s); pairing them ("Claude and Tommy, CJ and Niko, …") read in 3.8 s. Plan list lines as pairs (gta-lucia).
- Whisper starts words ~0.3 s early and stretches the last word over a pause in the mix ("plan." over a 0.7 s silence), which starved the SFX gate to two hits; gate on the voice track's own energy (`vo/vad.js`, 40 dB under the loudest 10 ms frame, 0.15 s margin) and keep heard.js as a cross-check (gta-lucia).
- Setting `ctx.font` resets `fontStretch`: condensed placards rendered at full width and broke the rail until the stretch was re-applied after every font change (gta-lucia).
- Dolly and push scales multiply the rail: a wall at x 100–920 under a 1.055 dolly reached x 77; pixel-scan every rendered frame, not stills (gta-lucia: 48 frames over x 930 that boundscheck never saw).

- SFX loudness has two locks: `render.mjs audio` normalizes the score to its loudest raw hit, so raising one hit's LEVEL past the current peak (a square-wave chord, a hit inside the duck lead) turns every other hit down; and `duck.smr_db` sets the voice against the bed. Raise the quiet hits only up to the loudest one, then lower `smr_db` (56 → 42 put gta-lucia's tears at −11 dBFS peak, 7–8 dB under the voice) and re-measure each hit on the final mix (gta-lucia r2).
- The in-mix check drops Whisper's invented tail only once it hears the line's last word; a last word heard split open ("line up" for "lineup") let a tear after the line turn into "Thank you so much for watching" and a FIX. `drop_tail` now rejoins the split word (gta-lucia r2).
- Three Delta films in a row held at 7.1-7.2 after two rounds (vicecity, songs, lucia): round 2 juries find as many new flaws as round 1 fixed. A "first/not first/first since" claim needs three scopes on screen and juries read it as whiplash; Delta needs topics with one clean, unhedged stake (a date, a price, a count Rockstar itself gives) rather than a claim that has to be qualified (gta-lucia).
- A payoff plate must never cover the thing it is about: FIRST WOMAN LEAD sat on Lucia's own silhouette, so the sound-off payoff frame showed no Lucia (gta-lucia r2).
- "First playable woman came earlier" still implies the new character is playable; if Rockstar hasn't said a word (playable, protagonist, lead), no line may lean on it (gta-lucia r1, r2).
- A made-up UI on frame 0 is a claim too: a "GTA 6 · PC 99%" download window read as a PC build nearly ready, the opposite of the film's point, and cost Truth in round 2. Frame 0 shows the real stake (Rockstar's own platform list with an empty PC slot), never an invented state (gta-pc r2).
- Highlighting a word in a real quote endorses it: pink on Zelnick's "always" plus a chart starting at GTA 3 read as Delta claiming PC always came second, while GTA 1 and 2 came out on PC first. Leave quotes unhighlighted unless BRIEF.md proves the word (gta-pc r2).
- Every re-created web page (Rockstar's GTA 6 page) carries a ≥ 36 px RE-CREATED tag, and our own stamps never land inside its slots, or they read as Rockstar's text (gta-pc r1, r2).
- Four Delta films in a row held at 7.0-7.2 after two rounds (vicecity, songs, lucia, pc), even on a clean stake: the flat dashboard look itself reads as an infographic template and every first cut has 1.5-3 s freezes near the 5 s drop-off. The format needs a hand-built hero prop and a change every 1.2 s before the first render (gta-pc).
- A round-1 fix can break a rule the first cut kept: adding PRICE and TEAR HERE to frame 0 took it from 4 to 7 words and cost Hook two points in round 2. After applying fixes, re-run the frame-0 word count and every LESSONS check, not just the listed fixes (gta-editions r2).
- A fact checked on one store is one store's fact: "the upgrade is $20 too" was verified on Xbox only (PS Store add-on shows "Unavailable"), and an XBOX STORE chip does not scope the spoken line. Scope the voice, not just the chip (gta-editions r2).
- Five Delta films in a row held (vicecity, songs, lucia, pc, editions; 6.8-7.2). The hand-built prop (paper price tags, torn stub, receipt printer) was the first one juries called genuinely hand-made, so keep props; what still fails is a story everyone knows on frame 0 ("two prices") and still stretches mid-film. Lead with the surprise (the five shops), not the context (gta-editions).
- A strip that carries one source's quote leaves before the camera reaches another place: the Grassrivers quote hanging over the Keys panel, and the Keys quote riding back over the swamp, read as a quote on the wrong thing and cost Truth 2 points in round 2 (gta-gators r2). Peel every quote strip off under the wipe that leaves its place.
- Six Delta films in a row held (vicecity, songs, lucia, pc, editions, gators; 6.7-7.2). The cut-paper diorama finally read as hand-made to both juries, but a second region (the Keys) diluted a one-stake film and every round-1 fix added new overlaps. Keep the film to one place and one stake, and make the frame-0 threat (the shape under the gator) dark and big enough to read as a threat, not a shadow (gta-gators).
- A real-world comparison the film can't connect out loud is a non sequitur: "Florida tops out at 345 feet" only lands if Leonida = Florida, which Rockstar never says, so both juries docked Clarity and Share and round 1 read the poster (MOUNT KALAGA + 345 FT) as the mountain's height. Never pick a stake whose punch needs an unsourced link, and never let GTA 6 branding (the pill) sit over a REAL WORLD beat (gta-kalaga).
- "Has a mountain" surprises nobody who played GTA V (Mount Chiliad): a stake has to be new to GTA players, not just new to Florida (gta-kalaga r2).
- Seven Delta films in a row held (vicecity, songs, lucia, pc, editions, gators, kalaga; 6.7-7.2). The paper look keeps reading as hand-made, but the hard 840 px box over flat ink reads as a small window; bleed backgrounds to the full frame (no shapes or text outside the rail) and scale pop-ups to ≥ 220 px (gta-kalaga r2).
- A caption split across two cards can state the opposite of the voice: "BUT THE PAGE NEVER" for 0.4 s, then "SAYS TOMMY'S IN GTA 6." for 1.7 s under the GTA 6'S PAGE pill read sound-off as the forbidden claim and cost Truth in round 2. A negation and its claim always share one card, with the negation word largest, and every caption is read together with the pill above it (gta-vercetti r2).
- Drawing a real item from a source page means drawing it in the source's colours: a pink palm shirt beside Rockstar's quote, when Rockstar's own pattern image is blue-teal, cost Truth in round 1. Download the item image, note its colours in BRIEF.md, draw our own in them (gta-vercetti r1).
- A stamp's verb is a claim: FROM HIS SHIRT next to Rockstar's "inspired by" overstated the source; use the source's own verb (gta-vercetti r1). "Just X" claims X is the only mention: grep the source for every other mention before saying it (the page also names the Vercetti Estate revolvers).
- Eight Delta films in a row held (vicecity, songs, lucia, pc, editions, gators, kalaga, vercetti; 6.7-7.2). Vercetti had the best-scoped voice script yet and both juries passed the facts; every Truth loss was in the picture (colour, stamp verb, split caption). The pipeline's craft ceiling under this jury is about 7.0 on the first cut.
- A small pill or tag can be read against the caption beside it with the sound off: GTA 5 pill over "FASTEST MOVIES TOOK 19 DAYS" read "GTA 5 took 19 days" (gta-money r1, Truth 7.5). Hide the pill on any line about something else.
- Credit a tied record honestly: "FASTEST MOVIES (2012): 19 DAYS" implied The Avengers set it; Avatar and Deathly Hallows 2 also took 19 (gta-money r2).
- An end question must not restate the cause wrongly: "Should a mod change a rating?" contradicted ESRB, which re-rated because the content was on the disc (gta-pulled r1, Truth 8.0).
- Say the hook's subject on screen at frame 0: "Walmart" spoken first but not shown until 17 s cost Hook (gta-pulled r2). An unlabeled year tile on a game case reads as its release year (gta-pulled r2: 2005 on a 2004 game).
- Wide topics did not fix the score: both broad Shorts (gta-money, gta-pulled) still landed 6.8-7.2 with Truth 8.5; the juries mark down stillness (a change every 1.2 s) and quiet hero sounds, not topic width.

### embeddings (#24), jury r1 7.1/T8.0, r2 7.1/T8.0 — parked
- When a sheet or new subject (YOU) arrives, peel every strip and stamp from the previous subject before it lands; a quote left beside a new subject reads as a claim about it (third repeat of this lesson).
- Animate only what the source says: "would like the other's fifth artist… and suggest it" is a SUGGESTED copy, not a move into your top artists.
- Fixing round-1 Truth items can expose new ones; before round 2, re-walk every strip/subject boundary yourself, not only the listed fixes.

### forceclose (#25), jury r1 7.5 / Truth 8.5 — posted
- First-round pass at the new gate: a 6/6 packaging topic (myth + frame-0 test + takeaway) with first-party quotes beat a 4/6 topic that needed two rounds. Pick topics from PERFORMANCE §7's idea list first.
- Researcher softened the backlog hook ("is draining" → "won't save") because no primary source says closing drains; keep doing that check before the script.
- Scope lines must match each maker's own fix: Apple = close only if frozen, or turn off Background App Refresh; Google = restrict, then force stop. Use the maker's own term ("Background Activity", not "background apps"), or the list reads as the myth.
- Hero thump peak (not just RMS) must sit ≥ 3 dB under the next voice peak; measure with astats.
- YouTube description: the PC reported angle brackets/arrow paths trouble and 4,952 of 5,000 chars. Keep descriptions ≤ 4,600 chars and write menu paths with "›" or ", ".

### deletephoto (#26), jury r1 7.0 / Truth 8.5 — posted Nov 10 (a day late)
- Check facts that "everyone knows" on the day: Google Photos' trash dropped from 60 to 30 days in Sep 2026; old snippets still say 60. Say only what the live primary page says.
- A prop that shows a count (DAY 30 calendar) must agree with the claim under it: a full bin on DAY 30 reads as "still there after 30 days".
- Captions break on phrase boundaries, never mid-phrase ("Swipe up / to Recently Deleted").
- The PC can be offline for a day: when start_remote_control says not connected, retry later and tell Isac once; don't start a second video while one is unscheduled.

### coldbattery (#27), jury r1 7.0 / Truth 8.0 → r2 7.4 / Truth 8.5 — scheduled Nov 10 19:00 ET
- The voice was clean in r1; both Truth losses were picture labels. A UI state ("Charging On Hold") must agree with the dial beside it on every frame, and a source's unit must survive into the picture: Battery University's 50 % is capacity, so no "%" inside a battery icon and say "capacity", not "charge".
- An inferred threshold (charging resumes at 32 °F) needs an on-screen credit for the source that gives it, or flip later so no number is implied.
- No source gives a recovery time: write "LATER · INSIDE", not "20 MIN LATER".
- A hook hit needs a voice gap ≥ ~0.45 s; plan the pause in the script if a strike/tick on frame-0 words matters.
- Opaque peel strips with a shadow; translucent ones double-expose captions and look like a stock preset.
- Third film in a row with a coral stamp over a drawn phone: vary the hero device next time.

### airplanemode (#28), jury r1 7.0 / Truth 8.5 → r2 7.3 / Truth 9.0 — scheduled Nov 11 19:00 ET (PC picked up the 08:27 UTC brief only at ~18:00 UTC)
- Craft lost the most (5.5): props and the frame-0 tile were clipped flat by the 90–930 rail. Bleed backgrounds full width and keep props whole inside the rail; never let the rail cut a shape. The director added a `CLIP_RUN` prop-clip check in film.js; copy it into the next film.
- "✓ … : OK" chips turn a hedged source ("can tolerate") into "safe". Quote the source verb on the chip, no tick.
- Say why the mechanism matters on screen ("= INTERFERENCE ON THE GROUND"), not only that it happens.
- A screenshot frame wants the shareable contrast in one plate ("DRONES: ✓ / YOUR CELL SIGNAL: ✗"), cream ink, not coral.
- Moving `end` later to clear a hero hold can break the 1.5 s gap gate; split the line instead ("Your cell signal?" / stamp / "Still banned.").
- A voice line that says "last month" dates the film: post within the month, and write the description with the real month.
- The hero device changed this time (rule page, not a phone), as planned after coldbattery.

### unlimiteddata (#29), jury r1 7.1 / Truth 9.0 (post), fixes applied — scheduled Nov 12 13:00 ET (l_q-x9VE-XQ; PC was awake, brief picked up in about 1 h)
- The dip scene was the low point because its props were tiny (95 px tickets, 22 px numbers) and the place they relate to (the tower door) had left the frame. The prop that carries the idea gets ≥ 160 px and ≥ 48 px type, and its context stays in frame.
- The hero label was again under 700 px and the screenshot plate under 40 px text. Size the hero plate first, then fit the rest around it; don't shrink it to make room.
- "There's the line" made literal (the page's mini tickets growing into the queue the viewer just watched) is the wow; turn the hero document back into the film's own picture.
- A wipe that prints numbers (a ruler 61–67) reads as more data when the film is about numbered tickets; keep wipe props blank.
- A chip must date the rule correctly: "FCC RULE · 47 CFR 8.1", not the year of the latest order.
- An endless spinner says "nothing loads"; for "slower, not stopped" use a crawling progress bar.
- Louder SFX move Whisper's word edges and can close the gaps the SFX gate needs; re-run gate.py after every gain change and drop the hits that no longer fit.
- Researcher: Whisper heard "Broadband Facts" as "Broadband fax" and "your plan's" as "plans"; reword ("for your plan, called Broadband Facts") rather than fight the TTS.

### notprivate (#30), jury r1 7.3 / Truth 8.5 (post), all 10 fixes applied — scheduled Nov 13 13:00 ET
- The backlog ran dry (no next/todo rows); this run took the last PERFORMANCE §7 idea. Add 4/6+ ideas to backlog.csv in every run's lessons so the next run never starts empty.
- A threat topic's hook ("doesn't mean you're hacked") needs the threat on screen in the same frame as the strike; a strike through HACKED? alone reads as "NOT HACKED" with the sound off.
- "Never do X" advice needs the do-instead next step on screen ("Back to safety"), or the jury reads an implied "otherwise go ahead" (Truth capped at 8.5).
- A label box clipped a credit again (CHROME HEL…): check label boxes on rendered frames, not in code, and only tag re-created screens RE-CREATED, not quoted help text.
- A locked-off composition for 20 s reads as a template even when every prop moves; give the hero object a physical pass/fail event (door opens, then slams onto the chain) and a slow push.
- No stock icons: the bald "hacker" silhouette and a pill-stack hand read as clip art; draw them in the house cut-paper look.
- A hit can't land mid-sentence (gate.py); put the DM number's slap in the first gap after its line.

### darkmode (#31), jury r1 7.0 / Truth 8.5 → r2 7.4 / Truth 8.5 (post), r2 polish applied — scheduled Nov 14 13:00 ET (pIfs8L4zK1k; PC was asleep at 08:45 UTC, scheduled by about 09:00 UTC)
- A gauge that says "% LESS POWER" must never rest on its 0 tick during the "doesn't help" section: with the sound off it reads as a 0 % claim. Give the needle a rest peg outside the scale.
- Copy the source's hedge ("on average") onto every number band, not only the hero quote; a dropped hedge kept Truth at 8.5 two rounds running.
- The needle has to agree with the voice on the word: sweep to the spoken number within 0.35 s, then slam on the hit. Round 1 had the dial at 25 under "thirty-nine" for a full second.
- The test's two answers (LCD glows gray, OLED pitch black) belong in one frame, side by side; that frame is the DM moment and a second poster.
- A hero object that never moves for 20 s (the meter) is a dead prop even when the rest of the frame moves: give it small reactions (jitter on each toggle, creep per bulb row) before its big event.
- A ringing hit (the clink) alone in a 2 s voice gap makes Whisper invent words and shifts every word edge, so 8 of 9 SFX failed. Keep long holds to one dry thump.
- The locked phone-left / meter-right layout for 3.5–23 s still read as a template in r2: plan two layout changes across the middle third next time.
- Next ideas (score 5/6+): "Do you need to close your apps?" (Apple/Google say no), "Why does your phone get hot when charging?", "Is 5G why your battery drains?".

### overnightcharge (#32), jury r1 6.9 / Truth 8.0 → r2 7.3 / Truth 8.5 (post), r2 polish applied — scheduled Nov 15 19:00 ET (j9mHl46nO9s)
- A label stayed on screen after the gauge moved past it (80% CHARGE beside a full column) and cost Truth 0.5. Peel every number label before the fill passes it, and show 100 only once the fill gets there.
- A re-created settings screen with ON switches answers the end question and implies defaults. Show paths ending in a neutral chevron, and don't draw switches for features that are option choices (Pixel, Samsung).
- A hook stated as fact ("doesn't charge all night") needs its condition on screen when the key word lands (about 0.8 s), at ≥ 40 px, held to 5 s.
- The payoff should land on the payoff word: the fill hit 100 two seconds before "unplug" in r1. Hold on the peg until the word, then run it in 0.6 s into the slap.
- A drawn history line on the hero (11 PM → 80 % ALL NIGHT → 100 % AT 6:30, EXAMPLE NIGHT) turned a dead hold into the poster frame. Plan a summary drawing for every hero hold.
- The score is peak-normalised: raising a quiet hit's gain past the loudest one doesn't make it louder relative to the voice, it fails the gate. Lower the loud hits instead. Regenerate events.json (`node render.mjs events --film <slug>`) before every gate.py run.
- The SFX gate is at /tmp/claude-0/-home-user-molindesign/a96b585a-7a54-51cf-9d19-86c08dfe14b0/scratchpad/gate.py (two briefs had the wrong path).
- closeapps (backlog 38) duplicated forceclose (#25); check done slugs before adding ideas.

### phonelistening (#33), jury r1 7.0 / Truth 7.5 → r2 7.5 / Truth 8.5 (post), r2 polish applied — scheduled Nov 16 19:00 ET (r50UjIxidX0)
- Truth: a quote chip cut mid-sentence needs "…" at each cut, and the cut must not change the claim ("…NO AUDIO LEAKS AT ALL…").
- Truth: a study's headline number needs its scope on screen with it, from the same frame as the caption: "17,000+ ANDROID APPS STUDIED · 2018" + "IN THEIR TESTS · NORTHEASTERN, 2018" (only 9,100 were run dynamically, so never "tested").
- Truth: indicator chips wait for their dot ("iPHONE: CAMERA (± MIC)" only after the green dot pops).
- SFX gate: a hit placed at line end + .2 with margin .15 lands on the gate's 0.15 s edge and fails when small.en word edges jitter 10–20 ms between runs. Place hits at end + .3 with margin .2.
- Labels: a chip "anchored on the cord at mid-cord" collided with both the box and the phone (LABELS_RUN). Hang it under the strips in free space instead.
- Frame 0 at 1.2× pushed the phone 3 px and the bubble 9 px out of the safe box (CLIP_RUN); 1.16× and bubble x 758 fit.
- r2 wow: a 1.00 → 1.12× punch-in on the torn-open empty box right after the tear, the moment the idea pays off.
- Tooling: the Bash safety check stopped answering mid-run for the director (and briefly for the orchestrator). Retry after ~15 min via send_later; Read/Grep/Edit kept working.

### 5gbattery (#34), jury r1 7.3 / Truth 7.5 → r2 7.4 / Truth 9.0 (post), r2 polish applied — scheduled Nov 17 19:00 ET (4HgqAeZDr8k)
- Truth (repeat of password r3): a number tape must never print while the picture says the opposite. The 5× tape printed 1.6 s before the needles swapped, so for that time the meter disagreed with its own label. Print each number on the frame the picture proves it: tape on the needle's settle, caption broken so "79%" lands with the slam.
- Truth: scope means the right sub-type too. The 5× result was mmWave only, so "ONE PHONE · VERIZON · 2021" was still too broad. It became "mmWAVE 5G · ONE PHONE · VERIZON · 2021".
- Truth: keep the source's hedges in credit lines as well as quotes. "SOME US CARRIERS MAY LIMIT IT", not "CARRIERS MAY LIMIT IT". A battery icon must not lose a notch under a quote that only says "might".
- Clarity: a gauge needs "LOWER = BETTER" or the twist reads backwards.
- Frame 0: no Wi-Fi arcs on a cellular topic. Show the drain on frame 0 (a bar falls on the first tick).
- Loop seam: the encoder samples at (i+.5)/30, so frame 0 is t = 1/60. Match the encoded last frame against the encoded first frame (mean diff < 2), not render(0) against render(TEND).
- Craft (repeat): with the bench at y 1150 the lower third went empty for 3 s. An empty dashed slot that the tape later prints into fills it and builds anticipation.
- Wow: the 5G status tile (the film's thread since frame 0) rides the coral chart line from SLOW through the crossing to FAST.
- Tooling: the container restarted mid-fix and the resumed director was lost. A fresh director told "some fixes may be half-applied, read film.js first" picked it up cleanly. Save fix lists to a file so they survive.

### smokealarm (#57), jury r1 7.0 / Truth 9.0 — posted Dec 27 (polish applied)
- First pass the same morning gaspump was dropped: frame 0 was the subject itself (the back of the alarm with its 2015 label, STILL GOOD?, EXAMPLE, 4 words) and the hook used the maker's own verb ("expire"), with the dated rule (USFA, 10 years from manufacture) as the payoff.
- Jury r1 docked: a beep at −31 dB RMS (inaudible), a hero stamp inked 1 s before its thump, an empty lower third under two acts, and a stake line ("less than two minutes") with no object, so the ring draining round the alarm read as the alarm's life. Fixes: square-wave 3 kHz chirp, stamp ink on the thump frame, "…to get out." revoiced, ring moved to the stopwatch.
- If a hero stamp must land in a pause and still meet readcheck, split the line before the payoff clause ("X says:" / "replace it…"): the stamp lands in the pause and the voice reads it out.
- render.mjs normalises the effects track to its loudest peak, so raising one hit can quietly lower the hero; re-run the jury meter after every gain change. A square wave carries more than a sine at the same peak.
- Give a hit ≥0.7 s of gap: Whisper's word times can start ~0.2 s early and the effects gate uses them.

### gaspump (#56), jury r1 6.9 / Truth 8.5 → r2 6.8 / Truth 8.5, parked Dec 26 → rescue r3 (fresh) 6.7 / Truth 8.5, dropped Dec 27
- Rescue failed: every r2 fix landed and every gate passed, yet a fresh jury found a new set of LESSONS repeats (Wi-Fi arcs on a phone with no Wi-Fi meaning, frame 0 without the pump, quote plates under 36 px, a low-only flame thud at −30 dB RMS). Three rounds that don't climb means drop: the topic's picture never showed its own subject on frame 0.
- The jury meter's ≥3 dB-under-voice peak rule caps the hero thump; get loudness from 1–3 kHz content and RMS, not from more low end.
- A brightness `ctx.filter` on the software canvas made every frame render ~10× slower; use lighter fills.
- When a quote card must leave at a fixed beat, cut the quote at an earlier line instead of fighting readcheck.
- Two juries, two different fix lists: r1 asked for a bigger stamp, a neutral end card and the scope at 48 px; a fresh r2 then docked five LESSONS repeats the fix round introduced or left (frame 0 at 5 words, half-empty stage under the story wipe, label sitting at the nozzle, stamp thump at −27 dB RMS, a merged credit). Before re-rendering a fix round, re-run the whole LESSONS checklist, not only the jury's list.
- A split credit must never cover words one source didn't print: the Florida sign wording credited "· API GUIDANCE" too (gps r2 lesson repeated). Give the second source its own exact chip.
- A dimension label for "away from X" goes on the bracket between X and the hand, never at X; with the sound off a label at the nozzle reads as the opposite advice.
- Every act builds its full stage under the wipe: an empty dashed placeholder plate reads as a missing prop, not anticipation.
- Hero thump: meter the stamp hit's RMS (aim about −18 dB), not only its peak versus the voice median; a peak-legal thump can still sound like nothing.
- The flame and its thud land together; a hit 1 s after the picture reads as a mistake. A spark on screen needs its own sound.
- Whisper placed "Not" about 0.28 s before the measured voice onset; a thump in a short gap between two lines needs ~0.3 s slack toward the next word for the effects gate.
- readcheck counts quote marks and credit lines too (letters/15 + 1.5 s per string): with ~2.4 s for an act, keep plate lines ≤ 14 characters and make a long credit a tab that lives across the whole act.

### sellphone (#55), jury r1 7.3 / Truth 8.0 → r2 7.3 / Truth 8.0, parked; rescued Dec 25: fresh jury 7.0 / Truth 9.0, polish applied
- A fix that removes one wrong label can leave a quote plate still printing ahead of its state change. r1 dropped READY FOR THE BUYER but the "...Find My and Activation Lock turn off." plate still printed at 28.6 s with both toggles ON. Key every result plate to the frame after the last state change it describes, and re-check the whole beat frame by frame, not only the flagged label.
- Flip a toggle on the first word that names it ("Activation", not "Lock"), so the picture is never behind the voice.
- A hero push lifts a top prop into the caption block: anchor pushes at the prop's bottom edge and check caption clearance on every pushed frame.
- The hero stamp must be gone before the next line's caption starts; budget a hero pause of about 1.6 s instead of squeezing the next line.
- A missing `duck.smr_db` in script.json leaves the voice only 12 dB over the bed and fails the jury meter; copy 31.0 from cleanphone. render.mjs samples frame centres, so frame 0 must also draw as t = 0 when the last frame wraps to 0 (SSIM 0.956 → 0.977).
- A rescue works when the blocker is one beat: fix only that beat, then a FRESH jury that doesn't read the old reports (r3 7.0 / Truth 9.0).
- An act that restarts after a wipe must say so on screen (REWIND · APPLE'S WAY tape), or a full cloud reads as the deleted photos coming back (r3, −0.5 Truth).
- The end question must land on frame 0's layout, and the end card must highlight both choices or neither; one highlight gives the answer away.
- readcheck counts each distinct string and floors at 1.8 s, so a plate that may only print late needs ~2.2 s before the next scene: budget the pause for it. A hit in an un-ducked voice gap plays ~6 dB louder: meter it again after moving a line.
- Hits more than about 15 dB under the voice median vanish on a phone speaker; the effects track is normalised to its loudest peak, so lift quiet hits by lowering the loud ones less, and meter again.

### cleanphone (#54), jury r1 6.8 / Truth 8.5 → r2 7.1 / Truth 8.5, polish applied; YouTube Wed Dec 23 13:00 ET (D9uYQxdgHg8)
- Truth (new): a quote plate can be exact and still misattribute. Apple's coating quote stayed over the DISINFECT wipe packet, and "Even so," after the allowed wipe tied the coating loss to it. Peel each plate before the act changes, clear the last act's props off the desk, and start the line with the source's own subject ("Cleaning products and abrasives wear down its coating.").
- Truth: follow the source's order of steps on screen and in the voice. Apple says disinfect first, then a damp cloth, so the line became "Wipe to disinfect, then a damp cloth."
- Pace: resting props need about 1 px/frame of constant-speed motion. A small circular orbit with a whole number of turns per loop took still frames from 52 % to 0.5 % and keeps the seam exact. A sine bob of 3–4 px at about 1.3 rad/s reads as still.
- Loop: under GRAIN=2 a busier frame 0 dropped the encoded seam SSIM to 0.966. Rendering the last frame as t = 0 brought it back to 0.976. When act A draws through a translate, the end card has to use the same one.
- Sound: the jury meter reads `under` hits with the voice included, so a wipe slap on a word fails. Put slaps in gaps or just before the next line. Scaling every hit gain moves them all by the same dB against the voice (×0.48 ≈ −6 dB). Whisper pulled the next line's first word onto ticks placed in 0.6–0.7 s gaps twice; a tick at the previous word's heard end +0.04 s passed. Run the effects gate on the final mix.
- Voice: Ming read "Wipe to disinfect" as "Wiped" twice; `say` "Wipe, to disinfect." fixed it.
- Craft (repeat): the desk band sat idle for 23 s in r1 (−1 craft). Every act needs a desk job: dirty phone, gym bag, the discard pile.
- Tooling: the scratchpad gate.py and jmeter.py went missing and were rebuilt from these notes; mkpc.py was also gone, so the PC job was written from deleteapp's pc-job.txt.

### deleteapp (#53), jury r1 7.1 / Truth 8.0 → r2 7.0 / Truth 8.5, polish applied; YouTube Tue Dec 22 13:00 ET (JB2TqKXv6r4)
- Truth (repeat of wifibattery #37 / trackeralert): Google's "time you've already paid" plate faded in over the iPhone and its chip. A quote plate can be clean at rest and still land on the other maker's phone in its entrance frames: box-check every entrance frame against the other platform's phone and chip (film.js `OVERLAP_RUN` does this at 1/120 s).
- Sound: the jury meter (hits ≥3 dB under the voice median) failed two clicks that the effects gate passed; run both before the jury. Dropping or adding a hit moves the stem's peak normalisation, so other hits shift 1–2 dB: rerun both gates after any change to the hit list.
- Sound: Whisper small.en stretches a line's last word onto a loud hit placed less than ~0.35 s after it, failing the edge margin. Leave ~0.4 s after the heard word end before a hit in a short breath.
- Hero (repeat): stamp held 0.6 s in r2 and stayed on the end card; the hero hold must be ≥1 s and the end card must be frame 0's layout with only the end question.
- Encoder: per-frame grain alone capped the loop SSIM at ~0.965; render.mjs now takes GRAIN and CRF from the environment (defaults 3 and 21). This film: `GRAIN=2 CRF=23 X264_PARAMS=keyint=1034`.
- Ops: silentalarm's comment, blocked by a CAPTCHA on Dec 21, posted fine with the next PC job; silentalarm reached 959 views in 16.5 h, the best start since waterproof.

### silentalarm (#52), jury r1 7.06 / Truth 8.0 → r2 7.5 / Truth 8.5, polish applied; YouTube Mon Dec 21 13:00 ET (lVdj83aWg_c)
- Truth (repeat of gta-gators r2): Apple's "the alarm still sounds" quote stayed on screen over "But one morning, it only buzzes." A quote plate must peel before the line that turns against it.
- Truth (repeat): a re-created Sound row without a RE-CREATED tag cost half a point and nearly failed the run. Tag every re-created UI surface for its whole time on screen, not only the first sheet.
- Sound: a short `tail_fade` clipped the final nasal ("None" heard as "not"); use about 0.35 s on lines that end in "-n". A tick right after a line was transcribed as "Ready?", and a pop in a gap registered as a word edge where a click did not. Keep hits out of the 0.5 s after a line's last word and prefer clicks in tight gaps.
- Loop: SSIM ≥0.97 needs frame 0 to start from rest and fast periodic motion (ring arcs, second hands) to slow near the seam; encoder grain alone costs about 0.012.
- Craft (4th repeat): the steps scene left y 1000–1430 empty for 4 s. Raise the phone or sheet into the lower stage on the "check yours" line.
- Tooling: voiceover.py now maps "nun" to "none" and `drop_tail` takes the first number Whisper hears after a line ending in a number word ("six thirty" is heard as "6.30").
- Ops: /mnt/project-files returned a different md5 for the same mp4 on each read after copying; the Higgsfield copies matched the repo bytes. Verify the upload against the repo file, not the shared folder.

### lowpowermode (#51), jury r1 6.8 / Truth 8.5 → r2 7.4 / Truth 9.0, r2 polish applied; YouTube Sun Dec 20 13:00 ET (tGqXcNazx8g), 13 days late: PC offline Dec 6–19
- r1 Craft 5.0: the hero beat played on a 270 px gauge and a 250 px phone. Size the hero for a phone screen first (gauge ≥380×700, phones ≥380 px), then fit everything else around it.
- The safe-area clip cut the frame-0 icon flat at x≈928: check frame 0 and the last frame for clipped hero shapes, not only text bounds.
- 38 % still frames in r1 (offlinemaps had 4 %): pacecheck's "no frozen stretch" isn't enough; keep still frames under ~25 %.
- The EXAMPLE tag dropped out for the whole story act again (offlinemaps r1 too): when the numbers are ours, EXAMPLE stays on screen every frame they show.
- The voice narrowed Apple's "80% or higher" to "at eighty percent"; say the source's threshold in full.
- Label/value collisions in re-created settings rows ("Auto-Loc30 seconds") don't trip boundscheck; give every row a fixed gap.
- The desk band (y 1452+) is the TikTok caption zone: give it a job (props land there) instead of moving the stage into it.

### offlinemaps (#50), jury r1 6.8 / Truth 8.5 → r2 7.4 / Truth 9.0, r2 polish applied; YouTube Sun Dec 6 19:00 ET (Ct8PupFby7g)
- r1 failed on three repeat LESSONS hits at once (stock-looking icon tiles, a stamp left on the end card, a hero hold under 3 s). Read the last three runs' jury lists before the first render, not after r1.
- "Driving works" was the researcher's reading of two Google sentences, and "It runs off the map" was wrong (the route leaves the saved box; the map goes on). Paraphrase the limit, not the permission: "Driving gets no traffic or alternate routes."
- Labels that negate ("NOT OFFLINE") read backwards in a slot; say what you can't get ("CAN'T GET OFFLINE").
- Frame 0 must carry the stake (no signal) in the picture, not in a 12 px status bar: a big hollow-bar phone with a coral slash, tags landing by 0.3 s, keeps frame 0 at 4 words.
- A full-width desk strip broke loop SSIM (0.9645); adding psy-rd=0.0,0.0 to X264_PARAMS lifted it to 0.9747.
- out/events.json goes stale after a re-time: re-export with `cd film && node tools/render.mjs events --film <slug>` before gate.py / jmeter, or the hit checks run on old times.
- Mid-line "?" in Ming reads slowly (1.69 w/s); make it a statement.

### laptopcharger (#49), jury r1 7.1 / Truth 8.5 → r2 7.3 / Truth 8.5, r2 polish applied; YouTube Sun Dec 6 13:00 ET (z9B8wXrvvqA)
- Backlog ran dry (only tolltext, date-gated): the researcher added rows 55–59 (laptopcharger 6/6, offlinemaps, drainbattery, sellphone, sosbutton) in the same run. Keep at least 3 scored todo rows so a run never starts from zero.
- A question line can smuggle in a claim: "why doesn't the extra power hurt?" presumes safety. Ask the neutral version ("where does the extra power go?") and let the source answer.
- "X is an example number, not a real product" was false (Apple sells a 96W adapter). Say "our drawn brick is an example, not a specific product".
- "as long as it complies…" reads as a guarantee; quote the maker's condition as a condition ("Apple's condition: …").
- An end-card headline inked on the last spoken word can't meet readcheck's ~1.97 s before the loop; put the question in the voice and caption, or ink it a line earlier.
- Two stamps in one frame (FASTER CHARGING next to the USB-IF plate) is a repeat jury hit: one hero stamp per frame.

### smarttv (#48), jury r1 7.1 / Truth 8.0 → r2 7.5 / Truth 9.0, r2 polish applied; YouTube Sat Dec 5 19:00 ET (Eism2jaobFo)
- r1 Truth miss was an on-screen card, not the voice: "NOT IDENTIFIABLE TO YOU, VIZIO SAYS" summarised a partner-only clause and left out that Vizio combines Viewing Data with broker data. A reassurance card is a claim too: quote it in the maker's scope or cut it.
- Truncated maker quotes need the closing "…" (repeat mistake from earlier films). Check every quote card against the source text before render.
- ftc.gov, the FTC complaint PDF and CourtListener all refuse curl from the container (403/404). A summarising fetch (WebFetch) confirmed the Feb 6 2017 wording, but that's not a raw read: keep numbers out of voice and screen, attribute as "the FTC said", and soften absolutes ("never asked" → "didn't ask").
- The thump can only land where the voice detector finds a gap; ask for the stamp on the gap, not on a fixed time. Lengthening the pause after the low-point line (1.0 → 1.6 s) gave the stamp readcheck time, but the jury then flagged a 2.1 s still stretch: anything over 1 s of hold needs a push or a moving element.
- Frame 0 must match its own label: a COOKING SHOW receipt beside a sun-and-hills TV picture read as a mismatch. Draw the thing the text names.
- A subagent hit the weekly usage limit mid round 2 and the run slipped a day (Dec 3 → Dec 4). Commit WIP film files to the branch as soon as the first render exists, so a stalled run loses nothing.

### giftcardscam (#47), jury r1 7.2 / Truth 8.5 → r2 7.3 / Truth 9.0, r2 polish applied; scheduled Sat Dec 5 13:00 ET (n5y-bv31VTc)
- Space same-type topics: a second scam film 3 days after deliverytext. The jury read the shape (EXAMPLE tags, maker quote cards, coral stamp, "who needs to see this" ask) as a template even with new props. Vary the end ask and at least one structural move per film.
- Credit chips are claims too: maker credits at 18–22 px are unreadable at phone size. Every credit that carries a "who says this" is ≥ 36 px.
- Flying props crossed a hedge word again (MIGHT BE SPENT) one film after photolocation's lesson. Route props by a path check, not by eye: no prop may cross a scope or hedge label on any frame.
- A prop the viewer must recognise (a phone call) needs its real silhouette at ≥ 260 px: two grey blobs behind a tag read as nothing.
- Don't overclaim in the hook: "the code is cash" is false for Google Play ("not redeemable for cash"); "the code is the money" is our summary of both pages.
- Whisper heard "You owe taxes" as "you OTAX's" in the mix; a spoken-only `say` with a full stop ("You owe. Taxes.") fixed it without changing captions.

### photolocation (#46), jury r1 7.1 / Truth 8.5 → r2 7.6 / Truth 8.5, r2 polish applied; scheduled Thu Dec 3 13:00 ET (MejkKgRI578)
- Text-fit routines that stop shrinking at a minimum size let labels spill past their box ("F YOUR CAMERA SAVED IT"). The director added `window.OVER_RUN` to film.js, which lists any text wider than its box; run it with CLIP_RUN and LABELS_RUN on every film.
- A moving prop can cover the one label that carries a claim's scope (NEW CONVERSATIONS, DOWNLOAD). Check the scope labels frame by frame while props fly, not only at rest.
- A stamp like CAN'T REMOVE gets screenshotted alone: put its scope (IN GOOGLE PHOTOS) inside the stamp, not only in the voice.
- Show only what a source covers: a pin on the recipient's screen invented app UI no page describes; a paper tag "LOCATION: SENT WITH IT" carries the claim without it.
- Loop seam with an encoded keyframe: `X264_PARAMS=keyint=600:ipratio=1.0` codes frame 0 at the same quality as the rest (0.967 → 0.971). Use it whenever the seam sits just under 0.97.
- Whisper hears "How many know?" as "no" in the mix; know/no is now in voiceover.py's SAME map.
- YouTube tags cap at 500 characters total: 17 tags at 595 wouldn't save, so the PC dropped two. The SEO agent now keeps the list at 480 or less.
- Version-scoped tips (iOS 26 share-sheet Location switch) go in grey fine print ≤ 36 px under the card they belong to, and in the description, never in the voice.

### deliverytext (#45), jury r1 7.5 / Truth 8.5 → r2 7.9 / Truth 9.0 (best since juicejacking), r2 polish applied; scheduled Wed Dec 2 13:00 ET
- When the backlog runs dry, have the researcher add five sourced topics scored on the packaging score before scripting one (rows 50–54). Timely December plus scam topics scored 6/6.
- Fictional US numbers: the reserved block is the line number 555-0100…0199 after a real area code, e.g. (202) 555-0147. "+1 (555) 010-xxxx" is wrong. Bracket only the 10 digits, not the +1.
- The film's own idea has to be visible at phone size: a curl of two letters read as nothing, while the whole link tearing off and falling 350 px became the signature shot.
- Keep a scene's cards until the wipe edge covers them. Peeling them early leaves an empty stage for 0.35 s (r1 at 17.5 s, then the same fault at 28.6 s in r2). Check every scene change, not only the one the jury named.
- Loop seam: start frame 0's zoom after the first frame so the last frame's camera matches exactly, and gate it at SSIM ≥ 0.97 (it was 0.85 → 0.976).
- Self-evident facts make great shareable beats with no source needed: on a keypad, 7726 spells SPAM.
- End question shape "Who in your family needs to see this?" (asks for a share) replaced "…would've tapped it?", which the jury read as inviting viewers to name an older relative as the gullible one.

### waterproof (#44), jury r1 7.3 / Truth 9.0 → r2 7.7 / Truth 8.5, r2 polish applied; scheduled Tue Dec 1 19:00 ET
- A scope strip inside an APPLE-badged card reads as Apple's words. Put Apple's own scope (MAX 6 METERS · UP TO 30 MIN) in the card and our additions in a separate OUR NOTE tag of 40 px or more. Leaving out "UP TO 30 MIN" cost half a Truth point.
- Hero beats at poster scale: a 200×340 phone under the stamp was the main "not wow" note. Use at least 380×670 and push the camera on the hit.
- A frozen card through 1.5 s of silence is where Whisper invents phantom words. Keep pauses at 1.3 s or less and give the hit a move.
- Keep SFX in a hierarchy: hits all within 0.9 dB of each other read flat. Make the stamp or thump loudest (about −18.5) and keep ticks near −22.
- A director cleanup glob (`s*.jpg`) deleted out/check/sheet.jpg. Check sheet.jpg exists in the final report.
- Poster: never put a source chip on our own stamp, or it reads as the source's words.

### stolendevice (#43), jury r1 7.4 / Truth 8.5 (post) → r2 7.7 / Truth 9.0, all r1 fixes and r2 polish applied — handed to the PC for Nov 29 13:00 ET
- Two hit meters disagreed by 3 dB (our rmsgate −18.3 vs the jury's −21.3). Use one meter: 50 ms rectangular RMS stepped 5 ms, hit = loudest window starting between t−0.01 and t1, voice = median mix RMS where voice-only is within 25 dB of its peak (scratchpad r1/jmeter.py). Calibrate duck.smr_db on each film's first mix; 27.4 (publicwifi) and 58 (stolendevice first try) both missed.
- A feature film's twist line can't be absolute: "But not with Stolen Device Protection on." needed AWAY FROM FAMILIAR LOCATIONS · APPLE on the word "on".
- Small hedges count only if readable: MIGHT BE ON BY DEFAULT at 22 px inside a settings row cost Truth; as its own 44 px chip it passed.
- A RE-CREATED tag on a quote card makes the quote look invented; tag the re-created UI, not the quote.
- The poster line must keep the scope ("Away from home or work, they still need your face"); "it takes an hour" read as if the thief just waits.
- Mirror a prop: the key that turns the locks at 9.5 s is refused at 17.6 s. The jury called that the film's own idea; give such a beat 1.15× scale and a held frame.

### publicwifi (#42), jury r1 6.75 / Truth 8.0 → r2 7.4 / Truth 8.5 (post), r2 polish applied — PC offline Nov 25–28; re-handed Nov 28 for 13:00 ET
- A spot-the-fake test must show the real one first and the fake second, matching the pinned answer; r1 showed them the other way and Clarity fell to 6.5.
- Fake addresses: reserved .example names only (lumenbank.com is a real domain). One MADE-UP ADDRESSES tag centred under both cards, not under one (that hints the answer).
- The SFX gain nodes in osc()/band() started at 1, giving a one-sample full-scale click that set the whole SFX normalization. Start gains at 0 in every film built on this engine.
- `make.sh mix` reuses out/mix.wav: after any SFX change run `node render.mjs audio` first.
- A source blocked to curl (consumer.ftc.gov) goes to the PC as a STEP 0 browser check inside the scheduling hand-off, with a STOP rule if wording or date differ.
- A ≠ in a chip (SEALED ≠ HONEST) must be drawn on the chip's first frame; 20 frames without it read as a claim (repeat of whatif-password, math).

### findableoff (#41), jury r1 7.0 / Truth 8.0 → r2 7.4 / Truth 8.5 (post) — scheduled Nov 25 13:00 ET (CKhIhY0bs5Y)
- The scope chip (FIND MY NETWORK ON) must be at least 44 px and fully readable by 0.8 s; hero props at least 160 px; no navy text on navy.
- The comment-pin check-in fired while the PC was off for three days. Fold pending pins into the next PC hand-off instead of a separate run.

### rice (#40), jury r1 7.0 / Truth 8.5 → r2 7.5 / Truth 9.0 (post), all 6 r2 polish items applied — scheduled Nov 24 13:00 ET (SPcupM4VnXI)
- The PC can be off for a whole day. The Nov 23 slots passed while it was offline (checked 08:15, 11:00 and 15:00 UTC); the film went out the next day once Isac switched it on. Hand off as early as possible in the run, re-run repost.py check for the new day, and stop retrying after two misses: tell Isac once that the PC needs to be on.
- Keep the source's modal verb: Apple says rice "could" damage it and never says rice doesn't dry a phone. "Could" stayed in the voice, the clipping and the title ("Rice Could Damage Your iPhone, Apple Says").
- When two pages from the same maker disagree (30 minutes vs 5 hours before charging), put no number in the voice; quote both in the description.
- Print a line on the word it names (CORRODE on "corrode", STILL WET on "Still"), not on the line before. Re-lay the pauses (≤ 1.3 s) so readcheck still passes.
- Don't let the picture claim a state the voice hasn't: no charging bolt before the alert, and no rice in the frame while the voice is on water damage.
- A planted detail has to read at phone size: the grain in the port went from 20 to about 70 px before the jury counted it.
- Rebuild the PC instruction text from seo.json (scratchpad mkpc.py, rebuilt Nov 24 after a container reset). It asserts no `<`/`>`, Altered content No and no AI tag.

### restartphone (#39), jury r1 6.9 / Truth 8.0 → r2 7.6 / Truth 9.0 (post), all 5 r2 polish items applied — scheduled Nov 22 13:00 ET (dgybgH4UMNM)
- Blocked primary source: the NSA PDF returns 403 to the container (media.defense.gov, nsa.gov, the Army copy). Have the PC open it in a browser and copy the exact strings before render; it also corrected the chart's layout (practices are columns, not rows) and the footer date (Oct 2020, not the 2021 upload path). Put such strings in one constant block in film.js so a correction is one edit.
- An empty state must not use a legend glyph. Dashed circles in the empty chart cells read as the legend's "does not prevent", a false state for 1.5 s before the twist (Truth). Match the source: "(no icon)" means draw nothing.
- Scope in the voice, not only in small print: "phones may get reinfected" became "those iPhones may get reinfected", plus a 40 px+ cream scope line. A 22 px grey "ONE CASE" label doesn't count.
- The #38 repeats came back again (stamp under the next caption, empty lower third). Check both on the first render before the jury sees it.
- An SFX gain the jury asks for can be louder than the voice; measure before raising. The twist thump shipped at .018 (4.8 dB under), synced to a visual punch.
- Sound-alike words fail the listen check ("hole" heard as "whole"); voiceover.py now maps it as a homophone.
- The answer frame takes two ticks at most; peel every card from the case study before the takeaway.

### trackeralert (#38), jury r1 7.06 / Truth 8.5 → r2 7.6 / Truth 9.0 (post), 3 of 4 r2 polish items applied — scheduled Nov 21 13:00 ET (PTX9WvpLPi8)
- Two LESSONS repeats cost a point each in r1: a quote plate that printed the answer while the voice was still on "Apple and Google say" (spoiler, see #36), and the hero stamp still on screen under the next caption. Setup lines get chips only (APPLE, GOOGLE); the stamp peels before the next line starts.
- readcheck sets the stamp's size, not the jury. A one-line WON'T STOP IT needed 2.23 s in a 1.92 s window, so the stamp went to two lines at 156 px (about 600 px wide). Plan the pause after the twist (cap 1.3 s) in the script so the hero can be big.
- Safety topics: the source's caveats are part of the truth. The disable step lost Truth until its fine print shipped (may reset when turned off, owner may see last location, law enforcement may need it). Keep each maker's steps complete ("Tap Continue" before Play Sound) and credit each step to its own maker.
- Motion blur averages a highlight that switches on mid-frame into a grey ghost box. Key highlight and pill states to the frame time so every sub-sample agrees.
- Whisper heard "alerts" as "alert": a 0.15 s tail fade clipped final consonants. Use 0.3–0.35 s fades on lines ending in s, d or t.
- A blank re-created banner reads as a placeholder; print the maker's real alert name in it ("Unknown tracker alert").

### wifibattery (#37), jury r1 7.3 / Truth 8.5 → r2 7.6 / Truth 9.0 (post), all 8 r2 polish items applied — scheduled Nov 20 13:00 ET (WJUwLbc8-MA)
- Truth: the hook follows the source's strength. Apple says Wi-Fi and Bluetooth draw "minimal" power, not zero, so the backlog's "won't save your battery" became "barely saves battery". A hook that overclaims costs Truth before the jury even scores craft.
- A finger that "reads along" a quote covers the scope words. Run the fingertip below the plate, or underline alone. A hand over text is a LESSONS repeat the label checks don't catch.
- Voice gaps: keep every pause at 1.3 s or less, even when the picture moves through it. A 1.84 s silence after "morning" cost a Retention point although pacecheck passed.
- No credit from one company on another company's prop: an Apple quote under a Pixel card is a Truth deduction. Peel the quote before the other brand's prop enters.
- The check screen must not show what the voice says not to use. "Not the toggles" over a screen of toggles was swapped for the Battery page with Apple's own "No Mobile Coverage and Low Signal" row.
- A hero shape under 700 px reads as stock. Frame 0 at 724 px plus a second element without words (touch rings) lifted Hook from 7.0 to 7.5.
- A prop the film never explains (the moon) reads as filler; pay it off (dawn on "5 in the morning") or drop it.

### juicejacking (#36), jury r1 7.0 / Truth 8.0 → r2 7.8 / Truth 9.0 (post), 7 of 8 r2 polish items applied — scheduled Nov 19 19:00 ET (7W8_b2eL6kc)
- Sources die: the FCC's juice-jacking page was disabled by its owner on the day (403 from the container, confirmed disabled in a browser). Have a single-source fallback ready (FBI Denver post only) and scope the twist to what that one source says ("the FBI post named no case"). Never cite a page nobody can open.
- Truth: the prompt lives on the phone, not the plug. Showing "Trust This Computer?" on the wall charger made the mechanism wrong; the prompt now appears only when the cable reaches a computer.
- Truth/craft: never let the picture do what the voice says not to do. The finger filled the Trust button while the voice said "never tap Trust". The finger now hovers and pulls back, and Don't Trust lights.
- No spoiler chips: a chip that gives the answer before the line lands kills the twist. Chips print on or after the word.
- When a device does the tapping (the lab attack), draw a mechanical arm, not a human hand, and keep the 2025 TU Graz lab attack inside a LAB frame so it never reads as a real-world case.
- Myth-vs-record topics score best with the jury (7.8, best since #14): a common fear, a primary source that says less than people think, and a concrete "check yours" action.

### hotcharging (#35), jury r1 7.06 / Truth 8.5 → r2 7.4 / Truth 9.0 (post), r2 polish applied — scheduled Nov 18 19:00 ET (HuNgKnkM_ss)
- Frame 0 must say the topic on sight: a phone icon with an empty battery and one lit cell said nothing about heat. Three amber cells plus heat curls already rising at t=0 fixed it. Never let the safe-area clip cut the hero shape flat (airplanemode repeat): CLIP_RUN on t=1/60 and the last frame too.
- The native move has to be seen. The tap turn first played under the slate wipe; the turn now lands on the knock, the slate waits until after it, and a punch-in (1.06 camera + wheel lift) makes it the wow beat.
- Truth: a re-created screen shows only what the quote explains. Four Pixel menu rows (Cold/Normal/Warm/Elevated) implied a list the real feature doesn't have; one empty STATE slot plus "4 POSSIBLE STATES" chips, with Google's "…one of four temperature states…" beside it, is honest.
- Truth: don't stack a cut quote next to a reassuring chip (WARM = NORMAL beside Apple's line cut before "…which can reduce its lifespan"). Peel the chip first.
- Truth: a number scoped by condition stays chained to it: 80% only ever appeared inside the "iPHONE · IF THE BATTERY GETS TOO WARM" plate. Fine print names the other 80% causes (Optimized Charging, Charge Limit).
- Craft: no empty dashed placeholder slots right before a slam (reads as a missing element); the #34 slot trick works only when the slot is up for 1 s or more and something prints into it.
- Sound: in this mix a hit in silence lands as loud as the voice, so the 3 dB gate caps hits in gaps (~.05 gain). The gate's --write-heard shifts placements after each remix; gate the final render with the heard.js it was actually built with.
- Git: a merged factory branch can't be force-pushed here. Merge the old tip, keep main's side on conflicts, and push.

### More graphical (Isac 2026-11-04: "make video more graphical, add more content and graphics")
- Something new every 1-2 s: loop-periodic paper life (birds, drifting clouds, sun rays, twinkles, river shimmer, falling leaves, a critter); no empty sky, and the bench gets colour glows + halftone (texture only, no shapes).
- Kinetic type (kit `slam`/`popWords`, ≥ 36 px) on each key word plus an icon tag per listed item, in the caption zone only while the caption is off; register each in TEXTS so readcheck holds it, and never highlight inside a quote.
- One kit fx hit per stressed word (impact ring, scribble, arrow; one burst, on the hero), paper-ribbon wipes between beats, camera punches only while the camera is not pushed in (push × punch breaks the rail).
- Every new shape clips itself to the rail, and there is still one hero per beat (gta-kalaga).
- A countdown where one hero object carries over from item to item drags each item's number onto the next item's card (KH "13 / 1 MONTH SHORT" over PSYCHONAUTS 2, "16" over SHENMUE III) and implies each value builds on the last; Truth 7.5 in round 1. Knock the prop down under every title flip and rebuild from 0, digits hidden at the flip (gta-longestwait r1).
- Past tense on a future event is false until it happens: "GTA 6 took thirteen years" posted before Nov 19 cost Truth; write pre-launch hooks in the present ("is a 13-year wait") (gta-longestwait r2).
- A reveal shown before its question gives it away: both NOV 19 pages up before "Sound familiar?" answered it; show the first page, fly in the second on the question, stamp after (gta-longestwait r2).
- The paper waiting room (wall clock, calendar-pad towers, kraft floor) read as hand-made to both juries and replaced the synthwave backdrop; what they docked was the identical centred composition on every beat and SFX at -23 to -31 dBFS (duck.smr_db 42 is too high for Delta; 22 got hits to -10) (gta-longestwait).

### Delta batch of 6 (2026-11-17): budget, firsts, losantos passed; storylength, name, online held
- Juries now dock a full point per repeated LESSONS mistake, and round-2 fixes often create new ones. The three repeats that sank three films: a camera push-in (1.3×) that carries props past the x 90–930 rail (pixel-scan every frame of a push; cap the scale), a quote strip or reveal up before the line that asks for it, and a hero hit placed inside a spoken word.
- Run pacecheck on the posted upload re-encode, not only the master: gta-name's master passed and the upload froze 1.3 s.
- A new set per film is now expected. Reusing the covered "?" tower, palm or case towers failed gta-storylength even after a rebuild.
- Ming swallows a possessive after a spelled number ("G T A five's"); say "the GTA 5 city" and keep the possessive only in the caption.
- Run Ming voice jobs one at a time on the 15 GB box: `flock /tmp/claude-0/ming.lock <cmd>` with no timeout. Parallel jobs got killed for memory.
- `vo/vad.js` has no shared writer yet; makers used a scratch vad.py (40 dB / 10 ms rule). Worth adding to film/tools.

### Delta run 2026-11-17: gta-lawsuit held, gta-storylength remake passed
- Court-case films: the picture must not put a person's or character's card inside the frame of a holding the court denied for them. gta-lawsuit r2 framed "LACEY JONAS" under "CAN BE A 'PORTRAIT'" while the court held she was not recognizable as Lohan (Truth 7.5). Show a general holding on a nameless prop and print its condition big.
- Never roll a dated calendar or counter with labels attached (GTA 6 / ROCKSTAR chips over 2019-2025 rolling years cost gta-lawsuit r1 a Truth point; a STORY 32% roll on the way to 55% nearly cost the storylength remake). Slam the final value instead.
- A held film with a sound script can pass after a full new set: gta-storylength went 6.9 → 7.3 with a stopwatch / punch card / button box and the same voice.

### Delta long-form 2026-11-22: gta-everytrailer (director)
- Long-form voices leave the SFX gate no room: with default pauses most hero hits (slams, stamps) were silently dropped by the VAD gate. What fixed it: lengthen the script `pause` on the line before each hero beat (.7–.9 s), set the VAD margin to .08, and place each hit on the first pause at or after its word (fallback: the nearest). Count the hits that survive (about 70 here) before rendering.
- A four-minute voice synth outlives the 30-minute background-command limit; run the voice step with a 2-hour timeout (cached takes resume if it is killed).
- At SAMPLES=16 and WORKERS=2, a 264 s 1080p film renders at about 300 ms per frame (about 40 min). Budget for it.
- Whisper drops a leading "Chapter" through the mix even when the clean take passes, and which chapter fails flips with tiny noise changes. A steady fix: open each chapter card on the card hit inside the pause before the line (BODY.card .75 keeps the hit clear of the voice), and dip the room tone for the line's first word. Don't chase it with re-rolls.
- Reviving a held graphics-only Delta film by adding plates and the old jury's fix list didn't clear the gate (gta-pc 2026-11-28: r1 6.0/T7.0, r2 6.7/T8.0). The juries docked the flat bar-chart template itself and a familiar topic, which patches can't fix. When a revival is the run's job, pick a held film whose problem was execution, or rebuild around one hand-built prop. Also: removing a highlight from a quote card isn't enough if the caption STRESS list still highlights the same word, and a clip credit on frame 0 counts toward the 5-word cap (gta-pc).
- Foreground footage next to a named shop reads as that shop, even with an honest label (GARAGE, MIRROR): a name card pinned under a clip, plus Rockstar's quote above it, made a private dressing room read as Sara's Unisex Salon and cost Truth 6.5. When the subject (an Ultimate-only shop) has no official footage, carry footage as dimmed plates only and keep names on our own drawn objects (gta-editions r1 → r2 T8.5).
- A price hook ("Five shops cost $20") must not imply the $20 buys only that thing when it buys a bundle: the end line became "Five shops, and more, for $20" with Rockstar's own nouns on a chip (gta-editions r2).
- A held graphics-only Delta film cleared the gate when rebuilt footage-first, not patched (gta-gators 2026-11-29: old diorama 6.7/T7.0 → rebuild r1 6.7, r2 7.2/T8.5). Rockstar's Only in Leonida screenshots (registered as 1 s stills with `clipkit.py fetch <mp4> --origin https://www.rockstargames.com/VI/only-in-leonida`) give fresh official footage for a place when trailer ranges are used up; their alt text is a "description" visitors never see, so never voice it as a "caption".
- `plate: true` is a promise, not a loophole: a use that is bright, ringed or the subject of the shot is foreground, whatever its tag. Jury r2 on gta-gators recounted four such "plates" as foreground (85 % vs the 50 % cap). Dim plates ≥ 35 % with our graphics on top, and replace the rest with our own frames.

### gta-airport (Delta), jury r1 7.1 / Truth 9.0 → r1 fixes applied (director)
- Captions: the word timer splits a spoken clock time ("19:30") into two words, `19:` and `30.`, so the caption layout can wrap or highlight them apart. Join any word ending in `:` with the next before layout (gta-airport film.js CAPS) (first build).
- Loudness: a voice + SFX mix with sparse hits landed at −15.5 LUFS at a low `duck.smr_db`; raising smr_db (to 28 on the first build) brought the master to −13.8. Then re-measure the hits: at 28 the wipe flaps sat 25–31 dB under the words, and the r1 fix was trims on the hits plus smr_db back to 24 (hits 5.5–11.6 dB under the words, −13.9 LUFS, WER 0). Calibrate smr_db and hit trims together on each film's first mix (r1).
- Raising a few hits can make one of them the score's new raw peak, and `render.mjs audio` then turns every other hit down. Re-run the meter after every trim; `render.mjs audio` + `make.sh mix` is enough (no picture re-render) (r1).
- A one-breath hook leaves the SFX gate no gap for the payoff flip. Either split the hook line before voicing (leave a 0.3 s pause before the payoff word), or put the hit under the voice on purpose and measure it ≥ 3 dB under the words (9 dB here, WER 0) (r1).
- Proof by two held frames: one full-width frame that toggles A/B every 0.5 s beats two half-height stills. Register B onto A on static background (NCC search with scale + offset over the buildings, checked by a 50 % blend) so the camera drift disappears and only the subject jumps; keep a dashed ghost where A's subject was (r1).

### gta-switch (Delta), jury r1 6.6 / Truth 8.0 → round-2 fixes (director)
- Researcher: lint the planned clip ranges against every film/*/clips.json before writing the plan, not just "unused today". gta-switch's plan let its two Extended Look cuts end 0.2 s inside gta-editions' 1139.2–1143.9 plate (inside clipkit's 0.25 s tolerance, so lint passed), and the round-2 fix had to re-cut both to stop at the edge.
- Truth: "So is it in GTA 6?" followed straight by a camera move Rockstar never labels makes the picture answer the question. Let the primary source's words answer first, then show the footage as "the same camera move", and keep the topic chip (CHARACTER SWITCH) off footage of the game whose feature is only reported.
- Ming (US_James seed 7) mishears or rushes short question tags: bare "Spot it?" and a line-initial "Except" failed in r1, "Seen it in your game?" came back as "Seeing it", and "Have you seen it in your game?" ran at 5.5 w/s. A written pause (`say`: "Have you seen it... in your game?") fixed the pace at 3.45 w/s with WER 0; a comma did not.
- Every printed number needs a source row even when it is decoration: the scrub bar's 26:48 end time cost a Truth point until BRIEF.md got its row.
- Slowed footage (0.12–0.2x of a 30 fps clip) stutters; blend the next source frame by the fractional position (`smooth` in gta-switch wideCard) instead of holding frames.
- gta-switch r2 jury (2026-12-05): a topic chip placed "on the seam" of a split still touches the reported game's footage and reads as a label on it; a caption inside a split must sit on the card it describes; every word on the rendered frame 0 counts toward the 5-word hook, footage tags included; out/check/ must hold readcheck and listen-check output before the jury handoff.

### gta-halfgameplay (Delta), jury r1 7.2 / Truth 9.0 → r1 fixes applied (director)
- An end card that needs a readcheck hold overlaps the last spoken lines instead of adding silence after them. r1 had 2.7 s of dead tail (last word 19.69 s, DUR 22.4); the fix cut DUR to 20.3 (last word + 0.5 s, 0.1 s seam) and brought THE POST NEVER SAYS WHICH in on "controller" above the shot and the GAMEPLAY OR CUTSCENE tiles in on "here?", so both pass readcheck while the voice is still talking.
- In an A-or-B film, the neutral coin must not rest on one face beside the shot under test. The flip-wipe coin showed its CUTSCENE face next to the test shot at 14.5 s; wipe coins now spin with blank brass faces (no icon, no word), and only the coins inside our own beats carry the two faces.
- Silent transitions: a G() gate with a 0.3 s body finds no gap at a wipe that sits between two lines, so the wipe plays silent. Give each wipe a short (≤ 0.15 s) hit pushed directly (`under: true`) and measure it under the words (flicks here 20+ dB under, peaks 14+ dB under).
- Every word on frame 0 counts: "TRAILER 2: HOW MUCH GAMEPLAY?" (5 words) says what "gameplay" refers to; the GTA 6 · TRAILER 2 chip stays at 0.35 s so frame 0 holds 5 words. Size GAMEPLAY? from the stamp beside it (measure both, shrink to fit) instead of a fixed size, or the payoff stamp covers the question.

### gta-elevator (Delta), jury r1 6.6 / Truth 7.0 → r2 6.7 / Truth 8.0, HELD after 2 rounds
- Never roll a dated counter, timestamps included: an LED that counted 20:00 → 21:32 printed times with no source (r1, −1 Truth). Slam the final value with a hit.
- A "we skip N s" or "one take" ruler must account for every second the film leaves out or speeds up, and must be scene-checked to the real end of the take, not just the window the film uses (r1: "WE SKIP 4 S" missed three other gaps and a 1.3x hook; r2: the take runs to ~22:54, not 21:58).
- Words like "empty" must hold for the whole take the film calls continuous: the same take later walks into a room with people in it.
- A statement hook ("HE STAYS ON") fails the frame-0 rule literally; use a ≤5-word question or number, and put the real payoff (here the black doorway) on screen by 2.0 s as a flash-forward.
- Labels placed at the bottom of a footage card cover the CLIP · ROCKSTAR credit; keep stamps above the credit line.
- (gta-manatees, Dec 6) Re-run readcheck and the listen checks after every fix round and look at the file times in out/check/: a round-2 log said "readcheck ok" while out/check/ still held round 1's texts (second time after gta-switch r2). A slowed clip that blends frames ghosts on-screen lettering; hold whole frames on any shot whose text is the payoff. A payoff headline must keep the source's qualifier ("STATE sea mammals", not "Florida's two sea mammals"): it is the frame people screenshot.
