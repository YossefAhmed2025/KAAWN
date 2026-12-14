import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { Box3, Group, Sphere, Vector3 } from 'three'
import type { ExhibitBounds } from './fit'

/**
 * The shared exhibition stage.
 *
 * Both the product tiles and the full viewer used to frame models their own
 * way: the tiles normalised them, the viewer multiplied by a hand-tuned
 * per-kind scale and lift. Those constants were guesses against whatever GLB
 * happened to be wired up at the time, so swapping a model left the piece
 * floating above the floor or sitting tiny in the middle of the frame. One
 * measured fit, used by both, is why this module exists.
 */

/**
 * Normalises whatever is inside it to a unit bounding sphere centred on the
 * origin.
 *
 * Exhibits arrive at wildly different scales and proportions: a 30 MB scanned
 * humanoid, a wide robotic arm, a turbine modelled in metres. Scaling by the
 * largest axis makes a tall figure fill the frame and a squat one look like a
 * toy, because the axis that got normalised was not the one the camera is
 * constrained by. Fitting the bounding sphere means every piece occupies the
 * same disc on screen whatever its shape.
 */
export function Exhibit({
  revision,
  onBounds,
  children,
}: {
  /** Bump to re-measure once the model has actually loaded. */
  revision: number
  onBounds?: (bounds: ExhibitBounds) => void
  children: ReactNode
}) {
  const outer = useRef<Group>(null)
  const inner = useRef<Group>(null)

  useLayoutEffect(() => {
    const shell = outer.current
    const content = inner.current
    if (!shell || !content) return

    // Measure unscaled, or the previous fit biases this one.
    shell.scale.setScalar(1)
    content.position.set(0, 0, 0)
    shell.updateMatrixWorld(true)

    /*
     * Make the measurement see the pose, not the bind pose.
     *
     * Box3 reads each mesh's cached boundingBox. For a SkinnedMesh that cache
     * is whatever it was when first computed - the undeformed bind pose - and
     * the vertices the GPU actually draws are placed by the bones instead. On
     * the rigged models that gap put the measured box and the drawn figure at
     * different sizes and different heights, so the camera framed a box the
     * robot was not standing in. SkinnedMesh.computeBoundingBox walks the
     * bone transforms, so clearing the cache first gets the real silhouette.
     */
    content.traverse((node) => {
      const mesh = node as Group & {
        isSkinnedMesh?: boolean
        skeleton?: { update: () => void }
        boundingBox?: Box3 | null
        computeBoundingBox?: () => void
      }
      if (!mesh.isSkinnedMesh) return
      mesh.skeleton?.update()
      mesh.boundingBox = null
      mesh.computeBoundingBox?.()
    })

    const box = new Box3().setFromObject(content)
    if (box.isEmpty()) return
    const sphere = box.getBoundingSphere(new Sphere())
    if (!(sphere.radius > 0)) return

    content.position.set(-sphere.center.x, -sphere.center.y, -sphere.center.z)
    shell.scale.setScalar(1 / sphere.radius)

    const size = box.getSize(new Vector3())
    onBounds?.({
      floor: (box.min.y - sphere.center.y) / sphere.radius,
      half: [
        size.x / 2 / sphere.radius,
        size.y / 2 / sphere.radius,
        size.z / 2 / sphere.radius,
      ],
    })
  }, [revision, onBounds])

  return (
    <group ref={outer}>
      <group ref={inner}>{children}</group>
    </group>
  )
}

/**
 * Three-point studio rig.
 *
 * A high ambient under a strong key flattens every light-shelled model into a
 * white cut-out — no edges, no material. Keeping the fill well below the key
 * gives the shells their form back, and the cool rim behind the subject
 * separates it from the backdrop.
 */
export function StudioLights({ accent }: { accent: string }) {
  return (
    <>
      <ambientLight intensity={0.45} />
      <hemisphereLight args={['#dfeaff', '#0a1418', 0.5]} />
      {/* key */}
      <directionalLight position={[4.5, 6.5, 4]} intensity={1.9} />
      {/* accent fill, to keep the product's own colour in the shadows */}
      <directionalLight position={[-5, 2, 3]} intensity={0.55} color={accent} />
      {/* cool rim, behind, to cut the subject off the backdrop */}
      <directionalLight position={[0, 3.5, -6]} intensity={1.25} color="#cfe6ff" />
    </>
  )
}
