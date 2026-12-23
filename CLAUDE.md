# Passant

A website where Pip, a small pawn, teaches chess on one living 3D board, from level 0 (never seen a chess piece)
to levels that never end. Read `SPEC.md` before changing how a lesson looks or talks: the rules at the top are the product. Everything is in `frontend/`. There is no backend: progress lives in `localStorage`
under the key `passant`.

## Run it

```
cd frontend
bun install
bun dev          # add ?day=0..6 to any URL to preview another weekday's colours (0 = Sunday)
bun test         # solves every lesson, replays every film and puzzle, walks the whole journey, tests the bot
bun run build    # this is the typecheck too
bun scripts/sculpt.ts   # only after changing the knight's or bishop's head
```

It deploys to Vercel with `frontend/` as the root directory. `vercel.json` makes deep links such as `/learn/rook` work; any
other host has to serve `index.html` for unknown paths too. Page views are counted once Web Analytics is turned on in the
Vercel dashboard. The feedback link opens a Google Form. Its address is `FEEDBACK` in `components/feedback-link.tsx`,
and emptying it hides the link.
To start over as a newcomer, run `localStorage.removeItem('passant')` in the console and reload.

## How it fits together

- **`lib/journey.ts` decides what comes next.** Every "Continue" button asks `nextUp()`. Levels 0 to 6 are
  taught (`data/lessons.ts`). From 7 on they are made on the fly: five puzzles from `data/bank.json` near the
  learner's rating, and a full game every fifth level. `isOpen()` decides when the menu appears.
- **`components/guide.tsx` is the only place words and buttons go** in lessons, puzzles and games: Pip, one sentence, one
  button. Lessons and levels have `LessonBar` where other pages have the menu.
- **`components/onward.tsx` is the button that leads on, and it presses itself** after `goesOnAfter` (`lib/pace.ts`). Any touch, key or scroll stops the
  count. It isn't used where there is something to choose (after a game) or to read (`look` steps get no time, so they wait).
- **The courses at `/train`** are data in `data/courses.ts`, beside the levels and never part of `nextUp`. `follow` turns the moves of a famous game or an
  opening into steps, with Pip's words keyed by ply. Their lessons are ordinary lessons, so the same tests prove them. The page is loaded separately (`late` in
  `app.tsx`), because replaying all those games takes a moment at start-up.
- **`punish` on a step** plays a careless move out: the bot answers, Pip says what it cost, and the step starts over. After a lost game "What went
  wrong?" makes such steps from your own worst moves (`mistakes` in `lib/bot.ts`, `lib/review.ts`), in a worker of its own.
- **The hand** is `useBoard.setState({ hand: { from, to } })`. `scene/hand.tsx` moves it, and only those two squares light up.
- **Pip's face** is `components/pip.tsx`. `scene/gaze.tsx` turns his eyes (`#eyes`) towards the piece being moved, `inDanger` in `lib/board.ts` makes him
  worry, and tapping him reads his sentence aloud (`speak` in `lib/sound.ts`), unless the sound is off.
- **Every piece Pip names wears a name tag** (`components/name-tags.tsx`, moved by `scene/pieces.tsx`). `named` in `lib/rules.ts` finds
  the piece from the sentence. When that isn't clear ("a pawn", "he"), a step says which squares in `about`, and a game passes
  the square to `tell`. A test fails if a lesson names a piece and nothing on the board is tagged.
- **There is one canvas for the whole site, and one board slot per page.** `app.tsx` mounts the canvas once,
  behind the page. A page says where it wants the board by rendering an empty `<BoardSlot shot={…}>`, and
  `scene/rig.tsx` flies the camera so the board fills it. Layout is therefore plain CSS.
- **The scene is a function of a FEN string.** Pages call `board.show(fen)`, `board.play('e2e4')` or
  `board.jump(fen)` (`lib/board.ts`). `diffPieces` in `lib/rules.ts` matches old pieces to new ones, so
  castling, promotion and undo animate without special cases.
- **Tiles** (`scene/tiles.tsx`) are 64 springs in one instanced mesh. Pages never move tiles; they set
  `marks` (`move`, `hint`, `danger`…) and each mark has a height and a colour. `tileY` is shared so
  pieces ride on their tile.
- **`hooks/use-step.ts` runs every exercise**, lessons and puzzles alike. A step is data: see `Goal` in
  `lib/types.ts`. Adding a lesson means adding an entry to `data/lessons.ts`; the test proves it solvable and short enough.
  `guide` shows the hand from the start. Without it the hand comes after a pause or two mistakes.
- **A lesson with a `foe` is a game**, run by `components/game-table.tsx`. With `coach`, `lib/coach.ts` picks what Pip says
  each turn (`opening`, then `advice`), and which moves to question (`objection`). Pip's words are made from the same move the
  hand would show (`think` in the game table). Keep it that way: when they disagreed, neither could be trusted.
- **Films** are data (`Reel` in `data/games.ts`) played by `components/projector.tsx`. `homeMovie` in `lib/film.ts` makes one from a game that was just won.
  The projector then takes the place of the game on the same page, and its last button is the game's own "Next", so the lesson still gets finished.
- **Two people at one screen** is `components/friend-table.tsx`. It has no computer in it, and turns the board with `flip`.
- **A shared puzzle** is `/puzzle/:id`. `lib/share.ts` makes the link and finds the puzzle, in the daily set or in the bank. Don't remove puzzles
  from either file, or links people have sent stop working.
- **Pieces and icons share one source**, the half outlines in `data/profiles.ts`. The knight's and bishop's heads can't be
  turned on a lathe, so `scripts/sculpt.ts` bakes them into `data/sculpted.json`.
- **Colours are CSS variables** in `index.css`, one set per `data-colour` weekday. The scene reads them from there.

## Traps

- `md` is redefined in `index.css`: it means words and board side by side, so an upright tablet doesn't get it. `short` is a
  phone held sideways. Check both, and 360 px. Mobile browsers widen the page to fit what sticks out, so compare
  `scrollWidth` with the real screen width and not with `innerWidth`.
- Slots may be `fixed` or scroll with the page, never `sticky`. The rig moves the canvas along with a
  scrolling slot so the board can't trail the text, and a sticky slot is neither one nor the other.
- Don't use drei's `<Html>` for things over the board. It crashes the page when it is removed. Do it like the hand and the name
  tags: an ordinary element in `#stage` that the scene moves every frame.
- No post-processing. Ambient occlusion took over half of every frame and made the board lag as it moved.
- Never lower the resolution when frames are slow. That once left the board blurry for good (`dpr` in `scene/scene.tsx`).
- The scene sleeps when nothing moves (`scene/awake.tsx`). Changes to the board store wake it. Anything else that should
  animate has to call `stage.wake()`, or it will freeze after three seconds.
- A material with a new feature (iridescence, transmission) compiles its own shader on first use. That froze
  the page for 1.7 seconds. Reuse the features the pieces already have.
- No tone mapping in the scene, on purpose. With it the canvas background stops matching `--field`.
- Text and shadow colours differ: `--ink` is white on cobalt and lagoon days. Use `--black` for shadows. The
  accent changes by the day too, so lesson text must not name a colour ("the pink square").
- `once` in `app.tsx` ignores a second press on an accent button within 450 ms, so a double-click can't skip a page. Browser
  scripts that click faster than that will seem to get stuck.
- No tile may sink to -0.1. That is the top of the frame and the surfaces flicker.
- `data-slot="play"` sets `touch-action: none` so pieces can be dragged. Pass `scrolls` to `<BoardSlot>` for a
  board that sits inside a scrolling page, or phones can't scroll past it.
- `polar` in `SHOTS.play` is a compromise: higher up and real pieces are only circles, lower and the king hides the pawn
  in front of it.
- Pieces don't change colour with the day, only when the visitor picks another set. Sets are listed in `data/sets.ts` and coloured in `index.css`
  (`--boxwood` and `--ebony` under `data-pieces`). A new one has to be readable on all seven boards: a test checks the dark side, look at the light side yourself.
- Teaching boards often have no kings. Load them with `load()` from `lib/rules.ts`, not `new Chess(fen)`.
- `accept` lists in the "Fewer mistakes" course are what `sound` in `lib/bot.ts` returns, best first, because the hand shows the first one. A test
  compares them, so changing how the bot scores a position can fail it. The bot looks three moves deep and can't see Légal's trap.
- In `punish` texts don't name a piece: the one Pip means has just been taken, and the tag would land on another one.
- `lib/bot.ts` uses chess.js private methods for speed. Run the bot test after upgrading chess.js.
- The address stays `/play` from choosing an opponent to the end of the film, so `routes/play.tsx` scrolls to the top itself.
- Changing the shape of saved progress needs a new `version` and a step in `migrate` (`lib/progress.ts`).
- Link previews need the full URL of `og:image`. `vite.config.ts` fills it in from `VERCEL_PROJECT_PRODUCTION_URL`, so system
  environment variables have to be on in the Vercel project. A local build keeps the relative path.
- A tall piece covers part of the square behind it (the king on e1 covers most of e2). `board.meant` decides which of the two a
  press was for. Without it, following the hand could pick up the king.
- The iOS simulator draws the whole board in shadow, because its WebGL can't compare depths. Judge the light on a real iPhone.
- On battery with Low Power Mode on, macOS caps every browser at 30 frames a second, blank pages included. Check that before
  chasing lag.
- Headless Chrome on this Mac shuts itself down after about 30 seconds, even on a blank page. Keep
  automated browser runs shorter than that, and run at most four at once.
