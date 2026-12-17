// Adire Cobalt text styles.
//
// Plus Jakarta Sans is for money, titles and names. Inter is for everything else.
//
// The fonts are built into the app by the expo-font plugin (app.config.js), one
// file per weight. On Android, `fontWeight` does nothing to a custom font, so a
// style names the exact font file and must not set `fontWeight` as well.

export const fonts = {
  displaySemibold: "PlusJakartaSans-SemiBold",
  displayBold: "PlusJakartaSans-Bold",
  displayExtrabold: "PlusJakartaSans-ExtraBold",
  regular: "Inter-Regular",
  medium: "Inter-Medium",
  semibold: "Inter-SemiBold",
  bold: "Inter-Bold",
} as const;

export const textStyles = {
  /** The amount being entered. */
  amountXl: { fontFamily: fonts.displayExtrabold, fontSize: 44, lineHeight: 52, letterSpacing: -1 },
  /** Hero balances. */
  amountLg: {
    fontFamily: fonts.displayExtrabold,
    fontSize: 34,
    lineHeight: 40,
    letterSpacing: -0.8,
  },
  /** Tab titles and auth headlines. */
  titleXl: {
    fontFamily: fonts.displayExtrabold,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.6,
  },
  /** Headlines in multi-step forms. */
  titleLg: {
    fontFamily: fonts.displayExtrabold,
    fontSize: 26,
    lineHeight: 32,
    letterSpacing: -0.6,
  },
  /** Names and success headlines. */
  titleMd: { fontFamily: fonts.displayBold, fontSize: 20, lineHeight: 26, letterSpacing: -0.3 },
  /** Top bar and card titles. */
  titleSm: { fontFamily: fonts.displayBold, fontSize: 17, lineHeight: 22, letterSpacing: -0.2 },
  /** Lead paragraphs and input text. */
  bodyLg: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 23 },
  body: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 21 },
  /** Form labels and notices. */
  label: { fontFamily: fonts.semibold, fontSize: 13, lineHeight: 18 },
  /** Dates and helper text. */
  caption: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 17 },
  /** Section headers. */
  eyebrow: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  /** Badges and tab labels. */
  micro: { fontFamily: fonts.bold, fontSize: 11, lineHeight: 14, letterSpacing: 0.2 },
} as const;

export type TextVariant = keyof typeof textStyles;
