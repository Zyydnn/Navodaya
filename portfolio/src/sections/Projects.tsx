import type { PointerEvent } from 'react'
import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { Reveal, SectionHeading } from '../components/Reveal'
import { projects, type Project } from '../data'

const SPRING = { stiffness: 220, damping: 18, mass: 0.4 }

function TiltCard({ project }: { project: Project }) {
  const px = useMotionValue(0.5)
  const py = useMotionValue(0.5)
  const rotateX = useSpring(useTransform(py, [0, 1], [9, -9]), SPRING)
  const rotateY = useSpring(useTransform(px, [0, 1], [-11, 11]), SPRING)
  const glareX = useTransform(px, (value) => `${value * 100}%`)
  const glareY = useTransform(py, (value) => `${value * 100}%`)
  const glare = useMotionTemplate`radial-gradient(320px circle at ${glareX} ${glareY}, rgba(0,255,200,0.16), transparent 60%)`

  const accent = project.accent === 'cyan' ? 'text-neon-cyan' : 'text-neon-purple'

  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    px.set((event.clientX - rect.left) / rect.width)
    py.set((event.clientY - rect.top) / rect.height)
  }

  const reset = () => {
    px.set(0.5)
    py.set(0.5)
  }

  return (
    <motion.a
      href={project.href}
      target={project.href.startsWith('http') ? '_blank' : undefined}
      rel="noreferrer"
      className="group block [perspective:1100px]"
      whileHover={{ y: -6 }}
    >
      <motion.div
        onPointerMove={onMove}
        onPointerLeave={reset}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className="relative h-full overflow-hidden rounded-2xl border border-white/10 bg-space-700/60 p-6 backdrop-blur transition-colors group-hover:border-neon-cyan/40"
      >
        <motion.span aria-hidden className="pointer-events-none absolute inset-0" style={{ background: glare }} />

        <div style={{ transform: 'translateZ(45px)' }}>
          <p className={`font-mono text-xs ${accent}`}>~/projects/{project.title.toLowerCase().replace(/\s+/g, '-')}</p>
          <h3 className="mt-2 text-xl font-bold text-white">{project.title}</h3>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">{project.blurb}</p>

          <div className="mt-5 flex flex-wrap gap-2">
            {project.stack.map((tech) => (
              <span key={tech} className="rounded-md border border-white/10 px-2 py-1 font-mono text-[11px] text-slate-300">
                {tech}
              </span>
            ))}
          </div>

          <p className={`mt-6 font-mono text-xs ${accent}`}>open_repo() →</p>
        </div>
      </motion.div>
    </motion.a>
  )
}

export function Projects() {
  return (
    <section id="projects" className="section-shell">
      <SectionHeading index="03" title="Projects" subtitle="Things I shipped, broke, and rebuilt better." />
      <div className="grid gap-6 sm:grid-cols-2">
        {projects.map((project, index) => (
          <Reveal key={project.title} delay={index * 0.08} className="h-full">
            <TiltCard project={project} />
          </Reveal>
        ))}
      </div>
    </section>
  )
}
