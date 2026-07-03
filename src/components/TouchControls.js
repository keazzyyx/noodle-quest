/**
 * TouchControls.js
 * On-screen controls: ◀ ▶ movement pad on the left, JUMP on the right.
 * Writes directly into a mutable `input` ref (no re-renders of the game)
 * so the game loop can poll it every frame — this keeps input latency
 * minimal.
 *
 * Multi-touch: React Native's responder system only lets ONE Pressable be
 * "pressed" at a time, so onPressIn alone never fires for a second finger
 * (e.g. tapping JUMP while holding ◀). Each button therefore also listens
 * to raw onTouchStart/onTouchEnd/onTouchCancel events, which fire per-view
 * for every finger independently. All handlers write the same boolean, so
 * duplicate events are harmless.
 *
 * Props:
 *  input        mutable ref object { leftHeld, rightHeld, jumpPressed, jumpQueued }
 *  bottomInset  safe-area padding for devices with home indicators
 */
import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';
import { CONTROLS_H } from '../constants/physics';

function ArrowIcon({ direction }) {
  // Triangle drawn with the border trick, pointing left or right.
  return (
    <View
      style={{
        width: 0,
        height: 0,
        borderTopWidth: 14,
        borderBottomWidth: 14,
        borderTopColor: 'transparent',
        borderBottomColor: 'transparent',
        ...(direction === 'left'
          ? { borderRightWidth: 20, borderRightColor: COLORS.soy }
          : { borderLeftWidth: 20, borderLeftColor: COLORS.soy }),
      }}
    />
  );
}

/**
 * A hold-to-activate button that works under multi-touch. Tracks its own
 * pressed state (Pressable's `pressed` style also misses second fingers,
 * for the same responder-lock reason).
 */
function GameButton({ input, name, style, children }) {
  const [active, setActive] = useState(false);

  const set = (down) => () => {
    input.current[name] = down;
    // Queue jumps on press so a tap just before landing still registers.
    if (name === 'jumpPressed' && down) input.current.jumpQueued = true;
    setActive(down);
  };

  return (
    <Pressable
      onPressIn={set(true)}
      onPressOut={set(false)}
      onTouchStart={set(true)}
      onTouchEnd={set(false)}
      onTouchCancel={set(false)}
      style={[style, active && styles.pressed]}
    >
      {children}
    </Pressable>
  );
}

function TouchControls({ input, bottomInset = 0 }) {
  return (
    <View style={[styles.root, { height: CONTROLS_H + bottomInset, paddingBottom: bottomInset + 18 }]} pointerEvents="box-none">
      {/* Movement pad */}
      <View style={styles.movePad} pointerEvents="box-none">
        <GameButton input={input} name="leftHeld" style={styles.moveBtn}>
          <ArrowIcon direction="left" />
        </GameButton>
        <GameButton input={input} name="rightHeld" style={styles.moveBtn}>
          <ArrowIcon direction="right" />
        </GameButton>
      </View>

      {/* Jump button */}
      <GameButton input={input} name="jumpPressed" style={styles.jumpBtn}>
        <Text style={styles.jumpText}>JUMP</Text>
      </GameButton>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
  },
  movePad: { flexDirection: 'row', gap: 14 },
  moveBtn: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: 'rgba(255, 243, 224, 0.9)',
    borderWidth: 3,
    borderColor: COLORS.soy,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.soy,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 0,
    elevation: 4,
  },
  jumpBtn: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: COLORS.broth,
    borderWidth: 3,
    borderColor: COLORS.soy,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.soy,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 0,
    elevation: 4,
  },
  jumpText: { color: COLORS.white, fontWeight: '900', fontSize: 17, letterSpacing: 1 },
  pressed: { opacity: 0.7, transform: [{ scale: 0.94 }] },
});

export default React.memo(TouchControls);
