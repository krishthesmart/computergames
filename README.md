# Game Hub — 546 Games on One Page

Everything lives in the single `index.html` — no downloads, no dependencies: **37 hub games** (board games vs the computer, local 2-player duels, arcade classics, puzzles), **9 WebGL 3D games**, and the **500-game Mega Pack**. The 3D Games and Mega Pack used to be separate pages (`unity.html`, `megapack.html`); they are now merged into `index.html`, so the one page is the whole site.

The hub is organized **Poki-style**: every game is a tile with an original code-drawn picture and the game's name under it, grouped under the usual headings, with a **search box** at the top that filters tiles as you type. The 3D Games menu and the Mega Pack category screen use the same tile style. Everything except online multiplayer (below) works fully offline.

## Improvements (quality pass)

- **Sound** — a tiny built-in WebAudio synth plays clicks, moves, captures, scores, jumps, explosions and win/lose jingles across the hub games, 3D games and Mega Pack engines. No audio files. The **🔊 Sound** button in the hub header mutes everything, and your choice is remembered between visits.
- **Saved best scores** — best scores/times are now stored on the device and survive closing the page (arcade scores, Tetris, 2048, Stack, runners, shooters, puzzle times, 3D bests, and Mega Pack per-game bests).
- **Pause** — every real-time game can be paused with its ⏸ Pause button or the **P** / **Esc** keys, and games auto-pause when the window loses focus. Pausing is local-only in online games (disabled there so matches stay in sync).
- **Touch controls** — on-screen buttons or swipe for the keyboard games (Snake, Dino, Cube Runner, Copter, Asteroids, Maze Chase, Doodle Jump, Tank Duel P1, Racing Duel P1, and more), on top of the touch support several games already had.
- **How to play** — every game screen now shows a one-line "How to play:" hint.
- **Game-over banners** — a consistent banner shows your final score, your best, and a Play Again button.
- **Smoother play** — the arcade loops now run on frame-rate-independent timing (same speed on 60 Hz and 120 Hz screens), with particle bursts on brick breaks, kills, slices and perfect Stack drops. Balance tuned: the Pong computer no longer loses to a barely-moving paddle, Maze Chase ghosts each hunt differently (chaser, ambusher, patroller, coward), Space Shooter enemies return fire from wave 2, and 3D Racer traffic gets denser the further you drive.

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

Ten games can be played **online against a friend on another device**, over WebRTC (PeerJS, library included in the page — the free public PeerJS broker at `0.peerjs.com` introduces the two browsers, then the game traffic goes directly device-to-device; no account, no server of ours):

- **Turn-based:** Tic-Tac-Toe, Connect Four, Chess, Checkers, Reversi, Battleship, Dots and Boxes — moves are sent as messages, checked by the same engines the local game uses, and the host sends a full-state resync when the game starts (and on request).
- **Real-time:** Tank Duel, Tron Light Cycles, Snake Duel — the host runs the simulation and streams the state about 15–60 times a second; the guest sends its key inputs and draws the host's state.

**How it works:** open one of those games and choose **🌐 Play Online**. One player taps **Create Room** and gets a short 5-character room code; the other taps **Join Room** and types the code. The game starts automatically when both are connected, with a status bar showing who is Player 1 / Player 2 and a **Leave** button. The host is always Player 1 (White / first to move). If a code is wrong you'll see "Room not found — check the code". Battleship placement stays private — each device only ever sends shots, and answers them honestly against its own hidden board.

**Requirements & caveats:** both devices need internet access (the only feature on the page that does — every local game still works fully offline). WebRTC usually connects directly, and PeerJS's default setup includes its public STUN/TURN relays, but some very strict networks (some school/work/captive Wi-Fi) can still block it — there is no fallback server. There is no reconnect: if a connection drops, the game tells you and you start a fresh room. Only one guest per room.

## 2 Players / Multiplayer — local, same device

Two people can also share this device — same keyboard, or pass-and-play taking turns.

- **Tank Duel** — two tanks in a walled arena. Player 1: A/D turn, W/S drive, Space fires. Player 2: arrow keys + Enter. Health bars, first to win 3 rounds.
- **Tron Light Cycles** — WASD vs arrow keys. Trails are deadly; win the round by outlasting your rival. First to 5 rounds.
- **Snake Duel** — two snakes on one grid (WASD vs arrows). Eat to grow and score; crash and you lose the round. First to 3 rounds.
- **Air Hockey** — portrait table. Player 1: WASD (or mouse), Player 2: arrow keys. Puck physics with paddle bounces; first to 7 goals.
- **Racing Duel** — top-down oval track, 3 laps. Player 1: W gas, S brake, A/D steer. Player 2: arrow keys. Best lap times shown; first to finish wins.
- **Dots and Boxes** — pass-and-play. Click lines to draw them; completing a box scores it **and** gives you another turn. Most boxes wins.
- **Battleship** — pass-and-play with hidden boards. Each player clicks to place 5 ships (Rotate button for vertical), a "pass the device" screen hides the boards between turns, then take shots on the enemy grid. Sink all 5 ships to win.
- **Reversi, Tic-Tac-Toe, Connect Four** — pick **2 Players** on their difficulty screens to play a friend on the same boards instead of the computer.

## Arcade (start right away from the home hub)

- **Snake** — arrow keys / WASD / on-screen buttons. Eat apples to grow, speed ramps up, walls and your own tail end the run. Score + best.
- **Flappy** — click, tap, or Space to flap through the pipes. Score + best.
- **Breakout** — mouse, touch, or arrow keys move the paddle. 3 lives; clear all 40 bricks to win.
- **Pong** — you vs the computer, mouse / touch / arrow keys. First to 7 wins.
- **Space Shooter** — arrow keys (or hold buttons) to move, Space / FIRE to shoot. Waves of invaders, 3 lives — don't let them land. (The invaders don't shoot back.)
- **Doodle Jump** — steer with arrow keys, hold-buttons, or the mouse. Bounce on platforms, climb as high as you can; falling off the bottom ends it.
- **Stack** — click or Space to drop the sliding block. Overhang is trimmed away; build the tallest tower you can.
- **Tetris** *(new)* — 10×20 well, all 7 tetrominoes (7-bag), rotation with simple wall kicks, ghost piece, next-piece preview, classic line-clear scoring (100/300/500/800), levels speed up every 10 lines. Arrow keys + Space to hard-drop, on-screen buttons on touch.
- **Asteroids** *(new)* — rotate / thrust / shoot. Big asteroids split in two; lives, score, and escalating waves.
- **Maze Chase** *(new)* — Pac-Man style: eat every pellet in the maze while 4 ghosts hunt you (they alternate chase/scatter). 3 lives. One maze — clear all pellets to win it.
- **Frogger (Crossing)** *(new)* — dodge 5 lanes of traffic, ride the logs across the river, reach a home bay. Levels speed up; 3 lives.
- **Dino Runner** *(new)* — endless runner: Space / tap to jump cacti, ↓ to duck under birds. Speed ramps; distance score + best.
- **Cube Runner** *(new)* — Geometry-Dash-style auto-runner with original art: click / Space to jump the spikes, progress % shown, one fixed level to 100%.
- **Fruit Slice** *(new)* — swipe mouse/touch through tossed fruit to slice it. Bombs and dropped fruit cost a life (3 lives); 60 seconds on the clock. Score + best.
- **Copter** *(new)* — hold Space / press to rise, release to fall, thread the narrowing cave. Distance score + best.

## Puzzle & Brain (start right away from the home hub)

- **2048** — arrow keys, swipe, or buttons. Slide and merge equal tiles; reach 2048 (you can keep going), game over when no moves remain.
- **Minesweeper** — 9×9 with 10 mines. First click is always safe. Right-click, long-press, or Flag mode to plant flags. Timer and flag counter included.
- **Memory Match** — 16 cards, 8 pairs. Move counter and timer; find every pair.
- **Simon** — watch the colour sequence and repeat it. One wrong pad ends the game; best round is tracked.
- **15-Puzzle** — click a tile next to the gap to slide it. Every shuffle is generated by random legal moves, so it is always solvable. Move counter and win detection.
- **Hangman** — words from fun categories (food, animals, space, sports…). On-screen keyboard; 6 wrong guesses and it's over.
- **Whack-a-Mole** — 30 seconds, moles pop up at random; click them to score. Best score tracked.
- **Maze Escape** *(new)* — a procedurally generated maze from a seed (the seed # is shown; **New Maze** generates another — effectively unlimited unique mazes, each guaranteed solvable). Arrow keys / WASD / on-screen pad; timer + best time.
- **Word Guess** *(new)* — Wordle style: 5 letters, 6 tries, on-screen keyboard, green/yellow/grey feedback with correct duplicate-letter handling. The answer is revealed if you run out of tries.

## 3D Games (WebGL) — hub section "3D Games"

Nine real-time 3D games rendered with raw WebGL, each with its own hub, touch controls on mobile, and a Restart / Main Menu bar: **3D Endless Runner**, **3D Racer**, **Ring Flyer**, **FPS Maze** (new maze every run), **3D Snake**, **Cube Jumper 3D**, **Target Shooter 3D**, **3D Pong**, **Bowling 3D**. Best scores/times are kept for the visit.

## Mega Pack — 500 Games — hub section "Mega Pack"

500 seeded games: **10 categories × 50 instances each** — Maze Escape, Sudoku, Minesweeper, Memory Match, Sliding Puzzle, Snake Arena, Word Scramble, Target Rush, Stack Challenge, Simon Sequence. Every instance is generated deterministically from its number (same game every time you open it), and progress is saved in your browser: the hub shows **"Solved: X / 500"** and solved games stay marked between visits.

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

- Local multiplayer is same-device only; cross-device play uses the online mode above (WebRTC via the free public PeerJS broker — no TURN server of our own, so very strict networks may fail to connect; no reconnect if a connection drops mid-game).
- Chess promotion is always to a queen (no underpromotion picker). The move list uses long notation (e.g. `Ng1-f3`), not full SAN disambiguation.
- Checkers uses short-range kings (American rules), and kinging ends a jump chain, per the standard rules.
- Maze Chase is one fixed maze with no power pellets/fright mode; Space Shooter's invaders don't shoot back.
- Sudoku generation removes as many numbers as it can while keeping the solution unique, so a puzzle can occasionally keep a few more givens than the tier's target.
- Best scores in the hub games and 3D games are per-visit only; Mega Pack solved-progress is the exception — it persists in `localStorage`.
- `unity.html` and `megapack.html` are kept in the repo as the original standalone pages; everything in them also lives inside `index.html` now.
