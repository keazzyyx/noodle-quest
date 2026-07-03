/**
 * levels.js
 * All level layouts for Noodle Quest live here so designers can tweak them
 * without touching the engine.
 *
 * Coordinate system: (0,0) is the top-left of the level. y grows downward.
 * The main ground top sits at y = 520 (GROUND_Y) and the level canvas is
 * 560 tall (GAME_H). Anything that falls below the canvas is a bottomless pit.
 *
 * Entity shapes:
 *  platforms:       { x, y, w, h }            y = top of the platform
 *  movingPlatforms: { x, y, w, h, axis, range, speed, phase }
 *                    position offset = sin(time * speed + phase) * range,
 *                    applied along `axis` ('x' or 'y')
 *  spikes:          { x, y, w }               fixed 18px tall, y = tip row top
 *  enemies:         { x, y, minX, maxX, speed } patrol between minX..maxX
 *  noodles:         { x, y }                  collectible noodle bowls (30x26)
 *  door:            { x, y }                  exit door (46x60)
 *  required:        noodle bowls needed before the door unlocks
 */

export const LEVELS = [
  // ---------------------------------------------------------------- LEVEL 1
  // A wordless tutorial. Each beat teaches one mechanic, in order:
  //   1. flat runway with a bowl        → learn to run
  //   2. small 70px gap                 → learn to jump
  //   3. two-platform staircase + bowl  → learn chained jumps
  //   4. one slow enemy guarding a bowl → learn to avoid or stomp
  //   5. ferry over a wide pit + bowl   → learn moving platforms
  //   6. glowing lantern                → checkpoint (safe respawn)
  //   7. bowl arc over a gap            → risk/reward collecting
  //   8. spikes + enemy + high route    → combine everything
  //   9. exit door
  // Only 6 of 9 bowls are required, so no single beat is mandatory.
  {
    id: 1,
    name: 'Broth Beach',
    sky: '#FFE3C0',
    hill: '#FFD1A1',
    platformColor: '#C98A5B',
    platformTop: '#7FCE73',
    worldWidth: 2400,
    required: 6,
    playerStart: { x: 40, y: 478 },
    platforms: [
      { x: 0, y: 520, w: 420, h: 40 }, // 1. runway
      { x: 490, y: 520, w: 450, h: 40 }, // 2-3. after the first gap
      { x: 620, y: 440, w: 90, h: 16 }, // 3. staircase, step one
      { x: 760, y: 368, w: 90, h: 16 }, // 3. staircase, step two
      { x: 1010, y: 520, w: 370, h: 40 }, // 4. enemy stretch
      { x: 1560, y: 520, w: 340, h: 40 }, // 6. checkpoint plaza
      { x: 1980, y: 520, w: 420, h: 40 }, // 8-9. final stretch
      { x: 2160, y: 420, w: 80, h: 16 }, // 8. high route over the enemy
    ],
    movingPlatforms: [
      // 5. ferry across the wide pit (1380..1560 — too far to jump).
      { x: 1435, y: 470, w: 100, h: 16, axis: 'x', range: 58, speed: 1.4, phase: 0 },
    ],
    spikes: [
      { x: 2040, y: 502, w: 60 }, // 8. first (and only) spike strip
    ],
    enemies: [
      { x: 1080, y: 490, minX: 1040, maxX: 1330, speed: 55 }, // 4. slow teacher
      { x: 2150, y: 490, minX: 2100, maxX: 2280, speed: 75 }, // 8. final test
    ],
    noodles: [
      { x: 200, y: 488 }, // 1. "walk this way"
      { x: 560, y: 488 }, // 2. reward for the first jump
      { x: 785, y: 336 }, // 3. top of the staircase
      { x: 1180, y: 488 }, // 4. guarded by the enemy
      { x: 1460, y: 420 }, // 5. grab while riding the ferry
      { x: 1890, y: 440 }, // 7. bowl arc over the gap...
      { x: 1932, y: 412 }, // 7.
      { x: 1974, y: 440 }, // 7.
      { x: 2185, y: 388 }, // 8. on the high route
    ],
    checkpoints: [{ x: 1600, y: 460 }], // 6. lantern on the plaza
    door: { x: 2320, y: 460 },
  },

  // ---------------------------------------------------------------- LEVEL 2
  // Introduces spikes and a second enemy; more gaps to hop.
  {
    id: 2,
    name: 'Spicy Sands',
    sky: '#FFD9A0',
    hill: '#F5B76B',
    platformColor: '#B9814E',
    platformTop: '#FFC93C',
    worldWidth: 1700,
    required: 7,
    playerStart: { x: 40, y: 478 },
    platforms: [
      { x: 0, y: 520, w: 400, h: 40 },
      { x: 500, y: 520, w: 330, h: 40 },
      { x: 930, y: 520, w: 280, h: 40 },
      { x: 1310, y: 520, w: 390, h: 40 },
      { x: 180, y: 415, w: 90, h: 16 },
      { x: 560, y: 405, w: 90, h: 16 },
      { x: 1000, y: 410, w: 90, h: 16 },
      { x: 1180, y: 330, w: 90, h: 16 },
    ],
    movingPlatforms: [],
    spikes: [
      { x: 640, y: 502, w: 60 },
      { x: 1450, y: 502, w: 60 },
    ],
    enemies: [
      { x: 950, y: 490, minX: 940, maxX: 1190, speed: 80 },
      { x: 1330, y: 490, minX: 1330, maxX: 1430, speed: 70 },
    ],
    noodles: [
      { x: 140, y: 488 },
      { x: 215, y: 383 },
      { x: 330, y: 488 },
      { x: 600, y: 373 },
      { x: 770, y: 488 },
      { x: 1040, y: 378 },
      { x: 1145, y: 488 },
      { x: 1215, y: 298 },
      { x: 1600, y: 488 },
    ],
    door: { x: 1620, y: 460 },
  },

  // ---------------------------------------------------------------- LEVEL 3
  // First moving platforms: ride across a big pit and a vertical lift.
  {
    id: 3,
    name: 'Miso Mountain',
    sky: '#E3D0F5',
    hill: '#C9A8E8',
    platformColor: '#8B6BA8',
    platformTop: '#FFE9C9',
    worldWidth: 1900,
    required: 8,
    playerStart: { x: 40, y: 478 },
    platforms: [
      { x: 0, y: 520, w: 360, h: 40 },
      { x: 480, y: 520, w: 300, h: 40 },
      { x: 1180, y: 520, w: 220, h: 40 },
      { x: 1510, y: 520, w: 390, h: 40 },
      { x: 150, y: 410, w: 90, h: 16 },
      { x: 300, y: 310, w: 90, h: 16 },
      { x: 520, y: 400, w: 90, h: 16 },
      { x: 660, y: 300, w: 90, h: 16 },
      { x: 1250, y: 415, w: 80, h: 16 },
    ],
    movingPlatforms: [
      // Ferry across the big pit between x=780 and x=1180.
      { x: 850, y: 470, w: 100, h: 16, axis: 'x', range: 120, speed: 1.6, phase: 0 },
      // Vertical lift over the last gap.
      { x: 1420, y: 430, w: 90, h: 16, axis: 'y', range: 60, speed: 2.0, phase: 1 },
    ],
    spikes: [{ x: 1540, y: 502, w: 60 }],
    enemies: [
      { x: 500, y: 490, minX: 490, maxX: 770, speed: 90 },
      { x: 1190, y: 490, minX: 1185, maxX: 1390, speed: 80 },
      { x: 1660, y: 490, minX: 1650, maxX: 1790, speed: 100 },
    ],
    noodles: [
      { x: 200, y: 378 },
      { x: 345, y: 278 },
      { x: 560, y: 368 },
      { x: 700, y: 268 },
      { x: 620, y: 488 },
      { x: 890, y: 420 }, // hangs over the pit — grab it while riding the ferry
      { x: 1290, y: 383 },
      { x: 1350, y: 488 },
      { x: 1465, y: 340 },
      { x: 1750, y: 488 },
    ],
    door: { x: 1820, y: 460 },
  },

  // ---------------------------------------------------------------- LEVEL 4
  // Enemy gauntlet plus a two-lift pit crossing. Spikes everywhere.
  {
    id: 4,
    name: 'Umami Valley',
    sky: '#C9EAD9',
    hill: '#93D5B4',
    platformColor: '#5F8F72',
    platformTop: '#FFF3E0',
    worldWidth: 2100,
    required: 10,
    playerStart: { x: 40, y: 478 },
    platforms: [
      { x: 0, y: 520, w: 300, h: 40 },
      { x: 420, y: 520, w: 260, h: 40 },
      { x: 800, y: 520, w: 240, h: 40 },
      { x: 1420, y: 520, w: 280, h: 40 },
      { x: 1810, y: 520, w: 290, h: 40 },
      { x: 140, y: 405, w: 80, h: 16 },
      { x: 470, y: 400, w: 80, h: 16 },
      { x: 900, y: 400, w: 80, h: 16 },
      { x: 1470, y: 405, w: 80, h: 16 },
      { x: 1600, y: 310, w: 80, h: 16 },
    ],
    movingPlatforms: [
      // Two alternating vertical lifts across the central pit.
      { x: 1080, y: 460, w: 90, h: 16, axis: 'y', range: 70, speed: 2.2, phase: 0 },
      { x: 1250, y: 430, w: 90, h: 16, axis: 'y', range: 70, speed: 2.2, phase: 2 },
    ],
    spikes: [
      { x: 520, y: 502, w: 70 },
      { x: 860, y: 502, w: 60 },
      { x: 1900, y: 502, w: 60 },
    ],
    enemies: [
      { x: 440, y: 490, minX: 430, maxX: 660, speed: 110 },
      { x: 820, y: 490, minX: 810, maxX: 1020, speed: 120 },
      { x: 1440, y: 490, minX: 1430, maxX: 1680, speed: 120 },
      { x: 1830, y: 490, minX: 1820, maxX: 1980, speed: 130 },
    ],
    noodles: [
      { x: 60, y: 488 },
      { x: 150, y: 373 },
      { x: 250, y: 488 },
      { x: 500, y: 368 },
      { x: 640, y: 488 },
      { x: 930, y: 368 },
      { x: 1000, y: 488 },
      { x: 1125, y: 350 },
      { x: 1295, y: 320 },
      { x: 1510, y: 373 },
      { x: 1640, y: 278 },
      { x: 1860, y: 488 },
    ],
    door: { x: 2020, y: 460 },
  },

  // ---------------------------------------------------------------- LEVEL 5
  // The final challenge: a long spike field, a moving ferry, fast enemies.
  {
    id: 5,
    name: "Dragon's Dashi",
    sky: '#F8C0A8',
    hill: '#EE8F7A',
    platformColor: '#9E4B3C',
    platformTop: '#FFC93C',
    worldWidth: 2400,
    required: 12,
    playerStart: { x: 40, y: 478 },
    platforms: [
      { x: 0, y: 520, w: 260, h: 40 },
      { x: 380, y: 520, w: 200, h: 40 },
      { x: 700, y: 520, w: 200, h: 40 },
      { x: 900, y: 520, w: 400, h: 40 }, // spike field sits on top of this slab
      { x: 1300, y: 520, w: 250, h: 40 },
      { x: 1900, y: 520, w: 500, h: 40 },
      { x: 150, y: 410, w: 80, h: 16 },
      { x: 430, y: 400, w: 80, h: 16 },
      { x: 760, y: 395, w: 80, h: 16 },
      { x: 960, y: 420, w: 80, h: 16 }, // hop chain over the spike field
      { x: 1120, y: 420, w: 80, h: 16 },
      { x: 1360, y: 410, w: 80, h: 16 },
      { x: 2050, y: 410, w: 80, h: 16 },
      { x: 2180, y: 310, w: 80, h: 16 },
    ],
    movingPlatforms: [
      // Ferry across the final pit (x = 1550..1900).
      { x: 1680, y: 450, w: 100, h: 16, axis: 'x', range: 120, speed: 2.0, phase: 0 },
      // Bonus vertical lift near the end.
      { x: 1960, y: 380, w: 80, h: 16, axis: 'y', range: 70, speed: 2.4, phase: 1 },
    ],
    spikes: [
      { x: 910, y: 502, w: 380 }, // the dreaded spike field
      { x: 1420, y: 502, w: 60 },
      { x: 2000, y: 502, w: 50 },
      { x: 2250, y: 502, w: 50 },
    ],
    enemies: [
      { x: 400, y: 490, minX: 390, maxX: 560, speed: 120 },
      { x: 720, y: 490, minX: 710, maxX: 880, speed: 130 },
      { x: 1310, y: 490, minX: 1310, maxX: 1400, speed: 100 },
      { x: 1910, y: 490, minX: 1910, maxX: 1990, speed: 110 },
      { x: 2070, y: 490, minX: 2060, maxX: 2230, speed: 140 },
    ],
    noodles: [
      { x: 60, y: 488 },
      { x: 190, y: 378 },
      { x: 320, y: 488 },
      { x: 470, y: 368 },
      { x: 540, y: 488 },
      { x: 800, y: 363 },
      { x: 1000, y: 388 },
      { x: 1160, y: 388 },
      { x: 1400, y: 378 },
      { x: 1490, y: 488 },
      { x: 1700, y: 400 }, // over the ferry pit
      { x: 2090, y: 378 },
      { x: 2220, y: 278 },
      { x: 2350, y: 488 },
    ],
    door: { x: 2320, y: 460 },
  },
];

// Story intro pages shown after the start screen.
export const STORY_PAGES = [
  {
    title: 'Meet Noodle!',
    text:
      'Noodle is a small hero with a big appetite. Every morning, Noodle slurps a warm bowl of ramen from Grandpa Umami’s shop.',
  },
  {
    title: 'Disaster!',
    text:
      'One night, the sneaky Broth Blobs raided the shop and scattered every last noodle bowl across five faraway lands!',
  },
  {
    title: 'The Quest Begins',
    text:
      'Grab your chopsticks! Run, jump, and collect enough noodle bowls in each land to unlock the door home. Watch out for spikes and Blobs!',
  },
];

// The correct order of steps for the noodle-making minigame.
export const RECIPE_STEPS = [
  { key: 'boil', label: 'Boil Water' },
  { key: 'noodles', label: 'Add Noodles' },
  { key: 'sauce', label: 'Add Sauce' },
  { key: 'toppings', label: 'Add Toppings' },
  { key: 'serve', label: 'Serve Bowl' },
];
