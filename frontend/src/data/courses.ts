import { reel } from '../lib/film'
import { load, NAME, other, parseUci } from '../lib/rules'
import type { Color, Lesson, Square, Step } from '../lib/types'
import { FILMS } from './games'

/** `poster` is what the board shows while you look at the list. */
export type Course = { id: string; title: string; blurb: string; poster: string; lessons: Lesson[] }

const w = (board: string, castling = '-') => `${board} w ${castling} - 0 1`
/** Moves the engine calls sound, best first. See `sound` in lib/bot.ts. */
const any = (moves: string) => moves.split(' ')

type Words = { say: string; done: string; nope?: string; about?: Square[] }
/**
 * A piece of a game as steps. You make the moves of one side and the board answers for the other, so it feels like one long game.
 * The words are keyed by ply: 0 is white's first move. A move whose own piece is named in the words wears its name without being told.
 */
function follow(moves: string, words: Record<number, Words>, guide?: boolean): Step[] {
  const g = reel({ moves })
  return Object.entries(words).map(([n, { about = [], ...t }]) => {
    const ply = +n, at = Math.max(0, ply - 1), { from } = parseUci(g.moves[ply]), was = g.moves[at].slice(2) === from ? g.moves[at].slice(0, 2) as Square : from
    const own = NAME[load(g.fens[ply]).get(from)!.type], told = `${t.say} ${t.nope ?? ''}`.toLowerCase().includes(own) && !about.includes(was) ? [was] : []
    return { fen: g.fens[at], ...(ply && { before: g.moves[at] }), accept: [g.moves[ply]], about: [...about, ...told], ...(guide && { guide }), ...t }
  })
}
/** The whole start once more, from memory. */
function alone(moves: string, me: Color, t: Words): Step {
  const g = reel({ moves }), line = g.moves.slice(me === 'w' ? 0 : 1)
  return { fen: g.fens[0], ...(me === 'b' && { before: g.moves[0] }), line: line.slice(0, line.length - 1 + (line.length % 2)), ...t }
}
const after = (moves: string) => reel({ moves }).fens.at(-1)!
/** The same position with the colours swapped. */
const mirror = (fen: string) => {
  const [men, turn, castling, , ...rest] = fen.split(' '), swap = (s: string) => s.replace(/[a-z]/gi, x => (x === x.toLowerCase() ? x.toUpperCase() : x.toLowerCase()))
  return [men.split('/').reverse().map(swap).join('/'), other(turn as Color), swap(castling), '-', ...rest].join(' ')
}
const GIFT = w('rnbq1rk1/pppn1ppp/4p3/3pP3/1b1P4/2NB1N2/PPP2PPP/R1BQK2R', 'KQ')

const LONDON = 'd4 d5 Bf4 Nf6 e3 e6 Nf3 Bd6 Bg3 O-O Bd3 c5 c3 Nc6'
const LIVER = 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7 Kxf7 Qf3+ Ke6 Nc3 Ncb4'
const LEGAL = FILMS.find(f => f.id === 'legal')!.moves
const CARO = 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 Nf3 Nd7'

const RETI = 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Qd3 e5 dxe5 Qa5+ Bd2 Qxe5 O-O-O Nxe4 Qd8+ Kxd8 Bg5+ Kc7 Bd8#'
const MORPHY = FILMS.find(f => f.id === 'opera')!.moves
const ANDERSSEN = FILMS.find(f => f.id === 'immortal')!.moves
const FISCHER = 'Nf3 Nf6 c4 g6 Nc3 Bg7 d4 O-O Bf4 d5 Qb3 dxc4 Qxc4 c6 e4 Nbd7 Rd1 Nb6 Qc5 Bg4 Bg5 Na4 Qa3 Nxc3 bxc3 Nxe4 Bxe7 Qb6 Bc4 Nxc3 Bc5 Rfe8+ Kf1 Be6 Bxb6 Bxc4+ Kg1 Ne2+ Kf1 Nxd4+ Kg1 Ne2+ Kf1 Nc3+ Kg1 axb6'
const CARLSEN = 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6 Nf3 Nd7 h5 Bh7 Bd3 Bxd3 Qxd3 e6 Bf4 Ngf6 O-O-O Be7 Ne4 Qa5 Kb1 O-O Nxf6+ Nxf6 Ne5 Rad8 Qe2 c5 Ng6 fxg6 Qxe6+ Kh8 hxg6 Ng8 Bxh6 gxh6 Rxh6+ Nxh6 Qxe7 Nf7 gxf7 Kg7 Rd3 Rd6 Rg3+ Rg6 Qe5+ Kxf7 Qf5+ Rf6 Qd7#'

/** Extra lessons for people who can already play. They stand beside the levels, in any order, and never hold anybody up. */
export const COURSES: Course[] = [
  {
    id: 'set-pieces', title: 'Set pieces', blurb: 'Seven famous ways to catch a king. Learn the shapes once, and you’ll spot them in your own games.', poster: '6rk/5Npp/8/8/8/8/8/6K1 b - - 0 1',
    lessons: [
      { id: 'helper-mate', title: 'The helper', glyph: 'q', steps: [
        { fen: w('5rk1/5ppp/8/7Q/8/3B4/8/6K1'), accept: 'mate', guide: true, say: 'Your bishop guards a square next to the king. Put your queen on it!', done: 'Checkmate! She lands, and the helper guards her.' },
        { fen: w('5rk1/5ppp/8/6NQ/8/8/8/6K1'), accept: 'mate', say: 'A knight can be the helper too. Where does your queen land?', done: 'Checkmate! Same trick, new helper.', nope: 'Look right next to the king, where your knight helps.' },
        { fen: 'rn1q1rk1/pp2nppp/2p1p3/3pP1N1/1b1P4/2NQ4/PPP2PPP/R1B2RK1 b - - 4 9', before: 'h7h6', line: ['d3h7'], about: ['g5'], say: 'From a real game. They’re chasing your knight. Do you have to run?', done: 'Checkmate! Always look for this one before you run.', nope: 'Leave the knight where it is. It’s a helper!' },
      ] },
      { id: 'opera-mate', title: 'The opera', glyph: 'r', steps: [
        { fen: w('4kb1r/5ppp/8/6B1/8/8/8/3R2K1'), accept: 'mate', guide: true, say: 'Your bishop guards the square next to the king. Slide your rook there!', done: 'Checkmate! He’s stuck between his own pieces.' },
        { fen: w('4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4', 'k'), line: ['b3b8', 'd7b8', 'd1d8'], say: 'Paul Morphy did this at the opera. First, give up your queen!', done: 'Checkmate! A rook and a bishop were enough.', nope: 'Be brave. Give a check from the far end.' },
        { fen: '3rk2r/ppp1nppp/2n5/1B2b3/6b1/5N2/PPP2PPP/RNB1K2R w KQk - 0 9', before: 'f3e5', line: ['d8d1'], say: 'From a real game. You’re black, and one line is wide open!', done: 'Checkmate! They took a piece and forgot their king.', nope: 'Go all the way down the open line.' },
      ] },
      { id: 'smothered', title: 'The smother', glyph: 'n', steps: [
        { fen: w('6rk/6pp/7N/8/8/8/8/6K1'), accept: 'mate', guide: true, say: 'He’s boxed in by his own friends. Only a knight can reach him now!', done: 'Checkmate! Nobody can block a knight.' },
        { fen: w('5r1k/6pp/7N/3Q4/8/8/8/6K1'), line: ['d5g8', 'f8g8', 'h6f7'], say: 'First you build the box. Give your queen away, right next to him!', done: 'Smothered! He can’t breathe, and nobody can help.', nope: 'Put your queen right beside him. Your knight guards her.' },
        { fen: 'N1b5/pp6/3p2p1/k1bQ3p/8/3n4/P4qPP/1R1R2K1 w - - 0 32', before: 'g1h1', line: ['f2g1', 'd1g1', 'd3f2'], say: 'From a real game. You’re black. Can you build the box yourself?', done: 'Smothered! Most people never get to play that.', nope: 'Somebody has to be given away, right beside him.' },
      ] },
      { id: 'scissors', title: 'The scissors', glyph: 'b', steps: [
        { fen: w('2kr4/3p4/8/8/5B2/8/4B3/6K1'), accept: 'mate', guide: true, about: ['f4', 'e2'], say: 'Two bishops cut like scissors. One is ready. Now bring the other!', done: 'Snip! Checkmate with two bishops.' },
        { fen: w('2kr4/pp1n4/2p5/8/5B2/5Q2/4B3/6K1'), line: ['f3c6', 'b7c6', 'e2a6'], about: ['c6', 'f3'], say: 'Pawns keep the scissors out. Pay with your queen to open the way!', done: 'Snip! She opened the way, and they cut.', nope: 'Take the pawn in front of him with your queen.' },
        { fen: '2kr1bnr/ppp2ppp/8/8/8/q4N2/bPPBPPPP/2KR1B1R w - - 0 11', before: 'b2a3', line: ['f8a3'], about: ['a2', 'f8'], say: 'From a real game. You’re black. Look at your two bishops!', done: 'Snip! They took a queen, and it cost them the game.', nope: 'One blade is in place already. Which one is missing?' },
      ] },
      { id: 'side-wall', title: 'The wall', glyph: 'r', steps: [
        { fen: w('8/4N1pk/8/8/8/8/6K1/R7'), accept: 'mate', guide: true, say: 'Your knight guards both ways out. Now close the side with your rook!', done: 'Checkmate! It’s called Anastasia’s mate.' },
        { fen: w('5r1k/4N1pp/8/7Q/8/8/6K1/R7'), line: ['h5h7', 'h8h7', 'a1h1'], about: ['h7', 'h5'], say: 'There’s a pawn in the way. Can your queen clear it?', done: 'Checkmate! That was his front door.', nope: 'Take the pawn right in front of him.' },
        { fen: '4n1k1/5p1p/4p1p1/3r4/Q7/1P6/P3nPPq/5R1K w - - 0 33', before: 'h1h2', line: ['d5h5', 'a4h4', 'h5h4'], about: ['e2'], say: 'From a real game. You’re black. Your knight is already the wall!', done: 'Checkmate! You gave a queen and got a king.', nope: 'Close the side, on his own line.' },
      ] },
      { id: 'corner', title: 'The corner', glyph: 'n', steps: [
        { fen: w('7k/1R6/5N2/8/8/8/8/6K1'), accept: 'mate', guide: true, say: 'A king in the corner! Your knight guards the square beside him.', done: 'Checkmate! It’s one of the oldest tricks in chess.' },
        { fen: '7R/8/8/6r1/4pp2/5n2/1k3P2/3R3K w - - 21 69', before: 'd1d6', line: ['g5g1'], say: 'From a real game. You’re black, and he’s in the corner!', done: 'Checkmate! Knight and rook, side by side.', nope: 'Get right next to him, where your knight guards you.' },
        { fen: '6k1/R5pp/4N3/5p2/5P2/5RP1/P2r3n/5BK1 w - - 0 32', before: 'e6g7', line: ['h2f3', 'g1h1', 'd2h2'], say: 'You’re black again. First chase him into the corner, with a check!', done: 'Checkmate! You made the corner yourself.', nope: 'Which hop gives a check?' },
      ] },
      { id: 'greek-gift', title: 'The gift', glyph: 'b', steps: [
        { fen: GIFT, line: ['d3h7', 'g8h7', 'f3g5', 'h7g8', 'd1h5'], guide: true, about: ['d3', 'g8'], say: 'A famous gift: your bishop, right in front of the king!', done: 'Bishop, knight, queen! Now you’re coming in next to him.' },
        { fen: 'rnbq1rk1/pppn1pp1/4p3/3pP1NQ/1b1P4/2N5/PPP2PPP/R1B1K2R b KQ - 0 1', before: 'f8e8', line: ['h5f7', 'g8h8', 'f7h5', 'h8g8', 'h5h7', 'g8f8', 'h7h8', 'f8e7', 'h8g7'], guide: true, say: 'He made room to run away. Chase him, one check at a time!', done: 'Checkmate! That gift was worth it.' },
        { fen: mirror(GIFT), line: ['d6h2', 'g1h2', 'f6g4', 'h2g1', 'd8h4'], say: 'You’re black now. Give them the same gift, from memory!', done: 'Bishop, knight, queen. They won’t survive that!', nope: 'First the gift, then a hop with check, then the big one.' },
      ] },
    ],
  },
  {
    id: 'mistakes', title: 'Fewer mistakes', blurb: 'Most games are lost by one careless move. Learn to see it before you play it.', poster: '2r3k1/3p1ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',
    lessons: [
      { id: 'their-plan', title: 'What do they want?', glyph: 'p', steps: [
        { fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P1Q1/8/PPPP1PPP/RNB1KBNR b KQkq - 3 3', before: 'd7d6', accept: any('g4g3 g4f3 g4e2 g4d1 g4h5'), punish: {}, about: ['g4', 'd7'], say: 'It was only a small pawn move. But who can see your queen now?', done: 'Good eyes! A move can open the door for someone else.' },
        { fen: 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/2N5/PPPP1PPP/R1BQK1NR b KQkq - 5 4', before: 'd8f6', accept: any('d1f3 g1f3 g1h3 f2f4 d1e2 d1h5 f2f3'), punish: {}, about: ['d8'], say: 'Their queen came out. What is she looking at, and who helps her?', done: 'Stopped! Always ask what their last move wants.' },
        { fen: 'r5k1/pp3ppp/8/8/8/8/PP3PPP/4R1K1 b - - 0 1', before: 'a8d8', accept: any('h2h3 g2g3 g2g4 h2h4 f2f3 f2f4 a2a3 a2a4 b2b3 b2b4 e1f1 e1c1 e1b1 e1a1 g1h1 g1f1'), punish: { e1e7: 'The back row was empty. That’s checkmate!' }, about: ['a8'], say: 'Their rook looks down an open line. Which move keeps you safe?', done: 'Safe! Never leave your king alone on the back row.' },
      ] },
      { id: 'bait', title: 'Too good to be true', glyph: 'q', steps: [
        { fen: '2r3k1/3p1ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', accept: any('h2h3 g2g3 g2g4 h2h4 f2f3 f2f4 g1f1 g1h1 d1f1 d1e1 d1b1 d1a1'), punish: { d1d7: 'It was bait! Your back row was empty.' }, about: ['d7'], say: 'A free pawn! Can you take it, or is something wrong?', done: 'Right! Your rook had to stay home and guard.' },
        { fen: 'r1b2r2/4bppk/ppp4p/5P2/2q1P1n1/2N3Q1/PPP3PP/R1B2R1K w - - 0 17', accept: any('g3d3 c1f4 c1g5 c1d2 f1f3 f1g1 f1e1 f1d1'), punish: { g3g4: 'It was bait! Nobody was left to guard your king.' }, about: ['g4'], say: 'From a real game. That knight looks free. Look at the whole board!', done: 'Well seen. They took the knight, and lost at once.' },
        { fen: '5k2/1Bq2pbn/pp4p1/2p1p2p/P3P3/2P1BP1P/1P2N1P1/3Q2K1 b - - 0 27', accept: any('a6a5 f8g8 h7f6 f7f5 f7f6 c5c4 h5h4 f8e7 g7f6 g6g5 f8e8 c7e7 c7b8'), punish: { c7b7: 'It was bait! Now nobody guards your back row.' }, about: ['b7'], say: 'You’re black. That bishop is free! Or is it?', done: 'Good! They took it, and got caught in one move.' },
        { fen: 'r2qkbnr/ppp2p1p/3p2p1/4N3/2B1P1b1/2N5/PPPP1PPP/R1BQK2R b KQkq - 0 5', accept: any('d6e5 g4e6'), punish: { g4d1: 'It was bait! They catch your king in two moves.' }, about: ['d1'], say: 'You’re black, and that queen is free! Why would they do that?', done: 'Great! Whoever takes her is caught two moves later.', nope: 'That doesn’t stop them. What can you take instead?' },
      ] },
      { id: 'posts', title: 'Stay at your post', glyph: 'r', steps: [
        { fen: '6k1/5pbp/6p1/8/3N4/8/5PPP/3R2K1 w - - 0 1', accept: any('h2h3 g2g3 d1d2 d1d3 f2f3 h2h4 f2f4 g2g4 d4c6 d4f3 g1h1 d4e2 d4b5 d4c2 d4b3 g1f1'), punish: {}, say: 'Your rook guards your knight. Make a move, but don’t leave him alone!', done: 'Good. Before you move, ask who needs you there.' },
        { fen: '2b1r2k/2p4p/p2b1ppB/1p1P4/3p4/PB5P/1PP2PP1/3R2K1 w - - 2 26', accept: any('h3h4 g2g3 g2g4 f2f3 g1h1 b3a2 h6c1 a3a4 h6d2 g1f1 d1f1 d1c1 d1b1 d1a1 c2c3 c2c4'), punish: { d1d4: 'That left your back row empty. They were waiting for it!' }, about: ['d4'], say: 'From a real game. A pawn to take, and a post to keep. What now?', done: 'Good. They took the pawn, and lost the game.' },
        { fen: '4r1k1/5ppp/8/pp2P3/3p4/3P3P/1PR2PP1/6K1 b - - 0 30', accept: any('h7h6 g7g6 f7f6 g7g5 f7f5 h7h5 a5a4 b5b4 e8f8 e8d8 e8b8 e8a8 g8h8 g8f8'), punish: { e8e5: 'That left your back row empty, and in they came!' }, about: ['e8'], say: 'You’re black. Your rook has a job. Do you know which one?', done: 'Good. A small hole for your king helps too.' },
      ] },
      { id: 'do-better', title: 'Do it better', glyph: 'k', steps: [
        { fen: 'r2qk2r/5ppp/p3p3/1pPp4/4P3/5Q2/PP4PP/R4RK1 b kq - 0 17', accept: any('e8g8 f7f6 d8e7 d8c7 a8a7 h8f8'), punish: {}, about: ['f3'], say: 'Black lost this real game in one move. Their queen has a plan. Stop her!', done: 'Safe! Black took a pawn here, and it was over.' },
        { fen: '4k3/pp1r3p/5p2/2pB1p2/2Pb4/1P6/P4PPP/3R2K1 w - - 0 26', accept: any('h2h3 g2g3 g1f1 b3b4 d1e1 d1f1 d1c1 d1b1 d1d2 d5f3 a2a4 h2h4 a2a3 g1h1 d1d3'), punish: { d5e6: 'You opened the line, and they hit from behind!' }, about: ['d1', 'd7'], say: 'Two rooks look at each other. Careful who steps out of the way!', done: 'Good. White moved the bishop away, and lost a rook.' },
        { fen: '2r2rk1/pb1nqppp/1p2p3/3n4/3P4/P1N5/1PQ1NPPP/1BR2RK1 b - - 1 16', accept: any('g7g6 f7f5 d7f6 d5f6'), punish: {}, about: ['c2', 'b1'], say: 'You’re black. Their queen and bishop stand in line. Where do they aim?', done: 'Closed! It’s the helper trick, seen from the other side.' },
        { fen: 'r3kr2/1pp2p1p/p3bq1p/4p3/PP6/2Q5/3N1PPP/2R1R1K1 b q - 2 19', accept: any('c7c6 a8c8 f6d8 f6e7 b7b5 a8d8 f6f4 f6h4 f6g6 f8g8'), punish: { e8c8: 'You castled right into it. That’s checkmate!' }, about: ['e8'], say: 'You’re black. Castling is good, isn’t it? Look first!', done: 'Right. Even a good habit needs a look first.' },
        { fen: 'Qn1qk2r/5ppp/4b3/1p1PN3/1b2n3/8/PP3PPP/R1B2K1R w k - 3 14', accept: any('a8b7 c1g5 a8a7 c1e3 c1f4'), punish: { d5e6: 'That opened the line to your back row!' }, about: ['d5', 'e6'], say: 'Last one. Your pawn can take a bishop. What happens after that?', done: 'You looked before you took. That wins a lot of games!' },
      ] },
    ],
  },
  {
    id: 'masters', title: 'Be a master', blurb: 'Sit in their chair for a few moves, and find what made them famous.', poster: after(RETI),
    lessons: [
      { id: 'be-reti', title: 'Richard Réti, 1910', glyph: 'b', steps: follow(RETI, {
        14: { say: 'You’re Réti, in Vienna. Don’t save your knight. Castle!', about: ['e4'], done: 'Now a rook is looking down the middle.', nope: 'Réti castled here, two squares to the left.' },
        16: { say: 'They took it. Now shock them: give away your queen!', done: 'He has to take her. That was the plan!', nope: 'Give a check, right beside their king.', about: ['d3', 'e8'] },
        18: { say: 'Now two pieces can check him at once. Move your bishop!', done: 'A double check! He can only run.', nope: 'Slide your bishop up and to the right.', about: ['d2'] },
        20: { say: 'One more move and it’s over. Can you see it?', done: 'Checkmate in eleven moves! People still show this one today.', nope: 'Right beside him, where your rook guards you.', about: ['d1'] },
      }) },
      { id: 'be-morphy', title: 'Paul Morphy, 1858', glyph: 'q', steps: follow(MORPHY, {
        18: { say: 'You’re Morphy. They’re chasing your bishop. Don’t run. Hit back!', done: 'A knight for two pawns, and their king stands in the open.', nope: 'Take that pawn. Your knight can do it.', about: ['c4', 'c3', 'b7', 'e8'] },
        20: { say: 'Take back, and give a check!', done: 'Now their king never gets to hide.', nope: 'Your bishop can take that pawn.', about: ['c4', 'c6'] },
        22: { say: 'Two jobs in one move: a safe king, and a rook in the middle.', done: 'Morphy’s secret: everybody joins in.', nope: 'Castle! Two squares to the left.', about: ['e1', 'a1'] },
        24: { say: 'That knight can’t move away. Take it!', done: 'A rook for a knight. He wanted speed, not points.', nope: 'Your rook can take it.', about: ['d7', 'd1'] },
        26: { say: 'Somebody hasn’t played yet. Bring them in!', done: 'Now everybody is in the game.', nope: 'Your other rook is still asleep in the corner.', about: ['h1'] },
        28: { say: 'Take, and give another check.', done: 'They have to take back.', nope: 'Use your bishop this time.' },
        30: { say: 'Here it comes. Give away your queen!', done: 'They must take her, and the guard is gone.', nope: 'All the way to the far end, beside the king.', about: ['b3', 'e8'] },
        32: { say: 'Two pieces left, and that’s enough. Finish it!', done: 'Checkmate! You just played the opera game.', nope: 'All the way along the open line.' },
      }) },
      { id: 'be-anderssen', title: 'Adolf Anderssen, 1851', glyph: 'n', steps: follow(ANDERSSEN, {
        34: { say: 'You’re Anderssen. Both your rooks are in danger. Attack anyway!', done: 'Take them both, he says. I want your king.', nope: 'Bring your bishop closer to their king.', about: ['a1', 'g1', 'f4', 'e8'] },
        36: { say: 'One rook is gone. Don’t look back. Push a pawn, and lock her out!', done: 'Now their queen can’t come home to help.', nope: 'The pawn in the middle. One step.', about: ['e4', 'g1'] },
        38: { say: 'Check! Just step aside. No hurry.', done: 'Two rooks gone, and still he’s winning.', nope: 'One step forward with your king.', about: ['f1'] },
        40: { say: 'Now a hop with check!', done: 'He has to step over there. Just what you want.', nope: 'Your knight can take a pawn and give check.', about: ['f5', 'g7'] },
        42: { say: 'One more gift. The biggest one!', done: 'Rooks, queen, all given away. Now look!', nope: 'Give away your queen, with check.' },
        44: { say: 'Three small pieces against a whole army. Finish it!', done: 'Checkmate! They call this one the Immortal Game.', nope: 'Your bishop, right beside him.' },
      }) },
      { id: 'be-fischer', title: 'Bobby Fischer, age 13', glyph: 'n', steps: follow(FISCHER, {
        31: { say: 'You’re Bobby Fischer, 13 years old, playing black. Give a check!', done: 'Now their king can’t castle any more.', nope: 'Your rook, on the open line.', about: ['f8', 'e1'] },
        33: { say: 'They attack your queen. Fischer let them have her! Move a bishop.', done: 'People still talk about that quiet move.', nope: 'Put your bishop right in front of your rook.', about: ['b6', 'g4', 'e8'] },
        35: { say: 'There goes your queen. Now take something back, with check!', done: 'Here comes the windmill. Every check wins a bit more.', nope: 'Your bishop can take a bishop.', about: ['b6', 'e6'] },
        37: { say: 'Now hop, with check. Your bishop helps from behind.', done: 'He can only step back and forth now.', nope: 'Hop closer to their king with your knight.', about: ['c4', 'c3', 'f1'] },
        39: { say: 'Hop away, and your bishop checks him! Take something on the way.', done: 'A free pawn, and it’s still check.', nope: 'Your knight can take a pawn from there.', about: ['c4', 'e2', 'd4'] },
        41: { say: 'And back again, with another check!', done: 'Round and round it goes.', nope: 'Back to where your knight just was.' },
        43: { say: 'Once more! This time hop to where you also hit a rook.', done: 'Check, and that rook is next.', nope: 'Go back towards their rook with your knight.', about: ['d1', 'e2'] },
        45: { say: 'Now there’s time to take that bishop.', done: 'They call it the Game of the Century, and you just played it!', nope: 'Your pawn can take it.', about: ['b6', 'a7'] },
      }) },
      { id: 'be-carlsen', title: 'Magnus Carlsen, age 13', glyph: 'r', steps: follow(CARLSEN, {
        34: { say: 'You’re Magnus, 13 years old. Put your knight where a pawn can take it!', done: 'If they take it, the way to their king is open.', nope: 'Closer to their king. Hop forward!', about: ['e5', 'f7', 'g8'] },
        36: { say: 'They took it. Now your queen comes in, with check!', done: 'He has to hide in the corner.', nope: 'There’s a pawn in the middle she can take.', about: ['e2', 'e6'] },
        38: { say: 'Open the line above your rook. Which pawn can do it?', done: 'Now your rook looks straight at him.', about: ['h1', 'h5'], nope: 'Take a pawn with that pawn.' },
        40: { say: 'One more gift. Your bishop breaks the wall!', done: 'Piece after piece, just to reach their king.', nope: 'Take the pawn in front of him.', about: ['f4', 'h6'] },
        42: { say: 'Now your rook, with check!', done: 'They have to take. Look what is left alone now.', nope: 'Straight up the open line.' },
        44: { say: 'Something is standing there with no guard. Take it!', done: 'He gave so much away, and the attack goes on!', nope: 'Your queen can take that bishop.', about: ['e7', 'e6'] },
        56: { say: 'A few moves later. He’s stuck between his own rooks. Finish it!', done: 'Checkmate! That game won a prize for its beauty.', nope: 'Look for a check he can’t step away from.', about: ['f8', 'g6'] },
      }) },
    ],
  },
  {
    id: 'starts', title: 'Strong starts', blurb: 'A few moves you can play every time, so every game begins a step ahead.', poster: after(LONDON),
    lessons: [
      { id: 'london', title: 'The London', glyph: 'b', steps: [
        ...follow(LONDON, {
          0: { say: 'This start works against almost anything. First, this pawn.', about: ['d2'], done: 'Two steps, right in the middle.' },
          2: { say: 'Let your bishop out before the door closes.', about: ['c1'], done: 'He’s out. Now you can close the door behind him.' },
          4: { say: 'A small pawn step holds the middle together.', about: ['e2'], done: 'Now your middle is hard to break.' },
          6: { say: 'Wake up a knight.', about: ['g1'], done: 'Good morning, knight!' },
          8: { say: 'They want to swap bishops. Step back, and let them come to you.', about: ['f4', 'f8'], done: 'If they take now, your pawn takes back and your rook wakes up.' },
          10: { say: 'Your other bishop aims right at their king.', about: ['f1', 'e8'], done: 'Do you remember the gift? This is where it starts.' },
          12: { say: 'One last pawn step, and the wall stands.', about: ['c2'], done: 'That’s the London. You can build it in almost every game!' },
        }, true),
        alone(LONDON, 'w', { say: 'Now build it by yourself. Same moves, same order.', done: 'You know a real opening now!', nope: 'Think of the order. Who comes next?' }),
      ] },
      { id: 'london-game', title: 'Play the London', glyph: 'b', foe: 'pebble', fen: after(LONDON), say: 'Here’s your London, all set up. Now go on and win it!' },
      { id: 'fried-liver', title: 'The fried liver', glyph: 'n', steps: [
        ...follow(LIVER, {
          0: { say: 'This one really is called the Fried Liver. Start in the middle!', done: 'A pawn in the middle. As always.' },
          2: { say: 'Attack that pawn with your knight.', about: ['e7', 'g1'], done: 'One knight out, one pawn attacked.' },
          4: { say: 'Your bishop looks at the weakest spot, next to their king.', about: ['f1', 'e8'], done: 'Only their king guards that spot.' },
          6: { say: 'Hop! Now two of you look at that weak spot.', about: ['f3'], done: 'They have to do something about it.' },
          8: { say: 'They block your bishop. Take that pawn.', about: ['c4', 'd7'], done: 'Now it’s their move, and it’s a hard one.' },
          10: { say: 'Many people take back like this. It’s a mistake! Jump in.', done: 'A fork! He has to take, or lose something big.' },
          12: { say: 'Give a check, and attack their knight as well.', about: ['d5'], done: 'He must come out to guard it. What a place for a king!' },
          14: { say: 'He’s holding on to that knight. Now bring a friend!', about: ['d5', 'b1'], done: 'Their king is lost in the middle. That’s your head start!' },
        }, true),
        alone(LIVER, 'w', { say: 'Now cook it by yourself, from the very first move.', done: 'Fried! Few beginners know how to stop that.', nope: 'Not that one. Remember the weak spot next to him.' }),
      ] },
      { id: 'liver-game', title: 'Play the fried liver', glyph: 'n', foe: 'pebble', fen: after(LIVER), say: 'You gave a knight, but their king is in the open. Finish it!' },
      { id: 'legal-trap', title: 'Légal’s trap', glyph: 'n', steps: [
        ...follow(LEGAL, {
          6: { say: 'They hold your knight in place. Bring another friend first.', about: ['f3', 'b1'], done: 'Now the trap is ready.' },
          8: { say: 'Move the knight anyway! Yes, they can take your queen.', about: ['f3', 'd1'], done: 'Will they fall for it?' },
          10: { say: 'They did! Now a check, next to their king.', about: ['e8'], done: 'He has just one square left.' },
          12: { say: 'And the last piece. Catch him!', about: ['c3'], done: 'Checkmate, and they still have your queen!' },
        }, true),
        alone(LEGAL, 'w', { say: 'Set the trap by yourself, from the very first move.', done: 'Checkmate in seven moves! That’s a trap to remember.', nope: 'Not yet. Pawn, knight, bishop, knight, and then the trap.', about: ['e2', 'g1', 'f1'] }),
      ] },
      { id: 'caro', title: 'The Caro-Kann', glyph: 'p', steps: [
        ...follow(CARO, {
          1: { say: 'Now you’re black. This small pawn move gets your wall ready.', about: ['c7'], done: 'It’s small, but it has a plan.' },
          3: { say: 'Now you take your share of the middle.', about: ['d7'], done: 'If they take, you take back.' },
          5: { say: 'Swap a pawn, and the middle opens up.', about: ['d5'], done: 'Now there’s room for your bishop.' },
          7: { say: 'Let your bishop out, and attack that knight.', about: ['c8', 'c3'], done: 'Out before the door closes!' },
          9: { say: 'They chase your bishop. One step back is fine.', about: ['f5'], done: 'He’s safe there, and still useful.' },
          11: { say: 'Bring a knight. He guards the middle.', about: ['b8'], done: 'That’s the Caro-Kann: hard to break, easy to remember.' },
        }, true),
        alone(CARO, 'b', { say: 'Now build your wall by yourself.', done: 'Now you have a start for white and one for black!', nope: 'Think of the order. Who comes next?' }),
      ] },
      { id: 'caro-game', title: 'Play the Caro-Kann', glyph: 'p', foe: 'pebble', me: 'b', fen: after(CARO), say: 'Your wall stands. You’re black, so they go first. Now win it!' },
    ],
  },
]

export const EXTRAS = COURSES.flatMap(c => c.lessons)
