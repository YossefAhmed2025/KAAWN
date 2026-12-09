import { Suspense, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { AdaptiveDpr, AdaptiveEvents, ContactShadows, Preload } from '@react-three/drei';
import { PrimitiveModel } from './PrimitiveModel';
import { StudioEnvironment } from './StudioEnvironment';
import { Outdoors } from './Outdoors';
import { DepartmentObject } from './DepartmentObject';
import { CameraRig, type CameraRigHandle } from './CameraRig';
import { useGLTF } from '@react-three/drei';
import { departmentModels, preloadList, propModels, sceneModels } from '@/config/models';
import { departments } from '@/config/departments';
import type { Department } from '@/config/departments';

/**
 * The KAWN house: one continuous scene, not a grid of cards.
 *
 * Fixed behind the page content while the journey container scrolls past it,
 * so the camera travels and the DOM headlines change over a scene that never
 * remounts.
 *
 * Quality is tiered rather than uniform: `lowPower` drops the device pixel
 * ratio, turns off shadows and skips the contact shadow pass, which is what
 * keeps the scene usable on a phone without a second code path.
 */
// Warms the loader cache for the models in the opening shot, so the first
// camera stop is not the moment they start downloading.
preloadList().forEach((src) => useGLTF.preload(src));

export function HouseScene({
  progressRef,
  rigRef,
  lowPower = false,
  onFocusDepartment,
}: {
  progressRef: { current: number };
  rigRef: React.Ref<CameraRigHandle>;
  lowPower?: boolean;
  onFocusDepartment: (department: Department) => Promise<void> | void;
}) {
  const ready = useRef(false);
  void ready;

  return (
    <Canvas
      dpr={lowPower ? [1, 1.25] : [1, 1.9]}
      shadows={!lowPower}
      gl={{
        antialias: !lowPower,
        alpha: true,
        powerPreference: 'high-performance',
      }}
      camera={{ fov: 42, near: 0.1, far: 220, position: [11, 6.5, 14] }}
      style={{ background: 'transparent' }}
    >
      {/*
        Dusk.

        One low warm sun from the left, a cool sky filling the shadows, and the
        house's own windows doing the rest. The sun sits low and to the side
        deliberately: a light from overhead flattens a building, and the long
        shadows across the ground are most of what sells the scale.
      */}
      <StudioEnvironment intensity={0.18} />
      <hemisphereLight intensity={0.5} color="#48608c" groundColor="#171a16" />
      <ambientLight intensity={0.22} color="#8fa6c9" />
      <directionalLight
        position={[-26, 9, 16]}
        intensity={2.6}
        color="#ffbb6b"
        castShadow={!lowPower}
        shadow-mapSize={lowPower ? 1024 : 2048}
        shadow-bias={-0.0006}
        shadow-camera-left={-34}
        shadow-camera-right={34}
        shadow-camera-top={30}
        shadow-camera-bottom={-22}
        shadow-camera-near={0.5}
        shadow-camera-far={90}
      />
      {/* Cool counter-light from the opposite side so the shadow faces are not
          a solid black silhouette. */}
      <directionalLight position={[18, 12, -20]} intensity={0.55} color="#5f7bb5" />

      <Suspense fallback={null}>
        <Outdoors lowPower={lowPower} />

        <group
          position={sceneModels.house.position}
          rotation={sceneModels.house.rotation}
        >
          <PrimitiveModel shape={sceneModels.house.shape} />
        </group>

        {/* The four departments - each one hoverable and clickable. */}
        {departments.map((department) => {
          const model = departmentModels[department.modelId];
          if (!model) return null;
          return (
            <DepartmentObject
              key={department.id}
              model={model}
              department={department}
              onFocus={onFocusDepartment}
            />
          );
        })}

        {/* Smart-home props. Scenery, so no interaction. */}
        {Object.values(propModels).map((model) => (
          <group
            key={model.id}
            position={model.position}
            rotation={model.rotation}
            scale={model.scale}
          >
            <PrimitiveModel shape={model.shape} accent="#47cee2" />
          </group>
        ))}

        {!lowPower && (
          <ContactShadows
            position={[0, 0.01, 0]}
            opacity={0.5}
            scale={38}
            blur={2.6}
            far={9}
            resolution={512}
            color="#000814"
          />
        )}

        <Preload all />
      </Suspense>

      <CameraRig progressRef={progressRef} handleRef={rigRef} />

      {/* Drops resolution when the frame rate sags, and stops raycasting
          against every object while the camera is moving. */}
      <AdaptiveDpr pixelated={false} />
      <AdaptiveEvents />
    </Canvas>
  );
}
