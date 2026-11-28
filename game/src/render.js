// Everything the player sees, drawn on one canvas with plain 2D shapes: the
// turkey, the farmer, the farmyard, the barn and the kitchen, the obstacles,
// the HUD and the title / pause / end screens. No images, no fonts to load.

import { FIELD, TURKEY, STAGES, ESCAPE_DISTANCE, PALETTE, FONT } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';
export const SCREEN_ESCAPED = 'escaped';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  window.addEventListener('resize', resize);
  resize();

  function fit() {
    const scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    const ox = (canvas.width - FIELD.width * scale) / 2;
    const oy = (canvas.height - FIELD.height * scale) / 2;
    ctx.setTransform(scale, 0, 0, scale, ox, oy);
    return { scale, ox, oy };
  }

  function drawBackground(state) {
    const stage = state.stage;
    const scroll = state.distance * 12;
    if (stage === 0) {
      // Farmyard: autumn sky, sun, drifting clouds, a red barn and fence posts.
      const sky = ctx.createLinearGradient(0, 0, 0, FIELD.groundY);
      sky.addColorStop(0, PALETTE.skyTop);
      sky.addColorStop(0.6, PALETTE.skyMid);
      sky.addColorStop(1, PALETTE.skyBottom);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, FIELD.width, FIELD.groundY);
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath();
      ctx.arc(1120, 110, 52, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      for (let i = 0; i < 4; i += 1) {
        const cx = ((i * 360 - scroll * 0.2) % 1500 + 1500) % 1500 - 120;
        const cy = 70 + i * 38;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 70, 22, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + 44, cy + 6, 48, 18, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      // Red barn on the horizon.
      ctx.fillStyle = '#a63d2f';
      ctx.fillRect(880 - ((scroll * 0.3) % 1600), 420, 220, 200);
      ctx.fillStyle = '#7e2c21';
      ctx.beginPath();
      ctx.moveTo(860 - ((scroll * 0.3) % 1600), 420);
      ctx.lineTo(990 - ((scroll * 0.3) % 1600), 340);
      ctx.lineTo(1120 - ((scroll * 0.3) % 1600), 420);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f3e2c7';
      ctx.fillRect(960 - ((scroll * 0.3) % 1600), 520, 60, 100);
      // Ground: grass with a dirt track.
      ctx.fillStyle = PALETTE.ground;
      ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
      ctx.fillStyle = PALETTE.dirt;
      ctx.fillRect(0, FIELD.groundY + 34, FIELD.width, 66);
      ctx.fillStyle = PALETTE.groundDark;
      for (let i = 0; i < 24; i += 1) {
        const gx = ((i * 173 - scroll) % 1400 + 1400) % 1400 - 60;
        ctx.fillRect(gx, FIELD.groundY + 6, 26, 8);
      }
    } else if (stage === 1) {
      // The barn: wooden walls, beams, hanging lanterns, hay on the floor.
      ctx.fillStyle = PALETTE.barnWood;
      ctx.fillRect(0, 0, FIELD.width, FIELD.groundY);
      ctx.fillStyle = PALETTE.barnDark;
      for (let i = 0; i < 9; i += 1) ctx.fillRect(i * 160, 0, 10, FIELD.groundY);
      ctx.fillRect(0, 120, FIELD.width, 14);
      ctx.fillRect(0, 330, FIELD.width, 14);
      ctx.fillStyle = '#e8b34b';
      for (let i = 0; i < 3; i += 1) {
        const lx = 260 + i * 380;
        ctx.beginPath();
        ctx.arc(lx, 150, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff3c4';
        ctx.beginPath();
        ctx.arc(lx, 150, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e8b34b';
      }
      ctx.fillStyle = '#c9a227';
      for (let i = 0; i < 6; i += 1) {
        const hx = ((i * 260 - scroll * 0.5) % 1500 + 1500) % 1500 - 80;
        ctx.beginPath();
        ctx.ellipse(hx, FIELD.groundY + 12, 70, 26, 0, Math.PI, 0);
        ctx.fill();
      }
      ctx.fillStyle = '#8a6a2f';
      ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    } else {
      // The kitchen: tiled walls, a window to the fields, hanging pans, a table.
      ctx.fillStyle = PALETTE.kitchenWall;
      ctx.fillRect(0, 0, FIELD.width, FIELD.groundY);
      ctx.strokeStyle = 'rgba(120,70,40,0.25)';
      ctx.lineWidth = 2;
      for (let y = 40; y < FIELD.groundY; y += 64) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(FIELD.width, y); ctx.stroke();
      }
      for (let x = 0; x < FIELD.width; x += 64) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, FIELD.groundY); ctx.stroke();
      }
      // Window with the open fields outside: the way out.
      ctx.fillStyle = '#7ec8e3';
      ctx.fillRect(880, 90, 280, 200);
      ctx.fillStyle = '#7a9e4b';
      ctx.fillRect(880, 230, 280, 60);
      ctx.fillStyle = '#f7b733';
      ctx.beginPath(); ctx.arc(1100, 140, 26, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#5d3a1a';
      ctx.lineWidth = 10;
      ctx.strokeRect(880, 90, 280, 200);
      ctx.beginPath(); ctx.moveTo(1020, 90); ctx.lineTo(1020, 290); ctx.stroke();
      // Hanging pans.
      ctx.strokeStyle = '#3d3d3d';
      ctx.lineWidth = 5;
      for (let i = 0; i < 4; i += 1) {
        const px = 150 + i * 150;
        ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, 60); ctx.stroke();
        ctx.fillStyle = '#555';
        ctx.beginPath(); ctx.arc(px, 90, 34, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#333';
        ctx.beginPath(); ctx.arc(px, 90, 24, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#8a5a2e';
      ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
      ctx.fillStyle = '#a06a35';
      ctx.fillRect(0, FIELD.groundY, FIELD.width, 10);
    }
  }

  function drawTurkey(state) {
    const t = state.turkey;
    const x = TURKEY.x;
    const y = t.y;
    const ducking = t.ducking;
    const blink = t.invulnerable > 0 && Math.floor(state.time * 12) % 2 === 0;
    if (blink) ctx.globalAlpha = 0.35;
    const bob = t.grounded ? Math.sin(t.runPhase) * 3 : 0;
    const legSwing = t.grounded ? Math.sin(t.runPhase) * 10 : 0;
    ctx.save();
    ctx.translate(x, y + bob);
    if (ducking) ctx.translate(0, TURKEY.height - TURKEY.duckHeight);
    // Tail fan.
    const feathers = [PALETTE.featherRed, PALETTE.featherOrange, PALETTE.featherGold, PALETTE.featherOrange, PALETTE.featherRed];
    for (let i = 0; i < 5; i += 1) {
      const a = (-0.9 + i * 0.45) * (ducking ? 0.4 : 1);
      ctx.save();
      ctx.translate(16, 34);
      ctx.rotate(a);
      ctx.fillStyle = feathers[i];
      ctx.beginPath();
      ctx.ellipse(-16, -26, 12, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Body.
    ctx.fillStyle = PALETTE.turkeyBody;
    ctx.beginPath();
    ctx.ellipse(32, 44, 34, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyBelly;
    ctx.beginPath();
    ctx.ellipse(40, 54, 20, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    // Head and neck.
    ctx.fillStyle = PALETTE.turkeyBody;
    ctx.fillRect(52, 2, 12, 26);
    ctx.fillStyle = PALETTE.head;
    ctx.beginPath();
    ctx.arc(60, 8, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.beak;
    ctx.beginPath();
    ctx.moveTo(70, 6); ctx.lineTo(84, 10); ctx.lineTo(70, 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.wattle;
    ctx.beginPath();
    ctx.ellipse(64, 20, 5, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#222';
    ctx.beginPath();
    ctx.arc(63, 5, 2.5, 0, Math.PI * 2);
    ctx.fill();
    // Legs.
    ctx.strokeStyle = '#e8a33c';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(24, 72); ctx.lineTo(24 + legSwing, 78 + (t.grounded ? 0 : -4));
    ctx.moveTo(42, 72); ctx.lineTo(42 - legSwing, 78 + (t.grounded ? 0 : -4));
    ctx.stroke();
    ctx.restore();
    if (blink) ctx.globalAlpha = 1;
    // Shield ring.
    if (t.shield) {
      ctx.strokeStyle = 'rgba(241,196,15,0.9)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x + 32, y + 38, 52, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function drawFarmer(state) {
    const f = state.farmer;
    const gap = f.gap;
    const x = TURKEY.x - gap - 70;
    if (x < -140) return;
    const y = FIELD.groundY - 108;
    const stride = Math.sin(f.stride) * 8;
    ctx.save();
    ctx.translate(x, y);
    // Legs.
    ctx.strokeStyle = PALETTE.farmerOveralls;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(28, 66); ctx.lineTo(28 + stride, 104);
    ctx.moveTo(48, 66); ctx.lineTo(48 - stride, 104);
    ctx.stroke();
    // Body: overalls and shirt.
    ctx.fillStyle = PALETTE.farmerOveralls;
    ctx.fillRect(18, 34, 42, 40);
    ctx.fillStyle = PALETTE.farmerShirt;
    ctx.fillRect(14, 30, 50, 22);
    // Arm reaching out with a pitchfork.
    ctx.strokeStyle = PALETTE.farmerSkin;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(58, 40); ctx.lineTo(82, 26);
    ctx.stroke();
    ctx.strokeStyle = '#8a6a2f';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(70, 90); ctx.lineTo(92, 6);
    ctx.stroke();
    ctx.strokeStyle = '#d7dde6';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(92, 6); ctx.lineTo(86, -8);
    ctx.moveTo(92, 6); ctx.lineTo(94, -10);
    ctx.moveTo(92, 6); ctx.lineTo(100, -6);
    ctx.stroke();
    // Head, hat and angry brows.
    ctx.fillStyle = PALETTE.farmerSkin;
    ctx.beginPath();
    ctx.arc(40, 18, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.farmerHat;
    ctx.beginPath();
    ctx.ellipse(40, 6, 24, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(26, -12, 28, 16);
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(32, 14); ctx.lineTo(40, 17);
    ctx.moveTo(48, 14); ctx.lineTo(40, 17);
    ctx.stroke();
    ctx.fillStyle = '#222';
    ctx.beginPath(); ctx.arc(35, 20, 2, 0, Math.PI * 2); ctx.arc(45, 20, 2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawObstacles(state) {
    for (const ob of state.obstacles) {
      const { x, y, w, h, kind } = ob;
      if (kind === 'fence') {
        ctx.fillStyle = '#8a5a2e';
        ctx.fillRect(x, y + 8, w, 10);
        ctx.fillRect(x, y + 34, w, 10);
        ctx.fillRect(x + 4, y, 8, h);
        ctx.fillRect(x + w - 12, y, 8, h);
      } else if (kind === 'haybale') {
        ctx.fillStyle = '#d8a93c';
        ctx.beginPath();
        ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#a67c1a';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(x + w / 2, y + h / 2, w / 2 - 10, h / 2 - 10, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (kind === 'pumpkin') {
        ctx.fillStyle = '#e67e22';
        ctx.beginPath();
        ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#c85a10';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x + w / 2 - 10, y + 6); ctx.lineTo(x + w / 2 - 10, y + h - 6);
        ctx.moveTo(x + w / 2 + 10, y + 6); ctx.lineTo(x + w / 2 + 10, y + h - 6);
        ctx.stroke();
        ctx.fillStyle = '#4e9e3f';
        ctx.fillRect(x + w / 2 - 3, y - 8, 6, 12);
      } else if (kind === 'clothesline') {
        ctx.strokeStyle = '#5d3a1a';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(x - 10, y + 4); ctx.lineTo(x + w + 10, y + 4); ctx.stroke();
        ctx.fillStyle = '#7fb3d5';
        ctx.fillRect(x + 8, y + 6, 34, 84);
        ctx.fillStyle = '#f3e2c7';
        ctx.fillRect(x + 50, y + 6, 34, 84);
        ctx.fillStyle = '#e8a33c';
        ctx.fillRect(x + 88, y + 6, 26, 84);
        ctx.fillStyle = '#5d3a1a';
        ctx.fillRect(x - 14, y, 8, h);
        ctx.fillRect(x + w + 6, y, 8, h);
      } else if (kind === 'puddle') {
        ctx.fillStyle = '#5d9bd5';
        ctx.beginPath();
        ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.beginPath();
        ctx.ellipse(x + w / 2 - 18, y + h / 2 - 2, 22, 3, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (kind === 'oven') {
        ctx.fillStyle = PALETTE.oven;
        roundRect(ctx, x, y, w, h, 8);
        ctx.fill();
        ctx.fillStyle = '#222';
        roundRect(ctx, x + 14, y + 18, w - 28, 56, 6);
        ctx.fill();
        ctx.fillStyle = PALETTE.ovenFire;
        ctx.beginPath();
        ctx.moveTo(x + 26, y + 66);
        ctx.lineTo(x + 40, y + 30);
        ctx.lineTo(x + 52, y + 66);
        ctx.lineTo(x + 66, y + 34);
        ctx.lineTo(x + 80, y + 66);
        ctx.lineTo(x + 94, y + 30);
        ctx.lineTo(x + 104, y + 66);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#999';
        ctx.fillRect(x + 18, y + 84, w - 36, 10);
        ctx.fillStyle = '#eee';
        ctx.font = 'bold 15px ' + FONT;
        ctx.textAlign = 'center';
        ctx.fillText('HOT!', x + w / 2, y + h - 8);
      } else if (kind === 'knife') {
        // Telegraph: a red "!" while it hangs, then the falling blade.
        if (y < 40) {
          ctx.fillStyle = PALETTE.danger;
          ctx.font = 'bold 34px ' + FONT;
          ctx.textAlign = 'center';
          ctx.fillText('!', x + w / 2, 60);
        }
        ctx.save();
        ctx.translate(x + w / 2, y + h / 2);
        ctx.fillStyle = PALETTE.knifeBlade;
        ctx.beginPath();
        ctx.moveTo(-6, -h / 2 + 6); ctx.lineTo(10, -h / 2 + 22); ctx.lineTo(6, h / 2 - 26); ctx.lineTo(-10, h / 2 - 26);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = PALETTE.knifeHandle;
        ctx.fillRect(-8, h / 2 - 28, 16, 26);
        ctx.restore();
      }
    }
  }

  function drawPickups(state) {
    for (const p of state.pickups) {
      if (p.taken) continue;
      const bobY = p.y + Math.sin(p.bob) * 4;
      if (p.kind === 'corn') {
        ctx.fillStyle = PALETTE.corn;
        ctx.beginPath();
        ctx.ellipse(p.x + 17, bobY + 17, 12, 16, 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = PALETTE.cornLeaf;
        ctx.beginPath();
        ctx.ellipse(p.x + 8, bobY + 28, 10, 5, -0.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'feather') {
        ctx.fillStyle = PALETTE.featherGold;
        ctx.beginPath();
        ctx.ellipse(p.x + 17, bobY + 17, 9, 16, 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#b7950b';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(p.x + 17, bobY + 4); ctx.lineTo(p.x + 17, bobY + 30); ctx.stroke();
      } else {
        ctx.fillStyle = PALETTE.chili;
        ctx.beginPath();
        ctx.ellipse(p.x + 17, bobY + 17, 8, 16, -0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#4e9e3f';
        ctx.fillRect(p.x + 20, bobY + 2, 5, 8);
      }
    }
  }

  function drawHud(state, best) {
    ctx.fillStyle = 'rgba(43,33,24,0.82)';
    roundRect(ctx, 16, 14, 640, 64, 12);
    ctx.fill();
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 26px ' + FONT;
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE ${Math.floor(state.score)}`, 34, 44);
    ctx.font = '20px ' + FONT;
    ctx.fillText(`${Math.floor(state.distance)} m  ·  ${STAGES[state.stage].name}`, 34, 68);
    ctx.fillStyle = PALETTE.danger;
    for (let i = 0; i < 3; i += 1) {
      const hx = 548 + i * 36;
      ctx.beginPath();
      ctx.moveTo(hx, 52);
      ctx.bezierCurveTo(hx - 12, 38, hx - 20, 52, hx, 62);
      ctx.bezierCurveTo(hx + 20, 52, hx + 12, 38, hx, 52);
      ctx.fillStyle = i < state.lives ? PALETTE.danger : 'rgba(255,255,255,0.25)';
      ctx.fill();
    }
    // Progress to the kitchen window.
    ctx.fillStyle = 'rgba(43,33,24,0.82)';
    roundRect(ctx, FIELD.width - 316, 14, 300, 84, 12);
    ctx.fill();
    ctx.fillStyle = PALETTE.text;
    ctx.font = '16px ' + FONT;
    ctx.fillText('ESCAPE', FIELD.width - 298, 38);
    const prog = Math.min(1, state.distance / ESCAPE_DISTANCE);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    roundRect(ctx, FIELD.width - 298, 48, 264, 14, 7);
    ctx.fill();
    ctx.fillStyle = PALETTE.good;
    roundRect(ctx, FIELD.width - 298, 48, 264 * prog, 14, 7);
    ctx.fill();
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '15px ' + FONT;
    ctx.fillText(`BEST ${best}`, FIELD.width - 298, 80);
    // Farmer warning.
    if (state.warning) {
      const flash = Math.floor(state.time * 6) % 2 === 0;
      ctx.fillStyle = flash ? PALETTE.danger : '#fff';
      ctx.font = 'bold 30px ' + FONT;
      ctx.textAlign = 'center';
      ctx.fillText("HE'S RIGHT BEHIND YOU!", FIELD.width / 2, 130);
    }
    if (state.messageTimer > 0 && state.message) {
      ctx.fillStyle = 'rgba(43,33,24,0.75)';
      const w = ctx.measureText(state.message).width + 36;
      roundRect(ctx, FIELD.width / 2 - w / 2, 150, w, 40, 10);
      ctx.fill();
      ctx.fillStyle = PALETTE.text;
      ctx.font = 'bold 20px ' + FONT;
      ctx.textAlign = 'center';
      ctx.fillText(state.message, FIELD.width / 2, 178);
    }
  }

  // Touch controls are the page's HTML buttons (shown only on touch devices by
  // CSS); the canvas draws none, so desktop screenshots stay clean.

  function drawTitle(state, best) {
    drawBackground(state);
    drawTurkey(state);
    ctx.fillStyle = 'rgba(43,33,24,0.45)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f1c40f';
    ctx.font = 'bold 92px ' + FONT;
    ctx.fillText('GOBBLE RUN', FIELD.width / 2, 190);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 34px ' + FONT;
    ctx.fillText('The turkey escapes Thanksgiving dinner!', FIELD.width / 2, 250);
    ctx.font = '24px ' + FONT;
    ctx.fillText('Jump the fences, duck the clotheslines, dodge the carving knives', FIELD.width / 2, 310);
    ctx.fillText('and the hot oven — outrun the farmer from the farmyard to the kitchen window.', FIELD.width / 2, 344);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '22px ' + FONT;
    ctx.fillText('SPACE / CLICK / TAP — jump      DOWN — duck & hide in the hay', FIELD.width / 2, 410);
    ctx.fillText('Grab corn to slow the farmer down. 3 hearts. Reach 2000 m to escape!', FIELD.width / 2, 444);
    ctx.fillStyle = '#f1c40f';
    ctx.font = 'bold 30px ' + FONT;
    const pulse = 0.7 + Math.sin(state.time * 3) * 0.3;
    ctx.globalAlpha = pulse;
    ctx.fillText('PRESS SPACE OR CLICK TO START', FIELD.width / 2, 520);
    ctx.globalAlpha = 1;
    if (best > 0) {
      ctx.fillStyle = PALETTE.text;
      ctx.font = '22px ' + FONT;
      ctx.fillText(`Best score: ${best}`, FIELD.width / 2, 566);
    }
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(43,33,24,0.6)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 64px ' + FONT;
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', FIELD.width / 2, 330);
    ctx.font = '24px ' + FONT;
    ctx.fillText('Press P or Space to keep running', FIELD.width / 2, 390);
  }

  function drawOver(state, best, escaped) {
    ctx.fillStyle = escaped ? 'rgba(30,60,30,0.62)' : 'rgba(60,20,16,0.62)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.textAlign = 'center';
    if (escaped) {
      ctx.fillStyle = '#7bc96f';
      ctx.font = 'bold 84px ' + FONT;
      ctx.fillText('ESCAPED!', FIELD.width / 2, 230);
      ctx.fillStyle = PALETTE.text;
      ctx.font = '30px ' + FONT;
      ctx.fillText('Through the kitchen window and into the woods —', FIELD.width / 2, 300);
      ctx.fillText('no Thanksgiving dinner for this turkey!', FIELD.width / 2, 340);
    } else {
      ctx.fillStyle = PALETTE.danger;
      ctx.font = 'bold 84px ' + FONT;
      ctx.fillText(state.overReason === 'caught' ? 'CAUGHT!' : 'GAME OVER', FIELD.width / 2, 230);
      ctx.fillStyle = PALETTE.text;
      ctx.font = '30px ' + FONT;
      ctx.fillText(state.overReason === 'caught'
        ? 'The farmer got you. Dinner is served…'
        : 'Out of hearts — the oven wins this time.', FIELD.width / 2, 300);
    }
    ctx.fillStyle = '#f1c40f';
    ctx.font = 'bold 34px ' + FONT;
    ctx.fillText(`Score ${Math.floor(state.score)}   ·   ${Math.floor(state.distance)} m`, FIELD.width / 2, 410);
    ctx.fillStyle = PALETTE.text;
    ctx.font = '24px ' + FONT;
    ctx.fillText(`Best score: ${best}`, FIELD.width / 2, 452);
    ctx.fillStyle = '#f1c40f';
    ctx.font = 'bold 28px ' + FONT;
    const pulse = 0.7 + Math.sin(state.time * 3) * 0.3;
    ctx.globalAlpha = pulse;
    ctx.fillText('PRESS SPACE OR CLICK TO RUN AGAIN', FIELD.width / 2, 530);
    ctx.globalAlpha = 1;
  }

  function draw(state, screen, best) {
    fit();
    ctx.clearRect(0, 0, FIELD.width, FIELD.height);
    if (screen === SCREEN_TITLE) {
      drawTitle(state, best);
      return;
    }
    drawBackground(state);
    drawPickups(state);
    drawObstacles(state);
    drawFarmer(state);
    drawTurkey(state);
    drawHud(state, best);
    if (screen === SCREEN_PAUSED) drawPaused();
    else if (screen === SCREEN_OVER) drawOver(state, best, false);
    else if (screen === SCREEN_ESCAPED) drawOver(state, best, true);
  }

  return { draw, SCREEN_TITLE, SCREEN_PLAY, SCREEN_PAUSED, SCREEN_OVER, SCREEN_ESCAPED };
}
