/**
 * The empty exhibition plinth.
 *
 * This replaces the procedural SVG illustrations that used to stand in for a
 * product while its model downloaded. Those were drawings of a product that
 * was not the product: a saucer where a Lamborghini was about to load, so
 * every card flashed something wrong before it showed something right. An
 * empty lit stage says "an exhibit is arriving here" without lying about what
 * the exhibit is, and because it is built from the same gradient the loaded
 * preview uses, the model simply appears on it rather than replacing a picture.
 */

import { stageBackground } from './stage'

interface Props {
  accent?: string
  /** Runs the sheen. Off for a piece that is simply not on display. */
  loading?: boolean
  className?: string
  label?: string
}

export default function ProductStage({
  accent = '#00c8ff',
  loading = true,
  className = '',
  label,
}: Props) {
  return (
    <div
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={`absolute inset-0 h-full w-full overflow-hidden ${className}`}
      style={{ background: stageBackground(accent) }}
    >
      <div
        className="absolute inset-x-0 bottom-0 h-[46%]"
        style={{ background: 'linear-gradient(to top, rgba(2,9,12,0.82), rgba(2,9,12,0))' }}
      />

      {/* The plinth itself: a pool of light and the ring it falls on. */}
      <div
        className="absolute bottom-[13%] left-1/2 h-[13%] w-[56%] -translate-x-1/2 rounded-[50%] blur-xl"
        style={{ background: `${accent}33` }}
      />
      <div
        className="absolute bottom-[15%] left-1/2 h-[8%] w-[34%] -translate-x-1/2 rounded-[50%] border"
        style={{ borderColor: `${accent}3d` }}
      />

      {loading && <div className="stage-sheen absolute inset-0" />}

      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 76% 68% at 50% 44%, transparent 38%, rgba(0,0,0,0.46) 100%)',
        }}
      />
    </div>
  )
}
