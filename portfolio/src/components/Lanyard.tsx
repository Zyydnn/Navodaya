import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Line } from '@react-three/drei'
import * as THREE from 'three'
import { CARD_ASPECT, createCardTexture } from './cardTexture'

const SEGMENTS = 10
const SEGMENT_LENGTH = 0.2
const CARD_WIDTH = 1.2
const CARD_HEIGHT = CARD_WIDTH / CARD_ASPECT
const GRAVITY = -9.2
const DAMPING = 0.985
const ITERATIONS = 12
/** Hard limit on card tilt (radians) so it can never settle upside-down. */
const MAX_TILT = 1.1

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
  const { camera, gl } = useThree()
  const cardRef = useRef<THREE.Group>(null)
  const ropeRef = useRef<THREE.Mesh & { geometry: { setPositions: (p: number[]) => void } }>(null)
  const lastMidX = useRef(0)
  const [dragging, setDragging] = useState(false)
  const dragTarget = useRef(new THREE.Vector2())
  const dragGrab = useRef(new THREE.Vector2())
  const texture = useMemo(() => createCardTexture(), [])

  useEffect(() => () => texture.dispose(), [texture])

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

  /**
   * Maps viewport pointer coordinates to world units on the z = 0 plane, relative to the
   * canvas rect (the canvas is not centred in the viewport).
   */
  const toWorld = useCallback(
    (clientX: number, clientY: number, out: THREE.Vector2) => {
      const perspective = camera as THREE.PerspectiveCamera
      const rect = gl.domElement.getBoundingClientRect()
      const visibleHeight = 2 * Math.tan((perspective.fov * Math.PI) / 360) * perspective.position.z
      const scale = visibleHeight / rect.height
      return out.set(
        (clientX - rect.left - rect.width / 2) * scale,
        -(clientY - rect.top - rect.height / 2) * scale,
      )
    },
    [camera, gl],
  )

  useEffect(() => {
    if (!dragging) return
    const move = (event: PointerEvent) => {
      toWorld(event.clientX, event.clientY, dragTarget.current).sub(dragGrab.current)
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
  }, [dragging, toWorld])

  const onGrab = (event: { clientX: number; clientY: number; stopPropagation: () => void }) => {
    event.stopPropagation()
    const card = cardRef.current
    if (!card) return
    const pointer = toWorld(event.clientX, event.clientY, new THREE.Vector2())
    dragGrab.current.copy(pointer).sub(new THREE.Vector2(card.position.x, card.position.y))
    dragTarget.current.set(card.position.x, card.position.y)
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
    const mid = left.pos.clone().add(right.pos).multiplyScalar(0.5)
    let angle = Math.atan2(right.pos.y - left.pos.y, right.pos.x - left.pos.x)

    // A violent drag can carry the top edge past the anchor and leave the card inverted;
    // clamping the tilt keeps the face upright and pushes the corners back in line.
    if (Math.abs(angle) > MAX_TILT) {
      angle = THREE.MathUtils.clamp(angle > Math.PI / 2 ? Math.PI - angle : angle < -Math.PI / 2 ? -Math.PI - angle : angle, -MAX_TILT, MAX_TILT)
      const half = new THREE.Vector2(Math.cos(angle), Math.sin(angle)).multiplyScalar(CARD_WIDTH / 2)
      left.pos.copy(mid).sub(half)
      right.pos.copy(mid).add(half)
      left.prev.copy(left.pos)
      right.prev.copy(right.pos)
    }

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
        <mesh
          onPointerDown={onGrab}
          onPointerOver={() => {
            document.body.style.cursor = 'grab'
          }}
          onPointerOut={() => {
            document.body.style.cursor = ''
          }}
        >
          <planeGeometry args={[CARD_WIDTH, CARD_HEIGHT]} />
          <meshBasicMaterial map={texture} transparent toneMapped={false} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0, -0.02]}>
          <planeGeometry args={[CARD_WIDTH * 1.04, CARD_HEIGHT * 1.03]} />
          <meshBasicMaterial color="#00ffc8" transparent opacity={0.18} />
        </mesh>
      </group>
    </>
  )
}

export function Lanyard() {
  return (
    <div className="relative h-[400px] w-full overflow-hidden md:h-[520px]">
      <Canvas camera={{ position: [0, 0, 5], fov: 45 }} dpr={[1, 2]} gl={{ alpha: true }}>
        <ambientLight intensity={0.8} />
        <directionalLight position={[2, 4, 5]} intensity={0.9} />
        <LanyardRig />
      </Canvas>
      <p className="pointer-events-none absolute inset-x-0 bottom-1 text-center font-mono text-xs text-slate-600">
        &gt; drag the card — it swings back
      </p>
    </div>
  )
}
