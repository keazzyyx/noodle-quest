/**
 * sound.js
 * Central audio manager built on expo-audio. Keeps a small pool of
 * pre-created players per sound effect so rapid triggers (e.g. collecting
 * two bowls in a row) can overlap instead of cutting each other off.
 * All playback respects the global `settings.sound` toggle.
 */
import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { settings } from './settings';

const SFX_SOURCES = {
  jump: require('../../assets/audio/jump.wav'),
  land: require('../../assets/audio/land.wav'),
  coin: require('../../assets/audio/coin.wav'),
  stomp: require('../../assets/audio/stomp.wav'),
  hurt: require('../../assets/audio/hurt.wav'),
  checkpoint: require('../../assets/audio/checkpoint.wav'),
  unlock: require('../../assets/audio/unlock.wav'),
  win: require('../../assets/audio/win.wav'),
  click: require('../../assets/audio/click.wav'),
};
const MUSIC_SOURCE = require('../../assets/audio/music.wav');

// Coins fire fastest, give them extra voices.
const POOL_SIZES = { coin: 3, land: 2 };

const pools = {}; // name -> { players: [], next: 0 }
let music = null;
let initialized = false;

export async function initAudio() {
  if (initialized) return;
  initialized = true;
  try {
    await setAudioModeAsync({ playsInSilentMode: true });
  } catch {}
  Object.entries(SFX_SOURCES).forEach(([name, source]) => {
    const size = POOL_SIZES[name] || 1;
    pools[name] = {
      players: Array.from({ length: size }, () => createAudioPlayer(source)),
      next: 0,
    };
  });
  music = createAudioPlayer(MUSIC_SOURCE);
  music.loop = true;
  music.volume = 0.45;
}

export function playSfx(name, volume = 1) {
  if (!settings.sound || !initialized) return;
  const pool = pools[name];
  if (!pool) return;
  const player = pool.players[pool.next];
  pool.next = (pool.next + 1) % pool.players.length;
  try {
    player.volume = volume;
    player.seekTo(0);
    player.play();
  } catch {}
}

export function startMusic() {
  if (!settings.sound || !music) return;
  try {
    if (!music.playing) music.play();
  } catch {}
}

export function pauseMusic() {
  try {
    if (music && music.playing) music.pause();
  } catch {}
}

/** Called when the user flips the sound toggle. */
export function onSoundToggled(on) {
  if (on) startMusic();
  else pauseMusic();
}
