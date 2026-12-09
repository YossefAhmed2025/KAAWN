import { useEffect, useState } from 'react';

export interface DeviceCapability {
  /** The 3D scene should not run at all. */
  fallback: boolean;
  /** Run the scene, but cheaply: lower DPR, no shadows, no post-processing. */
  lowPower: boolean;
  reducedMotion: boolean;
}

/**
 * Decides whether this device gets the 3D tour, a cheap 3D tour, or the
 * static fallback.
 *
 * The checks are deliberately boring and reliable - a reduced-motion
 * preference, a missing WebGL context, a small screen, a low core count - and
 * each one has a clear reason. There is no user-agent sniffing: a device that
 * can run the scene gets to, whatever it calls itself.
 */
function detectWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      canvas.getContext('webgl2') ??
        canvas.getContext('webgl') ??
        canvas.getContext('experimental-webgl'),
    );
  } catch {
    return false;
  }
}

export function useDeviceCapability(): DeviceCapability {
  const [capability, setCapability] = useState<DeviceCapability>(() => ({
    fallback: false,
    lowPower: false,
    reducedMotion: false,
  }));

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const coarseQuery = window.matchMedia('(hover: none) and (pointer: coarse)');

    const evaluate = () => {
      const reducedMotion = motionQuery.matches;
      const hasWebGL = detectWebGL();
      const cores = navigator.hardwareConcurrency ?? 4;
      const narrow = window.innerWidth < 760;

      setCapability({
        // A camera that moves on scroll is exactly what reduced-motion asks
        // us not to do, so that preference opts out of the tour entirely.
        fallback: reducedMotion || !hasWebGL,
        lowPower: coarseQuery.matches || narrow || cores <= 4,
        reducedMotion,
      });
    };

    evaluate();
    motionQuery.addEventListener('change', evaluate);
    coarseQuery.addEventListener('change', evaluate);
    window.addEventListener('resize', evaluate);
    return () => {
      motionQuery.removeEventListener('change', evaluate);
      coarseQuery.removeEventListener('change', evaluate);
      window.removeEventListener('resize', evaluate);
    };
  }, []);

  return capability;
}
