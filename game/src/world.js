// The game world: the turkey, the chasing farmer, the obstacles and pickups that
// scroll past, the three stages (farmyard, barn, kitchen) and the win/lose rules.
// The world advances in fixed 1/60 s steps; the renderer only paints the state.

import {
  FIELD, STEP, ESCAPE_DISTANCE, PX_PER_METRE, TURKEY, FARMER, LIVES,
  SPEED, STAGES, SPAWN, POINTS,
} from './config.js';

export const EVENT_HIT = 1;
export const EVENT_OVER = 2;
export const EVENT_ESCAPED = 4;
export const EVENT_PICKUP = 8;
export const EVENT_STAGE = 16;

const OBSTACLES = {
  fence: { w: 46, h: 62, jump: true, label: 'fence' },
  haybale: { w: 74, h: 66, jump: true, label: 'hay bale' },
  pumpkin: { w: 52, h: 48, jump: true, roll: true, label: 'pumpkin' },
  clothesline: { w: 120, h: 150, duck: true, label: 'clothesline' },
  puddle: { w: 110, h: 14, jump: true, slow: true, label: 'puddle' },
  oven: { w: 130, h: 118, jump: true, label: 'oven' },
  knife: { w: 26, h: 90, fall: true, label: 'carving knife' },
};

function stageIndexFor(distance) {
  for (let i = 0; i < STAGES.length; i += 1) {
    if (distance < STAGES[i].until) return i;
  }
  return STAGES.length - 1;
}

function obstaclePoolFor(stage, rng) {
  if (stage === 0) return ['fence', 'haybale', 'pumpkin', 'clothesline', 'puddle'];
  if (stage === 1) return ['haybale', 'pumpkin', 'clothesline', 'fence', 'puddle', 'knife'];
  return ['oven', 'knife', 'clothesline', 'pumpkin', 'haybale', 'fence'];
}

export function createWorld(rng) {
  const state = {
    time: 0,
    distance: 0,
    score: 0,
    lives: LIVES,
    stage: 0,
    speed: SPEED.start,
    turkey: { y: FIELD.groundY - TURKEY.height, vy: 0, grounded: true, ducking: false, invulnerable: 0, shield: false, boost: 0, hidden: false, runPhase: 0 },
    farmer: { gap: FARMER.startGap, caught: false, stride: 0 },
    obstacles: [],
    pickups: [],
    spawnTimer: 1.1,
    cornTimer: 1.4,
    pickupsSpawned: 0,
    over: false,
    escaped: false,
    overReason: '',
    warning: false,
    message: '',
    messageTimer: 0,
  };

  function reset() {
    state.time = 0;
    state.distance = 0;
    state.score = 0;
    state.lives = LIVES;
    state.stage = 0;
    state.speed = SPEED.start;
    state.turkey.y = FIELD.groundY - TURKEY.height;
    state.turkey.vy = 0;
    state.turkey.grounded = true;
    state.turkey.ducking = false;
    state.turkey.invulnerable = 0;
    state.turkey.shield = false;
    state.turkey.boost = 0;
    state.turkey.hidden = false;
    state.turkey.runPhase = 0;
    state.farmer.gap = FARMER.startGap;
    state.farmer.caught = false;
    state.farmer.stride = 0;
    state.obstacles = [];
    state.pickups = [];
    state.spawnTimer = 1.1;
    state.cornTimer = 1.4;
    state.pickupsSpawned = 0;
    state.over = false;
    state.escaped = false;
    state.overReason = '';
    state.warning = false;
    state.message = '';
    state.messageTimer = 0;
  }

  function say(text, seconds = 1.6) {
    state.message = text;
    state.messageTimer = seconds;
  }

  function spawnObstacle() {
    const stage = state.stage;
    const kind = rng.pick(obstaclePoolFor(stage, rng));
    const def = OBSTACLES[kind];
    const ob = {
      kind, x: FIELD.width + 60, y: FIELD.groundY - def.h,
      w: def.w, h: def.h, passed: false, hit: false,
      fallY: null, fallVy: 0, warned: false,
    };
    if (kind === 'knife') {
      // A knife is telegraphed: it hangs above the path, then drops.
      ob.fallY = -120;
      ob.y = -120;
      ob.dropAt = FIELD.width * 0.55 + rng.range(-60, 60);
    }
    if (kind === 'clothesline') ob.y = FIELD.groundY - def.h;
    state.obstacles.push(ob);
    // Sometimes a second low obstacle rides right behind the first.
    if (rng.next() < 0.18 && (kind === 'fence' || kind === 'puddle')) {
      const kind2 = rng.pick(['fence', 'pumpkin']);
      const d2 = OBSTACLES[kind2];
      state.obstacles.push({
        kind: kind2, x: FIELD.width + 60 + def.w + rng.range(100, 160),
        y: FIELD.groundY - d2.h, w: d2.w, h: d2.h, passed: false, hit: false,
        fallY: null, fallVy: 0, warned: false,
      });
    }
  }

  function spawnPickup() {
    state.pickupsSpawned += 1;
    let kind = 'corn';
    if (state.pickupsSpawned % (SPAWN.featherEvery * 2) === 0) kind = 'feather';
    else if (state.pickupsSpawned % SPAWN.chiliEvery === 0) kind = 'chili';
    const high = rng.next() < 0.45;
    state.pickups.push({
      kind,
      x: FIELD.width + 80,
      y: high ? FIELD.groundY - 190 : FIELD.groundY - 46,
      w: 34, h: 34, taken: false, bob: rng.range(0, 6),
    });
  }

  function turkeyBox() {
    const t = state.turkey;
    const h = t.ducking ? TURKEY.duckHeight : TURKEY.height;
    return { x: TURKEY.x, y: t.y + (TURKEY.height - h), w: TURKEY.width, h };
  }

  function overlaps(a, b) {
    return a.x < b.x + b.w - 8 && a.x + a.w - 8 > b.x && a.y < b.y + b.h - 6 && a.y + a.h - 6 > b.y;
  }

  function hurt(source) {
    const t = state.turkey;
    if (t.invulnerable > 0 || state.over) return 0;
    if (t.shield) {
      t.shield = false;
      t.invulnerable = 1.2;
      say('Feather shield saved you!');
      return EVENT_HIT;
    }
    state.lives -= 1;
    t.invulnerable = 1.6;
    state.farmer.gap = Math.max(20, state.farmer.gap - FARMER.hitLoss);
    if (state.lives <= 0) {
      state.over = true;
      state.overReason = source;
      return EVENT_HIT | EVENT_OVER;
    }
    return EVENT_HIT;
  }

  function step(dt, actions, attract) {
    const t = state.turkey;
    const f = state.farmer;
    let events = 0;
    state.time += dt;
    if (state.messageTimer > 0) state.messageTimer -= dt;
    if (t.invulnerable > 0) t.invulnerable -= dt;
    if (t.boost > 0) t.boost -= dt;

    // --- the turkey: jump, duck, gravity, running animation phase.
    const jump = (actions & 1) !== 0;
    const duck = (actions & 2) !== 0;
    t.ducking = duck && t.grounded;
    if (jump && t.grounded && !attract) {
      t.vy = -TURKEY.jumpSpeed;
      t.grounded = false;
      t.ducking = false;
    }
    if (!t.grounded) {
      t.vy = Math.min(TURKEY.maxFall, t.vy + TURKEY.gravity * dt);
      t.y += t.vy * dt;
      if (t.y >= FIELD.groundY - TURKEY.height) {
        t.y = FIELD.groundY - TURKEY.height;
        t.vy = 0;
        t.grounded = true;
      }
    }
    t.runPhase += dt * (state.speed / 40);

    // --- speed and stage.
    const stage = stageIndexFor(state.distance);
    if (stage !== state.stage) {
      state.stage = stage;
      state.score += POINTS.stageClear;
      say(`${STAGES[stage].name} — it gets harder here!`, 2.2);
      events |= EVENT_STAGE;
    }
    const boost = t.boost > 0 ? SPEED.chiliBoost : 1;
    state.speed = Math.min(SPEED.max, SPEED.start + SPEED.perStage * state.stage + state.time * 0.55) * boost;

    // --- the farmer: he gains steadily, faster when close; corn and clean passes push him back.
    const gain = f.gap < FARMER.closeRange ? FARMER.gainRate + FARMER.closeGain : FARMER.gainRate;
    f.gap = Math.max(0, f.gap - gain * dt);
    f.stride += dt * 11;
    state.warning = f.gap < FARMER.closeRange && !state.over;
    if (f.gap <= FARMER.catchGap && !state.over) {
      state.over = true;
      state.overReason = 'caught';
      f.caught = true;
      return events | EVENT_OVER;
    }

    // --- distance and score.
    const moved = state.speed * dt;
    state.distance += moved / PX_PER_METRE;
    state.score += (moved / PX_PER_METRE) * POINTS.metre;
    if (state.distance >= ESCAPE_DISTANCE && !state.over) {
      state.over = true;
      state.escaped = true;
      state.overReason = 'escaped';
      state.score += 500;
      return events | EVENT_ESCAPED | EVENT_OVER;
    }

    // --- spawning.
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      spawnObstacle();
      const interval = Math.max(
        SPAWN.minInterval,
        SPAWN.startInterval - state.time * SPAWN.intervalShrink,
      );
      state.spawnTimer = interval * rng.range(0.85, 1.2);
    }
    state.cornTimer -= dt;
    if (state.cornTimer <= 0) {
      spawnPickup();
      state.cornTimer = SPAWN.cornInterval * rng.range(0.8, 1.3);
    }

    // --- obstacles scroll, fall, collide.
    const box = turkeyBox();
    let hiding = false;
    for (let i = state.obstacles.length - 1; i >= 0; i -= 1) {
      const ob = state.obstacles[i];
      const def = OBSTACLES[ob.kind];
      if (ob.kind === 'knife') {
        // Telegraph, then drop straight down once it is over the path. While it
        // hangs it drifts slowly; once stuck in the ground it scrolls with the world.
        const stuck = ob.y >= FIELD.groundY - ob.h;
        ob.x -= stuck ? moved : moved * 0.35;
        if (ob.x <= ob.dropAt && ob.fallY === -120) {
          ob.fallY = 0;
          ob.warned = true;
        }
        if (ob.fallY !== null && ob.fallY !== -120) {
          ob.fallVy += 2400 * dt;
          ob.fallY += ob.fallVy * dt;
          ob.y = Math.min(FIELD.groundY - ob.h, ob.fallY);
        }
      } else if (ob.kind === 'pumpkin') {
        ob.x -= moved + 90 * dt;
      } else {
        ob.x -= moved;
      }
      if (ob.x + ob.w < -80) {
        state.obstacles.splice(i, 1);
        continue;
      }
      // Hiding: ducking behind a hay bale makes the farmer lose the trail.
      if (ob.kind === 'haybale' && t.ducking && ob.x < TURKEY.x + TURKEY.width && ob.x + ob.w > TURKEY.x) {
        hiding = true;
      }
      if (ob.passed || ob.hit) continue;
      if (ob.x + ob.w < TURKEY.x) {
        ob.passed = true;
        f.gap = Math.min(FARMER.maxGap, f.gap + FARMER.cleanPassGain);
        continue;
      }
      const hitBox = { x: ob.x, y: ob.y, w: ob.w, h: ob.h };
      if (ob.kind === 'clothesline') {
        // The sheets hang from the line down to just above a ducking turkey:
        // duck under them, or take the hit.
        hitBox.y = FIELD.groundY - 150;
        hitBox.h = 90;
      }
      if (ob.kind === 'knife' && ob.y < 40) continue; // still falling in, not a threat yet
      if (!overlaps(box, hitBox)) continue;
      if (def.slow) {
        // A puddle only soaks the turkey: the farmer gains ground.
        ob.hit = true;
        f.gap = Math.max(20, f.gap - 45);
        say('Splash! The farmer gains on you!');
        events |= EVENT_HIT;
        continue;
      }
      ob.hit = true;
      events |= hurt(ob.kind === 'knife' ? 'knife' : ob.kind);
      if (events & EVENT_OVER) return events;
    }
    if (hiding) {
      t.hidden = true;
      f.gap = Math.min(FARMER.maxGap, f.gap + FARMER.hideGain * dt);
    } else {
      t.hidden = false;
    }

    // --- pickups scroll and collect.
    for (let i = state.pickups.length - 1; i >= 0; i -= 1) {
      const p = state.pickups[i];
      p.x -= moved;
      p.bob += dt * 4;
      if (p.x + p.w < -40) {
        state.pickups.splice(i, 1);
        continue;
      }
      if (p.taken) continue;
      const pBox = { x: p.x, y: p.y + Math.sin(p.bob) * 4, w: p.w, h: p.h };
      if (!overlaps(box, pBox)) continue;
      p.taken = true;
      if (p.kind === 'corn') {
        state.score += POINTS.corn;
        f.gap = Math.min(FARMER.maxGap, f.gap + FARMER.cornGain);
      } else if (p.kind === 'feather') {
        state.score += POINTS.feather;
        t.shield = true;
        say('Golden feather! One free hit!');
      } else {
        state.score += POINTS.chili;
        t.boost = 3;
        f.gap = Math.min(FARMER.maxGap, f.gap + 30);
        say('Chili burst! Run, run, run!');
      }
      events |= EVENT_PICKUP;
    }

    return events;
  }

  return { state, reset, step, stageIndexFor, OBSTACLES };
}
