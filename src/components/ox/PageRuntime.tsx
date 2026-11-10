import React, { Suspense } from 'react'
import { OxPageRuntime } from './OxRuntime'

/** Page-level behaviours; render LAST in every Template 2 page so it hydrates after the content. */
export function PageRuntime() {
  return (
    <Suspense fallback={null}>
      <OxPageRuntime />
    </Suspense>
  )
}
