/**
 * VictoryScreen.js
 * Shown after beating all five levels: falling confetti, the hero, and the
 * total noodle-bowl haul. One button restarts the adventure.
 */
import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing, useWindowDimensions } from 'react-native';
import { COLORS } from '../constants/theme';
import BigButton from '../components/BigButton';
import NoodleHero from '../components/sprites/NoodleHero';
import NoodleBowl from '../components/sprites/NoodleBowl';

const CONFETTI_COLORS = [COLORS.broth, COLORS.noodle, COLORS.green, COLORS.pink, COLORS.blue];

// One infinitely-falling confetti chip with a random column and speed.
function Confetti({ index, screenH }) {
  const fall = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(fall, {
        toValue: 1,
        duration: 2600 + (index % 5) * 500,
        delay: index * 180,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    loop.start();
    return () => loop.stop();
  }, [fall, index]);

  const translateY = fall.interpolate({ inputRange: [0, 1], outputRange: [-40, screenH + 40] });
  const rotate = fall.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${360 + index * 40}deg`] });

  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: `${(index * 7.3) % 100}%`,
        width: 12,
        height: 12,
        borderRadius: index % 2 ? 6 : 3,
        backgroundColor: CONFETTI_COLORS[index % CONFETTI_COLORS.length],
        transform: [{ translateY }, { rotate }],
      }}
    />
  );
}

export default function VictoryScreen({ totalNoodles, onPlayAgain }) {
  const { height: screenH } = useWindowDimensions();

  return (
    <View style={styles.root}>
      {Array.from({ length: 14 }).map((_, i) => (
        <Confetti key={i} index={i} screenH={screenH} />
      ))}

      <Text style={styles.title}>YOU DID IT!</Text>
      <View style={{ transform: [{ scale: 2 }], marginVertical: 30 }}>
        <NoodleHero facing={1} />
      </View>

      <View style={styles.statCard}>
        <NoodleBowl size={40} />
        <Text style={styles.statText}>
          {totalNoodles} noodle bowls rescued{'\n'}across all five lands!
        </Text>
      </View>

      <Text style={styles.text}>
        Grandpa Umami's shop is saved.{'\n'}Time for a well-earned slurp. 
      </Text>

      <BigButton label="PLAY AGAIN" onPress={onPlayAgain} color={COLORS.green} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFF0D4',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 26,
  },
  title: { fontSize: 44, fontWeight: '900', color: COLORS.broth, letterSpacing: 2 },
  statCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    backgroundColor: COLORS.white,
    borderWidth: 3,
    borderColor: COLORS.soy,
    borderRadius: 20,
    paddingVertical: 14,
    paddingHorizontal: 24,
  },
  statText: { fontSize: 15, fontWeight: '700', color: COLORS.soy, lineHeight: 22 },
  text: {
    fontSize: 15,
    lineHeight: 23,
    color: COLORS.soy,
    textAlign: 'center',
    marginVertical: 18,
    opacity: 0.8,
  },
});
