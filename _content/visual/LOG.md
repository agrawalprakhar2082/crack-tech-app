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

## Learnings so far
- Nov 2026 (10 followers): Unique Paths was picked up within minutes; Climbing Stairs (same template, posted next, English too) wasn't. Likely causes: the same look as the previous Reel, a heavily covered topic, a weaker first second ("4 STAIRS." on its own before the question), and posts close together. Being acted on: the question goes in the first frame, each Reel gets a different look, one post every 24–48 h, judge at 48 h with skip rate. See "Lessons from posting" in `.claude/skills/youtube-short/SKILL.md`.
- Nov 2026: the owner reports the BFS and DFS loop Reels (10 s, music only, dark panels, cracktech.app on top) performed better than the narrated explainers. The loop format is now the default in the `instagram-reel` skill (section 1); the narrated format stays for step-by-step explanations. Add their numbers above when available.
- Nov 2026: DFS and BFS vs DFS got about 2,000 views each (owner), our best so far. The next one (Walls & Gates) applies the growth playbook in the `instagram-reel` skill (4b), aiming for 20k.
