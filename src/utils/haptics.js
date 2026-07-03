/**
 * haptics.js
 * Thin wrapper over expo-haptics that respects the global haptics toggle.
 * All calls are fire-and-forget and safe to invoke from the game loop.
 */
import * as Haptics from 'expo-haptics';
import { settings } from './settings';

const guard = (fn) => {
  if (!settings.haptics) return;
  fn().catch(() => {});
};

export const haptic = {
  /** Jumps, soft landings, UI taps. */
  light: () => guard(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  /** Stomping an enemy, hard landings. */
  medium: () => guard(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)),
  /** Collecting a bowl — the subtlest tick. */
  select: () => guard(() => Haptics.selectionAsync()),
  /** Taking damage. */
  error: () => guard(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)),
  /** Level complete / new best. */
  success: () => guard(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
};
