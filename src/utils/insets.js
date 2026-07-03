/**
 * insets.js
 * Lightweight safe-area approximation so we don't need an extra dependency
 * for a prototype. Good enough for notches / home indicators on most phones.
 */
import { Platform, StatusBar } from 'react-native';

export function getTopInset() {
  return Platform.OS === 'ios' ? 54 : (StatusBar.currentHeight || 24);
}

export function getBottomInset() {
  return Platform.OS === 'ios' ? 22 : 0;
}
