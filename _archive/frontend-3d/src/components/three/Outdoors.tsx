import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';

/**
 * The world the house stands in.
 *
 * A house floating on a flat disc in a void does not read as real however well
 * the house itself is modelled. Three things fix that, and none of them is
 * expensive:
 *
 *  1. **A sky.** A vertical gradient from near-black overhead to a warm band at
 *     the horizon - dusk, matching the brand palette. Drawn into a 2×N canvas
 *     and used as the scene background, so it costs one small texture.
 *  2. **Fog.** Tinted to the horizon colour. It is what makes distance read as
 *     distance, and it hides the edge of the ground without a hard line.
 *  3. **Ground that is not a disc.** A large plane, a paved approach, and low
 *     planting with enough variation to give the eye a sense of scale.
 */

/*
 * The fog and the sky's lowest stop are the SAME colour on purpose.
 *
 * They were not, and the result was a hard seam straight across the view where
 * the fogged ground met a brighter sky - a wall, not a horizon. Distance has
 * to end in the same value the sky begins in, or the eye reads the join.
 */
const HORIZON = '#4a3823';
const ZENITH = '#080c0f';
const GROUND_FAR = '#15171a';

function useSkyTexture() {
  return useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 2;
    canvas.height = 256;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      const gradient = ctx.createLinearGradient(0, 0, 0, 256);
      // Many stops, closely spaced near the bottom: a dusk sky's warmth
      // ramps rather than steps, and two stops produce a visible band.
      gradient.addColorStop(0, ZENITH);
      gradient.addColorStop(0.35, '#0d1319');
      gradient.addColorStop(0.58, '#161c21');
      gradient.addColorStop(0.74, '#242423');
      gradient.addColorStop(0.86, '#332c20');
      gradient.addColorStop(0.94, '#403524');
      gradient.addColorStop(1, HORIZON);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 2, 256);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.mapping = THREE.EquirectangularReflectionMapping;
    return texture;
  }, []);
}

/** A low hedge or shrub. Cheap, and it gives the ground scale. */
function Shrub({
  position,
  scale = 1,
  material,
}: {
  position: [number, number, number];
  scale?: number;
  material: THREE.Material;
}) {
  return (
    <mesh position={position} scale={scale} castShadow receiveShadow>
      <sphereGeometry args={[0.55, 10, 8]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}

/** A slim tree: trunk plus two offset canopies, so it is not a lollipop. */
function Tree({
  position,
  scale = 1,
  trunk,
  leaf,
}: {
  position: [number, number, number];
  scale?: number;
  trunk: THREE.Material;
  leaf: THREE.Material;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 1.5, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.16, 3, 8]} />
        <primitive object={trunk} attach="material" />
      </mesh>
      <mesh position={[0, 3.3, 0]} castShadow>
        <sphereGeometry args={[1.15, 10, 8]} />
        <primitive object={leaf} attach="material" />
      </mesh>
      <mesh position={[0.45, 2.7, 0.2]} castShadow>
        <sphereGeometry args={[0.8, 9, 7]} />
        <primitive object={leaf} attach="material" />
      </mesh>
    </group>
  );
}

export function Outdoors({ lowPower = false }: { lowPower?: boolean }) {
  const scene = useThree((s) => s.scene);
  const sky = useSkyTexture();

  useEffect(() => {
    const previousBackground = scene.background;
    const previousFog = scene.fog;

    scene.background = sky;
    // Starts beyond the house and closes in well before the ground ends, so
    // the plane never shows an edge.
    // Same colour as the sky's horizon stop, and reaching far enough that
    // the ground fades out well before its own edge.
    scene.fog = new THREE.Fog(new THREE.Color(HORIZON), 26, 165);

    return () => {
      scene.background = previousBackground;
      scene.fog = previousFog;
    };
  }, [scene, sky]);

  const m = useMemo(() => {
    const ground = new THREE.MeshStandardMaterial({
      color: GROUND_FAR,
      roughness: 1,
      metalness: 0,
    });
    const paving = new THREE.MeshStandardMaterial({
      color: '#3a3b38',
      roughness: 0.95,
      metalness: 0,
    });
    const leaf = new THREE.MeshStandardMaterial({
      color: '#28331f',
      roughness: 1,
      metalness: 0,
    });
    const trunk = new THREE.MeshStandardMaterial({
      color: '#2e241a',
      roughness: 0.95,
      metalness: 0,
    });
    const hedge = new THREE.MeshStandardMaterial({
      color: '#222c1c',
      roughness: 1,
      metalness: 0,
    });
    return { ground, paving, leaf, trunk, hedge };
  }, []);

  // Planting is laid out once rather than scattered randomly on each render,
  // so the view is the same every time the component mounts.
  const shrubs = useMemo(
    () =>
      [
        [-9.5, 6.4, 1.0],
        [-8.2, 7.6, 0.75],
        [9.4, 6.0, 0.9],
        [10.6, 7.4, 0.7],
        [8.0, 8.2, 1.1],
        [-10.4, 2.0, 0.85],
        [10.2, 1.0, 0.95],
      ] as const,
    [],
  );

  const trees = useMemo(
    () =>
      [
        [-16, -2, 1.15],
        [-19, 6, 0.95],
        [17, -1, 1.05],
        [20, 7, 1.2],
        [-13, 13, 0.9],
        [13, 14, 1.0],
      ] as const,
    [],
  );

  return (
    <group>
      {/* Ground. Large enough that the fog closes before its edge does. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.3, 0]} receiveShadow>
        <planeGeometry args={[400, 400]} />
        <primitive object={m.ground} attach="material" />
      </mesh>

      {/* The approach: a paved strip running to the garage. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-4.6, -0.28, 16]} receiveShadow>
        <planeGeometry args={[5.4, 18]} />
        <primitive object={m.paving} attach="material" />
      </mesh>

      {/* A path to the front steps. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.5, -0.28, 12]} receiveShadow>
        <planeGeometry args={[2.6, 9]} />
        <primitive object={m.paving} attach="material" />
      </mesh>

      {shrubs.map(([x, z, s]) => (
        <Shrub key={`${x}:${z}`} position={[x, 0.15, z]} scale={s} material={m.hedge} />
      ))}

      {!lowPower &&
        trees.map(([x, z, s]) => (
          <Tree
            key={`${x}:${z}`}
            position={[x, -0.3, z]}
            scale={s}
            trunk={m.trunk}
            leaf={m.leaf}
          />
        ))}
    </group>
  );
}
