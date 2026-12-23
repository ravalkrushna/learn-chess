import type { Shot } from '../lib/types'

/** What the projector needs. `fen` is where it starts, if not at the beginning, and `flip` shows it from black's side. */
export type Reel = {
  title: string; moves: string; fen?: string; flip?: boolean
  /** Keyed by ply. 0 is the opening shot. */
  captions: Record<number, string>
  /** Close-ups by ply. Everything else uses the slow orbit. */
  shots: Record<number, Partial<Shot>>
}
export type Film = Reel & { id: string; year: string; players: string; blurb: string }

export const FILMS: Film[] = [
  {
    id: 'opera', title: 'A night at the opera', year: 'Paris, 1858', players: 'Paul Morphy against a duke and a count',
    blurb: 'Played in a theatre box during a show. Seventeen moves, and every white piece joins in.',
    moves: 'e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 Bg5 b5 Nxb5 cxb5 Bxb5+ Nbd7 O-O-O Rd8 Rxd7 Rxd7 Rd1 Qe6 Bxd7+ Nxd7 Qb8+ Nxb8 Rd8#',
    captions: {
      0: 'Morphy has White. He would rather be watching the opera.',
      1: 'A pawn to the centre.',
      6: 'Black pins the knight, a little early.',
      9: 'White’s queen comes out with a point: f7 is weak.',
      13: 'One move, two threats. The queen eyes f7 and b7.',
      17: 'Count the pieces in play. White has four, Black has two.',
      19: 'So he gives up a knight to crack things open.',
      21: 'Check. The black king never got to castle.',
      23: 'Morphy castles, and the rook arrives on the open line.',
      25: 'A rook for a knight. Speed matters more than points.',
      29: 'Takes with check. Black can only follow.',
      31: 'And now the queen. She walks straight into a capture.',
      32: 'Black has to take her.',
      33: 'Checkmate, with the last two pieces he has out.',
    },
    shots: { 13: { focus: [-2, 0], zoom: 1.27 }, 19: { focus: [-1.5, -0.5], zoom: 1.33 }, 25: { focus: [0, -2], zoom: 1.39 }, 31: { focus: [-1.5, -3], zoom: 1.55, polar: 1.15 }, 33: { focus: [-0.3, -3], zoom: 1.55, polar: 1.2 } },
  },
  {
    id: 'immortal', title: 'The immortal game', year: 'London, 1851', players: 'Adolf Anderssen against Lionel Kieseritzky',
    blurb: 'White gives away a bishop, both rooks and the queen, then mates with what is left.',
    moves: 'e4 e5 f4 exf4 Bc4 Qh4+ Kf1 b5 Bxb5 Nf6 Nf3 Qh6 d3 Nh5 Nh4 Qg5 Nf5 c6 g4 Nf6 Rg1 cxb5 h4 Qg6 h5 Qg5 Qf3 Ng8 Bxf4 Qf6 Nc3 Bc5 Nd5 Qxb2 Bd6 Bxg1 e5 Qxa1+ Ke2 Na6 Nxg7+ Kd8 Qf6+ Nxf6 Be7#',
    captions: {
      0: 'A friendly game, played in a break between tournament rounds.',
      3: 'White offers a pawn on move two. It sets the tone.',
      6: 'Check already. White’s king has to walk.',
      21: 'White leaves the bishop to be taken and gains time instead.',
      22: 'Black takes. One bishop down.',
      27: 'Look at Black’s queen. She’s almost out of squares.',
      33: 'The knight lands in the middle.',
      35: 'Now he offers both rooks at once.',
      36: 'Black takes the first.',
      38: 'And the second, with check. Black is winning by a mile, on paper.',
      39: 'White simply steps aside.',
      41: 'Check. Every white piece still on the board is near the king.',
      43: 'The queen as well.',
      45: 'Checkmate. Black has nearly everything, and none of it is home.',
    },
    shots: { 27: { focus: [2, 0], zoom: 1.27 }, 33: { focus: [0, -0.5], zoom: 1.33 }, 36: { focus: [2.5, 2.5], zoom: 1.33 }, 38: { focus: [-2.5, 2.5], zoom: 1.33 }, 41: { focus: [1.5, -2.5], zoom: 1.44 }, 43: { focus: [1, -2], zoom: 1.5, polar: 1.1 }, 45: { focus: [0.3, -2.8], zoom: 1.55, polar: 1.2 } },
  },
  {
    id: 'legal', title: 'Légal’s trap', year: 'Paris, 1750', players: 'Sire de Légal against Saint Brie',
    blurb: 'Black takes a free queen and is mated two moves later. Seven moves in all.',
    moves: 'e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1 Bxf7+ Ke7 Nd5#',
    captions: {
      0: 'The shortest film here, and the most useful one to know.',
      6: 'The bishop pins the knight to the queen. Or so Black thinks.',
      9: 'The knight moves anyway.',
      10: 'A free queen. Who could say no?',
      11: 'Check.',
      13: 'Checkmate with three small pieces. A pin only holds if moving really costs you.',
    },
    shots: { 9: { focus: [0.5, 0], zoom: 1.39 }, 10: { focus: [-0.5, 3], zoom: 1.44 }, 13: { focus: [0.2, -1.8], zoom: 1.5, polar: 1.15 } },
  },
]
