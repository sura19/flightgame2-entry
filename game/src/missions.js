// missions.js — the rescue sortie: three missions flown in sequence.
// 1) Thread the golden rings over the coast.  2) Drop supply crates by
// parachute into the village.  3) Land gently on RWY 36 and stop.
// Fuel and hull carry across the sortie, so every leg is a decision:
// press on, or put down on the runway to refuel and patch up.

import { RUNWAY, VILLAGE } from './terrain.js';

export const RINGS = [
  { x: 500, y: 300, z: -60 },
  { x: 60, y: 380, z: -620 },
  { x: -560, y: 470, z: -980 },
  { x: -1180, y: 430, z: -620 },
  { x: -1330, y: 320, z: 120 },
  { x: -820, y: 300, z: 620 },
];
export const RING_RADIUS = 88;
export const DROP_TARGET = { x: VILLAGE.x, z: VILLAGE.z, radius: 240 };
export const DROPS_NEEDED = 2;

export function createSortie() {
  return {
    stage: 0,            // 0 rings, 1 drops, 2 landing, 3 complete
    ringIndex: 0,
    dropsLanded: 0,
    crates: [],          // falling / landed supply crates
    dropCooldown: 0,
    score: 0,
    time: 0,
    banner: '',          // big centre message
    bannerUntil: 0,
    log: [],             // debrief lines for the results screen
    landingGrade: '',
  };
}

export function missionTitle(sortie) {
  return ['MISSION 1 · RING COURSE', 'MISSION 2 · SUPPLY DROP',
    'MISSION 3 · PRECISION LANDING', 'SORTIE COMPLETE'][sortie.stage];
}

export function missionObjective(sortie) {
  if (sortie.stage === 0) return `Fly through the golden rings — ${sortie.ringIndex}/${RINGS.length}`;
  if (sortie.stage === 1) return `Drop crates into the village (SPACE) — ${sortie.dropsLanded}/${DROPS_NEEDED}`;
  if (sortie.stage === 2) return `Land on ${RUNWAY.name} and roll to a stop`;
  return 'Everybody eats tonight. Well flown.';
}

/** Where the HUD target diamond points right now. */
export function currentTarget(sortie) {
  if (sortie.stage === 0) { const r = RINGS[sortie.ringIndex]; return { x: r.x, y: r.y, z: r.z, label: `RING ${sortie.ringIndex + 1}` }; }
  if (sortie.stage === 1) return { x: DROP_TARGET.x, y: 90, z: DROP_TARGET.z, label: 'DROP ZONE' };
  return { x: RUNWAY.x, y: 60, z: RUNWAY.z - RUNWAY.length / 2 + 160, label: RUNWAY.name };
}

export function showBanner(sortie, text, now, seconds = 2.6) {
  sortie.banner = text;
  sortie.bannerUntil = now + seconds;
}
