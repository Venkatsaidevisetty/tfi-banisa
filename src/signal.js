// Tells you that it is your turn: a short sound and the tab's title. iPhones have no web vibration.
const KEY = 'tfi-banisa-sound';
const TITLE = document.title;
let audio = null;

export const soundOn = () => { try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; } };
export function setSound(on) {
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* private mode */ }
  if (on) chime();
}

// Phones allow sound only after a tap, and stop it again when the app is left.
const unlock = () => {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  audio ??= new Audio();
  if (audio.state !== 'running') audio.resume().catch(() => {});
};
['click', 'touchend'].forEach((type) => document.addEventListener(type, unlock));

function chime() {
  if (audio?.state !== 'running') return;
  [[587, 0], [880, 0.14]].forEach(([pitch, after]) => {
    const at = audio.currentTime + after;
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    tone.type = 'triangle';
    tone.frequency.value = pitch;
    volume.gain.setValueAtTime(0.0001, at);
    volume.gain.exponentialRampToValueAtTime(0.25, at + 0.02);
    volume.gain.exponentialRampToValueAtTime(0.0001, at + 0.35);
    tone.connect(volume).connect(audio.destination);
    tone.start(at);
    tone.stop(at + 0.4);
  });
}

export function signalTurn(mine, already) {
  document.title = mine ? `Your turn! ${TITLE}` : TITLE;
  if (mine && !already && soundOn()) chime();
}
