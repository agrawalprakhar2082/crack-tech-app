# Video log (visual explainers)

One row per posted video. Fill in the numbers about 48 hours after posting (from YouTube Studio and Instagram Insights), so we can tell which themes and hooks work. Judge on trends over 6+ posts, not single videos.

| Video | Platform | Posted | Theme | Hook (first line) | Length | Views (48 h) | Skip rate | % watched / avg view | Saves / shares | Follows / subs | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Fibonacci (owner's original) | IG / YT | | neon game style | | 33 s | | | | | | made before this toolkit; covers in neon and olive |
| Unique Paths | IG | Nov 2026 | neon | How many ways can this robot reach the flag? | 39 s | 100+ in the first minutes | | | | | |
| Unique Paths | YT | | neon | How many ways can this robot reach the flag? | 40 s | | | | | | |
| Climbing Stairs | IG | Nov 2026 | neon | How many ways can this robot climb four stairs? | 41 s | not picked up early | | | | | ends on the Fibonacci link |
| Climbing Stairs | YT | | neon | How many ways can this robot climb four stairs? | 42 s | | | | | | |
| BFS loop (music only) | IG | | dark panels | BFS + Breadth-First Search title, graph on screen | 10 s | | | | | | first loop Reel; 8-bit original music |
| DFS loop (music only) | IG | ~2k views | dark panels, pink | DFS + Depth-First Search title, same graph as BFS | 10 s | | | | | | pair of the BFS loop; call stack grows 10 deep |
| Rate limiting: 4 algorithms (loop) | IG | | dark panels, amber | Rate Limiting + 4 Algorithms title, 4 limiters stacked | 10 s | | | | | | same 16 requests hit token/leaky/fixed/sliding; boundary burst |
| Load balancing: 4 strategies (loop) | IG | | dark panels, blue | Load Balancing + 4 Strategies title, 4 LBs stacked | 10 s | | | | | | RR / least conn / IP hash / weighted; slow S2 |
| BFS vs DFS side by side (loop) | IG | ~2k views | dark panels, green vs pink | BFS vs DFS + same graph, two groups joined by bridge C | 10 s | | | | | | both run at once; F is 3rd for BFS, last for DFS |
| Load balancing: story cut (loop) | IG | | dark panels, blue | each strategy 4.2 s, then all 4 | 23 s | | | | | | phonk_music.py (808, cowbell, impacts on cuts); owner asked for longer + viral music |
| Walls & Gates, multi-source BFS (loop) | IG | | dark panels, amber | Every room → nearest gate in ONE BFS | 15 s | | | | | | 8-bit music; ending card O((m·n)²) vs O(m·n); goal 20k views |
| Interval Patterns Day 1/7: Merge Intervals (loop) | IG | | dark panels, amber | Merge Intervals · Overlaps → one block, in one pass | 15 s | | | | | | series badge, end screen "Tomorrow: Interval Intersection"; phonk |
| Interval Patterns Day 2/7: Interval Intersection (loop) | IG | | dark panels, amber | Two unsorted lists → sort, then every overlap in one pass | 15 s, no voice | | | | | | unsorted input → sort → two pointers; overlaps drop, finished bars shatter into bricks; 8-bit + brick sounds; end screen "Tomorrow: Line Sweep" |
| Interval Patterns Day 3/7: Line Sweep (party, loop) | IG | | dark panels, amber | When was the party most crowded? 🎉 (motion from frame 0, no code) | 15 s | | | | | | first Reel built from the Dec 3 data: big question, no code panel, title after 3 s; 8-bit; code in pinned comment |
| Interval Patterns Day 4/7: Meeting Rooms II (loop) | IG | | DFS palette | How many rooms do these meetings need? 🤔 | 18 s, 8-bit, captions | | | | | | explained: meetings stack into rooms like Tetris (height = rooms in use), then line sweep draws the same outline; tallest point = 3; back to the winning format: short loop, answer at the end, series badge only on the end card; post 14–15 UTC |
| Interval Patterns Day 5/7: Partition Labels (loop) | IG | | DFS palette | Cut into the most pieces ✂️ (each letter in one piece) | 18 s, 8-bit, captions | | | | | | wrong cut splits the a's; bar per letter first→last = intervals; merge → 4 blocks; walk with reach, cut when reached; cover "WHERE DO YOU CUT?" |
| Interval Patterns Day 6/7: Minimum Arrows to Burst Balloons (loop) | IG | | DFS palette | Fewest arrows to pop them all? 🎈 | 17 s, 8-bit, captions | | | | | | 6 naive arrows ❌; sort by right edge; arrow slides along the first-to-end balloon to its right edge, lighting others; pop 2 at once ×3; cover "HOW MANY ARROWS?" |
| Interval Patterns Day 7/7: Employee Free Time (QUIZ loop) | IG | | DFS palette | When can all 3 of you meet? 🤔 + options A–D, "Comment A, B, C or D" | 15 s, 8-bit, captions | | | | | | first engagement-first Reel: 3-2-1 countdown, reveal (drop onto one line, merge, gaps glow), answer B; end card "Comment PATTERNS" for the cheat sheet by DM; track comments + sends per 100 reached |
| Dijkstra quiz: Fastest way home? (loop) | IG | | DFS palette | Fastest way home? 🏠 + options A–D (10/9/7/8 min, all real routes) | 17 s, 8-bit, captions | | | | | | fewest-roads trap ❌; pulses spread at the same speed, first to arrive = final, later pulses fizzle; answer C; end card "Comment GRAPHS" (graph cheat sheet by DM) |

## Learnings so far
- Nov 2026 (10 followers): Unique Paths was picked up within minutes; Climbing Stairs (same template, posted next, English too) wasn't. Likely causes: the same look as the previous Reel, a heavily covered topic, a weaker first second ("4 STAIRS." on its own before the question), and posts close together. Being acted on: the question goes in the first frame, each Reel gets a different look, one post every 24–48 h, judge at 48 h with skip rate. See "Lessons from posting" in `.claude/skills/youtube-short/SKILL.md`.
- Nov 2026: the owner reports the BFS and DFS loop Reels (10 s, music only, dark panels, cracktech.app on top) performed better than the narrated explainers. The loop format is now the default in the `instagram-reel` skill (section 1); the narrated format stays for step-by-step explanations. Add their numbers above when available.
- Nov 2026: DFS and BFS vs DFS got about 2,000 views each (owner), our best so far. The next one (Walls & Gates) applies the growth playbook in the `instagram-reel` skill (4b), aiming for 20k.
- Dec 6: reach stops after the first hours because nobody reacts (0 comments, sends ≈ 0.1% of reach on the best Reel). Plan: quiz Reels with options on screen, a keyword comment for a cheat sheet (PATTERNS), interviewer-opinion Reels, relatable Reels people send, carousels for saves, and a first-hour routine (pinned question, replies, Story quiz sticker). Judge by comments and sends per 100 reached.

## Instagram data (pulled Dec 3, 2026 via the Windsor.ai connector)
| Reel | Posted (UTC) | Views | Reach | Skip rate (first 3 s) | Avg watch | Saves | Shares |
|---|---|---|---|---|---|---|---|
| DFS loop | Nov 27 14:19 | 2,304 | 1,595 | 51% | 7.1 s of 10 | 24 | 2 |
| BFS vs DFS | Nov 29 04:40 | 1,686 | 1,247 | 53% | 6.3 s of 10 | 10 | 3 |
| BFS loop | Nov 26 15:25 | 1,587 | 1,212 | 61% | 5.6 s of 10 | 21 | 5 |
| Unique Paths (narrated) | Nov 25 02:32 | 1,322 | 1,165 | 52% | 12.7 s of 39 | 15 | 6 |
| Walls & Gates | Nov 29 23:37 | 1,186 | 1,057 | 62% | 11.0 s of 15 | 4 | 2 |
| Load balancing (10 s) | Nov 28 16:48 | 787 | 675 | 69% | 5.0 s | 14 | 1 |
| Climbing Stairs (narrated) | Nov 26 02:35 | 693 | 601 | 55% | 10.8 s of 41 | 8 | 2 |
| Interval Day 1: Merge | Dec 1 00:52 | 574 | 493 | 75% | 4.4 s of 15 | 8 | 2 |
| Interval Day 2: Intersection | Dec 2 01:34 | 166 (1 day) | 136 | 81% | 8.7 s of 15 | 3 | 0 |
| older slide-style Reels | Nov 12–17 | 52–140 | | 81–86% | 3–7 s | 1–3 | 0 |

Findings:
- The skip rate in the first 3 seconds decides reach: ≤ 55% → 1.3k–2.3k views; 60–70% → 0.8–1.6k; 75%+ → under 600.
- Day 1 and Day 2 opened with a header stack (series badge + title + hook line), a code panel and small static bars, with nothing moving for the first second. Winners opened on one big colourful picture that moves at once (graph, robot), with a short familiar title (BFS / DFS) or a plain question.
- Day 2's viewers who stayed watched 58% of it: the middle is fine, the opening lost them.
- Comments are 0 on every post, so the comment prompts aren't working. Saves are strongest on BFS/DFS (21–24).
- 41 followers; country data needs 100+. Top two Reels were posted at 14–15 UTC (evening in India, morning in the US); weak evidence so far.
- Dec 4: Day 3 (voice-over, 20 s) fixed the opening (53% skip, like DFS) but viewers watched only 26% and reach stalled at ~220. Completion matters next: Day 4 goes back to a 12 s silent loop with the answer held to the end.

**Dec 9, 2026 · Google culture-fit practice test walkthrough (Reel, 30 s).** `culture-fit-walkthrough.html`: real cracktech.app screens on a phone (captured by Playwright at 3x; the sign-up form is filled with an example address and never submitted), tap ripples, step labels (Open Practice → Pick the Google test → Email once → Start), what you get (44 statements, 12 most/least blocks, 14 scenarios), the results pan, then "Comment GOOGLE". Voice-over (Kokoro am_michael) over lo-fi with ducking. No Google logo or colours; "Unofficial practice test. Not affiliated with Google." on the end card. Cover `covers/google-culture-fit-cover.html`. First product Reel: judge it by GOOGLE comments and practice sign-ups, not views.

**Dec 11, 2026 · Binary Search (loop Reel, 13.3 s, 8-bit, DFS style).** `binary-search.html`: two rows of 8 sorted numbers, target 64: mid 37 (drop left), 58 (drop left), 70 (drop right), 64 found in 4 checks (one by one: 13), then 1,000,000 numbers → 20 checks. Code panel with the running line lit, O(log n) box, "still in play" 16 → 8 → 4 → 1. Follow end card, fades back to frame 0. Cover `covers/binary-search-cover.html` ("Find 64 in how many?", no answer shown).
