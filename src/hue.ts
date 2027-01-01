const hues = [1, 2, 3, 4, 5, 6] as const;

/**
 * One of six colours that only tell things apart, such as projects. None of them looks like an outcome, and none is ever the
 * only sign: a name stands beside it.
 */
export type Hue = (typeof hues)[number];

/** The hue of the nth thing. After six they come again. */
export const hueOf = (n: number): Hue => hues[(((n - 1) % 6) + 6) % 6]!;
