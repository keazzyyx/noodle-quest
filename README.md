# 🍜 Noodle Quest

A cute 2D platformer for iOS & Android built with **React Native + Expo**.
Help **Noodle**, a small hero with a big appetite, rescue stolen noodle bowls
across five lands, unlock each exit door, and cook ramen between levels!

## Run it

```bash
npm install
npx expo start
```

Then scan the QR code with the **Expo Go** app (iOS/Android), or press `i` / `a`
to open a simulator. The game is designed for **portrait** phones.

## How to play

- **◀ ▶** buttons run left/right, **JUMP** hops (hold for a higher jump).
- Collect the required number of **noodle bowls** to unlock the level's exit door.
- **Stomp** Broth Blobs from above to squash them — touching them otherwise costs a life.
- Avoid **spikes** and don't fall into pits. Ride **moving platforms** across gaps.
- Between levels, play the **Noodle Break** minigame: tap the recipe steps in
  order (Boil Water → Add Noodles → Add Sauce → Add Toppings → Serve Bowl).
  - Perfect run → **+1 bonus life**
  - Finished with mistakes → **+3 bonus noodles** next level
  - Timed out → no bonus

## Project structure

```
App.js                        Screen state machine (start/story/game/minigame/gameover/victory)
src/
  constants/
    theme.js                  Colour palette & shared cartoon styling
    physics.js                All gameplay tuning constants
  data/
    levels.js                 The 5 level layouts + story pages + recipe steps
  components/
    BigButton.js              Chunky menu button
    HUD.js                    Level / noodles / lives display
    TouchControls.js          ◀ ▶ + JUMP touch pad
    sprites/                  Pure-View sprites (hero, bowl, blob, door, spikes, heart)
  screens/
    StartScreen.js            Title screen
    StoryScreen.js            Tap-through intro comic
    GameScreen.js             Platformer engine + renderer
    MinigameScreen.js         Noodle-cooking tap minigame
    GameOverScreen.js         Out of lives
    VictoryScreen.js          Beat all 5 levels
  utils/insets.js             Safe-area approximation
```

## Tweaking levels

All level data lives in `src/data/levels.js` — platforms, moving platforms,
spikes, enemies, noodle bowls, the exit door, and the number of bowls required.
Coordinates use a 560px-tall logical canvas with the ground at y=520. Movement
feel (gravity, jump height, speeds) is tuned in `src/constants/physics.js`.

No backend, accounts, or payments — everything runs on-device.
