/** Keep the last developed print on screen until the requested foreground image decodes.
 * The generation check protects quick changes, including a return to the first choice.
 */
export function previewTray(tray: HTMLElement) {
  const frames = Array.from(tray.children) as HTMLElement[];
  let generation = 0;
  return async (index: number, deferred = false) => {
    const request = ++generation;
    const target = frames[index];
    const photos = target.querySelectorAll<HTMLImageElement>('img');
    if (!deferred && target.hidden && photos.length) {
      tray.setAttribute('aria-busy', 'true');
      // Only fetch the requested set. Photo labels any failed images independently.
      await Promise.allSettled(
        [...photos].map((photo) => {
          photo.loading = 'eager';
          return photo.decode();
        }),
      );
    }
    if (generation !== request) return;
    frames.forEach((frame) => {
      frame.hidden = frame !== target;
    });
    tray.removeAttribute('aria-busy');
  };
}

/** Keep real links for no-script navigation and opening the destination in a new tab. */
export function previewButtons(links: HTMLAnchorElement[], choose: (index: number) => void) {
  links.forEach((link, i) => {
    link.setAttribute('role', 'button');
    link.setAttribute('aria-pressed', String(i === 0));
    link.onclick = (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      choose(i);
    };
    link.onkeydown = (event) => {
      if (event.key === ' ') {
        event.preventDefault();
        if (!event.repeat) choose(i);
      }
    };
  });
}
