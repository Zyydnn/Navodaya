import { motion, useScroll, useSpring, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { Reveal, SectionHeading } from '../components/Reveal'
import { timeline } from '../data'

export function Experience() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 60%'] })
  const height = useSpring(useTransform(scrollYProgress, [0, 1], ['0%', '100%']), { stiffness: 90, damping: 22 })

  return (
    <section id="experience" className="section-shell">
      <SectionHeading index="04" title="Experience" subtitle="git log --graph --oneline my-career" />

      <div ref={ref} className="relative pl-8 md:pl-12">
        <div className="absolute left-[11px] top-2 h-full w-px bg-white/10 md:left-[19px]" />
        <motion.div
          style={{ height }}
          className="absolute left-[11px] top-2 w-px bg-gradient-to-b from-neon-cyan to-neon-purple md:left-[19px]"
        />

        {timeline.map((entry, index) => (
          <Reveal key={entry.hash} delay={index * 0.06} className="relative pb-12 last:pb-0">
            <span className="absolute -left-8 top-2 h-[22px] w-[22px] rounded-full border-2 border-neon-cyan bg-space-900 animate-pulseNode md:-left-12" />

            <div className="glass-panel p-5 transition-colors hover:border-neon-cyan/40">
              <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
                <span className="rounded bg-neon-cyan/10 px-2 py-0.5 text-neon-cyan">{entry.hash}</span>
                <span className="text-neon-purple">({entry.branch})</span>
                <span className="text-slate-500">{entry.period}</span>
              </div>

              <h3 className="mt-3 text-lg font-bold text-white">
                {entry.title} <span className="text-slate-500">@</span> <span className="text-slate-300">{entry.org}</span>
              </h3>

              <ul className="mt-3 space-y-1.5">
                {entry.bullets.map((bullet) => (
                  <li key={bullet} className="font-mono text-sm text-slate-400">
                    <span className="text-neon-cyan">+</span> {bullet}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
