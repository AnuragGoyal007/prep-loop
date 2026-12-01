import { useEffect } from 'react';
import VanillaTilt from 'vanilla-tilt';

/**
 * Attaches subtle VanillaTilt 3D hover physics to a DOM ref while
 * automatically disabling on touch devices or when prefers-reduced-motion is active.
 */
export default function useVanillaTilt(ref, options = {}) {
  const {
    max = 6,
    speed = 450,
    perspective = 1100,
    scale = 1.01,
    glare = true,
    maxGlare = 0.1,
    gyroscope = false,
    disabled = false
  } = options;

  useEffect(() => {
    const element = ref.current;
    if (!element || disabled || typeof window === 'undefined') return undefined;

    const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const coarseQuery = window.matchMedia?.('(pointer: coarse)');

    if (motionQuery?.matches || coarseQuery?.matches) {
      return undefined;
    }

    VanillaTilt.init(element, {
      max,
      speed,
      perspective,
      scale,
      glare,
      'max-glare': maxGlare,
      gyroscope,
      easing: 'cubic-bezier(.03,.98,.52,.99)'
    });

    const handlePreferenceChange = () => {
      if (motionQuery?.matches || coarseQuery?.matches) {
        element.vanillaTilt?.destroy();
      }
    };

    motionQuery?.addEventListener?.('change', handlePreferenceChange);
    coarseQuery?.addEventListener?.('change', handlePreferenceChange);

    return () => {
      motionQuery?.removeEventListener?.('change', handlePreferenceChange);
      coarseQuery?.removeEventListener?.('change', handlePreferenceChange);
      element.vanillaTilt?.destroy();
    };
  }, [ref, max, speed, perspective, scale, glare, maxGlare, gyroscope, disabled]);
}
