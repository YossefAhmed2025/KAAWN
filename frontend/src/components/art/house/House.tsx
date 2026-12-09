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
 *     stone, dark metal - lit by the same low sun, so they separate by value.
 *  5. **Expressed horizontals and a reveal.** The floor slab runs past the
 *     wall on every side and sits on a recessed dark band, so it appears to
 *     float clear of the storey below. Those two moves are the single biggest
 *     reason a two-storey box reads as architecture rather than as two stacked
 *     crates: the eye gets a shadow line at floor level, which is exactly
 *     where a real building has one.
 *  6. **Edges that are detailed, not chamfered off.** A stone plinth under the
 *     walls, a metal coping on the parapet, a glass balustrade on the terrace
 *     and the balcony. Every one of those is a thin element against a thick
 *     one, and thin-against-thick is most of what reads as "built well".
 */

/* Dimensions, in metres. Everything below is derived from these. */
const W = 14; // width, X
const D = 9; // depth, Z
const WALL = 0.22;
const FLOOR_H = 3.2;
const UPPER_H = 3.0;
const PARAPET = 0.46;

const GROUND_Y = 0;
const UPPER_Y = FLOOR_H;
const ROOF_Y = FLOOR_H + UPPER_H;

const HALF_W = W / 2;
const HALF_D = D / 2;

/* The terrace, named rather than repeated: the balustrade, the steps and the
   deck nosing all have to agree on where its edge is. */
const DECK_LEFT = -4;
const DECK_RIGHT = 7;
const DECK_BACK = HALF_D;
const DECK_FRONT = HALF_D + 3.8;
/** Top of the deck boards. The balustrade and the steps are measured off it. */
const DECK_Y = 0.13;
/* The gap in the balustrade that the steps come through. */
const STAIR_LEFT = -1.4;
const STAIR_RIGHT = 4.4;

/* The garage bay, which now carries a door: the car is parked on the drive. */
const GARAGE_X = -4.6;
const GARAGE_W = 4.6;
const GARAGE_H = FLOOR_H - 0.7;

type OpeningKind = 'window' | 'door';

interface Opening {
  /** Centre along the wall's length, in metres from the wall's centre. */
  at: number;
  width: number;
  height: number;
  /** Height of the opening's bottom edge above the wall's base. */
  sill: number;
  /** A door gets a solid leaf and a glazed sidelight, not a pane. */
  kind?: OpeningKind;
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

/**
 * The front door: a solid leaf to one side, a tall glazed slot to the other.
 *
 * A door is the one opening a viewer measures themselves against, so it is the
 * one that must not be another pane of glass. The glazed slot beside it is
 * what lets the hall light reach the threshold.
 */
function Door({
  width,
  height,
  leaf,
  frame,
  glass,
}: {
  width: number;
  height: number;
  leaf: THREE.Material;
  frame: THREE.Material;
  glass: THREE.Material;
}) {
  const f = 0.06;
  const leafW = width * 0.56;
  const lightW = width - leafW - f * 3;

  return (
    <group>
      {/* Solid leaf. */}
      <mesh position={[-width / 2 + f + leafW / 2, 0, 0.01]} castShadow>
        <boxGeometry args={[leafW, height - f * 2, 0.08]} />
        <primitive object={leaf} attach="material" />
      </mesh>
      {/* A slim vertical pull, at hand height. */}
      <mesh position={[-width / 2 + f + leafW - 0.18, -0.1, 0.07]} castShadow>
        <boxGeometry args={[0.04, 1.0, 0.05]} />
        <primitive object={frame} attach="material" />
      </mesh>

      {/* Glazed sidelight. */}
      <mesh position={[width / 2 - f - lightW / 2, 0, 0]}>
        <boxGeometry args={[lightW, height - f * 2, 0.04]} />
        <primitive object={glass} attach="material" />
      </mesh>

      {/* Surround, and the meeting stile between leaf and sidelight. */}
      <mesh position={[0, height / 2 - f / 2, 0]} castShadow>
        <boxGeometry args={[width, f, 0.12]} />
        <primitive object={frame} attach="material" />
      </mesh>
      <mesh position={[-width / 2 + f / 2, 0, 0]} castShadow>
        <boxGeometry args={[f, height, 0.12]} />
        <primitive object={frame} attach="material" />
      </mesh>
      <mesh position={[width / 2 - f / 2, 0, 0]} castShadow>
        <boxGeometry args={[f, height, 0.12]} />
        <primitive object={frame} attach="material" />
      </mesh>
      <mesh position={[width / 2 - f - lightW - f / 2, 0, 0]} castShadow>
        <boxGeometry args={[f, height, 0.11]} />
        <primitive object={frame} attach="material" />
      </mesh>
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

/**
 * A sectional garage door: horizontal slats, centred on the group's origin.
 *
 * Deliberately the same timber as the cladding above it. Matching the door to
 * the one warm material on the facade is what stops the garage reading as a
 * hole in the elevation now that the car is parked outside it.
 */
function SlatDoor({
  width,
  height,
  material,
  frame,
  slat = 0.26,
}: {
  width: number;
  height: number;
  material: THREE.Material;
  frame: THREE.Material;
  slat?: number;
}) {
  const count = Math.max(1, Math.floor(height / slat));
  return (
    <group>
      {Array.from({ length: count }, (_, i) => (
        <mesh
          key={i}
          position={[0, -height / 2 + slat / 2 + i * slat, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[width - 0.1, slat * 0.88, 0.06]} />
          <primitive object={material} attach="material" />
        </mesh>
      ))}
      {/* Reveal: a dark jamb either side, set back from the opening. */}
      {([-1, 1] as const).map((side) => (
        <mesh key={side} position={[(side * (width - 0.04)) / 2, 0, -0.02]} castShadow>
          <boxGeometry args={[0.05, height, 0.1]} />
          <primitive object={frame} attach="material" />
        </mesh>
      ))}
    </group>
  );
}

/**
 * A frameless glass balustrade: panel, slotted foot channel, slim cap rail.
 *
 * The cheapest single thing that makes a terrace look designed rather than
 * dangerous. It also gives the facade a horizontal at hand height, which is
 * the scale cue a viewer reads fastest.
 */
function GlassRail({
  length,
  glass,
  cap,
  height = 1.06,
}: {
  length: number;
  glass: THREE.Material;
  cap: THREE.Material;
  height?: number;
}) {
  const posts = Math.max(2, Math.round(length / 1.6) + 1);
  return (
    <group>
      <mesh position={[0, height / 2 + 0.05, 0]}>
        <boxGeometry args={[length - 0.08, height - 0.16, 0.025]} />
        <primitive object={glass} attach="material" />
      </mesh>
      {/* Cap rail. */}
      <mesh position={[0, height, 0]} castShadow>
        <boxGeometry args={[length, 0.05, 0.08]} />
        <primitive object={cap} attach="material" />
      </mesh>
      {/* Foot channel, which is what stops it looking like floating glass. */}
      <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
        <boxGeometry args={[length, 0.12, 0.1]} />
        <primitive object={cap} attach="material" />
      </mesh>
      {Array.from({ length: posts }, (_, i) => {
        const x = -length / 2 + (length / (posts - 1)) * i;
        return (
          <mesh key={i} position={[x, height / 2, 0]} castShadow>
            <boxGeometry args={[0.045, height, 0.045]} />
            <primitive object={cap} attach="material" />
          </mesh>
        );
      })}
    </group>
  );
}

export function House({ light = false }: { light?: boolean }) {
  /*
   * Two material sets.
   *
   * In light mode the building is lit by daylight and the windows are dark
   * glass reflecting the sky; in dark mode it is dusk, the plaster drops into
   * shadow and the windows carry the light. Swapping the glass between the two
   * is what makes the same geometry read as morning or evening rather than as
   * the same model with the brightness turned down.
   */
  const m = useMemo(() => {
    const plaster = new THREE.MeshStandardMaterial({
      color: light ? '#e9e4db' : '#bdb3a4',
      roughness: 0.92,
      metalness: 0,
    });
    const plasterDark = new THREE.MeshStandardMaterial({
      color: light ? '#c3bcb0' : '#8d8578',
      roughness: 0.94,
      metalness: 0,
    });
    const timber = new THREE.MeshStandardMaterial({
      color: light ? '#8a613e' : '#6b4a2f',
      roughness: 0.78,
      metalness: 0,
    });
    const deck = new THREE.MeshStandardMaterial({
      color: light ? '#6d5236' : '#4e3825',
      roughness: 0.85,
      metalness: 0,
    });
    const metal = new THREE.MeshStandardMaterial({
      color: light ? '#4a5157' : '#23282b',
      roughness: 0.45,
      metalness: 0.7,
    });
    /* Copings and cap rails: darker and sharper than the window frames, so a
       thin edge reads as a line and not as a smudge. */
    const trim = new THREE.MeshStandardMaterial({
      color: light ? '#343a3e' : '#171b1d',
      roughness: 0.35,
      metalness: 0.8,
    });
    const concrete = new THREE.MeshStandardMaterial({
      color: light ? '#9aa0a4' : '#575c5f',
      roughness: 0.95,
      metalness: 0,
    });
    /* A pale limestone plinth. Giving the walls a base they stand on, in a
       different stone, is the oldest trick there is for making a building look
       founded rather than dropped. */
    const stone = new THREE.MeshStandardMaterial({
      color: light ? '#cdc5b7' : '#7f7a6e',
      roughness: 0.9,
      metalness: 0,
    });
    const doorLeaf = new THREE.MeshStandardMaterial({
      color: light ? '#4b3827' : '#30241a',
      roughness: 0.62,
      metalness: 0.05,
    });
    /* Balustrade glass. Low opacity and no transmission: transmission is a
       second render pass every frame and nobody would see the difference on a
       2.5 cm panel. */
    const railGlass = new THREE.MeshStandardMaterial({
      color: light ? '#bcd2e2' : '#8fb8c9',
      roughness: 0.06,
      metalness: 0.1,
      transparent: true,
      opacity: light ? 0.24 : 0.17,
      side: THREE.DoubleSide,
    });
    const litGlass = light
      ? // Daylight: glass reflects, it does not glow.
        new THREE.MeshStandardMaterial({
          color: '#9fc2e8',
          roughness: 0.1,
          metalness: 0.8,
          transparent: true,
          opacity: 0.72,
        })
      : // Dusk: the rooms are on, and that is what makes it a home.
        new THREE.MeshStandardMaterial({
          color: '#ffcb71',
          emissive: '#ffb347',
          emissiveIntensity: 1.05,
          roughness: 0.25,
          metalness: 0,
          transparent: true,
          opacity: 0.92,
        });
    const darkGlass = new THREE.MeshStandardMaterial({
      color: light ? '#6f8dab' : '#10171b',
      roughness: 0.12,
      metalness: 0.85,
      transparent: true,
      opacity: 0.75,
    });
    /* Architectural lighting, as geometry. An emissive strip costs nothing and
       reads as a cove light; a real light for every one of these would add a
       per-fragment loop to every standard material in the scene. Only five are
       real lights, and they are all inside the house. */
    const warmStrip = new THREE.MeshStandardMaterial({
      color: '#ffd79a',
      emissive: '#ffb347',
      emissiveIntensity: light ? 0 : 2.2,
      roughness: 0.4,
      metalness: 0,
    });
    /* The one saturated accent in the scene, and the same lime the page uses:
       a single line along the deck nosing. Any more of it and the house stops
       being a house. */
    const limeStrip = new THREE.MeshStandardMaterial({
      color: '#d6f84c',
      emissive: '#d6f84c',
      emissiveIntensity: light ? 0.1 : 1.7,
      roughness: 0.5,
      metalness: 0,
    });
    return {
      plaster,
      plasterDark,
      timber,
      deck,
      metal,
      trim,
      concrete,
      stone,
      doorLeaf,
      railGlass,
      litGlass,
      darkGlass,
      warmStrip,
      limeStrip,
    };
  }, [light]);

  const groundOpenings: Opening[] = useMemo(
    () => [
      { at: -3.4, width: 4.6, height: 2.5, sill: 0.1 }, // living room glazing
      { at: 2.2, width: 2.0, height: 2.4, sill: 0, kind: 'door' }, // entrance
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
      {/* ------------------------------------------- ground slab, plinth */}
      {/*
        Two courses, not one: a wide concrete footing, and a stone plinth
        stepped in from it that the walls actually stand on. The walls' base is
        y = 0, so the plinth has to finish there - a plinth that rode up over
        the wall would bury the threshold.
      */}
      <mesh position={[0, -0.21, 0]} receiveShadow>
        <boxGeometry args={[W + 1.3, 0.18, D + 1.3]} />
        <primitive object={m.concrete} attach="material" />
      </mesh>
      <mesh position={[0, -0.055, 0]} castShadow receiveShadow>
        <boxGeometry args={[W + 0.5, 0.17, D + 0.5]} />
        <primitive object={m.stone} attach="material" />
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

      {/* A tall lit slot in the right flank, so the side of the house is not a
          blank panel when the camera comes round to it. */}
      <mesh position={[HALF_W + 0.03, GROUND_Y + 1.5, 1.4]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[1.0, 2.3, 0.04]} />
        <primitive object={m.litGlass} attach="material" />
      </mesh>
      <mesh position={[HALF_W + 0.06, GROUND_Y + 1.5, 1.4]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[1.14, 2.44, 0.03]} />
        <primitive object={m.trim} attach="material" />
      </mesh>

      {/* Front wall, pierced. The garage bay to its left is handled below. */}
      <group position={[2.0, GROUND_Y, HALF_D]}>
        <PiercedWall
          length={10}
          height={FLOOR_H}
          thickness={WALL}
          openings={groundOpenings}
          material={m.plaster}
        />
        {groundOpenings.map((o) => (
          <group key={o.at} position={[o.at, o.sill + o.height / 2, 0.02]}>
            {o.kind === 'door' ? (
              <Door
                width={o.width}
                height={o.height}
                leaf={m.doorLeaf}
                frame={m.trim}
                glass={m.litGlass}
              />
            ) : (
              <Window
                width={o.width}
                height={o.height}
                frame={m.metal}
                glass={m.litGlass}
                mullions={Math.max(1, Math.round(o.width / 1.2))}
              />
            )}
          </group>
        ))}
      </group>

      {/* Garage: header, and a timber sectional door under it. */}
      <mesh position={[GARAGE_X, GROUND_Y + FLOOR_H - 0.35, HALF_D]} castShadow receiveShadow>
        <boxGeometry args={[GARAGE_W, 0.7, WALL]} />
        <primitive object={m.plaster} attach="material" />
      </mesh>
      <group position={[GARAGE_X, GROUND_Y + GARAGE_H / 2, HALF_D + 0.08]}>
        <SlatDoor width={GARAGE_W} height={GARAGE_H} material={m.timber} frame={m.trim} />
      </group>
      {/* A warm line over the door, washing the timber. */}
      <mesh position={[GARAGE_X, GROUND_Y + GARAGE_H + 0.06, HALF_D + 0.14]}>
        <boxGeometry args={[GARAGE_W - 0.5, 0.05, 0.06]} />
        <primitive object={m.warmStrip} attach="material" />
      </mesh>

      {/* ----------------------------------------------- floor plates */}
      {/*
        The floor slab is expressed: it runs past the wall on every side and
        casts a line across the facade. Under it sits a recessed dark band, so
        the slab appears to float clear of the storey below.
      */}
      <mesh position={[0, UPPER_Y + 0.02, 0]} castShadow receiveShadow>
        <boxGeometry args={[W + 0.56, 0.22, D + 0.56]} />
        <primitive object={m.concrete} attach="material" />
      </mesh>
      <mesh position={[0, UPPER_Y - 0.16, 0]} receiveShadow>
        <boxGeometry args={[W - 0.12, 0.18, D - 0.12]} />
        <primitive object={m.trim} attach="material" />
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
            <Window
              width={o.width}
              height={o.height}
              frame={m.metal}
              glass={m.litGlass}
              mullions={2}
            />
          </group>
        ))}
      </group>

      {/* Timber cladding on the left third of the upper storey - the one warm
          surface, and what the low sun catches first. */}
      <group position={[-4.6, UPPER_Y + 0.14, HALF_D + 0.13]}>
        <Cladding length={4.2} height={UPPER_H - 0.14} material={m.timber} />
      </group>

      {/* ------------------------------------------------- balcony */}
      {/*
        Cantilevered off the upper storey, under the canopy, with the same
        glass balustrade as the terrace. It gives the facade a middle storey to
        read rather than a jump from deck straight to roof.
      */}
      <mesh position={[-1.4, UPPER_Y + 0.02, HALF_D + 1.0]} castShadow receiveShadow>
        <boxGeometry args={[8.4, 0.2, 2.0]} />
        <primitive object={m.concrete} attach="material" />
      </mesh>
      <group position={[-1.4, UPPER_Y + 0.12, HALF_D + 1.96]}>
        <GlassRail length={8.4} glass={m.railGlass} cap={m.trim} />
      </group>
      {([-5.54, 2.74] as const).map((x) => (
        <group key={x} position={[x, UPPER_Y + 0.12, HALF_D + 1.0]} rotation={[0, Math.PI / 2, 0]}>
          <GlassRail length={1.9} glass={m.railGlass} cap={m.trim} />
        </group>
      ))}
      {/* A cove light in the balcony soffit. */}
      <mesh position={[-1.4, UPPER_Y - 0.1, HALF_D + 1.88]}>
        <boxGeometry args={[7.8, 0.05, 0.06]} />
        <primitive object={m.warmStrip} attach="material" />
      </mesh>

      {/* ----------------------------------------------------- roof */}
      <mesh position={[0, ROOF_Y + 0.12, 0]} castShadow receiveShadow>
        <boxGeometry args={[W + 0.8, 0.24, D + 0.8]} />
        <primitive object={m.concrete} attach="material" />
      </mesh>

      {/* Parapet, so the roof has an edge rather than ending in mid-air,
          capped in metal so that edge is a sharp line. */}
      {(
        [
          [-(HALF_D + 0.32), W + 0.8, 0.16],
          [HALF_D + 0.32, W + 0.8, 0.16],
        ] as const
      ).map(([z, lw, lt]) => (
        <group key={z}>
          <mesh position={[0, ROOF_Y + 0.24 + PARAPET / 2, z]} castShadow receiveShadow>
            <boxGeometry args={[lw, PARAPET, lt]} />
            <primitive object={m.plaster} attach="material" />
          </mesh>
          <mesh position={[0, ROOF_Y + 0.24 + PARAPET + 0.025, z]} castShadow>
            <boxGeometry args={[lw + 0.06, 0.05, lt + 0.09]} />
            <primitive object={m.trim} attach="material" />
          </mesh>
        </group>
      ))}
      {([-(HALF_W + 0.32), HALF_W + 0.32] as const).map((x) => (
        <group key={x}>
          <mesh position={[x, ROOF_Y + 0.24 + PARAPET / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.16, PARAPET, D + 0.8]} />
            <primitive object={m.plaster} attach="material" />
          </mesh>
          <mesh position={[x, ROOF_Y + 0.24 + PARAPET + 0.025, 0]} castShadow>
            <boxGeometry args={[0.25, 0.05, D + 0.92]} />
            <primitive object={m.trim} attach="material" />
          </mesh>
        </group>
      ))}

      {/* A low service volume on the roof: a silhouette break, so the roofline
          is not one unmodulated horizontal from every angle. */}
      {/* Set back to the left, clear of the solar array in houseConfig: the
          panels run from x = -4.05 to 4.05 at z = -0.4. */}
      <mesh position={[-5.9, ROOF_Y + 0.79, -2.9]} castShadow receiveShadow>
        <boxGeometry args={[2.0, 1.1, 2.0]} />
        <primitive object={m.plasterDark} attach="material" />
      </mesh>
      <mesh position={[-5.9, ROOF_Y + 1.37, -2.9]} castShadow>
        <boxGeometry args={[2.14, 0.06, 2.14]} />
        <primitive object={m.trim} attach="material" />
      </mesh>

      {/* -------------------------------------------------- terrace */}
      <mesh
        position={[(DECK_LEFT + DECK_RIGHT) / 2, DECK_Y - 0.09, (DECK_BACK + DECK_FRONT) / 2]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[DECK_RIGHT - DECK_LEFT, 0.18, DECK_FRONT - DECK_BACK]} />
        <primitive object={m.deck} attach="material" />
      </mesh>
      {/* The nosing, and the one lime line in the scene. */}
      <mesh
        position={[(DECK_LEFT + DECK_RIGHT) / 2, DECK_Y - 0.09, DECK_FRONT + 0.015]}
        castShadow
      >
        <boxGeometry args={[DECK_RIGHT - DECK_LEFT, 0.2, 0.05]} />
        <primitive object={m.trim} attach="material" />
      </mesh>
      <mesh position={[(DECK_LEFT + DECK_RIGHT) / 2, DECK_Y - 0.05, DECK_FRONT + 0.05]}>
        <boxGeometry args={[DECK_RIGHT - DECK_LEFT - 0.3, 0.035, 0.03]} />
        <primitive object={m.limeStrip} attach="material" />
      </mesh>

      {/* Balustrade: along the front, broken for the stair, and down both
          returns. */}
      {(
        [
          [DECK_LEFT, STAIR_LEFT],
          [STAIR_RIGHT, DECK_RIGHT],
        ] as const
      ).map(([a, b]) => (
        <group key={a} position={[(a + b) / 2, DECK_Y, DECK_FRONT - 0.07]}>
          <GlassRail length={b - a} glass={m.railGlass} cap={m.trim} />
        </group>
      ))}
      {([DECK_LEFT + 0.07, DECK_RIGHT - 0.07] as const).map((x) => (
        <group
          key={x}
          position={[x, DECK_Y, (DECK_BACK + DECK_FRONT) / 2]}
          rotation={[0, Math.PI / 2, 0]}
        >
          <GlassRail length={DECK_FRONT - DECK_BACK} glass={m.railGlass} cap={m.trim} />
        </group>
      ))}

      {/* Two stone steps down to the path, inside the stair opening: deck at
          0.13, treads at -0.02 and -0.16, paving at -0.28. */}
      {([0, 1] as const).map((i) => (
        <mesh
          key={i}
          position={[
            (STAIR_LEFT + STAIR_RIGHT) / 2,
            -0.1 - i * 0.14,
            DECK_FRONT + 0.34 + i * 0.58,
          ]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[STAIR_RIGHT - STAIR_LEFT, 0.16, 0.62]} />
          <primitive object={m.stone} attach="material" />
        </mesh>
      ))}

      {/* Columns carrying the canopy over the terrace. */}
      {/* Slim, and in plaster rather than black metal: three heavy dark posts
          across the facade read as bars over the windows behind them. */}
      {[-3.2, 2.0, 6.4].map((x) => (
        <mesh key={x} position={[x, ROOF_Y / 2, DECK_FRONT - 0.5]} castShadow>
          <boxGeometry args={[0.16, ROOF_Y, 0.16]} />
          <primitive object={m.plasterDark} attach="material" />
        </mesh>
      ))}
      {/* The canopy they carry, with a metal edge so it ends in a line. */}
      <mesh position={[1.5, ROOF_Y + 0.12, HALF_D + 2.0]} castShadow receiveShadow>
        <boxGeometry args={[11.4, 0.2, 4.2]} />
        <primitive object={m.concrete} attach="material" />
      </mesh>
      <mesh position={[1.5, ROOF_Y + 0.12, HALF_D + 4.11]} castShadow>
        <boxGeometry args={[11.5, 0.24, 0.05]} />
        <primitive object={m.trim} attach="material" />
      </mesh>
      {/* Two cove lights in the canopy soffit. */}
      {([HALF_D + 0.5, HALF_D + 3.6] as const).map((z) => (
        <mesh key={z} position={[1.5, ROOF_Y - 0.01, z]}>
          <boxGeometry args={[10.4, 0.05, 0.07]} />
          <primitive object={m.warmStrip} attach="material" />
        </mesh>
      ))}

      {/* Planters along the base of the facade: the thing that stops the wall
          meeting the deck in a bare right angle. */}
      {(
        [
          [-1.1, 2.6],
          [6.0, 1.6],
        ] as const
      ).map(([x, w]) => (
        <mesh key={x} position={[x, DECK_Y + 0.26, HALF_D + 0.66]} castShadow receiveShadow>
          <boxGeometry args={[w, 0.52, 0.7]} />
          <primitive object={m.stone} attach="material" />
        </mesh>
      ))}

      {/* --------------------------------------------- driveway apron */}
      <mesh position={[GARAGE_X, -0.2, HALF_D + 3.6]} receiveShadow>
        <boxGeometry args={[5.6, 0.14, 7.4]} />
        <primitive object={m.stone} attach="material" />
      </mesh>

      {/* ------------------------------------------ interior lighting */}
      {/*
        The reason the windows glow. Each sits just inside its opening, with a
        short range so it lights the reveal and the sill without washing out
        the whole facade. Kept to five: every real light adds a per-fragment
        loop to every standard material in the scene, and the emissive cove
        strips above do the rest of the work for free.
      */}
      {!light && (
        <>
          <pointLight
            position={[-1.4, 1.7, HALF_D - 1.2]}
            intensity={14}
            distance={9}
            color="#ffc266"
          />
          <pointLight
            position={[4.2, 1.7, HALF_D - 1.2]}
            intensity={7}
            distance={6}
            color="#ffc266"
          />
          <pointLight
            position={[-1.0, UPPER_Y + 1.6, HALF_D - 1.0]}
            intensity={8}
            distance={6}
            color="#ffd18a"
          />
          {/* Over the threshold, so the entrance is the brightest thing on the
              ground floor - which is where a viewer's eye should land. */}
          <pointLight
            position={[4.2, 2.5, HALF_D + 0.9]}
            intensity={9}
            distance={7}
            color="#ffb95c"
          />
          {/* Under the canopy. */}
          <pointLight
            position={[1.5, ROOF_Y - 0.4, HALF_D + 2.2]}
            intensity={10}
            distance={8}
            color="#ffb95c"
          />
        </>
      )}
    </group>
  );
}
