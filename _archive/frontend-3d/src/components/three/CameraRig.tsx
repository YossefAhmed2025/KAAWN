import { useImperativeHandle, useRef, type Ref } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import gsap from 'gsap';
import { cameraStops } from '@/config/journey';
import type { Department } from '@/config/departments';

/**
 * Drives the camera along the journey defined in config/journey.ts.
 *
 * Scroll progress is read from a ref every frame rather than from React state.
 * A scroll handler that called setState would re-render the whole scene on
 * every wheel tick; this way scrolling causes zero React renders and the
 * camera is updated inside the render loop where it belongs.
 *
 * Between stops the position and target are interpolated and then damped, so
 * the camera eases into each stop instead of tracking the scrollbar exactly.
 * `flyTo` hands control to GSAP for the click-to-focus move and takes it back
 * when the tween finishes.
 */

export interface CameraRigHandle {
  flyTo: (department: Department) => Promise<void>;
}

const tmpPosition = new THREE.Vector3();
const tmpTarget = new THREE.Vector3();

/** Position and target at an arbitrary point along the path. */
function sampleJourney(progress: number, outPosition: THREE.Vector3, outTarget: THREE.Vector3) {
  const clamped = THREE.MathUtils.clamp(progress, 0, 1);

  let from = cameraStops[0];
  let to = cameraStops[cameraStops.length - 1];

  for (let i = 0; i < cameraStops.length - 1; i += 1) {
    if (clamped >= cameraStops[i].at && clamped <= cameraStops[i + 1].at) {
      from = cameraStops[i];
      to = cameraStops[i + 1];
      break;
    }
  }

  const span = to.at - from.at;
  const raw = span <= 0 ? 0 : (clamped - from.at) / span;
  // Smootherstep: the camera settles at each stop rather than arriving at a
  // constant speed and jerking into the next leg.
  const eased = raw * raw * raw * (raw * (raw * 6 - 15) + 10);

  outPosition.set(
    THREE.MathUtils.lerp(from.position[0], to.position[0], eased),
    THREE.MathUtils.lerp(from.position[1], to.position[1], eased),
    THREE.MathUtils.lerp(from.position[2], to.position[2], eased),
  );
  outTarget.set(
    THREE.MathUtils.lerp(from.target[0], to.target[0], eased),
    THREE.MathUtils.lerp(from.target[1], to.target[1], eased),
    THREE.MathUtils.lerp(from.target[2], to.target[2], eased),
  );
}

export function CameraRig({
  progressRef,
  handleRef,
  enabled = true,
}: {
  progressRef: { current: number };
  handleRef?: Ref<CameraRigHandle>;
  enabled?: boolean;
}) {
  const camera = useThree((s) => s.camera);

  // Where the camera is actually looking, damped towards the sampled target.
  const current = useRef(new THREE.Vector3(...cameraStops[0].position));
  const lookAt = useRef(new THREE.Vector3(...cameraStops[0].target));
  // While a GSAP fly-to is running, scroll must not fight it for the camera.
  const flying = useRef(false);

  useImperativeHandle(
    handleRef,
    () => ({
      flyTo(department) {
        const stop = cameraStops.find((s) => s.department === department.id);
        if (!stop) return Promise.resolve();

        flying.current = true;
        const from = { ...current.current };
        const fromTarget = { ...lookAt.current };

        return new Promise<void>((resolve) => {
          const state = { t: 0 };
          gsap.to(state, {
            t: 1,
            duration: 1.1,
            ease: 'power3.inOut',
            onUpdate() {
              const t = state.t;
              current.current.set(
                THREE.MathUtils.lerp(from.x, stop.position[0], t),
                THREE.MathUtils.lerp(from.y, stop.position[1], t),
                THREE.MathUtils.lerp(from.z, stop.position[2], t),
              );
              lookAt.current.set(
                THREE.MathUtils.lerp(fromTarget.x, stop.target[0], t),
                THREE.MathUtils.lerp(fromTarget.y, stop.target[1], t),
                THREE.MathUtils.lerp(fromTarget.z, stop.target[2], t),
              );
            },
            onComplete() {
              flying.current = false;
              resolve();
            },
          });
        });
      },
    }),
    [],
  );

  useFrame((_, delta) => {
    if (!flying.current && enabled) {
      sampleJourney(progressRef.current, tmpPosition, tmpTarget);

      // Frame-rate independent damping. At 60fps this is a gentle follow; at
      // 144fps it is the same gentle follow, not four times as fast.
      const k = 1 - Math.pow(0.0015, delta);
      current.current.lerp(tmpPosition, k);
      lookAt.current.lerp(tmpTarget, k);
    }

    camera.position.copy(current.current);
    camera.lookAt(lookAt.current);
  });

  return null;
}
