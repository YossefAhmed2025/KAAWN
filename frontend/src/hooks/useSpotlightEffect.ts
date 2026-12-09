import { useEffect, useRef } from 'react'

export interface SpotlightConfig {
  spotlightSize?: number
  spotlightIntensity?: number
  fadeSpeed?: number
  glowColor?: string
  overlayColor?: string
  overlayOpacity?: number
  pulseSpeed?: number
  enabled?: boolean
}

const canUseCursorSpotlight = () =>
  typeof window !== 'undefined' &&
  !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches &&
  window.matchMedia?.('(hover: hover) and (pointer: fine)').matches

export default function useSpotlightEffect(config: SpotlightConfig = {}) {
  const {
    spotlightSize = 210,
    spotlightIntensity = 0.85,
    fadeSpeed = 0.12,
    glowColor = '226, 229, 240',
    overlayColor = '18, 17, 36',
    overlayOpacity = 0.22,
    pulseSpeed = 2400,
    enabled = true,
  } = config

  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const spotlightPos = useRef({ x: -999, y: -999 })
  const targetPos = useRef({ x: -999, y: -999 })
  const hasMoved = useRef(false)
  const animationFrame = useRef<number | null>(null)

  useEffect(() => {
    if (!enabled || !canUseCursorSpotlight()) return undefined
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return undefined

    const resizeCanvas = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
      if (!hasMoved.current) {
        spotlightPos.current = { x: canvas.width / 2, y: canvas.height / 2 }
        targetPos.current = { x: canvas.width / 2, y: canvas.height / 2 }
      }
    }

    const lerp = (start: number, end: number, factor: number) => start + (end - start) * factor

    const handleMouseMove = (e: MouseEvent) => {
      hasMoved.current = true
      targetPos.current = { x: e.clientX, y: e.clientY }
    }

    const handleMouseLeave = () => {
      hasMoved.current = false
    }

    const render = () => {
      if (document.hidden) {
        animationFrame.current = requestAnimationFrame(render)
        return
      }

      spotlightPos.current.x = lerp(spotlightPos.current.x, targetPos.current.x, fadeSpeed)
      spotlightPos.current.y = lerp(spotlightPos.current.y, targetPos.current.y, fadeSpeed)

      ctx.clearRect(0, 0, canvas.width, canvas.height)

      const pulseScale = 1 + 0.08 * Math.sin((Date.now() / pulseSpeed) * Math.PI * 2)
      const currentSpotlightSize = spotlightSize * pulseScale
      const { x, y } = spotlightPos.current

      if (overlayOpacity > 0) {
        ctx.globalCompositeOperation = 'source-over'
        ctx.fillStyle = `rgba(${overlayColor}, ${overlayOpacity})`
        ctx.fillRect(0, 0, canvas.width, canvas.height)

        const gradient = ctx.createRadialGradient(x, y, 0, x, y, currentSpotlightSize)
        gradient.addColorStop(0, `rgba(${glowColor}, ${spotlightIntensity})`)
        gradient.addColorStop(0.5, `rgba(${glowColor}, ${spotlightIntensity * 0.45})`)
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)')

        ctx.globalCompositeOperation = 'destination-out'
        ctx.fillStyle = gradient
        ctx.beginPath()
        ctx.arc(x, y, currentSpotlightSize, 0, Math.PI * 2)
        ctx.fill()
      }

      ctx.globalCompositeOperation = 'source-over'
      const glowAlpha = overlayOpacity > 0 ? 0.16 : 0.14
      const glowGradient = ctx.createRadialGradient(x, y, 0, x, y, currentSpotlightSize * 1.15)
      glowGradient.addColorStop(0, `rgba(${glowColor}, ${glowAlpha})`)
      glowGradient.addColorStop(0.55, `rgba(${glowColor}, ${glowAlpha * 0.35})`)
      glowGradient.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = glowGradient
      ctx.beginPath()
      ctx.arc(x, y, currentSpotlightSize * 1.15, 0, Math.PI * 2)
      ctx.fill()

      animationFrame.current = requestAnimationFrame(render)
    }

    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)
    document.addEventListener('mousemove', handleMouseMove, { passive: true })
    document.addEventListener('mouseleave', handleMouseLeave)
    render()

    return () => {
      window.removeEventListener('resize', resizeCanvas)
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseleave', handleMouseLeave)
      if (animationFrame.current !== null) {
        cancelAnimationFrame(animationFrame.current)
      }
    }
  }, [
    enabled,
    spotlightSize,
    spotlightIntensity,
    fadeSpeed,
    glowColor,
    overlayColor,
    overlayOpacity,
    pulseSpeed,
  ])

  return canvasRef
}
