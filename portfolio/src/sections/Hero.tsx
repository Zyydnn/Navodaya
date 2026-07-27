import { motion } from 'framer-motion'
import { Lanyard } from '../components/Lanyard'
import { useTypewriter } from '../hooks/useTypewriter'
import { profile } from '../data'

export function Hero({ start }: { start: boolean }) {
  const line = `Hello, I'm ${profile.name}_`
  const { typed, done } = useTypewriter(line, { enabled: start, speed: 55, startDelay: 250 })

  return (
    <section id="top" className="relative mx-auto grid max-w-6xl items-center gap-8 px-6 pb-16 pt-32 md:grid-cols-[1.1fr_0.9fr] md:px-10 md:pb-24 md:pt-36">
      <div>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={start ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5 }}
          className="font-mono text-sm text-neon-purple"
        >
          [ system online ] · welcome to my tech universe
        </motion.p>

        <h1 className="mt-5 font-mono text-3xl font-bold leading-tight text-white sm:text-4xl md:text-5xl">
          <span className="neon-text">&gt;&nbsp;</span>
          {typed}
          <span className="ml-0.5 inline-block h-[1em] w-[0.55ch] translate-y-[0.12em] bg-neon-cyan align-middle animate-blink" />
        </h1>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={done ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <p className="mt-6 max-w-xl text-lg text-slate-300">
            {profile.role}. {profile.tagline}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href="#projects"
              className="rounded-lg bg-neon-cyan px-6 py-3 font-mono text-sm font-bold text-space-900 shadow-neon transition-transform hover:-translate-y-0.5"
            >
              ./view_projects
            </a>
            <a
              href="#contact"
              className="rounded-lg border border-neon-purple/60 px-6 py-3 font-mono text-sm text-neon-purple transition-shadow hover:shadow-neon-purple"
            >
              ./say_hello
            </a>
          </div>

          <div className="mt-8 flex gap-5 font-mono text-xs text-slate-500">
            {profile.socials.map((social) => (
              <a key={social.label} href={social.href} className="transition-colors hover:text-neon-cyan">
                {social.label}
              </a>
            ))}
          </div>
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0 }} animate={start ? { opacity: 1 } : {}} transition={{ delay: 0.4, duration: 0.8 }}>
        <Lanyard />
      </motion.div>
    </section>
  )
}
