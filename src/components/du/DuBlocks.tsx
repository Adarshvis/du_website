/**
 * Template 5 block dispatcher: du-pages `layout` → DU markup. Unknown block types render nothing
 * (and warn in dev).
 */
import React from 'react'
import { str, type Any } from './lib'
import {
  DuAudienceBlock,
  DuCtaBlock,
  DuExploreBlock,
  DuFindBlock,
  DuFocusBlock,
  DuHeadingBlock,
  DuHeroBlock,
  DuMosaicBlock,
  DuNoticesBlock,
  DuPrideBlock,
  DuRichBlock,
  DuSearchResultsBlock,
  DuServicesBlock,
  DuSocialBlock,
  DuSpotlightBlock,
  DuStatsBlock,
  DuTableBlock,
} from './blocks'
import { DuDepartmentsBlock } from './DuDepartments'
import { DuCollegesBlock } from './DuColleges'
import { DuProgrammeBlock, DuProgrammesBlock } from './DuProgrammes'
import { DuSyllabiBlock } from './DuSyllabi'
import { DuCentresBlock } from './DuCentres'
import { DuFacultiesBlock } from './DuFaculties'
import { DuSitemapBlock } from './DuSitemap'
import { DuContactBlock, DuLinkListBlock } from './DuContact'
import { DuNoticeListBlock } from './DuNoticeList'
import { DuCreditsBlock } from './DuCredits'
import { DuKulgeetBlock } from './DuKulgeet'
import { DuFoundationBlock } from './DuFoundation'
import { DuUdhmodyaBlock } from './DuUdhmodya'
import { DuNaacBlock } from './DuNaac'
import { DuCareersBlock } from './DuCareers'
import { DuDswBlock } from './DuDsw'
import { DuCpcBlock } from './DuCpc'
import type { SideNav } from './DuDataTable'
import { DuGrievanceBlock } from './DuGrievance'

const COMPONENTS: Record<string, (p: { block: Any; uid: string; sideNav?: SideNav }) => React.ReactNode | Promise<React.ReactNode>> = {
  duHero: DuHeroBlock,
  duFind: DuFindBlock,
  duNotices: DuNoticesBlock,
  duFocus: DuFocusBlock,
  duStats: DuStatsBlock,
  duSpot: DuSpotlightBlock,
  duCollege: () => null,
  duExplore: DuExploreBlock,
  duCta: DuCtaBlock,
  duAud: DuAudienceBlock,
  duMosaic: DuMosaicBlock,
  duPride: DuPrideBlock,
  duSvc: DuServicesBlock,
  duSocial: DuSocialBlock,
  duRich: DuRichBlock,
  duHeading: DuHeadingBlock,
  duTable: DuTableBlock,
  duSearchResults: DuSearchResultsBlock,
  duDepartments: DuDepartmentsBlock,
  duColleges: DuCollegesBlock,
  duProgrammes: DuProgrammesBlock,
  duProgramme: DuProgrammeBlock,
  duSyllabi: DuSyllabiBlock,
  duCentres: DuCentresBlock,
  duFaculties: DuFacultiesBlock,
  duSitemap: DuSitemapBlock,
  duContact: DuContactBlock,
  duLinkList: DuLinkListBlock,
  duNoticeList: DuNoticeListBlock,
  duCredits: DuCreditsBlock,
  duKulgeet: DuKulgeetBlock,
  duFoundation: DuFoundationBlock,
  duUdhmodya: DuUdhmodyaBlock,
  duNaac: DuNaacBlock,
  duCareers: DuCareersBlock,
  duDsw: DuDswBlock,
  duCpc: DuCpcBlock,
  duGrievance: DuGrievanceBlock,
}

export function DuBlocks({ blocks, sideNav }: { blocks: Any[]; sideNav?: SideNav }) {
  const list = Array.isArray(blocks) ? blocks : []
  return (
    <>
      {list.map((block, i) => {
        const Comp = COMPONENTS[str(block?.blockType)]
        if (!Comp) {
          if (process.env.NODE_ENV !== 'production') console.warn(`[du] no renderer for block "${block?.blockType}"`)
          return null
        }
        const uid = str(block?.sec?.anchor) || str(block?.id) || `b${i + 1}`
        return <Comp key={block?.id || i} block={block} uid={uid} sideNav={sideNav} />
      })}
    </>
  )
}
