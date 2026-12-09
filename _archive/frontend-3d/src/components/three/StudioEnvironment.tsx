import { useEffect } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * Image-based lighting, generated on the GPU.
 *
 * Standard materials with any metalness need something to reflect, or they
 * read as flat paint. RoomEnvironment is built procedurally at runtime, so it
 * costs no download - unlike drei's <Environment preset>, which pulls an HDR
 * from a CDN and would put a network request between the visitor and the
 * opening shot.
 */
export function StudioEnvironment({ intensity = 0.7 }: { intensity?: number }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);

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
