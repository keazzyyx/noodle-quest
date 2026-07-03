/**
 * theme.js
 * Central place for the game's colour palette and shared UI styling values.
 * Warm ramen-shop colours: broth oranges, noodle yellows, soy browns.
 */

export const COLORS = {
  // Core palette
  cream: '#FFF3E0', // light noodle cream (backgrounds)
  broth: '#FF6B4A', // ramen red-orange (primary actions)
  brothDark: '#E04E2F', // pressed / shadow variant of broth
  noodle: '#FFC93C', // noodle yellow (accents, coins)
  noodleLight: '#FFE08A', // pale gold (glows, shines)
  soy: '#4A2C2A', // dark soy brown (text, outlines)
  soySoft: 'rgba(74, 44, 42, 0.55)', // secondary text
  soft: '#FFE9C9', // hero body / soft cards
  green: '#7FCE73', // scallion green (success, grass)
  blue: '#7EC8E3', // water blue (minigame)
  pink: '#FF9EB5', // blush pink
  purple: '#B565D8', // enemy purple
  purpleDark: '#8E44AD', // enemy feet / shading
  white: '#FFFFFF',
  danger: '#E23B3B', // spikes / hearts
  shadow: 'rgba(74, 44, 42, 0.25)',
  overlay: 'rgba(58, 34, 32, 0.72)', // pause / modal dim
  card: 'rgba(255, 243, 224, 0.96)', // floating card surfaces
};

// Shared "chunky cartoon" styling used across buttons and cards.
export const CARTOON = {
  borderWidth: 3,
  borderColor: COLORS.soy,
  borderRadius: 18,
};

// Type scale tuned for mobile readability. Weights pair with each size.
export const FONT = {
  title: 44,
  big: 26,
  body: 17,
  small: 13,
  tiny: 11,
};

// 4pt-based spacing scale — use these instead of magic numbers.
export const SPACE = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 20,
  xl: 32,
  xxl: 48,
};

// Corner radii.
export const RADII = {
  sm: 10,
  md: 18,
  lg: 26,
  pill: 999,
};

// Chunky drop shadow used on floating cards & buttons.
export const CARD_SHADOW = {
  shadowColor: COLORS.soy,
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.35,
  shadowRadius: 0,
  elevation: 5,
};
