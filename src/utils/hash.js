/**
 * Small deterministic string hash (FNV-1a).
 * Same input always produces the same output — used to keep the mock
 * timetable stable across reloads.
 */
export function hashString(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

/** Deterministic pick from an array based on a string seed. */
export function pickFrom(arr, seed) {
  return arr[hashString(String(seed)) % arr.length]
}
