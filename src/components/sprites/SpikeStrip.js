/**
 * SpikeStrip.js
 * A row of danger spikes. Width is divided into 20px triangular teeth,
 * each drawn with the classic CSS border-triangle trick.
 *
 * Props:
 *  width  total strip width in px
 */
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { COLORS } from '../../constants/theme';
import { SPIKE_H } from '../../constants/physics';

const TOOTH_W = 20;

function SpikeStrip({ width }) {
  const count = Math.max(1, Math.round(width / TOOTH_W));

  return (
    <View style={[styles.row, { width }]}>
      {Array.from({ length: count }).map((_, i) => (
        <View key={i} style={styles.tooth} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    height: SPIKE_H,
    alignItems: 'flex-end',
    overflow: 'hidden',
  },
  tooth: {
    width: 0,
    height: 0,
    borderLeftWidth: TOOTH_W / 2,
    borderRightWidth: TOOTH_W / 2,
    borderBottomWidth: SPIKE_H,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: COLORS.danger,
  },
});

export default React.memo(SpikeStrip);
