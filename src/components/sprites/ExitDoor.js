/**
 * ExitDoor.js
 * The level exit — a tiny ramen-shop doorway with a noren curtain.
 * Locked until enough noodle bowls are collected, then it glows.
 *
 * Props:
 *  unlocked  boolean — swaps the padlock for a warm glow
 */
import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import { COLORS } from '../../constants/theme';
import { DOOR_W, DOOR_H } from '../../constants/physics';

function ExitDoor({ unlocked }) {
  const pulse = useRef(new Animated.Value(0)).current;

  // Breathing glow once unlocked, so the goal reads from a distance.
  useEffect(() => {
    if (!unlocked) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 800, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 800, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [unlocked, pulse]);

  return (
    <View style={styles.root}>
      {/* Glow when unlocked */}
      {unlocked && (
        <Animated.View
          style={[
            styles.glow,
            {
              opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0.75] }),
              transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] }) }],
            },
          ]}
        />
      )}

      {/* Door frame */}
      <View style={[styles.frame, unlocked && styles.frameOpen]}>
        {/* Noren curtain flaps */}
        <View style={styles.norenRow}>
          <View style={styles.noren} />
          <View style={[styles.noren, { height: 14 }]} />
          <View style={styles.noren} />
        </View>
        {/* Inner doorway — dark when locked, warm light when open */}
        <View style={[styles.inner, { backgroundColor: unlocked ? '#FFE08A' : '#3A2220' }]} />
      </View>

      {/* Padlock badge while locked */}
      {!unlocked && (
        <View style={styles.lock}>
          <View style={styles.lockShackle} />
          <Text style={styles.lockDot}>•</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { width: DOOR_W, height: DOOR_H, alignItems: 'center' },
  glow: {
    position: 'absolute',
    top: -8,
    left: -8,
    right: -8,
    bottom: -4,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 201, 60, 0.45)',
  },
  frame: {
    width: DOOR_W,
    height: DOOR_H,
    backgroundColor: '#A63B2A',
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    borderWidth: 2.5,
    borderColor: COLORS.soy,
    overflow: 'hidden',
  },
  frameOpen: { backgroundColor: '#C24A35' },
  norenRow: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    paddingTop: 3,
  },
  noren: {
    width: 10,
    height: 18,
    backgroundColor: COLORS.cream,
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4,
    borderWidth: 1.5,
    borderColor: COLORS.soy,
  },
  inner: {
    position: 'absolute',
    left: 8,
    right: 8,
    top: 24,
    bottom: 0,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    borderWidth: 1.5,
    borderColor: COLORS.soy,
    borderBottomWidth: 0,
  },
  lock: {
    position: 'absolute',
    bottom: 12,
    width: 18,
    height: 15,
    borderRadius: 4,
    backgroundColor: '#C9C9C9',
    borderWidth: 1.5,
    borderColor: COLORS.soy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockShackle: {
    position: 'absolute',
    top: -8,
    width: 12,
    height: 10,
    borderRadius: 6,
    borderWidth: 2.5,
    borderColor: COLORS.soy,
    backgroundColor: 'transparent',
  },
  lockDot: { fontSize: 10, lineHeight: 12, color: COLORS.soy, fontWeight: 'bold' },
});

export default React.memo(ExitDoor);
