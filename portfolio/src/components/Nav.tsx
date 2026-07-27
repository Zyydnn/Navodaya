import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

const LINKS = [
  { id: 'about', label: 'about' },
  { id: 'skills', label: 'skills' },
  { id: 'projects', label: 'projects' },
  { id: 'experience', label: 'experience' },
  { id: 'contact', label: 'contact' },
]

export function Nav() {
  const [active, setActive] = useState('about')
  const [solid, setSolid] = useState(false)

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visible) setActive(visible.target.id)
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: [0.1, 0.5, 1] },
    )
    LINKS.forEach(({ id }) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })

    return () => {
      window.removeEventListener('scroll', onScroll)
      observer.disconnect()
    }
  }, [])

  return (
    <motion.header
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.6, duration: 0.6 }}
      className={`fixed inset-x-0 top-0 z-50 transition-colors ${solid ? 'border-b border-white/5 bg-space-900/70 backdrop-blur-md' : ''}`}
    >
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4 md:px-10">
        <a href="#top" className="font-mono text-sm font-bold text-white">
          <span className="neon-text">~/</span>zidan
        </a>
        <ul className="hidden gap-6 font-mono text-sm md:flex">
          {LINKS.map((link) => (
            <li key={link.id}>
              <a
                href={`#${link.id}`}
                className={`transition-colors hover:text-neon-cyan ${active === link.id ? 'text-neon-cyan' : 'text-slate-400'}`}
              >
                <span className="text-neon-purple">./</span>
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        <a
          href="#contact"
          className="rounded-md border border-neon-cyan/50 px-4 py-1.5 font-mono text-xs text-neon-cyan transition-shadow hover:shadow-neon"
        >
          hire_me()
        </a>
      </nav>
    </motion.header>
  )
}
