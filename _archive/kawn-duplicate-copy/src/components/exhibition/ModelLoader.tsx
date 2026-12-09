import { Suspense, useEffect, useMemo } from 'react'
import { useGLTF } from '@react-three/drei'
import { Box3, Group, Vector3 } from 'three'
import ErrorBoundary from '../common/ErrorBoundary'
import { ProceduralModel } from './models'
import type { Product } from '../../types'

/**
 * Model-loading architecture:
 *  - If a product defines `glbUrl` (e.g. "/models/skydrive-x1.glb", placed in /public/models),
 *    it is loaded with useGLTF, auto-centred and normalised to ~4 units.
 *  - While loading, and if loading fails for any reason, the procedural model is shown instead,
 *    so the exhibition never depends on an external asset.
 */
function GlbModel({ url }: { url: string }) {
  const { scene } = useGLTF(url)
  const normalised = useMemo(() => {
    const clone = scene.clone(true)
    const box = new Box3().setFromObject(clone)
    const size = box.getSize(new Vector3())
    const center = box.getCenter(new Vector3())
    clone.position.sub(center)
    const wrapper = new Group()
    wrapper.add(clone)
    wrapper.scale.setScalar(4 / Math.max(size.x, size.y, size.z, 0.0001))
    return wrapper
  }, [scene])
  return <primitive object={normalised} />
}

function Fallback({ product, notify }: { product: Product; notify?: () => void }) {
  useEffect(() => { notify?.() }, [notify])
  return <ProceduralModel kind={product.kind} accent={product.accent} slug={product.slug} />
}

export default function ModelLoader({ product, onFallback }: { product: Product; onFallback?: () => void }) {
  if (!product.glbUrl) return <ProceduralModel kind={product.kind} accent={product.accent} slug={product.slug} />
  return (
    <ErrorBoundary key={product.glbUrl} fallback={<Fallback product={product} notify={onFallback} />}>
      <Suspense fallback={<Fallback product={product} />}>
        <GlbModel url={product.glbUrl} />
      </Suspense>
    </ErrorBoundary>
  )
}
