import { useState } from 'react'
import { motion, useInView } from 'framer-motion'
import { useRef } from 'react'
import { Reveal, SectionHeading } from '../components/Reveal'
import { useTypewriter } from '../hooks/useTypewriter'
import { profile, skills, whoami } from '../data'

type Block = { command: string; output: string[] }

const BLOCKS: Block[] = [
  { command: 'whoami', output: whoami },
  {
    command: 'cat skills.txt',
    output: [skills.map((skill) => skill.name).join('  ·  ')],
  },
  {
    command: 'cat contact.json',
    output: [`{ "email": "${profile.email}", "location": "${profile.location}", "status": "open to work" }`],
  },
]

function CommandLine({ block, active, onDone }: { block: Block; active: boolean; onDone: () => void }) {
  const { typed, done } = useTypewriter(block.command, { enabled: active, speed: 38, onDone })

  return (
    <div className="mb-5">
      <p className="font-mono text-sm text-slate-200">
        <span className="text-neon-cyan">$</span> {typed}
        {active && !done ? <span className="ml-0.5 inline-block h-4 w-2 translate-y-[2px] bg-neon-cyan animate-blink" /> : null}
      </p>
      {done
        ? block.output.map((line) => (
            <motion.p
              key={line}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="mt-1 pl-4 font-mono text-sm leading-relaxed text-slate-400"
            >
              {line}
            </motion.p>
          ))
        : null}
    </div>
  )
}

export function About() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.35 })
  const [step, setStep] = useState(0)

  return (
    <section id="about" className="section-shell">
      <SectionHeading index="01" title="About" subtitle="Everything you need to know, piped straight to your shell." />

      <Reveal>
        <div ref={ref} className="overflow-hidden rounded-xl border border-white/10 bg-space-900/80 shadow-2xl">
          <div className="flex items-center gap-2 border-b border-white/10 bg-space-700/80 px-4 py-3">
            <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
            <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
            <span className="h-3 w-3 rounded-full bg-[#28c840]" />
            <span className="ml-3 font-mono text-xs text-slate-400">zidan@tech-universe: ~/about</span>
          </div>

          <div className="min-h-[320px] p-5 md:p-7">
            {BLOCKS.map((block, index) => (
              <CommandLine
                key={block.command}
                block={block}
                active={inView && index <= step}
                onDone={() => setStep((current) => Math.max(current, index + 1))}
              />
            ))}
            {step >= BLOCKS.length ? (
              <p className="font-mono text-sm text-slate-200">
                <span className="text-neon-cyan">$</span>
                <span className="ml-2 inline-block h-4 w-2 translate-y-[2px] bg-neon-cyan animate-blink" />
              </p>
            ) : null}
          </div>
        </div>
      </Reveal>
    </section>
  )
}
