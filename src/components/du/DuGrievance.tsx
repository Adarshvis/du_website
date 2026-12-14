import React from 'react'
import { resolveDuGrievanceConfig } from '@/lib/du-grievance-defaults'
import { DuGrievanceClient } from './DuGrievanceClient'
import { str, type Any } from './lib'

export function DuGrievanceBlock({ block }: { block: Any; uid: string }) {
  const config = resolveDuGrievanceConfig(block?.grievanceSettings, block)
  const showHelpLinks = block?.showHelpLinks !== false

  return (
    <>
      <section className="du-pagehead">
        <div className="wrap">
          {str(config.kicker) ? <p className="du-pagehead__kicker">{config.kicker}</p> : null}
          <h1>{config.pageHeading || 'Student Grievance Redressal'}</h1>
          {str(config.intro) ? <p className="du-pagehead__lead">{config.intro}</p> : null}
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <DuGrievanceClient config={config} showHelpLinks={showHelpLinks} />
        </div>
      </section>
    </>
  )
}
