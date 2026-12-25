import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import SceneCanvas from './SceneCanvas'

/**
 * Development only (/skena): one frozen frame of a 3D scene, full screen,
 * so scripts/render-stills.mjs can capture the still images.
 * ?p=0.5 for a hero frame, ?view=road for a fixed view, ?world=sea for another scene.
 */
export default function StillsPage() {
  const [params] = useSearchParams()
  const [ready, setReady] = useState(false)
  return (
    <div className="fixed inset-0 bg-ink" data-ready={ready || undefined}>
      <SceneCanvas world={params.get('world') ?? 'road'} view={params.get('view') ?? undefined} progress={Number(params.get('p') ?? 0)} time={Number(params.get('t') ?? 12)} onReady={() => setReady(true)} />
    </div>
  )
}
