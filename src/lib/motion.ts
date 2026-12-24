// Each Astro route is a new document. No router, scroll interception or always-on JS clock.
const root = document.documentElement;
const system = matchMedia('(prefers-reduced-motion: reduce)');
const fine = matchMedia('(any-pointer: fine)');
const switches = document.querySelectorAll<HTMLButtonElement>('[data-toggle-motion]');
const key = 'genzora-motion';
let preference = readPreference();
function readPreference() {
  try {
    return localStorage.getItem(key) === 'reduced';
  } catch {
    return root.dataset.motion === 'reduced' && !system.matches;
  }
}

// Keep real, selectable text, whitespace, emphasis, line breaks and heading semantics.
function typeset(head: HTMLElement) {
  head.dataset.motionZone = '';
  head.dataset.kinetic = head.closest('.closing')
    ? 'finale'
    : head.matches('.display')
      ? 'title'
      : 'print';
  let order = 0;
  for (const parent of [head, ...head.querySelectorAll('em')]) {
    for (const child of Array.from(parent.childNodes)) {
      if (!(child instanceof Text) || !child.data.trim()) continue;
      const parts = child.data.split(/(\s+)/).filter(Boolean);
      const fragment = new DocumentFragment();
      for (const part of parts) {
        if (!part.trim()) {
          fragment.append(part);
          continue;
        }
        const word = document.createElement('span');
        word.className = 'type-word';
        word.style.setProperty('--beat', String(order++));
        word.textContent = part;
        fragment.append(word);
      }
      child.replaceWith(fragment);
    }
  }
}
document
  .querySelectorAll<HTMLElement>('main :is(.display,.heading):not([data-kinetic])')
  .forEach(typeset);

type Position = { x: number; y: number; progress: number; velocity: number };
const active = new Map<HTMLElement, Position>();
const zones = document.querySelectorAll<HTMLElement>('[data-motion-zone], [data-parallax]');
let frame = 0;
let lastY: number | undefined;
let lastTime = 0;
let velocity = 0;
let pointer: { x: number; y: number } | undefined;
let measure = true;
let slowFrames = 0;
function enabled() {
  return root.dataset.motion === 'expressive' && !root.hasAttribute('data-paused');
}
function schedule() {
  if (!frame && active.size && enabled()) frame = requestAnimationFrame(draw);
}
function reset() {
  lastY = undefined;
  lastTime = velocity = frame = 0;
  measure = true;
}
function sync() {
  cancelAnimationFrame(frame);
  reset();
  root.toggleAttribute('data-paused', document.hidden || !!document.querySelector('dialog[open]'));
  const reduced = system.matches || preference;
  root.dataset.motion = reduced ? 'reduced' : 'expressive';
  if (reduced) root.removeAttribute('data-intro');
  for (const button of switches) {
    const mode = reduced ? 'Reduced motion' : 'Expressive motion';
    const name = system.matches
      ? 'Motion reduced by system settings'
      : reduced
        ? 'Use expressive motion'
        : 'Reduce motion';
    button.setAttribute(
      'aria-label',
      button.classList.contains('full') ? mode + '. ' + name : name,
    );
    button.setAttribute('aria-disabled', String(system.matches));
    button.title = name;
    if (button.classList.contains('full')) button.querySelector('span')!.textContent = mode;
  }
  if (reduced) {
    for (const zone of zones) {
      for (const property of ['--mx', '--my', '--progress', '--velocity'])
        zone.style.removeProperty(property);
    }
    for (const state of active.values()) Object.assign(state, initial());
  }
  schedule();
}
function initial(): Position {
  return { x: 0, y: 0, progress: -1, velocity: 0 };
}
function inView(zone: HTMLElement, visible: boolean) {
  zone.toggleAttribute('data-in-view', visible);
  if (visible) {
    zone.setAttribute('data-entered', '');
    if (zone.hasAttribute('data-parallax')) {
      active.set(zone, initial());
      measure = true;
      schedule();
    }
  } else {
    if (active.delete(zone)) {
      for (const property of ['--mx', '--my', '--velocity']) zone.style.removeProperty(property);
    }
  }
}
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) inView(target as HTMLElement, isIntersecting);
  });
  for (const zone of zones) observer.observe(zone);
  // Horizontal lazy-load thresholds differ across engines. Warm the small contact
  // sheets as a unit just before they enter, including their edge-on neighbours.
  const prepare = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        for (const image of target.querySelectorAll('img')) image.loading = 'eager';
        prepare.unobserve(target);
      }
    },
    { rootMargin: '480px 0px' },
  );
  for (const sheet of document.querySelectorAll('[data-prepare]')) prepare.observe(sheet);
} else {
  for (const zone of zones) zone.setAttribute('data-in-view', '');
  root.dataset.lite = '';
}
const clamp = (n: number) => Math.max(-1, Math.min(1, n));
function draw(now: number) {
  frame = 0;
  if (!enabled()) return;
  const delta = now - lastTime;
  const elapsed = Math.min(64, delta || 16);
  if (lastTime && delta > 38 && delta < 150) slowFrames++;
  else slowFrames = Math.max(0, slowFrames - 1);
  if (slowFrames > 10) root.dataset.lite = '';
  lastTime = now;
  const lite = root.hasAttribute('data-lite');
  const smoothing = 1 - Math.exp(-elapsed / 95);
  const yOffset = scrollY;
  const dy = yOffset - (lastY ?? yOffset);
  lastY = yOffset;
  velocity = lite ? 0 : velocity + (clamp(dy / (elapsed * 2)) - velocity) * smoothing;
  if (Math.abs(velocity) < 0.005) velocity = 0;
  // Group layout reads before any writes. Only visible planes receive updates.
  const height = innerHeight;
  const planes = [...active].map(([zone, state]) => ({
    zone,
    state,
    box: measure || dy || pointer ? zone.getBoundingClientRect() : null,
  }));
  let moving = false;
  for (const { zone, state, box } of planes) {
    if (box && (measure || dy)) {
      const value = Math.max(0, Math.min(1, (height - box.top) / (height + box.height)));
      if (value !== state.progress) zone.style.setProperty('--progress', value.toFixed(4));
      state.progress = value;
    }
    if (velocity !== state.velocity) {
      zone.style.setProperty('--velocity', velocity.toFixed(3));
      state.velocity = velocity;
    }
    const inside =
      !lite &&
      pointer &&
      box &&
      box.width &&
      box.height &&
      pointer.x >= box.left &&
      pointer.x <= box.right &&
      pointer.y >= box.top &&
      pointer.y <= box.bottom;
    const x = inside ? clamp(((pointer!.x - box!.left) * 2) / box!.width - 1) : 0;
    const y = inside ? clamp(((pointer!.y - box!.top) * 2) / box!.height - 1) : 0;
    for (const axis of ['x', 'y'] as const) {
      const end = axis === 'x' ? x : y;
      const dist = end - state[axis];
      if (!dist) continue;
      if (Math.abs(dist) < 0.004) state[axis] = end;
      else {
        moving = true;
        state[axis] += dist * smoothing;
      }
      zone.style.setProperty('--m' + axis, state[axis].toFixed(3));
    }
  }
  measure = false;
  if (moving || (!lite && velocity)) schedule();
  else lastTime = 0;
}

for (const button of switches)
  button.addEventListener('click', () => {
    if (system.matches) return;
    preference = !preference;
    try {
      localStorage.setItem(key, preference ? 'reduced' : 'expressive');
    } catch {}
    sync();
  });
window.addEventListener('storage', (event) => {
  if (event.key === key || !event.key) {
    preference = readPreference();
    sync();
  }
});
system.addEventListener('change', sync);
document.addEventListener('visibilitychange', sync);
const dialogObserver = new MutationObserver(sync);
for (const modal of document.querySelectorAll('dialog'))
  dialogObserver.observe(modal, { attributes: true, attributeFilter: ['open'] });
window.addEventListener('scroll', schedule, { passive: true });
window.addEventListener('resize', () => {
  measure = true;
  schedule();
});
document.addEventListener(
  'pointermove',
  (event) => {
    if (
      !fine.matches ||
      event.pointerType === 'touch' ||
      !enabled() ||
      root.hasAttribute('data-lite')
    )
      return;
    pointer = { x: event.clientX, y: event.clientY };
    schedule();
  },
  { passive: true },
);
document.addEventListener('pointerleave', () => {
  pointer = undefined;
  schedule();
});
window.addEventListener('pagehide', () => {
  cancelAnimationFrame(frame);
  pointer = undefined;
  root.setAttribute('data-paused', '');
});
window.addEventListener('pageshow', (event) => {
  if (event.persisted) {
    preference = readPreference();
    sync();
  }
});
sync();
