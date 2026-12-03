// Adire Cobalt: the app's colours in light and dark, with the same names in both.
// Read them through ThemeContext's useTheme(). Never write a hex value in a screen.
//
// Some colours have a fixed meaning, so don't swap them:
//   cobalt (primary)  contributions, and the main action
//   terracotta        loans, and actions that delete something
//   kola              success, verified, savings
//   ochre             pending, reminders, the current step
// The four funds are always Shares cobalt, Social terracotta, Savings kola, Deposit ochre.

export const lightColors = {
  // Grounds: page, then cards, then tracks and neutral chips
  sand: '#F6F1E9',
  surface: '#FFFDF9',
  surfaceSunken: '#EFE6D8',

  // Lines. controlLine is the only one strong enough for the edge of an input.
  line: '#E7DDCF',
  lineStrong: '#D9CCB8',
  controlLine: '#8C7E70',
  divider: '#EFE6D8',

  // Text, strongest to weakest. iconMuted is for chevrons only, never text.
  ink: '#1A1410',
  inkSoft: '#4A3F35',
  muted: '#6B5E52',
  placeholder: '#7F7165',
  iconMuted: '#9A8C7E',

  // Cobalt
  primary: '#0B50DA',
  primaryDeep: '#0A43BA',
  primaryText: '#0B50DA',
  primaryTint: '#E3EBFD',
  onPrimary: '#FFFFFF',
  onPrimaryMuted: '#D6E2FF',
  adireLine: '#3D74E6',

  terracotta: '#C4501A',
  terracottaText: '#B0450F',
  terracottaTint: '#F8E3D8',

  ochre: '#D99A1E',
  ochreText: '#7A4E06',
  ochreTint: '#FBEFD6',
  ochreLine: '#EFD9A8',
  onOchre: '#1A1410',

  kola: '#2F7D4F',
  kolaText: '#22603D',
  kolaTint: '#E3EFE6',

  // Night: one dark feature card per screen
  night: '#1A1410',
  onNight: '#F6F1E9',
  onNightMuted: '#D9CCB8',
  goldOnNight: '#E9C77E',

  kenteDark: '#1A1410',

  // Behind dialogs and sheets
  scrim: 'rgba(26, 20, 16, 0.55)',
};

export type Palette = typeof lightColors;

export const darkColors: Palette = {
  sand: '#17120E',
  surface: '#221C17',
  surfaceSunken: '#2E2620',

  line: '#3A3029',
  lineStrong: '#4D4238',
  controlLine: '#7F7366',
  divider: '#2E2620',

  ink: '#F3ECE3',
  inkSoft: '#D9CCB8',
  muted: '#B3A698',
  placeholder: '#8F8275',
  iconMuted: '#7F7366',

  primary: '#2558C8',
  primaryDeep: '#1C469F',
  primaryText: '#8FB0F2',
  primaryTint: '#1B2A4D',
  onPrimary: '#FFFFFF',
  onPrimaryMuted: '#DCE6FF',
  adireLine: '#4A7FEA',

  terracotta: '#C4501A',
  terracottaText: '#F09A6B',
  terracottaTint: '#3A2117',

  ochre: '#E2A93A',
  ochreText: '#E9C77E',
  ochreTint: '#33270F',
  ochreLine: '#5A4520',
  onOchre: '#1A1410',

  kola: '#2F7D4F',
  kolaText: '#8CD3A8',
  kolaTint: '#17301F',

  night: '#2C241E',
  onNight: '#F6F1E9',
  onNightMuted: '#D9CCB8',
  goldOnNight: '#E9C77E',

  kenteDark: '#0E0B08',

  scrim: 'rgba(0, 0, 0, 0.7)',
};
