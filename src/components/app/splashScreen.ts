/**
 * Dismisses the boot splash screen rendered by `index.html`.
 *
 * The splash is painted before the JS bundle loads to avoid a blank page during
 * startup. This fades it out and removes it from the DOM once the React app
 * shell has mounted. Safe to call when the splash is absent (e.g. in tests or
 * if it has already been removed).
 */
export function removeSplashScreen(): void {
  const splash = document.getElementById('splash')
  if (!splash) return

  splash.classList.add('splash--hidden') // trigger the CSS fade-out
  const remove = () => splash.remove()
  splash.addEventListener('transitionend', remove, {once: true})
  // Fallback in case the transition never fires (e.g. reduced motion).
  setTimeout(remove, 400)
}
