/**
 * BlobEnemy.js
 * A grumpy "Broth Blob" — the noodle-stealing enemy. Patrols platforms.
 *
 * Props:
 *  facing    1 or -1, flips the blob to face its walking direction
 *  wobble    0..1 walking phase, gives a jelly-like bounce
 *  paused    true while the blob idles at a patrol edge (it "looks around")
 *  dying     0..1 squash-out progress after being stomped (1 = gone)
 */
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { COLORS } from '../../constants/theme';
import { ENEMY_W, ENEMY_H } from '../../constants/physics';

function BlobEnemy({ facing = 1, wobble = 0, paused = false, dying = 0 }) {
  const squish = Math.sin(wobble * Math.PI * 2) * (paused ? 0.025 : 0.06);

  // Stomped: flatten into a pancake while fading out.
  const dieScaleY = 1 - dying * 0.75;
  const dieScaleX = 1 + dying * 0.5;

  // Pupils look toward the walking direction; drift around while paused.
  const pupilShift = paused ? Math.sin(wobble * Math.PI * 4) * 1.5 : 1.5;

  return (
    <View
      style={[
        styles.root,
        {
          opacity: 1 - dying * 0.8,
          transform: [
            { translateY: dying * ENEMY_H * 0.35 },
            { scaleX: (1 + squish) * dieScaleX * facing },
            { scaleY: (1 - squish) * dieScaleY },
          ],
        },
      ]}
    >
      <View style={styles.body}>
        {dying > 0 ? (
          // X-eyes when defeated
          <>
            <View style={[styles.xEye, { left: 6, transform: [{ rotate: '45deg' }] }]} />
            <View style={[styles.xEye, { left: 6, transform: [{ rotate: '-45deg' }] }]} />
            <View style={[styles.xEye, { right: 6, transform: [{ rotate: '45deg' }] }]} />
            <View style={[styles.xEye, { right: 6, transform: [{ rotate: '-45deg' }] }]} />
          </>
        ) : (
          <>
            {/* Angry eyebrows */}
            <View style={[styles.brow, { left: 5, transform: [{ rotate: '18deg' }] }]} />
            <View style={[styles.brow, { right: 5, transform: [{ rotate: '-18deg' }] }]} />
            {/* Eyes with tracking pupils */}
            <View style={[styles.eye, { left: 7 }]}>
              <View style={[styles.pupil, { transform: [{ translateX: pupilShift }] }]} />
            </View>
            <View style={[styles.eye, { right: 7 }]}>
              <View style={[styles.pupil, { transform: [{ translateX: pupilShift }] }]} />
            </View>
            {/* Frown */}
            <View style={styles.frown} />
          </>
        )}
        {/* Jelly highlight */}
        <View style={styles.highlight} />
      </View>
      {/* Stubby feet */}
      <View style={[styles.foot, { left: 3 }]} />
      <View style={[styles.foot, { right: 3 }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { width: ENEMY_W, height: ENEMY_H },
  body: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 4,
    backgroundColor: COLORS.purple,
    borderTopLeftRadius: 17,
    borderTopRightRadius: 17,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    borderWidth: 2.5,
    borderColor: COLORS.soy,
    overflow: 'hidden',
  },
  highlight: {
    position: 'absolute',
    top: 3,
    left: 4,
    width: 8,
    height: 4,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
  brow: {
    position: 'absolute',
    top: 6,
    width: 9,
    height: 3,
    borderRadius: 2,
    backgroundColor: COLORS.soy,
  },
  eye: {
    position: 'absolute',
    top: 10,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.white,
    overflow: 'hidden',
  },
  pupil: {
    position: 'absolute',
    top: 1.5,
    left: 1,
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: COLORS.soy,
  },
  xEye: {
    position: 'absolute',
    top: 12,
    width: 8,
    height: 2.5,
    borderRadius: 1,
    backgroundColor: COLORS.soy,
  },
  frown: {
    position: 'absolute',
    top: 18,
    alignSelf: 'center',
    width: 10,
    height: 4,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    backgroundColor: COLORS.soy,
  },
  foot: {
    position: 'absolute',
    bottom: 0,
    width: 9,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.purpleDark,
    borderWidth: 1.5,
    borderColor: COLORS.soy,
  },
});

export default React.memo(BlobEnemy);
