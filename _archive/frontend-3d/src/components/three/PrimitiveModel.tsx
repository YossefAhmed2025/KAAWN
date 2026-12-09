import { useMemo } from 'react';
import * as THREE from 'three';
import type { PrimitiveShape } from '@/config/models';
import { House } from './House';

/**
 * Every object in the KAWN house, built from boxes and cylinders.
 *
 * This is the placeholder strategy from the brief: the whole flow - camera
 * path, hover, click-through, routing - works end to end before a single GLB
 * exists. Swapping in a real model is a change to `kind` and `src` in
 * config/models.ts; nothing here and nothing in the scene needs touching.
 *
 * The shapes are deliberately plain and architectural. At the distance the
 * camera works at, a well-proportioned block reads as a car; a lumpy one reads
 * as a mistake.
 */

/*
 * These sit a long way above the page background on purpose.
 *
 * A base object on a base page disappears: the first pass used #243055 shells
 * against the page background and the house was barely legible. The surfaces
 * carry their own value range so the silhouette reads, and the deep base stays
 * where it belongs - behind everything, not on everything.
 */
const COLORS = {
  shell: '#46568c',
  shellLight: '#6474ae',
  dark: '#1b2440',
  glass: '#16233f',
  cell: '#223061',
  ground: '#0d1428',
} as const;

function useMaterials(accent: string) {
  return useMemo(() => {
    const shell = new THREE.MeshStandardMaterial({
      color: COLORS.shell,
      roughness: 0.75,
      metalness: 0.1,
    });
    const shellLight = new THREE.MeshStandardMaterial({
      color: COLORS.shellLight,
      roughness: 0.65,
      metalness: 0.14,
    });
    const dark = new THREE.MeshStandardMaterial({
      color: COLORS.dark,
      roughness: 0.55,
      metalness: 0.25,
    });
    const glass = new THREE.MeshStandardMaterial({
      color: COLORS.glass,
      roughness: 0.18,
      metalness: 0.6,
      transparent: true,
      // Low on purpose: the camera looks through this pane at the robot and
      // the smart-home stops, and anything heavier greys out the room behind.
      opacity: 0.22,
    });
    const cell = new THREE.MeshStandardMaterial({
      color: COLORS.cell,
      roughness: 0.22,
      metalness: 0.75,
    });
    // The single lit element on each object, in the department's colour.
    const accentMaterial = new THREE.MeshStandardMaterial({
      color: accent,
      emissive: accent,
      emissiveIntensity: 0.7,
      roughness: 0.4,
      metalness: 0.1,
    });

    return { shell, shellLight, dark, glass, cell, accent: accentMaterial };
  }, [accent]);
}

export interface PrimitiveModelProps {
  shape: PrimitiveShape;
  /** Department colour, used for the one lit element on each object. */
  accent?: string;
}

const WHEELS: ReadonlyArray<readonly [number, number]> = [
  [1.45, 0.95],
  [1.45, -0.95],
  [-1.45, 0.95],
  [-1.45, -0.95],
];

export function PrimitiveModel({ shape, accent = '#4d7cfe' }: PrimitiveModelProps) {
  const m = useMaterials(accent);

  switch (shape) {
    /* ------------------------------------------------------------ ground */
    // The ground, sky and planting live in Outdoors; nothing to draw here.
    case 'ground':
      return null;

    /* ------------------------------------------------------------- house */
    // Delegated: the house earns its own file now that it has openings,
    // glazing, cladding and interior lighting.
    case 'house':
      return <House />;

    /* -------------------------------------------------------- solar array */
    case 'solarPanel':
      return (
        <group>
          {[-2.2, 0, 2.2].map((x) => (
            <group key={x} position={[x, 0, 0]}>
              <mesh castShadow>
                <boxGeometry args={[2, 0.06, 3.2]} />
                <primitive object={m.dark} attach="material" />
              </mesh>
              {[-1.1, -0.37, 0.37, 1.1].map((z) => (
                <mesh key={z} position={[0, 0.04, z]}>
                  <boxGeometry args={[1.86, 0.02, 0.6]} />
                  <primitive object={m.cell} attach="material" />
                </mesh>
              ))}
              <mesh position={[0, 0.02, 1.62]}>
                <boxGeometry args={[2, 0.05, 0.06]} />
                <primitive object={m.accent} attach="material" />
              </mesh>
            </group>
          ))}
        </group>
      );

    /* ------------------------------------------------------------ vehicle */
    case 'vehicle':
      return (
        <group>
          <mesh position={[0, 0.62, 0]} castShadow>
            <boxGeometry args={[4.3, 0.75, 1.9]} />
            <primitive object={m.shellLight} attach="material" />
          </mesh>
          <mesh position={[-0.15, 1.22, 0]} castShadow>
            <boxGeometry args={[2.3, 0.62, 1.68]} />
            <primitive object={m.glass} attach="material" />
          </mesh>
          <mesh position={[2.13, 0.72, 0]}>
            <boxGeometry args={[0.07, 0.12, 1.5]} />
            <primitive object={m.accent} attach="material" />
          </mesh>
          {WHEELS.map(([x, z]) => (
            <mesh
              key={`${x}:${z}`}
              position={[x, 0.36, z]}
              rotation={[Math.PI / 2, 0, 0]}
              castShadow
            >
              <cylinderGeometry args={[0.36, 0.36, 0.26, 20]} />
              <primitive object={m.dark} attach="material" />
            </mesh>
          ))}
        </group>
      );

    /* -------------------------------------------------------------- robot */
    case 'robot':
      return (
        <group>
          <mesh position={[0, 0.17, 0]} castShadow>
            <cylinderGeometry args={[0.34, 0.4, 0.34, 20]} />
            <primitive object={m.dark} attach="material" />
          </mesh>
          <mesh position={[0, 0.82, 0]} castShadow>
            <capsuleGeometry args={[0.27, 0.62, 6, 16]} />
            <primitive object={m.shellLight} attach="material" />
          </mesh>
          <mesh position={[0, 0.92, 0.26]}>
            <boxGeometry args={[0.24, 0.05, 0.03]} />
            <primitive object={m.accent} attach="material" />
          </mesh>
          <mesh position={[0, 1.44, 0]} castShadow>
            <boxGeometry args={[0.42, 0.3, 0.34]} />
            <primitive object={m.shell} attach="material" />
          </mesh>
          <mesh position={[0, 1.44, 0.18]}>
            <boxGeometry args={[0.3, 0.12, 0.02]} />
            <primitive object={m.accent} attach="material" />
          </mesh>
          {[-0.36, 0.36].map((x) => (
            <mesh key={x} position={[x, 0.86, 0]} castShadow>
              <capsuleGeometry args={[0.08, 0.46, 4, 10]} />
              <primitive object={m.shell} attach="material" />
            </mesh>
          ))}
        </group>
      );

    /* ------------------------------------------------------------ speaker */
    case 'speaker':
      return (
        <group>
          <mesh position={[0, 0.3, 0]} castShadow>
            <cylinderGeometry args={[0.2, 0.23, 0.6, 28]} />
            <primitive object={m.shellLight} attach="material" />
          </mesh>
          <mesh position={[0, 0.605, 0]}>
            <cylinderGeometry args={[0.2, 0.2, 0.02, 28]} />
            <primitive object={m.accent} attach="material" />
          </mesh>
        </group>
      );

    /* --------------------------------------------------------------- lamp */
    case 'lamp':
      return (
        <group>
          <mesh position={[0, 0.03, 0]}>
            <cylinderGeometry args={[0.22, 0.26, 0.06, 20]} />
            <primitive object={m.dark} attach="material" />
          </mesh>
          <mesh position={[0, 0.85, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 1.66, 10]} />
            <primitive object={m.shell} attach="material" />
          </mesh>
          <mesh position={[0, 1.76, 0]}>
            <cylinderGeometry args={[0.26, 0.17, 0.3, 20]} />
            <primitive object={m.accent} attach="material" />
          </mesh>
        </group>
      );

    /* --------------------------------------------------------- thermostat */
    case 'thermostat':
      return (
        <group>
          <mesh castShadow>
            <cylinderGeometry args={[0.17, 0.17, 0.07, 28]} />
            <primitive object={m.shellLight} attach="material" />
          </mesh>
          <mesh position={[0, 0.04, 0]}>
            <cylinderGeometry args={[0.1, 0.1, 0.02, 28]} />
            <primitive object={m.accent} attach="material" />
          </mesh>
        </group>
      );

    /* ------------------------------------------------------------- camera */
    case 'camera':
      return (
        <group>
          <mesh castShadow>
            <capsuleGeometry args={[0.1, 0.2, 4, 14]} />
            <primitive object={m.shellLight} attach="material" />
          </mesh>
          <mesh position={[0, 0, 0.14]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 0.04, 16]} />
            <primitive object={m.accent} attach="material" />
          </mesh>
        </group>
      );

    default:
      return null;
  }
}
