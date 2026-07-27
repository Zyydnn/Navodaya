import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Html, Line } from '@react-three/drei'
import * as THREE from 'three'
import { profile } from '../data'

const SEGMENTS = 14
const SEGMENT_LENGTH = 0.2
const CARD_WIDTH = 1.25
const CARD_HEIGHT = 1.85
const GRAVITY = -9.2
const DAMPING = 0.985
const ITERATIONS = 12

type Point = { pos: THREE.Vector2; prev: THREE.Vector2; pinned: boolean }

const makePoint = (x: number, y: number, pinned = false): Point => ({
  pos: new THREE.Vector2(x, y),
  prev: new THREE.Vector2(x, y),
  pinned,
})

/** Distance constraint between two verlet points. */
function constrain(a: Point, b: Point, length: number, stiffness = 1) {
  const delta = b.pos.clone().sub(a.pos)
  const dist = delta.length() || 0.0001
  const diff = ((dist - length) / dist) * stiffness
  const moveA = a.pinned ? 0 : b.pinned ? 1 : 0.5
  const moveB = b.pinned ? 0 : a.pinned ? 1 : 0.5
  a.pos.add(delta.clone().multiplyScalar(diff * moveA))
  b.pos.sub(delta.clone().multiplyScalar(diff * moveB))
}

/**
 * Verlet-integrated lanyard: a rope of point masses whose last segment holds the two
 * top corners of the ID card, so the card's swing and tilt fall out of the simulation.
 */
function LanyardRig() {
  const { camera, size } = useThree()
  const cardRef = useRef<THREE.Group>(null)
  const ropeRef = useRef<THREE.Mesh & { geometry: { setPositions: (p: number[]) => void } }>(null)
  const lastMidX = useRef(0)
  const [dragging, setDragging] = useState(false)
  const dragTarget = useRef(new THREE.Vector2())
  const dragGrab = useRef(new THREE.Vector2())

  const anchorY = 2.35
  const rope = useMemo<Point[]>(
    () =>
      Array.from({ length: SEGMENTS }, (_, i) => makePoint(0, anchorY - i * SEGMENT_LENGTH, i === 0)),
    [],
  )
  const cardTop = useMemo(() => {
    const baseY = anchorY - SEGMENTS * SEGMENT_LENGTH
    return [makePoint(-CARD_WIDTH / 2, baseY), makePoint(CARD_WIDTH / 2, baseY)]
  }, [])

  /** World units per screen pixel on the z = 0 plane. */
  const worldPerPixel = useCallback(() => {
    const perspective = camera as THREE.PerspectiveCamera
    const visibleHeight = 2 * Math.tan((perspective.fov * Math.PI) / 360) * perspective.position.z
    return visibleHeight / size.height
  }, [camera, size.height])

  useEffect(() => {
    if (!dragging) return
    const scale = worldPerPixel()
    const move = (event: PointerEvent) => {
      dragTarget.current.set(
        (event.clientX - size.width / 2 - dragGrab.current.x) * scale,
        -(event.clientY - size.height / 2 - dragGrab.current.y) * scale,
      )
    }
    const up = () => setDragging(false)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
  }, [dragging, size.width, size.height, worldPerPixel])

  const onGrab = (event: React.PointerEvent) => {
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
    const center = new THREE.Vector2(rect.left + rect.width / 2, rect.top + rect.height / 2)
    dragGrab.current.set(event.clientX - center.x, event.clientY - center.y)
    dragTarget.current.set(
      (center.x - size.width / 2) * worldPerPixel(),
      -(center.y - size.height / 2) * worldPerPixel(),
    )
    setDragging(true)
  }

  useFrame((_state, rawDelta) => {
    const delta = Math.min(rawDelta, 1 / 30)
    const points = [...rope, ...cardTop]

    for (const point of points) {
      if (point.pinned) continue
      const velocity = point.pos.clone().sub(point.prev).multiplyScalar(DAMPING)
      point.prev.copy(point.pos)
      point.pos.add(velocity)
      point.pos.y += GRAVITY * delta * delta
    }

    if (dragging) {
      const mid = cardTop[0].pos.clone().add(cardTop[1].pos).multiplyScalar(0.5)
      const desired = dragTarget.current.clone().add(new THREE.Vector2(0, CARD_HEIGHT / 2))
      const shift = desired.sub(mid).multiplyScalar(0.55)
      cardTop[0].pos.add(shift)
      cardTop[1].pos.add(shift)
    }

    for (let i = 0; i < ITERATIONS; i += 1) {
      for (let j = 0; j < rope.length - 1; j += 1) constrain(rope[j], rope[j + 1], SEGMENT_LENGTH)
      const tail = rope[rope.length - 1]
      constrain(tail, cardTop[0], CARD_WIDTH / 2, 0.9)
      constrain(tail, cardTop[1], CARD_WIDTH / 2, 0.9)
      constrain(cardTop[0], cardTop[1], CARD_WIDTH, 1)
    }

    const [left, right] = cardTop
    const axis = right.pos.clone().sub(left.pos)
    const angle = Math.atan2(axis.y, axis.x)
    const mid = left.pos.clone().add(right.pos).multiplyScalar(0.5)
    const down = new THREE.Vector2(Math.sin(angle), -Math.cos(angle)).multiplyScalar(CARD_HEIGHT / 2)

    if (cardRef.current) {
      cardRef.current.position.set(mid.x + down.x, mid.y + down.y, 0)
      cardRef.current.rotation.z = angle
      const sway = THREE.MathUtils.clamp((mid.x - lastMidX.current) * 18, -0.7, 0.7)
      cardRef.current.rotation.y = THREE.MathUtils.lerp(cardRef.current.rotation.y, sway, 0.12)
      lastMidX.current = mid.x
    }

    const flat: number[] = []
    for (const point of rope) flat.push(point.pos.x, point.pos.y, 0)
    flat.push(mid.x, mid.y, 0)
    ropeRef.current?.geometry.setPositions(flat)
  })

  const initialRope = [
    ...rope.map((point) => new THREE.Vector3(point.pos.x, point.pos.y, 0)),
    new THREE.Vector3(0, anchorY - SEGMENTS * SEGMENT_LENGTH - CARD_HEIGHT / 2, 0),
  ]

  return (
    <>
      <Line ref={ropeRef as never} points={initialRope} color="#a78bfa" lineWidth={2.4} />
      <mesh position={[0, anchorY, 0]}>
        <torusGeometry args={[0.07, 0.022, 12, 32]} />
        <meshStandardMaterial color="#c7d2fe" metalness={0.9} roughness={0.2} />
      </mesh>

      <group ref={cardRef}>
        <Html transform distanceFactor={2.4} center zIndexRange={[20, 0]}>
          <div
            onPointerDown={onGrab}
            data-cursor="pointer"
            className={`w-[220px] select-none rounded-2xl border border-neon-cyan/30 bg-space-700/95 p-4 shadow-neon backdrop-blur ${
              dragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
            style={{ touchAction: 'none' }}
          >
            <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.2em] text-neon-cyan">
              <span>staff id</span>
              <span className="text-neon-purple">{profile.id}</span>
            </div>
            <img
              src={profile.photo}
              alt={profile.name}
              draggable={false}
              className="mx-auto mt-3 h-24 w-24 rounded-xl border border-white/10 object-cover"
            />
            <p className="mt-3 text-center text-base font-bold text-white">{profile.name}</p>
            <p className="text-center font-mono text-[10px] text-neon-cyan">{profile.role}</p>
            <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2 font-mono text-[9px] text-slate-400">
              <span>{profile.location}</span>
              <span className="text-neon-purple">◍ active</span>
            </div>
          </div>
        </Html>
      </group>
    </>
  )
}

export function Lanyard() {
  return (
    <div className="relative h-[520px] w-full">
      <Canvas camera={{ position: [0, 0, 5], fov: 45 }} dpr={[1, 2]} gl={{ alpha: true }}>
        <ambientLight intensity={0.8} />
        <directionalLight position={[2, 4, 5]} intensity={0.9} />
        <LanyardRig />
      </Canvas>
      <p className="pointer-events-none absolute inset-x-0 bottom-0 text-center font-mono text-xs text-slate-500">
        &gt; drag the card — it swings back
      </p>
    </div>
  )
}
