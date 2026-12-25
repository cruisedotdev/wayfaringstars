// On one of the first three nights something isn't right about the corridor when she comes back with the tape, and it's the same
// night for the whole career: her own door's shut and she left it open, or a light's gone off, or it's longer. Null on the others.
export function oddNight(seed, no) {
  const n = Math.imul((seed | 0) ^ 0x5bd1e995, 2654435761) >>> 0;
  return n % 3 + 1 === no ? ['door', 'lamp', 'longer'][(n >>> 9) % 3] : null;
}
