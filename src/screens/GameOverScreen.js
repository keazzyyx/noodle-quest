/**
 * GameOverScreen.js
 * Shown when the player runs out of lives. Offers a retry of the current
 * level (with fresh lives) or a return to the title screen.
 */
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';
import BigButton from '../components/BigButton';
import BlobEnemy from '../components/sprites/BlobEnemy';

export default function GameOverScreen({ level, onRetry, onMenu }) {
  return (
    <View style={styles.root}>
      <View style={{ transform: [{ scale: 2.2 }], marginBottom: 40 }}>
        <BlobEnemy facing={1} />
      </View>

      <Text style={styles.title}>NOODLED!</Text>
      <Text style={styles.text}>
        The Broth Blobs got the best of you on Level {level}.{'\n'}Don't let the ramen get cold!
      </Text>

      <BigButton label="RETRY LEVEL" onPress={onRetry} />
      <BigButton label="MENU" onPress={onMenu} color={COLORS.soy} small />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#3A2220',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 26,
  },
  title: { fontSize: 46, fontWeight: '900', color: COLORS.danger, letterSpacing: 3 },
  text: {
    fontSize: 16,
    lineHeight: 24,
    color: COLORS.cream,
    textAlign: 'center',
    marginVertical: 18,
    opacity: 0.85,
  },
});
