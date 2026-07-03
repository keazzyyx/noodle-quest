/**
 * Heart.js
 * A life indicator heart built from two circles and a rotated square.
 *
 * Props:
 *  filled  boolean — red when the life is available, grey when spent
 *  size    width in px (default 18)
 */
import React from 'react';
import { View } from 'react-native';
import { COLORS } from '../../constants/theme';

function Heart({ filled = true, size = 18 }) {
  const color = filled ? COLORS.danger : 'rgba(74,44,42,0.25)';
  const lobe = size * 0.52;

  return (
    <View style={{ width: size, height: size * 0.95 }}>
      {/* Rotated square forms the bottom point */}
      <View
        style={{
          position: 'absolute',
          top: size * 0.22,
          left: size * 0.15,
          width: size * 0.7,
          height: size * 0.7,
          backgroundColor: color,
          transform: [{ rotate: '45deg' }],
          borderRadius: size * 0.08,
        }}
      />
      {/* Two circles form the lobes */}
      <View
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: lobe,
          height: lobe,
          borderRadius: lobe / 2,
          backgroundColor: color,
        }}
      />
      <View
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: lobe,
          height: lobe,
          borderRadius: lobe / 2,
          backgroundColor: color,
        }}
      />
    </View>
  );
}

export default React.memo(Heart);
