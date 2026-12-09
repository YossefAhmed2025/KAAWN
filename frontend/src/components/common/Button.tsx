import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import ClickSpark from '../reactbits/ClickSpark'
import Magnet from '../reactbits/Magnet'
import StarBorder from '../reactbits/StarBorder'
import { useTheme } from '../../store'

export type ButtonVariant = 'primary' | 'ghost' | 'outline' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

const base =
  'inline-flex items-center justify-center gap-2 font-semibold transition-transform duration-300 hover:-translate-y-0.5 select-none whitespace-nowrap'
const sizes: Record<ButtonSize, string> = {
  sm: '!px-4 !py-2 text-sm',
  md: '!px-6 !py-3 text-sm',
  lg: '!px-8 !py-4 text-base',
}

interface StyleProps {
  variant?: ButtonVariant
  size?: ButtonSize
  full?: boolean
  className?: string
  children: ReactNode
}

function useStarConfig(variant: ButtonVariant = 'primary') {
  const theme = useTheme((s) => s.theme)
  const isLight = theme === 'light'

  if (variant === 'primary') {
    return {
      theme,
      sparkColor: isLight ? '#5e5299' : '#eef0f8',
      color: isLight ? '#5e5299' : '#ffffff',
      trailColor: isLight ? '#9b8ae6' : '#c5c0e6',
      backgroundColor: isLight
        ? 'linear-gradient(135deg, #6b58b8 0%, #5e5299 55%, #483d82 100%)'
        : 'linear-gradient(135deg, #ffffff 0%, #e4e7f4 48%, #c5c0e6 100%)',
      textColor: isLight ? '#ffffff' : '#17152f',
      borderColor: isLight ? 'rgba(94, 82, 153, 0.45)' : 'rgba(238, 240, 248, 0.65)',
      glow: 0.7,
      sparkle: true,
    }
  }
  if (variant === 'danger') {
    return {
      theme,
      sparkColor: '#fda4af',
      color: '#fda4af',
      trailColor: '#f43f5e',
      backgroundColor: isLight ? 'rgba(244, 63, 94, 0.08)' : 'rgba(244, 63, 94, 0.12)',
      textColor: isLight ? '#b91c1c' : '#fecdd3',
      borderColor: 'rgba(244, 63, 94, 0.45)',
      glow: 0.55,
      sparkle: true,
    }
  }
  if (variant === 'ghost') {
    return {
      theme,
      sparkColor: isLight ? '#5e5299' : '#eef0f8',
      color: isLight ? '#5e5299' : '#eef0f8',
      trailColor: isLight ? '#9b8ae6' : '#b8b5d1',
      backgroundColor: isLight ? 'rgba(23, 21, 47, 0.05)' : 'rgba(255, 255, 255, 0.05)',
      textColor: isLight ? '#17152f' : '#f8f9fc',
      borderColor: isLight ? 'rgba(72, 61, 130, 0.16)' : 'rgba(212, 216, 232, 0.2)',
      glow: 0.45,
      sparkle: true,
    }
  }
  return {
    theme,
    sparkColor: isLight ? '#5e5299' : '#eef0f8',
    color: isLight ? '#5e5299' : '#eef0f8',
    trailColor: isLight ? '#9b8ae6' : '#c5c0e6',
    backgroundColor: isLight ? 'rgba(255, 255, 255, 0.84)' : 'rgba(36, 33, 68, 0.72)',
    textColor: isLight ? '#17152f' : '#f8f9fc',
    borderColor: isLight ? 'rgba(94, 82, 153, 0.28)' : 'rgba(212, 216, 232, 0.28)',
    glow: 0.6,
    sparkle: true,
  }
}

export default function Button({
  variant = 'primary',
  size = 'md',
  full,
  className = '',
  children,
  ...rest
}: StyleProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  const { sparkColor, ...star } = useStarConfig(variant)
  const widthCls = full ? 'w-full' : ''

  return (
    <ClickSpark sparkColor={sparkColor} className={widthCls}>
      <Magnet strength={0.18} className={widthCls}>
        <StarBorder
          as="button"
          radius={999}
          thickness={1.2}
          duration={4}
          hover="lap"
          clickPulse
          {...star}
          className={`${base} ${sizes[size]} ${widthCls} ${className}`}
          {...rest}
        >
          {children}
        </StarBorder>
      </Magnet>
    </ClickSpark>
  )
}

export function ButtonLink({
  to,
  variant = 'primary',
  size = 'md',
  full,
  className = '',
  children,
  ...rest
}: StyleProps & { to: string; 'aria-label'?: string; onClick?: () => void }) {
  const { sparkColor, ...star } = useStarConfig(variant)
  const widthCls = full ? 'w-full' : ''

  return (
    <ClickSpark sparkColor={sparkColor} className={widthCls}>
      <Magnet strength={0.18} className={widthCls}>
        <StarBorder
          as={Link}
          to={to}
          radius={999}
          thickness={1.2}
          duration={4}
          hover="lap"
          clickPulse
          {...star}
          className={`${base} ${sizes[size]} ${widthCls} ${className}`}
          {...rest}
        >
          {children}
        </StarBorder>
      </Magnet>
    </ClickSpark>
  )
}
