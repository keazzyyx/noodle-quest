/**
 * GameScreen.js
 * The heart of Noodle Quest: a fixed-timestep-ish platformer engine driven
 * by requestAnimationFrame. All simulation state lives in a mutable ref
 * (fast, no per-frame allocations of React state), and a frame counter
 * state triggers re-renders so React paints the latest positions.
 *
 * Engine features: gravity, run/jump with coyote time + jump buffering +
 * variable jump height, AABB collision vs. static & moving platforms
 * (with platform "carry"), patrolling enemies with edge-pausing AI and
 * stomp mechanics, spikes, bottomless pits, collectible bowls, checkpoints,
 * an unlockable exit door, particles, screen shake, camera look-ahead,
 * sound effects, haptics, and a pause menu.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, Pressable, StyleSheet, useWindowDimensions } from 'react-native';
import { COLORS, CARD_SHADOW, RADII, SPACE } from '../constants/theme';
import {
  GAME_H,
  GROUND_Y,
  PLAYER_W,
  PLAYER_H,
  GRAVITY,
  MOVE_SPEED,
  JUMP_VELOCITY,
  MAX_FALL,
  COYOTE_TIME,
  JUMP_BUFFER,
  LOW_JUMP_GRAVITY_MULT,
  APEX_GRAVITY_MULT,
  APEX_THRESHOLD,
  ACCEL_GROUND,
  DECEL_GROUND,
  ACCEL_AIR,
  DECEL_AIR,
  TURN_BOOST,
  SQUASH_MIN_VY,
  SQUASH_MAX_VY,
  STOMP_BOUNCE,
  IFRAMES,
  FALL_LIMIT,
  ENEMY_W,
  ENEMY_H,
  ENEMY_EDGE_PAUSE,
  ENEMY_DEATH_TIME,
  BOWL_W,
  BOWL_H,
  DOOR_W,
  DOOR_H,
  SPIKE_H,
  CHECKPOINT_W,
  CONTROLS_H,
  SHAKE_LAND,
  SHAKE_COLLECT,
  SHAKE_STOMP,
  SHAKE_HURT,
  CAMERA_LOOKAHEAD,
  MAX_PARTICLES,
} from '../constants/physics';
import { getTopInset, getBottomInset } from '../utils/insets';
import { playSfx, onSoundToggled } from '../utils/sound';
import { haptic } from '../utils/haptics';
import { useSettings, setSetting } from '../utils/settings';
import HUD from '../components/HUD';
import TouchControls from '../components/TouchControls';
import BigButton from '../components/BigButton';
import NoodleHero from '../components/sprites/NoodleHero';
import NoodleBowl from '../components/sprites/NoodleBowl';
import BlobEnemy from '../components/sprites/BlobEnemy';
import ExitDoor from '../components/sprites/ExitDoor';
import SpikeStrip from '../components/sprites/SpikeStrip';
import Checkpoint from '../components/sprites/Checkpoint';

// Simple AABB overlap test.
const overlap = (ax, ay, aw, ah, bx, by, bw, bh) =>
  ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;

export default function GameScreen({
  level,
  lives,
  bonusNoodles = 0,
  onLoseLife,
  onLevelComplete,
  onQuit,
  onRestart,
}) {
  const { width: screenW, height: screenH } = useWindowDimensions();
  const topInset = getTopInset();
  const bottomInset = getBottomInset();
  const settingsSnap = useSettings();

  // The world canvas is bottom-aligned just above the touch controls.
  const worldTop = screenH - bottomInset - CONTROLS_H - GAME_H;

  // ---- Mutable engine state -------------------------------------------
  const input = useRef({ leftHeld: false, rightHeld: false, jumpPressed: false, jumpQueued: false });
  const stateRef = useRef(null);
  const [, setFrame] = useState(0); // bumping this repaints the world
  const [doorUnlocked, setDoorUnlocked] = useState(bonusNoodles >= level.required);
  const doorUnlockedRef = useRef(doorUnlocked);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);

  const setPausedBoth = (v) => {
    pausedRef.current = v;
    setPaused(v);
  };

  // Build a fresh simulation state for this level.
  const makeState = () => ({
    t: 0,
    // Player
    x: level.playerStart.x,
    y: level.playerStart.y,
    vx: 0,
    vy: 0,
    facing: 1,
    grounded: false,
    groundId: null,
    coyote: 0,
    jumpBuffer: 0,
    runPhase: 0,
    landSquash: 0, // >0 briefly after landing for squash animation
    iframes: 0,
    // Game feel
    particles: [],
    shake: 0,
    look: 0, // camera look-ahead offset
    hurtFlash: 0,
    // Progress
    respawn: { ...level.playerStart },
    checkpoints: (level.checkpoints || []).map((c) => ({ ...c, active: false })),
    collected: bonusNoodles,
    finished: false,
    finishT: 0,
    toast: null,
    toastUntil: 0,
    doorCooldown: 0,
    // Entities (copied so the level data stays pristine)
    enemies: level.enemies.map((e, i) => ({
      ...e,
      dir: 1,
      alive: true,
      phase: Math.random(),
      pauseT: 0,
      dying: 0,
      // Slight per-blob speed variance so groups don't march in lockstep.
      speed: e.speed * (0.92 + ((i * 37) % 10) * 0.016),
    })),
    bowls: level.noodles.map((n) => ({ ...n, taken: false })),
    movers: level.movingPlatforms.map((m) => ({ ...m, curX: m.x, curY: m.y, dx: 0, dy: 0 })),
    camX: 0,
  });

  // ---- Particles --------------------------------------------------------
  const spawnParticles = (s, x, y, opts = {}) => {
    const {
      count = 8,
      colors = [COLORS.noodle, COLORS.broth, COLORS.white],
      speed = 130,
      up = -60,
      life = 0.55,
      size = 5,
      gravity = 420,
      text = null,
    } = opts;
    if (text) {
      s.particles.push({ x, y, vx: 0, vy: -55, life: 0.8, maxLife: 0.8, size: 0, text, gravity: 0 });
    }
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + Math.random() * 0.7;
      const spd = speed * (0.4 + Math.random() * 0.6);
      s.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd * 0.7 + up,
        life: life * (0.6 + Math.random() * 0.4),
        maxLife: life,
        size: size * (0.6 + Math.random() * 0.8),
        color: colors[i % colors.length],
        gravity,
      });
    }
    if (s.particles.length > MAX_PARTICLES) {
      s.particles.splice(0, s.particles.length - MAX_PARTICLES);
    }
  };

  const dustPuff = (s, count = 4) => {
    spawnParticles(s, s.x + PLAYER_W / 2, s.y + PLAYER_H - 2, {
      count,
      colors: ['rgba(74,44,42,0.35)', 'rgba(255,255,255,0.6)'],
      speed: 55,
      up: -35,
      life: 0.4,
      size: 5,
      gravity: 120,
    });
  };

  // ---- One simulation step --------------------------------------------
  const step = (dt) => {
    const s = stateRef.current;
    const inp = input.current;
    s.t += dt;

    // Timers
    if (s.iframes > 0) s.iframes -= dt;
    if (s.landSquash > 0) s.landSquash -= dt * 4;
    if (s.doorCooldown > 0) s.doorCooldown -= dt;
    if (s.hurtFlash > 0) s.hurtFlash -= dt * 2.4;
    s.shake = Math.max(0, s.shake - dt * 26);

    // Particles advance even while finishing, so bursts complete.
    for (let i = s.particles.length - 1; i >= 0; i--) {
      const p = s.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        s.particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    // Once the door is reached, play a short "level complete" beat then exit.
    if (s.finished) {
      s.finishT += dt;
      if (s.finishT > 1.1) {
        s.finishT = -999; // fire only once
        onLevelComplete(s.collected);
      }
      return;
    }

    // --- Moving platforms: advance along their sine path ----------------
    s.movers.forEach((m) => {
      const off = Math.sin(s.t * m.speed + m.phase) * m.range;
      const nx = m.axis === 'x' ? m.x + off : m.x;
      const ny = m.axis === 'y' ? m.y + off : m.y;
      m.dx = nx - m.curX;
      m.dy = ny - m.curY;
      m.curX = nx;
      m.curY = ny;
    });

    // Carry the player along with the platform they're standing on.
    if (s.grounded && s.groundId != null && s.groundId.startsWith('m')) {
      const m = s.movers[Number(s.groundId.slice(1))];
      if (m) {
        s.x += m.dx;
        s.y += m.dy;
      }
    }

    // --- Horizontal input ------------------------------------------------
    // Exponential smoothing toward the target speed, with separate rates:
    // ground is snappy, air preserves momentum, letting go decelerates
    // more gently than pushing, and reversing direction gets a boost so
    // turnarounds don't feel muddy.
    const target = (inp.rightHeld ? MOVE_SPEED : 0) - (inp.leftHeld ? MOVE_SPEED : 0);
    let rate;
    if (target !== 0) {
      rate = s.grounded ? ACCEL_GROUND : ACCEL_AIR;
      if (s.vx !== 0 && Math.sign(target) !== Math.sign(s.vx)) rate *= TURN_BOOST;
    } else {
      rate = s.grounded ? DECEL_GROUND : DECEL_AIR;
    }
    s.vx += (target - s.vx) * Math.min(1, dt * rate);
    if (Math.abs(s.vx) < 2 && target === 0) s.vx = 0; // settle fully
    if (Math.abs(s.vx) > 5) s.facing = s.vx > 0 ? 1 : -1;
    s.runPhase = s.grounded && Math.abs(s.vx) > 20 ? (s.runPhase + dt * 7) % 1 : 0;

    // --- Jumping: buffering + coyote time --------------------------------
    if (inp.jumpQueued) {
      s.jumpBuffer = JUMP_BUFFER;
      inp.jumpQueued = false;
    }
    if (s.jumpBuffer > 0) {
      s.jumpBuffer -= dt;
      if (s.grounded || s.coyote > 0) {
        s.vy = JUMP_VELOCITY;
        s.grounded = false;
        s.groundId = null;
        s.coyote = 0;
        s.jumpBuffer = 0;
        playSfx('jump', 0.9);
        haptic.light();
        dustPuff(s, 3);
      }
    }

    // --- Gravity with variable jump height --------------------------------
    let g = GRAVITY;
    if (s.vy < 0 && !inp.jumpPressed) {
      g *= LOW_JUMP_GRAVITY_MULT;
    } else if (Math.abs(s.vy) < APEX_THRESHOLD && !s.grounded && inp.jumpPressed) {
      g *= APEX_GRAVITY_MULT;
    }
    s.vy = Math.min(s.vy + g * dt, MAX_FALL);

    // Collect all solid surfaces for this frame (static + moving).
    const solids = [];
    level.platforms.forEach((p, i) => solids.push({ x: p.x, y: p.y, w: p.w, h: p.h, id: 'p' + i }));
    s.movers.forEach((m, i) => solids.push({ x: m.curX, y: m.curY, w: m.w, h: m.h, id: 'm' + i }));

    // --- Horizontal movement & collision ---------------------------------
    s.x += s.vx * dt;
    solids.forEach((sd) => {
      if (overlap(s.x, s.y + 2, PLAYER_W, PLAYER_H - 4, sd.x, sd.y, sd.w, sd.h)) {
        if (s.vx > 0) s.x = Math.min(s.x, sd.x - PLAYER_W);
        else if (s.vx < 0) s.x = Math.max(s.x, sd.x + sd.w);
      }
    });
    s.x = Math.max(0, Math.min(s.x, level.worldWidth - PLAYER_W));

    // --- Vertical movement & collision ------------------------------------
    const prevBottom = s.y + PLAYER_H;
    const prevTop = s.y;
    s.y += s.vy * dt;
    const wasGrounded = s.grounded;
    s.grounded = false;
    s.groundId = null;
    let landedImpact = 0;
    solids.forEach((sd) => {
      if (!overlap(s.x + 3, s.y, PLAYER_W - 6, PLAYER_H, sd.x, sd.y, sd.w, sd.h)) return;
      if (s.vy >= 0 && prevBottom <= sd.y + 14) {
        // Landed on top of a surface.
        s.y = sd.y - PLAYER_H;
        landedImpact = s.vy;
        s.vy = 0;
        s.grounded = true;
        s.groundId = sd.id;
      } else if (s.vy < 0 && prevTop >= sd.y + sd.h - 14) {
        // Bonked head on the underside.
        s.y = sd.y + sd.h;
        s.vy = 0;
      }
    });

    // Landing feedback scaled by impact speed.
    if (!wasGrounded && s.grounded && landedImpact > SQUASH_MIN_VY) {
      const impact = Math.min(1, (landedImpact - SQUASH_MIN_VY) / (SQUASH_MAX_VY - SQUASH_MIN_VY));
      s.landSquash = 0.35 + impact * 0.65;
      s.shake = Math.max(s.shake, SHAKE_LAND * impact);
      playSfx('land', 0.35 + impact * 0.5);
      if (impact > 0.45) haptic.light();
      dustPuff(s, 3 + Math.round(impact * 4));
    }

    s.coyote = s.grounded ? COYOTE_TIME : Math.max(0, s.coyote - dt);
    if (wasGrounded && !s.grounded && s.vy >= 0) s.coyote = COYOTE_TIME; // walked off a ledge

    // --- Noodle bowls -----------------------------------------------------
    s.bowls.forEach((b) => {
      if (!b.taken && overlap(s.x, s.y, PLAYER_W, PLAYER_H, b.x, b.y, BOWL_W, BOWL_H)) {
        b.taken = true;
        s.collected += 1;
        s.shake = Math.max(s.shake, SHAKE_COLLECT);
        playSfx('coin');
        haptic.select();
        spawnParticles(s, b.x + BOWL_W / 2, b.y + BOWL_H / 2, {
          count: 10,
          colors: [COLORS.noodle, COLORS.noodleLight, COLORS.white],
          speed: 150,
          text: '+1',
        });
        if (s.collected >= level.required && !doorUnlockedRef.current) {
          doorUnlockedRef.current = true;
          setDoorUnlocked(true);
          playSfx('unlock');
          s.toast = 'The door is open!';
          s.toastUntil = s.t + 2.2;
        }
      }
    });

    // --- Checkpoints --------------------------------------------------------
    s.checkpoints.forEach((cp) => {
      if (!cp.active && s.x + PLAYER_W / 2 > cp.x + CHECKPOINT_W / 2) {
        cp.active = true;
        s.respawn = { x: cp.x, y: cp.y };
        playSfx('checkpoint');
        haptic.light();
        spawnParticles(s, cp.x + CHECKPOINT_W / 2, cp.y + 14, {
          count: 12,
          colors: [COLORS.noodle, COLORS.noodleLight],
          speed: 120,
          up: -90,
          gravity: 220,
        });
        s.toast = 'Checkpoint!';
        s.toastUntil = s.t + 1.4;
      }
    });

    // --- Enemies: edge-pausing patrol, stomp or hurt ------------------------
    s.enemies.forEach((e) => {
      if (!e.alive) return;

      if (e.dying > 0) {
        // Squashing out of existence — no movement, no collision.
        e.dying -= dt;
        if (e.dying <= 0) e.alive = false;
        return;
      }

      if (e.pauseT > 0) {
        // Idle at the patrol edge, "looking around" before turning back.
        e.pauseT -= dt;
        e.phase = (e.phase + dt * 1.1) % 1;
        if (e.pauseT <= 0) e.dir *= -1;
      } else {
        e.x += e.dir * e.speed * dt;
        e.phase = (e.phase + dt * 2.5) % 1;
        if (e.x <= e.minX) {
          e.x = e.minX;
          e.pauseT = ENEMY_EDGE_PAUSE;
        } else if (e.x >= e.maxX) {
          e.x = e.maxX;
          e.pauseT = ENEMY_EDGE_PAUSE;
        }
      }

      if (overlap(s.x + 4, s.y + 4, PLAYER_W - 8, PLAYER_H - 8, e.x, e.y, ENEMY_W, ENEMY_H)) {
        if (s.vy > 100 && prevBottom <= e.y + 12) {
          // Stomped from above — squash the blob and bounce.
          e.dying = ENEMY_DEATH_TIME;
          s.vy = STOMP_BOUNCE;
          s.shake = Math.max(s.shake, SHAKE_STOMP);
          playSfx('stomp');
          haptic.medium();
          spawnParticles(s, e.x + ENEMY_W / 2, e.y + ENEMY_H / 2, {
            count: 10,
            colors: [COLORS.purple, COLORS.purpleDark, COLORS.white],
            speed: 160,
            up: -110,
          });
        } else {
          hurt(false);
        }
      }
    });

    // --- Spikes -------------------------------------------------------------
    level.spikes.forEach((sp) => {
      if (overlap(s.x + 6, s.y + 6, PLAYER_W - 12, PLAYER_H - 6, sp.x + 3, sp.y + 6, sp.w - 6, SPIKE_H - 6)) {
        hurt(false);
      }
    });

    // --- Bottomless pits ------------------------------------------------------
    if (s.y > FALL_LIMIT) hurt(true);

    // --- Exit door --------------------------------------------------------------
    const d = level.door;
    if (overlap(s.x, s.y, PLAYER_W, PLAYER_H, d.x, d.y, DOOR_W, DOOR_H)) {
      if (s.collected >= level.required) {
        s.finished = true;
        s.toast = 'Level Complete!';
        s.toastUntil = s.t + 3;
        playSfx('win');
        haptic.success();
        spawnParticles(s, d.x + DOOR_W / 2, d.y + DOOR_H / 2, {
          count: 16,
          colors: [COLORS.noodle, COLORS.broth, COLORS.white, COLORS.green],
          speed: 200,
          up: -130,
          life: 0.9,
        });
      } else if (s.doorCooldown <= 0) {
        const missing = level.required - s.collected;
        s.toast = `Locked! Collect ${missing} more bowl${missing > 1 ? 's' : ''}`;
        s.toastUntil = s.t + 1.6;
        s.doorCooldown = 1.8;
      }
    }

    // --- Camera: soft lerp + look-ahead in the facing direction ---------------
    s.look += (s.facing * CAMERA_LOOKAHEAD - s.look) * Math.min(1, dt * 2.2);
    const targetCam = s.x + PLAYER_W / 2 - screenW * 0.45 + s.look;
    s.camX += (targetCam - s.camX) * Math.min(1, dt * 8);
    s.camX = Math.max(0, Math.min(s.camX, level.worldWidth - screenW));
  };

  // Lose a life; respawn at the last checkpoint if any lives remain.
  const hurt = (force) => {
    const s = stateRef.current;
    if (!force && s.iframes > 0) return;
    if (s.finished) return;
    s.shake = Math.max(s.shake, SHAKE_HURT);
    s.hurtFlash = 0.8;
    playSfx('hurt');
    haptic.error();
    const remaining = onLoseLife();
    if (remaining > 0) {
      s.x = s.respawn.x;
      s.y = s.respawn.y;
      s.vx = 0;
      s.vy = 0;
      s.iframes = IFRAMES;
      s.camX = Math.max(0, Math.min(s.respawn.x - screenW * 0.45, level.worldWidth - screenW));
    } else {
      s.finished = true; // freeze the sim while App switches screens
      s.finishT = -999;
    }
  };

  // ---- Game loop ---------------------------------------------------------
  useEffect(() => {
    stateRef.current = makeState();
    let raf;
    let last = null;
    const tick = (now) => {
      if (last != null && !pausedRef.current) {
        const dt = Math.min((now - last) / 1000, 1 / 30); // clamp long frames
        step(dt);
        setFrame((f) => f + 1);
      }
      last = now;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level]);

  // ---- Static scenery (memoized — never re-renders during play) -----------
  const scenery = useMemo(() => {
    const groundScreenY = worldTop + GROUND_Y;
    // Deterministic decorative clouds & hills along the level.
    const clouds = [];
    for (let cx = 120; cx < level.worldWidth; cx += 260) {
      clouds.push({ x: cx, y: 70 + ((cx * 7) % 90), w: 70 + ((cx * 3) % 40), drift: 4 + ((cx * 11) % 8) });
    }
    const hills = [];
    for (let hx = -60; hx < level.worldWidth; hx += 340) {
      hills.push({ x: hx, w: 260 + ((hx * 5) % 80), h: 90 + ((hx * 3) % 60) });
    }
    return { clouds, hills, groundScreenY };
  }, [level, worldTop]);

  const staticWorld = useMemo(
    () => (
      <>
        {/* Platforms */}
        {level.platforms.map((p, i) => {
          const isGround = p.y + p.h >= GAME_H;
          return (
            <View
              key={'p' + i}
              style={{
                position: 'absolute',
                left: p.x,
                top: p.y,
                width: p.w,
                // Ground slabs visually extend below the canvas so pits look deep.
                height: isGround ? GAME_H - p.y + 300 : p.h,
                backgroundColor: level.platformColor,
                borderWidth: 2.5,
                borderColor: COLORS.soy,
                borderRadius: 8,
              }}
            >
              <View
                style={{
                  height: isGround ? 12 : 7,
                  backgroundColor: level.platformTop,
                  borderTopLeftRadius: 5,
                  borderTopRightRadius: 5,
                  margin: -1,
                }}
              />
            </View>
          );
        })}
        {/* Spikes */}
        {level.spikes.map((sp, i) => (
          <View key={'s' + i} style={{ position: 'absolute', left: sp.x, top: sp.y }}>
            <SpikeStrip width={sp.w} />
          </View>
        ))}
      </>
    ),
    [level]
  );

  // ---- Render ---------------------------------------------------------------
  const s = stateRef.current;
  if (!s) return <View style={{ flex: 1, backgroundColor: level.sky }} />;

  // Screen shake: deterministic jitter driven by time + magnitude.
  const shakeX = Math.sin(s.t * 55) * s.shake;
  const shakeY = Math.cos(s.t * 47) * s.shake * 0.7;
  const camX = Math.round(s.camX - shakeX);

  // Squash < 0 stretches (rising), > 0 squashes (just landed).
  const squash =
    s.landSquash > 0
      ? Math.min(s.landSquash, 1) * 0.8
      : s.vy < 0
        ? -0.5 * Math.min(1, -s.vy / 600)
        : 0;
  const pose = !s.grounded ? (s.vy < 0 ? 'jump' : 'fall') : Math.abs(s.vx) > 20 ? 'run' : 'idle';
  const showToast = s.toast && s.t < s.toastUntil;
  const showIntro = s.t < 2.2;

  return (
    <View style={{ flex: 1, backgroundColor: level.sky, overflow: 'hidden' }}>
      {/* Parallax clouds (slowest layer, gently drifting with time) */}
      <View style={[StyleSheet.absoluteFill, { transform: [{ translateX: -Math.round(camX * 0.2) }] }]} pointerEvents="none">
        {scenery.clouds.map((c, i) => (
          <View
            key={i}
            style={{
              position: 'absolute',
              left: c.x + Math.sin(s.t * 0.13 + i) * c.drift * 3,
              top: c.y,
              width: c.w,
              height: 26,
              borderRadius: 14,
              backgroundColor: 'rgba(255,255,255,0.7)',
            }}
          >
            <View
              style={{
                position: 'absolute',
                top: -10,
                left: c.w * 0.25,
                width: c.w * 0.45,
                height: 22,
                borderRadius: 12,
                backgroundColor: 'rgba(255,255,255,0.7)',
              }}
            />
          </View>
        ))}
      </View>

      {/* Parallax hills */}
      <View style={[StyleSheet.absoluteFill, { transform: [{ translateX: -Math.round(camX * 0.4) }] }]} pointerEvents="none">
        {scenery.hills.map((h, i) => (
          <View
            key={i}
            style={{
              position: 'absolute',
              left: h.x,
              top: scenery.groundScreenY - h.h,
              width: h.w,
              height: h.h + 40,
              borderTopLeftRadius: h.w / 2,
              borderTopRightRadius: h.w / 2,
              backgroundColor: level.hill,
              opacity: 0.65,
            }}
          />
        ))}
      </View>

      {/* ---- The world (translated by the camera + shake) ---- */}
      <View
        style={{
          position: 'absolute',
          top: worldTop + Math.round(shakeY),
          left: 0,
          width: level.worldWidth,
          height: GAME_H,
          transform: [{ translateX: -camX }],
        }}
        pointerEvents="none"
      >
        {staticWorld}

        {/* Checkpoint lanterns */}
        {s.checkpoints.map((cp, i) => (
          <View key={'cp' + i} style={{ position: 'absolute', left: cp.x, top: cp.y }}>
            <Checkpoint active={cp.active} />
          </View>
        ))}

        {/* Exit door */}
        <View style={{ position: 'absolute', left: level.door.x, top: level.door.y }}>
          <ExitDoor unlocked={doorUnlocked} />
        </View>

        {/* Moving platforms */}
        {s.movers.map((m, i) => (
          <View
            key={'m' + i}
            style={{
              position: 'absolute',
              left: m.curX,
              top: m.curY,
              width: m.w,
              height: m.h,
              backgroundColor: level.platformColor,
              borderWidth: 2.5,
              borderColor: COLORS.soy,
              borderRadius: 8,
            }}
          >
            <View style={{ height: 6, backgroundColor: COLORS.noodle, borderTopLeftRadius: 5, borderTopRightRadius: 5, margin: -1 }} />
          </View>
        ))}

        {/* Noodle bowls (gently bobbing) */}
        {s.bowls.map((b, i) =>
          b.taken ? null : (
            <View
              key={'b' + i}
              style={{
                position: 'absolute',
                left: b.x,
                top: b.y + Math.sin(s.t * 3 + b.x * 0.05) * 4,
              }}
            >
              <NoodleBowl />
            </View>
          )
        )}

        {/* Enemies */}
        {s.enemies.map((e, i) =>
          e.alive ? (
            <View key={'e' + i} style={{ position: 'absolute', left: e.x, top: e.y }}>
              <BlobEnemy
                facing={e.dir}
                wobble={e.phase}
                paused={e.pauseT > 0}
                dying={e.dying > 0 ? 1 - e.dying / ENEMY_DEATH_TIME : 0}
              />
            </View>
          ) : null
        )}

        {/* Player */}
        <View style={{ position: 'absolute', left: s.x, top: s.y }}>
          <NoodleHero
            facing={s.facing}
            squash={squash}
            runPhase={s.runPhase}
            pose={pose}
            t={s.t}
            blink={s.iframes > 0 && Math.floor(s.t * 10) % 2 === 0}
          />
        </View>

        {/* Particles */}
        {s.particles.map((p, i) =>
          p.text ? (
            <Text
              key={'pt' + i}
              style={{
                position: 'absolute',
                left: p.x - 12,
                top: p.y - 10,
                fontSize: 16,
                fontWeight: '900',
                color: COLORS.soy,
                opacity: p.life / p.maxLife,
              }}
            >
              {p.text}
            </Text>
          ) : (
            <View
              key={'pp' + i}
              style={{
                position: 'absolute',
                left: p.x - p.size / 2,
                top: p.y - p.size / 2,
                width: p.size,
                height: p.size,
                borderRadius: p.size / 2,
                backgroundColor: p.color,
                opacity: p.life / p.maxLife,
              }}
            />
          )
        )}
      </View>

      {/* Damage flash */}
      {s.hurtFlash > 0 && (
        <View
          style={[StyleSheet.absoluteFill, { backgroundColor: COLORS.danger, opacity: Math.min(0.35, s.hurtFlash * 0.35) }]}
          pointerEvents="none"
        />
      )}

      {/* ---- UI overlays ---- */}
      <HUD
        level={level.id}
        levelName={level.name}
        collected={s.collected}
        required={level.required}
        lives={lives}
        topInset={topInset}
        onPause={() => {
          playSfx('click');
          setPausedBoth(true);
        }}
      />

      {/* Level intro banner */}
      {showIntro && (
        <View style={[styles.introWrap, { opacity: s.t < 1.6 ? 1 : (2.2 - s.t) / 0.6 }]} pointerEvents="none">
          <View style={styles.introCard}>
            <Text style={styles.introLevel}>LEVEL {level.id}</Text>
            <Text style={styles.introName}>{level.name}</Text>
            <Text style={styles.introGoal}>
              Collect {level.required} noodle bowls to unlock the door!
            </Text>
          </View>
        </View>
      )}

      {/* Toast messages (checkpoint / locked door / level complete) */}
      {showToast && (
        <View style={[styles.toastWrap, { bottom: CONTROLS_H + bottomInset + 24 }]} pointerEvents="none">
          <View style={styles.toast}>
            <Text style={styles.toastText}>{s.toast}</Text>
          </View>
        </View>
      )}

      <TouchControls input={input} bottomInset={bottomInset} />

      {/* ---- Pause menu ---- */}
      {paused && (
        <View style={styles.pauseOverlay}>
          <View style={styles.pauseCard}>
            <Text style={styles.pauseTitle}>PAUSED</Text>
            <Text style={styles.pauseSub}>
              {s.collected}/{level.required} bowls collected
            </Text>

            <BigButton label="RESUME" onPress={() => setPausedBoth(false)} />

            <View style={styles.pauseRow}>
              <Pressable
                style={[styles.toggle, !settingsSnap.sound && styles.toggleOff]}
                onPress={() => {
                  const next = !settingsSnap.sound;
                  setSetting('sound', next);
                  onSoundToggled(next);
                }}
              >
                <Text style={styles.toggleText}>{settingsSnap.sound ? 'Sound: ON' : 'Sound: OFF'}</Text>
              </Pressable>
              <Pressable
                style={[styles.toggle, !settingsSnap.haptics && styles.toggleOff]}
                onPress={() => setSetting('haptics', !settingsSnap.haptics)}
              >
                <Text style={styles.toggleText}>{settingsSnap.haptics ? 'Buzz: ON' : 'Buzz: OFF'}</Text>
              </Pressable>
            </View>

            <View style={styles.pauseRow}>
              <BigButton
                label="RESTART"
                small
                color={COLORS.brothDark}
                style={{ minWidth: 128 }}
                onPress={() => onRestart && onRestart()}
              />
              <BigButton
                label="MENU"
                small
                color={COLORS.soy}
                style={{ minWidth: 128 }}
                onPress={() => onQuit && onQuit()}
              />
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  introWrap: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  introCard: {
    backgroundColor: COLORS.card,
    borderWidth: 3,
    borderColor: COLORS.soy,
    borderRadius: RADII.lg,
    paddingVertical: SPACE.lg,
    paddingHorizontal: SPACE.xl,
    alignItems: 'center',
    marginBottom: 120,
    ...CARD_SHADOW,
  },
  introLevel: { fontSize: 15, fontWeight: '900', color: COLORS.broth, letterSpacing: 3 },
  introName: { fontSize: 30, fontWeight: '900', color: COLORS.soy, marginVertical: 4 },
  introGoal: { fontSize: 13, color: COLORS.soy, opacity: 0.8 },
  toastWrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  toast: {
    backgroundColor: 'rgba(74,44,42,0.92)',
    borderRadius: RADII.pill,
    paddingHorizontal: SPACE.lg,
    paddingVertical: 10,
  },
  toastText: { color: COLORS.cream, fontWeight: '700', fontSize: 15 },
  pauseOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.overlay,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pauseCard: {
    backgroundColor: COLORS.card,
    borderWidth: 3,
    borderColor: COLORS.soy,
    borderRadius: RADII.lg,
    paddingVertical: SPACE.xl,
    paddingHorizontal: SPACE.xl,
    alignItems: 'center',
    width: '84%',
    maxWidth: 360,
    ...CARD_SHADOW,
  },
  pauseTitle: { fontSize: 34, fontWeight: '900', color: COLORS.soy, letterSpacing: 3 },
  pauseSub: { fontSize: 14, color: COLORS.soySoft, marginTop: 4, marginBottom: SPACE.md },
  pauseRow: { flexDirection: 'row', gap: SPACE.md, marginTop: SPACE.xs },
  toggle: {
    backgroundColor: COLORS.green,
    borderWidth: 2.5,
    borderColor: COLORS.soy,
    borderRadius: RADII.pill,
    paddingHorizontal: SPACE.lg,
    paddingVertical: 9,
  },
  toggleOff: { backgroundColor: 'rgba(74,44,42,0.18)' },
  toggleText: { fontWeight: '800', color: COLORS.soy, fontSize: 13 },
});
