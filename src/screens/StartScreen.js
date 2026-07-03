/**
 * StartScreen.js
 * Polished title screen: springy animated logo, drifting clouds and hills,
 * the hero idling on a little platform, best score badge, PLAY button and
 * a settings card with sound/haptics toggles.
 */
import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, StyleSheet, Animated, Easing, useWindowDimensions } from 'react-native';
import { COLORS, CARD_SHADOW, RADII, SPACE } from '../constants/theme';
import BigButton from '../components/BigButton';
import NoodleBowl from '../components/sprites/NoodleBowl';
import NoodleHero from '../components/sprites/NoodleHero';
import { useSettings, setSetting } from '../utils/settings';
import { playSfx, onSoundToggled } from '../utils/sound';
import { haptic } from '../utils/haptics';

function DriftingCloud({ y, size, duration, delay, screenW }) {
  const x = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(x, { toValue: 1, duration, easing: Easing.linear, useNativeDriver: true }),
        Animated.timing(x, { toValue: 0, duration: 0, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [x, duration, delay]);

  return (
    <Animated.View
      style={{
        position: 'absolute',
        top: y,
        width: size,
        height: size * 0.34,
        borderRadius: size * 0.2,
        backgroundColor: 'rgba(255,255,255,0.8)',
        transform: [{ translateX: x.interpolate({ inputRange: [0, 1], outputRange: [-size, screenW + size] }) }],
      }}
    >
      <View
        style={{
          position: 'absolute',
          top: -size * 0.13,
          left: size * 0.25,
          width: size * 0.45,
          height: size * 0.3,
          borderRadius: size * 0.15,
          backgroundColor: 'rgba(255,255,255,0.8)',
        }}
      />
    </Animated.View>
  );
}

export default function StartScreen({ onPlay }) {
  const { width: screenW } = useWindowDimensions();
  const settings = useSettings();
  const [showSettings, setShowSettings] = useState(false);

  const bob = useRef(new Animated.Value(0)).current;
  const titleIn = useRef(new Animated.Value(0)).current;
  const heroT = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Logo bowl bobbing forever.
    Animated.loop(
      Animated.sequence([
        Animated.timing(bob, { toValue: 1, duration: 1100, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(bob, { toValue: 0, duration: 1100, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ])
    ).start();
    // Title springs in once.
    Animated.spring(titleIn, { toValue: 1, friction: 6, tension: 60, useNativeDriver: true }).start();
    // Hero idle wiggle.
    Animated.loop(
      Animated.sequence([
        Animated.timing(heroT, { toValue: 1, duration: 1600, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(heroT, { toValue: 0, duration: 1600, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ])
    ).start();
  }, [bob, titleIn, heroT]);

  const translateY = bob.interpolate({ inputRange: [0, 1], outputRange: [0, -14] });
  const logoTilt = bob.interpolate({ inputRange: [0, 1], outputRange: ['-3deg', '3deg'] });
  const heroBob = heroT.interpolate({ inputRange: [0, 1], outputRange: [0, -5] });

  return (
    <View style={styles.root}>
      {/* Sky band + drifting clouds */}
      <View style={styles.sky} />
      <DriftingCloud y={70} size={90} duration={26000} delay={0} screenW={screenW} />
      <DriftingCloud y={130} size={64} duration={34000} delay={6000} screenW={screenW} />
      <DriftingCloud y={40} size={52} duration={30000} delay={14000} screenW={screenW} />

      {/* Rolling hills */}
      <View style={[styles.hill, { left: -80, width: 320, height: 150, backgroundColor: '#FFD1A1' }]} />
      <View style={[styles.hill, { right: -100, width: 380, height: 190, backgroundColor: '#FFC98F' }]} />

      {/* Best score badge */}
      {settings.best > 0 && (
        <View style={[styles.bestBadge, { top: 58 }]}>
          <NoodleBowl size={20} steam={false} shine={false} />
          <Text style={styles.bestText}>  Best: {settings.best} bowls</Text>
        </View>
      )}

      <View style={styles.center}>
        {/* Animated logo */}
        <Animated.View style={{ transform: [{ translateY }, { rotate: logoTilt }], alignItems: 'center' }}>
          <NoodleBowl size={110} />
        </Animated.View>

        <Animated.View
          style={{
            alignItems: 'center',
            opacity: titleIn,
            transform: [
              { scale: titleIn.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) },
              { translateY: titleIn.interpolate({ inputRange: [0, 1], outputRange: [30, 0] }) },
            ],
          }}
        >
          <Text style={styles.title}>NOODLE</Text>
          <Text style={[styles.title, styles.titleAccent]}>QUEST</Text>
          <Text style={styles.tagline}>Slurp. Jump. Repeat.</Text>
        </Animated.View>

        {/* Hero idling on a mini platform */}
        <Animated.View style={[styles.heroRow, { transform: [{ translateY: heroBob }, { scale: 1.6 }] }]}>
          <NoodleHero facing={1} pose="idle" t={3} />
        </Animated.View>
        <View style={styles.heroPlatform} />

        <BigButton label="PLAY" onPress={onPlay} />

        {/* Settings + sound quick-toggle row */}
        <View style={styles.quickRow}>
          <Pressable
            style={[styles.quickBtn, !settings.sound && styles.quickBtnOff]}
            onPress={() => {
              const next = !settings.sound;
              setSetting('sound', next);
              onSoundToggled(next);
              if (next) playSfx('click');
            }}
            hitSlop={8}
          >
            <Text style={styles.quickIcon}>♪</Text>
          </Pressable>
          <Pressable
            style={styles.quickBtn}
            onPress={() => {
              playSfx('click');
              setShowSettings(true);
            }}
            hitSlop={8}
          >
            <Text style={styles.quickIcon}>⚙</Text>
          </Pressable>
        </View>

        <Text style={styles.hint}>◀ ▶ to run · JUMP to hop{'\n'}Collect bowls to unlock the door!</Text>
      </View>

      {/* Settings card */}
      {showSettings && (
        <View style={styles.settingsOverlay}>
          <View style={styles.settingsCard}>
            <Text style={styles.settingsTitle}>SETTINGS</Text>

            <Pressable
              style={[styles.settingRow, !settings.sound && styles.settingRowOff]}
              onPress={() => {
                const next = !settings.sound;
                setSetting('sound', next);
                onSoundToggled(next);
                if (next) playSfx('click');
              }}
            >
              <Text style={styles.settingLabel}>Sound & Music</Text>
              <Text style={styles.settingValue}>{settings.sound ? 'ON' : 'OFF'}</Text>
            </Pressable>

            <Pressable
              style={[styles.settingRow, !settings.haptics && styles.settingRowOff]}
              onPress={() => {
                setSetting('haptics', !settings.haptics);
                haptic.light();
              }}
            >
              <Text style={styles.settingLabel}>Vibration</Text>
              <Text style={styles.settingValue}>{settings.haptics ? 'ON' : 'OFF'}</Text>
            </Pressable>

            <Text style={styles.settingsBest}>
              Best run: {settings.best > 0 ? `${settings.best} noodle bowls` : 'no runs yet!'}
            </Text>

            <BigButton label="DONE" small onPress={() => setShowSettings(false)} />
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.cream,
  },
  sky: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 280,
    backgroundColor: '#FFE3C0',
  },
  hill: {
    position: 'absolute',
    bottom: -40,
    borderTopLeftRadius: 200,
    borderTopRightRadius: 200,
    opacity: 0.55,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACE.lg,
  },
  bestBadge: {
    position: 'absolute',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderWidth: 2.5,
    borderColor: COLORS.soy,
    borderRadius: RADII.pill,
    paddingHorizontal: 14,
    paddingVertical: 7,
    zIndex: 5,
    ...CARD_SHADOW,
  },
  bestText: { fontWeight: '800', color: COLORS.soy, fontSize: 14 },
  title: {
    fontSize: 56,
    fontWeight: '900',
    color: COLORS.soy,
    letterSpacing: 4,
    lineHeight: 60,
    marginTop: 6,
  },
  titleAccent: { color: COLORS.broth, marginTop: -8 },
  tagline: { fontSize: 15, color: COLORS.soySoft, marginTop: 4, marginBottom: 6 },
  heroRow: { marginTop: SPACE.md, zIndex: 2 },
  heroPlatform: {
    width: 110,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#C98A5B',
    borderWidth: 2.5,
    borderColor: COLORS.soy,
    marginTop: 14,
    marginBottom: SPACE.lg,
  },
  quickRow: { flexDirection: 'row', gap: SPACE.md, marginTop: SPACE.xs },
  quickBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.card,
    borderWidth: 2.5,
    borderColor: COLORS.soy,
    alignItems: 'center',
    justifyContent: 'center',
    ...CARD_SHADOW,
  },
  quickBtnOff: { opacity: 0.5 },
  quickIcon: { fontSize: 22, color: COLORS.soy, fontWeight: '700' },
  hint: {
    marginTop: SPACE.lg,
    textAlign: 'center',
    fontSize: 13,
    lineHeight: 20,
    color: COLORS.soySoft,
  },
  settingsOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  settingsCard: {
    backgroundColor: COLORS.card,
    borderWidth: 3,
    borderColor: COLORS.soy,
    borderRadius: RADII.lg,
    padding: SPACE.xl,
    alignItems: 'center',
    width: '84%',
    maxWidth: 360,
    ...CARD_SHADOW,
  },
  settingsTitle: { fontSize: 26, fontWeight: '900', color: COLORS.soy, letterSpacing: 2, marginBottom: SPACE.lg },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    alignSelf: 'stretch',
    backgroundColor: COLORS.green,
    borderWidth: 2.5,
    borderColor: COLORS.soy,
    borderRadius: RADII.md,
    paddingHorizontal: SPACE.lg,
    paddingVertical: 13,
    marginBottom: SPACE.md,
  },
  settingRowOff: { backgroundColor: 'rgba(74,44,42,0.15)' },
  settingLabel: { fontWeight: '800', color: COLORS.soy, fontSize: 16 },
  settingValue: { fontWeight: '900', color: COLORS.soy, fontSize: 16 },
  settingsBest: { color: COLORS.soySoft, fontSize: 13, marginVertical: SPACE.md },
});
