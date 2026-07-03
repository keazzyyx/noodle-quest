/**
 * StoryScreen.js
 * Tap-through comic-style intro. Each tap advances a page; the last page
 * starts the game. Pages fade in for a soft storybook feel.
 */
import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, Animated } from 'react-native';
import { COLORS } from '../constants/theme';
import { STORY_PAGES } from '../data/levels';
import NoodleHero from '../components/sprites/NoodleHero';
import BlobEnemy from '../components/sprites/BlobEnemy';
import NoodleBowl from '../components/sprites/NoodleBowl';

export default function StoryScreen({ onDone }) {
  const [page, setPage] = useState(0);
  const fade = useRef(new Animated.Value(0)).current;

  // Fade the card in whenever the page changes.
  useEffect(() => {
    fade.setValue(0);
    Animated.timing(fade, { toValue: 1, duration: 350, useNativeDriver: true }).start();
  }, [page, fade]);

  const next = () => {
    if (page < STORY_PAGES.length - 1) setPage(page + 1);
    else onDone();
  };

  const current = STORY_PAGES[page];

  return (
    <Pressable style={styles.root} onPress={next}>
      {/* Little scene: hero, bowl, and (on page 2) the thieving blob */}
      <View style={styles.scene}>
        <View style={{ transform: [{ scale: 1.8 }] }}>
          <NoodleHero facing={1} />
        </View>
        <View style={{ transform: [{ scale: 1.5 }], marginHorizontal: 26 }}>
          <NoodleBowl size={40} />
        </View>
        {page === 1 && (
          <View style={{ transform: [{ scale: 1.8 }] }}>
            <BlobEnemy facing={-1} />
          </View>
        )}
      </View>

      <Animated.View style={[styles.card, { opacity: fade }]}>
        <Text style={styles.title}>{current.title}</Text>
        <Text style={styles.text}>{current.text}</Text>
      </Animated.View>

      {/* Page dots */}
      <View style={styles.dots}>
        {STORY_PAGES.map((_, i) => (
          <View key={i} style={[styles.dot, i === page && styles.dotActive]} />
        ))}
      </View>
      <Text style={styles.tap}>tap to continue ➤</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFE3C0',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 26,
  },
  scene: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 40,
    height: 90,
  },
  card: {
    backgroundColor: COLORS.cream,
    borderWidth: 3,
    borderColor: COLORS.soy,
    borderRadius: 22,
    padding: 24,
    width: '100%',
    maxWidth: 420,
  },
  title: { fontSize: 26, fontWeight: '900', color: COLORS.broth, marginBottom: 10 },
  text: { fontSize: 17, lineHeight: 26, color: COLORS.soy },
  dots: { flexDirection: 'row', gap: 8, marginTop: 26 },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: 'rgba(74,44,42,0.25)',
  },
  dotActive: { backgroundColor: COLORS.broth },
  tap: { marginTop: 16, color: COLORS.soy, opacity: 0.6, fontSize: 14, fontWeight: '600' },
});
