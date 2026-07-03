/**
 * Checkpoint.js
 * A ramen-shop paper lantern on a wooden post. Dim until the player runs
 * past it, then it lights up warmly and becomes the respawn point.
 *
 * Props:
 *  active  boolean — lit or not
 */
import React, { useEffect, useRef } from 'react';
import { View, Animated, Easing, StyleSheet } from 'react-native';
import { COLORS } from '../../constants/theme';
import { CHECKPOINT_W, CHECKPOINT_H } from '../../constants/physics';

function Checkpoint({ active }) {
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!active) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [active, pulse]);

  return (
    <View style={styles.root}>
      {/* Glow halo when lit */}
      {active && (
        <Animated.View
          style={[
            styles.glow,
            {
              opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0.65] }),
              transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.15] }) }],
            },
          ]}
        />
      )}

      {/* Lantern */}
      <View style={[styles.lantern, { backgroundColor: active ? COLORS.noodleLight : '#C9BBAF' }]}>
        <View style={styles.lanternRib} />
        <View style={[styles.lanternRib, { top: 11 }]} />
        {active && <View style={styles.flame} />}
      </View>
      {/* Cap & tassel */}
      <View style={styles.cap} />

      {/* Post */}
      <View style={styles.post} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { width: CHECKPOINT_W, height: CHECKPOINT_H, alignItems: 'center' },
  glow: {
    position: 'absolute',
    top: -6,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.noodle,
  },
  cap: {
    position: 'absolute',
    top: -2,
    width: 14,
    height: 5,
    borderRadius: 2,
    backgroundColor: COLORS.soy,
  },
  lantern: {
    position: 'absolute',
    top: 2,
    width: 24,
    height: 26,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: COLORS.soy,
    overflow: 'hidden',
    alignItems: 'center',
  },
  lanternRib: {
    position: 'absolute',
    top: 5,
    left: 0,
    right: 0,
    height: 1.5,
    backgroundColor: 'rgba(74,44,42,0.3)',
  },
  flame: {
    position: 'absolute',
    top: 8,
    width: 8,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.broth,
    opacity: 0.85,
  },
  post: {
    position: 'absolute',
    top: 26,
    bottom: 0,
    width: 5,
    borderRadius: 2,
    backgroundColor: '#8A6248',
    borderWidth: 1,
    borderColor: COLORS.soy,
  },
});

export default React.memo(Checkpoint);
