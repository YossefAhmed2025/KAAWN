import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useAnimations, useGLTF } from '@react-three/drei';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * A single GLB rendered into its own small canvas.
 *
 * Default-exported and loaded with React.lazy from HeroProduct, so three.js and
 * drei - around 600 kB - are a separate chunk that only downloads when a hero
 * object that actually has a model mounts. Until then the drawn SVG is what the
 * visitor sees, and it stays underneath as the loading state.
 *
 * One canvas per object rather than one shared canvas: every hero object is a
 * different model, so nothing is duplicated across contexts, and each object
 * keeps the DOM-level parallax, scroll drift and float animation it already
 * had. The canvas is just new content inside the same box.
 */

/* -------------------------------------------------------------- lighting */

/**
 * Image-based lighting from three's procedural RoomEnvironment.
 *
 * Metal and clear-coat need an environment to reflect or they read as flat
 * grey. RoomEnvironment is generated on the GPU at runtime, so this costs no
 * download - unlike drei's <Environment preset>, which pulls an HDR from a CDN.
 */
function StudioEnvironment({ intensity = 0.85 }) {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const target = pmrem.fromScene(new RoomEnvironment(), 0.04);

    scene.environment = target.texture;
    scene.environmentIntensity = intensity;

    return () => {
      scene.environment = null;
      target.texture.dispose();
      pmrem.dispose();
    };
  }, [gl, scene, intensity]);

  return null;
}

/* ----------------------------------------------------------------- model */

/**
 * Measures a loaded scene in its OWN local space.
 *
 * `Box3.setFromObject` uses world matrices, so once the model is mounted under
 * the group this component rotates and scales, it measures the *transformed*
 * model - and feeding that back into the scale is a loop. It showed up as the
 * same car measuring 4.911 units long on the first pass and 2.741 on the next,
 * with the model growing each time the canvas resized.
 *
 * Walking the geometry and expressing every mesh box relative to the root
 * gives the same answer however and wherever the model is mounted.
 */
function measureLocal(root) {
  root.updateWorldMatrix(false, true);

  const toLocal = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const relative = new THREE.Matrix4();
  const bounds = new THREE.Box3();
  const meshBox = new THREE.Box3();

  root.traverse((child) => {
    if (!child.isMesh || !child.geometry) return;
    if (!child.geometry.boundingBox) child.geometry.computeBoundingBox();
    if (!child.geometry.boundingBox) return;

    meshBox.copy(child.geometry.boundingBox);
    relative.multiplyMatrices(toLocal, child.matrixWorld);
    meshBox.applyMatrix4(relative);
    bounds.union(meshBox);
  });

  return bounds;
}


function Model({ src, view, scrollProgress, reduceMotion, onReady }) {
  const { scene, animations } = useGLTF(src);
  const camera = useThree((state) => state.camera);
  const viewport = useThree((state) => state.size);
  const group = useRef(null);
  const { actions } = useAnimations(animations, group);

  const { yaw = 0, pitch = 0, roll = 0, zoom = 0.82, offsetY = 0, spin = 0.7 } = view ?? {};

  /**
   * Normalise whatever arrives: centre it on the origin and scale its longest
   * axis to one unit. The three models are 1.95, 4.91 and 1.65 units long in
   * their source files, so without this the car would fill the frame and the
   * solar panel would be a speck. Any model added later is framed correctly
   * with no per-model numbers.
   */
  /**
   * Measured once per model, never re-measured. The result is independent of
   * the mount, so a canvas resize recomputes only the scale below.
   */
  const measurement = useMemo(() => {
    const box = measureLocal(scene);
    return {
      size: box.getSize(new THREE.Vector3()),
      centre: box.getCenter(new THREE.Vector3()),
    };
  }, [scene]);

  /**
   * Frame the model against the canvas it is actually in.
   *
   * Normalising by the longest axis alone is not enough: the car is 4.91 units
   * long and 1.32 tall, so scaling its length to one unit leaves it filling a
   * sixth of the frame height and reading as a speck. This fits to whichever
   * axis runs out of room first, in the canvas's own aspect ratio, so a long
   * car and a tall robot land at the same visual weight.
   *
   * The horizontal extent uses max(x, z) because the model turns about Y as
   * you scroll - the deeper axis swings into view and must still fit.
   *
   * `zoom` in the product data is the per-model correction on top of this. It
   * earns its place: a bounding box can be much larger than the visible mesh -
   * the robot's is 2.0 deep against a 1.95 height, because a skinned mesh's
   * geometry box covers its whole skinning range, not the bind pose - so a
   * purely automatic fit leaves it looking small.
   */
  const fit = useMemo(() => {
    const distance = camera.position.length() || 3.2;
    const frameHeight = 2 * distance * Math.tan((camera.fov * Math.PI) / 360);
    const frameWidth = frameHeight * (viewport.width / viewport.height || 1);

    const horizontal = Math.max(measurement.size.x, measurement.size.z) || 1;
    const vertical = measurement.size.y || 1;

    const scale = Math.min(
      (frameWidth * zoom) / horizontal,
      (frameHeight * zoom) / vertical,
    );

    return { scale, centre: measurement.centre };
  }, [measurement, zoom, camera, viewport.width, viewport.height]);

  // Play the embedded idle animation if the model ships one (the robot does).
  useEffect(() => {
    if (reduceMotion) return undefined;
    const first = Object.values(actions)[0];
    if (!first) return undefined;

    first.reset().fadeIn(0.4).play();
    return () => {
      first.fadeOut(0.3);
    };
  }, [actions, reduceMotion]);

  useEffect(() => {
    onReady?.();
  }, [onReady]);

  useFrame((state) => {
    if (!group.current) return;

    // Scroll drives the turn. Reading the motion value with .get() keeps this
    // outside React entirely - no state, no re-render, one value read a frame.
    const progress = scrollProgress ? scrollProgress.get() : 0;
    const drift = reduceMotion
      ? 0
      : Math.sin(state.clock.elapsedTime * 0.35) * 0.09;

    group.current.rotation.y = yaw + progress * spin + drift;
    group.current.rotation.x = pitch + (reduceMotion ? 0 : progress * 0.12);
  });

  return (
    <group ref={group} rotation={[pitch, yaw, roll]}>
      <group scale={fit.scale} position={[0, offsetY, 0]}>
        {/*
          The recentring offset goes on a wrapper, never on `scene.position`.
          Writing to the loaded scene's own transform overwrites whatever the
          exporter put there - FBX2glTF emits a root scale and offset of its
          own - and the measured centre already accounts for it, so applying
          it to the same node double-counts and throws the model out of frame.
        */}
        <group position={[-fit.centre.x, -fit.centre.y, -fit.centre.z]}>
          <primitive object={scene} />
        </group>
      </group>
    </group>
  );
}

/* ---------------------------------------------------------------- canvas */

export default function ProductModel({
  src,
  view,
  scrollProgress,
  reduceMotion = false,
  active = true,
  onReady,
  className = '',
}) {
  return (
    <Canvas
      className={className}
      // Capped so a high-DPI display does not quadruple the pixel cost of a
      // decorative hero object.
      dpr={[1, 1.75]}
      camera={{ fov: 30, position: [0, 0, 3.2], near: 0.1, far: 50 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
      }}
      style={{ background: 'transparent' }}
      // The DOM wrapper owns hover and click; the canvas must not intercept.
      eventSource={undefined}
      // 'demand' renders once and then only when something invalidates, so an
      // object that has scrolled out of the hero costs nothing until it
      // returns. Reduced motion parks it permanently for the same reason.
      frameloop={!active || reduceMotion ? 'demand' : 'always'}
    >
      <StudioEnvironment />

      {/* A key light for shape on top of the ambient environment. */}
      <directionalLight position={[2.5, 4, 3]} intensity={1.6} />
      <directionalLight position={[-3, 1.5, -2]} intensity={0.5} />

      <Model
        src={src}
        view={view}
        scrollProgress={scrollProgress}
        reduceMotion={reduceMotion}
        onReady={onReady}
      />
    </Canvas>
  );
}
