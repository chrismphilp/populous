import type { QuizDay } from "./daily";
import { parsePlay, type SavedPlay } from "./savedPlay";
import { StorageKey } from "./storageKey";

export function readPlay(storage: Storage, day: QuizDay) {
  return parsePlay(day, storage.getItem(StorageKey.Play + day));
}

export function readPlays(storage: Storage) {
  const plays = new Map<QuizDay, SavedPlay>();
  for (let index = 0; index < storage.length; index++) {
    const key = storage.key(index);
    if (!key?.startsWith(StorageKey.Play)) continue;
    const day = key.slice(StorageKey.Play.length) as QuizDay;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !Number.isFinite(Date.parse(day))) continue;
    const play = readPlay(storage, day);
    if (play) plays.set(day, play);
  }
  return plays;
}

export function writePlay(storage: Storage, play: SavedPlay) {
  storage.setItem(StorageKey.Play + play.day, JSON.stringify(play));
}
