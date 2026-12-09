import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';

/**
 * The world the house stands in.
 *
 * A house floating on a flat disc in a void does not read as real however well
 * the house itself is modelled. What fixes it, roughly in order of effect per
 * unit of cost:
 *
 *  1. **A sky.** A vertical gradient from near-black overhead to a green band
 *     at the horizon - dusk, matching the brand palette. Drawn into a 2xN
 *     canvas and used as the scene background, so it costs one tiny texture.
 *  2. **Fog.** Tinted to the horizon colour. It is what makes distance read as
 *     distance, and it hides the edge of the ground without a hard line.
 *  3. **Ground that is not a flat fill.** The 400 m plane carries a mottled
 *     canvas texture, tiled, so a huge surface has grain in it. A single flat
 *     colour across that area is the fastest way to make a scene look like a
 *     render instead of a place.
 *  4. **Landscape lighting.** At dusk the lights are the subject. Bollards
 *     down the drive and the path, and a lit pool: almost all of it emissive
 *     geometry rather than real lights, because every real light adds a
 *     per-fragment loop to every standard material in the scene.
 *  5. **Layers between the house and the horizon.** Lawn, gravel verge,
 *     hedge, boundary wall, treeline. Five bands at five distances is what
 *     gives the eye somewhere to travel, and depth is mostly just that.
 */

/*
 * Two skies. The fog colour and the sky's lowest stop are the same value in
 * both, which is the whole trick: distance has to end in the colour the sky
 * begins in, or a hard seam runs across the view where the fogged ground meets
 * a brighter sky.
 */
const SKY = {
  // Night over a forest-green page: the horizon warms to the same green the
  // sections use, so the scene sits in the palette rather than beside it.
  dark: {
    horizon: '#16392a',
    zenith: '#040907',
    ground: '#0a1310',
    stops: ['#060d09', '#09140e', '#0d1f15', '#122a1c', '#163322'],
  },
  light: {
    horizon: '#cfd9e6',
    zenith: '#6ea2e0',
    ground: '#8d9499',
    stops: ['#7eaee4', '#93bbe9', '#aacbef', '#c0d6f2', '#c9dbef'],
  },
} as const;

/**
 * A tiny deterministic generator.
 *
 * The planting and the mottling must look scattered but be identical on every
 * mount - `Math.random` would reshuffle the whole landscape each time the hero
 * remounts, which is visible if you navigate away and back.
 */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function useSkyTexture(light: boolean) {
  return useMemo(() => {
    const sky = light ? SKY.light : SKY.dark;
    const canvas = document.createElement('canvas');
    canvas.width = 2;
    canvas.height = 256;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      const gradient = ctx.createLinearGradient(0, 0, 0, 256);
      // Many stops, closely spaced near the bottom: a dusk sky's warmth
      // ramps rather than steps, and two stops produce a visible band.
      gradient.addColorStop(0, sky.zenith);
      gradient.addColorStop(0.35, sky.stops[0]);
      gradient.addColorStop(0.58, sky.stops[1]);
      gradient.addColorStop(0.74, sky.stops[2]);
      gradient.addColorStop(0.86, sky.stops[3]);
      gradient.addColorStop(0.94, sky.stops[4]);
      gradient.addColorStop(1, sky.horizon);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 2, 256);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.mapping = THREE.EquirectangularReflectionMapping;
    return texture;
  }, [light]);
}

/**
 * Mottling for the ground, as a tiling canvas texture.
 *
 * Soft blotches at two scales, half lighter and half darker than the base.
 * Tiled small enough that the repeat never reads at this camera distance, and
 * it is the difference between a lawn and a coloured rectangle.
 */
function useGroundTexture(repeat: number, seed: number) {
  return useMemo(() => {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, size, size);

      const random = rng(seed);
      for (let i = 0; i < 520; i++) {
        const x = random() * size;
        const y = random() * size;
        const r = 3 + random() * 30;
        const up = random() > 0.5;
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
        gradient.addColorStop(0, up ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.13)');
        gradient.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeat, repeat);
    texture.anisotropy = 4;
    return texture;
  }, [repeat, seed]);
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

/**
 * A tuft of ornamental grass: a few thin cones leaning different ways.
 *
 * Planting that is all spheres reads as topiary. One upright, wispy species
 * mixed in is what makes a bed look planted rather than decorated.
 */
function Grass({
  position,
  scale = 1,
  material,
  seed = 1,
}: {
  position: [number, number, number];
  scale?: number;
  material: THREE.Material;
  seed?: number;
}) {
  const blades = useMemo(() => {
    const random = rng(seed * 7919);
    return Array.from({ length: 7 }, () => ({
      x: (random() - 0.5) * 0.5,
      z: (random() - 0.5) * 0.5,
      h: 0.6 + random() * 0.55,
      tilt: (random() - 0.5) * 0.5,
      turn: random() * Math.PI,
    }));
  }, [seed]);

  return (
    <group position={position} scale={scale}>
      {blades.map((blade, i) => (
        <mesh
          key={i}
          position={[blade.x, blade.h / 2, blade.z]}
          rotation={[blade.tilt, blade.turn, blade.tilt * 0.6]}
          castShadow
        >
          <coneGeometry args={[0.07, blade.h, 4]} />
          <primitive object={material} attach="material" />
        </mesh>
      ))}
    </group>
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

/**
 * A path bollard: a dark post with a glowing head.
 *
 * Emissive geometry, not a light. A row of these reads as a lit path because
 * the eye reads the dots, not the pool of light each one would cast - and ten
 * real point lights would cost more than everything else in this file put
 * together.
 */
function Bollard({
  position,
  post,
  lamp,
  height = 0.68,
}: {
  position: [number, number, number];
  post: THREE.Material;
  lamp: THREE.Material;
  height?: number;
}) {
  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.1, height, 0.1]} />
        <primitive object={post} attach="material" />
      </mesh>
      {/* The lit face is a slot under the cap, which is how a real bollard
          throws light down at the paving rather than into your eyes. */}
      <mesh position={[0, height - 0.09, 0]}>
        <boxGeometry args={[0.13, 0.07, 0.13]} />
        <primitive object={lamp} attach="material" />
      </mesh>
      <mesh position={[0, height + 0.01, 0]} castShadow>
        <boxGeometry args={[0.15, 0.04, 0.15]} />
        <primitive object={post} attach="material" />
      </mesh>
    </group>
  );
}

export function Outdoors({
  light = false,
  lowPower = false,
}: {
  light?: boolean;
  lowPower?: boolean;
}) {
  const scene = useThree((s) => s.scene);
  const sky = useSkyTexture(light);
  const groundMap = useGroundTexture(48, 20260207);
  const lawnMap = useGroundTexture(14, 7731);

  useEffect(() => {
    const previousBackground = scene.background;
    const previousFog = scene.fog;

    scene.background = sky;
    // Same colour as the sky's horizon stop, and reaching far enough that the
    // ground fades out well before its own edge.
    scene.fog = new THREE.Fog(
      new THREE.Color(light ? SKY.light.horizon : SKY.dark.horizon),
      48,
      210,
    );

    return () => {
      scene.background = previousBackground;
      scene.fog = previousFog;
    };
  }, [scene, sky, light]);

  // Canvas textures are not garbage collected off the GPU on their own.
  useEffect(() => () => sky.dispose(), [sky]);
  useEffect(() => () => groundMap.dispose(), [groundMap]);
  useEffect(() => () => lawnMap.dispose(), [lawnMap]);

  const m = useMemo(() => {
    const ground = new THREE.MeshStandardMaterial({
      color: light ? SKY.light.ground : SKY.dark.ground,
      map: groundMap,
      roughness: 1,
      metalness: 0,
    });
    /* The mown lawn: a touch greener and lighter than the land beyond it, with
       a coarser tile, so the garden reads as kept and the distance as wild. */
    const lawn = new THREE.MeshStandardMaterial({
      color: light ? '#7f9a63' : '#16301f',
      map: lawnMap,
      roughness: 1,
      metalness: 0,
    });
    const paving = new THREE.MeshStandardMaterial({
      color: light ? '#b4b8b6' : '#34393a',
      roughness: 0.9,
      metalness: 0,
    });
    /* Gravel: lighter and rougher than the paving, and the band that separates
       planting from hard landscaping everywhere it appears. */
    const gravel = new THREE.MeshStandardMaterial({
      color: light ? '#a39a8c' : '#3f3b33',
      map: groundMap,
      roughness: 1,
      metalness: 0,
    });
    const leaf = new THREE.MeshStandardMaterial({
      color: light ? '#4e6b39' : '#22301d',
      roughness: 1,
      metalness: 0,
    });
    const trunk = new THREE.MeshStandardMaterial({
      color: light ? '#6a5540' : '#2b2219',
      roughness: 0.95,
      metalness: 0,
    });
    /* Darker and greener than it wants to be under this key light: at 2.2
       intensity a mid-green box renders olive, and an olive box the size of
       the flanking hedges reads as a rendered wall. */
    const hedge = new THREE.MeshStandardMaterial({
      color: light ? '#3c5729' : '#131f14',
      roughness: 1,
      metalness: 0,
    });
    const grass = new THREE.MeshStandardMaterial({
      color: light ? '#8d9a5a' : '#39422a',
      roughness: 1,
      metalness: 0,
    });
    const stone = new THREE.MeshStandardMaterial({
      color: light ? '#b9b2a4' : '#56514a',
      roughness: 0.92,
      metalness: 0,
    });
    const post = new THREE.MeshStandardMaterial({
      color: light ? '#3a4044' : '#15191b',
      roughness: 0.4,
      metalness: 0.7,
    });
    const lamp = new THREE.MeshStandardMaterial({
      color: '#ffd79a',
      emissive: '#ffb347',
      emissiveIntensity: light ? 0 : 2.6,
      roughness: 0.4,
      metalness: 0,
    });
    /*
      Still water.

      The sky texture goes on as this material's own envMap, overriding the
      scene's room probe. That is the whole point of the pool: it is the only
      surface that shows the sky back to the camera, so the sky stops being a
      backdrop and starts being something the scene is standing under. With the
      room probe it reflected a grey box and read as a hole cut in the lawn.

      The faint emissive is insurance: at a steep camera angle a mirror shows
      the dark zenith, and a black rectangle in a lawn always reads as missing
      geometry rather than as water.
    */
    const water = new THREE.MeshStandardMaterial({
      color: light ? '#9dbccd' : '#2c4f48',
      envMap: sky,
      roughness: 0.05,
      metalness: 1,
      envMapIntensity: light ? 1 : 1.6,
      emissive: light ? '#000000' : '#0c2822',
      emissiveIntensity: light ? 0 : 0.6,
    });
    /* The pool's own light, as a line in the coping. */
    const poolGlow = new THREE.MeshStandardMaterial({
      color: '#9fe8d2',
      emissive: '#56d3b0',
      emissiveIntensity: light ? 0 : 1.9,
      roughness: 0.5,
      metalness: 0,
    });
    /* The distant treeline. Flat, unlit-looking and heavily fogged: it is a
       silhouette, and giving it detail would only fight the fog. */
    const distant = new THREE.MeshStandardMaterial({
      color: light ? '#5c7363' : '#08140e',
      roughness: 1,
      metalness: 0,
    });
    return {
      ground,
      lawn,
      paving,
      gravel,
      leaf,
      trunk,
      hedge,
      grass,
      stone,
      post,
      lamp,
      water,
      poolGlow,
      distant,
    };
  }, [light, groundMap, lawnMap, sky]);

  /*
   * Planting is laid out once rather than scattered on each render, so the
   * view is the same every time the component mounts.
   */
  const shrubs = useMemo(
    () =>
      [
        [-9.6, 6.4, 1.0],
        [-8.4, 7.8, 0.75],
        [9.4, 6.0, 0.9],
        [10.8, 7.4, 0.7],
        [8.2, 8.4, 1.1],
        [-10.6, 2.0, 0.85],
        [10.4, 1.0, 0.95],
        [-9.0, 12.4, 0.8],
        [12.2, 11.0, 0.9],
        [-2.2, 11.6, 0.6],
        [5.6, 12.0, 0.65],
      ] as const,
    [],
  );

  const grasses = useMemo(
    () =>
      [
        [-8.6, 10.2, 1.0],
        [-7.4, 13.6, 0.85],
        [11.0, 9.0, 1.1],
        [13.0, 13.4, 0.9],
        [-1.2, 14.2, 0.8],
        [4.6, 15.0, 0.95],
        [-11.4, 5.0, 1.05],
        [9.0, 15.8, 0.85],
        [-4.4, 17.4, 0.9],
        [1.0, 18.6, 1.0],
      ] as const,
    [],
  );

  const trees = useMemo(
    () =>
      [
        [-17, -2, 1.3],
        [-20, 6, 1.0],
        [18, -1, 1.15],
        [21, 8, 1.35],
        [-15, 15, 0.95],
        [15, 16, 1.1],
        [-24, -8, 1.2],
        [25, -6, 1.05],
        [-12, 22, 0.9],
        [12, 23, 1.0],
      ] as const,
    [],
  );

  /*
   * The treeline, out where the fog takes over: a ring of cones at mixed
   * radius and height. Plain meshes with no shadows - at this distance they
   * are a silhouette, and a silhouette is all the fog will let through.
   */
  const treeline = useMemo(() => {
    const random = rng(4242);
    return Array.from({ length: 40 }, (_, i) => {
      const angle = (i / 40) * Math.PI * 2 + (random() - 0.5) * 0.18;
      const radius = 82 + random() * 54;
      const scale = 2.6 + random() * 2.4;
      return {
        pos: [Math.cos(angle) * radius, -0.4, Math.sin(angle) * radius] as [
          number,
          number,
          number,
        ],
        scale,
        /* Two overlapping lumps rather than one: a cone at this distance reads
           as a drawn pine, and a mass with an uneven top reads as woodland. */
        lift: 1.5 + random() * 1.0,
        offset: (random() - 0.5) * 1.6,
        second: 0.6 + random() * 0.35,
      };
    });
  }, []);

  return (
    <group>
      {/* Ground. Large enough that the fog closes before its edge does, and
          dropped well under the lawn: two near-coplanar planes this size
          z-fight at the far end of the view. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.45, 0]} receiveShadow>
        <planeGeometry args={[400, 400]} />
        <primitive object={m.ground} attach="material" />
      </mesh>

      {/*
        The garden, as three stacked planes a centimetre apart: mown lawn,
        then the gravel verges, then the paving on top. Layering flat planes
        is far cheaper than cutting one of them to shape, and at this camera
        angle the result is identical.
      */}
      {/*
        One large lawn rather than three panels. The panels had visible
        straight edges where they met the darker land, and a hard rectangle in
        the middle of a field reads as a seam in the model - so the lawn now
        runs out past the fog's near plane in every direction and its own edge
        is never seen.
      */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.292, 10]} receiveShadow>
        <planeGeometry args={[110, 90]} />
        <primitive object={m.lawn} attach="material" />
      </mesh>

      {/* Gravel verges, flanking the drive and the path. */}
      {(
        [
          [-8.3, 16, 1.6, 18],
          [-0.9, 16, 1.6, 18],
          [3.9, 13, 1.3, 11],
          [-0.9, 13, 1.3, 11],
        ] as const
      ).map(([x, z, w, d]) => (
        <mesh
          key={`${x}:${z}`}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[x, -0.286, z]}
          receiveShadow
        >
          <planeGeometry args={[w, d]} />
          <primitive object={m.gravel} attach="material" />
        </mesh>
      ))}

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

      {/*
        The reflecting pool, off the right flank.
        Water is the one surface in the scene that is nearly a mirror, so it is
        the only thing that shows the sky back to the camera - which is what
        makes the sky feel like it is actually over the house rather than
        painted behind it.
      */}
      <group position={[12.6, 0, 6.6]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.14, 0]}>
          <planeGeometry args={[6.4, 4.2]} />
          <primitive object={m.water} attach="material" />
        </mesh>
        {/* Stone coping all the way round, so it is a pool and not a puddle. */}
        {(
          [
            [0, 2.35, 7.2, 0.5],
            [0, -2.35, 7.2, 0.5],
          ] as const
        ).map(([x, z, w, d]) => (
          <mesh key={z} position={[x, -0.16, z]} castShadow receiveShadow>
            <boxGeometry args={[w, 0.26, d]} />
            <primitive object={m.stone} attach="material" />
          </mesh>
        ))}
        {([-3.35, 3.35] as const).map((x) => (
          <mesh key={x} position={[x, -0.16, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.5, 0.26, 4.2]} />
            <primitive object={m.stone} attach="material" />
          </mesh>
        ))}
        {/* A line of light in the coping, read back off the water. */}
        <mesh position={[0, -0.05, -2.18]}>
          <boxGeometry args={[6.0, 0.03, 0.05]} />
          <primitive object={m.poolGlow} attach="material" />
        </mesh>
      </group>

      {/* Bollards down the drive and the path. */}
      {(
        [
          [-7.9, 8.5],
          [-7.9, 13.0],
          [-7.9, 17.5],
          [-1.3, 9.0],
          [-1.3, 12.5],
          [-1.3, 16.0],
          [4.3, 9.0],
          [4.3, 12.5],
          [4.3, 16.0],
          [9.4, 3.2],
        ] as const
      ).map(([x, z]) => (
        <Bollard key={`${x}:${z}`} position={[x, -0.28, z]} post={m.post} lamp={m.lamp} />
      ))}

      {/*
        Two real landscape lights, and only two: one grazing the front of the
        house, one on the drive where the car is parked. Together with the
        emissive bollards and the cove strips on the house, that is enough for
        the eye to accept the whole garden as lit.
      */}
      {!light && (
        <>
          <pointLight position={[-4.8, 0.5, 10.4]} intensity={9} distance={11} color="#ffc98a" />
          <pointLight position={[2.0, 0.4, 14.0]} intensity={6} distance={9} color="#ffc98a" />
        </>
      )}

      {/* A low boundary wall with a hedge behind it, far enough back that the
          fog has started on it: the edge of the property, not of the world. */}
      <mesh position={[0, 0.02, 25]} castShadow receiveShadow>
        <boxGeometry args={[56, 0.64, 0.42]} />
        <primitive object={m.stone} attach="material" />
      </mesh>
      <mesh position={[0, 0.3, 26.1]} castShadow receiveShadow>
        <boxGeometry args={[56, 1.2, 1.5]} />
        <primitive object={m.hedge} attach="material" />
      </mesh>

      {/* A clipped hedge either side of the forecourt, framing the approach.
          Kept low - at full height it blocked the drive and read as masonry. */}
      {([-11.5, 11.8] as const).map((x) => (
        <mesh key={x} position={[x, -0.05, 16]} castShadow receiveShadow>
          <boxGeometry args={[1.2, 0.68, 16]} />
          <primitive object={m.hedge} attach="material" />
        </mesh>
      ))}

      {shrubs.map(([x, z, s]) => (
        <Shrub key={`${x}:${z}`} position={[x, 0.15, z]} scale={s} material={m.hedge} />
      ))}

      {grasses.map(([x, z, s], i) => (
        <Grass
          key={`${x}:${z}`}
          position={[x, -0.28, z]}
          scale={s}
          material={m.grass}
          seed={i + 1}
        />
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

      {!lowPower &&
        treeline.map((tree, i) => (
          <group key={i} position={tree.pos} scale={tree.scale}>
            <mesh position={[0, tree.lift, 0]}>
              <sphereGeometry args={[1.25, 8, 6]} />
              <primitive object={m.distant} attach="material" />
            </mesh>
            <mesh position={[tree.offset, tree.lift * 0.72, tree.offset * 0.5]}>
              <sphereGeometry args={[tree.second, 7, 5]} />
              <primitive object={m.distant} attach="material" />
            </mesh>
          </group>
        ))}
    </group>
  );
}
