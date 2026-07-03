/**
 * MinigameScreen.js
 * "Noodle Break" — a between-levels tap minigame. The player taps the five
 * recipe steps in the correct order before the timer runs out:
 *   Boil Water → Add Noodles → Add Sauce → Add Toppings → Serve Bowl
 *
 * Results:
 *   'perfect' (no mistakes)  → +1 bonus life
 *   'good'    (with mistakes)→ +3 bonus noodles next level
 *   'fail'    (timed out)    → no bonus
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, Animated } from 'react-native';
import { COLORS } from '../constants/theme';
import { RECIPE_STEPS } from '../data/levels';
import BigButton from '../components/BigButton';
import NoodleBowl from '../components/sprites/NoodleBowl';

const TOTAL_TIME = 12; // seconds to finish the recipe
const WRONG_PENALTY = 1.5; // seconds lost per wrong tap

// Small shape-drawn icon for each recipe step.
function StepIcon({ step, size = 44 }) {
  const s = size / 44;
  switch (step) {
    case 'boil': // grey pot with steam
      return (
        <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'flex-end' }}>
          <View style={{ position: 'absolute', top: 0, left: size * 0.3, width: 4 * s, height: 10 * s, borderRadius: 2, backgroundColor: '#B8D8E8' }} />
          <View style={{ position: 'absolute', top: 2 * s, right: size * 0.3, width: 4 * s, height: 8 * s, borderRadius: 2, backgroundColor: '#B8D8E8' }} />
          <View style={{ width: 36 * s, height: 24 * s, borderRadius: 6 * s, backgroundColor: '#9AA7B0', borderWidth: 2, borderColor: COLORS.soy }}>
            <View style={{ height: 7 * s, backgroundColor: COLORS.blue, borderTopLeftRadius: 4 * s, borderTopRightRadius: 4 * s }} />
          </View>
        </View>
      );
    case 'noodles': // bundle of yellow strands
      return (
        <View style={{ width: size, height: size, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 3 * s }}>
          {[14, 20, 16, 20, 14].map((h, i) => (
            <View key={i} style={{ width: 5 * s, height: h * 1.6 * s, borderRadius: 3 * s, backgroundColor: COLORS.noodle, borderWidth: 1.5, borderColor: COLORS.soy }} />
          ))}
        </View>
      );
    case 'sauce': // red sauce bottle
      return (
        <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'flex-end' }}>
          <View style={{ width: 8 * s, height: 10 * s, backgroundColor: COLORS.soy, borderTopLeftRadius: 2, borderTopRightRadius: 2 }} />
          <View style={{ width: 22 * s, height: 26 * s, borderRadius: 6 * s, backgroundColor: COLORS.danger, borderWidth: 2, borderColor: COLORS.soy }}>
            <View style={{ margin: 3 * s, height: 8 * s, borderRadius: 2, backgroundColor: COLORS.white, opacity: 0.85 }} />
          </View>
        </View>
      );
    case 'toppings': // egg half + scallion bits
      return (
        <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: 26 * s, height: 26 * s, borderRadius: 13 * s, backgroundColor: COLORS.white, borderWidth: 2, borderColor: COLORS.soy, alignItems: 'center', justifyContent: 'center' }}>
            <View style={{ width: 12 * s, height: 12 * s, borderRadius: 6 * s, backgroundColor: COLORS.noodle }} />
          </View>
          <View style={{ position: 'absolute', top: 3 * s, right: 3 * s, width: 8 * s, height: 8 * s, borderRadius: 2, backgroundColor: COLORS.green, borderWidth: 1.5, borderColor: COLORS.soy }} />
          <View style={{ position: 'absolute', bottom: 3 * s, left: 3 * s, width: 8 * s, height: 8 * s, borderRadius: 2, backgroundColor: COLORS.green, borderWidth: 1.5, borderColor: COLORS.soy }} />
        </View>
      );
    case 'serve': // the finished bowl
    default:
      return <NoodleBowl size={34 * s} />;
  }
}

// Deterministic-ish shuffle for the button grid.
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function MinigameScreen({ nextLevel, onComplete }) {
  const [stepIndex, setStepIndex] = useState(0); // how many steps are done
  const [mistakes, setMistakes] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TOTAL_TIME);
  const [result, setResult] = useState(null); // 'perfect' | 'good' | 'fail'
  const shakeX = useRef(new Animated.Value(0)).current;
  const buttons = useMemo(() => shuffle(RECIPE_STEPS), []);

  // Countdown timer — stops once there's a result.
  useEffect(() => {
    if (result) return;
    const id = setInterval(() => {
      setTimeLeft((t) => {
        const nt = t - 0.1;
        if (nt <= 0) {
          setResult('fail');
          return 0;
        }
        return nt;
      });
    }, 100);
    return () => clearInterval(id);
  }, [result]);

  const wrongShake = () => {
    Animated.sequence(
      [10, -10, 7, -7, 0].map((v) =>
        Animated.timing(shakeX, { toValue: v, duration: 45, useNativeDriver: true })
      )
    ).start();
  };

  const tap = (key) => {
    if (result) return;
    if (key === RECIPE_STEPS[stepIndex].key) {
      const next = stepIndex + 1;
      setStepIndex(next);
      if (next === RECIPE_STEPS.length) {
        setResult(mistakes === 0 ? 'perfect' : 'good');
      }
    } else {
      setMistakes((m) => m + 1);
      setTimeLeft((t) => Math.max(0.1, t - WRONG_PENALTY));
      wrongShake();
    }
  };

  // Pot visual progresses with each completed step.
  const hasWater = stepIndex >= 1;
  const hasNoodles = stepIndex >= 2;
  const hasSauce = stepIndex >= 3;
  const hasToppings = stepIndex >= 4;
  const served = stepIndex >= 5;

  return (
    <View style={styles.root}>
      <Text style={styles.title}>Noodle Break!</Text>
      <Text style={styles.subtitle}>
        Cook a bowl in order before time runs out — a perfect bowl earns a bonus life!
      </Text>

      {/* Timer bar */}
      <View style={styles.timerTrack}>
        <View
          style={[
            styles.timerFill,
            {
              width: `${(timeLeft / TOTAL_TIME) * 100}%`,
              backgroundColor: timeLeft < 4 ? COLORS.danger : COLORS.green,
            },
          ]}
        />
      </View>

      {/* Recipe checklist */}
      <View style={styles.checklist}>
        {RECIPE_STEPS.map((st, i) => (
          <View key={st.key} style={[styles.checkItem, i < stepIndex && styles.checkDone, i === stepIndex && !result && styles.checkActive]}>
            <Text style={[styles.checkText, i < stepIndex && { color: COLORS.white }]}>
              {i < stepIndex ? '✓' : i + 1}
            </Text>
          </View>
        ))}
      </View>

      {/* The cooking pot / served bowl */}
      <View style={styles.potArea}>
        {served ? (
          <NoodleBowl size={90} />
        ) : (
          <View style={styles.pot}>
            {hasWater && <View style={[styles.potLiquid, { backgroundColor: hasSauce ? COLORS.broth : COLORS.blue }]} />}
            {hasNoodles && (
              <View style={styles.potNoodles}>
                {[0, 1, 2, 3].map((i) => (
                  <View key={i} style={styles.potStrand} />
                ))}
              </View>
            )}
            {hasToppings && (
              <>
                <View style={styles.potEgg} />
                <View style={styles.potScallion} />
              </>
            )}
          </View>
        )}
      </View>

      {/* Ingredient buttons (shuffled) */}
      {!result && (
        <Animated.View style={[styles.grid, { transform: [{ translateX: shakeX }] }]}>
          {buttons.map((st) => {
            const done = RECIPE_STEPS.findIndex((r) => r.key === st.key) < stepIndex;
            return (
              <Pressable
                key={st.key}
                onPress={() => tap(st.key)}
                disabled={done}
                style={({ pressed }) => [styles.ingBtn, done && styles.ingDone, pressed && { transform: [{ scale: 0.94 }] }]}
              >
                <StepIcon step={st.key} />
                <Text style={styles.ingLabel}>{st.label}</Text>
              </Pressable>
            );
          })}
        </Animated.View>
      )}

      {/* Result panel */}
      {result && (
        <View style={styles.resultCard}>
          <Text style={styles.resultTitle}>
            {result === 'perfect' ? 'Perfect Bowl!' : result === 'good' ? 'Tasty Bowl!' : 'The broth got cold…'}
          </Text>
          <Text style={styles.resultText}>
            {result === 'perfect'
              ? '+1 bonus life! Grandpa Umami would be proud.'
              : result === 'good'
              ? '+3 bonus noodles for the next level!'
              : 'No bonus this time. On to the next land!'}
          </Text>
          <BigButton label={`LEVEL ${nextLevel} ➤`} onPress={() => onComplete(result)} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.cream,
    alignItems: 'center',
    paddingTop: 70,
    paddingHorizontal: 22,
  },
  title: { fontSize: 34, fontWeight: '900', color: COLORS.broth },
  subtitle: { fontSize: 13, color: COLORS.soy, opacity: 0.75, textAlign: 'center', marginTop: 6, marginBottom: 14 },
  timerTrack: {
    width: '100%',
    height: 16,
    borderRadius: 8,
    borderWidth: 2.5,
    borderColor: COLORS.soy,
    backgroundColor: 'rgba(74,44,42,0.1)',
    overflow: 'hidden',
  },
  timerFill: { height: '100%' },
  checklist: { flexDirection: 'row', gap: 10, marginTop: 14 },
  checkItem: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2.5,
    borderColor: COLORS.soy,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkDone: { backgroundColor: COLORS.green },
  checkActive: { backgroundColor: COLORS.noodle },
  checkText: { fontWeight: '900', color: COLORS.soy, fontSize: 15 },
  potArea: { height: 120, alignItems: 'center', justifyContent: 'center', marginVertical: 8 },
  pot: {
    width: 110,
    height: 74,
    borderRadius: 14,
    backgroundColor: '#9AA7B0',
    borderWidth: 3,
    borderColor: COLORS.soy,
    overflow: 'hidden',
  },
  potLiquid: { position: 'absolute', top: 8, left: 6, right: 6, bottom: 6, borderRadius: 8 },
  potNoodles: {
    position: 'absolute',
    top: 14,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-evenly',
  },
  potStrand: { width: 8, height: 26, borderRadius: 4, backgroundColor: COLORS.noodle, borderWidth: 1.5, borderColor: COLORS.soy },
  potEgg: {
    position: 'absolute',
    top: 18,
    left: 14,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.soy,
  },
  potScallion: {
    position: 'absolute',
    top: 22,
    right: 16,
    width: 12,
    height: 12,
    borderRadius: 3,
    backgroundColor: COLORS.green,
    borderWidth: 1.5,
    borderColor: COLORS.soy,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
    marginTop: 4,
  },
  ingBtn: {
    width: 104,
    height: 104,
    borderRadius: 18,
    borderWidth: 3,
    borderColor: COLORS.soy,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  ingDone: { opacity: 0.35 },
  ingLabel: { fontSize: 12, fontWeight: '800', color: COLORS.soy },
  resultCard: {
    marginTop: 10,
    backgroundColor: COLORS.white,
    borderWidth: 3,
    borderColor: COLORS.soy,
    borderRadius: 22,
    padding: 22,
    alignItems: 'center',
    width: '100%',
    maxWidth: 400,
  },
  resultTitle: { fontSize: 26, fontWeight: '900', color: COLORS.broth },
  resultText: { fontSize: 15, color: COLORS.soy, textAlign: 'center', marginVertical: 10 },
});
