import { Suspense, useEffect, useMemo } from 'react'
import { useGLTF } from '@react-three/drei'
import { Group } from 'three'
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js'
import ErrorBoundary from '../common/ErrorBoundary'
import { ProceduralModel } from './models'
import type { Product } from '../../types'

/**
 * Model-loading architecture:
 *  - If a product defines `glbUrl` (e.g. "/models/skydrive-x1.glb", placed in /public/models),
 *    it is loaded with useGLTF, auto-centred and normalised to ~4 units.
 *  - `procedural` decides what stands in while it loads or if it fails. Every surface in the app
 *    now passes false: a saucer drawn where a Lamborghini is about to appear is a wrong picture
 *    shown before the right one. They draw a quiet empty plinth instead. The flag stays because
 *    the generic models are still worth having for a product that ships without a GLB.
 */
function GlbModel({ url, onLoaded }: { url: string; onLoaded?: () => void }) {
  const { scene } = useGLTF(url)
  const normalised = useMemo(() => {
    /*
     * SkeletonUtils.clone, not scene.clone.
     *
     * Object3D.clone copies a SkinnedMesh but leaves it bound to the ORIGINAL
     * skeleton, so the GPU keeps posing it from bones that live in the cached
     * glTF rather than in this copy. The copy's own centring and scaling are
     * then simply ignored for every rigged model, while Box3 - which reads
     * the bind-pose geometry - happily reports the size the copy was meant to
     * be. That split is what put the rigged robots on screen at their raw
     * glTF size, standing on y=0 instead of centred: the camera was framing a
     * 4-unit model that was actually being drawn 1.3 units tall with its feet
     * at the middle of the tile, so you saw legs and empty space.
     *
     * Rigid models clone identically either way, so this is safe for all of
     * them.
     */
    /*
     * No centring or scaling here any more.
     *
     * This used to centre the copy and scale it to ~4 units, and then Exhibit
     * measured the result and normalised it a second time. Two passes over
     * the same flawed skinned-mesh measurement compounded, and the transforms
     * this one applied were the ones rigged meshes ignored. Exhibit does the
     * fit, once, with a skinning-aware box.
     */
    const wrapper = new Group()
    wrapper.add(cloneSkinned(scene))
    return wrapper
  }, [scene])
  useEffect(() => { onLoaded?.() }, [normalised, onLoaded])
  return <primitive object={normalised} />
}

function Fallback({ product, notify, procedural }: { product: Product; notify?: () => void; procedural: boolean }) {
  useEffect(() => { notify?.() }, [notify])
  if (!procedural) return null
  return <ProceduralModel kind={product.kind} accent={product.accent} slug={product.slug} />
}

export default function ModelLoader({ product, onFallback, onLoaded, procedural = true }: { product: Product; onFallback?: () => void; onLoaded?: () => void; procedural?: boolean }) {
  const stand = procedural
    ? <ProceduralModel kind={product.kind} accent={product.accent} slug={product.slug} />
    : null

  if (!product.glbUrl) return stand
  return (
    <ErrorBoundary key={product.glbUrl} fallback={<Fallback product={product} notify={onFallback} procedural={procedural} />}>
      <Suspense fallback={stand}>
        <GlbModel url={product.glbUrl} onLoaded={onLoaded} />
      </Suspense>
    </ErrorBoundary>
  )
}
