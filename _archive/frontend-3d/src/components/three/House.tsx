import { useMemo } from 'react';
import * as THREE from 'three';

/**
 * The KAWN house.
 *
 * Still built from boxes - no model file - but built the way a house is built
 * rather than as a stack of slabs. The things that make it read as a real
 * building, in rough order of how much they matter:
 *
 *  1. **Window openings.** A wall with a hole in it, made of a sill, a header
 *     and two jambs, with a frame and glass in the hole. A flat box with a
 *     darker box stuck on the front never looks like a window.
 *  2. **Warm light inside.** It is dusk. Light spilling out of the openings is
 *     what separates a house from a model of a house.
 *  3. **Human proportions.** 2.4 m door, 1.4 m windows with a 0.9 m sill,
 *     3.2 m floor to floor. Everything else is measured against those.
 *  4. **More than one material.** Warm plaster, dark timber cladding, glass,
 *     dark metal - lit by the same low sun, so they separate by value.
 */

/* Dimensions, in metres. Everything below is derived from these. */
const W = 14; // width, X
const D = 9; // depth, Z
const WALL = 0.22;
const FLOOR_H = 3.2;
const UPPER_H = 3.0;
const PARAPET = 0.5;

const GROUND_Y = 0;
const UPPER_Y = FLOOR_H;
const ROOF_Y = FLOOR_H + UPPER_H;

const HALF_W = W / 2;
const HALF_D = D / 2;

interface Opening {
  /** Centre along the wall's length, in metres from the wall's centre. */
  at: number;
  width: number;
  height: number;
  /** Height of the opening's bottom edge above the wall's base. */
  sill: number;
}

/**
 * A wall with holes in it.
 *
 * Emits the solid pieces around each opening - the band below, the band above,
 * and the piers between - rather than one box with decoration on top. Openings
 * must be given left to right and must not overlap.
 */
function PiercedWall({
  length,
  height,
  thickness,
  openings,
  material,
}: {
  length: number;
  height: number;
  thickness: number;
  openings: Opening[];
  material: THREE.Material;
}) {
  const pieces = useMemo(() => {
    const out: { size: [number, number, number]; pos: [number, number, number] }[] = [];
    const sorted = [...openings].sort((a, b) => a.at - b.at);
    let cursor = -length / 2;

    for (const hole of sorted) {
      const left = hole.at - hole.width / 2;
      const right = hole.at + hole.width / 2;

      // Full-height pier before the opening.
      if (left > cursor) {
        const pierW = left - cursor;
        out.push({
          size: [pierW, height, thickness],
          pos: [cursor + pierW / 2, height / 2, 0],
        });
      }

      // Below the opening.
      if (hole.sill > 0) {
        out.push({
          size: [hole.width, hole.sill, thickness],
          pos: [hole.at, hole.sill / 2, 0],
        });
      }

      // Above the opening.
      const headTop = hole.sill + hole.height;
      if (headTop < height) {
        const headH = height - headTop;
        out.push({
          size: [hole.width, headH, thickness],
          pos: [hole.at, headTop + headH / 2, 0],
        });
      }

      cursor = right;
    }

    // Pier after the last opening.
    if (cursor < length / 2) {
      const pierW = length / 2 - cursor;
      out.push({
        size: [pierW, height, thickness],
        pos: [cursor + pierW / 2, height / 2, 0],
      });
    }

    return out;
  }, [length, height, thickness, openings]);

  return (
    <group>
      {pieces.map((piece, i) => (
        <mesh key={i} position={piece.pos} castShadow receiveShadow>
          <boxGeometry args={piece.size} />
          <primitive object={material} attach="material" />
        </mesh>
      ))}
    </group>
  );
}

/** Frame plus glass, sized to sit inside an opening. */
function Window({
  width,
  height,
  frame,
  glass,
  mullions = 1,
}: {
  width: number;
  height: number;
  frame: THREE.Material;
  glass: THREE.Material;
  mullions?: number;
}) {
  const f = 0.07;
  return (
    <group>
      <mesh>
        <boxGeometry args={[width - f * 2, height - f * 2, 0.04]} />
        <primitive object={glass} attach="material" />
      </mesh>

      {/* Frame: four sides. */}
      <mesh position={[0, height / 2 - f / 2, 0]} castShadow>
        <boxGeometry args={[width, f, 0.1]} />
        <primitive object={frame} attach="material" />
      </mesh>
      <mesh position={[0, -height / 2 + f / 2, 0]} castShadow>
        <boxGeometry args={[width, f, 0.1]} />
        <primitive object={frame} attach="material" />
      </mesh>
      <mesh position={[-width / 2 + f / 2, 0, 0]} castShadow>
        <boxGeometry args={[f, height, 0.1]} />
        <primitive object={frame} attach="material" />
      </mesh>
      <mesh position={[width / 2 - f / 2, 0, 0]} castShadow>
        <boxGeometry args={[f, height, 0.1]} />
        <primitive object={frame} attach="material" />
      </mesh>

      {/* Vertical mullions - the detail that stops a big pane reading as a
          hole cut in cardboard. */}
      {Array.from({ length: Math.max(0, mullions - 1) }, (_, i) => {
        const x = -width / 2 + (width / mullions) * (i + 1);
        return (
          <mesh key={i} position={[x, 0, 0]}>
            <boxGeometry args={[0.045, height - f * 2, 0.08]} />
            <primitive object={frame} attach="material" />
          </mesh>
        );
      })}
    </group>
  );
}

/** Vertical timber cladding, as a run of slats. */
function Cladding({
  length,
  height,
  material,
  slat = 0.22,
}: {
  length: number;
  height: number;
  material: THREE.Material;
  slat?: number;
}) {
  const count = Math.max(1, Math.floor(length / slat));
  return (
    <group>
      {Array.from({ length: count }, (_, i) => (
        <mesh
          key={i}
          position={[-length / 2 + slat / 2 + i * slat, height / 2, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[slat * 0.86, height, 0.05]} />
          <primitive object={material} attach="material" />
        </mesh>
      ))}
    </group>
  );
}

export function House() {
  const m = useMemo(() => {
    const plaster = new THREE.MeshStandardMaterial({
      color: '#bdb3a4',
      roughness: 0.92,
      metalness: 0,
    });
    const plasterDark = new THREE.MeshStandardMaterial({
      color: '#8d8578',
      roughness: 0.94,
      metalness: 0,
    });
    const timber = new THREE.MeshStandardMaterial({
      color: '#6b4a2f',
      roughness: 0.78,
      metalness: 0,
    });
    const deck = new THREE.MeshStandardMaterial({
      color: '#4e3825',
      roughness: 0.85,
      metalness: 0,
    });
    const metal = new THREE.MeshStandardMaterial({
      color: '#23282b',
      roughness: 0.45,
      metalness: 0.7,
    });
    const concrete = new THREE.MeshStandardMaterial({
      color: '#575c5f',
      roughness: 0.95,
      metalness: 0,
    });
    // Lit from inside, so it reads as a room rather than a mirror.
    const litGlass = new THREE.MeshStandardMaterial({
      color: '#ffcb71',
      emissive: '#ffb347',
      emissiveIntensity: 1.05,
      roughness: 0.25,
      metalness: 0,
      transparent: true,
      opacity: 0.92,
    });
    const darkGlass = new THREE.MeshStandardMaterial({
      color: '#10171b',
      roughness: 0.12,
      metalness: 0.85,
      transparent: true,
      opacity: 0.75,
    });
    return { plaster, plasterDark, timber, deck, metal, concrete, litGlass, darkGlass };
  }, []);

  const groundOpenings: Opening[] = useMemo(
    () => [
      { at: -3.4, width: 4.6, height: 2.5, sill: 0.1 }, // living room glazing
      { at: 2.2, width: 2.0, height: 2.4, sill: 0 }, // entrance
      { at: 5.2, width: 1.6, height: 1.4, sill: 0.95 },
    ],
    [],
  );

  const upperOpenings: Opening[] = useMemo(
    () => [
      { at: -4.4, width: 2.2, height: 1.5, sill: 0.9 },
      { at: -1.0, width: 2.6, height: 1.5, sill: 0.9 },
      { at: 2.6, width: 1.6, height: 1.5, sill: 0.9 },
      { at: 5.2, width: 1.6, height: 1.5, sill: 0.9 },
    ],
    [],
  );

  return (
    <group>
      {/* ------------------------------------------------- ground slab */}
      <mesh position={[0, -0.12, 0]} receiveShadow>
        <boxGeometry args={[W + 1.2, 0.3, D + 1.2]} />
        <primitive object={m.concrete} attach="material" />
      </mesh>

      {/* --------------------------------------------- ground floor box */}
      {/* Back wall, solid. */}
      <mesh position={[0, GROUND_Y + FLOOR_H / 2, -HALF_D]} castShadow receiveShadow>
        <boxGeometry args={[W, FLOOR_H, WALL]} />
        <primitive object={m.plasterDark} attach="material" />
      </mesh>

      {/* Side walls. */}
      <mesh position={[-HALF_W, GROUND_Y + FLOOR_H / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[WALL, FLOOR_H, D]} />
        <primitive object={m.plaster} attach="material" />
      </mesh>
      <mesh position={[HALF_W, GROUND_Y + FLOOR_H / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[WALL, FLOOR_H, D]} />
        <primitive object={m.plaster} attach="material" />
      </mesh>

      {/* Front wall, pierced. The garage bay to its left is left open. */}
      <group position={[2.0, GROUND_Y, HALF_D]}>
        <PiercedWall
          length={10}
          height={FLOOR_H}
          thickness={WALL}
          openings={groundOpenings.map((o) => ({ ...o, at: o.at }))}
          material={m.plaster}
        />
        {groundOpenings.map((o) => (
          <group key={o.at} position={[o.at, o.sill + o.height / 2, 0.02]}>
            <Window
              width={o.width}
              height={o.height}
              frame={m.metal}
              glass={m.litGlass}
              mullions={Math.max(1, Math.round(o.width / 1.2))}
            />
          </group>
        ))}
      </group>

      {/* Garage opening header - the bay itself stays open so the car shows. */}
      <mesh position={[-4.6, GROUND_Y + FLOOR_H - 0.35, HALF_D]} castShadow receiveShadow>
        <boxGeometry args={[4.6, 0.7, WALL]} />
        <primitive object={m.plaster} attach="material" />
      </mesh>

      {/* ----------------------------------------------- floor plates */}
      <mesh position={[0, UPPER_Y, 0]} castShadow receiveShadow>
        <boxGeometry args={[W, 0.26, D]} />
        <primitive object={m.concrete} attach="material" />
      </mesh>

      {/* ---------------------------------------------- upper storey */}
      <mesh position={[0, UPPER_Y + UPPER_H / 2, -HALF_D]} castShadow receiveShadow>
        <boxGeometry args={[W, UPPER_H, WALL]} />
        <primitive object={m.plasterDark} attach="material" />
      </mesh>
      <mesh position={[-HALF_W, UPPER_Y + UPPER_H / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[WALL, UPPER_H, D]} />
        <primitive object={m.plaster} attach="material" />
      </mesh>
      <mesh position={[HALF_W, UPPER_Y + UPPER_H / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[WALL, UPPER_H, D]} />
        <primitive object={m.plaster} attach="material" />
      </mesh>

      <group position={[0, UPPER_Y, HALF_D]}>
        <PiercedWall
          length={W}
          height={UPPER_H}
          thickness={WALL}
          openings={upperOpenings}
          material={m.plaster}
        />
        {upperOpenings.map((o) => (
          <group key={o.at} position={[o.at, o.sill + o.height / 2, 0.02]}>
            <Window width={o.width} height={o.height} frame={m.metal} glass={m.litGlass} mullions={2} />
          </group>
        ))}
      </group>

      {/* Timber cladding on the left third of the upper storey - the one
          warm surface, and what the low sun catches first. */}
      <group position={[-4.6, UPPER_Y, HALF_D + 0.13]}>
        <Cladding length={4.2} height={UPPER_H} material={m.timber} />
      </group>

      {/* ----------------------------------------------------- roof */}
      <mesh position={[0, ROOF_Y + 0.13, 0]} castShadow receiveShadow>
        <boxGeometry args={[W + 0.8, 0.26, D + 0.8]} />
        <primitive object={m.concrete} attach="material" />
      </mesh>

      {/* Parapet, so the roof has an edge rather than ending in mid-air. */}
      {(
        [
          [0, -(HALF_D + 0.27), W + 0.8, 0.2],
          [0, HALF_D + 0.27, W + 0.8, 0.2],
        ] as const
      ).map(([x, z, lw, lt]) => (
        <mesh key={z} position={[x, ROOF_Y + 0.26 + PARAPET / 2, z]} castShadow>
          <boxGeometry args={[lw, PARAPET, lt]} />
          <primitive object={m.plaster} attach="material" />
        </mesh>
      ))}
      {([-(HALF_W + 0.27), HALF_W + 0.27] as const).map((x) => (
        <mesh key={x} position={[x, ROOF_Y + 0.26 + PARAPET / 2, 0]} castShadow>
          <boxGeometry args={[0.2, PARAPET, D + 0.8]} />
          <primitive object={m.plaster} attach="material" />
        </mesh>
      ))}

      {/* -------------------------------------------------- terrace */}
      <mesh position={[1.5, 0.04, HALF_D + 1.9]} receiveShadow>
        <boxGeometry args={[11, 0.18, 3.8]} />
        <primitive object={m.deck} attach="material" />
      </mesh>
      {/* Two steps down to the ground. */}
      <mesh position={[1.5, -0.1, HALF_D + 4.0]} receiveShadow>
        <boxGeometry args={[6, 0.16, 0.6]} />
        <primitive object={m.concrete} attach="material" />
      </mesh>
      <mesh position={[1.5, -0.24, HALF_D + 4.6]} receiveShadow>
        <boxGeometry args={[6, 0.16, 0.6]} />
        <primitive object={m.concrete} attach="material" />
      </mesh>

      {/* Columns carrying the roof over the terrace. */}
      {/* Slim, and in plaster rather than black metal: three heavy dark posts
          across the facade read as bars over the windows behind them. */}
      {[-3.2, 2.0, 6.4].map((x) => (
        <mesh key={x} position={[x, ROOF_Y / 2, HALF_D + 3.3]} castShadow>
          <boxGeometry args={[0.16, ROOF_Y, 0.16]} />
          <primitive object={m.plasterDark} attach="material" />
        </mesh>
      ))}
      {/* The canopy they carry. */}
      <mesh position={[1.5, ROOF_Y + 0.13, HALF_D + 2.0]} castShadow receiveShadow>
        <boxGeometry args={[11.4, 0.22, 4.2]} />
        <primitive object={m.concrete} attach="material" />
      </mesh>

      {/* --------------------------------------------- driveway apron */}
      <mesh position={[-4.6, -0.24, HALF_D + 3.4]} receiveShadow>
        <boxGeometry args={[5.2, 0.14, 7]} />
        <primitive object={m.concrete} attach="material" />
      </mesh>

      {/* ------------------------------------------ interior lighting */}
      {/*
        The reason the windows glow. Each sits just inside its opening, with a
        short range so it lights the reveal and the sill without washing out
        the whole facade.
      */}
      <pointLight position={[-1.4, 1.7, HALF_D - 1.2]} intensity={14} distance={9} color="#ffc266" />
      <pointLight position={[4.2, 1.7, HALF_D - 1.2]} intensity={7} distance={6} color="#ffc266" />
      <pointLight position={[-1.0, UPPER_Y + 1.6, HALF_D - 1.0]} intensity={8} distance={6} color="#ffd18a" />
      <pointLight position={[5.2, UPPER_Y + 1.6, HALF_D - 1.0]} intensity={6} distance={5} color="#ffd18a" />
      {/* Under the canopy. */}
      <pointLight position={[1.5, ROOF_Y - 0.4, HALF_D + 2.2]} intensity={10} distance={8} color="#ffb95c" />
    </group>
  );
}
