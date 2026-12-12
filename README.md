# Game Hub — 1,250 Games + 6 Software Apps on One Page

Everything lives in the single `index.html` — no downloads, no dependencies: **57 hub games** (board games vs the computer, local 2-player duels, arcade classics, puzzles, card games, a voxel sandbox, lane/kart/racing games), **9 WebGL 3D games**, the **500-game Mega Pack**, the **600-game Mega Pack 2**, the **84-game Blitz Pack**, and **6 software apps** (Piano, Drum Pad, Paint, Pixel Art, Step Sequencer, Calculator). The 3D Games and Mega Pack used to be separate pages (`unity.html`, `megapack.html`); they are now merged into `index.html`, so the one page is the whole site.

The hub is organized **Poki-style**: **all 1,250 games are visible on the main page**, every game its own tile with an original code-drawn picture and the game's name under it — the 57 hub games under their usual headings, then the 9 WebGL 3D games, then every Mega Pack, Mega Pack 2 and Blitz Pack game under its pack heading and category (e.g. "Maze Escape #37"), with **✓ solved** marks on pack games you've finished. Clicking any tile goes straight into that game. Pack tiles render as you scroll so the page stays fast, and the **search box** at the top filters all 1,250 tiles as you type (including games not scrolled to yet). Everything except online multiplayer (below) works fully offline.

## Global leaderboards (Neon) + duplicates/minor-bug pass (latest)

- **Global leaderboards are automatic** — no codes, no joining, no login. Boards live in Neon Postgres (free tier) via the Neon Data API; run `neon-leaderboards.sql` once in the Neon SQL editor and put the Data API URL in the `NEON_DATA_API_URL` constant in `index.html`. Security model: anonymous visitors may only SELECT and INSERT (append-only — nobody can edit or wipe boards), CHECK constraints validate every row, and no credentials are in the page beyond the public API URL. Names are display names; anyone online can post under any name. Scores recorded offline queue on the device and sync automatically; the leaderboard heading always states its mode (global / WiFi LAN / this device + why).
- **LAN sharing still works**: opened through `lan-server.js` (latest version), boards share across the WiFi; the github.io link cannot talk to a LAN server, which is why global sync exists. Everyone must open the printed `192.168.x.x` address for LAN mode, and the host computer must stay on.
- **Duplicates pass**: pack instances are measurably distinct (0 exact-duplicate instances in Mega Pack 2 generator hashes; Nonogram's saturated mirrored pictures were the collision source and were regenerated), cyclic difficulty parameters (where #50 could be easier than #1) were replaced with monotonic progression (Lights Out presses, Breakout rows, Flappy gates, Sequence length, Peg count, 2048 target, Blitz Words/Simon targets), flat categories now grow (Word Search 8×8→11×11 / 5→9 words, Tile Twist 4×4→7×7, Colour Flood 7×7→10×10), and every pack tile shows a difficulty tier subtitle with hue-varied art. Leaderboard keys and solved ✓ are unchanged (ids unchanged).
- **Minor bugs fixed** (sample): stale CPU moves applying to a fresh board (Chess/Checkers/Connect Four/Reversi), Ring Flyer/Cube Jumper arrow keys overridden by the mouse, Coin Quest pause dead, missing pause on Rail/Kart/Turbo/Moto/Voxel, Turbo race never ending on DNF, Word Guess dictionary ending at "corny", pause not blocking input, leaderboard time formatting "1:60", Bowling perfect game showing a lose banner, Mega Pack maze on-screen buttons throwing, Blitz "seconds to spare" rounding up, and many wrong labels. Counts unchanged: 1,250 games, 14 online, 1,243 boards.

## Playtest pass — every game played, faults fixed (latest)

All 1,250 games were actually played with bots/solvers (not just launched): every hub and 3D game bot-played, and every Mega Pack / Mega Pack 2 / Blitz instance solver-played to completion or target. Faults found and fixed include:

- **Doodle Jump stuck spots** — platform generation could create unreachable gaps (consecutive breakables, monster-guarded sole platforms, black holes in jump columns or over landing zones). Generation now guarantees a reachable chain: never two breakables in a row, hazards never remove the only path. Bot stuck rate went from ~36% of runs to zero generation-invariant violations across 168,000 generated platforms.
- **Invisible pack canvases** — Mega Pack Snake/Target/Stack, Mega Pack 2 Breakout/Flappy and Blitz Snake/Stack/Maze canvases were hidden by a CSS class clash (271 games unplayable). Fixed; all verified visible via main-page tiles.
- **Kart Battle AI** karts deadlocked against blocks within seconds (matches ended 0-0); AI now reverses out when pinned — AI matches now score ~19 points on average.
- **Rail Runner / Dino Runner** could spawn unavoidable obstacle patterns; spawn guards now guarantee a survivable path (exhaustive planner: 0 unavoidable seeds, was ~1 in 6 and ~1 in 5).
- **Chess / Checkers never-ending games** — added draw rules (insufficient material, fifty-move, threefold repetition; checkers 40-move no-progress), endgame mop-up evaluation, and random tie-breaks. Also fixed a piece-square table with 62 of 64 entries that could crash the chess computer.
- **Blackjack softlock** at bankroll 1–9 (below the minimum bet) — now counts as broke and refills; mid-hand reshuffles no longer duplicate cards in play.
- **Sudoku givens** — generator stopped removing too early (easy averaged 41 givens vs the intended 38); difficulties now hit 38/29/24 exactly. Mega Pack Sudoku puzzles are now guaranteed unique-solution too.
- **Connect Four / Reversi "Impossible" freezes** — search optimized (centre-first ordering, incremental win check): Connect Four's worst move went from ~2.2 s to ~20 ms, Reversi to ~200 ms max, same depth/strength.
- **Blitz Snake** completed after 1–2 foods (score counted ×10 against a food target); **Mega Pack 2 2048** solver guarantee was false (play spawns differed from solver spawns — replay wins went 6/50 → 50/50); **Blitz Mines** had 11 mines vs the stated 10 and wasn't seeded per instance; pack **pause** now pauses timers and input everywhere; Mega Pack **Stack** tower no longer grows off the top of the canvas; Snake food no longer spawns on the snake's body.
- **Air Hockey** puck could be pinned outside the arena forever; **Pong** ball could tunnel through paddles at high speed; **Breakout** ball could bounce vertically forever; **Pinball** weak launches no longer cost a ball; **Racing Duel** lap progress only counts on the track (infield-circle exploit closed); **Pool** cue respawn avoids landing on another ball; **Solitaire** now tells you when a deal is deadlocked; **Word Guess** rejects non-words; **Jewel Match** target raised to 2,000 (the lose path was unreachable — random play averaged ~2,220).

## Improvements (quality pass)

- **Sound** — a tiny built-in WebAudio synth plays clicks, moves, captures, scores, jumps, explosions and win/lose jingles across the hub games, 3D games and Mega Pack engines. No audio files. The **🔊 Sound** button in the hub header mutes everything, and your choice is remembered between visits.
- **Saved best scores** — best scores/times are now stored on the device and survive closing the page (arcade scores, Tetris, 2048, Stack, runners, shooters, puzzle times, 3D bests, and Mega Pack per-game bests).
- **Pause** — every real-time game can be paused with its ⏸ Pause button or the **P** / **Esc** keys, and games auto-pause when the window loses focus. Pausing is local-only in online games (disabled there so matches stay in sync).
- **Touch controls** — on-screen buttons or swipe for the keyboard games (Snake, Dino, Cube Runner, Copter, Asteroids, Maze Chase, Doodle Jump, Tank Duel P1, Racing Duel P1, and more), on top of the touch support several games already had.
- **How to play** — every game screen now shows a one-line "How to play:" hint.
- **Game-over banners** — a consistent banner shows your final score, your best, and a Play Again button.
- **Smoother play** — the arcade loops now run on frame-rate-independent timing (same speed on 60 Hz and 120 Hz screens), with particle bursts on brick breaks, kills, slices and perfect Stack drops. Balance tuned: the Pong computer no longer loses to a barely-moving paddle, Maze Chase ghosts each hunt differently (chaser, ambusher, patroller, coward), Space Shooter enemies return fire from wave 2, and 3D Racer traffic gets denser the further you drive.

## Fixes & harder difficulty ramps (latest pass)

- **Chess pieces** — White's pieces are now bright white with a dark outline and Black's are near-black with a light outline, on the board *and* in the captured-pieces tray, so the two armies are easy to tell apart at a glance.
- **Whack-a-Mole** — the mole lifecycle was rewritten: a mole can never vanish mid-pop or get stuck, every pop runs its full up-and-down animation, and clicks register cleanly for the whole time a mole is up. You can now pick the round length: **30 / 60 / 90 seconds**.
- **Space Shooter** — three new enemy types join the waves: **kamikaze** divers that home in on your ship, **weavers** that snake down the screen, and **tanks** that take 3 hits. Later waves mix in more of them (and the classic invaders have shot back since the quality pass).
- **Doodle Jump** — new hazards on the way up: **monsters** and **black holes** end your run on contact, and **breakable platforms** crack away after one bounce.
- **Cube Runner** — rebuilt as a Geometry-Dash-style level game (see below): the old endless pattern runner is gone.
- **Harder late-game ramps** — the nine games with no difficulty choice now get noticeably harder the longer you play, while their *starting* difficulty is unchanged: Snake's speed floor drops further, Flappy's pipes get faster and tighter, Breakout's ball accelerates more per brick, Dino Runner runs faster with denser obstacles, Stack's block speeds up more per drop, Copter's cave narrows further and speeds up, Fruit Slice throws more bombs and faster fruit, Asteroids spawns more rocks per wave that split faster, and Mega Pack Target Rush targets live shorter at high instance numbers.

## New games (latest pass)

- **Voxel Craft** *(new, Arcade)* — an original first-person voxel sandbox: a small generated block world (32×32, up to 16 blocks high, seeded hills and trees). WASD + mouse look (click the view for pointer lock, drag to look without it), Space to jump, click to break blocks, right-click or **F** to place, block palette (grass, dirt, stone, wood, leaves, brick) as buttons or keys 1–6. On touch devices there are on-screen move/jump/break/place buttons; precise aiming is still easier with a mouse. The world is deliberately small so it stays smooth.
- **Rail Runner** *(new, Arcade)* — an original 3-lane endless runner on rail tracks: arrow keys / WASD, swipe, or the on-screen buttons to switch lanes, jump low barriers and slide under high ones, dodge parked and oncoming trains, and grab coins (+15 each). Speed ramps up over time; distance + coins is your score, with a saved best.
- **Kart Battle** *(new, Arcade)* — an original top-down arena kart brawler: you vs 3 computer karts. Bump a slower kart at speed to score and spin it out; item boxes grant a **boost** or a **shield** (a shield eats one bump). **First to 10 points wins, or the highest score when the 2:00 clock runs out** (a tie at the top is a draw) — the rule is shown on screen. Arrow keys / WASD + Shift to drift, on-screen buttons on touch.
- **Cube Runner — GD-style levels** — three hand-authored courses instead of the old endless runner: **Level 1 · First Steps (Easy)**, **Level 2 · Spike Yard (Normal)**, **Level 3 · Overdrive (Hard)**, each about 60–70 seconds long. The cube auto-runs; click / Space / tap to jump spikes and blocks, ride yellow **jump pads**, and tap mid-air through yellow **jump orbs**. A % progress bar runs across the top, deaths restart the level almost instantly, and the page tracks attempts and your best % per level. Every level was verified beatable by a scripted planner that derives jump timings from the course data and plays all three to 100%.
- **Turbo Cars** *(new, 2 Players section)* — top-down circuit racing: 3 laps around a closed loop with checkpoints. Play **vs the computer**, **local 2P** (P1 arrows, P2 WASD), or **🌐 Online 2P**.
- **Moto Dash** *(new, 2 Players section)* — top-down bike racing on a tighter, winding track. Bikes lean into turns; leave the track at high speed and you **crash** (a short respawn stop) instead of just slowing down. Same three modes: vs computer, local 2P, 🌐 Online 2P.

## Batch 4 — 15 more hub games (latest pass)

- **Jewel Match** *(Puzzle & Brain)* — 8×8 match-3: swap adjacent jewels, matches cascade with a chain multiplier. **Moves mode: 30 moves to reach 2,000 points.** Dead boards are reshuffled automatically.
- **Bubble Pop** *(Arcade)* — bubble shooter: aim with mouse/touch, clusters of 3+ same-colour bubbles pop (flood fill), unsupported bubbles drop for bonus points, and the ceiling lowers every 8 shots — if bubbles cross the line at the bottom, you lose.
- **Tower Defense** *(More Classics)* — one winding path, 10 waves, three tower types (arrow / frost / cannon) bought with gold and placed on the grid. Enemy HP scales each wave; leaks cost lives; clear wave 10 to win.
- **Pinball** *(Arcade)* — one table: hold/release plunger, Z and / flippers (or the on-screen buttons), 3 bumpers and 3 lit targets (light all three for a bonus), 3 balls.
- **Pool** *(More Classics)* — **solo only, no computer opponent**: aim with the mouse, hold to charge the shot. Pot all 9 balls in as few shots as you can; your best (fewest shots) is saved.
- **Solitaire** *(Puzzle & Brain)* — Klondike, draw-1, click-to-select + click-to-place (no dragging). Random deals, plus an **Easy Deal** button: a deal generated by reverse-play from a solved state, so it is guaranteed solvable. Moves + timer tracked.
- **Blackjack** *(Vs Computer)* — vs the dealer: bet 10 / 25 / 100 with buttons, hit / stand / double down. Dealer stands on all 17s, blackjack pays 3:2, bankroll (start 180) lasts for the visit and your highest bankroll is saved.
- **Yacht Dice** *(Vs Computer)* — Yahtzee-style: 5 dice, 3 rolls a turn, the full 13-category scorecard for you and the computer (upper-section bonus +35 at 63). Higher total wins.
- **Mastermind** *(Puzzle & Brain)* — crack the 4-peg, 6-colour code in 9 guesses, with exact/close peg feedback (duplicates handled by the standard two-pass rule).
- **Lights Out** *(Puzzle & Brain)* — 5×5: pressing a light toggles it and its neighbours. Puzzles are generated by pressing random lights from the all-off state, so they are always solvable. Easy 7 / Medium 11 / Impossible 17 starting presses.
- **Flow Connect** *(Puzzle & Brain)* — connect each colour pair and cover the whole grid. 5×5 / 6×6 / 7×7 by difficulty; every puzzle is generated from a real full-grid solution (a Hamiltonian path cut into colour paths), so it is always solvable.
- **Nonogram** *(Puzzle & Brain)* — 10×10 picross. The picture set is **6 hand-drawn pictures plus their mirrored/rotated variants — 23 distinct puzzles** after duplicates are removed. Row/column clues are computed from the picture; X-mark mode included; wrong fills count as mistakes (no lives limit).
- **Word Search** *(Puzzle & Brain)* — 10×10 grid, 8 hidden words (horizontal, vertical and both diagonals), click the first and last letter to select. Generation verifies every word is actually placed; timer included.
- **Mini Golf** *(More Classics)* — 9 authored holes, top-down: aim + hold for power, walls bounce, sand slows the ball hard, water costs **+1 penalty stroke and returns the ball to where the shot was taken**. Total par 26; best total saved.
- **Coin Quest** *(Arcade)* — side-scrolling platformer: 3 authored levels with coins, spikes, patrolling enemies (stomp them), and a flag to reach. 3 lives across the run. Every level was proven completable by a bot playing with the game's own physics (run right, jump walls/gaps/spikes/enemies).

## LAN play (WiFi, no internet)

Online games normally use the internet (PeerJS). If you're all on the **same WiFi**, you can play with **no internet at all** using the little server that ships next to this page:

1. Install **Node.js** (free, from nodejs.org) on one computer — that computer becomes the host.
2. In the folder with `index.html`, run: `node lan-server.js`
3. The host computer prints an address like `192.168.1.5:8765` (with `http://` in front). Everyone on the same WiFi opens that address in their browser.
4. In any online-capable game choose **🌐 Play Online → 🏠 LAN (WiFi)**, then Create Room / Join Room with the usual 5-letter code — the game traffic now goes through the host computer instead of the internet.

The server is a single dependency-free file (no `npm install`): it serves the page over HTTP and relays room-code messages between the two players over a hand-rolled WebSocket. The page only shows the LAN option when it was opened through the server (the server tells the page it's there); on GitHub Pages the LAN button is disabled with a note pointing here. The **🖥️ LAN Server** tile in the Software section explains the same steps inside the page. All 14 online games work over LAN unchanged.

## Leaderboards, saved progress & Chromebook fix (latest pass)

- **🏆 Leaderboards for every singleplayer game — 1,243 boards.** Every singleplayer game (50 hub games, all 9 WebGL 3D games, and every one of the 500 + 600 + 84 pack games) has its own top-10 leaderboard, shown under the game when a run ends with your entry highlighted. The **🏆 Leaderboards** tile in the Software section lists every board that has entries (best entry per game; click for the full top 10), lets you change your player name anytime (no account or password — it's just a display name). **When you open the website, a banner asks "👋 What's your name?" once** — type it, tap Save, and it is cached on the device and automatically filled into every leaderboard entry from then on (the banner is prefilled from cache when you reopen the site; Skip keeps the saved name or the "Player" default, and it never blocks the hub or reappears during a visit). After each singleplayer game ends, that game's leaderboard is shown immediately with your entry highlighted — and if the run didn't beat your best, a note says so ("Your best is still … — beat it to move up"), and can clear all boards (two taps to confirm). The 7 pure 2-player games (Tank Duel, Tron, Snake Duel, Air Hockey, Racing Duel, Dots and Boxes, Battleship) have no leaderboard, and games with both modes (Chess, Turbo Cars, …) only record singleplayer / vs-computer results — never 2P or online results.
- **One entry per player per game.** Your name holds a single best entry on each board: a new run only updates it if it **beats your previous best** (higher score, or lower time/moves, depending on the game); a worse run changes nothing. The board shows the top 10 players. Changing your name makes you a different player on the boards — old entries stay under the old name.
- **What's tracked:** arcade/3D scores (higher is better); completion time for puzzles and pack games (lower is better); moves/shots/strokes for Pool, Mini Golf, Lights Out, 15-Puzzle, Memory Match and Solitaire; wins only for Chess, Checkers, Tic-Tac-Toe, Connect Four, Hangman, Word Guess, Mastermind and FPS Maze (fewest moves/tries/wrong guesses, difficulty noted); Reversi discs, Yacht Dice total, Blackjack bankroll after each finished hand, Tower Defense kills, Voxel Craft blocks edited per visit, Blitz Pack seconds to spare. 3D Racer is endless, so its distance is recorded when you leave to the menu or restart.
- **Local vs shared.** On the public GitHub Pages site there is no server, so boards are stored on your device and labelled **"🏆 Leaderboard (this device)"**. **Run the LAN server (above) and everyone's leaderboards on the WiFi are shared automatically** — boards are labelled **"🏆 Leaderboard (WiFi — shared)"**, your own entry posts immediately, and other devices pick it up within a minute (the page re-checks every 60 seconds, paused while the tab is hidden). Shared boards live in `leaderboards.json` next to `lan-server.js` and survive server restarts. The server is meant for a trusted home WiFi: no accounts, but every entry is validated and size-capped. Clearing all leaderboards while on the LAN also clears the shared boards.
- **Everything saves and survives closing the tab.** Leaderboards, your name, saved bests, pack solved ✓ marks and the mute setting are written to the browser's local storage on every change (and flushed again when the tab hides or closes), then restored on reopen. Corrupt saved data recovers to a clean state instead of breaking a game.
- **Challenge pass (~10% harder everywhere).** Every game was tuned about 10% harder: arcade speeds/spawn rates and ramps +~10%, AI blunder rates −~10% with small evaluation tweaks (search depths unchanged; Easy is still Easy, just sharper), puzzle density ~10% tighter (Sudoku givens 42/32/26 → 38/29/24, Minesweeper 10 → 11 mines, Mastermind 10 → 9 guesses, Lights Out presses 6/10/16 → 7/11/17, Jewel target 1,000 → 1,100, Mini Golf par 29 → 26, Blackjack bankroll 200 → 180), pack instances ~10% harder (some seeded puzzles change content for the same instance number — solved ✓ marks carry over by instance number), Blitz targets +~10% (times unchanged), Tower Defense wave HP +10% and starting gold 120 → 114. Everything was re-proven beatable after the pass (Cube Runner planner, Coin Quest bot, Tower Defense sim, all pack instances valid/solvable). **Leaderboard scores set before this update were set on the easier settings** — boards were not wiped or migrated, so old entries may be hard to beat until they roll off. Voxel Craft (sandbox, no difficulty) and Battleship (no AI opponent) were deliberately left unchanged.
- **Resume long games.** These singleplayer games save in-progress and resume automatically when you reopen them (with a "💾 Resumed your saved game" note; New Game / Restart starts over, finishing clears the save): Solitaire, Tower Defense, Sudoku, Nonogram, Flow Connect, Mastermind, Yacht Dice, Blackjack (bankroll + current hand), Mini Golf (round/hole/strokes), Coin Quest (level/coins/lives), Jewel Match, Word Search, Lights Out, 2048, Minesweeper, Memory Match and Tetris (resumes paused). Pack puzzles resume too: Mega Pack Sudoku entries, and Mega Pack 2 Calcudoku entries, Lights Out boards, Nonogram fills, Word Search found words and Flow Connect paths. Fast arcade runs (Snake, Flappy, …) and timed Blitz games do **not** save mid-run — their saved progress is the best score + leaderboard, and pack solved ✓ marks always persist.
- **Voxel Craft / 3D games on Chromebooks — fixed.** Voxel Craft was asking the canvas for a 2D context before WebGL, which permanently blocks WebGL on that canvas — that's why it said "WebGL not supported". It (and all 9 WebGL 3D games) now try WebGL2, then WebGL1, with progressively more compatible settings, cap the render resolution for low-end GPUs, and recover from GPU context loss. If WebGL still can't start, the message says what to try (enable hardware acceleration at `chrome://settings/system`, update Chrome/ChromeOS) and the 2D games keep working.

## How to run

- **Locally:** just open `index.html` in any browser (double-click it — it works from `file://`, fully offline).
- **GitHub Pages:** put `index.html` in a repository, enable Pages for that branch, and visit the published URL. No build step.

## Vs Computer (pick a game, then a difficulty: Easy / Medium / Impossible)

- **Chess** — you play White. Full rules: castling, en passant, pawn double-step, check, checkmate and stalemate. Captured pieces and the move list are shown beside the board. Pawns promote to a queen automatically.
- **Checkers** — you play Red and move first. Standard American/English draughts: captures are **forced**, multi-jumps must continue with the same piece, reach the far rank to be kinged.
- **Tic-Tac-Toe** — you are ✕ and go first. Scoreboard kept across rounds for the whole visit. On Impossible the computer plays perfect minimax — the best you can do is draw. Also has a **2 Players** option (see below).
- **Connect Four** — you are 🔴 and drop first. Click a column to drop a disc; first to 4 in a row wins. Medium and Impossible block your immediate wins; Impossible searches 6 moves deep. Also has a **2 Players** option.
- **Reversi** *(new)* — flip discs to trap your opponent's colour. Legal-move hints, automatic pass when you have no moves, most discs wins. Easy / Medium / Impossible vs the computer, plus a **2 Players** mode.
- **Sudoku** *(new)* — generated puzzles with a guaranteed unique solution. Easy / Medium / Impossible = more / fewer given numbers. Wrong entries are highlighted and counted; timer included.

## Online Multiplayer — play a friend on a different device

Fourteen games can be played **online against a friend on another device**, over WebRTC (PeerJS, library included in the page — the free public PeerJS broker at `0.peerjs.com` introduces the two browsers, then the game traffic goes directly device-to-device; no account, no server of ours):

- **Turn-based:** Tic-Tac-Toe, Connect Four, Chess, Checkers, Reversi, Battleship, Dots and Boxes — moves are sent as messages, checked by the same engines the local game uses, and the host sends a full-state resync when the game starts (and on request).
- **Real-time:** Tank Duel, Tron Light Cycles, Snake Duel, Turbo Cars, Moto Dash, Air Hockey, Racing Duel — the host runs the simulation and streams the state about 15–60 times a second; the guest sends its key inputs and draws the host's state.

Every same-device 2-player game on the page now has this code-join online mode (14 in total). The same 14 games also work over **LAN (WiFi) with no internet** — see the LAN section below.

**How it works:** open one of those games and choose **🌐 Play Online**. One player taps **Create Room** and gets a short 5-character room code; the other taps **Join Room** and types the code. The game starts automatically when both are connected, with a status bar showing who is Player 1 / Player 2 and a **Leave** button. The host is always Player 1 (White / first to move). If a code is wrong you'll see "Room not found — check the code". Battleship placement stays private — each device only ever sends shots, and answers them honestly against its own hidden board.

**Connection timeout:** if a connection has not completed within 25 seconds, the lobby stops waiting and explains that the other player may be unreachable or that a network may be blocking direct play; retry, try another network, or use LAN mode on the same WiFi.

**Requirements & caveats:** both devices need internet access (the only feature on the page that does — every local game still works fully offline). WebRTC usually connects directly, and PeerJS's default setup includes its public STUN/TURN relays, but some very strict networks (some school/work/captive Wi-Fi) can still block it — there is no fallback server. There is no reconnect: if a connection drops, the game tells you and you start a fresh room. Only one guest per room.

## 2 Players / Multiplayer — local, same device

Two people can also share this device — same keyboard, or pass-and-play taking turns.

- **Tank Duel** — two tanks in a walled arena. Player 1: A/D turn, W/S drive, Space fires. Player 2: arrow keys + Enter. Health bars, first to win 3 rounds.
- **Tron Light Cycles** — WASD vs arrow keys. Trails are deadly; win the round by outlasting your rival. First to 5 rounds.
- **Snake Duel** — two snakes on one grid (WASD vs arrows). Eat to grow and score; crash and you lose the round. First to 3 rounds.
- **Air Hockey** — portrait table. Player 1: WASD (or mouse), Player 2: arrow keys. Puck physics with paddle bounces; first to 7 goals. Also **🌐 Online 2P** (host streams the puck and paddles).
- **Racing Duel** — top-down oval track, 3 laps. Player 1: W gas, S brake, A/D steer. Player 2: arrow keys. Best lap times shown; first to finish wins. Also **🌐 Online 2P** (host streams both cars).
- **Dots and Boxes** — pass-and-play. Click lines to draw them; completing a box scores it **and** gives you another turn. Most boxes wins.
- **Battleship** — pass-and-play with hidden boards. Each player clicks to place 5 ships (Rotate button for vertical), a "pass the device" screen hides the boards between turns, then take shots on the enemy grid. Sink all 5 ships to win.
- **Reversi, Tic-Tac-Toe, Connect Four** — pick **2 Players** on their difficulty screens to play a friend on the same boards instead of the computer.
- **Turbo Cars** and **Moto Dash** — circuit racers with local 2P (P1 arrow keys, P2 WASD) alongside their vs-computer and online modes; see "New games" above.

## Arcade (start right away from the home hub)

- **Snake** — arrow keys / WASD / on-screen buttons. Eat apples to grow, speed ramps up, walls and your own tail end the run. Score + best.
- **Flappy** — click, tap, or Space to flap through the pipes. Score + best.
- **Breakout** — mouse, touch, or arrow keys move the paddle. 3 lives; clear all 40 bricks to win.
- **Pong** — you vs the computer, mouse / touch / arrow keys. First to 7 wins.
- **Space Shooter** — arrow keys (or hold buttons) to move, Space / FIRE to shoot. Waves of invaders (plus kamikaze divers, weavers and 3-hit tanks in later waves), 3 lives — don't let them land, and dodge their return fire.
- **Doodle Jump** — steer with arrow keys, hold-buttons, or the mouse. Bounce on platforms, climb as high as you can; avoid monsters and black holes, and don't trust brown breakable platforms — falling off the bottom ends it.
- **Stack** — click or Space to drop the sliding block. Overhang is trimmed away; build the tallest tower you can.
- **Tetris** *(new)* — 10×20 well, all 7 tetrominoes (7-bag), rotation with simple wall kicks, ghost piece, next-piece preview, classic line-clear scoring (100/300/500/800), levels speed up every 10 lines. Arrow keys + Space to hard-drop, on-screen buttons on touch.
- **Asteroids** *(new)* — rotate / thrust / shoot. Big asteroids split in two; lives, score, and escalating waves.
- **Maze Chase** *(new)* — Pac-Man style: eat every pellet in the maze while 4 ghosts hunt you (they alternate chase/scatter). 3 lives. One maze — clear all pellets to win it.
- **Frogger (Crossing)** *(new)* — dodge 5 lanes of traffic, ride the logs across the river, reach a home bay. Levels speed up; 3 lives.
- **Dino Runner** *(new)* — endless runner: Space / tap to jump cacti, ↓ to duck under birds. Speed ramps; distance score + best.
- **Cube Runner** — GD-style level runner (see "New games" above): 3 authored levels, jump pads and orbs, % progress, per-level best %.
- **Fruit Slice** *(new)* — swipe mouse/touch through tossed fruit to slice it. Bombs and dropped fruit cost a life (3 lives); 60 seconds on the clock. Score + best.
- **Copter** *(new)* — hold Space / press to rise, release to fall, thread the narrowing cave. Distance score + best.

## Puzzle & Brain (start right away from the home hub)

- **2048** — arrow keys, swipe, or buttons. Slide and merge equal tiles; reach 2048 (you can keep going), game over when no moves remain.
- **Minesweeper** — 9×9 with 10 mines. First click is always safe. Right-click, long-press, or Flag mode to plant flags. Timer and flag counter included.
- **Memory Match** — 16 cards, 8 pairs. Move counter and timer; find every pair.
- **Simon** — watch the colour sequence and repeat it. One wrong pad ends the game; best round is tracked.
- **15-Puzzle** — click a tile next to the gap to slide it. Every shuffle is generated by random legal moves, so it is always solvable. Move counter and win detection.
- **Hangman** — words from fun categories (food, animals, space, sports…). On-screen keyboard; 6 wrong guesses and it's over.
- **Whack-a-Mole** — pick a round length (30 / 60 / 90 seconds), moles pop up at random; click them to score. Best score tracked per round length.
- **Maze Escape** *(new)* — a procedurally generated maze from a seed (the seed # is shown; **New Maze** generates another — effectively unlimited unique mazes, each guaranteed solvable). Arrow keys / WASD / on-screen pad; timer + best time.
- **Word Guess** *(new)* — Wordle style: 5 letters, 6 tries, on-screen keyboard, green/yellow/grey feedback with correct duplicate-letter handling. The answer is revealed if you run out of tries.

## 3D Games (WebGL) — hub section "3D Games"

Nine real-time 3D games rendered with raw WebGL, each with its own hub, touch controls on mobile, and a Restart / Main Menu bar: **3D Endless Runner**, **3D Racer**, **Ring Flyer**, **FPS Maze** (new maze every run), **3D Snake**, **Cube Jumper 3D**, **Target Shooter 3D**, **3D Pong**, **Bowling 3D**. Best scores/times are kept for the visit.

## Software — hub section "Software"

Six real working mini-apps, not games: **Piano** (2 octaves, click/tap or keyboard A–K, octave shift), **Drum Pad** (9 pads — kick, snare, hi-hat, clap, tom, crash, cowbell, shaker, bass — tap or press 1–9), **Paint** (freehand canvas with colours and brush sizes, Save PNG), **Pixel Art** (16×16 grid with palette and eraser, Save PNG at 256×256), **Step Sequencer** (4 drum tracks × 16 steps, tempo 80–180 BPM, starts with a beat loaded), and **Calculator** (+ − × ÷, % as percent, keyboard support, no `eval()` — a real tokenizer + shunting-yard evaluator). All sounds are made live with the page's WebAudio synth; Paint/Pixel Art save locally as PNG downloads.

## Mega Pack — 500 Games — hub section "Mega Pack"

500 seeded games: **10 categories × 50 instances each** — Maze Escape, Sudoku, Minesweeper, Memory Match, Sliding Puzzle, Snake Arena, Word Scramble, Target Rush, Stack Challenge, Simon Sequence. Every instance is generated deterministically from its number (same game every time you open it), and progress is saved in your browser: the hub shows **"Solved: X / 500"** and solved games stay marked between visits.

## Mega Pack 2 — 600 Games — hub section "Mega Pack 2"

600 more seeded games in the same format: **12 brand-new engines × 50 instances each** — **Calcudoku** (latin grid + cage sums/products computed from a solved grid), **Lights Out** (random presses from all-off), **Nonogram** (8×8 from generated pixel pictures), **Word Search** (words placed with coordinates recorded), **Flow Connect** (from a valid full-grid path partition, solution stored), **2048 Challenge** (reach the target tile within the move limit — every instance ships with a solver-proven move sequence), **Breakout Levels** (seeded brick layouts), **Flappy Gates** (seeded gate-gap sequences), **Sequence Memory** (spatial Simon on a 4×4 grid), **Peg Solitaire** (reverse moves from the solved state), **Tile Twist** (rotate pipes from a scrambled solution path), **Colour Flood** (flood the grid within a move limit that a greedy solver is verified to beat on that exact board). Generation for every engine guarantees valid, solvable instances — all 50 instances of all 12 engines are replay-verified against their stored solutions in the test suite. Progress is saved separately: **"Solved: X / 600"**.

## Blitz Pack — 84 Games — hub section "Blitz Pack"

84 timed score-attack games: **12 blitz variants × 7 seeded instances each**. Each variant has a stated time limit (60–180 seconds) and a target to hit before the clock runs out: **Blitz Snake** (90s, eat the target foods), **Blitz Targets** (60s, click targets before they jump), **Blitz Stack** (120s, stack the target height), **Blitz Memory** (120s, match all pairs), **Blitz Maze** (120s, escape), **Blitz Sudoku** (3 minutes, most correct cells — target 30), **Blitz Words** (90s, unscramble the target words), **Blitz Simon** (120s, reach the target sequence length), **Blitz Mines** (3 minutes, clear the board — fastest clear wins), **Blitz Slide** (3 minutes, solve a shallow-scrambled 15-puzzle), **Blitz Flood** (120s, Colour Flood inside its move limit), **Blitz Twist** (90s, connect the pipes). Completions are saved: **"Completed: X / 84"**.

## Controls in every game

- **New Game / Restart** — restart the same game (board games keep the same difficulty).
- **Change Difficulty** — the vs-computer games only: back to that game's difficulty screen.
- **Main Menu** — back to the hub. Leaving a game stops its loops and listeners, so only one game ever runs at a time. The 3D Games and Mega Pack sections clean up the same way when you leave them.

## Difficulty (computer opponents)

| Tier | Chess | Checkers | Tic-Tac-Toe | Connect Four | Reversi |
| --- | --- | --- | --- | --- | --- |
| **Easy** | Depth-2 search, often random — beatable | Depth-2 search with random moves — beatable | Mostly random moves | Mostly random, sometimes blocks | Greedy flips, sometimes random |
| **Medium** | Depth-3 minimax with alpha-beta pruning | Depth-5 minimax with alpha-beta pruning | Takes wins and blocks, random 40% of the time | Wins/blocks + depth-3 minimax | Positional search |
| **Impossible** | Depth-4 alpha-beta with piece-square tables | Depth-8 alpha-beta | Perfect minimax — provably unbeatable (0 losses in an exhaustive 681-game test) | Depth-6 minimax with board heuristics | Deep alpha-beta search |

For Sudoku, Easy / Medium / Impossible instead mean more / fewer starting numbers.

## Simplifications & notes

- Local multiplayer is same-device only; cross-device play uses the online mode above (WebRTC via the free public PeerJS broker — no TURN server of our own, so very strict networks may fail to connect; no reconnect if a connection drops mid-game) or the LAN relay above (needs Node.js on the host computer; everyone must be on the same WiFi).
- Voxel Craft's world is a fixed small size (32×32×16) and is not saved between visits; pointer lock needs a mouse/trackpad, so on touch devices you build with the on-screen buttons and drag-look.
- Kart Battle items are only boost and shield, by design.
- Chess promotion is always to a queen (no underpromotion picker). The move list uses long notation (e.g. `Ng1-f3`), not full SAN disambiguation.
- Checkers uses short-range kings (American rules), and kinging ends a jump chain, per the standard rules.
- Maze Chase is one fixed maze with no power pellets/fright mode.
- Sudoku generation removes as many numbers as it can while keeping the solution unique, so a puzzle can occasionally keep a few more givens than the tier's target.
- Best scores persist in `localStorage` (hub games, 3D games and Mega Pack alike), as does Mega Pack solved-progress.
- Pool is solo (fewest shots) — there is no computer pool opponent. Solitaire is click-to-select/click-to-place only (no drag), draw-1 only. Pinball has no tilt. Tower Defense has one fixed path and no tower upgrades/selling. Blackjack's bankroll exists only for the visit (the *highest* bankroll reached is what gets saved as your best).
- Mega Pack 2's 2048 Challenge proves each instance with a solver-greedy move sequence; in live play the random tile spawns use a different stream than the proof, so your run can differ from the proof run — the target/limit pairs (64 in 90, 128 in 170, 256 in 300 moves) are set from what the solver achieves.
- Blitz Sudoku counts only correct entries toward its 30-cell target (wrong entries buzz but cost nothing but time); Blitz Slide scrambles are deliberately shallow (15–21 moves from solved) so a 3-minute solve is realistic.
- `unity.html` and `megapack.html` are kept in the repo as the original standalone pages; everything in them also lives inside `index.html` now.
