/**
 * HUD.js
 * In-game heads-up display: current level, noodle bowls collected vs
 * required, remaining lives, and a pause button. Floating rounded pills.
 * The bowl counter pops with a little spring every time it increases.
 */
import React, { useEffect, useRef } from 'react';
import { View, Text, Pressable, StyleSheet, Animated } from 'react-native';
import { COLORS, RADII } from '../constants/theme';
import { MAX_LIVES } from '../constants/physics';
import NoodleBowl from './sprites/NoodleBowl';
import Heart from './sprites/Heart';

function HUD({ level, levelName, collected, required, lives, topInset, onPause }) {
  const pop = useRef(new Animated.Value(1)).current;
  const prevCollected = useRef(collected);

  useEffect(() => {
    if (collected > prevCollected.current) {
      pop.setValue(1.45);
      Animated.spring(pop, { toValue: 1, friction: 4, tension: 160, useNativeDriver: true }).start();
    }
    prevCollected.current = collected;
  }, [collected, pop]);

  return (
    <View style={[styles.row, { top: topInset + 8 }]} pointerEvents="box-none">
      {/* Level badge */}
      <View style={styles.pill}>
        <Text style={styles.pillText}>LV {level}</Text>
        <Text style={styles.pillSub} numberOfLines={1}>
          {levelName}
        </Text>
      </View>

      {/* Noodle counter (springs when it increases) */}
      <Animated.View style={[styles.pill, { transform: [{ scale: pop }] }]}>
        <NoodleBowl size={22} steam={false} shine={false} />
        <Text style={[styles.pillText, collected >= required && { color: COLORS.green }]}>
          {' '}
          {collected}/{required}
        </Text>
      </Animated.View>

      {/* Lives */}
      <View style={styles.pill}>
        {Array.from({ length: MAX_LIVES }).map((_, i) => (
          <View key={i} style={{ marginHorizontal: 1.5 }}>
            <Heart filled={i < lives} size={16} />
          </View>
        ))}
      </View>

      {/* Pause */}
      <Pressable style={[styles.pill, styles.pauseBtn]} onPress={onPause} hitSlop={10}>
        <View style={styles.pauseBar} />
        <View style={styles.pauseBar} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    position: 'absolute',
    left: 10,
    right: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 243, 224, 0.94)',
    borderWidth: 2.5,
    borderColor: COLORS.soy,
    borderRadius: RADII.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
    shadowColor: COLORS.soy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 0,
    elevation: 3,
  },
  pillText: { color: COLORS.soy, fontWeight: '800', fontSize: 15 },
  pillSub: { color: COLORS.soy, fontSize: 10, marginLeft: 5, opacity: 0.7, maxWidth: 72 },
  pauseBtn: { paddingHorizontal: 13, paddingVertical: 9, gap: 3.5 },
  pauseBar: { width: 4, height: 14, borderRadius: 2, backgroundColor: COLORS.soy },
});

export default React.memo(HUD);
