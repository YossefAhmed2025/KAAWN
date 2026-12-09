import { useRef, useState } from 'react';
import type { Group } from 'three';
import { useFrame } from '@react-three/fiber';
import { Html, Outlines } from '@react-three/drei';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { SceneModel } from './SceneModel';
import type { ModelConfig } from '@/config/models';
import type { Department } from '@/config/departments';
import { routes } from '@/config/routes';
import { useSceneStore } from '@/store/sceneStore';

/**
 * One department's hero object in the house: hoverable, labelled, clickable.
 *
 * Hover does three things - an outline in the department colour, a floating
 * label, and a small lift. Clicking asks the scene to fly the camera to the
 * object and then routes to the department.
 *
 * Hover state is local, not in the store. A pointermove crossing two objects
 * would otherwise re-render every subscriber in the tree; only the hovered
 * object needs to know, and only the label needs the department name.
 */
export function DepartmentObject({
  model,
  department,
  onFocus,
}: {
  model: ModelConfig;
  department: Department;
  onFocus: (department: Department) => Promise<void> | void;
}) {
  const group = useRef<Group>(null);
  const [hovered, setHovered] = useState(false);
  const navigate = useNavigate();
  const { t } = useTranslation();
  const setHoveredId = useSceneStore((s) => s.setHovered);

  const accentHex = `#${department.accentRgb
    .split(' ')
    .map((n) => Number(n).toString(16).padStart(2, '0'))
    .join('')}`;

  useFrame((_, delta) => {
    if (!group.current) return;
    // Damped lift towards the hover target, so the motion is smooth and
    // frame-rate independent rather than a snap.
    const target = hovered ? 0.12 : 0;
    group.current.position.y += (target - group.current.position.y) * Math.min(1, delta * 6);
  });

  const enter = () => {
    setHovered(true);
    setHoveredId(model.id);
    document.body.style.cursor = 'pointer';
  };

  const leave = () => {
    setHovered(false);
    setHoveredId(null);
    document.body.style.cursor = '';
  };

  const activate = () => {
    leave();
    void Promise.resolve(onFocus(department)).then(() => {
      navigate(routes.department(department.slug));
    });
  };

  return (
    <group position={model.position} rotation={model.rotation} scale={model.scale}>
      <group
        ref={group}
        onPointerOver={(e) => {
          e.stopPropagation();
          enter();
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          leave();
        }}
        onClick={(e) => {
          e.stopPropagation();
          activate();
        }}
      >
        <SceneModel model={model} accent={accentHex} />

        {/* drei's Outlines draws an inverted-hull shell - an outline that needs
            no post-processing pass, which keeps it available on mobile where
            post-processing is switched off. */}
        {hovered && <Outlines thickness={0.035} color={accentHex} transparent opacity={0.9} />}

        {hovered && (
          <Html
            center
            distanceFactor={9}
            position={[0, 1.9, 0]}
            // Pointer events off, or the label steals the hover that created it
            // and the whole thing flickers.
            style={{ pointerEvents: 'none' }}
          >
            <div className="kawn-glass flex items-center gap-2 whitespace-nowrap rounded-pill px-3 py-1.5">
              <span
                className="size-1.5 rounded-full"
                style={{ background: accentHex }}
                aria-hidden="true"
              />
              <span className="text-[0.65rem] font-semibold tracking-[0.14em] text-ink">
                {t(department.titleKey)}
              </span>
            </div>
          </Html>
        )}
      </group>
    </group>
  );
}
