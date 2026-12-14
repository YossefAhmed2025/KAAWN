import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { Group } from 'three';
import { useFrame } from '@react-three/fiber';
import { useAnimations, useGLTF } from '@react-three/drei';
import { clone as cloneSkeleton } from 'three/examples/jsm/utils/SkeletonUtils.js';
import type { StageModel } from './stageConfig';

/**
 * Loads a GLB and places it on the hero's stage at real-world scale.
 *
 * This used to live under `art/house/` with the procedural house it was
 * written for. The house is gone; the loader is not, because the two GLBs in
 * the hero still need exactly what it does.
 *
 * Two jobs the raw file cannot do for itself:
 *
 *  1. **Scale.** Authored models arrive in whatever units their tool used.
 *     `fitSize` in the model config is the length of the longest axis in
 *     metres, so a car declared at 4.6 is 4.6 m long in the scene whatever the
 *     file says - and a model swapped in later needs no new numbers.
 *
 *  2. **Anchor.** Objects on a stage stand on something. The model is offset so
 *     its *bottom centre* sits at the configured position, not its bounding-box
 *     centre, so a robot's feet meet the podium instead of its waist.
 */

/**
 * Measures a loaded scene, detached from whatever it is mounted under.
 *
 * Two traps here, both of which produced wrong sizes before this:
 *
 *  1. `Box3.setFromObject` uses world matrices, so measuring a model mounted
 *     inside the group that scales it feeds the scale back into itself. Only
 *     clones are ever mounted, so the cached original stays untransformed and
 *     the measurement is stable.
 *
 *  2. Walking `geometry.boundingBox` by hand - the obvious alternative -
 *     silently fails on these files. `KHR_mesh_quantization` stores positions
 *     in a normalised range with the real scale on the node, and a SkinnedMesh
 *     does not carry that node transform on its own matrix. Every quantized
 *     model then measures exactly 2.0 across its longest axis, whatever its
 *     real size, and the robot rendered a third of its proper height.
 *     `setFromObject` understands both cases.
 */
function measureScene(scene: THREE.Object3D): THREE.Box3 {
  const cached = scene.userData.kawnBounds as THREE.Box3 | undefined;
  if (cached) return cached;

  // The original is never mounted - only clones are - so its world matrix is
  // its own and this measurement cannot pick up an ancestor's scale.
  scene.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(scene, true);

  scene.userData.kawnBounds = box;
  return box;
}

export function GlbModel({
  model,
  playAnimation = true,
}: {
  model: StageModel;
  playAnimation?: boolean;
}) {
  const src = model.src ?? '';
  const { scene, animations } = useGLTF(src);
  const group = useRef<Group>(null);

  /*
   * Every instance gets its own clone.
   *
   * useGLTF caches and hands back the *same* Object3D, and in three an object
   * has exactly one parent - so mounting it in two places silently moves it
   * rather than duplicating it: the old roof array asked for three panels and
   * rendered one. SkeletonUtils.clone is used rather than Object3D.clone
   * because it also rebuilds the skeleton bindings, which a skinned model
   * like the robot needs. Geometry and materials are shared by the clone, so
   * the cost is a handful of nodes, not a second copy of the mesh.
   */
  const object = useMemo(() => cloneSkeleton(scene), [scene]);
  const { actions } = useAnimations(animations, group);

  /*
   * Root motion, pinned.
   *
   * The robot's single clip animates its `Root` bone's translation, so playing
   * it walks the model away from wherever it was placed - a metre or two off
   * by the time anyone looks. Every placement problem in the hero traced back
   * to this: the model drifted out from under its own contact shadow, through
   * the car, and eventually out of frame, while the group it supposedly lived
   * in never moved at all.
   *
   * Locking the horizontal half of that track turns the clip back into what
   * the scene needs - a walk cycle in place - and leaves whatever vertical
   * motion it has intact. This `useFrame` is registered after the one drei's
   * `useAnimations` installs for the mixer, so it runs after it each frame and
   * the reset is not overwritten.
   */
  const root = useMemo(
    () => (model.lockRootMotion ? object.getObjectByName('Root') ?? null : null),
    [object, model.lockRootMotion],
  );
  const rootRest = useRef<THREE.Vector3 | null>(null);

  useEffect(() => {
    rootRest.current = root ? root.position.clone() : null;
  }, [root]);

  useFrame(() => {
    const rest = rootRest.current;
    if (!root || !rest) return;
    root.position.x = rest.x;
    root.position.z = rest.z;
  });

  const fit = useMemo(() => {
    const box = measureScene(scene);
    const size = box.getSize(new THREE.Vector3());

    /*
     * Which axis `fitSize` refers to.
     *
     * 'longest' suits a car or a panel. It is wrong for a standing figure:
     * the robot's bind-pose box is 2.0 deep against a 1.95 height, so fitting
     * its longest axis sizes it by a depth nobody can see. 'y' sizes it by
     * height, which is the dimension a person actually judges it against.
     */
    const basis =
      model.fitAxis === 'y' ? size.y : Math.max(size.x, size.y, size.z);
    const scale = (model.fitSize ?? 1) / (basis || 1);

    // Bottom-centre to the origin, so `position` means "where it stands".
    const centre = box.getCenter(new THREE.Vector3());
    return {
      scale,
      offset: new THREE.Vector3(-centre.x, -box.min.y, -centre.z),
    };
  }, [scene, model.fitSize, model.fitAxis]);

  // Shadows are declared on the file's meshes, not on the wrapper.
  useEffect(() => {
    object.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
  }, [object]);

  useEffect(() => {
    if (!playAnimation) return undefined;
    const first = Object.values(actions)[0];
    if (!first) return undefined;

    first.reset().fadeIn(0.5).play();
    return () => {
      first.fadeOut(0.3);
    };
  }, [actions, playAnimation]);

  return (
    <group ref={group} scale={fit.scale}>
      {/* The offset goes on a wrapper, never on `scene.position`: writing to
          the loaded scene's own transform overwrites what the exporter put
          there, and the measured box already accounts for it. */}
      <group position={fit.offset}>
        <primitive object={object} />
      </group>
    </group>
  );
}
