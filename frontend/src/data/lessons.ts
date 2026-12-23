import type { Drill, Level } from '../lib/types'

const w = (board: string, castling = '-') => `${board} w ${castling} - 0 1`
const b = (board: string, castling = '-') => `${board} b ${castling} - 0 1`

/**
 * Written for somebody small. One idea per step, in this order: watch it, do it together
 * (`guide`), do it alone. A test keeps every line short enough to read in one breath.
 *
 * Level 0 brings Pip, your pawn, onto the board. Levels 1 to 6 walk him to the far side,
 * because a pawn needs exactly six steps to become a queen.
 */
export const LEVELS: Level[] = [
  {
    title: 'Say hello', blurb: 'Meet Pip, make your first move, and win your first game.',
    lessons: [
      { id: 'hello', title: 'Meet Pip', glyph: 'p', onlyGlyph: true, steps: [
        { fen: w('8/8/8/8/8/8/4P3/8'), look: {}, say: 'Hi! I’m Pip. I’m a pawn, the smallest piece in chess.', next: 'Hi, Pip!' },
        { fen: w('8/8/8/8/8/8/4P3/8'), look: { e8: 'hint' }, say: 'See that square far away? If I get there, I turn into a queen!', next: 'Wow!' },
        { fen: w('8/8/8/8/8/8/4P3/8'), collect: ['e3'], guide: true, about: ['e2'], say: 'Will you help me? Tap me, then tap the ball.', done: 'You did it! That was your first chess move.' },
      ] },
      { id: 'goal', title: 'How you win', glyph: 'k', steps: [
        { fen: w('8/8/8/8/3K4/8/8/8'), look: {}, say: 'This is a king. He’s slow, but he’s the most important piece.' },
        { fen: b('6k1/5ppp/8/8/8/8/8/R5K1'), look: { g8: 'check' }, say: 'To win, you trap the other king so he can’t get away.' },
        { fen: w('6k1/5ppp/8/8/8/8/8/R5K1'), accept: 'mate', guide: true, say: 'The king is stuck behind his own pawns! Follow the hand and catch him.', done: 'Checkmate! That means you won.', nope: 'Almost! Go all the way to the far end.' },
        { fen: b('R5k1/5ppp/8/8/8/8/8/6K1'), look: { g8: 'check', f8: 'danger', h8: 'danger' }, about: ['g8'], say: 'See? He’s under attack, and there’s nowhere safe to step. That’s checkmate.' },
      ] },
      { id: 'turns', title: 'Taking turns', glyph: 'p', steps: [
        { fen: w('4k3/3ppp2/8/8/8/8/3PPP2/4K3'), line: ['e2e4', 'e7e5', 'd2d4'], guide: true, say: 'In chess we take turns. You’re white, so you go first.', done: 'You, then them, then you. That’s how a game goes!', nope: 'Let’s follow the hand for now.' },
        { fen: w('4k3/8/8/3p4/8/8/8/3RK3'), accept: ['d1d5'], guide: true, say: 'To take a piece, just land on it. Take that pawn!', done: 'Got it! It’s off the board now.', nope: 'Land right on top of the pawn.' },
      ] },
    ],
  },
  {
    title: 'Meet the pieces', blurb: 'Six pieces, and six ways to move.',
    lessons: [
      { id: 'rook', title: 'The rook', glyph: 'r', onlyGlyph: true, steps: [
        { fen: w('8/8/8/8/3R4/8/8/8'), watch: ['d4d7', 'd7g7'], say: 'This is the rook, a castle tower. It slides in straight lines.' },
        { fen: w('8/8/8/8/8/8/8/R7'), collect: ['a6'], guide: true, say: 'Let’s slide it to the ball. As far as you like, in a straight line.', done: 'Whoosh! One long slide.' },
        { fen: w('8/8/8/8/8/2R5/8/8'), collect: ['c7', 'g7'], say: 'Now you! Get both balls.', done: 'Perfect. Up, then across.' },
        { fen: w('8/8/8/8/8/3P4/8/3R4'), collect: ['d6'], say: 'A rook can’t jump over friends. Can you go around the pawn?', done: 'Clever! You found a way around.' },
        { fen: w('8/8/8/n4b2/8/8/8/R7'), collect: 'all', say: 'Now take both black pieces. Just land on them.', done: 'You know the rook!' },
      ] },
      { id: 'bishop', title: 'The bishop', glyph: 'b', onlyGlyph: true, steps: [
        { fen: w('8/8/8/8/3B4/8/8/8'), watch: ['d4g7', 'g7e5'], say: 'This is the bishop, with a cut in his hat. He slides on the slant.' },
        { fen: w('8/8/8/8/8/8/8/2B5'), collect: ['g5'], guide: true, say: 'Slide it to the ball, corner to corner.', done: 'Lovely. Always on the slant.' },
        { fen: w('8/8/8/8/8/8/8/2B5'), collect: ['h6', 'f8'], say: 'Your turn. Bounce it off the edge!', done: 'Boing! Did you see? He always stays on the same colour.' },
        { fen: w('3n4/8/8/6p1/8/8/8/2B5'), collect: 'all', say: 'Now take both black pieces.', done: 'You know the bishop!' },
      ] },
      { id: 'queen', title: 'The queen', glyph: 'q', onlyGlyph: true, steps: [
        { fen: w('8/8/8/8/3Q4/8/8/8'), watch: ['d4d7', 'd7g4'], say: 'This is the queen, with her crown. She can go straight and on the slant!' },
        { fen: w('8/8/8/8/8/8/8/3Q4'), collect: ['d6'], guide: true, say: 'She can go straight, like a rook.', done: 'Just like a rook.' },
        { fen: w('8/8/3Q4/8/8/8/8/8'), collect: ['h2'], guide: true, say: 'And on the slant, like a bishop.', done: 'Just like a bishop. She’s the strongest piece of all.' },
        { fen: w('8/8/8/8/8/8/8/3Q4'), collect: ['a4', 'e8', 'e2'], say: 'Now you! Get all three balls.', done: 'You know the queen!' },
      ] },
      { id: 'king', title: 'The king', glyph: 'k', onlyGlyph: true, steps: [
        { fen: w('8/8/8/8/3K4/8/8/8'), watch: ['d4d5', 'd5e6'], say: 'This is the king, with a cross on top. He takes one tiny step, any way.' },
        { fen: w('8/8/8/8/8/8/8/4K3'), collect: ['f3'], say: 'Walk him to the ball.', done: 'Slow and steady.' },
        { fen: w('8/8/8/8/3r4/8/8/5K2'), collect: 'all', watched: true, say: 'He may never step on a shaded square. Sneak up and take that rook!', done: 'So sneaky! You know the king.' },
      ] },
      { id: 'knight', title: 'The knight', glyph: 'n', onlyGlyph: true, steps: [
        { fen: w('8/8/8/8/8/8/8/1N6'), watch: ['b1c3', 'c3e4'], say: 'This is the knight, a horse! It hops two steps, then one to the side.' },
        { fen: w('8/8/8/8/8/8/8/1N6'), collect: ['c3'], guide: true, say: 'Let’s hop together. Two up, one across.', done: 'Hop!' },
        { fen: w('8/8/8/8/8/8/PPPP4/1N6'), collect: ['c3', 'e4'], say: 'Everyone else would be stuck here. But a knight can jump! Try it.', done: 'Right over their heads!' },
        { fen: w('8/8/8/8/3N4/8/8/8'), collect: ['e6', 'g5', 'h3'], say: 'Three balls, three hops. You can do it.', done: 'Hop, hop, hop!' },
        { fen: w('8/4p3/2p5/8/3N4/8/8/8'), collect: 'all', about: ['e7', 'c6'], say: 'Now take both pawns.', done: 'You know the knight! That was the hard one.' },
      ] },
      { id: 'pawn', title: 'The pawn', glyph: 'p', onlyGlyph: true, steps: [
        { fen: w('8/8/8/8/8/8/4P3/8'), watch: ['e2e3', 'e3e4'], about: ['e2'], say: 'That’s me! I walk forward, one step at a time. Never back.' },
        { fen: w('8/8/8/8/8/8/4P3/8'), collect: ['e4'], guide: true, say: 'On my very first move, I’m allowed two steps.', done: 'Two steps! But only the first time.' },
        { fen: w('8/8/8/8/8/3n4/2P5/8'), collect: 'all', guide: true, about: ['c2'], say: 'When I take a piece, I step on the slant. Watch the hand.', done: 'Got him! Pawns are funny like that.' },
        { fen: w('8/8/8/5n2/4n3/3n4/2P5/8'), collect: 'all', say: 'Now you. Take all three!', done: 'One, two, three!' },
        { fen: w('8/8/4P3/8/8/8/8/8'), collect: ['e8'], say: 'Two more steps and I’m there. Come on, turn me into a queen!', done: 'I’m a queen! That’s what we’re walking towards.' },
      ] },
      { id: 'pawn-race', title: 'The pawn race', glyph: 'p', foe: 'pebble', race: true, fen: '4k3/3ppp2/8/8/8/8/2PPPP2/4K3 w - - 0 1', say: 'Let’s play! The first pawn to reach the far side wins.' },
    ],
  },
  {
    title: 'Keep them safe', blurb: 'Look before you land, and look after your friends.',
    lessons: [
      { id: 'danger', title: 'Danger squares', glyph: 'n', steps: [
        { fen: w('8/8/8/3r4/8/8/8/8'), look: {}, watched: true, say: 'This rook isn’t ours. It can reach every shaded square, so watch out!' },
        { fen: w('8/8/8/2b5/R7/8/8/8'), collect: ['f7'], watched: true, say: 'Fetch the ball, but don’t stop on a shaded square.', done: 'Safe and sound!', nope: 'Oh no, that square was shaded. Let’s try again.' },
        { fen: w('6k1/4bppp/8/3p4/4N3/8/5PPP/6K1'), accept: 'safe', watched: true, about: ['d5', 'e4'], say: 'A pawn wants to take your knight! Hop somewhere safe.', done: 'Phew! Good looking.', nope: 'It isn’t safe there either. Try a square that isn’t shaded.' },
      ] },
      { id: 'free', title: 'Free pieces', glyph: 'b', steps: [
        { fen: w('8/8/3p4/4p3/8/8/8/4R3'), look: { e5: 'hint' }, about: ['e5'], say: 'Don’t take this pawn! It has a guard behind it, and you’d get taken.' },
        { fen: w('8/8/4p3/3p4/8/8/8/3Q4'), collect: 'all', about: ['e6', 'd5'], say: 'Take both pawns. Start with the one nobody guards.', done: 'Smart! You looked before you took.', nope: 'Oops, its guard got you. Try the other pawn first.' },
        { fen: w('6k1/pp3ppp/2n5/3b4/8/8/5PPP/3R2K1'), accept: ['d1d5'], say: 'Your rook can take something that nobody guards. Grab it for free!', done: 'Yum, a free bishop.', nope: 'Not that one. Which piece can your rook reach?' },
        { fen: w('4rk2/5ppp/8/1n6/8/7P/4QPP1/6K1'), accept: ['e2b5'], say: 'The queen can take two things. Only one is really free.', done: 'Yes! The king was guarding the other one.', nope: 'The king guards that one. Look on the other side.' },
      ] },
      { id: 'guard', title: 'Help a friend', glyph: 'p', steps: [
        { fen: w('6k1/5ppp/8/3b4/4N3/3P4/5PPP/6K1'), look: { d3: 'hint' }, about: ['e4', 'd3'], say: 'They can take your knight. But this pawn guards him, so you’d take right back!' },
        { fen: w('6k1/5ppp/2n5/4B3/8/8/3P1PPP/6K1'), accept: ['d2d4', 'f2f4'], about: ['e5', 'd2', 'f2'], say: 'This bishop has no guard. Move a pawn so it looks after him!', done: 'Now if they take him, you take them back.', nope: 'Leave the bishop there. Which pawn can look after him?' },
      ] },
      { id: 'worth', title: 'Big and small', glyph: 'r', steps: [
        { fen: w('8/8/8/8/1QRBNP2/8/8/8'), look: {}, say: 'Big pieces are worth more. Queen 9, rook 5, bishop and knight 3, pawn 1.' },
        { fen: w('2k5/8/5r2/p7/8/2B5/8/6K1'), accept: ['c3f6'], say: 'You can take a rook or a pawn. Which one is worth more?', done: 'Right! A rook is worth five pawns.', nope: 'That’s only a pawn. There’s something bigger!' },
        { fen: w('6k1/5p2/p3r3/1p6/3N4/8/8/6K1'), accept: ['d4e6'], about: ['d4', 'b5'], say: 'They’ll take your knight back, so make it count. Take the bigger piece!', done: 'You gave 3 and got 5. Good swap!', nope: 'Hmm, a knight for a pawn? Look for something bigger.' },
      ] },
      { id: 'rook-race', title: 'The rook race', glyph: 'r', foe: 'pebble', race: true, fen: 'r3k2r/p1pppp1p/8/8/8/8/P1PPPP1P/R3K2R w - - 0 1', say: 'The pawn race again, but now you have rooks to help!' },
    ],
  },
  {
    title: 'Catch the king', blurb: 'Check, checkmate, and one trap to stay out of.',
    lessons: [
      { id: 'check', title: 'Check!', glyph: 'r', steps: [
        { fen: b('4k3/8/8/8/8/8/8/4RK2'), look: { e8: 'check' }, say: 'When you attack the king, that’s called check. He has to get away!' },
        { fen: w('4k3/8/8/8/8/8/3PPP2/R3K3'), accept: 'check', say: 'Now you. Move the rook so it attacks the king.', done: 'Check!', nope: 'He isn’t under attack yet. Get in line with him.' },
        { fen: w('3k4/8/8/8/3N4/8/8/6K1'), accept: 'check', say: 'Can you do it with the knight too?', done: 'Check! Nobody can block a knight.', nope: 'Think of the L. Where could it hop onto the king from?' },
      ] },
      { id: 'escape', title: 'Get out of check', glyph: 'k', steps: [
        { fen: w('4r1k1/8/8/8/8/8/8/4K3'), accept: 'legal', watched: true, about: ['e1'], say: 'Uh-oh, now you’re in check! Step off the shaded squares.', done: 'Safe!' },
        { fen: w('6k1/8/8/8/8/3B4/5PPP/r5K1'), accept: 'legal', say: 'No room to step here. Put your bishop in between!', done: 'Blocked! It can’t see your king any more.' },
        { fen: w('6k1/8/8/8/8/2B5/5PPP/r5K1'), accept: ['c3a1'], about: ['a1'], say: 'This is the best way of all. Just take the attacker!', done: 'Problem gone!', nope: 'That works too, but you can take that rook!' },
      ] },
      { id: 'mate', title: 'Checkmate', glyph: 'q', steps: [
        { fen: w('7k/R7/8/8/8/8/8/1R4K1'), accept: 'mate', guide: true, about: ['a7'], say: 'One rook is a fence he can’t cross. Now catch him with the other.', done: 'Checkmate!', nope: 'Leave that rook. It’s the fence!' },
        { fen: w('6k1/8/6K1/8/8/8/8/1Q6'), accept: 'mate', say: 'This time your king is the fence. Finish it with the queen!', done: 'Checkmate! They make a good team.', nope: 'He can still slip away. Try the far edge.' },
        { fen: w('6k1/5ppp/8/8/8/8/8/R5K1'), accept: 'mate', say: 'Remember this one? You can do it all by yourself now.', done: 'Checkmate! You’re getting good at this.', nope: 'Almost! Go all the way to the far end.' },
      ] },
      { id: 'stalemate', title: 'The sleepy trap', glyph: 'k', steps: [
        { fen: b('7k/8/5KQ1/8/8/8/8/8'), look: { h8: 'last', g8: 'danger', h7: 'danger', g7: 'danger' }, about: ['h8'], say: 'Careful! He isn’t in check, but he can’t move. Then nobody wins.' },
        { fen: w('7k/8/5K2/8/8/8/8/6Q1'), accept: 'mate', say: 'It’s called stalemate. So don’t just trap the king. Attack him too!', done: 'Checkmate, not stalemate. Well done!', nope: 'Not yet. Put the queen right next to him, with your king behind her.' },
      ] },
      { id: 'finish', title: 'Catch him yourself', glyph: 'q', foe: 'pebble', fen: '4k3/8/8/8/8/8/8/R2QK2R w - - 0 1', say: 'Your turn to catch the king for real. Don’t worry, I’m right here.' },
    ],
  },
  {
    title: 'Secret moves', blurb: 'Three special moves most people never learn properly.',
    lessons: [
      { id: 'castling', title: 'Castling', glyph: 'k', steps: [
        { fen: w('4k3/8/8/8/8/8/5PPP/4K2R', 'K'), accept: ['e1g1'], guide: true, about: ['e1', 'h1'], say: 'Once a game, the king and rook can move together. Move the king two squares.', done: 'That’s castling! Now he’s tucked up safe.', nope: 'Pick up the king, and move him two squares to the right.' },
        { fen: w('4k3/8/8/8/8/8/PPP5/R3K3', 'Q'), accept: ['e1c1'], about: ['e1'], say: 'It works on the other side too. Two squares to the left!', done: 'And the rook hops over. Every time.', nope: 'The king moves two squares to the left.' },
        { fen: w('4kr2/8/8/8/8/8/PPP3PP/R3K2R', 'KQ'), accept: ['e1c1'], watched: true, about: ['e1'], say: 'He may not cross a shaded square. Castle on the safe side!', done: 'Safe and sound.', nope: 'Try castling to the other side.' },
      ] },
      { id: 'en-passant', title: 'The sneaky pawn', glyph: 'p', steps: [
        { fen: b('4k3/3p4/8/4P3/8/8/8/4K3'), before: 'd7d5', accept: ['e5d6'], guide: true, about: ['d7'], say: 'That pawn tried to run past you! Step behind it, and it’s yours.', done: 'That’s “en passant”. It’s how Passant got its name!', nope: 'Step on the slant, to the square right behind it.' },
        { fen: b('4k3/5p2/8/6P1/8/8/8/4K3'), before: 'f7f5', accept: ['g5f6'], about: ['f7'], say: 'You have to do it right away. Try this one!', done: 'Caught! Most grown-ups don’t know that one.', nope: 'It just ran past you. Step behind it!' },
      ] },
      { id: 'promotion', title: 'A new queen', glyph: 'p', steps: [
        { fen: w('6k1/3P1ppp/8/8/8/8/8/6K1'), accept: 'mate', say: 'One more step! Pick the piece that catches the king.', done: 'A brand new queen, and checkmate!', nope: 'Close! Choose the strongest piece.' },
      ] },
      { id: 'small-game', title: 'A small game', glyph: 'n', foe: 'pebble', fen: 'rnb1k3/pppp4/8/8/8/8/PPPP4/RNB1K3 w - - 0 1', say: 'A small game, with real pieces. Catch the king to win!' },
    ],
  },
  {
    title: 'Clever tricks', blurb: 'Four little tricks that win pieces.',
    lessons: [
      { id: 'fork', title: 'The fork', glyph: 'n', steps: [
        { fen: w('r3k3/8/8/3N4/8/8/8/4K3'), line: ['d5c7', 'e8d7', 'c7a8'], guide: true, about: ['a8', 'e8'], say: 'Attack two pieces at once, and only one can get away.', done: 'That’s a fork. You got the rook!', nope: 'Follow the hand.' },
        { fen: w('6k1/5ppp/8/2n1r3/8/7P/3P1PP1/6K1'), line: ['d2d4', 'c5e6', 'd4e5'], about: ['d2', 'f2'], say: 'Even a tiny pawn can do it. Which pawn attacks both?', done: 'One small pawn, one big rook!', nope: 'Look at the two black pieces. Which pawn can step between them?' },
      ] },
      { id: 'pin', title: 'The pin', glyph: 'b', steps: [
        { fen: w('4k3/p7/2n5/8/3P4/8/8/4KB2'), accept: ['f1b5'], guide: true, say: 'Line up your bishop with the knight and the king behind it.', done: 'Stuck! If the knight moves, the king is in danger. That’s a pin.', nope: 'Aim the bishop at the knight.' },
        { fen: w('4k3/4q3/8/8/8/8/5K2/R7'), line: ['a1e1', 'e7e1', 'f2e1'], say: 'You can pin a queen too! Use your rook.', done: 'A queen for a rook. What a bargain!', nope: 'Put the rook in line with the queen and the king.' },
      ] },
      { id: 'skewer', title: 'The skewer', glyph: 'r', steps: [
        { fen: w('8/8/8/1q2k3/8/8/8/6KR'), line: ['h1h5', 'e5d4', 'h5b5'], guide: true, say: 'Chase the king, and see who was hiding behind him.', done: 'The queen! That’s a skewer.', nope: 'Follow the hand.' },
        { fen: w('8/8/7B/4k3/8/8/1r6/6K1'), line: ['h6g7', 'e5e4', 'g7b2'], say: 'Same trick, on the slant. Your turn!', done: 'Straight through!', nope: 'Find the slanted line with the king and the rook on it.' },
      ] },
      { id: 'discovery', title: 'Surprise!', glyph: 'q', steps: [
        { fen: w('3q4/8/7k/8/3N4/8/8/3RK3'), line: ['d4f5', 'h6g5', 'd1d8'], guide: true, say: 'Your rook wants that queen, but your knight is in the way. Hop with check!', done: 'Surprise! Two attacks in one move.', nope: 'Follow the hand.' },
      ] },
    ],
  },
  {
    title: 'The big game', blurb: 'How to start, how to finish, and then a whole game.',
    lessons: [
      { id: 'squares', title: 'Every square has a name', glyph: 'r', steps: [
        { fen: w('8/8/8/8/8/8/8/8'), tap: ['e4'], guide: true, say: 'Every square has a name. Go along to e, then up to 4. That’s e4!', done: 'You found it.' },
        { fen: w('8/8/8/8/8/8/8/8'), tap: ['b7', 'g2'], say: 'Can you find b7?', done: 'You can read the whole board!' },
      ] },
      { id: 'opening', title: 'A good start', glyph: 'p', steps: [
        { fen: w('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR', 'KQkq'), accept: ['e2e4', 'd2d4'], guide: true, about: ['e2', 'd2'], say: 'Here’s the whole team! First, send a pawn to the middle.', done: 'That’s how champions start.', nope: 'Try a pawn in the middle, two steps.' },
        { fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2', accept: ['g1f3', 'b1c3'], about: ['b1', 'g1'], say: 'Next, wake up a knight. Hop towards the middle.', done: 'Good morning, knight!', nope: 'Bring a knight out towards the middle.' },
        { fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3', accept: ['f1c4', 'f1b5', 'f1e2', 'f1d3'], about: ['f1', 'e1'], say: 'Now a bishop.', done: 'Two friends are out to play.', nope: 'Slide the bishop out from next to the king.' },
        { fen: 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4', accept: ['e1g1'], about: ['e1'], say: 'Last, tuck the king in. Do you remember how?', done: 'Pawn, knight, bishop, castle. That’s a good start!', nope: 'Castle! The king moves two squares to the right.' },
      ] },
      { id: 'four-move-mate', title: 'The quick trick', glyph: 'q', steps: [
        { fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/8/PPPP1PPP/RNBQK1NR w KQkq - 2 3', before: 'd1h5', accept: ['g7g6', 'd8e7', 'd8f6', 'g8h6'], about: ['d1', 'e8'], say: 'You’re black now. The queen wants to win on f7, next to your king. Stop her!', done: 'Not today! Now you’ll never fall for that one.', nope: 'She still wins on f7. Guard it, or push her away.' },
      ] },
      { id: 'ladder', title: 'The ladder', glyph: 'r', steps: [
        { fen: w('8/8/4k3/R7/1R6/8/8/6K1'), line: ['b4b6', 'e6e7', 'a5a7', 'e7d8', 'b6b8'], guide: true, about: ['a5', 'b4'], say: 'Two rooks can climb like a ladder and push him off the edge.', done: 'Step, step, checkmate!', nope: 'One rook stays as the fence. Move the other one.' },
      ] },
      { id: 'queen-mate', title: 'King and queen', glyph: 'q', steps: [
        { fen: w('3k4/8/4K3/8/8/8/1Q6/8'), accept: 'mate', say: 'Your king is the fence. Where does the queen catch him?', done: 'Checkmate!', nope: 'Try the far edge.' },
        { fen: w('7k/5K2/8/8/8/8/8/Q7'), accept: 'mate', about: ['h8'], say: 'He’s in the corner. Catch him!', done: 'Checkmate! You can finish any game now.', nope: 'That lets him out. Try the side of the board.' },
      ] },
      { id: 'graduation', title: 'The brave queen', glyph: 'q', steps: [
        { fen: w('r2r2k1/5ppp/8/8/8/8/3Q1PPP/3R2K1'), line: ['d2d8', 'a8d8', 'd1d8'], say: 'Sometimes you give up a queen to win. Be brave!', done: 'Wow. That was a real champion’s move.', nope: 'Remember how he gets stuck behind his pawns?' },
      ] },
      { id: 'first-game', title: 'Your first big game', glyph: 'n', foe: 'pebble', say: 'This is it. A whole game, all the pieces. I’ll help you the whole way.' },
    ],
  },
]

export const LESSONS = LEVELS.flatMap(l => l.lessons)
export const DRILLS = LESSONS.filter((l): l is Drill => 'steps' in l)
