import React, { Suspense } from 'react'
import { UqPageRuntime } from './UqRuntime'

/** Page-level behaviours; render LAST in every Template 4 page so it hydrates after the content. */
export function PageRuntime() {
  return (
    <Suspense fallback={null}>
      <UqPageRuntime />
    </Suspense>
  )
}
