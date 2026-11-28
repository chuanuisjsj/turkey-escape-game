// Keyboard, mouse and touch input, all feeding the same three actions.
// Keyboard: Space / ArrowUp / W = jump, ArrowDown / S = duck, P = pause,
// M = mute, Enter / Space = confirm (start / restart).
// Mouse: click = jump. Touch: tap = jump, swipe down or hold the DUCK button = duck.
// Two on-screen buttons (JUMP / DUCK) are drawn by the renderer; this module only
// reports which of them is being pressed, via the buttons element's data attributes.

export const ACTION_JUMP = 1;
export const ACTION_DUCK = 2;
export const ACTION_CONFIRM = 4;
export const ACTION_PAUSE = 8;
export const ACTION_MUTE = 16;

export function createInput(canvas) {
  const keys = new Set();
  let jumpQueued = false;
  let duckHeld = false;
  let confirmQueued = false;
  let pauseQueued = false;
  let muteQueued = false;
  let touchStartY = null;
  let touchStartX = null;

  function pressJump() { jumpQueued = true; }
  function pressConfirm() { confirmQueued = true; }

  function onKeyDown(event) {
    if (event.repeat) return;
    const code = event.code;
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
      pressJump();
      pressConfirm();
      event.preventDefault();
    } else if (code === 'ArrowDown' || code === 'KeyS') {
      keys.add('duck');
      event.preventDefault();
    } else if (code === 'Enter') {
      pressConfirm();
    } else if (code === 'KeyP' || code === 'Escape') {
      pauseQueued = true;
    } else if (code === 'KeyM') {
      muteQueued = true;
    }
  }

  function onKeyUp(event) {
    if (event.code === 'ArrowDown' || event.code === 'KeyS') keys.delete('duck');
  }

  function onPointerDown(event) {
    // A tap anywhere on the canvas jumps; the renderer draws the buttons and the
    // game loop reads their pressed state from the DOM, not from here.
    if (event.target === canvas) {
      pressJump();
      pressConfirm();
    }
  }

  function onTouchStart(event) {
    const t = event.changedTouches[0];
    touchStartX = t.clientX;
    touchStartY = t.clientY;
  }

  function onTouchEnd(event) {
    if (touchStartY === null) return;
    const t = event.changedTouches[0];
    const dy = t.clientY - touchStartY;
    const dx = t.clientX - touchStartX;
    if (dy > 40 && Math.abs(dy) > Math.abs(dx)) {
      keys.add('duck');
      setTimeout(() => keys.delete('duck'), 350);
    } else if (Math.abs(dy) < 24 && Math.abs(dx) < 24) {
      pressJump();
      pressConfirm();
    }
    touchStartY = null;
    touchStartX = null;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('touchstart', onTouchStart, { passive: true });
  canvas.addEventListener('touchend', onTouchEnd, { passive: true });

  // The two on-screen buttons live in the page; they set these flags directly.
  function setButton(name, down) {
    if (name === 'jump' && down) pressJump();
    if (name === 'jump' && down) pressConfirm();
    if (name === 'duck') {
      if (down) keys.add('duck');
      else keys.delete('duck');
    }
    duckHeld = name === 'duck' ? down : duckHeld;
  }

  return {
    setButton,
    isDucking() {
      return keys.has('duck') || duckHeld;
    },
    takeActions() {
      let actions = 0;
      if (jumpQueued) actions |= ACTION_JUMP;
      if (keys.has('duck') || duckHeld) actions |= ACTION_DUCK;
      if (confirmQueued) actions |= ACTION_CONFIRM;
      if (pauseQueued) actions |= ACTION_PAUSE;
      if (muteQueued) actions |= ACTION_MUTE;
      jumpQueued = false;
      confirmQueued = false;
      pauseQueued = false;
      muteQueued = false;
      return actions;
    },
  };
}
