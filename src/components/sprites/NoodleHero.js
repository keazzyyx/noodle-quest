/**
 * NoodleHero.js
 * The playable hero — a cute little noodle chef with a puffy chef hat,
 * noodle hair, a ramen-red apron and waddling feet. Drawn entirely with
 * styled Views and animated procedurally from engine state every frame.
 *
 * Props:
 *  facing   1 (right) or -1 (left) — flips the sprite horizontally
 *  squash   -1..1  negative = stretched (jumping), positive = squashed (landing)
 *  runPhase 0..1   drives leg/arm swing while running
 *  pose     'idle' | 'run' | 'jump' | 'fall' — picks face + limb positions
 *  t        world time in seconds, drives idle breathing / blinking
 *  blink    boolean — flashes the sprite during invincibility frames
 */
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { COLORS } from '../../constants/theme';
import { PLAYER_W, PLAYER_H } from '../../constants/physics';

function NoodleHero({ facing = 1, squash = 0, runPhase = 0, pose = 'idle', t = 0, blink = false }) {
  // Squash & stretch keeps volume roughly constant for a bouncy cartoon feel.
  let scaleY = 1 - squash * 0.22;
  let scaleX = 1 + squash * 0.22;
  // Gentle breathing while standing still.
  if (pose === 'idle') {
    const breathe = Math.sin(t * 2.4) * 0.02;
    scaleY += breathe;
    scaleX -= breathe;
  }

  const swing = Math.sin(runPhase * Math.PI * 2); // -1..1 leg/arm cycle
  const legLift = pose === 'run' ? swing * 3.5 : 0;

  // Eyes blink for a few frames every ~3 seconds (skipped mid-air).
  const eyesClosed = pose !== 'jump' && pose !== 'fall' && (t % 3.3) > 3.16;

  // Arms: down at sides idling, pumping while running, up when airborne.
  const armAngle =
    pose === 'jump' ? -130 : pose === 'fall' ? -100 : pose === 'run' ? swing * 35 : Math.sin(t * 2.4) * 6;

  // Mouth: open "o" while airborne, happy smile otherwise.
  const airborne = pose === 'jump' || pose === 'fall';

  return (
    <View
      style={[
        styles.root,
        {
          opacity: blink ? 0.35 : 1,
          transform: [{ scaleX: scaleX * facing }, { scaleY }],
        },
      ]}
    >
      {/* Noodle hair poking out under the hat */}
      <View style={[styles.noodleHair, { left: 2, transform: [{ rotate: '-26deg' }] }]} />
      <View style={[styles.noodleHair, { right: 2, transform: [{ rotate: '26deg' }] }]} />

      {/* Chef hat: puffy top + band */}
      <View style={styles.hatPuff} />
      <View style={[styles.hatPuffSide, { left: 1 }]} />
      <View style={[styles.hatPuffSide, { right: 1 }]} />
      <View style={styles.hatBand} />

      {/* Arms (behind body edges) */}
      <View style={[styles.arm, { left: -4, transform: [{ rotate: `${-armAngle}deg` }] }]} />
      <View style={[styles.arm, { right: -4, transform: [{ rotate: `${armAngle}deg` }] }]} />

      {/* Body */}
      <View style={styles.body}>
        {/* Face */}
        {eyesClosed ? (
          <>
            <View style={[styles.eyeClosed, { left: 6 }]} />
            <View style={[styles.eyeClosed, { right: 6 }]} />
          </>
        ) : (
          <>
            <View style={[styles.eye, { left: 7 }]}>
              <View style={styles.eyeShine} />
            </View>
            <View style={[styles.eye, { right: 7 }]}>
              <View style={styles.eyeShine} />
            </View>
          </>
        )}
        <View style={[styles.blush, { left: 3 }]} />
        <View style={[styles.blush, { right: 3 }]} />
        {airborne ? <View style={styles.mouthO} /> : <View style={styles.mouth} />}

        {/* Ramen-red apron with a little pocket */}
        <View style={styles.apron}>
          <View style={styles.apronPocket} />
        </View>
      </View>

      {/* Waddling feet */}
      <View style={[styles.foot, { left: 4, bottom: 0, transform: [{ translateY: -Math.max(0, legLift) }] }]} />
      <View style={[styles.foot, { right: 4, bottom: 0, transform: [{ translateY: -Math.max(0, -legLift) }] }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { width: PLAYER_W, height: PLAYER_H },
  noodleHair: {
    position: 'absolute',
    top: -3,
    width: 5,
    height: 11,
    borderRadius: 3,
    backgroundColor: COLORS.noodle,
    borderWidth: 1.5,
    borderColor: COLORS.soy,
  },
  hatPuff: {
    position: 'absolute',
    top: -13,
    left: 7,
    width: 20,
    height: 13,
    borderRadius: 8,
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.soy,
    zIndex: 2,
  },
  hatPuffSide: {
    position: 'absolute',
    top: -8,
    width: 11,
    height: 10,
    borderRadius: 6,
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.soy,
    zIndex: 1,
  },
  hatBand: {
    position: 'absolute',
    top: -3,
    left: 4,
    right: 4,
    height: 7,
    borderRadius: 3,
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.soy,
    zIndex: 3,
  },
  arm: {
    position: 'absolute',
    top: 20,
    width: 8,
    height: 13,
    borderRadius: 5,
    backgroundColor: COLORS.soft,
    borderWidth: 1.5,
    borderColor: COLORS.soy,
  },
  body: {
    position: 'absolute',
    top: 3,
    left: 0,
    right: 0,
    bottom: 5,
    backgroundColor: COLORS.soft,
    borderRadius: 13,
    borderWidth: 2.5,
    borderColor: COLORS.soy,
    overflow: 'hidden',
  },
  eye: {
    position: 'absolute',
    top: 12,
    width: 6,
    height: 8,
    borderRadius: 3,
    backgroundColor: COLORS.soy,
  },
  eyeShine: {
    position: 'absolute',
    top: 1,
    left: 1,
    width: 2,
    height: 2,
    borderRadius: 1,
    backgroundColor: COLORS.white,
  },
  eyeClosed: {
    position: 'absolute',
    top: 16,
    width: 7,
    height: 2,
    borderRadius: 1,
    backgroundColor: COLORS.soy,
  },
  blush: {
    position: 'absolute',
    top: 19,
    width: 6,
    height: 4,
    borderRadius: 3,
    backgroundColor: COLORS.pink,
    opacity: 0.85,
  },
  mouth: {
    position: 'absolute',
    top: 21,
    alignSelf: 'center',
    width: 9,
    height: 5,
    borderBottomLeftRadius: 5,
    borderBottomRightRadius: 5,
    backgroundColor: COLORS.soy,
  },
  mouthO: {
    position: 'absolute',
    top: 20,
    alignSelf: 'center',
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.soy,
  },
  apron: {
    position: 'absolute',
    left: 3,
    right: 3,
    bottom: -1,
    height: 12,
    borderTopLeftRadius: 7,
    borderTopRightRadius: 7,
    backgroundColor: COLORS.broth,
    borderWidth: 1.5,
    borderColor: COLORS.soy,
    alignItems: 'center',
  },
  apronPocket: {
    marginTop: 3,
    width: 8,
    height: 5,
    borderRadius: 2,
    backgroundColor: COLORS.noodle,
    borderWidth: 1,
    borderColor: COLORS.soy,
  },
  foot: {
    position: 'absolute',
    width: 11,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.soy,
  },
});

export default React.memo(NoodleHero);
