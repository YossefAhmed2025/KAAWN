import './../components/kawn/kawn.css'
import KawnHero from '../components/kawn/KawnHero'
import AboutKawn from '../components/kawn/AboutKawn'
import ChapterRobots from '../components/kawn/showcase/ChapterRobots'
import ChapterMobility from '../components/kawn/showcase/ChapterMobility'
import ChapterEnergy from '../components/kawn/showcase/ChapterEnergy'
import ChapterLiving from '../components/kawn/showcase/ChapterLiving'
import KawnFooter from '../components/kawn/KawnFooter'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

/**
 * The KAWN homepage.
 *
 * This file is the running order and nothing else - no markup, no styling, no
 * copy. Every section owns its own composition and reads its content from
 * components/kawn/content.ts, so reordering the exhibition means reordering
 * these lines.
 *
 *   top        the 3D hero
 *   about      what KAWN is
 *   01 - 04    the showcase chapters, each a different room
 *   contact    the footer
 *
 * `.kawn-home` scopes the palette. The rest of the site keeps the identity it
 * already had: the brief was the homepage only.
 */
export default function Home() {
  useDocumentTitle()

  return (
    <div className="kawn-home">
      <KawnHero />
      <AboutKawn />
      <ChapterRobots />
      <ChapterMobility />
      <ChapterEnergy />
      <ChapterLiving />
      <KawnFooter />
    </div>
  )
}
