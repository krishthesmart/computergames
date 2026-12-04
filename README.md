Board Games vs Computer
Three classic board games in one self-contained web page — every game is you against the computer. No downloads, no dependencies: everything (engines included) lives in the single index.html.
How to run
Locally: just open index.html in any browser (double-click it — it works from file://, fully offline).
GitHub Pages: put index.html in a repository, enable Pages for that branch, and visit the published URL. No build step.
How to play
The flow is the same for every game:
Pick a game on the home screen — Chess, Checkers, or Tic-Tac-Toe. No board is shown yet.
Pick a difficulty — Easy, Medium, or Impossible (or go Back to the game menu).
Play. The board appears and the game starts at that difficulty.
In every game you also get:
New Game — restart the same game at the same difficulty.
Change Difficulty — back to that game's difficulty screen.
Main Menu — back to the three game buttons.
Chess — you play White
Click one of your pieces to see its legal moves highlighted, then click a highlighted square. Full rules: castling, en passant, pawn double-step, check, checkmate and stalemate. Captured pieces and the move list are shown beside the board. Pawns promote to a queen automatically.
Checkers — you play Red and move first
Standard American/English draughts. Click a red piece, then a highlighted square. Captures are forced, and if a jump can continue, the same piece must keep jumping until the chain ends. Reach the far rank to be kinged; kings move and capture in both directions. You win when the computer has no pieces or no legal moves left.
Tic-Tac-Toe — you are ✕ and go first
Click any empty square. The scoreboard (You / Draws / Computer) is kept across rounds for the whole visit; New Game starts a fresh round and Reset Score zeroes the scoreboard.
Difficulty
Tier
Chess
Checkers
Tic-Tac-Toe
Easy
Depth-2 search, often picks a random move — beatable
Depth-2 search with random moves — beatable
Mostly random moves
Medium
Depth-3 minimax with alpha-beta pruning
Depth-5 minimax with alpha-beta pruning
Takes wins and blocks, but plays randomly 40% of the time
Impossible
Depth-4 alpha-beta with piece-square tables (~0.15 s for its first move in testing)
Depth-8 alpha-beta (~0.2 s per move in testing)
Perfect minimax — provably unbeatable; in an exhaustive test of every possible opposing line (681 games) it lost 0 times. The best you can do is draw.
Simplifications
Chess promotion is always to a queen (no underpromotion picker).
The chess move list uses long notation (e.g. Ng1-f3, e2-e4), not full SAN disambiguation.
Checkers uses short-range kings (American rules), and kinging a piece ends its turn even in the middle of a jump chain, per the standard rules.
