import { useState, useEffect } from 'react';

/**
 * Tracks user's reduced-motion preference and device capability
 * so 3D particle counts and animations scale gracefully.
 */
export function useMotionPreference() {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isLowPowerDevice, setIsLowPowerDevice] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const handleChange = (e) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handleChange);

    // Heuristic for weaker/mobile devices
    const cores = navigator.hardwareConcurrency || 4;
    const isMobile = window.innerWidth < 768;
    setIsLowPowerDevice(cores <= 2 || isMobile);

    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  return { prefersReducedMotion, isLowPowerDevice };
}
