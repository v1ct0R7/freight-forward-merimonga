import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import HeroCanvas from './HeroCanvas'

/**
 * Development only (/skena): renders one frame of the landing scene full screen,
 * so scripts/render-stills.mjs can capture the posters and stills.
 * ?p=0.5 for a hero frame, or ?view=road&wire=1 for a fixed view.
 */
export default function StillsPage() {
  const [params] = useSearchParams()
  const [ready, setReady] = useState(false)
  const view = params.get('view') || undefined
  const progress = Number(params.get('p') ?? 0)
  return (
    <div className="fixed inset-0 bg-ink" data-ready={ready || undefined}>
      <HeroCanvas view={view} progress={progress} wire={params.get('wire') === '1'} onReady={() => setReady(true)} />
    </div>
  )
}
