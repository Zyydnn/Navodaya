import { useEffect, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'

const INTERACTIVE = 'a, button, input, textarea, select, [data-cursor="pointer"]'

/** Terminal-flavoured cursor: a blinking block that expands over interactive elements. */
export function CustomCursor() {
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const springX = useSpring(x, { stiffness: 900, damping: 45, mass: 0.35 })
  const springY = useSpring(y, { stiffness: 900, damping: 45, mass: 0.35 })
  const [hovering, setHovering] = useState(false)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return
    document.documentElement.classList.add('has-custom-cursor')

    const move = (event: PointerEvent) => {
      x.set(event.clientX)
      y.set(event.clientY)
      setVisible(true)
      setHovering(Boolean((event.target as Element | null)?.closest?.(INTERACTIVE)))
    }
    const leave = () => setVisible(false)

    window.addEventListener('pointermove', move)
    window.addEventListener('pointerleave', leave)
    return () => {
      document.documentElement.classList.remove('has-custom-cursor')
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerleave', leave)
    }
  }, [x, y])

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[100] hidden mix-blend-screen md:block"
      style={{ x: springX, y: springY, opacity: visible ? 1 : 0 }}
    >
      <motion.span
        className="block -translate-x-1/2 -translate-y-1/2 rounded-[3px] bg-neon-cyan/80 shadow-neon"
        animate={hovering ? { width: 34, height: 34, opacity: 0.35, borderRadius: 999 } : { width: 10, height: 20, opacity: 0.9 }}
        transition={{ type: 'spring', stiffness: 400, damping: 28 }}
      />
    </motion.div>
  )
}
