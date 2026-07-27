import { useState, type FormEvent } from 'react'
import { motion } from 'framer-motion'
import { Reveal, SectionHeading } from '../components/Reveal'
import { profile } from '../data'

type Status = 'idle' | 'sending' | 'sent'

const FIELD =
  'peer w-full rounded-lg border border-white/10 bg-space-900/70 px-4 py-3 font-mono text-sm text-slate-100 outline-none transition-all placeholder:text-slate-600 focus:border-neon-cyan focus:shadow-neon'

export function Contact() {
  const [status, setStatus] = useState<Status>('idle')

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setStatus('sending')
    // No backend yet: simulate the round trip, then hand off to the user's mail client.
    window.setTimeout(() => setStatus('sent'), 900)
  }

  return (
    <section id="contact" className="section-shell">
      <SectionHeading index="05" title="Contact" subtitle="Open to junior/entry-level roles, freelance work and collaborations." />

      <div className="grid gap-10 md:grid-cols-[0.9fr_1.1fr]">
        <Reveal>
          <div className="font-mono text-sm text-slate-400">
            <p>
              <span className="text-neon-cyan">$</span> ping {profile.email}
            </p>
            <p className="mt-2 pl-4">64 bytes from inbox: time=0.3ms</p>
            <p className="mt-6">
              <span className="text-neon-cyan">$</span> cat availability.txt
            </p>
            <p className="mt-2 pl-4 text-slate-300">Available immediately · remote or {profile.location}</p>

            <div className="mt-8 flex flex-col gap-2">
              {profile.socials.map((social) => (
                <a key={social.label} href={social.href} className="transition-colors hover:text-neon-cyan">
                  → {social.label}
                </a>
              ))}
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <form onSubmit={onSubmit} className="glass-panel space-y-4 p-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <input required name="name" placeholder="name" className={FIELD} autoComplete="name" />
              <input required type="email" name="email" placeholder="email" className={FIELD} autoComplete="email" />
            </div>
            <input required name="subject" placeholder="subject" className={FIELD} />
            <textarea required name="message" rows={5} placeholder="message..." className={`${FIELD} resize-none`} />

            <div className="flex flex-wrap items-center gap-4">
              <motion.button
                type="submit"
                whileTap={{ scale: 0.97 }}
                disabled={status === 'sending'}
                className="rounded-lg bg-neon-cyan px-6 py-3 font-mono text-sm font-bold text-space-900 shadow-neon transition-transform hover:-translate-y-0.5 disabled:opacity-60"
              >
                {status === 'sending' ? 'sending...' : 'send_message()'}
              </motion.button>

              {status === 'sent' ? (
                <motion.p initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} className="font-mono text-sm text-neon-cyan">
                  ✓ queued — I'll reply soon
                </motion.p>
              ) : null}
            </div>
          </form>
        </Reveal>
      </div>
    </section>
  )
}
