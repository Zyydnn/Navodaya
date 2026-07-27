import { useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { AnimatePresence, motion } from 'framer-motion'
import * as THREE from 'three'

/** A low-poly rocket that accelerates off the top of the screen, trailing exhaust puffs. */
function Rocket({ onEscape }: { onEscape: () => void }) {
  const group = useRef<THREE.Group>(null)
  const flame = useRef<THREE.Mesh>(null)
  const trail = useRef<THREE.InstancedMesh>(null)
  const escaped = useRef(false)
  const velocity = useRef(0)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const puffs = useMemo(
    () => Array.from({ length: 60 }, (_, i) => ({ life: i / 60, x: 0, y: -3, scale: 0 })),
    [],
  )

  useFrame((state, delta) => {
    const rocket = group.current
    if (!rocket) return

    velocity.current += delta * 4.5
    rocket.position.y += velocity.current * delta
    rocket.position.x = Math.sin(state.clock.elapsedTime * 2.2) * 0.12
    rocket.rotation.z = -Math.sin(state.clock.elapsedTime * 2.2) * 0.06

    if (flame.current) {
      const s = 1 + Math.sin(state.clock.elapsedTime * 40) * 0.18
      flame.current.scale.set(s, 1.1 + Math.sin(state.clock.elapsedTime * 25) * 0.3, s)
    }

    if (trail.current) {
      puffs.forEach((puff, i) => {
        puff.life += delta * 1.6
        if (puff.life > 1) {
          puff.life = 0
          puff.x = rocket.position.x + (Math.random() - 0.5) * 0.12
          puff.y = rocket.position.y - 0.75
        }
        puff.y -= delta * 0.35
        puff.scale = (1 - puff.life) * 0.42
        dummy.position.set(puff.x + (Math.random() - 0.5) * 0.02, puff.y, -0.1)
        dummy.scale.setScalar(Math.max(puff.scale, 0.001))
        dummy.updateMatrix()
        trail.current!.setMatrixAt(i, dummy.matrix)
      })
      trail.current.instanceMatrix.needsUpdate = true
    }

    if (!escaped.current && rocket.position.y > 9) {
      escaped.current = true
      onEscape()
    }
  })

  return (
    <>
      <group ref={group} position={[0, -4.5, 0]}>
        <mesh position={[0, 0.55, 0]}>
          <coneGeometry args={[0.24, 0.6, 24]} />
          <meshStandardMaterial color="#00ffc8" emissive="#00ffc8" emissiveIntensity={0.6} roughness={0.25} />
        </mesh>
        <mesh>
          <cylinderGeometry args={[0.24, 0.24, 1.1, 24]} />
          <meshStandardMaterial color="#e8ecf5" metalness={0.5} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.05, 0.2]}>
          <sphereGeometry args={[0.11, 20, 20]} />
          <meshStandardMaterial color="#a78bfa" emissive="#a78bfa" emissiveIntensity={0.8} />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 0.26, -0.5, 0]} rotation={[0, 0, side * 0.5]}>
            <boxGeometry args={[0.18, 0.36, 0.05]} />
            <meshStandardMaterial color="#a78bfa" emissive="#a78bfa" emissiveIntensity={0.35} />
          </mesh>
        ))}
        <mesh ref={flame} position={[0, -0.85, 0]}>
          <coneGeometry args={[0.17, 0.6, 16]} />
          <meshBasicMaterial color="#00ffc8" transparent opacity={0.85} />
        </mesh>
        <pointLight position={[0, -1, 0.4]} color="#00ffc8" intensity={7} distance={5} />
      </group>

      <instancedMesh ref={trail} args={[undefined, undefined, puffs.length]}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshBasicMaterial color="#a78bfa" transparent opacity={0.28} />
      </instancedMesh>
    </>
  )
}

/** Page-load launch sequence overlay. Removes itself once the rocket leaves the frame. */
export function RocketLaunch({ onComplete }: { onComplete: () => void }) {
  const [gone, setGone] = useState(false)

  return (
    <AnimatePresence
      onExitComplete={() => {
        onComplete()
      }}
    >
      {!gone && (
        <motion.div
          key="launch"
          className="fixed inset-0 z-[80] bg-space-900"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8, ease: 'easeInOut' }}
        >
          <Canvas camera={{ position: [0, 0, 7], fov: 50 }} dpr={[1, 2]}>
            <ambientLight intensity={0.5} />
            <directionalLight position={[3, 4, 5]} intensity={1.1} />
            <Rocket onEscape={() => setGone(true)} />
          </Canvas>

          <motion.p
            className="pointer-events-none absolute inset-x-0 bottom-16 text-center font-mono text-sm text-neon-cyan"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            &gt; initializing tech universe<span className="animate-blink">_</span>
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
