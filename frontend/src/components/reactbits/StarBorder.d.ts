import type { ComponentPropsWithoutRef, ElementType, ReactNode } from 'react'

export interface StarBorderProps<T extends ElementType = 'button'> {
  as?: T
  color?: string
  trailColor?: string
  duration?: number
  direction?: 'clockwise' | 'counterclockwise'
  stars?: number
  trailLength?: number
  thickness?: number
  radius?: number
  glow?: number
  sparkle?: boolean
  hover?: 'lap' | 'brighten' | 'reveal' | 'none'
  clickPulse?: boolean
  theme?: 'dark' | 'light'
  backgroundColor?: string
  textColor?: string
  borderColor?: string
  className?: string
  children?: ReactNode
}

declare function StarBorder<T extends ElementType = 'button'>(
  props: StarBorderProps<T> & Omit<ComponentPropsWithoutRef<T>, keyof StarBorderProps<T>>,
): React.JSX.Element

export default StarBorder
