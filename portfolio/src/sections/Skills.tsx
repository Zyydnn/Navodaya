import { motion } from 'framer-motion'
import { Reveal, SectionHeading } from '../components/Reveal'
import { profile, skills } from '../data'

const ORBIT_COUNT = 6
const RADIUS = 148

export function Skills() {
  const orbiting = skills.slice(0, ORBIT_COUNT)
  const floating = skills.slice(ORBIT_COUNT)

  return (
    <section id="skills" className="section-shell">
      <SectionHeading index="02" title="Skills" subtitle="A stack that orbits around building things end to end." />

      <div className="grid items-center gap-14 md:grid-cols-2">
        <Reveal className="flex justify-center">
          <div className="relative h-[360px] w-[360px]">
            <div className="absolute inset-8 rounded-full border border-white/5" />
            <div className="absolute inset-0 rounded-full border border-dashed border-neon-purple/20" />

            <div className="absolute left-1/2 top-1/2 h-28 w-28 -translate-x-1/2 -translate-y-1/2 animate-float rounded-full border border-neon-cyan/40 bg-space-700 p-1 shadow-neon">
              <img src={profile.photo} alt={profile.name} className="h-full w-full rounded-full object-cover" />
            </div>

            <motion.div
              className="absolute inset-0"
              animate={{ rotate: 360 }}
              transition={{ duration: 26, repeat: Infinity, ease: 'linear' }}
            >
              {orbiting.map((skill, index) => {
                const angle = (index / orbiting.length) * Math.PI * 2
                return (
                  <motion.div
                    key={skill.name}
                    className="absolute left-1/2 top-1/2"
                    style={{ x: Math.cos(angle) * RADIUS - 34, y: Math.sin(angle) * RADIUS - 16 }}
                  >
                    <motion.span
                      animate={{ rotate: -360 }}
                      transition={{ duration: 26, repeat: Infinity, ease: 'linear' }}
                      className="block rounded-lg border border-white/10 bg-space-700/90 px-3 py-1.5 font-mono text-xs text-slate-200 backdrop-blur transition-shadow hover:shadow-neon"
                      style={{ borderColor: `${skill.color}55` }}
                    >
                      <span style={{ color: skill.color }}>◆</span> {skill.name}
                    </motion.span>
                  </motion.div>
                )
              })}
            </motion.div>
          </div>
        </Reveal>

        <div>
          <Reveal delay={0.1}>
            <p className="font-mono text-sm text-slate-400">
              <span className="text-neon-cyan">$</span> ls ~/stack --with-levels
            </p>
          </Reveal>

          <div className="mt-6 flex flex-wrap gap-3">
            {[...orbiting, ...floating].map((skill, index) => (
              <Reveal key={skill.name} delay={index * 0.04}>
                <motion.div
                  whileHover={{ y: -4 }}
                  data-cursor="pointer"
                  className="group relative rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 transition-all hover:border-neon-cyan/50 hover:shadow-neon"
                >
                  <span
                    className="absolute inset-0 -z-10 rounded-xl opacity-0 blur-xl transition-opacity duration-300 group-hover:opacity-40"
                    style={{ background: skill.color }}
                  />
                  <p className="font-mono text-sm text-white">{skill.name}</p>
                  <p className="font-mono text-[10px] uppercase tracking-widest" style={{ color: skill.color }}>
                    {skill.level}
                  </p>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
