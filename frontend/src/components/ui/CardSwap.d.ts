import type { ReactNode, Ref } from 'react'

/**
 * Types for CardSwap.jsx.
 *
 * The implementation stays JavaScript - see the note at the top of that file -
 * so this declaration is what the TypeScript call sites compile against.
 * `tsc` resolves `./CardSwap` here; Vite resolves it to the .jsx at runtime.
 */

export interface CardSwapItem {
  /** Shown in the card's header strip. */
  title?: string
  /** Any node - an icon component, an emoji, a span. */
  icon?: ReactNode
  /** Image URL, drawn to fill the card below the header. */
  image?: string
  /** Falls back to `title` when omitted. */
  alt?: string
}

export interface CardSwapHandle {
  next: () => void
  prev: () => void
}

export interface CardSwapProps {
  /** Ignored when `children` are given. */
  items?: CardSwapItem[]
  /** Card size in px, before the stack is scaled to fit its container. */
  width?: number
  height?: number
  /** Offsets between consecutive cards in the stack. */
  cardDistance?: number
  verticalDistance?: number
  depth?: number
  skewAmount?: number
  /** How many cards are drawn before the stack fades out. */
  visibleCards?: number
  /** Milliseconds a card stays at the front. */
  delay?: number
  autoplay?: boolean
  pauseOnHover?: boolean
  draggable?: boolean
  /** Multiplier on every spring in the component. */
  speed?: number
  /** 0 is critically damped, 1 overshoots the most. */
  bounce?: number
  /** How far the pointer shifts the perspective origin, 0-1. */
  parallax?: number
  /** Extra spacing between cards while the pointer is over the stack. */
  hoverSpread?: number
  /** How heavily cards behind the front one are shaded, 0-1. */
  dim?: number
  cardRadius?: number
  /** Deal the stack in on mount. */
  intro?: boolean
  theme?: 'dark' | 'light' | 'kawn'
  /** Receives the item's index in the array that was passed in. */
  onCardClick?: (index: number) => void
  /** Fires with the index of the card that has just reached the front. */
  onChange?: (index: number) => void
  className?: string
  /** Custom cards, which replace `items` entirely. */
  children?: ReactNode
  ref?: Ref<CardSwapHandle>
}

export declare const Card: (props: {
  customClass?: string
  className?: string
  children?: ReactNode
}) => JSX.Element

declare const CardSwap: (props: CardSwapProps) => JSX.Element
export default CardSwap
