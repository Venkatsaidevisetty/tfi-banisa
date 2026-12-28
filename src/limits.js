// Settings and small helpers that the screens need too. They are apart from the rules in engine.js so that
// a phone can draw its first screen, and a guest can play, without downloading the movie list.
import { CAST_IDS, TAMIL_IDS } from './cast.js';

export const HAND_SIZES = [5, 7, 9];
export const TURN_SECONDS = [0, 30, 60, 90]; // 0 is no limit
export const GAME_MINUTES = [0, 10, 20, 30];
export const MAX_TURN_SECONDS = 600;
export const MAX_GAME_MINUTES = 180;
export const HINTS_PER_CARD = 2; // every second hint a player takes adds a card to their hand
export const PLACES = 3; // the game goes on until this many players have finished

// The cards in play. The Tamil actors join only when the host asks for them.
export const deckIds = (tamil) => (tamil ? CAST_IDS : CAST_IDS.filter((id) => !TAMIL_IDS.includes(id)));

// The largest hand everyone can be dealt in full, with one card left for the middle.
export const maxHand = (players, cards = deckIds(false).length) => HAND_SIZES.filter((n) => n * players < cards).at(-1);

export const ordinal = (n) => `${n}${['th', 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] || 'th'}`;
