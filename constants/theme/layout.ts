// Adire Cobalt spacing, corners and fixed sizes.

/** A 4px base. The number is the step, not the pixels: spacing[4] is 16. */
export const spacing = {
  1: 4,
  2: 8,
  3: 12,
  4: 16, // screen gutter, card padding
  5: 20, // hero and form-card padding
  6: 24, // between sections, and the gutter on auth screens
  8: 32,
  10: 40,
} as const;

/** Buttons are never pills. Pills are for badges, chips, switches and the active tab. */
export const radius = {
  xs: 3,
  sm: 10,
  md: 12,
  input: 14,
  button: 16,
  card: 20,
  hero: 24,
  pill: 999,
} as const;

export const size = {
  touchMin: 44,
  iconTile: 40,
  inputHeight: 52,
  buttonHeight: 56,
  kenteHeight: 8,
  bead: 20,
} as const;
