/**
 * physics.js
 * All gameplay tuning constants in one place.
 * Units: logical pixels and seconds. The world is laid out on a fixed
 * 560px-tall canvas (GAME_H) and rendered bottom-aligned on the screen.
 */

export const GAME_H = 560; // logical height of every level
export const GROUND_Y = 520; // top of the main ground slabs in level data

// Player hitbox
export const PLAYER_W = 34;
export const PLAYER_H = 42;

// Movement tuning
export const GRAVITY = 1800; // px/s^2 downward
export const MOVE_SPEED = 200; // horizontal run speed px/s
export const JUMP_VELOCITY = -720; // initial jump impulse (negative = up)
export const MAX_FALL = 950; // terminal fall speed
export const COYOTE_TIME = 0.12; // seconds of "still can jump" after leaving a ledge
export const JUMP_BUFFER = 0.15; // seconds a jump tap stays queued before landing
export const STOMP_BOUNCE = -430; // bounce after squashing an enemy

// Variable jump height: instead of clamping velocity on release (feels
// like hitting a ceiling), gravity is scaled by phase — extra gravity when
// the button is released mid-rise (short tap = small hop), reduced gravity
// near the apex while held (floaty peak, easier landings).
export const LOW_JUMP_GRAVITY_MULT = 2.4; // rising with jump released
export const APEX_GRAVITY_MULT = 0.55; // near-apex while jump held
export const APEX_THRESHOLD = 140; // |vy| below this counts as "at the apex"

// Horizontal feel: exponential smoothing rates (higher = snappier).
export const ACCEL_GROUND = 16; // pushing a direction on the ground
export const DECEL_GROUND = 11; // no input on the ground (skid to a stop)
export const ACCEL_AIR = 9; // steering mid-air
export const DECEL_AIR = 3.5; // no input mid-air (keeps jump momentum)
export const TURN_BOOST = 1.8; // accel multiplier when reversing direction

// Landing squash: scaled by impact speed between these fall velocities.
export const SQUASH_MIN_VY = 260; // softest landing that still squashes
export const SQUASH_MAX_VY = 900; // impact speed for a full squash

// Combat / safety
export const IFRAMES = 2.0; // invincibility seconds after respawning
export const FALL_LIMIT = GAME_H + 80; // below this y the player falls out

// Entity sizes (match the sprite components)
export const ENEMY_W = 34;
export const ENEMY_H = 30;
export const BOWL_W = 30;
export const BOWL_H = 26;
export const DOOR_W = 46;
export const DOOR_H = 60;
export const SPIKE_H = 18;
export const CHECKPOINT_W = 26;
export const CHECKPOINT_H = 60;

// Enemy behaviour
export const ENEMY_EDGE_PAUSE = 0.55; // seconds a blob idles before turning around
export const ENEMY_DEATH_TIME = 0.45; // seconds of squash-out after a stomp

// Game feel
export const SHAKE_LAND = 2.5; // px of screen shake on a hard landing
export const SHAKE_COLLECT = 1.6; // on collecting a bowl
export const SHAKE_STOMP = 4; // on squashing an enemy
export const SHAKE_HURT = 7; // on taking damage
export const CAMERA_LOOKAHEAD = 46; // px the camera leads in the facing direction
export const MAX_PARTICLES = 90; // particle pool cap

// Layout
export const CONTROLS_H = 170; // reserved space at screen bottom for touch controls
export const MAX_LIVES = 5;
export const START_LIVES = 3;
