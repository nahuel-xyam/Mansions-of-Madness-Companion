// Mansions of Madness die: 8 faces = 3 Elder Signs, 2 Magnifying Glasses, 3 blanks.
const P_SUCCESS = 3 / 8
const P_MAGNIFY = 2 / 8
const P_BLANK = 3 / 8

/**
 * Probability distribution of the test result (number of Elder Signs) when
 * rolling `dice` dice and spending up to `clues` Clues to convert Magnifying
 * Glasses. Returns an array where index k = P(result === k).
 */
export function successDistribution(dice: number, clues: number): number[] {
  const n = Math.max(1, dice) // a dice pool below 1 still rolls 1 die
  // joint[s][m] = P(s Elder Signs and m Magnifying Glasses)
  let joint: number[][] = [[1]]
  for (let i = 0; i < n; i++) {
    const next: number[][] = Array.from({ length: i + 2 }, () => Array<number>(i + 2).fill(0))
    joint.forEach((row, s) =>
      row.forEach((p, m) => {
        if (!p) return
        next[s + 1][m] += p * P_SUCCESS
        next[s][m + 1] += p * P_MAGNIFY
        next[s][m] += p * P_BLANK
      }),
    )
    joint = next
  }
  const dist = Array<number>(n + 1).fill(0)
  // The table is (n+1)×(n+1) but only cells with s + m <= n are possible; skip the empty ones
  // (adding them would index past the end of `dist` and turn everything into NaN).
  joint.forEach((row, s) =>
    row.forEach((p, m) => {
      if (p) dist[s + Math.min(m, clues)] += p
    }),
  )
  return dist
}

/** P(result >= k) for k = 0..dice */
export function atLeast(dist: number[]): number[] {
  const out = [...dist]
  for (let k = out.length - 2; k >= 0; k--) out[k] += out[k + 1]
  return out
}

export function expected(dist: number[]): number {
  return dist.reduce((acc, p, k) => acc + p * k, 0)
}
