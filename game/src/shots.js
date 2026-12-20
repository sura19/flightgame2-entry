// shots.js — deterministic screenshot scenes behind ?shot=cover|cockpit|
// drop|landing. Each stages a real mid-sortie moment (same physics state,
// HUD and renderer as live play) so the four hand-in screenshots can be
// reproduced exactly: cover chase view, cockpit instruments, supply drop
// under parachute, and the final approach to the lit runway.

import { showBanner } from './missions.js';

function airborne(plane, x, y, z, heading, speed, throttle) {
  Object.assign(plane, {
    x, y, z, heading, speed, throttle,
    pitch: 0.05, bank: -0.24, vy: 2, airborne: true, crashed: false,
    propAngle: 0.7,
  });
}

/** Stage `name` on the given plane/sortie; returns the camera view to use. */
export function stageShot(name, plane, sortie, now) {
  if (name === 'cockpit') {
    // Southbound down the west coast toward ring 5, lighthouse ahead.
    airborne(plane, -1240, 372, -260, -2.9, 54, 0.8);
    plane.bank = 0.18; plane.fuel = 71; plane.hull = 94;
    sortie.stage = 0; sortie.ringIndex = 4; sortie.score = 1600; sortie.time = 96;
    return 'cockpit';
  }
  if (name === 'drop') {
    // Westbound over the village, crate away under its parachute.
    airborne(plane, 265, 424, -118, -Math.PI / 2, 47, 0.62);
    plane.bank = 0.12; plane.fuel = 63; plane.hull = 88;
    sortie.stage = 1; sortie.ringIndex = 6; sortie.dropsLanded = 1;
    sortie.score = 2650; sortie.time = 214;
    sortie.crates = [{ x: -175, y: 312, z: 64, vx: -14, vz: 2, vy: -13, landed: false, age: 2.2 }];
    showBanner(sortie, 'SUPPLY AWAY — WATCH HER DOWN', now, 30);
    return 'chase';
  }
  if (name === 'landing') {
    // Final approach to RWY 36 over the approach strobes, town to the right.
    airborne(plane, 328, 216, 1825, -0.03, 39, 0.34);
    plane.pitch = -0.09; plane.bank = 0.14; plane.vy = -4;
    plane.fuel = 41; plane.hull = 84;
    sortie.stage = 2; sortie.ringIndex = 6; sortie.dropsLanded = 2;
    sortie.score = 3900; sortie.time = 332;
    showBanner(sortie, 'FINAL · RWY 36 — GENTLE NOW', now, 30);
    return 'chase';
  }
  // Cover: banking left toward the golden ring, runway below, town and
  // volcano beyond, sea glittering to the left at sunset.
  airborne(plane, 712, 336, 452, -0.4, 53, 0.79);
  plane.fuel = 78; plane.hull = 92;
  sortie.stage = 0; sortie.ringIndex = 0; sortie.score = 0; sortie.time = 41;
  return 'chase';
}
