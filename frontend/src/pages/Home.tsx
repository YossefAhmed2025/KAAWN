import './../components/kawn/kawn.css'
import KawnHero from '../components/kawn/KawnHero'
import AboutKawn from '../components/kawn/AboutKawn'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

/**
 * KAWN Homepage:
 * 1. Hero (#top)
 * 2. About (#about — includes interactive category stack & Explore Now CTA)
 * 3. Footer (#contact, rendered by Layout)
 */
export default function Home() {
  useDocumentTitle()

  return (
    <div className="kawn-home">
      <KawnHero />
      <AboutKawn />
    </div>
  )
}
