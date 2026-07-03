/**
 * NoodleBowl.js
 * A collectible bowl of ramen. Reused at different sizes across the game
 * (world pickup, HUD counter, start screen logo, minigame result).
 * Self-animates: a shine streak sweeps across the bowl every few seconds
 * and steam puffs drift upward — both on the native driver so they run
 * smoothly regardless of the JS game loop.
 *
 * Props:
 *  size  overall width in px (default 30 — the in-game pickup size)
 *  steam show little steam puffs above the bowl (default true)
 *  shine sweep a shine highlight across the bowl (default true)
 */
import React, { useEffect, useRef } from 'react';
import { View, Animated, Easing, StyleSheet } from 'react-native';
import { COLORS } from '../../constants/theme';

function SteamPuff({ s, left, delay }) {
  const a = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(a, { toValue: 1, duration: 1400, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(a, { toValue: 0, duration: 0, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [a, delay]);

  return (
    <Animated.View
      style={{
        position: 'absolute',
        left,
        top: -4 * s,
        width: 4.5 * s,
        height: 8 * s,
        borderRadius: 3 * s,
        backgroundColor: 'rgba(255,255,255,0.8)',
        opacity: a.interpolate({ inputRange: [0, 0.25, 1], outputRange: [0, 0.8, 0] }),
        transform: [
          { translateY: a.interpolate({ inputRange: [0, 1], outputRange: [0, -9 * s] }) },
          { scale: a.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1.25] }) },
        ],
      }}
    />
  );
}

function NoodleBowl({ size = 30, steam = true, shine = true }) {
  const s = size / 30; // scale factor relative to base design
  const sweep = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!shine) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(sweep, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(sweep, { toValue: 0, duration: 0, useNativeDriver: true }),
        Animated.delay(1700),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [shine, sweep]);

  return (
    <View style={{ width: size, height: 26 * s }}>
      {/* Steam puffs */}
      {steam && (
        <>
          <SteamPuff s={s} left={6 * s} delay={0} />
          <SteamPuff s={s} left={17 * s} delay={700} />
        </>
      )}
      {/* Noodles piled above the rim */}
      <View
        style={{
          position: 'absolute',
          top: 2 * s,
          left: 3 * s,
          width: 24 * s,
          height: 9 * s,
          borderRadius: 5 * s,
          backgroundColor: COLORS.noodle,
          borderWidth: Math.max(1, 1.5 * s),
          borderColor: COLORS.soy,
          overflow: 'hidden',
        }}
      >
        {/* Noodle strand lines */}
        <View style={[styles.strand, { left: 5 * s, width: 1.5 * s }]} />
        <View style={[styles.strand, { left: 11 * s, width: 1.5 * s }]} />
        <View style={[styles.strand, { left: 17 * s, width: 1.5 * s }]} />
      </View>
      {/* Bowl */}
      <View
        style={{
          position: 'absolute',
          top: 9 * s,
          width: size,
          height: 16 * s,
          borderBottomLeftRadius: 14 * s,
          borderBottomRightRadius: 14 * s,
          borderTopLeftRadius: 3 * s,
          borderTopRightRadius: 3 * s,
          backgroundColor: COLORS.broth,
          borderWidth: Math.max(1, 1.5 * s),
          borderColor: COLORS.soy,
          overflow: 'hidden',
        }}
      >
        {/* White stripe decoration */}
        <View
          style={{
            position: 'absolute',
            top: 5 * s,
            left: 0,
            right: 0,
            height: 3.5 * s,
            backgroundColor: COLORS.white,
            opacity: 0.9,
          }}
        />
        {/* Sweeping shine highlight */}
        {shine && (
          <Animated.View
            style={{
              position: 'absolute',
              top: -4 * s,
              left: 0,
              width: 7 * s,
              height: 26 * s,
              backgroundColor: 'rgba(255,255,255,0.55)',
              transform: [
                { translateX: sweep.interpolate({ inputRange: [0, 1], outputRange: [-10 * s, size + 4 * s] }) },
                { rotate: '18deg' },
              ],
            }}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  strand: {
    position: 'absolute',
    top: 1,
    bottom: 1,
    borderRadius: 2,
    backgroundColor: 'rgba(74,44,42,0.28)',
  },
});

export default React.memo(NoodleBowl);
