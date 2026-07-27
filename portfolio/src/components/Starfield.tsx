import { useEffect, useRef } from 'react'

type Star = { x: number; y: number; z: number; r: number }

/** Slow-drifting parallax starfield painted on a fixed canvas behind everything. */
export function Starfield({ density = 0.00012 }: { density?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let frame = 0
    let stars: Star[] = []
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    const resize = () => {
      canvas.width = window.innerWidth * dpr
      canvas.height = window.innerHeight * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = Math.round(window.innerWidth * window.innerHeight * density)
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        z: 0.3 + Math.random() * 0.7,
        r: 0.4 + Math.random() * 1.3,
      }))
    }

    const draw = (time: number) => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
      for (const star of stars) {
        star.y -= star.z * 0.12
        if (star.y < -2) star.y = window.innerHeight + 2
        const twinkle = 0.45 + 0.55 * Math.abs(Math.sin(time * 0.0006 + star.x))
        ctx.beginPath()
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${star.z > 0.75 ? '0,255,200' : '190,200,255'},${twinkle * star.z * 0.8})`
        ctx.fill()
      }
      frame = requestAnimationFrame(draw)
    }

    resize()
    window.addEventListener('resize', resize)
    frame = requestAnimationFrame(draw)
    return () => {
      window.removeEventListener('resize', resize)
      cancelAnimationFrame(frame)
    }
  }, [density])

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 -z-10 h-full w-full" />
}
