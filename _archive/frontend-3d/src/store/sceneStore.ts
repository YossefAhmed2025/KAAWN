import { create } from 'zustand';
import type { DepartmentId } from '@/config/departments';

/**
 * State shared between the 3D scene and the DOM around it.
 *
 * Deliberately small. Scroll progress and camera transforms do NOT live here -
 * they are read inside the render loop, and putting a per-frame value in a
 * store would re-render the whole React tree sixty times a second. Only things
 * the DOM genuinely needs to know about are kept.
 *
 * Nothing here is persisted, and that is the point. `simpleView` used to
 * survive reloads, so one curious click on "switch to the simple view"
 * downgraded the site permanently and a later visit opened on a static page
 * with no explanation. The cases that genuinely should persist - a
 * reduced-motion preference, a device with no WebGL - are detected on every
 * load by useDeviceCapability, so they need no memory. The manual toggle is a
 * convenience for this visit, not a setting.
 */

interface SceneState {
  /** Which department the camera is currently parked at, if any. */
  activeDepartment: DepartmentId | null;
  /** The object the pointer is over, for the outline and label. */
  hoveredId: string | null;
  /** Model load progress, 0 to 100. */
  progress: number;
  ready: boolean;
  /** The visitor chose the non-3D view, or the device forced it. */
  simpleView: boolean;
  /** They pressed "skip intro" - the tour jumps to the department list. */
  introSkipped: boolean;

  setActiveDepartment: (id: DepartmentId | null) => void;
  setHovered: (id: string | null) => void;
  setProgress: (value: number) => void;
  setReady: (value: boolean) => void;
  setSimpleView: (value: boolean) => void;
  skipIntro: () => void;
}

export const useSceneStore = create<SceneState>((set) => ({
  activeDepartment: null,
  hoveredId: null,
  progress: 0,
  ready: false,
  simpleView: false,
  introSkipped: false,

  setActiveDepartment: (id) =>
    set((state) => (state.activeDepartment === id ? state : { activeDepartment: id })),

  // Guarded so a pointermove that does not change the target cannot trigger a
  // render.
  setHovered: (id) => set((state) => (state.hoveredId === id ? state : { hoveredId: id })),

  setProgress: (value) => set({ progress: Math.round(value) }),
  setReady: (value) => set({ ready: value }),
  setSimpleView: (value) => set({ simpleView: value }),
  skipIntro: () => set({ introSkipped: true }),
}));
