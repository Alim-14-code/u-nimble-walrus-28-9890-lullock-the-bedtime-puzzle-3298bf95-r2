// input.js — mouse and keyboard for Moon Rings.
// Click a ring to choose it, drag around the circle to turn it gently,
// or hold Left / Right. Tab (and Up / Down) moves between rings.
// Nothing here is fast: every turn is capped, so a fling stays a glide.

import { CENTER_X, CENTER_Y } from './config.js';
import { angleDelta, ringAtPoint, turnRing, turnRingByKeys } from './rings.js';
import { startHum } from './audio.js';

export function createInput(state) {
  return {
    state,
    pointerDown: false,
    dragging: false,
    lastPointerAngle: 0,
    keysHeld: new Set(),
  };
}

export function attachInput(input, canvas) {
  const { state } = input;

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  function pointerAngle(point) {
    return Math.atan2(point.y - CENTER_Y, point.x - CENTER_X);
  }

  canvas.addEventListener('pointerdown', (event) => {
    startHum(state.hum);
    const point = canvasPoint(event);
    const ring = ringAtPoint(state.rings, point.x, point.y, CENTER_X, CENTER_Y);
    input.pointerDown = true;
    if (ring) {
      state.selected = ring.index;
      input.dragging = true;
      input.lastPointerAngle = pointerAngle(point);
      canvas.setPointerCapture(event.pointerId);
    }
  });

  canvas.addEventListener('pointermove', (event) => {
    if (!input.pointerDown || !input.dragging) return;
    const point = canvasPoint(event);
    const angle = pointerAngle(point);
    const delta = angleDelta(input.lastPointerAngle, angle);
    input.lastPointerAngle = angle;
    const ring = state.rings[state.selected];
    if (ring && !ring.aligned) turnRing(ring, delta);
  });

  function endPointer() {
    input.pointerDown = false;
    input.dragging = false;
  }
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      startHum(state.hum);
      const step = event.shiftKey ? -1 : 1;
      state.selected = (state.selected + step + state.rings.length) % state.rings.length;
      return;
    }
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      startHum(state.hum);
      const step = event.key === 'ArrowUp' ? -1 : 1;
      state.selected = (state.selected + step + state.rings.length) % state.rings.length;
      return;
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      startHum(state.hum);
      input.keysHeld.add(event.key);
    }
  });

  window.addEventListener('keyup', (event) => {
    input.keysHeld.delete(event.key);
  });
  window.addEventListener('blur', () => {
    input.keysHeld.clear();
    input.pointerDown = false;
    input.dragging = false;
  });
}

// Apply held keys once per frame: the selected ring turns at a gentle pace.
export function updateInput(input, dt) {
  const { state } = input;
  if (state.breathing.active || state.breathing.done) return;
  const ring = state.rings[state.selected];
  if (!ring || ring.aligned) return;
  let direction = 0;
  if (input.keysHeld.has('ArrowLeft')) direction -= 1;
  if (input.keysHeld.has('ArrowRight')) direction += 1;
  if (direction !== 0) turnRingByKeys(ring, direction, dt);
}
