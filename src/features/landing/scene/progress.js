// Small math shared by the hero (main chunk) and the 3D scene (lazy chunk). No three.js here.
export const smooth = (t) => t * t * (3 - 2 * t)
export const clamp01 = (t) => Math.min(1, Math.max(0, t))
/** Maps progress p in [a, b] to [0, 1]. */
export const span = (p, a, b) => clamp01((p - a) / (b - a))
