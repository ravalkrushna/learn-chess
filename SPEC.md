# What was decided, and why

**The idea: somebody holds your hand.** Pip, a small pawn, teaches chess the way you would teach a small child.
The first version explained too much at once: a title, a paragraph, feedback, three or four buttons and settings, all
next to the board. A real user felt overwhelmed, so these rules now come before everything else:
- *One sentence at a time*, short enough to say in one breath. A test enforces the length.
- *One thing to press*, always in the same place, next to Pip. Settings live on other pages.
- *Nothing to press when nothing is left to decide.* Finish a task and the next one starts by itself, after time to read what Pip says. A line
  fills up under "Next" so nobody is surprised, and touching anything stops it: whoever turns the board isn't done looking. It waits
  where there is something new to read, because only the reader knows when they're done, and where there is a choice, such as watching the game you just won.
- *Watch it, do it together, do it alone.* Every new move is shown first, then done along with a hand on the board,
  then tried without help.
- *Never name a piece without pointing at it.* A beginner stopped at "This bishop has no guard", because nobody had shown them
  which one the bishop was. So the piece Pip talks about wears its name for as long as he talks about it, in every lesson and game.
- *Help comes by itself*, after a pause or two mistakes. Someone who is lost doesn't know when to ask.
- *Mistakes cost nothing.* Pip says what happened, and the step starts over. In games Pip stops a bad move before it is
  played, once. After that it is the learner's choice. Only stalemate is refused every time.
  An impossible move isn't a mistake: the piece goes back and Pip says why.

**Pip is alive, but never in the way.** His eyes follow the piece being moved and he looks worried when it can be taken. Tap him and he reads his
sentence out loud, which helps children who can't read yet. He only speaks when tapped: a page that starts talking by itself is
embarrassing on a bus. The two small sound waves next to his head are the only sign of it, because a button would be a second thing to press.

**The pieces are a real tournament (Staunton) set.** They used to be abstract shapes that showed how each piece moves.
That was clever, but people want to learn the pieces they will meet on every other board. The tiles that light up show how
a piece moves instead. The board is seen from lower down than before, because from above real pieces are only circles.
For the same reason there is no "from above" view.

**The board shows the rules physically.** Squares you can reach rise. Squares the enemy watches sink and go
dark. Height carries the meaning as well as colour, so it doesn't depend on colour vision.

**The journey runs from level 0 to infinity, with one obvious next step.** The learner walks Pip up the board.
- *Level 0* is for people who have never seen a board: meet Pip, make one move, catch a king, take turns. Pip then
  steps onto the board.
- *Levels 1 to 6* walk Pip from rank 2 to rank 8, where it becomes a queen. Six steps, because that is
  how many a pawn needs, so progress is a chess fact and not a percentage.
- *Level 7 and up* never end. Five puzzles picked near your rating, which goes up when you solve cleanly and
  down when you struggle. Every fifth level is a full game against a stronger opponent.
- Levels 1, 2, 3, 4 and 6 end in a game, because playing is the point. They grow: pawns only, pawns and rooks, a lone king
  to catch, a small army, and then the full board. Copying the hand all the way wins them, which a test checks.
  Nobody plays en passant in the two races, because it is only taught in level 4.
- Square names wait until level 6. Before that nobody needs them, and the hand can point.

**Newcomers get no menu.** Daily puzzles, free play and films assume you can play, so they appear once level 6 is done,
or at once for people who say they have played before. Until then they are four doors to places a beginner can't use.

**Nobody gets stuck.** Lose a game and you can still go on. Everything can be repeated.

**One board per page, always on the right** (on top on phones). It used to cross the text on nearly every page
change. Now it makes a short move, and the words wait a moment for it to settle.

**Sharp and still beats fancy.** Ambient occlusion and depth of field were removed, because they took more than half
of every frame. So was a safeguard that lowered the resolution on slow frames: it never raised it again, and left the board
blurry. The board is always drawn as sharply as the screen allows. That is affordable because nothing is drawn at all while
nothing moves. The whole view moves on one spring, so position, angle and zoom arrive together.

**Taken pieces vanish.** They used to tumble off the board with real physics (Rapier) and ended up on top of the words. It
was fun once and in the way ever after, so the physics went too.

**Four courses stand beside the levels**, at Train in the menu. People who can play asked for more than puzzles, and these answer four different wishes:
- *Set pieces*: seven checkmates that have a name. Each is shown with almost nothing on the board, then done alone, then found in a real game.
- *Fewer mistakes*: what do they want, is it bait, who needs me where I stand. A careless move isn't refused, it is played out, because seeing the
  answer teaches more than being told. The positions are the moment before a real player's mistake.
- *Be a master*: you sit in the chair of Réti, Morphy, Anderssen, Fischer and Carlsen and find their moves. Copying a whole style of play would need an
  engine trained on each player. Finding their most typical moves gets the same idea across.
- *Strong starts*: two openings for White, one for Black and one trap, learned move by move, then from memory, then played on in a game that starts right there.
They don't count towards the level, so there is still one obvious next step.

**A lost game offers "What went wrong?"** It takes you back to your three most expensive moves, and then into a new game against the same opponent. It takes the
place of "Take it back", because a third button didn't fit on a small phone. After a win nobody wants to hear about mistakes.

**Reasons to come back**
- Each weekday repaints the whole site. The page names tomorrow's colour.
- Three puzzles a day, the same for everyone, easy to hard.
- Any day you finish something fills a square on a personal 64-square board, in that day's colour. A missed day leaves
  no hole. The streak is shown, but losing it never takes anything away.

- Beating an opponent for the first time wins another colour for the pieces. Only the colour changes, never the shape: people still have to
  recognise the pieces on every other board. White stays light and black stays dark, because Pip says "you're white".

**Your win is a film.** After winning, "Watch your win" plays it back like the famous games, with the camera closing in on the king. It is a
link under the button, so going on is still the obvious thing to do.

**Friends come in two ways, both without a server.** A solved puzzle can be sent as a link that opens that very puzzle, and ends with one
button, "Learn with Pip". And two people can play on one screen, where the board turns to whoever's move it is. Online games
would need accounts and a server, and nobody has asked for them.

**Lessons are never locked.** People arrive knowing different amounts. "I've played before" asks how much, and
starts you at level 0, 2, 4 or 7.

**No backend yet.** Nothing needs one until people want accounts or progress on two devices. The cost is that
clearing the browser clears progress.

**We count page views and ask for feedback, nothing more.** Every lesson has its own address, so page views alone show where
people stop. Vercel's analytics does that without cookies, so there is no banner to dismiss. The feedback link sits on the home
page and the level list, never in a lesson, because a lesson has one thing to press.

**Our own small bot, not Stockfish.** Opponents are for beginners, reply within a fraction of a second, and
Stockfish is GPL and several megabytes. Swap it in if stronger players show up.

**Tools considered and left out**
- *Lygia*: its licence restricts commercial use, and no shader here needed it.
- *Theatre.js*: camera moves are a handful of numbers per film in `data/games.ts`.
- *Remotion*: the films play live on the 3D board, so visitors can pause, scrub and turn them. Worth adding for
  social clips.
- *Blender*: the pieces are turned from outlines in code, and the icons use the same outlines. The knight's and bishop's
  heads are sculpted by a small script, `scripts/sculpt.ts`, so there is no model file to keep in step.
- *Rapier*: see above.

**Content**
- Daily puzzles: 365 days of three, from the Lichess puzzle database (CC0), filtered to well-rated ones between
  400 and 1480. After a year they repeat.
- Endless levels: another 3,040 from the same source, rated 400 to 2300, none shared with the daily set. When
  nearly all have been seen, the oldest half comes back.
- Films: Morphy's opera game (1858), the Immortal Game (1851), Légal's trap (about 1750). All public record.
- Courses: the masters' games are public record, checked against published scores. The real-game positions come from the puzzle set above.
- Type: Anybody, for its width axis, and Atkinson Hyperlegible, because chess notation is full of look-alikes.
