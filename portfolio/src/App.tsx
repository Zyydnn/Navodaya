import { useState } from 'react'
import { CustomCursor } from './components/CustomCursor'
import { Nav } from './components/Nav'
import { RocketLaunch } from './components/RocketLaunch'
import { ScrollProgress } from './components/ScrollProgress'
import { Starfield } from './components/Starfield'
import { Hero } from './sections/Hero'
import { About } from './sections/About'
import { Skills } from './sections/Skills'
import { Projects } from './sections/Projects'
import { Experience } from './sections/Experience'
import { Contact } from './sections/Contact'
import { profile } from './data'

export default function App() {
  const [launched, setLaunched] = useState(false)

  return (
    <>
      <Starfield />
      <CustomCursor />
      <ScrollProgress />
      <RocketLaunch onComplete={() => setLaunched(true)} />
      <Nav />

      <main>
        <Hero start={launched} />
        <About />
        <Skills />
        <Projects />
        <Experience />
        <Contact />
      </main>

      <footer className="border-t border-white/5 py-8 text-center font-mono text-xs text-slate-600">
        <p>
          <span className="text-neon-cyan">$</span> echo "built by {profile.name} with React · Three.js · Framer Motion"
        </p>
        <p className="mt-2">© {new Date().getFullYear()} {profile.name}</p>
      </footer>
    </>
  )
}
