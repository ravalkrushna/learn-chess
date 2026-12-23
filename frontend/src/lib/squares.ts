import { sq } from './rules'

/** a1, b1 … h8. A square's place in this list is its index everywhere in the 3D scene. */
export const SQUARES = Array.from({ length: 64 }, (_, i) => sq(i % 8, i >> 3))
