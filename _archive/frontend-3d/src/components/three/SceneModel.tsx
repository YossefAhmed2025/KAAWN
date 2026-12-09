import { Suspense } from 'react';
import { PrimitiveModel } from './PrimitiveModel';
import { GlbModel } from './GlbModel';
import type { ModelConfig } from '@/config/models';

/**
 * Resolves one entry in config/models.ts to something renderable.
 *
 * This is the whole placeholder strategy in one component: nothing downstream
 * knows or cares whether an object is boxes or a GLB. Flipping `kind` from
 * 'primitive' to 'glb' and setting `src` is the entire swap, and the primitive
 * keeps working as the Suspense fallback while the file downloads - so the
 * house is never a scene with a hole in it.
 *
 * `repeat` tiles a single model along X, which is how one solar panel becomes
 * a roof array without three copies of the file.
 */
export function SceneModel({
  model,
  accent,
}: {
  model: ModelConfig;
  accent?: string;
}) {
  if (model.kind === 'glb' && model.src) {
    const count = model.repeat ?? 1;
    const gap = model.repeatGap ?? 0;
    const start = -((count - 1) * gap) / 2;

    return (
      <Suspense fallback={<PrimitiveModel shape={model.shape} accent={accent} />}>
        {Array.from({ length: count }, (_, i) => (
          <group key={i} position={[start + i * gap, 0, 0]}>
            <GlbModel model={model} />
          </group>
        ))}
      </Suspense>
    );
  }

  return <PrimitiveModel shape={model.shape} accent={accent} />;
}
