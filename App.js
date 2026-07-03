/**
 * App.js — Noodle Quest
 * Top-level screen state machine. Flow:
 *
 *   start → story → game(1) → minigame → game(2) → … → game(5) → victory
 *                      ↓ (out of lives)
 *                   gameover → retry current level / back to menu
 *
 * All persistent run state (lives, level, bonuses, total score) lives here;
 * each screen is a dumb component that reports back via callbacks. Screens
 * crossfade into each other via <FadeSwitch>.
 */
import React, { useEffect, useRef, useState } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { LEVELS } from './src/data/levels';
import { START_LIVES, MAX_LIVES } from './src/constants/physics';
import { loadSettings, recordBest } from './src/utils/settings';
import { initAudio, startMusic } from './src/utils/sound';
import StartScreen from './src/screens/StartScreen';
import StoryScreen from './src/screens/StoryScreen';
import GameScreen from './src/screens/GameScreen';
import MinigameScreen from './src/screens/MinigameScreen';
import GameOverScreen from './src/screens/GameOverScreen';
import VictoryScreen from './src/screens/VictoryScreen';

/**
 * Crossfades between screens: when `screenKey` changes, the old subtree is
 * kept mounted for a beat and faded out on top while the new one fades in.
 */
function FadeSwitch({ screenKey, children }) {
  const prevKey = useRef(screenKey);
  const prevChildren = useRef(children);
  const [outgoing, setOutgoing] = useState(null);
  const inFade = useRef(new Animated.Value(1)).current;
  const outFade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (prevKey.current !== screenKey) {
      prevKey.current = screenKey;
      setOutgoing(prevChildren.current);
      outFade.setValue(1);
      inFade.setValue(0);
      Animated.parallel([
        Animated.timing(outFade, { toValue: 0, duration: 200, useNativeDriver: true }),
        Animated.timing(inFade, { toValue: 1, duration: 280, useNativeDriver: true }),
      ]).start(() => setOutgoing(null));
    }
    prevChildren.current = children;
  });

  return (
    <View style={{ flex: 1 }}>
      <Animated.View style={{ flex: 1, opacity: inFade }}>{children}</Animated.View>
      {outgoing != null && (
        <Animated.View style={[StyleSheet.absoluteFill, { opacity: outFade }]} pointerEvents="none">
          {outgoing}
        </Animated.View>
      )}
    </View>
  );
}

export default function App() {
  const [screen, setScreen] = useState('start');
  const [levelIndex, setLevelIndex] = useState(0);
  const [lives, setLives] = useState(START_LIVES);
  const [bonusNoodles, setBonusNoodles] = useState(0); // minigame reward
  const [totalNoodles, setTotalNoodles] = useState(0); // lifetime score for victory screen
  const [runId, setRunId] = useState(0); // bumping remounts GameScreen for retries

  // Load persisted settings, warm up the audio engine, start the music.
  useEffect(() => {
    (async () => {
      await loadSettings();
      await initAudio();
      startMusic();
    })();
  }, []);

  // The game loop reads lives synchronously, so mirror them in a ref.
  const livesRef = useRef(START_LIVES);
  const updateLives = (n) => {
    livesRef.current = n;
    setLives(n);
  };

  const resetRun = () => {
    setLevelIndex(0);
    updateLives(START_LIVES);
    setBonusNoodles(0);
    setTotalNoodles(0);
    setRunId((r) => r + 1);
  };

  // Called by the engine every time Noodle gets hurt. Returns remaining lives.
  const handleLoseLife = () => {
    const remaining = livesRef.current - 1;
    updateLives(remaining);
    if (remaining <= 0) setScreen('gameover');
    return remaining;
  };

  // Level cleared: bank the noodles, then minigame (or victory after level 5).
  const handleLevelComplete = (collected) => {
    const newTotal = totalNoodles + collected;
    setTotalNoodles(newTotal);
    recordBest(newTotal);
    setBonusNoodles(0);
    if (levelIndex >= LEVELS.length - 1) setScreen('victory');
    else setScreen('minigame');
  };

  // Minigame finished: apply the reward and move to the next level.
  const handleMinigameComplete = (result) => {
    if (result === 'perfect') updateLives(Math.min(livesRef.current + 1, MAX_LIVES));
    if (result === 'good') setBonusNoodles(3);
    setLevelIndex((i) => i + 1);
    setRunId((r) => r + 1);
    setScreen('game');
  };

  // Retry the level that killed us (also used by the pause menu's Restart).
  const handleRetry = () => {
    updateLives(START_LIVES);
    setBonusNoodles(0);
    setRunId((r) => r + 1);
    setScreen('game');
  };

  const quitToMenu = () => {
    resetRun();
    setScreen('start');
  };

  return (
    <View style={{ flex: 1 }}>
      <StatusBar style="dark" />

      <FadeSwitch screenKey={screen}>
        {screen === 'start' && <StartScreen onPlay={() => setScreen('story')} />}

        {screen === 'story' && <StoryScreen onDone={() => setScreen('game')} />}

        {screen === 'game' && (
          <GameScreen
            key={`${levelIndex}-${runId}`}
            level={LEVELS[levelIndex]}
            lives={lives}
            bonusNoodles={bonusNoodles}
            onLoseLife={handleLoseLife}
            onLevelComplete={handleLevelComplete}
            onQuit={quitToMenu}
            onRestart={handleRetry}
          />
        )}

        {screen === 'minigame' && (
          <MinigameScreen
            key={`mini-${levelIndex}`}
            nextLevel={LEVELS[levelIndex + 1].id}
            onComplete={handleMinigameComplete}
          />
        )}

        {screen === 'gameover' && (
          <GameOverScreen
            level={LEVELS[levelIndex].id}
            onRetry={handleRetry}
            onMenu={quitToMenu}
          />
        )}

        {screen === 'victory' && (
          <VictoryScreen totalNoodles={totalNoodles} onPlayAgain={quitToMenu} />
        )}
      </FadeSwitch>
    </View>
  );
}
