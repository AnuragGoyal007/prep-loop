export const calendarBreakpoints = {
  wide: '(min-width: 961px) and (min-height: 650px)',
  motion: '(prefers-reduced-motion: no-preference)'
};

// Keep the camera sweep and the three review stops on the same stretch of page.
export function calendarScrollRange(stage, wide) {
  return wide
    ? { trigger: stage.closest('.landing-hero-band'), start: 'top 74px', end: 'bottom 56%' }
    : { trigger: stage, start: 'top 80%', end: 'bottom 15%' };
}
