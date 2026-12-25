import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import { createEnvironment } from './kit'
import { createHighway } from './highway'
import { createOcean } from './ship'
import { createAirway } from './plane'

const WORLDS = { road: createHighway, sea: createOcean, air: createAirway }

/** One of the three worlds. Only the visible one exists, so the graphics card has little to do. */
function World({ name, progressRef, progress, view, orbit, time, onReady }) {
  const get = useThree((s) => s.get)
  const small = useThree((s) => s.size.width < 768)
  const quality = small ? 0.5 : 1
  const world = useMemo(() => WORLDS[name]({ quality }), [name, quality])
  const frames = useRef(0)
  const clock = useRef(12)

  useEffect(() => {
    const { gl, scene } = get()
    const env = createEnvironment(gl, world.environment)
    scene.environment = env.texture
    scene.fog = world.fog
    frames.current = 0
    return () => {
      scene.environment = null
      scene.fog = null
      env.dispose()
      world.dispose()
    }
  }, [get, world])

  useFrame(({ camera, scene: s }, delta) => {
    // long gaps (tab in the background) must not make the truck jump
    clock.current += Math.min(delta, 0.05)
    const now = time ?? clock.current
    const { environment } = world.update({ camera, time: now, p: progressRef ? progressRef.current : progress, view, orbit })
    s.environmentIntensity = environment

    frames.current += 1
    if (frames.current === 3) onReady?.()
  })

  return <primitive object={world.group} />
}

/**
 * The 3D stage.
 * - `progressRef` (0..1): the scroll story of the hero.
 * - `view`: a fixed camera; with `orbit` it moves slowly around the vehicle.
 */
export default function SceneCanvas({ world = 'road', progressRef, progress = 0, view, orbit = false, time, paused = false, onReady, className }) {
  const [dpr, setDpr] = useState(() => Math.min(window.devicePixelRatio || 1, 1.5))
  return (
    <Canvas
      className={className}
      shadows="percentage"
      dpr={dpr}
      frameloop={paused ? 'never' : 'always'}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      camera={{ fov: 32, near: 0.5, far: 2200, position: [18, 2, 10] }}
      aria-hidden
    >
      {/* slower graphics cards get fewer pixels instead of fewer frames */}
      <PerformanceMonitor onDecline={() => setDpr((d) => Math.max(0.75, d - 0.25))} />
      <World key={world} name={world} progressRef={progressRef} progress={progress} view={view} orbit={orbit} time={time} onReady={onReady} />
    </Canvas>
  )
}
