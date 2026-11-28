// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules
// forward from a fresh world for a fixed number of steps, steered by a simple
// autopilot (jump the fences and knives, duck the clotheslines, chase nothing),
// so the frame is what a short game really looks like and the same seed always
// gives the same frame. The end scene's pilot never jumps, so the turkey is
// caught out quickly, as a hurried player is.

import { FIELD, STEP, TURKEY } from './config.js';
import { EVENT_OVER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 5;
const PLAY_SECONDS = 12;
const END_LIMIT_SECONDS = 120;

/** How far ahead of the turkey the pilot reacts, in pixels: a late jump, so one
 * jump clears a whole cluster and the turkey is still up when the last piece passes. */
const JUMP_RANGE = 140;
const DUCK_RANGE = 185;

/** The pilot's choice for this step: a bitmask of 1 = jump, 2 = duck. */
function autopilot(state) {
  const turkey = state.turkey;
  let actions = 0;
  let nearest = null;
  for (const ob of state.obstacles) {
    if (ob.x + ob.w < TURKEY.x - 10) continue;
    if (nearest === null || ob.x < nearest.x) nearest = ob;
  }
  if (nearest === null) return actions;
  const front = nearest.x - (TURKEY.x + TURKEY.width);
  if (nearest.kind === 'clothesline') {
    if (front < DUCK_RANGE && nearest.x + nearest.w > TURKEY.x) actions |= 2;
    return actions;
  }
  if (nearest.kind === 'knife') {
    // A knife stuck in the path, or one about to land on it: jump over it.
    const threatening = nearest.y > 40;
    if (threatening && front < JUMP_RANGE + 30) actions |= 1;
    return actions;
  }
  if (front < JUMP_RANGE && turkey.grounded) actions |= 1;
  return actions;
}

/**
 * Set `world` to the named scene (start, play or end; any other name is start) and
 * return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    for (let index = 0; index < START_SECONDS / STEP; index += 1) world.step(STEP, 0, true);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const limit = name === 'end' ? END_LIMIT_SECONDS : PLAY_SECONDS;
  const badPilot = name === 'end';
  for (let index = 0; index < limit / STEP; index += 1) {
    const actions = badPilot ? 0 : autopilot(world.state);
    if (world.step(STEP, actions, false) & EVENT_OVER) break;
  }
  const over = world.state.over;
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: Math.floor(world.state.score) };
}
