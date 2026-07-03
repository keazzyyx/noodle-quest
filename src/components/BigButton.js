/**
 * BigButton.js
 * Large, thumb-friendly cartoon button used on all menu screens.
 *
 * Props:
 *  label     button text
 *  onPress   tap handler
 *  color     background colour (defaults to broth orange)
 *  style     extra container styles
 *  small     smaller variant for secondary actions
 */
import React from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import { COLORS, CARTOON } from '../constants/theme';
import { playSfx } from '../utils/sound';
import { haptic } from '../utils/haptics';

export default function BigButton({ label, onPress, color = COLORS.broth, style, small = false }) {
  const handlePress = () => {
    playSfx('click');
    haptic.light();
    onPress && onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [
        styles.button,
        small && styles.buttonSmall,
        { backgroundColor: color },
        // Pressing "pushes" the button down onto its shadow.
        pressed && { transform: [{ translateY: 3 }], shadowOpacity: 0, elevation: 0 },
        style,
      ]}
    >
      <Text style={[styles.label, small && styles.labelSmall]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minWidth: 220,
    paddingVertical: 16,
    paddingHorizontal: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: CARTOON.borderRadius,
    borderWidth: CARTOON.borderWidth,
    borderColor: CARTOON.borderColor,
    // Chunky drop shadow (iOS) + elevation (Android)
    shadowColor: COLORS.soy,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 0,
    elevation: 5,
    marginVertical: 10,
  },
  buttonSmall: { minWidth: 160, paddingVertical: 11, paddingHorizontal: 22 },
  label: {
    color: COLORS.white,
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 1,
  },
  labelSmall: { fontSize: 16 },
});
