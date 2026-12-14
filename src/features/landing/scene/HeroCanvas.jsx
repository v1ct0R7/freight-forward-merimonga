import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { AdaptiveDpr } from '@react-three/drei'
import { createWorld, heroCamera, heroTruckX, heroWipeX, span, VIEWS } from './world'

const WIRE_ALL = 400
const SOLID_ALL = -250

/**
 * Drives the world each frame.
 * - Hero: reads scroll progress from progressRef (0..1).
 * - Stills: a fixed `view` (road, sea, air, dock, terminal) or a fixed `progress`.
 */
function World({ progressRef, progress, view, wire, onReady }) {
  const world = useMemo(() => createWorld(), [])
  const { scene, camera } = useThree()
  const pos = useRef(new THREE.Vector3())
  const target = useRef(new THREE.Vector3())
  const frames = useRef(0)

  useEffect(() => () => world.dispose(), [world])

  useFrame(({ clock }) => {
    const fixed = view ? VIEWS[view] : null
    if (fixed) {
      camera.position.copy(fixed.pos)
      camera.lookAt(fixed.target)
      world.apply({
        wipeX: wire ? WIRE_ALL : SOLID_ALL,
        gridOpacity: 0,
        truckX: fixed.truckX ?? 0,
        truckPose: fixed.truck,
        drift: 0,
        background: scene.fog?.color,
      })
    } else {
      const p = progressRef ? progressRef.current : progress ?? 0
      heroCamera(p, pos.current, target.current)
      camera.position.copy(pos.current)
      camera.lookAt(target.current)
      world.apply({
        wipeX: heroWipeX(p),
        gridOpacity: span(p, 0.12, 0.3),
        routes: span(p, 0.8, 1),
        truckX: heroTruckX(p),
        drift: progressRef ? clock.elapsedTime : 0,
        background: scene.fog?.color,
      })
    }
    world.state.dome.position.copy(camera.position)
    frames.current += 1
    if (frames.current === 3) onReady?.()
  })

  return (
    <>
      <fog attach="fog" args={['#8a8178', 90, 1100]} />
      <primitive object={world.group} />
    </>
  )
}

export default function HeroCanvas({ progressRef, progress, view, wire = false, paused = false, onReady, className }) {
  return (
    <Canvas
      className={className}
      dpr={[1, 2]}
      frameloop={paused ? 'never' : 'always'}
      gl={{ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: false }}
      camera={{ fov: 35, near: 0.5, far: 4000, position: [0, 2, 21] }}
      aria-hidden
      onCreated={({ gl }) => { gl.localClippingEnabled = true }}
    >
      <AdaptiveDpr pixelated={false} />
      <World progressRef={progressRef} progress={progress} view={view} wire={wire} onReady={onReady} />
    </Canvas>
  )
}
